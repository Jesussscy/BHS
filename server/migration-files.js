import {readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const migrationPattern=/^\d+(?:_[a-z0-9_-]+)?\.sql$/i;

export async function migrationFiles(){
 const sqlFiles=(await readdir(new URL('./migrations/',import.meta.url))).filter(name=>/\.sql$/i.test(name));
 const invalid=sqlFiles.find(name=>!migrationPattern.test(name));
 if(invalid)throw new Error(`Nombre de migración no válido: ${invalid}. Usa prefijo numérico y nombre descriptivo opcional.`);
 return sqlFiles.sort((a,b)=>Number(a.match(/^\d+/)[0])-Number(b.match(/^\d+/)[0])||a.localeCompare(b));
}

export function migrationChecksum(sql){
 return createHash('sha256').update(sql.replace(/\r\n?/g,'\n')).digest('hex');
}
