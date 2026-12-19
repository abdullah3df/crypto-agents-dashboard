// وكلاء العملات — service worker (offline basics)
const CACHE = 'crypto-agents-v26';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg', './apple-touch-icon.png', './css/tokens.css', './css/app.css', './css/bottom-nav.css', './css/news-page.css', './css/recommendation-card.css', './css/market.css', './css/live-prices.css', './js/app.js', './js/news.js', './js/market.js', './js/live-prices.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(SHELL.map((u)=>fetch(u,{cache:'no-cache'}).then((r)=>cache.put(u,r))))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Live data and page navigations: network first, cache fallback when offline.
  if (event.request.mode === 'navigate' || url.pathname.endsWith('/data.json')) {
    event.respondWith(
      fetch(event.request,{cache:'no-cache'})
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }
  // Static assets: cache first, then network (and refresh the cache).
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(event.request,{cache:'no-cache'}).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
