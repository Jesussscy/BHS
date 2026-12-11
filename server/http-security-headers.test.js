import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=await readFile(new URL('./index.js',import.meta.url),'utf8');

test('El servidor aplica headers de seguridad al portal y al API en ruta Node',()=>{
 assert.match(source,/const isPortalPath=pathname==='\/portal'\|\|pathname\.startsWith\('\/portal\/'\),isApiPath=pathname\.startsWith\('\/api\/'\)/);
 assert.match(source,/res\.setHeader\('Content-Security-Policy',\(isPortalPath\|\|isApiPath\?portalPolicy:publicPolicy\)/);
 assert.match(source,/portalPolicy="[^"\n]*base-uri 'none'[^"\n]*form-action 'self'[^"\n]*frame-ancestors 'none'/);
 assert.match(source,/publicPolicy="[^"\n]*frame-ancestors 'none'/);
 assert.match(source,/res\.setHeader\('X-Content-Type-Options','nosniff'\)/);
 assert.match(source,/res\.setHeader\('X-Frame-Options','DENY'\)/);
 assert.match(source,/res\.setHeader\('Referrer-Policy','strict-origin-when-cross-origin'\)/);
 assert.match(source,/res\.setHeader\('Cross-Origin-Opener-Policy','same-origin'\)/);
 assert.match(source,/res\.setHeader\('Cross-Origin-Resource-Policy','same-origin'\)/);
 assert.match(source,/if\(isPortalPath\|\|isApiPath\)res\.setHeader\('Cache-Control','private, no-store'\)/);
 assert.match(source,/if\(isPortalPath\|\|isApiPath\|\|pathname==='\/404\.html'\)res\.setHeader\('X-Robots-Tag','noindex, nofollow, noarchive'\)/);
});
