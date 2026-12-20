const CACHE = 'snellezer-1.0.0-reader-2';
self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('Snellezer', {
    body: 'Zin om even te lezen? Je dagles staat klaar.', tag:'snellezer-dag', icon:'/icons/icon-192.png'
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const app = windows.find(client => new URL(client.url).pathname === '/');
    if (app) return app.focus();
    return self.clients.openWindow('/');
  })());
});
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['/', '/manifest.webmanifest', '/privacy.html', '/icons/icon-192.png']);
    const html = await (await cache.match('/')).text();
    const scripts = Array.from(html.matchAll(/<script[^>]+src="([^"]+)"/g), match => match[1]);
    await cache.addAll(scripts.filter(src => src.startsWith('/_expo/static/') || src === '/register-sw.js'));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('snellezer-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => { if (response.ok && new URL(request.url).pathname === '/' && !new URL(request.url).search) {
      const copy = response.clone(); caches.open(CACHE).then(cache => cache.put('/', copy));
    } return response; }).catch(() => caches.match(request).then(hit => hit || caches.match('/'))));
    return;
  }
  if (new URL(request.url).pathname === '/register-sw.js') {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }
  event.respondWith(caches.match(request).then(hit => hit || fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
    return response;
  })));
});
