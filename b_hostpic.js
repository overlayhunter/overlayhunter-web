

(function () {
  const OH = window.OH; if (!OH || !OH.SEAT.host) return;
  const H = OH.h, { esc, md, DOW, dOf, addDay } = H;
  const MAX = 1300;
  const STEPS = ['올리기', '가릴 곳', '자리별 모습', '나가는 차례', '고치기'];
  const BOXES = { logo: '로고', title: '제목', pic: '핵심 그림' };
  const DESIGNS = [['deep', '포스터 색 그대로'], ['paper', '밝은 바탕'], ['photo', '그림 크게']];
  const FIX = [['big', '글씨 크게'], ['date', '날짜 강조'], ['logo', '로고 크게'], ['ours', '홈페이지 색으로'], ['photo', '사진 더 보이게'], ['flip', '다른 배치'], ['art', '제목을 원본 그림으로']];
  const THUMBS = [['none', '큰 글자 카드'], ['crop', '오려낸 그림'], ['card', '포스터 통째']];
  const SLOTN = { band: '가로 띠', side: '세로 광고', square: '네모 카드', pop: '대회 창', cal: '달력 띠', first: '첫 화면 추천 칸', row: '일정 줄', all: '전체' };
  const CHIPS = [['big', '글씨 크게'], ['date', '날짜 강조'], ['logo', '로고 크게'], ['photo', '사진 더 보이게'], ['flip', '다른 배치']];
  const CHIPPABLE = ['band', 'side', 'square'];
  const ST = ['받음', '고치는 중', '다시 보기'];
  const WHY = '홈페이지에 실을 수 없는 글';
  const MAXMASK = 12;
  const MAIL = 'battalions5533@gmail.com';
  const BADWORD = /\uce74\uc9c0\ub178|casino|바카라|토토|슬롯|룰렛|배당/i;

  const fresh = () => ({ step: 0, design: 'deep', opt: {}, box: {}, off: {}, edit: 'logo', masks: [], mi: -1, reqs: [], hist: [], memo: '', thumb: '', auto: '', ask: '', pick: {}, smemo: '',
    f: { org: '', name: '', d1: '', d2: '', time: '', place: '', gtd: '', link: '' }, col: null, w: 0, h: 0, file: '' });
  let X = fresh(), IMG = null, SRC = '', note = '', busy = '';
  try { const v = OH.store.obj('hpic'); if (v && v.f) X = Object.assign(fresh(), v); SRC = OH.store.get('hpic_img', '') || ''; } catch (e) { }
  X.reqs = (Array.isArray(X.reqs) ? X.reqs : []).map(r => typeof r === 'string' ? { slot: 'all', text: r, chips: [], st: 0 } : r);
  const save = () => {  if (LOOK) return; if (NET()) return stash();  try { OH.store.set('hpic', X); } catch (e) { } };
  const saveImg = () => { try { OH.store.set('hpic_img', SRC); } catch (e) { note = '이 기기에 그림을 남길 자리가 모자랍니다. 화면을 닫으면 그림은 다시 올려야 합니다.'; } };
  const load = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  if (SRC) load(SRC).then(i => {  if (LOOK || NET()) return;  IMG = i; findQR(); if (!X.auto) X.auto = analyze(i).auto; if (OH.S.tab === 'hpic') OH.render(); }).catch(() => { SRC = ''; });




  let LOOK = false;
  const NET = () => { if (LOOK) return null; const n = OH.BLOCKS.hostnet; return n && n.seat() ? n : null; };
  const P = OH.store.obj('hpic_works'); let cur = '', went = '';
  const works = () => { const s = NET().seat().place; return P[s] = P[s] && typeof P[s] === 'object' ? P[s] : {}; };
  const SETK = ['design', 'opt', 'box', 'off', 'masks', 'pick', 'f', 'col', 'w', 'h'];
  const picUrl = id => '/api/pic/' + encodeURIComponent(id);
  function stash() { if (!NET() || !cur) return; const w = works()[cur] || (works()[cur] = {}); const { hist, ...x } = X; w.x = x; w.at = Date.now(); OH.store.set('hpic_works', P); }
  async function show(id, step) {
    stash(); const w = works()[id], p = NET().post(id), b = p && ((p.next && (p.next.body || p.next)) || p.body); if (!w && !b) return;
    cur = id; went = ''; const org = NET().seat().name;
    X = Object.assign(fresh(), w ? w.x : back1(b.set, b.글));  X.f = Object.assign(fresh().f, X.f); if (!X.f.org) X.f.org = org; X.reqs = Array.isArray(X.reqs) ? X.reqs : [];
    X.step = step != null ? step : w ? X.step : 2; X.pid = X.pid || (w && w.pid) || (b && b.그림) || ''; cache = {}; IMG = null; SRC = ''; note = ''; busy = 'x'; OH.render();
    try { const c0 = await load(MEM[id] || picUrl(X.pid)); if (cur !== id) return; IMG = c0; SRC = MEM[id] || picUrl(X.pid); if (!X.col) { const a = analyze(IMG); X.col = a.col; X.box = a.box; X.auto = a.auto; } await findQR(); }
    catch (e) { if (cur !== id) return; note = '포스터 그림을 불러오지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.'; X.step = 0; }
    busy = ''; if (cur === id) { stash(); if (OH.S.tab === 'hpic') OH.render(); }
  }
  const MEM = {};
  async function many(files, into) {
    const l = [...files].filter(f => /^image\//.test(f.type)).slice(0, into ? 1 : 10), made = []; if (!l.length) { note = '그림 파일(jpg · png · webp)을 골라 주세요.'; return OH.render(); }
    stash(); const place = NET().seat().place, org = NET().seat().name; let fail = '';
    for (let i = 0; i < l.length; i++) {
      busy = `${l.length}장 가운데 ${i + 1}번째를 올리는 중…`; note = ''; OH.render();
      const url = URL.createObjectURL(l[i]);
      try {
        const im = await load(url), k = Math.min(1, MAX / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const r = await window.OHA.pic(l[i], place);
        if (!r.ok) { fail = r.code === 'net' ? '인터넷이 끊겨 그림을 올리지 못했습니다. 이어진 뒤 다시 골라 주세요.' : r.msg || '그림을 올리지 못했습니다.'; continue; }
        const src = c.toDataURL('image/jpeg', .86), g = await load(src), a = analyze(g), id = into || NET().newId('b'), x = fresh(), o = into && works()[into] && works()[into].x;
        if (o) ['f', 'design', 'opt', 'pick', 'thumb', 'reqs', 'memo', 'picked'].forEach(k => { if (o[k] != null) x[k] = o[k]; });
        x.f.org = org; x.col = a.col; x.box = a.box; x.auto = a.auto; x.w = im.width; x.h = im.height; x.file = l[i].name; x.pid = r.id; if (a.auto === 'card' && a.box.logo[0] + a.box.logo[2] / 2 > .65) x.off = { logo: true }; delete x.hist;
        MEM[id] = src; P[place] = P[place] || {}; P[place][id] = { x, pid: r.id, at: Date.now() + i }; made.push(id);
      } catch (e) { fail = '열 수 없는 그림이 있습니다. 다른 파일로 올려 주세요.'; }
      URL.revokeObjectURL(url);
    }
    busy = ''; if (!OH.store.set('hpic_works', P)) fail = '이 폰의 저장 공간이 모자랍니다. 보낸 뒤 다시 올려 주세요.';
    if (into && made.length) { cur = ''; NET().calm(into); }
    if (made.length) await show(made[0], 0); note = [into && made.length ? '사진을 바꿨습니다. 적은 글은 그대로입니다.' : made.length > 1 ? `포스터 ${made.length}장을 올렸습니다. 한 장씩 적고 보내 주세요.` : '', !into && [...files].length > 10 ? '한 번에 10장까지 받습니다. 나머지는 다시 골라 주세요.' : '', fail].filter(x => x).join(' '); OH.render();
  }
  const waiting = () => Object.entries(works()).sort((a, b) => a[1].at - b[1].at);
  const strip = () => { const l = waiting(); return l.length < 2 && cur ? '' : l.length ? `<h3>보내기 전 포스터 ${l.length}장</h3><div class="hp-ours">${l.map(([id, w], i) => btn('work', `<b>${i + 1}. ${esc(w.x.f.name || '이름을 아직 안 적은 포스터')}</b><small>${esc(w.x.file || '')}</small>`, id === cur, id)).join('')}</div>` : ''; };
  const need = () => [!F().name.trim() && '대회 이름', !F().d1 && '시작 날짜'].filter(x => x);
  function sendBox() {
    const net = NET(), n = need(), rest = waiting().filter(([id]) => id !== cur);
    if (went === cur) return `<div id="hp_net">${net.stBox(cur)}</div>${!net.busy(cur) && (net.failed(cur) || (net.post(cur) || {}).st === 'no') ? btn('step', '고치기 ›', true, 0, ' data-next="1"') : ''}${rest.length ? btn('work', `다음 포스터 — ${esc(rest[0][1].x.f.name || rest[0][1].x.file || '이름 없음')} ›`, true, rest[0][0], ' data-next="1"') : ''}${btn('sat', '처음으로', false, null, ' data-next="1"')}`;
    return `<div class="hp-mail"><h3>보내기</h3><p class="hp-s">보내시면 확인하고 걸어 드립니다. 확인 전에는 손님에게 보이지 않습니다. 고쳐 달라고 적으신 말도 함께 갑니다.</p>
      ${n.length ? `<div class="hp-warn">${n.join(' · ')} 칸이 비어 있습니다. ${btn('step', '적으러 가기', false, 0)}</div>` : ''}${badList().length ? hidden() : ''}${say().length > 300 ? '<div class="hp-warn" role="alert">고쳐 달라고 적으신 말이 깁니다. 모두 합쳐 300자 안으로 줄여 주세요.</div>' : ''}
      ${btn('post', net.post(cur) ? '고친 것 보내기' : '이대로 보내기', true, null, ' data-next="1"' + (n.length || badList().length || say().length > 300 || (F().d1 && F().d2 && F().d2 < F().d1) ? ' disabled' : ''))}</div>`;
  }
  const say = () => X.reqs.map(r => `${SLOTN[r.slot] || '전체'}: ${[...(r.chips || []).map(c => (CHIPS.find(x => x[0] === c) || [])[1]), String(r.text || '').split(/[\r\n]+/).join(' ')].filter(x => x).join(' · ')}`).join('\n');
  const setOf = () => { const o = {}; SETK.forEach(k => { if (X[k] != null) o[k] = X[k]; }); const c = JSON.parse(JSON.stringify(o)); c.opt = Object.assign({}, c.opt, { _t: X.thumb || '', _a: X.auto || '', _r: X.reqs.map(r => ({ slot: r.slot, chips: r.chips || [], st: r.st || 0 })) }); if (c.f) delete c.f.link; return c; };
  const words1 = (r, line) => String(line || '').replace(/^[^:]*: ?/, '').split(' · ').filter(t => t && !(r.chips || []).some(c => (CHIPS.find(x => x[0] === c) || [])[1] === t)).join(' · ');
  const look1 = () => `<div class="hp"><style>body:has(.hp) *:not(:has(.hp)):not(.hp):not(.hp *),#app:has(.hp)::before,#app:has(.hp)::after,body:has(.hp)::before,body:has(.hp)::after{display:none!important}</style><h1>자리별 모습</h1>${note ? `<p class="hp-warn" role="alert">${esc(note)}</p>` : ''}${!IMG ? '<p>그림을 불러오는 중…</p>' : [['band', 390, '폰'], ['band', 1200, 'PC'], ['square', 320, '폰 · PC'], ['side', 160, 'PC 옆 자리'], ['first', 390, '폰'], ['cal', 390, '폰'], ['row', 390, '폰'], ['pop', 390, '폰']].map(([k, w, t], i, l) => (i && l[i - 1][0] === k ? '' : `<h3>${SLOTN[k]}</h3>`) + view1(k, w, t)).join('')}</div>`;

  function tidy(set) {
    const o1 = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, s = o1(set), c = {}, one = (l, v) => l.some(x => x[0] === v) ? v : '', nums = v => Array.isArray(v) && v.length === 4 && v.every(n => typeof n === 'number' && isFinite(n)) ? v.slice() : null, yes = (l, v) => { const r = {}; l.forEach(([k]) => { if (o1(v)[k]) r[k] = true; }); return r; }, f = o1(s.f), k6 = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v), o = o1(s.opt);
    if (one(DESIGNS, s.design)) c.design = s.design; c.opt = yes(FIX, o); c.off = yes(Object.entries(BOXES), s.off); c.pick = yes(CHIPS, s.pick); c.box = {}; Object.keys(BOXES).forEach(k => { const v = nums(o1(s.box)[k]); if (v) c.box[k] = v; });
    c.masks = (Array.isArray(s.masks) ? s.masks : []).map(m => nums(o1(m).b)).filter(b => b).slice(0, MAXMASK).map(b => ({ why: WHY, b })); if (k6(o1(s.col).bg) && k6(s.col.acc)) c.col = { bg: s.col.bg, acc: s.col.acc };
    c.f = {}; Object.keys(fresh().f).forEach(k => { if (typeof f[k] === 'string') c.f[k] = f[k].slice(0, 300); }); ['d1', 'd2'].forEach(k => { if (c.f[k] && !/^\d{4}-\d\d-\d\d$/.test(c.f[k])) c.f[k] = ''; }); if (c.f.time) c.f.time = c.f.time.replace(/[<>"'&]/g, '');
    ['w', 'h'].forEach(k => { if (typeof s[k] === 'number' && s[k] > 0 && s[k] < 1e5) c[k] = s[k]; }); c.opt._t = one(THUMBS, o._t); c.opt._a = one(THUMBS, o._a);
    c.opt._r = (Array.isArray(o._r) ? o._r : []).slice(0, 40).map(o1).map(r => ({ slot: typeof r.slot === 'string' && Object.prototype.hasOwnProperty.call(SLOTN, r.slot) ? r.slot : 'all', chips: (Array.isArray(r.chips) ? r.chips : []).filter(x => one(CHIPS, x)), st: [0, 1, 2].includes(r.st) ? r.st : 0 })); return c;
  }
  function back1(set, t) { const c = tidy(set), o = c.opt; c.thumb = o._t || ''; c.auto = o._a || ''; const ls = String(t || '').split('\n'); c.reqs = (Array.isArray(o._r) ? o._r : []).map((r, i) => ({ ...r, text: words1(r, ls[i]) })); delete o._t; delete o._a; delete o._r; c.opt = o; c.checked = true; return c; }


  const lum = c => (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000;
  const hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => hex(a.map((v, i) => v * (1 - t) + b[i] * t));


  function textMap(img) {
    const W = 360, Hh = Math.max(40, Math.round(img.height / img.width * W)), c = document.createElement('canvas'); c.width = W; c.height = Hh;
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, Hh);
    const d = g.getImageData(0, 0, W, Hh).data, cx = Math.floor(W / 10), cy = Math.floor(Hh / 10), n = new Float32Array(cx * cy), sg = new Int8Array(W);
    for (let y = 0; y < cy * 10; y++) {
      let prev = 0;
      for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, v = lum([d[i], d[i + 1], d[i + 2]]), df = x ? v - prev : 0; sg[x] = df > 30 ? 1 : df < -30 ? -1 : 0; prev = v; }
      for (let x = 0; x < cx * 10; x++) { if (!sg[x]) continue; for (let k = 1; k < 6 && x + k < W; k++) if (sg[x + k] === -sg[x]) { n[Math.floor(y / 10) * cx + Math.floor(x / 10)]++; break; } }
    }
    const t = Array.from(n, v => v / 100 > .12 ? 1 : 0), faint = Array.from(n, v => v / 100 > .05 ? 1 : 0), all = t.reduce((a, b) => a + b, 0) / t.length;
    const frac = (bx, by, bw, bh, t2 = t) => {
      let s = 0, m = 0;
      for (let y = Math.max(0, Math.floor(by * cy)); y < Math.min(cy, Math.ceil((by + bh) * cy)); y++) for (let x = Math.max(0, Math.floor(bx * cx)); x < Math.min(cx, Math.ceil((bx + bw) * cx)); x++) { s += t2[y * cx + x]; m++; }
      return m ? s / m : 1;
    };

    const hist = []; for (let i = 0; i < W * cy * 10; i += 7) hist.push(lum([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]])); hist.sort((a, b) => a - b);
    const mid = hist[hist.length >> 1], ink = new Float32Array(cx * cy);
    for (let y = 0; y < cy * 10; y++) for (let x = 0; x < cx * 10; x++) { const i = (y * W + x) * 4; if (Math.abs(lum([d[i], d[i + 1], d[i + 2]]) - mid) > 130) ink[Math.floor(y / 10) * cx + Math.floor(x / 10)] += .01; }
    return { all, frac, soft: (bx, by, bw, bh) => frac(bx, by, bw, bh, faint), ink: (bx, by, bw, bh) => frac(bx, by, bw, bh, ink) };
  }
  function analyze(img) {
    const W = 96, Hh = Math.max(24, Math.round(img.height / img.width * W)), c = document.createElement('canvas'); c.width = W; c.height = Hh;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, Hh);
    const d = g.getImageData(0, 0, W, Hh).data, L = new Float32Array(W * Hh), S = new Float32Array(W * Hh), bins = new Map();
    for (let i = 0; i < W * Hh; i++) {
      const p = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], mx = Math.max(...p), mn = Math.min(...p);
      L[i] = lum(p); S[i] = mx ? (mx - mn) / mx : 0;
      const k = (p[0] >> 5) * 64 + (p[1] >> 5) * 8 + (p[2] >> 5), b = bins.get(k) || { n: 0, s: [0, 0, 0], sat: 0 }; b.n++; p.forEach((v, j) => b.s[j] += v); b.sat += S[i] * mx / 255; bins.set(k, b);
    }
    const list = [...bins.values()].map(b => ({ n: b.n, c: b.s.map(v => v / b.n), sat: b.sat / b.n }));
    const bg = list.slice().sort((a, b) => b.n - a.n)[0].c;
    const pop = b => Math.sqrt(b.n) * b.sat * Math.abs(lum(b.c) - lum(bg));
    const acc = list.filter(b => b.sat > .25 && Math.abs(lum(b.c) - lum(bg)) > 30).sort((a, b) => pop(b) - pop(a))[0];
    const E = new Float32Array(W * Hh);
    for (let y = 1; y < Hh; y++) for (let x = 1; x < W; x++) { const i = y * W + x; E[i] = Math.abs(L[i] - L[i - 1]) + Math.abs(L[i] - L[i - W]); }
    const bbox = (x0, y0, x1, y1) => {
      const xs = [], ys = [];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (E[y * W + x] > 60) { xs.push(x); ys.push(y); }
      if (xs.length < 8) return [x0 / W, y0 / Hh, (x1 - x0) / W, (y1 - y0) / Hh];
      xs.sort((a, b) => a - b); ys.sort((a, b) => a - b); const q = (a, t) => a[Math.floor((a.length - 1) * t)];
      const l = Math.max(0, q(xs, .03) - 1), r = Math.min(W, q(xs, .99) + 3), t = Math.max(0, q(ys, .03) - 1), b = Math.min(Hh, q(ys, .99) + 2);
      return [l / W, t / Hh, (r - l) / W, (b - t) / Hh];
    };
    const row = new Float32Array(Hh); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) row[y] += E[y * W + x];
    const th = Math.round(Hh * .18); let ty = Math.round(Hh * .14), best = -1;
    for (let y = Math.round(Hh * .12); y + th < Hh * .62; y++) { let s = 0; for (let k = 0; k < th; k++) s += row[y + k]; if (s > best) { best = s; ty = y; } }
    const bgL = lum(bg);
    const pw = Math.round(W * .42), ph = Math.round(Hh * .36), T = textMap(img);
    let px = 0, py = Math.round(Hh * .5), clear = null, anyS = -1e9, clearS = -1e9;
    for (let y = Math.round(Hh * .25); y + ph <= Hh; y += 3) for (let x = 0; x + pw <= W; x += 4) {
      let s = 0; for (let j = 0; j < ph; j += 3) for (let i = 0; i < pw; i += 3) { const k = (y + j) * W + x + i; s += Math.abs(L[k] - bgL) + S[k] * L[k] * .25 - E[k] * 2; }
      if (s > anyS) { anyS = s; px = x; py = y; }

      if (T.frac(x / W, y / Hh, pw / W, ph / Hh) > .03) continue;
      const v = s - T.soft(x / W - .05, y / Hh - .03, pw / W + .1, ph / Hh + .06) * 4e5 - T.ink(x / W, y / Hh, pw / W, ph / Hh) * 6e5;
      if (v > clearS) { clearS = v; clear = [x, y]; }
    }

    const auto = T.all > .11 || !clear ? 'card' : 'crop';
    if (clear) { px = clear[0]; py = clear[1]; }

    const lh = Math.max(8, Math.round(Hh * .14)), runs = []; let run = null, gap = 0;
    for (let x = 0; x < W; x++) {
      let n = 0; for (let y = 1; y < lh; y++) if (E[y * W + x] > 60) n++;
      if (n >= 2) { if (!run || gap > 5) runs.push(run = { a: x, b: x, s: 0 }); run.b = x; run.s += n; gap = 0; } else gap++;
    }
    const top = Math.max(0, ...runs.map(r => r.s)), big = runs.filter(r => r.s >= top * .5).sort((a, b) => a.a - b.a)[0] || { a: 0, b: Math.round(W * .5) };

    const rows = []; let seg = null;
    for (let y = 1; y < lh; y++) {
      let n = 0; for (let x = big.a; x <= big.b; x++) if (E[y * W + x] > 60) n++;
      if (n >= 2) { if (!seg || y - seg.b > 1) rows.push(seg = { a: y, b: y }); else seg.b = y; }
    }
    const last = rows[rows.length - 1], lb = rows.length > 1 && last.b >= lh - 2 && last.a >= lh - 5 ? rows[rows.length - 2].b + 2 : lh;
    return { auto, col: { bg: hex(bg), acc: acc ? hex(acc.c) : '#1E88E5' },
      box: { logo: bbox(Math.max(0, big.a - 1), Math.round(Hh * .01), Math.min(W, big.b + 2), lb), title: bbox(0, ty, Math.round(W * .8), ty + th), pic: [px / W, py / Hh, pw / W, ph / Hh] } };
  }
  async function take(file) {
    const id = [file.name, file.size, file.lastModified].join('|');
    if (busy === id) return;
    if (!/^image\//.test(file.type)) { note = '그림 파일(jpg · png · webp)을 골라 주세요.'; return OH.render(); }
    busy = id; const url = URL.createObjectURL(file);
    try {
      const im = await load(url), k = Math.min(1, MAX / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      SRC = c.toDataURL('image/jpeg', .86); IMG = await load(SRC);
      const a = analyze(IMG), keep = X.f; X = fresh(); X.f = keep; X.col = a.col; X.box = a.box; X.auto = a.auto; X.w = im.width; X.h = im.height; X.file = file.name; X.step = 0;

      if (a.auto === 'card' && a.box.logo[0] + a.box.logo[2] / 2 > .65) X.off = { logo: true };
      note = ''; cache = {}; await findQR(); X.old = Object.values(keep).some(v => String(v).trim()); save(); saveImg();
    } catch (e) { note = '이 그림은 열 수 없습니다. 다른 파일로 올려 주세요.'; }
    URL.revokeObjectURL(url); busy = ''; OH.render();
  }


  let cache = {};
  function clean() {
    const key = 'all' + JSON.stringify(X.masks);
    if (cache.key === key) return cache;
    const c = document.createElement('canvas'); c.width = IMG.width; c.height = IMG.height; const g = c.getContext('2d'); g.drawImage(IMG, 0, 0);
    X.masks.forEach(m => { const [x, y, w, h] = m.b; g.fillStyle = '#6b665c'; g.fillRect(x * c.width, y * c.height, w * c.width, h * c.height); });
    cache = { key, c, full: X.masks.length ? c.toDataURL('image/jpeg', .86) : SRC, part: {} };
    return cache;
  }
  function cut(name) {
    if (X.off[name]) return '';
    const k = clean(), b = X.box[name], id = name + b.join();
    if (!k.part[id]) {
      const c = document.createElement('canvas'), sw = Math.max(4, b[2] * k.c.width), sh = Math.max(4, b[3] * k.c.height), s = Math.min(1, 700 / Math.max(sw, sh));
      c.width = Math.round(sw * s); c.height = Math.round(sh * s); c.getContext('2d').drawImage(k.c, b[0] * k.c.width, b[1] * k.c.height, sw, sh, 0, 0, c.width, c.height);
      k.part[id] = c.toDataURL('image/jpeg', .85);
    }
    return k.part[id];
  }


  let gray = null;
  function grays() {
    if (gray && gray.src === SRC) return gray;
    const W = 540, Hh = Math.max(40, Math.round(IMG.height / IMG.width * W)), c = document.createElement('canvas'); c.width = W; c.height = Hh;
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(IMG, 0, 0, W, Hh);
    const d = g.getImageData(0, 0, W, Hh).data, v = new Float32Array(W * Hh);
    for (let i = 0; i < W * Hh; i++) v[i] = lum([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
    return gray = { src: SRC, W, H: Hh, v };
  }

  function lineAt(x0, x1, y) {
    const { W, H: Hh, v } = grays(), a = Math.max(1, Math.round(x0 * W)), b = Math.min(W, Math.round(x1 * W)), cy = Math.round(y * Hh);
    const ink = r => { if (r < 0 || r >= Hh) return false; let n = 0; for (let x = a; x < b; x++) if (Math.abs(v[r * W + x] - v[r * W + x - 1]) > 30) n++; return n >= Math.max(3, (b - a) * .03); };
    let at = -1; for (let k = 0; k <= 9 && at < 0; k++) at = ink(cy - k) ? cy - k : ink(cy + k) ? cy + k : -1;
    if (at < 0) return [y - .014, .028];
    const lim = Math.round(Math.max(14, W * .04)); let t = at, z = at;
    while (at - t < lim && (ink(t - 1) || ink(t - 2))) t--;
    while (z - at < lim && (ink(z + 1) || ink(z + 2))) z++;
    const top = Math.max(0, t - 3), bot = Math.min(Hh, z + 4);
    return [top / Hh, (bot - top) / Hh];
  }
  const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

  function twins(b) {
    const { W, H: Hh, v } = grays();
    let x0 = Math.round(b[0] * W), x1 = Math.min(W, Math.round((b[0] + b[2]) * W)); const y0 = Math.round(b[1] * Hh), h = Math.min(Hh - y0, Math.round(b[3] * Hh));
    let l = x1, r = x0; for (let y = y0; y < y0 + h; y++) for (let x = x0 + 1; x < x1; x++) if (Math.abs(v[y * W + x] - v[y * W + x - 1]) > 30) { if (x < l) l = x; if (x > r) r = x; }
    if (r - l < 30 || h < 6) return [];
    x0 = l; const w = r - l + 1, T = new Float32Array(w * h); let m = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m += T[j * w + i] = v[(y0 + j) * W + x0 + i];
    m /= w * h; let tt = 0; for (let i = 0; i < w * h; i++) { T[i] -= m; tt += T[i] * T[i]; }
    if (tt / (w * h) < 200) return [];
    const got = [];
    for (let y = 0; y + h <= Hh; y++) for (let dx = -4; dx <= 4; dx += 1) {
      const x = x0 + dx; if (x < 0 || x + w > W) continue;
      let s = 0, q = 0, st = 0;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = v[(y + j) * W + x + i]; s += p; q += p * p; st += p * T[j * w + i]; }
      const vv = q - s * s / (w * h); if (vv <= 0) continue;
      const c = st / Math.sqrt(vv * tt); if (c > .8) got.push({ c, b: [Math.max(0, b[0] + dx / W), y / Hh, b[2], b[3]] });
    }
    const out = []; got.sort((a, z) => z.c - a.c).forEach(o => { if (out.length < 5 && !hit(o.b, b) && !out.some(k => hit(k, o.b))) out.push(o.b); });
    return out;
  }

  let QR = [];
  async function findQR() {
    QR = []; if (!('BarcodeDetector' in window) || !IMG) return;
    try { QR = (await new BarcodeDetector({ formats: ['qr_code'] }).detect(IMG)).map(c => { const r = c.boundingBox; return [r.x / IMG.width, r.y / IMG.height, r.width / IMG.width, r.height / IMG.height]; }); } catch (e) { }
  }
  const QRNOTE = '그 자리에는 QR 이 있어 가리지 않았습니다. QR 을 비켜서 그어 주세요.';
  function addMask(b, more) {
    if (X.masks.length >= MAXMASK) { note = `가릴 곳은 ${MAXMASK}군데까지입니다.`; return; }
    if (QR.some(q => hit(q, b))) { note = QRNOTE; return; }
    X.masks = [...X.masks, { why: WHY, b }]; X.mi = X.masks.length - 1; X.edit = 'm'; X.checked = false; note = '';
    if (more) {
      const t = twins(b).filter(k => !X.masks.some(m => hit(m.b, k)) && !QR.some(q => hit(q, k))).slice(0, MAXMASK - X.masks.length);
      t.forEach(k => X.masks = [...X.masks, { why: WHY, b: k }]);
      if (t.length) note = `똑같이 생긴 글이 ${t.length}군데 더 있어 함께 가렸습니다. 아니면 ‘없애기’를 누르세요.`;
    }
  }

  function zoomOf(b) {
    const k = clean(), W = k.c.width, Hh = k.c.height, cw = Math.min(W, Math.max(b[2] * W * 1.25, W * .5)), ch = Math.max(b[3] * Hh * 3, cw * .2);
    const x = Math.max(0, Math.min(W - cw, (b[0] + b[2] / 2) * W - cw / 2)), y = Math.max(0, Math.min(Hh - ch, (b[1] + b[3] / 2) * Hh - ch / 2));
    const c = document.createElement('canvas'); c.width = 700; c.height = Math.round(700 * ch / cw); c.getContext('2d').drawImage(k.c, x, y, cw, ch, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .85);
  }


  const F = () => X.f;
  const nm = () => F().name.trim() || '대회 이름';
  const d1 = () => F().d1 || OH.TODAY;
  const d2 = () => F().d2 && F().d2 >= d1() ? F().d2 : d1();
  const day = d => `${md(d)}(${DOW[dOf(d).getDay()]})`;
  const when = () => !F().d1 ? '대회 날짜' : (d2() > d1() ? `${day(d1())}~${day(d2())}` : day(d1())) + (F().time ? ' ' + F().time : '');
  const gtd = () => { const g = F().gtd.trim(); return g && !/GTD/i.test(g) ? g + ' GTD' : g; };
  const bigGtd = () => { const g = gtd(), n = g.replace(/\s*GTD/i, '').trim(); return g ? `<strong class="${n.length > 6 ? 'long' : ''}">${esc(n || g)}${n && n !== g ? '<small>GTD</small>' : ''}</strong>` : ''; };
  const shortWhen = () => !F().d1 ? '대회 날짜' : (d2() > d1() ? `${md(d1())}~${md(d2())}` : day(d1()));
  const link = () => { const u = F().link.trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; };


  function tone() {
    const bg = rgb(X.col.bg), acc = rgb(X.col.acc);
    if (X.opt.ours) return { bg: '#0C2240', fg: '#FFFFFF', hi: '#1E88E5' };
    if (X.design === 'paper') return { bg: '#FFFFFF', fg: '#0C2240', hi: lum(acc) > 140 ? mix(acc, [0, 0, 0], .55) : hex(acc) };
    const deep = lum(bg) > 110 ? mix(bg, [0, 0, 0], .72) : hex(bg);
    return { bg: deep, fg: '#ffffff', hi: lum(acc) < 150 ? mix(acc, [255, 255, 255], .55) : hex(acc) };
  }

  const optOf = slot => { const o = { ...X.opt }; X.reqs.forEach(r => { if (r.slot === slot && r.st === 2) (r.chips || []).forEach(c => o[c] = true); }); return o; };
  const cls = o => 'hpd hpd-' + X.design + (typo() ? ' hp-type' : '') + Object.keys(o).filter(k => o[k]).map(k => ' o-' + k).join('');
  const vars = () => { const t = tone(); return `--bg:${t.bg};--fg:${t.fg};--hi:${t.hi}`; };
  const img = (name, c) => { const u = cut(name); return u ? `<img class="${c}" src="${u}" alt="">` : ''; };
  const mode = () => X.thumb || (X.auto === 'card' ? 'none' : X.auto || 'crop');
  const typo = () => mode() === 'none';
  const thumb = () => mode() === 'crop' ? img('pic', 'hp-thumb') : mode() === 'card' ? `<span class="hp-thumb hp-card"><img src="${clean().full}" alt=""></span>` : '';
  const showThumb = () => X.design !== 'photo' || mode() === 'card' ? thumb() : '';
  const back = () => X.design === 'photo' && mode() === 'crop' && cut('pic') ? `<img class="hp-back" src="${cut('pic')}" alt=""><i class="hp-shade"></i>` : '';
  const full = () => `<img class="hp-full" src="${clean().full}" alt="${esc(nm())} 원본 포스터">`;
  const title = o => o.art && cut('title') ? img('title', 'hp-art') : `<b${nm().length > 18 ? ' class="long"' : ''}>${esc(nm())}</b>`;
  const logo = () => `<span class="ad-logo">${img('logo', 'hp-logo') || esc(F().org.trim() || '로고')}</span>`;


  const SKIN = `
html,body{height:auto!important;overflow:hidden!important;margin:0}body *{pointer-events:none}
.hpd{background:var(--bg)!important;color:var(--fg)!important;position:relative;overflow:hidden}
.hp-back{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hp-shade{position:absolute;inset:0;background:linear-gradient(90deg,var(--bg) 30%,transparent);opacity:.88}
.hp-full{display:block;width:100%;height:100%;object-fit:contain}
/* 글자 많은 포스터는 통째로 작게, 비스듬한 카드(자르지 않음) */
.hpd .hp-thumb.hp-card{position:relative;display:block;border-radius:0;overflow:visible}
.hp-card img{position:absolute;inset:0;margin:auto;max-width:90%;max-height:92%;box-sizing:border-box;border:2px solid #fff;border-radius:3px;box-shadow:0 3px 10px rgba(0,0,0,.55);transform:rotate(5deg)}
.hp-v .hp-thumb.hp-card{height:200px}.hp-q .hp-thumb.hp-card{height:128px}.hp-v.o-photo .hp-thumb.hp-card{height:250px}.hp-q.o-photo .hp-thumb.hp-card{height:180px}
/* 가로 띠 */
#ad_top .hpd.ad-slide{display:flex;align-items:center;gap:10px;height:100%;box-sizing:border-box;padding:4px 8px}
#ad_top .hpd>*{position:relative}#ad_top .hpd>.hp-back,#ad_top .hpd>.hp-shade{position:absolute}
#ad_top .hpd .ad-logo{flex:none;background:transparent;display:flex;align-items:center;justify-content:center;overflow:hidden}
#ad_top .hpd .hp-logo{width:100%;height:100%;object-fit:contain;position:static}
#ad_top .hpd .ad-body{display:block;flex:1;min-width:0;text-align:left;color:var(--fg)}#ad_top .hpd .ad-who,#ad_top .hpd .ad-fact{display:block;min-width:0;margin:0}
#ad_top .hpd .ad-who b{color:var(--fg);display:block;font-size:14px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ad_top .hpd .ad-gtd{color:var(--hi);display:block;font-weight:900;font-size:22px;line-height:1.15;white-space:nowrap;overflow:visible;text-overflow:clip}
@media (min-width:840px){#ad_top .hpd:not(.hp-type) .ad-body{min-width:min-content}#ad_top .hpd:not(.hp-type) .ad-who,#ad_top .hpd:not(.hp-type):not(.o-date) .ad-line{contain:inline-size}#ad_top .hpd:not(.hp-type) .hp-thumb{flex-shrink:1;min-width:0}}
#ad_top .hpd .ad-line{color:var(--fg);display:block;font-size:12.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ad_top .hpd .hp-thumb{flex:none;height:100%;width:70px;object-fit:cover;border-radius:4px}
#ad_top .hpd .hp-art{display:block;height:20px;max-width:100%;object-fit:contain;object-position:left}
#ad_top .hpd.o-flip{flex-direction:row-reverse}
#ad_top .hpd.o-photo .hp-thumb{width:88px}
#ad_top .hpd.o-logo .ad-logo{width:86px;height:58px}
#ad_top .hpd.o-big .ad-who b{font-size:16px;line-height:1.15}#ad_top .hpd.o-big .ad-gtd{font-size:23px;line-height:1.1}#ad_top .hpd.o-big .ad-line{font-size:13.5px;line-height:1.2}
#ad_top .hpd.o-date .ad-line{background:var(--hi);color:var(--bg);font-weight:900;border-radius:3px;padding:1px 6px;width:max-content;max-width:100%;box-sizing:border-box}
#ad_top .hpd.o-photo .hp-shade{opacity:.55}
@media (max-width:839px){#ad_top .hpd .ad-go{display:none}#ad_top .hpd .hp-far{display:none}#ad_top .hpd .ad-who b.long{font-size:12.5px}#ad_top .hpd.o-big .ad-who b.long{font-size:14px}#ad_top .hpd .ad-gtd.long{font-size:17px}#ad_top .hpd.o-big .ad-gtd.long{font-size:18px}#ad_top .hpd.o-logo.o-photo .hp-thumb,#ad_top .hpd.o-big.o-photo .hp-thumb{width:70px}#ad_top .hpd.o-photo .ad-logo{display:none}}
@media (min-width:840px){#ad_top .hpd.ad-slide{justify-content:center;gap:26px;padding:6px 24px}#ad_top .hpd .ad-body{flex:0 1 560px}
#ad_top .hpd .ad-who b{font-size:19px}#ad_top .hpd .ad-gtd{font-size:36px}#ad_top .hpd .ad-line{font-size:16px}#ad_top .hpd .hp-thumb{width:170px}#ad_top .hpd .hp-art{height:40px}
#ad_top .hpd.o-photo .hp-thumb{width:260px}#ad_top .hpd.o-logo .ad-logo{width:210px;height:104px}#ad_top .hpd.o-big .ad-who b{font-size:23px}#ad_top .hpd.o-big .ad-gtd{font-size:44px}#ad_top .hpd.o-big .ad-line{font-size:19px}
#ad_top .hpd .ad-go{flex:none;font-weight:800;border:2px solid var(--hi);color:var(--hi);padding:6px 12px;border-radius:4px}}
/* 세로 · 네모 */
.hp-tag{position:absolute;left:4px;top:4px;z-index:2;font-size:11px;font-weight:800;background:#fff;color:#0C2240;padding:1px 5px;border-radius:2px}
.hp-v,.hp-q{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;text-align:center;font-family:inherit;word-break:keep-all;overflow-wrap:anywhere}
.hp-v{width:160px;height:600px;padding:26px 8px 10px}.hp-q{width:320px;min-height:320px;padding:24px 12px 10px;gap:6px}
.hp-v>*,.hp-q>*{position:relative}.hp-v>.hp-back,.hp-v>.hp-shade,.hp-q>.hp-back,.hp-q>.hp-shade,.hp-v>.hp-tag,.hp-q>.hp-tag{position:absolute}
.hp-v .hp-shade,.hp-q .hp-shade{background:var(--bg);opacity:.68}
.hp-v .hp-logo{width:136px;height:64px;object-fit:contain}.hp-q .hp-logo{width:150px;height:48px;object-fit:contain}
.hp-v .hp-thumb{width:144px;height:190px;object-fit:cover;border-radius:4px}.hp-q .hp-thumb{width:100%;height:96px;object-fit:cover;border-radius:4px}
.hp-v .hp-art{width:144px;max-height:100px;object-fit:contain}.hp-q .hp-art{width:100%;max-height:52px;object-fit:contain}
.hp-v b{font-size:19px;line-height:1.25}.hp-q b{font-size:20px;line-height:1.2}
.hpd strong{color:var(--hi);font-size:26px;line-height:1.15;font-weight:900}.hpd em{font-style:normal;font-size:14px;line-height:1.35;font-weight:700}
.hp-v.o-big b{font-size:23px}.hp-v.o-big strong,.hp-q.o-big strong{font-size:32px}.hp-v.o-big em,.hp-q.o-big em{font-size:17px}
.hpd.o-date em{background:var(--hi);color:var(--bg);border-radius:3px;padding:2px 7px;font-weight:900}
.hp-v.o-logo .hp-logo{width:144px;height:104px}.hp-q.o-logo .hp-logo{width:240px;height:76px}
.hp-v.o-photo .hp-thumb{height:280px}.hp-q.o-photo .hp-thumb{height:140px}.hpd.o-photo .hp-shade{opacity:.45}
.hp-v.o-flip,.hp-q.o-flip{flex-direction:column-reverse}
/* 큰 글자 카드(글자 많은 포스터): 그림 대신 색 · 이름 · GTD · 날짜. 1m 떨어져도 읽히게 */
#ad_top .hpd.hp-type.ad-slide{border-left:8px solid var(--hi);gap:8px}
#ad_top .hpd.hp-type .ad-fact{display:flex;flex-direction:row;flex-wrap:nowrap;align-items:baseline;justify-content:space-between;gap:8px}
#ad_top .hpd.hp-type .ad-who b,#ad_top .hpd.hp-type .ad-who b.long{font-size:17px;line-height:1.2}
#ad_top .hpd.hp-type .ad-gtd,#ad_top .hpd.hp-type .ad-gtd.long{font-size:27px;line-height:1.15}
#ad_top .hpd.hp-type .ad-line{font-size:17px;font-weight:900;line-height:1.2;flex:none}
@media (max-width:359px){#ad_top .hpd.hp-type .ad-gtd,#ad_top .hpd.hp-type .ad-gtd.long{font-size:22px}#ad_top .hpd.hp-type .ad-line{font-size:14px}}
@media (min-width:840px){#ad_top .hpd.hp-type .ad-body{flex:0 1 700px}#ad_top .hpd.hp-type .ad-fact{justify-content:flex-start;gap:28px}#ad_top .hpd.hp-type .ad-who b,#ad_top .hpd.hp-type .ad-who b.long{font-size:30px}#ad_top .hpd.hp-type .ad-gtd,#ad_top .hpd.hp-type .ad-gtd.long{font-size:52px}#ad_top .hpd.hp-type .ad-line{font-size:30px}}
.hpd.hp-v.hp-type,.hpd.hp-q.hp-type{border-top:12px solid var(--hi);justify-content:center;gap:14px}
.hpd.hp-type b{font-weight:900}.hp-v.hp-type b{font-size:30px}.hp-q.hp-type b{font-size:34px;line-height:1.18}
.hp-v.hp-type.hp-longname b{font-size:25px}.hp-q.hp-type.hp-longname b{font-size:27px}
.hpd.hp-type strong small{display:block;font-size:.45em;line-height:1.2}
.hp-v.hp-type strong{font-size:58px}.hp-q.hp-type strong{font-size:78px;line-height:1}.hp-v.hp-type strong.long{font-size:38px}.hp-q.hp-type strong.long{font-size:48px}
.hp-q.hp-type strong small{display:inline;margin-left:6px;font-size:.4em}
.hp-v.hp-type em{font-size:22px;font-weight:900}.hp-q.hp-type em{font-size:24px;font-weight:900}.hp-q.hp-type em br{display:none}.hp-type .hp-pl{opacity:.9}.hp-v.hp-type em.hp-pl{font-size:17px}.hp-q.hp-type em.hp-pl{font-size:17px}
.hp-mini{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;height:100%;box-sizing:border-box;background:var(--bg);color:var(--fg);border-top:8px solid var(--hi);padding:4px;text-align:center}
.hp-mini strong{color:var(--hi);font-size:32px;line-height:1.05;font-weight:900}.hp-mini strong.long{font-size:21px}.hp-mini strong small{display:block;font-size:.5em}.hp-mini em{font-style:normal;font-size:16px;line-height:1.25;font-weight:900;word-break:keep-all}
@media (min-width:600px){.hp-mini strong{font-size:52px}.hp-mini strong.long{font-size:32px}.hp-mini em{font-size:22px}}
/* 대회 창 · 첫 화면 */
#ttp.hp-pop{position:static!important;display:grid!important;margin:0 auto;max-height:none!important;opacity:1!important;visibility:visible!important;transform:none!important}
#ttp.hp-pop>img{width:100%!important;height:auto!important;max-height:none!important;object-fit:contain;background:var(--bg)}
#ttp.hp-pop .x{position:absolute}
#rc.rc{margin:8px}#rc .rc-s{--rh:136px!important}@media (min-width:600px){#rc .rc-s{--rh:220px!important}}#rc .rc-s button img{object-fit:contain!important;background:var(--bg)}
.hp-cal{margin:8px}.hp-row{margin:8px}`;

  const slots = {
    band: () => `<div id="ad_top"><span class="ad-meta"><span class="ad-tag">광고</span></span><div class="ad-run"><div class="ad-slide ${cls(optOf('band'))}" style="${vars()}">${back()}${typo() ? '' : logo()}<span class="ad-body"><span class="ad-who">${title(typo() ? {} : optOf('band'))}</span><span class="ad-fact">${gtd() ? `<span class="ad-gtd${gtd().length > 9 ? ' long' : ''}">${esc(gtd())}</span>` : ''}<span class="ad-line">${esc(typo() ? shortWhen() : when())}${!typo() && F().place.trim() ? `<span class="${d2() > d1() ? 'hp-far' : ''}"> · ${esc(F().place.trim())}</span>` : ''}</span></span></span>${showThumb()}<span class="ad-go">자세히 ›</span></div></div></div>`,
    side: () => tall('hp-v', 'side'), square: () => tall('hp-q', 'square'),
    pop: () => `<div id="ttp" class="on pin fr hp-pop" style="${vars()}"><button class="x">×</button>${full()}<div class="in"><b>${esc(nm())}</b><p><strong>${esc(when())}</strong></p>${F().place.trim() ? `<p>${esc(F().place.trim())}</p>` : ''}${gtd() ? `<p>${esc(gtd())}</p>` : ''}<div class="bt"><button class="main">일정 보기</button>${link() ? '<button>대회 안내 열기</button>' : ''}</div></div></div>`,
    first: () => `<section class="rc" id="rc" style="${vars()}"><div class="rc-t"><span>오늘의 추천 포스터</span></div><div class="rc-s"><button class="on">${typo() ? `<span class="hp-mini">${bigGtd() || `<strong>${esc(nm())}</strong>`}<em>${esc(shortWhen()).replace('~', '~<br>')}</em></span>` : full()}</button></div><div class="rc-c"><span class="rc-k">대회사</span><b>${esc(nm())}</b>${F().place.trim() ? `<div class="rc-n">${esc(F().place.trim())}</div>` : ''}<div class="rc-n">${esc(when())}</div></div></section>`,
    cal: () => {
      const a = d1(), mon = addDay(a, -((dOf(a).getDay() + 6) % 7)), ds = [0, 1, 2, 3, 4, 5, 6].map(i => addDay(mon, i));
      const from = ds.indexOf(a), to = d2() > ds[6] ? 6 : ds.indexOf(d2()), color = X.opt.ours ? '#8a5a00' : (lum(rgb(X.col.acc)) > 150 ? mix(rgb(X.col.acc), [0, 0, 0], .45) : X.col.acc);
      return `<div class="mo hp-cal"><div class="mo-g mo-dw"><span></span>${['월', '화', '수', '목', '금', '토', '일'].map(x => `<span>${x}</span>`).join('')}</div><div class="mo-g mo-w"><button class="mo-wk" style="grid-row:1/3">이 주</button>${ds.map((d, i) => `<button class="mo-d" style="grid-column:${i + 2}"><i>${+d.slice(8)}</i></button>`).join('')}<button class="mo-b ${to - from < 2 ? 'n' : ''}" style="grid-column:${from + 2}/${to + 3};grid-row:2;background:${color}">${esc(nm())}</button></div></div>`;
    },
    row: () => `<div class="hp-row"><div class="hgrp"><button class="hhead" aria-expanded="false"><span class="htxt"><span><b>${esc(F().org.trim() || nm())}</b>${F().place.trim() ? ' · ' + esc(F().place.trim()) : ''}</span><small>${esc(when())}${gtd() ? ' · ' + esc(gtd()) : ''}</small></span><i>▾</i></button></div></div>`,
  };
  function tall(c, slot) {
    const o = optOf(slot);
    if (typo()) return `<div class="${c} ${cls(o)}${nm().length > 18 ? ' hp-longname' : ''}" style="${vars()}"><span class="hp-tag">광고</span><b>${esc(nm())}</b>${bigGtd()}<em>${F().d1 ? (d2() > d1() ? `${esc(day(d1()))}<br>~ ${esc(day(d2()))}` : esc(day(d1()))) : '대회 날짜'}</em>${F().place.trim() ? `<em class="hp-pl">${esc(F().place.trim())}</em>` : ''}</div>`;
    return `<div class="${c} ${cls(o)}" style="${vars()}">${back()}<span class="hp-tag">광고</span>${img('logo', 'hp-logo')}${title(o)}${showThumb()}${gtd() ? `<strong>${esc(gtd())}</strong>` : ''}<em>${esc(when())}</em>${F().place.trim() ? `<em class="hp-pl">${esc(F().place.trim())}</em>` : ''}</div>`;
  }

  const HS = {};
  const view1 = (slot, w, label) => {
    const pc = w === 1200 && innerWidth < 840; if (pc) w = 900;
    const h = HS[slot + w + ':' + innerWidth];
    return `<figure class="hp-view"><figcaption>${label}${pc ? ' · 누르면 크게' : ''}</figcaption><div class="hp-wrap" style="max-width:${w}px${h ? `;height:${h}px` : ''}"${pc ? ` data-b="hpic.zoom" data-id="${slot}" role="button" tabindex="0" aria-label="${SLOTN[slot]} PC 모습 크게 보기"` : ''}><iframe title="${esc(label)}" tabindex="-1" data-slot="${slot}" data-w="${w}" scrolling="no"></iframe></div>${pc ? btn('zoom', '🔍 PC 모습 크게 보기', false, slot) : ''}</figure>`;
  };

  function fill(f, k0) {
    const skin = [...document.querySelectorAll('style,link[rel=stylesheet]')].map(e => e.outerHTML).join(''), W = +f.dataset.w;
    const size = () => {
      const doc = f.contentDocument; if (!doc || !doc.body || !f.isConnected || !doc.body.firstElementChild) return;
      const el = doc.body.firstElementChild, r = el.getBoundingClientRect(), s = getComputedStyle(el), wrap = f.parentElement, k = f.dataset.k ? +f.dataset.k : Math.min(1, wrap.clientWidth / W);
      const h = Math.ceil(r.height + parseFloat(s.marginTop) + parseFloat(s.marginBottom)) + 6;
      f.style.height = h + 'px'; f.style.transform = `scale(${k})`; wrap.style.height = Math.ceil(h * k) + 'px';
      if (f.dataset.k) wrap.style.width = Math.ceil(W * k) + 'px'; else HS[f.dataset.slot + W + ':' + innerWidth] = Math.ceil(h * k);
    };
    if (k0) f.dataset.k = k0;
    f.style.width = W + 'px'; f.style.height = '900px';
    f.onload = () => { f.contentDocument.body.innerHTML = slots[f.dataset.slot](); size(); [...f.contentDocument.images].forEach(i => i.addEventListener('load', size)); setTimeout(size, 250); setTimeout(() => { size(); f.dataset.done = '1'; }, 700); };
    f.srcdoc = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><base href="${document.baseURI}">${skin}<style>${SKIN}</style></head><body></body></html>`;
    f.resize = k => { f.dataset.k = k; size(); };
  }
  const paint = () => document.querySelectorAll('.hp .hp-view iframe').forEach(f => fill(f));
  const unzoom = () => document.querySelectorAll('.hp-zoom').forEach(e => e.remove());
  addEventListener('popstate', unzoom);
  addEventListener('keydown', e => { if (e.key === 'Escape') unzoom(); });
  function zoom(slot) {
    unzoom();
    const o = document.createElement('div'); o.className = 'hp-zoom hp'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'PC 모습 크게 보기');
    o.innerHTML = `<div class="hp-zb"><b>${SLOTN[slot]} · PC</b><button type="button" class="hp-b" data-z="fit">한눈에 보기</button><button type="button" class="hp-b on" data-z="close">닫기 ×</button></div><p class="hp-s">손가락으로 옆·아래로 밀어 보세요.</p><div class="hp-zs"><div class="hp-wrap"><iframe title="PC 모습" tabindex="-1" data-slot="${slot}" data-w="1200" scrolling="no"></iframe></div></div>`;
    document.body.appendChild(o);
    const f = o.querySelector('iframe'); let fit = false;
    o.addEventListener('click', e => {
      const b = e.target.closest('[data-z]'); if (!b) return; e.stopPropagation();
      if (b.dataset.z === 'close') return unzoom();
      fit = !fit; b.textContent = fit ? '크게 보기' : '한눈에 보기'; f.resize(fit ? Math.min(1, o.querySelector('.hp-zs').clientWidth / 1200) : 1);
    });
    fill(f, 1);
  }


  const btn = (a, label, on, id, extra) => `<button type="button" class="hp-b ${on ? 'on' : ''}" data-b="hpic.${a}"${id != null ? ` data-id="${esc(id)}"` : ''}${extra || ''}>${label}</button>`;
  const field = (k, label, type, ph) => `<label class="hp-l">${label}<input data-f="${k}" type="${type || 'text'}" value="${esc(F()[k])}" placeholder="${esc(ph || '')}" maxlength="120"></label>`;
  const next = (n, label) => btn('step', label || `다음: ${STEPS[n]} ›`, true, n, ' data-next="1"');
  const badList = () => ['name', 'place', 'gtd', 'org', 'link'].filter(k => BADWORD.test(F()[k])).map(k => ({ name: '대회 이름', place: '장소', gtd: 'GTD', org: '주최', link: '링크' })[k]);
  const hidden = () => {
    const bad = badList();
    return (X.masks.length ? `<div class="hp-warn"><b>가려서 나가는 곳 ${X.masks.length}군데</b> — 화면에 나가는 사본만 가립니다. 올리신 원본 파일은 그대로입니다. ${btn('step', '가린 곳 보기', false, 1)}</div>` : '')
      + (F().d1 && F().d2 && F().d2 < F().d1 ? '<div class="hp-warn" role="alert">끝 날짜가 시작 날짜보다 앞입니다. 지금은 시작 날짜 하루만 나옵니다.</div>' : '')
      + (F().link.trim() && !link() ? '<div class="hp-warn" role="alert">링크는 https:// 로 시작해야 합니다. 지금은 링크가 나가지 않습니다.</div>' : '')
      + (bad.length ? `<div class="hp-warn" role="alert">${bad.join(' · ')} 칸에 우리 홈페이지에 싣지 않는 말이 있습니다. 고쳐 주세요.</div>` : '');
  };
  const thumbBtns = () => `<h3>작은 자리(띠·카드)의 모습</h3><div class="hp-tabs hp-th">${THUMBS.map(([k, v]) => btn('thumb', v, mode() === k, k)).join('')}</div><p class="hp-s">${mode() === 'none' ? '그림 대신 색·대회 이름·날짜·GTD 를 큰 글자로 보여 줍니다.' : X.auto === 'card' ? '이 포스터는 글자가 빽빽해서 작게 줄이면 읽기 어렵습니다. ‘큰 글자 카드’를 권합니다.' : ''}</p>`;
  const undoBtn = () => btn('undo', `↶ 되돌리기${X.hist.length ? ' (' + X.hist.length + ')' : ''}`, false, null, X.hist.length ? '' : ' disabled');

  function ours() {
     if (NET()) return NET().evs().filter(e => e.rows.length && e.end >= OH.TODAY).map(e => { const m = e.rows.find(r => r.main) || e.rows.slice().sort((a, b) => (parseFloat(b.gtd) || 0) - (parseFloat(a.gtd) || 0))[0], t = e.rows.filter(r => r.d === e.start && r.t).map(r => r.t).sort()[0] || ''; return { key: e.id, mine: false, f: { org: NET().seat().name, name: e.name, d1: e.start, d2: e.end, time: t, place: e.place || '', gtd: m && m.gtd || '' } }; });
    const fr = OH.D.앞포스터 || [], who = OH.hpicWho || '';
    const list = (OH.D.대회사일정 || []).filter(h => h.기간 && h.기간.끝 >= OH.TODAY).map(h => {
      const a = fr.find(p => p.시작 === h.기간.시작 && p.끝 === h.기간.끝 && h.이름.split(' · ').some(w => String(p.이름).includes(w)));
      const g = a && /[^·|]*GTD/i.exec(a.글 || ''), far = h.시차분 || h.지역 === '해외';
      const t = far ? '' : (h.일정 || []).filter(r => r.날짜 === h.기간.시작 && /^\d\d:\d\d$/.test(r.시작 || '')).map(r => r.시작).sort()[0] || '';
      return { key: h.이름, mine: h.이름 === who, f: { org: h.이름, name: a ? a.이름 : '', d1: h.기간.시작, d2: h.기간.끝, time: t, place: h.장소 || '', gtd: g ? g[0].trim() : '' } };
    });

    fr.filter(p => p.끝 >= OH.TODAY).forEach(p => {
      const h = list.find(o => o.f.org.split(' · ').some(w => String(p.이름).includes(w)));
      if (!h || list.some(o => o.f.name === p.이름)) return;
      const g = /[^·|]*GTD/i.exec(p.글 || '');
      list.push({ key: p.이름, mine: h.mine, f: { org: h.f.org, name: p.이름, d1: p.시작, d2: p.끝, time: '', place: p.곳 || '', gtd: g ? g[0].trim() : '' } });
    });
    return list.sort((a, b) => b.mine - a.mine);
  }
  function form() {
    const list = ours();
    return `<h3>대회 이름 · 날짜 · GTD</h3>
      ${list.length ? `<p class="hp-s">우리 일정에 있는 대회면 누르세요. 아는 칸이 저절로 채워집니다.</p><div class="hp-ours">${list.map((o, i) => btn('ours', `<b>${esc(o.f.name || o.f.org)}</b><small>${esc(md(o.f.d1))}${o.f.d2 !== o.f.d1 ? '~' + esc(md(o.f.d2)) : ''}${o.f.place ? ' · ' + esc(o.f.place) : ''}${o.mine ? ' · 우리 회사' : ''}</small>`, X.picked === o.key, i)).join('')}</div>${X.picked ? '<p class="hp-s" role="status">일정에서 채웠습니다. 빈 칸은 우리 자료에 없는 것입니다. 포스터와 맞는지 확인해 주세요.</p>' : ''}` : ''}
      ${X.old ? `<div class="hp-warn" role="alert">아래 칸에 <b>앞에 적은 글이 그대로</b> 남아 있습니다. 다른 대회면 비우고 새로 적어 주세요.<br>${btn('wipe', '적은 글 모두 비우기', false)}</div>` : ''}
      ${field('name', '대회 이름')}<div class="hp-two">${field('d1', '시작 날짜', 'date')}${field('d2', '끝 날짜', 'date')}</div>${field('gtd', 'GTD', 'text', '포스터에 적힌 그대로')}${field('org', '주최 대회사')}${field('time', '첫날 시작 시각', 'time')}${field('place', '장소')}${ NET() ? '' :  field('link', '대회 안내 링크(없으면 비움)', 'url', 'https://')}
      <p class="hp-s">그림 속 글은 저절로 읽지 않습니다. 빈 칸은 포스터를 보고 적어 주세요.</p>${hidden()}`;
  }
  const reqList = (items, see) => !items.length ? '' :  NET() ? `<ol class="hp-reqs">${items.map(({ r, i }) => `<li><b>${SLOTN[r.slot] || '전체'}</b><span>${esc([...(r.chips || []).map(c => (CHIPS.find(x => x[0] === c) || [])[1]), r.text].filter(x => x).join(' · '))}</span><span class="hp-s">${[(r.chips || []).length ? '고른 것은 위 모습에 바로 넣었습니다.' : '', r.text ? '적은 말은 보내시면 읽고 고쳐 드립니다.' : ''].filter(x => x).join(' ')}</span><div class="hp-tabs">${see && r.slot !== 'all' ? btn('see', '이 자리 보러 가기', false, r.slot) : ''}${btn('unreq', '빼기', false, i)}</div></li>`).join('')}</ol>` :   `<ol class="hp-reqs">${items.map(({ r, i }) => {
    const what = [...(r.chips || []).map(c => (CHIPS.find(x => x[0] === c) || [])[1]), r.text].filter(x => x).join(' · ');
    return `<li><b>${SLOTN[r.slot] || '전체'}</b><span>${esc(what)}</span><div class="hp-st">${ST.map((s, k) => `<i class="${k === r.st ? 'on' : ''}"${k === r.st ? ' aria-current="step"' : ''}>${s}</i>`).join('<u>→</u>')}</div>${r.st === 2 ? `<span class="hp-s">${(r.chips || []).length ? '고른 것은 이 자리 모습에 넣어 보였습니다. ' : ''}${r.text ? '적은 말은 사람이 읽고 고치는 것이라, 여기서는 그림이 안 바뀝니다.' : ''}</span>` : ''}<div class="hp-tabs">${r.st < 2 ? btn('next', `‘${ST[r.st + 1]}’ 때 모습 미리 보기`, false, i) : ''}${see && r.slot !== 'all' ? btn('see', '이 자리 보러 가기', false, r.slot) : ''}${btn('unreq', '빼기', false, i)}</div></li>`;
  }).join('')}</ol>`;
  const reqsOf = slot => X.reqs.map((r, i) => ({ r, i })).filter(x => !slot || x.r.slot === slot);
  const honest =  () => NET() ? '<p class="hp-s">적으신 것은 <b>보내기</b>를 누르면 함께 갑니다.</p>' :  '<p class="hp-s">적으신 것은 <b>이 기기에만</b> 남습니다. 보내시려면 ‘4 나가는 차례’나 ‘5 고치기’의 <b>메일로 보내기</b>를 눌러 주세요.</p>';
  function mailText() {
    const f = F(), line = (t, v) => `${t}: ${String(v || '').trim()}`;
    return ['대회 광고 신청', '', line('주최', f.org), line('대회 이름', f.name), line('날짜', f.d1 ? when() : ''), line('장소', f.place), line('GTD', f.gtd), line('안내 링크', link()),
      line('디자인', (DESIGNS.find(x => x[0] === X.design) || [])[1]),
      line('가릴 곳', X.masks.length ? X.masks.length + '군데 — 포스터 위에서 ' + X.masks.map(m => Math.round((m.b[1] + m.b[3] / 2) * 100) + '%').sort((a, b) => parseInt(a) - parseInt(b)).join(' · ') + ' 높이의 줄' : '없음'),
      ...(X.reqs.length ? ['', '고쳐 주실 것', ...X.reqs.map((r, i) => `${i + 1}. ${SLOTN[r.slot] || '전체'} — ${[...(r.chips || []).map(c => (CHIPS.find(x => x[0] === c) || [])[1]), r.text].filter(x => x).join(' · ')}`)] : []),
      '', '포스터 원본 파일을 이 메일에 붙이겠습니다.', '금액을 안내해 주세요.'].join('\n');
  }
  const mailBox = () =>  NET() ? sendBox() :  `<div class="hp-mail"><h3>맡기기 · 메일로 보내기</h3><p class="hp-s">누르면 손님의 메일 앱이 열리고 적은 내용이 담깁니다. 포스터 원본 파일을 붙여 보내 주세요. 금액은 메일로 안내해 드립니다.</p>
      <a class="hp-b hp-a on" href="mailto:${MAIL}?subject=${encodeURIComponent('대회 광고 신청 ' + F().name.trim())}&body=${encodeURIComponent(mailText())}">메일로 보내기</a>${btn('copy', '적은 내용 복사', false)}<p class="hp-s" role="status">${X.copied ? (X.copied === 1 ? '복사했습니다. 메일에 붙여 넣어 ' + MAIL + ' 로 보내 주세요.' : '복사가 안 됩니다. 아래 글을 길게 눌러 복사해 주세요.') : '메일 주소 ' + MAIL}</p>${X.copied === 2 ? `<pre class="hp-pre">${esc(mailText())}</pre>` : ''}</div>`;
  const fixBox = slot => {
    const open = X.ask === slot;
    return `<div class="hp-fix" id="hp-fix-${slot}">${btn('ask', open ? '닫기' : '이 자리만 고쳐 주세요', false, slot, ` aria-expanded="${open}"`)}${open ? `<div class="hp-ask">${CHIPPABLE.includes(slot) ? `<div class="hp-tabs">${CHIPS.map(([k, v]) => btn('chip', v, !!X.pick[k], k)).join('')}</div>` : ''}<label class="hp-l">이 자리에 바라는 것<textarea data-f="smemo" rows="2" maxlength="300">${esc(X.smemo)}</textarea></label>${btn('send', '이대로 부탁하기', true, slot)}${note ? `<p class="hp-warn" role="alert">${esc(note)}</p>` : ''}${honest()}</div>` : ''}${reqList(reqsOf(slot))}</div>`;
  };
  const V = [
    () =>  NET() ? `<p>포스터 <b>원본</b>을 올리면 가로 띠 · 세로 광고 · 네모 카드 같은 자리마다 바뀐 모습을 바로 보여 드립니다. <b>여러 장</b>을 한 번에 고르셔도 됩니다.</p>
      ${strip()}<label class="hp-drop${cur ? ' small' : ''}">${busy ? esc(busy === 'x' ? '그림을 불러오는 중…' : busy) : cur ? '포스터 더 올리기' : '여기를 눌러 포스터 고르기'}<input type="file" accept="image/*" multiple data-f="file"${busy ? ' disabled' : ''}></label>
      <p class="hp-s">확인이 끝나기 전에는 손님에게 보이지 않습니다.</p>${cur && IMG ? `<img class="hp-now" src="${clean().full}" alt="올린 포스터"><label class="hp-drop small">사진만 바꾸기 (적은 글은 그대로)<input type="file" accept="image/*" data-f="swap"${busy ? ' disabled' : ''}></label>${form()}${X.checked ? next(2, '자리별 모습 보기 ›') + btn('step', '‹ 가릴 곳 다시 보기', false, 1, ' data-next="1"') : next(1, '다음: 가릴 곳 확인 ›')}${NET().offable(cur) ? btn('offnow', '내리기', false, null, ' data-next="1"') : btn('away', X.away ? '한 번 더 누르면 이 폰에서 지웁니다' : '보내기 전 포스터 지우기', false, null, ' data-next="1"')}` : ''}` :  `<p>대회 포스터 <b>원본 한 장</b>을 올리면 가로 띠 · 세로 광고 · 네모 카드 · 대회 창 · 달력 띠 · 첫 화면 모습을 바로 보여 드립니다.</p>
      <label class="hp-drop${SRC ? ' small' : ''}">${busy ? '그림을 읽는 중…' : SRC ? '다른 포스터 올리기' : '여기를 눌러 포스터 고르기'}<input type="file" accept="image/*" data-f="file"></label>
      <p class="hp-s">그림은 이 기기 안에서만 다룹니다. 어디로도 보내지 않습니다. 광고 금액은 메일로 안내해 드립니다.</p>${SRC && X.reqs.length ? `<p class="hp-warn">다른 포스터를 올리면 지금 부탁한 것 ${X.reqs.length}건과 손본 것은 지워집니다.</p>` : ''}${SRC ? `<img class="hp-now" src="${IMG ? clean().full : ''}" alt="올린 포스터"><p class="hp-s">${esc(X.file)} · ${X.w}×${X.h}</p>${form()}${X.checked ? next(2, '자리별 모습 보기 ›') + btn('step', '‹ 가릴 곳 다시 보기', false, 1, ' data-next="1"') : next(1, '다음: 가릴 곳 확인 ›')}` : ''}`,
    () => {
      const parts = Object.entries(BOXES).filter(([k]) => k !== 'title' || X.auto !== 'card');
      const adj = !!X.adjust, b = X.edit, boxes = adj ? parts.map(x => x[0]).filter(k => k === 'pic' ? mode() === 'crop' : !X.off[k]) : [];
      const box = (v, label, k, i) => { const on = k === 'm' ? X.edit === 'm' && X.mi === i : X.edit === k; return `<div class="hp-box ${on ? 'on' : ''} ${k === 'm' ? 'mask' : ''}" data-k="${k}" data-i="${i ?? ''}" style="left:${v[0] * 100}%;top:${v[1] * 100}%;width:${v[2] * 100}%;height:${v[3] * 100}%"><span>${label}</span>${on && k !== 'm' ? '<i class="hp-grip" aria-label="크기 바꾸기">↘</i>' : ''}</div>`; };
      const cutOf = k => k === 'pic' ? mode() === 'card' ? clean().full : mode() === 'none' ? '' : cut(k) : X.off[k] ? '' : cut(k);
      const m = X.masks[X.mi];
      const card = (mk, i) => `<li class="${i === X.mi ? 'on' : ''}"><b>가림 ${i + 1}</b><img src="${zoomOf(mk.b)}" alt="가린 뒤 미리보기 ${i + 1}">${i === X.mi ? `<div class="hp-nudge">${[['up', '▲ 위로'], ['down', '▼ 아래로'], ['tall', '위아래 넓게'], ['thin', '위아래 좁게'], ['wide', '옆으로 넓게'], ['narrow', '옆으로 좁게']].map(([k, v]) => btn('nudge', v, false, k)).join('')}</div>` : ''}<div class="hp-tabs">${i === X.mi ? '' : btn('pickm', '자리 다듬기', false, i)}${btn('unmask', '없애기', false, i)}</div></li>`;
      return `<h3>홈페이지에 실을 수 없는 글이 있나요?</h3>
        <p>홀덤 대회와 상관없는 곳의 이름·로고, 후원과 추첨을 묶은 글은 실을 수 없습니다. 저절로 알아보지 못하니 한 번 훑어봐 주세요.</p>
        <p class="hp-how"><b>있으면 그 글 위를 손가락으로 옆으로 그어 주세요.</b><br>그 줄이 가려집니다. 글 앞의 작은 로고 그림에도 이름이 있으면 로고부터 그어 주세요. 위아래로 밀면 화면이 움직입니다.</p>
        <p class="hp-s">대회사의 QR·링크는 가리지 않습니다. 그대로 두세요.</p>
        <div class="hp-stage" style="max-width:min(100%,${Math.round(760 * IMG.width / IMG.height)}px)"><img src="${clean().full}" alt="올린 포스터">${boxes.map(k => box(X.box[k], BOXES[k], k)).join('')}${X.masks.map((mk, i) => box(mk.b, '가림 ' + (i + 1), 'm', i)).join('')}</div>
        ${note ? `<p class="hp-warn" role="status">${esc(note)}</p>` : ''}
        ${X.masks.length ? `<div class="hp-warn" role="alert"><b>이 줄은 홈페이지에 실을 수 없습니다. 이렇게 가려서 나갑니다.</b> (${X.masks.length}군데)<br>아래 그림에 로고나 글자가 남아 있으면 ‘옆으로 넓게’를 누르세요. 똑같이 가린 줄도 함께 넓어집니다.</div><ol class="hp-masks">${X.masks.map(card).join('')}</ol>` : ''}
        ${btn('checked', X.masks.length ? '다 가렸습니다 — 자리별 모습 보기 ›' : '가릴 것 없습니다 — 자리별 모습 보기 ›', true, null, ' data-next="1"')}
        ${btn('adjust', adj ? '그림 자리 손보기 닫기' : '그림 자리 손보기 (로고·핵심 그림) — 안 하셔도 됩니다', false, null, ' data-next="1"')}
        ${adj ? `<p class="hp-s">자리는 저절로 잡은 것이라 틀릴 수 있습니다. 고칠 칸을 누르고 네모를 끌어 옮기세요. ↘ 를 끌면 크기가 바뀝니다.</p>
        <div class="hp-tabs">${parts.map(([k, v]) => btn('edit', v, b === k, k)).join('')}</div>
        ${b === 'pic' ? thumbBtns() : BOXES[b] ? btn('off', X.off[b] ? `${BOXES[b]} 다시 쓰기` : `${BOXES[b]} 안 쓰기`, false, b) : ''}
        <div class="hp-cuts">${parts.map(([k, v]) => { const u = cutOf(k); return `<figure data-cut="${k}">${u ? `<img src="${u}" alt="${v}">` : '<span>안 씀</span>'}<figcaption>${k === 'pic' && mode() === 'card' ? '통째 카드' : v}</figcaption></figure>`; }).join('')}</div>
        <h3>뽑은 색</h3><div class="hp-colors"><span><i style="background:${X.col.bg}"></i>바탕 색</span><span><i style="background:${X.col.acc}"></i>눈에 띄는 색</span></div>` : ''}`;
    },
    () => `<p>우리 홈페이지의 실제 자리 모양입니다. 디자인을 골라 주세요.</p>
      <div class="hp-tabs hp-des">${DESIGNS.map(([k, v]) => btn('design', v, X.design === k, k)).join('')}</div>${hidden()}${!F().name.trim() || !F().d1 ? `<div class="hp-warn">${!F().name.trim() ? '대회 이름' : ''}${!F().name.trim() && !F().d1 ? ' · ' : ''}${!F().d1 ? '시작 날짜' : ''} 칸이 비어 있습니다. ${btn('step', '적으러 가기', false, 0)}</div>` : ''}
      ${thumbBtns()}${undoBtn()}
      <h3>가로 띠 (화면 맨 위)</h3>${view1('band', 390, '폰')}${view1('band', 1200, 'PC')}<p class="hp-s">대회 이름 끝이 … 로 잘리면 ‘1 올리기’에서 더 짧게 적어 주세요.</p>${fixBox('band')}
      <h3>세로 광고 (PC 좌우)</h3><p class="hp-s">화면 폭 1500 이상인 PC 에서만 보이는 자리입니다.</p>${view1('side', 160, 'PC 옆 자리')}${fixBox('side')}
      <h3>네모 카드 (글 사이)</h3>${view1('square', 320, '폰 · PC')}${fixBox('square')}
      <h3>대회 창 (띠를 누르면)</h3><p class="hp-s">원본 포스터를 자르지 않고 통째로 보여 줍니다. QR 도 그대로입니다.</p>${view1('pop', 390, '폰')}${view1('pop', 1200, 'PC')}${fixBox('pop')}
      <h3>달력 띠</h3>${view1('cal', 390, '폰')}${view1('cal', 1200, 'PC')}${fixBox('cal')}
      <h3>첫 화면 추천 칸</h3>${view1('first', 390, '폰')}${view1('first', 1200, 'PC')}${fixBox('first')}
      <h3>일정 줄</h3>${view1('row', 390, '폰')}${fixBox('row')}
      <p class="hp-s">띠 · 카드 · 세로 광고의 작은 그림은 누르라고 있는 것입니다. 누르면 열리는 대회 창에 원본이 QR 까지 통째로 나옵니다.</p>${next(3)}${next(4, `부탁한 것 모아 보기${X.reqs.length ? ' (' + X.reqs.length + ')' : ''} ›`)}`,
    () => {
      const li = (t, s, tag) => `<li><em>${tag}</em><b>${t}</b><span>${s}</span></li>`;
      const end = F().d1 ? day(d2()) : '대회 끝나는 날', off = F().d1 ? day(addDay(d2(), 1)) : '끝난 다음 날';
      const when1 = (t, a, c) => `<li><b>${t}</b><span>${a}</span><small>${c}</small></li>`;
      const run = `확인이 끝난 날 ~ ${end}`;
      return `<h3>자리마다 언제부터 언제까지</h3>${ NET() ? '<p class="hp-s"><b>지금은 확인이 끝나면 첫 화면 추천 자료에 들어갑니다. 다른 자리는 아직 준비하고 있습니다.</b></p>' :  ''}${F().d1 && d2() < OH.TODAY ? '<div class="hp-warn" role="alert">이미 끝난 날짜입니다. 지금 올리면 띠 · 광고 · 첫 화면에는 나가지 않습니다.</div>' : ''}<ul class="hp-when">
        ${when1('가로 띠', run, `${off}부터 내림`)}
        ${when1('세로 광고', run, `${off}부터 내림 · 화면 폭 1500 이상 PC`)}
        ${when1('네모 카드', run, `${off}부터 내림`)}
        ${when1('첫 화면 추천 칸', run, `${off}부터 내림`)}
        ${when1('대회 창 · 일정 줄', run, `${off}부터는 지난 기록`)}
        ${when1('달력 띠', '확인이 끝난 날 ~ 계속', '끝난 뒤에도 지난 기록으로 남음')}
        </ul>
        <h3>맡기시면 이 차례로 나갑니다</h3><p class="hp-s">${ NET() ? '보내시면 사람이 확인하고, 걸 자리와 기간을 정해 걸어 드립니다.' :  '이 화면은 모습을 미리 보는 곳입니다. 실제로 싣는 것은 메일로 신청해 주세요. 광고 금액은 메일로 안내해 드립니다.'}</p><ol class="hp-flow">
        ${li('포스터 올리기', '원본 한 장과 날짜·장소·GTD 를 적습니다.', '올린 날')}
        ${li('확인', '사람이 날짜·GTD·링크를 원본과 맞춰 보고, 가려지는 곳이 있으면 알려 드립니다. 확인 전에는 아무것도 나가지 않습니다.', '올린 뒤')}
        ${li('함께 켜짐', '가로 띠 · 세로 광고 · 네모 카드 · 첫 화면 칸 · 달력 띠 · 대회 창 · 일정 줄이 한 번에 켜집니다.', '확인이 끝나면')}
        ${ NET() ? '' :  li('새틀 펍 이어짐', '새틀라이트를 여는 펍을 고르면 그 펍 화면과 대회 창이 서로 이어집니다.', F().d1 ? `${day(d1())} 전까지` : '시작 전까지')}
        ${li('대회 기간', '오늘 열리는 큰 대회에 올라갑니다. 일정이 바뀌면 다시 올려 주세요.', when())}
        ${li('끝난 뒤 정리', '띠 · 세로 광고 · 네모 카드 · 첫 화면에서 내려가고, 달력에는 지난 기록만 남습니다.', `${off}부터`)}
        </ol>${mailBox()}${ NET() ? '' :  `<p class="hp-s">새틀 펍은 대회사 화면에서 회사에 들어가 내 대회를 누른 뒤 ‘새틀 펍’에서 고릅니다.</p>${btn('sat', '대회사 화면으로 가기', false)}`}${ went && went === cur ? '' :  next(4,  NET() ? '고칠 점 적기 ›' : undefined )}`;
    },
    () => `<h3>부탁한 것 ${X.reqs.length}건</h3>${honest()}${X.reqs.length ? reqList(reqsOf(), true) : '<p class="hp-s">아직 없습니다. ‘3 자리별 모습’에서 자리 아래 ‘이 자리만 고쳐 주세요’를 눌러 주세요.</p>'}
      <h3>모든 자리를 한 번에 바꾸기</h3><p class="hp-s">누르면 바로 바뀝니다. 마음에 안 들면 <b>되돌리기</b>를 누르세요.</p>
      <div class="hp-tabs">${FIX.filter(([k]) => k !== 'art' || X.auto !== 'card').map(([k, v]) => btn('fix', v, !!X.opt[k], k)).join('')}</div>
      ${thumbBtns()}
      <h3>바탕 고르기</h3><div class="hp-tabs">${DESIGNS.map(([k, v]) => btn('design', v, X.design === k, k)).join('')}</div>
      <div class="hp-two">${undoBtn()}${btn('plain', '처음 모습으로', false, null, Object.values(X.opt).some(Boolean) ? '' : ' disabled')}</div>
      <h3>지금 모습</h3>${view1('band', 390, '폰 띠')}${view1('square', 320, '네모 카드')}
      <h3>전체에 대해 말로 부탁하기</h3>
      <label class="hp-l">고쳐 달라는 말<textarea data-f="memo" rows="3" maxlength="300">${esc(X.memo)}</textarea></label>${btn('req', '이대로 부탁하기', true)}
      ${note ? `<p class="hp-warn" role="status">${esc(note)}</p>` : ''}${mailBox()}
      ${btn('step', '‹ 자리별 모습 다시 보기', false, 2)}`,
  ];
  function view() {
     if (LOOK) return look1(); if (NET()) return '<div class="hp"><h1>포스터 올리기</h1><p>대회사 화면의 [포스터 사진 고르기]에서 올려 주세요.</p>' + btn('sat', '대회사 화면으로', true) + '</div>'; if (!OH.BLOCKS.hostnet && /[?&]my=1(?=&|$)/.test(location.search)) return '<div class="hp"><p>불러오는 중입니다.</p></div>'; if (OH.BLOCKS.hostnet && OH.BLOCKS.hostnet.MY && !NET()) return '<div class="hp"><h1>포스터 올리기</h1>' + OH.BLOCKS.hostnet.top() + btn('sat', '대회사 화면으로', true) + '</div>'; if (NET() && !cur) { IMG = null; if (busy === 'x') busy = ''; }
    if (!IMG && X.step  && busy !== 'x' ) X.step = 0;
     if (NET() && !IMG && X.step) return `<div class="hp"><h1>포스터 올리기</h1><p>그림을 불러오는 중…</p></div>`;
    if (X.step > 1 && X.step !== 3 && !X.checked) X.step = 1;
    return `<div class="hp" data-form="hpic">${ NET() ? btn('sat', '‹ 처음으로', false) : '' }<h1>포스터 올리기</h1>${ NET() ? `<div class="hs">${OH.BLOCKS.hostnet.top()}</div>${cur && went !== cur ? `<div id="hp_net">${NET().stBox(cur)}</div>` : ''}` : '' }
      <nav class="hp-steps">${STEPS.map((s, i) => btn('step', `<i>${i + 1}</i>${s}`, X.step === i, i, !IMG && i ? ' disabled' : '')).join('')}</nav>
      ${X.step === 0 && note ? `<p class="hp-warn" role="alert">${esc(note)}</p>` : ''}${V[X.step]()}</div>`;
  }

  const snapshot = () => JSON.stringify({ design: X.design, opt: X.opt, reqs: X.reqs, off: X.off, thumb: X.thumb });
  const remember = () => { X.hist.push(snapshot()); if (X.hist.length > 30) X.hist.shift(); };
  const clearAsk = () => { X.ask = ''; X.pick = {}; X.smemo = ''; };
  const top = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; scrollTo(0, 0); }, 0);
  const A = {
    step: d => { let n = +d.id; note = ''; if (n > 1 && n !== 3 && !X.checked) { n = 1; note = '먼저 가릴 곳이 있는지 확인해 주세요. 없으면 아래 ‘가릴 것 없습니다’를 누르세요.'; } X.step = n; X.copied = 0; clearAsk(); top(); },
    checked: () => { X.checked = true; X.adjust = false; X.step = 2; note = ''; top(); },
    adjust: () => { X.adjust = !X.adjust; if (X.adjust) X.edit = 'logo'; },
    pickm: d => { X.edit = 'm'; X.mi = +d.id; note = ''; },
    nudge: d => {
      const m = X.masks[X.mi]; if (!m) return false; let [x, y, w, h] = m.b; const s = .006;
      if (d.id === 'up') y -= s; if (d.id === 'down') y += s; if (d.id === 'tall') { y -= s / 2; h += s; } if (d.id === 'thin' && h > .014) { y += s / 2; h -= s; }
      if (d.id === 'wide') { x -= .02; w += .04; } if (d.id === 'narrow' && w > .1) { x += .02; w -= .04; }
      x = Math.max(0, x); y = Math.max(0, y); const b = [x, y, Math.min(w, 1 - x), Math.min(h, 1 - y)];
      if (QR.some(q => hit(q, b))) { note = QRNOTE; return; }
      note = '';

      const side = d.id === 'wide' || d.id === 'narrow';
      X.masks = X.masks.map((k, i) => {
        if (i === X.mi) return { ...k, b };
        if (!side || Math.abs(k.b[2] - m.b[2]) > 1e-6 || Math.abs(k.b[0] - m.b[0]) > .012) return k;
        const l = Math.max(0, k.b[0] + b[0] - m.b[0]), t = [l, k.b[1], Math.min(b[2], 1 - l), k.b[3]];
        return QR.some(q => hit(q, t)) ? k : { ...k, b: t };
      });
      X.checked = false;
    },
    copy: () => { const done = v => { X.copied = v; OH.render(); }; try { navigator.clipboard.writeText(mailText()).then(() => done(1), () => done(2)); } catch (e) { done(2); } return false; },
    edit: d => { X.edit = d.id; },
    wipe: () => { X.f = fresh().f; X.old = false; X.picked = ''; },
    ours: d => { const o = ours()[+d.id]; if (!o) return; X.f = { ...fresh().f, ...o.f, link: X.f.link }; X.old = false; X.picked = o.key; },
    off: d => { remember(); X.off = { ...X.off, [d.id]: !X.off[d.id] }; },
    thumb: d => { if (mode() === d.id) return false; remember(); X.thumb = d.id; },
    zoom: d => { zoom(d.id); return false; },
    ask: d => { const open = X.ask === d.id; clearAsk(); note = ''; if (!open) X.ask = d.id; },
    chip: d => { X.pick = { ...X.pick, [d.id]: !X.pick[d.id] }; note = ''; },
     work: d => { show(d.id, 0); return false; },
    offnow: () => { const id = cur, n = NET(); if (!id || !n.offable(id)) return false; n.drop(id); delete works()[id]; delete MEM[id]; OH.store.set('hpic_works', P); cur = went = ''; X = fresh(); IMG = null; SRC = ''; return A.sat(); },
    away: () => { if (!X.away) { X.away = 1; return; } const id = cur; cur = ''; delete works()[id]; delete MEM[id]; OH.store.set('hpic_works', P); X = fresh(); IMG = null; SRC = ''; const l = waiting(); if (l.length) show(l[0][0], 0); },
    post: () => { if (!cur || need().length || badList().length || say().length > 300) return false; if (!X.pid) { note = '그림을 다시 올려 주세요.'; return; } X.f.name = X.f.name.trim();
      NET().savePic(cur, { 이름: X.f.name, 그림: X.pid, 글: say(), 시작: OH.TODAY < d1() ? OH.TODAY : d1(), 끝: d2(), set: setOf() }, d1(), d2()); went = cur; X.step = 3; setTimeout(() => { const e = document.getElementById('hp_net'); if (e) e.scrollIntoView({ block: 'center' }); }, 60); },
    send: d => { const chips = Object.keys(X.pick).filter(k => X.pick[k]), text = X.smemo.trim(); if (!chips.length && !text) { note = '바라는 것을 고르거나 적어 주세요.'; return; } remember(); X.reqs = [...X.reqs, { slot: d.id, chips, text, st:  NET() && chips.length ? 2 :  0 }]; clearAsk(); note = ''; },
    next: d => { const i = +d.id; if (!X.reqs[i] || X.reqs[i].st > 1) return false; remember(); X.reqs = X.reqs.map((r, k) => k === i ? { ...r, st: r.st + 1 } : r); },
    see: d => { X.step = X.checked ? 2 : 1; note = ''; clearAsk(); setTimeout(() => { const e = document.getElementById('hp-fix-' + d.id); if (e) e.scrollIntoView({ block: 'center' }); }, 900); },
    unmask: d => { X.masks = X.masks.filter((_, i) => i !== +d.id); X.edit = X.masks.length ? 'm' : 'logo'; X.mi = X.masks.length - 1; X.checked = false; note = ''; },
    design: d => { if (X.design === d.id) return false; remember(); X.design = d.id; },
    fix: d => { remember(); X.opt = { ...X.opt, [d.id]: !X.opt[d.id] }; },
    plain: () => { remember(); X.opt = {}; note = ''; },
    undo: () => { note = ''; const s = X.hist.pop(); if (s) Object.assign(X, JSON.parse(s)); },
    req: () => { const t = X.memo.trim(); if (!t) { note = '고쳐 달라는 말을 먼저 적어 주세요.'; return; } remember(); X.reqs = [...X.reqs, { slot: 'all', chips: [], text: t, st: 0 }]; X.memo = ''; note =  NET() ? '위 목록에 넣었습니다. 보내기를 누르면 함께 갑니다.' :  '위 목록 맨 끝에 ‘받음’으로 남겼습니다. 이 기기에만 남습니다.'; },
    unreq: d => { remember(); X.reqs = X.reqs.filter((_, i) => i !== +d.id); },
    sat: () => { OH.S.tab = 'host'; top(); },
  };
  function act(a, d) { if (!A[a]) return false;  if (NET()) { OH.BLOCKS.hostnet.clear(); if (a !== 'away') delete X.away; if (went && !['sat', 'work', 'copy'].includes(a)) went = ''; }  const r = A[a](d); save(); return r; }
  function input(el) {
    const k = el.dataset.f;
    if (el.type === 'file') { if (el.files && el.files[0]) {  if (NET()) { if (!busy) many(el.files, el.dataset.f === 'swap' ? cur : ''); } else  take(el.files[0]); } return false; }
    if (k === 'memo') X.memo = el.value; else if (k === 'smemo') X.smemo = el.value; else if (k in X.f) { X.f[k] = el.value; X.picked = ''; X.copied = 0; }
    save(); return false;
  }


  function drag(stage) {
    stage.addEventListener('click', e => {
      const el = e.target.closest('.hp-box'); if (!el || el.classList.contains('on')) return;
      X.edit = el.dataset.k; if (X.edit === 'm') X.mi = +el.dataset.i; save(); OH.render();
    });

    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('.hp-box') || !e.isPrimary) return;
      const R = stage.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; let x1 = x0, line = null;
      const move = m => {
        x1 = m.clientX; if (Math.abs(x1 - x0) < 8) return;
        if (!line) { line = document.createElement('i'); line.className = 'hp-swipe'; stage.appendChild(line); }
        Object.assign(line.style, { left: Math.min(x0, x1) - R.left + 'px', top: y0 - R.top - 7 + 'px', width: Math.abs(x1 - x0) + 'px' });
      };
      const off = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', off); if (line) line.remove(); };
      const up = m => {
        x1 = m.clientX; const far = Math.abs(x1 - x0), tall = Math.abs(m.clientY - y0); off();
        if (far < R.width * .05 || tall > far) return;
        const a = Math.max(0, (Math.min(x0, x1) - R.left) / R.width - .008), b = Math.min(1, (Math.max(x0, x1) - R.left) / R.width + .008), [y, h] = lineAt(a, b, (y0 - R.top) / R.height);
        addMask([a, Math.max(0, y), b - a, h], true); save(); OH.render();
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', off);
    });
    stage.addEventListener('pointerdown', e => {
      const el = e.target.closest('.hp-box'); if (!el) return;
      const k = el.dataset.k, i = +el.dataset.i, v = k === 'm' ? X.masks[i].b : X.box[k], R = stage.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, o = v.slice(), grip = !!e.target.closest('.hp-grip');
      if (!el.classList.contains('on')) return;
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      const lim = (n, a, b) => Math.max(a, Math.min(b, n));
      const move = m => {
        const dx = (m.clientX - x0) / R.width, dy = (m.clientY - y0) / R.height;
        if (grip) { v[2] = lim(o[2] + dx, .06, 1 - o[0]); v[3] = lim(o[3] + dy, .03, 1 - o[1]); }
        else { v[0] = lim(o[0] + dx, 0, 1 - o[2]); v[1] = lim(o[1] + dy, 0, 1 - o[3]); }
        Object.assign(el.style, { left: v[0] * 100 + '%', top: v[1] * 100 + '%', width: v[2] * 100 + '%', height: v[3] * 100 + '%' });
      };
      const end = () => {
        el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end);
        if (k === 'm') { if (QR.some(q => hit(q, v))) { v.splice(0, 4, ...o); note = QRNOTE; } X.checked = false; save(); return OH.render(); }
        save(); const f = stage.parentElement.querySelector(`[data-cut="${k}"] img`); if (f) f.src = cut(k);
      };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    });
  }

  let topWas = '';
  function topLine() {
    const t = document.getElementById('top'); if (!t) return;
    const s = t.querySelector('span'), sw = t.querySelector('#sw'), on = OH.S.tab === 'hpic' || OH.S.tab === 'host', ad = document.getElementById('adslot');
    if (ad) ad.style.display = on ? 'none' : '';
    if (!s) return; if (!topWas) topWas = s.textContent;
    s.textContent = on ?  (OH.BLOCKS.hostnet && OH.BLOCKS.hostnet.MY) ? '오버레이 사냥꾼 · 대회사 화면' :  '대회사 미리 보기 화면' : topWas; if (sw) sw.style.visibility = on ? 'hidden' : '';
  }
  function after() {
    topLine();
    if (OH.S.tab !== 'hpic') return unzoom();
    const s = document.querySelector('.hp-stage'); if (s) drag(s);
    paint();
  }

  const css = document.createElement('style');
  css.textContent = `
.hp{padding:8px 10px 60px;max-width:1220px;margin:0 auto;word-break:keep-all;overflow-wrap:anywhere}.hp h1{margin:6px 0;font-size:24px}.hp h3{margin:22px 0 6px;font-size:17px}.hp p{margin:8px 0;line-height:1.55}.hp .hp-s{font-size:13.5px;opacity:.85}
.hp-steps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;margin:4px 0 10px}.hp-steps .hp-b{min-height:52px;padding:4px 1px;font-size:11.5px;line-height:1.2;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0}.hp-steps i{font-style:normal;font-size:15px}
.hp-b{min-height:46px;min-width:44px;padding:8px 12px;font-size:14.5px;font-weight:800;border-radius:4px;cursor:pointer}.hp-b.on{background:var(--꿀,#1E88E5)!important;color:#fff!important;border-color:var(--꿀,#1E88E5)!important}.hp-b:disabled{opacity:.4;cursor:default}
.hp-b[data-next]{display:block;width:100%;margin:14px 0 0;min-height:52px;font-size:16px}
.hp-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.hp-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.hp-drop{display:flex;align-items:center;justify-content:center;min-height:120px;border:2px dashed var(--꿀,#1E88E5);border-radius:6px;font-size:17px;font-weight:800;cursor:pointer;position:relative;text-align:center}.hp-drop input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.hp-now{display:block;max-width:min(100%,300px);max-height:360px;margin:10px auto 0;object-fit:contain}
.hp-stage{position:relative;margin:10px auto;line-height:0;user-select:none}.hp-stage>img{width:100%;height:auto;-webkit-user-drag:none}
.hp-box{position:absolute;box-sizing:border-box;border:2px dashed #fff;outline:1px dashed #000;line-height:1.2;cursor:pointer}.hp-box span{position:absolute;left:0;top:0;font-size:11px;font-weight:800;background:#fff;color:#000;padding:0 3px;white-space:nowrap}
.hp-stage{touch-action:pan-y;cursor:crosshair}.hp-stage>img{pointer-events:none}.hp-swipe{position:absolute;height:14px;background:rgba(245,166,35,.6);border:1px solid #000;border-radius:7px;z-index:3;pointer-events:none}
.hp-how{border-left:4px solid var(--꿀,#1E88E5);padding-left:10px}
.hp-masks{list-style:none;margin:8px 0;padding:0}.hp-masks li{border:1px solid #A9B8CC;border-radius:6px;padding:8px;margin:8px 0}.hp-masks li.on{border:2px solid var(--꿀,#1E88E5)}.hp-masks img{display:block;width:100%;max-width:700px;height:auto;margin:6px 0}
.hp-nudge{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}
.hp-a{display:flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;width:100%;margin:6px 0;min-height:52px;font-size:16px}.hp-mail .hp-b{width:100%}.hp-pre{white-space:pre-wrap;font-size:14px;user-select:all;border:1px solid #A9B8CC;padding:8px}
.hp-box.on{border:3px solid var(--꿀,#1E88E5);outline:2px solid #000;pointer-events:auto;touch-action:none;cursor:move;z-index:2}.hp-box.on span{background:var(--꿀,#1E88E5);color:#fff}.hp-box.mask{background:rgba(107,102,92,.93)}
.hp-grip{position:absolute;right:-22px;bottom:-22px;width:44px;height:44px;border-radius:50%;background:var(--꿀,#1E88E5);border:1px solid #B8C7DA;color:#000;font-style:normal;font-size:22px;display:flex;align-items:center;justify-content:center;cursor:nwse-resize;box-sizing:border-box}
.hp-cuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:30px 0 0}.hp-cuts figure{margin:0;border:1px solid #A9B8CC;padding:4px;text-align:center;font-size:12px}.hp-cuts img,.hp-cuts span{display:block;width:100%;height:84px;object-fit:contain;line-height:84px}
.hp-colors{display:flex;gap:18px;flex-wrap:wrap;font-size:14px}.hp-colors i{display:inline-block;width:26px;height:26px;border:1px solid #888;vertical-align:middle;margin-right:6px}
.hp-l{display:block;margin:8px 0;font-size:14px;font-weight:800}.hp-l input,.hp-l textarea{display:block;width:100%;box-sizing:border-box;min-width:0;margin-top:3px;font-size:16px;min-height:46px;padding:8px}
.hp-warn{border:2px solid var(--꿀,#1E88E5);border-radius:4px;padding:8px 10px;margin:10px 0;font-size:14px;line-height:1.5}.hp-warn ul{margin:4px 0 0;padding:0;list-style:none}
.hp-view{margin:6px 0 12px}.hp-view figcaption{font-size:12.5px;font-weight:800;opacity:.8;margin-bottom:3px}.hp-wrap{position:relative;overflow:hidden;margin:0 auto;border:1px solid #A9B8CC;width:100%}.hp-wrap iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;pointer-events:none}
.hp-flow{list-style:none;margin:8px 0;padding:0;counter-reset:s}.hp-flow li{counter-increment:s;border-left:3px solid var(--꿀,#1E88E5);margin-left:14px;padding:0 0 16px 22px;position:relative}.hp-flow li::before{content:counter(s);position:absolute;left:-15px;top:0;width:27px;height:27px;border-radius:50%;background:var(--꿀,#1E88E5);color:#fff;font-weight:900;text-align:center;line-height:27px}.hp-flow li:last-child{border-color:transparent}
.hp-flow em{display:block;font-style:normal;font-size:12.5px;opacity:.75}.hp-flow b{display:block;font-size:16px}.hp-flow span{display:block;font-size:14px;line-height:1.5}
.hp-reqs{list-style:none;padding:0;margin:8px 0}.hp-reqs li{margin:8px 0;border:1px solid #A9B8CC;border-radius:6px;padding:8px 10px}.hp-reqs li>b{display:block}.hp-reqs li>span{display:block;white-space:pre-wrap;line-height:1.5}
.hp-st{display:flex;align-items:center;gap:4px;margin:6px 0;flex-wrap:wrap}.hp-st i{font-style:normal;font-size:13px;padding:3px 8px;border:1px solid #A9B8CC;border-radius:12px;opacity:.6}.hp-st i.on{background:var(--꿀,#1E88E5);color:#fff;border-color:var(--꿀,#1E88E5);opacity:1;font-weight:900}.hp-st u{text-decoration:none;opacity:.6}
.hp-fix{margin:0 0 8px}.hp-ask{border-left:3px solid var(--꿀,#1E88E5);padding:2px 0 2px 10px;margin:8px 0}
.hp-ours{display:grid;gap:6px;margin:8px 0}.hp-ours .hp-b{text-align:left;display:block;width:100%}.hp-ours b,.hp-ours small{display:block}.hp-ours small{font-size:13px;font-weight:600}
.hp-drop.small{min-height:56px;font-size:15px}.hp-now{max-height:170px!important}
.hp-when{list-style:none;margin:8px 0;padding:0}.hp-when li{display:grid;grid-template-columns:minmax(0,8.5em) minmax(0,1fr);gap:0 8px;padding:7px 0;border-bottom:1px solid #A9B8CC}.hp-when b{grid-row:span 2}.hp-when small{font-size:13px;opacity:.8}
.hp-view .hp-wrap[role=button]{cursor:zoom-in}.hp-view .hp-b{display:block;width:100%;margin-top:4px}
.hp.hp-zoom{position:fixed;inset:0;z-index:999;background:var(--bg,#0C2240);color:var(--ink,#FFFFFF);display:flex;flex-direction:column;padding:8px;max-width:none;box-sizing:border-box}.hp-zb{display:flex;gap:6px;align-items:center}.hp-zb b{flex:1;min-width:0}.hp-zs{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}.hp-zoom .hp-wrap{margin:0;width:1200px;max-width:none}`;
  document.head.appendChild(css);

  OH.reg('hpic', { tab: { id: 'hpic', label: '포스터 올리기', view, solo: true }, act, input, after, stop() { },
     net: {
      still: () => !!document.querySelector('.hp .hp-view iframe') && !busy,
      soft() { const e = document.getElementById('hp_net'); if (e && cur && NET()) e.innerHTML = NET().stBox(cur); },
      open(id) { OH.S.tab = 'hpic'; top(); if (id) return show(id, NET().post(id) && !works()[id] ? 2 : null); stash(); cur = went = ''; X = fresh(); IMG = null; SRC = ''; note = busy = ''; const l = waiting(); if (l.length) show(l[0][0], 0); },
      pick(files) { OH.S.tab = 'hpic'; top(); stash(); cur = went = ''; X = fresh(); IMG = null; SRC = ''; note = busy = ''; many([...files]); },
      sent(id) { if (!NET() || !works()[id]) return; if (cur === id && went !== id) return; delete works()[id]; OH.store.set('hpic_works', P); if (cur === id) this.soft(); },
      fill(id) { if (id && works()[id]) { delete works()[id]; OH.store.set('hpic_works', P); if (cur === id) { cur = ''; X = fresh(); IMG = null; } } },
      cards() {
        const w = works(), l = Object.entries(w).map(([id, o]) => ({ id, at: o.at, x: o.x, pid: o.pid || o.x.pid }));
        NET().posts().filter(p => p.kind === 'banner' && p.st !== 'gone' && !w[p.id]).forEach(p => { const b = (p.next && (p.next.body || p.next)) || p.body || {}; l.push({ id: p.id, at: p.at || 0, x: { f: Object.assign(fresh().f, (b.set || {}).f, { name: b.이름 || '' }) }, pid: b.그림 }); });
        return l.sort((a, b) => b.at - a.at).slice(0, 30).map(o => ({ id: o.id, name: o.x.f.name, when: o.x.f.d1 ? md(o.x.f.d1) + (o.x.f.d2 > o.x.f.d1 ? '~' + md(o.x.f.d2) : '') : '', src: MEM[o.id] || (o.pid ? picUrl(o.pid) : '') }));
      },
      async look(set, url) {
        LOOK = true; X = Object.assign(fresh(), back1(set)); X.f = Object.assign(fresh().f, X.f); X.masks = Array.isArray(X.masks) ? X.masks : []; X.step = 2; cache = {}; IMG = null; SRC = url; note = busy = ''; OH.S.tab = 'hpic'; OH.render();
        try { IMG = await load(url); const a = analyze(IMG); X.col = X.col || a.col; X.box = Object.assign(a.box, X.box); X.auto = X.auto || a.auto; await findQR(); } catch (e) { note = '그림을 불러오지 못했습니다.'; } OH.render();
      },
      get cur() { return cur; }, set: () => setOf() },
    snap: () => ({ step: X.step }), restore: v => { if (v && (IMG || !v.step)) X.step = v.step; }, test: { get state() { return X; } } });
})();

