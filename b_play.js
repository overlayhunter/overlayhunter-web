


(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc, CARD = window.OHCARD, D = window.OHPLAY;
  if (!CARD || !D || !D.판 || !D.판.length) return;
  const G = { '최선': ['🟩', 100], '보통': ['🟦', 80], '아쉬움': ['🟨', 50], '실수': ['🟧', 20], '큰 실수': ['🟥', 0] };
  const POS = ['UTG', 'UTG+1', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'], ST = ['프리플랍', '플랍', '턴', '리버'], NEED = [0, 3, 4, 5];
  const bb = x => +(x / 10).toFixed(1) + 'BB', suit = { s: '♠', h: '♥', d: '♦', c: '♣' };
  const txt = a => a.map(c => c[0].replace('T', '10') + suit[c[1]]).join(' ');
  const pic = (c, h) => `<span class="hc" style="--h:${h}px">${c ? c[0] === 'T' ? CARD[c] : CARD[c[1]].replace('>@<', '>' + c[0] + '<') : CARD['?']}</span>`;
  const isCard = x => /^[2-9TJQKA][shdc]$/.test(x);
  let on = false, H = null, pre = 0, line = [], picks = [], phase = 'intro', timer = 0, top = false, stop = false, seek = false;
  const wrong = g => g !== '최선' && g !== '보통';

  const grade = p => p <= 1 ? '최선' : p <= 5 ? '보통' : p <= 12 ? '아쉬움' : p <= 25 ? '실수' : '큰 실수';


  function calc(ln) {
    const s = { stack: POS.map(() => H.시작), put: POS.map(() => 0), word: POS.map(() => ''), fold: POS.map(() => false), dead: H.앤티, street: 0, board: [], pot: 0, now: -1, last: '' };
    const pay = (i, to) => { s.stack[i] -= to - s.put[i]; s.put[i] = to; };
    pay(6, 5); pay(7, 10);
    H.프리.slice(0, pre).forEach(a => { const i = POS.indexOf(a.자리); if (a.폴드) { s.fold[i] = true; s.word[i] = '폴드'; } else { pay(i, a.까지); s.word[i] = a.글; } s.now = i; s.last = a.자리 + ' ' + (a.폴드 ? '폴드' : a.글); });
    let cur = Math.max(...s.put), who = 0, V = POS.indexOf(H.상대), M = POS.indexOf(H.자리), sw = 0;
    const sweep = () => { s.dead += s.put.reduce((a, b) => a + b, 0); s.put = s.put.map(() => 0); cur = 0; who = 0; [V, M].forEach(i => s.word[i] = ''); };
    if (ln.flop) { sweep(); s.street = 1; s.board = H.보드.slice(0, 3); s.last = '플랍 ' + txt(s.board); s.now = -1; }
    ln.acts.forEach(a => {
      if (isCard(a)) { sweep(); s.street++; s.board = H.보드.slice(0, NEED[s.street]); s.last = ST[s.street] + ' ' + txt([a]); s.now = -1; return; }
      const i = who ? M : V, n = +(/\((\d+)\)/.exec(a) || [])[1];
      if (a === 'Fold') { s.fold[i] = true; s.word[i] = '폴드'; }
      else if (a === 'Check') s.word[i] = '체크';
      else if (a === 'Call') { pay(i, cur); s.word[i] = '콜 ' + bb(cur); }
      else { s.word[i] = (a[0] === 'A' ? '올인 ' : cur ? '레이즈 ' : '벳 ') + bb(n); pay(i, n); cur = n; }
      s.now = i; s.last = (i === M ? '나' : POS[i]) + ' ' + s.word[i]; who = 1 - who;
    });
    s.pot = s.dead + s.put.reduce((a, b) => a + b, 0); s.cur = cur; s.M = M; s.V = V; return s;
  }
  let flop = false;
  const cur = () => calc({ flop, acts: line });
  const node = () => H.나무[line.join('>')];
  const ask = () => pre < H.프리.length ? (H.프리[pre].고르기 ? { 프리: H.프리[pre] } : null) : flop ? (node() && node().나 ? { 마디: node() } : null) : null;

  function step() {
    clearTimeout(timer); if (phase !== 'play' || stop || ask()) return;
    let ms = 520;
    if (pre < H.프리.length) ms = H.프리[pre].폴드 ? 330 : 900;
    else if (!flop) ms = 1000; else { const n = node(); ms = n && n.상대 ? 1000 : 900; }
    timer = setTimeout(() => {
      if (!on || OH.S.tab !== 'quiz') return;
      if (pre < H.프리.length) pre++;
      else if (!flop) flop = true;
      else {
        const n = node();
        if (n && n.상대) line.push(n.상대);
        else if (n && n.카드) line.push(H.보드[line.filter(isCard).length + 3]);
        else {
          const k = line.filter(isCard).length;
          if (line[line.length - 1] === 'Fold' || k === 2) { phase = 'end'; top = true; } else line.push(H.보드[k + 3]);
        }
      }
      hold(); OH.render(); step();
    }, ms);
  }
  const nameOf = (a, s) => { const n = +(/\((\d+)\)/.exec(a) || [])[1]; return a === 'Fold' ? '폴드' : a === 'Check' ? '체크' : a === 'Call' ? '콜 ' + bb(s.cur - s.put[s.M]) : a[0] === 'A' ? '올인 ' + bb(n) : (s.cur ? '레이즈 ' : '벳 ') + bb(n); };
  const pctOf = (a, s) => { const n = +(/\((\d+)\)/.exec(a) || [])[1]; return n && !s.cur ? `팟의 ${Math.round(n / s.pot * 100)}%` : n ? `남은 스택 ${bb(s.stack[s.M] + s.put[s.M] - n)}` : a === 'Call' ? `팟 ${bb(s.pot)}에` : ''; };
  function options() {
    const q = ask(); if (!q || stop) return [];
    if (q.프리) return q.프리.고르기.map(c => ({ 글: c.글, 덧: c.덧 }));
    const s = cur(); return q.마디.액션.map(a => ({ 글: nameOf(a, s), 덧: pctOf(a, s) }));
  }
  function choose(k) {
    const q = ask(); if (!q) return; const s = cur();
    if (q.프리) {
      const c = q.프리.고르기[k]; if (!c) return; const best = q.프리.고르기.find(x => x.등급 === '최선');
      picks.push({ 거리: 0, 글: c.글, 최선: best.글, 등급: c.등급, 이유: c.이유, 프리: pre, 이어: c === best ? '' : `배우는 판이라 '${best.글}'로 이어서 쳤습니다.` }); pre++; stop = seek = wrong(c.등급);
    } else {
      const n = q.마디, a = n.액션[k]; if (!a) return; const top = Math.max(...n.EV), b = n.EV.indexOf(top), loss = top - n.EV[k];
      picks.push({ 거리: s.street, 글: nameOf(a, s), 최선: nameOf(n.액션[b], s), 등급: grade(loss / s.pot * 100), 손해: loss, 이유: why(n, k, b, s), 길: line.slice(), 상황: s.last,
        승률: n.승률, 표: n.액션.map((x, i) => ({ 글: nameOf(x, s), EV: n.EV[i], 나: i === k, 급: grade((top - n.EV[i]) / s.pot * 100) })) });
      line.push(a); stop = seek = wrong(picks[picks.length - 1].등급);
    }
  }
  function why(n, k, b, s) {
    const out = [], w = n.승률, call = s.cur - s.put[s.M], need = call > 0 ? Math.round(call / (s.pot + call) * 100) : 0, best = n.액션[b], mine = n.액션[k], P = x => Math.round(x * 100) + '%';
    const made = H.족보[s.street - 1];
    out.push(`내 패는 ${made}. 여기까지 온 상대의 예상 패들을 상대로 이길 확률은 ${P(w)}입니다.`);
    const riv = s.street === 3, near = (n.EV[b] - n.EV[k]) / s.pot < .01, can = n.액션.some(a => a[0] === 'R' || a[0] === 'A');
    if (need) out.push(`${bb(call)}를 내고 ${bb(s.pot)} 팟을 노리는 자리라, 끝까지 간다면 콜에 필요한 승률은 ${need}%입니다.`);
    if (k !== b && near) out.push(`'${nameOf(best, s)}'와 값이 거의 같습니다. 둘 다 좋은 선택입니다.`);
    else if (need) {
      if (best === 'Call') out.push(mine === 'Fold' ? '이길 확률이 충분한데 접으면, 이미 이기고 있던 팟까지 내줍니다.' : mine === 'Call' ? (riv ? '상대의 블러프와 약한 벳을 잡아내는 콜입니다.' : can ? '콜로 상대의 약한 패와 블러프를 살려 두는 쪽이 가장 좋습니다.' : '승률이 필요한 값을 넘으니 콜이 맞습니다.') : '올려 버리면 내가 이기는 패는 주로 접고, 나를 이긴 패가 남습니다. 콜이 더 법니다.');
      else if (best === 'Fold') out.push(mine === 'Fold' ? '콜하면 평균으로 칩을 잃는 자리라, 접는 쪽이 맞습니다.' : '계속 따라가면 평균으로 칩을 잃습니다. 아까워도 접는 자리입니다.');
      else out.push(mine === best ? '지금 올려서 받아 낼 칩이 더 큽니다.' : '여기서는 올려서 칩을 더 받아 내는 쪽이 낫습니다.');
    } else if (best === 'Check') out.push(mine === 'Check' ? '체크로 팟을 작게 두는 쪽이 더 법니다.' : '벳을 하면 나에게 진 패는 접고, 나를 이긴 패가 주로 따라옵니다. 체크가 더 법니다.');
    else out.push(mine === 'Check' ? (riv ? '체크하면 나보다 약한 패에게 칩을 더 받을 기회를 놓칩니다.' : '체크하면 나보다 약한 패에게 칩을 받을 기회를 놓치고, 상대는 공짜로 다음 카드를 봅니다.') : mine === best ? (riv ? '나보다 약한 패가 따라와 주는 벳입니다.' : '나보다 약한 패가 따라와 주고, 공짜 카드도 막는 벳입니다.') : `벳은 좋지만 크기가 아쉽습니다. ${nameOf(best, s)} 쪽이 더 법니다.`);
    return out;
  }

  const num = x => x >= 10000 ? +(x / 10000).toFixed(1) + '만' : Math.round(x).toLocaleString('ko-KR');

  const nums = p => p.표 ? `<details class="pnum"><summary>숫자 자세히 보기</summary><div class="sub">지금 이길 확률 <b>${Math.round(p.승률 * 100)}%</b> · 선택마다 평균으로 얻는 값(EV)</div>${p.표.map(o => `<div class="pnr${o.나 ? ' mine' : ''}"><span>${G[o.급][0]} ${esc(o.글)}${o.나 ? ' <small>내 선택</small>' : ''}</span><b>${o.EV > .5 ? '+' : ''}${bb(o.EV)}</b></div>`).join('')}</details>` : '';
  const cost = p => p.손해 > .5 ? `<div class="pcost"><div>이번 한 번에 평균 <b>-${bb(p.손해)}</b></div><details><summary>이런 자리를 거듭 만나면</summary><div class="pn3">${[[1000, '1,000번'], [10000, '1만 번'], [100000, '10만 번']].map(([n, t]) => `<span><small>${t}</small><b>-${num(p.손해 * n / 10)}BB</b></span>`).join('')}</div><div class="pok">'${esc(p.최선)}'로 고치면 그만큼 더 법니다.</div></details></div>` : '';
  function warn() {
    const p = picks[picks.length - 1];
    return `<div class="card big pdt pstop g${Object.keys(G).indexOf(p.등급)}" role="alert"><div class="name">${G[p.등급][0]} 잠깐 — ${p.등급}입니다</div>
      <div class="st">내 선택 <b>${esc(p.글)}</b> · 가장 좋은 선택 <b class="pok">${esc(p.최선)}</b></div>
      <ul>${p.이유.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${cost(p)}${nums(p)}${p.표 ? '' : '<div class="sub">프리플랍은 표준 레인지표 기준이라 손해 숫자는 계산하지 않습니다.</div>'}
      <div class="pgr"><button data-b="play.redo">↺ 다시</button><button class="main" data-b="play.next">${p.이어 ? `'${esc(p.최선)}'로 이어 가기` : '이대로 계속'} ›</button></div></div>`;
  }
  function table(s, end) {
    const showV = end && !s.fold[s.V] && !s.fold[s.M], hs = POS.map((p, i) => {
      const a = Math.PI / 2 + (i - s.M) * Math.PI / 4, me = i === s.M, live = !s.fold[i];
      const c = me ? H.패.map(x => pic(x, 58)).join('') : live ? (showV && i === s.V ? H.상대패.map(x => pic(x, 46)).join('') : pic('', 30) + pic('', 30)) : '';
      return `<div class="ps${me ? ' me' : ''}${s.now === i ? ' now' : ''}${live ? '' : ' out'}" style="left:${(50 + 40 * Math.cos(a)).toFixed(1)}%;top:${(50 + 37 * Math.sin(a)).toFixed(1)}%"><div class="pc">${c}</div><div class="pl"><b>${p}${me ? ' · 나' : ''}</b>${bb(s.stack[i])}</div><div class="pw">${s.word[i] || (s.put[i] && !s.street ? bb(s.put[i]) : '')}</div></div>`;
    }).join('');
    return `<div class="ptb"><div class="pfelt"></div>${hs}<div class="pmid"><div class="pbd">${s.board.map(c => pic(c, 60)).join('')}</div><b>팟 ${bb(s.pot)}</b></div></div>`;
  }
  const bar = s => `<div class="pst">${ST.map((x, i) => { const g = picks.filter(p => p.거리 === i); return `<span class="${i === s.street ? 'on' : i < s.street ? 'ok' : ''}">${x}${phase === 'end' ? ' ' + g.map(p => G[p.등급][0]).join('') : ''}</span>`; }).join('')}</div>`;
  function intro() {
    return `<div class="sticky row"><button class="sm" data-b="play.out">‹</button><h1 style="margin:0;flex:1">한 판 플레이</h1></div>
      <div class="card big pin1"><div class="sub">${esc(H.판이름)}</div><div class="pbig">${H.패.map(c => pic(c, 118)).join('')}</div>
      <div class="pf"><div><small>내 자리</small><b>${H.자리}</b></div><div><small>내 스택</small><b>${bb(H.시작)}</b></div><div><small>테이블</small><b>8명</b></div><div><small>블라인드</small><b>0.5 / 1BB</b></div></div>
      <div class="st">프리플랍부터 리버까지 직접 고르며 칩니다. 고르는 대로 상대도 다르게 나옵니다.</div>
      <button class="main pgo" data-b="play.go">▶ 시작</button></div>`;
  }
  function playing() {
    const s = cur(), o = options(), call = s.cur - s.put[s.M];
    return `<div class="sticky row"><button class="sm" data-b="play.out">‹</button>${bar(s)}</div>${table(s)}
      <div class="pcap" role="status">${stop ? '<b>여기서 멈춥니다</b>' : o.length ? `<b>내 차례입니다</b> <span>${esc(s.last)}</span>` : `<span>${esc(s.last || '카드를 받았습니다')}</span>`}</div>
      <div class="pinf"><span>팟 <b>${bb(s.pot)}</b></span><span>내 스택 <b>${bb(s.stack[s.M])}</b></span><span>콜 금액 <b>${call > 0 ? bb(call) : '없음'}</b></span></div>
      ${stop ? warn() : ''}<div class="pop${o.length > 4 ? ' p3' : ''}">${o.map((x, i) => `<button data-b="play.pick" data-k="${i}"><i>${'ABCDE'[i]}</i><span>${esc(x.글)}<small>${esc(x.덧 || '')}</small></span></button>`).join('')}</div>`;
  }
  const score = () => Math.round(picks.reduce((a, p) => a + G[p.등급][1], 0) / picks.length);
  function report() {
    const s = cur(), f = s.fold[s.M], vf = s.fold[s.V], won = vf || !f && H.내가이김, sc = score(), ord = Object.keys(G), bad = picks.slice().sort((a, b) => ord.indexOf(b.등급) - ord.indexOf(a.등급) || (b.손해 || 0) - (a.손해 || 0))[0], lose = picks.reduce((a, p) => a + (p.손해 || 0), 0), good = picks.filter(p => p.등급 === '최선').length;
    return `<div class="sticky row"><button class="sm" data-b="play.out">‹</button>${bar(s)}</div>${table(s, true)}
      <div class="pcap"><b>${f ? '내가 접어서 끝났습니다' : vf ? '상대가 접어서 내가 팟을 가져갔습니다' : won ? `쇼다운 승리 — 상대는 ${txt(H.상대패)}` : `쇼다운 패배 — 상대는 ${txt(H.상대패)}`}</b></div>
      <div class="card big prs"><div class="psc"><b>${sc}</b>점</div><div><div class="name">${good}번은 최선, 고른 자리는 모두 ${picks.length}곳</div>
        <div class="st">${G[bad.등급][1] >= 80 ? '크게 놓친 곳이 없습니다. 이 판은 자신 있게 쳐도 됩니다.' : `가장 아쉬운 곳은 <b>${ST[bad.거리]}</b> — '${esc(bad.글)}'보다 '${esc(bad.최선)}'이 나았습니다.`}</div>
        <div class="sub">플랍부터 놓친 칩은 평균 ${bb(lose)} · ${won ? '이겼어도 놓친 곳은 따로 봅니다' : f ? '접은 것도 하나의 선택입니다' : '졌어도 잘 친 자리는 잘 친 것입니다'}</div></div></div>
      ${picks.map((p, i) => `<div class="card big pdt g${ord.indexOf(p.등급)}"><div class="row"><span class="tag">${ST[p.거리]}</span><b style="flex:1">${G[p.등급][0]} ${p.등급}</b>${p.길 ? `<button class="sm" data-b="play.back" data-k="${i}">여기부터 다시</button>` : ''}</div>
        <div class="st">${p.상황 ? esc(p.상황) + ' → ' : ''}내 선택 <b>${esc(p.글)}</b>${p.글 === p.최선 ? '' : ` · 가장 좋은 선택 <b class="pok">${esc(p.최선)}</b>`}${p.손해 > .5 ? ` <span class="sub">평균 ${bb(p.손해)} 손해</span>` : ''}</div>
        <ul>${p.이유.map(x => `<li>${esc(x)}</li>`).join('')}${p.이어 ? `<li>${esc(p.이어)}</li>` : ''}</ul>${wrong(p.등급) ? cost(p) : ''}${nums(p)}</div>`).join('')}
      <div class="sub" style="margin:10px 0">플랍부터는 우리 솔버 계산(예상 레인지 · 칩EV), 프리플랍은 표준 레인지표 기준입니다. 상대와 대회 상황에 따라 답이 달라집니다.</div>
      <button class="main pgo" data-b="play.go">↻ 처음부터 다시 치기</button><button class="qz-wide" data-b="play.out">퀴즈 목록으로</button>`;
  }

  const SAVE = '퀴즈판';
  const hold = () => { if (H && phase !== 'intro') OH.store.set(SAVE, { 판: H.판이름, pre, flop, line, picks, phase, stop }); };
  (function () {
    const o = OH.store.get(SAVE, null), h = o && D.판.find(x => x.판이름 === o.판); if (!h) return;
    try {
      if (!(o.pre >= 0 && o.pre <= h.프리.length) || !Array.isArray(o.line) || !Array.isArray(o.picks) || !o.picks.every(p => p && G[p.등급] && Array.isArray(p.이유)) || !['play', 'end'].includes(o.phase) || o.phase === 'end' && !o.picks.length) return;
      H = h; pre = o.pre; flop = !!o.flop; line = o.line.map(String); picks = o.picks; phase = o.phase; stop = !!o.stop && picks.length > 0; calc({ flop, acts: line });
    } catch (e) { H = null; phase = 'intro'; }
  })();
  const going = h => H === h && phase !== 'intro';
  function act(a, d) {
    if (a === 'open') { clearTimeout(timer); on = true; top = true; OH.S.tab = 'quiz'; OH.S.pub = null; if (!going(D.판[+d.k || 0])) { stop = false; H = D.판[+d.k || 0]; phase = 'intro'; } }
    else if (a === 'fresh') { clearTimeout(timer); on = true; top = true; stop = false; H = D.판[+d.k || 0]; phase = 'intro'; OH.store.del(SAVE); }
    else if (a === 'go') { if (!H) return; pre = 0; flop = false; line = []; picks = []; phase = 'play'; stop = false; top = true; }
    else if (a === 'pick') { if (!stop) choose(+d.k); }
    else if (a === 'next') stop = false;
    else if (a === 'redo') { const p = picks.pop(); if (!p) return; stop = false; if (p.길) line = p.길.slice(); else pre = p.프리; }
    else if (a === 'back') { const p = picks[+d.k]; if (!p || !p.길) return; line = p.길.slice(); picks = picks.slice(0, +d.k); stop = false; phase = 'play'; top = true; }
    else if (a === 'out') { clearTimeout(timer); on = false; top = true; }
    hold(); if (phase === 'play') step();
  }
  const css = document.createElement('style');
  css.textContent = `.hc{display:inline-block;line-height:0;isolation:isolate;text-align:left}.ptb{position:relative;height:400px;margin:4px 0}.pfelt{position:absolute;inset:13% 9% 15%;border-radius:200px;background:radial-gradient(#2b5a45,#173428);border:7px solid #0c0c0b;box-shadow:0 0 0 2px var(--line)}
.ps{position:absolute;transform:translate(-50%,-50%);width:104px;text-align:center;font-size:13px;line-height:1.25;transition:opacity .3s}.ps .pc{display:flex;justify-content:center;gap:2px;margin-bottom:2px;min-height:30px;align-items:flex-end}.ps .pl{background:var(--card2);border:2px solid var(--line);border-radius:10px;padding:3px}.ps .pl b{display:block;font-size:14px}.ps.now .pl{border-color:var(--point)}.ps.me .pl b{color:var(--point)}.ps.out{opacity:.35}.ps .pw{font-weight:800;font-size:15px;min-height:19px;white-space:nowrap;color:var(--point);text-shadow:0 1px 3px #000,0 0 3px #000}
.pmid{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);text-align:center;color:#fff}.pmid b{font-size:21px}.pbd{display:flex;gap:4px;justify-content:center;min-height:60px;margin-bottom:4px}.pbd .hc{animation:pin .35s both}@keyframes pin{from{transform:translateY(-14px)}}
.pst{display:flex;flex:1;gap:4px}.pst span{flex:1;text-align:center;padding:7px 0;border-radius:8px;background:var(--card2);color:var(--dim);font-size:14px;font-weight:700;white-space:nowrap}.pst .on{background:var(--point);color:var(--point-ink)}.pst .ok{color:var(--ink)}
.pcap{text-align:center;font-size:19px;min-height:32px}.pcap b{color:var(--point)}.pinf{display:flex;justify-content:center;gap:18px;color:var(--dim);margin:4px 0 10px;flex-wrap:wrap}.pinf b{color:var(--ink);font-size:17px}
.pop{display:grid;grid-template-columns:1fr 1fr;gap:10px;min-height:138px;align-content:start}.pop.p3{grid-template-columns:repeat(3,1fr)}.pop button{min-height:64px;justify-content:flex-start;gap:12px;font-size:19px;font-weight:800;text-align:left}.pop i{font-style:normal;background:var(--point);color:var(--point-ink);border-radius:8px;width:32px;height:32px;display:grid;place-items:center;flex:none}.pop small{display:block;color:var(--dim);font-size:13px;font-weight:400}
/* 내 차례 단추는 화면 아래에 붙여 둠 */.pop:not(:empty){position:sticky;bottom:-28px;z-index:6;background:var(--bg);border-top:1px solid var(--line);padding:8px 0;min-height:0}
.pbig{display:flex;gap:8px;justify-content:center;margin:12px 0}.pf{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;margin:12px 0}.pf small{display:block;font-size:13px;opacity:.7}.pf b{font-size:19px}.pgo{width:100%;min-height:62px;font-size:22px;margin-top:12px}
.prs{display:flex;gap:18px;align-items:center;margin-top:10px}.psc{white-space:nowrap}.psc b{font-size:54px}.pdt{margin-top:10px;border-left:8px solid #3aa76d}.pdt ul{margin:6px 0 0;padding-left:20px;line-height:1.6}.pdt.g1{border-left-color:#4a90d9}.pdt.g2{border-left-color:#e2b93b}.pdt.g3{border-left-color:#e8833a}.pdt.g4{border-left-color:#d64545}
.pnum summary,.pcost summary{min-height:44px;line-height:44px;cursor:pointer;color:var(--dim)}/* 멈춤 카드 */.pstop{margin:0 0 10px}.pstop ul,.pdt ul{margin:6px 0}.pcost{background:var(--card2);border-radius:10px;padding:10px;margin:8px 0;text-align:center}.pcost>div:first-child b{color:#ff6b5e;font-size:22px}.pn3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.pn3 small{display:block;color:var(--dim);font-size:12px}.pn3 b{font-size:17px}.pnum{margin:8px 0}.pnr{display:flex;justify-content:space-between;gap:10px;padding:5px 8px;border-radius:8px}.pnr.mine{background:var(--card2)}.pnr small{color:var(--point)}.pgr{display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:8px}.pgr button{min-height:56px;font-size:17px;font-weight:800}
@media(max-width:560px){.pop.p3{grid-template-columns:1fr 1fr}.ps{width:74px;font-size:12px}.ps .pl b{font-size:12.5px}.ps .pw{font-size:13px}.ptb{height:410px}.pbd .hc{--h:46px!important}.pst span{font-size:12.5px}.pop button{font-size:16px;padding:0 10px}.pf{grid-template-columns:1fr 1fr}.pinf{gap:10px}.pop{gap:6px}.pop button{min-height:52px}.pop.p3{grid-template-columns:repeat(3,1fr)}.pop.p3 i{display:none}.pop.p3 button{justify-content:center;text-align:center;font-size:15px;padding:2px 4px;line-height:1.25;min-width:0;word-break:keep-all}.pop.p3 small{font-size:11.5px}}
@media(max-width:560px) and (max-height:700px){.ptb{height:315px}.pbd .hc{--h:40px!important}}`;
  document.head.appendChild(css);
  window.OHPLAYVIEW = { open: () => on, on: () => on && phase === 'play' && !stop,     close: () => { on = false; clearTimeout(timer); }, view: () => phase === 'intro' ? intro() : phase === 'play' ? playing() : report(),
    card: () => D.판.map((h, k) => `<div class="card big"><div class="name">직접 쳐 보는 한&nbsp;판 <span class="tag pin">${esc(h.판이름)}</span></div><div class="qz-cards">${h.패.map(c => pic(c, 84)).join('')}</div><div class="st">${h.자리} · ${bb(h.시작)} — 프리플랍부터 리버까지 직접 고르고, 어디가 왜 문제였는지 봅니다.</div><button class="main pgo" data-b="play.open" data-k="${k}">${going(h) ? '▶ 이어서 치기' : '▶ 시작'}</button>${going(h) ? `<button class="qz-wide" data-b="play.fresh" data-k="${k}">처음부터 새로</button>` : ''}</div>`).join('') };

  const clear = () => { const e = document.getElementById('list'), me = document.querySelector('.pcap'), pop = document.querySelector('.pop:not(:empty)'); if (!e || !me || !pop || stop) return; const over = me.getBoundingClientRect().bottom - pop.getBoundingClientRect().top; if (over > 0) e.scrollTop += Math.ceil(over) + 4; };
  OH.reg('play', { act, snap: () => ({ on: on ? 1 : 0 }), restore: x => { const w = !!(x && x.on && H); if (w === on) return; on = w; clearTimeout(timer); top = true; if (on && phase === 'play') step(); }, after() { if (on && phase === 'play') setTimeout(clear, 0); if (top) { top = false; const e = document.getElementById('list'); if (e) e.scrollTop = 0; window.scrollTo(0, 0); } if (seek) { seek = false; const c = document.querySelector('.pstop'); if (c) c.scrollIntoView({ block: 'nearest' }); } } });
})();
