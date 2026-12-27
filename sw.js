// Legt die ganze App im Gerät ab. Die Version ändert sich mit jedem Bau, dann wird alles neu geladen.
const V = 'malbuch-f26f4876a2', FILES = ["app.js", "art.js", "art2.js", "art3.js", "gabarito.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "./", "manifest.webmanifest", "pwa.js", "style.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('malbuch-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(V).then(c => c.match(key, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
