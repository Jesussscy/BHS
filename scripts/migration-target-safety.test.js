import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const script=await readFile(new URL('./migrate-supabase.ps1',import.meta.url),'utf8');

test('La migración Supabase pide un destino no fijado en el repositorio y lo valida',()=>{
 assert.doesNotMatch(script,/\$projectRef\s*=\s*'[a-z0-9]{20}'/);
 assert.doesNotMatch(script,/\$poolerHost\s*=\s*'[^']+'/);
 assert.match(script,/Read-Host 'Host regional del pooler/);
 assert.match(script,/Read-Host 'Referencia exacta de 20 caracteres/);
 assert.match(script,/CheckHostName\(\$poolerHost\)/);
 assert.match(script,/\$projectRef\s+-notmatch '\^\[a-z0-9\]\{20\}\$'/);
});

test('La confirmación del proyecto ocurre antes de pedir credenciales o ejecutar migraciones',()=>{
 const confirmation=script.indexOf('$confirmation = Read-Host "Escribe MIGRAR $projectRef');
 const passwordPrompt=script.indexOf("Read-SecretText 'Contraseña de bhs_runtime'");
 const migration=script.indexOf('npm run db:migrate');
 assert.ok(confirmation>=0);
 assert.ok(passwordPrompt>confirmation);
 assert.ok(migration>passwordPrompt);
 assert.match(script,/\$confirmation\s+-cne\s+"MIGRAR \$projectRef"/);
});
