




(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc;
  const 내려받기 = k => OH.ON('storebtn') && OH.BLOCKS.storebtn ? OH.BLOCKS.storebtn.row([k]) : '';



  const DATA = window.OH_AD || {};
  const MAIN = [


    { id: 'm_jtm', who: '적토마의 K스타오디션', main: true, ment: '🐎적토마의 K스타오디션🐎', al: ['적토마', 'K스타', 'KSTAR', 'K-STAR', 'UPT'], mark: '적토마',     room: 'https://open.kakao.com/o/gu1DEkoh',
      posters: ['front/jtm/103_01.webp', 'front/jtm/103_02.webp', 'front/jtm/103_03.webp', 'front/jtm/103_04.webp', 'front/jtm/103_05.webp', 'front/jtm/103_06.webp', 'front/jtm/103_07.webp'] },
  ];
  const ORGS = ['WPL', 'APS', 'AWS', '러너1', 'APL'].map(w => ({ id: 'o_' + w, who: w }));
  const shown = who => who === '러너1' ? '러너원' : who;

  const ALIAS = { APS: ['에이피에스', 'CENTER-P'], '러너1': ['러너원', 'RUNNER ONE'] }, GO = { '러너1': 'sat' };
  const names = a => [a.who].concat(a.al || ALIAS[a.who] || []);
  const BASE_IDS = new Set(MAIN.concat(ORGS).map(a => a.id));

  ORGS.push({ id: 'o_lulu', who: '포커룰루', kind: '온라인 게임 페이지', web: true, sw: 'lulu' });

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



  const PIC = {

    o_lulu: { tone: ['#0a0504', '#2e1507'], arts: [{ k: 'lulu', tw: [.892, 3.308], to: '9999', full: ['front/ad/lulu_p1.webp', 'front/ad/lulu_p2.webp', 'front/ad/lulu_p3.webp'] }] },
    o_APL: { tone: ['#0d1a33', '#1f3157'], arts: [{ k: 'apl', tw: [1.509, 2.3], to: '2026-12-27', full: ['front/apl-2026winter.webp'] }] },
    o_WPL: { tone: ['#5a0a0e', '#1c0d08'], arts: [{ k: 'wpl', tw: [1.509, 1.625], to: '2027-01-03', full: ['front/ad/WPL_p1.webp', 'front/ad/WPL_p2.webp'] }] },
    m_jtm: { tone: ['#4a3308', '#140f08'], arts: [{ k: 'upt', tw: [1.436, 1.438], to: '2026-12-30', full: ['front/jtm/103_02.webp', 'front/jtm/103_01.webp'] }, { k: 'team', tw: [1.509, 2.812], to: '2027-01-03', full: ['front/jtm/103_01.webp'] }] },
    o_APS: { tone: ['#4a0e1a', '#1c0b30'], arts: [{ k: 'aps', tw: [1.509, 2.308], to: '2027-01-17', full: ['front/ad/APS_p1.webp', 'front/ad/APS_p2.webp'] }] },
    o_AWS: { tone: ['#0c0807', '#2a1f0e'], lt: ['#080505', '#5f5d5c'], logo: 'aws', arts: [{ k: 'aws', tw: [1.177, 1.175], to: '2026-12-31', full: ['front/aws-series-0101.jpg', 'front/ad/AWS_p1.webp'] }, { k: 'aws', tw: [1.177, 1.175], to: '2027-01-01', full: ['front/aws-series-0101.jpg'] }] },
    'o_러너1': { tone: ['#101f3b', '#060a14'], lt: ['#091119', '#5d5f5b'], logo: 'runner1', arts: [{ k: 'runner1', tw: [0.791, 3.529], to: '2027-03-07', full: ['front/ad/R1_p1.webp'] }] },
  };
  const picOf = a => { const p = PIC[a.id]; if (!p) return null; const x = (p.arts || []).find(r => OH.TODAY <= r.to);
    return x ? Object.assign({ tone: p.tone }, x) : p.logo ? { tone: p.lt || p.tone, logo: p.logo } : null; };

  const fullOf = a => { const P = picOf(a), x = (OH.D.앞포스터 || []).filter(f => f.대회사 && OH.TODAY <= f.끝 && names(a).includes(f.대회사)).reverse().sort((x, y) => (x.시작 > OH.TODAY) - (y.시작 > OH.TODAY) || (x.시작 > OH.TODAY ? x.시작.localeCompare(y.시작) : y.시작.localeCompare(x.시작))), out = x.flatMap(f => f.뺄그림 || []);
    return [...new Set(x.map(f => f.사진).concat(((P && P.full) || []).filter(p => !out.includes(p))))]; };


  const BAN = {
    o_lulu: [{ k: 'lulu0', to: '9999', t: '포커룰루 공식 앰버서더' }],
    o_APL: [{ k: 'apl', to: '2026-12-27', t: '윈터 게임즈 2026, 12.23 ~ 12.27' }, { k: 'apl0', to: '9999', t: 'APL 에이스 포커 리그' }],
    o_WPL: [{ k: 'santa', to: '2026-12-27', t: 'WPL 산타 시리즈, 11.30 ~ 12.27, 확률형 아이템 포함' }, { k: 'wpl28', to: '2027-01-03', t: '28DAYS ALLIN, 2026.12.7 ~ 2027.1.3 야자수 서울센터' }, { k: 'wpl0', to: '9999', t: 'WPL' }],
    m_jtm: [{ k: 'upt', to: '2026-12-30', t: 'UPT 포커 토너먼트 2026 GOOD BYE, 12월 30일 오후 6시' }, { k: 'upt27', to: '2027-01-03', t: 'UPT 3인 팀전, 27년 첫 이벤트, 1월 3일 정오 12시' }, { k: 'upt0', to: '9999', t: 'UPT 포커 토너먼트' }],
    o_APS: [{ k: 'aps', to: '2027-01-17', t: '풀팟 APS 챔피언십 III, 2027.01.15 ~ 01.17' }, { k: 'aps0', to: '9999', t: '풀팟 APS 아시아 포커 시리즈' }],
    o_AWS: [{ k: 'aws', to: '2026-12-31', t: '어썸 스포츠' }, { k: 'aws0', to: '9999', t: 'AWS 시리즈' }],
    'o_러너1': [{ k: 'runner1', to: '2027-03-07', t: '러너원 시즌2, 임요환 합류, 홍진호' }, { k: 'runner0', to: '9999', t: '러너원 포커 시리즈' }],
  };
  const banOf = a => (BAN[a.id] || []).find(r => OH.TODAY <= r.to) || null;
  const banner = (a, b, i) => { const TAG = tagOf(a), src = 'front/ad/ban_' + b.k; return `<${TAG} ${TAG === 'button' ? '' : 'role="group" '}class="ad-slide ban" style="--bi:url(${src}_pc.webp)" data-b="ad.go" data-id="${a.id}" aria-label="광고 · ${esc(shown(a.who))} · ${esc(b.t)}"><b aria-hidden="true">${esc(shown(a.who))}</b><picture aria-hidden="true"><source media="(min-width:600px)" srcset="${src}_pc.webp"><img src="${src}_m.webp" alt="" loading="${i ? 'lazy' : 'eager'}"></picture></${TAG}>`; };

  const HP_NOTE = {
    o_lulu: {},
    o_AWS: { line: '일정은 어썸 오피셜방에서', stay: true },
    'o_러너1': { line: '시즌2 2027.02.25 ~ 03.07', to: '2027-03-07', sat: 'r1' },
  };
  const pics = (p, now) => p.logo ? `<span class="ad-big" aria-hidden="true"><img src="광고안내/로고/${esc(p.logo)}.webp" alt="" loading="${now ? 'eager' : 'lazy'}"></span>`
    : `<picture class="ad-art" aria-hidden="true"><source media="(min-width:840px)" srcset="front/ad/art_${esc(p.k)}_pc.webp"><img src="front/ad/art_${esc(p.k)}_m.webp" alt="" loading="${now ? 'eager' : 'lazy'}"></picture>`;

  const MONEY = /\d\s*(억|천만|만|원)|GTD|KRW|\d\s*[MB]\b/i;
  const noMoney = s => String(s || '').split(' · ').filter(x => !MONEY.test(x)).join(' · ');
  /*제휴펍>*/
  const PUBS = [["광교 야자수", "🎮WPL시트는 광교야자수에서🎮"], ["건대 야자수", "🌴레2년의 새사냥터 건자수🌴"], ["방이 야자수", "🏝서울중심 방이동에 야자수심다🏝"], ["역삼 러너펍", "🍄‍🟫직원들이 유쾌한곳 역삼러너펍🍄‍🟫"], ["강남 아띠", "🍅강남서 시트따기좋은곳 아띠🍅"], ["일산 키키", "🥝일산 초대형 키키스타디움🥝"], ["부천 그리드", "🌰부천그리드에서 새틀하고 시트겟🌰"], ["파주 88", "🥥파주 8888888888홀덤🥥"], ["홍대 아이란도", ""], ["강남 클럽도파", "🥝강남홀덤클럽1위 클럽도파홀덤🥝"], ["당산 베네핏", "🍎엄청재밋는 배네핏이 당산에🍎"], ["홍대 쟈니하우스", "🍋홍대에서 WPL은 쟈니하우스🍋"], ["상암 홀덤월드", "🍖상암홀덤월드서 방송타자🍖"], ["다산 로티", "🍒다산에서 WPL새틀하는 로티🍒"], ["의정부 베가라운지", "🍈드디어 의정부에 wpl새틀하는곳🍈"], ["평택 홀덤펍", "🍏평택에서 히트치는 홀덤펍🍏"], ["역삼 ZOO", "🐵역삼에 동물원..아니 zoo홀덤🐵"], ["홍대 넛츠", "🥜홍대에 넛이되겟다는 홍대넛츠🥜"], ["잭펍스타디움", "🥭잭펍 본거지 잭펍스타디움🥭"], ["영등포 써밋", "🍐영등포 wpl매일딸수잇는 써밋🍐"], ["면목 스카이라운지", "🍚면목역 빅 스타디움 스카이라운지🍚"], ["분당 트리플라운지", "🥑분당 트리플라운지 분위기좋다🥑"], ["건대 러너펍", "🍍러너러너 건대점 오픈🍍"], ["부천 타이틀", "🍋부천에서 타이틀메이드됏다🍋"], ["청량리 T9", "🫛청량리에 10.9수딧 오픈🫛"], ["사당 두랩 도너츠", "🍩두랩 도너츠 사당 APL, JOPT🍩"], ["용인 버튼", "🍈용인에서 포지션좋은 버튼홀덤🍈"], ["먹골 TT홀덤", "🍐먹골에서 가장핫한 TT홀덤🍐"], ["인천 퀸홀덤카페", "🥑인천에서 사이즈 큰 대회장🥑"], ["방이 러너펍", "🍋‍🟩방이동에서 간판제일큰 러너펍🍋‍🟩"], ["러너펍 분당야탑점", "🍓야탑러너는 러너시트따기좋은곳🍓"], ["선릉 라쿤", ""], ["야자수 대전점", ""], ["야자수 동탄점", ""], ["야자수 서현점", ""], ["야자수 미사점", ""], ["야자수 기흥구청점", ""], ["야자수 별내점", ""]];
  /*<제휴펍*/

  const mdS = d => (+d.slice(5, 7)) + '/' + (+d.slice(8));
  const ADS = [];
  const SLOT = { top: true, feed: true, pub: true, todayEnd: true, calEnd: true, pubs: true };
  Object.entries({ top: 'ad_top', feed: 'ad_feed', pub: 'ad_pub', todayEnd: 'ad_end', calEnd: 'ad_end' }).forEach(([k, off]) => { let v = SLOT[k]; Object.defineProperty(SLOT, k, { enumerable: true, get: () => v && !(window.OHOFF && OHOFF(off)), set: x => { v = x; } }); });

  const spin = /*개발>*/OH.DEV ? 0 : /*<개발*/Math.floor(Math.random() * ORGS.length);
  const 꺼둠 = k => [].concat((window.OHSW || {}).off || []).includes(k) || (OH.MODULES || []).some(m => m.key === k && m.on === false);
  const live = a => a.on !== false && !(a.sw && 꺼둠(a.sw)) && (!a.from || OH.TODAY >= a.from) && (!a.to || OH.TODAY <= a.to);

  const TURN = ['o_APL', 'o_WPL', 'm_jtm'];
  const running = a => (OH.D.대회사일정 || []).some(h => h.기간 && !h.시차분 && h.기간.시작 <= OH.TODAY && OH.TODAY <= h.기간.끝 && hostIs(h, a));
  const turn = a => running(a) ? (TURN.indexOf(a.id) + 1 || 50) : 99;
  let adDay = '', adWho = '';
  const 실린 = () => MAIN.concat(ORGS).filter(live).map(a => a.id).join();
  function pick() {
    adDay = OH.TODAY; adWho = 실린();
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
    let near = null, far = null;
    for (const h of OH.D.대회사일정 || []) {
      if (!h.기간 || h.기간.끝 < OH.TODAY || !hostIs(h, a)) continue;
      const x = soon(h.일정 || [], h.시차분), n = x && { day: x.날짜, time: x.시작 || '', name: x.이름, abroad: !!h.시차분, host: h.이름 };
      if (n && !n.abroad) { if (!near || n.day + (n.time || '99') < near.day + (near.time || '99')) near = n; } else far = far || n;
    }
    if (near) return near;
    const x = BASE_IDS.has(a.id) && soon((OH.D.대회 || []).filter(t => namedBy(t.이름, a)));
    return x ? { day: x.날짜, time: x.시작 || '', name: x.이름 } : far;
  }
  const nextWhen = n => `${mdS(n.day)}(${'일월화수목금토'[new Date(n.day + 'T12:00').getDay()]})${n.time ? ' ' + n.time : ''}${n.abroad ? ' 현지' : ''}`;
  const nextText = n => `다음 대회 ${nextWhen(n)} · ${n.name.replace(/\s*\([^()]*\)\s*$/, '')}`;

  const gtdOf = a => a.gtd && OH.h.hostMoney() ? a.gtd : '';
  const nextFor = a => (a.next || a.lead) && !gtdOf(a) && !a.ownSub && (a.auto || !(a.day || a.place)) ? (a.lead ? a.lead + (a.next ? ' · 다음 ' + nextWhen(a.next) : '') : nextText(a.next)) : '';
  const span = (s, e) => s === e ? mdS(s) : mdS(s) + '~' + (s.slice(0, 7) === e.slice(0, 7) ? +e.slice(8) : mdS(e));
  function fill(a) {
      if (a.day || a.place) return;
      const h = (OH.D.대회사일정 || []).find(h => !h.시차분 && names(a).includes(h.이름) && h.기간 && h.기간.끝 >= OH.TODAY);
      if (!h) return;
      const s = h.기간.시작, e = h.기간.끝;
      a.auto = true;
      a.day = span(s, e);
      a.place = h.장소 || '';
  }
  pick();
/*개발>*/
  const RULE = [
    '맨 위 띠 = 가로 배너가 한 칸씩 넘어감. 한 칸 = 대회사 로고 + 보장 금액 + 날짜·장소. 모든 대회사가 같은 틀·같은 시간(대회 기간인 대회사가 맨 앞, 그다음 메인 광고주. 메인만 조금 크게). 대회사 배너는 포스터에서 딴 배경과 제목을 가로로 다시 짜서 넣고, 누르면 원본 포스터를 통째로 보여 줌',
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
    if (a.web) return live(a) ? ['page', a.id] : null;
    if (/^https:\/\//.test(a.link || '')) return ['link', a.link];
    if (a.room) return HP_NOTE[a.id] && !hostOf(a) ? ['page', a.id] : ['room', a.id];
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
  const card = (a, kind) => { const TAG = tagOf(a); return `<${TAG} class="ad ad-${kind}" data-b="ad.go" data-id="${a.id}"><span class="ad-tag">광고</span>${logo(a)}<span class="ad-in"><b>${esc(shown(a.who))}</b>${ments(a)}<span>${esc([gtdOf(a), a.lead || line(a)].filter(Boolean).join(' · ') || (a.next ? nextText(a.next) : '') || a.sub || (/*개발>*/OH.DEV ? '메인 광고주 자리' : /*<개발*/''))}</span></span>${arrow(TAG)}</${TAG}>`; };
  const fact = (v, empty, cls) => !v && /*개발>*/!OH.DEV && /*<개발*/true ? '' : `<${cls === 'ad-gtd' ? 'b' : 'span'} class="${cls}${v ? '' : ' emp'}">${esc(v || empty)}</${cls === 'ad-gtd' ? 'b' : 'span'}>`;
  const line = a => [a.day, a.place].filter(Boolean).join(' · ');
  const slide = (a, i) => { const bn = banOf(a); if (bn) return banner(a, bn, i); const TAG = tagOf(a), P = picOf(a), nx = noMoney(nextFor(a)), when = noMoney(line(a)), sub = nx ? '' : a.sub || (/^o_/.test(a.id) && !when ? '홀덤 대회' : ''); return `<${TAG} ${/*개발>*/OH.DEV ? '' : /*<개발*/'role="group" '}${P ? `style="--pa:${P.tone[0]};--pb:${P.tone[1]}${P.tw ? `;--tw:${P.tw[0]};--tp:${P.tw[1]}` : ''}" ` : ''}class="ad-slide${P ? ' has-art' + (P.logo ? ' art-logo' : '') : ''}${a.main ? ' adm' : ''}${nx ? ' has-nx' : ''}${nx && a.lead ? ' has-lead' : ''}${/*개발>*/OH.DEV || /*<개발*/gtdOf(a) || when ? '' : ' name-only'}" data-b="ad.go" data-id="${a.id}" aria-label="광고 · ${esc(shown(a.who))}${a.ment ? ' · ' + esc(a.ment) : ''}${nx ? ' · ' + esc(nx) : ''}${/*개발>*/OH.DEV || /*<개발*/gtdOf(a) || when ? ' · ' : ''}${esc([gtdOf(a) || (/*개발>*/OH.DEV ? 'GTD 자리' : /*<개발*/''), when || (/*개발>*/OH.DEV ? '날짜·장소 자리' : /*<개발*/'')].filter(Boolean).join(' · '))}">${P ? pics(P, i === 0) : logo(a, i === 0)}<span class="ad-body"><span class="ad-who">${a.main ? '<i>메인</i>' : ''}<b>${esc(shown(a.who))}</b>${ments(a)}${nx ? `<small class="ad-next">${esc(nx)}</small>` : sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="ad-fact">${fact(gtdOf(a), /*개발>*/'GTD 자리' || /*<개발*/'', 'ad-gtd')}${fact(when, /*개발>*/'날짜 · 장소 자리' || /*<개발*/'', 'ad-line')}</span></span>${arrow(TAG)}</${TAG}>`; };

  const band = document.createElement('div');
  band.id = 'ad_top';

  if (/*개발>*/!OH.DEV && /*<개발*/!ADS.some(gtdOf)) band.className = 'ad-low';
  band.innerHTML = `<span class="ad-meta"><span class="ad-tag">광고</span><button class="ad-no" data-b="ad.pause" aria-label="광고 넘김 멈춤" aria-pressed="false">⏸ 1/${ADS.length}</button></span><div class="ad-run">${ADS.map(slide).join('')}</div>`;
  const artOn = () => band.classList.toggle('ad-art', ADS.some(a => banOf(a) || picOf(a))); artOn();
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
  const mark = () => { no.innerHTML = `<span>${paused ? '▶' : '⏸'} ${cur + 1}/${ADS.length}</span>`; slides.forEach((e, i) => { e.tabIndex = i === cur ? 0 : -1; e.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); }); };
  const see = () => { if (band.isConnected && !document.hidden && ADS[cur]) { C(ADS[cur].id).보임++; save(); } };
  function show(i, smooth) { const was = cur; cur = (i + ADS.length) % ADS.length; mark(); if (was !== cur) see(); smooth = smooth && !still.matches; if (smooth) autoTill = Date.now() + 800; run.scrollTo({ left: cur * run.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); }
  run.addEventListener('scroll', () => { const w = run.clientWidth; if (!w || Date.now() < autoTill) return; const i = Math.round(run.scrollLeft / w); if (i !== cur && i >= 0 && i < ADS.length) { cur = i; mark(); see(); arm(); } }, { passive: true });
  const wide = e => { const r = e.ownerDocument.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width > e.getBoundingClientRect().width + .05; };
  function fit(root) { (root || run).querySelectorAll('.ad-gtd').forEach(e => { e.style.fontSize = ''; let px = parseFloat(e.ownerDocument.defaultView.getComputedStyle(e).fontSize); while (wide(e) && px > GTD_MIN) { px -= 1; e.style.fontSize = px + 'px'; } });
    (root || run).querySelectorAll('.ad-line').forEach(e => { e.classList.remove('two'); if (e.scrollHeight > e.clientHeight + 2) e.classList.add('two'); });
    band.classList.remove('art-big'); const H = parseFloat(getComputedStyle(band).getPropertyValue('--h')) || 72;
    run.querySelectorAll('.has-art').forEach(s => { s.classList.remove('t2', 't1'); for (const k of ['t2', 't1']) if (s.querySelector('.ad-body').scrollHeight > H) s.classList.add(k); });
    if ([...run.querySelectorAll('.has-art:not(.art-logo) .ad-body')].some(b => b.scrollHeight > H * 1.5)) band.classList.add('art-big'); }
  const playing = () => OH.S.tab === 'quiz' && !!window.OHPLAYVIEW && window.OHPLAYVIEW.on();
  const keyed = () => { try { return !!band.querySelector(':focus-visible'); } catch (e) { return false; } };
  const blocked = () => hov || paused || document.hidden || playing() || keyed();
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
  function redo() { ready = true; pick(); run.innerHTML = ADS.map(slide).join(''); slides = [...run.children]; artOn(); cur = 0; mark(); if (band.isConnected) { fit(); run.scrollLeft = 0; } }
  function after() {
    skin();
    if (adDay !== OH.TODAY || !ready || adWho !== 실린()) redo();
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
    if (ADS.some(a => a.gtd)/*개발>*/ && !OH.DEV/*<개발*/) band.classList.toggle('ad-low', !ADS.some(gtdOf));
    ADS.forEach((a, i) => { const n = nextOf(a), l = leadOf(a), g = gtdOf(a); if (l === a.lead && g === (a.금액 ?? g) && JSON.stringify(n) === JSON.stringify(a.next)) { a.금액 = g; return; } a.next = n; a.lead = l; a.금액 = g; slides[i].outerHTML = slide(a, i); slides = [...run.children]; if (band.isConnected) fit(slides[i]); mark(); });
  }

  let where = ''; const saw = new Set();
  const eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const id = e.target.dataset.id, key = id + e.target.className; if (saw.has(key)) return; saw.add(key); C(id).보임++; save(); }), { threshold: .5 });
  function watch() { const now = [OH.S.tab, OH.S.pub, OH.TODAY].join(); if (now !== where) { where = now; saw.clear(); } eye.disconnect(); document.querySelectorAll('.ad[data-id]').forEach(e => eye.observe(e)); }
  function stop() { unskin(); closeRoom(); eye.disconnect(); where = ''; clearTimeout(timer); timer = 0; lastTab = null; band.remove(); sides.forEach(e => e.remove()); document.body.classList.remove('ad-on'); }
  function act(a, d) {
    if (a === 'info') { OH.S.tab = 'adreq'; OH.S.pub = null; setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; scrollTo(0, 0); }, 0); return true; }
    if (a === 'go') {
      arm();
      const ad = ADS.find(x => x.id === d.id), go = ad && dest(ad);
      if (!go) return false;
      C(d.id).누름++; save();
      if (go[0] === 'room') { openRoom(ad); return false; }
      if (go[0] === 'page') { const n = shown(ad.who); closeRoom(); if (!skinOf(n)) { openRoom(ad); return false; } OH.S.tab = 'today'; OH.S.pub = null; OH.S.openH = n; hpEnter(n); return true; }
      if (go[0] === 'link') { const x = document.createElement('a'); x.href = go[1]; x.target = '_blank'; x.rel = 'noopener'; x.click(); return false; }
      if (go[0] === 'cal') { OH.S.tab = 'cal'; OH.S.pub = null; OH.S.openH = go[2]; OH.BLOCKS.month.goDay(go[1]); hpEnter(go[2]); return true; }
      return OH.BLOCKS.sat.act('go', { id: go[1] });
    }
    if (a === 'close') { closeRoom(); return false; }
    if (a === 'room') { const ad = ADS.find(x => x.id === d.id); if (ad) openRoom(ad); return false; }
    if (a === 'day') { const ad = ADS.find(x => x.id === d.id), h = ad && (OH.D.대회사일정 || []).find(h => hostIs(h, ad)); closeRoom(); if (!OH.ON('month')) return false; OH.S.tab = 'cal'; OH.S.pub = null; OH.S.openH = h ? h.이름 : null; OH.BLOCKS.month.goDay(d.d); if (h) hpEnter(h.이름); return true; }
    if (a === 'hpx') { OH.S.hostPg = null; OH.S.openH = null; return true; }
    if (a === 'hpmore') { hpOpen = !hpOpen; const r = document.getElementById('hp_rest'), b = document.getElementById('hp_more'); if (r) r.hidden = !hpOpen; if (b) b.setAttribute('aria-expanded', String(hpOpen)); return false; }
    if (a === 'pause') { paused = !paused; no.setAttribute('aria-pressed', String(paused)); no.setAttribute('aria-label', paused ? '광고 넘김 다시 시작' : '광고 넘김 멈춤'); mark(); arm(); return false; }
  }

  const dated = () => ADS.filter(a => gtdOf(a) || a.day || a.lead || a.next);
  const spot = (name, n) => { if (!SLOT[name]) return ''; const f = dated(); const a = f[(Math.floor(Date.now() / 600000) + n) % f.length]; return a ? card(a, 'end') + 내려받기(a.who) : ''; };


  let roomBox = null;
  const closeRoom = () => { if (roomBox) { roomBox.remove(); roomBox = null; document.documentElement.style.overflow = ''; } };
  function openRoom(a) {
    closeRoom();
    const vnd = v => v && /\d/.test(v) && !/VND|KRW|USD|\$|TICKET|베트남 동/i.test(v) ? v + ' (베트남 동)' : v;
    const rows = (OH.D.대회사일정 || []).filter(h => hostIs(h, a)).flatMap(h => (h.일정 || []).map(r => r && h.시차분 ? Object.assign({ 장소: h.장소 }, r, /베트남|하노이/.test(h.장소 || '') ? { 참가비: vnd(r.참가비), 보장: vnd(r.보장) } : null, { 해외: true }) : r)).filter(r => r && r.이름 && r.날짜 >= OH.TODAY)
      .sort((x, y) => (x.날짜 + (x.시작 || '99')).localeCompare(y.날짜 + (y.시작 || '99')));
    const day = d => mdS(d) + '(' + '일월화수목금토'[new Date(d + 'T12:00').getDay()] + ')';
    const list = rows.length ? `<p class="rm-when">${esc(rows.length > 1 && rows[0].날짜 !== rows[rows.length - 1].날짜 ? day(rows[0].날짜) + ' ~ ' + day(rows[rows.length - 1].날짜) : day(rows[0].날짜))}</p>` + rows.map(r =>
      `<button type="button" class="rm-ev" data-b="ad.day" data-d="${esc(r.날짜)}" data-id="${esc(a.id)}"><b>${esc(day(r.날짜) + (r.시작 ? ' ' + r.시작 : ''))}</b><span>${esc(r.이름)}</span>${[r.장소, r.참가비 && '참가 ' + r.참가비, r.보장].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}</button>`).join('') : '';
    const far = rows.length && rows.every(r => r.해외);
    const full = fullOf(a);
    roomBox = document.createElement('div'); roomBox.id = 'ad_room';
    roomBox.innerHTML = `<div class="rm-in" role="dialog" aria-modal="true" aria-label="${esc(shown(a.who))}"><div class="rm-top"><span class="ad-tag">광고</span><h2>${esc(shown(a.who))}</h2><button type="button" class="rm-x" data-b="ad.close" aria-label="닫기">×</button></div>${full.map((p, i) => `<a class="rm-pic rm-full" href="${esc(p)}" target="_blank" rel="noopener"><img src="${esc(p)}" alt="${esc(shown(a.who))} 포스터 ${i + 1} 원본" loading="eager"></a>`).join('')}${far ? '' : list}
      <a class="rm-go" href="${esc(a.room)}" target="_blank" rel="noopener">오픈채팅방 들어가기</a>${내려받기(a.who)}${far ? list : ''}${(a.posters || []).filter(p => !full.includes(p)).map((p, i) => `<a class="rm-pic" href="${esc(p)}" target="_blank" rel="noopener"><img src="${esc(p)}" alt="${esc(a.who)} 포스터 ${i + 1}" loading="lazy"></a>`).join('')}</div>`;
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

  css.textContent += `
body #ad_top.ad-art,body #ad_top.ad-art.ad-low{height:auto;min-height:0;padding:3px 10px}body #ad_top.ad-art{--h:72px}
@media (max-width:599px) and (min-height:740px){body #ad_top.ad-art{--h:74.5px}}
@media (min-width:600px) and (min-height:600px){body #ad_top.ad-art{--h:82px}}
@media (min-width:840px) and (min-height:600px){body #ad_top.ad-art{--h:76px}body #ad_top.ad-art,body #ad_top.ad-art.ad-low{padding:4px 14px}}
@media (max-height:479px) and (orientation:landscape){body #ad_top.ad-art{--h:49px}body #ad_top.ad-art,body #ad_top.ad-art.ad-low{padding:3px 10px}}
#ad_top.ad-art .ad-run .ad-slide{min-height:var(--h)}
#ad_top .ad-slide.has-art{position:relative;overflow:hidden;isolation:isolate;gap:6px;padding:0 4px 0 0;background:linear-gradient(100deg,var(--pa),var(--pb))}
#ad_top .ad-art{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
#ad_top .ad-art img{position:absolute;left:0;top:50%;transform:translateY(-50%);display:block;height:var(--h);width:auto;max-width:none;-webkit-mask-image:linear-gradient(90deg,#000 90%,transparent);mask-image:linear-gradient(90deg,#000 90%,transparent)}
#ad_top .has-art .ad-body{position:relative;margin-left:calc(var(--tw,0) * var(--h));align-self:center;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.6)}
@media (min-width:840px){#ad_top .has-art .ad-body{margin-left:calc(var(--tp,0) * var(--h))}}
#ad_top .has-art .ad-body .ad-who b,#ad_top .has-art .ad-body .ad-who small,#ad_top .has-art .ad-body .ad-who small.ad-ment,#ad_top .has-art .ad-line,#ad_top .has-art .ad-gtd{color:#fff}
#ad_top .has-art .ad-body .ad-who small.ad-next{color:rgba(255,255,255,.9)}
#ad_top .ad-slide.has-art.t2 .ad-body .ad-who small.ad-next{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}#ad_top .ad-slide.has-art.t1 .ad-line,#ad_top .ad-slide.has-art.t1 .ad-body .ad-who small.ad-next{-webkit-line-clamp:1}
#ad_top .has-art .ad-go{position:relative;color:#fff;text-shadow:0 1px 3px #000}
#ad_top .ad-slide.has-art .ad-body .ad-who b{font-size:15px;line-height:1.1}
#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-ment{font-size:12px;line-height:1.15;letter-spacing:-.4px}
#ad_top .ad-slide.has-art .ad-line,#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-next{font-size:11.5px;line-height:1.1}
@media (max-width:374px){#ad_top .ad-slide.has-art{gap:3px;padding-right:1px}#ad_top .ad-slide.has-art:not(.art-logo) .ad-body{margin-left:calc(var(--tw,0) * var(--h) - 4px)}#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-ment{letter-spacing:-.5px}#ad_top .ad-slide.has-art .ad-line,#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-next{font-size:11px}#ad_top .ad-big{padding:0 4px 0 6px}}
@media (max-width:340px){body #ad_top.ad-art{--h:69px}body #ad_top.ad-art,body #ad_top.ad-art.ad-low{padding:3px 8px}#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-ment,#ad_top .ad-slide.has-art .ad-line,#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-next{font-size:11px;letter-spacing:-.5px}#ad_top .ad-slide.has-art .ad-body .ad-who b{font-size:14px}}
@media (max-width:319px){#ad_top .ad-slide.has-art .ad-body .ad-who b{font-size:13px}}
@media (min-width:840px) and (min-height:600px){#ad_top .ad-slide.has-art{padding-right:14px}#ad_top .ad-slide.has-art .ad-body{padding-left:14px}#ad_top .ad-slide.has-art .ad-body .ad-who b{font-size:24px}#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-ment{font-size:17px;line-height:1.3}#ad_top .ad-slide.has-art .ad-line,#ad_top .ad-slide.has-art .ad-body .ad-who small.ad-next{font-size:15px;line-height:1.3}}
#ad_top .ad-big{flex:none;display:flex;align-items:center;align-self:center;padding:0 6px 0 10px}
#ad_top .ad-big img{display:block;width:auto;height:auto;max-height:calc(var(--h) - 12px);max-width:min(30vw,300px);border-radius:6px}
#ad_top .art-logo .ad-body{margin-left:0}
#ad_top.art-big .ad-slide.has-art:not(.art-logo){flex-wrap:wrap;align-content:flex-start;padding:0 4px 6px 0}#ad_top.art-big .has-art .ad-art{position:relative;inset:auto;flex:0 0 100%;height:var(--h)}#ad_top.art-big .has-art .ad-body{margin-left:0;padding-left:8px}
/* 현수막: 그림이 띠를 꽉 채우고 '광고'·멈춤은 왼쪽 위·아래에 작게 얹음 */
body #ad_top.ad-art,body #ad_top.ad-art.ad-low{position:relative;padding:0;gap:0}
@media (max-width:599px){body #ad_top.ad-art{--h:calc(100vw / 4.6)}}
@media (min-width:600px) and (min-height:480px){body #ad_top.ad-art{--h:min(calc(100vw / 7.8),160px)}}
@media (max-height:479px) and (orientation:landscape){body #ad_top.ad-art{--h:58px}}
#ad_top.ad-art .ad-run .ad-slide{border-radius:0}
#ad_top .ad-slide.ban{position:relative;isolation:isolate;overflow:hidden;justify-content:center;padding:0;gap:0;background:#0d0d12;height:var(--h)}
#ad_top .ad-slide.ban>b{position:absolute;z-index:-1;color:#fff;font-size:22px}
#ad_top .ad-slide.ban picture{display:block;width:100%;height:100%}#ad_top .ad-slide.ban img{display:block;width:100%;height:100%;object-fit:contain}
@media (max-width:1248px) and (min-height:480px){#ad_top .ad-slide.ban img{object-fit:cover}}
@media (min-width:1249px),(max-height:479px) and (orientation:landscape){#ad_top .ad-slide.ban::before{content:"";position:absolute;inset:-30px;z-index:-1;background:var(--bi) 50%/cover;filter:blur(18px) brightness(.7)}}
#ad_top.ad-art .ad-slide:not(.ban):not(.has-art){padding:0 10px 0 56px;background:linear-gradient(100deg,#1c2333,#0d111c)}#ad_top.ad-art .ad-slide:not(.ban):not(.has-art) .ad-body .ad-who b,#ad_top.ad-art .ad-slide:not(.ban):not(.has-art) .ad-body small,#ad_top.ad-art .ad-slide:not(.ban):not(.has-art) .ad-line,#ad_top.ad-art .ad-slide:not(.ban):not(.has-art) .ad-go{color:#fff}
#ad_top.ad-art .ad-meta{position:absolute;left:0;top:0;bottom:0;z-index:3;width:44px;margin:0;align-items:flex-start;justify-content:space-between;pointer-events:none}
#ad_top.ad-art .ad-meta>*{pointer-events:auto}
#ad_top.ad-art .ad-meta .ad-info{position:absolute;left:0;top:0;width:44px;height:50%;min-height:0;margin:0;align-items:flex-start;justify-content:flex-start}
#ad_top.ad-art .ad-tag{position:static;margin:3px 0 0 3px;padding:1px 5px;font-size:10px;line-height:1.3;color:#fff;background:rgba(0,0,0,.62);border:0;border-radius:4px}
#ad_top.ad-art .ad-no{position:absolute;left:0;bottom:0;box-sizing:border-box;margin:0;width:44px;height:50%;min-width:0;min-height:0;padding:0 0 3px 3px;display:flex;align-items:flex-end;font-size:10px;line-height:1.3;color:#fff}
#ad_top.ad-art .ad-no span{padding:1px 5px;background:rgba(0,0,0,.62);border-radius:4px}
#ad_top .ad-slide.ban:focus-visible{outline:3px solid #fff;outline-offset:-3px}`;
  document.head.appendChild(css);





  const SKIN = {
    o_lulu: { bg: ['#0a0504', '#2e1507'], pt: '#ff7a1c', ln: '#8a3c12' },
    o_APL: { bg: ['#0d1a33', '#1f3157'], pt: '#cba164', ln: '#496092' },
    o_WPL: { bg: ['#5a0a0e', '#1c0d08'], pt: '#d3ac5f', ln: '#980c14' },
    m_jtm: { bg: ['#4a3308', '#140f08'], pt: '#be8850', ln: '#4379a0' },
    o_APS: { bg: ['#4a0e1a', '#1c0b30'], pt: '#e6b471', ln: '#b71f36' },
    o_AWS: { bg: ['#0c0807', '#2a1f0e'], pt: '#d4ae58', ln: '#8a6a30' },
    'o_러너1': { bg: ['#101f3b', '#060a14'], pt: '#d4ae5c', ln: '#ae5e29' },
  };
  const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) & 255) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  const mix = (a, b, k) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k).toString(16).padStart(2, '0')).join(''); };
  function skinOf(name) {
    if (!name) return null;
    const all = MAIN.concat(ORGS); const a = all.find(x => hostIs({ 이름: name }, x) && (!x.sw || live(x)));
    const s = a && SKIN[a.id]; if (!s) return null;
    const [d, l] = lum(s.bg[0]) <= lum(s.bg[1]) ? s.bg : [s.bg[1], s.bg[0]];
    const card = mix(d, l, .55), n = parseInt(d.slice(1), 16);
    return { a, name, s, vars: { '--bg': d, '--card': card, '--card2': l, '--line': s.ln, '--point': s.pt, '--pin': s.pt, '--point-ink': '#141008', '--ink': '#ffffff', '--dim': '#e4e6ec', '--faint': '#c9cdd6', '--hp0': s.bg[0], '--hp1': s.bg[1], '--꿀': s.ln, '--먹': d,
      '--hp-card': card, '--hp-card2': l, '--hp-ln': s.ln, '--hp-pt': s.pt, '--hp-nav': mix(d, '#000000', .35), '--hp-veil': `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},.82)` } };
  }

  const hpArt = (a, day) => { const p = PIC[a.id]; if (!p || !p.arts) return null; return p.arts.find(r => day <= r.to) || null; };
  const HP_VARS = Object.keys(skinOf('APL').vars).concat('--hp-art-m', '--hp-art-pc');
  const hpDays = name => { const h = (OH.D.대회사일정 || []).find(x => x.이름 === name), H = OH.h; if (!h || !H.hostsOn) return [];
    return [...new Set(h.일정.filter(r => r && r.이름 && r.날짜 >= OH.TODAY).map(r => r.날짜))].sort().filter(d => H.hostsOn(d).some(x => x.h.이름 === name)); };
  const hpEnter = name => {
    if (!skinOf(name)) return; const S = OH.S; S.hostPg = { h: name, tab: S.tab };
    const ds = S.tab === 'cal' ? hpDays(name) : [];
    if (ds.length && !ds.includes(S.day) && OH.BLOCKS.month && OH.BLOCKS.month.goDay) OH.BLOCKS.month.goDay(ds.find(x => x > S.day) || ds[ds.length - 1]);
  };
  let hpNow = '', hpOpen = false, hpAt = '';
  function hpHead(k) {
    const ment = [k.a.ment, k.a.ment2].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('');
    const r = k.art, pic = r ? `<picture class="hp-art" aria-hidden="true"><source media="(min-width:840px)" srcset="front/ad/art_${esc(r.k)}_pc.webp"><img src="front/ad/art_${esc(r.k)}_m.webp" alt="" decoding="async"></picture>` : logo(k.a, true);
    return `<div id="hp_head" class="${r ? 'hp-pic' : ''}" data-h="${esc(k.name)}" data-k="${r ? esc(r.k) : ''}"${r ? ` style="--tw:${r.tw[0]};--tp:${r.tw[1]}"` : ''}>${pic}<span class="hp-t"><span class="hp-k">${esc(k.a.kind || '대회사 페이지')}</span><b>${esc(k.name)}</b>${ment}</span><button type="button" class="sm hp-x" data-b="ad.hpx" aria-label="${esc(k.a.kind || '대회사 페이지')} 나가기">✕</button></div>`;
  }

  const clean = s => String(s || '').split(/\s+/).filter(w => !MONEY.test(w) && !/보장|상금|시상/.test(w)).join(' ');
  function hpSat(id) {
    const T = OH.ON('sat') && OH.BLOCKS.sat && OH.BLOCKS.sat.test, x = T && T.links().find(x => x.s.id === id); if (!x) return '';
    const H = OH.h, B = OH.base, day = d => `${H.md(d)}(${H.DOW[H.dOf(d).getDay()]})`;
    const pub = p => OH.ON('pub') ? `<button type="button" class="sm hp-pub" data-b="sat.pub" data-id="${esc(p.id)}">${H.plg(p)}${esc(p.이름)}</button>` : `<b class="hp-pub">${H.plg(p)}${esc(p.이름)}</b>`;
    const rp = id === 'r1' ? T.runPubs() : [];
    let h = `<h2 class="hp-h">${esc(x.s.이름)} 새틀 · 따면 가는 길</h2>`;
    if (rp.length) h += `<div class="hp-note">제휴 러너펍 매장 게임도 모두 ${esc(x.s.이름)} 새틀 길입니다 · 조건은 매장 포스터</div><div class="hp-pubs">${rp.map(pub).join('')}</div>
      <h3 class="hp-h3">오늘 제휴 러너펍 매장 게임${x.run.length ? ` ${x.run.length}개` : ''}</h3>` + (x.run.length ? x.run.slice().sort(H.byTime).map(t => { const p = B.pubById[t.펍]; return `<button type="button" class="hp-ev" data-b="month.show" data-id="${esc(t.id)}"><b>${H.plg(p)}${esc(p.이름)}</b><span>${esc(t.시작 || '시간 미정')} · ${esc(clean(t.이름))}</span></button>`; }).join('') : '<div class="hp-note">오늘 올라온 매장 게임이 아직 없습니다</div>');
    h += `<h3 class="hp-h3">${esc(x.s.이름)} 새틀 여는 펍</h3>` + (x.pubs.length ? H.more(x.pubs, 'hpsat' + id, g => `<div class="hp-sp">${pub(g.p)}${g.ts.map(t => `<div class="sub">${day(t.날짜)} ${esc(t.시작 || '시간 미정')} · ${esc(clean(t.이름))}</div>`).join('')}</div>`) : '<div class="hp-note">아직 올라온 새틀이 없습니다</div>');
    return h + `<button type="button" class="hp-sat" data-b="sat.go" data-id="${esc(id)}">새틀 화면에서 자세히 보기 ›</button>`;
  }
  function hpSolo(k, nt) {
    const a = k.a, 그림들 = fullOf(a), full = 그림들.length;
    if (a.web) return 내려받기(a.who) + (full ? `<div class="hp-pics">${그림들.map((p, i) => `<img src="${esc(p)}" alt="${esc(shown(a.who))} 포스터 ${i + 1}" loading="${i ? 'lazy' : 'eager'}">`).join('')}</div>` : '');
    const line = nt.line && (!nt.to || OH.TODAY <= nt.to) ? `<h2 class="hp-h hp-line">${esc(nt.line)}</h2>` : '';
    const acts = a.room || full ? `<div class="hp-acts">${a.room ? `<a class="hp-room" href="${esc(a.room)}" target="_blank" rel="noopener">오픈채팅방 들어가기</a>` : ''}${full ? `<button type="button" class="hp-poster" data-b="ad.room" data-id="${esc(a.id)}">포스터 크게 보기</button>` : ''}</div>` : '';
    return line + acts + 내려받기(a.who === 'APL' ? '포커룰루' : a.who) + (nt.sat ? hpSat(nt.sat) : '');
  }
  const hpStay = a => { const nt = HP_NOTE[a.id]; return nt && nt.stay && a.room ? `<div class="hp-acts"><a class="hp-room" href="${esc(a.room)}" target="_blank" rel="noopener">오픈채팅방 들어가기</a></div>` : ''; };

  function fold(k) {
    const L = document.getElementById('list'); if (!L || !document.documentElement.classList.contains('hp-on')) return;
    let main = document.getElementById('hp_main'), rest = document.getElementById('hp_rest');
    if (!main) {
      const S = OH.S, day = S.tab === 'cal' ? S.day : OH.TODAY, H = OH.h, ds = hpDays(k.name);
      const hd = [...L.querySelectorAll('.hhead[data-horg]')].find(x => x.dataset.horg === k.name), g = hd && hd.closest('.hgrp');
      const at = k.name + '|' + S.tab + '|' + day; if (at !== hpAt) { hpAt = at; hpOpen = false; setTimeout(() => { L.scrollTop = 0; }, 0); setTimeout(() => { if (hpAt === at) L.scrollTop = 0; }, 120); }
      const chip = d => `<button type="button" class="hp-day${d === day ? ' on' : ''}" data-b="month.host" data-h="${esc(k.name)}" data-d="${d}" aria-pressed="${d === day}">${H.md(d)}<small>${H.DOW[H.dOf(d).getDay()]}${d === OH.TODAY ? ' 오늘' : ''}</small></button>`;
      const nt = !g && !ds.length && HP_NOTE[k.a.id];
      if (nt) L.insertAdjacentHTML('afterbegin', `<section id="hp_main" class="hp-solo">${hpSolo(k, nt)}${k.a.web ? '' : `<button type="button" id="hp_more" data-b="ad.hpmore" aria-expanded="${hpOpen}" aria-controls="hp_rest">다른 대회 보기</button>`}</section><div id="hp_rest"${hpOpen ? '' : ' hidden'}></div>`);
      else L.insertAdjacentHTML('afterbegin', `<section id="hp_main">${hpStay(k.a)}${내려받기(k.a.who === 'APL' ? '포커룰루' : k.a.who)}${ds.length > 1 || (ds.length && ds[0] !== day) ? `<h2 class="hp-h">대회 날짜</h2><div class="hp-days">${ds.map(chip).join('')}</div>` : ''}<h2 class="hp-h">${H.md(day)}(${H.DOW[H.dOf(day).getDay()]}) 대회</h2>${g ? '' : '<div class="st dim hp-none">이날은 이 대회사 일정이 없습니다</div>'}<button type="button" id="hp_more" data-b="ad.hpmore" aria-expanded="${hpOpen}" aria-controls="hp_rest">다른 대회 보기</button></section><div id="hp_rest"${hpOpen ? '' : ' hidden'}></div>`);
      main = document.getElementById('hp_main'); rest = document.getElementById('hp_rest');
      if (g) main.insertBefore(g, document.getElementById('hp_more'));
    }
    [...L.children].forEach(e => { if (e !== main && e !== rest && e.id !== 'foot19') rest.appendChild(e); });
    const ft = document.getElementById('foot19'); if (ft && ft.parentNode === L) L.appendChild(ft);
  }

  function hpFit() {
    const h = document.getElementById('hp_head'); if (!h || !h.classList.contains('hp-pic')) return;
    h.classList.remove('hp-stack'); const t = h.querySelector('.hp-t'), hh = parseFloat(getComputedStyle(h).getPropertyValue('--hh')) || 92;
    if (t && (t.clientWidth < 110 || t.scrollHeight > hh * 1.3)) h.classList.add('hp-stack');
  }
  addEventListener('resize', () => { if (document.getElementById('hp_head')) hpFit(); });
  function skin() {
    const S = OH.S, p = S.hostPg, root = document.documentElement;
    if (p && (S.openH !== p.h || S.tab !== p.tab || S.pub)) S.hostPg = null;
    const k = S.hostPg ? skinOf(S.hostPg.h) : null;
    if (k) k.art = hpArt(k.a, S.tab === 'cal' ? S.day : OH.TODAY);
    const key = k ? k.name + '|' + (k.art ? k.art.k : '') : '';
    if (key !== hpNow) {
      hpNow = key; HP_VARS.forEach(v => root.style.removeProperty(v));
      if (k) Object.entries(k.vars).forEach(([v, c]) => root.style.setProperty(v, c));
      if (k && k.art) { root.style.setProperty('--hp-art-m', `url("front/ad/art_${k.art.k}_m.webp")`); root.style.setProperty('--hp-art-pc', `url("front/ad/art_${k.art.k}_pc.webp")`); }
      root.classList.toggle('hp-on', !!k);
    }
    let head = document.getElementById('hp_head');
    if (head && (!k || head.dataset.h !== k.name || head.dataset.k !== (k.art ? k.art.k : ''))) { head.remove(); head = null; }
    if (k && !head) { const slot = document.getElementById('adslot'), body = document.getElementById('body'); if (slot) slot.insertAdjacentHTML('afterbegin', hpHead(k)); else if (body) body.insertAdjacentHTML('beforebegin', hpHead(k)); }
    if (k) { fold(k); queueMicrotask(() => { if (hpNow === key) { fold(k); hpFit(); } }); }
    document.querySelectorAll('#list .hgrp').forEach(g => {
      const hd = g.querySelector('.hhead'), t = hd && hd.getAttribute('aria-expanded') === 'true' ? skinOf(hd.dataset.horg) : null;
      g.classList.toggle('hp-box', !!t);
      HP_VARS.forEach(v => g.style.removeProperty(v));
      if (!t) { const m = hd && hd.querySelector('.ad-logo'); if (m) m.remove(); return; }
      Object.entries(t.vars).forEach(([v, c]) => g.style.setProperty(v, c));
      if (!hd.querySelector('.ad-logo')) hd.insertAdjacentHTML('afterbegin', logo(t.a, true));
    });
  }
  function unskin() { const root = document.documentElement; HP_VARS.forEach(v => root.style.removeProperty(v)); root.classList.remove('hp-on'); hpNow = ''; const h = document.getElementById('hp_head'); if (h) h.remove(); }
  const hpCss = document.createElement('style');
  hpCss.textContent = `html.hp-on #ad_top{display:none!important}
html.hp-on #app::before{background-image:url("옷_조각/logo.png"),linear-gradient(90deg,var(--hp0),var(--hp1));box-shadow:inset 0 -2px 0 var(--point)}
html.hp-on .mw .mw-up{background:var(--card2);border:1px solid var(--point);color:#fff}
html.hp-on .mw .mw-fav.on{background:var(--꿀);color:#fff}
html.hp-on .mw .mw-d.on small,html.hp-on .mw .mw-d.on .mo-sat,html.hp-on .mw .mw-d.on .mo-sun{color:#f3f0ea}
html.hp-on #body{background:linear-gradient(var(--hp-veil),var(--hp-veil)),var(--hp-art-m,none) 50% 30%/cover no-repeat,var(--bg)}
html.hp-on #nav button.on{color:#fff;border-top-color:var(--hp-pt);border-left-color:var(--hp-pt)}
@media (max-width:839px),(max-height:479px){html.hp-on #nav{background:var(--hp-nav);border-top-color:var(--hp-ln);border-right-color:var(--hp-ln)}}
html.hp-on .mw,html.hp-on .mo{background:var(--hp-card);color:#fff;border-color:var(--hp-ln);box-shadow:none}
html.hp-on .mw-in{background:transparent}
html.hp-on .mw .mw-d{background:var(--hp-card2);border-top-color:rgba(255,255,255,.16)}html.hp-on .mw .mw-d.on{background:var(--hp-ln)}
html.hp-on .mw-s,html.hp-on .mw-r,html.hp-on .mw .mw-r button.mw-rr{background:var(--hp-card2);color:#fff}
html.hp-on .mw .st.dim,html.hp-on .mw .note,html.hp-on .mw-d li small,html.hp-on .mw-r p,html.hp-on .mw-rr small,html.hp-on .mo-th,html.hp-on .mo-wk small,html.hp-on .mo-d small,html.hp-on .mo-d.out,html.hp-on .mo-d.past:not(.now){color:#e4e6ec}
html.hp-on .mw .mw-fav{background:var(--hp-card2);color:#fff;border-color:var(--hp-pt)}
html.hp-on .mo-h button,html.hp-on .mo-dw{background:var(--hp-card2);color:#fff;border-color:rgba(255,255,255,.3)}html.hp-on .mo-w{border-bottom-color:rgba(255,255,255,.16)}html.hp-on .mo-w.on{background:rgba(255,255,255,.08)}html.hp-on .mo-sat{color:#9fd0ff}html.hp-on .mo-sun{color:#ffaaa6}
html.hp-on .hgrp:not(.hp-box){--card:var(--hp-card);--card2:var(--hp-card2);--line:var(--hp-ln);--ink:#fff;--dim:#e4e6ec;--faint:#c9cdd6;--pin:var(--hp-pt);background:var(--hp-card) linear-gradient(90deg,var(--hp-ln) 8px,var(--hp-card) 0)}
html.hp-on .hgrp .hhead i,.hgrp.hp-box .hhead i{filter:invert(1)}
#hp_head{--hh:92px;position:relative;display:flex;align-items:center;gap:10px;box-sizing:border-box;min-height:var(--hh);padding:6px 6px 6px 10px;background:linear-gradient(100deg,var(--hp0),var(--hp1));border-bottom:2px solid var(--point);color:#fff;min-width:0;overflow:hidden}
#hp_head .ad-logo{width:68px;height:46px;font-size:17px}
#hp_head.hp-pic{padding-left:calc(var(--tw)*var(--hh) + 6px)}
#hp_head .hp-art{position:absolute;left:0;top:0;height:var(--hh);pointer-events:none}
#hp_head .hp-art img{display:block;height:var(--hh);width:auto;max-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 70px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 70px),transparent)}
#hp_head.hp-pic::after{content:"";position:absolute;top:0;bottom:0;right:0;left:calc(var(--tw)*var(--hh) - 10px);background:linear-gradient(90deg,transparent,rgba(0,0,0,.42) 36px);pointer-events:none}
#hp_head .hp-t{position:relative;z-index:1;flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25;text-shadow:0 1px 3px rgba(0,0,0,.85)}
#hp_head .hp-k{font-size:12px;color:var(--point);font-weight:700;letter-spacing:-.2px}
#hp_head b{font-size:17px;line-height:1.2;word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}
#hp_head small{font-size:13px;color:#fff;word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}
#hp_head .hp-x{position:relative;z-index:2;flex:none;width:44px;min-height:44px;padding:0;background:rgba(0,0,0,.4);border-color:rgba(255,255,255,.4);color:#fff;font-size:18px}
#hp_head.hp-stack{flex-wrap:wrap;padding:calc(var(--hh) + 6px) 8px 8px 10px}#hp_head.hp-stack::after{display:none}#hp_head.hp-stack .hp-x{position:absolute;top:6px;right:6px}
#hp_main{margin:0 0 6px}
#hp_main .hp-h{margin:10px 2px 6px;font:800 17px/1.25 var(--제목,sans-serif);color:#fff}
#hp_main .hp-days{display:flex;flex-wrap:wrap;gap:6px;margin:0 2px 4px}
#hp_main .hp-day{flex:none;min-width:64px;min-height:44px;margin:0;padding:2px 9px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1.15;font-size:15px;font-weight:800;background:var(--hp-card2);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:8px}
#hp_main .hp-day small{font-size:12px;font-weight:600;color:#e4e6ec}
#hp_main .hp-day.on{background:var(--hp-pt);color:#141008;border-color:var(--hp-pt)}#hp_main .hp-day.on small{color:#141008}
#hp_main .hgrp{margin:0 2px 8px}#hp_main .hp-none{margin:0 2px 8px}
#hp_more{display:block;width:calc(100% - 4px);margin:14px 2px 10px;min-height:48px;background:var(--hp-card2);color:#fff;border:1px solid var(--hp-pt);font-size:16px;font-weight:800}
#hp_main .hp-line{font-size:18px;color:var(--hp-pt)}
#hp_main .hp-pics{display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px;margin:8px 2px;max-width:900px}#hp_main .hp-pics img{display:block;flex:1 1 100%;min-width:0;width:100%;height:auto;border-radius:var(--r)}
@media (min-width:840px){#hp_main .hp-pics img:not(:first-child){flex-basis:calc(50% - 5px);width:auto}}
#hp_main .hp-acts{display:flex;flex-wrap:wrap;gap:8px;margin:4px 2px 6px}
#hp_main .hp-room,#hp_main .hp-poster{flex:1 1 150px;display:flex;align-items:center;justify-content:center;min-height:48px;margin:0;padding:6px 12px;box-sizing:border-box;border-radius:var(--r);font-size:16px;font-weight:800;text-align:center;text-decoration:none;white-space:normal;word-break:keep-all}
#hp_main .hp-room{background:var(--hp-pt);color:#141008}#hp_main .hp-poster{background:var(--hp-card2);color:#fff;border:1px solid var(--hp-pt)}
#hp_main .hp-note{margin:2px 2px 6px;font-size:14px;line-height:1.45;color:#e4e6ec;word-break:keep-all}
#hp_main .hp-h3{margin:12px 2px 6px;font-size:15px;font-weight:800;color:#fff}
#hp_main .hp-pubs{display:flex;flex-wrap:wrap;gap:6px;margin:0 2px 4px}#hp_main .hp-pubs .hp-pub{margin:0;min-height:44px;background:var(--hp-card2);color:#fff;border:1px solid rgba(255,255,255,.3);white-space:normal;text-align:left}
#hp_main .hp-ev{display:block;width:calc(100% - 4px);margin:0 2px 6px;min-height:52px;padding:7px 12px;text-align:left;line-height:1.4;white-space:normal;overflow-wrap:anywhere;background:var(--hp-card);color:#fff;border:1px solid var(--hp-ln)}#hp_main .hp-ev>b,#hp_main .hp-ev>span{display:block}
#hp_main .hp-sp{margin:0 2px;padding:8px 0;border-top:1px solid var(--hp-ln)}#hp_main .hp-sp .sub{margin-top:3px;color:#e4e6ec;overflow-wrap:anywhere}#hp_main .hp-sp .hp-pub{margin:0}
#hp_main .hp-sat{display:block;width:calc(100% - 4px);margin:12px 2px 0;min-height:48px;background:var(--hp-card2);color:#fff;border:1px solid var(--hp-ln);font-size:15px;font-weight:700}
#hp_more::after{content:" ▾"}#hp_more[aria-expanded="true"]::after{content:" ▴"}
#hp_rest[hidden]{display:none!important}
.hgrp.hp-box{background:linear-gradient(160deg,var(--hp0),var(--hp1));border:2px solid var(--point);color:var(--ink)}
.hgrp.hp-box .hhead{justify-content:flex-start}.hgrp.hp-box .hhead i{margin-left:auto}
.hgrp.hp-box .hhead .ad-logo{width:46px;height:32px;font-size:13px;border-radius:6px}
.hgrp.hp-box .hrow,.hgrp.hp-box .hpre{border-top-color:rgba(255,255,255,.18)}
@media (max-width:340px){#hp_head{--hh:80px;gap:7px;padding-left:6px}#hp_head .ad-logo{width:50px;height:38px;font-size:14px}#hp_head b{font-size:15px}#hp_head small{font-size:12px}#hp_head .hp-k{font-size:11px}.hgrp.hp-box .hhead .ad-logo{width:38px;height:28px}#hp_main .hp-day{min-width:56px;padding:2px 6px;font-size:14px}}
@media (min-width:840px) and (min-height:480px){html.hp-on #nav button.on{background:var(--꿀)}}
@media (min-width:840px){html.hp-on #body{background:linear-gradient(var(--hp-veil),var(--hp-veil)),var(--hp-art-pc,none) 50% 30%/cover no-repeat,var(--bg)}
 #hp_head{--hh:112px;gap:18px;padding:8px 14px}#hp_head.hp-pic{padding-left:calc(var(--tp)*var(--hh) + 14px)}#hp_head.hp-pic::after{left:calc(var(--tp)*var(--hh) - 10px)}#hp_head .ad-logo{width:120px;height:62px;font-size:26px}#hp_head b{font-size:24px}#hp_head small{font-size:16px}#hp_head .hp-k{font-size:14px}
 #hp_main .hp-h{font-size:19px}#hp_main .hp-day{min-width:76px;font-size:16px}}
@media (max-height:479px) and (orientation:landscape){#hp_head{--hh:56px;padding:3px 10px}#hp_head .ad-logo{width:56px;height:36px;font-size:15px}#hp_head .hp-t{flex-direction:row;flex-wrap:wrap;align-items:baseline;gap:0 8px}#hp_head .hp-k{display:none}#hp_head b{font-size:16px;flex:none}}`;
  document.head.appendChild(hpCss);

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
      feedAd: i => { const M = MAIN.filter(live); const a = SLOT.feed && M.length && i > 0 && i % FEED_EVERY === 0 ? M[(i / FEED_EVERY | 0) % M.length] : null; return a ? card(a, 'feed') + 내려받기(a.who) : ''; },
      pubDetail: () => { const f = dated(), M = f.length ? f : MAIN.filter(live); const a = SLOT.pub && M.length ? M[k++ % M.length] : null; return a ? card(a, 'small') + 내려받기(a.who) : ''; },
      pubTop: p => { const x = PUBS.find(x => x[0] === p.이름 && x[1]); return x ? `<p class="ad-word">${esc(x[1])}</p>` : ''; },
      todayEnd: () => spot('todayEnd', 0), calEnd: () => spot('calEnd', 1),
    },
    act, after, stop,
    snap: () => { const S = OH.S, p = S.hostPg; return p && p.tab === 'today' && S.tab === 'today' && S.openH === p.h && !S.pub ? p.h : ''; },
    restore: v => { const S = OH.S; if (v) { S.hostPg = { h: v, tab: 'today' }; S.openH = v; } else if (S.hostPg && S.hostPg.tab === 'today') { S.hostPg = null; S.openH = null; } },
    room: who => { const a = ADS.find(x => x.who === who && x.room); if (a) openRoom(a); return !!a; },
    orgs: () => MAIN.concat(ORGS).filter(a => live(a) && !a.web), isHost: hostIs, named: namedBy, names, logoOf: a => logo(a, true), hostPage: hpEnter,
    test: { ADS, MAIN, ORGS, SLOT, dest, redo, /*개발>*/RULE, /*<개발*/SIDE_W, SIDE_MIN, SLIDE_SEC, cnt: () => cnt, cur: () => cur, step: () => show(cur + 1), tick, hold: v => { hov = !!v; }, fit, wide, timerOn: () => !!timer, slide, card, fill },
  });
})();
