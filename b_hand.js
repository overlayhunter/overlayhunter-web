


(function () {
  "use strict";
  const OH = window.OH, { esc, md, dOf } = OH.h, CARD = window.OHCARD; if (!CARD) return;
  const POS = { 2: 'BTN BB', 3: 'BTN SB BB', 4: 'CO BTN SB BB', 5: 'HJ CO BTN SB BB', 6: 'UTG HJ CO BTN SB BB', 7: 'UTG LJ HJ CO BTN SB BB', 8: 'UTG UTG+1 LJ HJ CO BTN SB BB', 9: 'UTG UTG+1 UTG+2 LJ HJ CO BTN SB BB', 10: 'UTG UTG+1 UTG+2 UTG+3 LJ HJ CO BTN SB BB' };
  Object.keys(POS).forEach(n => POS[n] = POS[n].split(' '));
  const ST = ['프리플랍', '플랍', '턴', '리버'], NEED = [0, 3, 4, 5], RANK = 'AKQJT98765432', SUIT = 'shdc', X = 'x';
  const KIND = ['하이카드', '원페어', '투페어', '트리플', '스트레이트', '플러시', '풀하우스', '포카드', '스트레이트 플러시'];
  const isCard = c => typeof c === 'string' && /^[2-9TJQKA][shdc]$/.test(c), isDay = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(dOf(s));
  const bb = x => +(x / 100).toFixed(2) + 'BB';
  const cents = s => { s = String(s ?? '').trim().replace(/\s*bb$/i, ''); return /^\d{1,4}(\.\d{1,2})?$/.test(s) ? Math.round(+s * 100) : NaN; };
  const pic = (c, h) => `<span class="hc" style="--h:${h}px">${isCard(c) ? c[0] === 'T' ? CARD[c] : CARD[c[1]].replace('>@<', '>' + c[0] + '<') : CARD['?']}</span>`;
  const txt = a => a.map(c => isCard(c) ? c[0].replace('T', '10') + { s: '♠', h: '♥', d: '♦', c: '♣' }[c[1]] : '?').join(' ');
  const deal = (x, i) => txt(x.board.slice(i === 1 ? 0 : NEED[i] - 1, NEED[i]));


  function rank(cs) {
    const v = cs.map(c => 14 - RANK.indexOf(c[0])), cnt = {}; v.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
    const of = k => Object.keys(cnt).map(Number).filter(x => cnt[x] >= k).sort((a, b) => b - a);
    const run5 = vs => { const s = new Set(vs); if (s.has(14)) s.add(1); for (let t = 14; t >= 5; t--) if ([0, 1, 2, 3, 4].every(i => s.has(t - i))) return t; return 0; };
    const hi = (n, ...no) => of(1).filter(x => !no.includes(x)).slice(0, n);
    const fs = [...SUIT].map(s => v.filter((_, i) => cs[i][1] === s)).find(a => a.length >= 5);
    if (fs) { const t = run5(fs); if (t) return [8, t]; }
    if (of(4).length) return [7, of(4)[0], ...hi(1, of(4)[0])];
    const t3 = of(3), p2 = of(2).filter(x => x !== t3[0]);
    if (t3.length && p2.length) return [6, t3[0], p2[0]];
    if (fs) return [5, ...fs.sort((a, b) => b - a).slice(0, 5)];
    const t = run5(v); if (t) return [4, t];
    if (t3.length) return [3, t3[0], ...hi(2, t3[0])];
    if (p2.length >= 2) return [2, p2[0], p2[1], ...hi(1, p2[0], p2[1])];
    if (p2.length) return [1, p2[0], ...hi(3, p2[0])];
    return [0, ...hi(5)];
  }
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0); return 0; };


  function run(h) {
    const n = h.n, P = POS[n], seats = P.map((_, i) => i), sb = n === 2 ? 0 : n - 2, big = n - 1;
    const start = seats.map(i => h.st[i] || h.st0), stack = start.slice(), put = seats.map(() => 0), tot = seats.map(() => 0), fold = seats.map(() => false);
    let dead = 0, cur = 0, last = 100, acted = [], street = 0, k = 0, raises = 0, bad = false; const steps = [], word = seats.map(() => '');
    const pot = () => tot.reduce((a, b) => a + b, 0) + dead, live = () => seats.filter(i => !fold[i]);
    const snap = (t, who = -1, kind = '') => { const s = { t, who, kind, street, board: h.board.slice(0, NEED[street]), stack: stack.slice(), put: put.slice(), fold: fold.slice(), word: word.slice(), pot: pot() }; steps.push(s); return s; };
    const pay = (i, x) => { x = Math.min(x, stack[i]); stack[i] -= x; put[i] += x; tot[i] += x; };
    const out = (pend, more) => Object.assign({ steps, pend, used: k, bad: bad || k < h.acts.length, street, start, stack, fold, pot: pot(), live: live() }, more);
    pay(sb, 50); pay(big, 100); if (h.ante) { dead = Math.min(100, stack[big]); stack[big] -= dead; } cur = 100;
    snap(`블라인드 0.5BB · 1BB${dead ? ` · 앤티 ${bb(dead)}` : ''}`);
    const back = () => {
      const s = seats.slice().sort((a, b) => put[b] - put[a]), d = put[s[0]] - put[s[1]]; if (d > 0 && !fold[s[0]]) { put[s[0]] -= d; tot[s[0]] -= d; stack[s[0]] += d; }
    };
    for (; street < 4; street++) {
      if (street) {
        seats.forEach(i => { put[i] = 0; if (!fold[i]) word[i] = ''; }); cur = 0; last = 100; raises = 0; acted = [];
        if (h.board.length < NEED[street]) { const s = street; street--; return out({ t: 'board', street: s, need: NEED[s] }); }
        snap(`${ST[street]} ${deal(h, street)}`, -1, 'board');
      }
      const o = !street ? seats : n === 2 ? [1, 0] : [sb, big, ...seats.slice(0, n - 2)]; let at = -1;
      for (;;) {
        const L = live(); if (L.length < 2) break;
        const alone = i => L.every(j => j === i || !stack[j]) && put[i] >= Math.max(...L.filter(j => j !== i).map(j => put[j]));
        const i = o.map((_, j) => o[(at + 1 + j) % n]).find(i => !fold[i] && stack[i] && (!acted[i] || put[i] < cur) && !alone(i));
        if (i === undefined) break;
        const all = put[i] + stack[i], others = L.some(j => j !== i && stack[j]), need = Math.min(cur - put[i], stack[i]);
        const can = { t: 'act', i, street, need, all, cur, check: put[i] >= cur, raise: others && all > cur && (!acted[i] || cur - put[i] >= last), min: Math.min(all, cur + last), pot: pot(), raises };
        const a = h.acts[k]; if (a === undefined) return out(can);
        let to = a[0] === 'r' ? +a.slice(1) : all, w = '';
        if (a === 'f' && !can.check) { fold[i] = true; w = '폴드'; }
        else if (a === 'k' && can.check) w = '체크';
        else if (!can.check && (a === 'c' || a === 'a' && all <= cur)) { pay(i, need); w = `콜 ${stack[i] ? '' : '올인 '}${bb(put[i])}`; }
        else if ((a === 'a' || a[0] === 'r') && can.raise && to > cur && (to >= all || to - cur >= last - 10)) {
          to = Math.min(to, all); const up = to - cur; pay(i, to - put[i]); raises++; if (up >= last - 10) last = up;
          w = `${stack[i] ? street ? cur ? '레이즈' : '벳' : raises === 1 ? '레이즈' : raises + 1 + '벳' : '올인'} ${bb(to)}`; cur = to;
        } else { bad = true; return out(can); }
        k++; acted[i] = true; at = o.indexOf(i); word[i] = w; snap(`${P[i]} ${w}`, i, a[0]);
      }
      back(); if (live().length < 2) break;
    }
    if (street > 3) street = 3;

    const L = live(), lv = [...new Set(L.map(i => tot[i]))].sort((a, b) => a - b), pots = [];
    lv.forEach((v, j) => { const lo = j ? lv[j - 1] : 0, hi = j === lv.length - 1 ? Infinity : v, x = seats.reduce((a, i) => a + Math.max(0, Math.min(tot[i], hi) - lo), 0) + (j ? 0 : dead); if (x) pots.push({ x, who: L.filter(i => tot[i] >= v), win: null }); });
    const seen = i => isCard(h.cards[i][0]) && isCard(h.cards[i][1]), full = h.board.length === 5 && h.board.every(isCard), made = {};
    if (full && L.length > 1) L.filter(seen).forEach(i => made[i] = rank(h.cards[i].concat(h.board)));
    pots.forEach((p, j) => {
      if (p.who.length === 1) p.win = p.who;
      else if (p.who.every(i => made[i])) { const top = p.who.reduce((a, i) => cmp(made[i], made[a]) > 0 ? i : a); p.win = p.who.filter(i => !cmp(made[i], made[top])); p.auto = true; }
      else { const w = (h.win[j] || []).filter(i => p.who.includes(i)); if (w.length) p.win = w; }
    });
    const res = { pots, made, end: true };
    if (pots.some(p => !p.win)) return out({ t: 'win' }, res);
    const got = seats.map(() => 0), sum = pot();
    pots.forEach(p => { const e = Math.floor(p.x / p.win.length); p.win.forEach((i, j) => got[i] += e + (j ? 0 : p.x - e * p.win.length)); });
    got.forEach((x, i) => { stack[i] += x; put[i] = 0; });
    const ws = [...new Set(pots.flatMap(p => p.win))], split = ws.length > 1 && pots.every(p => p.win.length === ws.length);
    const s = snap(ws.map(i => `${P[i]} ${split ? '나눠 가짐' : '승리'} ${bb(got[i])}${made[i] ? ` (${KIND[made[i][0]]})` : ''}`).join(' · '), -1, 'end'); s.win = ws; s.show = L.length > 1;
    return out(null, Object.assign(res, { got, net: seats.map(i => stack[i] - start[i]) }));
  }


  const newId = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
  const int = (x, lo, hi, def) => Number.isInteger(x) && x >= lo && x <= hi ? x : def;
  function clean(o) {
    o = o && typeof o === 'object' ? o : {}; const n = int(o.n, 2, 10, 8), used = new Set(), A = x => Array.isArray(x) ? x : [];
    const one = c => { if (!isCard(c) || used.has(c)) return X; used.add(c); return c; };
    const cards = Array.from({ length: n }, (_, i) => A(A(o.cards)[i]).slice(0, 2).map(one).sort((a, b) => (RANK + X).indexOf(a[0]) - (RANK + X).indexOf(b[0]))), board = A(o.board).slice(0, 5).map(one), acts = A(o.acts).slice(0, 200), cut = acts.findIndex(a => typeof a !== 'string' || !/^([fkca]|r\d{1,6})$/.test(a));
    let gap = [...new Set(A(o.gap).filter(p => int(p, 0, 9, -1) >= 0))].sort((a, b) => a - b); if (n + gap.length > 10 || gap.some(p => p >= n + gap.length)) gap = [];
    const open = [...Array(n + gap.length).keys()].filter(p => !gap.includes(p)), ps = open.includes(o.ps) ? o.ps : open[0];
    return { gap, ps, id: str(o.id, 24).replace(/\W/g, '') || newId(), 날짜: isDay(o.날짜) ? o.날짜 : OH.TODAY, 대회: str(o.대회, 60), n, ante: o.ante === 0 ? 0 : 1, hero: int(o.hero, 0, n - 1, Math.max(0, n - 3)), st0: int(o.st0, 1, 999999, 3000), st: Array.from({ length: n }, (_, i) => int(A(o.st)[i], 1, 999999, 0)),
      cards, board, acts: cut < 0 ? acts : acts.slice(0, cut), win: A(o.win).slice(0, 10).map(w => A(w).filter(i => int(i, 0, n - 1, -1) >= 0)), 메모: str(o.메모, 500) };
  }
  const load = () => { const o = OH.store.obj('핸드첩'); return { recs: (Array.isArray(o.recs) ? o.recs : []).filter(x => x && typeof x === 'object').map(clean), draft: o.draft && typeof o.draft === 'object' ? clean(o.draft) : null }; };
  let db = load(), open = false, mode = 'list', h = null, view1 = null, guest = false, at = 0, pk = null, amt = '', err = '', note = '', ask = '', each1 = false, play = 0;
  let seatMode = 'me', rz = false, setFlag = false, fix = null, back = null;
  const BAD = '⚠ 저장이 안 됐습니다. 이 기기의 저장 공간을 확인해 주세요.';
  const put = ch => { const n = Object.assign({}, db, ch); if (!OH.store.set('핸드첩', n)) { note = BAD; return false; } db = n; return true; };
  const keep = () => put({ draft: h });
  const into = x => db.recs.some(y => y.id === x.id) ? db.recs.map(y => y.id === x.id ? x : y) : db.recs.concat(x);
  const stash = () => {
    const x = db.draft; if (!x || !x.acts.length) return true; if (!put({ recs: into(x), draft: null })) return false; note = '쓰던 핸드는 목록에 넣어 두었습니다.'; return true;
  };

  const css = document.createElement('style');
  css.textContent = `.hd{max-width:720px;margin:0 auto}.hd .hc{display:inline-block;line-height:0;vertical-align:top;isolation:isolate;text-align:left}.hd .cs{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.hd .cs button{padding:0;border:0;background:none;min-height:44px}
.hd .empty{border:1.5px dashed var(--faint);border-radius:5px;width:40px;height:56px;display:inline-flex;align-items:center;justify-content:center;color:var(--faint)}.hd .on .empty{border-color:var(--point);color:var(--point)}
.hd .rk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:8px 0}.hd .rk button{padding:0;min-width:0;min-height:44px;font-weight:700}.hd .su{display:flex;gap:10px;margin:8px 0;min-height:76px;align-items:center;flex-wrap:wrap}.hd .su button{padding:0;border:0;background:none;min-height:0}
.hd .turn{font-size:20px;font-weight:700}.hd .log{font-size:14px;line-height:1.7;overflow-wrap:anywhere}.hd .log b{color:var(--dim);font-weight:600;margin-right:4px}.hd .log .me{color:var(--point)}
.hd .acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}.hd .amt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:8px;margin-top:8px}.hd .stk{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:8px}.hd .stk label{font-size:13px;color:var(--dim)}
.hd .tb{position:relative;width:100%;height:390px;margin:4px 0 0;font-variant-numeric:tabular-nums}.hd .felt{position:absolute;inset:9% 9% 11%;border:2px solid var(--line);border-radius:999px;background:var(--card)}
.hd .mid{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);text-align:center;width:166px}.hd .mid .cs{justify-content:center;flex-wrap:nowrap;gap:3px;min-height:46px;margin-top:4px}.hd .mid b{font-size:18px}
.hd .seat{position:absolute;transform:translate(-50%,-50%);width:66px;text-align:center;font-size:12px;line-height:1.3}.hd .seat .cs{justify-content:center;flex-wrap:nowrap;gap:2px;margin-bottom:2px}
.hd .pl{border:1px solid var(--line);border-radius:10px;background:var(--card2);padding:3px 2px}.hd .pl b{display:block;font-size:13px}.hd .seat.me .pl b{color:var(--point)}.hd .seat.now .pl{border-color:var(--point);box-shadow:0 0 0 1px var(--point)}.hd .seat.out{opacity:.38}.hd .seat.win .pl{border-color:var(--ok);box-shadow:0 0 0 1px var(--ok)}
.hd .bet{display:block;margin-top:2px;font-weight:700;white-space:nowrap;min-height:16px;letter-spacing:-.3px}.hd .cap{font-size:17px;line-height:1.35;font-weight:700;min-height:50px;display:flex;align-items:center;justify-content:center;text-align:center;overflow-wrap:anywhere}
.hd .cap.fin{color:var(--ok)}.hd .ctl{display:grid;grid-template-columns:64px minmax(0,1fr) 116px;gap:10px;align-items:center}.hd .ctl button{min-height:52px;font-size:17px;padding:0}.hd .meta{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hd input[type=range]{padding:0;border:0;background:none;accent-color:var(--point)}
.hd .bar{position:sticky;bottom:-28px;z-index:2;background:var(--bg);padding:0 0 8px}.hd .bar input{height:44px;min-height:0;margin:0;width:100%}.hd .log{margin-top:8px}
.hd .item{width:100%;background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;justify-content:flex-start;text-align:left;gap:10px;padding:10px 0}.hd .item .n{flex:1;min-width:0}.hd .item .n span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hd .item .m{font-weight:700;white-space:nowrap}
.hd button,.hd input,.hd select{min-height:44px}.hd button{min-width:44px}
.hd .rk{grid-template-columns:repeat(auto-fill,minmax(46px,1fr))}.hd .rk button{min-height:48px;font-size:18px}
.hd .suits{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:8px 0 0}.hd .suits button{min-height:52px;font-size:28px;padding:0;background:#fff;color:#111;border-color:#888}.hd .suits button[data-c]{min-height:84px;background:none;border:0}.hd .suits button[data-s=h]{color:#c4161c}.hd .suits button[data-s=d]{color:#1257b8}.hd .suits button[data-s=c]{color:#137333}.hd .suits button.on{outline:4px solid var(--point);outline-offset:1px}
.hd .set{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.hd .set label{font-size:13px;color:var(--dim);display:flex;flex-direction:column;justify-content:flex-end;gap:2px;min-width:0}.hd .set input,.hd .set select{width:100%;min-width:0}
.hd .modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0 4px}.hd .modes button{padding:0 2px;font-size:15px}.hd .modes button.on{background:var(--point);color:var(--point-ink);border-color:var(--point);font-weight:700}
.hd .how{font-size:16px;font-weight:700;min-height:24px;text-align:center;margin:4px 0}
.hd .pick{position:relative;width:100%;height:370px;margin:2px 0 6px;font-variant-numeric:tabular-nums}.hd .pick.ten{height:400px}.hd .pick .felt{inset:9% 11% 9%}
.hd .pick .mid{top:50%;width:150px}.hd .pick .mid .cs{min-height:0}
.hd .sp{position:absolute;transform:translate(-50%,-50%);width:58px;height:52px;min-height:44px;padding:1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;line-height:1.2;font-size:12px;border:1px solid var(--line);border-radius:10px;background:var(--card2);color:var(--ink);white-space:nowrap;letter-spacing:-.4px}
.hd .sp b{font-size:13px}.hd .sp.me{border:2px solid var(--point)}.hd .sp.me b{color:var(--point)}.hd .sp.fold{opacity:.42}.hd .sp.gap{border-style:dashed;background:none;color:var(--faint)}
.hd .sp.now{width:74px;height:66px;font-size:13px;background:var(--point);color:var(--point-ink);border-color:var(--point);box-shadow:0 0 0 4px var(--ink);z-index:1}.hd .sp.now b{font-size:15px;color:var(--point-ink)}
.hd .sp i{position:absolute;font-style:normal;font-weight:800;font-size:11px;line-height:16px;min-width:16px;border-radius:8px;top:-8px;padding:0 3px}.hd .sp .d{right:-5px;background:#fff;color:#111;border:1px solid #111}.hd .sp .my{left:-5px;background:var(--point);color:var(--point-ink)}
.hd .big{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}.hd .big button{min-height:56px;font-size:19px;font-weight:700;padding:0 4px}
.hd .sizes{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:8px}
.hd .line{width:100%;justify-content:flex-start;text-align:left;gap:10px;margin:4px 0;padding:6px 10px;line-height:1.35;white-space:normal;overflow-wrap:anywhere}.hd .line b{flex:none;width:62px;font-size:13px;color:var(--dim)}.hd .line span{flex:1;min-width:0}.hd .line em{flex:none;font-style:normal;font-size:13px;color:var(--faint)}
.hd .tb.ten{height:390px}.hd .tb.ten .seat:not(.me) .hc{--h:34px!important}.hd .tb.ten .seat.me .hc{--h:42px!important}.hd .tb.ten .seat{width:60px;font-size:11px}.hd .tb.ten .pl b{font-size:12px}.hd .tb.ten .mid{width:130px}
@media (min-width:600px){.hd .tb.ten{height:500px}.hd .tb.ten .seat{width:80px;font-size:12px}.hd .tb.ten .mid{width:220px}.hd .pick{height:430px}.hd .pick.ten{height:450px}.hd .sp{width:72px}.hd .sp.now{width:90px}
  .hd .tb{height:440px}.hd .felt{inset:11% 7% 13%}.hd .seat{width:92px;font-size:13px}.hd .mid{width:240px}.hd .mid .hc{--h:56px!important}}`;
  document.head.appendChild(css);


  function table(x, s) {
    return `<div class="tb${x.n > 9 ? ' ten' : ''}" role="img" aria-label="${esc(s.t)}, 팟 ${bb(s.pot)}"><div class="felt"></div><div class="mid"><span class="sub">${ST[s.street]}</span><br><b>팟 ${bb(s.pot)}</b><div class="cs">${s.board.map(c => pic(c, 42)).join('')}</div></div>
      ${POS[x.n].map((p, i) => {
        const a = Math.PI / 2 + ((i - x.hero + x.n) % x.n) * 2 * Math.PI / x.n, me = i === x.hero, cs = x.cards[i], see = me || s.show && !s.fold[i] && cs.length;
        return `<div class="seat${me ? ' me' : ''}${s.who === i ? ' now' : ''}${s.fold[i] ? ' out' : ''}${s.win && s.win.includes(i) ? ' win' : ''}" style="left:${(50 + 39.5 * Math.cos(a)).toFixed(1)}%;top:${(47 + 39 * Math.sin(a)).toFixed(1)}%">
          ${see ? `<div class="cs">${[0, 1].map(j => pic(cs[j], me ? 52 : 38)).join('')}</div>` : ''}<div class="pl"><b>${p}</b>${s.stack[i] ? bb(s.stack[i]) : s.kind === 'end' ? '0BB' : '올인'}</div>${s.kind === 'end' ? '' : `<span class="bet">${s.word[i] ? esc(s.word[i]) : s.put[i] ? bb(s.put[i]) : ''}</span>`}</div>`;
      }).join('')}</div>`;
  }
  function frames(x) {
    const r = run(x), out = [];
    r.steps.forEach(s => { const p = out[out.length - 1]; if (p && p.kind === 'f' && s.kind === 'f' && p.street === s.street) out[out.length - 1] = Object.assign({}, s, { t: p.t.replace(/ 폴드$/, '') + ' · ' + s.t }); else out.push(s); });
    if (r.pend) out[out.length - 1] = Object.assign({}, out[out.length - 1], { tail: '여기까지 적었습니다' });
    return Object.assign(r, { frames: out });
  }
  const name = x => `${POS[x.n][x.hero]} ${txt(x.cards[x.hero])}`.trim();
  const net = (x, r) => r.net ? (r.net[x.hero] > 0 ? '+' : r.net[x.hero] < 0 ? '−' : '') + bb(Math.abs(r.net[x.hero])) : '미완성';
  const seenSt = (r, i) => r.steps.some(s => s.kind === 'board' && s.street === i);
  function log(x, r) {
    const o = ['', '', '', '']; r.steps.forEach((s, j) => { if (s.kind !== 'board' && s.kind !== 'end' && j) o[s.street] += (o[s.street] ? ' → ' : '') + `<span${s.who === x.hero ? ' class="me"' : ''}>${esc(s.t)}</span>`; });
    return `<div class="log">${ST.map((t, i) => o[i] || seenSt(r, i) ? `<div><b>${t}${i ? ' ' + deal(x, i) : ''}</b>${o[i]}</div>` : '').join('')}</div>`;
  }

  function screen() {
    const f = frames(view1).frames; at = Math.max(0, Math.min(f.length - 1, at)); const s = f[at];
    return [table(view1, s), `<div class="cap${s.kind === 'end' ? ' fin' : ''}" role="status">${esc(s.t)}${s.tail ? `<br>${s.tail}` : ''}</div>`];
  }
  const head = (t, b, own) => `<div class="row" style="justify-content:space-between;margin-bottom:8px;flex-wrap:nowrap"><h1 style="margin:0;min-width:0;overflow-wrap:anywhere">${t}</h1>${b}</div><div role="status">${note && !own ? `<div class="band soft">${esc(note)}</div>` : ''}</div>`;
  function viewer() {
    const x = view1, r = frames(x), last = r.frames.length - 1, [tb, cap] = screen();
    return head(esc(name(x)), '<button class="sm" style="flex:none" data-b="hand.list">‹ 핸드 목록</button>', !guest) + `
      ${guest ? '<div class="band soft">받은 링크의 핸드입니다.<div class="row" style="margin-top:8px"><button class="sm" data-b="hand.take">내 핸드첩에 담기</button></div></div>' : `<div class="sub meta" role="status">${note ? `<b>${esc(note)}</b>` : `${x.n}명 · 결과 ${net(x, r)} · ${md(x.날짜)}${x.대회 ? ' · ' + esc(x.대회) : ''}`}</div>`}
      <div id="hd_v">${tb}</div>
      <div class="bar"><div id="hd_c">${cap}</div><div class="ctl" data-form="hand"><button data-b="hand.go" data-n="-1" aria-label="이전" ${at ? '' : 'disabled'}>‹</button><input type="range" data-f="at" min="0" max="${last}" value="${at}" aria-label="장면 고르기"><button class="main" data-b="hand.go" data-n="${at < last ? 1 : 0}">${at < last ? '다음 ›' : '처음부터'}</button></div></div>
      <div class="row" style="margin-top:8px"><button class="sm" data-b="hand.auto" aria-pressed="${!!play}">${play ? '멈추기' : '저절로 넘기기'}</button><button class="sm" data-b="hand.share">친구에게 보낼 글 복사</button>${guest ? '' : `<button class="sm" data-b="hand.edit">고치기</button><button class="sm" data-b="hand.del">${ask === 'del' ? '한 번 더 누르면 지워집니다' : '지우기'}</button>`}</div>
      <h2>적은 순서</h2>${log(x, r)}${x.메모 && !guest ? `<h2>메모</h2><div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.메모)}</div>` : ''}`;
  }
  const row = x => { const r = run(x); return `<button class="item" data-b="hand.show" data-id="${x.id}"><span class="cs" style="flex:none">${[0, 1].map(j => pic(x.cards[x.hero][j], 42)).join('')}</span><span class="n"><span>${POS[x.n][x.hero]} · ${esc(r.steps[r.steps.length - 1].t)}</span><span class="sub">${md(x.날짜)}${x.대회 ? ' · ' + esc(x.대회) : ''}</span></span><span class="m">${net(x, r)}</span></button>`; };
  const sorted = () => db.recs.slice().sort((a, b) => b.날짜.localeCompare(a.날짜) || b.id.localeCompare(a.id));
  function list() {
    return head('핸드 다시보기', inBank() ? '<button class="sm" style="flex:none" data-b="hand.close">‹ 내 기록</button>' : '') + `
      <div class="sub" style="margin-bottom:12px">테이블 그림의 자리를 눌러 핸드를 넣으면, 한 단계씩 넘겨 볼 수 있습니다.</div>
      <div class="row"><button class="main" style="flex:1" data-b="hand.new">＋ 핸드 적기</button>${db.draft ? '<button data-b="hand.resume">쓰던 핸드 이어 적기</button>' : ''}</div>
      ${OH.ON('club') ? '<div class="row" style="margin-top:8px"><button style="flex:1;min-height:48px" data-b="club.go">🏆 자랑 카드 만들기</button></div>' : ''}
      <h2>적어 둔 핸드 ${db.recs.length}개</h2>${sorted().map(row).join('') || '<div class="note">아직 없습니다.</div>'}
      ${pend ? `<div class="band soft" role="alert" id="hd_ask"><b>핸드 ${pend.n}개를 가져옵니다.</b> 지금 있는 ${db.recs.length}개는 그대로 둡니다.<div class="row" style="margin-top:8px"><button class="main" data-b="hand.yes">가져오기</button><button data-b="hand.no">그만두기</button></div></div>` : ''}
      <div class="row" style="margin-top:16px"><button class="sm" data-b="hand.out" ${db.recs.length ? '' : 'disabled'}>파일로 보관</button><button class="sm" data-b="hand.pick">파일 불러오기</button></div>
      <div data-form="hand" hidden><input type="file" id="hd_file" accept=".json,application/json" data-f="file"></div>
      <div class="note">🔒 이 기기에만 저장됩니다. 폰을 바꾸거나 인터넷 기록을 지우면 사라지니, 가끔 '파일로 보관'을 눌러 두세요. 대회 기록 보관 파일에는 핸드가 안 들어갑니다.</div>${OH.ON('my') ? '<button style="width:100%;margin-top:8px" data-b="my.go">내 정보 · 한 번에 옮기기 ›</button>' : ''}`;
  }


  const used = () => new Set(h.cards.flat().concat(h.board).filter(isCard));
  const slot = (key, a, n, size = 56) => `<div class="cs">${Array.from({ length: n }, (_, j) => `<button data-b="hand.slot" data-k="${key}" data-j="${j}" class="${pk && pk.k === key && j === a.length ? 'on' : ''}" aria-label="카드 ${j + 1} ${a[j] ? txt([a[j]]) + ' 지우기' : '고르기'}">${a[j] ? pic(a[j], size) : '<span class="empty">＋</span>'}</button>`).join('')}</div>`;
  const MARK = { s: '♠', h: '♥', d: '♦', c: '♣' }, SNAME = { s: '스페이드', h: '하트', d: '다이아', c: '클로버' };
  function picker(key) {
    if (!pk || pk.k !== key) return ''; const u = used();
    const suits = [...SUIT].map(s => pk.r ? `<button data-b="hand.card" data-c="${pk.r + s}" data-s="${s}" aria-label="${txt([pk.r + s])}" ${u.has(pk.r + s) ? 'disabled' : ''}>${pic(pk.r + s, 74)}</button>`
      : `<button data-b="hand.suit" data-s="${s}" class="${pk.s === s ? 'on' : ''}" aria-pressed="${pk.s === s}" aria-label="${SNAME[s]}">${MARK[s]}</button>`).join('');
    const ranks = [...RANK].map(r => { const lab = r === 'T' ? '10' : r;
      return pk.s && !pk.r ? `<button data-b="hand.card" data-c="${r + pk.s}" aria-label="${txt([r + pk.s])}" ${u.has(r + pk.s) ? 'disabled' : ''}>${lab}${MARK[pk.s]}</button>`
        : `<button data-b="hand.rank" data-r="${r}" class="${pk.r === r ? 'on' : ''}" ${[...SUIT].every(s => u.has(r + s)) ? 'disabled' : ''}>${lab}</button>`; }).join('');
    return `<div class="suits">${suits}</div><div class="rk">${ranks}<button data-b="hand.card" data-c="x" aria-label="기억 안 남">?</button></div>
      <div class="note">무늬와 숫자를 한 번씩 누르세요. 기억이 안 나면 ? 를 누르세요.</div>`;
  }
  const arr = k => k === 'b' ? h.board : h.cards[+k];
  const room = k => { if (k !== 'b') return 2; const p = run(h).pend; return p && p.t === 'board' ? p.need : h.board.length; };


  const chairs = x => x.n + x.gap.length, taken = x => [...Array(chairs(x)).keys()].filter(p => !x.gap.includes(p));
  const eng = (x, p) => { const o = taken(x); return (x.hero + o.indexOf(p) - o.indexOf(x.ps) + 2 * x.n) % x.n; };
  const phys = (x, i) => { const o = taken(x); return o[(o.indexOf(x.ps) + i - x.hero + 2 * x.n) % x.n]; };
  const btnI = n => n > 2 ? n - 3 : 0;
  const followPk = was => { if (pk && pk.k === String(was)) pk.k = String(h.hero); };
  function meHere(p) {
    const i = eng(h, p), was = h.hero; if (i === was) return;
    const c = h.cards[was]; h.cards[was] = h.cards[i]; h.cards[i] = c; h.hero = i; h.ps = p; followPk(was);
  }
  function btnHere(p) {
    const o = taken(h), n = h.n, was = h.hero, hero = (btnI(n) + o.indexOf(h.ps) - o.indexOf(p) + 2 * n) % n, d = (hero - was + n) % n; if (!d) return;
    const turn = a => a.map((_, i) => a[(i - d + n) % n]); h.cards = turn(h.cards); h.st = turn(h.st); h.hero = hero; h.win = []; followPk(was);
  }
  function gapHere(p) {
    const empty = h.gap.includes(p);
    if (!empty && p === h.ps) { note = '내가 앉은 자리는 비울 수 없습니다.'; return; }
    if (!empty && h.n <= 2) { note = '두 명보다 적게는 안 됩니다.'; return; }
    const T = chairs(h), button = phys(h, btnI(h.n)), who = {}, was = h.hero; taken(h).forEach(q => { const i = eng(h, q); who[q] = [h.cards[i], h.st[i]]; });
    h.gap = empty ? h.gap.filter(q => q !== p) : h.gap.concat(p).sort((a, b) => a - b); h.n = T - h.gap.length;
    const o = taken(h); let b = button; while (!o.includes(b)) b = (b - 1 + T) % T;
    h.hero = (btnI(h.n) + o.indexOf(h.ps) - o.indexOf(b) + 2 * h.n) % h.n; h.cards = Array(h.n); h.st = Array(h.n);
    o.forEach(q => { const i = eng(h, q), v = who[q] || [[], 0]; h.cards[i] = v[0]; h.st[i] = v[1]; }); h.win = []; followPk(was);
  }

  const setOpen = () => setFlag || !h.acts.length && !h.board.length;
  function pickTable(r) {
    const P = POS[h.n], p = r.pend, set = setOpen(), T = chairs(h), s = r.steps[r.steps.length - 1], now = p && p.t === 'act' ? p.i : -1;
    const board = h.board.filter((_, j) => j < NEED[r.street]);
    return `<div class="pick${T > 9 ? ' ten' : ''}" id="hd_tb"><div class="felt"></div><div class="mid"><span class="sub">${ST[r.street]}</span><br><b>팟 ${bb(r.pot)}</b><div class="cs">${board.map(c => pic(c, 34)).join('')}</div></div>
      ${[...Array(T).keys()].map(q => {
        const a = Math.PI / 2 + q * 2 * Math.PI / T, pos = `style="left:${(50 + 40 * Math.cos(a)).toFixed(1)}%;top:${(50 + 42 * Math.sin(a)).toFixed(1)}%"`;
        if (h.gap.includes(q)) return set ? `<button class="sp gap" data-b="hand.gap" data-s="${q}" ${pos} aria-label="빈자리">빈자리</button>` : `<div class="sp gap" ${pos}>빈자리</div>`;
        const i = eng(h, q), me = i === h.hero, cls = `sp${me ? ' me' : ''}${i === now ? ' now' : ''}${r.fold[i] ? ' fold' : ''}`;
        const under = s.word[i] ? esc(s.word[i]) : s.put[i] ? bb(s.put[i]) : r.stack[i] ? bb(r.stack[i]) : '올인';
        const inner = `<b>${P[i]}</b><span>${under}</span>${i === now && under !== bb(r.stack[i]) ? `<span>남은 ${bb(r.stack[i])}</span>` : ''}${i === btnI(h.n) ? '<i class="d" title="딜러 버튼">D</i>' : ''}${me ? '<i class="my">나</i>' : ''}`;
        return set ? `<button class="${cls}" data-b="hand.hero" data-i="${i}" data-s="${q}" ${pos}>${inner}</button>` : `<div class="${cls}" ${pos}>${inner}</div>`;
      }).join('')}</div>`;
  }
  function modes() {
    const locked = h.acts.length || h.board.length, how = { me: '내가 앉았던 자리를 누르세요', btn: '딜러 버튼(D)이 있던 자리를 누르세요', gap: '빈자리였던 곳을 누르세요 (다시 누르면 앉음)' };
    return `<div class="modes">${[['me', '내 자리'], ['btn', '딜러 버튼'], ['gap', '빈자리']].map(([k, l]) => `<button data-b="hand.mode" data-m="${k}" class="${seatMode === k ? 'on' : ''}" aria-pressed="${seatMode === k}" ${k === 'gap' && locked ? 'disabled' : ''}>${l}</button>`).join('')}</div><div class="how">${how[seatMode]}</div>`;
  }

  function ahead(p) {
    const out = [], x = Object.assign({}, h, { acts: h.acts.slice(0, run(h).used) }); let q = p;
    while (!q.street && !q.check) { x.acts = x.acts.concat('f'); q = run(x).pend; if (!q || q.t !== 'act' || q.street || q.i === p.i || out.includes(q.i)) break; out.push(q.i); }
    return out;
  }
  function sizes(p) {
    const c = p.street === 0 ? p.raises ? [2.5, 3, 4].map(m => [m + '배', p.cur * m]) : [2, 2.2, 2.5, 3].map(m => [m + 'BB', m * 100]) : [33, 50, 75, 100].map(q => [q + '%', p.cur + (p.pot + p.need) * q / 100]);
    return c.map(([l, v]) => [l, Math.round(v / 10) * 10]).filter(([, v]) => v >= p.min && v < p.all);
  }
  const fixBox = () => !fix ? '' : `<div class="box" id="hd_fix"><div class="turn">틀린 카드를 누르고 새로 고르세요</div><div class="cs">${fix.js.map(j => `<button data-b="hand.swap" data-j="${j}" class="${pk && pk.k === fix.k && pk.j === j ? 'on' : ''}" aria-label="${txt([arr(fix.k)[j]])} 바꾸기">${pic(arr(fix.k)[j], 56)}</button>`).join('')}</div>${picker(fix.k)}<div class="row" style="margin-top:8px"><button data-b="hand.check">그대로 두고 확인 화면으로</button></div></div>`;
  function playBox() {
    const r = run(h), P = POS[h.n], p = r.pend; let b = '';
    if (r.bad && !(p && p.t === 'board')) b += '<div class="band">⚠ 스택이나 앤티를 바꿔서 적어 둔 순서가 여기서부터 안 맞습니다. 값을 되돌리거나, 여기서 새로 누르면 뒤는 지워집니다.</div>';
    if (p && p.t === 'act') {
      const s = sizes(p), sk = ahead(p), can = p.raise && p.min < p.all, verb = p.cur ? '레이즈' : '벳';
      b += `<div class="turn">${P[p.i]}${p.i === h.hero ? ' (나)' : ''} 차례</div>
        <div class="big">${p.check ? '<button data-b="hand.act" data-a="k">체크</button>' : `<button data-b="hand.act" data-a="f">폴드</button><button data-b="hand.act" data-a="c">콜 ${bb(p.need)}${p.need === r.stack[p.i] ? ' (올인)' : ''}</button>`}${can ? `<button data-b="hand.raise" class="${rz ? 'on' : ''}" aria-expanded="${rz}">${verb}</button>` : ''}${p.raise ? `<button data-b="hand.act" data-a="a">올인 ${bb(p.all)}</button>` : ''}</div>
        ${can && rz ? `${s.length ? `<div class="sizes">${s.map(([l, v]) => `<button data-b="hand.act" data-a="r${v}">${l}${l.endsWith('BB') ? '' : ' · ' + bb(v)}</button>`).join('')}</div>` : ''}
        <div class="amt" data-form="hand"><input inputmode="decimal" maxlength="7" data-f="amt" value="${esc(amt)}" placeholder="${bb(p.min)}부터" aria-label="${verb} 크기(BB)" autocomplete="off"><button data-b="hand.size">${p.cur ? '이만큼으로 레이즈' : '이만큼 벳'}</button></div>${err ? `<div class="band" role="alert">${esc(err)}</div>` : ''}` : ''}
        ${sk.length ? `<div class="sub" style="margin-top:12px">여기까지 모두 폴드 — 다음에 친 사람을 누르세요</div><div class="chips">${sk.map(i => `<button data-b="hand.skip" data-i="${i}">${P[i]}${i === h.hero ? ' (나)' : ''}</button>`).join('')}</div>` : ''}`;
    } else if (p && p.t === 'board') {
      if (!pk || pk.k !== 'b' && !pk.hand) pk = { k: 'b', r: '' };
      b += `<div class="turn">${ST[p.street]} 카드</div>${slot('b', h.board, p.need)}${picker('b')}`;
    } else {
      b += `<div class="turn">${p ? '누가 이겼나요?' : esc(r.steps[r.steps.length - 1].t)}</div>`;
      if (r.live.length > 1) {
        b += r.live.filter(i => i !== h.hero).map(i => `<div class="row" style="margin-top:8px"><b style="min-width:64px">${P[i]}</b>${slot(String(i), h.cards[i], 2, 50)}</div>${picker(String(i))}`).join('') + '<div class="note">보인 카드를 넣으면 승자를 저절로 셉니다. 못 봤으면 비워 두고 아래에서 고르세요.</div>';
        r.pots.forEach((q, j) => { if (!q.auto && q.who.length > 1) b += `<div class="sub" style="margin-top:8px">${r.pots.length > 1 ? (j ? '사이드 팟 ' : '메인 팟 ') : '팟 '}${bb(q.x)} — 비겼으면 여럿 고르기</div><div class="chips">${q.who.map(i => `<button data-b="hand.win" data-p="${j}" data-i="${i}" class="${q.win && q.win.includes(i) ? 'on' : ''}" aria-pressed="${!!(q.win && q.win.includes(i))}">${P[i]}${i === h.hero ? ' (나)' : ''}</button>`).join('')}</div>`; });
      }
      if (r.net) b += `<div class="kv big"><span>내 결과</span><b>${net(h, r)}</b></div>`;
    }
    return `${pickTable(r)}${back ? '<div class="band soft">고를 줄부터 다시 눌러 주세요. 그 뒤에 적었던 행동은 새로 누릅니다.<div class="row" style="margin-top:8px"><button data-b="hand.restore">안 고치고 그대로 두기</button></div></div>' : ''}<div class="box" id="hd_turn" style="margin-top:0">${b}</div>${h.acts.length || h.board.length ? '<div class="row"><button class="sm" data-b="hand.undo">↶ 하나 되돌리기</button></div>' : ''}${log(h, r)}`;
  }
  function edit() {
    const P = POS[h.n], lock = h.acts.length || h.board.length, N = (f, v, ph, lab) => `<input inputmode="decimal" maxlength="7" data-f="${f}" value="${v}" placeholder="${ph}" aria-label="${esc(lab)}" autocomplete="off">`;
    return head('핸드 적기', '<button class="sm" style="flex:none" data-b="hand.list">‹ 핸드 목록</button>') + fixBox() + `
      <h2 style="margin-top:8px">1. 내 카드</h2>${slot(String(h.hero), h.cards[h.hero], 2)}${fix ? '' : picker(String(h.hero))}
      <h2 id="hd_set">2. 자리를 정하고 차례대로 누르기</h2>
      ${setOpen() ? `<div class="set" data-form="hand"><label>사람 수<select data-f="n" ${lock ? 'disabled' : ''}>${Object.keys(POS).map(n => `<option value="${n}" ${+n === h.n ? 'selected' : ''}>${n}명</option>`).join('')}</select></label>
        <label>${each1 ? '나머지 스택 (BB)' : '모두 스택 (BB)'}${N('st0', h.st0 / 100, '30', '모두의 스택')}</label>
        <label>앤티<select data-f="ante"><option value="1" ${h.ante ? 'selected' : ''}>BB 앤티</option><option value="0" ${h.ante ? '' : 'selected'}>없음</option></select></label></div>
      <div class="row" style="margin-top:8px"><button class="sm" data-b="hand.each" aria-expanded="${each1}">${each1 ? '모두 같은 스택으로' : '사람마다 스택 다르게'}</button></div>
      ${each1 ? `<div class="stk" data-form="hand">${P.map((p, i) => `<label>${p}${N('s' + i, h.st[i] ? h.st[i] / 100 : '', h.st0 / 100, p + ' 스택')}</label>`).join('')}</div>` : ''}
      ${lock ? '<div class="note">순서를 적은 뒤에는 사람 수를 못 바꿉니다.</div><div class="row"><button data-b="hand.set">자리 바꾸기 닫기</button></div>' : ''}${modes()}`
      : `<div class="row"><button data-b="hand.set" style="flex:1">${h.n}명 · 나 ${P[h.hero]} · 자리·스택 바꾸기</button></div>`}
      <div id="hd_p">${playBox()}</div>
      <h2 id="hd_note">3. 남길 말 (안 적어도 됨)</h2><div class="form" data-form="hand"><label>날짜<input type="date" data-f="날짜" value="${esc(h.날짜)}"></label><label>펍·대회<input data-f="대회" maxlength="60" value="${esc(h.대회)}"></label><label class="wide">메모<textarea data-f="메모" maxlength="500" placeholder="그때 왜 그렇게 쳤는지, 다음엔 어떻게 할지">${esc(h.메모)}</textarea></label></div>
      <div class="row" style="margin-top:12px"><button class="main" style="flex:1" data-b="hand.save" ${h.acts.length ? '' : 'disabled'}>다 넣었어요 · 확인하기</button><button data-b="hand.drop">${ask === 'drop' ? '한 번 더 누르면 버려집니다' : '버리기'}</button></div>`;
  }


  function check() {
    const r = run(h), P = POS[h.n], who = i => P[i] + (i === h.hero ? ' (나)' : '');
    const line = (g, lab, t, more = '') => `<button class="line" data-b="hand.fix" data-g="${g}"${more}><b>${lab}</b><span>${t}</span><em>고치기 ›</em></button>`;
    const own = h.st.map((v, i) => v && v !== h.st0 ? `${P[i]} ${bb(v)}` : '').filter(Boolean), acts = [];
    let k = 0;
    r.steps.forEach((s, j) => {
      if (!j || s.kind === 'end') return;
      if (s.kind === 'board') { acts.push({ board: s.street, t: deal(h, s.street) }); return; }
      const q = acts[acts.length - 1];
      if (s.kind === 'f' && q && q.f && q.street === s.street) q.who.push(who(s.who)); else acts.push({ k, street: s.street, f: s.kind === 'f', who: [who(s.who)], word: s.word[s.who] });
      k++;
    });
    const shown = r.live.length > 1 ? r.live.filter(i => i !== h.hero && h.cards[i].length) : [];
    return head('이렇게 넣으셨습니다. 맞습니까?', '') + `<div class="sub" style="margin-bottom:6px">틀린 줄을 누르면 거기로 돌아가 고칩니다.</div>
      ${line('seat', '자리', `${h.n}명${h.gap.length ? ` (빈자리 ${h.gap.length})` : ''} · 나 ${P[h.hero]}`)}
      ${line('stack', '스택', `${own.length ? own.join(', ') + ' · 나머지 ' : '모두 '}${bb(h.st0)} · ${h.ante ? 'BB 앤티 1BB' : '앤티 없음'}`)}
      ${line('hero', '내 카드', h.cards[h.hero].length ? txt(h.cards[h.hero]) : '안 넣음')}
      ${acts.map(a => a.board ? line('board', ST[a.board], esc(a.t), ` data-k="${a.board}"`) : line('act', a.street ? '' : '프리플랍', esc(a.f ? a.who.join(' · ') + ' 폴드' : `${a.who[0]} ${a.word}`), ` data-k="${a.k}"`)).join('')}
      ${shown.map(i => line('shown', '본 카드', `${P[i]} ${txt(h.cards[i])}`, ` data-k="${i}"`)).join('')}
      ${line('end', '결과', r.pend ? '아직 끝까지 안 넣었습니다' : esc(r.steps[r.steps.length - 1].t))}
      ${line('note', '남길 말', `${md(h.날짜)}${h.대회 ? ' · ' + esc(h.대회) : ''}${h.메모 ? ' · ' + esc(h.메모) : ''}`)}
      <div class="row" style="margin-top:12px"><button class="main" style="flex:1;min-height:56px;font-size:19px" data-b="hand.ok">맞습니다 · 저장하기</button><button data-b="hand.back">더 고치기</button></div>`;
  }
  const view = () => `<div class="hd">${mode === 'edit' && h ? edit() : mode === 'check' && h ? check() : mode === 'view' && view1 ? viewer() : list()}</div>`;


  const pack = x => [x.n, x.ante, x.hero, x.st0, x.st.join('.'), x.cards.map(c => c.join('')).join('.'), x.board.join(''), x.acts.join('.'), x.win.map(w => w.join('')).join('.')].join('/');
  function unpack(s) {
    const m = /^(10|[2-9])\/([01])\/(\d)\/(\d{1,6})\/([\d.]+)\/([\w.]*)\/(\w*)\/([\w.]+)\/([\d.]*)$/.exec(s); if (!m) return null;
    const cs = t => t.match(/x|[2-9TJQKA][shdc]/g) || [];
    const x = clean({ n: +m[1], ante: +m[2], hero: +m[3], st0: +m[4], st: m[5].split('.').map(Number), cards: m[6].split('.').map(cs), board: cs(m[7]), acts: m[8].split('.'), win: m[9].split('.').map(w => [...w].map(Number)) });
    const r = run(x); return r.used && !r.bad ? x : null;
  }
  function shareText(x) {
    const r = run(x), o = ST.map(() => []);
    r.steps.forEach((s, j) => { if (!j || s.kind === 'board' || s.kind === 'end') return; const q = o[s.street], l = q[q.length - 1], f = s.kind === 'f'; if (f && l && l.f) l.t = l.t.replace(/ 폴드$/, '') + '·' + s.t; else q.push({ t: s.t, f }); });
    const shown = r.net && r.live.length > 1 ? r.live.filter(i => i !== x.hero && x.cards[i].length) : [];
    return [`[핸드 다시보기] ${name(x)} · ${x.n}명 · 내 스택 ${bb(r.start[x.hero])}`, ...ST.map((t, i) => o[i].length || seenSt(r, i) ? t + (i ? ' ' + deal(x, i) : '') + (o[i].length ? ': ' + o[i].map(q => q.t).join(', ') : '') : '').filter(Boolean),
      ...(shown.length ? [shown.map(i => `${POS[x.n][i]} ${txt(x.cards[i])}`).join(' · ')] : []), ...(r.net ? ['결과: ' + r.steps[r.steps.length - 1].t] : [])].join('\n') + `\n\n넘겨 보기: ${location.href.split(/[?#]/)[0]}#hand=${pack(x)}`;
  }

  const inBank = () => OH.ON('bank') && !!OH.BLOCKS.bank.host;
  const up = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; }, 0);
  const halt = () => { clearInterval(play); play = 0; };
  const show = x => { view1 = x; mode = 'view'; at = 0; halt(); up(); };
  const toTop = id => setTimeout(() => { const l = document.getElementById('list'), e = document.getElementById(id); if (l && e) l.scrollTop += e.getBoundingClientRect().top - l.getBoundingClientRect().top - 4; }, 0);
  const write = (x, p) => { h = x; each1 = h.st.some(Boolean); amt = ''; pk = p; seatMode = 'me'; rz = setFlag = false; fix = back = null; open = true; mode = 'edit'; keep(); up(); };
  const push = a => { h.acts = h.acts.slice(0, run(h).used).concat(a); amt = ''; pk = null; rz = setFlag = false; fix = back = null; keep(); };
  function act(a, d) {
    if (a !== 'del' && a !== 'drop') ask = ''; note = err = ''; if (a !== 'auto') halt();
    if (a === 'open') { open = true; mode = 'list'; up(); }
    else if (a === 'close') { open = false; up(); }
    else if (a === 'list') { mode = 'list'; guest = false; view1 = null; up(); }
    else if (a === 'new' || a === 'from') { if (!stash()) return; const l = db.recs[db.recs.length - 1] || {}, x = clean({ 날짜: d.d, 대회: d.t || '', n: l.n || 9, ante: l.ante, st0: l.st0 }); write(x, { k: String(x.hero), r: '', hand: true }); }
    else if (a === 'resume') { if (db.draft) write(clean(db.draft), null); }
    else if (a === 'edit') { if (view1 && !guest && stash()) write(clean(view1), null); }
    else if (a === 'show') { const x = db.recs.find(x => x.id === d.id); if (x) { open = true; guest = false; show(x); } }
    else if (a === 'del') { if (ask !== 'del') { ask = 'del'; return; } ask = ''; if (put({ recs: db.recs.filter(x => x !== view1) })) { note = '지웠습니다.'; view1 = null; mode = 'list'; up(); } }
    else if (a === 'take') { const x = clean(Object.assign({}, view1, { id: '', 날짜: OH.TODAY })); if (put({ recs: db.recs.concat(x) })) { guest = false; view1 = x; note = '핸드첩에 담았습니다.'; } }
    else if (a === 'go') { const n = +d.n; at = n ? at + n : 0; }
    else if (a === 'auto') {
      if (play) { halt(); return; } const max = frames(view1).frames.length - 1; if (at >= max) at = 0;
      play = setInterval(() => { if (mode !== 'view' || !document.getElementById('hd_v')) return halt(); if (++at >= max) { at = max; halt(); } OH.render(); }, 1400);
    }
    else if (a === 'out') { const u = URL.createObjectURL(new Blob([JSON.stringify({ 핸드첩: 1, recs: db.recs }, null, 1)], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = '핸드_다시보기_' + OH.TODAY + '.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); note = `보관 파일을 만들었습니다. 이 기기의 '다운로드'에서 '핸드_다시보기_${OH.TODAY}.json'을 찾아 카톡 '나와의 채팅'이나 메일로 보내 두세요.`; up(); }
    else if (a === 'pick') { document.getElementById('hd_file').click(); return false; }
    else if (a === 'yes') { if (pend) { const n = join(pend.o); note = n < 0 ? BAD : n + '개를 불러왔습니다.'; pend = null; up(); } }
    else if (a === 'no') pend = null;
    else if (a === 'share') {
      const say = x => { note = x; OH.render(); up(); }, no = () => say('복사가 막혀 있습니다. 화면을 찍어서 보내 주세요.');
      try { navigator.clipboard.writeText(shareText(view1)).then(() => say('복사했습니다. 친구에게 보내 주세요.'), no); } catch (e) { no(); } return false;
    }
    else if (h && (mode === 'edit' || mode === 'check')) write1(a, d);
  }
  function write1(a, d) {
    if (a === 'drop') { if (ask !== 'drop') { ask = 'drop'; return; } ask = ''; if (put({ draft: null })) { h = null; mode = 'list'; up(); } }
    else if (a === 'hero') {
      const p = d.s != null ? +d.s : phys(h, +d.i); if (!(p >= 0 && p < chairs(h)) || h.gap.includes(p)) return;
      if (seatMode === 'me') { meHere(p); seatMode = 'btn'; } else if (seatMode === 'btn') btnHere(p); else if (!h.acts.length && !h.board.length) gapHere(p);
      keep();
    }
    else if (a === 'gap') { if (seatMode !== 'gap') note = "빈자리입니다. '빈자리'를 고른 뒤 누르면 다시 앉습니다."; else if (!h.acts.length && !h.board.length) { gapHere(+d.s); keep(); } }
    else if (a === 'mode') { if (['me', 'btn', 'gap'].includes(d.m)) seatMode = d.m; }
    else if (a === 'set') { setFlag = !setFlag; if (seatMode === 'gap') seatMode = 'me'; }
    else if (a === 'each') { each1 = !each1; if (!each1) { h.st = h.st.map(() => 0); keep(); } }
    else if (a === 'raise') { rz = !rz; if (rz) toTop('hd_turn'); }
    else if (a === 'act') { if (/^([fkca]|r\d{1,6})$/.test(d.a)) { push(d.a); toTop('hd_tb'); } }
    else if (a === 'size') { const p = run(h).pend, v = cents(amt); if (!p || p.t !== 'act') return; if (v >= p.min - 10) { push(v >= p.all ? 'a' : 'r' + v); toTop('hd_tb'); } else err = `${bb(p.min)} 이상으로 적어 주세요.`; }
    else if (a === 'skip') { for (let g = 0; g < h.n; g++) { const p = run(h).pend; if (!p || p.t !== 'act' || p.street || p.check || p.i === +d.i) break; push('f'); } toTop('hd_tb'); }
    else if (a === 'undo') {
      const r = run(h), b = h.board.length; h.win = []; pk = null; rz = false; fix = back = null;
      if (r.bad && !(r.pend && r.pend.t === 'board')) h.acts = h.acts.slice(0, r.used);
      else if (b > NEED[r.street] || b && !r.steps.some(s => s.street === r.street && s.who >= 0)) h.board = h.board.slice(0, -1);
      else h.acts = h.acts.slice(0, -1);
      keep();
    }
    else if (a === 'slot') {
      const k = d.k, j = +d.j, c = arr(k); if (!c) return; fix = null;
      if (c[j]) { if (k === 'b' && j < NEED[run(h).street]) return; c.splice(j, 1); keep(); }
      pk = { k, r: '', hand: k !== 'b' };
    }
    else if (a === 'rank') { if (pk) pk.r = d.r; }
    else if (a === 'suit') { if (pk && /^[shdc]$/.test(d.s)) pk.s = pk.s === d.s ? '' : d.s; }
    else if (a === 'swap') { if (fix) pk = { k: fix.k, r: '', j: +d.j, hand: true }; }
    else if (a === 'card') {
      if (!pk) return; const c = arr(pk.k); if (!c || d.c !== X && (!isCard(d.c) || used().has(d.c))) return;
      if (pk.j != null) { if (pk.j >= c.length) return; c[pk.j] = d.c; h.win = []; pk = fix = null; keep(); mode = 'check'; up(); return; }
      const n = room(pk.k); if (c.length >= n) return; c.push(d.c); pk = c.length < n ? Object.assign({}, pk, { r: '', s: '' }) : null; keep(); if (!pk && h.acts.length) toTop('hd_tb');
    }
    else if (a === 'win') { const p = +d.p, i = +d.i; while (h.win.length <= p) h.win.push([]); const w = h.win[p]; h.win[p] = w.includes(i) ? w.filter(x => x !== i) : w.concat(i); keep(); }
    else if (a === 'save') { if (!run(h).used) return; mode = 'check'; pk = fix = back = null; rz = setFlag = false; up(); }
    else if (a === 'check') { mode = 'check'; pk = fix = null; up(); }
    else if (a === 'back') { mode = 'edit'; up(); }
    else if (a === 'restore') { if (back) { Object.assign(h, back); back = null; keep(); mode = 'check'; up(); } }
    else if (a === 'fix') {
      const g = d.g, k = +d.k; mode = 'edit'; pk = fix = back = null; rz = setFlag = false;
      if (g === 'seat' || g === 'stack') { setFlag = true; seatMode = 'me'; toTop('hd_set'); }
      else if (g === 'act') {
        const s = run(h).steps.filter(s => s.who >= 0)[k]; if (!s) return;
        back = { acts: h.acts.slice(), board: h.board.slice(), win: h.win.slice() }; h.acts = h.acts.slice(0, k); h.win = []; toTop('hd_tb');
      } else if (g === 'hero' || g === 'shown' || g === 'board') {
        const key = g === 'board' ? 'b' : g === 'hero' ? String(h.hero) : String(k), c = arr(key); if (!c) return;
        const js = (g === 'board' ? [...Array(NEED[k]).keys()].slice(NEED[k - 1] || 0) : [0, 1]).filter(j => c[j]);
        if (js.length) fix = { k: key, js }; else pk = { k: key, r: '', hand: true };
        up();
      } else toTop(g === 'note' ? 'hd_note' : 'hd_turn');
    }
    else if (a === 'ok') {
      const x = clean(Object.assign({}, h, { acts: h.acts.slice(0, run(h).used) })); if (!x.acts.length) return;
      if (!put({ recs: into(x), draft: null })) { up(); return; }
      h = null; guest = false; show(x); note = '저장했습니다.';
    }
  }
  function merge(t) {
    let o; try { o = JSON.parse(t); } catch (e) { o = null; } if (!o || o.핸드첩 !== 1 || !Array.isArray(o.recs)) return (o && OH.ON('my') && OH.BLOCKS.my.take(o)) || '핸드 다시보기 파일이 아닙니다. 지금 핸드는 그대로입니다.';
    const n = join(o); return n < 0 ? BAD : n + '개를 불러왔습니다.';
  }
  const fresh = o => { const have = new Set(db.recs.map(x => x.id)); return (o && Array.isArray(o.recs) ? o.recs : []).filter(x => x && typeof x === 'object').map(clean).filter(x => !have.has(x.id) && have.add(x.id)); };
  function join(o) {
    if (!o || !Array.isArray(o.recs)) return 0;
    const add = fresh(o);
    return put({ recs: db.recs.concat(add) }) ? add.length : -1;
  }
  let pend = null;
  function offer(t) {
    let o; try { o = JSON.parse(t); } catch (e) { o = null; }
    if (o && o.핸드첩 === 1 && Array.isArray(o.recs)) { const n = fresh(o).length; pend = n ? { o, n } : null; note = n ? '' : '새로 가져올 것이 없습니다. 이미 다 들어 있습니다.'; }
    else if (o && OH.ON('my') && OH.BLOCKS.my.offer(o)) { OH.S.tab = 'my'; } else note = merge(t);
  }
  function input(el, e) {
    const k = el.dataset.f; if (!k) return;
    if (k === 'at') { halt(); at = +el.value; if (e.type === 'change') return true; const v = document.getElementById('hd_v'); if (v && view1) [v.innerHTML, document.getElementById('hd_c').innerHTML] = screen(); return; }
    if (k === 'file') { if (e.type === 'change' && el.files[0]) el.files[0].text().then(t => { note = ''; offer(t); el.value = ''; OH.render(); up(); }); return; }
    if (!h) return;
    if (k === 'amt') { amt = el.value; return; }
    if (k === 'n') {
      if (e.type !== 'change' || h.acts.length || h.board.length) return;
      const c = h.cards[h.hero], n = +el.value, hero = Math.max(0, n - (h.n - h.hero)); h = clean(Object.assign({}, h, { n, hero, st: [], cards: [], win: [], gap: [], ps: 0 })); h.cards[h.hero] = c; if (pk) pk.k = String(h.hero); keep(); return true;
    }
    if (k === 'ante') { if (e.type !== 'change') return; h.ante = +el.value ? 1 : 0; keep(); return true; }
    if (k === 'st0') { const v = cents(el.value); if (v > 0) h.st0 = v; }
    else if (k[0] === 's') h.st[+k.slice(1)] = cents(el.value) || 0;
    else if (k === '날짜') { if (isDay(el.value)) h.날짜 = el.value; }
    else if (k === '대회' || k === '메모') h[k] = el.value;
    keep(); const p = document.getElementById('hd_p'); if (e.type === 'input' && k[0] === 's' && p) p.innerHTML = playBox();
  }
  function fromHash() {
    const m = /^#hand=(.+)$/.exec(location.hash); if (!m) return false; let s; try { s = decodeURIComponent(m[1]); } catch (e) { return false; }
    const x = unpack(s); if (!x) return false;
    if (OH.BLOCKS.deal) OH.BLOCKS.deal.act('close', {});
    guest = open = true; note = ''; show(x); OH.S.tab = inBank() ? 'bank' : 'hand'; OH.S.pub = null; return true;
  }
  OH.reg('hand', { keep: { key: '핸드첩', label: '적어 둔 핸드', unit: '개', tab: 'bank', keys: ['핸드첩'], count: () => db.recs.length, give: () => ({ 핸드첩: 1, recs: db.recs }), take: join, peek: o => fresh(o).length },
    get tab() { return inBank() ? null : { id: 'hand', label: '핸드', solo: true, view }; }, act, input, stop: halt,
    slots: { bankTop: () => `<div class="row" style="margin-top:10px"><button style="flex:1" data-b="hand.open">핸드 다시보기${db.recs.length ? ` (${db.recs.length})` : ''}</button></div>`,
      bankHand: r => `<div class="wide hd" style="margin:0;width:100%"><button class="sm" data-b="hand.from" data-d="${esc(r.날짜)}" data-t="${esc([r.장소, r.이름].filter(Boolean).join(' ').slice(0, 60))}">자리·카드·순서로 적고 넘겨 보기</button>${sorted().filter(x => x.날짜 === r.날짜).map(row).join('')}</div>` },
    snap: () => ({ o: open, m: open ? mode : '', id: open && view1 ? view1.id : '' }),
    restore: v => { halt(); open = !!(v && v.o); if (!open) return; const m = v.m, x = m === 'view' && (view1 && view1.id === v.id ? view1 : db.recs.find(r => r.id === v.id));
      if (m === 'view' && x) { if (x !== view1) { guest = false; view1 = x; at = 0; } mode = 'view'; } else if ((m === 'edit' || m === 'check') && h) mode = m; else { mode = 'list'; view1 = null; guest = false; } },
    pipes: { bankView: v => open && !v ? view() : v },
    test: { run, rank, cmp, clean, pack, unpack, shareText, frames, merge, pic, db: () => db, h: () => h } });
  window.addEventListener('hashchange', () => { if (OH.ON('hand') && fromHash()) OH.render(); });
  if (OH.ON('hand')) fromHash();
})();
