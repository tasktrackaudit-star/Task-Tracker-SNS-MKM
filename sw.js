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

// Reminder arrives, also when the app is closed
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* show the default text */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Task Tracker', {
    body: d.body || 'Tap to open the app.',
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    tag: d.tag || 'tracker',
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200],
    data: { url: d.url || './' }
  }));
});

// Tap on the reminder: open the entry screen
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window' });
    if (open.length) {
      open[0].postMessage({ trackerOpen: url });
      try { return await open[0].focus(); } catch (err) { /* open a new window below */ }
    }
    return self.clients.openWindow(url);
  })());
});
