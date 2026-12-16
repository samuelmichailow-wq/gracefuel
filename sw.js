

const cache = 'gracefuel-v8';

const files = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './training.js',
  './dashboard.js',
  './bible.js',
  './prayer.js',
  './admin.js',
'./admin-devotionals.js',
'./admin-editor.js',
  './devotional.js',
  './devotional-policy.js',
  './devotional-content.js',
'./devotional-sources.js',
  './bible-de.json',
  './bible-en.json',
  './bible-ru.json',
  './config.js',
  './manifest.json',
  './icon.png',
  './icon512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(cache)
      .then(c => c.addAll(files))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith('gracefuel-') &&
            key !== cache
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  if (!url.pathname.startsWith(
    new URL(self.registration.scope).pathname
  )) return;

  event.respondWith(
    fetch(request, {cache:'no-cache'})
      .then(response => {
        if (response.ok) {
          const copy = response.clone();

          event.waitUntil(
            caches.open(cache)
              .then(c => c.put(request, copy))
          );
        }

        return response;
      })
      .catch(async () => {
        const saved = await caches.match(request);

        if (saved) return saved;

        if (request.mode === 'navigate') {
          const home = await caches.match('./index.html');

          if (home) return home;
        }

        return new Response('Offline', {
          status:503
        });
      })
  );
});

