

(() => {
  const OH = window.OH, S = OH.S, base = new URL('hero/', document.currentScript.src).href, $ = q => document.querySelector(q);
  const css = document.createElement('style'); css.textContent = `
body.hero-on #list .hero-h{isolation:isolate;background:url("${base}still-wide.webp") 100% 0/1180px 110px no-repeat,linear-gradient(#1E88E5 41px,#0C2240 41px)}
.hero-bg{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:0;transition:opacity .35s}.hero-bg.on{opacity:1}.hero-bg canvas{display:block;width:100%;height:100%}
.hero-app{position:relative;overflow:hidden;border:1px solid #1E88E5;background:#1E88E5;aspect-ratio:2/1;max-width:560px;color:#fff}.hero-app img,.hero-app video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
body.hero-on #list .thead.hero-h::before,body.hero-on #list .thead.hero-h::after{display:none}
@media (max-width:599px){body.hero-on #list .hero-h{background:url("${base}still-phone.webp") 100% 0/600px 100px no-repeat,linear-gradient(#1E88E5 43px,#0C2240 43px)}}
@media (forced-colors:active){.hero-bg{display:none}}`;
  const FIRST = /^https?:/.test(location.protocol) && !(navigator.serviceWorker && navigator.serviceWorker.controller);
  const mq = q => matchMedia(q), calm = mq('(prefers-reduced-motion:reduce)');
  if ((OH.MODULES.find(m => m.key === 'hero') || {}).on) { const i = new Image(); i.fetchPriority = 'high'; i.src = base + (mq('(max-width:599px)').matches ? 'still-phone.webp' : 'still-wide.webp'); }

  function why() {
    const c = navigator.connection || {}, mem = navigator.deviceMemory, cpu = navigator.hardwareConcurrency || 4;
    if (calm.matches) return '움직임 줄이기'; if (c.saveData || mq('(prefers-reduced-data:reduce)').matches) return '데이터 절약';
    if (/(^|-)[23]g$/.test(c.effectiveType || '') || (FIRST ? !(c.downlink >= 5) : c.downlink && c.downlink < 1)) return '느린 통신';
    if (mem ? mem < 3 || cpu < 4 : cpu < 2) return '약한 폰'; if (mq('(forced-colors:active)').matches) return '고대비';
    try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return 'WebGL 없음'; const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); } catch (e) { return 'WebGL 없음'; }
    return '';
  }
  let on = false, box = null, cv = null, H = null, st = '전', raf = 0, t = 0, last = 0, seen = false, moved = 0, done = 0, wide = null, slow = 0, count = 0, wait = 0, lateOk = false, ob = null, vo = null;

  const rc = () => S.tab !== 'today' ? null : $('#list .thead');
  const mark = () => { const r = rc(); if (r) r.classList.add('hero-h'); return r; };
  const size = () => { const r = rc(); if (H && r) H.size(r.clientWidth, r.clientHeight); };
  function frame(now) {
    raf = 0; if (!on || !seen || document.hidden || !H) return;
    const gap = now - last; if (gap < 30) { raf = requestAnimationFrame(frame); return; }
    if (last && gap < 400) { t += gap / 1000; count++; if (gap > 70) slow++; if (count >= 15 && slow / count > .6) return kill('느려서 멈춤'); }
    last = now; const run = t < H.end; if (!run) { t = H.end; done = now; }
    H.render(run ? t : 0);
    if (run || now - moved < 1200) raf = requestAnimationFrame(frame); else last = 0;
  }
  const go = () => { if (!raf && H && on) raf = requestAnimationFrame(frame); };
  function kill(s) { cancelAnimationFrame(raf); raf = 0; if (H) { try { H.free(); } catch (e) {} } H = null; if (box) box.remove(); box = cv = null; st = s; }
  function mount() {
    const r = rc(); if (!r || !box) { seen = false; return; }
    if (box.parentNode !== r) { r.append(box); if (ob) { ob.disconnect(); ob.observe(r); } size(); H.render(t < H.end ? t : 0); }
  }
  function boot() {
    if (!on || st !== '전' || !rc()) return; const w = why(); if (w) { st = w; return; } if (window.OHHero) return build(); st = '부름';
    const s = document.createElement('script'); s.src = base + 'scene.js'; s.async = true; s.onerror = () => { st = '못 부름'; };
    s.onload = () => { if (!on) { st = '전'; return; } build(); }; document.head.appendChild(s);
  }
  function build() {
    const r = rc(); if (!r || !window.OHHero) { st = '전'; return; }
    wide = !mq('(max-width:599px)').matches; box = document.createElement('i'); box.className = 'hero-bg'; box.setAttribute('aria-hidden', 'true'); cv = document.createElement('canvas'); box.appendChild(cv);
    try { H = window.OHHero(cv, { wide, w: r.clientWidth, h: r.clientHeight }); } catch (e) { return kill('WebGL 없음'); }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (H) kill('그림판 끊김'); });
    st = '켬'; t = 0; last = 0; ob = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { last = 0; go(); } else { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .25 });
    mount(); requestAnimationFrame(() => box && box.classList.add('on'));
  }

  function plan() { if (wait || st !== '전') return; const later = () => { if (performance.now() > 12000 && !lateOk) { wait = 0; st = '느린 통신'; return; } wait = setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 300)))(() => { wait = 0; boot(); }, { timeout: 5000 }), 1500); };
    wait = 1; document.readyState === 'complete' ? (lateOk = true, later()) : addEventListener('load', later, { once: true }); }
  addEventListener('resize', () => { if (!H) return; if (wide !== !mq('(max-width:599px)').matches) { kill('전'); plan(); } else { size(); H.render(t < H.end ? t : 0); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else { last = 0; go(); } });
  calm.addEventListener && calm.addEventListener('change', () => { if (calm.matches) { kill('움직임 줄이기'); app(); } });
  document.addEventListener('pointermove', e => { const r = H && e.pointerType === 'mouse' && e.target.closest && e.target.closest('.hero-h'); if (!r) return; const b = r.getBoundingClientRect();
    H.P.tx = (e.clientX - b.left) / b.width * 2 - 1; H.P.ty = (e.clientY - b.top) / b.height * 2 - 1; moved = performance.now(); go(); }, { passive: true });
  document.addEventListener('pointerdown', e => { if (H && t >= H.end && performance.now() - done > 6000 && e.target.closest && e.target.closest('.hero-h')) { t = 0; last = 0; go(); } }, { passive: true });

  function app() {
    const a = $('.morelist [data-app]'), old = $('.hero-app'); if (!a || !on) { if (old && !on) old.remove(); return; }
    const still = why() && !/WebGL/.test(why()); if (old) { if (still && old.querySelector('video')) old.querySelector('video').remove(); return; }
    const d = document.createElement('div'); d.className = 'hero-app'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<img src="${base}app.webp" alt="" width="640" height="320" loading="lazy">`; a.after(d); d.querySelector('img').onerror = () => d.remove(); if (still) return;
    const v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'none'; v.tabIndex = -1; v.disablePictureInPicture = true; v.poster = base + 'app.webp';
    v.innerHTML = `<source src="${base}app.webm" type="video/webm"><source src="${base}app.mp4" type="video/mp4">`; d.appendChild(v);
    if (vo) vo.disconnect(); vo = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { const p = v.play(); p && p.catch(() => v.remove()); } else v.pause(); }, { threshold: .5 }); vo.observe(d);
  }
  OH.reg('hero', {
    after() { if (!on) { on = true; if (!css.isConnected) document.head.appendChild(css); document.body.classList.add('hero-on'); if (st !== '부름') st = H ? '켬' : '전'; } const r = mark(); if (box) mount(); else if (r) plan(); app(); if (H && seen) go(); },
    stop() { if (!on) return; on = false; kill('전'); if (ob) ob.disconnect(); if (vo) vo.disconnect(); document.body.classList.remove('hero-on'); document.querySelectorAll('.hero-h').forEach(e => e.classList.remove('hero-h')); app(); },
    test: { why, state: () => ({ st, t, seen, run: !!raf, on }), kill }
  });
})();
