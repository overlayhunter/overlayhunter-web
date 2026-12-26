


(function () {
  "use strict";
  const OH = window.OH, { esc } = OH.h, B = OH.base;
  let st = OH.store.obj('현황판_상태'), timer = null;
  Object.keys(st).forEach(id => { const s = st[id]; if (!s || typeof s !== 'object' || typeof s.t0 !== 'number') delete st[id]; });
  const KEEP = 3 * 3600000;
  const save = () => OH.store.set('현황판_상태', st);

  function levels(t) {
    const L = [], mb = t.블 && t.블.확인 && t.블.표;
    (t.구조 || []).forEach(r => { const a = +r.부터, b = +r.까지, m = +r.분; if (a && b && m && b >= a && b - a < 200) for (let l = a; l <= b; l++) { const x = { lv: l, ms: m * 60000 }, v = mb && mb[l - 1]; if (v && +v[1]) { x.sb = +v[0]; x.bb = +v[1]; x.an = +v[2] || 0; } L.push(x); } });
    const n = +t.휴식n, m = +t.휴식분;
    if (!(n > 0 && m > 0)) return L;
    const out = []; L.forEach((x, i) => { out.push(x); if ((i + 1) % n === 0 && i < L.length - 1) out.push({ brk: true, ms: m * 60000 }); });
    return out;
  }
  const rawEl = (s, now) => (s.pausedAt || now) - s.t0 - (s.paused || 0) + (s.adj || 0);
  function pos(t, s, now) {
    const ext = s.ext || {}, L = levels(t).map((x, i) => ext[i] ? Object.assign({}, x, { ms: Math.max(0, x.ms + ext[i]) }) : x); if (!L.length) return null;
    const el = Math.max(0, rawEl(s, now)); let acc = 0;
    for (let i = 0; i < L.length; i++) { if (el < acc + L[i].ms) return { i, L, into: el - acc, left: acc + L[i].ms - el, cur: L[i], paused: !!s.pausedAt }; acc += L[i].ms; }
    return { i: L.length - 1, L, into: L[L.length - 1].ms, left: 0, cur: L[L.length - 1], paused: !!s.pausedAt, end: true, over: el - acc };
  }
  const mmss = ms => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const regOpen = t => OH.h.closeIn(t) > 0;
  const lvText = (p, t) => p.end ? (regOpen(t) ? '레벨 표 끝' : '구조 끝') : p.cur.brk ? '휴식' : 'Lv ' + p.cur.lv;
  const stText = (p, t) => p.paused ? '멈춤' : p.end && regOpen(t) ? '레지 마감 전' : p.end ? '마지막 레벨 지남' : p.cur.brk ? '휴식 중' : '진행 중';
  const blText = p => p.cur.bb ? `${OH.h.won(p.cur.sb)} / ${OH.h.won(p.cur.bb)}${p.cur.an ? ' · 앤티 ' + OH.h.won(p.cur.an) : ''}` : '';

  function live(id) {
    const s = st[id]; if (!s) return null;
    const t = B.tourById(id), p = t && pos(t, s, Date.now());
    if (!p || !(t.날짜 === OH.TODAY || !OH.PIN && t.날짜 === OH.h.addDay(OH.TODAY, -1)) || (p.end && p.over > KEEP && !regOpen(t))) { delete st[id]; save(); return null; }
    return { t, s, p };
  }
  const running = () => Object.keys(st).map(live).filter(Boolean).sort((a, b) => OH.h.boardRank ? OH.h.boardRank(a.t) - OH.h.boardRank(b.t) : 0);

  function tick() {
    const now = Date.now();
    document.querySelectorAll('[data-live]').forEach(el => {
      const id = el.dataset.live, t = B.tourById(id), s = st[id], p = t && s && pos(t, s, now); if (!p) return;
      if (p.end && p.over > KEEP && !regOpen(t)) { live(id); OH.render(); return; }
      const k = el.dataset.k;
      el.textContent = k === 'lv' ? lvText(p, t) : k === 'left' ? (p.end && regOpen(t) ? '' : mmss(p.left)) : k === 'st' ? stText(p, t) : k === 'bl' ? blText(p) : k === 'badge' ? stText(p, t) + ' · ' + lvText(p, t) : '';
    });
  }
  function after() { tick(); if (!timer) timer = setInterval(tick, 1000); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }


  function memberView() {
    const rs = running();
    const pics = OH.slot('boardPics');
    return `<h1>현황판</h1>
      ${rs.length ? rs.map(({ t }) => `<div class="trow"><div class="n"><span><b>${OH.h.pubLink(t.펍)}</b> <span class="tag live" data-live="${t.id}" data-k="st"></span></span>
          <span class="sub">${esc(t.시작 || '')} ${esc(OH.h.shown(t).이름)}</span>
          <span class="sub" style="white-space:normal">${[OH.h.regEnd(t) && '레지 마감 ' + esc(OH.h.regEnd(t)), (g => g && (/GTD|보장/i.test(g) ? '' : '시상 ') + esc(g))(OH.h.shown(t).보장)].filter(Boolean).join(' · ')}</span><span class="sub" data-live="${t.id}" data-k="bl" style="white-space:normal;font-weight:800"></span></div>
        <div class="lvbox"><b data-live="${t.id}" data-k="lv"></b><span data-live="${t.id}" data-k="left"></span></div></div>`).join('')
        : /*개발>*/OH.DEV && !String(pics || '').trim() ? '<div class="st dim">지금 \'시작\'을 누른 펍이 없습니다.</div>' : /*<개발*/''}
      ${/*개발>*/OH.DEV ? `<div class="note">펍이 '시작'을 눌러야 여기에 나옵니다(누르지 않은 대회는 일정의 예정 시각만). 끝내기를 안 눌러도 구조가 끝나고 3시간 뒤·날이 바뀌면 저절로 내려갑니다.</div>` : /*<개발*/''}
      ${pics}`;
  }
  const tourBadge = t => live(t.id) ? `<span class="tag live" data-live="${t.id}" data-k="badge"></span>` : '';


  function ownerView(me) {
    const mine = B.all().filter(t => t.펍 === me && t.출처 === '사장님 입력').sort((a, b) => a.날짜.localeCompare(b.날짜) || OH.h.byTime(a, b));
    if (!mine.length) return `<div class="box"><b>현황판</b><div class="st dim" style="margin-top:8px">먼저 '대회 입력'에서 대회를 넣어 주세요. 넣은 블라인드 구조대로 시계가 돕니다.</div></div>`;
    return mine.map(t => {
      const lv = live(t.id), s = lv && lv.s, L = levels(t), p = lv && lv.p, b = (a, label, cls, dis) => `<button class="${cls || ''}" data-b="live.${a}" data-id="${t.id}" ${dis ? 'disabled' : ''}>${label}</button>`;
      const head = `<div class="row"><b style="flex:1;min-width:0">${OH.h.md(t.날짜)} ${esc(t.시작 || '')} ${esc(t.이름)}</b></div>`;
      if (!L.length) return `<div class="box">${head}<div class="st dim">블라인드 구조가 비어 있어 시계를 돌릴 수 없습니다('대회 입력'에서 고치기).</div></div>`;
      const day = t.날짜 === OH.TODAY;
      if (!p) return `<div class="box">${head}<div class="sub">레벨 ${L.filter(x => !x.brk).length}개 · ${day ? '누르면 회원 현황판에 나옵니다' : t.날짜 < OH.TODAY ? '지난 대회입니다' : '대회 날(' + OH.h.md(t.날짜) + ')에 시작할 수 있습니다'}</div><div class="row" style="margin-top:10px">${b('start', '시작', 'main', !day)}</div></div>`;
      return `<div class="box">${head}
        <div class="row" style="align-items:baseline;margin-top:6px"><span class="timer" data-live="${t.id}" data-k="left"></span><b data-live="${t.id}" data-k="lv" style="font-size:22px"></b><span class="tag live" data-live="${t.id}" data-k="st"></span></div>
        <div data-live="${t.id}" data-k="bl" style="font-size:20px;font-weight:800"></div>
        <div class="row" style="margin-top:10px">${p.paused ? b('resume', '이어서', 'main') : b('pause', '멈춤', 'main')}${b('prev', '‹ 이전 레벨', '', p.i === 0 && p.into < 1000)}${b('next', '다음 레벨 ›', '', p.i >= L.length - 1)}
          ${b('minus', '−1분')}${b('plus', '+1분')}${b('undo', '방금 것 되돌리기', '', !(s.log && s.log.length))}${b('end', '끝내기')}</div>
        <div class="note">멈춤 · 이어서 · 레벨 앞뒤 · 이 레벨 남은 시간 ±1분 · 되돌리기(20번까지). 큰 TV 화면·참가 인원·이벤트 단추는 다음 차례.</div></div>`;
    }).join('');
  }
  function act(a, d) {
    const id = d.id, t = B.tourById(id), now = Date.now(); if (!t) return;
    if (a === 'start') { if (t.날짜 !== OH.TODAY) return; st[id] = { t0: now, pausedAt: null, paused: 0, adj: 0, ext: {}, log: [] }; save(); return; }
    const s = st[id]; if (!s) return;
    if (a === 'end') { delete st[id]; save(); return; }
    if (a === 'undo') { const b = s.log && s.log.pop(); if (b) Object.assign(s, b); save(); return; }
    if (!s.ext) s.ext = {};
    const p = pos(t, s, now); if (!p) return;
    s.log = (s.log || []).concat([{ t0: s.t0, pausedAt: s.pausedAt, paused: s.paused, adj: s.adj, ext: Object.assign({}, s.ext) }]).slice(-20);
    if (a === 'pause' && !s.pausedAt) s.pausedAt = now;
    else if (a === 'resume' && s.pausedAt) { s.paused += now - s.pausedAt; s.pausedAt = null; }
    else if (a === 'next' && p.i < p.L.length - 1) s.adj += p.left;
    else if (a === 'prev') s.adj -= p.into + (p.into < 5000 && p.i > 0 ? p.L[p.i - 1].ms : 0);
    else if (a === 'plus' && !p.end) s.ext[p.i] = (s.ext[p.i] || 0) + 60000;
    else if (a === 'minus' && !p.end) s.ext[p.i] = (s.ext[p.i] || 0) - Math.min(60000, p.left);
    const el = rawEl(s, now); if (el < 0) s.adj -= el;
    save();
  }
  OH.reg('live', { tab: { id: 'live', label: '현황판', view: memberView }, get ownerTabs() { return OH.ON('desk') ? [] : { id: 'live', label: '현황판', view: ownerView }; },
    slots: { tourBadge }, act, after, stop, onTourDel(id) { if (st[id]) { delete st[id]; save(); } }, test: { levels, pos, st: () => st, timer: () => !!timer } });
})();
