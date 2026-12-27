
var BOX = 'oh-tv-1', KEEP = ['/tv/', '/now_core.js', '/data.js'], FONT = /\/%EC%98%B7_%EC%A1%B0%EA%B0%81\/.+\.woff2$/;
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(BOX).then(function (c) { return Promise.all(KEEP.map(function (u) { return fetch(u, { cache: 'reload' }).then(function (r) { return r.ok ? c.put(u, r) : null; }, function () { return null; }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (a) { return Promise.all(a.map(function (k) { return k.indexOf('oh-tv-') === 0 && k !== BOX ? caches['delete'](k) : null; })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), p, font; if (e.request.method !== 'GET' || u.origin !== location.origin) return; p = u.pathname === '/tv/index.html' ? '/tv/' : u.pathname; font = FONT.test(p); if (KEEP.indexOf(p) < 0 && !font) return;
  e.respondWith(caches.open(BOX).then(function (c) {
    return c.match(p).then(function (old) {
      if (font && old) return old; var net = fetch(e.request).then(function (r) { if (r.ok) c.put(p, r.clone()); return r; }); if (!old) return net;
      return new Promise(function (ok) { var t = setTimeout(function () { ok(old); }, 4000); net.then(function (r) { clearTimeout(t); ok(r); }, function () { clearTimeout(t); ok(old); }); });
    });
  }));
});
