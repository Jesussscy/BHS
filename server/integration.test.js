import test from 'node:test';import assert from 'node:assert/strict';
const origin=process.env.BHS_TEST_ORIGIN;
test('Acceso real entre usuarios, persistencia, CSRF, revocación y archivos privados',{skip:!origin},async()=>{
 assert.ok(origin.startsWith('http://localhost:')||origin.startsWith('http://127.0.0.1:'),'Solo pruebas locales');
 async function login(email){const r=await fetch(origin+'/api/auth/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({email:email+'@demo.invalid',password:process.env.DEMO_PASSWORD})});assert.equal(r.status,200);return {cookie:r.headers.get('set-cookie').split(';')[0],csrf:(await r.json()).csrf};}
 async function request(s,url,method='GET',data,csrf=s.csrf){return fetch(origin+url,{method,headers:{Cookie:s.cookie,Origin:origin,'Content-Type':'application/json','X-CSRF-Token':csrf},body:data?JSON.stringify(data):undefined});}
 const admin=await login('admin1'),guardian=await login('acudiente7'),teacher=await login('docente5');
 const data={title:'Integration test record',detail:'Synthetic',studentId:1,metadata:{subject:'Inglés',score:4,period:1}};
 assert.equal((await request(teacher,'/api/records/notas','POST',data)).status,403);
 assert.equal((await request(admin,'/api/records/notas','POST',data,'wrong')).status,403);
 const created=await request(admin,'/api/records/notas','POST',data);assert.equal(created.status,200);const {id}=await created.json();
 try{const rows=await (await request(guardian,'/api/records/notas')).json();assert.ok(!rows.some(r=>r.id===id));assert.equal((await request(guardian,'/api/records/notas/'+id,'DELETE')).status,404);const all=await (await request(admin,'/api/records/notas')).json();const row=all.find(r=>r.id===id);assert.ok(row);assert.equal((await request(admin,'/api/records/notas/'+id,'PUT',{...data,version:row.version})).status,200);assert.equal((await request(admin,'/api/records/notas/'+id,'PUT',{...data,version:row.version})).status,409);assert.equal((await request(guardian,'/api/users')).status,403);assert.equal((await request(admin,'/api/users')).status,400);const userPageResponse=await request(admin,'/api/users?q=');assert.equal(userPageResponse.status,200);const userPage=await userPageResponse.json();assert.ok(Array.isArray(userPage.items));assert.ok(userPage.items.length<=100);assert.equal(typeof userPage.hasMore,'boolean');assert.equal((await request(admin,'/api/users?q=a&q=b')).status,400);assert.equal((await fetch(origin+'/server/db.js')).status,404);}
 finally{assert.equal((await request(admin,'/api/records/notas/'+id,'DELETE')).status,200);}
 await request(guardian,'/api/auth/logout','POST');assert.equal((await request(guardian,'/api/me')).status,401);
});
