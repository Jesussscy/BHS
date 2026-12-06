import pg from 'pg';
import {isIP} from 'node:net';
if(!['development','production'].includes(process.env.NODE_ENV))throw new Error('NODE_ENV debe definirse explícitamente como development o production.');
const poolMax=Number(process.env.DB_POOL_MAX??10);
if(!Number.isInteger(poolMax)||poolMax<1||poolMax>50)throw new Error('DB_POOL_MAX debe ser un entero entre 1 y 50.');
export function createDbPool(connectionString,variableName='DATABASE_URL'){
 if(typeof connectionString!=='string'||!connectionString)throw new Error(`Falta ${variableName}. Configura una URL PostgreSQL.`);
 let databaseUrl;try{databaseUrl=new URL(connectionString);}catch{throw new Error(`${variableName} debe ser una URL PostgreSQL válida.`);}
 if(!['postgres:','postgresql:'].includes(databaseUrl.protocol))throw new Error(`${variableName} debe usar el protocolo postgres:// o postgresql://.`);
 const databaseName=databaseUrl.pathname.replace(/^\//,'')||databaseUrl.searchParams.get('database')||'';
 if(process.env.NODE_ENV==='production'&&(!databaseUrl.username||!databaseUrl.password||!databaseName))throw new Error(`${variableName} en producción debe incluir usuario, contraseña y nombre de base de datos.`);
 if(process.env.NODE_ENV==='production'){let databasePassword='';try{databasePassword=decodeURIComponent(databaseUrl.password);}catch{throw new Error(`${variableName} tiene una contraseña PostgreSQL mal codificada.`);}if(databasePassword==='bhs_local_only')throw new Error(`${variableName} no puede usar la contraseña PostgreSQL local de demostración en producción.`);}
 const host=(databaseUrl.searchParams.getAll('host').at(-1)||databaseUrl.hostname).toLowerCase().replace(/^\[|\]$/g,'');
 const localDatabase=host==='localhost'||host==='::1'||(isIP(host)===4&&Number(host.split('.')[0])===127);
 if(!localDatabase&&databaseUrl.searchParams.get('sslmode')!=='verify-full')throw new Error(`${variableName} remoto requiere sslmode=verify-full para verificar certificado y nombre del servidor.`);
 const pool=new pg.Pool({connectionString,max:poolMax,scramMaxIterations:100_000,connectionTimeoutMillis:5000,statement_timeout:15000,lock_timeout:5000,idle_in_transaction_session_timeout:30000});
 pool.on('error',()=>console.error('Conexión PostgreSQL interrumpida.'));
 return pool;
}
export const db=createDbPool(process.env.DATABASE_URL);
