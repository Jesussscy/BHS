import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
if(!process.stdin.isTTY){console.error('Ejecuta este comando directamente en tu consola.');process.exit(1);}
process.stdout.write('Contraseña de postgres (no se mostrará): ');
process.stdin.setEncoding('utf8');
process.stdin.setRawMode(true);
process.stdin.resume();
let secret='';
function finish(){process.stdin.setRawMode(false);process.stdin.pause();process.stdin.removeListener('data',onData);process.stdout.write('\n');}
function onData(chunk){
 for(const character of chunk){
  if(character==='\u0003'){finish();process.exit(130);}
  if(character==='\r'||character==='\n'){
   finish();
   if(!secret.length){console.error('La contraseña está vacía. Ejecuta el comando de nuevo.');process.exitCode=1;return;}
   const child=spawn(process.execPath,['--env-file=.env','scripts/configure-local-postgres.js'],{cwd:root,stdio:['pipe','inherit','inherit']});
   child.stdin.on('error',()=>{});
   child.stdin.end(JSON.stringify({password:secret}));secret='';
   child.on('error',()=>{console.error('No se pudo iniciar la configuración.');process.exitCode=1;});
   child.on('exit',code=>{process.exitCode=code??1;});
   return;
  }
  if(character==='\u007f'||character==='\b'){secret=Array.from(secret).slice(0,-1).join('');continue;}
  if(character>=' ')secret+=character;
 }
}
process.stdin.on('data',onData);
