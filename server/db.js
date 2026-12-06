import pg from 'pg';
import {isIP} from 'node:net';
if(!['development','production'].includes(process.env.NODE_ENV))throw new Error('NODE_ENV debe definirse explícitamente como development o production.');
const poolMax=Number(process.env.DB_POOL_MAX??10);
if(!Number.isInteger(poolMax)||poolMax<1||poolMax>50)throw new Error('DB_POOL_MAX debe ser un entero entre 1 y 50.');
if(!process.env.DATABASE_URL)throw new Error('Falta DATABASE_URL. Copia .env.example a .env y configura PostgreSQL.');
let databaseUrl;try{databaseUrl=new URL(process.env.DATABASE_URL);}catch{throw new Error('DATABASE_URL debe ser una URL PostgreSQL válida.');}
if(!['postgres:','postgresql:'].includes(databaseUrl.protocol))throw new Error('DATABASE_URL debe usar el protocolo postgres:// o postgresql://.');
const host=databaseUrl.hostname.toLowerCase().replace(/^\[|\]$/g,'');
const localDatabase=host==='localhost'||host==='::1'||(isIP(host)===4&&Number(host.split('.')[0])===127);
if(!localDatabase&&databaseUrl.searchParams.get('sslmode')!=='verify-full')throw new Error('La base PostgreSQL remota requiere sslmode=verify-full en DATABASE_URL para verificar el certificado y el nombre del servidor.');
export const db=new pg.Pool({connectionString:process.env.DATABASE_URL,max:poolMax,connectionTimeoutMillis:5000,statement_timeout:15000,lock_timeout:5000,idle_in_transaction_session_timeout:30000});
db.on('error',()=>console.error('Conexión PostgreSQL interrumpida.'));
