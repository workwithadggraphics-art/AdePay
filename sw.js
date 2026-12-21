// Caches only the same-origin app shell. Supabase (cross-origin) calls are never cached, so no loan or account data is stored.
const V = 'adepay-shell-v22';
const LIB = 'adepay-lib', SB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192 (2).png'];
self.addEventListener('install', e => { e.waitUntil(Promise.all([caches.open(V).then(c => c.addAll(SHELL)), caches.open(LIB).then(c => c.match(SB).then(m => m || fetch(SB).then(res => c.put(SB, res)))).catch(() => {})])); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== LIB).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.url === SB) { e.respondWith(caches.open(LIB).then(c => c.match(r).then(m => m || fetch(r).then(res => { c.put(r, res.clone()); return res; })))); return; }
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'AdePay', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow(e.notification.data.url || './')));
});
