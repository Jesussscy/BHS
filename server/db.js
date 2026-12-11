import pg from 'pg';
import {isLoopbackDatabase} from './database-target.js';
if(!['development','production'].includes(process.env.NODE_ENV))throw new Error('NODE_ENV debe definirse explícitamente como development o production.');
const poolMax=Number(process.env.DB_POOL_MAX??10);
if(!Number.isInteger(poolMax)||poolMax<1||poolMax>50)throw new Error('DB_POOL_MAX debe ser un entero entre 1 y 50.');
export function createDbPool(connectionString,variableName='DATABASE_URL'){
 if(typeof connectionString!=='string'||!connectionString)throw new Error(`Falta ${variableName}. Configura una URL PostgreSQL.`);
 let databaseUrl;try{databaseUrl=new URL(connectionString);}catch{throw new Error(`${variableName} debe ser una URL PostgreSQL válida.`);}
 if(!['postgres:','postgresql:'].includes(databaseUrl.protocol))throw new Error(`${variableName} debe usar el protocolo postgres:// o postgresql://.`);
 const databaseName=databaseUrl.pathname.length>1?decodeURI(databaseUrl.pathname.slice(1)):'';
 if(process.env.NODE_ENV==='production'&&(!databaseUrl.username||!databaseUrl.password||!databaseName))throw new Error(`${variableName} en producción debe incluir usuario, contraseña y nombre de base de datos.`);
 if(process.env.NODE_ENV==='production'){let databasePassword='';try{databasePassword=decodeURIComponent(databaseUrl.password);}catch{throw new Error(`${variableName} tiene una contraseña PostgreSQL mal codificada.`);}if(databasePassword==='bhs_local_only')throw new Error(`${variableName} no puede usar la contraseña PostgreSQL local de demostración en producción.`);}
 const localDatabase=isLoopbackDatabase(databaseUrl);
 const sslModes=databaseUrl.searchParams.getAll('sslmode');
 for(const parameter of ['ssl','sslcert','sslkey','sslrootcert','uselibpqcompat']){
  if(databaseUrl.searchParams.has(parameter))throw new Error(`${variableName}: parámetro TLS no permitido: ${parameter}. Usa sslmode=verify-full y SUPABASE_CA_CERT.`);
 }
 if(!localDatabase&&(sslModes.length!==1||sslModes[0]!=='verify-full'))throw new Error(`${variableName} remoto requiere un único sslmode=verify-full para verificar certificado y nombre del servidor.`);
 let ssl;
 if(!localDatabase){
  const ca=process.env.SUPABASE_CA_CERT;
  if(typeof ca!=='string'||!ca.includes('-----BEGIN CERTIFICATE-----')||!ca.includes('-----END CERTIFICATE-----'))throw new Error('SUPABASE_CA_CERT debe contener el certificado CA PEM de Supabase para validar TLS.');
  // node-postgres lets sslmode in the URL override the ssl object, so validate it above
  // and remove it before passing the CA and strict hostname verification to Node TLS.
  databaseUrl.searchParams.delete('sslmode');
  ssl={ca,rejectUnauthorized:true};
 }
 const pool=new pg.Pool({connectionString:databaseUrl.toString(),ssl,max:poolMax,scramMaxIterations:100_000,connectionTimeoutMillis:5000,statement_timeout:15000,lock_timeout:5000,idle_in_transaction_session_timeout:30000});
 pool.on('error',()=>console.error('Conexión PostgreSQL interrumpida.'));
 return pool;
}
export const db=createDbPool(process.env.DATABASE_URL);
