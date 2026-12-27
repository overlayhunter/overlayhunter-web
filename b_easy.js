

(function () {
  "use strict";
  const OH = window.OH; if (!OH) return;
  const P = '간편_본보기/';
  const DAY = '2026-12-23';
  let step = 0, ans = null, way = 'photo', fix = false;
  const FULL = [['대회', '800GTD 평일 토너먼트'], ['시작', '오후 7시'], ['레지 마감', '15레벨 뒤 · 새벽 0시 50분'], ['바이인', '10만'], ['시작 칩', '55,000 (시작 때 참가 +10,000)'],
    ['GTD', '800만'], ['시상', '1등 300 · 2등 150 · 3등 100 … 9등 10'], ['블라인드', '26레벨 · 1~15는 20분, 16~26은 12분'], ['휴식', '3 · 7 · 11 · 15 · 19 · 23레벨 뒤'], ['기준 엔트리', '105'], ['이벤트', '핀볼 10명 · 총 50만 포인트']];

  const CUT = FULL.filter(r => !['바이인', 'GTD', '시상'].includes(r[0])).map(r => r[0] === '대회' ? ['대회', '평일 토너먼트'] : r[0] === '이벤트' ? ['이벤트', '핀볼 10명'] : r);
  let READ, vals, was;
  const M = () => OH.h.shopMoney(), W = (on, off) => M() ? on : off;
  const sync = () => { if (was !== M()) { was = M(); READ = was ? FULL : CUT; vals = READ.map(r => r[1]); } };
  const esc = OH.h.esc, chg = i => vals[i] !== READ[i][1], any = () => READ.some((r, i) => chg(i)), v = i => esc(vals[i]);
  const CHECK = () => [...(M() ? ['시상을 다 더하면 800만, GTD와 같음'] : []), '레벨과 휴식을 더하면 새벽 0시 50분, 적힌 마감과 같음'];
  const day = () => `${OH.h.md(DAY)}(${OH.h.DOW[new Date(DAY + 'T00:00:00').getDay()]})`;
  const T = ['포스터', '확인', '완성', '대회 중'];
  const btn = (a, t, c, d) => `<button class="${c || ''}" data-b="easy.${a}" ${d || ''}>${t}</button>`;
  const kv = (r, i) => `<div style="animation-delay:${i * 90}ms"><i>${r[0]}</i><b>${r[1]}</b></div>`;
  const bar = () => `<div class="ez-s">${T.map((t, i) => `<span class="${i === step ? 'on' : i < step ? 'ok' : ''}">${i + 1}. ${t}</span>`).join('')}</div>`;

  const S0 = () => `<div class="card ez-a"><b class="ez-t">포스터 한 장만 올리세요</b><p>정식 오픈 때는 대회 이름, 시각, 바이인, 칩, 블라인드, 시상을 AI가 읽어서 채웁니다. 사장님은 맞는지만 봐 주시면 됩니다.</p>
      ${btn('go', '본보기 포스터로 해 보기', 'main', 'data-n="1"')}<p class="ez-m">평택 HIT ${OH.h.md(DAY)} 포스터로 미리 해 보기</p></div>
    <div class="card ez-a"><b>로그인은 처음 한 번</b><p>${window.OHA && window.OHA.open ? '정식 오픈 때는 사장님 구글 계정으로 로그인하시면 됩니다. 자동 로그인을 누르시면 다음부터 바로 열립니다. 비밀번호는 저희가 받지 않습니다. 직원에게는 초대 링크를 하나씩 보내 주시면 됩니다.' : '정식 오픈 때는 사장님 카카오 계정으로 처음 한 번만 들어오시면 됩니다. 비밀번호는 저희가 받지 않습니다. 직원에게는 링크를 하나씩 보내 주시면 됩니다.'}</p></div>`;
  const S1 = () => `<div class="ez-2"><img src="${P}poster.jpg" alt="평택 HIT 홀덤펍 ${W('800GTD', '평일 토너먼트')} 포스터"><div class="card ez-a" data-form="easy"><b class="ez-t">이렇게 읽었습니다</b>${fix ? `<div class="ez-f">${READ.map((r, i) => `<label>${r[0]}<input type="text" data-i="${i}" value="${v(i)}"></label>`).join('')}</div>${btn('fix', '고치기 끝', 'main')}`
      : `<div class="ez-k">${READ.map((r, i) => kv([r[0], v(i)], i)).join('')}</div>
      ${any() ? '<p>고치신 값으로 바꿨습니다.</p>' : `<ul class="ez-c">${CHECK().map(x => `<li>${x}</li>`).join('')}</ul>`}<p>${btn('fix', '틀린 곳 고치기')}</p>`}</div></div>
    <div class="card ez-a ez-q"><b>하나만 여쭙겠습니다</b><p>${W("포스터에 'RE ENTRY 70,000'이라고 적혀 있습니다.", '포스터의 RE ENTRY 옆에 숫자가 적혀 있습니다.')} 무엇인가요?</p>
      <div class="row">${btn('ans', '받는 칩', ans === 'chip' ? 'main' : '', 'data-v="chip"')}${btn('ans', '내는 돈', ans === 'won' ? 'main' : '', 'data-v="won"')}</div>
      ${ans && !fix ? `<p>${ans === 'chip' ? W('리엔트리 칩 70,000으로 넣었습니다.', '리엔트리 칩으로 넣었습니다.') : W('리엔트리 값 7만으로 넣었습니다.', '리엔트리 참가비로 넣었습니다.')} 다음부터 이 매장에는 다시 묻지 않습니다.</p>${btn('go', '맞아요, 끝내기', 'main', 'data-n="2"')}` : ''}</div>`;
  const S2 = () => `<div class="card ez-a"><b class="ez-t">다 됐습니다</b><p>포스터 한 장에서 이만큼 만들어집니다.</p><div class="ez-o">
      ${[['오늘 · 달력', chg(0) || chg(1) ? `${day()} ${v(1)} 평택 HIT ${v(0)}` : `${day()} 19:00 평택 HIT ${W('800GTD', v(0))}`], ['매장 자리', '포스터, 주소, 길찾기, 전화'], ['대회 시계', chg(W(7, 4)) || chg(1) ? `${v(W(7, 4))}, ${v(1)}에 저절로 시작` : '26레벨과 휴식 6번, 7시에 저절로 시작'], ['레지 마감 알림', chg(2) ? '마감 30분 전, 즐겨찾기한 손님에게' : '0시 20분, 즐겨찾기한 손님에게'], ['카톡 글', any() ? `평택 HIT ${OH.h.md(DAY)} ${v(1)} ${v(0)}, 레지 마감 ${v(2)}` : `평택 HIT ${OH.h.md(DAY)} 7시 ${W('800GTD', v(0))}, 레지 마감 0시 50분`], ['오버레이 계산', '사람 수만 들어오면 바로 나옴']].map(kv).join('')}</div>
      <p>바뀐 날은 새 포스터를 올려 주세요. 쉬는 날은 꼭 ‘오늘 쉼’을 눌러 주셔야 손님이 헛걸음하지 않습니다.</p>${btn('go', '대회가 시작되면?', 'main', 'data-n="3"')}</div>`;
  const WAYS = { photo: ['시계 사진 한 장', '정식 오픈 때는 매장 TV 시계를 찍어 올리면 AI가 숫자를 읽습니다. 지금 톡방에 올리시던 그 사진이면 됩니다.'],
    link: ['시계 화면 주소', '쓰시는 시계 프로그램의 화면 공유 주소를 처음 한 번만 주시면, 그 뒤로는 우리가 보고 옮깁니다. 사장님은 할 일이 없습니다.'],
    tap: ['숫자 두 개 누르기', '엔트리와 리엔트리만 +1로 누릅니다. 레벨과 남은 시간은 포스터로 이미 알고 있습니다.'] };
  function S3() {
    const chips = 3855000, my = 55000 / (chips + 55000) * 800, ev = Math.round((my / 10 - 1) * 100);
    return `<div class="card ez-a"><b class="ez-t">대회 중에는 사람 수만</b><p>레벨과 남은 시간은 포스터로 계산합니다. ${OH.h.md(DAY)} 22시 30분을 계산하면 10레벨, 19분 38초 남음. 매장 시계와 똑같았습니다.</p>
      <div class="row ez-w">${Object.keys(WAYS).map(k => btn('way', WAYS[k][0], way === k ? 'main' : '', `data-v="${k}"`)).join('')}</div><p>${WAYS[way][1]}</p></div>
      <div class="ez-2 ez-3"><img src="${P}clock.jpg" alt="평택 HIT 22시 30분 대회 시계"><div class="card ez-a"><b>들어온 숫자</b><div class="ez-k">${[['남은 사람', '29'], ['첫 바인', '36'], ['리엔트리', '25'], ['총 칩', '3,855,000']].map(kv).join('')}</div></div></div>
      <div class="card ez-a ez-q"><b class="ez-t">손님 화면에 바로 나갑니다</b><p>${W(`GTD 800만 가운데 610만어치만 모였습니다. 10만 내고 지금 앉으면 칩 값이 ${(Math.round(my * 10) / 10)}만, <b>+${ev}%</b>입니다.`, `모인 참가비가 걸린 시상보다 적습니다. 지금 앉으면 칩 값이 참가비보다 <b>${ev}%</b> 큽니다.`)}</p>
      <div class="row">${OH.ON('over') ? '<button class="main" data-tab="over">오버레이 화면 보기</button>' : ''}${btn('go', '처음부터 다시', '', 'data-n="0"')}</div><p>${OH.ON('shop') ? '<button class="main" data-tab="shopin" style="width:100%">우리 매장도 쓰고 싶어요</button>' : '<a class="btn main" href="/ad/" data-old style="width:100%;text-align:center">우리 매장도 쓰고 싶어요</a>'}</p></div>`;
  }
  function view() {
    sync();
    return `<div class="ez"><h1>사장님 간편 시작</h1><div class="band soft">연습해 보는 화면입니다. 실제 포스터를 미리 읽어 두었고, 눌러도 등록되지 않으니 편하게 눌러 보세요.</div>${bar()}${[S0, S1, S2, S3][step]()}</div>`;
  }
  function act(a, d) {
    sync();
    if (a === 'go') { step = +d.n; fix = false; if (!step) { ans = null; way = 'photo'; vals = READ.map(r => r[1]); } setTimeout(() => { const s = document.querySelector('.ez'); if (s) s.scrollIntoView({ block: 'start' }); }, 0); }
    else if (a === 'ans') ans = d.v; else if (a === 'way') way = d.v; else if (a === 'fix') fix = !fix;
  }
  function input(el) { sync(); if (el.dataset.i != null) vals[+el.dataset.i] = el.value; }
  const css = document.createElement('style');
  css.textContent = `.ez .card.ez-a{display:block;padding:18px;margin-top:12px}.ez-t{font-size:22px;display:block}.ez p{margin:8px 0 12px;font-size:16px;line-height:1.55;word-break:keep-all}.ez .ez-m{font-size:14px;margin:8px 0 0}
    .ez-s{display:flex;gap:6px;margin-top:12px}.ez-s span{flex:1;text-align:center;padding:8px 2px;font-size:14px;border-bottom:4px solid #6b6b6b;white-space:nowrap}.ez-s .ok{border-color:var(--ok)}.ez-s .on{border-color:var(--point);font-weight:800}
    .ez-2{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:12px;align-items:start}.ez-2>img{width:100%;margin-top:12px;display:block}
    .ez-k>div,.ez-o>div{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid rgba(0,0,0,.15);font-size:15px;animation:ezin .3s both}.ez-k i,.ez-o i{flex:0 0 92px;font-style:normal;opacity:.75}.ez-k b,.ez-o b{min-width:0;word-break:keep-all;overflow-wrap:anywhere}
    .ez-o{margin-bottom:12px}.ez-f{display:grid;gap:8px;margin:10px 0}.ez-f label{display:grid;gap:4px;font-size:14px}.ez-c{margin:12px 0 0;padding-left:18px;font-size:14px;line-height:1.5}.ez .ez-q{outline:4px solid var(--point);outline-offset:-4px}.ez .row{flex-wrap:wrap;gap:8px}.ez button{min-height:46px}
    @keyframes ezin{from{opacity:0}}@media (prefers-reduced-motion:reduce){.ez *{animation:none!important}}@media (max-width:560px){.ez-2{grid-template-columns:1fr}.ez-2>img{max-height:420px;object-fit:contain;object-position:left}}`;
  document.head.appendChild(css);
  OH.reg('easy', { tab: { id: 'easy', label: '사장님 간편 시작', view, solo: true }, act, input, snap: () => step, restore: v => { step = +v || 0; fix = false; }, slots: {
    pubDetail: p => `<div class="note" style="margin-top:12px">이 매장 사장님이신가요? 틀린 곳이 있으면 <a href="mailto:battalions5533@gmail.com?subject=${encodeURIComponent('매장 정보 고쳐 주세요 - ' + p.이름)}" style="color:inherit;display:inline-block;padding:13px 0;margin:-5px 0">메일로 알려 주세요</a>${OH.ON('shop') ? '<div style="margin-top:6px"><button class="sm" data-tab="shopin">우리 매장 신청</button></div>' : ''}</div>`,
  } });
})();
