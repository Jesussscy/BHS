import test from 'node:test';
import assert from 'node:assert/strict';
import {createConcurrencyGate} from './concurrency.js';

test('La puerta limita tareas activas, conserva el orden y rechaza una cola llena',async()=>{
 const overload=Object.assign(new Error('ocupado'),{status:503,retryAfter:1});
 const run=createConcurrencyGate(2,2,()=>overload);
 const releases=[];
 let active=0,peak=0,started=0;
 const task=()=>new Promise(resolve=>{active++;started++;peak=Math.max(peak,active);releases.push(()=>{active--;resolve(started);});});
 const first=run(task),second=run(task);
 const third=run(task),fourth=run(task);
 await assert.rejects(run(task),error=>error===overload);
 assert.equal(started,2);
 releases.shift()();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(started,3,'La primera tarea en cola debe iniciar al liberar un espacio.');
 releases.shift()();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(started,4,'La segunda tarea en cola debe iniciar después.');
 releases.shift()();
 releases.shift()();
 await Promise.all([first,second,third,fourth]);
 assert.equal(peak,2);
 assert.equal(active,0);
});

test('La puerta libera capacidad cuando una tarea falla',async()=>{
 const run=createConcurrencyGate(1,0,()=>new Error('ocupado'));
 await assert.rejects(run(async()=>{throw new Error('fallo de tarea');}),/fallo de tarea/);
 assert.equal(await run(async()=>42),42);
});
