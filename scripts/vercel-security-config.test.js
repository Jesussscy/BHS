import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const headerRules = config.headers;
const getRule = source => headerRules.find(rule => rule.source === source);
const values = rule => Object.fromEntries((rule?.headers || []).map(({ key, value }) => [key.toLowerCase(), value]));

test('Vercel mantiene encabezados globales seguros para el sitio y la API', () => {
  const global = values(getRule('/(.*)'));
  assert.match(global['content-security-policy'] || '', /default-src 'self'/);
  assert.match(global['content-security-policy'] || '', /script-src-attr 'none'/);
  assert.match(global['content-security-policy'] || '', /frame-ancestors 'none'/);
  assert.equal(global['strict-transport-security'], 'max-age=31536000');
  assert.equal(global['x-content-type-options'], 'nosniff');
  assert.equal(global['x-frame-options'], 'DENY');
  assert.equal(global['referrer-policy'], 'strict-origin-when-cross-origin');
});

test('Vercel portal permanece privado, no indexable y con una CSP más restrictiva', () => {
  const portal = values(getRule('/portal/(.*)'));
  assert.equal(portal['cache-control'], 'private, no-store');
  assert.equal(portal['x-robots-tag'], 'noindex, nofollow, noarchive');
  assert.equal(portal['cross-origin-embedder-policy'], 'require-corp');
  assert.match(portal['content-security-policy'] || '', /img-src 'self' data: blob:/);
  assert.match(portal['content-security-policy'] || '', /base-uri 'none'/);
  assert.match(portal['content-security-policy'] || '', /frame-ancestors 'none'/);
  assert.equal(getRule('/portal/sw.js'), undefined, 'La configuración no debe habilitar el service worker heredado que ya no se publica.');
});
