const CACHE = 'rendicion-boletas-v3';
const STATIC = [
  '/rendicion-boletas/',
  '/rendicion-boletas/index.html',
  '/rendicion-boletas/manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(STATIC)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Solo archivos propios: las llamadas al backend y a Google no se guardan en caché
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(resp => {
        const clone = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return resp;
      })
      .catch(() => caches.match(e.request))
  );
});
