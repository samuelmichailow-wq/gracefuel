
// GraceFuel 98.2.2 - Service Worker

const VERSION = '98.2.2';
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

  // Dashboard and storage
  './dashboard.js',
  './storage.js',

  // Training
  './training.js',
  './training-extras.js',
  './training-stats.js',

  // Bible and prayer
  './bible.js',
  './bible-de.json',
  './bible-en.json',
  './bible-ru.json',
  './prayer.js',

  // Devotionals
  './devotional.js',
  './devotional-content.js',
  './devotional-sources.js',
  './devotional-policy.js',
  './devotional-review.js',
  './devotional-admin.js',

  // Administration
  './admin.js',
  './admin-devotionals.js',
  './admin-editor.js',
  './admin-review.js',
  './admin-review-panel.js',
  './admin-review-action.js',
  './admin-translations.js',
  './admin-language-review.js',
  './admin-publish.js',

  // Nutrition
  './food-database.js',
  './food-library.js',
  './food-library-ui.js',
  './nutrition.js',
  './barcode.js',

  // Meal journal
  './meal-journal.js',
  './meal-journal-ui.js',
  './meal-edit.js',

  // Recipes
  './recipes.js',
  './recipes-ui.js',
  './recipe-tools.js',

  // Statistics
  './nutrition-stats.js',
  './nutrition-stats-ui.js'
];

const allowed = new Set(
  files.map(absolute)
);

// Install the new version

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

// Remove previous application caches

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

// Network-first navigation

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

// Use a consistent cached application version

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

// Request handling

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


