




(function () {
  "use strict";
  const OH = window.OH, { esc, md, DOW, dOf, byTime } = OH.h, B = OH.base;
  const KINDS = [
    { k: '새대회', label: '즐겨찾기 펍에 새 대회가 올라오면', def: true },
    { k: '마감', label: '레지 마감 1시간 전', def: true },
    { k: '휴무', label: '휴무·시간 변경 공지', def: false },
  ];
  const READY = /*개발>*/OH.DEV ? '준비 중' : /*<개발*/'';
  let favs = OH.store.get('즐겨찾기', []);
  favs = Array.isArray(favs) ? [...new Set(favs.filter(id => typeof id === 'string' && id))] : [];
  const here = () => favs.filter(id => B.pubById[id]), gone = () => favs.length - here().length;
  let al = OH.store.obj('알림_설정');
  al = { on: al.on === true, kinds: Object.fromEntries(KINDS.map(x => [x.k, al.kinds && typeof al.kinds === 'object' && typeof al.kinds[x.k] === 'boolean' ? al.kinds[x.k] : x.def])) };
  let only = false, panel = false;
  const isFav = id => favs.includes(id);
  const asApp = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const web = /^https?:$/.test(location.protocol);


  const offDay = d => /-12-31$/.test(d) || ((window.OH_MONTH || {}).공휴일 || []).includes(d);
  const byDay = (a, b) => a.날짜.localeCompare(b.날짜) || byTime(a, b);
  const dd = d => `${md(d)}(${DOW[dOf(d).getDay()]})`;

  const tkey = t => [t.펍, t.날짜, t.시작 || '', OH.h.raw(t).이름 || ''].join('|');
  const ahead = () => B.all().filter(t => isFav(t.펍) && t.날짜 >= OH.TODAY);
  const seenMark = () => OH.store.set('본대회', { p: favs.slice(), k: ahead().map(tkey) });
  let fresh = (() => { const s = OH.store.get('본대회', null); if (!s || !Array.isArray(s.p) || !Array.isArray(s.k)) return []; const had = new Set(s.k); return ahead().filter(t => s.p.includes(t.펍) && !had.has(tkey(t))).map(tkey); })();
  if (favs.length) seenMark();

  let pins = OH.store.get('갈래', []);
  pins = (Array.isArray(pins) ? pins : []).filter(x => x && typeof x.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.날짜 || '') && x.날짜 >= OH.h.addDay(OH.TODAY, -14)).slice(0, 10);
  const pinned = id => pins.some(x => x.id === id);
  const pinBtn = t => t.날짜 < OH.TODAY || OH.h.isOver(t) ? '' : `<button type="button" data-pop="1" data-b="mine.pin" data-id="${esc(t.id)}" aria-pressed="${pinned(t.id)}">${pinned(t.id) ? '갈 곳에서 빼기' : t.날짜 === OH.TODAY ? '오늘 여기 갈래' : '여기 갈래'}</button>`;
  const recorded = x => { const k = OH.ON('bank') && OH.BLOCKS.bank; return !!(k && k.test && (k.test.db().recs || []).some(r => r.날짜 === x.날짜 && r.장소 === x.매장)); };
  function pinLine() {
    const live = pins.filter(x => !recorded(x)).sort((a, b) => a.날짜.localeCompare(b.날짜) || String(a.시작).localeCompare(String(b.시작)));
    const x = live.find(x => x.날짜 < OH.TODAY) || live[0];
    if (!x) return '';
    const past = x.날짜 < OH.TODAY, p = B.pubById[x.펍], t = B.tourById(x.id), who = (p ? OH.h.plg(p) : '') + esc(x.매장);
    return `<div class="pinline">${past
      ? `<span>다녀오셨나요 · ${dd(x.날짜)} ${who}</span><span class="pb">${OH.ON('bank') ? `<button type="button" class="sm" data-b="mine.went" data-id="${esc(x.id)}">기록하기</button>` : ''}<button type="button" class="sm" data-b="mine.unpin" data-id="${esc(x.id)}">지우기</button></span>`
      : `<span>갈 곳 · ${x.날짜 === OH.TODAY ? '오늘' : dd(x.날짜)} ${esc(x.시작 || '')} ${who}</span><span class="pb">${t && OH.ON('month') ? `<button type="button" class="sm" data-b="month.show" data-id="${esc(x.id)}">보기</button>` : ''}<button type="button" class="sm" data-b="mine.unpin" data-id="${esc(x.id)}">지우기</button></span>`}</div>`;
  }
  let newsOpen = false;
  const newLine = () => {
    if (!fresh.length || !here().length) return '';
    const set = new Set(fresh), a = ahead().filter(t => set.has(tkey(t))).sort(byDay);
    return `<button type="button" class="newline" data-b="mine.news" aria-expanded="${newsOpen}">즐겨찾기 매장에 새 대회 ${fresh.length}개 ${newsOpen ? '▴' : '▾'}</button>${newsOpen ? `<div class="minebox newbox">${OH.h.more(a, 'mine-new', t => OH.h.oRow(t, { mine: true, date: true }))}</div>` : ''}`;
  };

  function sample() {
    const t = B.all().filter(t => isFav(t.펍) && t.날짜 >= OH.TODAY && t.시작).sort((a, b) => a.날짜.localeCompare(b.날짜) || byTime(a, b))[0];
    if (!t) return '';
    return `${B.pubById[t.펍].이름} — ${md(t.날짜)}(${DOW[dOf(t.날짜).getDay()]}) ${t.시작} ${OH.h.shown(t).이름}${t.레지마감 ? ' · 레지 마감 ' + t.레지마감 : ''}`;
  }
  const popStar = p => `<button type="button" class="fav ${isFav(p.id) ? 'on' : ''}" data-pop="1" data-b="mine.star" data-id="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="${esc(p.이름)} 즐겨찾기${isFav(p.id) ? ' 빼기' : ''}">${isFav(p.id) ? '★ 즐겨찾음' : '☆ 즐겨찾기'}</button>`;
  function panelHtml() {
    /*개발>*/
    if (OH.DEV) return `<div class="box" data-form="mine"><div class="name"><span>🔔 즐겨찾기 펍 알림</span><span class="tag tmp">${READY}</span></div>
        <div class="note">지금은 켜 둔 값만 이 폰에 저장됩니다. 알림을 실제로 보내는 일은 서버가 생긴 뒤에 시작합니다 — 그 전에는 알림이 오지 않습니다.</div>
        <label class="mine-sw"><span>알림 받기</span><input type="checkbox" data-f="on" ${al.on ? 'checked' : ''}></label>
        ${KINDS.map(x => `<label class="mine-sw ${al.on ? '' : 'off'}"><span>${x.label}</span><input type="checkbox" data-f="k_${x.k}" ${al.kinds[x.k] ? 'checked' : ''} ${al.on ? '' : 'disabled'}></label>`).join('')}
        <div class="sub" style="margin-top:8px">받을 펍 = 즐겨찾기 ${here().length}곳${here().length ? ' · ' + here().map(id => esc(B.pubById[id].이름)).join(' · ') : ' (펍 카드의 ☆ 를 누르면 담깁니다)'}</div>
        ${sample() ? `<div class="note">알림이 오면 이런 글: “${esc(sample())}”</div>` : ''}</div>${homeHtml()}`;
    /*<개발*/
    return homeHtml();
  }
  function homeHtml() {
    if (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true) return '';
    return `<div class="box"><div class="name"><span>📲 폰 홈 화면에 추가</span></div>
        <div class="sub" style="margin-top:6px">앱처럼 아이콘으로 바로 열 수 있습니다. 설치 파일을 받지 않습니다.</div>
        <a class="btn" data-app href="${web ? '/app/' : 'app/index.html'}" style="margin-top:8px;width:100%">설치 안내 열기</a>
        <div class="sub" style="margin-top:8px">· 안드로이드(크롬): 오른쪽 위 ⋮ → ‘홈 화면에 추가’<br>· 아이폰(사파리): 아래 공유 단추 → ‘홈 화면에 추가’</div>
        ${web ? '' : '<div class="note">이 화면에서는 홈 화면 추가가 안 됩니다</div>'}</div>`;
  }
  function save() {
    if (OH.store.set('즐겨찾기', favs)) return true;
    say('이 폰은 저장이 막혀 있어 즐겨찾기가 남지 않습니다.', 'band');
  }
  function say(t, c) {
    const n = document.createElement('div'); n.className = c; n.setAttribute('role', 'status'); n.textContent = t;
    n.style.cssText = 'position:fixed;left:12px;right:12px;bottom:72px;z-index:50'; document.body.appendChild(n); setTimeout(() => n.remove(), 4000);
  }
  const css = document.createElement('style');
  css.textContent = `button.fav{min-height:44px;min-width:44px;padding:0 8px;font-size:18px;line-height:1;flex:none;border-radius:999px;color:var(--faint)}
button.fav.on{color:var(--point);border-color:var(--point)}
.pinline{display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:4px 8px;margin:0 0 8px;font-size:15px;font-weight:700} .pinline>span{flex:1;min-width:0;word-break:keep-all;overflow-wrap:anywhere} .pinline .pb{display:flex;gap:6px;margin-left:auto} .pinline button{min-height:44px;min-width:44px}
.newline{display:block;width:100%;min-height:44px;margin:0 0 8px;text-align:left;font-weight:800}
.mine-sw{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px;font-size:15px;border-bottom:1px solid var(--line)} .mine-sw.off{color:var(--faint)}
.fav-star{color:var(--point)}
.obody button.fav::after{content:' 즐겨찾기';font-size:14px}
#ttp .bt button.fav[data-pop]{order:1;font-size:14px;border-radius:4px}
`;
  document.head.appendChild(css);


  const WHAT = { 시작: ['시작', '시간'], 레지마감: ['레지 마감', '시간'], 참가비: ['참가비', '참가비'], 보장: ['GTD', 'GTD'] };
  const changes = t => (Array.isArray(OH.D.바뀜) ? OH.D.바뀜 : []).filter(c => c && WHAT[c.칸] && c.펍 === t.펍 && c.날짜 === t.날짜 && c.대회 === OH.h.raw(t).이름 && !(OH.h.noMoney(t) && (c.칸 === '참가비' || c.칸 === '보장')) && typeof c.새 === 'string');
  const diff = c => `${WHAT[c.칸][0]} ${OH.h.esc(c.옛 || '표기 없음')} → ${OH.h.esc(c.새 || '표기 없음')}`;
  const marks = t => [...new Set(changes(t).map(c => WHAT[c.칸][1] + ' 바뀜'))].map(x => ` <span class="st hot">${x}</span>`).join('');
  function changeLines() {
    const a = [];
    for (const t of OH.base.all()) if (t.날짜 >= OH.TODAY && isFav(t.펍)) for (const c of changes(t)) a.push({ t, c });
    a.sort((x, y) => x.t.날짜 < y.t.날짜 ? -1 : x.t.날짜 > y.t.날짜 ? 1 : 0);
    return a.slice(0, 3).map(({ t, c }) => `<button data-b="month.go" data-d="${OH.h.esc(t.날짜)}" style="display:block;width:100%;min-height:44px;margin:0 0 4px;text-align:left;background:#EAF4FF;color:#0C2240;border:1px solid #B8C7DA;font-weight:700;overflow-wrap:anywhere">${t.날짜 === OH.TODAY ? '' : OH.h.md(t.날짜) + ' '}${OH.h.plg(B.pubById[t.펍])}${OH.h.esc(B.pubById[t.펍].이름)} ${diff(c)} ›</button>`).join('') + (a.length > 3 ? `<div class="sub">바뀐 것 ${a.length - 3}개 더 있습니다</div>` : '');
  }
  OH.reg('mine', {
    pipes: { pubList: ps => only ? ps.filter(p => isFav(p.id)) : ps },
    slots: {
      tourAct: t => { const p = B.pubById[t.펍]; return p && !p.행사장 ? pinBtn(t) + popStar(p) : ''; },
      todayMine: all => { const top = pinLine() + newLine(); if (!here().length) return top; let my = all.filter(t => isFav(t.펍));
        my = OH.h.inOrder(my);
        const old = !OH.PIN && OH.D.기준 && OH.D.기준 < OH.TODAY;
        const nx = my.length ? null : B.all().filter(t => isFav(t.펍) && t.날짜 > OH.TODAY).sort(byDay)[0];
        return `${top}${changeLines()}<div class="minebox"><b>★ 즐겨찾기한 매장 오늘</b>${offDay(OH.TODAY) ? '<div class="sub">연휴라 평소와 다를 수 있음</div>' : ''}${my.length ? my.slice(0, 2).map(t => OH.h.oRow(t, { mine: true })).join('') : `<div class="st dim">${old ? '즐겨찾기한 매장의 오늘 포스터는 아직 안 올라왔습니다' : '오늘 올라온 대회 없음'}${nx ? ' · 다음 대회' : ''}</div>${nx ? OH.h.oRow(nx, { mine: true, date: true }) : ''}`}${my.length > 2 ? `<div class="sub">아래 목록에 ${my.length - 2}개 더</div>` : ''}${my.length ? '' : '<button class="sm" data-b="mine.my" style="min-height:44px">내 펍 보기 ›</button>'}</div>`; },
      pubMark: p => `<button class="fav ${isFav(p.id) ? 'on' : ''}" data-b="mine.star" data-id="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="${esc(p.이름)} 즐겨찾기${isFav(p.id) ? ' 빼기' : ''}" title="즐겨찾기">${isFav(p.id) ? '★' : '☆'}</button>`,
      pubListHead: () => `<div class="row" style="margin-bottom:10px"><button data-b="mine.only" class="sm ${only ? 'on' : ''}" aria-pressed="${only}">★ 즐겨찾기만${here().length ? ' ' + here().length : ''}</button>
          ${asApp()/*개발>*/ && !OH.DEV/*<개발*/ ? '' : `<button data-b="mine.panel" class="sm ${panel ? 'on' : ''}">${/*개발>*/OH.DEV ? '🔔 알림 · 홈 화면' : /*<개발*/'📲 홈 화면에 두기'}</button>`}</div>
        ${panel ? panelHtml() : ''}${only && !here().length ? `<div class="st dim" style="margin-bottom:10px">${favs.length ? '즐겨찾기한 펍이 오늘 자료에는 없습니다.' : '아직 즐겨찾기한 펍이 없습니다 — 펍 카드의 ☆ 를 눌러 보세요.'}</div>` : ''}${only && gone() ? `<div class="note" style="margin-bottom:10px">즐겨찾기한 펍 중 ${gone()}곳은 오늘 자료에 없습니다. 즐겨찾기는 그대로 있습니다.</div>` : ''}`,
      chipLine: t => marks(t),
      popLine: t => changes(t).map(c => `<p><strong style="color:#C62828">바뀜</strong> ${diff(c)}</p>`).join(''),
      tourBadge: t => { const left = window.OH_MONTH ? window.OH_MONTH.남음(t, OH.h) : ''; return (isFav(t.펍) ? '<span class="fav-star" title="즐겨찾기 펍">★</span> ' : '') + (left ? ` <span class="st hot">${left}</span>` : '') + marks(t); },
    },
    act(a, d, el) {
      if (a === 'star') { if (!B.pubById[d.id]) return false; const n = favs.length; favs = isFav(d.id) ? favs.filter(x => x !== d.id) : favs.concat(d.id); const ok = save(); seenMark(); if (ok && !n && favs.length) say('즐겨찾기했습니다. 첫 화면 맨 위에 먼저 나옵니다. 이 기기에만 저장됩니다.', 'band soft'); if (el && el.dataset.pop) el.outerHTML = popStar(B.pubById[d.id]); }
      else if (a === 'pin') { const t = B.tourById(d.id); if (!t) return false; pins = pinned(d.id) ? pins.filter(x => x.id !== d.id) : [{ id: t.id, 펍: t.펍, 매장: (B.pubById[t.펍] || {}).이름 || '', 날짜: t.날짜, 시작: t.시작 || '', 이름: OH.h.shown(t).이름 || '' }].concat(pins).slice(0, 10); if (!OH.store.set('갈래', pins)) say('저장이 안 됐습니다. 이 기기의 저장 공간을 확인해 주세요.', 'band'); if (el && el.dataset.pop) el.outerHTML = pinBtn(t); }
      else if (a === 'unpin') { pins = pins.filter(x => x.id !== d.id); OH.store.set('갈래', pins); }
      else if (a === 'went') { const x = pins.find(x => x.id === d.id), k = OH.BLOCKS.bank; if (!x || !k) return false; return B.tourById(x.id) ? k.act('log', { id: x.id }, el) : k.act('add', { d: x.날짜 }, el); }
      else if (a === 'only') only = !only;
      else if (a === 'news') newsOpen = !newsOpen;
      else if (a === 'my') { fresh = []; only = true; OH.S.tab = 'pubs'; OH.S.pub = null; }
      else if (a === 'panel') panel = !panel;
      else if (a === 'go') { panel = true; OH.S.tab = 'pubs'; OH.S.pub = null; }
    },
    input(el) {
      const f = el.dataset.f; if (!f || el.type !== 'checkbox') return;
      if (f === 'on') al.on = el.checked; else if (f.startsWith('k_') && f.slice(2) in al.kinds) al.kinds[f.slice(2)] = el.checked; else return;
      OH.store.set('알림_설정', al); return true;
    },
    keep: { key: '찜', label: '즐겨찾기한 펍', unit: '곳', tab: 'pubs', keys: ['즐겨찾기'], count: () => favs.length, give: () => favs.slice(),
      take(v) { const add = [...new Set((Array.isArray(v) ? v : []).filter(id => typeof id === 'string' && id && id.length <= 40 && !isFav(id)))].slice(0, 500), old = favs; if (!add.length) return 0; favs = favs.concat(add); if (OH.store.set('즐겨찾기', favs)) return add.length; favs = old; return -1; } },
    favs: () => favs,
    snap: () => ({ only, panel }), restore(v) { only = !!(v && v.only); panel = !!(v && v.panel); },
    test: { KINDS, READY, favs: () => favs, alarm: () => al, only: () => only, sample, web },
  });
})();
