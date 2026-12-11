import { lstat, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';

const forbiddenDirectory = /^(?:server|scripts|supabase|certs|\.git|\.vercel|_backup_pre_animaciones|_to_delete|backups)$/i;
const forbiddenFile = /(?:^\.env(?:\..*)?$|\.(?:pem|key|p12|pfx|sql|dump|backup|pgdump|tar|bundle|bak|log|md)$)/i;
const forbiddenExtensions = new Set(['.pem','.key','.p12','.pfx','.sql','.dump','.backup','.pgdump','.tar','.bundle','.bak','.log','.md']);
const textExtensions = new Set(['.html','.js','.css','.json','.txt','.xml','.svg','.webmanifest']);
const secretPatterns = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['PostgreSQL URL credentials', /postgres(?:ql)?:\/\/[^\s/:@]+:[^\s/@]+@/i],
  ['AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Slack token', /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/],
  ['Stripe live secret', /\bsk_live_[0-9A-Za-z]{16,}\b/],
];
const publicPortalFiles = new Set([
  'portal/academic-fields.js','portal/app.html','portal/file-protocol.js','portal/grades-view.js',
  'portal/index.html','portal/live-theme.css','portal/live.css','portal/live.js',
  'portal/manage-users.js','portal/motion-preference.js','portal/not-found.html','portal/portal-fonts.css','portal/privacy-requests.js',
  'portal/retire-legacy-service-worker.js',
]);

export async function inspectPublicOutput(root, output) {
  root = path.resolve(root);
  output = path.resolve(output);
  if (!output.startsWith(root + path.sep)) throw new Error('dist debe estar dentro del repositorio.');
  let outputInfo;
  try {
    outputInfo = await lstat(output);
  } catch {
    throw new Error('No existe dist/. Ejecuta npm run build:vercel primero.');
  }
  if (!outputInfo.isDirectory() || outputInfo.isSymbolicLink()) throw new Error('dist debe ser un directorio regular.');
  const failures = [];

  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      const relative = path.relative(output, fullPath);
      const publicPath = relative.split(path.sep).join('/');
      const info = await lstat(fullPath);
      if (info.isSymbolicLink()) {
        failures.push(`${relative}: symbolic link`);
        continue;
      }
      if (entry.isDirectory()) {
        if (publicPath.startsWith('portal/')) failures.push(`${publicPath}: unexpected portal directory`);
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
      if (publicPath.startsWith('portal/') && !publicPortalFiles.has(publicPath)) {
        failures.push(`${publicPath}: portal file is not in the active publication allowlist`);
      }
      if (textExtensions.has(path.extname(entry.name).toLowerCase())) {
        const content = await readFile(fullPath, 'utf8');
        for (const [label, pattern] of secretPatterns) {
          if (pattern.test(content)) failures.push(`${relative}: possible ${label}`);
        }
      }
    }
  }

  await inspect(output);
  return failures;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const failures = await inspectPublicOutput(root, output);
  if (failures.length) {
    console.error('La salida pública contiene archivos o rutas que requieren revisión:');
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
  } else {
    console.log('La salida pública no contiene rutas privadas ni tipos de archivo sensibles.');
  }
}
