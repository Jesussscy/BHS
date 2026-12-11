import { lstat, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const forbiddenDirectory = /^(?:server|supabase|certs|\.git|\.vercel|_backup_pre_animaciones|_to_delete|backups)$/i;
const forbiddenFile = /(?:^\.env(?:\..*)?$|\.(?:pem|key|p12|pfx|sql|dump|backup|pgdump|tar|bundle|bak|log|md)$)/i;
const forbiddenExtensions = new Set(['.pem','.key','.p12','.pfx','.sql','.dump','.backup','.pgdump','.tar','.bundle','.bak','.log','.md']);
const failures = [];

async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    const relative = path.relative(output, fullPath);
    const info = await lstat(fullPath);
    if (info.isSymbolicLink()) {
      failures.push(`${relative}: symbolic link`);
      continue;
    }
    if (entry.isDirectory()) {
      if (forbiddenDirectory.test(entry.name)) failures.push(`${relative}: private directory`);
      else await inspect(fullPath);
      continue;
    }
    if (!info.isFile()) {
      failures.push(`${relative}: unsupported file type`);
      continue;
    }
    if (forbiddenFile.test(entry.name) || forbiddenExtensions.has(path.extname(entry.name).toLowerCase())) {
      failures.push(`${relative}: private file type`);
    }
  }
}

if (!path.resolve(output).startsWith(root + path.sep)) throw new Error('dist debe estar dentro del repositorio.');
try {
  const info = await lstat(output);
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('dist debe ser un directorio regular.');
} catch {
  throw new Error('No existe dist/. Ejecuta npm run build:vercel primero.');
}
await inspect(output);
if (failures.length) {
  console.error('La salida pública contiene archivos o rutas que requieren revisión:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('La salida pública no contiene rutas privadas ni tipos de archivo sensibles.');
}
