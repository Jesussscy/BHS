import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workflow = await readFile(new URL('../.github/workflows/backend.yml', import.meta.url), 'utf8');
const dependabot = await readFile(new URL('../.github/dependabot.yml', import.meta.url), 'utf8');

test('CI usa solo permisos de lectura y no expone triggers privilegiados', () => {
  assert.match(workflow, /^permissions:\s*\n\s+contents:\s*read\s*$/m);
  assert.doesNotMatch(workflow, /pull_request_target:/);
  assert.doesNotMatch(workflow, /id-token:\s*write/);
  assert.doesNotMatch(workflow, /contents:\s*write/);
});

test('El healthcheck de PostgreSQL usa la identidad y base declaradas para el servicio CI', () => {
  assert.match(workflow, /POSTGRES_USER:\s*bhs_admin/);
  assert.match(workflow, /POSTGRES_DB:\s*bhs/);
  assert.match(workflow, /--health-cmd\s+"pg_isready -U bhs_admin -d bhs"/);
  assert.doesNotMatch(workflow, /--health-cmd\s+"pg_isready -U bhs -d bhs"/);
});

test('Acciones externas van fijadas por SHA y CI mantiene audit completo', () => {
  const actions = [...workflow.matchAll(/^\s+uses:\s+([^\s#]+)(?:\s+#.*)?$/gm)].map(match => match[1]);
  assert.ok(actions.length >= 2);
  for (const action of actions) assert.match(action, /@[a-f0-9]{40}$/i, `Acción no fijada por SHA: ${action}`);
  assert.match(workflow, /npm audit --audit-level=moderate/);
  assert.match(workflow, /npm audit --omit=dev --audit-level=high/);
  assert.match(workflow, /docker build --pull/);
  for (const ecosystem of ['npm','github-actions','docker']) assert.match(dependabot, new RegExp(`package-ecosystem:\\s+${ecosystem}`));
});
