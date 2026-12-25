


(function () {
  "use strict";
  const OH = window.OH, { esc, md, DOW, dOf, won } = OH.h, B = OH.base;
  const SZ = { '4x5': [1080, 1350], '9x16': [1080, 1920] };
  const FT = '"OHTitle","Malgun Gothic",sans-serif', FB = '"OHBold","Malgun Gothic",sans-serif';
  let made = OH.store.obj('포스터_만든것');
  {
    const old = OH.h.addDay(OH.TODAY, -7); let n = 0;
    Object.keys(made).forEach(id => { const t = B.tourById(id), m = made[id]; if (!t || t.날짜 < old || !m || typeof m !== 'object') { delete made[id]; n++; } });
    if (n) OH.store.set('포스터_만든것', made);
  }
  let cur = { tour: null, l: null, g: null, size: '4x5', sat: false, satName: '', photo: null, logo: null, hideEntry: false }, note = null;


  const lines = (c, W, H, step, col, w) => { c.strokeStyle = col; c.lineWidth = w; for (let x = -H; x < W; x += step) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H, 0); c.stroke(); } };
  const BGS = [
    { name: '밤 금빛', ink: '#ffffff', dim: '#c9c2ae', ac: '#ffd23f', acInk: '#17140a', panel: 'rgba(255,255,255,.08)', solid: '#141318',
      paint(c, W, H) { c.fillStyle = '#0b0b0f'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * .25, 0, W / 2, H * .25, W); g.addColorStop(0, 'rgba(255,210,63,.38)'); g.addColorStop(1, 'rgba(255,210,63,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); lines(c, W, H, 90, 'rgba(255,210,63,.06)', 2); } },
    { name: '네온 보라', ink: '#ffffff', dim: '#d6c9f2', ac: '#5ef2ff', acInk: '#071a1d', panel: 'rgba(0,0,0,.32)', solid: '#160a2c',
      paint(c, W, H) { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a0d63'); g.addColorStop(.55, '#6441a5'); g.addColorStop(1, '#0f1b4d'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = 3; for (let r = 160; r < H; r += 170) { c.beginPath(); c.arc(W * .85, H * .12, r, 0, 7); c.stroke(); } } },
    { name: '초록 테이블', ink: '#ffffff', dim: '#cfe6d8', ac: '#ffe27a', acInk: '#1c1602', panel: 'rgba(0,0,0,.30)', solid: '#06281a',
      paint(c, W, H) { const g = c.createRadialGradient(W / 2, H * .4, 60, W / 2, H * .4, H * .8); g.addColorStop(0, '#22855a'); g.addColorStop(1, '#052417'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 6; c.beginPath(); c.ellipse(W / 2, H * .4, W * .62, H * .3, 0, 0, 7); c.stroke(); } },
    { name: '빨강 강렬', ink: '#ffffff', dim: '#f3c9c9', ac: '#ffffff', acInk: '#7a0b12', panel: 'rgba(0,0,0,.30)', solid: '#1a0204',
      paint(c, W, H) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a3111b'); g.addColorStop(1, '#1a0204'); c.fillStyle = g; c.fillRect(0, 0, W, H); lines(c, W, H, 60, 'rgba(255,255,255,.045)', 18); } },
    { name: '흰 종이', ink: '#141414', dim: '#555555', ac: '#d7261e', acInk: '#ffffff', panel: 'rgba(0,0,0,.07)', solid: '#e6e1d6',
      paint(c, W, H) { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#141414'; c.fillRect(0, 0, W, 26); c.fillRect(0, H - 26, W, 26); } },
    { name: '파랑 격자', ink: '#ffffff', dim: '#bcd3f2', ac: '#7db7ff', acInk: '#06101f', panel: 'rgba(125,183,255,.10)', solid: '#081428',
      paint(c, W, H) { c.fillStyle = '#0a1a33'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(125,183,255,.12)'; c.lineWidth = 2; for (let x = 0; x <= W; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } } },
  ];
  const PHOTO = { name: '내 사진', ink: '#ffffff', dim: '#dddddd', ac: '#ffd23f', acInk: '#17140a', panel: 'rgba(0,0,0,.42)', solid: 'rgba(8,8,10,.86)',
    paint(c, W, H, img) { c.fillStyle = '#111'; c.fillRect(0, 0, W, H); if (img) { const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s; c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); } c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H); } };
  const LNAMES = ['가운데 제목', '왼쪽 날짜 띠', '아래 정보판', '숫자 크게'];


  const IM = new Map();
  let SMALL = [];
  let CUT = [];
  function img(url) { if (!url) return null; let i = IM.get(url); if (!i) { i = new Image(); i.onload = () => { i.ok = true; drawAll(); }; i.src = url; IM.set(url, i); } return i.ok ? i : null; }
  const font = (c, px, fam) => { c.font = `${Math.round(px)}px ${fam}`; };
  function txt(c, s, x, y, maxW, px, fam, col, align, min, tag) {
    s = String(s); min = min || 20; font(c, px, fam);
    while (c.measureText(s).width > maxW && px > min) { px -= 2; font(c, px, fam); }
    if (c.measureText(s).width > maxW) { while (s.length > 1 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1); s += '…'; if (tag) CUT.push(tag); }
    c.fillStyle = col; c.textAlign = align || 'left'; c.textBaseline = 'top'; c.fillText(s, x, y); return px;
  }
  function wrap(c, s, maxW) {
    const out = []; let line = '';
    for (const w of String(s).split(/\s+/)) {
      const t = line ? line + ' ' + w : w;
      if (c.measureText(t).width <= maxW) { line = t; continue; }
      if (line) out.push(line);
      if (c.measureText(w).width <= maxW) { line = w; continue; }
      let p = ''; for (const ch of w) { if (c.measureText(p + ch).width > maxW) { out.push(p); p = ch; } else p += ch; } line = p;
    }
    if (line) out.push(line); return out;
  }
  function wrapSeg(c, s, maxW) {
    const parts = String(s).split(' · '); if (parts.length < 2) return wrap(c, s, maxW);
    const out = []; let line = '';
    for (const p of parts) {
      const t = line ? line + ' · ' + p : p;
      if (c.measureText(t).width <= maxW) { line = t; continue; }
      if (line) out.push(line);
      if (c.measureText(p).width <= maxW) { line = p; continue; }
      const w = wrap(c, p, maxW); out.push(...w.slice(0, -1)); line = w[w.length - 1];
    }
    if (line) out.push(line); return out;
  }
  const LH = 1.18;
  function fit(c, s, maxW, maxH, px, min, maxLines, fam) {
    let ls;
    for (;;) { font(c, px, fam); ls = wrapSeg(c, s, maxW); if ((ls.length <= maxLines && ls.length * px * LH <= maxH) || px <= min) break; px -= 2; }
    const n = Math.max(1, Math.min(maxLines, Math.floor(maxH / (px * LH)))); let cut = false;
    if (ls.length > n) { ls = ls.slice(0, n); let last = ls[n - 1]; while (last.length > 1 && c.measureText(last + '…').width > maxW) last = last.slice(0, -1); ls[n - 1] = last + '…'; cut = true; }
    return { px, ls, cut };
  }
  function titleFit(c, s, maxW, px, maxLines, min, maxH) {
    let ls; min = min || 54;
    for (;;) { font(c, px, FT); ls = wrap(c, s, maxW); if ((ls.length <= maxLines && (!maxH || ls.length * px * 1.14 <= maxH)) || px <= min) break; px -= 6; }
    if (ls.length > maxLines) { ls = ls.slice(0, maxLines); ls[maxLines - 1] = ls[maxLines - 1].slice(0, -1) + '…'; CUT.push('대회 이름'); }
    return { px, ls, h: ls.length * px * 1.14 };
  }
  function title(c, s, x, y, maxW, px, maxLines, align, col, min, maxH) {
    const f = titleFit(c, s, maxW, px, maxLines, min, maxH);
    c.fillStyle = col; c.textAlign = align; c.textBaseline = 'top';
    f.ls.forEach((l, i) => c.fillText(l, x, y + i * f.px * 1.14)); return y + f.h;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  const dateStr = t => `${md(t.날짜)}(${DOW[dOf(t.날짜).getDay()]})`;
  const struct = t => (t.구조 || []).filter(r => +r.부터 && +r.까지 && +r.분).map(r => `${r.부터}~${r.까지}레벨 ${r.분}분`).join(' · ');
  function facts(t, opt) {
    const a = [];
    if (t.시작) a.push(['시작', t.시작]);
    if (t.레지마감) a.push(['레지 마감', OH.h.lvText(t.레지마감).replace(/(\d+레벨)\s*마감/g, '$1까지')]);
    if (t.참가비) a.push(['바이인', OH.h.feeText(t.참가비)]);
    if (+t.기준엔트리 && !(opt && opt.hideEntry)) a.push(['기준 엔트리', won(t.기준엔트리) + '명']);
    if (t.보장) a.push(['프라이즈', t.보장, 'prize']);
    const chip = +t.시작칩 || +(t.조건 || {}).칩;
    if (chip) a.push(['시작 칩', won(chip)]);
    const s = struct(t) + (+t.휴식n && +t.휴식분 ? ` · ${t.휴식n}레벨마다 휴식 ${t.휴식분}분` : '');
    if (s) a.push(['블라인드', s, 'wide']);
    return a;
  }
  const longPz = v => String(v || '').length > 40;
  function boxes(k, items, x, y, w, cols, availH) {
    const { c, bg } = k, rows = [];
    let row = [], gap = 16;
    const isWide = it => it[2] === 'wide' || (it[2] === 'prize' && longPz(it[1]));
    items.forEach(it => { if (isWide(it)) { if (row.length) rows.push(row); rows.push([it]); row = []; } else { row.push(it); if (row.length === cols) { rows.push(row); row = []; } } });
    if (row.length) rows.push(row);
    if (!rows.length) return y;
    const roomy = !k.t.보장;
    const n = rows.length, h = Math.max(70, Math.min(roomy ? 310 : 230, (availH - gap * (n - 1)) / n));
    let left = availH - (n * h + gap * (n - 1));
    if (left > 0 && n > 1) { const g = Math.min(34, gap + left / (n - 1)); left -= (g - gap) * (n - 1); gap = g; }
    if (left > 0) y += roomy ? left / 2 : Math.min(left / 2, 60);
    rows.forEach((r, ri) => {
      const wide = isWide(r[0]), m = wide ? 1 : r.length, bw = (w - gap * (m - 1)) / m;
      r.forEach((it, i) => {
        const bx = x + i * (bw + gap), by = y + ri * (h + gap), hot = it[2] === 'prize';
        rr(c, bx, by, bw, h, 18); c.fillStyle = hot ? bg.ac : bg.panel; c.fill();
        const lp = Math.max(26, Math.min(roomy ? 44 : 34, h * .19)), top = by + h * .13 + lp * 1.3, vh = by + h * .92 - top;
        txt(c, it[0], bx + 24, by + h * .13, bw - 48, lp, FB, hot ? bg.acInk : bg.dim, 'left');
        const f = fit(c, it[1], bw - 48, vh, Math.min(roomy ? 120 : 84, h * .42), 20, wide ? (hot ? 5 : 3) : 2, FB);
        if (f.cut) CUT.push(it[0]); else if (f.px < 30) SMALL.push(it[0]);
        c.fillStyle = hot ? bg.acInk : bg.ink; c.textAlign = 'left'; c.textBaseline = 'top';
        const off = Math.max(0, (vh - f.ls.length * f.px * LH) / 2) * (f.ls.length > 1 ? 1 : .35);
        f.ls.forEach((l, li) => c.fillText(l, bx + 24, top + off + li * f.px * LH));
      });
    });
    return y + n * (h + gap) - gap;
  }
  function sat(k, x, y, align, maxW) {
    const o = k.opt; if (!o.sat) return 0;
    const { c, bg } = k, lg = img(o.logo), name = String(o.satName || '').trim();
    font(c, 30, FB); const pw = c.measureText('SATELLITE').width + 44;
    const lw = lg ? Math.min(220, lg.width * 64 / lg.height) + 18 : 0, room = Math.max(160, (maxW || 900) - pw - 18 - lw);
    font(c, 38, FB); const nw = name ? Math.min(c.measureText(name).width, room) + 18 : 0, tot = pw + nw + lw;
    let sx = align === 'center' ? x - tot / 2 : x;
    rr(c, sx, y, pw, 58, 29); c.fillStyle = bg.ac; c.fill();
    txt(c, 'SATELLITE', sx + pw / 2, y + 14, pw, 30, FB, bg.acInk, 'center'); sx += pw + 18;
    if (lg) { c.drawImage(lg, sx, y - 3, lw - 18, 64); sx += lw; }
    if (name) txt(c, name, sx, y + 9, room, 38, FB, bg.ink, 'left', 28, '대회사 이름');
    return 84;
  }
  function brand(k, x, align, maxW) {
    const { c, H, bg, t } = k, etc = String(t.기타 || '').replace(/\s+/g, ' ').trim();
    if (etc) txt(c, etc, x, H - 146, maxW, 30, FB, bg.dim, align, 20, '기타 정보');
    const adr = addrOf(k); if (adr) txt(c, adr, x, H - (etc ? 188 : 146), maxW, 30, FB, bg.ink, align, 18, '매장 주소');
    const a = '오버레이 사냥꾼', b = '   오사방 · 19세 이상';
    font(c, 38, FT); const aw = c.measureText(a).width; font(c, 30, FB); const tot = aw + c.measureText(b).width;
    const sx = align === 'center' ? x - tot / 2 : x;
    txt(c, a, sx, H - 96, aw + 4, 38, FT, bg.ink, 'left'); txt(c, b, sx + aw, H - 90, maxW, 30, FB, bg.dim, 'left');
  }
  const foot = k => brand(k, k.W / 2, 'center', k.W - 140);
  const datePill = (k, x, y, align, withTime) => {
    const { c, bg, t } = k, s = dateStr(t) + (withTime && t.시작 ? ' · ' + t.시작 + ' 시작' : '');
    font(c, 46, FB); const w = c.measureText(s).width + 64, sx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    rr(c, sx, y, w, 78, 39); c.fillStyle = bg.ac; c.fill(); txt(c, s, sx + w / 2, y + 17, w, 46, FB, bg.acInk, 'center'); return y + 78;
  };
  const no = (items, ...keys) => items.filter(i => !keys.includes(i[0]));
  const addrOf = k => k.t.보장 ? '' : String((k.pub || {}).주소 || '').trim();
  const botOf = k => addrOf(k) && String(k.t.기타 || '').trim() ? 228 : 186;


  const LAY = [
    function 가운데(k) {
      const { c, W, H, bg, M } = k, tall = H > 1500; let y = tall ? 130 : 84;
      txt(c, k.pub.이름, W / 2, y, W - 2 * M, 56, FB, bg.ac, 'center', 20, '펍 이름'); y += 92;
      y += sat(k, W / 2, y, 'center', W - 2 * M);
      y = title(c, k.t.이름, W / 2, y + 14, W - 2 * M, tall ? 150 : 122, 3, 'center', bg.ink, 60, tall ? 520 : 290) + 18;
      y = datePill(k, W / 2, y, 'center', true) + 36;
      boxes(k, no(k.items, '시작'), M, y, W - 2 * M, 2, H - botOf(k) - y); foot(k);
    },
    function 왼쪽띠(k) {
      const { c, W, H, bg, M, t } = k, bw = 230, d = dOf(t.날짜);
      c.fillStyle = bg.ac; c.fillRect(0, 0, bw, H);
      txt(c, String(d.getMonth() + 1) + '월', bw / 2, 110, bw - 30, 64, FB, bg.acInk, 'center');
      txt(c, String(d.getDate()), bw / 2, 190, bw - 20, 190, FT, bg.acInk, 'center');
      txt(c, DOW[d.getDay()] + '요일', bw / 2, 410, bw - 30, 52, FB, bg.acInk, 'center');
      if (t.시작) { txt(c, t.시작, bw / 2, H - 250, bw - 24, 76, FT, bg.acInk, 'center'); txt(c, '시작', bw / 2, H - 160, bw - 30, 40, FB, bg.acInk, 'center'); }
      {
        const a = 520, b = H - (t.시작 ? 300 : 80), word = 'TOURNAMENT'; let px = 150;
        font(c, px, FT); px = Math.min(px, px * (b - a) * .86 / c.measureText(word).width);
        c.save(); c.translate(bw / 2, (a + b) / 2); c.rotate(-Math.PI / 2); font(c, px, FT); c.globalAlpha = .16; c.fillStyle = bg.acInk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, 0, 0); c.restore();
      }
      const x = bw + 56, w = W - x - 56, tall = H > 1500; let y = tall ? 150 : 96;
      txt(c, k.pub.이름, x, y, w, 52, FB, bg.ac, 'left', 20, '펍 이름'); y += 88;
      y += sat(k, x, y, 'left', w);
      y = title(c, t.이름, x, y + 10, w, 112, 3, 'left', bg.ink, 60) + 40;
      const its = no(k.items, '시작');
      const long = its.some(i => i[2] !== 'wide' && String(i[1]).length > 12);
      boxes(k, its, x, y, w, its.length > 4 && !(tall && long) ? 2 : 1, H - botOf(k) - y);
      brand(k, x, 'left', w);
    },
    function 아래판(k) {
      const { c, W, H, bg, M } = k, tall = H > 1500, y0 = Math.round(H * .46);
      txt(c, k.pub.이름, M, 80, W * .5, 50, FB, bg.ac, 'left', 20, '펍 이름');
      const long = longPz(k.t.보장);
      datePill(k, W - M, 66, 'right', long);
      const sh = sat(k, W / 2, 190, 'center', W - 2 * M);
      const ty = 190 + sh + 10, room = y0 - ty - 36;
      const f = titleFit(c, k.t.이름, W - 2 * M, tall ? 150 : 118, tall ? 4 : 3, 60, room);
      title(c, k.t.이름, W / 2, ty + Math.max(0, (room - f.h) / 2), W - 2 * M, f.px, tall ? 4 : 3, 'center', bg.ink, 60);
      c.fillStyle = bg.solid; c.fillRect(0, y0, W, H - y0); c.fillStyle = bg.ac; c.fillRect(0, y0, W, 10);
      boxes(k, long ? no(k.items, '시작') : k.items, M, y0 + 54, W - 2 * M, 2, H - botOf(k) - (y0 + 54)); foot(k);
    },
    function 숫자크게(k) {
      const { c, W, H, bg, M, t } = k, tall = H > 1500; let y = tall ? 120 : 80;
      txt(c, k.pub.이름, M, y, W * .52, 50, FB, bg.ink, 'left', 20, '펍 이름');
      txt(c, dateStr(t) + (t.시작 ? ' ' + t.시작 : ''), W - M, y + 2, W * .4, 46, FB, bg.ac, 'right'); y += 96;
      y += sat(k, M, y, 'left', W - 2 * M); y += tall ? 70 : 20;
      if (t.보장) {
        txt(c, 'PRIZE', W / 2, y, W, 40, FB, bg.dim, 'center'); y += 50;
        const big = tall ? 240 : 210, long = longPz(t.보장), f = fit(c, t.보장, W - 2 * M, big * 1.25, long ? 64 : big, long ? 30 : 64, long ? 5 : 2, FT);
        if (f.cut) CUT.push('프라이즈');
        c.fillStyle = bg.ac; c.textAlign = 'center'; c.textBaseline = 'top';
        f.ls.forEach((l, i) => c.fillText(l, W / 2, y + i * f.px * 1.1)); y += f.ls.length * f.px * 1.1 + 14;
        y = title(c, t.이름, W / 2, y, W - 2 * M, 84, 2, 'center', bg.ink, 48) + 40;
      } else y = title(c, t.이름, W / 2, y + 20, W - 2 * M, 170, 3, 'center', bg.ac, 60) + 50;
      boxes(k, no(k.items, '프라이즈', '시작'), M, y, W - 2 * M, 2, H - botOf(k) - y); foot(k);
    },
  ];
  function draw(cv, t, pub, opt, scale) {
    const [W, H] = SZ[opt.size] || SZ['4x5'], s = scale || 1, c = cv.getContext('2d');
    cv.width = Math.round(W * s); cv.height = Math.round(H * s);
    c.setTransform(s, 0, 0, s, 0, 0);
    const photo = opt.g === 'photo', bg = photo ? PHOTO : BGS[opt.g] || BGS[0];
    bg.paint(c, W, H, photo ? img(opt.photo) : null);
    CUT = []; SMALL = [];
    (LAY[opt.l] || LAY[0])({ c, W, H, bg, t, pub, opt, M: 70, items: facts(t, opt) });
    const out = [...new Set(CUT)]; out.small = [...new Set(SMALL)].filter(n => !out.includes(n)); return out;
  }
  const hash = s => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

  const recommend = t => ({ l: t.보장 && String(t.보장).trim().length <= 12 ? 3 : 0, g: cur.photo ? 'photo' : hash(t.펍) % BGS.length });


  function specOf(cv) {
    const d = cv.dataset, t = OH.h.raw(B.tourById(d.pc)); if (!t) return null;
    if (d.saved) { const m = made[t.id]; return m ? { t, opt: m } : null; }
    return { t, opt: Object.assign({}, cur, { l: +d.l, g: d.g === 'photo' ? 'photo' : +d.g }) };
  }
  function drawAll() {
    document.querySelectorAll('canvas[data-pc]').forEach(cv => {
      const s = specOf(cv); if (!s) return;
      const cut = draw(cv, s.t, B.pubById[s.t.펍], s.opt, +cv.dataset.s || .25);
      if (cv.id === 'pv_main') { const w = document.getElementById('pv_warn'); if (w) { const sm = cut.small || []; w.style.display = cut.length || sm.length ? '' : 'none'; w.textContent = cut.length ? '⚠ 글이 길어 포스터에서 잘린 줄: ' + cut.join(' · ') + ' — 글을 줄이거나 다른 시안·크기를 골라 주세요.' : sm.length ? '⚠ 글이 길어 작게 들어간 칸: ' + sm.join(' · ') + ' — 폰에서 읽기 힘들 수 있어요. 글을 줄이거나 세로 긴 크기·다른 시안을 골라 주세요.' : ''; } }
    });
  }
  let fontsAsked = false;
  function after() {
    drawAll();
    if (!fontsAsked && document.querySelector('canvas[data-pc]') && document.fonts && document.fonts.load) { fontsAsked = true; Promise.all([document.fonts.load('40px OHTitle'), document.fonts.load('40px OHBold')]).then(drawAll, () => { }); }
  }


  const flow = on => `<ol class="po-flow" aria-label="포스터 만드는 세 단계">${['그림 고르기', '글 넣기', '저장'].map((s, i) => `<li${i === on ? ' class="on"' : ''}><i>${i + 1}</i>${s}</li>`).join('')}</ol>`;
  const css = document.createElement('style');
  css.textContent = `.po-flow{list-style:none;margin:0 0 10px;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.po-flow li{text-align:center;font-size:15px;font-weight:800;padding:6px 2px;border-bottom:4px solid var(--line)}.po-flow li.on{border-color:var(--point)}.po-flow i{font-style:normal;margin-right:4px}
.po-step{margin:18px 0 8px}.po-btn{width:100%;min-height:48px;margin-top:10px}.po-up{display:flex;gap:6px;align-items:stretch}.po-up button:first-child{display:block;flex:1;min-width:0;text-align:left;word-break:keep-all;overflow-wrap:anywhere}.po-up button:first-child b{display:block;white-space:nowrap}.po-up button+button{width:auto;flex:none;padding-left:10px;padding-right:10px;font-size:14px}.po-save{display:flex;gap:8px;flex-wrap:wrap}.po-save button{min-height:56px;flex:1 1 130px}
@media (max-width:640px){#pv_main{width:auto!important;max-width:100%!important;max-height:38vh;display:block;margin:0 auto}.po-grid{max-height:320px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:8px;padding:4px}}`;
  document.head.appendChild(css);
  function ownerView(me) {
    const mine = B.all().filter(t => t.펍 === me && t.출처 === '사장님 입력').sort((a, b) => a.날짜.localeCompare(b.날짜));

    const up = B.all().filter(t => t.펍 === me && t.날짜 >= OH.TODAY && t.출처 !== '사장님 입력').sort((a, b) => a.날짜.localeCompare(b.날짜) || OH.h.byTime(a, b));
    if (OH.S.posterTour) { if (mine.some(x => x.id === OH.S.posterTour)) { cur.tour = OH.S.posterTour; cur.l = null; } delete OH.S.posterTour; }
    if (!mine.length && !up.some(x => x.id === cur.tour)) {
      return `<div class="box"><b>포스터 만들기</b>${up.length
        ? `<div class="st dim" style="margin:8px 0">이미 올라와 있는 대회를 누르면 포스터가 바로 나옵니다. 값이 다르면 ‘값 고치기’를 눌러 주세요.</div>${up.slice(0, 4).map(t => `<div class="po-up"><button class="po-btn" data-b="poster.open" data-id="${esc(t.id)}"><b>${md(t.날짜)} ${esc(t.시작 || '시작 시간 미정')}</b> ${esc(t.이름 || '대회')} ›</button><button class="po-btn" data-b="login.edit" data-id="${esc(t.id)}">값 고치기</button></div>`).join('')}<button class="po-btn" data-b="login.sub" data-id="tour">다른 대회 넣기</button>`
        : `<div class="st dim" style="margin-top:8px">먼저 '대회 입력'에서 대회를 하나 넣어 주세요. 넣은 값으로 포스터가 바로 나옵니다.</div><button class="main po-btn" data-b="login.sub" data-id="tour">대회 넣으러 가기</button>`}</div>`;
    }
    const pool = mine.concat(up).sort((a, b) => a.날짜.localeCompare(b.날짜) || OH.h.byTime(a, b));
    let t = pool.find(x => x.id === cur.tour); if (!t) { t = mine[mine.length - 1] || pool[0]; cur.tour = t.id; cur.l = null; }
    if (cur.l == null) { const m = made[t.id]; if (m) Object.assign(cur, { l: m.l, g: m.g, size: m.size, sat: !!m.sat, satName: m.satName || '', photo: m.photo || null, logo: m.logo || null, hideEntry: !!m.hideEntry }); else Object.assign(cur, recommend(t), { hideEntry: false }); }
    if (cur.g === 'photo' && !cur.photo) cur.g = 0;
    const rec = recommend(t), gs = BGS.map((_, i) => i).concat(cur.photo ? ['photo'] : []);
    const miss = ['레지마감:레지 마감', '참가비:바이인', '기준엔트리:기준 엔트리', '보장:프라이즈'].map(s => s.split(':')).filter(([k]) => !OH.h.raw(t)[k]).map(x => x[1]);
    const isRec = cur.l === rec.l && cur.g === rec.g;
    return `${flow(0)}<div class="two" data-form="poster"><div>
        <canvas class="pv" id="pv_main" data-pc="${t.id}" data-l="${cur.l}" data-g="${cur.g}" data-s="0.5"></canvas>
        <div class="note">${LNAMES[cur.l]} · ${cur.g === 'photo' ? '내 사진' : BGS[cur.g].name}${isRec ? ' · <b style="color:var(--point)">추천</b>' : ''} · ${cur.size === '4x5' ? '1080×1350' : '1080×1920'}</div>
        <div class="band soft" id="pv_warn" style="display:none"></div>
        ${miss.length ? `<div class="note">비어 있어 포스터에서 빠진 줄: ${miss.join(' · ')}</div>` : ''}
        <div class="note">제휴 펍은 언제든 무료 · 만든 포스터는 이 폰에만 저장됩니다. 그림으로 받아 쓰세요.</div>
      </div><div>
        <h2 class="po-step" style="margin-top:0">① 그림 고르기</h2>
        <div class="chips" style="margin-top:10px"><button data-b="poster.size" data-v="4x5" class="${cur.size === '4x5' ? 'on' : ''}">세로 4:5 (피드)</button>
          <button data-b="poster.size" data-v="9x16" class="${cur.size === '9x16' ? 'on' : ''}">세로 9:16 (스토리)</button>
          <button data-b="poster.rec" class="${isRec ? 'on' : ''}">추천으로</button></div>
        <p class="note">시안 ${LAY.length * gs.length}개 — 눌러서 고르기</p>
        <div class="po-grid"><div class="pgrid">${gs.map(g => LAY.map((_, l) => `<canvas data-b="poster.pick" data-pc="${t.id}" data-l="${l}" data-g="${g}" data-s="0.17" title="${LNAMES[l]} · ${g === 'photo' ? '내 사진' : BGS[g].name}" class="${cur.l === l && cur.g === g ? 'sel' : ''}"></canvas>`).join('')).join('')}</div></div>
        <h2 class="po-step">② 글 넣기</h2>
        <div class="form">
          <label class="wide">어느 대회<select data-f="tour">${pool.map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${md(x.날짜)} ${esc(x.시작 || '')} ${esc(x.이름 || '대회')}</option>`).join('')}</select></label>
        </div>
        <button class="po-btn" data-b="login.edit" data-id="${esc(t.id)}">값 고치기 (대회 입력)</button>
        <div class="form">
          <label class="wide">배경으로 쓸 내 사진(매장·테이블 사진 등)<input type="file" accept="image/*" data-f="photo"></label>
          ${+t.기준엔트리 ? `<label class="wide" style="flex-direction:row;align-items:center;gap:10px;color:var(--ink);font-size:15px"><input type="checkbox" data-f="showEntry" ${cur.hideEntry ? '' : 'checked'}> 기준 엔트리(${won(t.기준엔트리)}명)를 포스터에 넣기</label>` : ''}
          <label class="wide" style="flex-direction:row;align-items:center;gap:10px;color:var(--ink);font-size:15px"><input type="checkbox" data-f="sat" ${cur.sat ? 'checked' : ''}> 새틀라이트 칸 넣기(다른 대회사 이름·로고)</label>
          ${cur.sat ? `<label>대회사 이름<input type="text" data-f="satName" value="${esc(cur.satName)}" placeholder="예: ○○ 포커 투어"></label>
          <label>대회사 로고 그림<input type="file" accept="image/*" data-f="logo"></label>
          <div class="note wide" style="margin:0">로고는 그 대회사가 써도 된다고 한 것만 넣어 주세요. 허락 없이 '공식 새틀라이트'처럼 보이면 문제가 될 수 있습니다.</div>` : ''}
        </div>
        <h2 class="po-step">③ 저장</h2>
        <div class="po-save"><button class="main" data-b="poster.save">이 포스터로 정하기</button><button data-b="poster.png">그림 받기</button></div>
        ${note ? `<div class="band soft">${note}</div>` : ''}
        </div></div>`;
  }
  function shrink(file, max, type, done) {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); done(cv.toDataURL(type, .82)); }; im.src = r.result; };
    r.readAsDataURL(file);
  }
  function input(el, e) {
    const f = el.dataset.f; if (!f) return;
    if (f === 'tour') { cur.tour = el.value; cur.l = null; note = null; return true; }
    if (f === 'sat') { if (e.type !== 'change') return; cur.sat = el.checked; return true; }
    if (f === 'showEntry') { if (e.type !== 'change') return; cur.hideEntry = !el.checked; return true; }
    if (f === 'satName') { cur.satName = el.value; drawAll(); return; }
    if ((f === 'photo' || f === 'logo') && e.type === 'change' && el.files && el.files[0]) {
      shrink(el.files[0], f === 'photo' ? 1280 : 480, f === 'photo' ? 'image/jpeg' : 'image/png', url => { cur[f] = url; if (f === 'photo') cur.g = 'photo'; OH.render(); });
    }
  }
  function act(a, d, el) {
    const t = B.tourById(cur.tour);
    if (a === 'open') { cur.tour = d.id; cur.l = null; note = null; }
    else if (a === 'pick') { cur.l = +d.l; cur.g = d.g === 'photo' ? 'photo' : +d.g; note = null; }
    else if (a === 'size') { cur.size = d.v; }
    else if (a === 'rec' && t) { Object.assign(cur, recommend(t)); }
    else if (a === 'save' && t) {
      const before = made[t.id];
      made[t.id] = { l: cur.l, g: cur.g, size: cur.size, sat: cur.sat, satName: cur.satName, photo: cur.g === 'photo' ? cur.photo : null, logo: cur.sat ? cur.logo : null, hideEntry: !!cur.hideEntry, 때: new Date().toISOString() };
      if (OH.store.set('포스터_만든것', made)) { const cut = draw(document.createElement('canvas'), t, B.pubById[t.펍], cur, .1); note = '정했습니다. 카톡방에 올리실 때는 ‘그림 받기’를 눌러 주세요.' + (cut.length ? ' (잘린 줄이 있습니다: ' + cut.join(' · ') + ')' : ''); }
      else {
        if (before) made[t.id] = before; else delete made[t.id];
        note = '이 기기 저장소가 가득 차 정하지 못했습니다 — 내 사진 배경 대신 기본 배경을 쓰거나, 지난 대회를 지워 주세요.';
      }
    }
    else if (a === 'png' && t) {
      const cv = document.createElement('canvas'); draw(cv, t, B.pubById[t.펍], cur, 1);
      cv.toBlob(b => { const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = `포스터_${B.pubById[t.펍].이름}_${t.날짜}_${cur.size}.png`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 3000); });
      return false;
    }
  }

  function pubDetail(p) {
    const ts = B.all().filter(t => t.펍 === p.id && t.날짜 >= OH.TODAY && made[t.id]).sort((a, b) => a.날짜.localeCompare(b.날짜)).slice(0, 4);
    if (!ts.length) return '';
    return `<h2>포스터</h2><div class="row" style="align-items:flex-start">${ts.map(t => `<canvas class="pv" style="max-width:${ts.length > 1 ? 200 : 300}px" data-pc="${t.id}" data-saved="1" data-s="0.4"></canvas>`).join('')}</div>`;
  }
  OH.reg('poster', { ownerTabs: { id: 'poster', label: '포스터', view: ownerView }, slots: { pubDetail }, act, input, after,
    onTourEdit(x, t) { if (made[x.id]) { made[t.id] = made[x.id]; delete made[x.id]; OH.store.set('포스터_만든것', made); } },
    onTourDel(id) { if (made[id]) { delete made[id]; OH.store.set('포스터_만든것', made); } },
    test: { draw, count: () => LAY.length * BGS.length, made: () => made, BGS: BGS.length, LAY: LAY.length } });
})();
