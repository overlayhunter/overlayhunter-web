



(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc;


  const ROOMS = [


    { name: '오사방 2번 방', url: 'https://open.kakao.com/o/gTLk1Q3g' },
    { name: '오사방 1번 방(본방)', url: 'https://open.kakao.com/o/g1NOa3Sf' },
  ];

  let open = false, keep = false, applying = false, idx = 0;
  const stack = [];
  const box = document.createElement('div');
  box.id = 'oq'; box.innerHTML = '<div id="oq_panel" role="dialog" aria-label="빠른 이동" tabindex="-1"></div><button id="oq_btn" data-b="quick.toggle" aria-label="빠른 이동" aria-controls="oq_panel" aria-expanded="false">⚡</button>';
  const css = document.createElement('style');
  css.textContent = `#oq_btn{position:fixed;left:4px;bottom:6px;z-index:8;width:44px;min-height:44px;padding:0;border-radius:999px;background:var(--card2);border-color:var(--point);color:var(--point);font-size:19px}
body.oq-on #nav{padding-left:50px}   /* 단추는 메뉴 띠 안 자기 칸 — 글·입력 칸을 가리지 않음 */
#oq_panel{position:fixed;left:12px;bottom:64px;z-index:8;width:min(320px,calc(100vw - 24px));max-height:calc(100vh - 80px);overflow-y:auto;background:var(--card);border:1px solid var(--point);border-radius:var(--r);padding:12px;display:none;box-shadow:0 8px 24px rgba(0,0,0,.6)}
#oq_panel.on{display:block}
#oq_panel h3{font-size:12px;color:var(--faint);margin:12px 0 6px;font-weight:600}
.oq-4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.oq-4 button{padding:0;flex-direction:column;gap:0;font-size:12px;min-height:52px}.oq-4 button b{font-size:17px}
.oq-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}.oq-g button,.oq-g a{min-height:44px;font-size:14px;padding:0 6px;min-width:0}
.oq-g .dim{color:var(--faint);border-style:dashed}
@media (min-width:600px),(max-height:479px) and (orientation:landscape){#oq_btn{left:calc(var(--side,0px) + 14px);bottom:10px;width:48px;min-height:48px}body.oq-on #nav{padding-left:0}#oq_panel{left:calc(var(--side,0px) + 88px);bottom:12px;max-height:calc(100vh - 24px)}}`;
  document.head.prepend(css); document.body.appendChild(box);


  function snapNow() {
    const blocks = {};
    for (const k in OH.BLOCKS) { const b = OH.BLOCKS[k]; if (k !== 'quick' && OH.ON(k) && b.snap) { try { blocks[k] = b.snap(); } catch (e) { } } }
    return JSON.stringify({ tab: OH.S.tab, pub: OH.S.pub || null, blocks });
  }
  function apply(s) {
    const o = JSON.parse(s);
    OH.S.tab = o.tab; OH.S.pub = o.pub;
    for (const k in o.blocks) { const b = OH.BLOCKS[k]; if (b && OH.ON(k) && b.restore) { try { b.restore(o.blocks[k]); } catch (e) { } } }
    applying = true; open = false; OH.render();
  }

  function moveTo(n, s) { if (typeof s === 'string') stack[n] = s; if (!stack[n]) return; idx = n; apply(stack[idx]); }


  const pos = [], spot = () => { const l = document.getElementById('list'); pos[idx] = [scrollY, l ? l.scrollTop : 0]; };
  document.addEventListener('click', e => { if (e.isTrusted || !pos[idx]) spot(); }, true);
  function spotBack() { const at = pos[idx]; if (!at) return; const put = () => { scrollTo(0, at[0]); const l = document.getElementById('list'); if (l) l.scrollTop = at[1]; }; put(); requestAnimationFrame(put); }
  const WINS = '#ttp.pin,#ovp.on:not(.hv),#bp_view,#dk_tv,#oq_panel.on,#op_win.on,#ad_room';
  let skip = 0;
  const shutAll = () => { for (let i = 0; i < 3 && document.querySelector(WINS); i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); };
  function watch() {
    if (skip || !OH.ON('quick') || !history.state || typeof history.state.ohq !== 'number') return;
    const on = !!document.querySelector(WINS);
    if (on && !history.state.ov) hist('pushState', { ...history.state, ov: 1 }, location.href);
    else if (!on && history.state.ov) { skip++; hist('back'); }
  }
  document.addEventListener('click', () => setTimeout(watch, 0));
  document.addEventListener('touchend', () => setTimeout(watch, 60), { passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && e.isTrusted) setTimeout(watch, 0); });

  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !document.hidden && document.getElementById('dk_tv')) { shutAll(); setTimeout(watch, 0); } });
  window.addEventListener('popstate', e => {
    if (!OH.ON('quick') || !e.state || typeof e.state.ohq !== 'number') return;
    if (skip) { skip--; return; }
    if (document.querySelector(WINS)) { shutAll(); if (!e.state.ov) return; }
    const was = snapNow(), down = e.state.ohq < idx; spot();
    moveTo(e.state.ohq, e.state.s); spotBack();
    if (down && idx > 0 && snapNow() === was) hist('back');
  });
  const hist = (fn, st, url) => { try { fn === 'back' ? history.back() : history[fn](st, '', url); } catch (e) { } };

  function address() {
    const u = new URL(location.href), s = u.searchParams, S = OH.S, p = S.pub && OH.base.pubById[S.pub];
    ['tab', 'pub', 'day', 'cal', 'ev'].forEach(k => s.delete(k));
    if (S.tab !== 'today' || p) s.set('tab', S.tab);
    if (p) s.set('pub', p.코드 || p.id);
    if (S.tab === 'cal' && S.cal === 'month') s.set('cal', 'month');
    if (S.tab === 'cal' && S.day !== OH.TODAY) s.set('day', S.day);

    if ((/^#q(=|$)/.test(u.hash) && S.tab !== 'quiz') || (/^#deal=/.test(u.hash) && S.tab !== 'deal' && S.tab !== 'bank')) u.hash = '';
    return u.href;
  }

  window.addEventListener('hashchange', e => {
    if (OH.ON('quick') && history.state && typeof history.state.ohq === 'number') e.stopImmediatePropagation();
  }, true);


  function panel() {
    const BOSS = ['easy', 'shopin', 'adreq', 'owner'];
    const tabs = (OH.tabs || []).filter(t => !BOSS.includes(t.id)).map(t => ({ id: t.id, label: t.label }));
    const quick = [];
    for (const m of OH.MODULES) { const b = OH.BLOCKS[m.key]; if (m.key !== 'quick' && b && OH.ON(m.key) && b.quick) { try { quick.push(...b.quick()); } catch (e) { } } }
    return `<div class="oq-4"><button data-b="quick.back" ${idx > 0 ? '' : 'disabled'}><b>‹</b>뒤로</button><button data-b="quick.fwd" ${idx < stack.length - 1 ? '' : 'disabled'}><b>›</b>앞으로</button>
        <button data-b="quick.top"><b>▲</b>맨 위</button><button data-b="quick.bottom"><b>▼</b>맨 아래</button></div>
      <h3>메뉴</h3><div class="oq-g">${tabs.map(t => `<button data-b="quick.tab" data-id="${esc(t.id)}" class="${OH.S.tab === t.id ? 'on' : ''}">${esc(t.label)}</button>`).join('')}</div>
      ${quick.length ? `<h3>바로가기</h3><div class="oq-g">${quick.map(q => `<button data-b="${esc(q.b)}" data-id="${esc(q.id || '')}">${esc(q.label)}</button>`).join('')}</div>` : ''}
      <h3>오사방 카톡방 들어가기</h3><div class="oq-g">${ROOMS.filter(r => r.url).map(r => `<a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>`).join('')}</div>`;
  }
  function after() {
    const hide = !!(window.OHOFF && OHOFF('quickbtn')); box.style.display = hide ? 'none' : ''; document.body.classList.toggle('oq-on', !hide); if (hide) open = keep = false;
    const cur = snapNow(), url = address();
    const was = history.state;
    if (!stack.length) {
      idx = was && typeof was.ohq === 'number' ? was.ohq : 0; stack[idx] = cur; hist('replaceState', { ohq: idx, s: cur }, url);
    } else if (!applying && cur !== stack[idx]) { stack.splice(idx + 1); idx++; stack[idx] = cur; hist(was && !was.ov ? 'pushState' : 'replaceState', { ohq: idx, s: cur }, url); }
    else {
      stack[idx] = cur;
      if (url !== location.href || !was || was.s !== cur) hist('replaceState', was && was.ov ? { ohq: idx, s: cur, ov: 1 } : { ohq: idx, s: cur }, url);
    }
    applying = false;
    if (!keep) open = false; keep = false;
    const p = document.getElementById('oq_panel');
    show();
  }
  function show() {
    const p = document.getElementById('oq_panel'), b = document.getElementById('oq_btn');
    p.classList.toggle('on', open); p.innerHTML = open ? panel() : '';
    b.textContent = open ? '✕' : '⚡'; b.setAttribute('aria-expanded', open);
    if (open) p.focus();
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !open) return;
    open = false; show(); document.getElementById('oq_btn').focus();
  });
  function stop() { box.style.display = 'none'; open = false; document.body.classList.remove('oq-on'); }
  function scrollAll(top) {
    const behavior = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
    for (const id of ['list', 'detail']) { const e = document.getElementById(id); if (e && e.offsetParent) e.scrollTo({ top: top ? 0 : e.scrollHeight, behavior }); }
  }

  function leave(n) { const ov = history.state && history.state.ov; open = false; show(); if (n < 0) hist('go', ov ? -2 : -1); else { hist(ov ? 'replaceState' : 'pushState', { ohq: idx + 1, s: stack[idx + 1] }, location.href); moveTo(idx + 1); } }
  function act(a, d) {
    if (a === 'toggle') { open = !open; keep = true; return; }
    if (a === 'top' || a === 'bottom') {
      scrollAll(a === 'top'); open = false; show(); return false;
    }
    if (a === 'back') { if (idx > 0) leave(-1); return false; }
    if (a === 'fwd') { if (idx < stack.length - 1) leave(1); return false; }
    if (a === 'tab') { OH.S.tab = d.id; OH.S.pub = null; }
  }
  OH.reg('quick', { act, after, stop, test: { ROOMS, stack, idx: () => idx, isOpen: () => open } });
})();
