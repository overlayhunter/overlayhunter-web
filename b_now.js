


(function () {
  'use strict';
  const OH = window.OH, N = window.NOW; if (!OH || !N) return;
  const MIN = 6e4, DAY = 864e5, has = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k);
  const KST = s => Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(s) ? s : s + '+09:00'), flat = s => String(s || '').replace(/\s/g, '').toLowerCase();
  const int = (v, lo, hi) => typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : null;
  const word = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u2028\u2029<>]/g, '').trim().slice(0, n) : '';
  const part = () => { const p = OH.BLOCKS.partner; return p && OH.ON('partner') ? p : null; };



  function tidy(x, t) {
    if (!x || typeof x !== 'object' || typeof x.펍 !== 'string' || !has(OH.base.pubById, x.펍) || typeof x.id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(x.id) || !/^\d{4}-\d\d-\d\d$/.test(x.날짜)) return null;
    if (typeof x.바뀜 !== 'number' || !(x.바뀜 > t - 2 * DAY)) return null;
    const ms = v => typeof v === 'number' && Math.abs(v - t) < 2 * DAY ? Math.round(v) : null, hm = /^(\d\d?):(\d\d)/.exec(typeof x.시작 === 'string' ? x.시작 : ''), at = Math.min(Math.round(x.바뀜), t), 새 = ms(x.까지) != null;
    const o = { 펍: x.펍, id: x.id, k: word(x.k, 200), 날짜: x.날짜, 시작: hm ? hm[1].padStart(2, '0') + ':' + hm[2] : '', 이름: word(x.이름, 60) || '대회', 엔: int(x.엔, 0, 99999), 남: int(x.남, 0, 99999), 레벨: int(x.레벨, 1, 99), 다음: ms(x.다음),
      멈춤: x.멈춤 === true, 마감: x.마감 === true, 끝: x.끝 === true, 바뀜: at, 출처: ['직원', '업체', '읽기'].includes(x.출처) ? x.출처 : '직원', 시작함: x.시작함 === true, 앞: null, 틀: N.FRAME.includes(x.틀) ? x.틀 : null, 마감lv: int(x.마감lv, 1, 99), 마감때: ms(x.마감때), 까지: ms(x.까지), 열림: x.열림 === true };
    const cell = c => Array.isArray(c) && c.length >= 2 && c.length <= 5 && c.every(v => typeof v === 'number' && v >= 0 && v <= 1e10) && c[0] <= 600 && int(c[1], 0, 99) != null;
    if (Array.isArray(x.앞) && x.앞.length && x.앞.length <= 20 && x.앞.every(cell)) o.앞 = x.앞.map(c => c.slice());
    if (o.남 != null && o.엔 != null && o.남 > o.엔) o.남 = null;
    if (!새) {
      if (!o.엔) { o.엔 = null; o.남 = null; } o.까지 = at + (o.끝 ? N.RULE.end : N.RULE.press); const s = N.startMs(o.날짜, o.시작);
      o.시작함 = (o.레벨 != null || o.엔 != null || o.마감 || o.끝) && !(s != null && s - t > N.RULE.early);
    }
    return o;
  }
  let was = null, wasAt = 0, L = [], F = [];

  const live = (a, t) => N.one(a.map(x => tidy(x, t)).filter(x => x && x.까지 > t), t);
  function lines() {
    const p = part(), d = p && p.data ? p.data() : null, a = d && Array.isArray(d.live) ? d.live : [], t = Date.now(); if (a === was && t - wasAt < 1000 && t >= wasAt) return L;
    was = a; wasAt = t; L = live(a, t); F = a.map(x => tidy(x, t)).filter(x => x && x.끝 && x.까지 <= t); return L;
  }


  function tourOf(x) {
    const a = OH.base.toursOf(x.펍, x.날짜).filter(t => !t.이벤트), s = N.startMs(x.날짜, x.시작), near = t => { const b = N.startMs(x.날짜, t.시작); return s != null && b != null && Math.abs(b - s) <= N.RULE.same; };
    const T = a.find(t => t.id === x.id) || a.find(t => near(t) && flat(N.plain(OH.h.raw(t).이름)) === flat(N.plain(x.이름))) || (a.filter(near).length === 1 ? a.find(near) : null) || null, p = part(), big = t => !!t && t.출처 !== '매장' && (!!t.대회사 || OH.h.isHost(t) || OH.h.isBig(t));

    const 원 = T && T.출처 === '매장' && p && p.orig && p.covers ? p.orig().find(o => o.펍 === x.펍 && o.날짜 === x.날짜 && p.covers(T, o)) : T; return { T, 주: big(원) ? 원 : null, 여럿: !!(T && T.함께), 하나: a.length <= 1 };
  }
  const when = g => Math.min(...g.조각.map(c => KST(c.때))), end = g => g.마감 ? KST(g.마감) || 9e15 : 9e15;
  const names = (g, x, o) => { const y = [x.이름, o.T && OH.h.raw(o.T).이름].filter(Boolean).map(s => flat(N.plain(s))); return y.includes(flat(N.plain(OH.h.cleanName(g.이름, g.보장)))) || y.includes(flat(N.plain(g.이름))); };
  const said = x => ['매장이 누른 숫자', x.엔 != null ? '엔트리 ' + N.num(x.엔) : '', x.남 != null ? '남은 인원 ' + N.num(x.남) + '명' : '', N.hm(x.바뀜) + ' 기준'].filter(Boolean);
  const hostCard = g => { const t = { 이름: g.이름, 새틀: g.표, 펍: g.펍[0] }; return !!OH.h.isBig(t) || !!OH.h.isHost(t); };

  function make(x, g, o, t) {
    const b = N.board(x, t), T = o.T, 주 = (g && (g.대회사 || hostCard(g))) || o.주; b.id = 'n' + x.펍 + '-' + x.id; b.매장수 = Math.max(1, g ? Math.max(g.펍.length, g.매장수 || 0) : 0, o.여럿 ? 2 : 0);
    if (g) ['그림', '상', '상말', '표', '길', '표말', '보장', '시상', '바인', '대회사'].forEach(k => { if (g[k] != null) b[k] = g[k]; });
    if (T && !b.그림) b.그림 = T.사진 || T.임시사진 || undefined; b.누름 = true; b.큰판 = !!주; if (o.주 && !b.대회사 && o.주.대회사) b.대회사 = o.주.대회사;
    b.이름 = 주 ? word(o.주 ? OH.h.raw(o.주).이름 : g.이름, 80) || x.이름 : N.plain(OH.h.cleanName(x.이름, g && g.보장 || T && OH.h.raw(T).보장 || ''));

    if (!b.닫힘 && !b.마감 && !b.마감lv && !x.멈춤) {
      let e = g && end(g) < 9e15 ? end(g) : null, m = null; if (e == null && T) { try { m = OH.h.closeMin(T); } catch (y) { } if (m != null) e = N.dayStart(x.날짜) - 6 * N.HOUR + m * MIN; }
      if (e != null && e > t) b.마감 = new Date(e).toISOString(); else if (e == null && !x.열림) b.마감lv = (g && g.마감lv) || (T && N.regLevel(OH.h.raw(T))) || undefined;
    }
    if (x.끝 || b.매장수 <= 1 && N.done(x, t)) b.끝남 = true;
    if (x.끝 && x.마감때 != null && x.마감때 === x.바뀜) b.누른끝 = true;
    return b;
  }
  const clock = x => x.레벨 != null || !!x.앞, shut = g => !!g.닫힘;

  let memo = null;
  function overNow(list, day) {
    const t = Date.now(), all = lines(); if (memo && memo.all === all && memo.day === OH.TODAY && memo.list.length === list.length && memo.list.every((g, i) => g === list[i])) return memo.out || list;
    const keep = out => { memo = { all, day: OH.TODAY, list: list.slice(), out }; return out || list; }, on = all.filter(x => x.시작함 || x.끝).concat(F); if (!on.length) return keep(null);
    const drop = new Set(), swap = new Map(), add = [];
    for (const x of on) {
      const o = tourOf(x), old = t - x.바뀜 > N.RULE.old, cards = list.filter(g => !drop.has(g) && !g.미확인 && g.펍.includes(x.펍) && (!day || day === x.날짜) && g.조각 && g.조각.length);
      const alone = o.하나 && cards.length === 1 && on.filter(y => y.펍 === x.펍).length === 1, s = N.startMs(x.날짜, x.시작);
      const hit = cards.filter(g => { const a = N.startMs(x.날짜, g.시작); return a != null && s != null ? Math.abs(a - s) <= N.RULE.same : names(g, x, o) || alone; }); let mine = x.까지 > t;
      for (const g of hit) {
        const u = when(g), many = g.펍.length > 1 || g.매장수 > 1, fresh = t - u <= N.RULE.old, newer = x.바뀜 > u;
        if (x.끝) { if (newer && !many) drop.add(g); else mine = false; continue; }
        if (many) { if (!g.진행 && fresh) mine = false; continue; }
        const 닫 = x.마감 || (x.마감때 != null && x.마감때 <= t), 다름 = 닫 ? !(shut(g) || end(g) <= t) && (newer || !old) : newer && !g.진행 && end(g) <= t && x.마감때 > t;
        if (다름) drop.add(g);
        else if (fresh && (!g.진행 || !clock(x))) { mine = false; const w = said(x); if (newer && w.length > 2) swap.set(g, Object.assign({}, g, { 붙임: w.join(' · ') })); }
        else if (old && u > x.바뀜) mine = false;
        else drop.add(g);
      }
      if (mine) add.push(make(x, hit.find(g => g.대회사 || g.그림) || hit[0], o, t));
    }
    if (!drop.size && !swap.size && !add.length) return keep(null);

    const off = g => shut(g) || end(g) <= t ? 1 : 0, out = list.filter(g => !drop.has(g)).map(g => swap.get(g) || g).concat(add); return keep(out.filter(g => !g.진행).concat(out.filter(g => g.진행).sort((a, b) => off(a) - off(b) || end(a) - end(b))));
  }
  const liveLines = a => { const t = Date.now(); return live(Array.isArray(a) ? a : [], t).map(x => N.ahead(x, t)); };


  let timer = 0, drawn = 0;
  const typing = () => { const a = document.activeElement, o = document.getElementById('ovp'); return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#list,#detail')) || !!(o && o.className); };
  function next() { const t = Date.now(); let m = Infinity; lines().forEach(x => { const o = N.ahead(x, t); [x.까지, o.멈춤 ? null : o.다음, x.마감때, x.바뀜 + N.RULE.old + MIN].forEach(v => { if (v != null && v > t && v < m) m = v; }); }); return m; }
  function plan() {
    clearTimeout(timer); timer = 0; if (!OH.ON('now') || document.hidden || !lines().length) return; const m = next(); if (m === Infinity) return;
    const gap = OH.S.tab === 'over' || OH.S.pub ? 15e3 : 60e3; timer = setTimeout(draw, Math.max(m - Date.now() + 400, drawn + gap - Date.now(), 500));
  }
  function draw() {
    if (document.hidden) return; if (typing()) { timer = setTimeout(draw, 3000); return; }
    drawn = Date.now(); was = null; const l = document.getElementById('list'), a = l ? l.scrollTop : 0, y = window.scrollY; OH.render(); if (l) l.scrollTop = a; if (window.scrollY !== y) window.scrollTo(0, y); plan();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && OH.ON('now') && lines().length) draw(); });
  addEventListener('ohpartner', () => { was = null; plan(); });
  OH.reg('now', { pipes: { liveLines, overNow }, after: plan, stop: () => { clearTimeout(timer); timer = 0; }, test: { lines, overNow, draw, tidy } });
})();
