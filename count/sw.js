
const BOX = 'oh-count-1', KEEP = ['/count/', '/now_core.js', '/data.js'], FONT = /\/%EC%98%B7_%EC%A1%B0%EA%B0%81\/.+\.woff2$/;
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => Promise.all(KEEP.map(u => fetch(u, { cache: 'reload' }).then(r => r.ok && c.put(u, r)).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(a => Promise.all(a.filter(k => k.startsWith('oh-count-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; const p = u.pathname === '/count/index.html' ? '/count/' : u.pathname, font = FONT.test(p); if (!KEEP.includes(p) && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(BOX), old = await c.match(p); if (font && old) return old;
    const net = fetch(e.request).then(r => { if (r.ok) c.put(p, r.clone()); return r; }); if (!old) return net; net.catch(() => {});
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 4000))]);
  })());
});
