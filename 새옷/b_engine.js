/*개발>*/



(function () {
  "use strict";
  if (!window.OH || !window.OH.DEV) return;
  const OH = window.OH, { esc, dOf, iso, DOW } = OH.h, B = OH.base, DIR = '엔진재료/', POSTER_DAY = '2026-12-23';


  const E =

(function () {
  const M = 60000, DAY = '일월화수목금토', BAD = ['카지노', '바카라', '슬롯', '토토', '룰렛', '배당', '충전', '환전', '머니상', '총판', '텔레그램'];
  const two = n => String(n).padStart(2, '0'), hm = d => two(d.getHours()) + ':' + two(d.getMinutes());

  function time(s) {
    const m = /(오전|오후|저녁|밤|낮|새벽)?\s*(\d{1,2})\s*(?::|시)\s*(\d{1,2})?/.exec(s || ''); if (!m) return null;
    let h = +m[2], n = +(m[3] || 0); if (h > 24 || n > 59) return null;
    if (/오후|저녁|밤|낮/.test(m[1] || '') && h < 12) h += 12;
    return (h % 24) * 60 + n;
  }

  function timeLike(like, min) {
    min = (min + 1440) % 1440; const h = Math.floor(min / 60), n = min % 60;
    const a = /(오전|오후|저녁|밤|낮|새벽)(\s*)\d{1,2}시(\s*\d{1,2}분)?/.exec(like);
    if (a) { const w = h < 12 ? (h < 6 ? '새벽' : '오전') : (a[1] === '저녁' && h >= 17 ? '저녁' : '오후'); return like.replace(a[0], w + a[2] + (h % 12 || 12) + '시' + (n ? ' ' + n + '분' : '')); }
    if (/\d{1,2}시/.test(like)) return like.replace(/\d{1,2}시\s*(\d{1,2}분)?/, two(h) + '시' + (n ? two(n) + '분' : ''));
    return like.replace(/\d{1,2}(\s*:\s*)\d{2}/, (_, c) => two(h) + c + two(n));
  }
  function dates(s, year) {
    const out = []; let mon = 0; const re = /(?:(\d{1,2})[./])?(\d{1,2})\s*\(([월화수목금토일])\)/g; let m;
    while ((m = re.exec(s || ''))) { if (m[1]) mon = +m[1]; const d = new Date(year, mon - 1, +m[2]); out.push({ m: mon, d: +m[2], w: m[3], real: DAY[d.getDay()], ok: DAY[d.getDay()] === m[3] }); }
    return out;
  }
  function dateLike(like, day) { return like.replace(/(\d{1,2})([./])(\d{1,2})(\s*)\([월화수목금토일]\)/, (_, a, sep, c, sp) => (day.getMonth() + 1) + sep + day.getDate() + sp + '(' + DAY[day.getDay()] + ')'); }

  function levels(g) {
    const L = [], T = {}; g.table.forEach(r => T[r[0]] = r); const end = g.table.length || 30;
    for (let n = 1; n <= end; n++) {
      const m = g.mins.find(x => n <= x[0]), r = T[n];
      L.push({ lv: n, ms: m[1] * M, sure: m[2], sb: r && r[1], bb: r && r[2], an: r && r[3] });
      const b = g.brk.find(x => x[0] === n); if (b && n < end) L.push({ brk: 1, after: n, ms: b[1] * M, sure: b[2] });
    }
    return L;
  }
  function startAt(g, day, startMin) { const s = startMin == null ? time(g.start) : startMin; return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, s).getTime(); }

  function pos(g, t0, now, shift) {
    const L = levels(g); let e = now - t0 + (shift || 0); if (now < t0 && !shift) return { before: t0 - now, L };
    if (e < 0) e = 0; let a = 0;
    for (let i = 0; i < L.length; i++) {
      if (e < a + L[i].ms) {
        let nb = null, rg = null, x = 0;
        for (let j = 0; j < L.length; j++) { if (L[j].brk && j > i && nb == null) nb = x - e; x += L[j].ms; if (g.regLv && L[j].lv === g.regLv) rg = x - e; if (g.regEnd && L[j].brk && L[j].after === g.regLv) rg = x - e; }
        return { i, cur: L[i], left: a + L[i].ms - e, next: L.slice(i + 1).find(q => q.lv), toBreak: nb, toReg: rg, L };
      }
      a += L[i].ms;
    }
    return { over: 1, L };
  }
  function regMin(g) {
    if (!g.regLv) return null; let x = 0, r = null; for (const q of levels(g)) { x += q.ms; if (q.lv === g.regLv) r = x; if (g.regEnd && q.brk && q.after === g.regLv) r = x; } return r / M;
  }

  function shiftFor(g, t0, now, lv, leftMin) { let a = 0; for (const q of levels(g)) { if (q.lv === lv) return a + q.ms - Math.min(q.ms, leftMin * M) - (now - t0); a += q.ms; } return null; }

  function check(p, val, day) {
    const o = [], add = (s, t, key) => o.push({ s, t, key }), v = k => val[k], y = day.getFullYear(), today = (day.getMonth() + 1) + '/' + day.getDate();
    const ds = v('date') || p.date;
    if (!ds) add('ask', '날짜가 없어요. 내일 이 그림이 또 돌면 손님은 오늘 것인지 알 수 없습니다.', 'date');
    else {
      const D = dates(ds, y);
      if (!D.length) add('ask', '날짜를 읽지 못했어요. 눈으로 확인해 주세요.', 'date');
      else {
        const w = D.filter(x => !x.ok); w.forEach(x => add('bad', `${x.m}월 ${x.d}일은 ${x.real}요일인데 ${x.w}요일로 적혀 있어요.`, 'date'));
        if (!D.some(x => x.m === day.getMonth() + 1 && x.d === day.getDate())) add('bad', `포스터 날짜(${ds})에 오늘(${today})이 없어요.`, 'date'); else if (!w.length) add('ok', '날짜와 요일이 달력과 맞아요.');
      }
    }
    p.games.forEach((g, gi) => {
      const n = p.games.length > 1 ? g.name + ': ' : '', sk = gi ? 'start' + (gi + 1) : 'start', st = time(v(sk) || g.start), rt = time(gi ? g.reg : (v('reg') || g.reg));
      if (st == null) add('bad', n + '시작 시각을 읽을 수 없어요.', sk);
      if (rt != null && st != null && g.regLv) {
        const real = (rt - st + 1440) % 1440, calc = regMin(g), sure = g.mins.every(x => x[2]) && g.brk.every(x => x[2] || x[0] === g.regLv), own = g.brk.some(x => !x[2] && x[0] === g.regLv), d = Math.round(real - calc);
        if (Math.abs(d) <= (g.tol || 5)) { if (sure && !own) add('ok', `${n}레지 마감 시각이 레벨 시간·휴식을 더한 것과 맞아요.`); }
        else add(sure || v('reg') || v(sk) ? 'bad' : 'ask', `${n}레지 마감이 계산과 ${Math.abs(d)}분 ${d > 0 ? '늦게' : '이르게'} 적혀 있어요.`, 'reg');
      }
      const T = g.table; let bad = 0;
      T.forEach((r, i) => {
        const [lv, sb, bb, an] = r, q = i && T[i - 1];
        if (an && an !== bb && T.filter(x => x[3] === x[2]).length > T.length * .8) { bad++; add('ask', `${lv}레벨 앤티가 ${an.toLocaleString()}이에요. 다른 레벨은 모두 빅블라인드와 같은데 여기만 달라요(빅 ${bb.toLocaleString()}).`); }
        if (sb / bb < .38 || sb / bb > .7) { bad++; add('ask', `${lv}레벨 스몰 ${sb.toLocaleString()} / 빅 ${bb.toLocaleString()} — 비율이 이상해요. 숫자를 확인해 주세요.`); }
        if (q && (bb < q[2] || sb < q[1])) { bad++; add('bad', `${lv}레벨 블라인드가 앞 레벨보다 작아요.`); }
      });
      if (T.length && !bad) add('ok', `블라인드 표 ${T.length}줄에 이상해 보이는 숫자가 없어요.`);
      if (g.prize) { const s = g.prize[0].reduce((a, b) => a + b, 0); add(s === g.prize[1] ? 'ok' : 'bad', s === g.prize[1] ? `시상을 모두 더하면 ${s}${g.prize[2]}, 적힌 것과 같아요.` : `시상을 더하면 ${s}인데 ${g.prize[1]}${g.prize[2]}로 적혀 있어요.`); }
    });
    p.human.forEach(t => add('ask', t));
    const b = BAD.filter(w => p.ocr.includes(w)); add(b.length ? 'bad' : 'ok', b.length ? '도박으로 보일 수 있는 말이 있어요: ' + b.join(', ') : '도박으로 보일 수 있는 말(카지노·배당 등 11개)이 없어요.');
    return o.sort((a, b) => 'bad ask ok'.indexOf(a.s) - 'bad ask ok'.indexOf(b.s));
  }

  const rgb = c => `rgb(${c.join(',')})`, imgs = {};
  const img = src => imgs[src] || (imgs[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }));
  const FN = (f, px) => `${f.wt || 400} ${px}px "${f.font}"`;
  function ink(c, f, s, px) { c.font = FN(f, px); const m = c.measureText(s); return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent }; }
  async function draw(cv, T, val, badge) {
    const c = cv.getContext('2d'); cv.width = T.w; cv.height = T.h; c.drawImage(await img(T.src), 0, 0); const did = [];
    const put = async (f, s, room) => {
      await document.fonts.load(FN(f, 40), s + f.text);
      const o = ink(c, f, f.text, 100), px = 100 * f.h / o.h; let sx = f.w / (ink(c, f, f.text, px).w); const n = ink(c, f, s, px), base = f.y + ink(c, f, f.text, px).a;
      const max = Math.max(f.w * 1.02, room); let small = false; if (n.w * sx > max) { small = n.w * sx > max * 1.25; sx = max / n.w; }
      const w = n.w * sx, x = f.al === 'r' ? f.x + f.w - w : f.al === 'c' ? f.x + (f.w - w) / 2 : f.x;
      c.save(); c.translate(x + n.l * sx, base); c.scale(sx, 1); c.font = FN(f, px);
      if (f.stroke) { c.lineJoin = 'round'; c.lineWidth = f.h * .16; c.strokeStyle = rgb(f.stroke); c.strokeText(s, 0, 0); }
      const g = c.createLinearGradient(0, f.y - base, 0, f.y + f.h - base); f.col.forEach((q, i) => g.addColorStop([.1, .5, .9][i], rgb(q))); c.fillStyle = g; c.fillText(s, 0, 0); c.restore();
      return { small, end: x + w };
    };
    for (const f of T.f) {
      let s = (val[f.key] || '').trim(); if (!s || s === f.text) continue;
      if (/\d : \d/.test(f.text)) s = s.replace(/(\d)\s*:\s*(\d)/, '$1 : $2');
      c.drawImage(await img(f.patch), f.px, f.py); let r; const m = f.parts && /^([^(]+?)\s*(\(.\))$/.exec(s);
      if (m) {
        const [a, b] = f.parts.map(q => ({ ...f, ...q })), gap = b.x - a.x - a.w, room = f.x + f.w - a.x - b.w - gap; r = await put({ ...a, al: 'l' }, m[1], room); await put({ ...b, al: 'l', x: r.end + gap }, m[2], b.w * 1.1);
      } else r = await put(f, s, f.pw - 12);
      did.push({ key: f.key, small: r.small, box: [f.px, f.py, f.pw, f.ph] });
    }
    if (badge && badge.on) {
      const h = Math.round(T.w * .052), pad = h * .45, m = T.w * .025; await document.fonts.load('40px "P지마켓"', badge.text); c.font = `${h * .62}px "P지마켓"`; const w = c.measureText(badge.text).width + pad * 2;
      const x = badge.at[1] === 'r' ? T.w - w - m : m, y = badge.at[0] === 'b' ? T.h - h - m : m;
      c.fillStyle = '#111'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(badge.text, x + pad, y + h * .53); c.textBaseline = 'alphabetic'; did.push({ key: 'badge' });
    }
    return did;
  }
  return { time, timeLike, dates, dateLike, levels, startAt, pos, regMin, shiftFor, check, draw, hm, two, DAY, M };
})();


  const MAP = { x29: 'ahtty', x4: 'button', x30: 'p88', x22: 'bangi', x3: 'island' };
  const raw = OH.store.obj('엔진');
  let view = { v: 'home', id: null, g: 0 }, lastMe = null, timer = null, redraw = 0, toTop = false, failed = '';
  const loads = {};


  const script = f => loads[f] || (loads[f] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + f; s.onload = ok; s.onerror = () => { delete loads[f]; s.remove(); no(new Error(f)); }; document.head.appendChild(s); }));
  const need = f => script(f).then(() => OH.render(), () => { failed = f; OH.render(); });
  const PUBS = () => window.EN_PUBS || [];
  const pub = () => PUBS().find(p => p.id === view.id);
  const TPL = () => (window.EN_TPL || {})[view.id];


  const day = () => dOf(OH.TODAY);
  const now = () => {
    const d = new Date();
    return day().getTime() + (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) * 1000;
  };
  const dk = () => { const d = day(); return `${d.getMonth() + 1}/${d.getDate()} (${DOW[d.getDay()]})`; };
  const isToday = list => { const d = day(); return list.some(x => x.m === d.getMonth() + 1 && x.d === d.getDate()); };


  const save = () => OH.store.set('엔진', raw);
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const st = p => {
    const k = OH.TODAY + ' ' + p.id; let s = raw[k];
    if (!obj(s)) s = raw[k] = {};
    if (!obj(s.val)) s.val = {}; if (!obj(s.sh)) s.sh = {}; if (!obj(s.badge)) s.badge = { on: false, at: 'tr' };
    return s;
  };
  const sk = i => i ? 'start' + (i + 1) : 'start';
  const gStart = (p, i) => { const t = E.time(st(p).val[sk(i)] || ''); return t == null ? E.time(p.games[i].start) : t; };
  const at = (p, i) => E.startAt(p.games[i], day(), gStart(p, i));
  const P = (p, i) => E.pos(p.games[i], at(p, i), now(), st(p).sh[i]);
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return E.two(Math.floor(s / 60)) + ':' + E.two(s % 60); };
  const dur = n => (n >= 60 ? Math.floor(n / 60) + '시간' + (n % 60 ? ' ' : '') : '') + (n % 60 || n < 60 ? n % 60 + '분' : '');
  const inMin = ms => ms == null ? '-' : ms <= 0 ? '지남' : dur(Math.ceil(ms / E.M)) + ' 뒤';
  const done = p => st(p).off || p.games.every((g, i) => P(p, i).over);
  const liveGame = p => { let b = 0; p.games.forEach((g, i) => { if (now() >= at(p, i)) b = i; }); return b; };
  function short(p) {
    if (st(p).off) return '오늘 쉼';
    const i = liveGame(p), x = P(p, i);
    if (x.before) return E.hm(new Date(at(p, i))) + ' 시작';
    if (x.over) return '끝남';
    return `<span class="en-est">예상</span> <b>${x.cur.brk ? '휴식' : x.cur.lv + '레벨'}</b> · <span class="en-nw">${x.toReg > 0 ? '레지 마감 ' + inMin(x.toReg) : p.games[i].regLv ? '레지 마감 지남' : '레지 마감은 매장 문의'}</span>`;
  }
  const btn = (a, label, cls, d) => `<button class="${cls || ''}" data-b="engine.${a}" ${d || ''}>${label}</button>`;


  function home(mapped) {
    return `<h1>포스터 검사</h1><div class="band soft">이 매장 포스터는 아직 틀이 없습니다. 아래 다섯 곳의 12/23 포스터로 맛보기를 해 보세요.</div>
      ${[...PUBS()].sort((a, b) => !!done(a) - !!done(b)).map(p => `<button class="box en-pub ${done(p) ? 'en-off' : ''}" data-b="engine.go" data-id="${p.id}"><img src="${DIR}작은_${p.id}.jpg" alt=""><span><b>${esc(p.name)}</b><span class="en-sub">${esc(p.games[0].name)}${p.games.length > 1 ? ' 등 ' + p.games.length + '게임' : ''}</span><span class="en-sub" data-enshort="${p.id}">${short(p)}</span></span></button>`).join('')}`;
  }
  function facts(p) {
    const v = st(p).val;
    return p.games.map((g, i) => `<dl class="en-facts">${p.games.length > 1 ? `<dt>게임</dt><dd>${esc(g.name)}</dd>` : ''}<dt>시작</dt><dd>${E.hm(new Date(at(p, i)))}</dd><dt>바이인</dt><dd>${esc(p.id === 'ahtty' && v.buyin ? '시설 이용권 ' + v.buyin + '장' : v.buyin || g.buyin)}</dd><dt>레지 마감</dt><dd>${esc(regText(p, g, i))}</dd></dl>`).join('');
  }
  function regText(p, g, i) {
    if (!g.regLv) return '포스터에 없음';
    const v = st(p).val, own = !i && v.reg && E.time(v.reg) != null ? E.hm(new Date(2026, 0, 1, 0, E.time(v.reg))) : g.reg;
    return own ? `${own} (${g.regLv}레벨${g.regEnd ? ' 뒤 휴식' : ''}까지)` : g.regLv + '레벨까지';
  }
  const LAB = { bad: '틀림', ask: '확인', ok: '좋음' };
  function shop(mapped) {
    const p = pub(), s = st(p), C = E.check(p, s.val, day()), n = k => C.filter(c => c.s === k).length;
    const D = p.date && E.dates(s.val.date || p.date, day().getFullYear()), old = D && D.length && !isToday(D);
    return `${mapped ? '' : btn('home', '← 매장 고르기', 'sm')}<h1>${esc(p.name)} <span class="en-sub">포스터 검사</span></h1>
      <div class="box ${s.go ? 'en-done' : ''}"><b class="en-t">${s.go ? `오늘 이대로 진행으로 표시했습니다 (${esc(s.go)})` : s.off ? '오늘은 쉬는 날로 표시했습니다' : '오늘도 이대로 하나요?'}</b>${s.off ? '' : facts(p)}
      ${s.go || s.off ? btn('undo', '되돌리기') : `${old ? `<p class="en-tip">포스터 날짜를 오늘(${dk()})로 바꿔서 진행합니다.</p>` : ''}${btn('same', '오늘도 그대로 진행', 'main en-big')}<div class="row en-two">${btn('edit', '숫자만 바꾸기')}${btn('off', '오늘 쉼')}</div>`}
      ${s.go ? `<p class="en-tip">손님에게 보일 예시<br><b>${esc(p.name)}</b> · ${short(p)}</p><p class="en-note">이 폰에만 저장됩니다. 아직 손님 화면에는 나가지 않습니다.</p>` : ''}</div>
      ${s.go ? `<div class="row en-two">${btn('edit', '숫자 바꾸기·그림 저장')}${btn('board', '예상 현황판')}</div>` : `<div class="row en-two">${btn('board', '예상 현황판 보기')}</div>`}
      <div class="box"><b class="en-t">포스터 검사: ${n('bad') ? `틀림 ${n('bad')}개, ` : ''}확인할 것 ${n('ask')}개</b><ul class="en-chk">${C.map(c => `<li class="en-${c.s}"><i>${LAB[c.s]}</i>${esc(c.t)}</li>`).join('')}</ul></div>`;
  }
  function edit() {
    const p = pub(), s = st(p), T = TPL();
    const head = `${btn('back', '← ' + esc(p.name), 'sm')}<h1>숫자만 바꾸기</h1><p class="en-note">쓰시던 포스터는 그대로 두고, 바꾼 글자만 바꿔 넣습니다. 포스터를 누르면 커집니다.</p>`;
    if (!T) { need('틀_' + p.id + '.js'); return head + '<p class="en-note">포스터를 불러오는 중입니다.</p>'; }
    const fields = T.f.map(f => {
      const t = /^(start|reg)/.test(f.key), v = s.val[f.key] || f.text;
      return `<label class="en-lab" for="en_i_${f.key}">${esc(f.name)}</label><div class="en-edit">${t ? btn('step', '−30분', '', `data-step="-30" data-k="${f.key}" aria-label="${esc(f.name)} 30분 당기기"`) : ''}<input type="text" id="en_i_${f.key}" data-f="${f.key}" value="${esc(v)}" maxlength="${Math.max(12, f.text.length + 6)}">${t ? btn('step', '+30분', '', `data-step="30" data-k="${f.key}" aria-label="${esc(f.name)} 30분 늦추기"`) : ''}${f.key === 'date' ? btn('today', '오늘로') : ''}</div>`;
    }).join('');
    const badge = p.date ? '' : `<div class="en-lab">날짜 붙이기 (이 포스터에는 날짜가 없습니다)</div><div class="row">${[['', '안 붙임'], ['tl', '왼쪽 위'], ['tr', '오른쪽 위'], ['bl', '왼쪽 아래'], ['br', '오른쪽 아래']].map(([k, t]) => btn('badge', t, 'sm', `data-at="${k}"`)).join('')}</div>`;
    return `${head}<div class="en-wrap" id="en_wr"><div><canvas id="en_cv" data-b="engine.zoom" role="img" aria-label="포스터 미리보기"></canvas><span id="en_mk"></span></div></div><p id="en_did" class="en-note">그리는 중</p>
      ${fields}${badge}<div id="en_tip"></div><div class="row en-two">${btn('save', '포스터 그림 저장', 'main en-big')}</div><p id="en_said" class="en-note" role="status"></p><div class="row en-two">${btn('reset', '처음 포스터로')}${btn('back', '검사 화면으로')}</div><p class="en-note">꾸민 큰 제목(예: 200GTD)은 아직 못 바꿉니다.</p>`;
  }
  function board() {
    const p = pub(), a = p.asks.length;
    return `${btn('back', '← ' + esc(p.name), 'sm')}<h1>예상 현황판</h1>${p.games.length > 1 ? `<div class="row en-two">${p.games.map((x, i) => btn('game', `${E.hm(new Date(at(p, i)))} ${esc(x.name)}`, 'sm ' + (i === view.g ? 'on' : ''), `data-i="${i}"`)).join('')}</div>` : ''}
      <div class="en-board" id="en_b">${boardInner()}</div>
      <div class="box"><b class="en-t">실제와 다르면 맞추기</b><p class="en-note">매장 시계를 보고 두 칸만 넣으면 그때부터 맞춰 갑니다.</p><div class="en-edit"><label class="en-lab">지금 레벨<input type="number" data-f="lv" id="en_lv" min="1" placeholder="예: 8" inputmode="numeric" value="${esc(view.lv || '')}"></label><label class="en-lab">남은 분<input type="number" data-f="lf" id="en_lf" min="0" placeholder="예: 12" inputmode="numeric" value="${esc(view.lf || '')}"></label></div><div class="row en-two">${btn('fix', '이대로 맞추기', 'main')}${btn('unfix', '맞춘 것 지우기')}</div><p id="en_fx" class="en-note" role="status">${esc(view.said || '')}</p></div>
      <div class="box"><b class="en-t">${a ? '어림으로 넣은 것이 있습니다' : '포스터만으로 계산했습니다'}</b>${a ? `<p class="en-note">포스터에 없어서 매장에 한 번만 여쭤보면 되는 것입니다.</p><ul class="en-ul">${p.asks.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p class="en-note">${p.id === 'ahtty' ? '16레벨 뒤 휴식 8분만 레지 마감 시각에 맞춰 넣었고, 나머지는 모두 포스터에 적힌 값입니다.' : '레벨 시간·휴식·블라인드가 포스터에 다 적혀 있습니다.'}</p>`}</div>`;
  }
  function boardInner() {
    const p = pub(), s = st(p), i = view.g, x = P(p, i), n = v => v.toLocaleString();
    if (s.off) return '<div class="en-lv">오늘은 쉽니다</div>';
    if (x.before) return `<div class="en-lv">${E.hm(new Date(at(p, i)))} 시작 예정</div><div class="en-clock">${x.before >= 3600000 ? Math.floor(x.before / 3600000) + ':' + mmss(x.before % 3600000) : mmss(x.before)}</div><div>시작까지</div>`;
    if (x.over) return '<div class="en-lv">예상 시간표가 끝났습니다</div>';
    return `<span class="en-est">예상${s.sh[i] != null ? ' · 매장이 맞춤' : ''}</span><div class="en-lv">${x.cur.brk ? '휴식' : x.cur.lv + '레벨'}</div><div>${x.cur.brk ? '휴식' : '이번 레벨'} 남은 시간</div><div class="en-clock">${mmss(x.left)}</div>${x.cur.bb ? `<div>블라인드${x.cur.an ? ' (앤티)' : ''}</div>` : ''}<div class="en-bl">${x.cur.bb ? `${n(x.cur.sb)} / ${n(x.cur.bb)}${x.cur.an ? ' (' + n(x.cur.an) + ')' : ''}` : x.cur.brk ? '' : '블라인드 표 없음'}</div><div class="en-g"><span>다음<b>${x.next ? x.next.bb ? n(x.next.sb) + '/' + n(x.next.bb) : x.next.lv + '레벨' : '-'}</b></span><span>휴식<b>${x.cur.brk ? '지금' : inMin(x.toBreak)}</b></span><span>레지 마감<b>${inMin(x.toReg)}</b></span></div>`;
  }

  function ownerView(me) {
    if (me !== lastMe) { lastMe = me; view = { v: MAP[me] ? 'shop' : 'home', id: MAP[me] || null, g: 0 }; }
    const wrap = h => `<div class="en" data-form="engine">${OH.TODAY === POSTER_DAY ? '' : '<div class="band soft">12/23 포스터로 보는 맛보기입니다.</div>'}${h}</div>`;
    if (failed) return wrap('<div class="box"><p class="en-note">포스터 재료를 불러오지 못했습니다.</p>' + btn('retry', '다시 불러오기', 'main') + '</div>');
    if (!window.EN_PUBS) { need('매장.js'); return wrap('<p class="en-note">불러오는 중입니다.</p>'); }
    if (view.v !== 'home' && !pub()) view = { v: 'home', id: null, g: 0 };
    const mapped = !!MAP[me];
    return wrap(view.v === 'shop' ? shop(mapped) : view.v === 'edit' ? edit() : view.v === 'board' ? board() : home(mapped));
  }


  const q = id => document.getElementById(id);
  async function paint() {
    const p = pub(), T = TPL(); if (!p || !T || !q('en_cv')) return;
    const s = st(p), my = ++redraw, c = document.createElement('canvas');
    let did;
    try { did = await E.draw(c, T, s.val, { on: s.badge.on, at: s.badge.at, text: dk() }); }
    catch (e) { if (my === redraw && q('en_did')) q('en_did').textContent = '포스터를 그리지 못했습니다. 다시 열어 주세요.'; return; }
    const v = q('en_cv'); if (my !== redraw || view.v !== 'edit' || !v) return;
    v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); v.dataset.n = did.length;
    q('en_mk').innerHTML = did.filter(d => d.box).map(({ box: [x, y, w, h] }) => `<i class="en-mk" style="left:${x / T.w * 100}%;top:${y / T.h * 100}%;width:${w / T.w * 100}%;height:${h / T.h * 100}%"></i>`).join('');
    q('en_did').textContent = did.length ? `바뀐 곳 ${did.length}군데(분홍 네모, 저장한 그림에는 안 나옵니다)` + (did.some(d => d.small) ? ' · 글자가 길어 좁게 들어갔습니다. 줄여 보세요.' : '') : '원본 그대로입니다.';
    document.querySelectorAll('.en [data-b="engine.badge"]').forEach(b => b.classList.toggle('on', b.dataset.at === (s.badge.on ? s.badge.at : '')));
    tips(p, s, T);
  }
  function tips(p, s, T) {
    const d0 = day(), f0 = T.f.find(f => f.key === 'start'), fr = T.f.find(f => f.key === 'reg');
    const ns = f0 ? E.time(s.val.start || f0.text) : null, d = f0 ? ns - E.time(f0.text) : 0, dr = fr ? E.time(s.val.reg || fr.text) - E.time(fr.text) : d;
    const dd = E.dates(s.val.date || '', d0.getFullYear()), later = dd.length && dd.every(x => x.ok && new Date(d0.getFullYear(), x.m - 1, x.d) > d0);
    const bad = E.check(p, s.val, d0).filter(c => c.s === 'bad' && !(later && c.key === 'date'));
    if (later) bad.unshift({ t: `${dd.map(x => x.m + '월 ' + x.d + '일').join(', ')} 포스터로 저장합니다. 오늘은 ${d0.getMonth() + 1}월 ${d0.getDate()}일입니다.` });
    q('en_tip').innerHTML = (fr && ns != null && (d - dr) % 1440 !== 0 ? `<p class="en-tip">시작을 바꾸셨네요. 레지 마감도 같이 옮길까요? ${btn('sync', esc(E.timeLike(fr.text, E.time(fr.text) + d)) + '로', 'sm')}</p>` : '') + bad.map(b => `<p class="en-tip">${esc(b.t)}</p>`).join('');
  }
  function setVal(k, v) {
    const s = st(pub()), f = TPL().f.find(x => x.key === k); if (!f) return;
    if (!v.trim() || v === f.text) delete s.val[k]; else s.val[k] = v;
    const i = q('en_i_' + k); if (i && i.value !== v) i.value = v;
    if (s.go) s.go = E.hm(new Date(now())) + ' 고침';
    if (q('en_said')) q('en_said').textContent = save() ? '' : '이 기기 저장소가 가득 차 저장하지 못했습니다.';
    paint();
  }


  function tick() {
    const list = document.querySelectorAll('[data-enshort]'), bd = q('en_b');
    if (!list.length && !bd) return stop();
    list.forEach(e => { const p = PUBS().find(x => x.id === e.dataset.enshort), h = p && short(p); if (p && e.innerHTML !== h) e.innerHTML = h; });
    if (bd && pub()) { const h = boardInner(); if (bd.innerHTML !== h) bd.innerHTML = h; }
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function after() {
    const root = document.querySelector('#list .en');
    if (!root) return stop();
    if (toTop) { toTop = false; document.getElementById('list').scrollTop = 0; }
    if (q('en_cv')) paint();
    if (q('en_b') || document.querySelector('[data-enshort]')) { if (!timer) timer = setInterval(tick, 500); } else stop();
  }

  function act(a, d) {
    const p = pub(), s = p && st(p), go = v => { Object.assign(view, v); view.said = ''; toTop = true; };
    if (a === 'retry') { failed = ''; return; }
    if (a === 'go') return go({ v: 'shop', id: d.id, g: 0 });
    if (a === 'home') return go({ v: 'home' });
    if (!p) return false;
    if (a === 'back') go({ v: 'shop' });
    else if (a === 'edit') go({ v: 'edit' });
    else if (a === 'board') go({ v: 'board', g: liveGame(p), lv: '', lf: '' });
    else if (a === 'game') { view.g = +d.i; view.said = ''; }
    else if (a === 'same') {
      const D = p.date ? E.dates(s.val.date || p.date, day().getFullYear()) : [];
      if (D.length && !isToday(D)) s.val.date = p.id === 'island' ? dk() : E.dateLike(p.date, day());
      s.go = E.hm(new Date(now())); save();
    }
    else if (a === 'off') { s.off = 1; save(); }
    else if (a === 'undo') { delete s.off; delete s.go; save(); }
    else if (a === 'zoom') { q('en_wr').classList.toggle('en-zoom'); return false; }
    else if (a === 'step') { const c = q('en_i_' + d.k).value, t = E.time(c); if (t != null) setVal(d.k, E.timeLike(c, t + +d.step)); return false; }
    else if (a === 'today') { setVal('date', p.id === 'island' ? dk() : E.dateLike(p.date, day())); return false; }
    else if (a === 'badge') { s.badge = { on: !!d.at, at: d.at || 'tr' }; save(); paint(); return false; }
    else if (a === 'sync') { const f = k => TPL().f.find(x => x.key === k).text; setVal('reg', E.timeLike(f('reg'), E.time(f('reg')) + E.time(s.val.start || f('start')) - E.time(f('start')))); return false; }
    else if (a === 'reset') { s.val = {}; s.badge = { on: false, at: 'tr' }; save(); }
    else if (a === 'save') {
      const cv = q('en_cv'), said = q('en_said'), name = `${p.name}_${day().getMonth() + 1}월${day().getDate()}일.png`;
      if (!cv || !cv.dataset.n) { said.textContent = '포스터를 그리는 중입니다. 잠시 뒤에 다시 눌러 주세요.'; return false; }
      cv.toBlob(o => { const l = document.createElement('a'), u = URL.createObjectURL(o); l.href = u; l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); said.textContent = '그림을 받았습니다: ' + name; }, 'image/png');
      return false;
    }
    else if (a === 'fix') {
      const l = +q('en_lv').value, m = q('en_lf').value, v = l && m !== '' && +m >= 0 ? E.shiftFor(p.games[view.g], at(p, view.g), now(), l, +m) : null;
      if (v == null) view.said = '레벨과 남은 분을 넣어 주세요.'; else { s.sh[view.g] = v; save(); view.said = '맞췄습니다.'; }
      q('en_fx').textContent = view.said; tick(); return false;
    }
    else if (a === 'unfix') { delete s.sh[view.g]; save(); view.said = '포스터 계산으로 돌아갔습니다.'; q('en_fx').textContent = view.said; tick(); return false; }
  }
  function input(el) {
    const f = el.dataset.f; if (!f) return;
    if (f === 'lv' || f === 'lf') view[f] = el.value;
    else if (pub() && TPL() && el.value !== (st(pub()).val[f] ?? TPL().f.find(x => x.key === f)?.text)) setVal(f, el.value);
  }

  const font = document.createElement('link'); font.rel = 'stylesheet'; font.href = DIR + '글꼴.css'; document.head.appendChild(font);
  const css = document.createElement('style');
  css.textContent = `.en{word-break:keep-all}.en h1 .en-sub{display:inline;font-weight:400}.en .en-sub{display:block;font-size:14px}.en-nw{white-space:nowrap}.en .en-note{margin:6px 0;font-size:14px;line-height:1.5}
    .en .en-t{display:block;font-size:17px;margin-bottom:8px}.en .row{margin-top:8px}.en .en-two>button{flex:1;min-width:0}.en button{min-height:46px}.en button.en-big{width:100%;min-height:58px;font-size:18px}
    .en button.en-pub{display:flex;gap:12px;justify-content:flex-start;align-items:center;width:100%;text-align:left;padding:10px;margin:8px 0}.en-pub img{width:58px;height:76px;object-fit:cover;border-radius:6px;flex:none}.en-pub>span{min-width:0}.en-pub b{font-size:16px}.en-pub>span>b{display:block}.en-off{opacity:.6}
    .en-facts{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 14px;margin:6px 0 12px}.en-facts dt{opacity:.75}.en-facts dd{margin:0;font-weight:700;overflow-wrap:anywhere}
    .en-chk{list-style:none;margin:0;padding:0}.en-chk li{padding:9px 0 9px 56px;position:relative;border-top:1px solid rgba(128,128,128,.35);font-size:15px}.en-chk li:first-child{border:0}
    .en-chk i{position:absolute;left:0;top:10px;font-style:normal;font-weight:700;font-size:12px;line-height:20px;padding:0 7px;border-radius:5px;color:#fff;background:#0b6b46}.en-chk .en-bad i{background:#C62828}.en-chk .en-ask i{background:#8a5a00}
    .en .en-tip{background:#fff6df;color:#2a2000;border:1px solid #ecd9a4;border-radius:8px;padding:10px;margin:10px 0 0;font-size:15px}.en .en-done{border:2px solid #0b6b46}
    .en-est{display:inline-block;background:#f3c64b;color:#2a2000;border-radius:5px;font-size:13px;font-weight:700;padding:0 7px}
    .en .en-lab{display:block;font-size:14px;margin-top:12px}.en .en-edit{display:flex;gap:6px;align-items:flex-end;margin-top:4px}.en-edit input{flex:1;min-width:0;font-size:17px}.en-edit button{flex:none}.en-edit label{flex:1;min-width:0}
    .en-wrap{position:relative;overflow:auto;max-height:60vh}.en-wrap>div{position:relative}.en-wrap.en-zoom>div{width:250%}.en-wrap canvas{display:block;width:100%;height:auto;cursor:zoom-in}.en-mk{position:absolute;border:3px solid #ff3b7b;border-radius:6px;pointer-events:none}
    .en-board{background:#0d2b20;color:#eef5f0;border-radius:12px;padding:16px 12px;text-align:center;margin:12px 0}.en-lv{font-size:18px;font-weight:700;margin-top:4px}.en-clock{font:700 64px/1.1 "P노토9","Malgun Gothic",sans-serif;font-variant-numeric:tabular-nums}.en-bl{font-size:23px;font-weight:700}
    .en-g{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:12px;border-top:1px solid #2c5142;padding-top:10px;font-size:13px;color:#b9cfc3}.en-g b{display:block;color:#fff;font-size:16px}.en-ul{margin:6px 0;padding-left:20px;font-size:15px}`;
  document.head.appendChild(css);

  OH.reg('engine', { ownerTabs: { id: 'engine', label: '포스터 검사', view: ownerView }, act, input, after, stop,
    test: { E, map: MAP, view: () => view, timer: () => !!timer } });
})();
/*<개발*/
