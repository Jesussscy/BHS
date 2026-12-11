import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=await readFile(new URL('./index.js',import.meta.url),'utf8');

test('El servidor HTTP conserva límites de encabezados, inactividad, duración y conexiones',()=>{
 assert.match(source,/http\.createServer\(\{maxHeaderSize:16\*1024\}/);
 assert.match(source,/server\.maxHeadersCount\s*=\s*100/);
 assert.match(source,/server\.keepAliveTimeout\s*=\s*5_000/);
 assert.match(source,/server\.maxRequestsPerSocket\s*=\s*1_000/);
 assert.match(source,/server\.timeout\s*=\s*60_000/);
 assert.match(source,/server\.requestTimeout\s*=\s*120_000/);
 assert.match(source,/server\.headersTimeout\s*=\s*60_000/);
});
