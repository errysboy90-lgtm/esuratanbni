const CACHE_NAME = 'esurat-bni-v3.5.4';
const ASSETS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/config.js',
  '/js/ikon.js',
  '/js/api.js',
  '/js/router.js',
  '/js/logika.js',
  '/js/struk-printer.js',
  '/js/docgen.js',
  '/js/pages-public.js',
  '/js/pages-surat.js',
  '/js/pages-ops.js',
  '/js/studio.js',
  '/js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  // API GAS dan CDN eksternal TIDAK pernah di-cache Service Worker
  if (url.includes('script.google.com') || e.request.method !== 'GET') return;

  // Network-first agar pembaruan UI langsung tampil tanpa terjebak cache lama
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
