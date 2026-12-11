import test from 'node:test';
import assert from 'node:assert/strict';
import { retireLegacyPortalServiceWorkers } from './retire-legacy-service-worker.js';

test('Retira solo workers del scope del portal y borra solo caches heredadas', async () => {
  const removed = [];
  const registrations = [
    { scope: 'https://bhs.example/portal/', unregister: async () => { removed.push('portal'); return true; } },
    { scope: 'https://bhs.example/', unregister: async () => { removed.push('root'); return true; } },
    { scope: 'https://other.example/portal/', unregister: async () => { removed.push('other'); return true; } },
  ];
  const deleted = [];
  const serviceWorker = { getRegistrations: async () => registrations };
  const cacheStorage = {
    keys: async () => ['bhs-portal-v14', 'unrelated-cache'],
    delete: async name => { deleted.push(name); return true; },
  };

  const result = await retireLegacyPortalServiceWorkers(serviceWorker, cacheStorage, 'https://bhs.example/portal/');
  assert.deepEqual(result, { registrations: 1, caches: 1 });
  assert.deepEqual(removed, ['portal']);
  assert.deepEqual(deleted, ['bhs-portal-v14']);
});

test('La retirada del worker funciona aunque CacheStorage no esté disponible', async () => {
  let removed = 0;
  const serviceWorker = { getRegistrations: async () => [{ scope: 'http://localhost:3000/portal/', unregister: async () => { removed++; } }] };
  assert.deepEqual(await retireLegacyPortalServiceWorkers(serviceWorker, undefined, 'http://localhost:3000/portal/'), { registrations: 1, caches: 0 });
  assert.equal(removed, 1);
});
