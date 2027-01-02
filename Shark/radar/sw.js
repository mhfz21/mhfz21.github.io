/* once internet; butunu iki saniyede inmezse telefondaki kopya */
const ON = 'shark-radar-tel-', CACHE = ON + '3';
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
  var ad = e.request.mode === 'navigate' ? './index.html' : e.request, bitti = false, eski = function () { return caches.match(ad, {ignoreSearch: true}); };
  // govdenin butunu inmeden sayfaya verilmez: mobil hatta baslik gelip govde yarida kalirsa sayfa beklemez, telefondaki kopya acilir
  var ag = fetch(e.request).then(function (r) {
    if (!r || r.status !== 200) throw new Error('yanit');
    return r.arrayBuffer().then(function (b) {
      bitti = true; var y = function () { return new Response(b.slice(0), {status: 200, headers: {'content-type': r.headers.get('content-type') || 'application/octet-stream'}}); };
      e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(ad, y()); }).catch(function () { /* yer yok: eski kopya durur */ }));
      return y();
    });
  });
  e.waitUntil(ag.catch(function () { /* internet yok ya da yanit bozuk */ }));
  // iki saniyeden uzun beklenmez; yenisi arkada iner ve sonraki acilista gelir (hat yavassa kalan dosyalar hic beklemez)
  var bekle = new Promise(function (tamam) { setTimeout(tamam, Date.now() - yavas < 30000 ? 0 : 2000); }).then(eski).then(function (r) { if (r && !bitti) yavas = Date.now(); return r || ag; });
  e.respondWith(Promise.race([ag, bekle]).catch(function () { return eski().then(function (r) { return r || Response.error(); }); }));
});
