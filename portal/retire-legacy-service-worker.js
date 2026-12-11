export async function retireLegacyPortalServiceWorkers(serviceWorker, cacheStorage, scopeUrl) {
  const expected = new URL(scopeUrl);
  const registrations = await serviceWorker.getRegistrations();
  const legacy = registrations.filter(registration => {
    try {
      const scope = new URL(registration.scope);
      return scope.origin === expected.origin && scope.pathname === expected.pathname;
    } catch {
      return false;
    }
  });
  await Promise.allSettled(legacy.map(registration => registration.unregister()));
  if (!cacheStorage?.keys || !cacheStorage?.delete) return { registrations: legacy.length, caches: 0 };
  const names = await cacheStorage.keys();
  const oldCaches = names.filter(name => name.startsWith('bhs-portal-'));
  await Promise.allSettled(oldCaches.map(name => cacheStorage.delete(name)));
  return { registrations: legacy.length, caches: oldCaches.length };
}
