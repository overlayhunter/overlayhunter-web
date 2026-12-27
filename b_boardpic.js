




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
  const 때맞 = x => !!x && typeof x.때 === 'number' && x.때 > 0 && x.때 * 1000 <= clock() + 10 * 60000;
  function info(pid) {
    const x = pics()[pid]; if (!B.pubById[pid] || !때맞(x)) return null;
    const ms = x.때 * 1000, age = clock() - ms; if (age < -10 * 60000) return null;
    const d = new Date(ms), day = dayOf(ms), today = day === dayOf(clock()), m = Math.max(0, Math.floor(age / 60000));
    if (!today) return null;
    return { pid, x, ms, min: m, old: age > OLD || !today, when: (today ? '' : md(day) + ' ') + d.getHours() + '시 ' + two(d.getMinutes()) + '분',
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
    const name = typeof v.제목 === 'string' && v.제목 ? `<div class="bp-t">${v.합동 === true ? '<span class="tag pin">여러 매장 합동</span> ' : ''}${esc(OH.h.cleanName(v.제목))}</div>` : '';
    return cells || name ? `<div class="bp-v">${name}${cells ? `<div class="sub">${i.when} 방에 올라온 현황판의 숫자 · 지금은 다를 수 있음</div><div class="bp-n">${cells}</div>` : ''}</div>` : '';
  }

  function menuHtml() {
    const all = B.pubs.map(p => info(p.id)).filter(i => i && !clockOn(i.pid)).sort((a, b) => (OH.h.pubShut ? OH.h.pubShut(a.pid) - OH.h.pubShut(b.pid) : 0) || b.ms - a.ms);
    const card = i => `<div class="bp-card"><div class="row" style="justify-content:space-between"><b>${OH.h.pubLink(i.pid)}</b></div>${pic(i)}<div>${label(i)}</div>${vals(i)}</div>`;
    const now = all.filter(i => !i.old), old = all.filter(i => i.old);
    const last = Math.max(0, ...Object.values(pics()).filter(때맞).map(x => x.때 * 1000)), d = new Date(last);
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


  OH.h.overRoomPubs = () => room().map(i => i.pid);
  const OURS = /^(?:bp|현황판사진)\/[\w.-]+\.jpe?g$/;
  function read(i) {
    const v = i.x.값 && typeof i.x.값 === 'object' ? i.x.값 : {}, n = (k, max) => Number.isInteger(v[k]) && v[k] > 0 && v[k] <= max ? v[k] : 0, s = x => x.toLocaleString('ko-KR');
    const sb = n('스몰', 1e9), bb = n('빅', 1e9), a = n('남은인원', 9999), b = n('전체인원', 9999), left = n('남은초', 7200), lv = n('lv', 99), an = n('앤티', 1e9), en = n('총엔트리', 9999);
    const o = { lv, 블: sb && bb && sb <= bb ? s(sb) + ' / ' + s(bb) : '', 앤: an ? s(an) : '', 인: a && (!b || a <= b) ? s(a) + (b ? ' / ' + s(b) : '') : '', 인말: v.합동 !== false ? '화면에 적힌 인원' : b ? '남은 / 전체 인원' : '남은 인원', 엔: en ? s(en) : '',
      남: left && clock() < i.ms + left * 1000 ? Math.floor(left / 60) + ':' + two(left % 60) : '', 쉼: v.쉬는중 === true, 이름: typeof v.제목 === 'string' ? OH.h.cleanName(v.제목.slice(0, 80)) : '',
      그림: [i.x.작은, i.x.큰].every(x => typeof x === 'string' && OURS.test(x)) };
    o.한줄 = !o.그림 && !o.블 && !o.인 && !o.남 && !o.이름 && !o.엔; return o;
  }
  function room() {
    if ((window.OHSW || {}).overRoom === false || !Object.keys(pics()).length) return [];
    const on = new Set([...(OH.h.overPubs ? OH.h.overPubs() : []), ...(OH.h.overSponWait ? OH.h.overSponWait() : [])]), late = p => OH.h.pubShut ? OH.h.pubShut(p) : 0;
    return B.pubs.filter(p => !on.has(p.id)).map(p => info(p.id)).filter(i => i && !i.old && !clockOn(i.pid)).map(i => Object.assign(i, { v: read(i), ago: i.min < 60 ? i.ago : Math.floor(i.min / 60) + '시간 ' + (i.min % 60 ? i.min % 60 + '분 ' : '') + '전' }))
      .filter(i => i.v.lv || !i.v.한줄).sort((a, b) => late(a.pid) - late(b.pid) || b.ms - a.ms);
  }
  const cell = (k, t) => t ? `<span class="os-k"><i>${k}</i><b>${t}</b></span>` : '';
  function roomCard(i) {
    const v = i.v, p = B.pubById[i.pid], name = `<b>${OH.h.plg(p)}${esc(p.이름)}</b>${v.이름 ? `<small>${esc(v.이름)}</small>` : ''}`;
    if (!OH.h.overSkin || !OH.h.overSkin()) return `<div class="bp-card"><div class="row" style="justify-content:space-between"><b>${OH.h.pubLink(i.pid)}</b></div>${v.그림 ? pic(i) : ''}<div>${label(i)}</div>${vals(i)}</div>`;
    const a = /<a [^>]*>/.exec(OH.h.routeBtns ? OH.h.routeBtns(p, true) : ''), lv = v.lv ? 'LEVEL ' + v.lv : '';
    const low = [cell(v.인말, v.인), cell('블라인드', v.블), cell('앤티', v.앤), cell('총 엔트리', v.엔)].filter(Boolean).slice(0, 3).join('');
    return `<div class="os-c"><div class="os-h">${OH.ON('pub') ? `<button class="os-n" data-b="over.pub" data-id="${esc(i.pid)}">${name}</button>` : `<span class="os-n">${name}</span>`}<span class="os-r"><i>${i.when}<br>방에 올라옴</i><b>${i.ago}</b></span></div>
      ${v.그림 ? pic(i) : ''}<div class="bp-m"><span class="os-m w">${lv ? `<strong>${lv}</strong>` : ''}<small>${v.남 ? `그때 ${v.쉼 ? '쉬는 시간 ' : ''}${v.남} 남음` : `${i.when} 기준${v.쉼 ? ' · 그때 쉬는 시간' : ''}`} · 지금은 다를 수 있음</small></span></div>${low ? `<div class="os-bl">${low}</div>` : ''}
      <div class="os-f"><span>${i.min > 40 ? '<em>확인 필요</em> ' : ''}<span class="os-nw">접수 중인지는</span> <span class="os-nw">가기 전 전화 확인</span></span>${a ? a[0].replace('class="btn"', 'class="os-a"') + (a[0].includes('/link/to/') ? '길찾기' : '지도') + '</a>' : ''}</div></div>`;
  }
  const roomRow = i => `<button class="ov-row" ${OH.ON('pub') ? `data-b="over.pub" data-id="${esc(i.pid)}"` : 'disabled'}><b>${esc(B.pubById[i.pid].이름)}</b><strong>레벨 ${i.v.lv}</strong><span>${i.when} 방에 올라옴 · ${i.ago}</span></button>`;
  function overHtml() {
    const l = room(), big = l.filter(i => !i.v.한줄), row = l.filter(i => i.v.한줄);
    return l.length ? `<h2>매장 톡방에 올라온 현황판 ${l.length}개</h2><div class="sub" style="margin:0 0 8px">접수 중인지는 매장에 확인 · 숫자는 올라온 그때 것</div>${big.length ? `<div class="ov-l">${big.map(roomCard).join('')}</div>` : ''}${row.map(roomRow).join('')}` : '';
  }
  const html = k => k === 'menu' ? menuHtml() : k === 'over' ? overHtml() : pubHtml(k);
  const drawn = {}, box = k => `<div data-bp="${k}">${drawn[k] = html(k)}</div>`;

  const logo = x => x.nodeType === 1 && x.classList.contains('plg');
  const like = (a, b) => a.nodeType === b.nodeType && (a.nodeType === 3 || (logo(a) && logo(b)) || (a.nodeType === 1 && a.cloneNode(false).isEqualNode(b.cloneNode(false)) && a.childNodes.length === b.childNodes.length && [...a.childNodes].every((x, i) => like(x, b.childNodes[i]))));
  const words = (a, b) => a.nodeType === 3 ? a.data !== b.data && (a.data = b.data) : logo(a) || a.childNodes.forEach((x, i) => words(x, b.childNodes[i]));
  function paint() {
    document.querySelectorAll('[data-bp]').forEach(e => {
      const k = e.dataset.bp, h = html(k); if (e._h == null && drawn[k] === h) e._h = h; if (e._h === h) return;
      const t = document.createElement('div'); t.innerHTML = h;
      if (e.childNodes.length && t.childNodes.length === e.childNodes.length && [...e.childNodes].every((x, i) => like(x, t.childNodes[i]))) words(e, t);
      else { if (k === 'over' && OH.h.overBusy && OH.h.overBusy()) return; e.innerHTML = h; }
      e._h = h;
    });
  }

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
    const over = OH.S.tab === 'over' && (window.OHSW || {}).overRoom !== false;
    const gap = slow || (over || Object.keys(pics()).length ? every() : every() * 10);
    if (every() && !document.hidden && (over || document.querySelector('[data-bp]')) && Date.now() - at >= gap * 1000) load();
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
    .os-c .bp-pic{border:0;border-radius:12px;margin:6px 0 4px} .bp-m{padding:4px 0 2px;text-align:center} .bp-m~.os-f>span{flex:1 1 0}
    .bp-pic.old img{opacity:.35;filter:grayscale(.8)}
    #bp_view{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.94);color:#F2F7FD;--ink:#F2F7FD;--dim:#C3CEDD;--card2:#12305A;--line:#6B86B0;padding:12px;display:flex;flex-direction:column;gap:10px}
    #bp_view img{flex:1;min-height:0;width:100%;object-fit:contain}`;
  document.head.appendChild(css);

  OH.reg('boardpic', {
    get tab() { return OH.ON('live') || window.OHOFF && OHOFF('live') ? [] : { id: 'live', label: '현황판', view: () => '<h1>현황판</h1>' + box('menu') }; },
    slots: { overRoom: () => room().length ? box('over') : '', boardPics: () => box('menu'), pubDetail: p => box(p.id) },
    act(a, d) { if (a === 'open') open(d.id); return false; },
    after, stop,
    test: { info, clockOn, load, paint, timer: () => !!timer, setNow: ms => { clock = ms ? () => ms : () => Date.now(); } },
  });
})();
