



(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc, MD = window.OH_MAP_DATA || { 권역: [] }, SK = window.OH_MAP_SKIN || null;
  const Z = MD.권역.map(z => ({ name: z.이름, towns: z.동네.split(' ').sort((a, b) => b.length - a.length) }));
  const ETC = Z.length;
  const css = document.createElement('style');
  css.textContent = `#om [hidden]{display:none!important}.om-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px}` + (SK ? SK.css : `#om_panel{border:1px solid var(--line);padding:10px;margin-bottom:14px}#om_panel ul{list-style:none;padding:0}`);
  document.head.appendChild(css);


  const hit = words => { for (const w of words) for (let i = 0; i < Z.length; i++) { const t = Z[i].towns.find(t => w === t || w.replace(/(특별시|광역시|시|군|구)$/, '') === t); if (t) return [i, t]; } return null; };
  const start = words => { for (const w of words) for (let i = 0; i < Z.length; i++) { const t = Z[i].towns.find(t => w.startsWith(t)); if (t) return [i, t]; } return null; };
  function place(p) {
    const nm = start(String(p.이름 || '').split(/\s+/)), own = (MD.따로 || {})[p.이름] || p.권역;
    let i = own ? Z.findIndex(z => z.name === own) : -1, town = p.동네 || (nm && nm[1]);
    if (i < 0 && p.주소) {
      const a = String(p.주소).split(/\s+/);
      if (/^(서울|경기|인천)/.test(a[0])) { const h = a[0].startsWith('인천') ? hit(['인천']) : hit(a.slice(1, 3)); if (h) { i = h[0]; if (!nm || nm[0] !== i) town = h[1]; } }
      else return [ETC, a[0]];
    }
    if (i < 0 && nm) i = nm[0];
    if (i < 0) {
      const hs = String(p.지역 || '').split(/[·(),\s]+/).filter(Boolean).map(w => hit([w])).filter(Boolean);
      if (hs.length && hs.every(h => h[0] === hs[0][0])) { i = hs[0][0]; town = null; }
    }
    return [i < 0 ? ETC : i, town || '동네 확인 중'];
  }
  function rows() {
    const day = {}; OH.base.toursOf(null, OH.TODAY).forEach(t => (day[t.펍] = day[t.펍] || []).push(t));
    return OH.D.펍.filter(p => !MD.등급 || MD.등급.includes(p.등급)).map(p => {
      const [z, town] = place(p), off = !!OH.base.closedOn(p.id, OH.TODAY), g = off ? [] : (day[p.id] || []).sort(OH.h.byTime);
      return { p, z, town, off, g };
    });
  }


  let near = { s: '', at: null }, ask = 0;
  const km = (a, b) => { const r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
  const far = d => d < 0.95 ? Math.max(1, Math.round(d * 10)) * 100 + 'm' : (d < 9.95 ? d.toFixed(1) : Math.round(d)) + 'km';
  function dayLine(r) {
    const H = OH.h; if (r.off) return '오늘 휴무';
    const g = r.g.filter(t => !t.이벤트); if (!g.length) return '오늘 올라온 대회 없음';
    const next = g.find(t => H.startMin(t) != null && !H.started(t) && !H.isOver(t));
    return `오늘 대회 ${g.length}개 · ` + (next ? `다음 시작 ${next.시작}` : g.some(t => H.startMin(t) == null) ? '시작 시간 확인 필요' : g.some(H.canGo) ? '시작함 · 참가는 눌러서 확인' : '남은 시작 없음');
  }
  const byName = '<button type="button" class="om-by" data-b="map.byname">동네 이름으로 찾기</button>';
  function nearIn() {
    if (!near.s) return '<button type="button" class="om-go" data-b="map.near">📍 가까운 매장부터 보기</button><small>누르면 위치를 물어봅니다. 거리는 이 폰에서만 셈하고 저장하지 않습니다.</small>';
    if (near.s === 'wait') return `<p role="status">위치를 찾는 중입니다. 위치 허용을 묻는 창이 뜨면 '허용'을 눌러 주세요.</p>${byName}`;
    if (near.s === 'fail') return `<p role="status">지금은 위치를 알 수 없습니다. 동네 이름으로 바로 찾을 수 있습니다.</p>${byName}<button type="button" data-b="map.near">위치 다시 시도</button>`;
    const all = rows(), ls = all.filter(r => r.p.좌표).map(r => ({ ...r, d: km(near.at, r.p.좌표) })).sort((a, b) => a.d - b.d), no = all.length - ls.length;
    const li = r => `<li><button type="button" ${OH.ON('pub') ? `data-pub="${esc(r.p.id)}"` : 'disabled'}><span class="om-nn">${OH.h.plg(r.p)}<b>${esc(r.p.이름)}</b><em>약 ${far(r.d)}</em></span><span class="om-nd">${esc(dayLine(r))} ›</span></button></li>`;
    return `<div class="om-nh"><b>가까운 제휴 매장 (직선거리)</b><button type="button" data-b="map.nearoff">닫기</button></div>${near.rough ? '<p>위치가 대략적으로 잡혀 거리가 다를 수 있습니다.</p>' : ''}<ul>${(near.all ? ls : ls.slice(0, 10)).map(li).join('')}</ul>${!near.all && ls.length > 10 ? `<button type="button" class="om-by" data-b="map.nearall">${ls.length - 10}곳 더 보기</button>` : ''}${no ? `<p>위치 확인 중인 제휴 매장 ${no}곳은 여기 안 나와요</p>` : ''}${byName}`;
  }
  const nearBox = () => `<div class="om-near">${nearIn()}</div>`;
  const drawNear = () => document.querySelectorAll('.om-near').forEach(e => e.innerHTML = nearIn());
  function findNear() {
    const me = ++ask, fail = () => { if (me === ask && near.s === 'wait') { near = { s: 'fail', at: null }; drawNear(); } };
    near = { s: 'wait', at: null };
    if (!navigator.geolocation) return fail();
    drawNear();
    setTimeout(fail, 15000);
    try {
      navigator.geolocation.getCurrentPosition(v => { if (me !== ask) return; near = { s: 'ok', at: [v.coords.latitude, v.coords.longitude], rough: v.coords.accuracy > 2000 }; drawNear(); }, fail, { timeout: 10000, maximumAge: 60000 });
    } catch (e) { fail(); }
  }

  const shutNear = () => { if (near.s) { ask++; near = { s: '', at: null }; drawNear(); } };

  document.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-pubq],[data-om]')) shutNear(); });
  function byNameGo() {
    shutNear();
    const tab = document.querySelector('#nav [data-tab="pubs"]');
    if (tab && !document.querySelector('#list [data-pubq]')) tab.click();
    const i = document.querySelector('#list [data-pubq]') || document.querySelector('#om input[data-om]');
    if (i) { i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); }
  }
  css.textContent += `.om-near{margin:0 0 12px;word-break:keep-all}.om-near button{min-height:44px}.om-near .om-go,.om-near .om-by{display:block;width:100%;min-height:48px;font-size:16px;font-weight:800}.om-near .om-go{background:var(--꿀,#1E88E5);color:#fff;border:1px solid #1E88E5}.om-near small{display:block;margin-top:4px;font-size:12.5px;color:var(--dim)}.om-near p{margin:6px 0;font-size:14px}.om-near .om-by{margin-bottom:6px}.om-near [data-b="map.near"]:not(.om-go){margin-top:6px;width:100%}
.om-nh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.om-near ul{list-style:none;margin:0 0 6px;padding:0}.om-near li{margin:0 0 6px}.om-near li>button{display:block;width:100%;min-height:56px;height:auto;padding:8px 10px;text-align:left;background:var(--card);color:var(--ink);border:1px solid var(--line)}.om-nn{display:flex;align-items:center;gap:6px}.om-nn b{flex:1;min-width:0;font-size:16px}.om-nn em{flex:none;font-style:normal;font-weight:800;font-size:15px}.om-nd{display:block;margin-top:2px;font-size:14px;font-weight:400}`;


  let st = { open: false, z: -1, town: '', q: '' };
  let unfold = false;
  const zname = z => z < 0 ? '찾은 펍' : z === ETC ? '그 밖' : Z[z].name;
  function panel(rs) {
    const q = st.q.trim().toLowerCase();
    const all = rs.filter(r => (st.z < 0 || r.z === st.z) && (!q || (r.p.이름 + ' ' + r.town + ' ' + zname(r.z)).toLowerCase().includes(q)));
    const towns = [...new Set(all.map(r => r.town))].filter(t => t !== '동네 확인 중').sort((a, b) => a.localeCompare(b, 'ko'));
    if (st.town && !towns.includes(st.town)) st.town = '';
    const rank = r => r.g.length ? 0 : r.off ? 2 : 1;
    const ls = all.filter(r => !st.town || r.town === st.town).sort((a, b) => rank(a) - rank(b) || a.p.이름.localeCompare(b.p.이름, 'ko'));
    const bt = (t, l) => `<button data-b="map.town" data-t="${esc(t)}" class="${st.town === t ? 'on' : ''}">${esc(l)}</button>`;
    return `<div class="om-head"><b>${esc(zname(st.z))} · ${all.length}곳</b><button data-b="map.close" aria-label="닫기">×</button></div>
      ${towns.length > 1 ? `<div class="om-towns">${bt('', '전체')}${towns.map(t => bt(t, t)).join('')}</div>` : ''}
      <ul>${OH.h.more(ls, 'map' + st.z + st.town, r => { const H = OH.h, g = H.shown(r.g.find(H.canGo) || r.g[0]), e = g && [g.참가비 && '참가비 ' + g.참가비, H.endText(g, true)].filter(Boolean).join(' · '); return `<li><button ${OH.ON('pub') ? `data-pub="${esc(r.p.id)}"` : 'disabled style="opacity:1;cursor:default"'}><span class="om-n">${g ? '<mark>오늘</mark>' : ''}<b>${OH.h.plg(r.p)}${esc(r.p.이름)}</b><i>${esc(r.town)}</i></span>${g ? `<span class="om-g">${esc([g.시작, g.이름].filter(Boolean).join(' '))}${r.g.length > 1 ? ` 외 ${r.g.length - 1}개` : ''}${e ? `<br>${esc(e)}` : ''}</span>` : r.off ? '<span class="om-g">오늘 휴무</span>' : ''}</button></li>`; }) || '<li class="om-no">찾는 펍이 없습니다</li>'}</ul>`;
  }
  function view(always) {
    if (!unfold && always !== true) return '';
    const rs = rows(), cnt = Array(ETC + 1).fill(0), gm = Array(ETC + 1).fill(0);
    rs.forEach(r => { cnt[r.z]++; gm[r.z] += r.g.length; });
    const onMap = i => SK && SK.pos[i], sel = st.open ? st.z : -1;
    const chip = i => `<button class="om-chip" data-b="map.zone" data-i="${i}" ${cnt[i] ? '' : 'disabled'}>${esc(zname(i))} ${cnt[i]}</button>`;
    const rest = [...Z.keys()].filter(i => !onMap(i)); if (cnt[ETC]) rest.push(ETC);
    let map = '';
    if (SK) {
      const [w, h] = SK.box, at = (x, y) => `left:${(x / w * 100).toFixed(2)}%;top:${(y / h * 100).toFixed(2)}%`;
      const svg = SK.map.replace(/<g data-i="(\d+)"/g, (m, i) => `<g data-b="map.zone" data-i="${i}" class="${cnt[i] ? '' : 'om-off'}${+i === sel ? ' om-sel' : ''}${gm[i] ? ' om-hot' : ''}"`);
      const best = gm.slice(0, ETC).reduce((b, n, i) => n > (b < 0 ? 0 : gm[b]) && onMap(i) ? i : b, -1);
      map = `<div class="om-map">${svg}${Z.map((z, i) => onMap(i) ? `<button class="om-zone${gm[i] ? ' om-hot' : ''}${i === sel ? ' om-sel' : ''}" data-b="map.zone" data-i="${i}" ${cnt[i] ? '' : 'disabled'} aria-label="${esc(z.name)} ${cnt[i]}곳" style="${at(...SK.pos[i])};--a:${i % 2 ? 1.5 : -1.5}deg"><span>${esc(z.name)}</span>${cnt[i] ? `<b class="${cnt[i] > 99 ? 'om-3' : ''}">${cnt[i]}</b>` : ''}</button>` : '').join('')}
        ${best >= 0 && SK.bee ? `<div class="om-bee" style="${at(SK.pos[best][0] + SK.beeAt[0], SK.pos[best][1] + SK.beeAt[1])}">${SK.bee}</div>` : ''}</div>`;
    }
    const show = st.open && !OH.S.pub;
    return `<div id="om" data-form="map" class="${show ? 'om-open' : ''}${show && st.z < 0 ? ' om-find' : ''}">${nearBox()}<div class="om-card"><div class="om-title"><span>수도권 펍 지도</span><strong>제휴 펍 ${rs.length}곳</strong></div>
      <div class="om-sbox"><div class="om-search">${SK && SK.find || ''}<input type="search" data-om="q" value="${esc(st.q)}" placeholder="펍 이름·동네 찾기" aria-label="펍 이름·동네 찾기"></div></div>${map}</div>
      ${rest.length ? `<div class="om-chips">${rest.map(chip).join('')}</div>` : ''}<div id="om_panel" ${show ? '' : 'hidden'}>${show ? panel(rs) : ''}</div></div>`;
  }

  function after() {
    const el = document.getElementById('om_panel'), d = document.getElementById('detail'); if (!el) return;
    const r = d.getBoundingClientRect(), wide = r.width > 0 && !OH.S.pub;
    el.classList.toggle('om-side', wide);
    el.style.cssText = wide ? `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` : '';
  }
  window.addEventListener('resize', () => { if (OH.ON('map')) after(); });
  const close = () => { st = { open: false, z: -1, town: '', q: '' }; };
  function act(a, d) {
    if (a === 'zone') { st = { open: true, z: +d.i, town: '', q: '' }; OH.S.pub = null; }
    else if (a === 'town') st.town = d.t;
    else if (a === 'close') close();
    else if (a === 'fold') { unfold = !unfold; if (!unfold) close(); }
    else if (a === 'near') { findNear(); return false; }
    else if (a === 'nearall') { near.all = true; drawNear(); return false; }
    else if (a === 'nearoff') { ask++; near = { s: '', at: null }; drawNear(); return false; }
    else if (a === 'byname') { byNameGo(); return false; }
  }
  function input(el, e) {
    if (el.dataset.om !== 'q' || e.type !== 'input') return false;
    const had = OH.S.pub; st = { open: !!el.value.trim(), z: -1, town: '', q: el.value };
    if (had) { OH.S.pub = null; document.getElementById('detail').innerHTML = ''; document.getElementById('app').classList.remove('has-detail'); }
    const box = document.getElementById('om'), pn = document.getElementById('om_panel');
    box.classList.toggle('om-open', st.open); box.classList.toggle('om-find', st.open);
    box.querySelectorAll('.om-sel').forEach(x => x.classList.remove('om-sel'));
    pn.hidden = !st.open; pn.innerHTML = st.open ? panel(rows()) : ''; after();
    return false;
  }
  OH.reg('map', { slots: { pubListHead: nearBox, todayTop: view, todayMapBtn: () => `<button class="mapbtn ${unfold ? 'on' : ''}" data-b="map.fold" aria-expanded="${unfold}">펍 지도</button>` }, after, act, input,
    snap: () => ({ ...st, unfold }), restore: v => { unfold = !!(v && v.unfold); st = v && typeof v === 'object' ? { open: false, z: -1, town: '', q: '', ...v } : { open: false, z: -1, town: '', q: '' }; },
    test: { rows, place, zname, ETC, st: () => st, skin: () => SK && SK.name } });
})();
