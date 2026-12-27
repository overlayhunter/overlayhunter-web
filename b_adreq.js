


(function () {
  "use strict";
  const OH = window.OH; if (!OH) return;
  const esc = OH.h.esc, KEY = 'adreq_draft', MAIL = 'battalions5533@gmail.com';
  const BIZ = [['org', '대회사'], ['pub', '홀덤펍'], ['gear', '홀덤 용품'], ['etc', '일반 기업·그 밖']];
  const TERM = [['1', '1개월'], ['3', '3개월']];
  const STEPS = ['자리 보기', '고르기', '광고 문구', '보내기'];
  const LIM = { who: 10, sub: 14, gtd: 10 };
  const M = () => OH.h.hostMoney(), DAY = () => M() ? '대회 GTD 금액이나 날짜' : '대회 날짜';

  const PLACES = [
    { id: 'top', name: '맨 위 띠', ok: () => true, tag: '지금 됩니다', where: '거의 모든 화면의 맨 위. 한 칸씩 6초마다 다른 광고와 돌아가며 나옵니다. 대회를 관리하는 사장님 화면에는 안 나옵니다.', text: '상호 10자, 작은 설명 14자, 누르면 열릴 주소. 둘 다 길게 쓰면 폰에서 잘려서 미리 보기에서 알려 드립니다.' },
    { id: 'spon', name: "'오늘' 화면 대회사 칸", ok: b => b === 'org', tag: '대회사는 지금 됩니다', where: "'오늘' 화면에서 맨 위 띠 바로 아래. 매장 대회보다 먼저 보입니다. 대회사마다 카드 한 장이고 옆으로 넘겨 봅니다.", get text() { return `대회 포스터, 다음 새틀 시각과 따면 가는 대회, 본 대회 날짜${M() ? '와 GTD' : ''}. 앞으로 열리는 일정이 있는 대회사만 나옵니다.`; } },
    { id: 'pub', name: '펍 소개 화면 맨 아래', ok: () => false, tag: '메일로 물어봐 주세요', where: '손님이 펍 하나를 눌렀을 때 그 펍 소개 맨 아래.', text: '상호와 짧은 글. 지금은 이미 실린 광고주들이 번갈아 쓰고 있는 자리입니다. 새로 실을 수 있는지는 메일로 답해 드립니다.' },
    { id: 'today', name: '오늘 일정 아래', ok: b => b === 'org', tag: '대회사는 지금 됩니다', where: "'오늘' 화면의 대회 표가 끝나는 곳. 목록 맨 아래라 끝까지 내려야 보입니다. 여러 광고가 번갈아 나옵니다.", get text() { return DAY() + '가 있는 대회 광고만 나옵니다. 다른 업종은 메일로 물어봐 주세요.'; } },
    { id: 'cal', name: '달력 아래', ok: b => b === 'org', tag: '대회사는 지금 됩니다', where: "'달력' 화면의 맨 아래. 끝까지 내려야 보입니다. 여러 광고가 번갈아 나옵니다.", get text() { return DAY() + '가 있는 대회 광고만 나옵니다. 다른 업종은 메일로 물어봐 주세요.'; } },
    { id: 'partner', name: '제휴 펍 자리', ok: () => false, tag: '메일로 물어봐 주세요', where: "'펍' 목록의 큰 카드에 나옵니다.", text: '제휴한 홀덤펍만 나옵니다.' },
  ];
  const BLANK = () => ({ biz: '', slots: [], start: '', term: '1', who: '', sub: '', gtd: '', day: '', place: '', link: '' });
  const load = () => {
    const o = OH.store.obj(KEY), d = BLANK();
    Object.keys(d).forEach(k => { if (k === 'slots') d.slots = Array.isArray(o.slots) ? o.slots.filter(x => PLACES.some(p => p.id === x)) : []; else if (typeof o[k] === 'string') d[k] = o[k]; });
    return prune(d);
  };

  const fits = (id, biz) => id !== 'partner' || biz === 'pub';
  const prune = o => { o.slots = o.slots.filter(x => fits(x, o.biz)); return o; };
  let d = load(), step = 0, ask = false, undo = null, tried = false, note = '';
  const dirty = () => JSON.stringify(d) !== JSON.stringify(BLANK());
  const save = () => dirty() ? OH.store.set(KEY, d) : (OH.store.del(KEY), true);
  const adOn = () => OH.ON('ad') && !!OH.BLOCKS.ad && !!OH.BLOCKS.ad.test.slide;
  const live = id => id === 'spon' ? OH.ON('spon') : adOn() && OH.BLOCKS.ad.test.SLOT[{ top: 'top', pub: 'pub', today: 'todayEnd', cal: 'calEnd', partner: 'pubs' }[id]];
  const can = (p, biz) => !!live(p.id) && p.ok(biz);
  const len = s => [...s.trim()].length;
  const bizName = () => (BIZ.find(b => b[0] === d.biz) || ['', ''])[1];
  const dateOk = s => /^\d{4}-\d\d-\d\d$/.test(s);
  const NODATE = '미정';

  const MOCK = {
    top: [['앱 이름'], ['맨 위 띠', 1, 34], ["'오늘' 대회 목록", 0, 86]],
    spon: [['앱 이름'], ['맨 위 띠'], ['대회사 칸', 1, 50], ["'오늘' 대회 표", 0, 66]],
    pub: [['앱 이름'], ['맨 위 띠'], ['펍 이름 · 길찾기', 0, 30], ['펍 소개', 0, 40], ['광고 자리', 1, 34]],
    today: [['앱 이름'], ['맨 위 띠'], ["'오늘' 대회 표", 0, 82], ['광고 자리', 1, 34]],
    cal: [['앱 이름'], ['맨 위 띠'], ['달력', 0, 82], ['광고 자리', 1, 34]],
    partner: [['앱 이름'], ['맨 위 띠'], ["'펍' 목록", 0, 30], ["제휴 펍 큰 카드", 1, 56]],
  };
  const mock = id => { const p = PLACES.find(x => x.id === id); return `<figure class="aq-mk" data-mock="${id}"><div role="img" aria-label="${p.name} 자리: 화면에서 테두리를 두른 곳">${MOCK[id].map(([t, on, h]) => `<span${on ? ' class="on"' : ''}${h ? ` style="min-height:${h}px"` : ''}>${t}</span>`).join('')}</div><figcaption>${p.name}</figcaption></figure>`; };
  const mocks = ids => ids.length ? `<div class="aq-mks">${PLACES.filter(p => ids.includes(p.id)).map(p => mock(p.id)).join('')}</div>` : '';
  const linkOk = s => /^https:\/\/[^\s\/?#.]+(\.[^\s\/?#.]+)+([\/?#]\S*)?$/i.test(s);



  const BAN = ['바카라', '슬롯', '토토', '머니충전', '게임머니', '환전', '머니상', '총판', '텔레그램', '추천인', '가입코드'];
  function banHit(t) {
    const hit = BAN.find(w => t.replace(/\s/g, '').includes(w));
    if (hit) return hit;
    const url = t.match(/https?:\/\/|www\.|[a-z0-9-]+\.(com|net|kr|io|gg|me)\b/i);
    return url ? url[0] : null;
  }
  const textKeys = () => d.biz === 'org' ? ['who', 'sub', ...(M() ? ['gtd'] : []), 'day', 'place'] : ['who', 'sub'];
  const NAME = { who: '상호', sub: '작은 설명', gtd: 'GTD 금액', day: '날짜', place: '장소' };
  function check() {
    const bad = [];
    if (!d.who.trim()) bad.push(['상호가 비어 있습니다.', '광고에 크게 나올 이름을 적어 주세요.']);
    textKeys().forEach(k => {
      const v = d[k].trim(); if (!v) return;
      if (LIM[k] && len(v) > LIM[k]) bad.push([`${NAME[k]} 글자 수가 ${len(v)}자입니다. ${LIM[k]}자까지 됩니다.`, `${len(v) - LIM[k]}자를 줄여 주세요.`]);
      const w = banHit(v); if (w) bad.push([`${NAME[k]}에 실을 수 없는 말이 있습니다: ${w}`, '그 말을 빼거나 다른 말로 바꿔 주세요. 인터넷 주소는 주소 칸에만 적어 주세요.']);
    });
    const all = textKeys().map(k => d[k]).join(' ').replace(/\s/g, '');
    if (/후원|협찬|스폰/.test(all) && /추첨|뽑기|당첨|경품|래플|럭키드[로롭]/.test(all)) bad.push(['돈이나 물건을 대 준다는 말과, 뽑아서 준다는 말이 한 광고에 같이 있습니다.', '둘 중 하나는 빼 주세요.']);
    const l = d.link.trim();
    if (l && !linkOk(l)) bad.push([/^http:\/\//i.test(l) ? '주소가 http:// 로 시작합니다.' : '주소 모양이 맞지 않습니다.', 'https:// 로 시작하는 주소를 빈칸 없이 통째로 붙여 넣어 주세요. 주소가 없으면 비워 두세요.']);
    return bad;
  }
  function missing() {
    const m = [];
    if (!d.biz) m.push('업종을 하나 골라 주세요.');
    if (!d.slots.length) m.push('원하는 자리를 하나 이상 골라 주세요.');
    if (d.start === NODATE) return m;
    if (!dateOk(d.start)) m.push("시작 날짜를 고르거나 '아직 안 정함'을 눌러 주세요.");
    else if (d.start < OH.TODAY) m.push('시작 날짜가 지났습니다. 오늘이나 그 뒤 날짜로 골라 주세요.');
    return m;
  }


  function text() {
    const sl = PLACES.filter(p => d.slots.includes(p.id)).map(p => `- ${p.name} (${can(p, d.biz) ? '지금 되는 자리' : '되는지 여쭙니다'})`);
    const v = k => d[k].trim() || '(없음)';
    return ['[광고 신청]', `업종: ${bizName()}`, '원하는 자리:', ...sl, `시작 날짜: ${d.start === NODATE ? '아직 안 정함' : d.start}`, `기간: ${(TERM.find(t => t[0] === d.term) || TERM[0])[1]}`, '',
      `상호: ${v('who')}`, `작은 설명: ${v('sub')}`, ...(d.biz === 'org' ? [...(M() ? [`GTD 금액: ${v('gtd')}`] : []), `대회 날짜: ${v('day')}`, `장소: ${v('place')}`] : []),
      `누르면 열릴 주소: ${v('link')}`, '', '로고가 있으면 이 메일에 붙이겠습니다.', '금액을 안내해 주세요.'].join('\n');
  }
  const mailto = () => `mailto:${MAIL}?subject=${encodeURIComponent('광고 신청 - ' + d.who.trim())}&body=${encodeURIComponent(text().replace(/\n/g, '\r\n'))}`;


  const KINDS = [
    { id: 'org', name: '대회사', biz: 'org', slots: ['top', 'spon', 'today', 'cal'], who: '이번 주, 다음 주에 열리는 큰 대회를 찾는 손님이 봅니다.',
      get where() { return `맨 위 띠와 '오늘' 화면의 대회사 칸에 나옵니다. 둘 다 매장 대회보다 위입니다. ${DAY()}가 있으면 '오늘'·'달력' 화면 아래에도 나옵니다.`; } },
    { id: 'pub', name: '홀덤펍', biz: 'pub', slots: ['partner'], get who() { return `오늘 어디서 칠지 찾는 손님이 봅니다. 대회 시간, ${OH.h.shopMoney() ? '참가비' : '마감 시각'}, 길찾기를 보러 들어옵니다.`; },
      where: "'펍' 목록의 큰 카드에 나옵니다. 제휴한 홀덤펍만 싣는 자리입니다." },
    { id: 'gear', name: '홀덤 용품', biz: 'gear', slots: ['top'], shot: 'biz', who: '홀덤 대회를 치러 다니는 손님이 봅니다. 칩, 테이블, 보관 가방처럼 홀덤에 쓰는 물건을 파는 곳에 맞습니다.',
      where: '맨 위 띠에 다른 광고와 돌아가며 나옵니다. 다른 자리는 메일로 물어봐 주세요.' },
    { id: 'biz', name: '일반 기업', biz: 'etc', slots: ['top'], who: '홀덤을 모르는 업종이어도 됩니다. 음식점, 음료, 미용, 세무, 의류, 대리운전, 주차처럼 대회를 치러 다니는 손님이 쓸 만한 곳에 맞습니다.',
      where: '맨 위 띠에 다른 광고와 돌아가며 나옵니다. 다른 자리는 메일로 물어봐 주세요.' },
  ];
  let kind = 'org';

  function scale() {
    const D = OH.D, T = OH.TODAY, pubs = OH.base.pubs, ids = new Set(pubs.map(p => p.id));
    const hosts = (D.대회사일정 || []).filter(h => h.기간 && h.기간.끝 >= T);
    return { pubs: pubs.length, areas: new Set(pubs.map(p => p.지역).filter(Boolean)).size, tours: D.대회.filter(t => t.날짜 >= T && ids.has(t.펍)).length,
      hosts: hosts.length, lines: hosts.reduce((n, h) => n + h.일정.filter(x => x.날짜 >= T && !x.펍).length, 0) };
  }
  const mdS = s => /^\d{4}-\d\d-\d\d/.test(s || '') ? `${+s.slice(5, 7)}/${+s.slice(8, 10)}` : '';
  function scaleBox() {
    const n = scale(), made = OH.D.만든때 || OH.D.기준;
    const cell = (v, t) => v ? `<li><b>${v.toLocaleString('ko-KR')}</b>${t}</li>` : '';
    return `<div class="card aq aq-scale"><h2>지금 앱에 실린 것</h2><ul>${cell(n.pubs, '홀덤펍(곳)')}${cell(n.areas, '지역(곳)')}${cell(n.tours, '홀덤펍 대회 일정(개)')}${cell(n.lines, `대회사 ${n.hosts}곳 일정(개)`)}</ul>
      <p class="aq-note">${mdS(OH.TODAY)}에 셈${mdS(made) ? ` · 자료 ${mdS(made)} 확인` : ''} · 대회는 오늘부터 올라온 것만. 방문자 수는 적지 않습니다.</p></div>`;
  }
  const shot = (k, s, w, h, cap) => `<figure class="aq-shot ${s}"><img src="광고안내/화면/${k}_${s}.webp" width="${w}" height="${h}" loading="lazy" alt="${cap} 화면 맨 위에 광고가 나온 모습"><figcaption>${cap}</figcaption></figure>`;
  const badge = (yes, t) => `<span class="aq-tag ${yes ? 'yes' : ''}">${t}</span>`;
  const bar = () => `<div class="aq-s">${STEPS.map((t, i) => `<span class="${i === step ? 'on' : ''}"${i === step ? ' aria-current="step"' : ''}>${i + 1}. ${t}</span>`).join('')}</div>`;
  const backBtn = () => `<button data-b="adreq.go" data-n="${step - 1}">‹ 이전</button>`;

  function S0() {
    const kept = dirty()
      ? (ask ? `<div class="card aq" role="alert"><b>적던 광고 신청을 지울까요?</b><div class="aq-row"><button data-b="adreq.wipe" data-yes="1">지우고 새로</button><button class="main" data-b="adreq.no">안 지울래요</button></div></div>`
        : `<div class="card aq"><b>적던 광고 신청이 이 폰에 있습니다</b><div class="aq-row"><button class="main" data-b="adreq.cont">이어서 하기</button><button data-b="adreq.wipe">지우고 새로</button></div></div>`)
      : undo ? `<div class="card aq" role="status"><b>지웠습니다</b><div class="aq-row"><button data-b="adreq.undo">되돌리기</button></div></div>` : '';
    const k = KINDS.find(x => x.id === kind) || KINDS[0];
    return `${kept}${scaleBox()}<div class="aq-kinds" role="group" aria-label="업종 고르기">${KINDS.map(x => `<button class="${x.id === k.id ? 'main' : ''}" aria-pressed="${x.id === k.id}" data-b="adreq.kind" data-id="${x.id}">${x.name}</button>`).join('')}</div>
      <div class="card aq aq-place" data-kind="${k.id}"><h2>누가 보나</h2><p>${k.who}</p>
      <h2>어디에 나오나</h2><p>${k.where}</p>${k.slots.includes('top') ? `<div class="aq-shots">${shot(k.shot || k.id, 'm', 360, 554, '폰')}${shot(k.shot || k.id, 'pc', 860, 403, 'PC')}</div><p class="aq-note">주황 테두리가 광고 자리입니다. 글자는 자리를 알려 드리려고 넣은 것입니다.</p>` : ''}${k.slots.some(x => x !== 'top') ? mocks(k.slots) : ''}
      <h2>어떻게 시작하나</h2><ol><li>아래 단추를 누르고 상호를 적으면 <b>내 광고가 폰·PC에 어떻게 보이는지 미리</b> 볼 수 있습니다. 신청 글도 여기서 만들어집니다.</li><li>그 글을 메일로 보내 주세요.</li><li>답장으로 금액과 순서를 안내해 드립니다.</li><li>싣기 전에 모습을 확인하십니다.</li></ol>
      ${k.id === 'pub' ? '<p>제휴를 원하시면 여기서 만든 신청 글을 메일로 보내 주세요. 답장으로 제휴 방법을 안내해 드립니다.</p>' : ''}<p>금액은 메일로 안내해 드립니다.</p><button class="main" data-b="adreq.start" data-id="${k.id}">${k.name} 광고 미리 보고 신청 글 만들기</button><a class="btn" href="광고안내/index.html">회사에 전달할 한 장 소개 (인쇄·PDF)</a>${k.id === 'pub' && OH.ON('shop') ? '<button data-tab="shopin">먼저 우리 매장 정보 확인하기</button>' : ''}</div>
      <details class="card aq aq-more"><summary>자리 ${PLACES.length}곳 하나씩 보기</summary>${PLACES.map(p => { const on = !!live(p.id) && (p.id === 'top' || p.id === 'spon' || p.id === 'today' || p.id === 'cal'); return `<div class="aq-one" data-place="${p.id}"><h2>${p.name}</h2>${badge(on, on ? p.tag : '메일로 물어봐 주세요')}<p><b>어디에</b> ${p.where}</p>${mocks([p.id])}<p><b>넣는 것</b> ${p.text}</p><button data-b="adreq.pick" data-id="${p.id}">이 자리로 신청 글 만들기</button></div>`; }).join('')}</details>
      <div class="card aq"><p>몇 번 보이고 눌렸는지는 아직 모으지 않습니다. 지금은 실린 화면 사진으로 확인해 드립니다.</p><p>문의 <a href="mailto:${MAIL}">${MAIL}</a></p>${window.OHOFF && OHOFF('p_ad') ? '' : '<p><a href="/ad/" data-old>광고 · 제휴 문의 글 보기</a></p>'}</div>`;
  }
  function S1() {
    const m = tried ? missing() : [];
    const chip = (a, id, on, label, extra) => `<button class="${on ? 'main' : ''}" aria-pressed="${on}" data-b="adreq.${a}" data-id="${id}">${on ? '✓ ' : ''}${label}${extra || ''}</button>`;
    return `<div class="card aq" data-form="adreq"><b class="aq-h">업종</b><div class="aq-chips">${BIZ.map(b => chip('biz', b[0], d.biz === b[0], b[1])).join('')}</div>
      <p class="aq-note">실을 수 없는 광고: 도박 사이트, 게임 돈을 사고팔거나 현금으로 바꿔 주는 곳, 총판·가입코드 모집. 헷갈리면 메일로 먼저 물어봐 주세요.</p>
      <b class="aq-h">원하는 자리 (여러 개 고를 수 있습니다)</b><div class="aq-list">${PLACES.filter(p => fits(p.id, d.biz)).map(p => chip('slot', p.id, d.slots.includes(p.id), p.name, `<small>${can(p, d.biz) ? '지금 됩니다' : '문의 후 가능'}</small>`)).join('')}</div>
      ${d.slots.length ? `<p class="aq-note">고른 자리는 화면의 이곳입니다(테두리를 두른 곳).</p>${mocks(d.slots)}` : ''}
      <label class="aq-f">시작 날짜<input type="date" data-f="start" min="${OH.TODAY}" value="${esc(d.start === NODATE ? '' : d.start)}"></label>
      <div class="aq-row"><button id="aq_nodate" class="${d.start === NODATE ? 'main' : ''}" aria-pressed="${d.start === NODATE}" data-b="adreq.nodate">${d.start === NODATE ? '✓ ' : ''}아직 안 정함</button></div>
      <b class="aq-h">기간</b><div class="aq-chips">${TERM.map(t => chip('term', t[0], d.term === t[0], t[1])).join('')}</div>
      <p>금액은 메일로 안내해 드립니다.</p><p class="aq-saved" role="status">${note}</p>
      ${m.length ? `<ul class="aq-bad" role="alert">${m.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      <div class="aq-row">${backBtn()}<button class="main" data-b="adreq.go" data-n="2">다음: 광고 문구 넣기</button></div></div>`;
  }
  const count = k => `${len(d[k])}/${LIM[k]}`;
  const field = (k, label, ph, extra) => `<label class="aq-f"><span>${label}${LIM[k] ? ` <b class="aq-n${len(d[k]) > LIM[k] ? ' over' : ''}" data-n-of="${k}">${count(k)}</b>` : ''}</span><input type="text" data-f="${k}" maxlength="${k === 'link' ? 300 : 60}" autocomplete="off" placeholder="${ph || ''}" value="${esc(d[k])}" ${extra || ''}></label>`;
  const why = () => { const b = check(); return b.length ? `${b[0][0]} ${b[0][1]}` : ''; };
  const checkHtml = () => { const bad = check(); return bad.length ? `<ul class="aq-bad">${bad.map(b => `<li><b>${esc(b[0])}</b><br>${b[1]}</li>`).join('')}</ul>` : '<p class="aq-good">글자 수는 맞습니다. 실을 수 있는지는 저희가 보고 답드립니다.</p><p class="aq-cutnote" hidden>다만 폰이나 PC에서 잘리거나 안 보이는 글이 있습니다. 아래 미리 보기를 확인해 주세요.</p>'; };
  const cutNote = () => { const n = document.querySelector('.aq-cutnote'); if (n) n.hidden = !document.querySelector('#aq_cut li'); };
  function S2() {
    const ends = d.biz === 'org' && d.slots.some(x => x === 'today' || x === 'cal');
    return `<div class="card aq" data-form="adreq"><p>적으시면 아래 <b>미리 보기</b>에 폰·PC 모양으로 바로 나타납니다.</p>${field('who', `상호 (${LIM.who}자까지)`)}${field('sub', `작은 설명 (${LIM.sub}자까지, 비워도 됩니다)`)}
      ${d.biz === 'org' ? (M() ? field('gtd', `GTD 금액 (${LIM.gtd}자까지, 비워도 됩니다)`) : '') + field('day', '대회 날짜 (비워도 됩니다)') + field('place', '대회 장소 (비워도 됩니다)') + '<p class="aq-note">날짜와 장소는 폰에서 두 줄까지 보입니다. 넘치면 아래 미리 보기에서 몇 자까지 보이는지 알려 드립니다.</p>' : ''}
      ${field('link', '누르면 열릴 주소 (https:// 로 시작, 비워도 됩니다)', 'https://', 'inputmode="url" autocapitalize="off" spellcheck="false"')}
      <p>로고가 있으면 메일에 붙여 주세요. 없으면 상호 글자로 만든 표시가 붙습니다. 도박 사이트 광고는 받지 않습니다.</p><p class="aq-saved" role="status">${note}</p></div>
      <div class="card aq"><b class="aq-h">글 검사</b><div id="aq_check" aria-live="polite">${checkHtml()}</div></div>
      <div class="card aq"><b class="aq-h">미리 보기 (맨 위 띠)</b>${adOn() ? [320, 360, 390, 1200].map(w => `<p class="aq-w">${{ 320: '작은 폰 (320)', 360: '보통 폰 (360)', 390: '큰 폰 (390)' }[w] || 'PC (글 있는 곳만 크게)'}</p><div class="aq-view"><iframe data-w="${w}" title="${w === 1200 ? 'PC' : '폰 ' + w} 미리 보기" tabindex="-1" scrolling="no"></iframe></div>`).join('') + (ends ? '<p class="aq-w">오늘 일정 아래·달력 아래</p><div class="aq-view"><iframe data-w="390" data-end="1" title="표 끝 미리 보기" tabindex="-1" scrolling="no"></iframe></div>' : '') + '<ul id="aq_cut" class="aq-cut" aria-live="polite"></ul>' : '<p>미리 보기를 지금 열 수 없습니다. 메일로 물어봐 주세요.</p>'}</div>
      <p class="aq-why" id="aq_why">${esc(why())}</p>
      <div class="aq-row">${backBtn()}<button class="main" id="aq_make" data-b="adreq.go" data-n="3" ${check().length ? 'disabled' : ''}>신청 글 만들기</button></div>`;
  }
  function S3() {
    return `<div class="card aq"><b class="aq-h">신청 글</b><pre id="aq_text">${esc(text())}</pre>
      <div class="aq-row"><button class="main" data-b="adreq.copy">글 복사</button><a class="btn" href="${esc(mailto())}">메일 열기</a><button data-b="adreq.print">한 장으로 저장(인쇄)</button></div>
      <p class="aq-saved" role="status" id="aq_msg"></p><p>저희가 대신 보내지 않습니다. 직접 ${MAIL} 로 보내 주세요. 메일이 안 열리면 글을 복사해 붙여 넣으시면 됩니다.</p></div>
      <div class="card aq"><b class="aq-h">보내신 뒤</b><ol><li>답장으로 금액을 안내해 드립니다.</li><li>입금·증빙을 안내해 드립니다.</li><li>싣기 전에 미리 보기를 확인하십니다.</li><li>실리는 날 알려 드립니다.</li></ol><p><b>문구를 바꾸거나, 내리거나, 그만두시려면 같은 메일에 답장해 주세요.</b></p><p>지금은 실린 화면 사진으로 확인해 드립니다.</p></div>
      <div class="aq-row">${backBtn()}<button data-b="adreq.go" data-n="0">처음으로</button></div>`;
  }
  function view() {
    if (step > 1 && missing().length) step = 1;
    if (step > 2 && check().length) step = 2;
    return `<div class="aqw"><h1>광고 안내</h1><div class="sub">가입 없이 자리를 보고 신청 글을 만듭니다. 적은 것은 이 기기에만 남습니다.</div>${bar()}${[S0, S1, S2, S3][step]()}</div>`;
  }


  function sample() {
    const org = d.biz === 'org', a = { id: 'preview', who: d.who.trim() || '상호', sub: d.sub.trim(), link: linkOk(d.link.trim()) ? d.link.trim() : '' };
    if (org) { a.gtd = d.gtd.trim(); a.day = d.day.trim(); a.place = d.place.trim(); }
    if (org) OH.BLOCKS.ad.test.fill(a);
    return a;
  }
  function inner(end) {
    const t = OH.BLOCKS.ad.test, a = sample(), box = document.createElement('div');
    if (end) box.innerHTML = (M() && a.gtd) || a.day ? t.card(a, 'end') : `<p style="margin:0;padding:12px;font:14px sans-serif">${M() ? 'GTD 금액이나 날짜가' : '대회 날짜가'} 있어야 이 자리에 나옵니다.</p>`;
    else box.innerHTML = `<div id="ad_top" class="${M() && (a.gtd || t.ADS.some(x => x.gtd)) ? '' : 'ad-low'}"><span class="ad-meta"><span class="ad-tag">광고</span><button class="ad-no">⏸ 1/${t.ADS.length + 1}</button></span><div class="ad-run">${t.slide(a)}</div></div>`;
    box.querySelectorAll('[data-b]').forEach(e => { e.removeAttribute('data-b'); e.removeAttribute('data-id'); });
    return box.innerHTML;
  }
  function measure(f) {
    const doc = f.contentDocument; if (!doc || !doc.body || !f.isConnected) return;
    const W = +f.dataset.w, wrap = f.parentElement;
    let scale = Math.min(1, wrap.clientWidth / W), x = 0;
    if (!f.dataset.end) OH.BLOCKS.ad.test.fit(doc.body);
    const h = doc.body.firstElementChild ? Math.ceil(doc.body.firstElementChild.getBoundingClientRect().height) + (f.dataset.end ? 16 : 0) : 60;
    if (W === 1200 && !f.dataset.end && wrap.clientWidth < W) {
      const rs = [...doc.querySelectorAll('.ad-logo,.ad-who b,.ad-who small,.ad-who i,.ad-gtd,.ad-line')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect());
      if (rs.length) { const l = Math.min(...rs.map(r => r.left)), r = Math.max(...rs.map(r => r.right)), V = Math.max(wrap.clientWidth, r - l + 32); x = Math.max(0, (l + r - V) / 2); scale = wrap.clientWidth / V; }
    }
    f.style.transform = `scale(${scale}) translateX(${-x}px)`; wrap.style.height = Math.ceil(h * scale) + 'px';
    if (f.dataset.end) return;
    const who = doc.querySelector('.ad-who'), out = [], nm = W === 1200 ? 'PC' : `폰 ${W}`;
    const cut = e => e && e.offsetParent && (OH.BLOCKS.ad.test.wide(e) || who.contains(e) && (e.getBoundingClientRect().right > who.getBoundingClientRect().right + 1 || e.getBoundingClientRect().left < who.getBoundingClientRect().left - 1));
    const small = doc.querySelector('.ad-who small');
    if (cut(doc.querySelector('.ad-who b'))) out.push(`${nm}: 상호가 잘립니다. 더 짧게 적어 주세요.`);
    if (small && !small.offsetParent) out.push(`${nm}: 작은 설명은 보이지 않습니다.`);
    else if (cut(small)) {
      const full = small.textContent; let n = [...full].length;
      while (n && cut(small)) small.textContent = [...full].slice(0, --n).join('');
      small.textContent = full;
      out.push(n ? `${nm}: 작은 설명 끝이 잘립니다. 지금 상호라면 ${n}자까지 다 보입니다.` : `${nm}: 작은 설명이 들어갈 자리가 모자랍니다. 상호를 줄여 주세요.`);
    }
    if (cut(doc.querySelector('.ad-gtd'))) out.push(`${nm}: GTD 금액이 잘립니다. 더 짧게 적어 주세요.`);
    const line = doc.querySelector('.ad-line'); if (line && line.offsetParent && line.scrollHeight > line.clientHeight + 2) {
      const full = line.textContent, all = [...full]; let n = all.length;
      while (n && line.scrollHeight > line.clientHeight + 2) line.textContent = all.slice(0, --n).join('');
      line.textContent = full;
      out.push(`${nm}: 날짜·장소가 잘립니다. 지금 글이면 ${all.length}자 가운데 앞 ${n}자쯤까지 보입니다.`);
    }
    f.dataset.cut = out.join('\n');
    const box = document.getElementById('aq_cut');
    if (box) box.innerHTML = [...document.querySelectorAll('.aq-view iframe')].flatMap(x => (x.dataset.cut || '').split('\n').filter(Boolean)).map(x => `<li>${x}</li>`).join('');
    cutNote();
  }
  const soon = f => { measure(f); const doc = f.contentDocument; if (doc && doc.fonts) doc.fonts.ready.then(() => measure(f)); };
  function paint() {
    if (!adOn()) return;
    document.querySelectorAll('.aq-view iframe').forEach(f => {
      if (f.dataset.ready) { f.contentDocument.body.innerHTML = inner(f.dataset.end); return soon(f); }
      const skin = [...document.querySelectorAll('style,link[rel=stylesheet]')].map(e => e.outerHTML).join('');
      f.style.width = f.dataset.w + 'px'; f.style.height = '640px';
      f.onload = () => { f.dataset.ready = '1'; f.contentDocument.body.innerHTML = inner(f.dataset.end); soon(f); };
      f.srcdoc = `<!doctype html><html lang="ko"><head><meta charset="utf-8">${skin}<style>html,body{height:auto!important;overflow:hidden!important;margin:0}body *{pointer-events:none}</style></head><body></body></html>`;
    });
  }
  function after() {
    if (OH.S.tab !== 'adreq') return;
    document.querySelectorAll('.aq-shot img').forEach(i => { i.onerror = () => i.closest('figure').remove(); });
    if (step === 2) paint();
  }

  const top = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; scrollTo(0, 0); }, 0);
  function act(a, el) {
    note = '';
    if (a === 'go') { const n = +el.n; if (n === 2 && missing().length) { tried = true; step = 1; return; } step = n; tried = false; ask = false; top(); return; }
    if (a === 'kind') { kind = el.id; return; }
    if (a === 'nodate') { d.start = d.start === NODATE ? '' : NODATE; undo = null; save(); return; }
    if (a === 'start') { const k = KINDS.find(x => x.id === el.id); if (!k) return false; d.biz = k.biz; k.slots.forEach(x => { if (!d.slots.includes(x)) d.slots.push(x); }); prune(d); save(); undo = null; step = 1; tried = false; top(); return; }
    if (a === 'pick') { if (el.id === 'partner') d.biz = 'pub'; if (!d.slots.includes(el.id)) d.slots.push(el.id); save(); undo = null; step = 1; tried = false; top(); return; }
    if (a === 'cont') { step = missing().length ? 1 : 2; top(); return; }
    if (a === 'wipe') { if (el.yes !== '1') { ask = true; return; } undo = d; d = BLANK(); save(); ask = false; return; }
    if (a === 'no') { ask = false; return; }
    if (a === 'undo') { if (undo) { d = undo; undo = null; save(); } return; }
    if (a === 'biz') { if (el.id === 'org' && d.biz !== 'org') ['top', 'spon', 'today', 'cal'].forEach(x => { if (!d.slots.includes(x)) d.slots.push(x); }); d.biz = el.id; prune(d); }
    else if (a === 'term') d.term = el.id;
    else if (a === 'slot') d.slots = d.slots.includes(el.id) ? d.slots.filter(x => x !== el.id) : d.slots.concat(el.id);
    else if (a === 'print') { window.print(); return false; }
    else if (a === 'copy') {
      const done = ok => { const m = document.getElementById('aq_msg'); if (m) m.textContent = ok ? '복사했습니다. 메일에 붙여 넣으세요.' : '복사하지 못했습니다. 위 글을 길게 눌러 복사해 주세요.'; };
      const old = () => { const t = document.createElement('textarea'); t.value = text(); document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } t.remove(); done(ok); };
      if (navigator.clipboard) navigator.clipboard.writeText(text()).then(() => done(true), old); else old();
      return false;
    }
    undo = null; note = save() ? '저장했습니다' : '저장하지 못했습니다. 이 폰의 저장 공간을 확인해 주세요.';
  }
  function input(el) {
    const k = el.dataset.f; if (!(k in d) || k === 'slots') return;
    d[k] = el.value; undo = null;
    note = save() ? '저장했습니다' : '저장하지 못했습니다. 이 폰의 저장 공간을 확인해 주세요.';
    const s = el.closest('.card').querySelector('.aq-saved'); if (s) s.textContent = note;
    if (LIM[k]) { const n = document.querySelector(`[data-n-of="${k}"]`); if (n) { n.textContent = count(k); n.classList.toggle('over', len(d[k]) > LIM[k]); } }
    if (k === 'start') { const n = document.getElementById('aq_nodate'); if (n) { n.classList.remove('main'); n.setAttribute('aria-pressed', 'false'); n.textContent = '아직 안 정함'; } }
    const y = document.getElementById('aq_why'); if (y) y.textContent = why();
    const c = document.getElementById('aq_check');
    if (c) { c.innerHTML = checkHtml(); const b = document.getElementById('aq_make'); if (b) b.disabled = !!check().length; paint(); }
  }
  window.addEventListener('resize', () => document.querySelectorAll('.aq-view iframe[data-ready]').forEach(measure));

  const css = document.createElement('style');
  css.textContent = `.aqw{max-width:640px;margin:0 auto}.aqw .card.aq{display:block;padding:16px;margin-top:12px;min-width:0}.aqw h2{font-size:20px;margin:0 0 8px}.aqw p{margin:8px 0;font-size:15px;line-height:1.5}.aqw p a{display:inline-block;padding:12px 0;color:inherit;overflow-wrap:anywhere}
.aqw button,.aqw a.btn{min-height:46px;font-size:16px}.aq-h{display:block;font-size:16px;margin:14px 0 8px}.aq-h:first-child{margin-top:0}
.aq-s{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:12px}.aq-s span{text-align:center;padding:6px 1px;font-size:14px;border-bottom:4px solid #6b6b6b}.aq-s .on{border-color:var(--point);font-weight:800}
.aq-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.aq-row>*{flex:1 1 130px}.aqw .card.aq>button{width:100%;margin-top:8px}
.aq-chips{display:grid;grid-template-columns:1fr 1fr;gap:8px}.aq-list{display:grid;gap:8px}.aq-list button{flex-direction:column;gap:0;padding:8px}.aq-list small{font-size:12px;font-weight:500}
.aq-f{display:grid;gap:4px;font-size:15px;margin-top:12px}.aq-f:first-child{margin-top:0}
.aq-tag{display:inline-block;font-size:14px;font-weight:700}.aq-tag.yes::before{content:"✓ "}
.aq-bad{margin:8px 0;padding:10px 10px 10px 28px;border:2px solid var(--warn);border-radius:6px;font-size:15px;line-height:1.5}.aq-bad li+li{margin-top:8px}.aq-good{font-weight:800;color:var(--ok)}
.aq-cutnote{font-weight:800;color:var(--warn)}.aq-cut{margin:8px 0 0;padding-left:20px;font-size:14px;color:var(--warn);font-weight:700}.aq-saved{color:var(--ok);font-weight:700;min-height:1.5em}
.aq-kinds{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px}@media (min-width:600px){.aq-kinds{grid-template-columns:repeat(4,1fr)}}.aqw .card.aq>a.btn{display:flex;width:100%;margin-top:8px;text-align:center}
.aqw .aq-scale h2{font-size:16px}.aq-scale ul{display:grid;grid-template-columns:1fr 1fr;gap:6px;list-style:none;margin:0;padding:0}.aq-scale li{font-size:13px;line-height:1.3}.aq-scale li b{display:block;font-size:24px;line-height:1.2}.aqw .aq-scale .aq-note{margin-bottom:0;font-size:13px}@media (min-width:600px){.aq-scale ul{grid-template-columns:repeat(4,1fr)}}.aqw .aq-place h2{margin:16px 0 4px}.aqw .aq-place h2:first-child{margin-top:0}
.aq-shots{display:flex;flex-direction:column;align-items:center;gap:10px}.aq-shot{margin:0;width:100%;text-align:center;font-size:14px}.aq-shot img{display:block;width:100%;height:auto;border:2px solid var(--line);border-radius:10px}.aq-shot.m{max-width:240px}
.aqw .aq-note{font-size:14px;color:var(--dim)}.aq-more summary{min-height:46px;display:flex;align-items:center;font-weight:800;cursor:pointer}.aq-one{border-top:1px solid var(--line);padding:12px 0}.aq-one button{width:100%}
@media (min-width:840px){.aq-shots{flex-direction:row;align-items:flex-end}.aq-shot.m{flex:0 0 180px}.aq-shot.pc{flex:1;min-width:0}}
.aq-n{font-size:13px;color:var(--dim);white-space:nowrap}.aq-n.over{color:var(--warn)}.aqw .aq-why{margin:12px 0 0;color:var(--warn);font-weight:800;font-size:15px}.aqw .aq-why:empty{display:none}.aqw .aq-why+.aq-row{margin-top:6px}
.aq-mks{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:8px 0}.aqw .aq-mk{margin:0;width:128px;text-align:center}.aq-mk>div{display:grid;gap:4px;padding:6px;border:2px solid var(--line);border-radius:12px}.aq-mk span{display:flex;align-items:center;justify-content:center;min-height:18px;padding:2px;border:1px dashed var(--line);border-radius:4px;font-size:12px;line-height:1.25;color:var(--dim)}.aq-mk span.on{border:3px solid #1E88E5;background:#1E88E5;color:#fff;font-weight:800;font-size:12px}.aq-mk figcaption{font-size:13px;font-weight:700;margin-top:4px}
.aq-w{font-weight:800;margin-bottom:4px!important}.aq-view{position:relative;overflow:hidden;height:80px;outline:1px solid var(--line)}.aq-view iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;pointer-events:none}
#aq_text{white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.6 inherit;margin:0;padding:12px;border:1px dashed var(--line);border-radius:6px;user-select:text}.aqw ol{padding-left:22px;font-size:15px;line-height:1.6}
@media print{html:has(#aq_text),body:has(#aq_text),body :has(#aq_text){display:block!important;position:static!important;width:auto!important;height:auto!important;min-height:0!important;max-width:none!important;max-height:none!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;transform:none!important;background:#fff!important}
body:has(#aq_text)::before,body:has(#aq_text)::after,body :has(#aq_text)::before,body :has(#aq_text)::after{display:none!important}body:has(#aq_text) *:not(:has(#aq_text)):not(#aq_text){display:none!important}
body #aq_text{display:block;font-family:"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;color:#000;background:#fff;border:1px solid #000;padding:16px;font-size:12pt}#aq_text::before{content:"오버레이 사냥꾼 광고 신청";display:block;font-size:16pt;font-weight:800;margin-bottom:10px}#aq_text::after{content:"보내실 곳: ${MAIL}";display:block;margin-top:12px;font-weight:700}}`;
  document.head.appendChild(css);
  OH.reg('adreq', { tab: { id: 'adreq', label: '광고 안내', view, solo: true }, act, input, after,
    snap: () => ({ step }), restore: v => { if (v && v.step >= 0 && v.step <= 3) { step = v.step; ask = false; tried = false; note = ''; } },
    test: { check, missing, text, banHit, draft: () => d, step: () => step, PLACES } });
})();
