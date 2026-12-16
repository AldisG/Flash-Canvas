// Obsolete — the app now uses vite-plugin-pwa's auto-generated
// service-worker.js. This file only cleans up devices that still
// have this old sw.js registered and controlling them.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));

      const clientsList = await self.clients.matchAll({ type: 'window' });
      clientsList.forEach((client) => client.navigate(client.url));

      await self.registration.unregister();
    })()
  );
});
