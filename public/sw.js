const CACHE_NAME = 'flashCards-v2'; // bump this string on every deploy
const ASSETS = [
  '/',
  '/index.html',
  '/main.tsx',
  '/globals.css',
  '/favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting(); // activate the new SW immediately, don't wait for tabs to close
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME) // remove old-version caches
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim(); // take control of all open tabs right away
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Network-first for page navigations, so users get the latest HTML/app shell
  // instead of a stale cached index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
    return;
  }

  // Stale-while-revalidate for everything else (JS, CSS, images, etc.):
  // serve from cache instantly, then update the cache in the background
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()));
          }
          return response;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
