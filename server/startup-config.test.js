import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const serverFile=fileURLToPath(new URL('./index.js',import.meta.url));
const baseEnvironment={...process.env};
for(const key of ['NODE_ENV','DATABASE_URL','DB_POOL_MAX','PORT','HOST','APP_ORIGIN','TRUSTED_PROXY_ADDRESS','RATE_LIMIT_SECRET','MAX_IN_FLIGHT_REQUESTS','MIGRATION_DATABASE_URL'])delete baseEnvironment[key];

function startup(overrides={}){
 const env={
  ...baseEnvironment,
  NODE_ENV:'production',
  DATABASE_URL:'postgres://bhs:runtime@db.example.test:5432/bhs?sslmode=verify-full',
  DB_POOL_MAX:'5',
  PORT:'3000',
  HOST:'127.0.0.1',
  APP_ORIGIN:'https://portal.example.test',
  TRUSTED_PROXY_ADDRESS:'127.0.0.1',
  RATE_LIMIT_SECRET:'0123456789abcdef'.repeat(4),
  MAX_IN_FLIGHT_REQUESTS:'100',
  SUPABASE_CA_CERT:'-----BEGIN CERTIFICATE-----\nsynthetic-test-ca\n-----END CERTIFICATE-----',
  ...overrides
 };
 return spawnSync(process.execPath,[serverFile],{cwd:fileURLToPath(new URL('..',import.meta.url)),env,encoding:'utf8',timeout:5000});
}

test('Producción no arranca sin secreto de limitación válido',()=>{
 for(const secret of ['', 'short']){
  const result=startup({RATE_LIMIT_SECRET:secret});
  assert.notEqual(result.status,0,`RATE_LIMIT_SECRET=${secret} no debe permitir iniciar`);
  assert.match(result.stderr,/RATE_LIMIT_SECRET debe tener al menos 32 caracteres/);
 }
});

test('Producción rechaza el secreto de limitación de ejemplo',()=>{
 const result=startup({RATE_LIMIT_SECRET:'local-demo-rate-limit-secret-change-before-production-000000000000'});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/Configura un RATE_LIMIT_SECRET único para producción/);
});

test('Producción exige origen HTTPS exacto y proxy directo válido',()=>{
 for(const [overrides,message] of [
  [{APP_ORIGIN:'http://portal.example.test'},/APP_ORIGIN debe ser un origen HTTPS/],
  [{APP_ORIGIN:'https://portal.example.test/'},/APP_ORIGIN debe contener solo un origen/],
  [{TRUSTED_PROXY_ADDRESS:'proxy.local'},/TRUSTED_PROXY_ADDRESS debe configurarse/]
 ]){
  const result=startup(overrides);
  assert.notEqual(result.status,0);
  assert.match(result.stderr,message);
 }
});

test('El proceso HTTP de producción no recibe la credencial de migración',()=>{
 const result=startup({MIGRATION_DATABASE_URL:'postgres://bhs_migrator:secret@db.example.test:5432/bhs?sslmode=verify-full'});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/No proporciones MIGRATION_DATABASE_URL al proceso HTTP/);
});

test('Límites de escucha y concurrencia inválidos detienen el arranque',()=>{
 for(const [overrides,message] of [
  [{HOST:'192.0.2.5'},/HOST debe ser 127\.0\.0\.1 o 0\.0\.0\.0/],
  [{PORT:'70000'},/PORT debe ser un puerto entre 1 y 65535/],
  [{MAX_IN_FLIGHT_REQUESTS:'24'},/MAX_IN_FLIGHT_REQUESTS debe ser un entero entre 25 y 1000/]
 ]){
  const result=startup(overrides);
  assert.notEqual(result.status,0);
  assert.match(result.stderr,message);
 }
});
