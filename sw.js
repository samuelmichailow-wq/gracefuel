

// GraceFuel 98.0 - Service Worker

const VERSION = '98.0';
const CACHE = 'gracefuel-' + VERSION;

const SCOPE = self.registration.scope;

const absolute = path =>
  new URL(path,SCOPE).href;

const files = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './legal.js',
  './legal-config.js',
  './legal-content.js',
  './registration.js',
  './privacy-consent.js',
  './privacy-storage.js',
  './data-export.js',
  './config.js',
  './manifest.json',
  './icon.png',
  './icon512.png',

  './dashboard.js',
  './storage.js',

  './training.js',
  './training-extras.js',
  './training-stats.js',

  './bible.js',
  './bible-de.json',
  './bible-en.json',
  './bible-ru.json',
  './prayer.js',

  './devotional.js',
  './devotional-content.js',
  './devotional-sources.js',
  './devotional-policy.js',
  './devotional-review.js',
  './devotional-admin.js',

  './admin.js',
  './admin-devotionals.js',
  './admin-editor.js',
  './admin-review.js',
  './admin-review-panel.js',
  './admin-review-action.js',
  './admin-translations.js',
  './admin-language-review.js',
  './admin-publish.js',

  './food-database.js',
  './food-library.js',
  './food-library-ui.js',
  './nutrition.js',
  './barcode.js',

  './meal-journal.js',
  './meal-journal-ui.js',
  './meal-edit.js',

  './recipes.js',
  './recipes-ui.js',
  './recipe-tools.js',

  './nutrition-stats.js',
  './nutrition-stats-ui.js'
];

const allowed = new Set(
  files.map(absolute)
);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{

    const cache = await caches.open(CACHE);

    const requests = files.map(path=>
      new Request(absolute(path),{
        cache:'reload'
      })
    );

    await cache.addAll(requests);

    await self.skipWaiting();

  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{

    const keys = await caches.keys();

    await Promise.all(
      keys.filter(key=>
        key.startsWith('gracefuel-') &&
        key!==CACHE
      ).map(key=>caches.delete(key))
    );

    await self.clients.claim();

  })());
});

async function navigation(request) {

  const cache = await caches.open(CACHE);

  try {

    const response = await fetch(request,{
      cache:'no-cache'
    });

    if (response.ok) {
      return response;
    }

    if (response.status<500) {
      return response;
    }

  } catch {}

  const offline = await cache.match(
    absolute('./index.html')
  );

  if (offline) return offline;

  return new Response(
    'GraceFuel is currently offline.',
    {
      status:503,
      headers:{
        'Content-Type':'text/plain; charset=utf-8'
      }
    }
  );
}

async function staticFile(request) {

  const cache = await caches.open(CACHE);

  const saved = await cache.match(request);

  if (saved) return saved;

  try {

    const response = await fetch(request,{
      cache:'no-cache'
    });

    if (
      response.ok &&
      response.type==='basic'
    ) {
      try {
        await cache.put(
          request,response.clone()
        );
      } catch {}
    }

    return response;

  } catch {

    return new Response(
      'Resource unavailable offline',
      {status:503}
    );

  }
}

self.addEventListener('fetch',event=>{

  const request = event.request;

  if (request.method!=='GET') return;

  const url = new URL(request.url);

  if (
    url.origin!==self.location.origin ||
    !url.href.startsWith(SCOPE)
  ) return;

  if (request.mode==='navigate') {

    event.respondWith(
      navigation(request)
    );

    return;
  }

  if (allowed.has(url.href)) {

    event.respondWith(
      staticFile(request)
    );

  }

});

