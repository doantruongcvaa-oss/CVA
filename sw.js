const CACHE_NAME = 'thidua-cva-offline-v34-qr';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './quetqr.html',
  './manifest.json',
  './manifest-qr.json',
  './logo.png'
];
const EXTERNAL_ASSETS = [
  'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(LOCAL_ASSETS).catch(() => {});
      for (const url of EXTERNAL_ASSETS) {
        try {
          const req = new Request(url, { mode: 'cors' });
          const res = await fetch(req);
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
  // Không chặn lệnh gửi/nhận dữ liệu API lên Google Apps Script
  if (reqUrl.includes('script.google.com') || reqUrl.includes('script.googleusercontent.com')) {
    return;
  }
  if (reqUrl.startsWith(self.location.origin) || EXTERNAL_ASSETS.includes(reqUrl)) {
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
