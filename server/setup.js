import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {db,createDbPool} from './db.js';
import {hashPassword,modules} from './security.js';
import {todayInBogota} from './validation.js';
const addDays=(value,days)=>{const [year,month,day]=value.split('-').map(Number);return new Date(Date.UTC(year,month-1,day+days)).toISOString().slice(0,10);};
const databaseTarget=url=>{const last=name=>url.searchParams.getAll(name).at(-1);const host=(last('host')||decodeURIComponent(url.hostname.replace(/^\[|\]$/g,''))).toLowerCase();const database=url.pathname.length>1?decodeURI(url.pathname.slice(1)):last('database')||'';const rawPort=last('port')||url.port||'5432',parsedPort=Number.parseInt(rawPort,10);const port=Number.isInteger(parsedPort)?String(parsedPort):rawPort;return JSON.stringify([host,port,database]);};
let migrationDb=db;
try{
 const setupMode=process.argv[2]||'migrate';
 if(!['migrate','seed'].includes(setupMode)||process.argv.length>3)throw new Error('Modo inválido. Usa `migrate` o `seed`.');
 const seedMode=setupMode==='seed';
 if(seedMode&&process.env.NODE_ENV==='production')throw new Error('Seed deshabilitado en producción.');
 if(!seedMode&&process.env.MIGRATION_DATABASE_URL){
  const appUrl=new URL(process.env.DATABASE_URL),migrationUrl=new URL(process.env.MIGRATION_DATABASE_URL);
  const appUser=decodeURIComponent(appUrl.username),migrationUser=decodeURIComponent(migrationUrl.username);
  if(databaseTarget(appUrl)!==databaseTarget(migrationUrl))throw new Error('DATABASE_URL y MIGRATION_DATABASE_URL deben apuntar al mismo servidor, puerto y nombre de base de datos.');
  if(appUser&&appUser===migrationUser)throw new Error('MIGRATION_DATABASE_URL debe usar un rol distinto al de DATABASE_URL.');
  migrationDb=createDbPool(process.env.MIGRATION_DATABASE_URL,'MIGRATION_DATABASE_URL');
 }else if(process.env.NODE_ENV==='production'&&!seedMode)throw new Error('MIGRATION_DATABASE_URL es obligatoria para migrar en producción; usa un rol distinto al de la API.');
 const demoPassword=process.env.DEMO_PASSWORD;
 if(seedMode&&(!demoPassword||demoPassword.length<12))throw new Error('Define DEMO_PASSWORD con al menos 12 caracteres.');
 const migrationClient=await migrationDb.connect();
 try{
  await migrationClient.query('BEGIN');
  await migrationClient.query('SELECT pg_advisory_xact_lock(48273619)');
  let quotedAppUser=null;
  if(migrationDb!==db){
   const appUser=decodeURIComponent(new URL(process.env.DATABASE_URL).username);
   if(!appUser)throw new Error('DATABASE_URL debe incluir el usuario PostgreSQL de runtime para asignar privilegios.');
   const migrationRole=(await migrationClient.query(`SELECT (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls OR EXISTS(SELECT 1 FROM pg_roles s WHERE (s.rolsuper OR s.rolcreatedb OR s.rolcreaterole OR s.rolreplication OR s.rolbypassrls) AND pg_has_role(current_user,s.oid,'MEMBER'))) AS elevated,n.nspowner=r.oid AS owns_schema FROM pg_roles r CROSS JOIN pg_namespace n WHERE r.rolname=current_user AND n.nspname='public'`)).rows[0];
   if(!migrationRole||migrationRole.elevated||!migrationRole.owns_schema)throw new Error('El rol de migración debe ser propietario de public, sin superusuario ni privilegios de clúster.');
   const appRole=(await migrationClient.query(`SELECT r.rolcanlogin,has_database_privilege(r.rolname,current_database(),'CONNECT') AS can_connect,(r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls OR EXISTS(SELECT 1 FROM pg_roles s WHERE (s.rolsuper OR s.rolcreatedb OR s.rolcreaterole OR s.rolreplication OR s.rolbypassrls) AND pg_has_role(r.rolname,s.oid,'MEMBER'))) AS elevated,has_schema_privilege(r.rolname,'public','CREATE') AS can_create_public,EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','S','v','m','f') AND pg_has_role(r.rolname,c.relowner,'MEMBER')) AS owns_public_objects FROM pg_roles r WHERE r.rolname=$1`,[appUser])).rows[0];
   if(!appRole?.rolcanlogin||appRole.elevated)throw new Error('El rol de runtime debe permitir login y carecer de privilegios de clúster.');
   if(!appRole.can_connect)throw new Error('El rol de runtime necesita CONNECT en esta base de datos; concédelo antes de migrar.');
   if(appRole.can_create_public)throw new Error('El rol de runtime puede crear objetos en public; revoca CREATE directo o heredado antes de migrar.');
   if(appRole.owns_public_objects)throw new Error('El rol de runtime es dueño o miembro del dueño de objetos en public; transfiere su propiedad al rol de migración antes de migrar.');
   if((await migrationClient.query(`SELECT has_schema_privilege($1,'public','USAGE WITH GRANT OPTION') AS can_grant_schema_usage`,[appUser])).rows[0].can_grant_schema_usage)throw new Error('El rol de runtime puede delegar USAGE de public; revoca la opción de grant antes de migrar.');
   const foreignOwnedObjects=(await migrationClient.query(`SELECT EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','S','v','m','f') AND c.relowner<>(SELECT oid FROM pg_roles WHERE rolname=current_user)) AS present`)).rows[0].present;
   if(foreignOwnedObjects)throw new Error('El rol de migración debe ser dueño directo de todas las tablas, secuencias y vistas de public; transfiere la propiedad antes de aplicar migraciones.');
   quotedAppUser='"'+appUser.replace(/"/g,'""')+'"';
  }
  await migrationClient.query('CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  await migrationClient.query('ALTER TABLE schema_migrations ADD COLUMN IF NOT EXISTS checksum text');
  // Admit numbered migrations with descriptive suffixes (e.g. 004_grade_constraints.sql).
  // Otherwise these files are silently skipped and the schema_migrations ledger looks complete.
  for(const name of (await readdir(new URL('./migrations/',import.meta.url))).filter(n=>/^\d+(?:_[a-z0-9_-]+)?\.sql$/i.test(n)).sort((a,b)=>Number(a.match(/^\d+/)[0])-Number(b.match(/^\d+/)[0])||a.localeCompare(b))){
   const sql=await readFile(new URL('./migrations/'+name,import.meta.url),'utf8');
   const checksum=createHash('sha256').update(sql.replace(/\r\n?/g,'\n')).digest('hex');
   const applied=(await migrationClient.query('SELECT checksum FROM schema_migrations WHERE name=$1',[name])).rows[0];
   if(applied){
    if(applied.checksum&&applied.checksum!==checksum)throw new Error(`La migración ${name} cambió después de aplicarse; restaura el archivo original y crea una migración nueva.`);
    if(!applied.checksum)await migrationClient.query('UPDATE schema_migrations SET checksum=$1 WHERE name=$2',[checksum,name]);
   }else{
    await migrationClient.query(sql);
    await migrationClient.query('INSERT INTO schema_migrations(name,checksum) VALUES($1,$2)',[name,checksum]);
   }
  }
  if(quotedAppUser){
   await migrationClient.query(`GRANT USAGE ON SCHEMA public TO ${quotedAppUser}`);
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${quotedAppUser}`);
   await migrationClient.query(`REVOKE DELETE ON TABLE users,students,receipts,submissions FROM ${quotedAppUser}`);
   await migrationClient.query(`REVOKE UPDATE ON TABLE student_access,receipts FROM ${quotedAppUser}`);
   await migrationClient.query(`REVOKE UPDATE ON TABLE sessions FROM ${quotedAppUser}`);
   await migrationClient.query(`REVOKE UPDATE (id_hash,user_id,csrf,expires_at,last_seen) ON TABLE sessions FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT UPDATE (last_seen) ON TABLE sessions TO ${quotedAppUser}`);
   const sessionPrivileges=(await migrationClient.query(`SELECT has_table_privilege($1,'public.sessions','UPDATE') OR EXISTS(SELECT 1 FROM pg_attribute a WHERE a.attrelid='public.sessions'::regclass AND a.attnum>0 AND NOT a.attisdropped AND a.attname<>'last_seen' AND has_column_privilege($1,a.attrelid,a.attnum,'UPDATE')) OR NOT has_column_privilege($1,'public.sessions','last_seen','UPDATE') AS invalid`,[appUser])).rows[0];
   if(sessionPrivileges.invalid)throw new Error('El rol runtime debe actualizar solo sessions.last_seen; elimina permisos UPDATE de tabla o columnas heredados.');
   const excessTablePrivileges=(await migrationClient.query(`SELECT EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','f') AND (has_table_privilege($1,c.oid,'TRUNCATE') OR has_any_column_privilege($1,c.oid,'REFERENCES') OR has_table_privilege($1,c.oid,'TRIGGER') OR has_table_privilege($1,c.oid,'SELECT WITH GRANT OPTION') OR has_table_privilege($1,c.oid,'INSERT WITH GRANT OPTION') OR has_table_privilege($1,c.oid,'UPDATE WITH GRANT OPTION') OR has_table_privilege($1,c.oid,'DELETE WITH GRANT OPTION') OR has_any_column_privilege($1,c.oid,'SELECT WITH GRANT OPTION') OR has_any_column_privilege($1,c.oid,'INSERT WITH GRANT OPTION') OR has_any_column_privilege($1,c.oid,'UPDATE WITH GRANT OPTION') OR (c.relname IN ('users','students','receipts','submissions') AND has_table_privilege($1,c.oid,'DELETE')) OR (c.relname IN ('student_access','receipts') AND has_any_column_privilege($1,c.oid,'UPDATE')) OR CASE WHEN current_setting('server_version_num')::integer>=170000 THEN has_table_privilege($1,c.oid,'MAINTAIN') ELSE false END)) AS excess`,[appUser])).rows[0];
   if(excessTablePrivileges.excess)throw new Error('El rol de runtime hereda permisos TRUNCATE, REFERENCES, TRIGGER, MAINTAIN u opciones para delegar permisos de tablas public; elimina esos grants antes de migrar.');
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO ${quotedAppUser}`);
   const sequencePrivileges=(await migrationClient.query(`SELECT EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='S' AND (has_sequence_privilege($1,c.oid,'SELECT') OR has_sequence_privilege($1,c.oid,'UPDATE') OR has_sequence_privilege($1,c.oid,'USAGE WITH GRANT OPTION'))) AS excess`,[appUser])).rows[0];
   if(sequencePrivileges.excess)throw new Error('El rol de runtime hereda privilegios excesivos u opciones para delegar permisos de secuencias de public; elimina esos grants antes de migrar.');
   await migrationClient.query(`REVOKE INSERT, UPDATE, DELETE ON TABLE schema_migrations FROM ${quotedAppUser}`);
   const ledgerPrivileges=(await migrationClient.query(`SELECT has_table_privilege($1,'public.schema_migrations','DELETE') OR has_any_column_privilege($1,'public.schema_migrations','INSERT') OR has_any_column_privilege($1,'public.schema_migrations','UPDATE') OR has_table_privilege($1,'public.schema_migrations','SELECT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.schema_migrations','SELECT WITH GRANT OPTION') AS can_change_ledger`,[appUser])).rows[0];
   if(ledgerPrivileges.can_change_ledger)throw new Error('El rol de runtime conserva permisos directos o heredados para alterar schema_migrations; elimina esos grants antes de migrar.');
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON TABLE audit FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT INSERT ON TABLE audit TO ${quotedAppUser}`);
   const auditPrivileges=(await migrationClient.query(`SELECT has_any_column_privilege($1,'public.audit','SELECT') OR has_any_column_privilege($1,'public.audit','UPDATE') OR has_table_privilege($1,'public.audit','DELETE') OR has_table_privilege($1,'public.audit','TRUNCATE') OR has_any_column_privilege($1,'public.audit','REFERENCES') OR has_table_privilege($1,'public.audit','TRIGGER') OR has_table_privilege($1,'public.audit','INSERT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit','INSERT WITH GRANT OPTION') AS can_read_or_change_audit`,[appUser])).rows[0];
   if(auditPrivileges.can_read_or_change_audit)throw new Error('El rol de runtime hereda permisos de lectura o modificación sobre audit; elimina esos grants antes de migrar.');
   await migrationClient.query(`REVOKE ALL PRIVILEGES ON TABLE audit_admin_view FROM ${quotedAppUser}`);
   await migrationClient.query(`GRANT SELECT ON TABLE audit_admin_view TO ${quotedAppUser}`);
   const auditViewPrivileges=(await migrationClient.query(`SELECT NOT has_table_privilege($1,'public.audit_admin_view','SELECT') OR has_table_privilege($1,'public.audit_admin_view','INSERT') OR has_any_column_privilege($1,'public.audit_admin_view','INSERT') OR has_table_privilege($1,'public.audit_admin_view','UPDATE') OR has_any_column_privilege($1,'public.audit_admin_view','UPDATE') OR has_table_privilege($1,'public.audit_admin_view','DELETE') OR has_table_privilege($1,'public.audit_admin_view','TRUNCATE') OR has_any_column_privilege($1,'public.audit_admin_view','REFERENCES') OR has_table_privilege($1,'public.audit_admin_view','TRIGGER') OR has_table_privilege($1,'public.audit_admin_view','SELECT WITH GRANT OPTION') OR has_table_privilege($1,'public.audit_admin_view','INSERT WITH GRANT OPTION') OR has_table_privilege($1,'public.audit_admin_view','UPDATE WITH GRANT OPTION') OR has_table_privilege($1,'public.audit_admin_view','DELETE WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit_admin_view','SELECT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit_admin_view','INSERT WITH GRANT OPTION') OR has_any_column_privilege($1,'public.audit_admin_view','UPDATE WITH GRANT OPTION') OR CASE WHEN current_setting('server_version_num')::integer>=170000 THEN has_table_privilege($1,'public.audit_admin_view','MAINTAIN') ELSE false END AS invalid`,[appUser])).rows[0];
   if(auditViewPrivileges.invalid)throw new Error('El rol de runtime necesita solo SELECT sobre audit_admin_view; elimina permisos adicionales o heredados.');
  }
  await migrationClient.query('COMMIT');
 }catch(e){await migrationClient.query('ROLLBACK');throw e;}finally{migrationClient.release();}
 if(seedMode){
  const c=await db.connect();try{await c.query('BEGIN');await c.query('SELECT pg_advisory_xact_lock(48273621)');
   const existingData=await c.query(`SELECT EXISTS (
    SELECT 1 FROM users UNION ALL SELECT 1 FROM students UNION ALL SELECT 1 FROM student_access
    UNION ALL SELECT 1 FROM records UNION ALL SELECT 1 FROM sessions UNION ALL SELECT 1 FROM audit
    UNION ALL SELECT 1 FROM receipts UNION ALL SELECT 1 FROM submissions UNION ALL SELECT 1 FROM login_attempts
   ) AS present`);
   if(existingData.rows[0].present)throw new Error('Seed requiere tablas de aplicación vacías; no se vincularán datos existentes con cuentas demo.');
   for(const role of ['admin','coordinacion','tesoreria','docente','docente','acudiente','acudiente','estudiante','estudiante','estudiante']){
    const index=(await c.query('SELECT count(*)::int n FROM users')).rows[0].n+1;
    await c.query('INSERT INTO users(email,name,role,password_hash) VALUES($1,$2,$3,$4)',[`${role}${index}@demo.invalid`,`Demo ${role} ${index}`,role,await hashPassword(demoPassword)]);
   }
   for(let i=1;i<=3;i++)await c.query('INSERT INTO students(name,grade,site,user_id) VALUES($1,$2,$3,$4)',[`Estudiante sintético ${i}`,i===3?'10':'9',i===3?'Sede demo B':'Sede demo A',i+7]);
   await c.query('INSERT INTO student_access VALUES(4,1),(4,2),(5,3),(6,1),(6,2),(7,3),(8,1),(9,2),(10,3)');
   const today=todayInBogota(),tomorrow=addDays(today,1);
   for(const module of modules.filter(module=>module!=='notas'))for(let id=1;id<=3;id++){
    const metadata=module==='tareas'?{subject:'Materia de demostración',due:tomorrow}:module==='asistencia'?{date:today,status:'presente'}:module==='pagos'?{amount:100000,currency:'COP',due:tomorrow,status:'pendiente'}:{};
    await c.query('INSERT INTO records(module,student_id,title,detail,author_id,metadata) VALUES($1,$2,$3,$4,1,$5)',[module,id,`${module} de ejemplo`,`Información sintética de ${module}. Sin validez académica.`,metadata]);
   }
   // Datos exclusivamente sintéticos para que se pueda explorar el gráfico del prototipo.
   const demoSubjects=['Matemáticas','Ciencias','Inglés'];
   for(let id=1;id<=3;id++)for(const [subjectIndex,subject] of demoSubjects.entries())for(let period=1;period<=4;period++){
    const score=Number((2+((id*7+subjectIndex*5+period*3)%31)/10).toFixed(1));
    await c.query('INSERT INTO records(module,student_id,title,detail,author_id,metadata) VALUES($1,$2,$3,$4,1,$5)',['notas',id,`Nota sintética · ${subject} · periodo ${period}`,'Dato sintético de demostración; no es una nota real.',{subject,period,score}]);
   }
   await c.query('COMMIT');console.log('Seed creado. Usuarios: admin1, coordinacion2, tesoreria3, docente4, docente5, acudiente6, acudiente7, estudiante8, estudiante9, estudiante10 @demo.invalid. Clave: DEMO_PASSWORD local.');
  }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
 }
 console.log('Migración aplicada.');
}catch(e){console.error(e.message);process.exitCode=1;}finally{const closing=await Promise.allSettled((migrationDb===db?[db]:[migrationDb,db]).map(pool=>pool.end()));if(closing.some(result=>result.status==='rejected')){console.error('No se pudieron cerrar todos los pools PostgreSQL.');process.exitCode=1;}}
