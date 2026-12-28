// Bump CACHE with every release.
const CACHE = 'fitness-v0.20.1';
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./css/styles.css", "./js/analytics.js", "./js/app.js", "./js/constants.js", "./js/editing.js", "./js/engine.js", "./js/portability.js", "./js/pwa.js", "./js/recovery.js", "./js/schedule.js", "./js/storage.js", "./js/theme.js", "./js/guides.js", "./js/beyond.js", "./js/reports.js", "./js/directory.js", "./js/programs.js", "./js/records.js", "./js/safety.js", "./js/return.js", "./js/setup.js", "./js/coach.js", "./js/units.js", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('fitness-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
