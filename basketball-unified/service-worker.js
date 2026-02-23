const CACHE_NAME = 'basket-stats-v2';

const FILES_TO_CACHE = [
  './',
  './index4.html',
  './manifest.json',
  './icono1.png',
  './icono2.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return Promise.all(
          FILES_TO_CACHE.map(url =>
            fetch(url, { cache: 'no-store' })
              .then(response => {
                if (!response.ok) {
                  throw new Error('No se pudo cachear ' + url);
                }
                return cache.put(url, response);
              })
          )
        );
      })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(r => r || fetch(event.request))
  );
});
