/* Luminate service worker: app-shell caching only. Question banks and attempts live in IndexedDB, never here.
   All URLs are resolved against the worker's scope so it works at a domain root or under /<repo>/. */
const CACHE = 'luminate-shell-v3';
const scope = new URL(self.registration.scope);
const u = (p) => new URL(p, scope).href;
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon-180.png', 'favicon-32.png', 'sample-bank.json'].map(u);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('luminate-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== scope.origin || !url.href.startsWith(scope.href)) return;
  if (req.mode === 'navigate') {
    // Network first so updates arrive; fall back to the cached shell offline.
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(u('index.html'), copy)); return res; })
        .catch(() => caches.match(u('index.html'))),
    );
    return;
  }
  if (url.href.startsWith(u('assets/'))) {
    // Hashed build files (scripts, styles, fonts) are immutable: cache first.
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
