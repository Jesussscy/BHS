import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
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

test('El chequeo detecta credenciales de alta confianza en contenido sin imprimir sus valores', async () => {
  await fixture(async (root, output) => {
    const secret = 'postgres://synthetic-user:synthetic-password@db.example.test:5432/bhs';
    await writeFile(path.join(output, 'index.html'), `<script>const connection = '${secret}'</script>`);
    const failures = await inspectPublicOutput(root, output);
    assert.ok(failures.some(item => item.includes('index.html: possible PostgreSQL URL credentials')));
    assert.ok(failures.every(item => !item.includes(secret)));
  });
});

test('El detector cubre familias de credenciales conocidas y redacta cada muestra', async () => {
  await fixture(async (root, output) => {
    const samples = [
      ['private key','-----BEGIN PRIVATE KEY-----'],
      ['AWS access key','AKIA1234567890ABCDEF'],
      ['GitHub token',`ghp_${'A'.repeat(30)}`],
      ['Google API key',`AIza${'A'.repeat(35)}`],
      ['Slack token','xoxb-123456789012345'],
      ['Stripe live secret',`sk_live_${'A'.repeat(20)}`],
    ];
    for (const [index,[,value]] of samples.entries()) {
      await writeFile(path.join(output,`sample-${index}.js`),`const value = '${value}';`);
    }
    const failures = await inspectPublicOutput(root,output);
    for (const [index,[label,value]] of samples.entries()) {
      assert.ok(failures.some(item => item.includes(`sample-${index}.js: possible ${label}`)),label);
      assert.ok(failures.every(item => !item.includes(value)),`El diagnóstico filtró una muestra ${label}.`);
    }
  });
});

test('El chequeo rechaza enlaces simbólicos que podrían sacar contenido de dist', async (t) => {
  await fixture(async (root, output) => {
    const outside = path.join(root, 'outside.txt');
    await writeFile(outside, 'contenido externo');
    try {
      await symlink(outside, path.join(output, 'leak.js'));
    } catch (error) {
      if (['EPERM','EACCES','ENOTSUP'].includes(error.code)) {
        t.skip('La sesión de Windows no permite crear enlaces simbólicos.');
        return;
      }
      throw error;
    }
    assert.ok((await inspectPublicOutput(root, output)).some(item => item === 'leak.js: symbolic link'));
  });
});

test('El chequeo rechaza salida fuera de la raíz y dist inexistente', async () => {
  await fixture(async (root) => {
    await assert.rejects(inspectPublicOutput(root, path.join(root, '..', 'outside')), /dentro del repositorio/);
    await assert.rejects(inspectPublicOutput(root, path.join(root, 'missing')), /No existe dist/);
  });
});

test('El build Vercel publica los imports locales que usa live.js', async () => {
  const live = await readFile(new URL('../portal/live.js', import.meta.url), 'utf8');
  const builder = await readFile(new URL('./build-vercel.js', import.meta.url), 'utf8');
  const checker = await readFile(new URL('./check-public-output.js', import.meta.url), 'utf8');
  const imports = [...live.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)].map(match => match[1]);
  assert.ok(imports.length > 0, 'live.js debe declarar módulos locales');
  for (const file of imports) {
    assert.ok(builder.includes(`'${file}'`), `El build debe copiar portal/${file}`);
    assert.ok(checker.includes(`portal/${file}`), `La allowlist pública debe aceptar portal/${file}`);
  }
});

test('El build no publica la copia de animaciones que ninguna página activa carga', async () => {
  const [login, app, live, builder, checker] = await Promise.all([
    readFile(new URL('../portal/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../portal/app.html', import.meta.url), 'utf8'),
    readFile(new URL('../portal/live.js', import.meta.url), 'utf8'),
    readFile(new URL('./build-vercel.js', import.meta.url), 'utf8'),
    readFile(new URL('./check-public-output.js', import.meta.url), 'utf8'),
  ]);
  assert.doesNotMatch(`${login}\n${app}\n${live}`, /live-motion\.js/);
  assert.doesNotMatch(builder, /live-motion\.js/);
  assert.doesNotMatch(checker, /portal\/live-motion\.js/);
  await assert.rejects(readFile(new URL('../portal/live-motion.js', import.meta.url)), { code: 'ENOENT' });
});

test('El login conserva texto de 16 px en campos móviles para evitar zoom automático', async () => {
  const css = await readFile(new URL('../portal/live.css', import.meta.url), 'utf8');
  assert.match(css, /@media\s*\(max-width:\s*600px\)\s*\{\s*\.portal-login-page\s+#login\s+input\s*\{\s*font-size:\s*16px\s*\}/);
});
