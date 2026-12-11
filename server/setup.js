import {db,createDbPool} from './db.js';
import {hashPassword,modules} from './security.js';
import {todayInBogota} from './validation.js';
import {databaseTarget,databaseUser,isLoopbackDatabase} from './database-target.js';
import {migrationFiles,migrationChecksum,readMigration} from './migration-files.js';
import {operationalError,safeOperationalError} from './safe-error.js';
const addDays=(value,days)=>{const [year,month,day]=value.split('-').map(Number);return new Date(Date.UTC(year,month-1,day+days)).toISOString().slice(0,10);};
const quoteIdentifier=value=>'"'+String(value).replace(/"/g,'""')+'"';
let migrationDb=db;
let appUrl=null,migrationUrl=null;
let operationStage='validación inicial';
try{
 const setupMode=process.argv[2]||'migrate';
 if(!['migrate','seed'].includes(setupMode)||process.argv.length>3)throw operationalError('Modo inválido. Usa `migrate` o `seed`.');
 const seedMode=setupMode==='seed';
 if(seedMode&&process.env.NODE_ENV==='production')throw operationalError('Seed deshabilitado en producción.');
 if(seedMode&&!isLoopbackDatabase(new URL(process.env.DATABASE_URL)))throw operationalError('Seed demo solo permitido con una base PostgreSQL en loopback (localhost/127.0.0.0/8/::1).');
  if(process.env.MIGRATION_DATABASE_URL){
  appUrl=new URL(process.env.DATABASE_URL);migrationUrl=new URL(process.env.MIGRATION_DATABASE_URL);
  const appUser=databaseUser(appUrl),migrationUser=databaseUser(migrationUrl);
  if(databaseTarget(appUrl)!==databaseTarget(migrationUrl))throw operationalError('DATABASE_URL y MIGRATION_DATABASE_URL deben apuntar al mismo servidor, puerto y nombre de base de datos.');
  if(appUser&&appUser===migrationUser)throw operationalError('MIGRATION_DATABASE_URL debe usar un rol distinto al de DATABASE_URL.');
  migrationDb=createDbPool(process.env.MIGRATION_DATABASE_URL,'MIGRATION_DATABASE_URL');
 }else if(process.env.NODE_ENV==='production'&&!seedMode)throw operationalError('MIGRATION_DATABASE_URL es obligatoria para migrar en producción; usa un rol distinto al de la API.');
 const demoPassword=process.env.DEMO_PASSWORD;
 if(seedMode&&(!demoPassword||demoPassword.length<12))throw operationalError('Define DEMO_PASSWORD con al menos 12 caracteres.');
  operationStage='conexión del rol de migración';
  const migrationClient=await migrationDb.connect();
 try{
  await migrationClient.query('BEGIN');
  await migrationClient.query('SELECT pg_advisory_xact_lock(48273619)');
  let quotedAppUser=null,appUser=null;
  if(migrationDb!==db){
   operationStage='validación de roles y privilegios';
   const configuredAppUser=databaseUser(appUrl);
   if(!configuredAppUser)throw operationalError('DATABASE_URL debe incluir el usuario PostgreSQL de runtime para asignar privilegios.');
   const poolerRoleMatch=configuredAppUser.match(/^(.+)\.([a-z0-9]{20})$/i);
   const appUserCandidates=poolerRoleMatch?[configuredAppUser,poolerRoleMatch[1]]:[configuredAppUser];
   const migrationRole=(await migrationClient.query(`SELECT (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls OR EXISTS(SELECT 1 FROM pg_roles s WHERE (s.rolsuper OR s.rolcreatedb OR s.rolcreaterole OR s.rolreplication OR s.rolbypassrls) AND pg_has_role(current_user,s.oid,'MEMBER'))) AS elevated,has_schema_privilege(r.rolname,'public','USAGE') AS can_use_schema,has_schema_privilege(r.rolname,'public','CREATE') AS can_create_schema FROM pg_roles r WHERE r.rolname=current_user`)).rows[0];
   if(!migrationRole||migrationRole.elevated||!migrationRole.can_use_schema||!migrationRole.can_create_schema)throw operationalError('El rol de migración debe tener USAGE y CREATE en public, sin superusuario ni privilegios de clúster.');
   const appRole=(await migrationClient.query(`SELECT r.rolname,r.rolcanlogin,has_database_privilege(r.rolname,current_database(),'CONNECT') AS can_connect,(r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls OR EXISTS(SELECT 1 FROM pg_roles s WHERE (s.rolsuper OR s.rolcreatedb OR s.rolcreaterole OR s.rolreplication OR s.rolbypassrls) AND pg_has_role(r.rolname,s.oid,'MEMBER'))) AS elevated,has_schema_privilege(r.rolname,'public','CREATE') AS can_create_public,(EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','S','v','m','f') AND pg_has_role(r.rolname,c.relowner,'MEMBER')) OR EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND pg_has_role(r.rolname,p.proowner,'MEMBER'))) AS owns_public_objects FROM pg_roles r WHERE r.rolname::text=ANY($1::text[]) ORDER BY array_position($1::text[],r.rolname::text) LIMIT 1`,[appUserCandidates])).rows[0];
   appUser=appRole?.rolname||configuredAppUser;
   if(!appRole?.rolcanlogin||appRole.elevated)throw operationalError('El rol de runtime configurado no existe, no permite login o tiene privilegios de clúster.');
   if(!appRole.can_connect)throw operationalError('El rol de runtime necesita CONNECT en esta base de datos; concédelo antes de migrar.');
   if(appRole.can_create_public)throw operationalError('El rol de runtime puede crear objetos en public; revoca CREATE directo o heredado antes de migrar.');
   if(appRole.owns_public_objects)throw operationalError('El rol de runtime es dueño o miembro del dueño de objetos en public; transfiere su propiedad al rol de migración antes de migrar.');
   if((await migrationClient.query(`SELECT has_schema_privilege($1,'public','USAGE WITH GRANT OPTION') AS can_grant_schema_usage`,[appUser])).rows[0].can_grant_schema_usage)throw operationalError('El rol de runtime puede delegar USAGE de public; revoca la opción de grant antes de migrar.');
   const foreignOwnedObjects=(await migrationClient.query(`SELECT EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','S','v','m','f') AND c.relowner<>(SELECT oid FROM pg_roles WHERE rolname=current_user)) OR EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname<>'rls_auto_enable' AND p.proowner<>(SELECT oid FROM pg_roles WHERE rolname=current_user)) AS present`)).rows[0].present;
   if(foreignOwnedObjects)throw operationalError('El rol de migración debe ser dueño directo de todos los objetos de aplicación en public; transfiere su propiedad antes de aplicar migraciones.');
   quotedAppUser='"'+appUser.replace(/"/g,'""')+'"';
  }
  await migrationClient.query('CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  await migrationClient.query('ALTER TABLE schema_migrations ADD COLUMN IF NOT EXISTS checksum text');
  operationStage='aplicación de migraciones';
  const migrationNames=await migrationFiles();
  const recordedNames=(await migrationClient.query('SELECT name FROM schema_migrations')).rows.map(row=>row.name);
  if(recordedNames.some(name=>!migrationNames.includes(name)))throw operationalError('El historial contiene migraciones que no existen en esta versión; no se puede migrar hacia atrás.');
  // Admit numbered migrations with descriptive suffixes (e.g. 004_grade_constraints.sql).
  // Otherwise these files are silently skipped and the schema_migrations ledger looks complete.
  for(const name of migrationNames){
   const sql=await readMigration(name);
   const checksum=migrationChecksum(sql);
   const applied=(await migrationClient.query('SELECT checksum FROM schema_migrations WHERE name=$1',[name])).rows[0];
   if(applied){
    if(applied.checksum&&applied.checksum!==checksum)throw operationalError(`La migración ${name} cambió después de aplicarse; restaura el archivo original y crea una migración nueva.`);
    if(!applied.checksum)await migrationClient.query('UPDATE schema_migrations SET checksum=$1 WHERE name=$2',[checksum,name]);
   }else{
    await migrationClient.query(sql);
    await migrationClient.query('INSERT INTO schema_migrations(name,checksum) VALUES($1,$2)',[name,checksum]);
   }
  }
  if(quotedAppUser){
   operationStage='políticas RLS del rol runtime';
   const runtimeTables=(await migrationClient.query(`SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p') AND c.relowner=(SELECT oid FROM pg_roles WHERE rolname=current_user) ORDER BY c.relname`)).rows;
   for(const {relname} of runtimeTables){
    const tableIdentifier=quoteIdentifier(relname);
    await migrationClient.query(`ALTER TABLE public.${tableIdentifier} ENABLE ROW LEVEL SECURITY`);
    const policy=(await migrationClient.query(`SELECT roles::text[] @> ARRAY[$1]::text[] AS covers_runtime,permissive,cmd,qual,with_check FROM pg_policies WHERE schemaname='public' AND tablename=$2 AND policyname='bhs_runtime_access'`,[appUser,relname])).rows[0];
    if(!policy)await migrationClient.query(`CREATE POLICY bhs_runtime_access ON public.${tableIdentifier} AS PERMISSIVE FOR ALL TO ${quotedAppUser} USING (true) WITH CHECK (true)`);
    else if(!policy.covers_runtime||policy.permissive!=='PERMISSIVE'||policy.cmd!=='ALL'||policy.qual!=='true'||policy.with_check!=='true')throw operationalError(`La política RLS bhs_runtime_access de ${relname} existe con una configuración inesperada; revísala antes de continuar.`);
   }
   operationStage='grants mínimos del rol runtime';
   await migrationClient.query('REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM PUBLIC');
   await migrationClient.query('REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC');
   await migrationClient.query('ALTER DEFAULT PRIVILEGES REVOKE ALL ON TABLES FROM PUBLIC');
   await migrationClient.query('ALTER DEFAULT PRIVILEGES REVOKE ALL ON SEQUENCES FROM PUBLIC');
   await migrationClient.query('ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC');
   if((await migrationClient.query(`SELECT EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname<>'rls_auto_enable' AND has_function_privilege($1,p.oid,'EXECUTE')) AS present`,[appUser])).rows[0].present)throw operationalError('El rol runtime no debe poder ejecutar funciones de aplicación en public; elimina sus grants antes de migrar.');
   const apiRoles=(await migrationClient.query(`SELECT rolname FROM pg_roles WHERE rolname::text=ANY($1::text[]) ORDER BY rolname`,[['anon','authenticated','service_role']])).rows.map(row=>row.rolname);
   if(apiRoles.length){
    const quotedApiRoles=apiRoles.map(quoteIdentifier).join(',');
    await migrationClient.query(`REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM ${quotedApiRoles}`);
    await migrationClient.query(`REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM ${quotedApiRoles}`);
    await migrationClient.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM ${quotedApiRoles}`);
    await migrationClient.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM ${quotedApiRoles}`);
   }
   await migrationClient.query(`GRANT USAGE ON SCHEMA public TO ${quotedAppUser}`);
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${quotedAppUser}`);
   await migrationClient.query(`REVOKE INSERT ON TABLE privacy_requests,privacy_request_events FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT INSERT (requester_id,student_id,request_type,right_code,details) ON TABLE privacy_requests TO ${quotedAppUser}`);
   await migrationClient.query(`GRANT INSERT (request_id,actor_id,event_type,status,note,resolution) ON TABLE privacy_request_events TO ${quotedAppUser}`);
   await migrationClient.query(`REVOKE DELETE ON TABLE users,students,receipts,submissions,privacy_requests,privacy_request_events FROM ${quotedAppUser}`);
   await migrationClient.query(`REVOKE UPDATE ON TABLE privacy_requests,privacy_request_events FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT UPDATE (status,identity_verified_at,identity_verified_by,internal_note,resolution,version,updated_at) ON TABLE privacy_requests TO ${quotedAppUser}`);
   await migrationClient.query(`REVOKE UPDATE ON TABLE student_access,receipts FROM ${quotedAppUser}`);
   await migrationClient.query(`REVOKE UPDATE ON TABLE sessions FROM ${quotedAppUser}`);
   await migrationClient.query(`REVOKE UPDATE (id_hash,user_id,csrf,expires_at,last_seen) ON TABLE sessions FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT UPDATE (last_seen) ON TABLE sessions TO ${quotedAppUser}`);
   const sessionPrivileges=(await migrationClient.query(`SELECT has_table_privilege($1,'public.sessions','UPDATE') OR EXISTS(SELECT 1 FROM pg_attribute a WHERE a.attrelid='public.sessions'::regclass AND a.attnum>0 AND NOT a.attisdropped AND a.attname<>'last_seen' AND has_column_privilege($1,a.attrelid,a.attnum,'UPDATE')) OR NOT has_column_privilege($1,'public.sessions','last_seen','UPDATE') AS invalid`,[appUser])).rows[0];
   if(sessionPrivileges.invalid)throw operationalError('El rol runtime debe actualizar solo sessions.last_seen; elimina permisos UPDATE de tabla o columnas heredados.');
   const excessTablePrivileges=(await migrationClient.query(`SELECT EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','f') AND (has_table_privilege($1,c.oid,'TRUNCATE') OR has_any_column_privilege($1,c.oid,'REFERENCES') OR has_table_privilege($1,c.oid,'TRIGGER') OR has_table_privilege($1,c.oid,'SELECT WITH GRANT OPTION') OR has_table_privilege($1,c.oid,'INSERT WITH GRANT OPTION') OR has_table_privilege($1,c.oid,'UPDATE WITH GRANT OPTION') OR has_table_privilege($1,c.oid,'DELETE WITH GRANT OPTION') OR has_any_column_privilege($1,c.oid,'SELECT WITH GRANT OPTION') OR has_any_column_privilege($1,c.oid,'INSERT WITH GRANT OPTION') OR has_any_column_privilege($1,c.oid,'UPDATE WITH GRANT OPTION') OR (c.relname IN ('users','students','receipts','submissions','privacy_requests','privacy_request_events') AND has_table_privilege($1,c.oid,'DELETE')) OR (c.relname IN ('student_access','receipts') AND has_any_column_privilege($1,c.oid,'UPDATE')) OR (c.relname='privacy_requests' AND (has_table_privilege($1,c.oid,'INSERT') OR EXISTS(SELECT 1 FROM pg_attribute a WHERE a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped AND a.attname NOT IN ('requester_id','student_id','request_type','right_code','details') AND has_column_privilege($1,a.attrelid,a.attnum,'INSERT')) OR NOT (has_column_privilege($1,c.oid,'requester_id','INSERT') AND has_column_privilege($1,c.oid,'student_id','INSERT') AND has_column_privilege($1,c.oid,'request_type','INSERT') AND has_column_privilege($1,c.oid,'right_code','INSERT') AND has_column_privilege($1,c.oid,'details','INSERT')))) OR (c.relname='privacy_request_events' AND (has_table_privilege($1,c.oid,'INSERT') OR EXISTS(SELECT 1 FROM pg_attribute a WHERE a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped AND a.attname NOT IN ('request_id','actor_id','event_type','status','note','resolution') AND has_column_privilege($1,a.attrelid,a.attnum,'INSERT')) OR NOT (has_column_privilege($1,c.oid,'request_id','INSERT') AND has_column_privilege($1,c.oid,'actor_id','INSERT') AND has_column_privilege($1,c.oid,'event_type','INSERT') AND has_column_privilege($1,c.oid,'status','INSERT') AND has_column_privilege($1,c.oid,'note','INSERT') AND has_column_privilege($1,c.oid,'resolution','INSERT')))) OR (c.relname='privacy_request_events' AND (has_table_privilege($1,c.oid,'UPDATE') OR has_any_column_privilege($1,c.oid,'UPDATE'))) OR (c.relname='privacy_requests' AND (has_table_privilege($1,c.oid,'UPDATE') OR EXISTS(SELECT 1 FROM pg_attribute a WHERE a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped AND a.attname NOT IN ('status','identity_verified_at','identity_verified_by','internal_note','resolution','version','updated_at') AND has_column_privilege($1,a.attrelid,a.attnum,'UPDATE')) OR NOT (has_column_privilege($1,c.oid,'status','UPDATE') AND has_column_privilege($1,c.oid,'identity_verified_at','UPDATE') AND has_column_privilege($1,c.oid,'identity_verified_by','UPDATE') AND has_column_privilege($1,c.oid,'internal_note','UPDATE') AND has_column_privilege($1,c.oid,'resolution','UPDATE') AND has_column_privilege($1,c.oid,'version','UPDATE') AND has_column_privilege($1,c.oid,'updated_at','UPDATE')))) OR CASE WHEN current_setting('server_version_num')::integer>=170000 THEN has_table_privilege($1,c.oid,'MAINTAIN') ELSE false END)) AS excess`,[appUser])).rows[0];
   if(excessTablePrivileges.excess)throw operationalError('El rol de runtime hereda permisos TRUNCATE, REFERENCES, TRIGGER, MAINTAIN u opciones para delegar permisos de tablas public; elimina esos grants antes de migrar.');
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO ${quotedAppUser}`);
   const sequencePrivileges=(await migrationClient.query(`SELECT EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='S' AND (has_sequence_privilege($1,c.oid,'SELECT') OR has_sequence_privilege($1,c.oid,'UPDATE') OR has_sequence_privilege($1,c.oid,'USAGE WITH GRANT OPTION'))) AS excess`,[appUser])).rows[0];
   if(sequencePrivileges.excess)throw operationalError('El rol de runtime hereda privilegios excesivos u opciones para delegar permisos de secuencias de public; elimina esos grants antes de migrar.');
   await migrationClient.query(`GRANT SELECT ON TABLE schema_migrations TO ${quotedAppUser}`);
   await migrationClient.query(`REVOKE INSERT, UPDATE, DELETE ON TABLE schema_migrations FROM ${quotedAppUser}`);
   const ledgerReadable=(await migrationClient.query(`SELECT has_table_privilege($1,'public.schema_migrations','SELECT') AS can_read_ledger`,[appUser])).rows[0];
   if(!ledgerReadable.can_read_ledger)throw operationalError('El rol runtime necesita SELECT sobre schema_migrations para validar readiness y checksums.');
   const ledgerPrivileges=(await migrationClient.query(`SELECT has_table_privilege($1,'public.schema_migrations','DELETE') OR has_any_column_privilege($1,'public.schema_migrations','INSERT') OR has_any_column_privilege($1,'public.schema_migrations','UPDATE') OR has_table_privilege($1,'public.schema_migrations','SELECT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.schema_migrations','SELECT WITH GRANT OPTION') AS can_change_ledger`,[appUser])).rows[0];
   if(ledgerPrivileges.can_change_ledger)throw operationalError('El rol de runtime conserva permisos directos o heredados para alterar schema_migrations; elimina esos grants antes de migrar.');
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON TABLE audit FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT INSERT ON TABLE audit TO ${quotedAppUser}`);
   const auditPrivileges=(await migrationClient.query(`SELECT has_any_column_privilege($1,'public.audit','SELECT') OR has_any_column_privilege($1,'public.audit','UPDATE') OR has_table_privilege($1,'public.audit','DELETE') OR has_table_privilege($1,'public.audit','TRUNCATE') OR has_any_column_privilege($1,'public.audit','REFERENCES') OR has_table_privilege($1,'public.audit','TRIGGER') OR has_table_privilege($1,'public.audit','INSERT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit','INSERT WITH GRANT OPTION') AS can_read_or_change_audit`,[appUser])).rows[0];
   if(auditPrivileges.can_read_or_change_audit)throw operationalError('El rol de runtime hereda permisos de lectura o modificación sobre audit; elimina esos grants antes de migrar.');
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON TABLE audit_admin_view FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT SELECT ON TABLE audit_admin_view TO ${quotedAppUser}`);
   const auditViewPrivileges=(await migrationClient.query(`SELECT NOT has_table_privilege($1,'public.audit_admin_view','SELECT') OR has_table_privilege($1,'public.audit_admin_view','INSERT') OR has_any_column_privilege($1,'public.audit_admin_view','INSERT') OR has_table_privilege($1,'public.audit_admin_view','UPDATE') OR has_any_column_privilege($1,'public.audit_admin_view','UPDATE') OR has_table_privilege($1,'public.audit_admin_view','DELETE') OR has_table_privilege($1,'public.audit_admin_view','TRUNCATE') OR has_any_column_privilege($1,'public.audit_admin_view','REFERENCES') OR has_table_privilege($1,'public.audit_admin_view','TRIGGER') OR has_table_privilege($1,'public.audit_admin_view','SELECT WITH GRANT OPTION') OR has_table_privilege($1,'public.audit_admin_view','INSERT WITH GRANT OPTION') OR has_table_privilege($1,'public.audit_admin_view','UPDATE WITH GRANT OPTION') OR has_table_privilege($1,'public.audit_admin_view','DELETE WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit_admin_view','SELECT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit_admin_view','INSERT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit_admin_view','UPDATE WITH GRANT OPTION') OR CASE WHEN current_setting('server_version_num')::integer>=170000 THEN has_table_privilege($1,'public.audit_admin_view','MAINTAIN') ELSE false END AS invalid`,[appUser])).rows[0];
   if(auditViewPrivileges.invalid)throw operationalError('El rol de runtime necesita solo SELECT sobre audit_admin_view; elimina permisos adicionales o heredados.');
   const auditViewContract=(await migrationClient.query(`SELECT count(*)=5 AND count(*) FILTER(WHERE (attname='id' AND atttypid='bigint'::regtype) OR (attname='action' AND atttypid='text'::regtype) OR (attname='actor_id' AND atttypid='integer'::regtype) OR (attname='record_id' AND atttypid='integer'::regtype) OR (attname='created_at' AND atttypid='timestamp with time zone'::regtype))=5 AS valid FROM pg_attribute WHERE attrelid='public.audit_admin_view'::regclass AND attnum>0 AND NOT attisdropped`)).rows[0];
   if(!auditViewContract.valid)throw operationalError('La vista audit_admin_view no cumple el contrato de cinco columnas esperado; se cancela la migración.');
  }
  await migrationClient.query('COMMIT');
  if(migrationNames.includes('011_audit_action_size.sql')){
   operationStage='validación de la restricción de auditoría';
   await migrationClient.query('BEGIN');
   await migrationClient.query('SELECT pg_advisory_xact_lock(48273619)');
   await migrationClient.query("SET LOCAL statement_timeout='5min'");
   await migrationClient.query('ALTER TABLE audit VALIDATE CONSTRAINT audit_action_size');
   await migrationClient.query('COMMIT');
  }
 }catch(e){await migrationClient.query('ROLLBACK');throw e;}finally{migrationClient.release();}
 if(seedMode){
   operationStage='seed de datos sintéticos';
   const c=await migrationDb.connect();try{await c.query('BEGIN');await c.query('SELECT pg_advisory_xact_lock(48273619)');
   const migrationNames=await migrationFiles();
   const applied=new Map((await c.query('SELECT name,checksum FROM schema_migrations')).rows.map(row=>[row.name,row.checksum]));
   if(applied.size!==migrationNames.length||migrationNames.some(name=>!applied.has(name)))throw operationalError('El historial de migraciones no coincide con esta versión; el seed se cancela.');
   for(const name of migrationNames){const sql=await readMigration(name),checksum=migrationChecksum(sql);if(applied.get(name)!==checksum)throw operationalError('El seed requiere migraciones aplicadas con checksums vigentes.');}
   const appTables=(await c.query(`SELECT format('%I.%I',n.nspname,r.relname) AS name FROM pg_class r JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname='public' AND r.relkind IN ('r','p') AND r.relpersistence<>'t' AND r.relname<>'schema_migrations' ORDER BY r.relname`)).rows;
   for(const {name} of appTables)await c.query(`LOCK TABLE ${name} IN SHARE MODE`);
   for(const {name} of appTables){const present=(await c.query(`SELECT EXISTS(SELECT 1 FROM ${name} LIMIT 1) AS present`)).rows[0].present;if(present)throw operationalError('Seed requiere tablas de aplicación vacías; no se vincularán datos existentes con cuentas demo.');}
    const demoUserIds=[];
    for(const role of ['admin','coordinacion','tesoreria','docente','docente','acudiente','acudiente','estudiante','estudiante','estudiante']){
    const index=(await c.query('SELECT count(*)::int n FROM users')).rows[0].n+1;
     const user=(await c.query('INSERT INTO users(email,name,role,password_hash) VALUES($1,$2,$3,$4) RETURNING id',[`${role}${index}@demo.invalid`,`Demo ${role} ${index}`,role,await hashPassword(demoPassword)])).rows[0];demoUserIds.push(user.id);
   }
    const demoStudentIds=[];
    for(let i=1;i<=3;i++){const student=(await c.query('INSERT INTO students(name,grade,site,user_id) VALUES($1,$2,$3,$4) RETURNING id',[`Estudiante sintético ${i}`,i===3?'10':'9',i===3?'Sede demo B':'Sede demo A',demoUserIds[6+i]])).rows[0];demoStudentIds.push(student.id);}
    const demoAssignments=[[demoUserIds[3],demoStudentIds[0]],[demoUserIds[3],demoStudentIds[1]],[demoUserIds[4],demoStudentIds[2]],[demoUserIds[5],demoStudentIds[0]],[demoUserIds[5],demoStudentIds[1]],[demoUserIds[6],demoStudentIds[2]],[demoUserIds[7],demoStudentIds[0]],[demoUserIds[8],demoStudentIds[1]],[demoUserIds[9],demoStudentIds[2]]];
    for(const [userId,studentId] of demoAssignments)await c.query('INSERT INTO student_access(user_id,student_id) VALUES($1,$2)',[userId,studentId]);
   const today=todayInBogota(),tomorrow=addDays(today,1);
    for(const module of modules.filter(module=>module!=='notas'))for(const [studentIndex,studentId] of demoStudentIds.entries()){
    const metadata=module==='tareas'?{subject:'Materia de demostración',due:tomorrow}:module==='asistencia'?{date:today,status:'presente'}:module==='pagos'?{amount:100000,currency:'COP',due:tomorrow,status:'pendiente'}:{};
     await c.query('INSERT INTO records(module,student_id,title,detail,author_id,metadata) VALUES($1,$2,$3,$4,$5,$6)',[module,studentId,`${module} de ejemplo`,`Información sintética de ${module}. Sin validez académica.`,demoUserIds[0],metadata]);
   }
   // Datos exclusivamente sintéticos para que se pueda explorar el gráfico del prototipo.
   const demoSubjects=['Matemáticas','Ciencias','Inglés'];
    for(const [studentIndex,studentId] of demoStudentIds.entries())for(const [subjectIndex,subject] of demoSubjects.entries())for(let period=1;period<=4;period++){
     const score=Number((2+(((studentIndex+1)*7+subjectIndex*5+period*3)%31)/10).toFixed(1));
     await c.query('INSERT INTO records(module,student_id,title,detail,author_id,metadata) VALUES($1,$2,$3,$4,$5,$6)',['notas',studentId,`Nota sintética · ${subject} · periodo ${period}`,'Dato sintético de demostración; no es una nota real.',demoUserIds[0],{subject,period,score}]);
   }
   await c.query('COMMIT');console.log('Seed sintético creado correctamente para uso local. La contraseña de demo no se muestra en consola.');
  }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
 }
 console.log('Migración aplicada.');
 }catch(e){
  if(process.env.BHS_SETUP_DIAGNOSTICS==='1'){
   const type=typeof e?.name==='string'?e.name.replace(/[^A-Za-z]/g,'').slice(0,40):'Error';
   const code=typeof e?.code==='string'&&/^[A-Z0-9_]{1,16}$/.test(e.code)?e.code:'sin-codigo';
   console.error(`Diagnóstico setup: etapa=${operationStage}; tipo=${type}; código=${code}.`);
  }
  console.error(safeOperationalError(e,'No se pudo completar la operación de base de datos.'));process.exitCode=1;
 }finally{const closing=await Promise.allSettled((migrationDb===db?[db]:[migrationDb,db]).map(pool=>pool.end()));if(closing.some(result=>result.status==='rejected')){console.error('No se pudieron cerrar todos los pools PostgreSQL.');process.exitCode=1;}}
