import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const script=fileURLToPath(new URL('./bootstrap-admin.js',import.meta.url));
const projectDirectory=fileURLToPath(new URL('..',import.meta.url));
const baseEnvironment={...process.env};
for(const key of ['NODE_ENV','DATABASE_URL','MIGRATION_DATABASE_URL','DB_POOL_MAX','BHS_BOOTSTRAP_ADMIN_NAME','BHS_BOOTSTRAP_ADMIN_EMAIL','BHS_BOOTSTRAP_ADMIN_PASSWORD'])delete baseEnvironment[key];

function runBootstrap(overrides={},args=[]){
 const env={
  ...baseEnvironment,
  NODE_ENV:'production',
  DATABASE_URL:'postgres://bhs_runtime:runtime@localhost:5432/bhs',
  MIGRATION_DATABASE_URL:'postgres://bhs_migrator:migrator@localhost:5432/bhs',
  ...overrides
 };
 return spawnSync(process.execPath,[script,...args],{cwd:projectDirectory,env,encoding:'utf8',timeout:5000});
}

test('El bootstrap administrativo solo permite producción',()=>{
 const result=runBootstrap({NODE_ENV:'development'});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/solo está habilitado en producción/);
});

test('El bootstrap rechaza argumentos que podrían exponer credenciales',()=>{
 const result=runBootstrap({},['--help']);
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/No pases datos por argumentos/);
});

test('El bootstrap exige un rol migrador distinto para la misma base',()=>{
 const missing=runBootstrap({MIGRATION_DATABASE_URL:''});
 assert.notEqual(missing.status,0);
 assert.match(missing.stderr,/MIGRATION_DATABASE_URL es obligatoria/);

 const sameRole=runBootstrap({MIGRATION_DATABASE_URL:'postgres://bhs_runtime:runtime@localhost:5432/bhs'});
 assert.notEqual(sameRole.status,0);
 assert.match(sameRole.stderr,/MIGRATION_DATABASE_URL debe usar otro rol/);

 const differentDatabase=runBootstrap({MIGRATION_DATABASE_URL:'postgres://bhs_migrator:migrator@localhost:5432/other'});
 assert.notEqual(differentDatabase.status,0);
 assert.match(differentDatabase.stderr,/MIGRATION_DATABASE_URL debe usar otro rol/);
});

test('La validación de admin ocurre antes de abrir PostgreSQL y no imprime la contraseña',()=>{
 const password='corta';
 const result=runBootstrap({
  BHS_BOOTSTRAP_ADMIN_NAME:'Cuenta sintética',
  BHS_BOOTSTRAP_ADMIN_EMAIL:'bootstrap-test@demo.invalid',
  BHS_BOOTSTRAP_ADMIN_PASSWORD:password
 });
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/No se pudo crear el administrador inicial/);
 assert.doesNotMatch(result.stderr+result.stdout,/ECONNREFUSED|connect ETIMEDOUT/);
 assert.ok(!result.stderr.includes(password));
});
