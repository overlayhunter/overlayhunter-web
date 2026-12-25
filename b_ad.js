




(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc;



  const DATA = window.OH_AD || {};
  const MAIN = [


    { id: 'm_jtm', who: '적토마의 K스타오디션', main: true, ment: '🐎적토마의 K스타오디션🐎', al: ['적토마', 'K스타', 'KSTAR', 'K-STAR', 'UPT'], mark: '적토마',     room: 'https://open.kakao.com/o/gu1DEkoh',
      posters: ['front/jtm/103_01.webp', 'front/jtm/103_02.webp', 'front/jtm/103_03.webp', 'front/jtm/103_04.webp', 'front/jtm/103_05.webp', 'front/jtm/103_06.webp', 'front/jtm/103_07.webp'] },
  ];
  const ORGS = ['WPL', 'APS', 'AWS', '러너1', 'APL', 'CENTER-P'].map(w => ({ id: 'o_' + w, who: w }));
  const shown = who => who === '러너1' ? '러너원' : who;

  const ALIAS = { APS: ['에이피에스'], '러너1': ['러너원', 'RUNNER ONE'] }, GO = { '러너1': 'sat' };
  const names = a => [a.who].concat(a.al || ALIAS[a.who] || []);
  const BASE_IDS = new Set(MAIN.concat(ORGS).map(a => a.id));

  [[MAIN, DATA.main], [ORGS, DATA.orgs]].forEach(([list, more]) => (more || []).forEach(m => { const x = m.sub ? Object.assign({ ownSub: true }, m) : m; const i = list.findIndex(a => a.id === x.id); if (i < 0) list.push(Object.assign({}, x)); else list[i] = Object.assign({}, list[i], x); }));

  const WORD = {
    'o_러너1': { ment: '🥕러너포커 R1 오피셜방🥕', room: 'https://open.kakao.com/o/gpOHq0Oi', keep: true },
    o_WPL: { ment: '🍬WPL10회차 9억 한국1등토너🍬', room: 'https://open.kakao.com/o/gRZ0Y3ei', keep: true },
    o_APS: { ment: '🍒APS&풀팟의 새로운 시작🍒', room: 'https://open.kakao.com/o/gK0dfXOf', keep: true },
    o_AWS: { ment: '🍑매주 기대하는 어썸 오피셜🍑', room: 'https://open.kakao.com/o/gVzYrBci', keep: true },
    o_APL: { ment: '🍋‍🟩APL 오피셜은 s엔터에서🍋‍🟩', room: 'https://open.kakao.com/o/gbdTXDsh', keep: true, ment2: '🎉APL따러가는 포커룰루🎉', link2: 'https://pokerlulu.com' },
  };
  MAIN.concat(ORGS).forEach(a => { const w = WORD[a.id] || {}; Object.keys(w).forEach(k => { if (a[k] == null) a[k] = w[k]; }); });
  const ments = a => [a.ment, a.ment2].filter(Boolean).map(x => `<small class="ad-ment">${esc(x)}</small>`).join('');
  /*제휴펍>*/
  const PUBS = [["광교 야자수", "🎮WPL시트는 광교야자수에서🎮"], ["건대 야자수", "🌴레2년의 새사냥터 건자수🌴"], ["방이 야자수", "🏝서울중심 방이동에 야자수심다🏝"], ["역삼 러너펍", "🍄‍🟫직원들이 유쾌한곳 역삼러너펍🍄‍🟫"], ["강남 아띠", "🍅강남서 시트따기좋은곳 아띠🍅"], ["일산 키키", "🥝일산 초대형 키키스타디움🥝"], ["부천 그리드", "🌰부천그리드에서 새틀하고 시트겟🌰"], ["파주 88", "🥥파주 8888888888홀덤🥥"], ["홍대 아이란도", ""], ["강남 클럽도파", "🥝강남홀덤클럽1위 클럽도파홀덤🥝"], ["당산 베네핏", "🍎엄청재밋는 배네핏이 당산에🍎"], ["홍대 쟈니하우스", "🍋홍대에서 WPL은 쟈니하우스🍋"], ["상암 홀덤월드", "🍖상암홀덤월드서 방송타자🍖"], ["다산 로티", "🍒다산에서 WPL새틀하는 로티🍒"], ["의정부 베가라운지", "🍈드디어 의정부에 wpl새틀하는곳🍈"], ["평택 홀덤펍", "🍏평택에서 히트치는 홀덤펍🍏"], ["역삼 ZOO", "🐵역삼에 동물원..아니 zoo홀덤🐵"], ["홍대 넛츠", "🥜홍대에 넛이되겟다는 홍대넛츠🥜"], ["잭펍스타디움", "🥭잭펍 본거지 잭펍스타디움🥭"], ["영등포 써밋", "🍐영등포 wpl매일딸수잇는 써밋🍐"], ["면목 스카이라운지", "🍚면목역 빅 스타디움 스카이라운지🍚"], ["분당 트리플라운지", "🥑분당 트리플라운지 분위기좋다🥑"], ["건대 러너펍", "🍍러너러너 건대점 오픈🍍"], ["부천 타이틀", "🍋부천에서 타이틀메이드됏다🍋"], ["청량리 T9", "🫛청량리에 10.9수딧 오픈🫛"], ["사당 두랩 도너츠", "🍩두랩 도너츠 사당 APL, JOPT🍩"], ["용인 버튼", "🍈용인에서 포지션좋은 버튼홀덤🍈"], ["미아 나무홀덤", "🌲APL 아낌없이 주는 나무🌲"], ["인천 퀸홀덤카페", "🥑인천에서 사이즈 큰 대회장🥑"], ["방이 러너펍", "🍋‍🟩방이동에서 간판제일큰 러너펍🍋‍🟩"], ["성남 야탑 러너펍", "🍓야탑러너는 러너시트따기좋은곳🍓"], ["선릉 라쿤", "🦝선릉에 너구리홀덤 밥맛잇는곳🦝"], ["야자수 서현점", ""], ["야자수 대전점", ""], ["야자수 미사점", ""], ["야자수 동탄점", ""], ["야자수 별내점", ""], ["야자수 기흥구청점", ""], ["러너펍 분당야탑점 (RUNNER PUB HOLDEM LOUNGE)", ""]];
  /*<제휴펍*/

  const mdS = d => (+d.slice(5, 7)) + '/' + (+d.slice(8));
  const ADS = [];
  const SLOT = { top: true, feed: true, pub: true, todayEnd: true, calEnd: true, pubs: true };
  const spin = /*개발>*/OH.DEV ? 0 : /*<개발*/Math.floor(Math.random() * ORGS.length);
  const live = a => a.on !== false && (!a.from || OH.TODAY >= a.from) && (!a.to || OH.TODAY <= a.to);

  const TURN = ['o_APL', 'o_WPL', 'm_jtm'], NO_FRONT = ['o_CENTER-P'];
  const running = a => !NO_FRONT.includes(a.id) && (OH.D.대회사일정 || []).some(h => h.기간 && h.기간.시작 <= OH.TODAY && OH.TODAY <= h.기간.끝 && hostIs(h, a));
  const turn = a => running(a) ? (TURN.indexOf(a.id) + 1 || 50) : 99;
  let adDay = '';
  function pick() {
    adDay = OH.TODAY;
    ADS.splice(0, ADS.length, ...MAIN.concat(ORGS.slice(spin), ORGS.slice(0, spin)).filter(live).map(a => Object.assign({}, a)).sort((a, b) => turn(a) - turn(b)));
    for (let i = 1; i < ADS.length; i++) if (ADS[i].who === ADS[i - 1].who) { const j = ADS.findIndex((a, n) => n > i && a.who !== ADS[i].who); if (j > 0) ADS.splice(i, 0, ADS.splice(j, 1)[0]); }

    ADS.forEach(fill);
    ADS.forEach(a => { a.next = nextOf(a); a.lead = leadOf(a); });
  }

  const hostIs = (h, a) => names(a).some(w => h.이름 === w || String(h.이름).split(' · ').pop() === w);
  const seen = new Map(), words = s => { let w = seen.get(s); if (!w) seen.set(s, w = String(s).toUpperCase().match(/[A-Z]+|[가-힣]+|\d+/g) || []); return w; };
  const named = (name, who) => { const a = words(name), b = words(who); return !!b.length && a.some((_, i) => b.every((w, j) => a[i + j] === w)); };
  const namedBy = (name, a) => names(a).some(w => named(name, w));

  function leadOf(a) {
    if (!OH.h.started || !BASE_IDS.has(a.id)) return '';
    const x = (OH.D.앞포스터 || []).filter(x => x.시작 <= OH.TODAY && OH.TODAY <= x.끝 && namedBy(x.이름, a)).sort((x, y) => y.끝.localeCompare(x.끝))[0];
    return x ? [x.글, span(x.시작, x.끝), x.곳].filter(Boolean).join(' · ') : '';
  }
  function nextOf(a) {
    if (!OH.h.started) return null;
    const soon = (rows, 시차분) => rows.filter(x => x.날짜 >= OH.TODAY && !OH.h.started({ 날짜: x.날짜, 시작: x.시작, 시차분 }))
      .sort((x, y) => (x.날짜 + (x.시작 || '99')).localeCompare(y.날짜 + (y.시작 || '99')))[0];
    for (const h of OH.D.대회사일정 || []) {
      if (!h.기간 || h.기간.끝 < OH.TODAY || !hostIs(h, a)) continue;
      const x = soon(h.일정 || [], h.시차분);
      if (x) return { day: x.날짜, time: x.시작 || '', name: x.이름, abroad: !!h.시차분, host: h.이름 };
    }
    const x = BASE_IDS.has(a.id) && soon((OH.D.대회 || []).filter(t => namedBy(t.이름, a)));
    return x ? { day: x.날짜, time: x.시작 || '', name: x.이름 } : null;
  }
  const nextWhen = n => `${mdS(n.day)}(${'일월화수목금토'[new Date(n.day + 'T12:00').getDay()]})${n.time ? ' ' + n.time : ''}${n.abroad ? ' 현지' : ''}`;
  const nextText = n => `다음 대회 ${nextWhen(n)} · ${n.name.replace(/\s*\([^()]*\)\s*$/, '')}`;

  const nextFor = a => (a.next || a.lead) && !a.gtd && !a.ownSub && (a.auto || !(a.day || a.place)) ? (a.lead ? a.lead + (a.next ? ' · 다음 ' + nextWhen(a.next) : '') : nextText(a.next)) : '';
  const span = (s, e) => s === e ? mdS(s) : mdS(s) + '~' + (s.slice(0, 7) === e.slice(0, 7) ? +e.slice(8) : mdS(e));
  function fill(a) {
      if (a.day || a.place) return;
      const h = (OH.D.대회사일정 || []).find(h => names(a).includes(h.이름) && h.기간 && h.기간.끝 >= OH.TODAY);
      if (!h) return;
      const s = h.기간.시작, e = h.기간.끝;
      a.auto = true;
      a.day = span(s, e);
      a.place = h.장소 || '';
  }
  pick();
/*개발>*/
  const RULE = [
    '맨 위 띠 = 가로 배너가 한 칸씩 넘어감. 한 칸 = 대회사 로고 + 보장 금액 + 날짜·장소. 모든 대회사가 같은 틀·같은 시간(대회 기간인 대회사가 맨 앞, 그다음 메인 광고주. 메인만 조금 크게). 세로 포스터를 그대로 넣지 않음',
    '모든 광고에 "광고" 딱지',
    '도박 사이트·카지노 매체 광고는 받지 않음(구글 플레이에 등록된 온라인 포커 앱은 도박 사이트가 아님)',
    '사장님 화면·글쓰기·로그인 화면에는 광고 없음',
    'PC 좌우 배너 = 자리만(공란). 글 칸을 좁히지 않고, 화면 폭이 모자라면 사라짐',
  ];
/*<개발*/
  const SLIDE_SEC = 6;
  const GTD_MIN = 20;
  const FEED_EVERY = 8;
  const NO_TOP = ['owner', 'easy'];
  const SIDE_W = 160, SIDE_MIN = 1500;

  let k = 0;
  let cnt = OH.store.get('광고_셈', {}); if (!cnt || typeof cnt !== 'object' || Array.isArray(cnt)) cnt = {};
  const C = id => cnt[id] || (cnt[id] = { 보임: 0, 누름: 0 });
  const save = () => OH.store.set('광고_셈', cnt);

  function send() {
    const rate = (window.OHSW || {}).adRate != null ? +window.OHSW.adRate : 0, was = OH.store.obj('광고_보냄');
    if (!(rate > 0) || !navigator.sendBeacon || Date.now() - (was.at || 0) < 216e5) return;
    let dice = OH.store.get('광고_주사위', null); if (dice == null) { dice = Math.random(); OH.store.set('광고_주사위', dice); }
    const prev = was.cnt || {}, rows = Object.keys(cnt).filter(id => id !== 'top').map(id => [id, cnt[id].보임 - ((prev[id] || {}).보임 || 0), cnt[id].누름 - ((prev[id] || {}).누름 || 0)]).filter(x => x[1] > 0 || x[2] > 0).slice(0, 100);
    if (!rows.length) return;
    if (dice < rate && !navigator.sendBeacon('/api/ad', JSON.stringify({ rate, rows }))) return;
    OH.store.set('광고_보냄', { at: Date.now(), cnt });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) send(); });

  const hostOf = a => (OH.D.대회사일정 || []).find(h => names(a).includes(h.이름) && h.기간 && h.기간.끝 >= OH.TODAY);
  function dest(a) {
    if (/^https:\/\//.test(a.link || '')) return ['link', a.link];
    if (a.room) return ['room', a.id];
    const h = hostOf(a), m = OH.BLOCKS.month, s = OH.BLOCKS.sat, n = a.next, cal = OH.ON('month') && m && m.goDay;
    const id = OH.ON('sat') && s && s.find && (s.idOf ? s.idOf(a.who, true) : s.find(a.who));
    if (id && (a.go || GO[a.who]) === 'sat') return ['sat', id];
    if (n && cal) return ['cal', n.day, n.host || (h ? h.이름 : null)];
    if (h && cal) return ['cal', h.기간.시작 > OH.TODAY ? h.기간.시작 : OH.TODAY, h.이름];
    return id ? ['sat', id] : null;
  }
  const tagOf = a => /*개발>*/OH.DEV || /*<개발*/dest(a) ? 'button' : 'div';

  const LOGO = { WPL: ['wpl', '#8d030b'], AWS: ['aws', '#080404'], APL: ['apl', '#030912'], APS: ['aps', '#0a0a0a'], '러너1': ['runner1', '#07111c'] };
  const TONE = ['#14466b', '#5a2a6e', '#0f5a45', '#7a2f17', '#3a3f86', '#6b1f3d'];
  const mono = s => { const w = String(s).split(/[\s\-·]+/).filter(Boolean), c = [...(w[0] || '')]; return w.length > 1 ? [...w[0]][0] + [...w[1]][0] : c.slice(0, c.length > 3 ? 2 : 3).join(''); };
  function logo(a, now) {
    const L = LOGO[a.who] || [], src = a.logo || (L[0] ? '광고안내/로고/' + L[0] + '.webp' : ''), tone = esc(a.tone || L[1] || (a.main ? '#123A6E' : TONE[[...a.who].reduce((n, c) => n + c.charCodeAt(0), 0) % TONE.length]));
    const m = a.mark || mono(shown(a.who)), txt = !src && m === shown(a.who) ? [...m][0] : m;
    return `<span class="ad-logo" aria-hidden="true" style="background:${tone}">${esc(txt)}${src ? `<img src="${esc(src)}" alt="" style="background:${tone}" loading="${now ? 'eager' : 'lazy'}">` : ''}</span>`;
  }
  const arrow = TAG => TAG === 'button' ? '<span class="ad-go" aria-hidden="true">›</span>' : '';
  const card = (a, kind) => { const TAG = tagOf(a); return `<${TAG} class="ad ad-${kind}" data-b="ad.go" data-id="${a.id}"><span class="ad-tag">광고</span>${logo(a)}<span class="ad-in"><b>${esc(shown(a.who))}</b>${ments(a)}<span>${esc([a.gtd, a.lead || line(a)].filter(Boolean).join(' · ') || (a.next ? nextText(a.next) : '') || a.sub || (/*개발>*/OH.DEV ? '메인 광고주 자리' : /*<개발*/''))}</span></span>${arrow(TAG)}</${TAG}>`; };
  const fact = (v, empty, cls) => !v && /*개발>*/!OH.DEV && /*<개발*/true ? '' : `<${cls === 'ad-gtd' ? 'b' : 'span'} class="${cls}${v ? '' : ' emp'}">${esc(v || empty)}</${cls === 'ad-gtd' ? 'b' : 'span'}>`;
  const line = a => [a.day, a.place].filter(Boolean).join(' · ');
  const slide = (a, i) => { const TAG = tagOf(a), nx = nextFor(a), when = line(a), sub = nx ? '' : a.sub || (/^o_/.test(a.id) && !when ? '홀덤 대회' : ''); return `<${TAG} ${/*개발>*/OH.DEV ? '' : /*<개발*/'role="group" '}class="ad-slide${a.main ? ' adm' : ''}${nx ? ' has-nx' : ''}${nx && a.lead ? ' has-lead' : ''}${/*개발>*/OH.DEV || /*<개발*/a.gtd || when ? '' : ' name-only'}" data-b="ad.go" data-id="${a.id}" aria-label="광고 · ${esc(shown(a.who))}${a.ment ? ' · ' + esc(a.ment) : ''}${nx ? ' · ' + esc(nx) : ''}${/*개발>*/OH.DEV || /*<개발*/a.gtd || when ? ' · ' : ''}${esc([a.gtd || (/*개발>*/OH.DEV ? 'GTD 자리' : /*<개발*/''), when || (/*개발>*/OH.DEV ? '날짜·장소 자리' : /*<개발*/'')].filter(Boolean).join(' · '))}">${logo(a, i === 0)}<span class="ad-body"><span class="ad-who">${a.main ? '<i>메인</i>' : ''}<b>${esc(shown(a.who))}</b>${ments(a)}${nx ? `<small class="ad-next">${esc(nx)}</small>` : sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="ad-fact">${fact(a.gtd, /*개발>*/'GTD 자리' || /*<개발*/'', 'ad-gtd')}${fact(when, /*개발>*/'날짜 · 장소 자리' || /*<개발*/'', 'ad-line')}</span></span>${arrow(TAG)}</${TAG}>`; };

  const band = document.createElement('div');
  band.id = 'ad_top';

  if (/*개발>*/!OH.DEV && /*<개발*/!ADS.some(a => a.gtd)) band.className = 'ad-low';
  band.innerHTML = `<span class="ad-meta"><span class="ad-tag">광고</span><button class="ad-no" data-b="ad.pause" aria-label="광고 넘김 멈춤" aria-pressed="false">⏸ 1/${ADS.length}</button></span><div class="ad-run">${ADS.map(slide).join('')}</div>`;
  const run = band.querySelector('.ad-run'), no = band.querySelector('.ad-no');
  band.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
  const still = window.matchMedia('(prefers-reduced-motion:reduce)');
  band.setAttribute('role', 'region'); band.setAttribute('aria-label', '광고 배너');

  const infoOn = () => OH.ON('adreq') && !!OH.BLOCKS.adreq;
  function tag() {
    const e = band.querySelector('.ad-meta').firstElementChild;
    if (infoOn() === (e.tagName === 'BUTTON')) return;
    e.outerHTML = infoOn() ? '<button type="button" class="ad-info" data-b="ad.info" aria-label="광고 안내 보기"><span class="ad-tag">광고</span></button>' : '<span class="ad-tag">광고</span>';
  }
  let cur = 0, hov = false, paused = false, autoTill = 0, timer = 0, lastTab = null;
  let slides = [...run.children];
  const mark = () => { no.textContent = (paused ? '▶ ' : '⏸ ') + (cur + 1) + '/' + ADS.length; slides.forEach((e, i) => { e.tabIndex = i === cur ? 0 : -1; e.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); }); };
  const see = () => { if (band.isConnected && !document.hidden && ADS[cur]) { C(ADS[cur].id).보임++; save(); } };
  function show(i, smooth) { const was = cur; cur = (i + ADS.length) % ADS.length; mark(); if (was !== cur) see(); smooth = smooth && !still.matches; if (smooth) autoTill = Date.now() + 800; run.scrollTo({ left: cur * run.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); }
  run.addEventListener('scroll', () => { const w = run.clientWidth; if (!w || Date.now() < autoTill) return; const i = Math.round(run.scrollLeft / w); if (i !== cur && i >= 0 && i < ADS.length) { cur = i; mark(); see(); arm(); } }, { passive: true });
  const wide = e => { const r = e.ownerDocument.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width > e.getBoundingClientRect().width + .05; };
  function fit(root) { (root || run).querySelectorAll('.ad-gtd').forEach(e => { e.style.fontSize = ''; let px = parseFloat(e.ownerDocument.defaultView.getComputedStyle(e).fontSize); while (wide(e) && px > GTD_MIN) { px -= 1; e.style.fontSize = px + 'px'; } });
    (root || run).querySelectorAll('.ad-line').forEach(e => { e.classList.remove('two'); if (e.scrollHeight > e.clientHeight + 2) e.classList.add('two'); }); }
  const playing = () => OH.S.tab === 'quiz' && !!window.OHPLAYVIEW && window.OHPLAYVIEW.on();
  const blocked = () => hov || paused || document.hidden || playing() || !!band.querySelector(':focus-visible');
  function arm(sec) { clearTimeout(timer); timer = 0; if (still.matches || !band.isConnected) return; timer = setTimeout(tick, (sec || SLIDE_SEC) * 1000); }
  function tick() { if (!band.isConnected || still.matches) { timer = 0; return; } if (blocked()) return arm(1); show(cur + 1, cur + 1 < ADS.length); arm(); }
  band.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hov = true; }); band.addEventListener('pointerleave', () => { hov = false; arm(); });
  band.addEventListener('touchstart', () => arm(), { passive: true });
  window.addEventListener('resize', () => { if (band.isConnected) { fit(); show(cur); } });
  mark();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (band.isConnected) fit(); });
  const sides = ['l', 'r'].map(x => { const e = document.createElement('div'); e.className = 'ad-side ' + x; e.setAttribute('aria-hidden', 'true'); return e; });

  function noAd() { const b = OH.BLOCKS.board; return !SLOT.top || !ADS.length || NO_TOP.includes(OH.S.tab) || (OH.S.tab === 'board' && b && b.test && ['write', 'gate'].includes(b.test.st.v)) || quizOn(); }
  function quizOn() { const q = OH.BLOCKS.quiz; return !!(OH.S.tab === 'quiz' && q && q.test && q.test.st.v === 'one'); }
  let ready = false;
  function redo() { ready = true; pick(); run.innerHTML = ADS.map(slide).join(''); slides = [...run.children]; cur = 0; mark(); if (band.isConnected) { fit(); run.scrollLeft = 0; } }
  function after() {
    if (adDay !== OH.TODAY || !ready) redo();
    else fresh_next();
    const off = noAd(); watch();
    document.body.classList.toggle('ad-on', !off);
    sides.forEach(e => { if (!e.isConnected) document.body.appendChild(e); e.style.display = off ? 'none' : ''; });
    if (off) { band.remove(); lastTab = null; return; }
    const fresh = !band.isConnected;
    if (!band.isConnected) { const slot = document.getElementById('adslot'), body = document.getElementById('body'); if (slot) slot.appendChild(band); else if (body) body.before(band); fit(); run.scrollLeft = cur * run.clientWidth; }
    tag();
    if (fresh || !timer) arm();
    if (fresh || lastTab !== OH.S.tab) { C('top').보임++; see(); save(); } lastTab = OH.S.tab;
  }

  function fresh_next() {
    ADS.forEach((a, i) => { const n = nextOf(a), l = leadOf(a); if (l === a.lead && JSON.stringify(n) === JSON.stringify(a.next)) return; a.next = n; a.lead = l; slides[i].outerHTML = slide(a, i); slides = [...run.children]; if (band.isConnected) fit(slides[i]); mark(); });
  }

  let where = ''; const saw = new Set();
  const eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const id = e.target.dataset.id, key = id + e.target.className; if (saw.has(key)) return; saw.add(key); C(id).보임++; save(); }), { threshold: .5 });
  function watch() { const now = [OH.S.tab, OH.S.pub, OH.TODAY].join(); if (now !== where) { where = now; saw.clear(); } eye.disconnect(); document.querySelectorAll('.ad[data-id]').forEach(e => eye.observe(e)); }
  function stop() { closeRoom(); eye.disconnect(); where = ''; clearTimeout(timer); timer = 0; lastTab = null; band.remove(); sides.forEach(e => e.remove()); document.body.classList.remove('ad-on'); }
  function act(a, d) {
    if (a === 'info') { OH.S.tab = 'adreq'; OH.S.pub = null; setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; scrollTo(0, 0); }, 0); return true; }
    if (a === 'go') {
      arm();
      const ad = ADS.find(x => x.id === d.id), go = ad && dest(ad);
      if (!go) return false;
      C(d.id).누름++; save();
      if (go[0] === 'room') { openRoom(ad); return false; }
      if (go[0] === 'link') { const x = document.createElement('a'); x.href = go[1]; x.target = '_blank'; x.rel = 'noopener'; x.click(); return false; }
      if (go[0] === 'cal') { OH.S.tab = 'cal'; OH.S.pub = null; OH.S.openH = go[2]; OH.BLOCKS.month.goDay(go[1]); return true; }
      return OH.BLOCKS.sat.act('go', { id: go[1] });
    }
    if (a === 'close') { closeRoom(); return false; }
    if (a === 'day') { const ad = ADS.find(x => x.id === d.id), h = ad && (OH.D.대회사일정 || []).find(h => hostIs(h, ad)); closeRoom(); if (!OH.ON('month')) return false; OH.S.tab = 'cal'; OH.S.pub = null; OH.S.openH = h ? h.이름 : null; OH.BLOCKS.month.goDay(d.d); return true; }
    if (a === 'pause') { paused = !paused; no.setAttribute('aria-pressed', String(paused)); no.setAttribute('aria-label', paused ? '광고 넘김 다시 시작' : '광고 넘김 멈춤'); mark(); arm(); return false; }
  }

  const dated = () => ADS.filter(a => a.gtd || a.day || a.lead || a.next);
  const spot = (name, n) => { if (!SLOT[name]) return ''; const f = dated(); return f.length ? card(f[(Math.floor(Date.now() / 600000) + n) % f.length], 'end') : ''; };


  let roomBox = null;
  const closeRoom = () => { if (roomBox) { roomBox.remove(); roomBox = null; document.documentElement.style.overflow = ''; } };
  function openRoom(a) {
    closeRoom();
    const rows = (OH.D.대회사일정 || []).filter(h => hostIs(h, a)).flatMap(h => h.일정 || []).filter(r => r && r.이름 && r.날짜 >= OH.TODAY)
      .sort((x, y) => (x.날짜 + (x.시작 || '99')).localeCompare(y.날짜 + (y.시작 || '99')));
    const day = d => mdS(d) + '(' + '일월화수목금토'[new Date(d + 'T12:00').getDay()] + ')';
    const list = rows.length ? `<p class="rm-when">${esc(rows.length > 1 && rows[0].날짜 !== rows[rows.length - 1].날짜 ? day(rows[0].날짜) + ' ~ ' + day(rows[rows.length - 1].날짜) : day(rows[0].날짜))}</p>` + rows.map(r =>
      `<button type="button" class="rm-ev" data-b="ad.day" data-d="${esc(r.날짜)}" data-id="${esc(a.id)}"><b>${esc(day(r.날짜) + (r.시작 ? ' ' + r.시작 : ''))}</b><span>${esc(r.이름)}</span>${[r.장소, r.참가비 && '참가 ' + r.참가비, r.보장].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}</button>`).join('') : '';
    roomBox = document.createElement('div'); roomBox.id = 'ad_room';
    roomBox.innerHTML = `<div class="rm-in" role="dialog" aria-modal="true" aria-label="${esc(shown(a.who))}"><div class="rm-top"><span class="ad-tag">광고</span><h2>${esc(shown(a.who))}</h2><button type="button" class="rm-x" data-b="ad.close" aria-label="닫기">×</button></div>${list}
      <a class="rm-go" href="${esc(a.room)}" target="_blank" rel="noopener">오픈채팅방 들어가기</a>${(a.posters || []).map((p, i) => `<a class="rm-pic" href="${esc(p)}" target="_blank" rel="noopener"><img src="${esc(p)}" alt="${esc(a.who)} 포스터 ${i + 1}" loading="lazy"></a>`).join('')}</div>`;
    roomBox.addEventListener('click', e => { if (e.target === roomBox) closeRoom(); });
    roomBox.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.parentNode.remove(); }, true);
    if (a.link2 && a.ment2) { const g = roomBox.querySelector('.rm-go'); if (g) g.insertAdjacentHTML('afterend', `<a class="rm-go rm-go2" href="${esc(a.link2)}" target="_blank" rel="noopener">${esc(a.ment2)}</a>`); }
    document.body.appendChild(roomBox); document.documentElement.style.overflow = 'hidden';
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRoom(); });
  const roomCss = document.createElement('style');
  roomCss.textContent = `#ad_room{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.6);display:flex;justify-content:center}
#ad_room .rm-in{width:100%;max-width:560px;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;background:var(--card);color:var(--ink);padding:0 12px 24px}
#ad_room .rm-top{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:8px;padding:6px 0;background:var(--card);border-bottom:1px solid var(--line)}
#ad_room h2{flex:1;min-width:0;margin:0;font-size:18px;line-height:1.3;word-break:keep-all;overflow-wrap:anywhere}
#ad_room .rm-x{flex:none;width:44px;height:44px;padding:0;font-size:26px;line-height:1}
#ad_room .rm-when{margin:10px 0 6px;font-size:16px;font-weight:800}
#ad_room .rm-ev{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;box-sizing:border-box;margin:0 0 6px;padding:8px 10px;border:1px solid var(--line);border-radius:var(--r);background:none;color:var(--ink);text-align:left;white-space:normal;font-weight:400;font-size:14px;line-height:1.35;overflow-wrap:anywhere}
#ad_room .rm-ev>b{color:var(--point);font-size:15px}#ad_room .rm-ev>small{font-size:13px;color:var(--dim)}
#ad_room .rm-go{display:flex;align-items:center;justify-content:center;min-height:48px;margin:6px 0 10px;border-radius:var(--r);background:var(--point);color:var(--point-ink);font-size:16px;font-weight:800;text-decoration:none}
#ad_room .rm-pic{display:block;margin:0 0 8px}#ad_room .rm-pic img{display:block;width:100%;height:auto;border-radius:8px}
#spon .sp-c[data-who="적토마의 K스타오디션"] .sp-h>b{white-space:normal;overflow:visible;word-break:keep-all;font-size:15px;line-height:1.2}
@media (min-width:360px),(max-height:599px){#spon .sp-c[data-who="적토마의 K스타오디션"] .sp-h{margin-top:-4px;margin-bottom:-2px}}
@media (min-width:840px) and (min-height:480px){#ad_top .ad-slide.adm[data-id="m_jtm"] .ad-body .ad-who{flex:0 1 auto;min-width:0}#ad_top .ad-slide.adm[data-id="m_jtm"] .ad-body .ad-who b{font-size:22px;line-height:1.2;white-space:normal;word-break:keep-all}#ad_top .ad-slide.adm[data-id="m_jtm"] .ad-body .ad-who small.ad-next{white-space:normal}#ad_top .ad-slide.adm[data-id="m_jtm"] .ad-fact{flex:none}}`;
  document.head.appendChild(roomCss);

  const css = document.createElement('style');
  css.textContent = `#ad_top{display:flex;align-items:stretch;gap:8px;padding:6px 10px;border-bottom:1px solid var(--line);background:var(--card);min-width:0;height:92px}
.ad-meta{flex:none;display:flex;flex-direction:column;justify-content:space-between;align-items:center}.ad-no{font-size:11px;color:var(--faint);border:0;background:none;padding:4px 2px;min-height:40px;min-width:40px;white-space:nowrap}

.ad-run{flex:1;min-width:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.ad-run::-webkit-scrollbar{display:none}
.ad-slide{flex:0 0 100%;min-width:0;min-height:0;scroll-snap-align:start;display:flex;align-items:center;gap:10px;padding:0 2px;border:0;background:none;text-align:left;border-radius:10px}
.ad-logo{flex:none;position:relative;display:flex;align-items:center;justify-content:center;width:68px;height:46px;border-radius:8px;overflow:hidden;color:#fff;font-size:17px;font-weight:800;line-height:1;white-space:nowrap}
.ad-logo img{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;padding:3px;object-fit:contain}
.ad-go{flex:none;font-size:26px;line-height:1;color:var(--dim)}
#ad_top .ad-body{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}
#ad_top .ad-body .ad-who{flex:none;max-width:100%;align-self:stretch;display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:0 6px;padding:0;border:0;overflow:hidden}
#ad_top .ad-body .ad-who b{font-size:18px;line-height:1.4;color:var(--ink);white-space:nowrap}
#ad_top .ad-body .adm .ad-who b,#ad_top .adm .ad-body .ad-who b{font-size:19px}
.ad-who i{font-style:normal;font-size:11px;font-weight:700;color:var(--point-ink);background:var(--point);border-radius:4px;padding:0 5px}
#ad_top .ad-body .ad-who small{flex-basis:100%;min-width:0;font-size:13px;line-height:1.3;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ad-fact{min-width:0;display:flex;flex-direction:column}
#ad_top .ad-body .ad-who small.ad-next{white-space:normal;display:block;font-size:12px;line-height:1.2;overflow-wrap:anywhere}
.ad-gtd{font-size:24px;font-weight:800;line-height:1.1;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ad_top .ad-line{font-size:13px;line-height:1.3;color:var(--dim);overflow:hidden;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}
.ad-fact .emp{color:var(--faint)}
#ad_top .ad-line.two{-webkit-line-clamp:2;font-size:12px;line-height:1.15;overflow-wrap:anywhere}
.ad-end .ad-in span{white-space:normal;overflow-wrap:anywhere}
@media (max-width:340px){#ad_top{gap:5px;padding:6px}#ad_top .ad-slide{gap:6px}.ad-logo{width:50px;height:40px;font-size:14px}#ad_top .ad-body .ad-who b,#ad_top .adm .ad-body .ad-who b{font-size:16px}.ad-go{font-size:20px}.ad-gtd{font-size:22px}}
.ad{display:flex;width:100%;gap:10px;align-items:center;justify-content:flex-start;text-align:left;border:1px solid var(--line);background:linear-gradient(100deg,var(--card2),var(--card));border-radius:var(--r);padding:8px 12px;min-width:0}
.ad .ad-logo{width:56px;height:38px;font-size:15px}
.ad-feed{min-height:60px;margin:8px 0}.ad-small,.ad-end{min-height:56px;margin-top:14px}
.ad-tag{flex:none;font-size:11px;font-weight:700;color:var(--faint);border:1px solid var(--line);border-radius:6px;padding:1px 6px}
.ad-in{flex:1;display:flex;flex-direction:column;min-width:0}.ad-in b{font-size:16px;color:var(--point)}.ad-in span{font-size:13px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ad-side{display:none}
@media (min-width:840px){#ad_top{height:120px;padding:8px 14px}#ad_top .ad-slide{gap:22px;justify-content:center}.ad-logo{width:150px;height:80px;font-size:32px;border-radius:12px}#ad_top .ad-body{flex:0 1 auto}#ad_top .ad-body .ad-who b{font-size:28px}#ad_top .adm .ad-body .ad-who b{font-size:30px}#ad_top .ad-body .ad-who small,#ad_top .ad-body .ad-who small.ad-next{font-size:15px}.ad-gtd{font-size:38px}#ad_top .ad-line{font-size:17px}.ad-go{font-size:38px}.ad-in b{font-size:18px}}
@media (min-width:840px) and (max-height:599px){#ad_top:not(.ad-low){height:auto;padding:6px 14px 2px}#ad_top .ad-logo{width:110px;height:58px;font-size:24px}#ad_top .ad-body .ad-who b,#ad_top .adm .ad-body .ad-who b{font-size:22px}#ad_top .ad-gtd{font-size:28px}#ad_top .ad-line{font-size:15px}}
@media (max-height:479px) and (orientation:landscape){#ad_top{height:56px;padding:4px 10px}.ad-meta{justify-content:center;gap:2px}.ad-logo{width:56px;height:36px;font-size:15px}#ad_top .ad-body{flex-direction:row;align-items:center;justify-content:flex-start;gap:12px}#ad_top .ad-body .ad-who{flex-wrap:nowrap;align-self:center}#ad_top .ad-body .ad-who b,#ad_top .adm .ad-body .ad-who b{font-size:17px}#ad_top .ad-body .ad-who small{display:none}#ad_top .ad-body .ad-who small.ad-next{display:-webkit-box;flex:1 1 0;-webkit-line-clamp:2}#ad_top .ad-gtd{font-size:22px}}
@media (min-width:${SIDE_MIN}px) and (min-height:480px){body.ad-on{--side:${SIDE_W + 16}px}body.ad-on #app{margin:0 var(--side)}
  .ad-side{display:block;position:fixed;top:64px;width:${SIDE_W}px;height:600px;max-height:calc(100vh - 80px)}.ad-side.l{left:8px}.ad-side.r{right:8px}}`;
  css.textContent += `
#ad_top.ad-low{height:62px;padding:2px 10px}
@media (max-width:340px){#ad_top.ad-low{padding:2px 6px}}
@media (min-width:840px){#ad_top.ad-low{height:88px;padding:4px 14px}.ad-low .ad-logo{width:120px;height:62px;font-size:26px}#ad_top.ad-low .ad-body .ad-who b{font-size:25px}#ad_top.ad-low .adm .ad-body .ad-who b{font-size:27px}}
@media (max-height:479px) and (orientation:landscape){#ad_top.ad-low{height:56px;min-height:56px;padding:4px 10px}#ad_top.ad-low .ad-logo{width:56px;height:36px;font-size:15px}#ad_top.ad-low .ad-body .ad-who b,#ad_top.ad-low .adm .ad-body .ad-who b{font-size:17px}}`;
  if (/*개발>*/!OH.DEV && /*<개발*/true) css.textContent += 'div.ad,div.ad-slide{cursor:default}#ad_top .name-only .ad-fact{display:none}';
  css.textContent += '@media (max-width:839px),(max-height:599px){#ad_top .has-nx .ad-line{display:none}}#ad_top .has-lead .ad-line{display:none}.ad-word{margin:2px 0 8px;font-size:15px;line-height:1.35;overflow-wrap:anywhere}@media (min-width:840px) and (min-height:600px){#ad_top .has-nx .ad-body{flex-direction:row;align-items:center;gap:26px}}';

  css.textContent += `
#ad_top .ad-meta .ad-info{display:flex;align-items:flex-end;justify-content:center;width:44px;height:44px;min-height:44px;margin:-32px 0 8.25px;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
#ad_top .ad-info .ad-tag{position:relative;top:8px;pointer-events:none;text-decoration:underline;text-underline-offset:2px}
@media (max-height:479px) and (orientation:landscape){#ad_top .ad-meta .ad-info{align-items:center;margin:0}#ad_top .ad-info .ad-tag{top:0}}
@media (max-width:599px) and (min-height:480px){#ad_top.ad-low{height:auto;min-height:62px}#ad_top .ad-slide.has-nx .ad-body .ad-who b{font-size:15px;line-height:1.1}#ad_top .ad-body .ad-who small.ad-next{display:block;-webkit-line-clamp:unset;font-size:11px;line-height:1.05}}`;
  css.textContent += `
#ad_top .ad-body .ad-who small.ad-ment{flex-basis:100%;display:block;white-space:normal;overflow:visible;text-overflow:clip;word-break:keep-all;overflow-wrap:anywhere;font-size:14px;line-height:1.25;font-weight:700;color:var(--ink)}
.ad-in .ad-ment{font-size:14px;line-height:1.3;font-weight:700;color:var(--ink);word-break:keep-all;overflow-wrap:anywhere}
#ad_room .rm-go2{margin-top:-2px;background:none;border:1px solid var(--point);color:var(--point);text-align:center}
@media (max-width:599px){#ad_top .ad-slide{gap:6px}#ad_top .ad-slide .ad-logo{width:48px;height:38px;font-size:14px}#ad_top .ad-go{font-size:18px}#ad_top .ad-body .ad-who small.ad-ment{font-size:13px;line-height:1.2;letter-spacing:-.4px}}
@media (max-width:340px){#ad_top .ad-meta{margin-right:-2px}#ad_top .ad-body .ad-who small.ad-ment{font-size:12px;letter-spacing:-.6px}}
@media (max-width:599px) and (min-height:480px) and (max-height:739px){#ad_top .ad-body .ad-who small.ad-ment{line-height:1.1}#ad_top.ad-low{padding-top:8px}}
@media (min-width:840px){#ad_top .ad-body .ad-who small.ad-ment{flex:0 1 auto;font-size:17px}#ad_top .has-nx .ad-body .ad-fact{flex:none}}
@media (max-height:479px) and (orientation:landscape){body #ad_top,body #ad_top.ad-low{height:auto;min-height:56px}#ad_top .ad-body .ad-who{flex-wrap:wrap;align-self:center;flex:0 1 auto;min-width:0;row-gap:0}#ad_top .ad-body .ad-who small.ad-ment{flex:0 1 auto;min-width:0;font-size:13px;line-height:1.15}#ad_top .ad-slide.has-nx .ad-body{flex-direction:column;align-items:stretch;gap:0}#ad_top .ad-slide.has-nx .ad-body .ad-who{align-self:stretch}#ad_top .ad-slide.has-nx .ad-body .ad-who small.ad-next{flex:0 0 100%}#ad_top .ad-slide.has-nx .ad-body .ad-fact .emp{display:none}}`;
  document.head.appendChild(css);


  const bigSeen = new Map(), rxS = s => { try { return s ? new RegExp(s, 'i') : null; } catch (e) { return null; } };
  function bigTour(v, t) {
    const n = String(t && OH.h.raw(t).이름 || ''), S = window.OH_SAT || {}, 큰 = (window.OH_MONTH || {}).큰대회 || []; if (v || !n || t.새틀) return v;
    if (!bigSeen.has(n)) {
      const sat = rxS(S.새틀낱말), main = rxS(S.본대회낱말), has = x => MAIN.concat(ORGS).some(a => BASE_IDS.has(a.id) && [a.who].concat(a.al || []).some(w => named(x, w)));
      bigSeen.set(n, !(sat && sat.test(n)) && (큰.some(k => k.찾기 && new RegExp(k.찾기).test(n) && has(k.이름)) || !!main && main.test(n) && has(n)));
    }
    return bigSeen.get(n);
  }
  OH.reg('ad', {
    pipes: { bigTour },
    slots: {
      feedAd: i => { const M = MAIN.filter(live); return SLOT.feed && M.length && i > 0 && i % FEED_EVERY === 0 ? card(M[(i / FEED_EVERY | 0) % M.length], 'feed') : ''; },
      pubDetail: () => { const f = dated(), M = f.length ? f : MAIN.filter(live); return SLOT.pub && M.length ? card(M[k++ % M.length], 'small') : ''; },
      pubTop: p => { const x = PUBS.find(x => x[0] === p.이름 && x[1]); return x ? `<p class="ad-word">${esc(x[1])}</p>` : ''; },
      todayEnd: () => spot('todayEnd', 0), calEnd: () => spot('calEnd', 1),
    },
    act, after, stop,
    room: who => { const a = ADS.find(x => x.who === who && x.room); if (a) openRoom(a); return !!a; },
    orgs: () => MAIN.concat(ORGS).filter(live), isHost: hostIs, named: namedBy, names, logoOf: a => logo(a, true),
    test: { ADS, MAIN, ORGS, SLOT, dest, redo, /*개발>*/RULE, /*<개발*/SIDE_W, SIDE_MIN, SLIDE_SEC, cnt: () => cnt, cur: () => cur, step: () => show(cur + 1), tick, hold: v => { hov = !!v; }, fit, wide, timerOn: () => !!timer, slide, card, fill },
  });
})();
