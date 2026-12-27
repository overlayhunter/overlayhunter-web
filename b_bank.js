


(function () {
  "use strict";
  const OH = window.OH, { esc, md, won, DOW, dOf } = OH.h, B = OH.base;
  const num = x => { const n = Math.round(Number(String(x ?? '').replace(/,/g, ''))); return Number.isFinite(n) && n > 0 ? Math.min(n, 1e12) : 0; };

  function money(x, unit) {
    let s = String(x ?? '').replace(/[,\s]/g, ''), t = 0;
    if (unit && s.endsWith(unit)) s = s.slice(0, -unit.length);
    const part = p => { const m = /^(?:(\d+(?:\.\d+)?)천)?(\d+(?:\.\d+)?)?$/.exec(p); return p && m ? (+m[1] || 0) * 1000 + (+m[2] || 0) : NaN; };
    for (const [u, k] of [['억', 1e8], ['만', 1e4]]) { const i = s.indexOf(u); if (i >= 0) { t += part(s.slice(0, i)) * k; s = s.slice(i + 1); } }
    if (s) t += part(s);
    return Math.round(t);
  }
  const NOW = '지금 치는 중인 대회는 보관 파일에 들어가지 않습니다. 끝내고 기록한 뒤 보관해 주세요.';
  const MONEY = ['바이인', '경비', '상금', '얼리', '티켓값', '리바인값'], MLABEL = { 티켓값: '이용권 산 값', 리바인값: '리바인 값' }, HOWTO = '30000 또는 30,000 처럼 적어 주세요.';
  const dec = x => { const n = Number(String(x ?? '').replace(/,/g, '')); return Number.isFinite(n) && n > 0 ? Math.min(n, 1e6) : 0; };
  const given = x => x != null && String(x).trim() !== '';
  const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(dOf(s));
  const CUR = { KRW: ['한국 원', '원', 1], VND: ['베트남 동', '동', 100], PHP: ['필리핀 페소', '페소', 1], JPY: ['일본 엔', '엔', 100], USD: ['미국 달러', '달러', 1], TWD: ['대만 달러', '대만달러', 1] };
  const LONG = 14 * 60;
  const clean = r => ({
    id: String(r.id || '').replace(/[^\w]/g, '').slice(0, 24) || newId(), 날짜: r.날짜, 종류: r.종류 === '새틀' ? '새틀' : '대회',
    장소: String(r.장소 || '').slice(0, 40), 이름: String(r.이름 || '').slice(0, 60), 통화: Object.prototype.hasOwnProperty.call(CUR, r.통화) ? r.통화 : 'KRW', 환율: dec(r.환율),
    방식: r.방식 === '티켓' ? '티켓' : '돈', 티켓이름: String(r.티켓이름 || '').slice(0, 40), 티켓: Math.min(num(r.티켓), 999), 티켓값: r.방식 === '티켓' && given(r.티켓값) ? num(r.티켓값) : null, 얼리받음: r.얼리받음 === true, 얼리: num(r.얼리), 얼리장: Math.min(num(r.얼리장), 999),
    리바인글: String(r.리바인글 || '').slice(0, 60), 리바인값: given(r.리바인값) ? num(r.리바인값) : null,
    바이인: r.방식 === '티켓' ? 0 : num(r.바이인), 리바인: Math.min(num(r.리바인), 99), 경비: num(r.경비), 상금: num(r.상금), 분: Math.min(num(r.분), 6000),
    참가권: String(r.참가권 || '').slice(0, 60), 순위: num(r.순위), 엔트리: num(r.엔트리), 핸드: String(r.핸드 || '').slice(0, 300), 메모: String(r.메모 || '').slice(0, 300) });
  const newId = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const EXTRA = ['대회id', '참가비글'], extra = n => Object.assign({ 참가비필요: !!n.참가비필요, 바이인적음: !!n.바이인적음 }, ...EXTRA.map(k => typeof n[k] === 'string' ? { [k]: n[k] } : {}));
  const load = () => {
    const o = OH.store.obj('가계부'), n = o.now, rates = {};
    Object.keys(CUR).forEach(c => { const x = dec((o.rates || {})[c]); if (x) rates[c] = x; });
    return { start: num(o.start), limit: num(o.limit), hide: o.hide === true, saved: isDay(o.saved) ? o.saved : '', mute: isDay(o.mute) ? o.mute : '', rates,
      now: n && isDay(n.날짜) && Number(n.켠때) > 0 ? Object.assign(clean(n), extra(n), { 켠때: Math.min(Number(n.켠때), Date.now()) }) : null,
      recs: (Array.isArray(o.recs) ? o.recs : []).filter(r => r && isDay(r.날짜)).map(clean) };
  };

  const DRAFT = '적던기록';
  function draft() {
    const o = OH.store.get(DRAFT, null); if (!o || typeof o !== 'object') return null;
    const x = clean(o); x.id = db.recs.some(r => r.id === o.id) ? x.id : ''; if (!isDay(x.날짜)) x.날짜 = OH.TODAY;
    ['끝냄', '고른', '대회id', '참가비글'].forEach(k => { if (typeof o[k] === 'string') x[k] = o[k]; }); x.참가비필요 = !!o.참가비필요; x.바이인적음 = !!o.바이인적음;
    return x;
  }
  const hold = () => { if (f) OH.store.set(DRAFT, f); else OH.store.del(DRAFT); };
  let db = load(), pend = null, v = 'home', f = null, month = OH.TODAY.slice(0, 7), all = false, day = '', by = '월', more = false, msg = '', ask = '', wrote = '';
  const save = () => { const good = OH.store.set('가계부', db); if (!good) msg = '⚠ 저장이 안 됐습니다. 이 기기의 저장 공간을 확인해 주세요.'; return good; };
  f = draft();
  const put = ch => { const old = db; db = Object.assign({}, db, ch); if (save()) return true; db = old; return false; };


  const k = r => r.통화 === 'KRW' ? 1 : r.환율 / CUR[r.통화][2], kr = (r, x) => Math.round(num(x) * k(r));

  const re1 = (r, one) => r.리바인값 != null ? r.리바인값 : r.리바인글 ? 0 : one;
  const reUnk = r => !!r.리바인글 && r.리바인값 == null && num(r.리바인) > 0;
  const tk = r => r.방식 === '티켓', tks = r => Math.max(0, num(r.티켓) + num(r.리바인) * re1(r, num(r.티켓)) - (r.얼리받음 ? Math.min(num(r.얼리장), num(r.티켓)) : 0));
  const tkText = r => (r.티켓이름 || '티켓') + ' ' + tks(r) + '장';

  function fee(x) {
    const o = { 돈: 0, 이름: '', 장: 0, 먼저: '', 리글: '', 리장: null, 리돈: null };
    const s = String(x || '').replace(/^ENTRY\s*CONDITION\s*:\s*/i, '');
    if (s.includes('(베트남 동)')) return o;
    if (/^(free|무료)(\s*\(\s*프리롤\s*\))?$/i.test(s.trim())) o.무료 = true;
    const re = (/\(([^()]*리바(?:인|이)[^()]*)\)/.exec(s) || [])[1];
    if (re && !/리바\S*\s*동일/.test(re)) {
      o.리글 = re.trim().slice(0, 60);
      let m = /^리바인\s*(\d{1,2})\s*(?:장|매)$/.exec(o.리글); if (m) o.리장 = +m[1];
      m = /^리바인\s*(\d{1,3}(?:,\d{3})+|\d+만)\s*원?$/.exec(o.리글); if (m) o.리돈 = num(money(m[1]));
    }
    if (/첫\s*바\S*\s*무료/.test(s)) {
      o.무료 = true; const m = /리바인[^\/]*?(\d+만|\d{1,3}(?:,\d{3})+)/.exec(s); if (m) { o.리글 = s.slice(s.indexOf('리바인')).slice(0, 60); o.리돈 = num(money(m[1])); }
    }
    if (/첫\s*바\S*\s*무료/.test(s)) return o;
    s.split(/\s+or\s+|또는|\s\/\s|\/(?=\s*\d+만)/i).map(a => a.trim().replace(/\s*\(VAT 포함\)\s*현장결제$/, '').replace(/\s*\(\s*1\s*(?:LV|레벨)[^()]{0,12}무료\s*\)$/i, '')).forEach(a => {
      const c = /^(\d{1,2})(?:\s+((?:\S+\s+)?\S*이용권)|\s*(BLUECHIP))$/i.exec(a);
      let m = /^(\d+) ?\(TICKETS\)$/i.exec(a); if (m) m = [0, '티켓', m[1]]; else m = /^(\D{1,30}?)\s*(\d{1,3})\s*(?:장|매)(?:\s*\(.*\))?$/.exec(a);
      if (c) m = [0, c[2] || c[3], c[1]];
      if (m && !o.장) { o.이름 = m[1].trim(); o.장 = +m[2]; o.먼저 = o.먼저 || '티켓'; return; }
      m = /^(?:매장시설이용료 )?(\d{1,3}(?:,\d{3})+|\d+만)\s*원?(?:\s*바인)?$/.exec(a); if (m && !o.돈) { o.돈 = num(money(m[1])); o.먼저 = o.먼저 || '돈'; }
    });
    return o;
  }
  const isSat = t => !!t.새틀 || /새틀|satellite/i.test(t.이름 || '');
  const unk = r => reUnk(r) || tk(r) && (tks(r) > 0 || !num(r.티켓)) && !given(r.티켓값);
  const buy = r => tk(r) ? kr(r, tks(r) * num(r.티켓값)) : kr(r, Math.max(0, num(r.바이인) + num(r.리바인) * re1(r, num(r.바이인)) - (r.얼리받음 ? Math.min(num(r.얼리), num(r.바이인)) : 0))), etc = r => kr(r, r.경비), prize = r => kr(r, r.상금), cost = r => buy(r) + etc(r), net = r => prize(r) - cost(r);
  function sum(rs) {
    const s = { n: rs.length, buy: 0, etc: 0, prize: 0, itm: 0, seat: 0, win: 0, min: 0, tnet: 0, tick: 0, unk: 0, unkEtc: 0, unkPrize: 0 };
    rs.forEach(r => { if (tk(r)) s.tick += tks(r); if (num(r.상금) || r.참가권) s.itm++; if (r.참가권) s.seat++; if (r.분) s.min += r.분;
      if (unk(r)) { s.unk++; s.unkEtc += etc(r); s.unkPrize += prize(r); return; }
      const n = net(r); s.buy += buy(r); s.etc += etc(r); s.prize += prize(r); if (n > 0) s.win++; if (r.분) { s.tnet += n; s.tmin = (s.tmin || 0) + r.분; } });
    const known = s.n - s.unk;
    s.net = s.prize - s.buy - s.etc; s.roi = s.buy ? (s.prize - s.buy) / s.buy * 100 : null; s.rate = s.n ? s.itm / s.n * 100 : null;
    s.avg = known ? Math.round(s.net / known) : null; s.hour = s.tmin ? Math.round(s.tnet / s.tmin * 60) : null; s.winr = known ? s.win / known * 100 : null;
    s.none = s.n > 0 && !known;
    return s;
  }
  const sorted = () => db.recs.slice().sort((a, b) => a.날짜.localeCompare(b.날짜) || a.id.localeCompare(b.id));
  const off = () => db.hide && v !== 'form';
  const sign = x => x < 0 ? '−' : x > 0 ? '+' : '';
  const sg = x => off() ? '•••원' : sign(x) + won(Math.abs(x)) + '원';
  const w = x => off() ? '•••원' : (x < 0 ? '−' : '') + won(Math.abs(x)) + '원';
  const tot$ = s => s.none ? '값 모름' : sg(s.net);
  const unkLine = (s, id) => s.unk ? `<div class="note"${id ? ` id="${id}"` : ''}>⚠ 값 모르는 기록 ${s.unk}개 — 손익 합계에서 뺐습니다${s.unkPrize ? ` (받은 상금 ${w(s.unkPrize)} 포함)` : ''}. 기록을 눌러 빠진 값(이용권 산 값·리바인 값)을 적으면 함께 셉니다.</div>` : '';
  const short = x => { if (off()) return '•••'; const a = Math.abs(x), t = a >= 1e8 ? [a / 1e8, '억'] : a >= 1e4 ? [a / 1e4, '만'] : [a, '']; return sign(x) + (t[1] && t[0] < 10 ? Math.round(t[0] * 10) / 10 : Math.round(t[0])) + t[1]; };
  const pct = x => x == null ? '—' : off() ? '•••' : (x < 0 ? '−' : '') + Math.abs(x).toFixed(1) + '%';
  const hm = m => (m >= 60 ? Math.floor(m / 60) + '시간' : '') + (m % 60 || m < 60 ? (m >= 60 ? ' ' : '') + m % 60 + '분' : '');
  const mName = m => +m.slice(0, 4) + '년 ' + +m.slice(5) + '월';
  const isoD = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const mAdd = (m, n) => isoD(new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)).slice(0, 7);
  const ran = () => Math.max(0, Math.floor((Date.now() - db.now.켠때) / 60000));
  const spentNow = () => { const u = sum(db.recs.filter(r => r.날짜.startsWith(OH.TODAY.slice(0, 7)))); return u.buy + u.etc + u.unkEtc + (db.now ? cost(db.now) : 0); };

  const css = document.createElement('style');
  css.textContent = `.bk{max-width:720px;margin:0 auto}.bk .big3{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.bk .big3 .box{margin:0;padding:12px}.bk .big3 b{display:block;font-size:20px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.bk .form .chips{flex-wrap:wrap}
.bk .hero{font-size:34px;font-weight:700;line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.bk .trow .m{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right}
.bk .trow{width:100%;background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;justify-content:flex-start;text-align:left;padding:10px 0}
.bk .mn{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:18px 0 8px}
.bk svg{display:block;width:100%;height:auto;touch-action:pan-y}.bk .tip{min-height:22px;font-size:14px;color:var(--dim)}
.bk .live{position:sticky;bottom:-28px;background:var(--card);border-top:1px solid var(--point);margin:12px calc(-1*var(--pad)) 0;padding:10px var(--pad)}
.bk .cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-bottom:12px}.bk .cal span.h{text-align:center;font-size:12px;color:var(--dim)}
.bk .cal button{min-height:48px;min-width:0;padding:3px 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;font-size:12px;border-radius:8px;border-color:transparent;background:none;color:var(--dim)}
.bk .cal button.has{background:var(--card);border-color:var(--line);color:inherit}.bk .cal button.on{border-color:var(--point)}.bk .cal button b{font-size:11px;white-space:nowrap;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.bk .bk-day{display:flex;align-items:flex-end;gap:8px}.bk .bk-day label{flex:1;min-width:0}.bk .bk-day button{min-height:44px;flex:none;white-space:nowrap}.bk .bk-day button.on{border-color:var(--point);font-weight:700}
.bk-line{display:flex;align-items:center;justify-content:space-between;gap:10px;border:2px solid var(--point);border-radius:10px;background:var(--card);padding:6px 6px 6px 12px;margin:0 0 10px}.bk-line span{min-width:0;overflow-wrap:anywhere}.bk-line button{min-height:44px;flex:none;font-weight:700}
#bk_toast{position:fixed;left:12px;right:12px;top:10px;max-width:520px;margin:0 auto;z-index:10000;display:flex;align-items:center;gap:10px;background:#0C2240;color:#fff;border:2px solid #1E88E5;border-radius:10px;padding:8px 8px 8px 12px}#bk_toast span{flex:1}#bk_toast button{min-height:44px;flex:none;background:#1E88E5;color:#fff;font-weight:700}
.bk .now{border-color:var(--point)}.bk .now .clock{font-size:26px;font-weight:700;font-variant-numeric:tabular-nums}`;
  document.head.appendChild(css);


  let pts = [];
  const X = i => 8 + i * (584 / Math.max(1, pts.length - 1));
  function chart() {
    let t = 0; pts = [{ d: '시작', y: 0 }].concat(sorted().filter(r => !unk(r)).map(r => ({ d: md(r.날짜) + ' ' + (r.이름 || r.장소), y: t += net(r) })));
    if (off()) { pts = []; return '<div class="note">금액을 가려 둔 동안에는 손익 그래프도 가립니다.</div>'; }
    if (pts.length < 3) return '<div class="note">기록이 2개 이상 쌓이면 여기에 손익 그래프가 그려집니다.</div>';
    const hi = Math.max(0, ...pts.map(p => p.y)), lo = Math.min(0, ...pts.map(p => p.y)), Y = y => 12 + (hi - y) / ((hi - lo) || 1) * 156;
    pts.forEach(p => p.py = Y(p.y)); const e = pts[pts.length - 1];
    return `<div class="tip" id="bk_tip">지금까지 ${sg(e.y)}</div>
      <svg id="bk_svg" viewBox="0 0 600 180" role="img" aria-label="누적 손익 그래프, 지금까지 ${sg(e.y)}"><line x1="0" x2="600" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-width="1.5"/>
      <polyline fill="none" stroke="var(--point)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${pts.map((p, i) => X(i).toFixed(1) + ',' + p.py.toFixed(1)).join(' ')}"/>
      <line id="bk_x" y1="0" y2="180" stroke="var(--dim)" stroke-width="1" visibility="hidden"/>
      <circle id="bk_c" cx="${X(pts.length - 1)}" cy="${e.py}" r="6" fill="var(--point)" stroke="var(--card)" stroke-width="3"/></svg>
      <div class="row" style="justify-content:space-between"><span class="note">처음</span><span class="note">가로줄 = 본전</span><span class="note">지금</span></div>`;
  }
  document.addEventListener('pointermove', e => {
    const s = e.target.closest && e.target.closest('#bk_svg'); if (!s || pts.length < 3) return;
    const r = s.getBoundingClientRect(), i = Math.max(0, Math.min(pts.length - 1, Math.round(((e.clientX - r.left) / r.width * 600 - 8) / (584 / (pts.length - 1))))), p = pts[i];
    const x = document.getElementById('bk_x'), c = document.getElementById('bk_c');
    x.setAttribute('x1', X(i)); x.setAttribute('x2', X(i)); x.setAttribute('visibility', 'visible'); c.setAttribute('cx', X(i)); c.setAttribute('cy', p.py);
    document.getElementById('bk_tip').textContent = p.d + ' · 누적 ' + sg(p.y);
  });


  const endDraft = () => !!(f && f.끝냄 && db.now && f.끝냄 === db.now.id);
  const feeLater = n => !!n.참가비필요 && !tk(n) && !num(n.바이인) && !n.바이인적음;
  function nowCard() {
    const n = db.now; if (!n) return '';
    const m = ran(), over = db.limit && spentNow() + kr(n, re1(n, n.바이인)) > db.limit;
    return `<div class="box now"><span class="sub">지금 치는 중 · ${esc([n.장소, n.이름].filter(Boolean).join(' ') || '이름 없음')}</span><div class="clock" id="bk_el">${hm(m)}</div>
      <div>${tk(n) ? `낸 티켓 <b>${esc(tkText(n))}</b> · ` : ''}쓴 돈 <b id="bk_nowcost">${feeLater(n) ? '끝낼 때 적기' : unk(n) ? '값 모름' : w(cost(n))}</b> <span class="sub">리바인 ${n.리바인}번</span></div>
      ${!tk(n) && lv1(n, '끝낼 때 바이인을') ? `<div class="note">${lv1(n, '끝낼 때 바이인을')}</div>` : ''}
      ${m > LONG ? '<div class="band">끝내기를 깜빡하셨나요? 끝내기를 누른 뒤 친 시간을 고쳐 주세요.</div>' : ''}
      ${over ? '<div class="note">⚠ 한 번 더 리바인하면 이번 달 한도를 넘습니다.</div>' : ''}
      <div class="row" style="margin-top:10px"><button data-b="bank.re" data-n="1">리바인 ＋1</button>${n.리바인 ? '<button data-b="bank.re" data-n="-1" aria-label="리바인 하나 빼기">−1</button>' : ''}<button class="main" style="flex:1" data-b="bank.${endDraft() ? 'back' : 'end'}">${endDraft() ? '끝내기 적다 멈춤 · 이어서' : ask === 'end' ? DROP : '끝내고 기록하기'}</button></div>
      <button class="sm" style="margin-top:8px" data-b="bank.drop">${ask === 'now' ? '한 번 더 누르면 없던 일로' : '잘못 눌렀어요'}</button></div>`;
  }
  setInterval(() => { if (db.now) ['bk_el', 'bk_el2'].forEach(id => { const e = document.getElementById(id); if (e) e.textContent = hm(ran()); }); }, 20000);


  const startable = t => { if (OH.PIN) return false; const day = OH.h.realDay(), s = OH.h.startMin(t);
    return t.날짜 === OH.h.addDay(day, -1) || t.날짜 === day && s != null && s - OH.h.nowMin() <= 60; };
  const tourAct = t => {
    if (db.now) return db.now.대회id === t.id ? '<button type="button" class="main" data-b="bank.endgo">치는 중 · 끝내고 상금 적기</button>' : '';
    if (t.날짜 === OH.h.addDay(OH.h.realDay(), -1)) return startable(t) ? `<button type="button" class="main" data-b="bank.log" data-id="${esc(t.id)}">이 대회 기록 남기기</button>` : '';
    return startable(t) ? `<button type="button" class="main" data-b="bank.quick" data-id="${esc(t.id)}">지금 치기 시작</button>` : '';
  };
  const todayNow = () => { const n = db.now; return !n ? '' : `<div class="bk-line" id="bk_line"><span>지금 치는 중 · <b>${esc(n.장소 || n.이름 || '이름 없음')}</b> · <span id="bk_el2">${hm(ran())}</span>째</span><button type="button" data-b="bank.endgo">끝내기</button></div>`; };
  function toast(id) {
    document.getElementById('bk_toast')?.remove();
    const e = document.createElement('div'); e.id = 'bk_toast'; e.setAttribute('role', 'status');
    e.innerHTML = `<span>기록을 시작했습니다. 이 폰에만 저장됩니다.</span><button type="button" data-b="bank.undo" data-id="${esc(id)}">되돌리기</button>`;
    document.body.appendChild(e); setTimeout(() => e.remove(), 10000);
  }

  let rcN = 0;
  const DIRTY = '적다 멈춘 값이 있습니다. 이 줄을 한 번 더 누르면 그 값을 버리고 이 기록을 엽니다.';
  function recent() {
    if (!db.recs.length) return '';
    const a = sorted().reverse(), n = rcN || 3, left = a.length - n;
    return `<div id="bk_recent"><h2>최근 기록</h2>${a.slice(0, n).map(r => row(r, 'recent') + (ask === 'edit:' + r.id ? `<div class="band soft" role="alert">${DIRTY}</div>` : '')).join('')}${left > 0 || rcN ? `<div class="row" style="margin-top:8px">${left > 0 ? `<button class="sm" data-b="bank.rc">${rcN ? `더 보기 (남은 ${left}개)` : `나머지 ${left}개 펼치기`}</button>` : ''}${rcN ? '<button class="sm" data-b="bank.rcx">접기</button>' : ''}</div>` : ''}</div>`;
  }

  let rep = false, repHide = true, repMsg = '';
  function repLines() {
    const m = OH.TODAY.slice(0, 7), rs = db.recs.filter(r => r.날짜.startsWith(m)), s = sum(rs), hide = repHide || db.hide, c = new Map();
    rs.forEach(r => { const p = r.장소.trim(); if (p) c.set(p, (c.get(p) || 0) + 1); });
    const top = Math.max(0, ...c.values()), names = [...c].filter(x => x[1] === top).map(x => x[0]);
    const money$ = x => hide ? '가림' : s.none ? '값 모름' : won(x) + '원';
    return { m, n: rs.length, head: mName(m) + ' 내 성적', rows: [['참가', s.n + '번'], ['쓴 돈', money$(s.buy + s.etc)], ['받은 돈', money$(s.prize)],
      ['가장 많이 간 매장', top ? names.slice(0, 2).join(' · ') + (names.length > 2 ? ' 밖 ' + (names.length - 2) + '곳' : '') + ' (' + top + '번)' : '적은 곳 없음'], ['입상', s.itm + '번']],
      foot: !hide && s.unk ? `값 모르는 기록 ${s.unk}개는 금액에서 뺐습니다` : '' };
  }
  const repText = () => { const o = repLines(); return [o.head].concat(o.rows.map(r => r[0] + ': ' + r[1]), o.foot || [], '— 오버레이 사냥꾼 내 기록').join('\n'); };
  function repPng() {
    const o = repLines(), c = document.createElement('canvas'); c.width = 720; c.height = 760; const g = c.getContext('2d');
    const line = (t, x, y, px, col, bold, max) => { do g.font = `${bold ? 700 : 400} ${px}px sans-serif`; while (max && g.measureText(t).width > max && --px > 18); g.fillStyle = col; g.fillText(t, x, y); };
    g.fillStyle = '#0C2240'; g.fillRect(0, 0, 720, 760); g.fillStyle = '#1E88E5'; g.fillRect(0, 0, 720, 14);
    line(o.head, 48, 98, 46, '#ffffff', true, 624);
    o.rows.forEach((r, i) => { const y = 170 + i * 108; line(r[0], 48, y, 26, '#A9BDD6'); line(r[1], 48, y + 50, 44, '#ffffff', true, 624); });
    if (o.foot) line(o.foot, 48, 704, 22, '#A9BDD6', false, 624);
    line('오버레이 사냥꾼 · 내가 적은 기록', 48, 736, 22, '#1E88E5', true);
    c.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = '내성적_' + o.m + '.png'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }, 'image/png');
  }
  function repBox() {
    if (!db.recs.length) return '';
    if (!rep) return '<button style="width:100%;margin-top:10px" data-b="bank.rep">📄 이번 달 내 성적 한 장</button>';
    const o = repLines();
    return `<div class="box" id="bk_rep">${o.n ? `<b>${o.head}</b>${o.rows.map(r => `<div class="kv"><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join('')}${o.foot ? `<div class="note">${o.foot}</div>` : ''}
      <div class="row" style="margin-top:8px">${db.hide ? '<span class="sub">금액 가리기를 켜 두셔서 금액은 가립니다</span>' : `<button class="sm${repHide ? ' on' : ''}" data-b="bank.rephide" aria-pressed="${repHide}">${repHide ? '✔ ' : ''}금액 가리기</button>`}</div>
      <div class="row" style="margin-top:8px"><button class="main" data-b="bank.reppng">그림으로 저장</button><button data-b="bank.repcopy">글 복사</button></div>
      ${repMsg ? `<div class="sub" role="status">${repMsg}</div>` : ''}` : '<div class="note">이번 달에 적은 기록이 아직 없습니다.</div>'}
      <button class="sm" style="margin-top:8px" data-b="bank.rep">접기</button></div>`;
  }

  function row(r, to) {
    const sub = [r.종류, r.이름 && r.장소, tk(r) ? '🎫 ' + tkText(r) : '', r.얼리받음 ? '얼리 할인' : '', r.리바인 ? '리바인 ' + r.리바인 + '번' : '', r.분 ? hm(r.분) : '', r.순위 ? r.순위 + '등' + (r.엔트리 ? '/' + won(r.엔트리) + '엔트리' : '') : '', r.참가권 ? '🎟 ' + r.참가권 : '', r.통화 !== 'KRW' ? (r.환율 ? CUR[r.통화][0] : '⚠ 환율 없음') : '', r.핸드 ? '🃏 핸드' : ''].filter(Boolean).join(' · ');
    return `<button class="trow" data-b="bank.${to === 'recent' ? 'recent' : 'edit'}" data-id="${r.id}"><span class="t">${md(r.날짜)}<span class="sub"> ${DOW[dOf(r.날짜).getDay()]}</span></span><span class="n"><span>${OH.h.plgName(String(r.장소 || '').trim())}${esc(r.이름 || r.장소) || '이름 없음'}</span><span class="sub">${esc(sub)}</span></span><span class="m">${unk(r) ? '값 모름' : sg(net(r))}</span></button>`;
  }
  function cal() {
    const y = +month.slice(0, 4), mo = +month.slice(5), first = new Date(y, mo - 1, 1).getDay(), last = new Date(y, mo, 0).getDate(), d = {};
    db.recs.forEach(r => { if (r.날짜.startsWith(month)) d[r.날짜] = unk(r) ? (d[r.날짜] ?? null) : (d[r.날짜] || 0) + net(r); });
    return `<div class="cal">${DOW.map(x => `<span class="h">${x}</span>`).join('')}${'<span></span>'.repeat(first)}${Array.from({ length: last }, (_, i) => {
      const s = month + '-' + String(i + 1).padStart(2, '0'), has = s in d;
      return `<button data-b="bank.day" data-d="${s}" class="${has ? 'has' : ''}${day === s ? ' on' : ''}" aria-label="${mo}월 ${i + 1}일 ${has ? d[s] == null ? '값 모름' : sg(d[s]) : '기록 없음'}">${i + 1}${has ? `<b>${d[s] == null ? '?' : short(d[s])}</b>` : ''}</button>`;
    }).join('')}</div>`;
  }
  const BAND = [[5e4, '50,000까지'], [1e5, '50,000~100,000'], [3e5, '100,000~300,000'], [1e6, '300,000~1,000,000'], [Infinity, '1,000,000 넘음']];
  const DIM = {
    월: r => [r.날짜.slice(0, 7), mName(r.날짜.slice(0, 7))],
    주: r => { const d = dOf(r.날짜); const m = isoD(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)); return [m, md(m) + '부터 한 주']; },
    장소: r => [r.장소 || '~', r.장소 || '장소 안 적음'], 요일: r => { const x = (dOf(r.날짜).getDay() + 6) % 7; return [x, DOW[(x + 1) % 7] + '요일']; },
    종류: r => [r.종류, r.종류 === '새틀' ? '새틀라이트' : '대회'], 바이인: r => { if (tk(r)) return [99, '티켓 바인']; const i = BAND.findIndex(b => kr(r, r.바이인) <= b[0]); return [i, BAND[i][1]]; } };
  function stats() {
    const s = sum(db.recs), g = new Map();
    db.recs.forEach(r => { const [key, l] = DIM[by](r); g.has(key) || g.set(key, { l, rs: [] }); g.get(key).rs.push(r); });
    let ks = [...g.keys()]; if (by === '월' || by === '주') ks.sort().reverse(); else if (by === '장소') ks.sort((a, b) => g.get(b).rs.length - g.get(a).rs.length); else ks.sort((a, b) => a < b ? -1 : 1);
    const box = (t, x, id) => `<div class="box"><span class="sub">${t}</span><b${id ? ` id="${id}"` : ''}>${x}</b></div>`;
    return `<div class="big3">${box('시간당 손익', s.hour == null ? '—' : sg(s.hour), 'bk_hour')}${box('한 번 평균 손익', s.avg == null ? '—' : sg(s.avg), 'bk_avg')}${box('친 시간', s.min ? hm(s.min) : '—', 'bk_min')}${box('돈을 번 대회', pct(s.winr))}</div>
      <div class="note">시간당 손익은 친 시간을 적은 기록만 놓고 셉니다.</div>
      <h2>묶어 보기</h2><div class="chips">${Object.keys(DIM).map(x => `<button data-b="bank.by" data-v="${x}" class="${by === x ? 'on' : ''}" aria-pressed="${by === x}">${x === '바이인' ? '바이인 크기' : x}</button>`).join('')}</div>
      ${unkLine(s)}
      ${ks.map(key => { const q = g.get(key), t = sum(q.rs); return `<div class="trow grp"><span class="n"><span>${esc(q.l)}</span><span class="sub">${t.n}번 · 수익률 ${pct(t.roi)}${t.min ? ' · ' + hm(t.min) : ''}${t.unk ? ' · 값 모름 ' + t.unk + '개' : ''}</span></span><span class="m">${tot$(t)}</span></div>`; }).join('') || '<div class="note">아직 기록이 없습니다.</div>'}
      <div class="note">횟수가 적을 때는 실력보다 운이 크게 보입니다. 몇 번 안 친 곳의 숫자는 참고만 하세요.</div>`;
  }

  const wallet = () => OH.ON('tick') && OH.BLOCKS.tick && OH.BLOCKS.tick.spend || null;
  const spendArgs = r => [r.id, r.장소, r.날짜, tks(r), r.티켓이름];
  function spendBox(rid, note = '') {
    const w = wallet(), r = rid && db.recs.find(x => x.id === rid), p = w && r && tk(r) && w.plan(...spendArgs(r));
    return p ? `<div class="band soft" id="bk_spend">${note}${p.list.map(x => `<div>${esc(x.이름)} · ${x.c}장</div>`).join('')}${p.모자람 ? `<div>적어 둔 이용권이 ${p.모자람}장 모자랍니다.</div>` : ''}<button type="button" class="main" style="width:100%;min-height:44px;margin-top:8px" data-b="bank.spend" data-id="${esc(r.id)}">내 이용권에서 ${p.n}장 빼기</button></div>` : '';
  }
  function home() {
    const tot = sum(db.recs), now = db.start + tot.net, spent = spentNow();
    const rs = sorted().reverse().filter(r => day ? r.날짜 === day : all || r.날짜.startsWith(month)), s = sum(rs), over = db.limit && spent > db.limit;
    const age = d => (dOf(OH.TODAY) - dOf(d)) / 864e5, shown = v === 'home' && f && rs.some(r => r.id === f.id);
    const old = db.recs.length && (db.saved ? age(db.saved) >= 30 : db.recs.length >= 5 || age(sorted()[0].날짜) >= 30) && !(db.mute && age(db.mute) < 30);
    return `<div class="mn" style="margin-top:0"><h1 style="margin:0">내 대회 기록</h1><button class="sm" data-b="bank.hide" aria-pressed="${db.hide}">${db.hide ? '금액 보기' : '금액 가리기'}</button></div><div class="sub" style="margin-bottom:8px">🔒 이 폰에만 저장됩니다. 나만 봅니다.</div>${OH.store.set('_t', 1) ? (OH.store.del('_t'), '') : '<div class="band" role="alert" id="bk_block">⚠ 지금 여신 창에서는 저장이 안 됩니다. 비공개(시크릿) 창이면 보통 창으로 열어 주세요.</div>'}${pend ? `<div class="band soft" role="alert" id="bk_ask"><b>기록 ${pend.n}건을 가져옵니다.</b> 지금 있는 ${db.recs.length}건은 그대로 둡니다.<div class="row" style="margin-top:8px"><button class="main" data-b="bank.yes">가져오기</button><button data-b="bank.no">그만두기</button></div></div>` : ''}${msg ? `<div class="band soft" role="status">${esc(msg)}</div>` : ''}${spendBox(wrote)}
      <div id="bk_top">${nowCard()}
      <div class="card big"><span class="sub">${db.start ? '지금 내 뱅크롤' : '지금까지 손익'}</span><div class="hero" id="bk_now">${db.start ? w(now) : tot$(tot)}</div>
        <span class="sub">${db.start ? `시작 ${w(db.start)} · 손익 ${tot$(tot)}` : '시작 뱅크롤(홀덤에 쓰려고 떼어 둔 돈)을 적으면 지금 남은 돈이 보입니다'}</span>${db.start || db.hide ? '' : '<button type="button" data-b="bank.tostart" style="margin:4px 0 8px">시작 뱅크롤 적기 ↓</button>'}${unkLine(tot, 'bk_unkall')}
        ${v !== 'form' && f && !endDraft() && (f.id ? !shown : dirty()) ? `<button class="main" data-b="bank.back" style="margin-bottom:8px">${f.id ? '고치던' : '적던'} 기록 이어서 하기 ›</button><button data-b="bank.add">${ask === 'add:' ? DROP : '＋ 새로 기록하기'}</button>` : `<button class="main" data-b="bank.add">${ask === 'add:' ? DROP : '＋ 대회 기록하기'}</button>`}</div>${old ? `<div class="band soft" id="bk_old">${db.saved ? '파일로 보관한 지 한 달이 넘었습니다.' : '아직 파일로 보관한 적이 없습니다.'} 폰을 바꾸거나 잃어버리면 기록이 사라집니다.<div class="row" style="margin-top:8px"><button data-b="bank.out">파일로 보관</button><button data-b="bank.mute">닫기</button></div></div>` : ''}${recent()}${repBox()}${db.recs.length ? '' : `<button style="width:100%;margin-top:10px" data-b="${OH.ON('my') ? 'my.go' : 'bank.pick'}" data-at="pick">폰을 바꾸셨나요? 다른 폰 기록 가져오기</button>`}
      ${db.limit ? `<div class="band${over ? '' : ' soft'}" id="bk_limit">${over ? `⚠ 이번 달 한도를 ${w(spent - db.limit)} 넘었습니다` : `이번 달 ${w(spent)} 씀 · 한도까지 ${w(db.limit - spent)} 남음`}</div>` : ''}
      </div>
      <div class="chips" style="margin-top:12px">${[['home', '기록'], ['stat', '통계']].map(([x, l]) => `<button data-b="bank.view" data-v="${x}" class="${v === x ? 'on' : ''}" aria-pressed="${v === x}">${l}</button>`).join('')}</div>
      ${v === 'stat' ? stats() : `<div class="box">${chart()}</div>
      <div class="mn">${all ? '<b>전체 기간</b>' : `<button class="sm" data-b="bank.mon" data-n="-1" aria-label="앞 달">‹</button><b>${mName(month)}</b><button class="sm" data-b="bank.mon" data-n="1" aria-label="다음 달">›</button>`}<button class="sm${all ? ' on' : ''}" data-b="bank.all">${all ? '달마다 보기' : '전체 보기'}</button></div>
      ${all ? '' : cal()}${day ? `<div class="mn"><b>${md(day)} 하루</b><span class="row"><button class="sm" data-b="bank.add" data-d="${day}">${ask === 'add:' + day ? DROP : '＋ 이날 기록'}</button><button class="sm" data-b="bank.day" data-d="${day}">한 달 보기</button></span></div>` : ''}
      ${unkLine(s, 'bk_unk')}<div class="big3"><div class="box"><span class="sub">순손익${s.etc ? '<br>교통·식비까지 뺌' : ''}</span><b id="bk_net">${tot$(s)}</b></div><div class="box"><span class="sub">수익률(ROI)<br>바이인 대비 번 돈</span><b id="bk_roi">${pct(s.roi)}</b></div>
        <div class="box"><span class="sub">쓴 돈${s.etc ? '<br>바이인 + 교통·식비' : ''}</span><b>${w(s.buy + s.etc)}</b></div><div class="box"><span class="sub">받은 상금</span><b>${w(s.prize)}</b></div>
        <div class="box"><span class="sub">참가</span><b>${s.n}번</b></div><div class="box"><span class="sub">인머니율<br>상금 받은 비율</span><b>${pct(s.rate)}</b></div></div>
      ${s.seat ? `<div class="note">🎟 참가권 ${s.seat}번 땀 — 인머니에는 세고, 현금 손익에는 넣지 않습니다.</div>` : ''}
      ${s.tick ? `<div class="note">🎫 티켓 바인 ${s.tick}장 — 산 값을 적은 것만 쓴 돈과 수익률에 넣습니다.</div>` : ''}
      <h2>기록</h2>${rs.length ? rs.map(r => row(r) + (ask === 'edit:' + r.id ? '<div class="band soft" role="alert" id="bk_drop">적다 멈춘 값이 있습니다. 이 줄을 한 번 더 누르면 그 값을 버리고 이 기록을 엽니다.</div>' : '') + (shown && f.id === r.id ? '<button class="main" style="width:100%;margin:6px 0" data-b="bank.back">고치던 기록 이어서 하기 ›</button>' : '')).join('') : '<div class="note">이 기간에는 기록이 없습니다.</div>'}
      <div id="bk_fit">${fit(now)}</div>`}
      ${OH.slot('bankTop')}<h2>내 설정</h2>${db.hide ? '<div class="note">금액을 가려 둔 동안에는 설정 숫자도 가립니다.</div>' : `<div class="form" data-form="bank"><label>시작 뱅크롤 (원)<input inputmode="numeric" data-f="start" value="${db.start || ''}" placeholder="예: 3000000"></label>
        <label>한 달 한도 (원)<input inputmode="numeric" data-f="limit" value="${db.limit || ''}" placeholder="예: 500000"></label></div><div id="bk_setmsg" role="alert"></div>`}
      <div class="row" style="margin-top:10px"><button data-b="bank.out">파일로 보관</button><button data-b="bank.pick">파일 불러오기</button><button data-b="bank.csv">엑셀 표로 받기</button></div>${OH.ON('my') ? '<button style="width:100%;margin-top:8px" data-b="my.go">내 정보 · 즐겨찾기·핸드까지 한 번에 옮기기 ›</button>' : ''}
      <div data-form="bank" hidden><input type="file" id="bk_file" accept=".json,application/json" data-f="file"></div>
      ${db.now ? `<div class="note">${NOW}</div>` : ''}<div class="note">폰을 바꾸거나 인터넷 기록을 지우면 사라집니다. 가끔 '파일로 보관'을 눌러 두세요.<br>본인이 적는 기록용 숫자입니다. 여기서 돈이 오가지 않습니다.<br>수익률은 바이인만 놓고 계산하고, 순손익은 교통·식비까지 뺀 숫자입니다.</div>`;
  }
  function paint() {
    const t = document.createElement('div'); t.innerHTML = home();
    ['bk_top', 'bk_fit'].forEach(id => { const a = document.getElementById(id), b = t.querySelector('#' + id); if (a && b) a.replaceWith(b); });
  }
  function fit(now) {
    if (!db.start) return '';
    if (now <= 0) return '<h2>내 뱅크롤에 맞는 바이인</h2><div class="box">정해 둔 뱅크롤을 다 썼습니다. 새로 시작할 금액을 정하기 전에 쉬어 가는 것도 방법입니다.</div>';
    const list = B.toursOf(null, OH.TODAY).filter(t => num(t.바이인원)), c = n => list.filter(t => num(t.바이인원) <= now / n).length;
    return `<h2>내 뱅크롤에 맞는 바이인</h2><div class="box"><div class="kv"><span>넉넉하게 <span class="sub">(100번 칠 수 있는)</span></span><b>${w(Math.floor(now / 100))} 이하</b></div>
      <div class="kv"><span>조금 세게 <span class="sub">(50번 칠 수 있는)</span></span><b>${w(Math.floor(now / 50))} 이하</b></div>
      <div class="note">흔히 쓰는 어림 기준이지 정답은 아닙니다. 리바인할 생각이면 그만큼 더 낮게 잡으세요.${list.length ? ` 바이인이 적힌 오늘 대회 ${list.length}개 중 넉넉하게 ${c(100)}개 · 조금 세게 ${c(50)}개.` : ''}</div></div>`;
  }
  const NUMS = ['티켓', '얼리장', '바이인', '리바인', '경비', '상금', '순위', '엔트리'];
  const reAsk = () => tk(f) ? '리바인 한 번에 몇 장 냈는지 적어 주세요' : '리바인 한 번에 낸 돈을 적어 주세요';
  const badMoney = () => Object.keys(f.못읽음 || {})[0];
  const earlyOver = () => !!f.얼리받음 && !tk(f) && num(f.얼리) > num(f.바이인);

  const needFee = () => !!f.참가비필요 && !tk(f) && !num(f.바이인) && !f.바이인적음;
  const nofee = () => f && f.참가비글 ? '이용권·포인트로 내는 곳입니다. 실제로 쓴 돈을 원으로 적어 주세요' : (OH.h.shopMoney() ? '참가비가 포스터에 없습니다. ' : '') + '실제로 쓴 돈을 원으로 적어 주세요';
  const goField = key => setTimeout(() => { const e = document.querySelector(`#list [data-f="${key}"]`); if (e) { e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); } }, 0);
  const yday = () => OH.h.addDay(OH.TODAY, -1), morning = () => { const h = new Date().getHours(); return h >= 6 && h < 12; };
  const picks = () => !isDay(f.날짜) ? [] : B.toursOf(null, f.날짜).concat(isNew() && f.날짜 === OH.TODAY && morning() ? B.toursOf(null, yday()) : []).sort(OH.h.byTime);
  const favs = () => { const a = OH.store.get('즐겨찾기', []); return Array.isArray(a) ? a : []; };
  const options = all => { const fv = favs(), now = all.filter(t => t.날짜 === f.날짜 || t.id === f.고른), ts = now.filter(t => !fv.includes(t.펍)); return '<option value="">직접 적기</option>' + [['★ 즐겨찾기', now.filter(t => fv.includes(t.펍))], ['본 대회', ts.filter(t => !isSat(t))], ['새틀라이트 (참가권 따는 대회)', ts.filter(isSat)], ['어제 대회', all.filter(t => !now.includes(t))]].map(([l, a]) => a.length ? `<optgroup label="${l}">${opt(a)}</optgroup>` : '').join(''); };
  const opt = ts => ts.map(t => `<option value="${esc(t.id)}"${f && f.고른 === t.id ? ' selected' : ''}>${esc([t.시작, (B.pubById[t.펍] || {}).이름, OH.h.shown(t).이름].filter(Boolean).join(' '))}</option>`).join('');
  const isNew = () => !f.id && !f.끝냄, hideIf = x => x ? ' style="display:none"' : '';
  function byDate() {
    const ts = picks(), box = document.getElementById('bk_pick');
    if (box) { box.style.display = ts.length ? '' : 'none'; box.querySelector('select').innerHTML = options(ts); }
    ['bk_go', 'bk_gonote'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = f.날짜 === OH.TODAY ? '' : 'none'; });
  }
  const live = () => badMoney() ? `⚠ ${MLABEL[badMoney()] || badMoney()} 금액을 읽지 못했습니다. ${HOWTO}` : needFee() ? '⚠ ' + nofee() : reUnk(f) ? reAsk() : tk(f) && !num(f.티켓) ? '이용권 몇 장으로 들어갔는지 적어 주세요' : unk(f) ? `낸 티켓 <b>${esc(tkText(f))}</b> · 산 값 <b>모름</b> — 손익 합계에서 빠집니다` : f.통화 !== 'KRW' && !f.환율 ? '환율을 적으면 손익이 원으로 나옵니다' : `${tk(f) ? `낸 티켓 <b>${esc(tkText(f))}</b> · ` : ''}쓴 돈 <b>${w(cost(f))}</b> · 이날 손익 <b>${sg(net(f))}</b>`;
  function form() {
    const ts = picks(), c = CUR[f.통화], fresh = isNew();
    const N = (key, l, p, under = '') => `<label>${l}<input inputmode="numeric" data-f="${key}" value="${esc((f.못읽음 || {})[key] ?? (f[key] || (key === '바이인' && f.바이인적음 ? '0' : '')))}" placeholder="${p}">${under}</label>`;
    const seat = `<label class="wide">딴 참가권 <span class="sub">있을 때만 · 현금 손익에는 안 들어감</span><input data-f="참가권" maxlength="60" value="${esc(f.참가권)}" placeholder="예: 메인 이벤트 참가권 1장"></label>`;
    const places = [...new Set(db.recs.map(r => r.장소).filter(Boolean))].slice(-30);
    return `<button class="sm" data-b="bank.home">‹ 내 기록</button><h1 style="margin-top:12px">${f.id ? '기록 고치기' : f.끝냄 ? '끝내고 기록하기' : '대회 기록하기'}</h1>${db.hide ? '<div class="note" id="bk_seen">금액 가리기를 켜 두셨지만, 적고 고치는 이 화면에는 금액이 보입니다.</div>' : ''}${f.id ? spendBox(f.id, '<div class="sub">저장해 둔 값으로 셈합니다</div>') : ''}${f.id ? `<button style="width:100%;margin-bottom:10px" data-b="bank.same">${ask === 'same' ? '한 번 더 누르면 고친 값을 버립니다' : '같은 대회로 새로 적기'}</button>` : ''}${msg ? `<div class="band soft" role="alert">${esc(msg)}</div>` : ''}
      <div class="chips">${['대회', '새틀'].map(x => `<button data-b="bank.kind" data-v="${x}" class="${f.종류 === x ? 'on' : ''}" aria-pressed="${f.종류 === x}">${x === '새틀' ? '새틀라이트' : '본 대회'}</button>`).join('')}</div>
      <div class="note" style="margin:-4px 0 10px">${f.종류 === '새틀' ? '새틀라이트 = 큰 대회 <b>참가권을 따려고</b> 치는 대회입니다.' : '본 대회 = <b>상금을 놓고</b> 치는 대회입니다. 참가권을 따는 대회면 새틀라이트를 눌러 주세요.'}</div>
      <div class="form" data-form="bank"><div class="wide bk-day"><label>날짜<input type="date" data-f="날짜" min="2000-01-01" max="2099-12-31" value="${esc(f.날짜)}"></label><button type="button" data-b="bank.yday" class="${f.날짜 === yday() ? 'on' : ''}" aria-pressed="${f.날짜 === yday()}">어제 ${md(yday())}</button></div>
        <label class="wide" id="bk_pick"${hideIf(!ts.length)}>이날 대회에서 고르기 <span class="sub">${OH.h.shopMoney() ? '펍·이름·참가비가' : '펍·이름이'} 저절로 들어갑니다</span><select data-f="고르기">${options(ts)}</select></label>
        <label>펍·장소<input data-f="장소" maxlength="40" list="bk_places" value="${esc(f.장소)}"></label><datalist id="bk_places">${places.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
        <label>대회 이름<input data-f="이름" maxlength="60" value="${esc(f.이름)}"></label>
        <div class="wide"><div class="sub" style="margin-bottom:6px">무엇으로 참가했나요?${f.참가비글 ? ` · 적힌 참가비: <b>${esc(OH.h.feeText ? OH.h.feeText(f.참가비글) : f.참가비글)}</b>` : ''}</div><div class="chips" style="margin:0">${[['티켓', '🎫 참가권·티켓'], ['돈', '💵 돈']].map(([x, l]) => `<button type="button" data-b="bank.how" data-v="${x}" class="${(tk(f) ? '티켓' : '돈') === x ? 'on' : ''}" aria-pressed="${(tk(f) ? '티켓' : '돈') === x}">${l}</button>`).join('')}<button type="button" data-b="bank.early" class="${f.얼리받음 ? 'on' : ''}" aria-pressed="${!!f.얼리받음}">${f.얼리받음 ? '✔ ' : ''}얼리 할인 받음</button></div></div>
        ${tk(f) ? `<label>참가권 이름<input data-f="티켓이름" maxlength="40" value="${esc(f.티켓이름 || '')}" placeholder="예: WPL 메인 이벤트 참가권"></label>${N('티켓', '한 번 바인에 몇 장?', '몇 장')}<label class="wide">이용권 한 장 산 값 (${c[1]}) <span class="sub">공짜로 받았으면 0 · 모르면 비움</span><input inputmode="numeric" data-f="티켓값" value="${esc((f.못읽음 || {}).티켓값 ?? f.티켓값 ?? '')}" placeholder="비우면 '값 모름'"></label>` : N('바이인', `바이인 (${c[1]})`, '')}${N('리바인', '리바인 횟수', '0')}
        ${needFee() ? `<div class="band wide" id="bk_nofee" role="alert">${nofee()} <span class="sub">(돈을 안 냈으면 0)</span></div>` : ''}
        ${f.리바인글 ? `<label class="wide">${tk(f) ? '리바인 한 번에 몇 장?' : `리바인 한 번에 낸 돈 (${c[1]})`} <span class="sub">적힌 글: ${esc(f.리바인글)}</span><input inputmode="numeric" data-f="리바인값" value="${esc((f.못읽음 || {}).리바인값 ?? f.리바인값 ?? '')}" placeholder="리바인했으면 적어 주세요"></label>` : ''}
        ${f.얼리받음 ? tk(f) ? N('얼리장', '얼리로 덜 낸 장수', '0') : N('얼리', `얼리 할인 금액 (${c[1]})`, '예: 10,000', `<span class="note" id="bk_over" role="alert"${earlyOver() ? '' : ' hidden'}>얼리 할인이 바이인보다 큽니다</span>`) : ''}
        ${!tk(f) ? `<div class="note wide" id="bk_lv1"${lv1(f, '바이인 칸을') ? '' : ' hidden'}>${lv1(f, '바이인 칸을')}</div>` : ''}
        <label${f.통화 === 'KRW' ? ' class="wide"' : ''}>${tk(f) ? '상금·경비의 돈 종류' : '돈 종류'}<select data-f="통화">${Object.keys(CUR).map(x => `<option value="${x}"${f.통화 === x ? ' selected' : ''}>${CUR[x][0]}</option>`).join('')}</select></label>
        ${f.통화 !== 'KRW' ? `<label>환율 — ${c[2]}${c[1]}이 몇 원?<input inputmode="decimal" data-f="환율" value="${f.환율 || ''}" placeholder="그날 환율"></label>` : ''}
        ${N('상금', `받은 상금 (${c[1]})`, '0')}${N('경비', `교통·식비 (${c[1]})`, '0')}
        ${f.종류 === '새틀' ? seat : ''}
        <label class="wide">친 시간 (시간) <span class="sub">3시간 반이면 3.5</span><input inputmode="decimal" data-f="시간" value="${f.분 ? +(f.분 / 60).toFixed(2) : ''}" placeholder="안 적어도 됩니다"></label></div>
      ${f.분 > LONG ? '<div class="band" id="bk_long">친 시간이 아주 깁니다. 끝내기를 늦게 눌렀다면 고쳐 주세요.</div>' : ''}
      <button class="sm" style="margin:12px 0" data-b="bank.more" aria-expanded="${more}">${more ? '접기' : '순위·참가권·핸드·메모도 적기'}</button>
      ${more ? `<div class="form" data-form="bank">${N('순위', '내 순위', '')}${N('엔트리', '전체 엔트리', '')}
        ${f.종류 === '새틀' ? '' : seat}
        <label class="wide">기억할 핸드<textarea data-f="핸드" maxlength="300" placeholder="예: BTN A♦J♦ 20BB, 플랍 J-7-2 올인 → 이김">${esc(f.핸드)}</textarea></label>${OH.slot('bankHand', f)}
        <label class="wide">메모<textarea data-f="메모" maxlength="300">${esc(f.메모)}</textarea></label></div>` : ''}
      <div class="live" id="bk_live">${live()}</div>
      <div class="row" style="margin-top:12px"><button class="main" style="flex:1" data-b="bank.save">저장</button>${fresh ? `<button data-b="bank.go" id="bk_go"${hideIf(f.날짜 !== OH.TODAY)}>지금 치기 시작</button>` : ''}${f.id ? `<button data-b="bank.del">${ask === f.id ? '한 번 더 누르면 지워집니다' : '지우기'}</button>` : ''}</div>
      ${fresh ? `<div class="note" id="bk_gonote"${hideIf(f.날짜 !== OH.TODAY)}>'지금 치기 시작'을 누르면 치는 시간이 저절로 재지고, 리바인은 단추 하나로 더합니다.</div>` : ''}`;
  }
  const top = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; }, 0);
  const down = (text, type, name) => { const u = URL.createObjectURL(new Blob([text], { type })), l = document.createElement('a'); l.href = u; l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const cell = x => { let s = String(x ?? ''); if (typeof x === 'string' && /^\s*[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  function csv() {
    const H = ['날짜', '종류', '장소', '이름', '돈 종류', '환율', '바이인', '리바인', '경비', '상금', '쓴 돈(원)', '받은 상금(원)', '손익(원)', '친 시간(분)', '순위', '엔트리', '참가권', '핸드', '메모', '바인 방식', '티켓 이름', '낸 티켓(장)', '얼리 할인', '이용권 한 장 산 값'];
    return '\ufeff' + [H].concat(sorted().map(r => [r.날짜, r.종류, r.장소, r.이름, CUR[r.통화][0], r.환율 || '', r.바이인, r.리바인, r.경비, r.상금, unk(r) ? '값 모름' : cost(r), prize(r), unk(r) ? '값 모름' : net(r), r.분 || '', r.순위 || '', r.엔트리 || '', r.참가권, r.핸드, r.메모, tk(r) ? '티켓' : '돈', r.티켓이름, tk(r) ? tks(r) : '', r.얼리받음 ? (tk(r) ? r.얼리장 + '장' : r.얼리) : '', tk(r) ? r.티켓값 ?? '값 모름' : ''])).map(a => a.map(cell).join(',')).join('\r\n');
  }
  function bad() {
    if (!isDay(f.날짜)) return '날짜를 골라 주세요.';
    if (f.날짜 < '2000-01-01') return '날짜의 연도를 다시 확인해 주세요.';
    if (badMoney()) return `${MLABEL[badMoney()] || badMoney()} 금액을 읽지 못했습니다. ${HOWTO}`;
    if (needFee()) return nofee() + '.';
    if (reUnk(f)) return reAsk() + '.';
    if (tk(f) && !num(f.티켓)) return '이용권 몇 장으로 들어갔는지 적어 주세요.';
    if (!String(f.이름).trim() && !String(f.장소).trim() && !num(f.바이인) && !num(f.경비) && !num(f.상금)) return '장소·대회 이름이나 금액을 하나는 적어 주세요.';
    if (f.통화 !== 'KRW' && !dec(f.환율)) return '환율을 적어 주세요. 그래야 손익을 원으로 셉니다.';
    return '';
  }
  const rates = () => f.통화 === 'KRW' ? db.rates : Object.assign({}, db.rates, { [f.통화]: dec(f.환율) });
  function act(a, d, el) { const x = step(a, d, el); hold(); return x; }
  const DROP = '한 번 더 누르면 적던 값을 버립니다';
  const ending = () => Object.assign(clean(db.now), extra(db.now), { id: '', 끝냄: db.now.id, 분: Math.min(6000, ran()) });
  function dirty() {
    if (!f) return false;
    if (f.id) { const r = db.recs.find(x => x.id === f.id); return !!r && JSON.stringify(clean(f)) !== JSON.stringify(clean(r)); }
    return !!(f.장소 || f.이름 || num(f.바이인) || num(f.티켓) || num(f.상금) || num(f.경비) || f.메모 || f.핸드);
  }
  function step(a, d, el) {
    if (a === 'tostart') { const i = document.querySelector('#list [data-f="start"]'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); } return false; }
    if (a === 'recent') a = 'edit';
    const key = a === 'log' ? 'log:' + d.id : a === 'add' ? 'add:' + (d.d || '') : a === 'edit' ? 'edit:' + d.id : a === 'same' || a === 'end' ? a : '';
    if (a === 'edit' && f && f.id === d.id && dirty()) { ask = msg = ''; v = 'form'; top(); return; }
    if (key && ask !== key && dirty()) { ask = key; msg = ''; if (a === 'log') { if (el) el.textContent = DROP; return false; } return; }
    if (a !== 'del' && a !== 'drop') ask = '';
    if (a !== 'pick') msg = '';
    const offered = wrote; wrote = '';
    if (a === 'quick') {
      const t = B.tourById(d.id); if (!t || db.now || !startable(t)) return false;
      const n = clean({ 날짜: t.날짜 }); pickInto(n, t); n.대회id = t.id;
      if (!put({ now: Object.assign(clean(n), extra(n), { 켠때: Date.now() }) })) { OH.S.tab = 'bank'; v = 'home'; return; }
      if (el && el.closest('#ttp')) el.outerHTML = tourAct(t);
      toast(db.now.id);
    } else if (a === 'undo') {
      document.getElementById('bk_toast')?.remove();
      if (!db.now || db.now.id !== d.id) return false;
      const t = B.tourById(db.now.대회id); if (endDraft()) f = null;
      if (!put({ now: null })) return;
      const b = document.querySelector('#ttp [data-b="bank.endgo"]'); if (b && t) b.outerHTML = tourAct(t);
    } else if (a === 'endgo') {
      if (!db.now) return false;
      const pop = document.getElementById('ttp'); if (pop) pop.className = '';
      document.getElementById('bk_toast')?.remove();
      OH.S.tab = 'bank'; OH.S.pub = null;
      if (!endDraft() && dirty()) { v = 'home'; ask = 'end'; msg = '적다 멈춘 다른 기록이 있습니다. 끝내려면 아래 단추를 한 번 더 눌러 주세요.'; top(); return; }
      if (!endDraft()) { f = ending(); more = false; }
      v = 'form'; goField('상금');
    } else if (a === 'yday') { if (f) f.날짜 = f.날짜 === yday() ? OH.TODAY : yday(); }
    else if (a === 'rc') rcN = rcN ? rcN + 30 : 30;
    else if (a === 'rcx') rcN = 0;
    else if (a === 'rep') { rep = !rep; repHide = true; repMsg = ''; }
    else if (a === 'rephide') { repHide = !repHide; repMsg = ''; }
    else if (a === 'reppng') { repPng(); repMsg = '그림을 만들었습니다. 저장이 안 되면 이 화면을 찍어 주세요.'; }
    else if (a === 'repcopy') {
      const say = x => { repMsg = x; OH.render(); }, no = () => say('복사하지 못했습니다. 이 화면을 찍어 주세요.');
      try { navigator.clipboard.writeText(repText()).then(() => say('복사했습니다. 붙여 넣으시면 됩니다.'), no); } catch (e) { no(); }
      return false;
    }
    else if (a === 'log') { const t = B.tourById(d.id); if (!t) return false; f = clean({ 날짜: t.날짜 }); f.id = ''; pickInto(f, t); more = false; v = 'form'; const pop = document.getElementById('ttp'); if (pop) pop.className = ''; OH.S.tab = 'bank'; OH.S.pub = null; top(); }
    else if (a === 'add') { f = clean({ 날짜: d.d && isDay(d.d) ? d.d : OH.TODAY }); f.id = ''; more = false; v = 'form'; top(); }
    else if (a === 'edit') { const r = db.recs.find(x => x.id === d.id); if (!r) return; f = Object.assign({}, r); more = !!(r.순위 || r.엔트리 || r.참가권 || r.핸드 || r.메모); v = 'form'; top(); }
    else if (a === 'home') { v = 'home'; f = null; top(); }
    else if (a === 'same') {
      const r = db.recs.find(x => f && x.id === f.id); if (!r) return;
      f = clean({ 날짜: OH.TODAY, 종류: r.종류, 장소: r.장소, 이름: r.이름, 통화: r.통화, 환율: db.rates[r.통화] || r.환율, 방식: r.방식, 티켓이름: r.티켓이름, 티켓: r.티켓, 바이인: r.바이인, 리바인글: r.리바인글, 리바인값: r.리바인값 }); f.id = ''; f.바이인적음 = r.방식 !== '티켓' && !r.바이인; more = false; top();
    } else if (a === 'mute') put({ mute: OH.TODAY });
    else if (a === 'yes') { if (!pend) return; const n = join(pend.o); if (n >= 0) msg = n + '개를 불러왔습니다.'; pend = null; top(); }
    else if (a === 'no') { pend = null; top(); }
    else if (a === 'back') { if (f) v = 'form'; top(); }
    else if (a === 'view') v = d.v === 'stat' ? 'stat' : 'home';
    else if (a === 'by') { if (Object.prototype.hasOwnProperty.call(DIM, d.v)) by = d.v; }
    else if (a === 'more') more = !more;
    else if (a === 'hide') put({ hide: !db.hide });
    else if (a === 'kind') f.종류 = d.v;
    else if (a === 'how') { f.방식 = d.v === '티켓' ? '티켓' : '돈'; if (tk(f) && !f.티켓 && !f.참가비글) f.티켓 = 1; if (f.참가비글) { const q = fee(f.참가비글); f.리바인값 = tk(f) ? q.리장 : q.리돈; const after = !tk(f) && /^그 뒤 (.+)$/.exec(f.리바인글 || ''); if (after) f.리바인값 = num(money(after[1])); } if (f.못읽음) { delete f.못읽음.리바인값; delete f.못읽음.바이인; delete f.못읽음.얼리; delete f.못읽음.티켓값; } }
    else if (a === 'early') { f.얼리받음 = !f.얼리받음; if (f.못읽음) delete f.못읽음.얼리; }
    else if (a === 'mon') { month = mAdd(month, +d.n); day = ''; }
    else if (a === 'all') { all = !all; day = ''; }
    else if (a === 'day') day = day === d.d ? '' : d.d;
    else if (a === 'go') {
      if (db.now) { msg = '이미 치는 중인 대회가 있습니다. 내 기록 첫 화면에서 그것부터 끝내 주세요.'; top(); return; }
      if ((msg = bad())) { needFee() ? goField('바이인') : reUnk(f) ? goField('리바인값') : tk(f) && !num(f.티켓) ? goField('티켓') : top(); return; }
      if (!put({ now: Object.assign(clean(f), { 켠때: Date.now() }, lv1(f, '') ? { 대회id: f.고른 || f.대회id } : {}), rates: rates() })) { top(); return; }
      v = 'home'; f = null; top();
    } else if (a === 're') { const n = db.now; if (n && put({ now: Object.assign({}, n, { 리바인: Math.max(0, Math.min(99, n.리바인 + (+d.n > 0 ? 1 : -1))) }) }) && endDraft()) f.리바인 = db.now.리바인; }
    else if (a === 'end') { if (!db.now) return; f = ending(); more = false; v = 'form'; top(); }
    else if (a === 'drop') { if (ask !== 'now') { ask = 'now'; return; } ask = ''; if (endDraft()) f = null; put({ now: null }); }
    else if (a === 'save') {
      if ((msg = bad())) { needFee() ? goField('바이인') : reUnk(f) ? goField('리바인값') : tk(f) && !num(f.티켓) ? goField('티켓') : top(); return; }
      const r = clean(f), i = db.recs.findIndex(x => x.id === f.id), ch = { recs: i < 0 ? db.recs.concat(r) : db.recs.map((x, j) => j === i ? r : x), rates: rates() };
      if (f.끝냄 && db.now && db.now.id === f.끝냄) ch.now = null;
      if (!put(ch)) { top(); return; }
      if (tk(r)) wrote = r.id;
      month = r.날짜.slice(0, 7); day = ''; msg = '저장했습니다.'; v = 'home'; f = null; top();
    } else if (a === 'del') {
      if (ask !== f.id) { ask = f.id; return; }
      ask = ''; if (!put({ recs: db.recs.filter(x => x.id !== f.id) })) { top(); return; }
      msg = '지웠습니다.' + (wallet() && wallet().used(f.id) ? ' 내 이용권에서 뺀 장수는 그대로입니다. 되돌리려면 내 이용권에서 고쳐 주세요.' : ''); v = 'home'; f = null; top();
    } else if (a === 'spend') {
      const w = wallet(), r = db.recs.find(x => x.id === (d.id || offered)); if (!w || !r) return;
      const n = w.use(...spendArgs(r)); msg = n > 0 ? `내 이용권에서 ${n}장 뺐습니다.` : n < 0 ? '⚠ 저장이 안 됐습니다. 이 기기의 저장 공간을 확인해 주세요.' : '';
    } else if (a === 'out') {
      down(JSON.stringify(give(), null, 1), 'application/json', '오사방_대회기록_' + OH.TODAY + '.json'); if (put({ saved: OH.TODAY })) msg = (db.now ? '⚠ ' + NOW + ' ' : '') + `보관 파일을 만들었습니다. 이 기기의 '다운로드'에서 '오사방_대회기록_${OH.TODAY}.json'을 찾아 카톡 '나와의 채팅'이나 메일로 보내 두면 새 폰에서 이어 쓸 수 있습니다.`; top();
    } else if (a === 'csv') { down(csv(), 'text/csv;charset=utf-8', '오사방_대회기록_' + OH.TODAY + '.csv'); return false; }
    else if (a === 'pick') { document.getElementById('bk_file').click(); return false; }
  }
  function merge(text) {
    let o; try { o = JSON.parse(text); } catch (e) { o = null; }
    if (!o || o.가계부 !== 1 || !Array.isArray(o.recs)) return (o && OH.ON('my') && OH.BLOCKS.my.take(o)) || '오사방 기록 파일이 아닙니다. 지금 기록은 그대로입니다.';
    const n = join(o); return n < 0 ? msg : n + '개를 불러왔습니다.';
  }
  const fresh = o => { const have = new Set(db.recs.map(r => r.id)); return (o && Array.isArray(o.recs) ? o.recs : []).filter(r => r && isDay(r.날짜)).map(clean).filter(r => !have.has(r.id) && have.add(r.id)); };
  const newSet = o => !!o && (!db.start && num(o.start) > 0 || !db.limit && num(o.limit) > 0);
  function offer(text) {
    let o; try { o = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { o = null; }
    if (o && o.가계부 === 1 && Array.isArray(o.recs)) { const n = fresh(o).length; if (n || newSet(o)) pend = { o, n }; else msg = '새로 가져올 것이 없습니다. 이미 다 들어 있습니다.'; }
    else if (o && OH.ON('my') && OH.BLOCKS.my.offer(o)) { OH.S.tab = 'my'; } else msg = merge(text);
  }
  function join(o) {
    if (!o || !Array.isArray(o.recs)) return 0;
    const add = fresh(o);
    return put({ start: db.start || num(o.start), limit: db.limit || num(o.limit), hide: db.hide || o.hide === true, recs: db.recs.concat(add) }) ? add.length : -1;
  }

  const manT = n => n % 1e4 === 0 ? n / 1e4 + '만' : won(n);
  const lv1 = (r, what) => { const t = OH.h.shown(B.tourById(r.고른 || r.대회id)), x = num((t && t.조건 || {}).첫값1 * 1e4); if (t && /1\s*(?:LV|레벨)[^,()]{0,8}무료/i.test(String(t.참가비 || '')) && r.바이인) return `1레벨에 들어가 무료였으면 ${what} 0으로 고쳐 주세요.`; return x && x !== r.바이인 ? `1레벨 안에 들어갔으면 ${manT(x)} 원입니다. ${what} ${won(x)}으로 고쳐 주세요.` : ''; };
  function pickInto(f, t) {
      if (OH.h.noMoney(t)) t = Object.assign({}, OH.h.shown(t), { 바이인원: 0 });
      f.장소 = String((B.pubById[t.펍] || {}).이름 || '').slice(0, 40); f.이름 = String(t.이름 || '').slice(0, 60);
      const p = fee(t.참가비), cash = num(t.바이인원) || p.돈;
      f.참가비글 = String(t.참가비 || '').slice(0, 60); f.바이인 = cash; f.티켓이름 = p.이름; f.티켓 = p.장; f.방식 = !num(t.바이인원) && p.먼저 === '티켓' ? '티켓' : '돈'; f.얼리받음 = false; f.얼리 = f.얼리장 = 0; f.티켓값 = null; f.참가비필요 = !cash && !p.무료; f.바이인적음 = !cash && !!p.무료; f.리바인글 = p.리글; f.리바인값 = f.방식 === '티켓' ? p.리장 : p.리돈; if (f.못읽음) delete f.못읽음.리바인값;
      if (cash) { f.통화 = 'KRW'; f.환율 = 0; } if (f.못읽음) delete f.못읽음.바이인;
      const c = t.조건 || {};
      if (c.첫값 != null) {
        const one = num(c.첫값 * 1e4), after = p.돈 || cash;
        f.바이인 = one; f.참가비필요 = false; f.바이인적음 = !one; f.통화 = 'KRW'; f.환율 = 0;
        if (f.방식 === '돈' && !p.리글 && after !== one) { f.리바인글 = after ? '그 뒤 ' + manT(after) : '첫 바인과 다를 수 있음'; f.리바인값 = after || null; }
      }
      f.종류 = isSat(t) ? '새틀' : '대회'; f.고른 = t.id;
  }
  function input(el, e) { const x = typing(el, e); if (f) hold(); return x; }
  function typing(el, e) {
    const key = el.dataset.f; if (!key) return;
    if (key === 'file') { if (e.type === 'change' && el.files[0]) el.files[0].text().then(t => { msg = ''; offer(t); el.value = ''; OH.render ? OH.render() : document.querySelector('[data-tab=bank]').click(); top(); }); return; }
    if (key === 'start' || key === 'limit') {
      if (e.type !== 'change') return;
      const x = money(el.value, '원'), note = document.getElementById('bk_setmsg'), ok = !Number.isNaN(x);
      if (note) note.innerHTML = ok ? '' : `<div class="band">⚠ ${key === 'start' ? '시작 뱅크롤' : '한 달 한도'}을(를) 읽지 못해 바꾸지 않았습니다. ${HOWTO}</div>`;
      if (ok) { db[key] = num(x); const good = save(); paint(); if (!good && note) note.innerHTML = `<div class="band">${msg}</div>`; }
      return;
    }
    if (!f) return;
    if (key === '고르기') {
      if (e.type !== 'change') return;
      const t = B.tourById(el.value); if (!t) return;
      pickInto(f, t); f.날짜 = t.날짜;
      return true;
    }
    if (key === '통화') { if (e.type !== 'change' || !Object.prototype.hasOwnProperty.call(CUR, el.value)) return; f.통화 = el.value; f.환율 = db.rates[el.value] || 0; return true; }
    if (key === '시간') f.분 = Math.min(6000, Math.round(dec(el.value) * 60));
    else if (MONEY.includes(key)) {
      const x = money(el.value, CUR[f.통화][1]); f.못읽음 = f.못읽음 || {};
      if (Number.isNaN(x)) f.못읽음[key] = el.value; else delete f.못읽음[key];
      f[key] = (key === '티켓값' || key === '리바인값') && !el.value.trim() ? null : num(x);
      if (key === '바이인') { f.바이인적음 = !!el.value.trim() && !Number.isNaN(x); const band = document.getElementById('bk_nofee'); if (band) band.style.display = needFee() ? '' : 'none'; }
    } else f[key] = NUMS.includes(key) ? num(el.value) : key === '환율' ? dec(el.value) : el.value;
    const l = document.getElementById('bk_live'); if (l) l.innerHTML = live();
    const ov = document.getElementById('bk_over'); if (ov) ov.hidden = !earlyOver();
    const one = document.getElementById('bk_lv1'); if (one) { const s = tk(f) ? '' : lv1(f, '바이인 칸을'); one.textContent = s; one.hidden = !s; }
    if (key === '날짜') byDate();
  }
  const give = () => ({ 가계부: 1, start: db.start, limit: db.limit, rates: db.rates, hide: db.hide, recs: db.recs });

  const again = () => { if (v !== 'form') return; v = 'home'; ask = msg = ''; top(); };
  OH.reg('bank', { host: true, again,
    keep: { key: '가계부', label: '대회 기록', unit: '개', tab: 'bank', keys: ['가계부', DRAFT], count: () => db.recs.length, give, take: join, has: () => !!(db.recs.length || db.start || db.limit || db.now), peek: o => fresh(o).length, extra: o => newSet(o) ? '시작 돈·한도' : '', note: () => db.now ? NOW : '', saved: () => put({ saved: OH.TODAY }) },
    tab: { id: 'bank', label: '내 기록', solo: true, view: () => OH.pipe('bankView', '') || `<div class="bk">${v === 'form' && f ? form() : home()}</div>` }, act, input,
    snap: () => ({ v, id: v === 'form' && f ? f.id || 'new' : '', month, day, all, by }),
    restore: x => { const w = x && x.v; ask = ''; wrote = '';
      if (x) { month = /^\d{4}-\d\d$/.test(x.month) ? x.month : OH.TODAY.slice(0, 7); day = isDay(x.day) ? x.day : ''; all = x.all === true; by = Object.prototype.hasOwnProperty.call(DIM, x.by) ? x.by : '월'; } if (w === 'form' && f && (f.id || 'new') === x.id) v = 'form'; else v = w === 'stat' ? 'stat' : 'home'; },
    slots: { tourAct, todayNow }, test: { fee, sum, net, merge, csv, db: () => db, repText, startable } });
})();
