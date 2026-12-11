import test from 'node:test';
import assert from 'node:assert/strict';
import router from './router.js';

async function request(url){
 const response={status:null,headers:null,body:null};
 const req={url,method:'GET',headers:{}};
 const res={
  writeHead(status,headers){response.status=status;response.headers=headers;},
  end(body){response.body=body;}
 };
 await router(req,res);
 return response;
}

test('El rewrite interno rechaza metadatos ausentes/duplicados y rutas con traversal sin cargar backend',async()=>{
 for(const url of [
  '/api/router',
  '/api/router?__bhs_route=health&__bhs_route=auth/login',
  '/api/router?__bhs_route=../setup',
  '/api/router?__bhs_route=auth%2Flogin%3Badmin',
  '/api/router?__bhs_route=auth%20login'
 ]){
  const response=await request(url);
  assert.equal(response.status,404,url);
  assert.equal(response.body,'Ruta no disponible.');
  assert.equal(response.headers['Cache-Control'],'no-store');
  assert.equal(response.headers['Content-Type'],'text/plain; charset=utf-8');
  assert.equal(response.headers['X-Content-Type-Options'],'nosniff');
 }
});
