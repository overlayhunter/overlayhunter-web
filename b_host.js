


(function () {
  "use strict";
  const OH = window.OH; if (!OH || !OH.SEAT.host) return;
  const D = OH.D, H = OH.h, esc = H.esc, md = H.md, addDay = H.addDay, B = OH.base;
  const ORIG = D.대회사일정 || [], NAMES = [...new Set(ORIG.map(h => h.이름))];
  const ZONES = [['Asia/Seoul', '한국'], ['Asia/Tokyo', '일본'], ['Asia/Macau', '마카오'], ['Asia/Taipei', '타이베이'], ['Asia/Manila', '마닐라'], ['Asia/Ho_Chi_Minh', '베트남(하노이·호찌민)'],
    ['Asia/Bangkok', '방콕'], ['Asia/Phnom_Penh', '프놈펜'], ['Asia/Singapore', '싱가포르'], ['Europe/Prague', '프라하'], ['Europe/London', '런던'], ['America/Los_Angeles', '라스베이거스']];
  const UNITS = ['원', 'VND', 'JPY', 'USD', '직접 입력'];
  const COLORS = [['#1E88E5', '주황'], ['#40C4FF', '하늘'], ['#FF8A80', '다홍'], ['#5C7C2E', '초록'], ['#8D5A2B', '갈색'], ['#5F3DC4', '보라']];
  const COLS = [['d', '날짜'], ['t', '시각'], ['n', '이름'], ['fee', '참가비'], ['gtd', 'GTD'], ['chip', '시작 칩'], ['reg', '참가 마감'], ['장소', '장소'], ['', '안 씀']];
  const HEAD = ['날짜', '시작', '대회 이름', '참가비', 'GTD', '시작 칩', '참가 마감', '장소'].join('\t');
  const MAIL = 'battalions5533@gmail.com';



  const NET = () => { const n = OH.BLOCKS.hostnet; return n && n.seat() ? n : null; };
  const mk = () => NET() ? NET().newId('e') : uid();
  let MIX = false;


  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const arr = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
  let X = load();
  function load() {
    const o = OH.store.obj('host');
    const x = { who: typeof o.who === 'string' ? o.who : '', co: obj(o.co), ev: obj(o.ev), view: typeof o.view === 'string' ? o.view : 'home', step: +o.step || 1,
      dr: obj(o.dr), eid: o.eid || '', rid: o.rid || '', day: o.day || '', draft: o.draft && typeof o.draft === 'object' ? o.draft : null, last: o.last || null, bin: o.bin || null };
    Object.keys(x.ev).forEach(k => { x.ev[k] = arr(x.ev[k]).filter(e => e.id).map(fixEv); });
    if (x.draft) x.draft = fixEv(x.draft);
    Object.keys(x.dr).forEach(k => { if (x.dr[k]) x.dr[k] = fixEv(x.dr[k]); });
    return x;
  }
  function fixEv(e) { e.rows = arr(e.rows).filter(r => r.id); e.sat = arr(e.sat); e.res = obj(e.res); e.paste = obj(e.paste); return e; }
  let MINE = {}, msg = '', bad = '', ask = '', q = '', one = null, copyText = '', nth = 30, fx = null, tm = null;
  const save = () => { if (!OH.store.set('host', X)) bad = '저장하지 못했습니다. 이 기기의 저장 공간을 확인해 주세요.'; sync(); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const myEvs = () => X.ev[X.who] || (X.ev[X.who] = []);
  const ev = () => myEvs().find(e => e.id === X.eid) || null;
  const myCo = () => obj(X.co[X.who]);
  const coName = w => (X.co[w] && X.co[w].name) || w;


  const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && H.iso(H.dOf(s)) === s;
  const dayNo = s => Math.round(Date.parse(s + 'T00:00:00Z') / 864e5);
  function lag(tz, day) {
    try {
      const at = Date.parse((isDate(day) ? day : OH.TODAY) + 'T12:00:00Z'), p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: tz || 'Asia/Seoul', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(at)).forEach(x => p[x.type] = +x.value);
      return 540 - Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - at) / 6e4);
    } catch (e) { return 0; }
  }
  const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const addMin = (t, n) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return hm(((h * 60 + m + n) % 1440 + 1440) % 1440); };
  function kst(e, r, t) {
    const d = lag(e.tz, r.d); if (!t || !d) return '';
    const [h, m] = t.split(':').map(Number), all = h * 60 + m + d;
    return (all >= 1440 ? '다음 날 ' : all < 0 ? '전 날 ' : '') + hm((all % 1440 + 1440) % 1440);
  }
  const num = v => { v = String(v || '').trim(); return /^\d[\d,]*$/.test(v) ? v.replace(/,/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',') : v; };

  const krw = v => { const m = /^(?:(\d+(?:\.\d+)?)\s*억)?\s*(?:([\d,]+(?:\.\d+)?)\s*만)?\s*([\d,]+)?\s*(?:원)?$/.exec(v);
    if (!m || !(m[1] || m[2] || m[3])) return null; const n = x => +String(x || 0).replace(/,/g, ''); return Math.round(n(m[1]) * 1e8 + n(m[2]) * 1e4 + n(m[3])); };
  const abroad = e => !!e.tz && e.tz !== 'Asia/Seoul';

  const eok = n => { if (n < 1e8 || n % 1e4) return H.wonText(n); const a = Math.floor(n / 1e8), m = (n - a * 1e8) / 1e4; return a.toLocaleString('ko-KR') + '억' + (m ? ' ' + m.toLocaleString('ko-KR') + '만' : '') + ' 원'; };
  const money = (v, unit, far) => {
    v = String(v || '').trim(); if (!unit) return v;
    if (unit === '원' && !far) { const k = krw(v.replace(/\s*GTD$/i, '')); return k == null ? v : eok(k); }
    if (!/^\d[\d,]*$/.test(v)) return v;
    const n = v.replace(/,/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ','); return unit === '원' ? n + '원' : n + '\u00a0' + unit;
  };


  const shift = (t, n) => { if (!t) return ''; const [h, m] = t.split(':').map(Number), all = h * 60 + m + n; return all >= 1440 ? '다음 날 ' : all < 0 ? '전 날 ' : ''; };
  const lateText = r => r.late > 0 ? `${r.late}분 늦어짐` : r.late < 0 ? `${-r.late}분 당김` : '';
  const stText = v => v === '마감함' ?  NET() ? '레지 마감' :  '참가 마감' :  v === '좌석마감함' ? '좌석 마감' :  v;

  const was = r => { const t = r.t0 || r.t; return !r.cancel && t && addMin(r.t, r.late || 0) !== t ? t : ''; };
  const keepFirst = (r, t) => { if (r.t && t !== r.t && !r.t0) r.t0 = r.t; };
  function rowName(r) {
    const tail = r.cancel ? ['취소'] : [lateText(r), stText(r.st)].filter(x => x);
    return r.n + (tail.length ? ' (' + tail.join(' · ') + ')' : '');
  }
  function rowExtra(e, r) {
    const k = kst(e, r, addMin(r.t, r.late || 0));
    return [was(r) ? `처음 ${was(r)} · 바뀜` : '', k ? `한국 ${k}` : '', r.chip ? `칩 ${num(r.chip)}` : '', r.reg ? `참가 마감 ${r.reg}` : ''].filter(x => x);
  }
  const origOf = e => e.src ? ORIG.find(h => h.이름 === e.src && h.기간.시작 === e.srcKey) : null;
  function hostObj(e, name) {
    const g = lag(e.tz, e.start), far = abroad(e), orig = origOf(e);
    const 일정 = e.rows.map(r => {
      const o = Object.assign({}, r.o, { 날짜: r.d, 시작: addMin(r.t, r.late || 0), 이름: rowName(r), 참가비: money(r.fee, e.unit, far), 보장: money(r.gtd, e.unit, far), 본대회: !!r.main });
      if ((r.장소 || '') !== (o.장소 || '')) { delete o.펍; if (r.장소) o.장소 = r.장소; else delete o.장소; }
      return o;
    });
    if (orig) return Object.assign({}, orig, { 장소: e.place, 기간: { 시작: e.start, 끝: e.end }, 일정 });
    const o = { 이름: name, 장소: e.place, 지역: far ? '해외' : '', 기간: { 시작: e.start, 끝: e.end }, 일정 };
    if (!e.place) o.장소말 = e.rows.every(r => r.장소 === e.rows[0].장소) ? e.rows[0].장소 : '줄마다 장소 다름';
    if (g) o.시차분 = g;
    return o;
  }
  const showName = (w, e) => coName(w) + ' · ' + e.name;
  const groupName = (w, e) => origOf(e) ? e.src : showName(w, e);
  function sync() {
    if (!OH.ON('host')) return;
    const used = new Set(ORIG.map(h => h.이름)), add = [], swap = new Map(); MINE = {};
     if (NET()) return;
    Object.keys(X.ev).filter( w => NAMES.includes(w) ).forEach(w => X.ev[w].forEach(e => {
      if (!e.up || !e.rows.length) return;
      const orig = origOf(e);
      if (orig) { swap.set(orig, hostObj(e, orig.이름)); MINE[orig.이름] = e; return; }
      let n = showName(w, e); while (used.has(n)) n += ' ';
      used.add(n); add.push(hostObj(e, n)); MINE[n] = e;
    }));
     if (add.length || swap.size) { D.대회사일정 = ORIG.map(h => swap.get(h) || h).concat(add); MIX = true; } else if (MIX) { D.대회사일정 = ORIG; MIX = false; }
  }

  function zoneOf(h) {
    if (!h.시차분) return 'Asia/Seoul';
    const same = ZONES.filter(z => lag(z[0], h.기간.시작) === h.시차분), near = same.find(z => z[1].split(/[(·)]/).some(w => w && String(h.장소 || '').includes(w)));
    return (near || same[0] || ZONES[0])[0];
  }
  const mineOrig = () => ORIG.filter(h => h.이름 ===  (NET() ? NET().seat().name : X.who)  && h.일정.length);
  const takenOf = h => myEvs().find(e => e.src === h.이름 && e.srcKey === h.기간.시작);
  function fromOrig(h) {
    return { id:  mk() , src: h.이름, srcKey: h.기간.시작, name: h.이름 + ' 일정', start: h.기간.시작, end: h.기간.끝, place: h.장소 || '', tz: zoneOf(h), unit: h.시차분 || h.지역 === '해외' ? '' : myCo().unit || '원', up: true, sat: [], res: {}, paste: {},
      rows: h.일정.filter(r => r && r.날짜 && r.이름).map(r => ({ id: uid(), d: r.날짜, t: r.시작 || '', n: r.이름, fee: r.참가비 || '', gtd: r.보장 || '', chip: '', reg: r.레지마감 || '', 장소: r.장소 || '', main: !!r.본대회, st: '', late: 0, cancel: false, ent: 0, o: r })) };
  }

  function extraBlock(e) {
    const rows = e.rows.slice().sort(byWhen), of = id => rows.find(r => r.id === id);
    const sats = e.sat.map(s => ({ s, r: of(s.rid), names: s.pubs.map(pubName).filter(x => x) })).filter(x => x.r && x.names.length);
    const res = rows.map(r => ({ r, l: arr(e.res[r.id]).map((v, i) => ({ v, i })).filter(x => x.v.nick || x.v.prize) })).filter(x => x.l.length);
    return (sats.length ? `<div class="sub hs-cust"><b>새틀 펍</b> (대회사 안내)${sats.slice(0, 30).map(x => `<div>${md(x.r.d)} ${esc(x.r.n)} 새틀 — ${esc(x.names.join(', '))}${x.s.gtd ? ` · GTD ${esc(gtdOnly(x.s.gtd, e.unit, abroad(e)))}` : ''}</div>`).join('')}</div>` : '')
      + (res.length ? `<div class="sub hs-cust"><b>결과</b> (대회사가 넣은 것)${res.slice(0, 30).map(x => `<div>${md(x.r.d)} ${esc(x.r.n)}<br>${x.l.map(({ v, i }) => `${i + 1}위 ${esc(v.nick || '닉네임 안 적음')}${v.prize ? ' · ' + esc(money(v.prize, e.unit, abroad(e))) : ''}`).join(' / ')}</div>`).join('')}</div>` : '');
  }

  const nw = t => t.length <= 30 ? `<span class="hs-nw">${esc(t)}</span>` : esc(t);
  function decorate() {
    document.body.classList.toggle('hs-on', OH.S.tab === 'host');
    document.querySelectorAll('#list .hhead[data-horg]').forEach(head => {
      const inPv = !!head.closest('.hs-pv'), name = head.dataset.horg, e = inPv ? X.draft : MINE[name]; if (!e) return;
      const wk = head.closest('.mw-in'), day = inPv ? X.day : wk ? wk.previousElementSibling.dataset.d : OH.S.tab === 'cal' ? OH.S.day : OH.TODAY;
      const rows = e.rows.filter(r => r.d === day && r.n).map(r => ({ r, 시작: addMin(r.t, r.late || 0) })).sort((a, b) => (H.startMin(a) ?? 9999) - (H.startMin(b) ?? 9999));
      const small = head.querySelector('small');
      if (small && rows.length) {
        const live = rows.filter(x => !x.r.cancel), 시차분 = lag(e.tz, day);
        const next = live.find(x => H.startMin(x) != null && !H.started({ 날짜: day, 시작: x.시작, 시차분 }));
        const when = next ? (day === OH.TODAY ? '다음 ' : '첫 ') + '시작 ' + shift(next.r.t, next.r.late || 0) + next.시작 : !live.length ? '모두 취소' : live.some(x => H.startMin(x) != null) ? '모두 시작함' : '시작 시간 미정';
        small.textContent = `일정 ${rows.length}개 · ${when}`;
      }
      const body = head.parentElement.querySelector('.hbody'); if (!body) return;
      body.querySelectorAll('.note').forEach(n => n.childNodes.forEach(c => { if (c.nodeType === 3) c.textContent = c.textContent.replace('레지 마감', '참가 마감'); }));
      body.querySelectorAll('.hrow').forEach((el, i) => {
        const x = rows[i], box = el.children[1]; if (!x || !box || box.querySelector('.hs-x')) return;
        const title = box.firstElementChild, sub = box.querySelector('.sub'), day2 = shift(x.r.t, x.r.late || 0);
        title.className = 'hs-clamp'; title.dataset.b = 'host.full'; title.setAttribute('role', 'button'); title.tabIndex = 0;
        if (x.r.cancel) title.textContent = x.r.n;
        if (day2) el.firstElementChild.innerHTML = `<span class="hs-day">${day2.trim()}</span>${x.시작}`;
        if (sub) sub.innerHTML = sub.textContent.split(' · ').map(nw).join(' · ');
        const extra = rowExtra(e, x.r); if (x.r.장소 && !box.textContent.includes(x.r.장소)) extra.unshift(`장소 ${x.r.장소}`);
        box.insertAdjacentHTML('beforeend', `<div class="sub hs-x">${extra.map(nw).join(' · ')}</div>`);
        const tags = (x.r.cancel ? '<span class="tag off">취소</span> ' : '') + (x.r.main ? '<span class="tag ga">메인</span>' : '');
        if (tags) box.insertAdjacentHTML('afterbegin', `<div class="hs-tags">${tags}</div>`);
      });
      const more = !inPv && !body.querySelector('.hs-cust') && extraBlock(e), note = body.querySelector('.note');
      if (more) note ? note.insertAdjacentHTML('beforebegin', more) : body.insertAdjacentHTML('beforeend', more);
    });
  }
  function preview(e) {
    const days = [...new Set(e.rows.map(r => r.d))].sort(); if (!days.length) return '';
    if (!days.includes(X.day)) X.day = days.find(d => d >= OH.TODAY) || days[0];
    const keep = D.대회사일정; let html = '';
    try { D.대회사일정 = [hostObj(e, groupName(X.who, e))]; html = H.hostBlock(X.day); } finally { D.대회사일정 = keep; }
    return `<div class="hs-days">${days.slice(0, 30).map(d => btn('day', md(d), d === X.day ? 'main' : '', d)).join('')}</div>
      <div class="hs-pv">${html || '<div class="st dim">지난 날짜는 손님 화면에 보이지 않습니다.</div>'}</div>`;
  }


  function cells(text) {
    const s = String(text || '').replace(/\r\n?/g, '\n'), out = []; let row = [], c = '', i = 0;
    while (i < s.length) {
      if (s[i] === '"' && !c) { const m = /^"((?:[^"]|"")*)"(?=\t|\n|$)/.exec(s.slice(i)); if (m) { c = m[1].replace(/""/g, '"'); i += m[0].length; continue; } }
      if (s[i] === '\t') { row.push(c); c = ''; } else if (s[i] === '\n') { row.push(c); out.push(row); row = []; c = ''; } else c += s[i];
      i++;
    }
    row.push(c); out.push(row);
    return out.map((r, i) => { const c = r.map(x => x.replace(/\s+/g, ' ').trim()); c.ln = i + 1; return c; }).filter(r => r.some(x => x));
  }
  function readDate(v, a, b) {
    v = String(v || '').replace(/\s*[([]\s*[월화수목금토일](요일)?\s*[)\]]\s*/g, '').replace(/[월화수목금토일]요일/, '').trim().replace(/\.$/, '');
    let y, m, d, x;
    if ((x = /^(\d{4}|\d\d)\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*일?$/.exec(v))) { y = +x[1]; if (y < 100) y += 2000; m = +x[2]; d = +x[3]; }
    else if ((x = /^(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})$/.exec(v))) { m = +x[1]; d = +x[2]; y = +x[3]; }
    else if ((x = /^(\d{1,2})\s*(?:[/.-]|월)\s*(\d{1,2})\s*일?$/.exec(v))) { m = +x[1]; d = +x[2]; }
    else return null;
    const mk = yy => { const s = yy + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); return isDate(s) ? s : null; };
    if (y) return mk(y);
    if (isDate(a) && isDate(b)) for (let yy = +a.slice(0, 4); yy <= +b.slice(0, 4); yy++) { const s = mk(yy); if (s && s >= a && s <= b) return s; }
    return mk(+(a || OH.TODAY).slice(0, 4));
  }
  function readTime(v) {
    const x = /^(오전|오후|AM|PM)?\s*(\d{1,2})\s*(?::\s*(\d\d)(?::\d\d)?|시(?:\s*(\d{1,2})\s*분)?)?\s*(AM|PM)?$/i.exec(String(v || '').trim());
    if (!x || !(x[3] != null || /시/.test(v) || x[1] || x[5])) return null;
    let h = +x[2]; const m = +(x[3] || x[4] || 0), ap = (x[1] || x[5] || '').toUpperCase();
    if (ap) { if (h > 12) return null; h = h % 12 + (ap === 'PM' || ap === '오후' ? 12 : 0); }
    return h < 24 && m < 60 ? String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') : null;
  }
  const HEADS = [['장소', /장소|venue|place/i], ['d', /^(날짜|일자|date)/i], ['reg', /마감|reg|close/i], ['t', /^(시작\s*시[각간]?|시작|시각|시간|time|start)$/i], ['n', /이름|대회명|이벤트|종목|^event|^name|title/i], ['fee', /참가비|바이인|buy|fee/i], ['gtd', /gtd|prize|총상금|상금/i], ['chip', /칩|chip|stack/i]];
  const headOf = c => { const x = HEADS.find(([, re]) => re.test(c)); return x ? x[0] : ''; };
  function guess(rows) {
    const n = Math.max(...rows.map(r => r.length)), map = Array(n).fill(''), first = rows[0];
    const head = first.filter(c => c && !/\d/.test(c) && headOf(c)).length >= 2;
    if (head) { first.forEach((c, i) => { const k = headOf(c); if (k && !map.includes(k)) map[i] = k; }); return { map, head }; }
    const col = i => rows.map(r => r[i] || '').filter(x => x);
    const most = (i, f) => { const c = col(i); return c.length && c.filter(f).length * 2 > c.length; };
    const take = (k, f) => { for (let i = 0; i < n; i++) if (!map[i] && !map.includes(k) && most(i, f)) { map[i] = k; return; } };
    take('d', v => readDate(v));
    take('t', v => readTime(v));
    take('reg', v => /레벨|level|^lv|마감/i.test(v) || readTime(v));
    take('gtd', v => /gtd/i.test(v));
    take('fee', v => /ticket|티켓|free|무료|\+/i.test(v));
    take('chip', v => /칩|chip/i.test(v));
    let best = -1, len = 0;
    for (let i = 0; i < n; i++) { if (map[i]) continue; const c = col(i).filter(v => /[A-Za-z가-힣]/.test(v)); const avg = c.join('').length / (rows.length || 1); if (avg > len) { len = avg; best = i; } }
    if (best >= 0) map[best] = 'n';
    for (const k of ['fee', 'gtd', 'chip']) take(k, v => /^[^A-Za-z가-힣]*\d[\d,. ]*(만|억|원|[KMB])?(\s*[A-Z]{3})?(\s*\(.*\))?$/i.test(v));
    return { map, head };
  }

  function loose(rows) {
    if (!rows.length || rows.some(c => c.length > 1)) return null;
    const out = rows.map(c => {
      let s = String(c[0] || '').trim(), x = /^((?:\d{2,4}\s*[-./년]\s*)?\d{1,2}\s*(?:[/.-]|월)\s*\d{1,2}\s*일?)(?:\s*\([월화수목금토일]\))?(?=\s|$|,)/.exec(s), r;
      if (!x) r = c.slice();
      else {
        const d = x[1]; s = s.slice(x[0].length); let t = '', fee = '', gtd = '';
        const cut = re => { const m = re.exec(s); if (!m) return ''; s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); return m[1].trim(); };
        t = cut(/((?:(?:오전|오후)\s*)?(?:\d{1,2}:\d\d|\d{1,2}\s*시(?:\s*\d{1,2}\s*분)?))/);
        gtd = cut(/GTD\s*:?\s*([\d,.]+\s*(?:억|천만|백만|만)?\s*원?)/i) || cut(/([\d,.]+\s*(?:억|천만|백만|만)?\s*원?)\s*GTD/i);
        fee = cut(/(?:바이인|참가비|buy-?in)\s*:?\s*([\d,.]+\s*(?:만)?\s*원?)/i);
        r = [d, t, s.replace(/[\s,·|/]+/g, ' ').trim(), fee, gtd];
      }
      r.ln = c.ln; return r;
    });
    if (!out.some(r => r.length > 1)) return null;
    const head = ['날짜', '시작', '대회 이름', '참가비', 'GTD']; head.ln = 0; return [head].concat(out);
  }
  function parse(e) {
    let rows = cells(e.paste.text); if (!rows.length) return null;
    rows = loose(rows) || rows;
    const g = guess(rows), map = g.map.map((k, i) => e.paste.map && e.paste.map[i] != null ? e.paste.map[i] : k), good = [], no = [];
    rows.slice(g.head ? 1 : 0).forEach(c => {
      const r = {}; map.forEach((k, i) => { if (k) r[k] = c[i] || ''; });
      const why = check(r, e);
      if (why.length) no.push({ cells: c, ln: c.ln, why: c.length < 2 ? ['날짜부터 적어 주시거나 [한 줄씩 넣기]를 눌러 주세요'] : why }); else good.push(r);
    });
    return { map, head: g.head ? rows[0] : null, good, no, sample: rows.slice(g.head ? 1 : 0, (g.head ? 1 : 0) + 2), total: good.length + no.length };
  }
  function check(r, e) {
    const why = [], d = readDate(r.d, e.start, e.end);
    if (!r.d) why.push('날짜가 비었습니다'); else if (!d) why.push(`날짜를 못 읽었습니다: ${r.d}`); else if (d < e.start || d > e.end) why.push(`대회 기간 밖 날짜입니다: ${r.d}`); else r.d = d;
    if (r.t) { const t = readTime(r.t); if (t) r.t = t; else why.push(`시각을 못 읽었습니다: ${r.t}`); } else r.t = '';
    if (!r.n) why.push('대회 이름이 비었습니다'); else r.n = r.n.slice(0, 120);
    ['fee', 'gtd', 'chip', 'reg', '장소'].forEach(k => r[k] = String(r[k] || '').trim().slice(0, 60));
    return why;
  }
  const newRow = r => ({ id: uid(), d: r.d, t: r.t, n: r.n, fee: r.fee, gtd: r.gtd, chip: r.chip, reg: r.reg, 장소: r.장소 || '', st: '', late: 0, cancel: false, ent: 0, main: false });
  const byWhen = (a, b) => (a.d + (a.t || '99')).localeCompare(b.d + (b.t || '99'));


  function btn(a, label, cls, id, extra) { return `<button class="${cls || ''}" data-b="host.${a}" data-id="${esc(id == null ? '' : id)}" ${extra || ''}>${label}</button>`; }
  const field = (label, f, val, type, extra) => `<label class="hs-l">${label}<input type="${type || 'text'}" data-f="${f}" value="${esc(val || '')}" ${type === 'date' ? '' : 'maxlength="120" autocomplete="off"'} ${extra || ''}></label>`;
  const select = (label, f, opts, val, extra) => `<label class="hs-l">${label}<select data-f="${f}" ${extra || ''}>${opts.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const back = (to, label) => btn('nav', '‹ ' + (label || '처음으로'), '', to);
  const askBox = (key, text, yes, a, id) => ask === key ? `<div class="box hs-ask" role="alert"><b>${text}</b><div class="hs-2">${btn(a, yes, 'main', id, 'data-yes="1"')}${btn('no', '아니요')}</div></div>` : '';
  const when = (e, r) => { const k = kst(e, r, r.t); return `${md(r.d)} ${r.t ? (k ? '현지 ' : '') + r.t : '시각 미정'}${k ? ` · 한국 ${k}` : ''}`; };
  const span = e => e.start === e.end ? md(e.start) : md(e.start) + '~' + md(e.end);
  const gtdOnly = (v, unit, far) => money(v, unit, far).replace(/\s*GTD\b/i, '');

  const easy = v => { v = String(v || ''); let m;
    if ((m = /^(\d+(?:\.\d+)?)\s*([KMB])\s*KRW(?![A-Za-z])/i.exec(v))) return eok(Math.round(+m[1] * { k: 1e3, m: 1e6, b: 1e9 }[m[2].toLowerCase()]));
    if ((m = /^(\d+)\s*\(TICKETS?\)$/i.exec(v))) return `티켓 ${m[1]}장`;
    return ''; };
  const said = v => easy(v) ? `${v} (${easy(v)})` : v;

  const tipText = v => { const t = easy(v); return t ? `쉬운 풀이: ${/^\s*\d+(?:\.\d+)?\s*(?:[KMB]\s*KRW|\(TICKETS?\))/i.exec(v)[0].trim()} = ${t}` : ''; };
  const tip = (f, v) => `<div class="sub hs-tip" data-tip="${f}">${esc(tipText(v))}</div>`;
  const info = (e, r) => [r.main ? '메인' : '', when(e, r), r.fee ? `참가비 ${said(money(r.fee, e.unit, abroad(e)))}` : '', r.gtd ? `GTD ${said(gtdOnly(r.gtd, e.unit, abroad(e)))}` : '', r.chip ? `칩 ${num(r.chip)}` : '', r.reg ? `참가 마감 ${r.reg}` : '', r.장소 ? `장소 ${r.장소}` : ''].filter(x => x).map(nw).join(' · ');
  const rowLine = (e, r) => `<b class="hs-clamp" data-b="host.full" role="button" tabindex="0">${esc(r.n)}</b><small>${info(e, r)}</small>`;
  const moreBtn = n => n > nth ? btn('more', `더 보기 (${n - nth}개 남음)`, 'hs-w') : '';
  const help = `<div class="note">막히거나 틀린 곳이 있으면 <a class="hs-a" href="mailto:${MAIL}?subject=${encodeURIComponent('대회사 화면 문의')}">${MAIL}</a> 로 메일 주세요.</div>`;

  const V = {};
  V.door = () => `<div class="box" data-form="host"><b class="hs-t">대회사 고르기</b><p>대회사 화면을 미리 보는 곳입니다. 일정이 올라 있는 대회사 이름을 고르면 됩니다.</p>
      ${NAMES.length ? select('대회사', 'pick', NAMES.map(n => [n, coName(n)]), X.pick || NAMES[0]) + btn('in', '들어가기', 'main hs-w') : '<p>지금 올라 있는 대회사가 없습니다.</p>'}</div>
    ${OH.ON('hpic') ? btn('pic', '포스터 한 장 올려 자리별 모습 보기', 'main hs-w') : ''}${btn('nav', '우리 회사가 목록에 없어요', 'hs-w', 'info')}${help}`;
  V.info = () => `${back(X.who ? 'home' : 'door')}<h2>이렇게 됩니다</h2><p class="sub">아래 네 가지는 정식 오픈 때 됩니다. 지금은 적는 칸이 없습니다.</p>
    ${[['대회사 등록 신청', ['회사 이름과 여는 곳을 알려 주십니다.', '공식 주소로 우리 회사 사람인지 확인합니다.', '확인 전에는 손님 화면이 바뀌지 않습니다.']],
    ['확인과 승인', ['오버레이 사냥꾼이 확인합니다.', '결과는 ‘확인 전 · 승인 · 거절’ 가운데 하나로 보입니다.']],
    ['직원 나눠 쓰기', ['관리자: 직원과 회사 정보', '일정 담당: 대회 등록과 결과', '현장 담당: 대회 중 고치기만', '관리자가 한 명이면 넘기고 나서 빠질 수 있습니다.']],
    ['보고서', ['일정을 펼친 수, 길찾기를 누른 수, 새틀을 본 수를 날짜별로 봅니다.', '지금은 아직 세지 않습니다.']]].map(([t, l]) => `<div class="box"><b>${t}</b><ul class="hs-ul">${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}${help}`;
  V.co = () => {
    const c = myCo(), u = UNITS.includes(c.unit) ? c.unit : c.unit ? '직접 입력' : '원', us = X.cof || { name: c.name || X.who, place: c.place || '', tz: c.tz || 'Asia/Seoul', unit: u, unitX: u === '직접 입력' ? c.unit || '' : '', color: c.color || COLORS[0][0] };
    X.cof = us;
    return `${c.name ? back('home') : ''}<div class="box" data-form="host"><b class="hs-t">${ NET() ? '새 대회 기본값' :  '우리 회사'}</b><p>${ NET() ? '새 대회를 만들 때 미리 채워 드립니다.' :  '손님에게 보여도 되는 것만 적습니다.'}</p>
      ${ NET() ? '' :  field('대회사 이름', 'co.name', us.name)}${field('자주 여는 곳', 'co.place', us.place)}${select('시간대', 'co.tz', ZONES, us.tz)}${select('돈 단위', 'co.unit', UNITS.map(x => [x, x]), us.unit)}${us.unit === '직접 입력' ? field('돈 단위 직접 적기', 'co.unitX', us.unitX) : ''}
      <div class="hs-l">색<div class="hs-col">${COLORS.map(([v, t]) => btn('color', `<i style="background:${v}"></i>${t}${us.color === v ? ' ✓' : ''}`, us.color === v ? 'sel' : '', v, `aria-pressed="${us.color === v}"`)).join('')}</div></div>
      ${btn('cosave', '저장', 'main hs-w')}</div>`;
  };
  const ended = e => e.end < OH.TODAY;
  const evItem = e => btn('open', `<b>${esc(e.name)}</b><small>${span(e)} · ${e.rows.length}줄 · ${ended(e) ? '끝남' : e.up ? '올림' : '올리기 전'}</small>`, 'hs-item', e.id);
  V.home = () => {
     if (NET()) return NET().home(KIT());
    const c = myCo(), es = myEvs().slice().sort((a, b) => b.start.localeCompare(a.start)), now = es.filter(e => !ended(e)), old = es.filter(ended);
    const orig = mineOrig().filter(h => !takenOf(h));
    const origItem = h => btn('take', `<b>${esc(h.이름)} 일정</b><small>${span({ start: h.기간.시작, end: h.기간.끝 })} · ${h.일정.length}줄 · ${h.기간.끝 < OH.TODAY ? '끝남' : '올라 있음'}</small>`, 'hs-item', h.기간.시작);
    const list = now.slice(0, nth).map(evItem).join('') + orig.filter(h => h.기간.끝 >= OH.TODAY).map(origItem).join('') + moreBtn(now.length);
    const past = old.slice(0, nth).map(evItem).join('') + orig.filter(h => h.기간.끝 < OH.TODAY).map(origItem).join('');
    return `<div class="hs-head" style="border-color:${esc(c.color || COLORS[0][0])}"><b>${esc(coName(X.who))}</b><small>${esc(c.place || '자주 여는 곳을 아직 안 적었습니다')}</small></div>
      ${X.draft ? btn('nav', '쓰던 대회 이어 쓰기', 'main hs-w', 'new') + btn('new', '버리고 새 대회 만들기', 'hs-w') + askBox('new', '쓰던 것을 버리고 새로 만들까요?', '버리고 새로', 'new') : btn('new', '+ 새 대회 만들기', 'main hs-w')}
      ${OH.ON('hpic') ? btn('pic', '포스터 한 장 올려 자리별 모습 보기', 'main hs-w') : ''}
      <h2>우리 대회</h2>${list || '<div class="st dim">아직 만든 대회가 없습니다. 위의 ‘새 대회 만들기’를 눌러 주세요.</div>'}
      ${past ? '<h2>지난 대회</h2>' + past : ''}
      <div class="hs-2 hs-gap">${btn('nav', '우리 회사 고치기', '', 'co')}${btn('nav', '이렇게 됩니다', '', 'info')}${btn('nav', '사람 바뀜 · 그만두기', '', 'quit')}${btn('out', '나가기')}</div>${help}`;
  };
  V.ev = () => {
    const e = ev(); if (!e) return V.home();
     if (NET()) return evNet(e, NET());
    const o = !!origOf(e), over = ended(e), days = [...new Set(e.rows.map(r => r.d))].sort();
    const day = days.includes(X.day) ? X.day : days.find(d => d >= OH.TODAY) || days[days.length - 1], rows = e.rows.filter(r => r.d === day).sort(byWhen);
    return `${back('home')}<h2 class="hs-h">${esc(e.name)}</h2><p class="sub">${span(e)} · ${esc(e.place || '장소 확인 필요')} · ${e.rows.length}줄 · ${over ? '끝남' : e.up ? '올림(이 폰의 손님 화면에 보임)' : '올리기 전'}</p>
      ${over ? btn('nav', '결과', 'main hs-w hs-big', 'res') : e.up ? btn('nav', '대회 중', 'main hs-w hs-big', 'live') : btn('edit', '이어서 올리기', 'main hs-w hs-big')}
      ${e.rows.length ? btn('nav', '보낼 글 만들기 (일정표 · 바뀐 것)', 'hs-w', 'txt') : ''}
      <div class="hs-2 hs-gap">${btn('nav', '새틀 펍', '', 'sat')}${over ? '' : btn('nav', '결과', '', 'res')}${btn('edit', '대회 고치기')}${btn('nav', '다음 대회로 복사', '', 'copy')}</div>
      ${askBox('edit', '쓰던 다른 대회가 있습니다. 버리고 이 대회를 고칠까요?', '버리고 고치기', 'edit')}
      ${rows.length ? `<h2>일정 줄 — 누르면 고칩니다</h2><div class="hs-days">${days.slice(0, 30).map(d => btn('day', md(d), d === day ? 'main' : '', d)).join('')}</div>
        ${rows.slice(0, nth).map(r => btn('fix', `<b class="hs-clamp">${esc(r.n)}</b><small>${info(e, r)}${r.cancel ? ' · 취소' : ''}</small>`, 'hs-item', r.id)).join('')}${moreBtn(rows.length)}` : ''}
      ${e.up ? btn('down', o ? '고친 것 빼고 원래 일정 보이기' : '손님 화면에서 내리기', 'hs-w') + askBox('down', o ? '손님 화면에 원래 일정이 보입니다. 고친 것은 남습니다. 바꿀까요?' : '손님 화면에서 내릴까요? 적은 것은 남습니다.', o ? '원래대로' : '내리기', 'down') : ''}
      ${btn('del', o ? '고친 것 버리기' : '이 대회 지우기', 'hs-w')}${askBox('del', o ? '고친 것을 버릴까요? 원래 일정은 그대로 남습니다.' : `‘${esc(e.name)}’ 대회를 지울까요?`, o ? '버리기' : '지우기', 'del')}`;
  };

  const KIT = () => ({ X, ended, span, help, askBox, orig: mineOrig });
  let opened = false;
  const LEAVE = () => btn('nav', '처음으로<small> · 쓰던 것은 남습니다</small>', 'hs-w hs-gap', 'home');
  V.start = () => NET() ? NET().starts(KIT()) : V.home();
  V.today = () => NET() ? NET().todays(KIT()) : V.home();
  function evNet(e, net) {
    const may = net.can('post') && net.has('event'), over = ended(e), days = [...new Set(e.rows.map(r => r.d))].sort();
    const day = days.includes(X.day) ? X.day : days.find(d => d >= OH.TODAY) || days[days.length - 1], rows = e.rows.filter(r => r.d === day).sort(byWhen);
    return `${back('home')}<h2 class="hs-h">${esc(e.name)}</h2><p class="sub">${span(e)} · ${esc(e.place || '장소 확인 필요')} · ${e.rows.length}줄${over ? ' · 끝남' : ''}</p>${net.stBox(e.id)}
      ${may && !over ? btn('edit', '대회 고치기', 'main hs-w hs-big') : ''}${askBox('edit', '쓰던 다른 대회가 있습니다. 버리고 이 대회를 고칠까요?', '버리고 고치기', 'edit')}
      ${!over && net.has('now') ? btn('nav', '대회 중', 'hs-w hs-big', 'live') : ''}
      <div class="hs-2 hs-gap">${may ? btn('nav', '베껴서 새로', '', 'copy') : ''}${e.rows.length ? btn('nav', '알림 글 만들기', '', 'txt') : ''}</div>
      ${rows.length ? `<h2>일정 줄${may && !over ? ' — 누르면 고칩니다' : ''}</h2><div class="hs-days">${days.slice(0, 30).map(d => btn('day', md(d), d === day ? 'main' : '', d)).join('')}</div>
        ${rows.slice(0, nth).map(r => { const t = `<b class="hs-clamp">${esc(r.n)}</b><small>${info(e, r)}${r.cancel ? ' · 취소' : ''}</small>`; return may && !over ? btn('fix', t, 'hs-item', r.id) : `<div class="box hs-row">${t}</div>`; }).join('')}${moreBtn(rows.length)}` : ''}
      ${may && !over ? btn('del', '이 대회 내리기', 'hs-w hs-gap') + askBox('del', `‘${esc(e.name)}’ 일정 ${e.rows.length}줄이 손님 화면에서 모두 내려갑니다. 내릴까요?`, '내리기', 'del') : ''}`;
  }

  const clock = ms => { const d = new Date(ms); return `${d.getHours()}시 ${d.getMinutes()}분`; };
  const chLine = r => r.at ? `바뀜 ${clock(r.at)}${r.t ? ` · 시작 ${shift(r.t, r.late || 0)}${addMin(r.t, r.late || 0)}` : ''}${was(r) ? ` (처음 ${was(r)})` : ''}` : '';
  function liveNet(e, r) {
    const now = addMin(r.t, r.late || 0), lock = r.cancel ? 'disabled' : '', on = v => !r.cancel && !r.hold && r.st === v;
    const st = (v, t) => btn('st', t, on(v) ? 'main' : '', v, `aria-pressed="${on(v)}" ${lock}`);
    const pad = (k, t, v) => `<label class="hs-l">${t}</label><div class="hn-n">${btn('num', '−', '', k + ':-1', `aria-label="${t} 하나 빼기" ${lock}`)}<input data-f="num.${k}" type="number" inputmode="numeric" min="0" max="99999" aria-label="${t}" value="${v === '' || v == null ? '' : esc(v)}" ${lock}>${btn('num', '+', '', k + ':1', `aria-label="${t} 하나 더하기" ${lock}`)}</div>`;
    return `${btn('row', '‹ 대회 목록', '', '')}
      <div class="box hs-now"><b class="hs-t">${esc(r.n)}</b>${r.cancel ? '<b class="hs-off" role="status">취소된 대회</b>' : `<b role="status">${esc(state(r))}</b>`}<p>${md(r.d)} ${now ? shift(r.t, r.late || 0) + now : '시각 미정'}${kst(e, r, now) ? ` · 한국 ${kst(e, r, now)}` : ''}</p>${chLine(r) ? `<p class="sub">${esc(chLine(r))}</p>` : ''}</div>
      ${r.cancel ? btn('cancel', '취소 풀기', 'main hs-w hs-big hs-gap') : `<div class="hs-2">${st('시작함', '시작함')}${st('마감함', '레지 마감')}${st('좌석마감함', '좌석 마감')}${btn('hold', '연기', r.hold ? 'main' : '', '', `aria-pressed="${!!r.hold}"`)}</div>
      <div class="hs-2 hs-gap">${btn('late', '10분 늦어짐', '', 10)}${btn('late', '10분 당기기', '', -10)}</div>${btn('tm', '시작 시각 바꾸기', 'hs-w', '', `aria-expanded="${!!tm}"`)}
      ${tm ? `<div class="box" data-form="host">${field('시작 시각', 'tm.t', tm.t, 'time')}${btn('tmsave', '바꾼 시각 저장', 'main hs-w')}</div>` : ''}`}
      <div class="box" data-form="host">${pad('ent', '엔트리', r.ent || '')}${pad('left', '남은 인원', r.left)}${pad('lv', '레벨', r.lv || '')}</div>
      ${r.cancel ? '' : btn('cancel', '이 이벤트 취소', 'hs-w hs-gap')}${askBox('cancel', '손님에게 ‘취소’로 보입니다. 취소할까요?', '취소로 바꾸기', 'cancel')}
      ${X.last && X.last.eid === e.id && X.last.rid === r.id ? btn('undo', '방금 누른 것 되돌리기', 'hs-w') : ''}`;
  }


  const fixIn = () => X.fixIn === 'draft' ? X.draft : ev();
  V.fix = () => {
    const e = fixIn(), r = e && e.rows.find(x => x.id === X.rid); if (!r) return V.home();
    if (!fx || fx.id !== r.id) fx = { id: r.id, d: r.d, t: r.t, n: r.n, fee: r.fee, gtd: r.gtd, chip: r.chip, reg: r.reg, 장소: r.장소 || '', main: !!r.main };
    return `${btn('unfix', '‹ 돌아가기')}<h2 class="hs-h">이 줄 고치기</h2><div class="box" data-form="host">${field('날짜', 'fx.d', fx.d, 'date')}${field('시작 시각', 'fx.t', fx.t, 'time')}${field('대회 이름', 'fx.n', fx.n)}
      ${field(`참가비 (${/^[\d,.\s]*$/.test(fx.fee || '') ? esc(e.unit || '적힌 그대로') : '적힌 그대로'})`, 'fx.fee', fx.fee)}${tip('fx.fee', fx.fee)}${field('GTD', 'fx.gtd', fx.gtd)}${tip('fx.gtd', fx.gtd)}${field('시작 칩', 'fx.chip', fx.chip)}${field('참가 마감 — 레벨이나 시각', 'fx.reg', fx.reg)}${field('장소 (비우면 대회 장소)', 'fx.장소', fx.장소)}
      ${btn('fxmain', fx.main ? '메인 이벤트 표시 ✓' : '메인 이벤트로 표시', 'hs-w' + (fx.main ? ' sel' : ''), '', `aria-pressed="${!!fx.main}"`)}${btn('fxsave', '이 줄 저장', 'main hs-w')}</div>`;
  };


  const steps = () => `<div class="hs-steps">${['대회', '일정', '올리기'].map((t, i) => `<span class="${i + 1 === X.step ? 'on' : ''}">${i + 1}. ${t}</span>`).join('')}</div>`;
  V.new = () => {
    const e = X.draft; if (!e) return V.home();
    if (X.step === 1) return `${back('home')}${steps()}<div class="box" data-form="host">
      ${field('대회 이름', 'ev.name', e.name)}${field('시작 날짜', 'ev.start', e.start, 'date')}${field('끝 날짜', 'ev.end', e.end, 'date')}${field('장소 (줄마다 다르면 비워 두고 일정 줄에 적기)', 'ev.place', e.place)}${select('시간대', 'ev.tz', ZONES, e.tz)}
      ${btn('to2', '다음: 일정 넣기', 'main hs-w')}</div>`;
    if (X.step === 2) return step2(e)  + (NET() ? LEAVE() : '') ;
    const out = e.rows.filter(r => r.d < e.start || r.d > e.end).length;
    return `${btn('step', '‹ 일정 고치기', '', 2)}${steps()}<h2>손님에게 이렇게 보입니다</h2><p class="sub">${esc(e.name)} · ${span(e)} · 날짜를 눌러 하루씩 보세요.</p>${preview(e)}
      ${out ? `<div class="hs-bad" role="alert">대회 기간 밖 날짜가 ${out}줄 있습니다. 일정이나 기간을 고쳐 주세요.</div>` : btn('publish', '올리기', 'main hs-w hs-big')}<div class="note">${ NET() ? '올리신 뒤 확인이 필요하면 ‘확인 중’으로 보입니다. 확인이 끝나면 손님에게 보입니다.' :  '지금은 시험 화면이라 이 폰에서만 보입니다. 손님에게는 아직 안 보입니다.'}</div>${ NET() ? LEAVE() : '' }`;
  };
  function step2(e) {
    const how = e.how || 'paste', p = how === 'paste' && e.paste.text ? parse(e) : null, rows = e.rows.slice().sort(byWhen);
    const o = one || (one = { d: e.start, t: '', n: '', fee: '', gtd: '', chip: '', reg: '', 장소: '' });
    const paste = `<div class="box" data-form="host"><b>엑셀·구글시트에서 복사해 붙여넣기</b><p class="sub">칸: 날짜 · 시작 · 대회 이름 · 참가비 · GTD · 시작 칩 · 참가 마감 · 장소(선택). 순서가 달라도 됩니다.</p>
        <label class="hs-l">여기에 붙여넣기<textarea data-f="paste" rows="6" wrap="off">${esc(e.paste.text || '')}</textarea></label>
        <div class="hs-2">${btn('read', '읽기', 'main')}${btn('tpl', '빈 양식 복사')}</div>${copyText ? `<label class="hs-l">아래 글을 길게 눌러 복사해 시트 첫 칸에 붙여 주세요<textarea rows="2" readonly>${esc(copyText)}</textarea></label>` : ''}</div>`;
    const nos = p && p.no.length ? `<div class="hs-nos"><b>확인할 줄 ${p.no.length}개 — 넣지 않습니다</b>${p.no.slice(0, 30).map(x => `<div class="hs-bad"><b>${x.ln}번째 줄 · ${esc(x.why.join(', '))}</b><br>${esc(x.cells.join(' | ').slice(0, 200))}</div>`).join('')}${p.no.length > 30 ? `<p>확인할 줄이 ${p.no.length - 30}개 더 있습니다.</p>` : ''}</div>` : '';
    const got = p && e.paste.left ? `<div class="box" id="hs_got">${nos}<p>위 칸의 글을 고친 뒤 ‘읽기’를 눌러 주세요.</p></div>` : p ? `<div class="box" data-form="host" id="hs_got"><b class="hs-t" role="status">${p.head ? '제목 줄을 뺀 ' : ''}${p.total}줄 중 읽은 줄 ${p.good.length} · 확인할 줄 ${p.no.length}</b><p>칸마다 무엇인지 맞는지 보고, 틀리면 골라 주세요.${p.head ? '' : ' 숫자만 있는 칸은 순서로 짐작했으니 꼭 확인해 주세요.'}</p>
        ${nos}
        <p>칸 아래 값은 붙여 넣은 앞 두 줄입니다.</p>
        <div class="hs-map">${p.map.map((k, i) => `<div>${select(`${i + 1}번째 칸`, 'map', COLS, k, `data-i="${i}"`)}<small>${p.sample.map(r => esc((['fee', 'gtd', 'chip'].includes(k) ? num(r[i]) : r[i] || '(빈칸)').slice(0, 40) || '(빈칸)')).join('<br>')}</small></div>`).join('')}</div>
        ${p.good.length ? `<b>읽은 줄 ${p.good.length}개</b>` : ''}
        ${p.good.slice(0, 5).map(r => `<div class="hs-row">${rowLine(e, r)}</div>`).join('')}${p.good.length > 5 ? `<p>… 모두 ${p.good.length}줄</p>` : ''}
        ${p.good.length ? btn('add', `읽은 ${p.good.length}줄 넣기`, 'main hs-w') : ''}</div>` : '';
    const single = `<div class="box" data-form="host"><b>한 줄 넣기</b>${field('날짜', 'one.d', o.d, 'date')}${field('시작 시각 (비워도 됨)', 'one.t', o.t, 'time')}${field('대회 이름', 'one.n', o.n)}${field(`참가비 (${esc(e.unit || '적힌 그대로')}, 비워도 됨)`, 'one.fee', o.fee)}${tip('one.fee', o.fee)}${field('GTD (비워도 됨)', 'one.gtd', o.gtd)}${tip('one.gtd', o.gtd)}${field('시작 칩 (비워도 됨)', 'one.chip', o.chip)}${field('참가 마감 — 레벨이나 시각 (비워도 됨)', 'one.reg', o.reg)}${field('장소 (비우면 대회 장소)', 'one.장소', o.장소)}${btn('one', '이 줄 넣기', 'main hs-w')}</div>`;
    return `${btn('step', '‹ 대회 정보', '', 1)}${steps()}<p class="sub">${esc(e.name)} · ${span(e)}</p>
      <div class="hs-2">${btn('how', '붙여넣기', how === 'paste' ? 'main' : '', 'paste')}${btn('how', '한 줄씩 넣기', how === 'one' ? 'main' : '', 'one')}</div>
      ${how === 'paste' ? paste + got : single}
      <h2>넣은 일정 ${rows.length}줄</h2>${rows.length ? rows.slice(0, nth).map(r => `<div class="box hs-row">${rowLine(e, r)}<div class="hs-col">${btn('fix', '고치기', '', r.id)}${btn('main', r.main ? '메인 ✓' : '메인 표시', r.main ? 'sel' : '', r.id, `aria-pressed="${!!r.main}"`)}${btn('rowdel', '이 줄 빼기', '', r.id)}</div>${askBox('row' + r.id, '이 줄을 뺄까요?', '빼기', 'rowdel', r.id)}</div>`).join('') + moreBtn(rows.length) + btn('step', '다음: 손님 눈으로 보기', 'main hs-w hs-big', 3) : '<div class="st dim">아직 없습니다. 위에서 붙여 넣거나 한 줄씩 넣어 주세요.</div>'}`;
  }


  const pubName = id => B.pubById[id] ? B.pubById[id].이름 : '';
  const allies = () => B.pubs.filter(p => p.등급 === '가맹');
  function found(f) {
    const k = q.replace(/\s/g, '').toLowerCase(), all = allies().filter(p => (!k || (p.이름 + p.지역 + (p.다른이름 || []).join('')).replace(/\s/g, '').toLowerCase().includes(k)));
    return all.length ? all.slice(0, 30).map(p => { const on = f.pubs.includes(p.id); return btn(on ? 'unpick' : 'pick', `<span><b>${esc(p.이름)}</b><small>${esc(p.지역 || '')}</small></span><em>${on ? '✓ 넣음' : '+ 넣기'}</em>`, 'hs-pub' + (on ? ' on-pick' : ''), p.id, `aria-pressed="${on}"`); }).join('') + (all.length > 30 ? `<p class="sub">${all.length - 30}곳이 더 있습니다. 이름이나 지역으로 찾아 주세요.</p>` : '') : '<p class="sub">찾는 제휴펍이 없습니다.</p>';
  }
  const gtdHint = (e, v) => String(v || '').trim() ? `손님에게: <span class="hs-nw">GTD ${esc(said(gtdOnly(v, e.unit, abroad(e))))}</span>` : '';
  const satForm = () => X.satf || (X.satf = { rid: '', gtd: '', pubs: [] });
  V.sat = () => {
    const e = ev(); if (!e) return V.home();
    if (!e.rows.length) return `${back('ev', '대회로')}<div class="st dim">일정 줄을 먼저 넣어 주세요. ‘대회 고치기’에서 넣습니다.</div>`;
    const f = satForm(); if (!e.rows.some(r => r.id === f.rid)) { const l = e.rows.slice().sort(byWhen); f.rid = (l.find(r => r.d >= OH.TODAY) || l[0]).id; }
    return `${back('ev', '대회로')}<h2 class="hs-h">새틀 펍</h2><div class="box" data-form="host">
      ${select('어느 이벤트로 가는 새틀인가요', 'sat.rid', e.rows.slice().sort(byWhen).map(r => [r.id, md(r.d) + ' ' + r.n]), f.rid)}
      <b>고른 펍 ${f.pubs.length}곳</b><div class="hs-2">${f.pubs.map(id => btn('unpick', esc(pubName(id)) + ' ✕ 빼기', '', id)).join('')}</div>
      ${field(`함께 여는 판의 GTD — 한 번만 적습니다 (비워도 됨)`, 'sat.gtd', num(f.gtd), 'text', 'inputmode="numeric"')}
      <div class="sub" id="hs_gtd">${gtdHint(e, f.gtd)}</div>
      ${field('제휴펍 찾기 (이름·지역)', 'q', q, 'search', 'placeholder="예: 강남"')}<div id="hs_found">${found(f)}</div>
      ${btn('satsave', '새틀 저장', 'main hs-w')}</div>
      <h2>저장한 새틀</h2>${e.sat.length ? e.sat.slice(0, nth).map(s => {
      const r = e.rows.find(x => x.id === s.rid), names = s.pubs.map(pubName).filter(x => x);
      return `<div class="box"><b>${r ? esc(r.n) : '(빠진 이벤트)'} 새틀</b><p>${esc(names.join(', '))}</p><p>${s.gtd ? `<span class="hs-nw">GTD ${esc(gtdOnly(s.gtd, e.unit, abroad(e)))}</span>${names.length > 1 ? ` · ${names.length}개 매장 합쳐 하나` : ''}` : names.length + '개 매장'}</p>${btn('satdel', '지우기', '', s.id)}${askBox('sat' + s.id, '이 새틀을 지울까요?', '지우기', 'satdel', s.id)}</div>`;
    }).join('') + moreBtn(e.sat.length) : '<div class="st dim">아직 없습니다. 펍을 고르고 저장을 눌러 주세요.</div>'}`;
  };


  const dayText = d => `${md(d)}(${H.DOW[H.dOf(d).getDay()]})`;
  const rest = v => { const m = /^\d+(?:\.\d+)?\s*[KMB]\s*KRW(?![A-Za-z])/i.exec(v), t = m ? String(v).slice(m[0].length).replace(/^\s*GTD\b/i, '').trim() : ''; return t ? ' ' + t : ''; };
  const plain = (v, lead) => easy(v) ? (lead || '') + easy(v) + rest(v) : lead ? `GTD ${v}` : v;
  function schedText(e) {
    const far = abroad(e), all = e.rows.filter(r => r.n).sort(byWhen), next = all.filter(r => r.d >= OH.TODAY), rows = next.length ? next : all;
    const out = [`[${coName(X.who)}] ${e.name}`, `${span(e)}${e.place ? ' · ' + e.place : ''}`];
    if (far) out.push('시각은 모두 현지 시각입니다.');
    let day = '';
    rows.forEach(r => {
      if (r.d !== day) out.push('', dayText(day = r.d));
      const t = addMin(r.t, r.late || 0);
      out.push([`${t ? shift(r.t, r.late || 0) + t : '시각 미정'} ${r.n}${r.cancel ? ' (취소)' : ''}`, r.fee ? `참가비 ${plain(money(r.fee, e.unit, far))}` : '', r.gtd ? plain(gtdOnly(r.gtd, e.unit, far), '총 시상 ') : '', r.장소 || ''].filter(x => x).join(' · '));
    });
    return out.join('\n');
  }
  function changeText(e) {
    const rows = e.rows.filter(r => r.d >= addDay(OH.TODAY, -1) && (r.cancel || was(r) || r.st)).sort(byWhen);
    if (!rows.length) return '';
    return [`[${coName(X.who)}] ${e.name} 바뀐 것`].concat(rows.map(r => {
      const t = addMin(r.t, r.late || 0), when = `${dayText(r.d)} ${t ? shift(r.t, r.late || 0) + t : '시각 미정'}`;
      const what = r.cancel ? ['취소'] : [lateText(r), was(r) ? `처음 ${was(r)}` : '', stText(r.st)].filter(x => x);
      return `${when} ${r.n}${r.장소 ? ' · ' + r.장소 : ''} → ${what.join(', ')}`;
    })).join('\n');
  }
  V.txt = () => {
    const e = ev(); if (!e) return V.home();
    const chg = X.txtm === 'chg', text = chg ? changeText(e) : schedText(e);
    return `${back('ev', '대회로')}<h2 class="hs-h">보낼 글 만들기</h2><div class="hs-2">${btn('txtmode', '일정표', chg ? '' : 'main', 'all', `aria-pressed="${!chg}"`)}${btn('txtmode', '바뀐 것 알림', chg ? 'main' : '', 'chg', `aria-pressed="${chg}"`)}</div>
      ${text ? `<div class="box"><label class="hs-l">아래 글을 복사해 손님에게 알려 주세요<textarea data-f="out" rows="${chg ? 7 : 14}" readonly>${esc(text)}</textarea></label>${btn('txtcopy', '글 복사', 'main hs-w')}<div class="note">글만 만들어 드립니다. 보내기는 직접 해 주세요.</div></div>`
      : '<div class="st dim">바뀐 것이 없습니다. ‘대회 중’에서 시각을 바꾸거나 취소하면 여기에 모입니다.</div>'}`;
  };


  V.live = () => {
    const e = ev(); if (!e) return V.home();
    const days = [...new Set(e.rows.map(r => r.d))].sort(), day = days.includes(X.day) ? X.day : days.includes(OH.TODAY) ? OH.TODAY : '';
    const r = e.rows.find(x => x.id === X.rid);
    if (r) return  NET() ? liveNet(e, r) :  liveRow(e, r);
    const rows = e.rows.filter(x => x.d === day).sort(byWhen);
    return `${ NET() ? back('home') :  back('ev', '대회로')}<h2 class="hs-h">대회 중 · ${day ? md(day) : '날짜 고르기'}</h2>
      ${days.includes(OH.TODAY) ? '' : `<p>오늘(${md(OH.TODAY)}) 열리는 이벤트가 없습니다. ${ NET() ? '' :  '연습하려면 '}날짜를 눌러 주세요.</p>`}
      <div class="hs-days">${days.slice(0, 30).map(d => btn('day', md(d), d === day ? 'main' : '', d)).join('')}</div>
      ${rows.slice(0, nth).map(x => btn('row', `<b class="hs-clamp">${esc(x.n)}</b><small>${esc(when(e, x))} · ${x.late && x.t && !x.cancel ? `바뀐 시작 ${shift(x.t, x.late)}${addMin(x.t, x.late)} · ` : ''}${esc(state(x))} · 엔트리 ${+x.ent || 0}${ NET() && chLine(x) ? `<br>${esc(chLine(x))}` : '' }</small>`, 'hs-item', x.id)).join('')}${moreBtn(rows.length)}${changeText(e) ? btn('txtmode', '바뀐 것 알림 글 만들기', 'hs-w', 'chg') : ''}`;
  };
  const state = r => r.cancel ? '취소' : [ (r.hold && '연기') ||  stText(r.st) || '시작 전', lateText(r)].filter(x => x).join(' · ');
  function liveRow(e, r) {
    const now = addMin(r.t, r.late || 0), k = kst(e, r, now);
    const lock = r.cancel ? 'disabled' : '', on = v => !r.cancel && r.st === v ? 'main' : '';
    return `${btn('row', '‹ 오늘 목록', '', '')}
      <div class="box hs-now"><b class="hs-t">${esc(r.n)}</b>${r.cancel ? '<b class="hs-off" role="status">취소된 대회</b>' : `<b>${esc(state(r))}</b>`}<p>${md(r.d)} ${now ? (k ? '현지 ' : '') + shift(r.t, r.late || 0) + now : '시각 미정'}${k ? ` · 한국 ${k}` : ''}${was(r) ? ` (처음 ${esc(was(r))})` : ''}</p>${r.reg ? `<p>참가 마감 ${esc(r.reg)}</p>` : ''}</div>
      ${r.cancel ? btn('cancel', '취소 풀기', 'main hs-w hs-big hs-gap') : ''}
      <div class="hs-2">${btn('st', '시작함', on('시작함'), '시작함', `aria-pressed="${r.st === '시작함'}" ${lock}`)}${btn('st', '참가 마감', on('마감함'), '마감함', `aria-pressed="${r.st === '마감함'}" ${lock}`)}
        ${btn('late', '10분 늦어짐', '', 10, lock)}${btn('late', '10분 당기기', '', -10, lock)}</div>
      ${r.cancel ? '' : btn('tm', '시각 바꾸기', 'hs-w', '', `aria-expanded="${!!tm}"`)}
      ${!r.cancel && tm ? `<div class="box" data-form="host">${field('시작 시각', 'tm.t', tm.t, 'time')}${field('참가 마감 — 레벨이나 시각', 'tm.reg', tm.reg)}<p class="sub">참가 마감은 시작을 늦춰도 저절로 안 바뀝니다. 바뀌었으면 여기서 고쳐 주세요.</p>${btn('tmsave', '바꾼 시각 저장', 'main hs-w')}</div>` : ''}
      ${btn('fix', '이름·GTD 고치기', 'hs-w', r.id)}
      <div class="box"><b class="hs-num">엔트리 ${+r.ent || 0}</b><div class="hs-2">${btn('ent', '+1', r.cancel ? '' : 'main', 1, lock)}${btn('ent', '−1', '', -1, lock)}${btn('ent', '+10', '', 10, lock)}${btn('ent', '−10', '', -10, lock)}</div></div>
      ${r.cancel ? '' : btn('cancel', '이 이벤트 취소', 'hs-w')}${askBox('cancel', '손님에게 ‘취소’로 보입니다. 취소할까요?', '취소로 바꾸기', 'cancel')}
      ${X.last && X.last.eid === e.id && X.last.rid === r.id ? btn('undo', '방금 누른 것 되돌리기', 'hs-w') : ''}`;
  }


  V.res = () => {
    const e = ev(); if (!e) return V.home();
    const r = e.rows.find(x => x.id === X.rid);
    if (!r) {
      const rows = e.rows.slice().sort(byWhen);
      return `${back('ev', '대회로')}<h2 class="hs-h">결과 — 이벤트 고르기</h2>${rows.length ? rows.slice(0, nth).map(x => btn('row', `<b class="hs-clamp">${esc(x.n)}</b><small>${esc(when(e, x))} · ${(e.res[x.id] || []).some(v => v.nick || v.prize) ? '적음' : '안 적음'}</small>`, 'hs-item', x.id)).join('') + moreBtn(rows.length) : '<div class="st dim">일정 줄을 먼저 넣어 주세요.</div>'}`;
    }
    const list = arr(e.res[r.id]), n = Math.min(30, Math.max(3, list.length));
    return `${btn('row', '‹ 이벤트 고르기', '', '')}<h2 class="hs-h">${esc(r.n)}</h2><p>닉네임만 적어 주세요. 실명은 적지 않습니다. 모르는 칸은 비워 두세요.</p>
      <div class="box" data-form="host">${Array.from({ length: n }, (_, i) => `<div class="hs-res"><b>${i + 1}위</b>${field('닉네임', 'res.nick', (list[i] || {}).nick, 'text', `data-i="${i}"`)}${field('상금', 'res.prize', (list[i] || {}).prize, 'text', `data-i="${i}"`)}</div>`).join('')}
      ${n < 30 ? btn('resmore', '순위 한 줄 더', 'hs-w') : ''}${btn('ressave', '저장', 'main hs-w')}</div>`;
  };


  V.copy = () => {
    const e = ev(); if (!e) return V.home();
    return `${back('ev', '대회로')}<h2 class="hs-h">다음 대회로 복사</h2><div class="box" data-form="host"><p>‘${esc(e.name)}’의 ${e.rows.length}줄을 새 날짜에 맞춰 같은 간격으로 옮깁니다. 결과·새틀·대회 중 표시는 옮기지 않고, 올리기 전 상태가 됩니다.</p>
      ${field('새 시작 날짜', 'copy', X.copyDay || '', 'date')}${btn('copy', '복사해서 만들기', 'main hs-w')}${ askBox('copy', '쓰던 일정이 있습니다. 버리고 이것으로 새로 만들까요?', '버리고 새로', 'copy') }</div>`;
  };
  V.quit = () => `${back('home')}<h2>사람이 바뀌거나 그만둘 때</h2>
    <div class="box"><b>담당자가 바뀝니다</b><p>이 화면에는 담당자 정보를 받지 않습니다. 이 폰에서 다음 분이 ‘${esc(coName(X.who))}’를 고르고 들어오면 그대로 이어집니다. 직원을 넘기는 일은 정식 오픈 때 됩니다.</p>${btn('out', '이 폰에서 나가기', 'hs-w')}</div>
    <div class="box"><b>그만둡니다</b><p>지난 대회를 남길지 고릅니다.</p>${btn('stopnext', '앞으로 열 대회만 내리기', 'hs-w')}${askBox('stopnext', '오늘 뒤에 끝나는 대회를 손님 화면에서 내릴까요? 적은 것은 남습니다. 처음부터 올라 있던 일정은 원래대로 보입니다.', '내리기', 'stopnext')}
      ${btn('wipe', '우리 것 모두 지우기', 'hs-w')}${askBox('wipe', '회사 정보, 대회, 결과를 이 폰에서 모두 지울까요?', '모두 지우기', 'wipe')}</div>${help}`;

  function view() {

    const net = NET(), hub = OH.BLOCKS.hostnet; if (!hub && /[?&]my=1(?=&|$)/.test(location.search)) return '<div class="hs"><h1>대회사 화면</h1><p>불러오는 중입니다.</p></div>';
    const wrap = b => `<div class="hs"><h1>대회사 화면</h1>${hub.top()}${msg ? `<div class="box hs-ok" role="status">${esc(msg)}</div>` : ''}${bad ? `<div class="box hs-bad" role="alert">${esc(bad)}</div>` : ''}${X.bin ? btn('restore', `방금 ${esc(X.bin.what)} 되돌리기`, 'hs-w') : ''}${b}</div>`;
    if (net) {
      const s = net.seat();
      if (X.who !== s.place) { if (X.who) X.dr[X.who] = X.draft; X.who = s.place; X.draft = X.dr[s.place] || null; X.eid = X.rid = X.day = ''; X.view = 'home'; X.last = X.bin = X.cof = X.satf = null; }
      if (!opened) { opened = true; if (!(X.view === 'new' && X.draft) && !(X.view === 'live' && ev() && ev().rows.some(r => r.d === OH.TODAY))) { X.view = 'home'; X.rid = ''; } }
      if (!myCo().name) X.co[s.place] = { name: s.name, place: '', tz: 'Asia/Seoul', unit: '원', color: COLORS[0][0] }; X.co[s.place].name = s.name;
      if (['door', 'info', 'quit', 'sat', 'res'].includes(X.view) || !V[X.view]) X.view = 'home';
      return wrap(V[X.view]());
    }
    if (hub && hub.MY) return wrap(hub.cutView(KIT()));

    if (!X.who || !NAMES.includes(X.who)) { if (X.view !== 'info') X.view = 'door'; }
    else if (!myCo().name && X.view !== 'info') X.view = 'co';
    else if (X.view === 'door' || !V[X.view]) X.view = 'home';
    const body = V[X.view]();
    return `<div class="hs"><h1>대회사 화면</h1>${msg ? `<div class="box hs-ok" role="status">${esc(msg)}</div>` : ''}${bad ? `<div class="box hs-bad" role="alert">${esc(bad)}</div>` : ''}${X.bin ? btn('restore', `방금 ${esc(X.bin.what)} 되돌리기`, 'hs-w') : ''}${body}</div>`;
  }


  const top = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; scrollTo(0, 0); }, 0);
  const go = v => { X.view = v; ask = ''; nth = 30; copyText = ''; top(); };
  const bin = what => { X.bin = null;  if (NET() && what !== '뺀 줄') return;  X.bin = { what, ev: JSON.parse(JSON.stringify(X.ev)), co: JSON.parse(JSON.stringify(X.co)), draft: X.draft && JSON.parse(JSON.stringify(X.draft)), who: X.who }; };
  const sure = (key, d) => { if (d.yes === '1' && ask === key) { ask = ''; return true; } ask = key; return false; };
  const rowNow = () => { const e = ev(); return e && e.rows.find(r => r.id === X.rid); };
  function change(fn) {
    const r = rowNow(); if (!r) return;
    const snap = () => ({ st: r.st, late: r.late, cancel: r.cancel, ent: r.ent, t: r.t, t0: r.t0, reg: r.reg , ...(NET() ? { hold: !!r.hold, left: r.left, lv: r.lv } : {})  }), before = snap(); fn(r);
    if (JSON.stringify(before) !== JSON.stringify(snap())) { X.last = { eid: X.eid, rid: X.rid, before }; msg = '저장했습니다';  if (NET()) { msg = ''; NET().now(ev(), r); }  }
  }
  const seen = e =>  NET() ? '' :  !e.up ? '올리기 전이라 아직 손님에게는 안 보입니다.' : ended(e) ? '끝난 대회라 아직 손님에게는 안 보입니다.' : '이 폰의 오늘·달력에서 대회 묶음을 펼치면 보입니다.';
  const A = {
    pic() { if (NET()) { OH.BLOCKS.hostnet.pickFiles(); return false; } OH.hpicWho = X.view === 'door' ? '' : X.who; OH.S.tab = 'hpic'; setTimeout(() => scrollTo(0, 0), 0); },
    take(d) { const h = mineOrig().find(x => x.기간.시작 === d.id); if (!h) return; let e = takenOf(h); if (!e) { e = fromOrig(h); myEvs().push(e); } X.eid = e.id; X.rid = X.day = ''; X.bin = null; go('ev'); },
    fix(d) { X.fixIn = X.view === 'new' ? 'draft' : X.view === 'live' ? 'live' : 'ev'; X.rid = d.id; fx = null; go('fix'); },
    unfix() { const to = X.fixIn === 'draft' ? 'new' : X.fixIn === 'live' ? 'live' : 'ev'; if (to !== 'live') X.rid = ''; fx = null; go(to); },
    fxmain() { if (fx) fx.main = !fx.main; },
    fxsave() {
      const e = fixIn(); if (!e || !fx) return;
      const r = {}; ['d', 't', 'n', 'fee', 'gtd', 'chip', 'reg', '장소'].forEach(k => r[k] = String(fx[k] || '').trim());
      const why = check(r, e); if (why.length) { bad = why.join(', '); top(); return; }
      r.main = !!fx.main;
      [e, X.draft].filter((t, i, a) => t && t.id === e.id && a.indexOf(t) === i).forEach(t => { const o = t.rows.find(x => x.id === fx.id); if (!o) return; if (o.t !== r.t) { o.late = 0; if (t.up) keepFirst(o, r.t); } Object.assign(o, r); });
       if (NET() && X.fixIn !== 'draft') { if (r.d < e.start) e.start = r.d; if (r.d > e.end) e.end = r.d; NET().saveEv(e); A.unfix(); return; }
      A.unfix(); msg = '저장했습니다. ' + (X.fixIn === 'draft' ? '올리기를 눌러야 손님 화면이 바뀝니다.' : seen(e));
    },
    main(d) { const r = X.draft && X.draft.rows.find(x => x.id === d.id); if (r) r.main = !r.main; },
    tm() { const r = rowNow(); tm = tm || !r ? null : { t: addMin(r.t, r.late || 0), reg: r.reg || '' }; },
    tmsave() {
      const r = rowNow(); if (!r || !tm) return;
      const t = tm.t ? readTime(tm.t) : ''; if (t == null) { bad = '시각을 다시 골라 주세요.'; return; }
      const e = ev();
      change(x => { if (t !== addMin(x.t, x.late || 0)) { keepFirst(x, t); x.t = t; x.late = 0; }  if (!NET())  x.reg = String(tm.reg || '').trim().slice(0, 60); });
      tm = null; if (msg) msg = '저장했습니다. ' + seen(e); top();
    },
    in() { const n = X.pick && NAMES.includes(X.pick) ? X.pick : NAMES[0]; if (!n) return; X.who = n; X.eid = X.rid = X.day = ''; X.draft = X.dr[n] || null; X.cof = X.satf = null; go(myCo().name ? 'home' : 'co'); },
    out() { if (X.who) X.dr[X.who] = X.draft; X.who = ''; X.draft = null; X.last = X.bin = X.cof = X.satf = null; go('door'); },
    nav(d) { if (d.id === 'co') X.cof = null; if (d.id === 'sat') { X.satf = null; q = ''; } if (d.id === 'live') X.day = ''; if (d.id === 'live' || d.id === 'res') X.rid = ''; if (d.id === 'ev') X.day = ''; if (d.id === 'txt') X.txtm = 'all'; tm = null; X.bin = null; go(d.id); },
    no() { ask = ''; },
    txtmode(d) { X.txtm = d.id; if (X.view !== 'txt') go('txt'); },
    txtcopy() {
      const a = document.querySelector('#list [data-f="out"]'); if (!a) return false;
      const fail = () => { const b = document.querySelector('#list [data-f="out"]'); if (b) { b.focus(); b.select(); } bad = '저절로 복사하지 못했습니다. 글을 길게 눌러 복사해 주세요.'; OH.render(); };
      if (!navigator.clipboard) { a.focus(); a.select(); return false; }
      navigator.clipboard.writeText(a.value).then(() => { msg = '글을 복사했습니다.'; OH.render(); }, fail);
      return false;
    },
    more() { nth += 30; },
    color(d) { if (X.cof) X.cof.color = d.id; },
    cosave() {
      const f = X.cof; if (!f) return;
      const name = String(f.name || '').trim(), unit = f.unit === '직접 입력' ? String(f.unitX || '').trim() : f.unit;
      if (!name) { bad = '대회사 이름을 적어 주세요.'; return; }
      if (!unit) { bad = '돈 단위를 적어 주세요.'; return; }
      X.co[X.who] = { name: name.slice(0, 60), place: String(f.place || '').trim().slice(0, 80), tz: f.tz, unit: unit.slice(0, 12), color: f.color };
      X.cof = null; msg = '저장했습니다'; go('home');
    },
    new(d) {
      if (X.draft && !sure('new', d)) return;
      const c = myCo(); X.draft = fixEv({ id:  mk() , name: '', start: '', end: '', place: c.place || '', tz: c.tz || 'Asia/Seoul', unit: c.unit || '원', rows: [], up: false });
      X.step = 1; one = null; X.bin = null; go('new');
    },
    open(d) { X.eid = d.id; X.rid = X.day = ''; X.bin = null; go('ev'); },
    edit(d) { const e = ev(); if (!e) return; if (X.draft && X.draft.id !== e.id && !sure('edit', d)) return; X.draft = JSON.parse(JSON.stringify(e)); X.draft.unit = e.src ? e.unit : myCo().unit || e.unit; X.step = e.up ? 1 : e.rows.length ? 3 : 2; one = null; X.bin = null; if (X.step === 3) OH.S.openH = groupName(X.who, X.draft); go('new'); },
    to2() {
      const e = X.draft; if (!e) return;
      e.name = String(e.name || '').trim(); e.place = String(e.place || '').trim();
      if (!e.name) bad = '대회 이름을 적어 주세요.'; else if (!isDate(e.start) || !isDate(e.end)) bad = '시작 날짜와 끝 날짜를 골라 주세요.'; else if (e.end < e.start) bad = '끝 날짜가 시작 날짜보다 빠릅니다.';
      else if (dayNo(e.end) - dayNo(e.start) > 90) bad = '대회 기간이 90일을 넘습니다. 날짜를 확인해 주세요.'; else { X.step = 2; one = null; top(); }
    },
    step(d) { X.step = +d.id; ask = ''; nth = 30; if (X.step === 3 && X.draft) { OH.S.openH = groupName(X.who, X.draft); X.day = ''; } top(); },
    how(d) { if (X.draft) X.draft.how = d.id; copyText = ''; },
    tpl() {
      copyText = '';
      const fail = () => { copyText = HEAD; OH.render(); };
      if (!navigator.clipboard) { copyText = HEAD; return; }
      navigator.clipboard.writeText(HEAD).then(() => { msg = '빈 양식을 복사했습니다. 시트 첫 칸에 붙여 넣어 주세요.'; OH.render(); }, fail);
      return false;
    },
    read() { const e = X.draft; if (!e) return; e.paste.map = null; delete e.paste.left; if (!String(e.paste.text || '').trim()) bad = '붙여 넣은 글이 없습니다.'; else setTimeout(() => { const g = document.getElementById('hs_got'); if (g) g.scrollIntoView({ block: 'start' }); }, 0); },
    add() {
      const e = X.draft, p = e && parse(e); if (!p || !p.good.length) return;
      p.good.forEach(r => e.rows.push(newRow(r)));
      msg = `${p.good.length}줄을 넣고 저장했습니다.` + (p.no.length ? ` 확인할 ${p.no.length}줄은 넣지 않고 칸에 남겨 뒀습니다.` : '');
      const line = c => c.map(x => /["\t]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join('\t');
      e.paste = p.no.length ? { text: (p.head ? [p.head] : []).concat(p.no.map(x => x.cells)).map(line).join('\n'), map: p.map, left: true } : {}; top();
    },
    one() {
      const e = X.draft; if (!e || !one) return;
      const r = {}; Object.keys(one).forEach(k => r[k] = String(one[k] || '').trim());
      const why = check(r, e); if (why.length) { bad = why.join(', '); top(); return; }
      e.rows.push(newRow(r)); one = { d: r.d, t: '', n: '', fee: '', gtd: '', chip: '', reg: '', 장소: '' }; msg = '1줄을 넣고 저장했습니다.'; top();
    },
    rowdel(d) { if (!X.draft || !sure('row' + d.id, d)) return; bin('뺀 줄'); X.draft.rows = X.draft.rows.filter(r => r.id !== d.id); msg = '뺐습니다.'; top(); },
    day(d) { X.day = d.id; nth = 30; if (X.view === 'new' && X.draft) OH.S.openH = groupName(X.who, X.draft); },
    publish() {
      const e = X.draft; if (!e || !e.rows.length) return;
      const none = e.place ? 0 : e.rows.filter(r => !r.장소).length;
      if (none) { bad = `장소가 없는 줄이 ${none}개 있습니다. 대회 장소를 적거나 그 줄에 장소를 적어 주세요.`; top(); return; }
      e.up = true; const list = myEvs(), i = list.findIndex(x => x.id === e.id);
      if (i < 0) list.push(e); else {
        const old = list[i]; e.rows.forEach(r => { const o = old.rows.find(x => x.id === r.id); if (o) Object.assign(r, { st: o.st, late: o.late, cancel: o.cancel, ent: o.ent , ...(NET() ? { hold: o.hold, left: o.left, lv: o.lv, at: o.at } : {})  }); if (old.up && o.t0 && !r.t0) r.t0 = o.t0; }); e.res = old.res; e.sat = old.sat; list[i] = e; }
      X.eid = e.id; X.draft = null; X.rid = X.day = ''; msg = '저장했습니다. 이 폰의 손님 화면에 올렸습니다.'; go('ev');  if (NET()) { msg = ''; NET().saveEv(e); }
    },
    down(d) { const e = ev(); if (!e || !sure('down', d)) return; bin('내린 것'); e.up = false; msg = '손님 화면에서 내렸습니다.'; top(); },
    del(d) { const e = ev(); if (!e || !sure('del', d)) return; bin('지운 대회'); X.ev[X.who] = myEvs().filter(x => x.id !== e.id); if (X.draft && X.draft.id === e.id) X.draft = null; msg = '지웠습니다.'; go('home');  if (NET()) { msg = '내렸습니다.'; NET().drop(e.id, 'cancel'); }  },
    restore() { const b = X.bin; if (!b) return; X.ev = b.ev; X.co = b.co; X.draft = b.draft; X.who = b.who; X.bin = X.cof = null; if (X.view === 'co') X.view = 'home'; msg = '되돌렸습니다.'; ask = ''; top(); },
    pick(d) { const f = satForm(); if (f.pubs.length >= 30) { bad = '한 판에 30곳까지 고를 수 있습니다.'; return; } if (B.pubById[d.id] && !f.pubs.includes(d.id)) f.pubs.push(d.id); },
    unpick(d) { const f = satForm(); f.pubs = f.pubs.filter(x => x !== d.id); },
    satsave() {
      const e = ev(), f = satForm(); if (!e) return;
      if (!f.pubs.length) { bad = '위에서 펍을 먼저 골라 주세요.'; top(); return; }
      e.sat.push({ id: uid(), rid: f.rid, gtd: String(f.gtd || '').trim(), pubs: f.pubs.slice() }); X.satf = null; q = ''; msg = '저장했습니다. ' + seen(e); top();
    },
    satdel(d) { const e = ev(); if (!e || !sure('sat' + d.id, d)) return; bin('지운 새틀'); e.sat = e.sat.filter(s => s.id !== d.id); msg = '지웠습니다.'; top(); },
    row(d) { X.rid = d.id; ask = ''; tm = null; top(); },
    st(d) { change(r => {  const h = r.hold; r.hold = false;  r.st = r.st === d.id  && !h  ? '' : d.id; }); },
    late(d) { change(r => { r.late = Math.max(-1440, Math.min(1440, (r.late || 0) + +d.id)); }); },
    ent(d) { change(r => { r.ent = Math.max(0, (r.ent || 0) + +d.id); }); },
    cancel(d) { const r = rowNow(); if (!r) return; if (!r.cancel && !sure('cancel', d)) return; change(x => { x.cancel = !x.cancel; }); },
    undo() { const l = X.last, r = rowNow(); if (!l || !r || l.rid !== r.id) return; Object.assign(r, l.before); X.last = null; msg = '되돌렸습니다.';  if (NET()) NET().now(ev(), r);  },
     hold() { change(r => { r.hold = !r.hold; }); },
    num(d) { const [k, n] = d.id.split(':'); change(r => { r[k] = Math.max(0, Math.min(99999, (+r[k] || 0) + +n)); }); },
    resmore() { const e = ev(); if (!e) return; const l = arr(e.res[X.rid]), n = Math.min(30, Math.max(3, l.length)); while (l.length <= n && l.length < 30) l.push({ nick: '', prize: '' }); e.res[X.rid] = l; },
    ressave() { const e = ev(); msg = '저장했습니다' + (e ? '. ' + seen(e) : ''); top(); },
    copy() {
      const e = ev(); if (!e) return;
      if (!isDate(X.copyDay)) { bad = '새 시작 날짜를 골라 주세요.'; return; }
       if (NET() && X.draft && !sure('copy', arguments[0])) return;
      const n = dayNo(X.copyDay) - dayNo(e.start), c = JSON.parse(JSON.stringify(e));
      delete c.src; delete c.srcKey; c.rows.forEach(r => { delete r.o; delete r.t0; }); Object.assign(c, { id:  mk() , start: X.copyDay, end: addDay(e.end, n), up: false, sat: [], res: {}, paste: {} });
      c.rows.forEach(r => Object.assign(r, { d: addDay(r.d, n), st: '', late: 0, cancel: false, ent: 0 }));
       if (NET()) { delete c.srv; c.rows.forEach(r => ['hold', 'left', 'lv', 'at'].forEach(k => delete r[k])); X.draft = c; X.step = 2; X.copyDay = ''; X.bin = null; msg = '베껴 왔습니다. 바뀐 것만 고치고 아래 ‘다음’을 눌러 주세요.'; go('new'); return; }
      myEvs().push(c); X.eid = c.id; X.copyDay = ''; msg = '복사해서 저장했습니다. 날짜를 확인하고 올려 주세요.'; go('ev');
    },
    stopnext(d) { if (!sure('stopnext', d)) return; bin('내린 것'); let n = 0; myEvs().forEach(e => { if (e.up && e.end >= OH.TODAY) { e.up = false; n++; } }); msg = n ? `앞으로 열 대회 ${n}개를 내렸습니다.` : '내릴 대회가 없습니다.'; if (!n) X.bin = null; top(); },
    wipe(d) { if (!sure('wipe', d)) return; bin('모두 지운 것'); delete X.ev[X.who]; delete X.co[X.who]; delete X.dr[X.who]; X.draft = null; X.cof = X.satf = X.last = null; msg = '모두 지웠습니다.'; go('co'); },
  };
  function act(a, d, el) {
    if (a === 'full') { el.classList.toggle('open'); return false; }
    if (!A[a]) return false;
    msg = ''; bad = '';  if (NET()) NET().clear();
    if (!['no', 'edit', 'rowdel', 'down', 'del', 'satdel', 'cancel', 'stopnext', 'wipe', 'new' , 'copy' ].includes(a)) ask = '';
    const r = A[a](d); save();
    return r;
  }
  function input(el, e) {
    const f = el.dataset.f, v = el.value, i = +el.dataset.i;
    if (!f) return;
    if (/^(one|fx)\.(fee|gtd)$/.test(f)) { const t = el.closest('[data-form]').querySelector(`[data-tip="${f}"]`); if (t) t.textContent = tipText(v); }
     if (f.startsWith('num.')) { if (e.type !== 'change') return; const n = v === '' ? '' : Math.max(0, Math.min(99999, Math.round(+v) || 0)); change(r => { r[f.slice(4)] = n; }); save(); return true; }
    if (f === 'pick') X.pick = v;
    else if (f.startsWith('co.')) { if (X.cof) X.cof[f.slice(3)] = v; save(); return f === 'co.unit' && e.type === 'change'; }
    else if (f.startsWith('ev.')) { if (X.draft) X.draft[f.slice(3)] = v; }
    else if (f === 'paste') { if (X.draft) { X.draft.paste.text = v.slice(0, 60000); X.draft.paste.map = null; delete X.draft.paste.left; } }
    else if (f === 'map') { if (X.draft && e.type === 'change') { const p = parse(X.draft); if (!p) return; const m = p.map.slice(); if (v) m.forEach((k, j) => { if (k === v) m[j] = ''; }); m[i] = v; X.draft.paste.map = m; save(); return true; } return; }
    else if (f.startsWith('one.')) { if (one) one[f.slice(4)] = v; return; }
    else if (f.startsWith('fx.')) { if (fx) fx[f.slice(3)] = v; return; }
    else if (f.startsWith('tm.')) { if (tm) tm[f.slice(3)] = v; return; }
    else if (f.startsWith('sat.')) { satForm()[f.slice(4)] = v; if (f === 'sat.gtd') { if (e.type === 'change') el.value = num(v); const h = document.getElementById('hs_gtd'), ee = ev(); if (h && ee) h.innerHTML = gtdHint(ee, v); } }
    else if (f === 'q') { if (e.type === 'change' || q === v) return; q = v; const box = document.getElementById('hs_found'); if (box) box.innerHTML = found(satForm()); return; }
    else if (f.startsWith('res.')) { const ee = ev(); if (!ee || !X.rid) return; const l = arr(ee.res[X.rid]); while (l.length <= i) l.push({ nick: '', prize: '' }); l[i][f.slice(4)] = v.slice(0, 40); ee.res[X.rid] = l; }
    else if (f === 'copy') X.copyDay = v;
    save();
  }

  const css = document.createElement('style');
  css.textContent = `[data-form=host] input[type=date],[data-form=host] input[type=time]{color-scheme:light}.hs-tags{display:flex;gap:6px;margin-bottom:2px}.hs-day{display:block;font-size:14px;white-space:nowrap}.hs-cust{margin-top:8px;border-top:1px solid var(--line);padding-top:8px;line-height:1.55;overflow-wrap:anywhere}.hs{max-width:640px;margin:0 auto;word-break:keep-all;overflow-wrap:anywhere}.hs p{margin:6px 0 10px;line-height:1.55}.hs .box{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}.hs button{min-height:48px;height:auto;padding-top:8px;padding-bottom:8px;white-space:normal;line-height:1.35}
.hs-w{width:100%;margin-top:8px}.hs .hs-big{min-height:60px;font-size:19px}.hs-gap{margin-bottom:14px}.hs-t{font-size:20px}.hs-h{word-break:keep-all}.hs-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.hs-gap{margin-top:14px}
.hs-tip{margin:-4px 0 0;line-height:1.4}.hs-tip:empty{display:none}
.hs-l{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;font-size:14px;min-width:0}.hs textarea{width:100%;min-width:0;font-size:14px}
.hs .hs-item{display:grid;gap:3px;width:100%;text-align:left;margin-top:8px}.hs-item b{font-size:16px}.hs-item small,.hs-row small{display:block;font-size:13px;font-weight:500}
.hs-row{padding:6px 0;line-height:1.45}.hs-bad{border:3px solid var(--warn);color:var(--warn);border-radius:8px;padding:8px 10px;margin:8px 0;font-size:14px;line-height:1.5}.hs .hs-ok{border:3px solid var(--ok);font-weight:800}
.hs-ask{border:3px solid var(--warn)}.hs-head{border-left:10px solid;padding:4px 12px;margin:8px 0 12px}.hs-head b{display:block;font-size:22px}.hs-head small{font-size:14px}
.hs-steps{display:flex;gap:6px;margin:10px 0}.hs-steps span{flex:1;text-align:center;font-size:14px;padding:6px 0;border-bottom:4px solid var(--line)}.hs-steps .on{border-color:var(--point);font-weight:800}
.hs-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:6px;margin:8px 0}.hs-map{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.hs-map>div{min-width:0}.hs-map small{display:block;font-size:12px;margin-top:4px}
.hs-col{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.hs-col i{display:block;height:14px;border-radius:3px;margin-bottom:4px;border:1px solid var(--ink)}.hs .hs-col .sel{border:3px solid var(--ink);font-weight:800}.hs .hs-col button{flex-direction:column;align-items:center}.hs .hs-col i{width:32px;height:18px;flex:none}
.hs-nw{white-space:nowrap}.hs-clamp{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}.hs-clamp.open{display:block;-webkit-line-clamp:unset}body.hs-on #ad_top{display:none!important}
.hs .hs-pub{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;justify-items:start;width:100%;text-align:left;margin-top:8px}.hs-pub span{display:grid;gap:3px;min-width:0}.hs-pub small{font-size:13px;font-weight:500}.hs-pub em{font-style:normal;font-weight:800;white-space:nowrap}.hs .hs-pub.on-pick{border:3px solid var(--ok)}
.hs .hs-off{color:var(--warn);font-size:22px}.hs-nos{display:grid;gap:2px}.hs .hs-item{justify-items:start;justify-content:stretch;grid-template-columns:minmax(0,1fr)}
.hs-ul{margin:0;padding-left:20px;line-height:1.6}.hs-num{font-size:30px;text-align:center}.hs-res{display:grid;grid-template-columns:44px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:end}.hs-res>b{padding-bottom:13px}.hs-a{color:inherit;display:inline-block;padding:12px 0}`;
  document.head.appendChild(css);


  function sats() {
    const out = [];
    Object.keys(X.ev).forEach(w => X.ev[w].forEach(e => {
      if (!e.up || e.end < OH.TODAY) return;
      e.sat.forEach(s => {
        const r = e.rows.find(x => x.id === s.rid); if (!r || r.cancel || r.d < OH.TODAY) return;
        const g = s.gtd ? gtdOnly(s.gtd, e.unit, abroad(e)) : '';
        out.push({ 회사: coName(w), 대회: e.name, 큰대회: (origOf(e) || {}).큰대회 || '', 날짜: r.d, 시작: addMin(r.t, r.late || 0), 이름: r.n, 시작함: H.started({ 날짜: r.d, 시작: addMin(r.t, r.late || 0), 시차분: lag(e.tz, r.d) }), 펍: s.pubs.filter(id => B.pubById[id]), GTD: easy(g) || g });
      });
    }));
    return out.filter(x => x.펍.length).sort((a, b) => (a.날짜 + a.시작).localeCompare(b.날짜 + b.시작));
  }
  OH.reg('host', { sats, tab: { id: 'host', label: '대회사', view, solo: true }, act, input, after() { sync(); decorate(); },
    stop() { D.대회사일정 = ORIG; MINE = {}; document.body.classList.remove('hs-on'); },
    snap: () => ({ v: X.view, s: X.step, e: X.eid, r: X.rid, w: X.who }),
     net: { get X() { return X; }, keep: save, addMin, abroad, money, go, clear() { msg = bad = ''; }, run(a, d) { A[a](d); save(); }, big: e => (origOf(e) || {}).큰대회 || '', orig: mineOrig },
    restore(o) { if (!o || o.w !== X.who) return; X.view = o.v; X.step = o.s; X.eid = o.e; X.rid = o.r; ask = msg = bad = ''; OH.store.set('host', X); },
  });
  sync();
})();

