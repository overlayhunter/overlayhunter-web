(function () {
  "use strict";
  const OH = window.OH; if (!OH || !OH.reg) return;
  const H = OH.h, { esc, md, DOW, dOf } = H, S = OH.S;
  const on = () => !!(window.OHsimple && window.OHsimple());
  const sw = () => window.OHSW || {};
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const EASE = 'cubic-bezier(.22,.8,.26,1)', MS = 300;
  const block = k => OH.ON(k) && OH.BLOCKS[k] || null;
  let v = '', g = false, d = '', seg = 'off', lastTab = null;
  const NOW = () => { const b = OH.ON('going') && OH.BLOCKS.going; return b && b.scr && b.scr.on() ? b.scr : null; };
  const hostPg = () => { const p = S.hostPg; return !!p && p.tab === S.tab && p.h === S.openH && !S.pub; };
  function cur() {
    if (S.pub) return 'list';
    if (S.tab === 'going' && NOW()) return 'going';
    if (S.tab === 'today') return hostPg() ? 'list' : 'home';
    if (S.tab === 'posters') return g ? 'grid' : 'posters';
    if (S.tab === 'over') return v ? 'list' : 'live';
    return S.tab === 'tour' ? 'tour' : 'list';
  }
  const deep = id => ({ home: 0, live: 1, posters: 1, tour: 1, going: 1, grid: 2 })[id] ?? (S.pub ? 4 : hostPg() ? 3 : 2);
  const keyNow = id => id === 'list' ? ['list', S.tab, S.pub || '', hostPg() ? S.openH : '', v].join('|') : id;
  function settle() { if (S.tab !== lastTab) { lastTab = S.tab; v = ''; g = false; d = ''; } }
  function up() { if (d) d = ''; else if (g) g = false; else if (v) v = ''; else { S.tab = 'today'; S.pub = null; S.hostPg = null; S.openH = null; } OH.render(); }
  function back() { const st = history.state; if (OH.ON('quick') && st && typeof st.ohq === 'number' && st.ohq > 0) history.back(); else up(); }
  const ago = ms => { const m = Math.max(0, Math.floor((Date.now() - ms) / 6e4)); return m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? Math.floor(m / 60) + '시간 ' + (m % 60 ? m % 60 + '분 ' : '') + '전' : Math.floor(m / 1440) + '일 전'; };
  const agoTag = (ms, head) => `<span class="sm-ago" data-smt="${ms}" data-smh="${esc(head || '')}">${esc(head || '')}${ago(ms)} 확인</span>`;
  setInterval(() => { if (!on() || document.hidden) return; document.querySelectorAll('[data-smt]').forEach(e => { const s = e.dataset.smh + ago(+e.dataset.smt) + ' 확인'; if (e.textContent !== s) e.textContent = s; }); }, 15000);
  const dayS = x => `${md(x)}(${DOW[dOf(x).getDay()]})`, range = (a, b) => a === b ? dayS(a) : `${dayS(a)} ~ ${dayS(b)}`;
  let tinyOf = null, tinySet = new Set();
  function tiny(u, k) {
    if (tinyOf !== OH.D.작은그림) { tinyOf = OH.D.작은그림; tinySet = new Set(tinyOf || []); }
    u = String(u || ''); if (/^front\/m\/.+\.webp$/.test(u)) return u.replace(/(s)?\.webp$/, 's.webp');
    const n = (/(?:^|\/)p\/([\d-]+\/[\w-]+)\.jpg/.exec(u) || [])[1]; return n && tinySet.has(n) ? `front/p/${n}${k}.webp` : u;
  }
  document.addEventListener('load', e => { const i = e.target; if (i && i.tagName === 'IMG' && i.parentNode && i.parentNode.classList.contains('lk-p') && i.naturalWidth > i.naturalHeight * 1.1) i.closest('.sm-look').classList.add('wide'); }, true);
  document.addEventListener('error', e => {
    const i = e.target; if (!i || i.tagName !== 'IMG' || !i.dataset || i.dataset.sm == null) return;
    if (i.dataset.o && i.src.indexOf(i.dataset.o) < 0) { i.src = i.dataset.o; i.dataset.o = ''; return; }
    i.style.visibility = 'hidden'; const c = i.closest('[data-pic]'); if (c && !c.querySelector('.sm-ok')) c.classList.add('sm-bad');
  }, true);
  const logos = r => r.querySelectorAll('img[data-lg]:not([src])').forEach(m => { m.onload = () => m.parentNode && m.parentNode.classList.add('on'); m.onerror = () => m.remove(); m.src = m.dataset.lg; });
  function pager(box, o) {
    const tr = document.createElement('div'); tr.className = 'sm-tr'; box.appendChild(tr);
    const cell = new Map(); let at = 0, drag = null, moved = false;
    const n = () => o.n(), mod = i => (i % n() + n()) % n(), ok = k => o.loop ? k === at || n() > 1 : k >= 0 && k < n();
    const put = (dx, ms) => { tr.style.transition = ms && !calm() ? `transform ${ms}ms ${EASE}` : 'none'; tr.style.transform = `translate3d(calc(${-at * 100}% + ${dx}px),0,0)`; };
    function fill() {
      const need = [at, at + 1, at - 1].filter(ok);
      cell.forEach((e, k) => { if (!need.includes(k)) { e.remove(); cell.delete(k); } });
      need.forEach(k => { if (cell.has(k)) return; const e = document.createElement('div'); e.className = 'sm-cell'; e.style.left = k * 100 + '%'; e.innerHTML = o.html(mod(k), k); tr.appendChild(e); cell.set(k, e); });
      cell.forEach((e, k) => { if (k === at) e.removeAttribute('aria-hidden'); else e.setAttribute('aria-hidden', 'true'); e.querySelectorAll('button,a').forEach(b => { b.tabIndex = k === at ? 0 : -1; }); });
    }
    function to(i, ms) { if (!n()) return; if (!o.loop) i = Math.max(0, Math.min(n() - 1, i)); const same = i === at; at = i; fill(); put(0, ms); if (!same && o.on) o.on(mod(at)); }
    const width = () => box.clientWidth || 1;
    box.addEventListener('dragstart', e => e.preventDefault());
    box.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary || box.classList.contains('zoomed')) return;
      const m = /matrix(?:3d)?\((.+)\)/.exec(getComputedStyle(tr).transform), a = m ? m[1].split(',') : [], x = m ? +(a.length > 6 ? a[12] : a[4]) : 0, dx0 = x + at * width();
      moved = Math.abs(dx0) > 6; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx0: moved ? dx0 : 0, lx: e.clientX, lt: e.timeStamp, v: 0, go: moved }; if (moved) put(dx0, 0);
    });
    window.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.go) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } drag.go = moved = true; drag.x = e.clientX; return; }
      const dt = e.timeStamp - drag.lt; if (dt > 0) { drag.v = .6 * (e.clientX - drag.lx) / dt + .4 * drag.v; drag.lx = e.clientX; drag.lt = e.timeStamp; }
      let x = drag.dx0 + dx; if (!o.loop && ((at === 0 && x > 0) || (at === n() - 1 && x < 0)) || n() < 2) x *= .3;
      put(x, 0);
    }, { passive: true });
    box.addEventListener('touchmove', e => { if (drag && drag.go && e.cancelable) e.preventDefault(); }, { passive: false });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return; const k = drag; drag = null; if (!k.go) return;
      const x = k.dx0 + (e.type === 'pointerup' ? e.clientX - k.x : 0), v0 = e.timeStamp - k.lt > 90 ? 0 : k.v, w = width();
      const step = n() < 2 ? 0 : x < -w * .2 || v0 < -.35 ? 1 : x > w * .2 || v0 > .35 ? -1 : 0;
      to(at + step, 260); setTimeout(() => { moved = false; }, 60);
    };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    box.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    return { to, next: () => to(at + 1, 340), prev: () => to(at - 1, 340), get at() { return n() ? mod(at) : 0; }, get busy() { return !!drag; }, redo(i) { cell.forEach(e => e.remove()); cell.clear(); at = i || 0; if (n()) { fill(); put(0, 0); } } };
  }
  const ads = () => { const a = block('ad'); return a && a.test && a.full ? a.test.ADS.filter(x => a.full(x).length || a.logoOf(x)) : []; };
  function orgPage(id) {
    const ad = block('ad'), a = ad && ads().find(x => x.id === id); if (!a) return false; ad.hit(id, '누름');
    const h = (OH.D.대회사일정 || []).find(h => ad.isHost(h, a) && h.기간 && h.기간.끝 >= OH.TODAY), M = block('month'); d = '';
    if (h && M) { M.act('host', { h: h.이름, d: h.기간.시작 > OH.TODAY ? h.기간.시작 : OH.TODAY }); return; }
    const n = ad.shown(a.who); S.tab = 'today'; S.pub = null; S.openH = n; ad.hostPage(n); if (!S.hostPg) return ad.act('go', { id });
  }
  let sawT = 0; const saw = () => { clearTimeout(sawT); sawT = setTimeout(() => { const a = on() && cur() === 'home' && !document.hidden && ads()[pg.at]; if (a) OH.BLOCKS.ad.hit(a.id, '보임'); }, 1000); };
  const look = (a, pic, cls, attr, text, tag) => { const lazy = cls ? ' loading="lazy"' : '';
    const ad = OH.BLOCKS.ad, tone = ad && ad.tone && a && ad.tone(a) || ['#1868CB', '#0F4FAF'];
    return `<button type="button" class="sm-look ${cls}" ${attr} style="background:linear-gradient(120deg,${tone[0]},${tone[1]})">${pic ? `<span class="lk-bg" aria-hidden="true"><img data-sm${lazy} src="${esc(tiny(pic, 's'))}" alt="" decoding="async"></span>` : ''}<span class="lk-t">${text}</span><span class="lk-p" data-pic>${pic ? `<img data-sm${lazy} src="${esc(tiny(pic, 's'))}" data-o="${esc(pic)}" alt="" decoding="async">` : a && ad.logoOf ? ad.logoOf(a) : ''}</span>${tag || ''}</button>`;
  };
  let banner = null, pg = null, bansig = '';
  function ban() {
    const A = ads(), ad = OH.BLOCKS.ad, sig = OH.TODAY + A.map(a => a.id + ad.full(a)[0]).join();
    if (!banner) {
      banner = document.createElement('div'); banner.className = 'sm-ban'; banner.setAttribute('role', 'region'); banner.setAttribute('aria-label', '대회사 광고');
      banner.innerHTML = '<div class="bn-w"></div><div class="bn-d" aria-hidden="true"></div>';
      const dots = i => { banner.querySelectorAll('.bn-d i').forEach((e, k) => e.classList.toggle('on', k === i)); saw(); };
      pg = pager(banner.firstChild, { loop: true, n: () => ads().length, on: dots, html: i => { const a = ads()[i], [t, ...r] = ad.say(a).split(/,\s*/);
        return look(a, ad.full(a)[0], '', `data-b="simple.org" data-id="${esc(a.id)}" aria-label="광고 · ${esc(ad.shown(a.who))}${ad.say(a) ? ' · ' + esc(ad.say(a)) : ''}"`, `<b>${esc(ad.shown(a.who))}</b>${t && t !== a.who ? `<span>${esc(t)}</span>` : ''}${r.length ? `<small>${esc(r.join(', '))}</small>` : ''}`, '<i class="lk-ad">광고</i>'); } });
      const sec = (ad.test && ad.test.SLIDE_SEC || 6) * 1000;
      setInterval(() => { if (on() && !document.hidden && !calm() && !pg.busy && ads().length > 1 && cur() === 'home' && !document.querySelector('#ttp.pin,#ad_room')) pg.next(); }, sec);
    }
    if (sig !== bansig) { bansig = sig; banner.querySelector('.bn-d').innerHTML = A.length > 1 ? A.map((a, i) => `<i class="${i ? '' : 'on'}"></i>`).join('') : ''; pg.redo(0); saw(); }
    return A.length ? banner : null;
  }
  const ico = p => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I = {
    posters: ico('<rect x="15" y="6" width="23" height="31" rx="4" fill="#BBDEFB" transform="rotate(8 26 22)"/><rect x="9" y="9" width="24" height="32" rx="4" fill="#1E88E5"/><path d="M14 17h14M14 23h9" stroke="#fff" stroke-width="3"/><path d="M14 35l5-6 4 4 3-3 3 5z" fill="#fff"/>'),
    over: ico('<path d="M8.4 35a18 18 0 1 1 31.2 0" stroke="#BBDEFB" stroke-width="5"/><path d="M8.4 35A18 18 0 0 1 35.6 12.2" stroke="#1E88E5" stroke-width="5"/><path d="M24 26l7-8.500" stroke="#0F4FAF" stroke-width="4"/><circle cx="24" cy="26" r="4.500" fill="#0F4FAF"/><path d="M17 41h14" stroke="#1E88E5" stroke-width="4"/>'),
    tour: ico('<path d="M13 11H6v4a8 8 0 0 0 8 8M35 11h7v4a8 8 0 0 1-8 8" stroke="#BBDEFB" stroke-width="4"/><path d="M12 6h24v14a12 12 0 0 1-24 0z" fill="#1E88E5"/><path d="M24 11l1.8 3.7 4 .6-2.9 2.8.7 4L24 20.2l-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#fff"/><path d="M24 32v5" stroke="#1E88E5" stroke-width="4"/><path d="M15 41h18" stroke="#0F4FAF" stroke-width="4"/>'),
    net: ico('<rect x="13" y="4" width="22" height="40" rx="5" fill="#1E88E5"/><rect x="16.5" y="9" width="15" height="26" rx="2" fill="#fff"/><circle cx="24" cy="39.5" r="1.8" fill="#fff"/><path d="M24 14.5c3 3.4 5 5 5 7.4a2.7 2.7 0 0 1-4.3 2.2l.9 3.1h-3.2l.9-3.1A2.7 2.7 0 0 1 19 21.900c0-2.400 2-4 5-7.400z" fill="#0F4FAF"/>'),
    shop: ico('<path d="M8 20v20h32V20" fill="#BBDEFB"/><path d="M6 8h36l3 10a5.500 5.500 0 0 1-10.500 1 5.500 5.500 0 0 1-10.500 0 5.500 5.500 0 0 1-10.500 0A5.500 5.500 0 0 1 3 18z" fill="#1E88E5"/><path d="M19 41V29h10v12" fill="#0F4FAF"/>'),
  };
  const old = f => `<img src="옷_조각/${f}" alt="" class="old">`;
  const TILE = { posters: ['당일 포스터', I.posters], over: ['실시간', I.over], tour: ['국내 대회', I.tour],
    cal: ['달력', old('calendar-on.svg')], pubs: ['펍 찾기', old('pub-on.svg')], sat: ['새틀', old('ticket-mini.svg')], bank: ['내 기록', old('book-on.svg')], first: ['처음이세요', old('icon-help.svg')], my: ['내 정보', old('icon-me.svg')], more: ['더보기', old('menu-on.svg')] };
  const tiles = () => { const l = sw().simpleTiles, a = (Array.isArray(l) && l.length ? l : ['posters', 'over', 'tour']).filter((k, i, x) => TILE[k] && x.indexOf(k) === i && (k === 'more' || (OH.tabs || []).some(t => t.id === k))); return a.length ? a : []; };
  function home() {
    const nw = NOW();
    return `<header class="sm-h"><img src="옷_조각/logo.png" alt=""><h1>오버레이 사냥꾼</h1></header><div data-ban></div>
      ${nw ? nw.tiles(tiles(), k => TILE[k][0]) : `<nav class="sm-tiles" aria-label="메뉴">${tiles().map(k => `<button type="button" data-tab="${k}"><i>${TILE[k][1]}</i><b>${TILE[k][0]}</b></button>`).join('')}</nav>`}
      <footer class="sm-f"><a href="/in/">매장 사장님</a><p>19세 이상 · 도박 문제 상담 1336 · <a href="/privacy/">개인정보 처리방침</a></p></footer>`;
  }
  const okPic = t => /^(https:\/\/overlayhunter\.kr\/|front\/m\/|\/api\/pic\/[\w-]{24}$)/.test(t.사진 || '');
  const sm = t => { const m = H.startMin(t); return m == null ? 9999 : m; };
  const pubOf = t => OH.base.pubById[t.펍] || {};
  const PART = [['새벽', 0, 360], ['낮', 360, 1080], ['저녁', 1080, 1260], ['밤', 1260, 1441]];
  function netCards(rows) {
    const o = [], by = {};
    rows.forEach(r => { const m = +r.시작.slice(0, 2) * 60 + +r.시작.slice(3), p = PART.find(x => m >= x[1] && m < x[2]), k = 'on|' + r.앱 + '|' + p[0]; if (!by[k]) o.push(by[k] = { k, kind: 'on', app: r.앱, who: r.회사, part: p[0], m, rows: [] }); by[k].m = Math.min(by[k].m, m); by[k].rows.push(r); });
    return o;
  }
  const T = x => Date.parse(x || '') || 0;
  function lines(rows) {
    const money = r => { const f = block('online'); return f && f.test ? f.test.money(r) : ''; }, m = new Map();
    rows.forEach(r => { const 장 = (String(r.티켓).match(/(\d[\d,]*)\s*장/) || [])[1] || '', 글 = /참가권$/.test(r.가는) ? `${r.본} · ${r.가는}` : `${r.가는 || r.본} 참가권`, k = [글, 장, r.비].join('|'); if (!m.has(k)) m.set(k, { 글, 장, 비: money(r), 시각: [], 끝: [] }); const x = m.get(k); x.시각.push(r.시작); });
    return [...m.values()];
  }
  let ITEMS = [], sigP = '';
  function items() {
    const all = H.inOrder(OH.slotAll('todayTours', OH.base.toursOf(null, OH.TODAY)).filter(t => OH.base.pubById[t.펍])), by = new Map(), out = [];
    all.forEach(t => { const k = okPic(t) ? t.사진 : 'txt|' + t.펍; if (!by.has(k)) { const x = { k, kind: okPic(t) ? 'pic' : 'txt', u: t.사진, ts: [], n: by.size }; by.set(k, x); out.push(x); (okPic(t) ? [].concat(t.사진더 || []) : []).forEach(u => { if (!by.has(u)) { const y = { k: u, kind: 'pic', u, ts: x.ts, n: by.size }; by.set(u, y); out.push(y); } }); } by.get(k).ts.push(t); });
    out.forEach(x => { x.ts.sort((a, b) => sm(a) - sm(b)); x.m = sm(x.ts[0]); });
    return out.sort((a, b) => a.m - b.m || (a.kind === 'on') - (b.kind === 'on') || (a.n || 0) - (b.n || 0));
  }
  function firstOpen(l) {
    let b = 0, bm = Infinity; l.forEach((x, i) => { if (x.kind === 'on') return; const o = x.ts.filter(H.canGo).map(sm); if (o.length && Math.min(...o) < bm) { bm = Math.min(...o); b = i; } }); return b;
  }
  const names = x => { const l = [...new Set(x.ts.map(t => pubOf(t).이름))]; return l[0] + (l.length > 1 ? ` 외 ${l.length - 1}곳` : ''); };
  const times = x => { const l = [...new Set(x.ts.map(t => t.시작).filter(Boolean))]; return l.length ? l.slice(0, 3).join(' · ') + (l.length > 3 ? ' …' : '') : '시작 시간 미정'; };
  const openT = x => x.ts.find(H.canGo) || x.ts[x.ts.length - 1];
  const capOf = x => x.kind === 'on' ? [`${x.app} 앱`, `온라인 새틀 · ${x.part} ${x.rows.length}개`] : [names(x), [times(x) + (x.ts.some(t => t.시작) ? ' 시작' : ''), H.endText(openT(x), true)].filter(Boolean).join(' · ')];
  const orgOf = who => ads().find(a => a.who === who);
  const chkOf = rows => Math.max(...rows.map(r => T(r.확)));
  function netFace(x) {
    const a = orgOf(x.who), ad = OH.BLOCKS.ad, tone = a && ad.tone(a) || ['#1868CB', '#0F4FAF'], L = lines(x.rows), st = OH.ON('storebtn') && OH.BLOCKS.storebtn;
    return `<div class="nc" style="background:linear-gradient(160deg,${tone[0]},${tone[1]})"><div class="nc-h">${a ? ad.logoOf(a) : ''}<div><i>온라인 새틀라이트</i><b>${esc(x.app)} 앱</b></div></div>
      <div class="nc-k">오늘 ${x.part}</div><ul>${L.slice(0, 6).map(l => `<li><b>${l.시각.map(esc).join(' · ')}</b><span>${esc(l.글)}${l.장 ? ` <em>${esc(l.장)}장</em>` : ''}</span></li>`).join('')}${L.length > 6 ? `<li><span>외 ${L.length - 6}가지</span></li>` : ''}</ul>
      <div class="nc-f"><p>게임머니(현금 아님) · ${agoTag(chkOf(x.rows))}${x.rows.every(r => r.st && r.st.k === 'old') ? ' · 앱에서 다시 확인' : ''}</p>${st ? st.row([x.app]) : ''}</div></div>`;
  }
  const txtFace = x => `<div class="nc" style="background:linear-gradient(160deg,#1E88E5,#0F4FAF)"><div class="nc-h">${H.plg(pubOf(x.ts[0]))}<div><i>오늘 대회</i><b>${esc(names(x))}</b></div></div><ul>${x.ts.slice(0, 6).map(t => `<li><b>${esc(t.시작 || '시간 미정')}</b><span>${esc(H.shown(t).이름 || '대회')}</span></li>`).join('')}</ul><div class="nc-f"><p>올라온 포스터가 없습니다</p></div></div>`;
  let pv = null;
  const BUILD = {};
  BUILD.going = (el, fresh) => NOW().build(el, fresh);
  BUILD.home = (el, fresh) => { const h = home(); if (el._h !== h) { el._h = h; el.innerHTML = h; } const b = ban(), s = el.querySelector('[data-ban]'); if (b && s) s.replaceWith(b); const nw = NOW(); if (nw) nw.home(el, fresh); };
  BUILD.posters = (el, fresh) => {
    const l = items(), sig = l.map(x => x.k + (x.ts ? x.ts.map(t => t.id + t.시작).join() : x.rows.map(r => r.시 + r.이름 + r.확).join())).join('|');
    if (!el._h) {
      el._h = 1; el.innerHTML = `<div class="pv-w"></div><div class="pv-top"><button type="button" data-b="simple.back" aria-label="뒤로">${ARROW}</button><b class="pv-n" role="status"></b><button type="button" class="pv-g" data-b="simple.grid">모아 보기</button></div>
        <button type="button" class="pv-cap" data-b="simple.info"><span><b></b><small></small></span><i>자세히</i></button><div class="pv-no" hidden>오늘 올라온 포스터가 아직 없습니다</div>`;
      const w = el.querySelector('.pv-w');
      pv = pager(w, { n: () => ITEMS.length, on: () => cap(el), html: i => { const x = ITEMS[i]; if (x.kind !== 'pic') return `<div class="pv-i pv-card" data-b="simple.info">${x.kind === 'on' ? netFace(x) : txtFace(x)}</div>`;
        const s = tiny(x.u, 's'); return `<div class="pv-i" data-pic data-b="simple.info" role="button" aria-label="${esc(names(x))} 포스터 · 누르면 자세히">${s !== x.u ? `<img data-sm class="pv-s" src="${esc(s)}" alt="">` : ''}<img data-sm class="pv-l" src="${esc(x.u)}" alt="${esc(names(x))} 포스터" decoding="async"></div>`; } });
      w.addEventListener('load', e => { if (e.target.classList && e.target.classList.contains('pv-l')) e.target.classList.add('sm-ok'); }, true);
      if (window.visualViewport) visualViewport.addEventListener('resize', () => w.classList.toggle('zoomed', visualViewport.scale > 1.05));
    }
    const had = ITEMS[pv.at] && ITEMS[pv.at].k, changed = sig !== sigP; ITEMS = l; sigP = sig;
    if (fresh || changed) { const i = fresh ? firstOpen(l) : Math.max(0, l.findIndex(x => x.k === had)); pv.redo(i); }
    el.querySelector('.pv-no').hidden = l.length > 0; el.querySelector('.pv-cap').hidden = !l.length; cap(el);
  };
  function cap(el) { const x = ITEMS[pv.at]; el.querySelector('.pv-n').innerHTML = x ? `<em>${pv.at + 1}</em> / ${ITEMS.length}` : ''; if (!x) return; const [a, b] = capOf(x); el.querySelector('.pv-cap b').textContent = a; el.querySelector('.pv-cap small').textContent = b; }
  BUILD.grid = el => {
    if (!ITEMS.length) ITEMS = items();
    const np = ITEMS.filter(x => x.kind !== 'on').length, h = bar('오늘 포스터 ' + np + '장') + `<div class="gr">${ITEMS.map((x, i) => { const end = x.ts && x.ts.length && x.ts.every(H.isOver), endT = end && (x.ts.some(t => H.stateOf(t) === '마감 예상') ? '마감 예상' : '레지 마감'); return `<button type="button" data-b="simple.pick" data-i="${i}" class="${end ? 'end' : ''}" aria-label="${esc(capOf(x).join(' '))}"><span class="gr-p">${x.kind === 'pic' ? `<img data-sm loading="lazy" decoding="async" src="${esc(tiny(x.u, 't'))}" data-o="${esc(x.u)}" alt="">` : netTiny(x)}</span><small>${x.kind === 'on' ? esc(x.rows[0].시작) + '~' : esc((openT(x).시작 || '미정'))}</small>${end ? `<em class="gr-e">${endT}</em>` : ''}</button>`; }).join('')}</div>`;
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  };
  const netTiny = x => { const a = x.kind === 'on' && orgOf(x.who), tone = a && OH.BLOCKS.ad.tone(a) || ['#1868CB', '#0F4FAF']; return `<span class="gr-n" style="background:linear-gradient(160deg,${tone[0]},${tone[1]})">${x.kind === 'on' ? `<i>온라인</i><b>${esc(x.app)}</b><i>${x.part} ${x.rows.length}개</i>` : `<b>${esc(names(x))}</b>`}</span>`; };
  const netRows = () => { const o = block('online'); return o ? o.rows : []; };
  function offHtml() {
    const o = OH.BLOCKS.online, s = o && o.slots, t = OH.BLOCKS.over && OH.BLOCKS.over.tab; if (!t) return '';
    try { if (o) o.slots = {}; return t.view(); } finally { if (o) o.slots = s; }
  }
  const newest = h => Math.max(0, ...[...h.matchAll(/(\d+)\/(\d+) (\d\d:\d\d) (?:현황판 기준|자료)/g)].map(m => { const at = y => Date.parse(`${y}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}T${m[3]}:00+09:00`), y = +OH.TODAY.slice(0, 4); return at(y) > Date.now() + 864e5 ? at(y - 1) : at(y) || 0; }));
  const cards = h => (h.match(/data-ovc="/g) || []).length;
  BUILD.live = el => {
    const r = netRows().filter(x => x.날짜 === OH.TODAY), off = offHtml(), t = newest(off), n = cards(off), nOk = r.filter(x => x.st && x.st.k === 'ok').length;
    const one = (k, i, n0, a, b) => `<button type="button" data-b="simple.live" data-v="${k}"><i>${i}</i><b>${n0}</b><span>${a}</span>${b}</button>`;
    const h = bar('실시간') + `<div class="lv">${one('on', I.net, '온라인', nOk ? `온라인 새틀라이트 ${nOk}개` : '온라인 새틀라이트', r.length ? agoTag(chkOf(r)) : '')}${one('off', I.shop, '오프라인', n ? `매장 현황판 ${n}개` : '매장 현황판', t ? agoTag(t) : '')}</div>`;
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  };
  function liveView() {
    if (v === 'on') {
      const o = block('online'), h = o ? o.top() + o.end() : '', R = netRows(), app = {}; R.forEach(r => { app[r.앱] = Math.max(app[r.앱] || 0, T(r.확)); });
      return bar('온라인') + `<div class="sm-chk">${Object.keys(app).map(k => agoTag(app[k], k + ' ')).join('')}</div>` + (h || '<div class="sm-none">지금 올라온 온라인 새틀이 없습니다</div>');
    }
    const h = offHtml(), t = newest(h);
    return bar('오프라인') + (t ? `<div class="sm-chk">${agoTag(t, '가장 새 숫자 ')}</div>` : '') + h.replace(/<h1>오늘 오버레이 현황<\/h1>/, '');
  }
  const money = x => !x || !H.hostMoney() ? '' : H.man(H.hostGtd(String(x))).replace(/\s*GTD/i, ' GTD');
  const cut = s => String(s || '').replace(/\s*\([^)]*\)/g, '').trim();
  const uniq = a => [...new Set(a.filter(Boolean))];
  function tours() {
    const ad = block('ad'), A = ads(), D0 = OH.TODAY, L = [], raw = t => H.raw(t), all = OH.base.all().filter(t => t.날짜 >= D0 && OH.base.pubById[t.펍]);
    const org = n => n && ad ? A.find(a => ad.named(n, a)) || null : null, near = (o, a, b) => o && L.find(x => x.org === o && x.from <= b && a <= x.to);
    const rowOf = (r, h) => ({ 날: r.날짜, 시: r.시작 || '', 이름: r.이름, 보장: raw(r).보장 || r.보장, 곳: r.펍 && OH.base.pubById[r.펍] ? OH.base.pubById[r.펍].이름 : r.장소 || (h && h.장소) || '', 펍: r.펍 || '', 사진: r.사진 || '' });
    (OH.D.앞포스터 || []).filter(x => x.끝 >= D0).forEach(x => { if (L.some(y => y.name === x.이름 && y.from === x.시작)) return; L.push({ id: 'f' + x.이름 + x.시작, org: org(x.대회사 || x.이름), name: x.이름, pic: x.사진, from: x.시작, to: x.끝, note: x.곳, gtd: H.hostMoney() ? H.man(x.글 || '') : '', rows: [] }); });
    (OH.D.대회사일정 || []).filter(h => h.기간 && h.기간.끝 >= D0 && h.지역 !== '해외' && !h.시차분).forEach(h => {
      const o = ad && A.find(a => ad.isHost(h, a)) || null, R = (h.일정 || []).filter(r => r && r.이름 && r.날짜 >= D0).map(r => rowOf(r, h)); if (!R.length) return;
      const e = near(o, h.기간.시작, h.기간.끝); if (e) { e.rows.push(...R); return; }
      const pic = r => { const t = all.find(t => t.날짜 === r.날 && t.펍 === r.펍 && okPic(t) && cut(raw(t).이름) === cut(r.이름)), p = o && ad.art(o, r.날); return t ? t.사진 : p && p.full && p.full[0] || (o ? ad.full(o)[0] : '') || ''; };
      if (R.length <= 3) R.forEach(r => L.push({ id: 'h' + h.이름 + r.날 + r.시, org: o, name: cut(r.이름), pic: pic(r), from: r.날, to: r.날, note: '', gtd: money(r.보장), rows: [r] }));
      else L.push({ id: 'h' + h.이름, org: o, name: h.이름, pic: pic(R[0]), from: h.기간.시작, to: h.기간.끝, note: h.장소 || '', gtd: money((R.find(r => /main/i.test(r.이름) && r.보장) || {}).보장), rows: R });
    });
    ((window.OH_MONTH || {}).큰대회 || []).filter(k => k.찾기).forEach(k => {
      const re = new RegExp(k.찾기), ts = all.filter(t => re.test(raw(t).이름 || '')), o = org(k.여는회사 || k.대회사 || k.이름); if (!ts.length || !(o || ts.some(t => H.isHost && H.isHost(t)))) return;
      const R = ts.map(t => rowOf(t)).sort((a, b) => (a.날 + a.시).localeCompare(b.날 + b.시)), from = R[0].날, to = R[R.length - 1].날, e = near(o, from, to);
      if (e) { const have = new Set(e.rows.map(r => r.날 + r.시 + r.펍)); e.rows.push(...R.filter(r => !have.has(r.날 + r.시 + r.펍))); return; }
      const big = R.find(r => /main/i.test(r.이름) && r.보장) || R.slice().sort((a, b) => won(b.보장) - won(a.보장))[0];
      L.push({ id: 'k' + k.키, org: o, name: H.hostMoney() ? k.이름 : k.이름_금액뺌 || k.이름, pic: (R.find(r => r.사진) || {}).사진 || (o ? ad.full(o)[0] : ''), from, to, note: '', gtd: money(big && big.보장), rows: R });
    });
    L.forEach(x => { x.rows.sort((a, b) => (a.날 + a.시).localeCompare(b.날 + b.시)); const p = uniq(x.rows.map(r => r.곳)); x.place = p.length === 1 ? p[0] : p.length ? `전국 ${p.length}곳` : x.note; });
    return L.sort((a, b) => (a.from < D0 ? D0 : a.from).localeCompare(b.from < D0 ? D0 : b.from) || a.to.localeCompare(b.to));
  }
  const won = s => { s = String(s || '').replace(/,/g, ''); const m = /([\d.]+)\s*억/.exec(s); return m ? m[1] * 1e8 : +(/\d{5,}/.exec(s) || [0])[0]; };
  function nets() {
    const st = OH.ON('storebtn') && OH.BLOCKS.storebtn, ad = block('ad'), R = netRows(); if (!st || !ad) return [];
    return ads().map(a => { const m = /data-app="([^"]+)"/.exec(st.row([a.who])); if (!m) return null; const rows = R.filter(r => r.회사 === a.who); return { id: 'o' + a.id, net: 1, org: a, name: m[1], sub: ad.shown(a.who) === m[1] ? '' : ad.shown(a.who), pic: ad.full(a)[0] || '', rows, today: rows.filter(r => r.날짜 === OH.TODAY).length }; }).filter(Boolean);
  }
  const split = () => sw().simpleSplit !== false;
  let TOURS = [];
  BUILD.tour = el => {
    const A = tours(), B = nets(), two = split(); TOURS = A.concat(B);
    const card = x => look(x.org, x.pic, 'tc', `data-b="simple.info" data-id="${esc(x.id)}"`, x.net ? `<b>${esc(x.name)}</b>${x.sub ? `<span>${esc(x.sub)}</span>` : ''}<small>${x.today ? `오늘 온라인 새틀 ${x.today}개` : '온라인 게임'}</small>`
      : `${x.from <= OH.TODAY ? '<i>진행 중</i>' : ''}<b>${esc(x.name)}</b><span>${range(x.from, x.to)}${x.from === x.to && x.rows[0] && x.rows[0].시 ? ' ' + esc(x.rows[0].시) : ''}</span>${x.place ? `<span>${esc(x.place)}</span>` : ''}${x.gtd ? `<strong>${esc(x.gtd)}</strong>` : ''}`);
    const l = two ? seg === 'on' ? B : A : A.concat(B);
    const h = bar('국내 대회') + (two ? `<div class="sg" role="group"><button type="button" data-b="simple.seg" data-v="off" aria-pressed="${seg !== 'on'}">오프라인 대회</button><button type="button" data-b="simple.seg" data-v="on" aria-pressed="${seg === 'on'}">온라인 게임사</button></div>` : '') + `<div class="tl">${l.map(card).join('') || '<div class="sm-none">지금 올라온 대회가 없습니다</div>'}</div>`;
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  };
  const dl = l => `<dl>${l.filter(x => x[1]).map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>`;
  const way = p => H.routeBtns(p, true).replace(/>([^<]*)<\/a>/, (m, a) => `>찾아가는 길<small>${/구글/.test(a) ? '구글 지도' : /네이버/.test(a) ? '네이버지도' : '카카오맵'}</small></a>`).replace('class="btn"', 'class="go"');
  const room = (u, n) => u ? `<a class="rm" target="_blank" rel="noopener" href="${esc(u)}">${n || '오픈카톡방'}</a>` : '';
  const hostRoom = ts => { const ad = block('ad'), t = ad && ts.find(t => H.isHost(t)), a = t && ads().find(a => a.room && ad.named(H.raw(t).이름, a)); return a ? room(a.room, '대회사 오픈카톡방') : ''; };
  const addr = p => p.주소 ? p.주소 + (p.층 && !p.주소.includes(p.층) ? ' ' + p.층 : '') : '';
  function posterInfo(x) {
    if (x.kind === 'on') { const st = OH.ON('storebtn') && OH.BLOCKS.storebtn, a = orgOf(x.who);
      return `<h2>${esc(x.app)} 앱 · 온라인 새틀</h2><p class="sh-s">오늘 ${x.part} · 게임머니(현금 아님) · ${agoTag(chkOf(x.rows))}</p>${lines(x.rows).map(l => `<div class="sh-g"><b>${l.시각.map(esc).join(' · ')} 시작</b>${dl([['참가권', esc(l.글) + (l.장 ? ` <em>${esc(l.장)}장</em>` : '')], ['참가비', esc(l.비)]])}</div>`).join('')}<div class="sh-b">${st ? st.row([x.app]) : ''}${room(a && a.room)}</div>`; }
    const by = new Map(); x.ts.forEach(t => { if (!by.has(t.펍)) by.set(t.펍, []); by.get(t.펍).push(t); });
    return [...by].map(([id, ts]) => { const p = OH.base.pubById[id], t0 = ts[0], here = t0.장소미정 ? '장소 추후 공지' : t0.장소 || '';
      return `<h2>${H.plg(p)}<span>${esc(p.이름)}</span></h2><p class="sh-s">${esc(here || addr(p))}${!here && p.역 ? `<br>${esc(p.역[0])} 직선 ${esc(p.역[1])}m` : ''}</p><div class="sh-b">${here ? '' : way(p)}${room(p.오픈카톡 || p.오픈톡) || hostRoom(ts)}</div>
        ${ts.map(t => { const s = H.shown(t), fee = H.feeLine(t), g0 = H.gtdText(t), end = H.regEnd(t), c = H.condChips(t), k = H.condPerks(t);
          return `<div class="sh-g"><b>${esc(s.이름 || '대회')}</b>${dl([['시작', esc(t.시작 || '시간 미정')], ['레지 마감', esc(end || H.endText(t, true)) + (H.closeMin(t) != null && end ? ` <small>${esc(H.endText(t, true))}</small>` : '')], ['걸린 것', esc(g0)], ['참가비', esc(String(fee || '').replace(/^참가비\s*/, ''))], ['참가 조건', esc(c)], ['혜택', k.map(esc).join('<br>')]])}</div>`; }).join('')}`; }).join('<hr>');
  }
  function tourInfo(x) {
    const st = OH.ON('storebtn') && OH.BLOCKS.storebtn, pic = x.pic ? `<img class="sh-p" data-sm src="${esc(x.pic)}" alt="${esc(x.name)} 포스터">` : '', page = x.org ? `<button type="button" class="pg" data-b="simple.org" data-id="${esc(x.org.id)}">대회사 페이지</button>` : '';
    if (x.net) return `<h2>${esc(x.name)}</h2>${x.sub ? `<p class="sh-s">${esc(x.sub)}</p>` : ''}${pic}<div class="sh-b">${st ? st.row([x.org.who]) : ''}${room(x.org.room)}${page}</div>${x.rows.length ? `<p class="sh-s">온라인 새틀 · 게임머니(현금 아님) · ${agoTag(chkOf(x.rows))}</p>` + uniq(x.rows.map(r => r.날짜)).map(k => `<div class="sh-g"><b>${dayS(k)}</b>${dl(lines(x.rows.filter(r => r.날짜 === k)).map(l => [l.시각.map(esc).join('<br>'), esc(l.글) + (l.장 ? ` <em>${esc(l.장)}장</em>` : '')]))}</div>`).join('') : ''}`;
    const ps = uniq(x.rows.map(r => r.펍)), p = ps.length === 1 && OH.base.pubById[ps[0]];
    return `<h2>${esc(x.name)}</h2><p class="sh-s">${range(x.from, x.to)}${x.place ? ' · ' + esc(x.place) : ''}${x.gtd ? `<br><strong>${esc(x.gtd)}</strong>` : ''}</p>${pic}<div class="sh-b">${p ? way(p) : ''}${room(x.org && x.org.room)}${page}</div>
      ${uniq(x.rows.map(r => r.날)).map(k => `<div class="sh-g"><b>${dayS(k)}</b>${x.rows.filter(r => r.날 === k).map(r => `<div class="sh-r"><b>${esc(r.시 || '미정')}</b><span>${esc(r.이름)}${money(r.보장) ? ` <strong>${esc(money(r.보장))}</strong>` : ''}${ps.length > 1 && r.곳 ? `<small>${esc(r.곳)}</small>` : ''}</span></div>`).join('')}</div>`).join('')}`;
  }
  let sheet = null, veil = null, shown = '';
  function info() {
    const x = !d ? null : S.tab === 'posters' ? ITEMS.find(x => x.k === d) : S.tab === 'tour' ? TOURS.find(x => x.id === d) : cur() === 'going' ? NOW().info(d) : null, open = !!x;
    if (!sheet) {
      if (!open) return; const B = document.getElementById('body');
      veil = document.createElement('div'); veil.className = 'sm-veil'; veil.dataset.b = 'simple.back'; sheet = document.createElement('div'); sheet.className = 'sm-sheet'; sheet.tabIndex = -1; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '자세히');
      sheet.innerHTML = `<div class="sh-h"><i></i><button type="button" data-b="simple.back" aria-label="닫기">${CROSS}</button></div><div class="sh-c"></div>`; B.append(veil, sheet); grab();
    }
    if (open) { const h = S.tab === 'going' ? x : S.tab === 'posters' ? posterInfo(x) : tourInfo(x), c = sheet.lastChild; if (c._h !== h) { c._h = h; c.innerHTML = h; } if (shown !== d) { c.scrollTop = 0; logos(c); } }
    if (open !== sheet.classList.contains('on')) { sheet.offsetWidth; sheet.style.transform = ''; sheet.classList.toggle('on', open); veil.classList.toggle('on', open); if (open) setTimeout(() => sheet.focus({ preventScroll: true }), 0); }
    shown = open ? d : '';
  }
  function grab() {
    const h = sheet.firstChild; let y0 = null, y = 0;
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; y0 = e.clientY; y = 0; sheet.classList.add('drag'); });
    window.addEventListener('pointermove', e => { if (y0 == null) return; y = Math.max(0, e.clientY - y0); sheet.style.transform = `translate3d(0,${y}px,0)`; }, { passive: true });
    const end = () => { if (y0 == null) return; y0 = null; sheet.classList.remove('drag'); if (y > 80) back(); else sheet.style.transform = ''; };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>';
  const bar = t => `<div class="sm-bar"><button type="button" data-b="simple.back" aria-label="뒤로">${ARROW}</button><h1>${esc(t)}</h1></div>`;
  const nodes = {}; let now = null, runs = [];
  const listEl = () => { const a = document.getElementById('detail'), l = document.getElementById('list'); return a && l && getComputedStyle(l).display === 'none' ? a : l; };
  function node(id) { let e = nodes[id]; if (!e) { e = nodes[id] = document.createElement('section'); e.className = 'sm-s sm-' + id; e.hidden = true; document.getElementById('body').appendChild(e); } return e; }
  let ghost = null; const hpOn = () => document.documentElement.classList.contains('hp-on');
  function keep() {
    if (ghost) { ghost.remove(); ghost = null; }
    if (!now || now.id !== 'list' || calm() || hpOn() || !now.el.animate || keyNow(cur()) === now.key) return;
    const l = now.el, top = l.scrollTop; ghost = document.createElement('div'); ghost.id = l.id; ghost.className = 'sm-ghost'; ghost.setAttribute('aria-hidden', 'true');
    while (l.firstChild) ghost.appendChild(l.firstChild); document.getElementById('body').appendChild(ghost); ghost.scrollTop = top;
  }
  function rest(el) { if (ghost) { ghost.remove(); ghost = null; } Object.keys(nodes).forEach(k => { nodes[k].hidden = nodes[k] !== el; nodes[k].style.zIndex = ''; }); const l = listEl(); l.style.zIndex = ''; document.documentElement.classList.toggle('sm-top', el !== l && el.id !== 'list' && el.id !== 'detail'); }
  function move(out, inn, dir) {
    runs.forEach(a => { a.onfinish = null; a.cancel(); }); runs = [];
    if (calm() || !inn.animate) { rest(inn); return; }
    document.documentElement.classList.toggle('sm-top', inn.id !== 'list' && inn.id !== 'detail'); inn.hidden = false;
    const opt = { duration: MS, easing: EASE, fill: 'both' }, X = (p, y) => `translate3d(${p}%,${y || 0}px,0)`, hp = hpOn() && document.getElementById('adslot'), up = hp ? -hp.offsetHeight : 0;
    Object.keys(nodes).forEach(k => { if (nodes[k] !== out && nodes[k] !== inn) nodes[k].hidden = true; });
    if (out) { out.hidden = false; (dir > 0 ? inn : out).style.zIndex = 6; (dir > 0 ? out : inn).style.zIndex = 5; runs.push(out.animate(dir > 0 ? [{ transform: X(0, up), opacity: 1 }, { transform: X(-26, up), opacity: .55 }] : [{ transform: X(0) }, { transform: X(100) }], opt)); }
    if (hp && dir > 0) runs.push(hp.animate([{ transform: X(100) }, { transform: X(0) }], opt));
    runs.push(inn.animate(dir > 0 ? [{ transform: X(100) }, { transform: X(0) }] : [{ transform: X(-26), opacity: .55 }, { transform: X(0), opacity: 1 }], opt));
    runs[runs.length - 1].onfinish = () => { runs.forEach(a => a.cancel()); runs = []; rest(inn); };
  }
  function after() {
    if (!on()) { if (now) { runs.forEach(a => a.cancel()); runs = []; if (ghost) { ghost.remove(); ghost = null; } Object.keys(nodes).forEach(k => { nodes[k].remove(); delete nodes[k]; }); if (sheet) { sheet.remove(); veil.remove(); sheet = veil = null; shown = ''; } banner = null; bansig = ''; pv = null; sigP = ''; now = null; document.documentElement.classList.remove('sm-top'); } return; }
    const id = cur(), key = keyNow(id), dp = deep(id), was = now, first = !was, dir = was && dp < was.dp ? -1 : 1, el = id === 'list' ? listEl() : node(id);
    if (id !== 'list') { try { BUILD[id](el, id === 'posters' ? first || (key !== was.key && was.id !== 'grid') : first || (key !== was.key && dir > 0)); } catch (e) { OH.errs.push('simple.' + id + ': ' + e.message); console.warn(e); el.innerHTML = bar('') + '<div class="sm-none">화면을 열지 못했습니다. 새로 고침해 주세요.</div>'; el._h = ''; } }
    now = { id, key, dp, el }; if (id !== 'list') logos(el);
    if (first) { rest(el); }
    else if (key !== was.key) { if (dir > 0) el.scrollTop = 0; move(ghost || (was.id === 'list' ? null : was.el), el, dir); }
    else if (!runs.length) rest(el);
    info();
  }
  function act(a, x) {
    if (a === 'back') { back(); return false; }
    if (a === 'grid') { g = true; d = ''; return; }
    if (a === 'pick') { pv.redo(+x.i); cap(nodes.posters); back(); return false; }
    if (a === 'info') { d = S.tab === 'posters' ? (ITEMS[pv.at] || {}).k || '' : x.id; return; }
    if (a === 'org') return orgPage(x.id);
    if (a === 'live') { v = x.v === 'on' ? 'on' : 'off'; return; }
    if (a === 'seg') { seg = x.v === 'on' ? 'on' : 'off'; return; }
    return false;
  }
  document.addEventListener('click', e => {
    if (!on() || !e.target.closest) return; const t = e.target.closest('[data-b="ad.hpx"],[data-back]'); if (!t) return; e.stopImmediatePropagation(); e.preventDefault(); back();
  }, true);
  document.addEventListener('keydown', e => {
    if (!on() || !e.isTrusted || document.querySelector('#ttp.pin,#ovp.on:not(.hv),#ad_room')) return;
    if (e.key === 'Escape' && (d || g)) back(); else if (cur() === 'posters' && !d && pv) { if (e.key === 'ArrowRight') pv.next(); else if (e.key === 'ArrowLeft') pv.prev(); }
  });
  const css = document.createElement('style');
  css.textContent = `html.sm-on{--b0:#F5F7FA;--b1:#FFFFFF;--i0:#0C2240;--i1:#51637D;--p0:#1565C0;--ln:#E3E9F1}
html.sm-on #app{grid-template:"top" auto "ad" auto "body" minmax(0,1fr)/minmax(0,1fr)!important;margin:0!important}
html.sm-on #app::before,html.sm-on #app::after,html.sm-on #nav,html.sm-on #oq,html.sm-on #op_btn,html.sm-on .ad-side,html.sm-on:not(.hp-on) #adslot,html.sm-on #ad_top{display:none!important}
html.sm-on #body{position:relative}html.sm-on:not(.hp-on) #body{background:var(--b0)!important}
html.sm-on #list,html.sm-on #detail{background:inherit;backface-visibility:hidden}
#body>.sm-ghost{display:block!important;visibility:visible!important;position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;overflow:hidden}
html.sm-on #list>*{animation:none!important}
html.sm-top #list,html.sm-top #detail{visibility:hidden}
.sm-s{position:absolute;top:0;right:0;bottom:0;left:0;z-index:4;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--b0);color:var(--i0);padding:0 16px 24px;backface-visibility:hidden}
.sm-s[hidden]{display:none!important}
.sm-s button,.sm-sheet button{font:inherit;color:inherit;border:0;background:none;padding:0;margin:0;min-height:0;box-shadow:none;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sm-s button:focus,.sm-sheet button:focus{outline-offset:2px}
.sm-s h1,.sm-sheet h2{margin:0;color:var(--i0);font-family:var(--제목,inherit);letter-spacing:-.02em}
.sm-home{display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}
.sm-h{display:flex;align-items:center;height:56px;flex:none}.sm-h img{height:38px;width:auto;margin-right:10px}.sm-s .sm-h h1{font-size:20px;line-height:1.2}
.sm-ban{flex:none;position:relative;height:27vh;min-height:166px;max-height:320px;border-radius:22px;overflow:hidden;box-shadow:0 8px 24px rgba(12,34,64,.18);transform:translateZ(0)}
.bn-w{position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.sm-tr{position:absolute;top:0;left:0;width:100%;height:100%;will-change:transform}.sm-cell{position:absolute;top:0;width:100%;height:100%}
.bn-d{position:absolute;left:18px;bottom:13px;display:flex;pointer-events:none}.bn-d i{width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.5);margin-right:6px;transition:opacity .2s}.bn-d i.on{width:20px;background:#fff}
.sm-s .sm-look{position:relative;display:block;width:100%;height:100%;overflow:hidden;color:#fff;border-radius:0}
.lk-bg{position:absolute;top:-24px;right:-24px;bottom:-24px;left:-24px;opacity:.42}.lk-bg img{width:100%;height:100%;object-fit:cover;filter:blur(16px)}
.sm-look::after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(90deg,rgba(6,16,34,.62) 0,rgba(6,16,34,.28) 60%,rgba(6,16,34,.1) 100%)}
.lk-t{position:absolute;z-index:2;left:18px;top:16px;bottom:30px;right:47%;display:flex;flex-direction:column;justify-content:center;word-break:keep-all;overflow-wrap:anywhere;text-shadow:0 1px 6px rgba(0,0,0,.45)}
.lk-t b{font-family:var(--제목,inherit);font-size:27px;line-height:1.14;letter-spacing:-.02em}.lk-t span{font-size:16px;line-height:1.3;font-weight:700;margin-top:7px}.lk-t small{font-size:14px;line-height:1.35;margin-top:5px;color:#E4EEFA}
.lk-t i{align-self:flex-start;font-style:normal;font-size:12px;font-weight:700;background:#fff;color:#0C2240;border-radius:999px;padding:3px 9px;margin-bottom:7px;text-shadow:none}.lk-t strong{font-size:17px;line-height:1.25;color:#FFFFFF;margin-top:7px}
.lk-p{position:absolute;z-index:2;right:12px;top:12px;bottom:12px;width:42%;display:flex;align-items:center;justify-content:flex-end}.lk-p>img{max-width:100%;max-height:100%;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.4)}
.wide .lk-p{width:55%}.wide .lk-t{right:59%}.wide .lk-t b{font-size:23px}.lk-p>:not(img){transform:scale(1.7);transform-origin:100% 50%;margin-right:10px}
.sm-ban .lk-t{top:26px}.lk-ad{position:absolute;z-index:3;left:10px;top:8px;font-style:normal;font-size:11px;color:rgba(255,255,255,.85)}
.sm-tiles{flex:1 0 auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(132px,1fr);grid-gap:12px;margin:16px 0 0;max-height:470px}
.sm-s .sm-tiles button{display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--b1);border-radius:22px;box-shadow:0 3px 14px rgba(12,34,64,.09);padding:12px 6px;text-align:center;transition:transform .12s}
.sm-s .sm-tiles button:active,.sm-s .lv button:active{transform:scale(.97)}
.sm-tiles i svg,.lv i svg{display:block;width:74px;height:74px}.sm-tiles .old{display:block;width:56px;height:56px;margin:9px;object-fit:contain}.sm-tiles b{font-size:20px;line-height:1.2;margin-top:8px;letter-spacing:-.02em}
.sm-tiles button:first-child:nth-last-child(odd){grid-column:span 2}
.sm-f{flex:none;text-align:center;padding:14px 0 0;font-size:12px;color:var(--i1)}.sm-f a{color:var(--i1)}.sm-f>a{display:inline-block;padding:8px 14px;font-size:13px}.sm-f p{margin:2px 0 0}.sm-f p a{display:inline-block;padding:6px 0}
.sm-bar{position:sticky;top:0;z-index:7;display:flex;align-items:center;height:54px;background:var(--b0);margin:0 -16px;padding:0 12px}
#list>.sm-bar{margin:-10px -12px 6px;padding:0 8px;top:-10px}
.sm-bar button{flex:none;display:flex;align-items:center;justify-content:center;width:46px;height:46px;min-height:0;padding:0;margin:0 4px 0 -8px;border:0;background:none;box-shadow:none;color:#0C2240}.sm-bar svg{width:26px;height:26px}
.sm-bar h1{margin:0;font-size:22px;line-height:1.2;color:#0C2240}
.sm-ago{display:inline-block;font-size:12.5px;font-weight:600;color:#51637D}.sm-chk{display:flex;flex-wrap:wrap;margin:0 0 6px}.sm-chk .sm-ago{background:#EAF2FE;border-radius:999px;padding:5px 11px;margin:0 6px 6px 0}
.sm-none{padding:56px 0;text-align:center;color:#51637D;font-size:16px}
.sm-posters{background:#0A1120;padding:0;overflow:hidden;color:#fff}
.pv-w{position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}
.pv-i{position:absolute;top:50px;right:0;bottom:64px;left:0;cursor:pointer}.pv-i img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain}
.pv-l{opacity:0}.pv-l.sm-ok{opacity:1}.sm-bad::after{content:"그림을 불러오지 못했습니다";position:absolute;top:45%;left:0;right:0;text-align:center;font-size:15px;color:#B9C7DB}
.pv-top{position:absolute;top:0;left:0;right:0;height:50px;display:flex;align-items:center;justify-content:space-between;padding:0 8px;pointer-events:none}.pv-top>*{pointer-events:auto}
.sm-s .pv-top button{height:46px;min-width:46px;display:flex;align-items:center;justify-content:center;color:#fff}.pv-top svg{width:26px;height:26px}
.pv-n{position:absolute;left:50%;transform:translateX(-50%);font-size:16px;font-weight:600;color:#C4D2E6;white-space:nowrap}.pv-n em{font-style:normal;color:#fff;font-weight:800}
.sm-s .pv-top .pv-g{height:34px;padding:0 13px;border-radius:999px;background:rgba(255,255,255,.16);font-size:14px;font-weight:700;margin-right:6px}
.sm-s .pv-cap{position:absolute;left:0;right:0;bottom:0;width:100%;height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 14px 4px 16px;color:#fff}.sm-s .pv-cap[hidden],.pv-no[hidden]{display:none}
.pv-cap span{min-width:0;margin-right:10px}.pv-cap b,.pv-cap small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pv-cap b{font-size:17px;line-height:1.3}.pv-cap small{font-size:13.5px;color:#C4D2E6;line-height:1.35}
.pv-cap>i{flex:none;font-style:normal;font-weight:700;font-size:15px;background:#1E88E5;border-radius:999px;padding:10px 17px}
.pv-no{position:absolute;top:44%;left:0;right:0;text-align:center;font-size:16px;color:#C4D2E6}
.pv-card{display:flex;align-items:center;justify-content:center}
.nc{--w:min(100vw - 24px,(100vh - 124px)*.7,460px);width:var(--w);height:calc(var(--w)/.7);max-height:100%;border-radius:18px;color:#fff;display:flex;flex-direction:column;padding:20px 18px 16px;overflow:hidden;position:relative}
.nc-h{display:flex;align-items:center;flex:none}.nc-h>*:first-child:not(:last-child){flex:none;margin-right:12px}.nc-h i{display:block;font-style:normal;font-size:14px;font-weight:700;opacity:.9}.nc-h b{display:block;font-family:var(--제목,inherit);font-size:27px;line-height:1.15}
.nc-k{flex:none;margin:14px 0 4px;font-size:16px;font-weight:700}
.nc ul{flex:1 1 auto;min-height:0;list-style:none;margin:0;padding:0;overflow:hidden}.nc li{border-top:1px solid rgba(255,255,255,.28);padding:8px 0;font-size:15px;line-height:1.35;word-break:keep-all}.nc li b{display:block;font-size:19px;line-height:1.25;letter-spacing:-.01em}.nc li em{font-style:normal;font-weight:800;color:#FFFFFF;white-space:nowrap}
.nc-f{flex:none;padding-top:8px}.nc-f p{margin:0 0 2px;font-size:13px}.nc-f .sm-ago{color:inherit;font-size:13px}
.nc .store-row{margin:4px 0 0}.nc .store-one{width:100%}.nc .store-one>b{display:none}.nc .store-one>a.btn{width:100%;display:flex;align-items:center;justify-content:center;min-height:46px;border:0;border-radius:12px;background:#fff;color:#0C2240;font-size:16px;font-weight:800;text-decoration:none;box-shadow:none}
.gr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-gap:10px 7px;padding-top:2px}@media (min-width:600px){.gr{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}}
.gr button{display:block;min-width:0;position:relative}
.gr-e{position:absolute;left:5px;top:5px;padding:2px 7px;border-radius:6px;background:rgba(17,17,17,.8);color:#fff;font-size:11px;font-weight:700;font-style:normal;line-height:1.5}.gr-p{display:block;position:relative;padding-top:142%;border-radius:8px;overflow:hidden;background:#DDE8F5;box-shadow:0 2px 7px rgba(12,34,64,.14)}.gr-p img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain}
.gr small{display:block;text-align:center;font-size:13px;font-weight:700;line-height:1.3;margin-top:4px;color:#0C2240;white-space:nowrap}.gr .end .gr-p{opacity:.45}.gr .end small{color:#51637D;font-weight:600}
.gr-n{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;padding:4px;word-break:keep-all}.gr-n i{font-style:normal;font-size:12px;line-height:1.3}.gr-n b{font-size:15px;line-height:1.25;margin:3px 0;overflow-wrap:anywhere}
.sm-live{display:flex;flex-direction:column}.lv{flex:1;display:grid;grid-auto-rows:minmax(0,1fr);grid-gap:14px;max-height:620px;padding:4px 0 8px}
.sm-s .lv button{display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--b1);border-radius:26px;box-shadow:0 3px 16px rgba(12,34,64,.1);text-align:center;min-height:200px;transition:transform .12s}
.lv i svg{width:96px;height:96px}.lv b{font-family:var(--제목,inherit);font-size:28px;line-height:1.2;margin-top:10px}.lv span{font-size:15px;color:#51637D;margin-top:4px}.lv .sm-ago{font-size:13.5px;color:#1565C0}
.sg{display:flex;background:#E3E9F1;border-radius:14px;padding:4px;margin:2px 0 14px}.sm-s .sg button{flex:1;height:44px;border-radius:11px;text-align:center;font-size:16px;font-weight:700;color:#51637D}.sm-s .sg button[aria-pressed=true]{background:#fff;color:#0C2240;box-shadow:0 2px 7px rgba(12,34,64,.14)}
.tl{display:grid;grid-gap:14px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}.sm-s .tc{height:27vh;min-height:186px;max-height:270px;border-radius:22px;box-shadow:0 5px 18px rgba(12,34,64,.16)}.tc .lk-t{bottom:16px}.tc .lk-t b{font-size:22px}.tc .lk-t span{font-size:15px;margin-top:5px}
.sm-veil{position:absolute;top:0;right:0;bottom:0;left:0;z-index:19;background:rgba(4,10,22,.55);opacity:0;visibility:hidden;transition:opacity .28s,visibility 0s .28s}.sm-veil.on{opacity:1;visibility:visible;transition:opacity .28s}
.sm-sheet{position:absolute;left:0;right:0;bottom:0;z-index:20;max-height:84%;display:flex;flex-direction:column;background:#fff;color:#0C2240;border-radius:24px 24px 0 0;transform:translate3d(0,102%,0);visibility:hidden;transition:transform .3s cubic-bezier(.22,.8,.26,1),visibility 0s .3s;outline:0;max-width:640px;margin:0 auto}
.sm-sheet.on{transform:translate3d(0,0,0);visibility:visible;transition:transform .3s cubic-bezier(.22,.8,.26,1)}.sm-sheet.drag{transition:none}
.sh-h{flex:none;position:relative;height:44px;touch-action:none}.sh-h i{position:absolute;left:50%;top:9px;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:#C8D5E5}.sm-sheet .sh-h button{position:absolute;right:6px;top:2px;width:46px;height:46px;display:flex;align-items:center;justify-content:center;color:#51637D}.sh-h svg{width:22px;height:22px}
.sh-c{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:0 18px calc(22px + env(safe-area-inset-bottom));word-break:keep-all;overflow-wrap:anywhere}
.sm-sheet h2{font-size:23px;line-height:1.25;display:flex;align-items:center;padding-right:34px}.sm-sheet h2::before,.sm-sheet h2::after,.sm-s h1::before,.sm-s h1::after,.sm-bar h1::before,.sm-bar h1::after{display:none!important}.sm-sheet h2 .plg{flex:none;margin-right:10px}
.sh-s{margin:6px 0 0;font-size:15px;line-height:1.45;color:#51637D}.sh-s strong{color:#0C2240;font-size:18px}
.sh-b{display:flex;flex-wrap:wrap;margin:14px -4px 2px}.sh-b>*,.sm-sheet .sh-b button.pg{flex:1 1 40%;margin:0 4px 8px}.sh-b>a,.sm-sheet .sh-b button.pg{display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:14px;font-size:16.5px;font-weight:800;text-decoration:none;text-align:center}
.sh-b .go{background:#1565C0;color:#fff;border:0}.sh-b .go small{font-size:12.5px;font-weight:600;margin-left:7px;opacity:.9}.sh-b .rm{background:#FFE600;color:#1A1A1A}.sm-sheet .sh-b button.pg{background:#EAF2FE;color:#0C2240}
.sm-sheet .sh-b .store-row{display:block;flex:1 1 100%;margin:0 4px 8px}.sh-b .store-one>b{display:none}.sh-b .store-one>a.btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;border-radius:14px;border:0;background:#1565C0;color:#fff;font-size:16px;font-weight:800;text-decoration:none;box-shadow:none}
.sh-g{border-top:1px solid #E3E9F1;margin-top:10px;padding-top:11px}.sh-g>b{display:block;font-size:17px;line-height:1.35}.sm-sheet dl{display:grid;grid-template-columns:auto minmax(0,1fr);grid-gap:5px 14px;margin:7px 0 0;font-size:16px;line-height:1.45}.sm-sheet dt{color:#51637D;font-size:14.5px;line-height:1.6;white-space:nowrap}.sm-sheet dd{margin:0;font-weight:600}.sm-sheet dd small{font-weight:600;color:#51637D}.sm-sheet em{font-style:normal;color:#1565C0;font-weight:800;white-space:nowrap}
.sh-r{display:flex;margin-top:7px;font-size:15.5px;line-height:1.4}.sh-r>b{flex:none;width:58px;color:#1565C0}.sh-r span{min-width:0}.sh-r strong{white-space:nowrap}.sh-r small{display:block;color:#51637D;font-size:13.5px}.sm-sheet hr{border:0;border-top:8px solid #F0F4F9;margin:20px -18px}.sm-sheet .sh-p{display:block;width:auto;height:auto;max-width:100%;max-height:60vh;margin:12px auto 0;border-radius:12px}
@media (min-width:600px){.sm-home,.sm-live,.sm-tour,.sm-grid{padding-left:max(20px,calc((100% - 960px)/2));padding-right:max(20px,calc((100% - 960px)/2))}.lv{grid-template-columns:1fr 1fr;max-height:360px}.sm-tiles{grid-template-columns:repeat(3,minmax(0,1fr));max-height:260px}.sm-tiles button:first-child:nth-last-child(odd){grid-column:auto}.lk-t b{font-size:34px}}
@media (max-height:680px){.sm-ban .lk-t{bottom:26px}.sm-ban .lk-t b{font-size:21px}.sm-h{height:50px}.sm-tiles{margin-top:12px;grid-gap:10px;grid-auto-rows:minmax(116px,1fr)}.sm-tiles i svg{width:60px;height:60px}.sm-tiles b{font-size:18px;margin-top:6px}.sm-f{padding-top:6px}.lk-t b{font-size:23px}.lk-t span{font-size:15px;margin-top:5px}.lk-t small{font-size:13px}.nc{padding:14px 15px 12px}.nc-k{margin:8px 0 2px}.nc li{padding:6px 0;font-size:14px}.nc li b{font-size:17px}.lv i svg{width:78px;height:78px}}
@media (prefers-reduced-motion:reduce){.sm-sheet,.sm-veil,.sm-sheet.on,.sm-veil.on,.sm-s button{transition:none!important}}`;
  document.head.appendChild(css);
  OH.reg('simple', {
    get tab() { return on() ? [{ id: 'posters', label: '당일 포스터', solo: true, view: () => '' }, { id: 'tour', label: '국내 대회', solo: true, view: () => '' }] : []; },
    pipes: { screen(tab) {
      if (!on()) return tab; settle(); keep(); const id = cur();
      if (id !== 'list') return Object.assign({}, tab, { solo: true, view: () => '' });
      if (S.tab === 'over') return Object.assign({}, tab, { view: liveView });
      return hostPg() || S.pub ? tab : Object.assign({}, tab, { view: () => bar(tab.label) + tab.view() });
    } },
    act, after, kit: { on, calm, bar, okPic, posterInfo },
    snap: () => on() ? (v || g || d ? [v, g ? 1 : 0, d] : 0) : undefined,
    restore: x => { x = Array.isArray(x) ? x : ['', 0, '']; v = x[0] || ''; g = !!x[1]; d = x[2] || ''; lastTab = S.tab; },
    test: { items, tours, nets, get list() { return ITEMS; }, get state() { return { v, g, d, seg, id: cur() }; }, back },
  });
})();
