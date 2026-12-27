




(function () {
  "use strict";
  const OH = window.OH; if (!OH || !OH.SEAT.shop) return;
  const { esc, won, startMin, byTime, md, addDay } = OH.h, B = OH.base, M = 60000;
  const two = n => String(n).padStart(2, '0'), hm = ms => { const d = new Date(ms); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' + two(Math.floor(s / 60) % 60) : two(Math.floor(s / 60))) + ':' + two(s % 60); };
  const dur = ms => { const m = Math.max(1, Math.ceil(ms / M)); return m >= 60 ? Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + m % 60 + '분' : '') : m + '분'; };
  const chip = v => v >= 1e6 ? (Math.round(v / 1e3) / 10).toLocaleString('ko-KR') + '만' : Math.round(v).toLocaleString('ko-KR');
  const KEEP = ['adj', 'pause', 'posted', '상', '더칩', '마감', '연장', '끝', '손', '원', '칸', '닫음', '본'];
  const clk = () => Date.now() + (+OH.gap || 0);

  const real = v => typeof v === 'number' && isFinite(v), key1 = v => (typeof v === 'string' || real(v)) && /^[A-Za-z0-9_-]{1,40}$/.test(v), word = v => typeof v === 'string' ? v.slice(0, 300) : real(v) ? v : null, way = v => /^(auto|semi|hand)$/.test(v) && typeof v === 'string' ? v : '';
  const evs = a => (Array.isArray(a) ? a : []).filter(e => e && typeof e === 'object' && key1(e.i) && ['바', '리', '애', '첫', '권', '탈', '남='].includes(e.k) && real(e.n) && real(e.t) && (e.u == null || key1(e.u)));
  const FIT = { posted: v => { const o = {}; if (v && typeof v === 'object') Object.keys(v).forEach(k => { if (key1(k) && real(v[k])) o[k] = v[k]; }); return o; }, 상: word, 더칩: word, 원: v => v && typeof v === 'object' ? v : null, 본: v => typeof v === 'string' && /^(R?(go|end|i\d{1,4}))?$/.test(v) ? v : '' };
  const fit = (k, v) => v == null ? v : FIT[k] ? FIT[k](v) : real(v) ? v : null;
  const fitSt = s => { s.ev = evs(s.ev); if (s.del != null) s.del = (Array.isArray(s.del) ? s.del : []).filter(key1); if (!real(s.at)) delete s.at; Object.keys(s).forEach(k => { if (KEEP.includes(k)) s[k] = fit(k, s[k]); }); if (!s.posted) s.posted = {}; return s; };
  const obj1 = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  const fitUse = U => { U = Object.assign({}, U); U.mode = way(U.mode); const p = {}; Object.keys(obj1(U.p) || {}).forEach(k => { if (obj1(U.p[k])) p[k] = Object.assign({}, U.p[k], { mode: way(U.p[k].mode) || undefined }); }); U.p = p; U.on = obj1(U.on) || {}; return U; };
  const read = () => { const o = OH.store.obj('리모컨'); Object.keys(o).forEach(id => { const s = o[id]; if (!s || typeof s !== 'object') delete o[id]; else if (Array.isArray(s.ev)) fitSt(s); }); return o; };
  let all = read(), conf = OH.store.obj('리모컨_설정'), who = OH.store.get('리모컨_나', 'boss');
  let gone = OH.store.obj('리모컨_고름'), dev = OH.store.get('리모컨_기기', ''), nick = OH.store.get('리모컨_이름', '');
  if (!dev) { dev = Math.random().toString(36).slice(2, 7); OH.store.set('리모컨_기기', dev); }
  const sel = {}; Object.keys(gone).forEach(k => { if (gone[k] && gone[k].d === OH.TODAY) sel[k] = gone[k].id; });
  const hold = (pid, id) => { sel[pid] = id; gone = OH.store.obj('리모컨_고름'); gone[pid] = { id, d: OH.TODAY }; OH.store.set('리모컨_고름', gone); };
  let ask = null, sheet = '', said = '', warn = null, tv = false, timer = null, need = 0, nextAsk = false, nextSaid = '';


  const ROLES = { boss: ['사장님', '모두 할 수 있습니다'], sub: ['직원', '올리기부터 끝내기까지 모두 할 수 있습니다'], staff: ['숫자만', '바인 숫자와 시계만'] };
  if (!ROLES[who]) who = 'boss';

  const fixed = () => { const r = OH.pipe('deskRole', ''); return ROLES[r] ? r : ''; }, role = () => fixed() || who;
  const can = w => { const r = role(); return r === 'boss' || (r === 'sub' ? w !== 'money' : w === 'count'); };


  const DEF = { every: 3, on: { start: true, lv: true, reg30: true, reg: true, final: true }, 방: '', 칩: '', 리칩: '', 바인: '', 리값: '',
    얼리칩: { on: false, 칩: '', lv: '' }, 얼리할인: { on: false, 원: '', lv: '' }, 첫방문: { on: false, 원: '' }, 애드온: { on: false, 원: '', 칩: '', lv: '' }, 이용권: { on: false }, 손님: { on: true, 부터: '' }, 제한: { on: false, 회: '' }, 한줄: { on: false, 글: '' }, 쓰기: { 리: true, 남: true, 상: true }, 방식: 'semi', 손때: 0 };
  const cf = pid => { const c = conf[pid] && typeof conf[pid] === 'object' ? conf[pid] : {}, o = Object.assign({}, DEF, c); ['on', '얼리칩', '얼리할인', '첫방문', '애드온', '이용권', '손님', '제한', '한줄', '쓰기'].forEach(k => { o[k] = Object.assign({}, DEF[k], obj1(c[k])); }); o.방식 = way(o.방식) || 'semi'; return o; };
  const setCf = (pid, path, v) => { const c = cf(pid), [a, b] = path.split('.'); if (b) c[a][b] = v; else c[a] = v; conf[pid] = c; OH.store.set('리모컨_설정', conf); };



  const UKEY = '매장_현황판';
  const pkey = t => String(t.이름 || '').replace(/\s/g, '') + '|' + (t.시작 || '');
  const uses = () => OH.store.obj(UKEY);
  const FLAG = { '애드온.on': '애', '얼리칩.on': '얼', '얼리할인.on': '할' }, CHIP = { '애드온.칩': '애칩', '얼리칩.칩': '얼칩' };
  function cft(t) {
    const k = cf(t.펍), U = uses()[t.펍]; if (!U) return k;
    const r = (U.p || {})[pkey(t)] || {}, has = (o, x) => o && o[x] != null;
    const flag = (x, base) => has(r.on, x) ? !!r.on[x] : has(U.on, x) ? !!U.on[x] : has(r.auto, x) ? !!r.auto[x] : base;
    k.방식 = way(r.mode) || way(U.mode) || k.방식; k.손때 = r.손때 || U.손때 || k.손때;
    k.쓰기 = { 리: flag('리', k.쓰기.리), 남: flag('남', k.쓰기.남) && k.방식 !== 'auto', 상: flag('상', k.쓰기.상) };
    k.애드온.on = flag('애', k.애드온.on); k.얼리칩.on = flag('얼', k.얼리칩.on); k.얼리할인.on = flag('할', k.얼리할인.on);
    if (r.애칩) k.애드온.칩 = String(r.애칩); if (r.얼칩) k.얼리칩.칩 = String(r.얼칩);
    return k;
  }

  function setFor(t, path, v) {
    const a = uses(), U = t && a[t.펍], x = FLAG[path], y = CHIP[path]; if (!U) return false;
    const key = pkey(t), r = (U.p || {})[key];
    if (x && (r || (U.on && U.on[x] != null))) { const n = r || {}; n.on = Object.assign({}, n.on, { [x]: !!v }); U.p = Object.assign({}, U.p, { [key]: n }); OH.store.set(UKEY, a); return true; }
    if (y && r && r[y]) { r[y] = String(v).replace(/[^\d]/g, ''); OH.store.set(UKEY, a); return true; }
    return false;
  }
  function copyUse(from, to) {
    const a = uses(), U = from.펍 === to.펍 && a[from.펍], r = U && U.p && U.p[pkey(from)]; if (!r || U.p[pkey(to)]) return;
    U.p[pkey(to)] = JSON.parse(JSON.stringify(r)); OH.store.set(UKEY, a);
  }


  const face0 = {}, form = s => JSON.stringify(KEEP.map(k => s[k] || 0));
  const st = id => { let s = all[id]; if (!(s && typeof s === 'object' && Array.isArray(s.ev))) s = all[id] = { ev: [], adj: 0, pause: null, posted: {} }; if (face0[id] == null) face0[id] = form(s); return s; };
  const mix = (s, o) => { const del = new Set((s.del || []).concat(o.del || [])), have = new Set(s.ev.map(e => e.i)); s.ev = s.ev.concat((o.ev || []).filter(e => !have.has(e.i))).filter(e => !del.has(e.i)).sort((a, b) => a.t - b.t); if (del.size) s.del = [...del]; };
  function save(id, touch) {
    const now = read(), o = now[id], s = st(id), f = form(s);
    if (touch || f !== face0[id]) { s.at = clk(); face0[id] = f; }
    if (o && Array.isArray(o.ev)) { mix(s, o); s.posted = Object.assign({}, o.posted, s.posted); }
    now[id] = s; all = now; OH.store.set('리모컨', all); OH.pipe('deskSaved', null, id);
  }

  function pack(t) { const s = st(t.id), r = { ev: s.ev, del: s.del || [], at: s.at || 0 }; if (s.at) { KEEP.forEach(k => { if (s[k] != null) r[k] = s[k]; }); if (conf[t.펍]) r.설정 = cf(t.펍); const U = uses()[t.펍]; if (U) r.세팅 = U; } if (!(OH.D.대회 || []).some(x => x.id === t.id)) r.대회 = RW(t); return r; }
  const sign = s => JSON.stringify([s.ev.map(e => [e.i, e.t]), s.at || 0]);
  function pull(id, now) { const s = all[id]; if (!s || !now || !(s.at > now)) return; s.at = now; const o = read(); o[id] = s; all = o; OH.store.set('리모컨', o); }
  function take(t, r, now) {
    if (!r || !Array.isArray(r.ev)) return false; r = fitSt(Object.assign({}, r)); const s = st(t.id), b = sign(s), at = new Map(r.ev.map(e => [e.i, e.t]));
    s.ev.forEach(e => { if (at.has(e.i)) e.t = at.get(e.i); }); if (now && s.at > now) s.at = now; mix(s, r);
    if ((r.at || 0) > (s.at || 0)) { KEEP.forEach(k => { if (r[k] != null) s[k] = r[k]; else if (k === 'posted') s.posted = {}; else if (k === 'adj') s.adj = 0; else if (k !== '원') s[k] = null; }); s.at = r.at; if (obj1(r.설정)) { conf[t.펍] = r.설정; OH.store.set('리모컨_설정', conf); } if (obj1(r.세팅)) { const a = uses(); a[t.펍] = fitUse(r.세팅); OH.store.set(UKEY, a); } }
    face0[t.id] = form(s); if (sign(s) === b) return false;
    note(t, s); const o = read(); o[t.id] = s; all = o; OH.store.set('리모컨', all);
    const a = document.activeElement; if (!(a && a.closest && a.closest('#dk') && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) redraw(); paint(); return true;
  }
  const note = (t, s) => { if (s.ev.length) s.제 = { p: t.펍, n: t.이름 || '대회', d: t.날짜, s: t.시작 || '', w: (money(t, count(s), plan(t)) || {}).w || 0 }; };
  const me = () => nick || ROLES[role()][0], uid = () => clk().toString(36) + Math.random().toString(36).slice(2, 6);
  const sum = (s, k, f) => s.ev.reduce((a, e) => a + (e.k === k && (!f || e[f]) ? e.n : 0), 0);
  function count(s) {
    const c = { 바: Math.max(0, sum(s, '바')), 리: Math.max(0, sum(s, '리')), 애: Math.max(0, sum(s, '애')), 얼: Math.max(0, sum(s, '바', '얼')), 할: Math.max(0, sum(s, '바', '할')), 첫: Math.max(0, sum(s, '첫')), 권: Math.max(0, sum(s, '권')) };
    c.엔 = c.바 + c.리;
    let r = null; s.ev.forEach(e => { if (e.k === '남=') r = e.n; else if (r != null && (e.k === '바' || e.k === '리')) r += e.n;
      else if (r != null && e.k === '탈') r -= e.n; });
    c.남 = r == null ? null : Math.max(0, Math.min(r, c.엔)); return c;
  }


  const NUM = v => +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0;

  const RW = t => OH.h.raw(t), TK = a => a.length > 0 && a.every(x => (String(x[1]).match(/\d[\d,.]*\s*\S?/g) || []).every(m => /[장매석]$/.test(m)));
  const feeWon = t => { t = RW(t); const s = String(t.참가비 || ''), a = /(\d+(?:\.\d+)?)\s*만(?!\s*(?:칩|GTD|P))/i.exec(s), b = /(\d{1,3}(?:,\d{3})+)(?![\d,])(?!\s*(?:[A-Za-z]|매장|이용권|칩|포인트))/.exec(s); return +t.바이인원 || (a ? Math.round(+a[1] * 1e4) : b ? NUM(b[1]) : 0); };
  const gtdWon = t => { t = RW(t); const m = /(\d[\d,]*)\s*(만)?\s*GTD/i.exec(String(t.보장 || '')); if (!m || /장|P\b|매|AT/.test(String(t.보장))) return 0; const n = NUM(m[1]); return n >= 1e5 ? n : n <= 2e4 ? n * 1e4 : 0; };
  const over = t => { const O = window.OH_OVER; return O && O.날 === t.날짜 && (O.판 || []).find(g => g.펍.length === 1 && g.펍[0] === t.펍 && Math.abs(NUM(g.보장) * 1e4 - gtdWon(t)) < 1) || null; };
  const eng = t => { t = RW(t); const x = OH.ON('engine') && OH.BLOCKS.engine.test, id = x && x.map[t.펍]; if (!id) return null; if (!window.EN_PUBS) { load(); return null; } const p = window.EN_PUBS.find(p => p.id === id); return p && p.games.find(g => g.start === t.시작 && NUM(g.name) === NUM(/(\d[\d,]*)\s*GTD/i.exec(t.보장 || t.이름 || '') || '')) ? { g: p.games.find(g => g.start === t.시작), E: x.E } : null; };
  function load() { if (need) return; need = 1; const s = document.createElement('script'); s.src = '엔진재료/매장.js'; s.onload = () => { redraw(); if (document.querySelector('.su')) OH.render(); }; document.head.appendChild(s); }
  const own = t => (t.구조 || []).some(x => x && (+x.분 || +x.까지));
  const toMin = (v, a0) => { const r = /(\d{1,2}):(\d\d)/.exec(v || ''); return r && a0 != null ? (+r[1] * 60 + +r[2] - a0 + 1440) % 1440 || null : null; };
  function longer(L, reg, n) {
    for (let k = 0; k < n; k++) { let a = 0, hit = false; for (const q of L) { const b = a + q.ms / M; if (reg < b - 1e-6) { if (q.brk) reg = b; else { reg += q.ms / M; hit = true; break; } } a = b; } if (!hit) break; }
    return reg;
  }
  function plan(t0) {
    const s = st(t0.id), t = s.원 && !own(t0) ? s.원 : t0, o = over(t), n = eng(t); let L = [], reg = null, regLv = null, src = '';
    if ((t.구조 || []).length && OH.ON('live')) {
      const a = OH.BLOCKS.live.test.levels(t); L = a.map((x, i) => x.brk ? { brk: 1, ms: x.ms, after: a[i - 1].lv } : { lv: x.lv, ms: x.ms }); src = '사장님이 넣은 구조';
      reg = toMin(t.레지마감, startMin(t));
    } else if (n) { L = n.E.levels(n.g); src = '포스터'; regLv = n.g.regLv || null; if (regLv) { reg = 0; for (const q of L) { if (q.lv > regLv || (q.brk && q.after === regLv && !n.g.regEnd)) break; reg += q.ms / M; } } }
    else if (t.레벨 && Array.isArray(t.레벨.분) && OH.ON('est')) {
      const m = OH.BLOCKS.est.test.model(t.레벨); src = '포스터'; reg = m.reg; regLv = t.레벨.레지 || null;
      for (let l = 1; l <= 40; l++) { L.push({ lv: l, ms: m.len(l) * M }); const b = m.brk(l); if (b) L.push({ brk: 1, ms: b * M, after: l }); }
    }
    if (o && o.블) L.forEach(x => { const b = x.lv && !x.bb && o.블[x.lv]; if (b) { x.sb = b[0]; x.bb = b[1]; } });
    const mb = t0.블 && t0.블.확인 && t0.블.표;
    if (mb) L.forEach(x => { const b = x.lv && mb[x.lv - 1]; if (b && +b[1]) { x.sb = +b[0]; x.bb = +b[1]; x.an = +b[2] || 0; } });
    if (t !== t0 && String(t0.레지마감 || '') !== String(t.레지마감 || '')) { reg = toMin(t0.레지마감, startMin(t0)); regLv = null; }
    if (reg == null && !L.length) reg = toMin(t0.레지마감, startMin(t0));
    if (+s.마감) { reg = +s.마감; regLv = null; }
    if (reg != null && s.연장 && L.length) { reg = longer(L, reg, s.연장); if (regLv) regLv += s.연장; }
    const c = cft(t), F = o && o.바인 && o.바인[0], R = o && o.바인 && o.바인.length > 1 && o.바인[o.바인.length - 1];
    const same = t === t0 || gtdWon(t) === gtdWon(t0), won4 = x => x && x.돈 ? Math.round(x.돈 * 1e4) : 0, 바인 = NUM(c.바인) || won4(F) || feeWon(t0);
    const mine = s.상 || t0.상금 || '', pz = mine ? String(mine).split(/[\/\n]+/).map((x, i) => [(i + 1) + '등', x.trim()]).filter(x => x[1]) : !same ? [] : o && o.상 ? o.상 : n && n.g.prize ? n.g.prize[0].map((v, i) => [(i + 1) + '등', v + (n.g.prize[2] || '')]) : [];
    return { L, reg, regLv, src, 상묻기: !same && !s.상 && !t0.상금, 상: pz, 칩: NUM(c.칩) || +t.시작칩 || (F && F.칩) || 0, 리칩: NUM(c.리칩) || (R && R.칩) || 0, 바인, 리값: NUM(c.리값) || won4(R) || feeWon(t0) || 바인, gtd: gtdWon(t0) };
  }
  const t0Of = t => { const m = startMin(t); if (m == null) return null; const [y, mo, d] = t.날짜.split('-').map(Number); return new Date(y, mo - 1, d, 0, m).getTime(); };
  function pos(t, now) {
    const r = pos0(t, now), end = st(t.id).끝; if (end && r && r.toReg > 0) { r.toReg = 0; r.regAt = end; } return r;
  }
  function pos0(t, now) {
    now = now || clk(); const p = plan(t), s = st(t.id), t0 = t0Of(t); if (OH.PIN || t0 == null) return null;
    const k = cft(t), hand = k.방식 === 'hand';
    if (hand && !s.손 && !s.끝 && t0 > (k.손때 || 0)) return { before: 0, hold: true, p };
    let e = (s.pause || now) - t0 + (s.adj || 0); if (e < 0) return { before: -e, p };
    if (hand) return byHand(t, s, p, k, e, now);
    if (!p.L.length) return { none: true, e, p, paused: !!s.pause, toReg: p.reg == null ? null : p.reg * M - e, regAt: p.reg == null ? null : now + p.reg * M - e };
    let a = 0;
    for (let i = 0; i < p.L.length; i++) {
      const q = p.L[i];
      if (e < a + q.ms) { let nb = null, x = a + q.ms; for (let j = i + 1; j < p.L.length && nb == null; j++) { if (p.L[j].brk) nb = x - e; x += p.L[j].ms; } return { i, cur: q, lv: q.lv || q.after, left: a + q.ms - e, next: p.L.slice(i + 1).find(y => y.lv), toBreak: nb, toReg: p.reg == null ? null : p.reg * M - e, regAt: p.reg == null ? null : now + p.reg * M - e, paused: !!s.pause, e, p }; }
      a += q.ms;
    }
    return { over: true, e, p, toReg: p.reg == null ? null : p.reg * M - e, regAt: p.reg == null ? null : now + p.reg * M - e };
  }
  const before = (L, i) => L.slice(0, i).reduce((a, q) => a + q.ms, 0);
  function levelAt(L, e) { let a = 0; for (let i = 0; i < L.length; i++) { a += L[i].ms; if (e < a) return i; } return Math.max(0, L.length - 1); }

  function byHand(t, s, p, k, e, now) {
    const shut = !!s.닫음, L = p.L, rest = p.reg == null ? null : p.reg * M - e;
    const toReg = shut ? 0 : rest == null ? null : Math.max(rest, 1000), regAt = shut ? s.닫음 : p.reg == null ? null : now + rest, due = !shut && rest != null && rest <= 0;
    if (!L.length) return { none: true, e, p, paused: !!s.pause, toReg, regAt, due };
    const i = s.칸 != null ? Math.max(0, Math.min(L.length - 1, +s.칸)) : levelAt(L, s.손 ? 0 : Math.max(0, (k.손때 || 0) - t0Of(t) + (s.adj || 0)));
    const q = L[i], a = before(L, i), at = Math.max(a, Math.min(e, a + q.ms)), left = a + q.ms - at;
    let nb = null, x = left; for (let j = i + 1; j < L.length && nb == null; j++) { if (L[j].brk) nb = x; x += L[j].ms; }
    const r = { i, cur: q, lv: q.lv || q.after, left, next: L.slice(i + 1).find(y => y.lv), toBreak: nb, toReg: shut ? 0 : p.reg == null ? null : Math.max(p.reg * M - at, 1000), regAt: shut ? s.닫음 : p.reg == null ? null : now + p.reg * M - at, paused: !!s.pause, e: at, p, hand: true };
    r.due = !shut && p.reg != null && p.reg * M - at <= 0; r.done = left <= 0; return r;
  }
  function toLevel(t, i) {
    const s = st(t.id), L = plan(t).L; s.칸 = Math.max(0, Math.min(L.length - 1, i)); s.adj = before(L, s.칸) - (clk() - t0Of(t)); s.pause = null;
  }
  const inWin = (t, lv) => { const q = pos(t); return !lv || !q || q.before != null || q.none || (q.lv != null && q.lv <= +lv); };
  function money(t, c, p) {
    if (!p.바인) return null; const k = cft(t);
    const w = c.바 * p.바인 + c.리 * p.리값 - (k.얼리할인.on ? c.할 * NUM(k.얼리할인.원) : 0) - (k.첫방문.on ? c.첫 * NUM(k.첫방문.원) : 0) - (k.이용권.on ? c.권 * p.바인 : 0) + (k.애드온.on ? c.애 * NUM(k.애드온.원) : 0);
    const one = p.리값 || p.바인, 모 = p.gtd ? Math.max(0, p.gtd - w) : null; const 셈 = [c.바 && `바인 ${won(p.바인)}원 × ${c.바}`, c.리 && `리엔트리 ${won(p.리값)}원 × ${c.리}`, k.애드온.on && c.애 && `애드온 ${won(NUM(k.애드온.원))}원 × ${c.애}`].filter(Boolean).join(' + ') + [k.얼리할인.on && c.할 && `얼리 할인 ${c.할}명`, k.첫방문.on && c.첫 && `첫 방문 할인 ${c.첫}명`, k.이용권.on && c.권 && `이용권 ${c.권}명`].filter(Boolean).map(v => ' − ' + v).join('');
    return { w, 셈, 모, 한: one, 더: 모 == null ? null : Math.ceil(모 / one) };
  }
  function chips(t, c, p) {
    const k = cft(t); if (!p.칩 || !c.엔 || (c.리 && !p.리칩) || (k.얼리칩.on && c.얼 && !NUM(k.얼리칩.칩)) || (k.애드온.on && c.애 && !NUM(k.애드온.칩))) return null;
    return c.바 * p.칩 + c.리 * p.리칩 + (k.얼리칩.on ? c.얼 * NUM(k.얼리칩.칩) : 0) + (k.애드온.on ? c.애 * NUM(k.애드온.칩) : 0) + NUM(st(t.id).더칩);
  }
  const said0 = (t, key) => { const U = uses()[t.펍], r = U && U.p && U.p[pkey(t)]; return (r && r[key]) || ''; };
  const extra = t => { const k = cft(t), o = [], L = v => v ? `${v}레벨까지` : '';
    if (k.얼리칩.on && inWin(t, k.얼리칩.lv)) { if (NUM(k.얼리칩.칩)) o.push(['얼리칩', '+' + won(NUM(k.얼리칩.칩)), L(k.얼리칩.lv)]); else if (said0(t, '얼글')) o.push(['얼리칩', said0(t, '얼글'), L(k.얼리칩.lv)]); }
    if (k.얼리할인.on && inWin(t, k.얼리할인.lv)) { if (NUM(k.얼리할인.원)) o.push(['얼리 할인', won(NUM(k.얼리할인.원)) + '원', L(k.얼리할인.lv)]); else if (said0(t, '할글')) o.push(['얼리 할인', said0(t, '할글'), L(k.얼리할인.lv)]); }
    if (k.첫방문.on && NUM(k.첫방문.원)) o.push(['첫 방문 할인', won(NUM(k.첫방문.원)) + '원', '']);
    if (k.애드온.on && (NUM(k.애드온.원) || NUM(k.애드온.칩)) && inWin(t, k.애드온.lv)) o.push(['애드온', [NUM(k.애드온.원) && won(NUM(k.애드온.원)) + '원', NUM(k.애드온.칩) && '+' + won(NUM(k.애드온.칩))].filter(Boolean).join(' '), L(k.애드온.lv)]);
    if (k.제한.on && NUM(k.제한.회)) o.push(['리엔트리', NUM(k.제한.회) + '번까지', '']);
    if (k.한줄.on && String(k.한줄.글).trim()) o.push(['', String(k.한줄.글).trim(), '']);
    return o; };



  const blind = q => won(q.sb) + ' / ' + won(q.bb) + (q.an ? ' · 앤티 ' + won(q.an) : '');

  const dayOf = (pid, d) => B.toursOf(pid, d).slice().sort(byTime);
  const lateOf = pid => { const n = new Date(); return OH.PIN || n.getHours() >= 6 || OH.h.iso(n) !== OH.TODAY ? [] : dayOf(pid, OH.h.addDay(OH.TODAY, -1)).filter(t => (t.시작 || '') >= '12:00'); };
  const toursOf = pid => { const a = lateOf(pid), b = dayOf(pid, OH.TODAY); return a.length ? a.concat(b.filter(t => { const x = t0Of(t); return x != null && x <= Date.now() + 60 * M || !!(all[t.id] && count(st(t.id)).엔); })) : b; };
  const near = ts => ts.filter(t => { const a = t0Of(t); return a != null && a <= clk() + 20 * M; });
  function pick(pid) {
    const ts = toursOf(pid); if (!ts.length) return null;
    const h = ts.find(t => t.id === sel[pid]); if (h) return h;
    const on = near(ts), used = ts.filter(t => all[t.id] && count(st(t.id)).엔); return used[used.length - 1] || on[on.length - 1] || ts[0];
  }
  const twin = (pid, t) => { if (sel[pid] || (all[t.id] && count(st(t.id)).엔)) return null; const w = toursOf(pid).filter(x => x.시작 === t.시작); return w.length > 1 ? w : null; };
  function names(ts) {
    return ts.map(t => { const g = ts.filter(x => x.시작 === t.시작), n = String(t.이름 || '대회'); if (g.length < 2) return n; const W = g.map(x => String(x.이름 || '대회').split(/\s+/)); let i = 0; while (W.every(w => w.length > i + 1 && w[i] === W[0][i])) i++; return n.split(/\s+/).slice(i).join(' ') || n; });
  }


  function dues(t) {
    const q = pos(t), s = st(t.id), k = cft(t), c = count(s), o = []; if (!q || (q.before != null && !s.끝)) return o;
    const add = (id, name) => { if (!s.posted[id] && !OH.pipe('deskSent', false, t, id)) o.push({ id, name }); };
    if (s.끝) { add('end', '대회 끝'); return o; }
    if (k.on.reg && q.toReg != null && q.toReg <= 0 && q.toReg > -40 * M) add('reg', '레지 마감');
    if (k.on.reg30 && q.toReg > 0 && q.toReg <= 30 * M) add('reg30', '레지 마감 30분 전');
    if (ended(t)) add('end', '대회 끝');
    if (k.on.final && c.남 != null && c.남 <= 9 && c.엔 > 9 && !(q.toReg > 0)) add('final', '파이널 테이블');
    if (k.on.lv && q.cur && q.cur.lv && q.lv % (+k.every || 3) === 0 && !(q.toReg <= 0)) add('lv' + q.lv, q.lv + '레벨');
    if (k.on.start && q.e < 40 * M) add('start', '대회 시작');
    return o;
  }


  const outX = t => OH.h.noMoney(t) ? extra(t).map(e => { const v = OH.h.cleanText(e[1]).trim(); return v || e[0] ? [e[0], v || '있음', e[2]] : null; }).filter(Boolean) : extra(t);

  function text(t) {
    const p = B.pubById[t.펍], q = pos(t), s = st(t.id), c = count(s), P = plan(t), V = OH.h.shown(t), L = [`[${p.이름}] ${V.이름 || '대회'}`];
    if (ended(t)) L.push('대회가 끝났습니다. 함께해 주셔서 고맙습니다'); else if (q && q.before != null) L.push(`${t.시작} 시작`); else if (q && q.cur) L.push(q.cur.brk ? `휴식 중 · ${mmss(q.left)} 남음` : `${q.lv}레벨 · ${mmss(q.left)} 남음${q.cur.bb ? ` · ${blind(q.cur)}` : ''}`);
    if (c.엔) L.push(`엔트리 ${c.엔} (바인 ${c.바} · 리엔트리 ${c.리})${c.남 != null ? ` · 남은 ${c.남}명` : ''}`);
    const tc = chips(t, c, P); if (tc && c.남) L.push(`평균 스택 ${chip(tc / c.남)}`);
    if (q && q.regAt != null) L.push(q.toReg > 0 ? `레지 마감 ${hm(q.regAt)}${P.regLv ? ` (${P.regLv}레벨까지)` : ''}` : '레지 마감됨');
    if (V.보장) L.push(V.보장);
    outX(t).forEach(x => L.push(x.filter(Boolean).join(' ')));
    L.push('※ 19세 이상'); return L.join('\n');
  }


  const feeS = v => { v = String(v || '').trim(); if (v.length <= 14) return v; const c = v.replace(/\([^)]*\)/g, ' ').split(/\s+or\s+|현장결제|\s\/\s|또는/i)[0].replace(/\s+/g, ' ').trim(); return c || v; };
  const tie = a => { const o = []; a.forEach(r => { const m = /^(\d+)등$/.exec(r[0]), l = o[o.length - 1]; if (m && l && l.n && l.v === r[1] && +m[1] === l.e + 1) l.e++; else o.push({ n: m ? +m[1] : 0, e: m ? +m[1] : 0, k: r[0], v: r[1] }); }); return o.map(x => [x.n && x.e > x.n ? `${x.n}~${x.e}등` : x.k, (x.n && x.e > x.n && !/^각/.test(x.v) ? '각 ' : '') + x.v]); };
  const Y = '#ffd23f', W = '#ffffff', G = '#a9b0bd', BG = '#101217', CD = '#1b1e26';
  function draw(cv, t, tall, tv) {
    const fee = tv || !tall;
    const w = cv.width = tall ? 1080 : 1600, h = cv.height = tall ? 1350 : 900, x = cv.getContext('2d');
    const hid = !tv && OH.h.noMoney(t), V = tv ? RW(t) : OH.h.shown(t), P0 = plan(t), P = hid && !TK(P0.상) ? Object.assign({}, P0, { 상: [] }) : P0;
    const p = B.pubById[t.펍], q = pos(t), s = st(t.id), c = count(s), tc = chips(t, c, P), EX = hid ? outX(t) : extra(t);
    const T = (v, X, Yy, z, o) => { o = o || {}; v = String(v); const f = o.b ? 'OHTitle,"Malgun Gothic",sans-serif' : 'OHBold,"Malgun Gothic",sans-serif'; x.textAlign = o.a || 'left'; x.textBaseline = 'middle'; x.fillStyle = o.c || W; let k = z; do { x.font = k + 'px ' + f; } while (o.m && x.measureText(v).width > o.m && (k -= 2) > 14); x.fillText(v, X, Yy); };
    const R = (X, Yy, a, b, c) => { x.fillStyle = c; x.beginPath(); if (x.roundRect) x.roundRect(X, Yy, a, b, 18); else x.rect(X, Yy, a, b); x.fill(); };
    const done = !!s.끝;
    const label = done ? '수고하셨습니다' : q == null ? '' : q.hold ? '시작 전' : q.before != null ? '시작까지' : q.over ? '시간표 끝' : q.none ? '진행 중' : q.cur.brk ? '휴식' : 'LEVEL ' + q.lv;
    const clock = done ? '대회 끝' : q == null || q.hold ? '--:--' : q.before != null ? mmss(q.before) : q.cur ? mmss(q.left) : '';
    const bl = !done && q && q.cur && q.cur.bb ? blind(q.cur) : '', nx = !done && q && q.next && q.next.bb ? `다음 ${blind(q.next)}` : '';
    const use = cft(t).쓰기, hasPz = use.상 !== false && !!(P.상.length || V.보장);
    const reg = done ? ['레지', '마감'] : !q || q.regAt == null ? ['레지 마감', t.레지마감 ? String(t.레지마감) : '매장 문의'] : q.toReg > 0 ? ['레지 마감까지', mmss(q.toReg)] : ['레지', '마감'];
    const stat = [['엔트리', c.엔 || '-', Y]]; if (c.남 != null) stat.push(['남은 사람', c.남, W]); if (tc && c.남) stat.push(['평균 스택', chip(tc / c.남), W]); if (tc) stat.push(['전체 칩', chip(tc), W]);
    if (use.남 === false) for (let i = stat.length - 1; i > 0; i--) if (/남은 사람|평균 스택/.test(stat[i][0])) stat.splice(i, 1);
    x.fillStyle = BG; x.fillRect(0, 0, w, h); x.fillStyle = Y; x.fillRect(0, 0, w, tall ? 150 : 110);
    if (tall) { T(p.이름, 40, 48, 40, { c: '#0C2240', m: 1000 }); T(V.이름 || '대회', 40, 105, 54, { b: 1, c: '#0C2240', m: 1000 }); }
    else { T(p.이름, 40, 57, 46, { c: '#0C2240', m: 420 }); T(V.이름 || '대회', w / 2, 57, 60, { b: 1, c: '#0C2240', a: 'center', m: 640 }); T([fee && V.참가비 && '참가 ' + feeS(V.참가비), V.보장].filter(Boolean).join(' · '), w - 40, 57, 40, { c: '#0C2240', a: 'right', m: 420 }); }
    const fit = (vs, z, m) => { for (; z > 15; z -= 1) { x.font = z + 'px OHBold,"Malgun Gothic",sans-serif'; if (vs.every(v => x.measureText(v).width <= m)) break; } return z; };
    const prize = (X, Yy, a, b, max) => {
      R(X, Yy, a, b, CD); T('프라이즈 풀', X + 26, Yy + 42, 34, { c: Y, m: a - 52 }); const rs = tie(P.상), y0 = Yy + 76, H = b - 90;
      if (!rs.length) { T(V.보장, X + 26, Yy + 110, 44, { m: a - 52 }); return; }
      const line = (g, cx, cw, yy, hh, z, zk, gold) => g.forEach((r, i) => { const Y0 = yy + hh * (i + .5); T(r[0], cx, Y0, zk, { c: gold(i) ? Y : G, m: cw * .42 }); T(r[1], cx + cw, Y0, z, { a: 'right', m: cw * .6 }); });
      const vs = g => g.map(r => r[1]), ks = g => g.map(r => r[0]), cw = a - 52;
      if (rs.length <= max) { const hh = Math.min(62, H / rs.length); line(rs, X + 26, cw, y0, hh, fit(vs(rs), Math.min(38, hh * .68), cw * .6), fit(ks(rs), Math.min(34, hh * .62), cw * .38), i => i < 3); return; }
      const top = rs.slice(0, 3), n2 = Math.ceil(Math.min(rs.length - 3, 16) / 2), rest = rs.slice(3, 3 + n2 * 2), h2 = Math.min(46, H * .62 / n2), h1 = Math.min(66, (H - h2 * n2) / 3), z1 = fit(vs(top), Math.min(42, h1 * .7), cw * .6), c2 = (cw - 24) / 2;
      line(top, X + 26, cw, y0, h1, z1, Math.min(34, h1 * .6), () => true);
      const zv = Math.min(z1, fit(vs(rest), Math.min(30, h2 * .72), c2 * .55)), zk = Math.min(zv, fit(ks(rest), Math.min(27, h2 * .66), c2 * .42)), y2 = y0 + h1 * 3 + 6;
      line(rest.slice(0, n2), X + 26, c2, y2, h2, zv, zk, () => false); line(rest.slice(n2), X + 26 + c2 + 24, c2, y2, h2, zv, zk, () => false);
    };
    const cen = (X, Yy, a, b, k) => { R(X, Yy, a, b, CD); const m = X + a / 2; T(label, m, Yy + b * .14, 58 * k, { b: 1, c: Y, a: 'center', m: a - 40 }); T(clock, m, Yy + b * .43, 190 * k, { a: 'center', m: a - 50 }); if (bl) T(bl, m, Yy + b * .72, 66 * k, { a: 'center', m: a - 50 }); const u = [nx, !done && q && q.toBreak != null ? (q.cur && q.cur.brk ? '다음 휴식까지 ' : '휴식까지 ') + dur(q.toBreak) : ''].filter(Boolean).join('  ·  '); if (u) T(u, m, Yy + b * .88, 32 * k, { c: G, a: 'center', m: a - 40 }); };
    if (tall) {
      const up = hasPz ? 0 : 160, sh0 = hasPz ? 190 : 230;
      cen(30, 180, 1020, 430 + up, hasPz ? 1 : 1.3);
      const n = Math.max(stat.length, 1), sw = (1020 - (n - 1) * 16) / n; stat.forEach((r, i) => { const X = 30 + i * (sw + 16), Ys = 630 + up; R(X, Ys, sw, sh0, CD); T(r[0], X + sw / 2, Ys + 42, 32, { c: G, a: 'center', m: sw - 20 }); T(r[1], X + sw / 2, Ys + (hasPz ? 112 : 130), hasPz ? 84 : 112, { c: r[2], a: 'center', m: sw - 24 }); if (!i) T(`바인 ${c.바} · 리 ${c.리}`, X + sw / 2, Ys + sh0 - 22, 26, { c: G, a: 'center', m: sw - 16 }); });
      const rows = [[reg[0], reg[1], Y], fee && V.참가비 && ['참가', feeS(V.참가비), W], V.보장 && [hid ? '걸린 것' : 'GTD', V.보장, W], P.칩 && ['시작 칩', won(P.칩), W]].filter(Boolean).concat(EX.map(e => [e[0], e[1] + (e[2] ? ' · ' + e[2] : ''), W])).slice(0, hasPz ? 7 : 8);
      if (hasPz) {
        prize(30, 840, 502, 440, 9); R(548, 840, 502, 440, CD);
        const z = Math.min(98, 400 / rows.length), big = z > 80;
        rows.forEach((r, i) => { const yy = 860 + z * (i + .5); if (r[0]) T(r[0], 574, yy, big ? 34 : 30, { c: G, m: 170 }); T(r[1], 1024, yy, (i ? 40 : 46) + (big ? 6 : 0), { c: r[2], a: 'right', m: r[0] ? 300 : 450 }); });
      } else {
        const nr = Math.ceil(rows.length / 2), hh = Math.min(100, 220 / nr);
        R(30, 1036, 1020, 250, CD);
        rows.forEach((r, i) => { const wide = i === rows.length - 1 && rows.length % 2, X = 30 + (i % 2) * 510, cw = wide ? 1020 : 510, yy = 1051 + hh * (Math.floor(i / 2) + .5); if (r[0]) T(r[0], X + 26, yy, 28, { c: G, m: 150 }); T(r[1], X + cw - 26, yy, 46, { c: r[2], a: 'right', m: r[0] ? cw - 210 : cw - 52 }); });
      }
      T(`${hm(clk())} 기준 · ※ 19세 이상`, 1050, 1316, 28, { c: G, a: 'right' });
    } else {
      const L0 = hasPz ? 450 : 30, CW = 1150 - L0, BY = hasPz ? 590 : 640, BH = 810 - BY;
      if (hasPz) prize(30, 140, 400, 670, 12);
      cen(L0, 140, CW, BY - 160, hasPz ? 1 : 1.22);
      const e2 = EX.length ? EX.slice(0, 4) : P.칩 ? [['시작 칩', won(P.칩), '']] : [], rw = e2.length ? (CW - 20) / 2 : CW, rm = L0 + rw / 2;
      R(L0, BY, rw, BH, CD); T(reg[0], rm, BY + 36, 32, { c: G, a: 'center', m: rw - 40 }); T(reg[1], rm, BY + BH * .62, hasPz ? 76 : 80, { c: Y, a: 'center', m: rw - 40 });
      if (e2.length) {
        const X = L0 + rw + 20, mx = X + rw / 2, k2 = rw / 340; R(X, BY, rw, BH, CD);
        e2.forEach((e, i) => { const gp = Math.min(e2.length <= 2 ? 92 : 72, (BH - 24) / e2.length), yy = BY + BH / 2 + (i - (e2.length - 1) / 2) * gp, z = Math.min(40, gp * .72); const v = e[1] + (e[2] ? ' · ' + e[2] : ''); if (e2.length <= 2 && e[0]) { T(e[0], mx, yy - gp * .22, 26, { c: G, a: 'center', m: rw - 40 }); T(v, mx, yy + gp * .2, 38, { a: 'center', m: rw - 30 }); } else { if (e[0]) T(e[0], X + 22, yy, z * .8, { c: G, m: 92 * k2 }); T(e[1], X + rw - 20, yy, z, { a: 'right', m: e[0] ? 200 * k2 : rw - 50 }); } });
      }
      const n = stat.length, sh = (670 - (n - 1) * 16) / n; stat.forEach((r, i) => { const yy = 140 + i * (sh + 16); R(1170, yy, 400, sh, CD); const z = Math.min(i ? 84 : 92, sh * (i ? .5 : .4)), md = yy + sh / 2 + (i ? 0 : -19); T(r[0], 1370, md - z * .5 - 8, 32, { c: G, a: 'center' }); T(r[1], 1370, md + 24, z, { c: r[2], a: 'center', m: 360 }); if (!i) T(`바인 ${c.바} · 리엔트리 ${c.리}`, 1370, yy + sh - 16, 26, { c: G, a: 'center', m: 360 }); });
      T(`${hm(clk())} 기준 · ※ 19세 이상`, 800, 856, 28, { c: G, a: 'center' });
    }
    return cv;
  }


  const btn = (a, l, c, d) => `<button class="${c || ''}" data-b="desk.${a}" ${d || ''}>${l}</button>`;
  const step = (t, k, name, v, sub) => `<div class="dk-n"><span class="dk-l">${name}${sub ? `<small>${sub}</small>` : ''}</span>${btn('add', '−', 'dk-m', `data-k="${k}" data-n="-1" aria-label="${name} 하나 빼기"${v ? '' : ' disabled'}`)}<b>${v}</b>${btn('add', '+1', 'main dk-p', `data-k="${k}" data-n="1" aria-label="${name} 하나 더하기"`)}</div>`;
  const NAME = { 바: '바인', 리: '리엔트리', 애: '애드온', 첫: '첫 방문', 권: '이용권', 탈: '탈락', '남=': '남은 사람' };
  const ended = t => { if (st(t.id).끝) return true; const c = count(st(t.id)), q = pos(t); return c.남 === 1 && c.바 > 1 && !(q && q.toReg > 0); };
  function face(t) { const f = face1(t); if (warn && warn.s) f.c = warn.s; f.c = OH.pipe('deskTop', f.c, t.펍, !!warn); return f; }
  function face1(t) {
    const q = pos(t); if (!q) return { a: '날짜를 고정해 연 화면이라 시계는 쉽니다', b: '', c: '' };
    if (q.hold) return { a: '시작 전', b: '--:--', c: '‘대회 시작’을 누르면 시계가 갑니다' };
    if (q.hand && !q.none && !ended(t)) return { a: (q.cur.brk ? '휴식' : q.lv + '레벨') + (q.paused ? ' · 멈춤' : ''), b: mmss(q.left), c: q.due ? '레지 마감 시간입니다. ‘레지 마감’을 눌러 주세요' : q.done ? (q.i < q.p.L.length - 1 ? '시간이 다 됐습니다. ‘다음으로’를 눌러 주세요' : '시간표의 마지막 칸이 끝났습니다') : [q.cur.bb && blind(q.cur), q.toReg == null ? '' : q.toReg > 0 ? '레지는 누를 때까지 열림' : '레지 마감됨'].filter(Boolean).join(' · ') };
    if (q.before != null && !st(t.id).끝) return { a: '시작까지', b: mmss(q.before), c: `${t.시작}에 저절로 시작 · 미리 눌러도 됩니다` };
    if (ended(t)) return { a: st(t.id).끝 ? `대회 끝 · ${hm(st(t.id).끝)}` : '1명 남았습니다. 대회 끝', b: '', c: '수고하셨습니다. 마지막 그림을 방에 올려 주세요' };
    if (q.none || q.over) return { a: q.over ? '포스터 시간표가 끝났습니다' : '진행 중', b: '', c: q.toReg != null ? (q.toReg > 0 ? (q.none && q.regAt ? `레지 마감 ${hm(q.regAt)} · ${dur(q.toReg)} 남음` : '레지 마감까지 ' + dur(q.toReg)) : '레지 마감됨') : q.none ? '포스터에 레벨 시간이 없어 시계는 안 나옵니다' : '' };
    return { a: (q.cur.brk ? '휴식' : q.lv + '레벨') + (q.paused ? ' · 멈춤' : ''), b: mmss(q.left), c: [q.cur.bb && blind(q.cur), q.toReg == null ? '' : q.toReg > 0 ? '레지 마감까지 ' + dur(q.toReg) : '레지 마감됨'].filter(Boolean).join(' · ') };
  }
  const what = e => NAME[e.k] + ' ' + (e.k === '남=' ? +e.n + '명' : (e.k === '탈' ? '' : e.n > 0 ? '+' : '−') + Math.abs(e.n) + (e.k === '탈' ? '명' : ''));
  const mine = e => e.d ? e.d === dev : e.w === me(), byWho = e => esc(e.w) + (mine(e) ? '' : ' (다른 폰)');

  function slotOf(t, s) {
    if (ask) return `<b>바인에서 1명을 뺍니다. 어느 분인가요?</b><div class="row dk-2">${ask.map((a, i) => btn('minus', a.n, '', `data-v="${i}"`)).join('')}${btn('minus', '그만두기', '', 'data-v="x"')}</div>`;
    if (warn) return `<p role="status">${esc(warn.t)}</p><div class="row dk-2">${btn('undo', warn.no || '되돌리기', '', `data-i="${esc(warn.i)}"`)}${btn('keep', warn.yes || '그대로 두기')}</div>`;
    const ev = s.ev.filter(e => !e.u && !s.ev.some(x => x.u === e.i)), last = ev.slice(-3).reverse(), my = ev.filter(mine).pop();
    if (!last.length) return `<span>손님이 참가하면 <b>바인 +1</b>${cft(t).쓰기.리 === false ? '' : ', 다시 참가하면 <b>리엔트리 +1</b>'}을 누르세요.<br>잘못 누르면 바로 여기에 ‘되돌리기’가 나옵니다.</span>`;
    return `${my ? btn('undo', `${hm(my.t)} ${what(my)} 되돌리기`, 'sm', `data-i="${esc(my.i)}"`) : ''}<div class="dk-log">${last.map(e => `<span>${hm(e.t)} ${what(e)} · ${byWho(e)}</span>`).join('')}</div>`;
  }
  function main(pid) {
    const ts = toursOf(pid), t = pick(pid), nm = names(ts), old = Object.keys(all).some(id => all[id] && all[id].제 && all[id].제.p === pid && all[id].제.d !== OH.TODAY);
    const lg = OH.ON('login') && OH.BLOCKS.login, off = !t && lg && lg.resting && lg.resting(pid);
    if (!t) return `<div class="box"><b class="dk-t">${off ? '오늘은 쉬는 날로 해 두셨습니다' : '오늘 잡힌 대회가 없습니다'}</b>${off ? (can('post') ? '<p>문을 여시면 쉼을 풀어 주세요. 치워 둔 오늘 대회가 다시 나옵니다.</p><button class="main" data-b="login.unrest">오늘 쉼 풀기</button>' : '<p>문을 여시면 사장님이 쉼을 풀어 주셔야 합니다.</p>') : can('post') ? `<p>‘대회 입력’에서 오늘 대회를 하나 넣으면, 시작 시각에 이 화면이 저절로 켜집니다.</p>${btn('tour', '대회 입력으로', 'main')}` : '<p>사장님이 오늘 대회를 넣으시면 이 화면에 바인 단추가 나옵니다.</p>'} ${btn('sheet', '같이 쓰는 사람', '', 'data-v="who"')}${old ? ' ' + btn('sheet', '지난 기록', '', 'data-v="past"') : ''}</div>`;
    const tw = twin(pid, t); if (tw) { const n2 = names(tw); return `<div class="box"><b class="dk-t">${esc(t.시작)}에 대회가 ${tw.length}개 있습니다</b><p>어느 대회 바인을 받으시나요? 한 번만 고르시면 됩니다.</p><div class="dk-two">${tw.map((x, i) => btn('sel', esc(n2[i]) + (RW(x).참가비 ? `<small>${esc(feeS(RW(x).참가비))}</small>` : ''), 'main dk-big', `data-id="${esc(x.id)}"`)).join('')}</div></div>`; }
    lastDue = sig(pid, t); const auto = OH.pipe('deskOn', false, pid), s = st(t.id), c = count(s), P = plan(t), k = cft(t), md_ = k.방식, f = face(t), D = auto ? [] : dues(t), q = pos(t), tc = chips(t, c, P), mo = can('money') && c.엔 ? money(t, c, P) : null, shut = q && q.toReg != null && q.toReg <= 0;
    const early = [k.얼리칩.on && inWin(t, k.얼리칩.lv) && '얼리칩', k.얼리할인.on && inWin(t, k.얼리할인.lv) && '얼리 할인'].filter(Boolean).join(' · ');
    const regDone = x => { const r = pos(x); return !!(r && r.toReg != null && r.toReg <= 0); };
    const nx = near(ts).filter(x => x.id !== t.id && t0Of(x) > t0Of(t) && !(all[x.id] && count(st(x.id)).엔) && !regDone(x)).pop();
    return `${ts.length > 1 ? `<div class="chips dk-sel">${ts.map((x, i) => btn('sel', `<b>${esc(x.시작 || '')}</b><span>${esc(nm[i])}</span>`, 'sm ' + (x.id === t.id ? 'on' : ''), `data-id="${esc(x.id)}"`)).join('')}</div>` : ''}
      <div class="dk-top" data-mode="${esc(md_)}"><div class="dk-h">${esc(t.시작 || '')} ${esc(t.이름 || '대회')} · ${MODE[md_] || MODE.semi}</div><div class="dk-c"><b data-dk="a">${esc(f.a)}</b><strong data-dk="b">${esc(f.b)}</strong></div><div class="dk-s${warn || OH.pipe('deskCut', false, pid) ? ' w' : ''}" data-dk="c">${esc(f.c)}</div>${md_ === 'semi' ? confirmRow(t, q) : ''}</div>
      ${q && q.hold ? btn('go', '대회 시작', 'main dk-big') : md_ === 'hand' && q && q.before == null && !ended(t) ? handRow(t, q) : ''}<div class="box dk-box">${step(t, '바', '바인', c.바, early)}${k.쓰기.리 === false ? '' : step(t, '리', '리엔트리', c.리, k.제한.on && NUM(k.제한.회) ? NUM(k.제한.회) + '번까지' : '')}
        ${k.애드온.on ? step(t, '애', '애드온', c.애, '') : ''}${md_ !== 'auto' && k.첫방문.on ? step(t, '첫', '첫 방문', c.첫, '바인 가운데') : ''}${md_ !== 'auto' && k.이용권.on ? step(t, '권', '이용권', c.권, '바인 가운데') : ''}
        <div class="dk-slot ${ask ? 'on stick' : warn ? 'on' : ''}">${slotOf(t, s)}</div><i hidden data-bad></i>
        <div class="dk-sum"><span>엔트리 <b>${c.엔}</b></span>${c.남 != null && k.쓰기.남 !== false ? `<span>남은 사람 <b>${c.남}</b></span>` : ''}${tc && c.남 ? `<span>평균 스택 <b>${chip(tc / c.남)}</b></span>` : ''}</div>
        ${md_ === 'auto' || k.쓰기.남 === false ? '' : c.남 != null ? `<div class="dk-out">${btn('add', '탈락 1명', '', `data-k="탈" data-n="1"${c.남 > 1 ? '' : ' disabled'}`)}${btn('add', '탈락 5명', '', `data-k="탈" data-n="5"${c.남 > 5 ? '' : ' disabled'}`)}${btn('sheet', '남은 사람 고치기', 'dk-w2', 'data-v="left"')}</div>` : c.엔 ? (shut ? `<div class="dk-due dk-pad"><b class="dk-t">레지가 끝났습니다. 지금 몇 명 남았나요?</b><p>한 번만 넣으시면 평균 스택이 나옵니다.</p>${btn('sheet', '남은 사람 넣기', 'main', 'data-v="left"')}</div>` : btn('sheet', '남은 사람도 보여 주기', 'sm', 'data-v="left"')) : ''}</div>
      ${nx ? `<div class="box dk-due"><b class="dk-t">다음 대회 ${esc(nx.시작)} ${esc(nm[ts.indexOf(nx)])}</b><p>지금 화면은 저절로 안 넘어갑니다. 다음 대회 바인을 받으실 때 눌러 주세요.</p>${btn('sel', `${esc(nx.시작)} 대회 준비`, 'main', `data-id="${esc(nx.id)}"`)}</div>` : ''}
      ${P.상묻기 && can('post') ? `<div class="box dk-due"><b class="dk-t">시상을 다시 확인해 주세요</b><p>GTD가 바뀌어서 예전 시상표는 비워 두었습니다. 넣으시면 현황판에 다시 나옵니다.</p>${can('adv') ? btn('sheet', '등수별 시상 넣기', 'main', 'data-v="adv"') : ''}</div>` : ''}
      ${can('post') ? `<div class="box ${D.length ? 'dk-due' : ''}"><b class="dk-t">${D.length ? `지금 올릴 때입니다 · ${esc(D[0].name)}` : auto ? '때가 되면 저절로 올라갑니다' : '우리 방에 올리기'}</b><p>${auto ? OH.pipe('deskLast', '', pid) : `그림과 글은 이미 만들어져 있습니다. 누르고 ${k.방 ? `‘${esc(k.방)}’ 방` : '우리 매장 방'}만 고르시면 됩니다.`}</p>
        ${btn('share', auto ? '지금 한 번 더 올리기' : '우리 방에 올리기', auto ? 'dk-big' : 'main dk-big')}<div class="row dk-2">${btn('sheet', '그림 먼저 보기', '', 'data-v="pic"')}${btn('tv', '매장 TV에 띄우기')}</div>${said ? `<p class="dk-ok" role="status">${esc(said)}</p>` : ''}</div>` : `<div class="row dk-2">${btn('tv', '매장 TV에 띄우기')}</div>`}
      ${can('end') && c.엔 ? `<div class="box ${ended(t) && !s.끝 ? 'dk-due' : ''}">${s.끝 ? btn('sheet', '오늘 장부 보기', 'main dk-big', 'data-v="book"') : btn('close', '대회 끝내기 · 오늘 장부', ended(t) ? 'main dk-big' : 'dk-big')}</div>` : ''}
      ${mo ? `<div class="box"><b class="dk-t">사장님만 보입니다</b><div class="dk-sum"><span>참가비 합계 <b>${won(mo.w)}원</b></span>${mo.모 != null ? `<span>${mo.모 ? `${esc(RW(t).보장)}까지 <b>${won(mo.모)}원</b> 모자람${shut ? '' : ` (${won(mo.한)}원씩 ${mo.더}명)`}` : `<b>${esc(RW(t).보장)} 채움</b>`}</span>` : ''}</div><p class="note">${mo.셈}. 금액이 다르면 고급에서 고쳐 주세요.</p></div>` : ''}
      <div class="row dk-3">${q && md_ !== 'auto' ? btn('sheet', '시계와 레지 시간', '', 'data-v="clock"') : ''}${btn('sheet', '저절로 되는 것', '', 'data-v="auto"')}${can('adv') ? btn('sheet', '고급', '', 'data-v="adv"') : ''}${btn('sheet', '같이 쓰는 사람', '', 'data-v="who"')}${old ? btn('sheet', '지난 기록', '', 'data-v="past"') : ''}</div><button class="dk-out2" data-b="quick.tab" data-id="today">손님 화면으로 나가기</button>`;
  }
  const MODE = { auto: '자동', semi: '저절로 + 확인', hand: '손으로' };

  const seenKey = q => !q || q.before != null || q.hold ? '' : (q.toReg != null && q.toReg <= 0 ? 'R' : '') + (q.none ? 'go' : q.over ? 'end' : 'i' + q.i);
  function confirmRow(t, q) {
    const key = seenKey(q), s = st(t.id); let in_ = '<span>레벨이 바뀌면 여기에 ‘확인’ 단추가 나옵니다</span>';
    if (s.끝) in_ = '<span>대회가 끝났습니다</span>';
    else if (key) {
      const name = key[0] === 'R' && !String(s.본 || '').startsWith('R') ? '레지 마감' : q.none ? '대회 시작' : q.over ? '시간표 끝' : q.cur.brk ? '휴식 시작' : q.lv + '레벨';
      in_ = s.본 === key ? `<span>${esc(name)} 확인했습니다</span>` : btn('ok', `${esc(name)} · 확인`, 'main dk-okb', `data-v="${esc(key)}"`);
    }
    return `<div class="dk-seen">${in_}</div>`;
  }

  function handRow(t, q) {
    const L = q.p.L, nx = L[q.i + 1];
    return `<div class="dk-hand">${L.length ? btn('step', nx ? `다음으로 · ${nx.brk ? '휴식' : nx.lv + '레벨'}` : '마지막 칸입니다', 'main dk-big dk-w2', `data-n="1"${nx ? '' : ' disabled'}`) + btn('step', '앞 칸으로', '', `data-n="-1"${q.i > 0 ? '' : ' disabled'}`) + btn('pause', q.paused ? '다시 시작' : '잠깐 멈춤') : ''}${btn('shut', st(t.id).닫음 ? '레지 다시 열기' : '레지 마감', q.due ? 'main dk-w2' : 'dk-w2')}</div>`;
  }
  const back = () => btn('sheet', '‹ 돌아가기', 'sm', 'data-v=""');
  const inp = (f, v, ph, w) => `<input type="text" inputmode="${w || 'numeric'}" data-f="${esc(f)}" value="${esc(/^\d{5,}$/.test(v) ? Number(v).toLocaleString('ko-KR') : v)}" placeholder="${esc(ph)}">`;
  const tog = (f, on, name, body) => `<div class="dk-g"><label class="dk-tg"><input type="checkbox" data-f="${f}" ${on ? 'checked' : ''}><b>${name}</b></label>${on && body ? `<div class="dk-f">${body}</div>` : ''}</div>`;
  const SHEET = {
    left(t) { const c = count(st(t.id)); return `<div class="box" data-form="desk"><b class="dk-t">지금 남은 사람은 몇 명인가요?</b><p>한 번만 맞춰 주시면, 그 뒤로는 바인·리엔트리를 누를 때 늘고 ‘탈락’을 누를 때 줄어듭니다. 떨어지면 늘 ‘탈락’, 다시 앉으면 ‘리엔트리 +1’을 눌러 주세요.</p><div class="dk-f"><label>남은 사람<input type="number" inputmode="numeric" id="dk_left" min="1" max="${c.엔}" value="${c.남 != null ? c.남 : ''}" placeholder="${c.엔}명 이하"></label></div>${btn('left', '맞추기', 'main dk-big')}${said ? `<p class="dk-ok">${esc(said)}</p>` : ''}</div>`; },
    clock(t) { const q = pos(t) || {}, s = st(t.id), P = plan(t), yet = q.before != null, ok = said ? `<p class="dk-ok">${esc(said)}</p>` : '';
      return `<div class="box" data-form="desk"><b class="dk-t">${yet ? '시작 시각' : '시계'}</b><p>포스터에 적힌 시간대로 저절로 돌고 있습니다. 매장과 다를 때만 눌러 주세요.</p><div class="row dk-2">${btn('now', '지금 시작', yet ? 'main' : '')}${btn('late', '10분 늦추기')}${yet ? '' : btn('pause', s.pause ? '다시 시작' : '잠깐 멈춤')}${s.adj ? btn('unadj', '포스터 시간으로 되돌리기') : ''}</div>
        ${P.L.length && !yet ? `<div class="dk-f"><label>지금 레벨<input type="number" inputmode="numeric" id="dk_lv" min="1" value="${q.lv || ''}"></label><label>남은 분<input type="number" inputmode="numeric" id="dk_min" min="0" value="${q.left ? Math.ceil(q.left / M) : ''}"></label></div>${btn('clock', '이대로 맞추기', 'dk-big')}` : P.L.length ? '' : '<p>이 포스터에는 레벨 시간이 없습니다. ‘대회 입력’에서 블라인드 구조를 넣으면 시계가 나옵니다.</p>'}${ok}</div>
      <div class="box" data-form="desk"><b class="dk-t">레지 마감${q.regAt != null ? ' ' + hm(q.regAt) : P.reg != null ? ' ' + hm(t0Of(t) + P.reg * M - (s.adj || 0)) : ''}</b><p>바꾸시면 손님 화면의 마감 시각도 같이 바뀝니다.</p><div class="row dk-2">${P.L.length && P.reg != null ? btn('more', '1레벨 더 받기', 'main') : ''}${s.연장 || s.마감 ? btn('nomore', '포스터 마감으로 되돌리기') : ''}</div>
        <div class="dk-f"><label>마감 시각 직접 넣기<input type="time" id="dk_reg" value="${+s.마감 && q.regAt != null ? hm(q.regAt) : ''}"></label></div>${btn('regset', '이 시각에 마감')}</div>`; },
    past(t) { const L = Object.keys(all).map(id => all[id]).filter(s => s && s.제 && s.제.p === pidNow0 && s.제.d !== OH.TODAY).sort((a, b) => (b.제.d + b.제.s).localeCompare(a.제.d + a.제.s)).slice(0, 14);
      return `<div class="box"><b class="dk-t">지난 기록</b>${L.length ? L.map(s => { const c = count(s); return `<div class="dk-g"><b>${esc(s.제.d.slice(5).replace('-', '/'))} ${esc(s.제.s)} ${esc(s.제.n)}</b><p>엔트리 ${c.엔} (바인 ${c.바} · 리엔트리 ${c.리})${can('money') && s.제.w ? ` · 참가비 합계 ${won(s.제.w)}원` : ''}</p></div>`; }).join('') : '<p>아직 지난 기록이 없습니다.</p>'}<p class="note">이 기기에서 누른 대회만 14일 동안 남습니다.</p></div>`; },
    pic(t) { return `<div class="box"><b class="dk-t">방에 올라갈 그림과 글</b><canvas id="dk_pic" class="dk-cv" role="img" aria-label="현황판 그림"></canvas><pre class="dk-pre">${esc(text(t))}</pre>${btn('share', '우리 방에 올리기', 'main dk-big')}<div class="row dk-2">${btn('down', '그림 저장')}${btn('copy', '글 복사')}</div>${said ? `<p class="dk-ok" role="status">${esc(said)}</p>` : ''}</div>`; },
    book(t) { if (!can('end')) return '<div class="box"><p>장부는 사장님 폰에서만 봅니다.</p></div>'; const s = st(t.id), d = addDay(t.날짜, 1);
      return `<div class="box"><b class="dk-t">오늘 장부 한 장</b><p>${esc(md(t.날짜))} ${esc(t.시작 || '')} ${esc(t.이름 || '대회')}</p><table class="dk-r dk-bk">${bookRows(t).map(r => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>
        <div class="row dk-2">${btn('booksave', '그림 저장')}${btn('bookcopy', '글 복사')}</div>${said ? `<p class="dk-ok" role="status">${esc(said)}</p>` : ''}<p class="note">참가비 합계는 사장님 화면에만 나옵니다. 손님 화면과 현황판에는 나가지 않습니다.</p>${s.끝 ? btn('reopen', '아직 안 끝났어요 · 이어서 하기', 'sm') : ''}</div>
      <div class="box">${nextAsk ? `<p><b>${esc(md(d))} ${esc(t.시작 || '')} ‘${esc(t.이름 || '대회')}’</b> 대회를 오늘과 같은 참가비·구조·시상으로 만듭니다.</p><div class="row dk-2">${btn('next2', '네, 만들기', 'main')}${btn('next0', '그만두기')}</div>` : btn('next1', '내일도 이대로 열기', 'main dk-big')}${nextSaid ? `<p class="dk-ok" role="status">${esc(nextSaid)}</p>` : ''}</div>`; },
    auto(t) { const net = OH.slot('deskAuto', t, can); const k = cft(t), hand = k.방식 === 'hand', P = plan(t), li = a => `<ul>${a.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`, D = can('post') ? '' : ' disabled';
      return `${net}<div class="box dk-a"><b class="dk-t">${MODE[k.방식] || MODE.semi} · 저절로 됩니다</b><p>${hand ? '시계는 누르셔야 넘어갑니다. ‘대회 시작’, ‘다음으로’, ‘레지 마감’을 직접 눌러 주세요.' : k.방식 === 'auto' ? '손님이 오시면 바인 받은 수만 눌러 주세요.' : '바인 받은 수를 누르고, 레벨이 바뀌면 ‘확인’을 눌러 주세요.'}</p>${li(['대회 이름, 참가비, GTD, 시상' + (P.상.length ? '' : ' (이 포스터는 등수별 시상을 못 읽어 비워 두었습니다)'), hand ? '지금 레벨의 남은 시간' : '시작 시각이 되면 시계 시작, 레벨과 남은 시간, 휴식', !hand && '레지 마감까지 남은 시간', '엔트리 합계와 평균 스택, 전체 칩 계산', '얼리칩과 얼리 할인 적용이 끝나는 때', '손님 화면의 레벨과 엔트리', '방에 올릴 그림과 글 만들기'])}</div>
      <div class="box dk-a" data-form="desk"><b class="dk-t">${OH.pipe('deskOn', false, t.펍) ? '올라가는 때' : '때가 되면 알려 드리고, 한 번 눌러 올립니다'}</b><p>올릴 때를 골라 두세요.</p>${[['start', '대회 시작'], ['lv', '레벨마다'], ['reg30', '레지 마감 30분 전'], ['reg', '레지 마감'], ['final', '남은 사람이 9명일 때']].map(([a, n]) => `<label class="dk-tg"><input type="checkbox" data-f="on.${a}" ${k.on[a] ? 'checked' : ''}${D}><span>${n}</span></label>`).join('')}<label class="dk-tg"><span>레벨은 몇 개마다</span><select data-f="every"${D}>${[2, 3, 4, 5].map(n => `<option ${+k.every === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <div class="box dk-a"><b class="dk-t">꼭 사람이 합니다</b><p>틀리면 손님과 다툼이 될 수 있어서 저절로 나가지 않게 막아 두었습니다.</p>${li(['바인, 리엔트리 숫자', '참가비, GTD, 시상 금액 바꾸기', '대회 취소와 오늘 쉼', '입상자 이름과 결과', '우리 방이 아닌 다른 방에 올리기는 아예 없음'])}</div>`; },
    adv(t) { const k = cft(t), P = plan(t), need = (filled, m) => `<small class="dk-need" role="note"${filled ? ' hidden' : ''}>${m}</small>`, wrote = (key, m, m0) => said0(t, key) ? `지금은 ‘${esc(said0(t, key))}’ 글 그대로 보입니다. ${m}` : m0; return `<div class="box" data-form="desk"><b class="dk-t">고급</b><p>우리 매장에 있는 것만 켜 주세요. 켠 것만 현황판과 글에 나오고, 다음 대회에도 그대로 이어집니다. ‘현황판 세팅’에서 고른 포스터는 얼리칩·얼리 할인·애드온 켜기가 그 포스터에만 남습니다.</p>
      ${tog('얼리칩.on', k.얼리칩.on, '얼리칩을 드립니다', `<label>더 드리는 칩${inp('얼리칩.칩', k.얼리칩.칩, '예: 10,000')}${need(NUM(k.얼리칩.칩), wrote('얼글', '바인마다 칩을 더해 셈하려면 숫자를 적어 주세요. 예: 10,000', '더 드리는 칩을 여기에 적어 주세요. 비우면 현황판에 안 나옵니다. 예: 10,000'))}</label><label>몇 레벨까지${inp('얼리칩.lv', k.얼리칩.lv, '예: 1')}</label><p class="note dk-w2">켠 뒤에 누른 바인부터 붙습니다.</p>`)}
      ${tog('얼리할인.on', k.얼리할인.on, '일찍 오면 깎아 드립니다', `<label>깎아 주는 돈(원)${inp('얼리할인.원', k.얼리할인.원, '예: 10,000')}${need(NUM(k.얼리할인.원), wrote('할글', '참가비 합계에서 빼려면 원 금액을 적어 주세요. 예: 10,000', '깎아 주는 돈을 여기에 적어 주세요. 비우면 현황판에 안 나옵니다. 예: 10,000'))}</label><label>몇 레벨까지${inp('얼리할인.lv', k.얼리할인.lv, '예: 1')}</label><p class="note dk-w2">켠 뒤에 누른 바인부터 붙습니다.</p>`)}
      ${tog('첫방문.on', k.첫방문.on, '첫 방문 할인이 있습니다', `<label>깎아 주는 돈(원)${inp('첫방문.원', k.첫방문.원, '예: 30000')}${need(NUM(k.첫방문.원), '깎아 주는 돈을 여기에 적어 주세요. 비우면 현황판에 안 나옵니다. 예: 30,000')}</label>`)}
      ${tog('애드온.on', k.애드온.on, '애드온이 있습니다', `<label>값(원)${inp('애드온.원', k.애드온.원, '예: 50,000')}</label><label>칩${inp('애드온.칩', k.애드온.칩, '예: 50,000')}${need(NUM(k.애드온.원) || NUM(k.애드온.칩), '값이나 칩 가운데 하나는 적어야 현황판에 나옵니다. 예: 50,000')}</label><label>몇 레벨까지${inp('애드온.lv', k.애드온.lv, '예: 10')}</label>`)}
      ${tog('이용권.on', k.이용권.on, '이용권으로 들어오는 분이 있습니다', '<p class="note dk-w2">대회 중 화면에 ‘이용권’ 단추가 생깁니다. 사람 수에는 그대로 들어가고 참가비 합계에서만 빠집니다.</p>')}
      ${tog('제한.on', k.제한.on, '리엔트리 횟수를 정해 두었습니다', `<label>몇 번까지${inp('제한.회', k.제한.회, '예: 2')}${need(NUM(k.제한.회), '몇 번까지인지 숫자를 적어 주세요. 예: 2')}</label>`)}
      ${tog('한줄.on', k.한줄.on, '현황판에 한 줄 더 쓰기', `<label class="dk-w2">쓸 말${inp('한줄.글', k.한줄.글, '예: 주차 2시간 무료', 'text')}${need(String(k.한줄.글).trim(), '쓸 말을 여기에 적어 주세요. 예: 주차 2시간 무료')}</label>`)}
      ${tog('손님.on', k.손님.on, '손님 화면에 엔트리를 보여 줍니다', `<label>몇 명부터 보일까요${inp('손님.부터', k.손님.부터, '예: 10')}</label>`)}
      </div><div class="box" data-form="desk"><b class="dk-t">포스터에서 못 읽은 값</b><p>비워 두면 그 칸은 현황판에 안 나옵니다.</p><div class="dk-f"><label>시작 칩${inp('칩', k.칩, P.칩 ? won(P.칩) + ' (포스터)' : '예: 50,000')}</label><label>리엔트리 칩${inp('리칩', k.리칩, P.리칩 ? won(P.리칩) + ' (포스터)' : '예: 70,000')}</label><label>첫 바인 값(원)${inp('바인', k.바인, P.바인 ? won(P.바인) + ' (포스터)' : '예: 100000')}</label><label>리엔트리 값(원)${inp('리값', k.리값, P.리값 ? won(P.리값) : '예: 100000')}</label><label class="dk-w2">등수별 시상(오늘 대회)${inp('상', st(t.id).상 || '', P.상.length ? P.상.map(x => x[1]).join(' / ').slice(0, 40) : '예: 300만 / 150만 / 100만', 'text')}</label><label class="dk-w2">이벤트로 더 드린 칩 합계(오늘 대회)${inp('더칩', st(t.id).더칩 || '', '예: 125000')}</label></div></div>`; },
    who(t) { t = t || { 펍: pidNow0 }; const k = cf(t.펍); return `${OH.slot('deskWho', t)}<div class="box"><b class="dk-t">누가 무엇을 하나요</b><p>${window.OHA && window.OHA.open ? '초대받은 구글 계정만 들어옵니다.' : '링크를 받은 사람만 들어옵니다.'} 바인을 받은 사람이 자기 폰에서 바로 누르시면 됩니다.</p><table class="dk-r"><tr><th></th><th>사장님</th><th>직원</th><th>숫자만</th></tr>${[['바인 숫자 · 시계', 1, 1, 1], ['방에 올리기', 1, 1, 0], ['포스터 · 일정 바꾸기', 1, 1, 0], ['시상 · 구조 넣기', 1, 1, 0], ['대회 끝내기', 1, 1, 0], ['참가비 합계 보기', 1, 0, 0], [window.OHA && window.OHA.open ? '직원 초대 · 내보내기' : '직원 넣기 · 끊기', 1, 0, 0]].map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td>${v ? '됨' : '–'}</td>`).join('')}</tr>`).join('')}</table></div>
      ${can('adv') ? `<div class="box" data-form="desk"><b class="dk-t">우리 방</b><p>매장마다 방 하나만 정해 둡니다. 다른 방에는 올릴 수 없습니다.</p><div class="dk-f"><label class="dk-w2">방 이름${inp('방', k.방, '예: 우리 매장 오픈채팅방 이름', 'text')}</label></div></div>` : ''}
      <div class="box" data-form="desk"><b class="dk-t">이 폰의 별명</b><p>누른 기록에 이 별명이 남습니다. 안 적으셔도 됩니다. 사람 이름 말고 ‘카운터’처럼 적어 주세요.</p><div class="dk-f"><label class="dk-w2">별명${inp('이름', nick, '예: 카운터', 'text')}</label></div></div>
      ${fixed() ? `<div class="box"><b class="dk-t">이 폰은 ${ROLES[role()][0]} 폰입니다</b><p class="note">${ROLES[role()][1]}. 사장님이 정해 주신 것이라 여기서는 못 바꿉니다.</p></div>` : `<div class="box"><b class="dk-t">맛보기: 누구 폰으로 볼까요?</b><div class="row">${Object.keys(ROLES).map(r => btn('role', ROLES[r][0], r === who ? 'main' : '', `data-v="${r}"`)).join('')}</div><p class="note">${ROLES[who][1]}</p></div>`}`; },
  };
  let pidNow0 = null;

  function bookRows(t) {
    const s = st(t.id), c = count(s), P = plan(t), mo = money(t, c, P), k = cf(t.펍);
    return [['바인', c.바 + '번'], ['리엔트리', c.리 + '번'], (k.애드온.on || c.애) && ['애드온', c.애 + '번'], ['총 엔트리', c.엔 + '명'],
      can('money') && ['참가비 합계', mo ? won(mo.w) + '원' : '참가비를 몰라 비움'], ['끝난 시각', s.끝 ? hm(s.끝) : '아직 끝내기 전']].filter(Boolean);
  }
  const bookText = t => [`[${B.pubById[t.펍].이름}] 오늘 장부`, `${md(t.날짜)} ${t.시작 || ''} ${t.이름 || '대회'}`].concat(bookRows(t).map(r => r[0] + ' ' + r[1])).join('\n');
  function bookFile(t) {
    const rs = bookRows(t), cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 1080; cv.height = 360 + rs.length * 110;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height);
    const T = (v, X, Yy, z, col, a, m) => { x.fillStyle = col; x.textAlign = a || 'left'; x.textBaseline = 'middle'; let k = z; do { x.font = k + 'px OHBold,"Malgun Gothic",sans-serif'; } while (m && x.measureText(v).width > m && (k -= 2) > 18); x.fillText(v, X, Yy); };
    T('오늘 장부', 60, 80, 64, '#0C2240'); T(B.pubById[t.펍].이름, 60, 165, 44, '#0C2240', 'left', 960); T(`${md(t.날짜)} ${t.시작 || ''} ${t.이름 || '대회'}`, 60, 230, 36, '#555555', 'left', 960);
    rs.forEach((r, i) => { const Yy = 350 + i * 110; x.fillStyle = '#dddddd'; x.fillRect(60, Yy - 55, 960, 2); T(r[0], 60, Yy, 40, '#555555'); T(r[1], 1020, Yy, 52, '#0C2240', 'right', 640); });
    const b = atob(cv.toDataURL('image/png').split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new File([u], `장부_${B.pubById[t.펍].이름.replace(/[^가-힣A-Za-z0-9]/g, '')}_${t.날짜}.png`, { type: 'image/png' });
  }

  const withBad = (pid, m) => { const b = OH.slot('deskBad', pid); return m.includes('<i hidden data-bad></i>') ? m.replace('<i hidden data-bad></i>', () => b) : m + b; };

  function full(off) { document.body.classList.toggle('dk-full', !off && !!document.querySelector('#dk .dk-top')); }
  const mark = () => { const q = OH.ON('quick') && OH.BLOCKS.quick; if (q && q.after) q.after(); };
  function html(pid) { pidNow0 = pid; const t = pick(pid); return `<div class="dk" id="dk" data-pid="${esc(pid)}">${withBad(pid, SHEET[sheet] && (t || sheet === 'past' || sheet === 'who') ? back() + SHEET[sheet](t) : main(pid))}<p class="note">${OH.pipe('deskNote', window.OHA && window.OHA.open ? '지금은 이 폰에서만 숫자가 바뀝니다. 매장에 로그인하면 직원들 폰이 함께 맞춰집니다.' : '지금은 이 폰에서만 숫자가 바뀝니다. 매장 링크를 받으면 직원들 폰이 함께 맞춰집니다.', pid)}</p></div>`; }
  const pidNow = () => { const e = document.getElementById('dk'); return e ? e.dataset.pid : null; };
  function redraw() { const e = document.getElementById('dk'); if (e) { e.outerHTML = html(e.dataset.pid); paint(); full(); } }
  function paint() {
    const pid = pidNow(), t = pid && pick(pid);
    if (t) { const f = face(t); document.querySelectorAll('#dk [data-dk]').forEach(e => { const v = f[e.dataset.dk]; if (e.textContent !== v) e.textContent = v; }); const c = document.getElementById('dk_pic'); if (c) draw(c, t, true); }
    const T = document.getElementById('dk_tv'); if (T) { const x = B.tourById(T.dataset.id); if (x) draw(T.querySelector('canvas'), x, innerHeight > innerWidth, true); }
    document.querySelectorAll('[data-dkm]').forEach(e => { const x = B.tourById(e.dataset.dkm); if (x) { const v = short(x); if (e.textContent !== v) e.textContent = v; } });
  }
  let lastDue = '';
  let dueWas = null;
  function ring() { try { if (navigator.vibrate) navigator.vibrate([250, 120, 250]); const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const x = new A(), o = x.createOscillator(), g = x.createGain(); o.frequency.value = 880; g.gain.value = .12; o.connect(g); g.connect(x.destination); o.start(); o.stop(x.currentTime + .25); o.onended = () => x.close(); } catch (e) { } }

  const sig = (pid, t) => { const K = cft(t), q = pos(t) || {}; return [t.id, dues(t).map(x => x.id), q.before != null, q.toReg > 0, K.방식, q.i, !!q.due, !!q.done, st(t.id).본, inWin(t, K.얼리칩.lv), inWin(t, K.얼리할인.lv), near(toursOf(pid)).length].join(); };
  function tick() { paint(); const pid = pidNow(), t = pid && !sheet && pick(pid); if (t) { const ds = dues(t).map(x => x.id), was = dueWas; dueWas = { t: t.id, ds }; if (was && was.t === t.id && ds.some(x => !was.ds.includes(x)) && !OH.pipe('deskOn', false, pid)) ring(); if (sig(pid, t) !== lastDue) redraw(); } }
  let wake = null;
  function awake() { if (wake || !navigator.wakeLock || document.hidden) return; wake = 1; navigator.wakeLock.request('screen').then(w => { if (!timer) { w.release(); wake = null; return; } wake = w; w.addEventListener('release', () => { wake = null; }); }, () => { wake = null; }); }
  document.addEventListener('visibilitychange', () => { if (timer) awake(); });
  function after() { full(); paint(); OH.pipe('deskOpen', null, pidNow()); awake(); if (!timer) timer = setInterval(tick, 1000); if (document.fonts) Promise.all(['40px OHTitle', '40px OHBold'].map(f => document.fonts.load(f, '가'))).then(paint, () => {}); }
  function stop() { full(true); OH.pipe('deskOpen', null, null); if (timer) { clearInterval(timer); timer = null; } if (wake && wake.release) wake.release(); closeTv(); }
  function closeTv() { const e = document.getElementById('dk_tv'); if (e) e.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTv(); });
  function openTv(t) { closeTv(); const d = document.createElement('div'); d.id = 'dk_tv'; d.dataset.id = t.id; d.innerHTML = '<canvas role="img" aria-label="매장 TV 현황판"></canvas><button type="button">닫기</button>'; d.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') closeTv(); else show(); }); const show = () => { d.classList.add('on'); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('on'), 4000); }; document.body.appendChild(d); show(); if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); paint(); }


  function fileOf(t) { const c = draw(document.createElement('canvas'), t, true), b = atob(c.toDataURL('image/png').split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new File([u], `현황판_${B.pubById[t.펍].이름.replace(/[^가-힣A-Za-z0-9]/g, '')}_${hm(clk()).replace(':', '')}.png`, { type: 'image/png' }); }
  const clip = s => navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(s).then(() => true, () => false) : Promise.resolve(false);
  function down(f) { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  function share(t) {
    if (OH.pipe('deskShare', false, t)) return;
    const f = fileOf(t), s = text(t), ids = dues(t).map(d => d.id), done = m => { const x = st(t.id), now = clk(); ids.forEach(i => { x.posted[i] = now; }); x.posted.last = now; save(t.id); said = m; redraw(); };
    if (navigator.canShare && navigator.canShare({ files: [f] })) { clip(s); navigator.share({ files: [f], text: s }).then(() => done(`${hm(clk())}에 넘겼습니다. 글은 복사해 두었으니 필요하면 붙여 넣으세요.`), e => { if (e && e.name === 'AbortError') { said = '올리지 않고 닫으셨습니다.'; redraw(); } else { down(f); done('그림을 저장하고 글을 복사했습니다. 우리 방에 붙여 넣어 주세요.'); } }); return; }
    down(f); clip(s).then(ok => done(ok ? '그림을 저장하고 글을 복사했습니다. 우리 방에 붙여 넣어 주세요.' : '그림을 저장했습니다. 우리 방에 올려 주세요.'));
  }

  function put(t, k, n, x) { const s = st(t.id), e = Object.assign({ i: uid(), k, n, t: clk(), w: me(), d: dev }, x); s.ev.push(e); note(t, s); if (!sel[t.펍]) hold(t.펍, t.id); save(t.id); return e; }
  function act(a, d) {
    if (a === 'tour') { OH.BLOCKS.login.act('sub', { id: 'tour' }); return; }
    if (a === 'role') { if (fixed()) return false; who = ROLES[d.v] ? d.v : 'boss'; OH.store.set('리모컨_나', who); return; }
    if (a === 'sheet' && (!d.v || d.v === 'past' || d.v === 'who')) { sheet = d.v || ''; ask = null; redraw(); mark(); return false; }
    const pid = pidNow(), t = pid && pick(pid); if (!t) return;
    const s = st(t.id); if (a !== 'share') said = '';
    if (a !== 'undo') warn = null;
    if (a === 'keep') { redraw(); return false; }
    if (!a.startsWith('next') && !a.startsWith('book')) { nextAsk = false; nextSaid = ''; }
    if (a === 'close' || a === 'reopen' || a.startsWith('book') || a.startsWith('next')) {
      if (!can('end')) return false;
      if (a === 'close') { const now = clk(); s.끝 = now; s.pause = s.pause || now; save(t.id); sheet = 'book'; redraw(); mark(); return false; }
      if (a === 'reopen') { if (s.pause) { s.adj = (s.adj || 0) - (clk() - s.pause); s.pause = null; } s.끝 = 0; save(t.id); sheet = ''; }
      else if (a === 'booksave') { down(bookFile(t)); said = '그림을 저장했습니다.'; }
      else if (a === 'bookcopy') { clip(bookText(t)).then(ok => { said = ok ? '글을 복사했습니다.' : '복사가 막혔습니다. 그림 저장을 눌러 주세요.'; redraw(); }); return false; }
      else if (a === 'next1') { nextAsk = true; nextSaid = ''; }
      else if (a === 'next2') { if (!nextAsk) return false; nextAsk = false; const g = OH.BLOCKS.login, had = new Set(B.all().map(x => x.id)); nextSaid = OH.ON('login') && g && g.nextDay ? g.nextDay(t.id) : '‘대회 입력’의 ‘다음 날도’를 눌러 주세요.';
        const n = B.all().find(x => !had.has(x.id) && x.펍 === t.펍); if (n && s.상) { st(n.id).상 = s.상; save(n.id); } }
      else nextAsk = false;
      redraw(); return false;
    }
    const was = ask; ask = null;
    if (a === 'sel') { hold(pid, d.id); sheet = ''; }
    else if (a === 'minus') { const h = was && was[+d.v]; if (h) put(t, '바', -1, h.x); }
    else if (a === 'sheet') { sheet = d.v; const e = document.getElementById('dk'); redraw(); const g = document.getElementById('dk'); if (g && e) g.scrollIntoView({ block: 'nearest' }); mark(); return false; }
    else if (a === 'go') { s.손 = clk(); s.adj = t0Of(t) - s.손; s.pause = null; s.칸 = 0; s.닫음 = 0; save(t.id, true); }
    else if (a === 'step') { const q = pos(t); if (!q || q.cur == null) return false; toLevel(t, q.i + +d.n); save(t.id, true); }
    else if (a === 'shut') { s.닫음 = s.닫음 ? 0 : clk(); s.posted.reg = 0; save(t.id, true); }
    else if (a === 'ok') { s.본 = d.v; save(t.id, true); }
    else if (a === 'add') {
      const k = d.k, n = +d.n, c = count(s), K = cft(t); if (!NAME[k] || k === '남=' || (n < 0 && !c[k]) || (k === '탈' && !(c.남 > n)) || (k === '첫' && n > 0 && c.첫 >= c.바) || (k === '권' && n > 0 && c.권 >= c.바)) return false;
      const prev = s.ev.filter(e => e.k === k && e.n === n && !e.u).pop(), x = {};
      if (k === '바' && n > 0) { if (K.얼리칩.on && inWin(t, K.얼리칩.lv)) x.얼 = 1; if (K.얼리할인.on && inWin(t, K.얼리할인.lv)) x.할 = 1; }
      if (k === '바' && n < 0) {
        const G = [['얼리칩과 얼리 할인 받은 분', 1, 1], ['얼리칩 받은 분', 1, 0], ['얼리 할인 받은 분', 0, 1], ['얼리칩 안 받은 분', 0, 0]].map(([nm, y, h]) => ({ n: nm, x: Object.assign({}, y && { 얼: 1 }, h && { 할: 1 }), c: s.ev.reduce((a, e) => a + (e.k === '바' && !!e.얼 === !!y && !!e.할 === !!h ? e.n : 0), 0) })).filter(g => g.c > 0);
        if (G.length > 1) { ask = G; redraw(); const g = document.querySelector('#dk .dk-slot'); if (g) g.scrollIntoView({ block: 'center' }); return false; }
        if (G[0]) Object.assign(x, G[0].x);
      }
      const e = put(t, k, n, x), q = pos(t);
      if (prev && !mine(prev) && e.t - prev.t < 8000) warn = { i: e.i, s: '다른 폰도 방금 눌렀습니다. 같은 분인가요?', t: `${prev.w === e.w ? '다른 ' + prev.w : prev.w} 폰에서도 방금 ${NAME[k]}을 눌렀습니다. 같은 분을 두 번 누른 것인가요?`, no: '같은 분 (하나 빼기)', yes: '다른 분 (그대로)' };
      else if (n > 0 && (k === '바' || k === '리') && q && q.toReg != null && q.toReg <= 0) warn = { i: e.i, s: '레지 마감 뒤에 넣었습니다', t: '레지 마감이 지난 뒤에 넣었습니다. 맞으면 그대로 두세요.' };
    }
    else if (a === 'undo') { const e = s.ev.find(x => x.i === d.i); warn = null; if (e && !s.ev.some(x => x.u === e.i)) { if (e.k === '남=') { s.del = (s.del || []).concat(e.i); s.ev = s.ev.filter(x => x !== e); save(t.id); } else put(t, e.k, -e.n, { u: e.i, 얼: e.얼, 할: e.할 }); } }
    else if (a === 'left') { const v = document.getElementById('dk_left').value, c = count(s); if (v === '' || +v < 1 || +v > c.엔) { said = `1명부터 엔트리 ${c.엔}명 사이로 넣어 주세요.`; } else { put(t, '남=', Math.floor(+v)); sheet = ''; } }
    else if (a === 'clock') { const lv = +document.getElementById('dk_lv').value, m = +document.getElementById('dk_min').value, L = plan(t).L; let x = 0, hit = null; for (const q of L) { if (q.lv === lv) { hit = q; break; } x += q.ms; } if (!hit || !(m >= 0) || m * M > hit.ms) said = hit ? `${lv}레벨은 ${hit.ms / M}분짜리입니다. 남은 분을 다시 봐 주세요.` : '그 레벨이 시간표에 없습니다.'; else { s.adj = x + hit.ms - m * M - (clk() - t0Of(t)); s.pause = null; s.칸 = L.indexOf(hit); save(t.id); sheet = ''; } }
    else if (a === 'now') { s.adj = t0Of(t) - clk(); s.pause = null; s.칸 = 0; if (cft(t).방식 === 'hand') s.손 = clk(); save(t.id); sheet = ''; }
    else if (a === 'late') { s.adj = (s.adj || 0) - 10 * M; save(t.id); said = '10분 늦췄습니다.'; }
    else if (a === 'more') { s.연장 = (s.연장 || 0) + 1; ['reg', 'reg30'].forEach(x => { s.posted[x] = 0; }); save(t.id); }
    else if (a === 'nomore') { s.연장 = 0; s.마감 = ''; save(t.id); }
    else if (a === 'regset') { const v = document.getElementById('dk_reg').value; if (!v) said = '마감 시각을 먼저 넣어 주세요.'; else { s.연장 = 0; s.마감 = (toMin(v, startMin(t)) || 1440) + (s.adj || 0) / M - (s.pause ? (clk() - s.pause) / M : 0); ['reg', 'reg30'].forEach(x => { s.posted[x] = 0; }); save(t.id); } }
    else if (a === 'unadj') { s.adj = 0; s.pause = null; if (cft(t).방식 === 'hand') s.칸 = levelAt(plan(t).L, Math.max(0, clk() - t0Of(t))); save(t.id); sheet = ''; }
    else if (a === 'pause') { if (s.pause) { s.adj -= clk() - s.pause; s.pause = null; } else s.pause = clk(); save(t.id); }
    else if (a === 'tv') { openTv(t); return false; }
    else if (a === 'down') { down(fileOf(t)); said = '그림을 저장했습니다.'; }
    else if (a === 'copy') { clip(text(t)).then(ok => { said = ok ? '글을 복사했습니다.' : '복사가 막혔습니다. 글을 길게 눌러 복사해 주세요.'; redraw(); }); return false; }
    else if (a === 'share') { if (can('post')) share(t); return false; }
    redraw(); return false;
  }
  const touch = pid => { const t = pick(pid); if (t) save(t.id, true); };
  function input(el, e) {
    const pid = pidNow(), f = el.dataset.f; if (!pid || !f) return;
    if (f === '이름') { nick = el.value.trim().slice(0, 10); OH.store.set('리모컨_이름', nick); return; }
    if (f === '더칩') { const t = pick(pid); st(t.id).더칩 = el.value; save(t.id); return; }
    if (f === '상') { const t = pick(pid); st(t.id).상 = el.value; save(t.id); return; }
    if (el.type === 'checkbox') { if (e && e.type === 'input') return; if (!setFor(pick(pid), f, el.checked)) setCf(pid, f, el.checked); touch(pid); redraw(); return; }
    if (!setFor(pick(pid), f, el.value)) setCf(pid, f, el.value); touch(pid);
    const hint = el.parentNode.querySelector('.dk-need'); if (hint) hint.hidden = !!(f === '한줄.글' ? el.value.trim() : NUM(el.value));
    if (e && e.type === 'change' && /^\d{5,}$/.test(el.value)) el.value = Number(el.value).toLocaleString('ko-KR');
  }

  window.addEventListener('storage', e => { if (e.key !== 'oh_리모컨' && e.key !== 'oh_리모컨_설정') return; all = read(); conf = OH.store.obj('리모컨_설정'); const a = document.activeElement; if (OH.ON('desk') && !(a && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) redraw(); paint(); });


  const seen = () => OH.ON('login');
  const has = id => { const s = all[id], t = B.tourById(id); return !!(s && seen() && Array.isArray(s.ev) && s.ev.length && t && t.날짜 === OH.TODAY && count(s).엔 && cf(t.펍).손님.on && count(s).엔 >= NUM(cf(t.펍).손님.부터)); };

  function closeAt(v, t) { const s = all[t.id]; if (!s || !seen() || !(s.adj || s.pause || s.연장 || s.마감 || s.끝 || s.닫음) || t.날짜 !== OH.TODAY) return v; const p = plan(t), a = t0Of(t); if (a == null) return v; if (s.닫음 && !s.끝) return Math.round(startMin(t) + Math.max(0, s.닫음 - a) / M);
    const reg = p.reg == null ? null : Math.round(startMin(t) + p.reg - (s.adj || 0) / M + (s.pause ? ((s.끝 || clk()) - s.pause) / M : 0)); if (s.끝) { const e = Math.round(startMin(t) + Math.max(0, s.끝 - a) / M); return reg == null ? e : Math.min(reg, e); }
    return reg == null ? v : reg; }
  function short(t) { const q = pos(t), c = count(st(t.id)); if (ended(t)) return '대회 끝'; return [q && q.cur ? (q.cur.brk ? '휴식' : q.lv + '레벨') : '', '엔트리 ' + c.엔, c.남 != null ? '남은 ' + c.남 + '명' : ''].filter(Boolean).map(v => v.replace(/ /g, '\u00a0')).join('\u00a0· '); }
  const tourBadge = t => has(t.id) ? `<span class="tag live" data-dkm="${esc(t.id)}">${esc(short(t))}</span> ` : '';
  const chipLine = t => has(t.id) ? `<em class="dk-chip" data-dkm="${esc(t.id)}">${esc(short(t))}</em>` : '';
  const boardPics = () => { const ts = B.toursOf(null, OH.TODAY).filter(t => has(t.id)).sort((a, b) => OH.h.boardRank ? OH.h.boardRank(a) - OH.h.boardRank(b) : 0); return ts.length ? `<h2>매장이 직접 올리는 현황판 <small>${ts.length}개</small></h2>${ts.map(t => `<div class="trow"><div class="n"><span><b>${OH.h.pubLink(t.펍)}</b></span><span class="sub">${esc(t.시작 || '')} ${esc(t.이름 || '대회')}</span><span class="dk-live" data-dkm="${esc(t.id)}">${esc(short(t))}</span>${(q => q && q.cur && q.cur.bb ? `<span class="sub">블라인드 ${blind(q.cur)}</span>` : '')(pos(t))}</div></div>`).join('')}` : ''; };

  { const cut = clk() - 14 * 864e5, o = read(); let n = 0; Object.keys(o).forEach(id => { const e = o[id] && Array.isArray(o[id].ev) ? o[id].ev : [], l = e.length ? e[e.length - 1].t : 0; if (l ? l < cut : !(o[id] && (o[id].원 || o[id].adj || o[id].마감 || o[id].연장 || o[id].상))) { delete o[id]; n++; } }); if (n) { all = o; OH.store.set('리모컨', o); } }

  const css = document.createElement('style');
  css.textContent = `.dk p{margin:6px 0 12px;font-size:16px;line-height:1.5;word-break:keep-all}.dk .note{font-size:14px}.dk-t{display:block;font-size:20px;line-height:1.35;word-break:keep-all}
    .dk-out2{display:none}@media (max-width:599px) and (orientation:portrait){body.dk-full #nav,body.dk-full #oq_btn{display:none}body.dk-full .dk-out2{display:block;width:100%;margin-top:10px}body.dk-full .dk-slot.stick{bottom:calc(8px + env(safe-area-inset-bottom))}body.dk-full .dk-sel~.dk-top .dk-h{display:none}}@media (max-width:599px) and (max-height:700px){.dk-n{height:68px!important}.dk .dk-p{min-height:60px!important}.dk-slot{margin:0 0 4px!important}body.dk-full #dk{margin-top:0}body.dk-full #dk .dk-sel{margin:4px 0;gap:4px}body.dk-full #dk .dk-sel button{min-height:44px;padding:2px 8px;line-height:1.15}body.dk-full #dk .dk-sel span{-webkit-line-clamp:1}body.dk-full #dk .dk-top{padding:4px 10px;margin:4px 0}body.dk-full #dk .dk-c{min-height:34px}body.dk-full #dk .dk-c strong{font-size:28px}body.dk-full #dk .dk-s{font-size:13px;line-height:1.2;min-height:1.2em}body.dk-full #dk .dk-box{padding-top:4px;margin-top:4px}body.dk-full #list h1,body.dk-full #list h2{margin:4px 0}}
    .dk-top{background:#101217;color:#fff;border-radius:var(--r,10px);padding:14px 16px;margin:10px 0}.dk-h{font-size:15px;opacity:.85;overflow-wrap:anywhere}.dk-c{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.dk-c b{font-size:22px;color:#ffd23f}.dk-c strong{font-size:44px;line-height:1.15;font-variant-numeric:tabular-nums}.dk-c{min-height:52px;flex-wrap:nowrap}.dk-c b{min-width:0}.dk-s{font-size:15px;min-height:1.4em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dk-s.w{color:#ffd23f;font-weight:700}.dk .dk-sel{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible}.dk .dk-sel button{display:block;text-align:left;max-width:100%;overflow:hidden;padding:4px 10px;line-height:1.25}.dk-sel b{display:block;font-size:16px}.dk-sel span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;word-break:keep-all;overflow-wrap:anywhere}.dk-two{display:grid;gap:10px}.dk-two small{display:block;font-size:14px;font-weight:400}
    .dk-n{display:grid;grid-template-columns:minmax(0,1fr) 60px 64px minmax(96px,1.1fr);align-items:center;gap:8px;height:88px}.dk-l{font-size:19px;font-weight:800;word-break:keep-all}@media (max-width:359px){.dk-n{grid-template-columns:minmax(0,1fr) 52px 36px 92px!important;gap:6px!important}.dk-l{font-size:16px!important;white-space:nowrap}}.dk-l small{display:block;font-size:13px;font-weight:400}.dk-n>b{text-align:center;font-size:34px;font-variant-numeric:tabular-nums}.dk .dk-p{min-height:72px;font-size:28px;font-weight:900;touch-action:manipulation}.dk .dk-m{min-height:60px;font-size:26px;touch-action:manipulation;padding:0}
    .dk-seen{display:flex;align-items:center;min-height:50px;margin-top:6px;font-size:14px;opacity:.95}.dk .dk-okb{width:100%;min-height:48px;font-size:17px;font-weight:800}.dk-hand{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}.dk .dk-hand button{min-height:48px;width:100%;margin:0}.dk-hand .dk-w2{grid-column:1/-1}.dk-sum{display:flex;flex-wrap:wrap;gap:4px 18px;padding:10px 0;font-size:17px}.dk-sum b{font-size:21px}.dk-2,.dk-3{gap:8px;margin-top:8px;flex-wrap:wrap}.dk-2>*{flex:1 1 40%;min-height:48px}.dk-3>*{flex:1 1 44%;min-height:48px}.dk .dk-big{width:100%;min-height:60px;font-size:20px}
    .dk-log{display:grid;gap:1px;font-size:14px;margin-top:6px}.dk-out{display:grid;grid-template-columns:2fr 1fr;gap:16px;margin-top:8px}.dk-out button{min-height:52px}.dk-out .dk-w2{grid-column:1/-1;min-height:46px}.dk-due{outline:4px solid var(--point);outline-offset:-4px}.dk-slot{min-height:122px;border:2px solid transparent;border-radius:10px;padding:8px 10px;margin:4px 0;font-size:15px;line-height:1.45;word-break:keep-all;color:var(--dim)}.dk-slot.on{border-color:var(--warn);color:inherit;font-size:16px}.dk-slot.stick{position:sticky;bottom:calc(74px + env(safe-area-inset-bottom));z-index:5;background:var(--card,var(--bg))}.dk-slot p{margin:0 0 8px}.dk-slot button{min-height:44px;word-break:keep-all;text-wrap:balance}.dk-pad{padding:14px;border-radius:10px}.dk .dk-ok{font-weight:700;margin:10px 0 0}
    .dk-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0 12px}.dk-f label{display:grid;gap:4px;font-size:15px}.dk>.note{margin:12px 4px}.dk input{color-scheme:light}.dk-f input{width:100%;min-width:0;font-size:17px;min-height:48px}.dk-f .dk-w2{grid-column:1/-1}.dk-g{border-top:1px solid var(--line);padding:6px 0}.dk-tg{display:flex;align-items:center;gap:10px;min-height:46px;font-size:17px}.dk-tg input{width:24px;height:24px;min-height:0;flex:none;appearance:none;-webkit-appearance:none;background:#fff;border:2px solid #6b7280;border-radius:6px;padding:0;margin:0}.dk-tg input:checked{background:var(--point) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 8.5l3.2 3.2L13 4.8' fill='none' stroke='%2317140a' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/18px no-repeat;border-color:#0C2240}.dk-tg input:disabled{opacity:.5}.dk-tg select{margin-left:auto;min-width:80px}
    .dk-need{display:block;color:var(--warn);font-size:14px;line-height:1.45;word-break:keep-all}.dk-need[hidden]{display:none}
    .dk-a ul{margin:0;padding-left:20px;font-size:16px;line-height:1.7;word-break:keep-all}.dk-cv{width:100%;height:auto;display:block;border-radius:8px}.dk-pre{white-space:pre-wrap;font:inherit;font-size:15px;line-height:1.5;margin:12px 0}.dk-r{width:100%;border-collapse:collapse;font-size:15px}.dk-r td,.dk-r th{border-bottom:1px solid var(--line);padding:9px 4px;text-align:center}.dk-r td:first-child{text-align:left;word-break:keep-all}.dk-bk td{font-size:17px}.dk-bk td+td{text-align:right;font-weight:800;word-break:keep-all}.dk-live{display:block;font-size:17px;font-weight:800}.dk-chip{display:block;font-style:normal;font-size:12px;font-weight:800;line-height:1.25;color:#1B7A45;word-break:keep-all}
    #dk_tv{position:fixed;inset:0;z-index:999;background:#101217;display:flex;align-items:center;justify-content:center}#dk_tv canvas{max-width:100vw;max-height:100vh;width:auto;height:auto}#dk_tv button{position:absolute;right:12px;bottom:12px;opacity:0;pointer-events:none;transition:opacity .3s}#dk_tv.on button{opacity:.9;pointer-events:auto}`;
  document.head.appendChild(css);
  OH.reg('desk', { toursOf, modeOf: pid => cf(pid).방식, prizeOf: t => plan(t).상, choose: (pid, id) => hold(pid, id), roleName: () => ROLES[role()][0], snap: () => OH.S.tab === 'owner' ? sheet : '', restore: v => { sheet = typeof v === 'string' ? v : ''; ask = null; }, ownerTabs: { id: 'desk', label: '대회 중', view: html }, slots: { tourBadge, chipLine, popLine: t => has(t.id) ? `<p class="es-pop"><b data-dkm="${esc(t.id)}">${esc(short(t))}</b><small>매장이 직접 누른 숫자</small></p>` : '', boardPics }, act, input, after, stop, pipes: { closeMin: closeAt },
    onTourEdit(from, to) {
      if (from && to) copyUse(from, to);
      if (!from || !to || from.id === to.id) return; const s = all[from.id], n = all[to.id]; if (n && n.ev && n.ev.length) return;
      all[to.id] = Object.assign({ ev: [], adj: 0, pause: null, posted: {} }, s, { 원: JSON.parse(JSON.stringify(RW(from))) }); if (sel[from.펍] === from.id) hold(from.펍, to.id); save(to.id);
    },
    onTourDel() {},
    can, say: v => { said = v; redraw(); }, redraw, pack, take, pull, clk, pickNow: () => { const p = pidNow(); return p ? pick(p) : null; }, png: t => draw(document.createElement('canvas'), t, true).toDataURL('image/png'),
    test: { has, plan, pos, count, st, text, draw, dues, chips, money, cf, cft, setCf, timer: () => !!timer } });
})();

