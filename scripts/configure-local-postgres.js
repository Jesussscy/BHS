import pg from 'pg';
import {spawnSync} from 'node:child_process';
let input='';
for await(const chunk of process.stdin) input+=chunk;
const password=JSON.parse(input).password;
if(typeof password!=='string'||password.length===0){
 console.error('No se recibió una contraseña válida. Ejecuta CONFIGURAR-POSTGRES.ps1 y escribe la contraseña de instalación cuando se solicite.');
 process.exit(1);
}
const appUrl=new URL(process.env.DATABASE_URL);
if(!['localhost','127.0.0.1'].includes(appUrl.hostname))throw new Error('Solo se configura PostgreSQL local.');
const role=decodeURIComponent(appUrl.username),dbName=decodeURIComponent(appUrl.pathname.slice(1));
const identifier=value=>'"'+value.replaceAll('"','""')+'"';
const literal=value=>"'"+value.replaceAll("'","''")+"'";
const admin=new pg.Client({host:appUrl.hostname,port:Number(appUrl.port||5432),user:'postgres',database:'postgres',password,connectionTimeoutMillis:5000});
try{
 await admin.connect();
 const exists=await admin.query('SELECT 1 FROM pg_roles WHERE rolname=$1',[role]);
 if(exists.rowCount)throw new Error('El rol BHS ya existe; se cancela para no cambiar una contraseña existente.');
 if((await admin.query('SELECT 1 FROM pg_database WHERE datname=$1',[dbName])).rowCount)throw new Error('La base BHS ya existe; se cancela para conservarla.');
 await admin.query(`CREATE ROLE ${identifier(role)} LOGIN PASSWORD ${literal(decodeURIComponent(appUrl.password))}`);
 await admin.query(`CREATE DATABASE ${identifier(dbName)} OWNER ${identifier(role)}`);
}catch(error){console.error(error.code?'No se pudo preparar PostgreSQL. Código: '+error.code:error.message);process.exitCode=1;}
finally{await admin.end();}
if(!process.exitCode){
 for(const args of [['--env-file=.env','server/setup.js'],['--env-file=.env','server/setup.js','seed']]){
  const result=spawnSync(process.execPath,args,{stdio:'inherit'});
  if(result.status!==0){process.exitCode=1;break;}
 }
}
