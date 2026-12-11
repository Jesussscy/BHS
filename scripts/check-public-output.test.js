import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { inspectPublicOutput } from './check-public-output.js';

async function fixture(run) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'bhs-public-output-'));
  const output = path.join(root, 'dist');
  await mkdir(output);
  try { await run(root, output); } finally { await rm(root, { recursive: true, force: true }); }
}

test('El chequeo acepta archivos públicos y rechaza configuración privada', async () => {
  await fixture(async (root, output) => {
    await writeFile(path.join(output, 'index.html'), '<main>demo</main>');
    assert.deepEqual(await inspectPublicOutput(root, output), []);
    await writeFile(path.join(output, '.env.production'), 'placeholder');
    assert.ok((await inspectPublicOutput(root, output)).some(item => item.includes('.env.production')));
  });
});

test('El chequeo rechaza directorios con código fuente privado y utilidades internas', async () => {
  await fixture(async (root, output) => {
    await mkdir(path.join(output, 'server'));
    await writeFile(path.join(output, 'server', 'index.js'), 'placeholder');
    assert.ok((await inspectPublicOutput(root, output)).some(item => item.includes('server: private directory')));
    await mkdir(path.join(output, 'scripts'));
    await writeFile(path.join(output, 'scripts', 'migrate.js'), 'placeholder');
    assert.ok((await inspectPublicOutput(root, output)).some(item => item.includes('scripts: private directory')));
  });
});

test('El chequeo rechaza archivos del prototipo heredado o no autorizados en el portal público', async () => {
  await fixture(async (root, output) => {
    await mkdir(path.join(output, 'portal'));
    await writeFile(path.join(output, 'portal', 'index.html'), '<main>portal activo</main>');
    assert.deepEqual(await inspectPublicOutput(root, output), []);

    await writeFile(path.join(output, 'portal', 'portal.js'), 'localStorage prototype');
    assert.ok((await inspectPublicOutput(root, output)).some(item => item.includes('portal/portal.js: portal file is not in the active publication allowlist')));
  });
});

test('El chequeo rechaza salida fuera de la raíz y dist inexistente', async () => {
  await fixture(async (root) => {
    await assert.rejects(inspectPublicOutput(root, path.join(root, '..', 'outside')), /dentro del repositorio/);
    await assert.rejects(inspectPublicOutput(root, path.join(root, 'missing')), /No existe dist/);
  });
});
