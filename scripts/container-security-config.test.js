import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [dockerfile, compose, dockerignore, backupScript] = await Promise.all([
  readFile(new URL('../Dockerfile', import.meta.url), 'utf8'),
  readFile(new URL('../compose.portal.yaml', import.meta.url), 'utf8'),
  readFile(new URL('../.dockerignore', import.meta.url), 'utf8'),
  readFile(new URL('./backup-and-verify-postgres.ps1', import.meta.url), 'utf8'),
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

test('El ensayo de respaldo solo usa un contexto Docker local y el Compose del repositorio', () => {
  assert.match(backupScript, /ConfirmSyntheticDatabase/);
  assert.match(backupScript, /DOCKER_HOST.*DOCKER_CONTEXT.*COMPOSE_PROJECT_NAME/s);
  assert.match(backupScript, /docker context inspect/);
  assert.match(backupScript, /docker context inspect.*Out-String/s);
  assert.match(backupScript, /npipe:\|unix:\/\//);
  assert.match(backupScript, /\$composeFile\s*=\s*Join-Path\s+\$projectRoot\s+'compose\.yaml'/);
  assert.match(backupScript, /\$projectName\s*=\s*\(Split-Path\s+-Leaf\s+\$projectRoot\)/);
  assert.match(backupScript, /docker compose --project-name \$projectName --file \$composeFile/);
  assert.doesNotMatch(backupScript, /& docker compose(?! --project-name \$projectName --file \$composeFile)/);
});
