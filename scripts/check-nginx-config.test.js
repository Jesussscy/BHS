import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectNginxConfig } from './check-nginx-config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = await readFile(path.join(root, 'deploy', 'nginx-portal.conf.example'), 'utf8');

test('El ejemplo Nginx mantiene proxy confiable, TLS y health interno', () => {
  assert.deepEqual(inspectNginxConfig(config), []);
});

test('El guard detecta regresiones en IP reenviada y acceso al backend', () => {
  const weakened = config.replace('proxy_set_header X-Forwarded-For $remote_addr;', 'proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;')
    .replace(/location\s*=\s*\/internal\/health\s*\{[\s\S]*?\}/, 'location = /internal/health { proxy_pass http://127.0.0.1:3000; }');
  const failures = inspectNginxConfig(weakened);
  assert.ok(failures.some(item => item.includes('X-Forwarded-For')));
  assert.ok(failures.some(item => item.includes('Health interno')));
});

test('El guard rechaza logs con parámetros de búsqueda o Referer', () => {
  const weakened = config.replace('$request_method $uri $server_protocol', '$request_method $request_uri $server_protocol')
    .replace('$body_bytes_sent', '$body_bytes_sent $http_referer');
  const failures = inspectNginxConfig(weakened);
  assert.ok(failures.some(item => item.includes('ruta sin query')));
  assert.ok(failures.some(item => item.includes('no debe guardar query string')));
});

test('El guard exige límites de login, cuerpo, tiempos y headers de transporte', () => {
  const weakened = config
    .replace('limit_req zone=bhs_login burst=100 nodelay;', '')
    .replace('client_max_body_size 16k;', '')
    .replace('add_header Strict-Transport-Security "max-age=31536000" always;', '')
    .replace('client_body_timeout 15s;', 'client_body_timeout 10m;');
  const failures = inspectNginxConfig(weakened);
  assert.ok(failures.some(item => item.includes('ruta de login')));
  assert.ok(failures.some(item => item.includes('16 KiB')));
  assert.ok(failures.some(item => item.includes('HSTS')));
  assert.ok(failures.some(item => item.includes('cuerpo debe tener timeout')));
});
