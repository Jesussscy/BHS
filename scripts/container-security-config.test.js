import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [dockerfile, compose, dockerignore] = await Promise.all([
  readFile(new URL('../Dockerfile', import.meta.url), 'utf8'),
  readFile(new URL('../compose.portal.yaml', import.meta.url), 'utf8'),
  readFile(new URL('../.dockerignore', import.meta.url), 'utf8'),
]);

test('La imagen de producción instala solo dependencias de runtime y ejecuta como node', () => {
  assert.match(dockerfile, /^FROM node:\d+-bookworm-slim/m);
  assert.match(dockerfile, /npm ci --omit=dev/);
  assert.match(dockerfile, /^USER node$/m);
});

test('Compose limita exposición y capacidades del contenedor', () => {
  assert.match(compose, /127\.0\.0\.1:3000:3000/);
  assert.match(compose, /^\s+read_only:\s*true$/m);
  assert.match(compose, /cap_drop:\s*\n\s+- ALL/);
  assert.match(compose, /no-new-privileges:true/);
  assert.match(compose, /pids_limit:\s*128/);
});

test('El contexto Docker excluye variables, llaves, respaldos y artefactos privados', () => {
  for (const pattern of [/^\.env$/m, /^\.env\.\*$/m, /^certs$/m, /^\*\.pem$/m, /^\*\.key$/m, /^backups$/m, /^deploy$/m, /^\*\.md$/m, /^scripts$/m]) {
    assert.match(dockerignore, pattern);
  }
});
