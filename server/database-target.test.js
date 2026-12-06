import test from 'node:test';
import assert from 'node:assert/strict';
import {isLoopbackDatabase} from './database-target.js';

test('Reconoce solo hosts PostgreSQL loopback para la demo local',()=>{
 for(const value of ['postgres://bhs:local@localhost:5432/bhs','postgres://bhs:local@127.0.0.1:5432/bhs','postgres://bhs:local@127.45.0.8:5432/bhs','postgres://bhs:local@[::1]:5432/bhs'])assert.equal(isLoopbackDatabase(new URL(value)),true);
 for(const value of ['postgres://bhs:local@db.example.test:5432/bhs','postgres://bhs:local@192.168.1.10:5432/bhs','postgres://bhs:local@10.0.0.4:5432/bhs'])assert.equal(isLoopbackDatabase(new URL(value)),false);
});

test('Respeta el host efectivo de DATABASE_URL',()=>{
 assert.equal(isLoopbackDatabase(new URL('postgres://bhs:local@db.example.test:5432/bhs?host=localhost')),true);
 assert.equal(isLoopbackDatabase(new URL('postgres://bhs:local@localhost:5432/bhs?host=db.example.test')),false);
});
