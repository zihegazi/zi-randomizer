
const CACHE = 'zi-randomizer-v26.12.3';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(
        k.filter(n => n.startsWith('zi-randomizer-') && n !== CACHE)
          .map(n => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;

  e.respondWith(
    caches.open(CACHE)
      .then(c => c.match(e.request))
      .then(hit => hit || fetch(e.request).then(res => {
        if (res.ok && (res.type === 'basic' || /fonts\.(googleapis|gstatic)\.com/.test(e.request.url))) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() =>
        caches.open(CACHE).then(c => c.match('./index.html'))
      ))
  );
});
