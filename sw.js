const CACHE_NAME = 'thidua-cva-v395-clean-r1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=395',
  './app-core.js?v=395',
  './app-hubs.js?v=395',
  './scanner_pro.js?v=395',
  './manifest.json?v=5',
  './logo.png?v=5'
];
const EXTERNAL_ASSETS = [
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js',
  'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js',
  'https://cdn.jsdelivr.net/npm/barcode-detector@2/dist/es/ponyfill.min.js',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of CORE_ASSETS) {
        try { await cache.add(new Request(url, { cache: 'reload' })); } catch (e) {}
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

// Nhận lệnh kích hoạt tức thì từ nút Cập nhật trên giao diện
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const reqUrl = event.request.url;

  // Không bao giờ lưu đệm API máy chủ và tệp kiểm tra phiên bản version.json
  if (
    reqUrl.includes('script.google.com') ||
    reqUrl.includes('script.googleusercontent.com') ||
    reqUrl.includes('version.json')
  ) {
    return;
  }

  // Luôn ưu tiên lấy bản HTML mới nhất từ mạng (Network-First)
  if (event.request.mode === 'navigate' || reqUrl.endsWith('.html')) {
    event.respondWith(
      fetch(new Request(event.request, { cache: 'no-store' }))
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
