(function () {
  "use strict";
  const OH = window.OH; if (!OH || !OH.reg) return;
  const { esc, md, DOW, dOf, addDay } = OH.h;
  const MIN = 6e4, GAP = 300;          // 5분마다 다시 받음
  const OLD = 90, GONE = 720;          // 확인한 지 90분이 넘으면 상태 대신 '마지막 확인 몇 시', 12시간이 넘으면 숨김
  const SOON = 2160;                   // 아직 시작 전인 줄은 하루 반까지 '마지막 확인'을 붙여 남김
  const 내려받기 = 앱들 => OH.ON('storebtn') && OH.BLOCKS.storebtn ? OH.BLOCKS.storebtn.row(앱들) : '';
  const NEAR = 720, PLAY = 180, SHUT = 60;         // 마감 시각을 모르는 줄은 시작 3시간 뒤, 마감된 줄은 1시간 뒤 뺌
  const on = () => (window.OHSW || {}).online === true && !OH.PIN;
  const S = v => typeof v === 'string' ? v.trim() : '', T = v => { const n = Date.parse(v || ''); return isNaN(n) ? null : n; };
  const hm = s => s.slice(11, 16), dd = s => s.slice(0, 10);
  let DATA = [];
  const seen = {};   // 펼쳐 둔 칸은 다시 그려도 펼친 채로
  document.addEventListener('toggle', e => { const k = e.target && e.target.dataset && e.target.dataset.onld; if (k) seen[k] = e.target.open; }, true);

  function take(j) {   // 온라인 칸이 없으면(싣는 쪽이 잠깐 못 넣음) 앞에 받은 것을 그대로 둠. 이상한 줄은 그 줄만 버림
    const o = j && j.온라인; if (!o || !Array.isArray(o.줄)) return;
    DATA = o.줄.map(r => r && typeof r === 'object' ? { 앱: S(r.앱), 회사: S(r.회사), 큰대회: S(r.큰대회), 이름: S(r.이름), 시: S(r.시작), 비: S(r.참가비), 티켓: S(r.티켓), 말: S(r.상태), 끝: S(r.마감), 어림: r.어림 === true, 가는: S(r.가는), 본: S(r.본대회), 확: S(r.확인) } : {})
      .filter(r => r.앱 && r.이름 && T(r.시) != null && T(r.확) != null);
  }
    function state(r, now) {
    const s = T(r.시), e = T(r.끝), c = T(r.확);
    if (e != null && now >= e) return { k: 'end', 글: '마감' };
    if (now - c > OLD * MIN) return { k: 'old', 글: '마지막 확인 ' + chk(r), 갔: now >= s, 끝: e != null ? til(r) : '' };   // 갔 = 시작 시각이 지남
    if (now < s) return /대기/.test(r.말) ? { k: 'wait', 글: '접수 전' } : /등록/.test(r.말) ? { k: 'ok', 글: '접수 중' } : { k: '', 글: '' };
    if (e != null) return { k: 'ok', 글: '접수 중', 끝: til(r) };
    return /추가\s*등록/.test(r.말) && c >= s ? { k: 'ok', 글: '접수 중' } : { k: 'run', 글: '진행 중' };
  }
  const til = r => hm(r.끝) + (r.어림 ? '쯤 마감 예상' : ' 마감');
  const dim = r => r.st.k === 'end' || (r.st.갔 && !r.st.끝);   // 흐리게: 마감됐거나, 확인이 오래됐는데 이미 시작한 줄(언제까지 받는지 모름)
  const chk = r => (dd(r.확) === OH.TODAY ? '' : md(dd(r.확)) + ' ') + hm(r.확);
    const coin = s => String(s || '').replace(/(\d[\d,.]*\s*[조억만](?:\s*\d[\d,.]*\s*[억만])*|\d{1,3}(?:,\d{3})+)(?![\d,]|\s*(?:장|명|BB))/g, '게임머니 $1');
  const money = r => !r.비 ? '앱에서 확인' : coin(r.비);
  function live() {
    if (!on()) return [];
    const now = Date.now();
    return DATA.filter(r => {
      const s = T(r.시), e = T(r.끝);
      return now - T(r.확) <= (now < s ? SOON : GONE) * MIN && (e != null ? now < e + SHUT * MIN : now < s + PLAY * MIN);
    }).map(r => Object.assign({ 날짜: dd(r.시), 시작: hm(r.시), 무료: r.비 === '무료', 확인: `${md(dd(r.확))} ${hm(r.확)}`, st: state(r, now) }, r))
      .sort((a, b) => T(a.시) - T(b.시) || a.앱.localeCompare(b.앱, 'ko'));
  }
  const rows = () => live().filter(r => r.st.k !== 'end');
  const day = d => d === OH.TODAY ? '오늘' : `${md(d)}(${DOW[dOf(d).getDay()]})`;

    const link = id => (n => n ? `<div class="sat-top"><button class="sm" data-b="sat.go" data-id="${esc(id)}" data-on="1">온라인 앱 새틀 ${n}개 보기 ↓</button></div>` : '')(live().filter(r => r.큰대회 === id).length);
    const what = r => { const 장 = (r.티켓.match(/(\d[\d,]*)\s*장/) || [])[1]; return `<b>${esc(/참가권$/.test(r.가는) ? `${r.본} · ${r.가는}` : `${r.가는 || r.본} 참가권`)}</b>${장 ? `<em>${esc(장)}장</em>` : ''}`; };
  const later = r => r.st.k !== 'ok' && T(r.시) - Date.now() > NEAR * MIN;   // 반나절 넘게 남은 것
  const shut = r => ['end', 'run', 'old'].includes(r.st.k) || dim(r);          // 지금 앉을 수 있다고 말 못 하는 것
  const card = r => `<div class="onl-c${shut(r) ? ' onl-x' : ''}${r.st.k === 'old' ? ' onl-o' : ''}" data-onl="1">
      <div class="onl-h"><span class="onl-a">${esc(r.앱)} 앱</span>${r.st.갔 ? '<span class="onl-s">시작함</span>' : ''}${r.st.글 ? `<span class="onl-s ${r.st.k}">${esc(r.st.글)}</span>` : ''}</div>
      <div class="onl-w">${what(r)}</div>
      <div class="onl-g"><span><i>시작</i><b>${day(r.날짜)} ${esc(r.시작)}</b></span><span><i>레지 마감</i><b>${r.끝 ? esc(hm(r.끝)) + (r.어림 ? '쯤' : '') : '앱에서 확인'}</b></span></div>
      <div class="onl-f">참가비 <b>${esc(money(r))}</b><br>${esc(coin(r.이름))}<br>참여: ${esc(r.앱)} 앱에서${r.st.k === 'old' ? '' : ` · ${esc(chk(r))} 확인`}</div></div>`;
  const list = l => `<div class="onl-l">${l.map(card).join('')}</div>`;
  const NOTE = '대회 참가권을 따는 온라인 앱 새틀만 · 게임머니(현금 아님)';
    function html(id) {
    const L = live().filter(r => r.큰대회 === id); if (!L.length) return '';
    const l = L.filter(r => !shut(r)).concat(L.filter(shut));
    return `<h2 id="onl_${esc(id)}" style="margin-top:12px">온라인에서 새틀 따는 곳 ${l.length}개</h2><div class="note">${NOTE}</div>` + list(l);
  }
    function top() {
    const l = live().filter(r => !shut(r) && !later(r));
    return l.length ? `<section id="onlTop"><h2>온라인 앱 새틀 ${l.length}개</h2><div class="note">${NOTE}</div>${내려받기(live().map(r => r.앱))}${list(l)}</section>` : '';
  }
  function end() {
    const L = live(), a = L.filter(r => !shut(r) && later(r)), b = L.filter(shut);
    const box = (k, h, l) => l.length ? `<details class="onl-d" data-onld="${k}"${seen[k] ? ' open' : ''}><summary>${h} ${l.length}개</summary>${list(l)}</details>` : '';
    const h = box('next', '다음 온라인 앱 새틀', a) + box('shut', '마감·진행 중이거나 확인이 오래된 온라인 새틀', b);
    return h && !L.some(r => !shut(r) && !later(r)) ? 내려받기(L.map(r => r.앱)) + h : h;   // 위 칸이 있으면 단추는 거기에만
  }
    const today = () => OH.ON('sat') ? rows().filter(r => r.날짜 === OH.TODAY).map(r => Object.assign(r, { 온라인: 1, 분: +r.시작.slice(0, 2) * 60 + +r.시작.slice(3) })) : [];
  const chip = r => `<button class="tt-c tt-on${dim(r) ? ' done' : ''}" data-b="sat.go" data-id="${esc(r.큰대회)}" data-on="1"><b>${esc(r.시작)}${r.st.갔 ? '<u>시작함</u>' : ''}${r.st.글 && r.st.k !== 'old' ? `<u class="${r.st.k === 'ok' ? 'ok' : ''}">${esc(r.st.글)}</u>` : ''}</b><span><b><i class="tt-ont">온라인</i>${esc(r.앱)}</b><small>${r.st.끝 ? `<i class="tt-dl">${esc(r.st.끝)}</i> ` : ''}<em>참가 ${esc(money(r))}</em> <span class="tt-nm">${esc(coin(r.이름))}${r.티켓 && !r.이름.includes(r.티켓) ? `<span class="tt-ong"> · ${esc(r.티켓)}</span>` : ''}</span><span class="tt-onc">${r.st.k === 'old' ? esc(r.st.글) : esc(chk(r)) + ' 확인'}</span></small></span>${r.티켓 ? `<strong class="tt-gt long">${esc(r.티켓)}</strong>` : ''}</button>`;

    let at = 0, slow = 0, timer = 0, busy = false, sig = '';
  const key = () => live().map(r => [r.시, r.앱, r.이름, r.비, r.티켓, r.st.글, r.st.갔, r.st.끝, r.확].join('|')).join('\n');
  function paint() {   // 보이는 것이 달라졌을 때만 다시 그림. 글 쓰는 중·포스터 창이 떠 있으면 다음번에
    if (key() === sig || !['today', 'sat', 'over'].includes(OH.S.tab)) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName) || document.querySelector('#ttp.pin, #ovp.on')) return;
    OH.render();
  }
  async function pull() {
    if (busy) return; busy = true; at = Date.now();
    try { const r = await fetch('over_live.json', { cache: 'no-cache' }); if (!r.ok) throw 0; take(await r.json()); slow = 0; } catch (e) { slow = Math.min(1800, (slow || GAP) * 2); }
    busy = false; paint();
  }
  function tick() {
    if (on() && location.protocol !== 'file:' && !document.hidden && ['today', 'sat', 'over'].includes(OH.S.tab) && Date.now() - at >= (slow || (OH.S.tab === 'over' ? 60 : GAP)) * 1000) return pull();
    paint();
  }
  window.addEventListener('ohsw', tick);
  const css = document.createElement('style');
  css.textContent = `.onl-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:10px;margin:8px 0 12px}
.onl-c{min-width:0;padding:10px 12px;border-radius:18px;color:#fff;background:linear-gradient(135deg,#1868CB 0%,#0F4FAF 100%);word-break:keep-all;overflow-wrap:anywhere}
.onl-c.onl-x,.onl-c.onl-o{background:linear-gradient(135deg,#566982 0%,#3E5069 100%)}.onl-c.onl-x .onl-w,.onl-c.onl-x .onl-g{opacity:.8}
.onl-h{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}.onl-w{margin:6px 0;font-size:19px;font-weight:800;line-height:1.3}.onl-w em{display:inline-block;font-style:normal;margin-left:8px;padding:0 8px;border-radius:8px;background:#40C4FF;color:#0C2240;white-space:nowrap}
.onl-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}.onl-g span{min-width:0;padding:5px 8px;border-radius:10px;background:rgba(8,28,54,.30);text-align:center}.onl-g i{display:block;font-style:normal;font-size:12px;color:#E3EFFF}.onl-g b{font-size:16px}
.onl-f{margin-top:6px;font-size:14px;line-height:1.6;color:#E3EFFF}.onl-f b{color:#fff}
.onl-d{margin:10px 0}.onl-d summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}.onl-d summary::after{content:'▾';margin-left:6px}
.onl-a,.tt-ont{display:inline-block;font-style:normal;font-weight:800;background:#0C2240;color:#fff;border-radius:3px;white-space:nowrap}.onl-a{font-size:13px;padding:2px 7px}
.onl-s{font-size:13px;font-weight:800;border:1px solid #fff;border-radius:3px;padding:1px 7px;white-space:nowrap}.onl-s.ok{background:#fff;color:#0C2240}.onl-s.old{background:#FFD640;border-color:#FFD640;color:#0C2240}
#tt .tt-c.tt-on{border-left:4px dashed #1E88E5!important}#tt .tt-c.tt-on:not(.done){background:#EAF4FF!important}#tt .tt-c .tt-ont{display:inline-block!important;color:#fff!important;font-size:12px;line-height:1.3;padding:1px 6px;margin:0 6px 0 0;vertical-align:1px}
#tt .tt-c .tt-onc{display:block;color:#4A5D78;font-weight:500}#tt i.tt-onk{background:#EAF4FF;border:1px dashed #1E88E5}@media (max-width:599px){.tt-ong{display:none}}`;
  document.head.appendChild(css);

  OH.reg('online', {
    store: l => 내려받기(l.map(r => r.앱)),   // 오늘 시간표 밑에 한 번
    get rows() { return rows(); },   // 남은 줄(마감 뺌). 대회사 칸(b_spon.js)이 다음 온라인 새틀 한 줄을 여기서 고름
    of: id => rows().filter(r => r.큰대회 === id), html, link, today, chip, top, end,
    slots: { overTop: top, overEnd: end, frontMore(x) { const s = OH.ON('sat') && OH.BLOCKS.sat && OH.BLOCKS.sat.test.SERIES.find(s => s.re.test(x.이름 || '')), n = s ? rows().filter(r => r.큰대회 === s.id).length : 0; return (n ? `<div class="bt"><button data-b="sat.go" data-id="${esc(s.id)}" data-on="1">온라인 새틀 ${n}개 보기</button></div>` : '') + (s ? 내려받기([s.id]) : ''); } },   // 대회사 포스터 창
    after() { sig = key(); if (!timer) { timer = setInterval(tick, 15000); tick(); } },
    stop() { clearInterval(timer); timer = 0; },
    test: { take, live, state, money, coin, key, pull, get data() { return DATA; } },
  });
})();
