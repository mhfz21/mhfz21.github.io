/* once internet, olmazsa onbellek */
const ON = 'shark-radar-tel-', CACHE = ON + '2';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./index.html', './paket.bin', './manifest.json', './icon-192.png']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (l) { return Promise.all(l.filter(function (k) { return k.indexOf(ON) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && r.status === 200) { var k = r.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request.mode === 'navigate' ? './index.html' : e.request, k); })); }
    return r;
  }).catch(function () { return caches.match(e.request.mode === 'navigate' ? './index.html' : e.request).then(function (r) { return r || Response.error(); }); }));
});
