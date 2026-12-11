import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const setupFile=fileURLToPath(new URL('./setup.js',import.meta.url));
const projectDirectory=fileURLToPath(new URL('..',import.meta.url));
const baseEnvironment={...process.env};
for(const key of ['NODE_ENV','DATABASE_URL','MIGRATION_DATABASE_URL','DEMO_PASSWORD','SUPABASE_CA_CERT','DB_POOL_MAX'])delete baseEnvironment[key];

function runSeed(overrides={}){
 const env={
  ...baseEnvironment,
  NODE_ENV:'development',
  DATABASE_URL:'postgres://bhs:local@localhost:5432/bhs',
  DEMO_PASSWORD:'synthetic-seed-password-only',
  ...overrides
 };
 return spawnSync(process.execPath,[setupFile,'seed'],{cwd:projectDirectory,env,encoding:'utf8',timeout:5000});
}

test('El seed sintético se rechaza en producción antes de conectarse a PostgreSQL',()=>{
 const result=runSeed({NODE_ENV:'production'});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/Seed deshabilitado en producción/);
 assert.doesNotMatch(result.stderr+result.stdout,/ECONNREFUSED|connect ETIMEDOUT/);
});

test('El seed solo acepta PostgreSQL loopback en desarrollo',()=>{
 const result=runSeed({
  DATABASE_URL:'postgres://bhs:local@db.example.test:5432/bhs?sslmode=verify-full',
  SUPABASE_CA_CERT:'-----BEGIN CERTIFICATE-----\nsynthetic-test-ca\n-----END CERTIFICATE-----'
 });
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/Seed demo solo permitido con una base PostgreSQL en loopback/);
 assert.doesNotMatch(result.stderr+result.stdout,/ECONNREFUSED|connect ETIMEDOUT/);
});
