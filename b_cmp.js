

(function () {
  "use strict";
  const OH = window.OH, { esc, md } = OH.h, B = OH.base, MAX = 3;

  const none = t => /^(https:\/\/|front\/m\/)/.test(t.사진 || '') ? `<a class="cmp-pp" target="_blank" rel="noopener" href="${esc(t.사진)}">포스터 확인</a>` : '<span class="sub">-</span>';

  const closeText = t => { const s = OH.h.endText(t, true), r = s.replace(/^레지 마감 /, ''); return r === s || /\d{1,2}:\d{2}|\d\s*시(?!간)|휴식\(\d+분\) 때까지/.test(r) ? r : '포스터 표기: ' + r; };
  const tour = id => { const t = B.tourById(id); return t && t.날짜 >= OH.TODAY && B.pubById[t.펍] ? t : null; };
  const list = () => { const v = OH.store.get('cmp', []); return Array.isArray(v) ? v.filter(tour).slice(0, MAX) : []; };
  const label = id => list().includes(id) ? '✓ 비교에 담김 (빼기)' : list().length >= MAX ? `비교는 ${MAX}개까지` : '+ 다른 대회와 비교';
  const btn = id => `<button class="cmp-add" data-b="cmp.pick" data-id="${esc(id)}">${label(id)}</button>`;
  const bar = document.createElement('button'); bar.id = 'cmpbar'; bar.dataset.b = 'cmp.go'; bar.hidden = true; document.body.appendChild(bar);
  function paint() {
    document.querySelectorAll('.cmp-add').forEach(b => { b.textContent = label(b.dataset.id); });
    const n = list().length, nav = document.getElementById('nav').getBoundingClientRect();
    bar.hidden = !n || OH.S.tab === 'cmp' || !OH.ON('cmp');
    bar.textContent = `비교 ${n}개 · 나란히 보기 ›`;
    bar.style.bottom = (nav.top > innerHeight / 2 ? innerHeight - nav.top + 8 : 12) + 'px';
  }
  const num = v => v ? Number(v).toLocaleString('ko-KR') : '';
  const c = t => OH.h.shown(t).조건 || {};
  const lv = t => { const v = t.레벨; if (!v || !v.분) return ''; const [a, b] = v.분; if (Array.isArray(v.표)) return v.표.map(([k, w], i) => i ? `${k}레벨부터 ${w}분` : w + '분').join(' · '); return a === b ? a + '분' : v.바뀜 ? `${a}분 (${v.바뀜}레벨부터 ${b}분)` : `앞 ${a}분, 뒤 ${b}분`; };
  const first = t => [c(t).첫값 ? c(t).첫값 + '만 원' : '', c(t).첫값1 ? `1레벨 바인 ${c(t).첫값1}만 원` : ''].filter(Boolean).join(' · ');
  const ROWS = [
    ['날짜 · 시작', t => `${md(t.날짜)} ${t.시작 || '시간 미정'}`],
    ['레지(참가 신청) 마감', closeText],
    ['참가비', t => OH.h.feeOf(t)],
    ['첫 바인 값', first, () => '<span class="sub">따로 적힌 값 없음</span>'],
    [() => OH.h.shopMoney() ? 'GTD' : '걸린 것', t => t.보장 ? OH.h.gtdText(t) : ''],
    ['시작칩', t => num(c(t).칩)],
    ['시작 BB (1레벨 기준)', t => c(t).bb ? c(t).bb + 'BB' : ''],
    ['리엔트리(다시 참가) 칩', t => [].concat(c(t).재칩 || []).map(num).join(' · ')],
    ['레벨 시간', lv],
    ['혜택 (포스터에 적힌 글)', t => OH.h.condPerks(t).join('\n')],
    ['지역', t => B.pubById[t.펍].지역],
  ];
  function view() {
    const ts = list().map(tour);
    if (!ts.length) return '<h1>대회 비교</h1><div class="st dim">담은 대회가 없습니다. 대회를 눌러 ‘다른 대회와 비교’를 고르면 3개까지 나란히 볼 수 있습니다.</div><button class="main" data-tab="today" style="width:100%;min-height:48px;margin-top:10px">오늘 대회 보기 ›</button>';
    const grid = cells => `<div class="cmp-g" style="grid-template-columns:repeat(${ts.length},minmax(0,1fr))">${cells.map(x => `<div>${x}</div>`).join('')}</div>`;
    return '<h1>대회 비교</h1>' + grid(ts.map(t => `<b>${OH.h.plg(B.pubById[t.펍])}${esc(B.pubById[t.펍].이름)}</b><small>${esc(OH.h.shown(t).이름 || '대회')}</small>${btn(t.id)}`)) +
      ROWS.filter(([, f]) => ts.some(t => f(t))).map(([n, f, empty = none]) => `<h3 class="cmp-h">${typeof n === 'function' ? n() : n}</h3>` + grid(ts.map(t => { const v = f(t); return v ? esc(v).replace(/\n/g, '<br>') : empty(t); }))).join('') +
      '<h3 class="cmp-h">길찾기</h3>' + grid(ts.map(t => (!t.장소미정 && !t.장소 && OH.h.routeBtns(B.pubById[t.펍], true)) || '<span class="sub">장소 확인 필요</span>')) +
      '<div class="note">담은 대회는 이 폰에만 적어 둡니다. 날짜가 지난 대회는 저절로 빠집니다. \'포스터 확인\'은 포스터에는 적혀 있을 수 있다는 뜻입니다.</div>';
  }
  const css = document.createElement('style');
  css.textContent = `.cmp-add{min-height:44px;margin-top:6px}#ttp .cmp-add{margin:0}#cmpbar{position:fixed;left:50%;transform:translateX(-50%);z-index:55;min-height:48px;padding:0 18px;white-space:nowrap;font-weight:800;background:#0C2240;color:#fff;border:2px solid #1E88E5}#cmpbar[hidden]{display:none}
.cmp-g{display:grid;gap:6px}.cmp-g>div{min-width:0;padding:6px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:15px;overflow-wrap:anywhere;word-break:keep-all}.cmp-g b,.cmp-g small{display:block}.cmp-g .cmp-pp{display:flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline;font-size:13px;line-height:1.35}.cmp-g .cmp-add{width:100%;padding:4px;font-size:13px;line-height:1.3}.cmp-g .btn,.cmp-g button{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;margin:0 0 4px}.cmp-h{font-size:14px;margin:12px 0 4px}`;
  document.head.appendChild(css);
  OH.reg('cmp', {
    tab: { id: 'cmp', label: '대회 비교', view, solo: true },
    slots: { popEnd: t => t.날짜 >= OH.TODAY ? btn(t.id) : '' },
    act(a, d) {
      if (a === 'go') { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); OH.S.tab = 'cmp'; OH.S.pub = null; setTimeout(() => scrollTo(0, 0), 60); return; }
      let l = list(); if (l.includes(d.id)) l = l.filter(x => x !== d.id); else if (l.length < MAX && tour(d.id)) l.push(d.id);
      OH.store.set('cmp', l);
      if (OH.S.tab === 'cmp') return;
      paint(); return false;
    },
    after() {
      document.querySelectorAll('.orow .obody .obtn').forEach(box => { const id = box.closest('.orow').querySelector('.ohead').dataset.orow; if (tour(id) && !box.querySelector('.cmp-add')) box.insertAdjacentHTML('beforeend', btn(id)); });
      paint();
    },
    stop() { bar.hidden = true; },
  });
})();
