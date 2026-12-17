// Daily Task Tracker app file. Always opens the latest version from GitHub.
// The saved copy is used only when there is no internet.
const CACHE = 'task-tracker-shell';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  // Only the page itself. Database, Drive and everything else go straight to the internet.
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request.url, { cache: 'no-cache' });
      if (res.ok) cache.put('./', res.clone());
      return res;
    } catch (err) {
      return (await cache.match('./')) || Response.error();
    }
  })());
});
