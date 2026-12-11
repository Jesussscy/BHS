import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import pg from 'pg';
import {databaseTarget,databaseUser,isLoopbackDatabase} from './database-target.js';
import {privateDigest} from './security.js';

const origin=process.env.BHS_TEST_ORIGIN;
let migrationDatabaseUrl=null;
const isPostgresUrl=url=>url.protocol==='postgres:'||url.protocol==='postgresql:';

function isLocalTestOrigin(value){
 try{
  const url=new URL(value);
  return url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)&&!url.username&&!url.password&&url.pathname==='/'&&!url.search&&!url.hash;
 }catch{return false;}
}

if(origin){
 let databaseUrl;
 try{databaseUrl=new URL(process.env.DATABASE_URL);}catch{throw new Error('La integración requiere DATABASE_URL local.');}
 if(!isLocalTestOrigin(origin)||process.env.NODE_ENV!=='development'||!isPostgresUrl(databaseUrl)||!isLoopbackDatabase(databaseUrl)||!databaseUser(databaseUrl)||process.env.BHS_ALLOW_INTEGRATION_MUTATIONS!=='1'||typeof process.env.DEMO_PASSWORD!=='string'||process.env.DEMO_PASSWORD.length<12||!process.env.MIGRATION_DATABASE_URL){
  throw new Error('La integración requiere origen/PostgreSQL loopback, rol de migración distinto, NODE_ENV=development, contraseña demo válida y autorización explícita de mutación sintética.');
 }
 {
  try{migrationDatabaseUrl=new URL(process.env.MIGRATION_DATABASE_URL);}catch{throw new Error('MIGRATION_DATABASE_URL debe apuntar a la misma base sintética local.');}
  if(!isPostgresUrl(migrationDatabaseUrl)||!isLoopbackDatabase(migrationDatabaseUrl)||databaseTarget(migrationDatabaseUrl)!==databaseTarget(databaseUrl)||!databaseUser(migrationDatabaseUrl)||databaseUser(migrationDatabaseUrl)===databaseUser(databaseUrl)){
   throw new Error('La integración solo acepta MIGRATION_DATABASE_URL loopback en la misma base y con un rol distinto.');
  }
 }
}

test('Acceso real entre usuarios, persistencia, CSRF, revocación y entregas privadas',{skip:!origin},async t=>{
 assert.ok(isLocalTestOrigin(origin),'Solo se permiten pruebas contra un origen HTTP local exacto.');
 const crossOriginLogin=await fetch(origin+'/api/auth/login',{method:'POST',headers:{Origin:'https://attacker.invalid','Content-Type':'application/json'},body:JSON.stringify({email:'nobody@demo.invalid',password:process.env.DEMO_PASSWORD})});
 assert.equal(crossOriginLogin.status,403,'El login debe rechazar orígenes cruzados antes de procesar credenciales.');
 const readiness=await fetch(origin+'/api/health',{headers:{Accept:'application/json'}});
 assert.equal(readiness.status,200,'PostgreSQL, migraciones y permisos deben estar listos antes de la integración.');
 assert.equal(readiness.headers.get('cache-control'),'private, no-store','Readiness no debe quedar guardada en cachés compartidos.');
 assert.deepEqual(await readiness.json(),{ok:true},'El endpoint público de readiness no debe revelar diagnósticos ni datos operativos.');

 async function login(email,password=process.env.DEMO_PASSWORD){
  const response=await fetch(origin+'/api/auth/login',{
   method:'POST',
   headers:{Origin:origin,'Content-Type':'application/json'},
   body:JSON.stringify({email:email+'@demo.invalid',password})
  });
  assert.equal(response.status,200,`No se pudo iniciar sesión de demo: ${email}.`);
  const setCookie=response.headers.get('set-cookie')||'';
  assert.match(setCookie,/^bhs_session=[a-f0-9]{64};/,'La sesión de desarrollo debe usar un token aleatorio opaco.');
  assert.match(setCookie,/; Path=\//i);
  assert.match(setCookie,/; HttpOnly(?:;|$)/i);
  assert.match(setCookie,/; SameSite=Strict(?:;|$)/i);
  assert.match(setCookie,/; Max-Age=28800(?:;|$)/i);
  assert.doesNotMatch(setCookie,/;\s*Domain=/i,'La cookie de sesión no debe fijarse a un dominio amplio.');
  const session={cookie:setCookie.split(';')[0],csrf:''};
  sessions.push(session);
  session.csrf=(await response.json()).csrf;
  return session;
 }

 async function request(session,url,method='GET',data,csrf=session.csrf){
  return fetch(origin+url,{
   method,
   headers:{Cookie:session.cookie,Origin:origin,'Content-Type':'application/json','X-CSRF-Token':csrf},
   body:data?JSON.stringify(data):undefined
  });
 }

 async function adminAuditItems(){
  const response=await request(admin,'/api/audit');
  assert.equal(response.status,200,'Administración debe poder consultar la vista reducida de auditoría.');
  return (await response.json()).items;
 }

 const sessions=[];
 let admin=null,recordId=null,recordVersion=1,taskId=null,taskVersion=1,privacyRequestId=null,idleSessionHash=null,syntheticUserId=null,syntheticUserEmail='',syntheticAssignmentStudentId=null,changedPassword='';
 const roleWriteRecords=[];
 const syntheticLoginEmails=[];
 t.after(async()=>{
  const cleanupFailures=[];
  if(recordId!==null&&admin){
   try{
    const response=await request(admin,'/api/records/notas/'+recordId,'DELETE',{version:recordVersion});
    if(response.status!==200)cleanupFailures.push('No se eliminó el registro sintético '+recordId+'.');
   }catch{cleanupFailures.push('Falló la limpieza del registro sintético '+recordId+'.');}
  }
  if(taskId!==null&&admin){
   try{
    const response=await request(admin,'/api/records/tareas/'+taskId,'DELETE',{version:taskVersion});
    if(response.status!==200)cleanupFailures.push('No se eliminó la tarea sintética '+taskId+'.');
   }catch{cleanupFailures.push('Falló la limpieza de la tarea sintética '+taskId+'.');}
  }
  for(const item of roleWriteRecords){
   try{const response=await request(admin,`/api/records/${item.module}/${item.id}`,'DELETE',{version:item.version});if(response.status!==200)cleanupFailures.push('No se eliminó el registro sintético del rol '+item.module+' '+item.id+'.');}
   catch{cleanupFailures.push('Falló la limpieza del registro sintético del rol '+item.module+' '+item.id+'.');}
  }
  const logoutResults=await Promise.allSettled(sessions.map(async session=>{
   let csrf=session.csrf;
   if(!csrf){
    const profile=await fetch(origin+'/api/me',{headers:{Cookie:session.cookie,Accept:'application/json'}});
    if(profile.ok)csrf=(await profile.json()).csrf;
   }
   return request(session,'/api/auth/logout','POST',{},csrf);
  }));
  for(const result of logoutResults){
   if(result.status==='rejected'||![200,401].includes(result.value.status))cleanupFailures.push('No se pudo confirmar el cierre de una sesión de prueba.');
  }
  if((privacyRequestId!==null||idleSessionHash!==null||syntheticUserId!==null||syntheticLoginEmails.length>0)&&migrationDatabaseUrl){
   const cleanupClient=new pg.Client({connectionString:migrationDatabaseUrl.href});
   try{
    await cleanupClient.connect();
    await cleanupClient.query('BEGIN');
    if(syntheticLoginEmails.length){
     const localAddresses=['127.0.0.1','::1','::ffff:127.0.0.1'];
     const loginAttemptKeys=localAddresses.flatMap(address=>[privateDigest(address+'|*'),...syntheticLoginEmails.map(email=>privateDigest(address+'|'+email))]);
     await cleanupClient.query('DELETE FROM login_attempts WHERE key=ANY($1::text[])',[loginAttemptKeys]);
    }
    if(idleSessionHash!==null)await cleanupClient.query('DELETE FROM sessions WHERE id_hash=$1',[idleSessionHash]);
    const syntheticRecordIds=[recordId,taskId,...roleWriteRecords.map(item=>item.id)].filter(id=>id!==null);
    if(syntheticRecordIds.length)await cleanupClient.query('DELETE FROM audit WHERE record_id=ANY($1::integer[])',[syntheticRecordIds]);
    if(privacyRequestId!==null){
     const auditActions=[`CREATE privacy request ${privacyRequestId}`,`UPDATE privacy request ${privacyRequestId} status awaiting_information`,`UPDATE privacy request ${privacyRequestId} status answered`];
     await cleanupClient.query('DELETE FROM audit WHERE action=ANY($1::text[])',[auditActions]);
     await cleanupClient.query('DELETE FROM privacy_request_events WHERE request_id=$1',[privacyRequestId]);
     const deletedRequest=await cleanupClient.query('DELETE FROM privacy_requests WHERE id=$1',[privacyRequestId]);
     if(deletedRequest.rowCount!==1)cleanupFailures.push('No se eliminó la solicitud sintética de privacidad.');
    }
    if(syntheticUserId!==null){
     const userAuditActions=[`CREATE user ${syntheticUserId}`,`UPDATE user ${syntheticUserId} fields active`,`UPDATE user ${syntheticUserId} fields password`,`UPDATE user ${syntheticUserId} fields role`,...(syntheticAssignmentStudentId===null?[]:[`POST assignment user ${syntheticUserId} student ${syntheticAssignmentStudentId}`,`DELETE assignment user ${syntheticUserId} student ${syntheticAssignmentStudentId}`])];
     await cleanupClient.query("DELETE FROM audit WHERE action=ANY($1::text[]) OR (user_id=$2 AND action IN ('CHANGE password','REVOKE other sessions'))",[userAuditActions,syntheticUserId]);
     if(syntheticAssignmentStudentId!==null)await cleanupClient.query('DELETE FROM student_access WHERE user_id=$1 AND student_id=$2',[syntheticUserId,syntheticAssignmentStudentId]);
     const deletedUser=await cleanupClient.query('DELETE FROM users WHERE id=$1 AND email=$2',[syntheticUserId,syntheticUserEmail]);
     if(deletedUser.rowCount!==1)cleanupFailures.push('No se eliminó la cuenta sintética de ciclo de sesión.');
    }
    await cleanupClient.query('COMMIT');
   }catch{try{await cleanupClient.query('ROLLBACK');}catch{}cleanupFailures.push('Falló la limpieza transaccional de la cuenta sintética de ciclo de sesión.');}
   finally{try{await cleanupClient.end();}catch{cleanupFailures.push('No se pudo cerrar la conexión de limpieza de la cuenta sintética.');}}
  }
  if(cleanupFailures.length)throw new Error(cleanupFailures.join(' '));
 });

 async function trackedLogin(email){
  const session=await login(email);
  if(email==='admin1')admin=session;
  return session;
 }

 admin=await trackedLogin('admin1');
 const guardian=await trackedLogin('acudiente7');
 const teacher=await trackedLogin('docente5');
 const coordinator=await trackedLogin('coordinacion2');
 const treasurer=await trackedLogin('tesoreria3');
 const teacherPrimary=await trackedLogin('docente4');
 const guardianPrimary=await trackedLogin('acudiente6');

 if(process.env.MIGRATION_DATABASE_URL){
  const bootstrapPassword='synthetic-bootstrap-attempt-must-not-be-created';
  const bootstrap=spawnSync(process.execPath,['server/bootstrap-admin.js'],{
   cwd:process.cwd(),
   env:{...process.env,NODE_ENV:'production',BHS_BOOTSTRAP_ADMIN_NAME:'Cuenta sintética',BHS_BOOTSTRAP_ADMIN_EMAIL:'bootstrap-attempt@demo.invalid',BHS_BOOTSTRAP_ADMIN_PASSWORD:bootstrapPassword},
   encoding:'utf8',
   timeout:15_000
  });
  assert.equal(bootstrap.status,1,bootstrap.stderr||bootstrap.stdout||'El bootstrap debe rechazar una base con datos existentes.');
  assert.match(bootstrap.stderr,/base de aplicación vacía/);
  assert.ok(!bootstrap.stderr.includes(bootstrapPassword),'La contraseña del intento sintético no debe aparecer en logs.');
 }

 if(migrationDatabaseUrl){
  const loginName='session-'+randomUUID();
  const initialPassword=process.env.DEMO_PASSWORD;
  changedPassword='Synthetic-password-rotated-2026';
  syntheticUserEmail=loginName+'@demo.invalid';
  const weakCreate=await request(admin,'/api/users','POST',{name:'Weak password synthetic account',email:syntheticUserEmail,role:'acudiente',active:true,password:'123456789012'});
  assert.equal(weakCreate.status,400,'El alta HTTP debe rechazar una contraseña común.');
  const createdUserResponse=await request(admin,'/api/users','POST',{
   name:'Session lifecycle synthetic account',email:syntheticUserEmail,role:'acudiente',active:true,password:initialPassword
  });
  assert.equal(createdUserResponse.status,200);
  const createdUser=await createdUserResponse.json();
  syntheticUserId=createdUser.id;
  assert.ok(Number.isSafeInteger(syntheticUserId)&&syntheticUserId>0);
  assert.ok(Number.isSafeInteger(createdUser.version)&&createdUser.version>0,'La creación debe devolver la versión inicial de la cuenta.');
  const createdUserAudit=(await adminAuditItems()).find(item=>item.action===`CREATE user ${syntheticUserId}`);
  assert.ok(createdUserAudit,'La creación de la cuenta debe quedar registrada.');
  assert.ok(!createdUserAudit.action.includes(syntheticUserEmail));
  assert.ok(!createdUserAudit.action.includes(initialPassword));

  const firstSession=await login(loginName,initialPassword);
  const secondSession=await login(loginName,initialPassword);
  const deactivate=await request(admin,'/api/users/'+syntheticUserId,'PUT',{
   version:createdUser.version,name:'Session lifecycle synthetic account',email:syntheticUserEmail,role:'acudiente',active:false
  });
  assert.equal(deactivate.status,200);
  const deactivatedUser=await deactivate.json();
  assert.equal(deactivatedUser.version,createdUser.version+1);
  assert.equal((await request(firstSession,'/api/me')).status,401,'Desactivar la cuenta revoca la sesión que estaba abierta.');
  assert.equal((await request(secondSession,'/api/me')).status,401,'Desactivar la cuenta revoca todas sus sesiones.');
  const disabledLogin=await fetch(origin+'/api/auth/login',{
   method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
   body:JSON.stringify({email:syntheticUserEmail,password:initialPassword})
  });
  assert.equal(disabledLogin.status,401,'Una cuenta desactivada no debe iniciar sesión.');

  const reactivate=await request(admin,'/api/users/'+syntheticUserId,'PUT',{
   version:deactivatedUser.version,name:'Session lifecycle synthetic account',email:syntheticUserEmail,role:'acudiente',active:true
  });
  assert.equal(reactivate.status,200);
  const reactivatedUser=await reactivate.json();
  assert.equal(reactivatedUser.version,deactivatedUser.version+1);
  assert.equal((await request(firstSession,'/api/me')).status,401,'Reactivar la cuenta no debe resucitar cookies revocadas.');
  const temporaryPassword='Synthetic-admin-reset-2026';
  const adminReset=await request(admin,'/api/users/'+syntheticUserId,'PUT',{
   version:reactivatedUser.version,name:'Session lifecycle synthetic account',email:syntheticUserEmail,role:'acudiente',active:true,password:temporaryPassword
  });
  assert.equal(adminReset.status,200,'Un administrador puede emitir una nueva contraseña para recuperar la cuenta.');
  const resetUser=await adminReset.json();
  assert.equal(resetUser.version,reactivatedUser.version+1);
  const resetUserAudit=(await adminAuditItems()).find(item=>item.action===`UPDATE user ${syntheticUserId} fields password`);
  assert.ok(resetUserAudit,'El restablecimiento debe quedar registrado como cambio de clave.');
  assert.ok(!resetUserAudit.action.includes(temporaryPassword));
  assert.equal((await request(firstSession,'/api/me')).status,401,'El reset administrativo revoca las sesiones anteriores.');
  assert.equal((await request(secondSession,'/api/me')).status,401,'El reset administrativo revoca todas las sesiones anteriores.');
  const preResetPasswordLogin=await fetch(origin+'/api/auth/login',{
   method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
   body:JSON.stringify({email:syntheticUserEmail,password:initialPassword})
  });
  assert.equal(preResetPasswordLogin.status,401,'La contraseña reemplazada por administración deja de autenticar.');
  const roleSession=await login(loginName,temporaryPassword);
  const secondRoleSession=await login(loginName,temporaryPassword);
  const roleChange=await request(admin,'/api/users/'+syntheticUserId,'PUT',{
   version:resetUser.version,name:'Session lifecycle synthetic account',email:syntheticUserEmail,role:'docente',active:true
  });
  assert.equal(roleChange.status,200,'El cambio de rol debe poder aplicarse al perfil sintético sin asignaciones.');
  const roleChangedUser=await roleChange.json();
  assert.equal(roleChangedUser.version,resetUser.version+1);
  assert.equal((await request(roleSession,'/api/me')).status,401,'Cambiar el rol revoca la sesión activa.');
  assert.equal((await request(secondRoleSession,'/api/me')).status,401,'Cambiar el rol revoca todas las sesiones de la cuenta.');
  const roleRestore=await request(admin,'/api/users/'+syntheticUserId,'PUT',{
   version:roleChangedUser.version,name:'Session lifecycle synthetic account',email:syntheticUserEmail,role:'acudiente',active:true
  });
  assert.equal(roleRestore.status,200);
  const restoredRoleUser=await roleRestore.json();
  assert.equal(restoredRoleUser.version,roleChangedUser.version+1);
  const activeSession=await login(loginName,temporaryPassword);
  const otherActiveSession=await login(loginName,temporaryPassword);

  const weakChange=await request(activeSession,'/api/auth/password','POST',{current:temporaryPassword,password:'123456789012'});
  assert.equal(weakChange.status,400,'El cambio HTTP debe rechazar una contraseña común sin consumir el cupo de verificación.');
  const passwordChange=await request(activeSession,'/api/auth/password','POST',{current:temporaryPassword,password:changedPassword});
  assert.equal(passwordChange.status,200);
  const clearedPasswordCookie=passwordChange.headers.get('set-cookie')||'';
  assert.match(clearedPasswordCookie,/Max-Age=0/,'La contraseña cambiada debe borrar la cookie actual.');
  assert.match(clearedPasswordCookie,/HttpOnly/i);
  assert.match(clearedPasswordCookie,/SameSite=Strict/i);
  assert.doesNotMatch(clearedPasswordCookie,/;\s*Domain=/i);
  assert.equal((await request(activeSession,'/api/me')).status,401,'La sesión que cambió contraseña se revoca.');
  assert.equal((await request(otherActiveSession,'/api/me')).status,401,'El cambio de contraseña revoca todas las sesiones.');

  const oldPasswordLogin=await fetch(origin+'/api/auth/login',{
   method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
   body:JSON.stringify({email:syntheticUserEmail,password:initialPassword})
  });
  assert.equal(oldPasswordLogin.status,401,'La contraseña anterior no debe seguir autenticando.');
  const temporaryPasswordLogin=await fetch(origin+'/api/auth/login',{
   method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
   body:JSON.stringify({email:syntheticUserEmail,password:temporaryPassword})
  });
  assert.equal(temporaryPasswordLogin.status,401,'La contraseña temporal administrativa deja de autenticar tras cambiarla.');
  const rotatedSession=await login(loginName,changedPassword);
  const otherRotatedSession=await login(loginName,changedPassword);
  assert.equal((await request(rotatedSession,'/api/me')).status,200);
  assert.equal((await request(rotatedSession,'/api/auth/revoke-other-sessions','POST',{},'')).status,403,'Las escrituras autenticadas deben requerir token CSRF presente.');
  assert.equal((await request(rotatedSession,'/api/auth/revoke-other-sessions','POST',{},'wrong')).status,403);
  assert.equal((await request(rotatedSession,'/api/auth/revoke-other-sessions','POST',{unexpected:true})).status,400);
  const sessionRevocation=await request(rotatedSession,'/api/auth/revoke-other-sessions','POST',{});
  assert.equal(sessionRevocation.status,200);
  assert.ok((await sessionRevocation.json()).revoked>=1);
  assert.equal((await request(otherRotatedSession,'/api/me')).status,401,'La revocación deja inactiva la otra sesión sintética.');
  assert.equal((await request(rotatedSession,'/api/me')).status,200,'La sesión actual permanece activa tras revocar las otras.');
  const logout=await request(rotatedSession,'/api/auth/logout','POST',{});
  assert.equal(logout.status,200);
  const clearedLogoutCookie=logout.headers.get('set-cookie')||'';
  assert.match(clearedLogoutCookie,/Max-Age=0/,'Cerrar sesión debe borrar la cookie del navegador.');
  assert.match(clearedLogoutCookie,/HttpOnly/i);
  assert.match(clearedLogoutCookie,/SameSite=Strict/i);
  assert.doesNotMatch(clearedLogoutCookie,/;\s*Domain=/i);
  assert.equal((await request(rotatedSession,'/api/me')).status,401,'Una sesión cerrada no debe volver a autenticarse.');
 }

 const studentOwner=await trackedLogin('estudiante8');
 const studentOther=await trackedLogin('estudiante9');
 const studentThird=await trackedLogin('estudiante10');
 const readableAcademic=['notas','tareas','asistencia','comunicados','observaciones'];
 const allModules=[...readableAcademic,'pagos'];
 const roleMatrix=[
  [admin,allModules,allModules],
  [coordinator,allModules,readableAcademic],
  [treasurer,['pagos'],['pagos']],
  [teacher,['notas','tareas','asistencia','comunicados','observaciones'],['notas','tareas','asistencia','observaciones']],
  [teacherPrimary,readableAcademic,['notas','tareas','asistencia','observaciones']],
  [guardian,allModules,[]],
  [guardianPrimary,allModules,[]],
  [studentOwner,readableAcademic,[]],
  [studentOther,readableAcademic,[]],
  [studentThird,readableAcademic,[]],
 ];
 for(const [account,readable,writable]of roleMatrix){const response=await request(account,'/api/me');assert.equal(response.status,200);const profile=await response.json();assert.deepEqual(profile.modules,readable);assert.deepEqual(profile.writable,writable);}
 assert.equal((await request(teacher,'/api/records/pagos')).status,403,'Docentes no consultan pagos.');
 assert.equal((await request(studentOwner,'/api/records/pagos')).status,403,'Estudiantes no consultan pagos.');
 assert.equal((await request(treasurer,'/api/records/notas')).status,403,'Tesorería no consulta módulos académicos.');
 const coordinatorStudentsResponse=await request(coordinator,'/api/students');assert.equal(coordinatorStudentsResponse.status,200);const coordinatorStudents=await coordinatorStudentsResponse.json();assert.equal(coordinatorStudents.length,3);
 const guardianStudentsForPayments=await request(guardian,'/api/students');assert.equal(guardianStudentsForPayments.status,200);const guardianStudentIdsForPayments=new Set((await guardianStudentsForPayments.json()).map(item=>item.id));
 const teacherStudentsResponse=await request(teacherPrimary,'/api/students');assert.equal(teacherStudentsResponse.status,200);const teacherStudentIds=new Set((await teacherStudentsResponse.json()).map(item=>item.id));assert.equal(teacherStudentIds.size,2);
 const thirdStudentProfile=await request(studentThird,'/api/students');assert.equal(thirdStudentProfile.status,200);const thirdStudentId=(await thirdStudentProfile.json())[0].id;
 const treasuryStudents=await request(treasurer,'/api/students');assert.equal(treasuryStudents.status,200);assert.ok((await treasuryStudents.json()).every(item=>Object.keys(item).sort().join(',')==='id,name'));
 const coordinatorPayments=await request(coordinator,'/api/records/pagos');assert.equal(coordinatorPayments.status,200);assert.equal((await coordinatorPayments.json()).items.length,3);
 const guardianPayments=await request(guardian,'/api/records/pagos');assert.equal(guardianPayments.status,200);assert.ok((await guardianPayments.json()).items.every(item=>guardianStudentIdsForPayments.has(item.student_id)),'El acudiente solo ve pagos de estudiantes asignados.');
 const teacherGrades=await request(teacherPrimary,'/api/records/notas');assert.equal(teacherGrades.status,200);assert.ok((await teacherGrades.json()).every(item=>teacherStudentIds.has(item.student_id)),'El docente solo ve notas de los perfiles asignados.');
 for(const [account,module]of [[coordinator,'pagos'],[guardian,'pagos'],[teacher,'pagos'],[studentOwner,'pagos'],[treasurer,'notas']])assert.equal((await request(account,'/api/records/'+module,'POST',{})).status,403,`${module}: el rol no autorizado debe recibir 403 antes de validar el cuerpo.`);
 const unassignedStudentForGuardian=coordinatorStudents.find(item=>!guardianStudentIdsForPayments.has(item.id));assert.ok(unassignedStudentForGuardian);
 const coordinatorRecord=await request(coordinator,'/api/records/notas','POST',{title:'Synthetic coordinator note',detail:'Nota de integración sintética; sin validez académica.',studentId:unassignedStudentForGuardian.id,metadata:{subject:'Integración',score:4,period:1}});assert.equal(coordinatorRecord.status,200);const coordinatorRecordId=(await coordinatorRecord.json()).id;roleWriteRecords.push({module:'notas',id:coordinatorRecordId,version:1});
 const guardianNotesAfterCoordinatorWrite=await request(guardian,'/api/records/notas');assert.equal(guardianNotesAfterCoordinatorWrite.status,200);assert.ok(!(await guardianNotesAfterCoordinatorWrite.json()).some(item=>item.id===coordinatorRecordId),'Un acudiente no debe ver notas del perfil no asignado.');
 const treasurerRecord=await request(treasurer,'/api/records/pagos','POST',{title:'Synthetic treasury payment',detail:'Pago de integración ficticio; no procesar.',studentId:thirdStudentId,metadata:{amount:12345,due:'2099-01-01',status:'pendiente'}});assert.equal(treasurerRecord.status,200);roleWriteRecords.push({module:'pagos',id:(await treasurerRecord.json()).id,version:1});
 const ownerProfilesResponse=await request(studentOwner,'/api/students');
 assert.equal(ownerProfilesResponse.status,200);
 const ownerProfiles=await ownerProfilesResponse.json();
 assert.equal(ownerProfiles.length,1,'La cuenta de estudiante debe ver solo su perfil vinculado.');
 syntheticAssignmentStudentId=ownerProfiles[0].id;
 const guardianAssignment=await request(admin,'/api/assignments','POST',{userId:syntheticUserId,studentId:syntheticAssignmentStudentId});
 assert.equal(guardianAssignment.status,200,'Administración puede asignar el perfil sintético al acudiente sintético.');
 const linkedGuardian=await login(syntheticUserEmail.replace('@demo.invalid',''),changedPassword);
 const linkedProfilesResponse=await request(linkedGuardian,'/api/students');
 assert.equal(linkedProfilesResponse.status,200);
 assert.ok((await linkedProfilesResponse.json()).some(student=>student.id===syntheticAssignmentStudentId),'El acudiente ve el perfil mientras el vínculo está activo.');
 assert.equal((await request(linkedGuardian,'/api/records/notas?studentId='+syntheticAssignmentStudentId)).status,200,'El vínculo activo permite consultar las calificaciones del perfil asignado.');
 const guardianUnassignment=await request(admin,'/api/assignments','DELETE',{userId:syntheticUserId,studentId:syntheticAssignmentStudentId});
 assert.equal(guardianUnassignment.status,200);
 assert.equal((await request(linkedGuardian,'/api/me')).status,401,'Retirar el vínculo revoca la sesión que tenía acceso al perfil.');
 const unlinkedGuardian=await login(syntheticUserEmail.replace('@demo.invalid',''),changedPassword);
 const unlinkedProfilesResponse=await request(unlinkedGuardian,'/api/students');
 assert.equal(unlinkedProfilesResponse.status,200);
 assert.ok(!(await unlinkedProfilesResponse.json()).some(student=>student.id===syntheticAssignmentStudentId),'Una sesión nueva no recupera acceso a un perfil cuyo vínculo fue retirado.');
 assert.equal((await request(unlinkedGuardian,'/api/records/notas?studentId='+syntheticAssignmentStudentId)).status,403,'Una sesión nueva tampoco puede consultar calificaciones del perfil desvinculado.');
 const taskCreated=await request(admin,'/api/records/tareas','POST',{
  title:'Synthetic task isolation test',detail:'Tarea sintética para probar la privacidad de entregas.',studentId:ownerProfiles[0].id,metadata:{subject:'Integración',due:'2099-01-01'}
 });
 assert.equal(taskCreated.status,200);
 taskId=(await taskCreated.json()).id;
 assert.ok(Number.isSafeInteger(taskId)&&taskId>0);

 const initialSubmission=await request(studentOwner,'/api/records/tareas/'+taskId+'/submit');
 assert.equal(initialSubmission.status,200);
 assert.deepEqual(await initialSubmission.json(),[]);
 assert.equal((await request(studentOther,'/api/records/tareas/'+taskId+'/submit')).status,404,'Otro estudiante no debe leer una entrega ajena.');
 assert.equal((await request(guardian,'/api/records/tareas/'+taskId+'/submit')).status,404,'Un acudiente sin acceso al perfil no debe leer la entrega.');
 assert.equal((await request(studentOther,'/api/records/tareas/'+taskId+'/submit','POST',{content:'Intento ajeno de entregar trabajo.'})).status,404);
 const submitted=await request(studentOwner,'/api/records/tareas/'+taskId+'/submit','POST',{content:'Respuesta sintética privada del estudiante propietario.'});
 assert.equal(submitted.status,200);
 const ownerSubmission=await request(studentOwner,'/api/records/tareas/'+taskId+'/submit');
 assert.equal(ownerSubmission.status,200);
 assert.equal((await ownerSubmission.json())[0]?.content,'Respuesta sintética privada del estudiante propietario.');
 assert.equal((await request(studentOther,'/api/records/tareas/'+taskId+'/submit')).status,404);
 const adminSubmission=await request(admin,'/api/records/tareas/'+taskId+'/submit');
 assert.equal(adminSubmission.status,200,'Administración autorizada puede consultar la entrega.');
 assert.equal((await adminSubmission.json())[0]?.content,'Respuesta sintética privada del estudiante propietario.');

 assert.equal((await request(guardian,'/api/me')).status,200);

 const privacyRequest=await request(guardian,'/api/privacy-requests','POST',{
  requestType:'consulta',right:'acceso',details:'Solicitud sintética de integración para validar el historial y los permisos.'
 });
 assert.equal(privacyRequest.status,201);
 const privacyRequestCreated=await privacyRequest.json();
 privacyRequestId=privacyRequestCreated.id;
 assert.match(String(privacyRequestCreated.id),/^[1-9]\d{0,18}$/,'El identificador BIGINT debe conservarse como decimal positivo.');
 assert.equal(privacyRequestCreated.status,'identity_check');
 assert.equal((await request(guardian,'/api/privacy-requests/'+privacyRequestCreated.id,'PUT',{
  version:1,status:'in_review',identityVerified:false,internalNote:'Revisión sintética de integración',resolution:''
 })).status,403,'El solicitante no puede administrar el estado de su solicitud.');
 const requesterPrivacyPage=await request(guardian,'/api/privacy-requests');
 assert.equal(requesterPrivacyPage.status,200);
 const requesterPrivacyItems=(await requesterPrivacyPage.json()).items;
 const ownPrivacyRequest=requesterPrivacyItems.find(item=>item.id===privacyRequestCreated.id);
 assert.ok(ownPrivacyRequest);
 assert.equal(ownPrivacyRequest.details,'Solicitud sintética de integración para validar el historial y los permisos.');
 assert.equal(Object.hasOwn(ownPrivacyRequest,'internal_note'),false,'El solicitante no debe recibir la nota interna de administración.');
 assert.equal((await request(admin,'/api/privacy-requests?unexpected=1')).status,400);
 const adminPrivacyPage=await request(admin,'/api/privacy-requests');
 assert.equal(adminPrivacyPage.status,200);
 const adminPrivacyItems=(await adminPrivacyPage.json()).items;
 const managedPrivacyRequest=adminPrivacyItems.find(item=>item.id===privacyRequestCreated.id);
 assert.ok(managedPrivacyRequest);
 assert.ok(Array.isArray(managedPrivacyRequest.events));
 assert.ok(managedPrivacyRequest.events.some(event=>event.event_type==='created'));
 assert.equal((await request(admin,'/api/privacy-requests/'+privacyRequestCreated.id,'PUT',{
  version:1,status:'awaiting_information',identityVerified:false,internalNote:'Se requiere información adicional',resolution:''
 })).status,400,'No se debe solicitar información sin explicar qué falta.');
 const awaitingInformation=await request(admin,'/api/privacy-requests/'+privacyRequestCreated.id,'PUT',{
  version:1,status:'awaiting_information',identityVerified:false,internalNote:'Validación sintética; se solicita aclaración.',resolution:'Aporta una aclaración adicional para continuar con esta solicitud.'
 });
 assert.equal(awaitingInformation.status,200);
 const awaitingBody=await awaitingInformation.json();
 assert.equal(awaitingBody.status,'awaiting_information');
 assert.equal(awaitingBody.version,2);
 assert.equal((await request(admin,'/api/privacy-requests/'+privacyRequestCreated.id,'PUT',{
  version:1,status:'in_review',identityVerified:false,internalNote:'Escritura obsoleta',resolution:''
 })).status,409,'La versión obsoleta debe producir conflicto y no sobrescribir el trámite.');
 assert.equal((await request(guardian,'/api/privacy-requests/'+privacyRequestCreated.id,'POST',{
  details:'Aclaración sintética enviada por el solicitante para continuar la prueba.'
 })).status,200);
 assert.equal((await request(guardian,'/api/privacy-requests/'+privacyRequestCreated.id,'POST',{
  details:'No debe aceptar una segunda aclaración después del cambio de estado.'
 })).status,409);
 const answered=await request(admin,'/api/privacy-requests/'+privacyRequestCreated.id,'PUT',{
  version:3,status:'answered',identityVerified:false,internalNote:'Revisión sintética finalizada.',resolution:'Respuesta sintética registrada para validar el flujo de integración.'
 });
 assert.equal(answered.status,409,'No debe marcarse respondida sin verificación de identidad.');
 const verifiedAnswer=await request(admin,'/api/privacy-requests/'+privacyRequestCreated.id,'PUT',{
  version:3,status:'answered',identityVerified:true,internalNote:'Identidad verificada manualmente para este registro sintético.',resolution:'Respuesta sintética registrada para validar el flujo de integración.'
 });
 assert.equal(verifiedAnswer.status,200);
 const answeredBody=await verifiedAnswer.json();
 assert.equal(answeredBody.status,'answered');
 assert.equal(answeredBody.version,4);
 const answeredRequesterPage=await request(guardian,'/api/privacy-requests');
 assert.equal(answeredRequesterPage.status,200);
 const answeredRequesterItem=(await answeredRequesterPage.json()).items.find(item=>item.id===privacyRequestCreated.id);
 assert.ok(answeredRequesterItem);
 assert.equal(answeredRequesterItem.resolution,'Respuesta sintética registrada para validar el flujo de integración.');
 assert.equal(Object.hasOwn(answeredRequesterItem,'internal_note'),false);
 const privacyAuditItems=(await adminAuditItems()).filter(item=>item.action.includes(`privacy request ${privacyRequestCreated.id}`));
 assert.ok(privacyAuditItems.length>=3,'La creación y los cambios de estado deben quedar en auditoría.');
 for(const sensitiveValue of ['Solicitud sintética de integración para validar el historial y los permisos.','Validación sintética; se solicita aclaración.','Se requiere información adicional','Aporta una aclaración adicional para continuar con esta solicitud.','Aclaración sintética enviada por el solicitante para continuar la prueba.','Respuesta sintética registrada para validar el flujo de integración.']){
  assert.ok(privacyAuditItems.every(item=>!item.action.includes(sensitiveValue)),'La auditoría no debe copiar detalles, notas ni resoluciones de una solicitud de privacidad.');
 }

 const invalidLoginQuery=await fetch(origin+'/api/auth/login?unexpected=1',{
  method:'POST',
  headers:{Origin:origin,'Content-Type':'application/json'},
  body:JSON.stringify({email:'admin1@demo.invalid',password:process.env.DEMO_PASSWORD})
 });
 assert.equal(invalidLoginQuery.status,400);

 const demoStudentsResponse=await request(admin,'/api/students');
 assert.equal(demoStudentsResponse.status,200);
 const demoStudents=await demoStudentsResponse.json();
 const guardianStudentsResponse=await request(guardian,'/api/students');
 assert.equal(guardianStudentsResponse.status,200);
 const guardianStudents=await guardianStudentsResponse.json();
 const guardianStudentIds=new Set(guardianStudents.map(student=>student.id));
 const unassignedStudent=demoStudents.find(student=>!guardianStudentIds.has(student.id));
 assert.ok(unassignedStudent,'Debe existir un perfil de demo fuera del acceso del acudiente.');
 const data={title:'Integration test record',detail:'Synthetic',studentId:unassignedStudent.id,metadata:{subject:'Inglés',score:4,period:1}};

 assert.equal((await request(guardian,'/api/admin/students?q=')).status,403);
 const studentPageResponse=await request(admin,'/api/admin/students?q=');
 assert.equal(studentPageResponse.status,200);
 const studentPage=await studentPageResponse.json();
 assert.ok(Array.isArray(studentPage.items));
 assert.ok(studentPage.items.length<=100);
 assert.equal(typeof studentPage.hasMore,'boolean');
 assert.equal(studentPage.hasMore,studentPage.nextAfter!==null);
 if(studentPage.hasMore){
  assert.equal(studentPage.items.length,100);
  assert.equal(studentPage.items.at(-1).id,studentPage.nextAfter);
 }
 assert.equal((await request(admin,'/api/admin/students?q=a&q=b')).status,400);
 assert.equal((await request(admin,'/api/admin/students?q='+encodeURIComponent('a'.repeat(121)))).status,400);

 assert.equal((await request(guardian,'/api/admin/assignments?q=')).status,403);
 const assignmentPageResponse=await request(admin,'/api/admin/assignments?q=');
 assert.equal(assignmentPageResponse.status,200);
 assert.equal(assignmentPageResponse.headers.get('cache-control'),'private, no-store');
 const assignmentPage=await assignmentPageResponse.json();
 assert.ok(Array.isArray(assignmentPage.items));
 assert.ok(assignmentPage.items.length<=100);
 assert.equal(typeof assignmentPage.hasMore,'boolean');
 assert.equal(assignmentPage.hasMore,assignmentPage.nextAfter!==null);
 if(assignmentPage.hasMore){
  assert.equal(assignmentPage.items.length,100);
  const last=assignmentPage.items.at(-1);
  assert.equal(assignmentPage.nextAfter,last.user_id+'.'+last.student_id);
 }
 assert.equal((await request(admin,'/api/admin/assignments?after=0.1')).status,400);
 assert.equal((await request(admin,'/api/admin/assignments?q='+encodeURIComponent('a'.repeat(121)))).status,400);
 assert.equal((await request(admin,'/api/admin/assignments?after=1.2147483648')).status,400);

 assert.equal((await request(teacher,'/api/records/notas','POST',data)).status,403);
 assert.equal((await request(admin,'/api/records/notas','POST',data,'wrong')).status,403);
 const created=await request(admin,'/api/records/notas','POST',data);
 assert.equal(created.status,200);
 recordId=(await created.json()).id;
 assert.ok(Number.isSafeInteger(recordId)&&recordId>0);

 assert.equal((await request(admin,'/api/me?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/auth/password?unexpected=1','POST',{current:'x',password:'x'})).status,400);
 assert.equal((await request(admin,'/api/auth/logout?unexpected=1','POST',{})).status,400);
 const guardianRecords=await (await request(guardian,'/api/records/notas')).json();
 assert.ok(!guardianRecords.some(record=>record.id===recordId));
 assert.equal((await request(guardian,'/api/records/notas/'+recordId,'DELETE')).status,404);
 const allRecords=await (await request(admin,'/api/records/notas')).json();
 const row=allRecords.find(record=>record.id===recordId);
 assert.ok(row);
  recordVersion=row.version;
  assert.equal((await request(admin,'/api/records/notas/'+recordId,'PUT',{...data,version:row.version})).status,200);
  recordVersion=row.version+1;
 assert.equal((await request(admin,'/api/records/notas/'+recordId,'PUT',{...data,version:row.version})).status,409);

 assert.equal((await request(guardian,'/api/users')).status,403);
 assert.equal((await request(teacher,'/api/users','POST',{
  name:'Unauthorized synthetic administrator',email:'unauthorized-admin@demo.invalid',role:'admin',active:true,password:'Synthetic-unprivileged-admin-2026'
 })).status,403,'Una cuenta docente no puede crear ni elevar usuarios a administrador.');
  assert.equal((await request(admin,'/api/users?unexpected=1')).status,400);
  const userPageResponse=await request(admin,'/api/users');
 assert.equal(userPageResponse.status,200);
 const userPage=await userPageResponse.json();
 assert.ok(Array.isArray(userPage.items));
 assert.ok(userPage.items.length<=100);
 for(const account of userPage.items){
  assert.ok(Number.isSafeInteger(account.id)&&account.id>0);
  assert.equal(typeof account.name,'string');
  assert.equal(typeof account.email,'string');
  assert.equal(typeof account.role,'string');
  assert.equal(typeof account.active,'boolean');
  assert.ok(Number.isSafeInteger(account.version)&&account.version>0);
 }
 const currentAdmin=userPage.items.find(account=>account.email==='admin1@demo.invalid');
 assert.ok(currentAdmin,'La cuenta administrativa sintética debe aparecer en la gestión de usuarios.');
 assert.equal((await request(admin,'/api/users/'+currentAdmin.id,'PUT',{
  version:currentAdmin.version,name:currentAdmin.name,email:currentAdmin.email,role:'acudiente',active:false
 })).status,400,'El administrador activo no puede desactivarse ni quitarse su propio rol.');
 assert.equal((await request(admin,'/api/me')).status,200,'El intento de auto-desactivación no debe cerrar la sesión del administrador.');
 assert.equal(typeof userPage.hasMore,'boolean');
 assert.equal(userPage.hasMore,userPage.nextAfter!==null);
 if(userPage.hasMore){
  assert.equal(userPage.items.length,100);
  assert.equal(userPage.items.at(-1).id,userPage.nextAfter);
 }
 assert.equal((await request(admin,'/api/users?q=a&q=b')).status,400);
 assert.equal((await request(admin,'/api/students?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/assignments')).status,400);
 assert.equal((await request(admin,'/api/assignments?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/records/pagos?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/records/pagos?before=1&before=2')).status,400);
 assert.equal((await request(admin,'/api/records/asistencia?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/records/tareas?before=1&before=2')).status,400);
 assert.equal((await request(admin,'/api/records/tareas?before=1')).status,400);
 assert.equal((await request(admin,'/api/dashboard/tasks?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/records/tareas/1/submit?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/audit?unexpected=1')).status,400);
 assert.equal((await request(admin,'/api/audit?before=1&before=2')).status,400);
 for(const privatePath of ['/server/db.js','/README.md','/SEGURIDAD.md','/CHECKPOINTS-SEGURIDAD.md','/.env.example','/scripts/migrate-supabase.ps1','/.gitignore','/portal/sw.js'])assert.equal((await fetch(origin+privatePath)).status,404,`${privatePath} no debe publicarse desde el servidor.`);
 assert.equal((await fetch(origin+'/portal/retire-legacy-service-worker.js')).status,200,'La interfaz actual debe poder retirar workers heredados.');

 // Earlier synthetic login checks share the loopback IP bucket. Reset only
 // that bounded test key before measuring the 50-attempt IP threshold.
 const rateLimitResetClient=new pg.Client({connectionString:migrationDatabaseUrl.href});
 try{
  await rateLimitResetClient.connect();
  const localAddresses=['127.0.0.1','::1','::ffff:127.0.0.1'];
  const ipKeys=localAddresses.map(address=>privateDigest(address+'|*'));
  await rateLimitResetClient.query('DELETE FROM login_attempts WHERE key=ANY($1::text[])',[ipKeys]);
 }finally{await rateLimitResetClient.end();}
 const throttledEmail='rate-limit-'+randomUUID()+'@demo.invalid';
 syntheticLoginEmails.push(throttledEmail);
 for(let attempt=1;attempt<=10;attempt++){
  const failedLogin=await fetch(origin+'/api/auth/login',{
   method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
   body:JSON.stringify({email:throttledEmail,password:'incorrect-synthetic-password'})
  });
  assert.equal(failedLogin.status,401,`El intento fallido ${attempt} debe conservar el mensaje de credenciales genérico.`);
 }
 const throttledLogin=await fetch(origin+'/api/auth/login',{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
  body:JSON.stringify({email:throttledEmail,password:'incorrect-synthetic-password'})
 });
 assert.equal(throttledLogin.status,429,'El undécimo intento para el mismo correo e IP debe quedar limitado.');
 assert.equal(throttledLogin.headers.get('retry-after'),'900');
 assert.match((await throttledLogin.json()).error,/Espera 15 minutos/);
 for(let attempt=1;attempt<=39;attempt++){
  const distributedEmail=`ip-limit-${attempt}-${randomUUID()}@demo.invalid`;
  syntheticLoginEmails.push(distributedEmail);
  const distributedLogin=await fetch(origin+'/api/auth/login',{
   method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
   body:JSON.stringify({email:distributedEmail,password:'incorrect-synthetic-password'})
  });
  assert.equal(distributedLogin.status,401,`El intento sintético de IP ${attempt} debe permanecer bajo el límite de 50.`);
 }
 const finalIpLimitEmail='ip-limit-final-'+randomUUID()+'@demo.invalid';
 syntheticLoginEmails.push(finalIpLimitEmail);
 const ipThrottledLogin=await fetch(origin+'/api/auth/login',{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
  body:JSON.stringify({email:finalIpLimitEmail,password:'incorrect-synthetic-password'})
 });
 assert.equal(ipThrottledLogin.status,429,'El intento 51 desde la misma IP debe quedar limitado aunque use otro correo.');
 assert.equal(ipThrottledLogin.headers.get('retry-after'),'900');

 const idleSessionClient=new pg.Client({connectionString:migrationDatabaseUrl.href});
 try{
  await idleSessionClient.connect();
  const adminUserId=(await idleSessionClient.query("SELECT id FROM users WHERE email='admin1@demo.invalid'")).rows[0]?.id;
  assert.ok(adminUserId,'La cuenta sintética admin1 debe existir para probar la limpieza de sesiones.');
  idleSessionHash='e2e-idle-'+randomUUID();
  await idleSessionClient.query("INSERT INTO sessions(id_hash,user_id,csrf,expires_at,last_seen) VALUES($1,$2,'synthetic-csrf',now()+interval '1 day',now()-interval '1 day')",[idleSessionHash,adminUserId]);
  const deadline=Date.now()+70_000;
  let removed=false;
  while(Date.now()<deadline){
   const present=(await idleSessionClient.query('SELECT EXISTS(SELECT 1 FROM sessions WHERE id_hash=$1) AS present',[idleSessionHash])).rows[0].present;
   if(!present){removed=true;break;}
   await new Promise(resolve=>setTimeout(resolve,1000));
  }
  assert.equal(removed,true,'El barrido periódico debe borrar sesiones inactivas aunque su vencimiento absoluto siga vigente.');
 }finally{await idleSessionClient.end();}
});
