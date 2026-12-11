import {createDbPool} from './db.js';
import {hashPassword} from './security.js';
import {userInput} from './validation.js';
import {databaseTarget,databaseUser} from './database-target.js';
import {migrationFiles,migrationChecksum,readMigration} from './migration-files.js';
import {operationalError,safeOperationalError} from './safe-error.js';

let pool=null,client=null,inTransaction=false;
try{
 if(process.env.NODE_ENV!=='production')throw operationalError('El bootstrap inicial solo está habilitado en producción.');
 if(process.argv.length!==2)throw operationalError('No pases datos por argumentos; usa variables de entorno temporales.');
 if(!process.env.MIGRATION_DATABASE_URL)throw operationalError('MIGRATION_DATABASE_URL es obligatoria para el bootstrap inicial.');
 const appUrl=new URL(process.env.DATABASE_URL),migrationUrl=new URL(process.env.MIGRATION_DATABASE_URL);
 const appUser=databaseUser(appUrl),migrationUser=databaseUser(migrationUrl);
 if(databaseTarget(appUrl)!==databaseTarget(migrationUrl)||!appUser||!migrationUser||appUser===migrationUser)throw operationalError('MIGRATION_DATABASE_URL debe usar otro rol en el mismo servidor, puerto y base que DATABASE_URL.');
 pool=createDbPool(process.env.MIGRATION_DATABASE_URL,'MIGRATION_DATABASE_URL');
 const input=userInput({name:process.env.BHS_BOOTSTRAP_ADMIN_NAME,email:process.env.BHS_BOOTSTRAP_ADMIN_EMAIL,role:'admin',active:true,password:process.env.BHS_BOOTSTRAP_ADMIN_PASSWORD},true);
 delete process.env.BHS_BOOTSTRAP_ADMIN_NAME;delete process.env.BHS_BOOTSTRAP_ADMIN_EMAIL;delete process.env.BHS_BOOTSTRAP_ADMIN_PASSWORD;
 const passwordHash=await hashPassword(input.password);input.password='';
 client=await pool.connect();await client.query('BEGIN');inTransaction=true;
 const role=(await client.query(`SELECT (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls OR EXISTS(SELECT 1 FROM pg_roles s WHERE (s.rolsuper OR s.rolcreatedb OR s.rolcreaterole OR s.rolreplication OR s.rolbypassrls) AND pg_has_role(current_user,s.oid,'MEMBER'))) AS elevated,r.rolcanlogin,has_database_privilege(current_user,current_database(),'CONNECT') AS can_connect,has_schema_privilege(current_user,'public','USAGE') AS can_use_schema,has_schema_privilege(current_user,'public','CREATE') AS can_create_schema FROM pg_roles r WHERE r.rolname=current_user`)).rows[0];
 if(!role||role.elevated||!role.rolcanlogin||!role.can_connect||!role.can_use_schema||!role.can_create_schema)throw operationalError('El rol de bootstrap debe permitir login, CONNECT, USAGE y CREATE en public, sin privilegios elevados ni pertenencia a roles privilegiados.');
 await client.query('SELECT pg_advisory_xact_lock(48273619)');
 const migrationNames=await migrationFiles();
 const applied=new Map((await client.query('SELECT name,checksum FROM schema_migrations')).rows.map(row=>[row.name,row.checksum]));
 if(applied.size!==migrationNames.length||migrationNames.some(name=>!applied.has(name)))throw operationalError('El historial de migraciones no coincide con esta versión; ejecuta o revisa `npm run db:migrate`.');
 for(const name of migrationNames){const sql=await readMigration(name),checksum=migrationChecksum(sql);if(applied.get(name)!==checksum)throw operationalError('Aplica o valida primero las migraciones de esta versión con `npm run db:migrate`.');}
 const auditConstraint=(await client.query("SELECT count(*)=1 AND bool_and(contype='c' AND convalidated AND pg_get_expr(conbin,conrelid)='((octet_length(action) >= 1) AND (octet_length(action) <= 512))') AS valid FROM pg_constraint WHERE conrelid='public.audit'::regclass AND conname='audit_action_size'")).rows[0];
 if(!auditConstraint?.valid)throw operationalError('La restricción de tamaño de auditoría falta, está pendiente o no coincide; resuelve el preflight y ejecuta `npm run db:migrate` antes del bootstrap.');
 const appTables=(await client.query(`SELECT format('%I.%I',n.nspname,c.relname) AS name FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p') AND c.relpersistence<>'t' AND c.relname<>'schema_migrations' ORDER BY c.relname`)).rows;
 for(const {name} of appTables)await client.query(`LOCK TABLE ${name} IN SHARE MODE`);
 for(const {name} of appTables){const populated=(await client.query(`SELECT EXISTS(SELECT 1 FROM ${name} LIMIT 1) AS present`)).rows[0].present;if(populated)throw operationalError('El bootstrap solo se permite en una base de aplicación vacía; no crea administradores adicionales.');}
 const user=(await client.query("INSERT INTO users(name,email,role,active,password_hash) VALUES($1,$2,'admin',true,$3) RETURNING id",[input.name,input.email,passwordHash])).rows[0];
 await client.query("INSERT INTO audit(user_id,action) VALUES($1,'BOOTSTRAP initial admin')",[user.id]);
 await client.query('COMMIT');inTransaction=false;
 console.log('Administrador inicial creado. Elimina las variables temporales de bootstrap del entorno.');
}catch(error){if(client&&inTransaction)try{await client.query('ROLLBACK');}catch{}console.error(safeOperationalError(error,'No se pudo crear el administrador inicial.'));process.exitCode=1;}
finally{client?.release();try{await pool?.end();}catch{console.error('No se pudo cerrar el pool PostgreSQL.');process.exitCode=1;}}
