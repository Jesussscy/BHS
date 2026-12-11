import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const headerRules = config.headers;
const getRule = source => headerRules.find(rule => rule.source === source);
const values = rule => Object.fromEntries((rule?.headers || []).map(({ key, value }) => [key.toLowerCase(), value]));

test('Vercel mantiene encabezados globales seguros para el sitio y la API', () => {
  const global = values(getRule('/(.*)'));
  const csp = global['content-security-policy'] || '';
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self'/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/);
  assert.match(csp, /script-src-attr 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /require-trusted-types-for 'script'/);
  assert.match(csp, /trusted-types default/);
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
  assert.match(portal['content-security-policy'] || '', /connect-src 'self'/);
  assert.doesNotMatch(portal['content-security-policy'] || '', /script-src[^;]*unsafe-inline/);
  assert.match(portal['content-security-policy'] || '', /base-uri 'none'/);
  assert.match(portal['content-security-policy'] || '', /frame-ancestors 'none'/);
  assert.match(portal['content-security-policy'] || '', /require-trusted-types-for 'script'/);
  assert.match(portal['content-security-policy'] || '', /trusted-types default/);
  assert.equal(getRule('/portal/sw.js'), undefined, 'La configuración no debe habilitar el service worker heredado que ya no se publica.');
});
