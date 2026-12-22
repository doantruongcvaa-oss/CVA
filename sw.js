const CACHE_NAME = 'thidua-cva-unified-v54-v387';
const CORE_ASSETS = [
  './',
  './index.html',
  './scanner_pro.js?v=3',
  './manifest.json?v=5',
  './logo.png?v=5'
];
const EXTERNAL_ASSETS = [
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js',
  'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js',
  'https://cdn.jsdelivr.net/npm/barcode-detector@2/dist/es/ponyfill.min.js',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of CORE_ASSETS) {
        try { await cache.add(url); } catch (e) {}
      }
      for (const url of EXTERNAL_ASSETS) {
        try {
          const res = await fetch(new Request(url, { mode: 'cors' }));
          if (res && res.ok) await cache.put(url, res);
        } catch (e) {}
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const reqUrl = event.request.url;
  if (reqUrl.includes('script.google.com') || reqUrl.includes('script.googleusercontent.com')) {
    return;
  }

  if (event.request.mode === 'navigate' || reqUrl.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then((netRes) => {
          if (netRes && netRes.ok) {
            const copy = netRes.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return netRes;
        })
        .catch(() => caches.match('./index.html').then((c) => c || caches.match('./')))
    );
    return;
  }

  if (
    reqUrl.startsWith(self.location.origin) ||
    reqUrl.includes('cdn.jsdelivr.net') ||
    reqUrl.includes('fastly.jsdelivr.net') ||
    reqUrl.includes('unpkg.com') ||
    reqUrl.includes('fonts.googleapis.com') ||
    reqUrl.includes('fonts.gstatic.com')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((netRes) => {
          if (netRes && netRes.ok && event.request.method === 'GET') {
            const copy = netRes.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return netRes;
        });
      })
    );
  }
});
