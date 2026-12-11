import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const serverDirectory=fileURLToPath(new URL('.',import.meta.url));
const baseEnvironment={...process.env};
for(const key of ['NODE_ENV','DATABASE_URL','DB_POOL_MAX'])delete baseEnvironment[key];

function importDatabase(overrides={}){
 const env={...baseEnvironment,NODE_ENV:'development',DATABASE_URL:'postgres://bhs:local@localhost:5432/bhs',SUPABASE_CA_CERT:'-----BEGIN CERTIFICATE-----\nsynthetic-test-ca\n-----END CERTIFICATE-----',...overrides};
 return spawnSync(process.execPath,['--input-type=module','-e',"await import('./db.js')"],{cwd:serverDirectory,env,encoding:'utf8',timeout:5000});
}

test('El arranque rechaza un entorno sin NODE_ENV explícito',()=>{
 const result=importDatabase({NODE_ENV:''});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/NODE_ENV debe definirse explícitamente/);
});

test('La URL no puede reemplazar el certificado CA o desactivar la verificación TLS',()=>{
 for(const parameter of ['ssl=true','ssl=false','sslcert=x','sslkey=x','sslrootcert=x','uselibpqcompat=true']){
  const result=importDatabase({NODE_ENV:'production',DATABASE_URL:`postgres://bhs:secret@db.example.test:5432/bhs?sslmode=verify-full&${parameter}`});
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/parámetro TLS no permitido/);
 }
});

test('DATABASE_URL es obligatoria y solo admite esquemas PostgreSQL',()=>{
 for(const databaseUrl of ['', 'mysql://bhs:local@localhost:3306/bhs']){
  const result=importDatabase({DATABASE_URL:databaseUrl});
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/Falta DATABASE_URL|debe usar el protocolo postgres/);
 }
});

test('El pool de conexiones solo acepta límites enteros entre 1 y 50',()=>{
 for(const value of ['0','1.5','51','no-es-numero']){
  const result=importDatabase({DB_POOL_MAX:value});
  assert.notEqual(result.status,0,`DB_POOL_MAX=${value} debe ser rechazado`);
  assert.match(result.stderr,/DB_POOL_MAX debe ser un entero entre 1 y 50/);
 }
});

test('Las bases remotas requieren una sola verificación TLS verify-full',()=>{
 for(const databaseUrl of [
  'postgres://bhs:secret@db.example.test:5432/bhs',
  'postgres://bhs:secret@db.example.test:5432/bhs?sslmode=require',
  'postgres://bhs:secret@db.example.test:5432/bhs?sslmode=verify-full&sslmode=verify-full'
 ]){
  const result=importDatabase({DATABASE_URL:databaseUrl});
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/remoto requiere un único sslmode=verify-full/);
 }
});

test('Producción rechaza la contraseña local de demostración',()=>{
 const result=importDatabase({NODE_ENV:'production',DATABASE_URL:'postgres://bhs:bhs_local_only@localhost:5432/bhs'});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/no puede usar la contraseña PostgreSQL local de demostración/);
});

test('Producción exige usuario, contraseña, base y codificación válida',()=>{
 for(const databaseUrl of [
  'postgres://:secret@localhost:5432/bhs',
  'postgres://bhs@localhost:5432/bhs',
  'postgres://bhs:secret@localhost:5432/',
  'postgres://bhs:%ZZ@localhost:5432/bhs'
 ]){
  const result=importDatabase({NODE_ENV:'production',DATABASE_URL:databaseUrl});
  assert.notEqual(result.status,0);
 }
});

test('Producción permite construir el pool remoto con TLS verificado',()=>{
 const result=importDatabase({NODE_ENV:'production',DATABASE_URL:'postgres://bhs:secret@db.example.test:5432/bhs?sslmode=verify-full'});
 assert.equal(result.status,0,result.stderr||result.stdout);
});
