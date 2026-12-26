



(function () {
  "use strict";
  const OH = window.OH, { esc, md } = OH.h, B = OH.base;
  const OLD = 120 * 60000, EVERY = 60000;
  let timer = null, clock = () => Date.now();
  const pics = () => { const d = window.OH_BOARDPIC; return d && d.사진 && typeof d.사진 === 'object' ? d.사진 : {}; };
  const dayOf = ms => OH.h.iso(new Date(ms - 6 * 3600000));
  const two = n => String(n).padStart(2, '0');

  function clockOn(pid) {
    if (!OH.ON('live')) return false;
    const st = OH.BLOCKS.live.test.st();
    return Object.keys(st).some(id => { const t = B.tourById(id); return t && t.펍 === pid && t.날짜 === OH.TODAY; });
  }
  function info(pid) {
    const x = pics()[pid]; if (!x || !B.pubById[pid] || typeof x.때 !== 'number') return null;
    const ms = x.때 * 1000, age = clock() - ms; if (age < -10 * 60000) return null;
    const d = new Date(ms), day = dayOf(ms), today = day === dayOf(clock()), m = Math.max(0, Math.floor(age / 60000));
    if (!today) return null;
    return { pid, x, ms, old: age > OLD || !today, when: (today ? '' : md(day) + ' ') + d.getHours() + '시 ' + two(d.getMinutes()) + '분',
      ago: m < 1 ? '방금' : m < 60 ? m + '분 전' : Math.floor(m / 60) + '시간 전' };
  }
  const label = i => `<span class="tag ${i.old ? 'off' : 'live'}">${i.old ? '지금 아님' : i.ago}</span> <span class="sub">${i.when} 방에 올라옴${i.old ? ' · ' + i.ago : ''}</span>`;
  const pic = (i, big) => !i.x.작은 ? '' : `<button class="bp-pic ${i.old ? 'old' : ''}" data-b="boardpic.open" data-id="${i.pid}" title="크게 보기"><img loading="lazy" alt="${esc(B.pubById[i.pid].이름)} 현황판 ${i.when}" src="${esc(big ? i.x.큰 : i.x.작은)}"></button>`;


  function vals(i) {
    const v = i.x.값; if ((i.old && i.x.작은) || !v || typeof v !== 'object') return '';
    const n = k => typeof v[k] === 'number' && v[k] > 0 ? v[k].toLocaleString('ko-KR') : '', cell = (k, t) => t ? `<div><i>${k}</i><b>${t}</b></div>` : '';
    const s = !i.old && n('남은초') && clock() < i.ms + v.남은초 * 1000 ? v.남은초 : 0, h = Math.floor(s / 3600);
    const 인원 = n('남은인원') ? n('남은인원') + (n('전체인원') ? ' / ' + n('전체인원') : '') : '';
    const cells = cell('레벨', n('lv')) + cell('블라인드', n('스몰') && n('빅') ? n('스몰') + ' / ' + n('빅') : '') + cell('앤티', n('앤티')) +
      cell(v.쉬는중 === true ? '쉬는 시간 남은 것' : '레벨 남은 시간', s ? (h ? h + ':' : '') + two(Math.floor(s / 60) % 60) + ':' + two(s % 60) : '') + cell(v.합동 !== false ? '화면에 적힌 인원' : n('전체인원') ? '남은 / 전체 인원' : '남은 인원', 인원) + cell('총 엔트리', n('총엔트리'));
    const name = typeof v.제목 === 'string' && v.제목 ? `<div class="bp-t">${v.합동 === true ? '<span class="tag pin">여러 매장 합동</span> ' : ''}${esc(v.제목)}</div>` : '';
    return cells || name ? `<div class="bp-v">${name}${cells ? `<div class="sub">${i.when} 방에 올라온 현황판의 숫자 · 지금은 다를 수 있음</div><div class="bp-n">${cells}</div>` : ''}</div>` : '';
  }

  function menuHtml() {
    const all = B.pubs.map(p => info(p.id)).filter(i => i && !clockOn(i.pid)).sort((a, b) => (OH.h.pubShut ? OH.h.pubShut(a.pid) - OH.h.pubShut(b.pid) : 0) || b.ms - a.ms);
    const card = i => `<div class="bp-card"><div class="row" style="justify-content:space-between"><b>${OH.h.pubLink(i.pid)}</b></div>${pic(i)}<div>${label(i)}</div>${vals(i)}</div>`;
    const now = all.filter(i => !i.old), old = all.filter(i => i.old);
    const last = Math.max(0, ...Object.values(pics()).map(x => +x.때 * 1000 || 0)), d = new Date(last);
    const goOver = OH.ON('over') && window.OH_OVER ? '<button class="main" data-tab="over" style="margin-top:10px;width:100%;min-height:48px">오버레이 현황 보기 ›</button>' : '';
    const none = `<div class="st dim">지금 들어온 현황판 사진이 없습니다. 펍에서 대회가 도는 동안 사진이 들어오면 여기에 보입니다.${last ? `<br>마지막 사진 <b>${md(dayOf(last))} ${two(d.getHours())}:${two(d.getMinutes())}</b>` : ''}</div>${goOver}`;
    return `<h2>매장 현황판 사진</h2>${now.length ? `<div class="bp-grid">${now.map(card).join('')}</div>` : none}
      ${old.length ? `<h2>지난 사진</h2><div class="bp-grid">${OH.h.more(old, 'bp', card)}</div>` : ''}
      <div class="note">${all.length ? '사진 시각은 매장 톡방에 올라온 때입니다.' : '사진은 찍힌 그때의 화면입니다.'} 남은 시간·인원은 지금과 다를 수 있습니다.</div>`;
  }
  function pubHtml(pid) {
    if (clockOn(pid)) return '';
    const i = info(pid); if (!i) return '';
    return `<h2>현황판</h2>${pic(i, true)}<div>${label(i)}</div>${vals(i)}`;
  }
  const html = k => k === 'menu' ? menuHtml() : pubHtml(k);
  const box = k => `<div data-bp="${k}">${html(k)}</div>`;
  function paint() { document.querySelectorAll('[data-bp]').forEach(e => { const h = html(e.dataset.bp); if (e._h !== h) { e.innerHTML = h; e._h = h; } }); }

  function load() {
    at = Date.now(); if (location.protocol === 'file:') return;
    fetch('data_boardpic.js', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.text(); })
      .then(t => { window.OH_BOARDPIC = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); slow = 0; if (timer) paint(); })
      .catch(() => { slow = Math.min(600, (slow || every() || 60) * 2); });
  }
  let at = 0, slow = 0;
  const every = () => { const p = (window.OHSW || {}).poll; return p && p.boardpic != null ? +p.boardpic : EVERY / 1000; };
  function tick() {
    paint();
    const gap = slow || (Object.keys(pics()).length ? every() : every() * 10);
    if (every() && !document.hidden && document.querySelector('[data-bp]') && Date.now() - at >= gap * 1000) load();
  }
  function after() { if (!timer) { timer = setInterval(tick, 5000); load(); } }
  function shut() { const v = document.getElementById('bp_view'); if (v) v.remove(); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } shut(); }

  function open(pid) {
    const i = info(pid); if (!i || !i.x.큰) return; shut();
    const v = document.createElement('div'); v.id = 'bp_view';
    v.innerHTML = `<div class="row" style="justify-content:space-between"><b>${OH.h.plg(B.pubById[pid])}${esc(B.pubById[pid].이름)}</b><button class="sm">닫기</button></div><img alt="" src="${esc(i.x.큰)}"><div>${label(i)}</div>`;
    v.onclick = shut; document.body.appendChild(v);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

  const css = document.createElement('style');
  css.textContent = `.bp-grid{display:grid;gap:var(--gap);grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}
    .bp-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px;min-width:0}
    .bp-pic{display:block;width:100%;padding:0;margin:8px 0;overflow:hidden;background:#000;min-height:0;aspect-ratio:16/9}
    .bp-pic img{display:block;width:100%;height:100%;object-fit:contain}
    .bp-v{margin-top:8px} .bp-t{font-weight:800;line-height:1.4;overflow-wrap:anywhere;margin-bottom:4px}
    .bp-n{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px 10px;margin-top:4px}
    .bp-n i{display:block;font-style:normal;font-size:13px;color:var(--dim)} .bp-n b{font-size:17px;font-variant-numeric:tabular-nums}
    .bp-pic.old img{opacity:.35;filter:grayscale(.8)}
    #bp_view{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.94);padding:12px;display:flex;flex-direction:column;gap:10px}
    #bp_view img{flex:1;min-height:0;width:100%;object-fit:contain}`;
  document.head.appendChild(css);

  OH.reg('boardpic', {
    get tab() { return OH.ON('live') ? [] : { id: 'live', label: '현황판', view: () => '<h1>현황판</h1>' + box('menu') }; },
    slots: { boardPics: () => box('menu'), pubDetail: p => box(p.id) },
    act(a, d) { if (a === 'open') open(d.id); return false; },
    after, stop,
    test: { info, clockOn, load, paint, timer: () => !!timer, setNow: ms => { clock = ms ? () => ms : () => Date.now(); } },
  });
})();
