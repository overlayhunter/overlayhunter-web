



(function () {
  "use strict";
  const OH = window.OH; if (!OH || !OH.reg) return;
  const { esc } = OH.h;
  const 표 = [
    { 앱: '러너포커', 키: ['러너포커', 'r1', '러너1', '러너원'], url: 'https://play.google.com/store/apps/details?id=com.runner.poker' },
    { 앱: '풀팟', 키: ['풀팟', 'aps', 'APS', 'cpm', 'CENTER-P', '센터P'], url: 'https://play.google.com/store/apps/details?id=com.me2on.fulpotgenius' },
    { 앱: 'WPL', 키: ['WPL', 'wpl'], url: 'https://play.google.com/store/apps/details?id=com.zempot.wplpoker' },
    { 앱: '포커룰루', 키: ['포커룰루'], url: 'https://pokerlulu.com', 웹: true },
  ];

  const 찾기 = k => [String(k == null ? '' : k)].concat(String(k == null ? '' : k).split(' · ')).map(n => 표.find(x => x.키.includes(n))).find(Boolean);

  const 안드 = () => typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '') && !/; wv\)/.test(navigator.userAgent);
  const 앱열기 = url => `intent://${url.replace(/^https:\/\//, '')}#Intent;scheme=https;package=com.android.vending;S.browser_fallback_url=${encodeURIComponent(url)};end`;
  function row(키들) {
    const l = [...new Set([].concat(키들).map(찾기).filter(Boolean))];
    const 단추 = x => {
      const 바로 = !x.웹 && 안드();
      return `<a class="btn"${바로 ? '' : ' target="_blank"'} rel="noopener" href="${esc(바로 ? 앱열기(x.url) : x.url)}">${x.웹 ? '웹에서 열기' : '플레이스토어에서 받기'}</a>`;
    };
    return l.length ? `<div class="store-row">${l.map(x => `<div class="store-one" data-app="${esc(x.앱)}"><b>${esc(x.웹 ? x.앱 : x.앱 + ' 앱')}</b>${단추(x)}</div>`).join('')}</div>` : '';
  }

  function 정리() {
    for (const id of ['list', 'ttp', 'ad_room']) {
      const root = document.getElementById(id); if (!root || !root.querySelectorAll) continue;
      const rows = [...root.querySelectorAll('.store-row')], ones = [...root.querySelectorAll('.store-one[data-app]')];
      rows.concat(ones).forEach(e => { e.hidden = false; });
      const 높이 = window.innerHeight || 800, 끝 = {};
      ones.filter(e => e.getClientRects().length).map((e, i) => ({ e, i, y: e.getBoundingClientRect().top })).sort((a, b) => a.y - b.y || a.i - b.i).forEach(({ e, y }) => {
        const app = e.getAttribute('data-app');
        if (app in 끝 && y - 끝[app] < 높이) e.hidden = true; else 끝[app] = y;
      });
      rows.forEach(r => { const l = [...r.querySelectorAll('.store-one')]; r.hidden = !!l.length && l.every(e => e.hidden); });
    }
  }
  let 예약 = 0;
  const 나중에 = () => { if (!예약) 예약 = setTimeout(() => { 예약 = 0; 정리(); }, 0); };
  if (typeof MutationObserver === 'function' && document.documentElement) {
    new MutationObserver(나중에).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open'] });
    if (window.addEventListener) window.addEventListener('resize', 나중에);
  }
  const css = document.createElement('style');
  css.textContent = `.store-row{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0;min-width:0}
.store-one{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;max-width:100%;min-width:0}.store-one>b{font-size:14px}
.store-one>a.btn{max-width:100%;min-height:44px;font-size:14px;word-break:keep-all}
.store-one[hidden],.store-row[hidden]{display:none!important}
.sp-c .store-row{margin:4px 0 0}.sp-c .store-one>b{display:none}
@media (min-height:740px),(min-width:600px){.sp-c.sp-has{height:auto}}
@media (max-width:599px) and (max-height:739px){.sp-c .store-row{display:none}}
html.hp-on #hp_rest .store-row{display:none}`;
  document.head.appendChild(css);
  OH.reg('storebtn', { row, test: { 표, 앱열기, 정리 } });
})();
