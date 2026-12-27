
(function () {
  'use strict';

  const AWAY = location.hostname === 'www.overlayhunter.kr' && navigator.onLine !== false;
  if (AWAY) location.replace('https://overlayhunter.kr' + location.pathname + location.search + location.hash);
  const K = { q: 'oh_계정_보낼것', p: 'oh_계정_고른곳', m: 'oh_계정_나' };
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const SHUT = '지금은 잠시 닫혀 있습니다. 올리신 것은 그대로 있습니다.';

  const GK = 'oh_창구'; let open = false, door = null; try { open = localStorage.getItem(GK) === '1'; } catch (e) { }
  const mark = v => { if (v === open) return; open = v; try { if (v) localStorage.setItem(GK, '1'); else localStorage.removeItem(GK); } catch (e) { } };

  const isOn = s => s.owners === true && s.google === true && !!s.googleId;
  const gateOf = () => door || (door = fetch('/app/switch.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null).then(s => { if (s && typeof s === 'object') { mark(isOn(s)); return open; } door = null; return open || null; }));

  addEventListener('ohsw', () => { const s = window.OHSW || {}, was = open; if (!Object.keys(s).length) return; mark(isOn(s)); door = Promise.resolve(open); if (was && !open && window.OH && window.OH.SEAT && window.OH.SEAT.any && seats.length && parent === window) location.replace('/my/'); });
  const NET = '인터넷이 끊겨 이 폰에 적어 두었습니다. 이어지면 저절로 올라갑니다.';
  const old = rd(K.m, {});
  let logged = null, stops = [], seats = old.seats || [], conf = Object.assign({ send: 60, poll: 120, off: [] }, old.conf), fails = 0, timer = 0, busy = '';
  const subs = [], tell = (n, v) => subs.forEach(f => { try { f(n, v); } catch (e) { console.warn(e); } });


  async function call(path, body) {
    if (AWAY) return new Promise(() => { });
    if (!/^admin\//.test(path)) { const g = await gateOf(); if (!g) return g === null ? { ok: false, code: 'net', msg: NET, status: 0 } : { ok: false, status: 403, code: 'closed', msg: SHUT }; }
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try {
      const r = await fetch('/api/' + path, body === undefined ? { cache: 'no-store', signal: c.signal }
        : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: c.signal });
      const j = await r.json().catch(() => null);
      if (!j || typeof j.ok !== 'boolean') return { ok: false, code: 'net', msg: NET, status: r.status };
      j.status = r.status; if (j.wait) Object.assign(conf, j.wait);
      if (j.code === 'seat') tell('cut', j);
      return j;
    } catch (e) { return { ok: false, code: 'net', msg: NET, status: 0 }; } finally { clearTimeout(t); }
  }


  async function me() {
    const j = await call('acct/me');
    if (j.ok) { logged = !!j.login; stops = Array.isArray(j.stops) ? j.stops : []; seats = j.seats || []; Object.assign(conf, j.conf); if (seats.length) { wr(K.m, { seats, conf }); wr('oh_계정_이었음', 1); } else localStorage.removeItem(K.m);
      const a = q(); if (a.some(x => x.stop)) { a.forEach(x => { if (seats.some(s => s.place === x.body.place && s.live)) delete x.stop; }); wr(K.q, a); flush(); }
      tell('me', seats); }
    return j;
  }

  async function start(t, keep) { const j = await call('acct/gstart', Object.assign({ keep: keep === true }, t ? { t } : {})); if (j.ok) location.assign(j.url); return j; }
  const login = (state, id_token) => call('acct/glogin', { state, id_token });

  const LEFT = ['oh_리모컨', 'oh_리모컨_밀림', 'oh_리모컨_고름', 'oh_리모컨_이름', 'oh_hpic_works'];
  function wipe() { try { [K.q, K.m, K.p].concat(LEFT, Object.keys(localStorage).filter(k => k.startsWith('oh_현황_'))).forEach(k => localStorage.removeItem(k)); } catch (e) { } }
  async function logout(body) { const j = await call('acct/logout', body || {}); if (j.ok && j.out) { seats = []; stops = []; logged = false; clearTimeout(timer); wipe(); tell('me', seats); } return j; }
  const seat = () => seats.find(s => s.place === rd(K.p, '')) || seats[0] || null;
  const pick = id => { wr(K.p, id); tell('pick', seat()); };
  const has = f => { const s = seat(); return !!s && s.live && !s.off.includes(f) && !conf.off.includes(f) && !conf.off.includes('all'); };
  const can = w => { const s = seat(); return !!s && (s.role === 'boss' || (w === 'post' ? !!s.post : w === 'count')); };


  const newId = (c = 'o') => c + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const q = () => rd(K.q, []);
  function put(path, body, key) {
    const a = q(), i = a.findIndex(x => x.key === key && x.path === path && x.no !== busy);
    const it = { no: newId(), key, path, body, at: Date.now() }; if (i >= 0) a[i] = it; else a.push(it);
    const saved = wr(K.q, a); fails = 0; flush(); return saved;
  }

  async function flush() {
    if (busy) return; clearTimeout(timer); const it = q().find(x => !x.stop); if (!it) return;
    busy = it.no; const j = await call(it.path, it.body); busy = '';
    if (j.status === 0 || j.status === 429 || j.status >= 500 || j.code === 'net') {
      fails++; tell('late', { item: it, res: j, left: q().length }); timer = setTimeout(flush, Math.min(300, 4 * 2 ** (fails - 1)) * 1000); return;
    }
    fails = 0; let a = q();
    if (j.code === 'seat' || j.code === 'closed') a.forEach(x => { if (x.body.place === it.body.place) x.stop = 1; });
    else { a = a.filter(x => x.no !== it.no); if (j.post) a.forEach(x => { if (x.key === it.key) x.body.ver = j.post.ver; }); }
    wr(K.q, a); tell(j.code === 'seat' || j.code === 'closed' ? 'late' : 'sent', { item: it, res: j, left: a.length }); flush();
  }
  addEventListener('online', () => { fails = 0; flush(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) flush(); });


  async function shrink(file) {
    let bm; try { bm = await createImageBitmap(file); } catch (e) { return { ok: false, code: 'bad', msg: '그림을 열지 못했습니다. 다른 사진으로 해 주세요.' }; }
    const k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
    c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bm, 0, 0, c.width, c.height);
    let b64 = ''; for (const z of [.86, .78, .7, .6]) { b64 = c.toDataURL('image/jpeg', z).split(',')[1]; if (b64.length <= 340000) break; }
    return { ok: true, w: c.width, h: c.height, b64 };
  }
  async function pic(file, place) { const s = await shrink(file); return s.ok ? call('pic/up', { place: place || (seat() || {}).place, type: 'image/jpeg', w: s.w, h: s.h, b64: s.b64 }) : s; }
  window.OHA = { call, me, start, login, logout, get logged() { return logged; }, seat, pick, has, can, put, flush, pic, shrink, newId, on: f => { subs.push(f); }, get seats() { return seats; }, get stops() { return stops; }, get conf() { return conf; }, get left() { return q().length; }, get open() { return open; }, ready: null };

  window.OHA.ready = seats.length || q().length ? me().then(j => { flush(); return j; }) : Promise.resolve({ ok: true, seats: [], status: 200 });
})();
