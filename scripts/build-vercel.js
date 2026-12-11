import { cp, lstat, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
if (output === root || !output.startsWith(root + path.sep)) {
  throw new Error('La salida de Vercel debe quedar dentro del proyecto.');
}

async function copyTree(relativePath, { excludeMapOverrides = false } = {}) {
  const source = path.join(root, relativePath);
  const target = path.join(output, relativePath);
  const info = await lstat(source);
  if (info.isSymbolicLink()) throw new Error(`No se publica un enlace simbólico: ${relativePath}`);
  if (info.isDirectory()) {
    await mkdir(target, { recursive: true });
    for (const entry of await readdir(source, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) throw new Error(`No se publica un enlace simbólico: ${relativePath}/${entry.name}`);
      if (excludeMapOverrides && entry.name === 'map-overrides.json') continue;
      await copyTree(path.join(relativePath, entry.name), { excludeMapOverrides });
    }
  } else if (info.isFile()) {
    await mkdir(path.dirname(target), { recursive: true });
    await cp(source, target);
  } else {
    throw new Error(`Tipo de archivo no publicable: ${relativePath}`);
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of [
  'index.html', '404.html', 'privacidad.html', 'admisiones.html',
  'nosotros.html', 'galeria.html', 'noticias.html', 'robots.txt', 'sitemap.xml',
]) await copyTree(file);

for (const directory of [
  'assets', 'css', 'js', 'academica', 'admisiones', 'nosotros',
  'content', 'public', '.well-known',
]) await copyTree(directory, { excludeMapOverrides: directory === 'content' });

for (const file of [
  'index.html', 'app.html', 'not-found.html', 'live.js', 'live-motion.js', 'live.css', 'live-theme.css',
  'portal-fonts.css', 'file-protocol.js', 'retire-legacy-service-worker.js', 'grades-view.js',
  'academic-fields.js', 'manage-users.js', 'privacy-requests.js', 'motion-preference.js',
]) await copyTree(path.join('portal', file));

console.log('Salida pública de Vercel preparada en dist/.');
