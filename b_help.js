





(function () {
  "use strict";
  const OH = window.OH, { esc } = OH.h;

  const TERMS = [
    ['GTD', '주최 측이 최소한 이만큼은 시상하겠다고 약속한 크기입니다.', 'GTD|보장 시상'],
    ['레지 마감', '참가 접수를 받는 마지막 때입니다. 그 전이면 시작한 뒤에 가도 들어갈 수 있습니다.', '레지 ?마감|REG\\.? ?CLOSE'],
    ['참가비(바이인)', '대회에 참가할 때 내는 것입니다. 5RB·6P처럼 원이 아닌 것은 매장 이용권이나 포인트이니, 값은 매장에 확인해 주세요.', '참가비|바이인|BUY-?IN'],
    ['얼리칩', '정해진 때까지 일찍 등록하면 더 주는 칩입니다.', '얼리 ?칩|얼리버드|얼리|EARLY'],
    ['리엔트리·리바이', '리엔트리는 탈락한 뒤 다시 등록하는 것, 리바이는 같은 자리에서 칩을 보충하는 것입니다.', '리 ?엔트리|리바이|RE-? ?ENTRY|RE-?BUY'],
    ['엔트리', '참가 횟수입니다. 한 사람이 두 번 등록하면 2엔트리입니다.', '엔트리|ENTRIES|ENTRY'],
    ['애드온', '정해진 때에 칩을 한 번 더 사서 보태는 것입니다.', '애드온|ADD-?ON'],
    ['블라인드', '판마다 정해진 두 자리가 의무로 내는 칩입니다. 시간이 지나면 오릅니다.', '블라인드'],
    ['레벨(LV)', '블라인드가 오르는 단계입니다. 10LV는 열 번째 단계입니다.', '\\d+ ?레벨|LV ?\\d+|\\d+ ?LV|레벨'],
    ['스택', '가지고 있는 칩입니다. 처음 받는 칩은 스타팅 스택입니다.', '스택|STACK'],
    ['듀레이션', '블라인드 한 레벨이 가는 시간입니다.', '듀레이션|DURATION'],
    ['새틀', '더 큰 대회의 참가권을 따는 대회입니다. 새틀라이트의 줄임말입니다.', '새틀라이트|새틀|SATELLITE'],
    ['프라이즈 풀', '그 대회에서 시상 몫으로 모인 전체 크기입니다.', '프라이즈 ?풀|PRIZE ?POOL'],
    ['오버레이', '모인 시상 몫이 GTD에 못 미칠 때 주최 측이 채우는 모자란 만큼입니다.', ''],
    ['이용권·포인트 단위', '4RB·5T·30,000P 처럼 원이 아닌 것은 그 매장의 이용권·포인트 단위입니다. 정확한 값은 매장에 문의해 주세요.',
      '\\d[\\d,]* ?(?:RB|RP|RE|DP|IP|ZP|BTT|INDEX|BLUE ?CHIP|P|T|E)|블루칩 ?\\d+장|(?:매장|음료|시설|주류) ?이용권(?: ?\\d+(?:장|매|P)?)?'],
    ['ROI(수익률)', '쓴 돈에 견주어 더 벌었거나 잃은 비율입니다. +20%면 쓴 것보다 20% 더 받은 것입니다.', 'ROI'],
    ['ICM', '남은 사람끼리 상금을 나눌 때, 가진 칩을 보고 각자 몫을 계산하는 방법입니다.', 'ICM'],
  ];
  const RX = TERMS.map((t, i) => t[2] ? [i, new RegExp('(^|[^A-Za-z])(' + t[2] + ')(?![A-Za-z])', 'i')] : null).filter(Boolean);
  const opened = {};
  let hidden = OH.store.get('처음카드_그만', false) === true;
  const line = i => `<b>${esc(TERMS[i][0])}</b> · ${esc(TERMS[i][1])}`;

  function terms(where) {
    const w = String(where || 'main'), cur = opened[w];
    return `<div class="hp-terms" data-where="${esc(w)}"><div class="chips">${TERMS.map(([n], i) => `<button type="button" data-b="help.term" data-i="${i}" class="${cur === i ? 'on' : ''}" aria-expanded="${cur === i}">${esc(n)}</button>`).join('')}</div>
      <div class="hp-mean" aria-live="polite">${cur == null ? '' : `<p>${line(cur)}</p>`}</div></div>`;
  }
  const fresh = () => innerHeight >= 600 && !OH.store.get('즐겨찾기') && !OH.store.get('가계부');
  const firstTop = () => fresh() ? card() : '';
  const firstCard = () => fresh() ? '' : card();
  function card() {
    if (hidden) return '';
    return `<div class="hp-card"><button type="button" data-b="help.go"><b>처음이세요?</b> 가는 날 순서와 말 뜻 ›</button><button type="button" class="hp-x" data-b="help.hide" aria-label="처음 안내 그만 보기">그만 보기</button></div>`;
  }
  const part = (title, tag, items) => `<div class="box hp"><div class="name"><span>${title}</span></div><${tag}>${items.map(x => `<li>${x}</li>`).join('')}</${tag}></div>`;
  function view() {
    return `<h1>처음 가는 날</h1>
      ${part('가기 전', 'ul', [
        '신분증을 챙겨 주세요. 나이를 확인할 수 있습니다.',
        '시작 시각과 레지 마감을 확인해 주세요.',
        '예약이 필요한지는 매장마다 다르니 매장에 확인해 주세요.',
      ])}
      ${part('도착해서', 'ol', [
        '접수: 참가할 대회를 말합니다.',
        '참가비: 매장 안내대로 냅니다.',
        '자리: 안내받은 자리에 앉습니다.',
        '칩: 시작할 칩을 받습니다.',
      ])}
      ${part('게임 중', 'ul', [
        '블라인드(의무로 거는 칩)는 시간이 지나면 오릅니다.',
        '칩이 떨어져도 레지 마감 전까지 다시 참가할 수 있는 곳이 많습니다. 매장에 확인해 주세요.',
      ])}
      ${part('끝나고', 'ul', ['시상은 매장 안내를 따릅니다.'])}
      ${part('참가비 표기 읽는 법', 'ul', [
        '숫자 뒤의 글자(RB·T·P 등)는 그 매장의 이용권이나 포인트 이름입니다. 원이 아닙니다.',
        '4RB는 RB 4, 5T는 T 5, 30,000P는 P 30,000이라는 뜻입니다.',
        "'4RB OR 4E'처럼 OR이 있으면 둘 중 하나로 낸다는 뜻입니다.",
        '그것이 몇 원인지는 매장마다 다르니 매장에 확인해 주세요.',
      ])}
      <button class="main" data-tab="today" style="width:100%;min-height:48px;margin:10px 0 0">오늘 갈 수 있는 곳 보기 ›</button>
      <h2 id="hp_words">말 뜻 · 누르면 펴집니다</h2>
      ${terms('first')}
      <p class="hp-link"><a class="btn" href="/guide/" data-old>더 자세한 글 보기 ›</a></p>`;
  }

  function mark(root) {
    if (!root || root.dataset.hp || !OH.ON('help')) return; root.dataset.hp = 1;
    const seen = new Set(), W = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), ns = [];
    while (W.nextNode()) if (!W.currentNode.parentElement.closest('button,a,[role=button],[data-es],.hp-say,.name')) ns.push(W.currentNode);
    for (let n of ns) for (let go = 1; go;) {
      go = 0; let best = null;
      for (const [i, re] of RX) { if (seen.has(i)) continue; const m = re.exec(n.data); if (m) { const at = m.index + m[1].length; if (!best || at < best.at) best = { i, at, len: m[2].length }; } }
      if (!best) break;
      const w = n.splitText(best.at), rest = w.splitText(best.len), b = document.createElement('button');
      b.type = 'button'; b.className = 'hp-w'; b.dataset.b = 'help.word'; b.dataset.i = best.i; b.setAttribute('aria-expanded', 'false'); b.title = '뜻 보기';
      w.replaceWith(b); b.append(w); seen.add(best.i); n = rest; go = 1;
    }
  }
  function word(bt) {
    const i = +bt.dataset.i, box = bt.closest('#ttp .in,.obody,.sat-box'); if (!box || !TERMS[i]) return;
    const on = bt.getAttribute('aria-expanded') === 'true';
    box.querySelectorAll('.hp-say').forEach(e => e.remove()); box.querySelectorAll('.hp-w').forEach(e => e.setAttribute('aria-expanded', 'false'));
    if (!on) { const s = document.createElement('div'); s.className = 'hp-say'; s.setAttribute('role', 'status'); s.innerHTML = line(i); (bt.closest('p,.sub,.obody>div') || bt).after(s); bt.setAttribute('aria-expanded', 'true'); }
    const P = bt.closest('#ttp'); if (P && innerWidth >= 600) { const r = P.getBoundingClientRect(); if (r.bottom > innerHeight - 8) P.style.top = Math.max(8, innerHeight - 8 - r.height) + 'px'; }
  }
  const shown = () => document.getElementById('app').classList.contains('has-detail');

  function key() {
    const d = document.getElementById('detail'), h = shown() && d && [...d.querySelectorAll('h2')].find(x => /^오늘/.test(x.textContent));
    if (!h || d.querySelector('.hp-key') || !d.querySelector('.ohead .tag,.ohead .st.hot,.ohead .en')) return;
    h.insertAdjacentHTML('afterend', '<p class="hp-key"><span class="tag okgo">참가 가능</span> 시작한 뒤에 가도 들어갈 수 있음 <span class="hp-key2"><b>○시까지 참가</b> 그 시각 전에 가면 들어갈 수 있음</span></p>');
  }
  const LINK = '<p class="hp-link"><button type="button" data-b="help.words">처음 가는 날 순서 · 말 뜻 보기 ›</button></p>';

  const inKakao = /KAKAOTALK/i.test(navigator.userAgent);
  let noKakao = OH.store.get('카톡안내_그만', false) === true;
  const kakaoBox = () => `<div class="hp-kk" role="note"><span>카톡 안에서 연 화면입니다. 여기서는 파일 저장이 안 될 수 있고, 여기에 적은 기록은 크롬·사파리에서 안 보입니다.</span><div><a class="btn" href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}">${/iPhone|iPad|iPod/.test(navigator.userAgent) ? '사파리로' : '크롬으로'} 열기</a><button type="button" data-b="help.nokakao">다시 안 보기</button></div></div>`;
  function kakao() {
    if (!inKakao || noKakao) return;
    const L = document.getElementById('list');
    if (['bank', 'my'].includes(OH.S.tab) && !L.querySelector('.hp-kk')) L.insertAdjacentHTML('afterbegin', kakaoBox());
  }

  const toasts = () => document.querySelectorAll('body>[role=status]');
  document.addEventListener('click', () => toasts().forEach(e => e.remove()), true);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.getAttribute('role') === 'status') setTimeout(() => n.remove(), 2500); }))).observe(document.body, { childList: true });
  let toWords = false, lastTab = null;
  function after() {
    kakao();
    const L = document.getElementById('list'), d = document.getElementById('detail'), tab = OH.S.tab;
    document.querySelectorAll('.obody').forEach(mark); if (tab === 'sat') L.querySelectorAll('.sat-box').forEach(mark);
    key();
    if (['today', 'cal', 'pubs', 'sat', 'over', 'live', 'bank'].includes(tab) && !L.querySelector('.hp-link,.hp-terms,a[href="/guide/"]')) { const f = document.getElementById('foot19'); if (f) f.insertAdjacentHTML('beforebegin', LINK); }
    if (shown() && d && !d.querySelector('.hp-link')) d.insertAdjacentHTML('beforeend', LINK);
    if (lastTab !== null && lastTab !== tab && !document.querySelector('.sat-on')) L.scrollTop = 0;
    lastTab = tab;
    if (toWords && tab === 'first') { const e = document.getElementById('hp_words'); if (e) e.scrollIntoView({ block: 'start' }); }
    toWords = false;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#nav [data-tab]'); if (b && OH.ON('help')) document.getElementById('list').scrollTop = 0; }, true);
  OH.markWords = mark;
  const css = document.createElement('style');
  css.textContent = `.hp ul,.hp ol{margin:6px 0 0;padding-left:20px;font-size:15px;line-height:1.5} .hp li+li{margin-top:3px}
.hp-card{display:flex;gap:6px;margin:0 2px 10px}.hp-card button{min-height:44px;font-size:14px}.hp-card button:first-child{flex:1;text-align:left;min-width:0}.hp-card button:first-child{word-break:keep-all}@media (max-width:359px){.hp-card button{font-size:12.5px;padding:0 7px}}.hp-card .hp-x{flex:none;padding:0 10px;font-weight:600}
.hp-terms .chips{flex-wrap:wrap;overflow:visible;margin:0;padding:0} .hp-terms .chips button{min-height:44px;min-width:44px;font-size:14px}
.hp-mean p{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:var(--r);font-size:15px;line-height:1.45;overflow-wrap:anywhere}`;
  css.textContent += `.hp-kk{margin:8px 0;padding:8px 10px;border:2px solid #F0A53A;background:#FFF3CF;color:#141414;font-size:14px;line-height:1.45;word-break:keep-all}.hp-kk div{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.hp-kk .btn,.hp-kk button{min-height:44px;font-size:14px;padding:0 10px;color:#141414;background:#fff;border:1px solid #141414;display:inline-flex;align-items:center}`;
  css.textContent += `button.hp-w.hp-w.hp-w{all:unset;cursor:pointer;position:relative;text-decoration:underline dotted 2px;text-underline-offset:3px;text-decoration-color:#B5700A;-webkit-tap-highlight-color:rgba(240,165,58,.35)}
button.hp-w.hp-w.hp-w::after{content:"";position:absolute;inset:-4px -5px} button.hp-w.hp-w.hp-w:focus-visible{outline:2px solid currentColor;outline-offset:2px} button.hp-w.hp-w.hp-w[aria-expanded=true]{background:#F0A53A;color:#141414}
.hp-say{margin:5px 0 7px;padding:7px 10px;background:#FFF3CF;color:#141414;border-left:4px solid #F0A53A;font-size:14px;line-height:1.45;font-weight:500;word-break:keep-all;text-indent:0}
.hp-link{margin:16px 0 0;text-align:center}.hp-link button,.hp-link .btn{min-height:44px;font-size:14px;padding:0 14px}
.hp-key{margin:0 0 9px;font-size:13.5px;line-height:1.75;color:var(--dim);word-break:keep-all}.hp-key b{color:var(--ink)}.hp-key2{display:inline-block;margin-left:8px}@media (max-width:599px){.hp-key2{display:block;margin:0}}`;
  document.head.appendChild(css);

  OH.reg('help', {
    tab: { id: 'first', label: '처음 오신 분 · 말 뜻', view, solo: true },
    slots: { terms, firstCard, firstTop }, after, mark,
    act(a, d, bt) {
      if (a === 'term') {
        const box = bt.closest('.hp-terms'), i = +d.i;
        if (!box || !TERMS[i]) return false;
        const w = box.dataset.where, next = opened[w] === i ? null : i;
        opened[w] = next;
        box.querySelectorAll('[data-b="help.term"]').forEach(b => { const on = +b.dataset.i === next; b.classList.toggle('on', on); b.setAttribute('aria-expanded', on); });
        box.querySelector('.hp-mean').innerHTML = next == null ? '' : `<p>${line(next)}</p>`;
        return false;
      }
      if (a === 'word') { word(bt); return false; }
      if (a === 'nokakao') { noKakao = true; OH.store.set('카톡안내_그만', true); document.querySelectorAll('.hp-kk').forEach(e => e.remove()); return false; }
      if (a === 'words') { OH.S.tab = 'first'; OH.S.pub = null; toWords = true; }
      else if (a === 'go') { OH.S.tab = 'first'; OH.S.pub = null; }
      else if (a === 'hide') { hidden = true; OH.store.set('처음카드_그만', true); }
    },
  });
})();
