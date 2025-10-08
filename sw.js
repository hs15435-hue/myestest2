const CACHE_NAME = 'quiz-4banks-zoom-v1';
const ASSETS = [
  './',
  './quiz_4banks_zoom_pwa.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => k !== CACHE_NAME && caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Offline-first for navigations (address bar / link clicks)
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(req);
      } catch (e) {
        // Offline fallback to app shell
        return (await caches.match('./quiz_4banks_zoom_pwa.html')) ||
               Response.error();
      }
    })());
    return;
  }

  // Other requests: cache-first with background update
  event.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) {
      fetch(req).then(res => caches.open(CACHE_NAME).then(c => c.put(req, res.clone()))).catch(()=>{});
      return cached;
    }
    try {
      const netRes = await fetch(req);
      const c = await caches.open(CACHE_NAME);
      c.put(req, netRes.clone());
      return netRes;
    } catch (e) {
      return cached || Response.error();
    }
  })());
});
