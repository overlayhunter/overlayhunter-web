


(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc;

  const marks = () => OH.store.arr('퀴즈점수').filter(x => /^\d{4}-\d\d-\d\d$/.test(x.날짜) && x.점 >= 0 && x.점 <= 100 && Number.isFinite(x.때)).slice(-50);
  const mine = { key: '퀴즈', label: '푼 퀴즈', unit: '문제', tab: 'quiz', keys: ['quiz', '퀴즈점수', '퀴즈판'], count: () => Object.keys(OH.store.obj('quiz')).length, peek: v => { const have = OH.store.obj('quiz'); return Object.keys(v && v.답 && typeof v.답 === 'object' ? v.답 : {}).filter(n => /^\d{1,5}$/.test(n) && !(n in have)).length; }, give: () => ({ 답: OH.store.obj('quiz'), 점수: marks() }),
    take(v) {
      const have = OH.store.obj('quiz'), o = v && v.답 && typeof v.답 === 'object' ? v.답 : {}, add = Object.keys(o).filter(n => /^\d{1,5}$/.test(n) && Number.isInteger(o[n]) && o[n] > 0 && o[n] < 10 && !(n in have));
      const old = marks(), seen = new Set(old.map(x => x.때)), more = (v && Array.isArray(v.점수) ? v.점수 : []).filter(x => x && Number.isFinite(x.때) && !seen.has(x.때)).map(x => ({ 날짜: String(x.날짜), 점: +x.점, 때: x.때 }));
      add.forEach(n => { have[n] = o[n]; });
      return OH.store.set('quiz', have) && OH.store.set('퀴즈점수', old.concat(more).sort((a, b) => a.때 - b.때).slice(-50)) ? add.length : -1;
    } };
  if (window.OHQUIZ) return start();

  let keep = null, fail = false;
  const load = f => { fail = false; OH.need('quiz_data.js').then(() => { if (!start.did) start(); if (!OH.BLOCKS.quiz.test) throw 0; if (keep) { OH.BLOCKS.quiz.restore(keep); keep = null; } if (f) f(); OH.render(); }, () => { fail = true; if (OH.S.tab === 'quiz') OH.render(); }); };
  OH.reg('quiz', {
    tab: { id: 'quiz', label: '퀴즈', solo: true, view: () => { if (!fail) load(); return fail ? '<div class="st dim">퀴즈를 불러오지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.<br><button data-b="quiz.retry" style="margin-top:12px">다시 불러오기</button></div>' : '<div class="st dim" role="status">퀴즈 불러오는 중…</div>'; } },
    act(a, d, el) { load(a === 'retry' ? null : () => OH.BLOCKS.quiz.act(a, d, el)); return false; },
    keep: mine, snap: () => keep, restore: x => { keep = x; }, quick: () => [{ b: 'quiz.open', id: '', label: '오늘의 퀴즈' }]
  });
  const atHash = () => { if (start.did || !/^#q(=\d+)?$/.test(location.hash)) return false; OH.S.tab = 'quiz'; OH.S.pub = null; return true; };
  atHash();
  window.addEventListener('hashchange', () => { if (OH.ON('quiz') && atHash()) OH.render(); });
  function start() {
  start.did = true; const D = window.OHQUIZ;
  if (!D || !D.문제 || !D.문제.length) return;
  const Q = D.문제, SET = 5, by = n => Q.find(q => q.n === n);
  const G = { '최선': ['🟩', 100, 'g1'], '보통': ['🟦', 80, 'g2'], '아쉬움': ['🟨', 50, 'g3'], '실수': ['🟧', 20, 'g4'], '큰 실수': ['🟥', 0, 'g5'] };
  const TIER = [[90, '🏆 오버레이 사냥꾼'], [70, '🎯 명사수'], [45, '🏹 추적꾼'], [0, '🌱 새내기']];
  const st = { v: 'home', n: null, set: null, i: 0, note: '', open: {} };
  const WAY = ['플랍 씨벳할까', '플랍 작은 벳 받음', '플랍 큰 벳 받음', '턴 먼저 칠까', '턴 두 번째 벳할까', '턴 큰 벳 뒤 또 칠까', '턴 두 번째 벳 받음', '리버 얇은 벳할까', '리버 세 번째 벳할까', '리버 벳 받음'];
  const way = q => q.길.replace(/\(.*\)$/, ''), no = q => Q.indexOf(q) + 1,
  FEW = Q.length <= 20;
  const PV = () => OH.ON('play') && window.OHPLAYVIEW;
  let top = false, told = false;
  const mem = {};
  let blocked = false;
  const log = () => { const l = Object.assign({}, OH.store.obj('quiz'), mem), o = {}; for (const q of Q) if (q.선택[l[q.n] - 1]) o[q.n] = l[q.n]; return o; };
  const gr = (n, a) => by(n).선택[a - 1].등급;
  const day = () => Math.round((Date.parse(OH.TODAY + 'T00:00:00Z') - Date.parse(D.시작 + 'T00:00:00Z')) / 864e5);
  const todayQ = () => Q[((day() % Q.length) + Q.length) % Q.length];
  const pickSet = () => { const s = Q.indexOf(todayQ()), l = log(), r = Q.slice(s).concat(Q.slice(0, s)); return r.filter(q => !(q.n in l)).concat(r.filter(q => q.n in l)).slice(0, SET).map(q => q.n); };
  const cards = (a, z) => a.map(c => D.카드[c + '|' + z]).join('');
  const txt = a => a.map(c => c[0].replace('T', '10') + { s: '♠', h: '♥', d: '♦', c: '♣' }[c[1]]).join(' ');
  const mark = i => '①②③④⑤'[i];
  const shut = () => blocked ? '<div class="band" role="alert" id="qz_block">⚠ 지금 여신 창에서는 저장이 안 됩니다. 화면을 닫으면 푼 기록이 사라집니다.</div>' : '';

  const gap = q => Math.min(...q.선택.filter((s, k) => k + 1 !== q.정답).map(s => +s.손해 || 0));
  const first = () => Q.filter(q => q.길.startsWith('플랍')).concat(Q).slice().sort((a, b) => (b.길.startsWith('플랍') - a.길.startsWith('플랍')) || gap(b) - gap(a))[0];
  const WORDS = [['블라인드 · 앤티', '판이 시작될 때 미리 내는 칩'], ['스택 · BB', '내 앞의 칩. BB는 큰 블라인드 1개만큼'], ['팟', '이번 판에 모인 칩'], ['플랍 · 턴 · 리버', '바닥에 깔리는 카드 3장 · 4번째 · 5번째'],
    ['체크 · 벳', '칩을 안 걸고 넘기기 · 먼저 걸기'], ['콜 · 레이즈 · 폴드', '따라가기 · 더 올리기 · 접기'], ['3벳 · 씨벳', '올린 것을 다시 올리기 · 앞에서 올린 사람이 이어서 걸기'], ['BTN · SB · BB', '딜러 자리 · 작은 블라인드 · 큰 블라인드 자리'], ['EV · 솔버 · 칩EV', '평균으로 얻는 값 · 계산 프로그램 · 상금이 아니라 칩만 놓고 센 값'], ['레인지', '그 사람이 가졌을 만한 패 묶음']];
  const words = () => `<details class="qz-words"><summary>말 뜻 보기</summary><dl>${WORDS.map(w => `<dt>${w[0]}</dt><dd>${w[1]}</dd>`).join('')}</dl></details>`;
  const note = () => st.note ? `<div class="sub" role="status">${esc(st.note)}</div>` : '';
  const gs = () => st.set.ids.map((n, k) => gr(n, st.set.ans[k]));
  const score = () => Math.round(gs().reduce((a, g) => a + G[g][1], 0) / st.set.ids.length);
  const tier = () => TIER.find(t => score() >= t[0])[1];
  const blocks = () => gs().map(g => G[g][0]).join('');

  function record(l) {
    const ks = Object.keys(l); if (!ks.length) return '';
    return `<h2>내 기록 · ${ks.length}문제</h2><div class="row qz-rec">${Object.keys(G).map(g => `<span class="tag">${G[g][0]} ${g} ${ks.filter(n => gr(+n, l[n]) === g).length}</span>`).join('')}</div>`;
  }
  const item = (q, l) => `<button class="qz-item" data-b="quiz.open" data-id="${q.n}"><b>#${no(q)}</b><span>${esc(q.제목)}<small>${esc(q.자리)} · ${esc(txt(q.패))} · ${esc(q.길)}</small></span><i>${q.n in l ? G[gr(q.n, l[q.n])][0] : '›'}</i></button>`;
  function list(l) {
    if (FEW) return `<div class="grid">${Q.map(q => item(q, l)).join('')}</div>`;
    const ks = WAY.concat([...new Set(Q.map(way))].filter(w => !WAY.includes(w)));
    return ks.map((w, k) => { const r = Q.filter(q => way(q) === w), on = !!st.open[w]; return !r.length ? '' : `<button class="qz-fold" data-b="quiz.fold" data-id="${k}" data-way="${esc(w)}" aria-expanded="${on}"><span>${esc(w)}</span><small>${r.filter(q => q.n in l).length}/${r.length} 풀었음</small><i>${on ? '▴' : '▾'}</i></button>${on ? `<div class="grid qz-in">${r.map(q => item(q, l)).join('')}</div>` : ''}`; }).join('');
  }
  function home() {
    const t = todayQ(), l = log();
    return `<h1>홀덤 퀴즈</h1><div class="sub" style="margin-bottom:12px">가입 없이 바로 쳐 볼 수 있습니다.</div>${shut()}${Object.keys(l).length || !first() ? '' : `<button class="qz-wide main" style="margin:0 0 12px" data-b="quiz.open" data-id="${first().n}">처음이면 이 문제부터 ›</button>`}${PV() ? PV().card() + '<h2>한 장면만 짧게 풀기</h2>' : ''}
      <div class="card big"><div class="name">오늘의 문제 <span class="tag pin">#${no(t)}</span></div><div class="qz-cards">${cards(t.패, 'L')}</div>
        <div class="st">${esc(t.제목)}</div><button class="main" data-b="quiz.open" data-id="${t.n}">${t.n in l ? '다시 보기' : '풀어 보기'}</button></div>
      <button class="qz-wide" data-b="quiz.set">🎯 5문제로 내 실력 보기${marks().length ? ` <small>지난번 ${marks().slice(-1)[0].점}점</small>` : ''}</button>
      ${record(l)}
      <h2>전체 문제 · ${Q.length}개</h2>${list(l)}`;
  }
  function result(q, my) {
    const s = q.선택[my - 1], g = s.등급, best = q.선택[q.정답 - 1];
    return `<div class="card big qz-res" role="status"><div class="name" tabindex="-1">${G[g][0]} ${g}${my === q.정답 ? ' — 가장 좋은 선택입니다' : ''}</div>
      ${my === q.정답 ? '' : `<div class="st"><b>가장 좋은 선택: ${esc(best.글)}</b></div>`}
      <ul>${q.이유.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <details class="qz-more"><summary>숫자 자세히 보기</summary>${my === q.정답 ? '' : `<div class="sub">내 선택은 평균 ${s.BB}BB 덜 법니다(팟의 ${Math.round(s.손해)}%).</div>`}
      <div class="row qz-num"><span class="tag">내 패 ${esc(q.족보)}</span><span class="tag">승률 ${q.승률}</span>${q.필요 ? `<span class="tag">콜에 필요한 승률 ${q.필요}</span>` : ''}</div></details>
      <div class="sub">계산 프로그램으로 낸 참고 답입니다. 상대와 대회 상황에 따라 달라집니다.</div>
      ${st.set ? `<button class="main" data-b="quiz.next">${st.i + 1 < st.set.ids.length ? '다음 문제' : '결과 보기'}</button>` : `<button data-b="quiz.share">💬 카톡방에 이 문제 보내기</button><button class="main" data-b="quiz.after">다른 문제 풀기</button>`}
      ${note()}</div>`;
  }
  function one() {
    const q = by(st.n), my = st.set ? st.set.ans[st.i] : log()[q.n], open = my !== undefined;
    return `<div class="sticky row"><button class="sm" data-b="quiz.home" aria-label="뒤로">‹</button><h1 style="margin:0;flex:1">${st.set ? `실력 보기 ${st.i + 1}/${st.set.ids.length}` : `문제 #${no(q)}`}</h1></div>
      <div class="name qz-t">${esc(q.제목)}</div>
      <div class="sub">블라인드 500/1,000 · 앤티 1,000 · 시작 스택 ${esc(q.스택)}</div>${shut()}${words()}
      <div class="qz-lab">내 패 · ${esc(q.자리)} <span class="sub">상대 ${esc(q.상대)}</span></div><div class="qz-cards">${cards(q.패, 'L')}</div>
      <div class="qz-lab">보드</div><div class="qz-cards">${cards(q.보드, 'S')}</div>
      <div class="qz-flow">${q.흐름.map(h => `<div><b>${h.거리}</b> ${h.보드.length ? esc(txt(h.보드)) : ''}${h.글.length ? `<div>${h.글.map(x => `<span${x.startsWith(q.자리 + ' ') ? ' class="me"' : ''}>${esc(x)}</span>`).join('')}</div>` : ''}</div>`).join('')}</div>
      <div class="row qz-num"><span class="tag pin">팟 ${esc(q.팟)}</span><span class="tag pin">내 남은 스택 ${esc(q.남은)}</span></div>
      <h2 class="qz-q">${esc(q.질문)}</h2>
      <div class="qz-ans">${q.선택.map((s, k) => { const n = k + 1; return `<button class="${open ? G[s.등급][2] + (n === my ? ' my' : '') : ''}" data-b="quiz.pick" data-id="${n}" ${open ? 'disabled' : ''}><span>${mark(k)} ${esc(s.글)}${open && n === my ? ' <small>내 선택</small>' : ''}</span>${open ? `<em>${G[s.등급][0]} ${s.등급}</em>` : ''}</button>`; }).join('')}</div>
      ${open ? result(q, my) : ''}`;
  }
  function review() {
    const miss = st.set.ids.map((n, k) => ({ q: by(n), my: st.set.ans[k] })).filter(x => gr(x.q.n, x.my) !== '최선');
    if (!miss.length) return '<div class="st" style="margin-top:12px">다섯 문제 모두 가장 좋은 선택을 골랐습니다.</div>';
    return `<h2>틀린 문제 다시 보기 · ${miss.length}개</h2>${miss.map(({ q, my }) => `<details class="card qz-rev"><summary>${G[gr(q.n, my)][0]} #${no(q)} ${esc(q.제목)}</summary>
      <div class="sub">내 패 ${esc(txt(q.패))} (${esc(q.자리)}) · 보드 ${esc(txt(q.보드))} · 팟 ${esc(q.팟)}</div><div class="st">${esc(q.질문)}</div>
      <div>내 답: ${esc(q.선택[my - 1].글)} <span class="sub">(${gr(q.n, my)})</span></div><div><b>맞는 답: ${esc(q.선택[q.정답 - 1].글)}</b></div>
      <ul>${q.이유.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}`;
  }
  function end() {
    return `<h1>5문제 결과</h1><div class="card big" style="text-align:center"><div class="qz-big">${score()}점</div>${st.was != null ? `<div class="sub" id="qz_was">지난번 ${st.was}점 → 이번 ${score()}점</div>` : ''}<div class="name" style="justify-content:center">${tier()}</div>
      <div style="font-size:26px;letter-spacing:4px">${blocks()}</div>
      <div class="sub">최선 100 · 보통 80 · 아쉬움 50 · 실수 20 · 큰 실수 0점의 평균입니다. 5문제라 재미로 봐 주세요.</div>
      <button class="main" data-b="quiz.share">💬 카톡방에 자랑하기</button>${OH.ON('club') ? '<button class="main" data-b="club.new" data-id="quiz">🏆 자랑 카드 만들기</button>' : ''}<button data-b="quiz.set">5문제 더 풀기</button><button data-b="quiz.home">문제 목록</button>${note()}</div>${review()}`;
  }
  function shareText() {
    if (st.v === 'end') return `[오사방 홀덤 퀴즈] 5문제 ${score()}점 ${tier()}\n${blocks()}`;
    const q = by(st.n); return `[오사방 홀덤 퀴즈 #${no(q)}] ${q.제목}\n내 패 ${txt(q.패)} (${q.자리}) · 보드 ${txt(q.보드)}\n팟 ${q.팟}\n${q.질문}`;
  }
  function go(n) { if (by(n)) { st.set = null; st.n = n; st.v = 'one'; } }
  function act(a, d) {
    st.note = '';
    if (PV()) PV().close();
    if (a === 'home') { st.v = 'home'; st.set = null; }
    else if (a === 'fold') { st.open[d.way] = !st.open[d.way]; }
    else if (a === 'open') { OH.S.tab = 'quiz'; OH.S.pub = null; go(+d.id || todayQ().n); }
    else if (a === 'set') { st.set = { ids: pickSet(), ans: [] }; st.i = 0; st.n = st.set.ids[0]; st.v = 'one'; }
    else if (a === 'pick') {
      const n = +d.id; if (!(st.n in log())) { const l = OH.store.obj('quiz'); l[st.n] = n; if (!OH.store.set('quiz', l)) { mem[st.n] = n; blocked = true; } }
      if (st.set) st.set.ans[st.i] = n;
      told = true;
    }
    else if (a === 'next') { if (st.i + 1 < st.set.ids.length) st.n = st.set.ids[++st.i]; else { st.v = 'end'; const m = marks(); st.was = m.length ? m[m.length - 1].점 : null; OH.store.set('퀴즈점수', m.concat({ 날짜: OH.TODAY, 점: score(), 때: Date.now() }).slice(-50)); } }
    else if (a === 'after') { const l = log(), k = Q.indexOf(by(st.n)), r = Q.slice(k + 1).concat(Q.slice(0, k)).find(q => !(q.n in l)); if (r) st.n = r.n; else st.v = 'home'; }
    else if (a === 'share') {
      const text = shareText(); let done = false;
      const say = x => { st.note = x; OH.render(); }, no = () => say('복사하지 못했습니다. 이 화면을 찍어서 보내 주세요.');
      const copy = () => { st.note = ''; try { if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => say('복사했습니다 — 카톡방에 붙여 넣으세요'), no); else setTimeout(no, 0); } catch (e) { setTimeout(no, 0); } };
      try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ text }).catch(e => { if (!e || e.name !== 'AbortError') copy(); }); done = true; } } catch (e) { }
      if (!done) copy();
    }
    if (a !== 'pick' && a !== 'share' && a !== 'fold') top = true;
  }
  function fromHash() { const m = /^#q(?:=(\d+))?$/.exec(location.hash); if (!m) return false; OH.S.tab = 'quiz'; OH.S.pub = null; st.v = 'home'; st.set = null; if (m[1]) go(+m[1]); top = true; return true; }
  const css = document.createElement('style');
  css.textContent = `.qz{max-width:720px;margin:0 auto}.qz .sticky{z-index:5}.qz-ans small{white-space:nowrap;font-size:12.5px}.qz-ans button{padding-left:12px;padding-right:12px}.qz-cards{isolation:isolate;display:flex;gap:5px;margin:6px 0 10px}.qz-lab{font-weight:700;margin-top:12px}.qz-wide{width:100%;margin-top:12px;min-height:56px;font-weight:700}
.qz-item{display:flex;align-items:center;justify-content:flex-start;text-align:left;gap:12px;min-height:64px}.qz-item span{flex:1;min-width:0}.qz-item small{display:block;color:var(--dim);font-size:12.5px}.qz-item i{font-style:normal}
.qz-fold{width:100%;display:flex;align-items:center;gap:10px;min-height:56px;margin-top:8px;text-align:left;font-weight:700}.qz-fold span{flex:1}.qz-fold small{color:var(--dim);font-weight:400;font-size:12.5px}.qz-fold i{font-style:normal}.qz-in{margin:8px 0 14px}
.qz summary{min-height:44px;line-height:44px;cursor:pointer;font-weight:700;color:var(--point)}.qz-words dl{margin:0 0 8px;font-size:14px}.qz-words dt{font-weight:700}.qz-words dd{margin:0 0 6px;color:var(--dim)}
.qz-t{font-size:19px;margin-top:8px}.qz-q{color:var(--ink);font-size:19px}.qz-rec,.qz-num{flex-wrap:wrap}.qz-num{margin:8px 0}
.qz-flow{display:flex;flex-direction:column;gap:8px;border-left:3px solid var(--line);padding-left:12px;margin:10px 0}.qz-flow>div>div{display:flex;flex-wrap:wrap;gap:2px 12px;color:var(--dim)}.qz-flow .me{color:var(--ink);font-weight:700}
.qz-ans{display:grid;gap:8px}.qz-ans button{min-height:56px;font-size:17px;font-weight:700;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:8px}.qz-ans button:disabled{opacity:1}.qz-ans em{font-style:normal;font-size:14px;white-space:nowrap}.qz-ans .g1{border-color:var(--ok);color:var(--ok)}.qz-ans .my{border-width:2px}.qz-ans .g4.my,.qz-ans .g5.my{border-color:var(--warn)}
.qz .qz-rev summary{line-height:1.45;padding:11px 0;color:inherit}.qz-rev ul{margin:4px 0 8px;padding-left:20px;line-height:1.6}.qz-res{margin-top:14px}.qz-res ul{margin:4px 0;padding-left:20px;line-height:1.6}.qz-big{font-size:52px;font-weight:800;color:var(--point)}`;
  document.head.appendChild(css);
  window.addEventListener('hashchange', () => { if (OH.ON('quiz') && fromHash()) OH.render(); });
  OH.reg('quiz', {
    keep: mine,
    tab: { id: 'quiz', label: '퀴즈', view: () => `<div class="qz">${PV() && PV().open() ? PV().view() : st.v === 'one' ? one() : st.v === 'end' ? end() : home()}</div>`, solo: true },
    act, after() {
      if (told) { told = false; setTimeout(() => { const h = document.querySelector('.qz-res .name'); if (!h) return; h.focus({ preventScroll: true });
        const e = document.getElementById('list'), r = h.closest('.qz-res'); if (!e || !r) return;
        const box = e.getBoundingClientRect(), gap = r.getBoundingClientRect().top - (box.top + box.height * .4);
        if (gap > 0) e.scrollBy({ top: gap, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 0); }
      if (top) { top = false; const e = document.getElementById('list'); if (e) e.scrollTop = 0; window.scrollTo(0, 0); } },
    snap: () => ({ v: st.set ? 'home' : st.v, n: st.n, open: Object.keys(st.open).filter(k => st.open[k]) }),
    restore(x) { st.set = null; st.open = {}; ((x && x.open) || []).forEach(k => { st.open[k] = true; }); st.v = x && x.v === 'one' && by(x.n) ? 'one' : 'home'; st.n = x ? x.n : null; },
    quick: () => [{ b: 'quiz.open', id: String(todayQ().n), label: '오늘의 퀴즈' }],
    test: { st, Q, shareText, todayQ, pickSet, log, score },
  });
  fromHash();
  }
})();
