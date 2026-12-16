
const cache = 'gracefuel-v3';

const files = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './training.js',
  './dashboard.js',
  './bible.js',
  './bible-de.json',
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
        keys.filter(k =>
          k.startsWith('gracefuel-') && k !== cache
        ).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (
    event.request.method !== 'GET' ||
    new URL(event.request.url).origin !== self.location.origin
  ) return;

  event.respondWith(
    fetch(event.request, {cache: 'no-cache'})
      .catch(() => caches.match(event.request))
  );
});

