

(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc, CARD = window.OHCARD;
  const WANT = /[?&]tab=show(?=&|$)/.test(location.search);
  if (!window.OHQUIZ) { if (WANT && (OH.MODULES.find(m => m.key === 'show') || {}).on) OH.need('quiz_data.js').then(start, () => { }); return; }
  start();
  function start() {
  const D = window.OHQUIZ;
  if (!CARD || !D || !D.문제 || !D.문제.length) return;
  const Q = D.문제, COLOR = { '최선': 'g1', '보통': 'g2', '아쉬움': 'g3', '실수': 'g4', '큰 실수': 'g5' };
  const TITLE = '홀덤 퀴즈 방송 화면';
  let i = 0, step = 0, box = null, oldTitle = '';

  const $ = s => box.querySelector(s);
  const pic = c => `<span class="qs-c">${c[0] === 'T' ? CARD[c] : CARD[c[1]].replace('>@<', '>' + c[0] + '<')}</span>`;
  const txt = a => a.map(c => c[0].replace('T', '10') + { s: '♠', h: '♥', d: '♦', c: '♣' }[c[1]]).join(' ');

  function left(q) {
    return `<div class="qs-title">${esc(q.제목)}</div>
      <div class="qs-dim">블라인드 500/1,000 · 앤티 1,000 · 시작 스택 ${esc(q.스택)}</div>
      <div class="qs-hands"><div><div class="qs-lab">내 패 · <b>${esc(q.자리)}</b> <span class="qs-dim">상대 ${esc(q.상대)}</span></div><div class="qs-cards qs-hole">${q.패.map(pic).join('')}</div></div>
        <div><div class="qs-lab">보드</div><div class="qs-cards qs-board">${q.보드.map(pic).join('')}</div></div></div>
      <div class="qs-flow">${q.흐름.map(h => `<div><b>${esc(h.거리)}</b><span>${h.보드.length ? `<i>${esc(txt(h.보드))}</i>` : ''}${h.글.map(x => `<span${x.startsWith(q.자리 + ' ') ? ' class="qs-me"' : ''}>${esc(x)}</span>`).join('')}</span></div>`).join('')}</div>
      <div class="qs-pot"><span>팟 <b>${esc(q.팟)}</b></span><span>내 남은 스택 <b>${esc(q.남은)}</b></span></div>`;
  }
  function right(q) {
    return `<div class="qs-q">${esc(q.질문)}</div>
      <ol class="qs-ans">${q.선택.map((s, k) => `<li class="${step ? COLOR[s.등급] || '' : ''}"><b>${k + 1}</b><span>${esc(s.글)}</span>${step ? `<em>${esc(s.등급)}</em>` : ''}</li>`).join('')}</ol>
      ${step ? `<div class="qs-right" role="status">가장 좋은 선택: <b>${q.정답}번 ${esc(q.선택[q.정답 - 1].글)}</b></div>` : ''}
      ${step > 1 ? `<ul class="qs-why">${q.이유.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="qs-tags"><span>내 패 ${esc(q.족보)}</span><span>승률 ${esc(q.승률)}</span>${q.필요 ? `<span>콜에 필요한 승률 ${esc(q.필요)}</span>` : ''}</div>
        <div class="qs-dim qs-small">예상 레인지 · 솔버 기준(가정) · 칩EV. 상대와 대회 상황에 따라 달라집니다.</div>` : ''}`;
  }


  function fit() {
    if (!box) return;
    const w = box.clientWidth, h = box.clientHeight, wide = w >= 900 && w > h, body = $('.qs-body');
    box.classList.toggle('qs-wide', wide);
    let px = wide ? Math.min(w / 1920, h / 1080) * 33 : 16;
    const set = () => { box.style.fontSize = px + 'px'; box.style.setProperty('--qs-h', px * (wide ? 5.2 : 4.6) + 'px'); box.style.setProperty('--qs-b', px * (wide ? 4.2 : 3.6) + 'px'); };
    set();
    if (wide) for (let k = 0; k < 30 && px > 11 && (body.scrollHeight > body.clientHeight + 1 || body.scrollWidth > body.clientWidth + 1); k++) { px *= 0.97; set(); }
  }
  function draw(fresh) {
    const q = Q[i];
    $('.qs-no').textContent = `문제 #${i + 1} / ${Q.length}`;
    $('.qs-l').innerHTML = left(q);
    $('.qs-r').innerHTML = right(q);
    const nx = $('.qs-next');
    nx.textContent = ['정답 열기', '풀이 열기', '다음 문제'][step];
    nx.disabled = step === 2 && i === Q.length - 1;
    $('[data-b="show.prev"]').disabled = i === 0;
    fit();
    if (fresh) $('.qs-body').scrollTop = 0;
  }
  const move = (k) => { if (k < 0 || k >= Q.length) return; i = k; step = 0; $('.qs-note').textContent = ''; draw(true); };
  function next() { if (step < 2) { step++; draw(); } else move(i + 1); }
  function back() { if (step > 0) { step--; draw(); } else move(i - 1); }
  function jump() {
    const e = $('.qs-num'), k = Q.findIndex((q, x) => String(x + 1) === e.value.trim().replace(/^#/, ''));
    if (k < 0) { $('.qs-note').textContent = `1~${Q.length} 사이 번호를 넣어 주세요`; fit(); return; }
    e.value = ''; e.blur(); move(k);
  }
  function full() {
    try {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (p && p.catch) p.catch(() => { $('.qs-note').textContent = '전체 화면을 열지 못했습니다'; });
    } catch (e) { $('.qs-note').textContent = '전체 화면을 열지 못했습니다'; }
  }
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target && e.target.classList && e.target.classList.contains('qs-num')) { if (e.type === 'keydown' && e.key === 'Enter') { e.preventDefault(); jump(); } return; }
    const fwd = e.key === ' ' || e.key === 'ArrowRight';
    if (!fwd && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    if (e.type === 'keydown' && !e.repeat) (fwd ? next : back)();
  }
  const behind = on => { for (const e of document.body.children) if (e !== box && e.tagName !== 'SCRIPT') e.inert = on; };
  function open() {
    box = document.createElement('div'); box.className = 'qs-wrap'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TITLE);
    box.innerHTML = `<div class="qs-top"><b>오사방 홀덤 퀴즈</b><span class="qs-no"></span></div>
      <div class="qs-body"><div class="qs-l"></div><div class="qs-r"></div></div>
      <div class="qs-bar"><button type="button" data-b="show.prev">앞 문제</button><button type="button" data-b="show.next" class="qs-next"></button>
        <span class="qs-go"><input class="qs-num" type="text" inputmode="numeric" maxlength="4" placeholder="번호" aria-label="문제 번호"><button type="button" data-b="show.go">가기</button></span>
        ${document.documentElement.requestFullscreen ? '<button type="button" data-b="show.full">전체 화면</button>' : ''}<button type="button" data-b="show.exit">나가기</button><span class="qs-note" role="status"></span></div>`;
    document.body.appendChild(box);
    oldTitle = document.title; document.title = TITLE;
    behind(true);
    window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKey, true); window.addEventListener('resize', fit);
    draw(true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    $('.qs-next').focus();
  }
  function stop() {
    if (!box) return;
    window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKey, true); window.removeEventListener('resize', fit);
    behind(false); box.remove(); box = null; document.title = oldTitle;
  }
  function exit() {
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
    stop();
    try { const u = new URL(location.href); u.searchParams.delete('tab'); history.replaceState(history.state, '', u.href); } catch (e) { }
  }
  function act(a) {
    if (!box) return false;
    if (a === 'next') next(); else if (a === 'prev') move(i - 1); else if (a === 'go') jump(); else if (a === 'full') full(); else if (a === 'exit') exit();
    return false;
  }

  const css = document.createElement('style');
  css.textContent = `.qs-wrap{position:fixed;inset:0;z-index:2147483000;background:#0e0f12;color:#f2f3f5;display:flex;flex-direction:column;font-size:16px;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere}
.qs-wrap *{box-sizing:border-box}
.qs-top{display:flex;justify-content:space-between;gap:1em;padding:.45em 1.2em;border-bottom:1px solid #2c303a;font-size:.85em;color:#9aa1ad}.qs-top b{color:#ffd23f}
.qs-body{flex:1;min-height:0;overflow:auto;padding:.8em 1em}
.qs-wide .qs-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.6em;align-items:start;padding:.8em 1.4em}
.qs-title{font-size:1.4em;font-weight:800;line-height:1.25}.qs-dim{color:#9aa1ad;font-weight:400}.qs-small{font-size:.65em;margin-top:.5em}
.qs-hands{display:flex;flex-wrap:wrap;gap:.6em 1.6em;margin:.5em 0}.qs-lab{font-weight:700;margin-bottom:.25em}
.qs-cards{display:flex;gap:.25em;isolation:isolate;line-height:1}.qs-c{display:inline-block}.qs-hole .qs-c{--h:var(--qs-h)}.qs-board .qs-c{--h:var(--qs-b)}.qs-board{min-height:var(--qs-h);align-items:flex-end}
.qs-flow{border-left:.15em solid #2c303a;padding-left:.7em;font-size:.9em}.qs-flow>div{display:flex;gap:.7em;margin:.25em 0}.qs-flow b{flex:none;min-width:4.6em}.qs-flow>div>span{display:flex;flex-wrap:wrap;gap:0 .9em;color:#b7bdc8}.qs-flow i{font-style:normal;color:#f2f3f5}.qs-flow .qs-me{color:#f2f3f5;font-weight:800}
.qs-pot{display:flex;flex-wrap:wrap;gap:.2em 1.4em;margin-top:.5em;color:#ffd23f}.qs-pot b{font-size:1.2em}
.qs-wrap:not(.qs-wide) .qs-board{min-height:0}
.qs-wrap:not(.qs-wide) .qs-r{margin-top:1em;border-top:1px solid #2c303a;padding-top:.8em}
.qs-q{font-size:1.3em;font-weight:800;line-height:1.3}
.qs-ans{list-style:none;margin:.6em 0;padding:0;display:grid;gap:.35em}.qs-ans li{display:flex;align-items:center;gap:.6em;border:.1em solid #2c303a;border-radius:.4em;background:#181a20;padding:.35em .6em;font-size:1.15em;font-weight:700}
.qs-ans li>b{color:#ffd23f}.qs-ans li>span{flex:1;min-width:0}.qs-ans em{font-style:normal;font-size:.75em;white-space:nowrap;color:#9aa1ad}
.qs-ans li.g1{border-color:#58d68d;background:#12351f}.qs-ans .g1 em{color:#58d68d}.qs-ans .g4 em,.qs-ans .g5 em{color:#ff7a59}
.qs-right{color:#58d68d;font-weight:700}
.qs-why{margin:.5em 0 .3em;padding-left:1.1em;line-height:1.4}.qs-why li{margin:.2em 0}
.qs-tags{display:flex;flex-wrap:wrap;gap:.3em;font-size:.8em}.qs-tags span{border:1px solid #2c303a;border-radius:1em;padding:.1em .7em}
.qs-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.4em;padding:.5em 1em;border-top:1px solid #2c303a}
.qs-wrap .qs-bar button,.qs-wrap .qs-num{font:inherit;font-size:max(14px,.8em);min-height:44px;margin:0;padding:.35em .8em;border:1px solid #2c303a;border-radius:.4em;background:#181a20;color:#f2f3f5;width:auto}
.qs-wrap .qs-bar button{cursor:pointer;font-weight:700}.qs-wrap .qs-bar button:disabled{opacity:.35;cursor:default}
.qs-wrap .qs-bar .qs-next{background:#ffd23f;border-color:#ffd23f;color:#111;min-width:8em}
.qs-go{display:flex;gap:.3em}.qs-wrap .qs-num{width:5em;font-size:16px}.qs-note{color:#ff7a59;font-size:.8em}`;

  OH.reg('show', { act, stop, test: { Q, state: () => ({ i, step, open: !!box }) } });
  if (WANT && OH.ON('show')) { document.head.appendChild(css); open(); }
  }
})();
