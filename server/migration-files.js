import {operationalError} from './safe-error.js';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const migrationPattern=/^\d+(?:_[a-z0-9_-]+)?\.sql$/i;

export async function migrationFiles(){
 const entries=await readdir(migrationsDirectory(),{withFileTypes:true});
 const sqlEntries=entries.filter(entry=>/\.sql$/i.test(entry.name));
 const invalid=sqlEntries.find(entry=>!entry.isFile()||!migrationPattern.test(entry.name));
 if(invalid)throw operationalError(`Archivo de migración no válido: ${invalid.name}. Usa un archivo con prefijo numérico y nombre descriptivo opcional.`);
 const sqlFiles=sqlEntries.map(entry=>entry.name),prefixes=new Set();
 for(const name of sqlFiles){const prefix=Number(name.match(/^\d+/)[0]);if(!Number.isSafeInteger(prefix)||prefixes.has(prefix))throw operationalError(`Prefijo de migración inválido o repetido: ${name}. Cada migración debe tener un prefijo numérico único.`);prefixes.add(prefix);}
 return sqlFiles.sort((a,b)=>Number(a.match(/^\d+/)[0])-Number(b.match(/^\d+/)[0]));
}

function migrationsDirectory(){return process.env.VERCEL==='1'?path.join(process.cwd(),'server','migrations'):fileURLToPath(new URL('./migrations/',import.meta.url));}

export function migrationUrl(name){return path.join(migrationsDirectory(),name);}

export async function readMigration(name){return readFile(migrationUrl(name),'utf8');}

export function migrationChecksum(sql){
 return createHash('sha256').update(sql.replace(/\r\n?/g,'\n')).digest('hex');
}
