


(function () {
  'use strict';
  const OH = window.OH; if (!OH || !OH.D || !OH.base) return;
  const D = OH.D, H = OH.h, FIRST = D.대회사일정 || [];
  const txt = (v, n) => v == null ? '' : String(v).slice(0, n || 60), arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s || ''), isHM = s => /^\d\d:\d\d$/.test(s || ''), norm = s => String(s || '').replace(/\s/g, '').toLowerCase();
  const clock = ms => { const d = new Date(ms); return `${d.getHours()}시 ${d.getMinutes()}분`; };
  function lag(tz, day) {
    if (!tz || tz === 'Asia/Seoul') return 0;
    try {
      const at = Date.parse(day + 'T12:00:00Z'), p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(at)).forEach(x => p[x.type] = +x.value);
      return 540 - Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - at) / 6e4);
    } catch (e) { return 0; }
  }
  const SAY = { 시작: '시작함', 레지마감: '레지 마감', 좌석마감: '좌석 마감', 연기: '연기', 취소: '취소', 끝: '끝남' };
  function row(r0, who) {
    if (!r0 || !isDay(r0.날짜) || !txt(r0.이름).trim()) return null; const r = H.shown ? Object.assign({}, r0, H.shown({ 이름: txt(r0.이름, 80), 참가비: txt(r0.참가비), 보장: txt(r0.보장), 대회사: who || '대회사' })) : r0;
    const l = obj(r.live), t = isHM(r.시작) ? r.시작 : '', now = isHM(l.연기시각) ? l.연기시각 : t, tail = [SAY[l.상태] || ''], at = +l.바뀜 || 0;
    if (l.상태 !== '취소') {
      if (t && now !== t) tail.push('처음 ' + t);
      if (at && Date.now() - at < 12 * 3600000) [[l.레벨, v => v + '레벨'], [l.엔, v => '엔트리 ' + v], [l.남, v => '남은 ' + v + '명']].forEach(([v, f]) => { if (v != null && v !== '' && +v >= 0) tail.push(f(Math.round(+v))); });
    }
    const say = tail.filter(Boolean); if (say.length && at) tail.push(clock(at) + '에 바뀜');
    const o = { 날짜: r.날짜, 시작: now, 이름: txt(r.이름, 80) + (say.length ? ` (${tail.filter(Boolean).join(' · ')})` : ''), 참가비: txt(r.참가비), 보장: txt(r.보장), 본대회: !!r.본대회 };
    if (r.시작칩) o.스택 = txt(r.시작칩, 30); if (r.참가마감) o.레지마감 = txt(r.참가마감, 40); if (r.새틀) o.새틀 = r.새틀; if (r.펍 && OH.base.pubById[r.펍]) o.펍 = r.펍;
    return o;
  }

  const same = (h, rows) => arr(h.일정).some(a => a && rows.some(b => a.날짜 === b.날짜 && (norm(a.이름) === norm(b.원) || (a.시작 && a.시작 === b.첫))));
  let posters = [];

  const okPic = s => typeof s === 'string' && s.length <= 200 && (/^\/api\/pic\/[0-9a-f]{24}$/.test(s) || (/^front\/[A-Za-z0-9가-힣][A-Za-z0-9가-힣_.\/-]*$/.test(s) && !s.includes('..') && !s.includes('//')));
  function merge(j) {
    const add = [], swap = new Map(), used = new Set(FIRST.map(h => h.이름)), hosts = obj(obj(j).hosts);
    Object.keys(hosts).forEach(id => {
      const p = obj(hosts[id]), who = txt(p.name, 40).trim(); if (!who) return;
      arr(p.events).forEach(e => {
        const src = arr(obj(e).일정).filter(r => r && isDay(r.날짜)), 일정 = src.map(r => row(r, who)).filter(Boolean); if (!일정.length || !txt(e.이름).trim()) return;
        const ds = 일정.map(r => r.날짜).sort(), far = !!e.시간대 && e.시간대 !== 'Asia/Seoul', 기간 = { 시작: ds[0], 끝: ds[ds.length - 1] };
        const base = FIRST.find(h => h.이름 === who && !swap.has(h) && same(h, src.map(r => ({ 날짜: r.날짜, 원: r.이름, 첫: r.시작 }))));
        const o = { 장소: txt(e.장소), 기간, 일정 }; if (e.장소_주소) o.장소_주소 = txt(e.장소_주소, 120); if (e.큰대회) o.큰대회 = txt(e.큰대회, 40);
        if (base) { if (o.장소 !== (base.장소 || '')) { o.좌표 = undefined; if (!o.장소_주소) o.장소_주소 = undefined; } swap.set(base, Object.assign({}, base, o)); return; }
        let n = who + ' · ' + txt(e.이름, 80); while (used.has(n)) n += ' '; used.add(n);
        o.이름 = n; o.지역 = txt(e.지역, 30) || (far ? '해외' : ''); const g = lag(e.시간대, 기간.시작); if (g) o.시차분 = g; add.push(o);
      });
    });
    posters = [];
    Object.keys(hosts).forEach(id => { const p = obj(hosts[id]), who = txt(p.name, 40).trim(); arr(p.banners).forEach(b => {
      if (who && b && arr(b.자리).includes('poster') && okPic(b.그림) && (!b.시작 || b.시작 <= OH.TODAY) && (!b.끝 || b.끝 >= OH.TODAY)) posters.push({ who, src: b.그림 }); }); });
    D.대회사일정 = add.length || swap.size ? FIRST.map(h => swap.get(h) || h).concat(add) : FIRST;
  }
  const now = () => { const p = OH.BLOCKS.partner; merge(window.OHA && window.OHA.open && OH.ON('partner') && p && p.data ? p.data() : null); };
  const open = () => !!(window.OHA && window.OHA.open) && OH.ON('partner'); let was = open();
  addEventListener('ohpartner', e => merge(e.detail)); addEventListener('ohsw', () => { now(); if (open() !== was) { was = !was; OH.render(); } }); now();
  const posterHtml = () => !posters.length ? '' : `<section class="oh-hp" aria-label="대회사 포스터"><h2>대회사 포스터 ${posters.length}장</h2><div class="oh-hp-row" style="display:flex;gap:10px;overflow-x:auto;align-items:flex-start;padding-bottom:8px">${posters.map(x => `<figure style="flex:0 0 ${posters.length > 1 ? '82%' : '100%'};max-width:360px;margin:0;min-width:0"><a href="${H.esc(x.src)}" target="_blank" rel="noopener"><img src="${H.esc(x.src)}" alt="${H.esc(x.who)} 포스터" loading="lazy" style="display:block;width:100%;height:auto"></a><figcaption class="sub" style="overflow-wrap:anywhere">${H.esc(x.who)}</figcaption></figure>`).join('')}</div></section>`;
  window.OHHOSTS = { merge, now, FIRST, posterHtml };
    if (OH.SEAT.host) { const s = document.createElement('script'); s.src = '/b_hoststore.js'; s.onload = () => { if (OH.S.tab === 'host' || OH.S.tab === 'hpic') OH.render(); }; document.head.appendChild(s); }

})();
