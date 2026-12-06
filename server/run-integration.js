import {spawnSync} from 'node:child_process';
import {databaseTarget,databaseUser,isLoopbackDatabase} from './database-target.js';

function localTestOrigin(value){
 try{
  const url=new URL(value);
  return url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)&&!url.username&&!url.password&&url.pathname==='/'&&!url.search&&!url.hash;
 }catch{return false;}
}

if(!localTestOrigin(process.env.BHS_TEST_ORIGIN))throw new Error('Define BHS_TEST_ORIGIN con el origen local exacto, por ejemplo http://localhost:3000.');
if(process.env.NODE_ENV!=='development')throw new Error('La integración solo se permite con NODE_ENV=development.');
let databaseUrl;try{databaseUrl=new URL(process.env.DATABASE_URL);}catch{throw new Error('DATABASE_URL debe apuntar a la base sintética local.');}
if(!['postgres:','postgresql:'].includes(databaseUrl.protocol)||!isLoopbackDatabase(databaseUrl)||!databaseUser(databaseUrl))throw new Error('La integración solo se permite con una DATABASE_URL PostgreSQL loopback con usuario explícito.');
let migrationDatabaseUrl;try{migrationDatabaseUrl=new URL(process.env.MIGRATION_DATABASE_URL);}catch{throw new Error('MIGRATION_DATABASE_URL local es obligatoria para limpiar los datos sintéticos de integración.');}
if(!['postgres:','postgresql:'].includes(migrationDatabaseUrl.protocol)||!isLoopbackDatabase(migrationDatabaseUrl)||databaseTarget(migrationDatabaseUrl)!==databaseTarget(databaseUrl)||!databaseUser(migrationDatabaseUrl)||databaseUser(migrationDatabaseUrl)===databaseUser(databaseUrl))throw new Error('MIGRATION_DATABASE_URL debe usar otro rol explícito en la misma base PostgreSQL loopback.');
if(process.env.BHS_ALLOW_INTEGRATION_MUTATIONS!=='1')throw new Error('Confirma que la base es sintética definiendo BHS_ALLOW_INTEGRATION_MUTATIONS=1.');
if(typeof process.env.DEMO_PASSWORD!=='string'||process.env.DEMO_PASSWORD.length<12)throw new Error('Define DEMO_PASSWORD de al menos 12 caracteres en el archivo .env local.');

const result=spawnSync(process.execPath,['--test','server/integration.test.js'],{cwd:process.cwd(),env:process.env,stdio:'inherit'});
if(result.error)throw result.error;
process.exitCode=result.status??1;
