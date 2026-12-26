/* once internet, olmazsa ya da gec kalirsa onbellek */
const ON = 'shark-radar-tel-', CACHE = ON + '2';
var yavas = 0;
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./index.html', './paket.bin', './manifest.json', './icon-192.png']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (l) { return Promise.all(l.filter(function (k) { return k.indexOf(ON) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  var ad = e.request.mode === 'navigate' ? './index.html' : e.request, bitti = false, eski = function () { return caches.match(ad); };
  var ag = fetch(e.request).then(function (r) {
    bitti = true;
    if (r && r.status === 200) { var k = r.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(ad, k); })); }
    return r;
  });
  e.waitUntil(ag.catch(function () { /* internet yok */ }));
  // yavas hatta 2,5 saniyeden uzun beklenmez: telefondaki kopya acilir, yenisi arkada iner ve sonraki acilista gelir (hat yavassa kalan dosyalar hic beklemez)
  var bekle = new Promise(function (tamam) { setTimeout(tamam, Date.now() - yavas < 30000 ? 0 : 2500); }).then(eski).then(function (r) { if (r && !bitti) yavas = Date.now(); return r || ag; });
  e.respondWith(Promise.race([ag, bekle]).catch(function () { return eski().then(function (r) { return r || Response.error(); }); }));
});
