const CACHE_NAME = 'thidua-cva-offline-v35-qr2';
const CORE_ASSETS = [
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
  // Không chặn các lệnh gọi API sang Google Apps Script
  if (reqUrl.includes('script.google.com') || reqUrl.includes('script.googleusercontent.com')) {
    return;
  }

  // HTML: Ưu tiên mạng để luôn nhận bản cập nhật mới nhất, mất mạng tự lấy từ bộ nhớ máy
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
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./quetqr.html')))
    );
    return;
  }

  // Tài nguyên tĩnh (logo, thư viện QR, manifest): Ưu tiên bộ nhớ đệm cho tốc độ tức thì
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
