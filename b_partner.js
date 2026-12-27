



(function () {
  'use strict';
  const OH = window.OH; if (!OH) return;
  const B = OH.base, H = OH.h, esc = H.esc, KEY = '매장소식', HOUR = 3600000;
  const IS = () => !!(window.OHA && window.OHA.open) && OH.ON('partner');
  const ORIG = OH.D.대회.slice(), OFF = OH.D.휴무.slice();
  const RW = t => H.raw ? H.raw(t) : t, nm = s => { const v = H.cleanName ? H.cleanName(s) : s; return window.NOW ? window.NOW.plain(v) : v; };
  const keyOf = t => [t.펍, t.날짜, t.시작 || '', RW(t).이름 || ''].join('|');
  const norm = s => String(s || '').replace(/\s/g, '').toLowerCase();
  const txt = (v, n) => v == null ? '' : String(v).slice(0, n || 60);
  const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s || ''), isHM = s => /^\d\d:\d\d$/.test(s || '');
  const arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const at = ms => { const d = new Date(ms); return d.getHours() + '시 ' + d.getMinutes() + '분'; };


  const photo = s => (/^front\/[^<>"'\\?#]+$/.test(s || '') || /^https:\/\/overlayhunter\.kr\/p\/\d{4}-\d\d-\d\d\/\d{1,3}\.(?:jpe?g|png|webp)(?:\?v=\d{1,12})?$/.test(s || '')) && !String(s).includes('..') ? s : '';
  const tmpPic = s => /^\/api\/pic\/[\w-]{24}$/.test(s || '') ? s : '';
  const endOf = s => { const v = txt(s, 100), r = window.NOW ? window.NOW.plain(v) : v; return r === v ? v || null : r === '토너먼트' ? null : r || null; };
  function tidy(pid, x) {
    if (!x || !/^o[a-z0-9]{8,24}$/.test(x.id || '') || !isDay(x.날짜) || !txt(x.이름).trim()) return null;
    const t = { 펍: pid, 날짜: x.날짜, 이름: txt(x.이름, 100), 시작: isHM(x.시작) ? x.시작 : null, 레지마감: endOf(x.레지마감), 참가비: txt(x.참가비, 120) || null, 보장: txt(x.보장, 100) || null,
      사진: photo(x.사진) || null, 반복: null, 본날: x.날짜, id: x.id, 출처: '매장', 바뀜: +x.바뀜 || 0 };
    const pic = tmpPic(x.임시사진); if (pic) { t.임시사진 = pic; if (!t.사진) t.사진 = pic; } if (/^[0-9a-f]{8}$/.test(x.원사진 || '')) t.원사진 = x.원사진; if (+x.원그림) t.원그림 = 1;
    if (isHM(x.처음시작) && x.처음시작 !== t.시작) t.처음시작 = x.처음시작;
    const g = arr(x.구조).filter(r => r && +r.부터 && +r.까지 && +r.분).slice(0, 20).map(r => ({ 부터: +r.부터, 까지: +r.까지, 분: +r.분 })); if (g.length) t.구조 = g;
    t.대신 = arr(x.대신).map(k => txt(k, 200)).slice(0, 10); if (+x.취소) t.취소 = +x.취소;
    return t;
  }
  const tidyPlace = (pid, p) => ({ tours: arr(p.tours).map(x => tidy(pid, x)).filter(Boolean),
    gone: arr(p.gone).filter(g => g && typeof g.k === 'string').map(g => ({ k: g.k.slice(0, 200), 이름: txt(g.이름, 100), 시작: txt(g.시작, 5), 지움: !!g.지움, 바뀜: +g.바뀜 || 0 })), rest: arr(p.rest).filter(isDay) });


  let data = {}, MINE = {}, cut = {}, live = [], last = '', got = 0;
  { const s = OH.store.obj(KEY); if (s.d && Date.now() - s.got < 48 * HOUR) { data = obj(s.d); got = +s.got || 0; last = JSON.stringify(data); } }
  function covers(o, t) {
    return o.대신.includes(keyOf(t)) || o.날짜 === t.날짜 && norm(o.이름) === norm(RW(t).이름) &&
      ((o.시작 || '') === (t.시작 || '') || ORIG.filter(x => x.펍 === t.펍 && x.날짜 === t.날짜 && norm(RW(x).이름) === norm(RW(t).이름)).length === 1);
  }

  const code = s => { let h = 2166136261; for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };

  const NEW = {}; let want = (/[?&]pub=(n[0-9a-f]{5,6})(?=&|$)/.exec(location.search) || [])[1] || '';
  if (want) addEventListener('click', () => { want = ''; }, { capture: true, once: true });
  function shops(src) {
    const on = Object.keys(src).filter(id => /^n[0-9a-f]{5,6}$/.test(id) && txt(obj(src[id]).name, 40).trim() && (NEW[id] || !B.pubById[id]));
    on.forEach(id => { const p = NEW[id] || (NEW[id] = B.pubById[id] = { id, 이름: '', 등급: '가맹', 지역: '', 주소: '', 좌표: null, 역: null }); p.이름 = txt(src[id].name, 40).trim(); p.지역 = txt(src[id].area, 40); });
    [OH.D.펍, B.pubs].forEach(a => { for (let i = a.length - 1; i >= 0; i--) if (NEW[a[i].id] && !on.includes(a[i].id)) a.splice(i, 1); on.forEach(id => { if (!a.includes(NEW[id])) a.push(NEW[id]); }); });
    if (want && on.includes(want)) { if (!OH.S.pub) { OH.S.tab = 'pubs'; OH.S.pub = want; } want = ''; }
  }

  const FRONT = (OH.D.앞포스터 || []).slice();
  function hostPics(src) {
    const add = [], seen = new Set(FRONT.map(x => x.사진));
    Object.keys(src).forEach(id => { const h = obj(src[id]), who = txt(h.name, 40); arr(h.banners).forEach(b => {
      const pic = b && (photo(b.그림) || tmpPic(b.그림)); if (!pic || !who || seen.has(pic)) return;
      const s = isDay(b.시작) ? b.시작 : OH.TODAY, e = isDay(b.끝) ? b.끝 : s > OH.TODAY ? s : OH.TODAY;
      seen.add(pic); add.push({ 이름: txt(b.이름, 40) || who, 사진: pic, 시작: s, 끝: e, 곳: who, 글: '' }); }); });
    OH.D.앞포스터 = FRONT.concat(add);
  }


  function pair(own, mine) {
    own.forEach((t, i) => {
      if (norm(t.이름) !== '토너먼트' || !t.시작 || t.대신.length) return; const a = mine.filter(x => x.날짜 === t.날짜 && x.시작 === t.시작), k = a.length === 1 && keyOf(a[0]);
      if (k && !own.some(o => o.대신.includes(k))) own[i] = Object.assign({}, t, { 이름: a[0].이름, 대신: [k] });
    });
    return own;
  }
  let mixed = false;
  function merge() {
    mixed = true;
    const P = {}, src = obj(data.places); cut = {}; shops(src); hostPics(obj(data.hosts));
    Object.keys(src).forEach(id => { if (B.pubById[id]) P[id] = tidyPlace(id, obj(src[id])); });
    Object.keys(MINE).forEach(id => { if (B.pubById[id]) P[id] = MINE[id]; });
    const base = ORIG.filter(t => !P[t.펍]), add = [], off = [];
    for (const id in P) {
      const p = P[id], rest = new Set(p.rest), seen = new Set(), gone = new Map(p.gone.map(g => [g.k, g]));
      const mine = ORIG.filter(t => t.펍 === id), own = pair(p.tours.filter(t => !seen.has(t.id) && seen.add(t.id)), mine), c = [];
      const say = (이름, 시작, 날짜) => { if (날짜 === OH.TODAY && !rest.has(날짜) && !c.some(x => norm(x.이름) === norm(이름) && x.시작 === 시작)) c.push({ 이름, 시작 }); };
      mine.forEach(t => {
        const g = gone.get(keyOf(t));
        if (g) { if (!g.지움 && !own.some(o => !o.취소 && covers(o, t))) say(t.이름, t.시작 || '', t.날짜); return; }
        if (rest.has(t.날짜) || own.some(o => o.id === t.id || covers(o, t))) return;
        add.push(t);
      });
      own.forEach(t => {
        if (t.취소) return say(t.이름, t.시작 || '', t.날짜); if (rest.has(t.날짜)) return;
        const o = RW(mine.find(x => covers(t, x))), n = Object.assign({}, t);
        if (o) {
          ['자격', '함께', '이벤트'].forEach(k => { if (o[k] != null) n[k] = o[k]; });
          if (norm(o.참가비) === norm(t.참가비) && o.조건) n.조건 = o.조건; if (norm(o.보장) === norm(t.보장) && o.GTD단위) n.GTD단위 = o.GTD단위;
          if (!n.구조 && o.레벨) n.레벨 = o.레벨;
        }
        if (n.원사진) { const w = !n.사진 && (mine.find(x => x.사진 && code(x.사진.split('?')[0]) === n.원사진) || mine.find(x => x.사진 && covers(t, x) && (x.시작 || '') === (t.시작 || ''))); if (w) n.사진 = w.사진; delete n.원사진; }
        if (n.원그림) { const w = !n.사진 && mine.find(x => x.사진 && covers(t, x) && (x.시작 || '') === (t.시작 || '')); if (w) n.사진 = w.사진; delete n.원그림; }
        add.push(n);
      });
      p.rest.forEach(d => off.push({ 펍: id, 종류: '임시', 날짜: d })); if (c.length) cut[id] = c;
    }
    OH.D.대회 = base.concat(add); OH.D.휴무 = OFF.concat(off);
    live = arr(data.live).filter(x => x && B.pubById[x.펍] && isDay(x.날짜));
  }


  function now(t) {
    if (!t || t.날짜 !== OH.TODAY || !live.length) return null; const x = pick(OH.pipe('liveLines', live).filter(x => !(x.까지 && x.까지 <= Date.now())), t);
    return x && Date.now() - x.바뀜 < 3 * HOUR ? x : null;
  }

  function pick(a, t) {
    const day = t.원날짜 || t.날짜, own = (x, t) => x.id === t.id || x.k === keyOf(t) || arr(t.대신).includes(x.k); a = a.filter(x => x.펍 === t.펍 && x.날짜 === day); if (!a.length) return null;
    return a.find(x => x.id === t.id) || a.find(x => own(x, t)) || a.find(x => x.시작 && x.시작 === t.시작 && !B.toursOf(t.펍, t.날짜).some(o => o.id !== t.id && (o.시작 === t.시작 || own(x, o)))) || null;
  }

  function ended(v, t) {
    if (v || !t || !live.length) return v; const x = pick(live, t); return !!x && (x.끝 === true || !t.함께 && !!(window.NOW && window.NOW.done) && window.NOW.done(x, Date.now()));
  }
  const pressed = t => { const d = OH.ON('desk') && OH.BLOCKS.desk; return !!(d && d.test && d.test.has && d.test.has(t.id)); };
  const show = t => pressed(t) ? null : now(t), num = v => v == null || isNaN(+v) ? null : Math.max(0, Math.round(+v));
  function words(x) {
    if (x.끝) return '종료'; const e = num(x.엔), n = num(x.남), lv = num(x.레벨), going = x.멈춤 || !x.다음 || x.다음 > Date.now();
    return [lv && going ? lv + '레벨' : '', e ? '엔트리 ' + e : '', n != null && e ? '남은 ' + n + '명' : ''].filter(Boolean).map(s => s.replace(/ /g, '\u00a0')).join('\u00a0· ');
  }
  const old = x => Date.now() - x.바뀜 > HOUR / 2 ? ' pt-old' : '';
  const moved = t => t.처음시작 ? `<span class="tag pt-tag pt-mv">시작 바뀜 · 처음 ${esc(t.처음시작)}</span> ` : '';
  const tourBadge = t => { const x = show(t), w = x && !x.끝 && words(x); return (w ? `<span class="tag live pt-tag${old(x)}">${esc(w)}</span> ` : '') + moved(t); };
  const chipLine = t => { const x = show(t), w = x && !x.끝 && words(x); return w ? `<em class="pt-chip${old(x)}">${esc(w)}</em>` : ''; };
  const popLine = t => { const x = show(t), w = x && words(x); return (w ? `<p class="pt-pop${old(x)}"><b>${esc(w)}</b><small>${at(x.바뀜)}에 바뀜 · 매장이 직접 누른 숫자</small></p>` : '') + (t.출처 === '매장' ? moved(t) + `${!t.사진 && t.임시사진 ? `<img class="pt-img" src="${esc(t.임시사진)}" alt="${esc(nm(t.이름))} 포스터" loading="lazy">` : ''}${t.바뀜 ? `<p class="pt-by">매장이 직접 올린 내용 · ${at(t.바뀜)}에 바뀜</p>` : ''}` : ''); };
  function boardPics() {
    const ts = B.toursOf(null, OH.TODAY).map(t => [t, show(t)]).filter(a => a[1] && words(a[1])); if (!ts.length) return '';
    const fin = ts.filter(a => ended(false, a[0])), run = ts.filter(a => !fin.includes(a)), box = (h, l) => !l.length ? '' : `<h2>${h} <small>${l.length}개</small></h2>` + l.map(([t, x]) => `<div class="trow"><div class="n"><span><b>${H.pubLink(t.펍)}</b></span><span class="sub">${esc(t.시작 || '')} ${esc(nm(t.이름) || '대회')}</span><span class="pt-now${old(x)}">${esc(words(x))}</span><span class="sub">${at(x.바뀜)}에 바뀜</span></div></div>`).join('');
    return box('매장이 직접 누르는 숫자', run) + box('종료', fin);
  }
  const cutLine = (id, pub) => (cut[id] || []).map(c => `<div class="st pt-cut"><span class="tag off">오늘 취소됨</span> ${pub ? esc(B.pubById[id].이름) + ' · ' : ''}${esc(c.시작)} ${esc(nm(c.이름))}</div>`).join('');
  function todayMine() {
    const pics = window.OHHOSTS && window.OHHOSTS.posterHtml ? window.OHHOSTS.posterHtml() : ''; const ids = Object.keys(cut); if (!ids.length) return pics; const a = ids.map(id => cutLine(id, true));
    return a.slice(0, 3).join('') + (a.length > 3 ? `<details class="pt-more"><summary>취소된 곳 ${a.length - 3}곳 더 보기</summary>${a.slice(3).join('')}</details>` : '') + pics;
  }
  function pubPosters(p) {
    const m = new Map(); B.toursOf(p.id, OH.TODAY).filter(t => t.출처 === '매장' && /^\/api\/pic\/[\w-]{24}$/.test(t.사진 || '')).sort((a, b) => String(a.시작).localeCompare(String(b.시작))).forEach(t => m.set(t.사진, (m.get(t.사진) || []).concat(t)));
    const a = [...m].slice(0, 2); if (!a.length) return '';
    return '<h2>오늘 포스터</h2>' + a.map(([u, ts]) => `<a href="${esc(u)}" target="_blank" rel="noopener"><img class="pt-img" src="${esc(u)}" alt="${esc(ts[0].시작 || '')} ${esc(nm(ts[0].이름) || '대회')} 포스터" loading="lazy"></a><p class="pt-by">${esc(ts.map(t => (t.시작 || '') + ' ' + (nm(t.이름) || '대회')).join(' · '))}</p>`).join('');
  }

  const shut = x => !!x.마감 || x.마감때 != null && x.마감때 <= Date.now(); let regs = [], regsOf = null, regsAt = 0;
  function regLine(t) {
    if (!t || !live.length || pressed(t)) return null; const T = Date.now();
    if (regsOf !== live || !(T >= regsAt && T - regsAt < 500)) { regsOf = live; regsAt = T; regs = OH.pipe('liveLines', live).filter(x => x.까지 ? x.까지 > T : T - x.바뀜 < 3 * HOUR); }
    return pick(regs, t) || pick(live.filter(shut), t);
  }

  function shopReg(v, t) {
    if (v || !t) return v; const x = regLine(t); if (!x) return v; if (x.끝 || shut(x)) return 'shut'; if (!x.시작함) return v; if (x.열림 || x.마감때 != null) return 'open';
    const lv = x.쉼 && x.뒤 ? x.뒤[1] : x.레벨, to = x.마감lv || (window.NOW && window.NOW.regLevel ? window.NOW.regLevel(H.raw(t)) : null); return !lv || !to ? 'on' : lv <= to ? 'open' : 'shut';
  }
  let inside = false;
  function closeMin(v, t) {
    if (v != null || inside) return v; const fin = ended(false, t), x = fin ? pick(live, t) : regLine(t), off = !!x && (fin || shut(x)); if (!x || !off && x.마감때 == null) return v;
    const m = Math.floor(((x.마감때 || x.바뀜) - new Date(t.날짜 + 'T00:00:00').getTime()) / 6e4);
    inside = true; let o = null; try { o = H.closeMin(t); } finally { inside = false; } return o == null ? m : off ? Math.min(o, m) : v;
  }


  let timer = 0, busy = false, once = false, tries = 0;
  const board = () => !document.hidden && (!!OH.S.pub || OH.S.tab === 'live' || OH.S.tab === 'over'), seen = () => !document.hidden && (board() || OH.S.tab === 'today' || OH.S.tab === 'cal' || OH.S.tab === 'pubs');
  const every = () => { const p = (window.OHSW || {}).poll || {}; return p.partner == null ? board() ? 120 : 600 : Math.max(0, +p.partner || 0); };
  const typing = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#list,#detail')); };
  function redraw() {
    if (typing()) { setTimeout(redraw, 3000); return; }
    const L = document.getElementById('list'), a = L ? L.scrollTop : 0, y = window.scrollY; OH.render(); if (L) L.scrollTop = a; if (window.scrollY !== y) window.scrollTo(0, y);
  }
  async function get() {
    if (busy) return; busy = true; once = true; got = Date.now();
    const c = new AbortController(), k = setTimeout(() => c.abort(), 10000);
    try {
      const r = await fetch('/partner_live.json', { signal: c.signal }), j = r.ok ? await r.json() : null; if (!j || j.v !== 1) throw 0;
      const s = JSON.stringify(j); tries = 0;
      if (s !== last) { last = s; data = j; OH.store.set(KEY, { got, d: j }); merge(); dispatchEvent(new CustomEvent('ohpartner', { detail: j })); if (OH.S.tab !== 'store') redraw(); }
    } catch (e) { tries++; } finally { clearTimeout(k); busy = false; plan(); }
  }
  function plan() {
    clearTimeout(timer); timer = 0; if (!window.OHSW || !IS()) return; const e = every();
    if (!e) { if (!once && board()) get(); return; }
    if (!seen()) return; const age = Date.now() - got; if (!once && !(age >= 0 && age < 60e3)) { get(); return; }
    timer = setTimeout(() => { if (seen()) get(); }, Math.max(1000, got + e * 1000 * Math.min(8, 2 ** Math.min(3, tries)) - Date.now()));
  }
  addEventListener('ohsw', () => { if (IS()) { if (!mixed) { merge(); redraw(); } } else if (mixed) { back(); redraw(); } plan(); });
  document.addEventListener('visibilitychange', plan);
  function back() { if (!mixed) return; mixed = false; OH.D.대회 = ORIG.slice(); OH.D.휴무 = OFF.slice(); cut = {}; live = []; shops({}); hostPics({}); }

  const css = document.createElement('style');
  css.textContent = `.ohead .l1.ptl{flex-wrap:wrap}.ohead .l1.ptl b{-webkit-line-clamp:none}.ohead .l1.ptl .tag{white-space:normal;max-width:100%}.pt-old{opacity:.5}.pt-mv{background:#fff3cd;color:#5b4300}.pt-chip{display:block;font-style:normal;font-size:12px;font-weight:800;line-height:1.3}
    .pt-pop{margin:10px 0;padding:10px 12px;border-radius:10px;background:rgba(255,210,63,.18)}.pt-pop b{display:block;font-size:18px}.pt-pop small,.pt-by{font-size:13px;opacity:.8}.pt-by{margin:6px 0}
    .pt-img{display:block;width:100%;height:auto;max-height:75vh;object-fit:contain;border-radius:10px;margin:10px 0}.pt-now{font-weight:900;font-size:16px}
    .pt-cut{margin:6px 0;overflow-wrap:anywhere}.pt-more summary{min-height:44px;display:flex;align-items:center;cursor:pointer}`;
  document.head.append(css);

  OH.reg('partner', {
    slots: { tourBadge, chipLine, popLine, boardPics, todayMine, pubMark: p => cut[p.id] ? '<span class="tag off">오늘 취소 있음</span>' : '', cardExtra: p => cutLine(p.id), pubDetail: p => cutLine(p.id), pubPoster: pubPosters },
    pipes: { closeMin, ended, shopReg }, after: plan, stop: () => { clearTimeout(timer); timer = 0; back(); },

    mine(id, p) { if (p) MINE[id] = tidyPlace(id, p); else delete MINE[id]; merge(); },
    orig: () => ORIG, keyOf, covers: (o, t) => covers(pair([Object.assign({ 대신: [] }, o)], ORIG.filter(x => x.펍 === t.펍))[0], t), now, data: () => IS() ? data : {}, test: { merge, plan, get, every, words }
  });
  if (IS()) merge();
})();
