// Réseau d'abord, copie hors ligne sinon. Les autres apps du même domaine ont leurs propres caches.
const CACHE = 'jouets-v2';
const FILES = ['./', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('jouets-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), own = u.origin === location.origin;
  if (e.request.method !== 'GET' || !(own || /^fonts\.(googleapis|gstatic)\.com$/.test(u.host))) return;
  // GitHub Pages garde ses fichiers 10 min : « no-cache » évite de mélanger deux versions de la page et du script.
  const key = own ? u.origin + u.pathname : e.request;
  e.respondWith(fetch(own ? new Request(u.href, { cache: 'no-cache' }) : e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(key, c))); }
    return r;
  }).catch(async () => await caches.open(CACHE).then(c => c.match(key)) || Response.error()));
});
