import test from 'node:test';import assert from 'node:assert/strict';import {hashPassword,verifyPassword,canWrite,readableModules,sessionCookieConfig,modules,validateRecord,token,digest} from './security.js';
test('Hashes con sal y rechazo de contraseña incorrecta',async()=>{const a=await hashPassword('Synthetic password 123'),b=await hashPassword('Synthetic password 123');assert.notEqual(a,b);assert.equal(await verifyPassword('Synthetic password 123',a),true);assert.equal(await verifyPassword('wrong',a),false);});
test('Roles de lectura no escriben y roles limitados respetan su ámbito',()=>{for(const role of ['acudiente','estudiante','desconocido'])for(const m of ['notas','tareas','asistencia','comunicados','observaciones','pagos'])assert.equal(canWrite(role,m),false);assert.equal(canWrite('docente','pagos'),false);assert.equal(canWrite('tesoreria','notas'),false);assert.equal(canWrite('docente','notas'),true);});
test('La matriz completa de escritura conserva el mínimo privilegio por rol',()=>{
 const modules=['notas','tareas','asistencia','comunicados','observaciones','pagos'];
 const writable={admin:modules,coordinacion:['notas','tareas','asistencia','comunicados','observaciones'],docente:['notas','tareas','asistencia','observaciones'],acudiente:[],estudiante:[],tesoreria:['pagos']};
 for(const [role,allowed] of Object.entries(writable))for(const module of modules)assert.equal(canWrite(role,module),allowed.includes(module),`${role} → ${module}`);
 for(const module of modules)assert.equal(canWrite('desconocido',module),false,`desconocido → ${module}`);
});
test('La navegación solo ofrece módulos permitidos para cada rol',()=>{
 const academic=modules.filter(module=>module!=='pagos');
 const expected={admin:modules,coordinacion:modules,docente:academic,acudiente:modules,estudiante:academic,tesoreria:['pagos'],desconocido:[]};
 for(const [role,allowed] of Object.entries(expected))assert.deepEqual(readableModules(role),allowed,role);
});
test('Las cookies de producción usan prefijo __Host y Secure; desarrollo no lo simula',()=>{
 assert.deepEqual(sessionCookieConfig('production'),{name:'__Host-bhs_session',secureAttribute:'; Secure'});
 assert.deepEqual(sessionCookieConfig('development'),{name:'bhs_session',secureAttribute:''});
});
test('Rechazo de payloads malformados e identificadores SQL',()=>{for(const b of [null,{}, {title:'ab',detail:''},{title:'abc',detail:'ok',studentId:'1 OR 1=1'},{title:'abc',detail:'x'.repeat(4001)}])assert.throws(()=>validateRecord(b));});
test('Sesiones aleatorias y almacenamiento con hash',()=>{const a=token();assert.notEqual(a,token());assert.notEqual(a,digest(a));assert.equal(digest(a).length,64);});
