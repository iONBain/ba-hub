// Service worker: offline shell + stale-while-revalidate for static assets/CDN.
// API calls (Apps Script) are never cached here; the app caches data itself.
const VERSION = 'hub-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg',
  'css/tokens.css', 'css/base.css', 'css/components.css', 'css/home.css', 'css/tasks.css',
  'css/notes.css', 'css/money.css', 'css/spends.css',
  'js/main.js', 'js/lib.js', 'js/config.js', 'js/api.js', 'js/store.js', 'js/ui.js', 'js/schema.js', 'js/crypto.js',
  'js/modules/home.js', 'js/modules/tasks.js', 'js/modules/notes.js', 'js/modules/money.js',
  'js/modules/investments.js', 'js/modules/cards.js', 'js/modules/spends.js', 'js/modules/settings.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.hostname.endsWith('google.com') && url.hostname.startsWith('script')) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req);
    const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })
      .catch(() => hit);
    return hit || net;
  }));
});
