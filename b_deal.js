

(function () {
  "use strict";
  const OH = window.OH, { esc, won } = OH.h, MAX = 10;
  const UNIT = ['만원', '원', '달러', '페소', '엔', '만동'], STEP = [1, 5, 10, 50, 100, 1000, 10000];
  const HOW = { icm: ['ICM', '칩이 많을수록 1등 확률이 높다고 보고, 등수마다 받을 상금을 확률로 셈'], chop: ['칩 비율', '남은 상금 중 가장 작은 상금은 모두 받고, 나머지를 칩 비율로'], even: ['똑같이', '칩과 상관없이 사람 수로'] };

  function chip(s) {
    s = String(s ?? '').replace(/[,\s]/g, '').toLowerCase(); if (!s) return 0;
    if (!/^(\d+(\.\d+)?(억|만|k|m)?)+$/.test(s)) return NaN;
    let t = 0; s.replace(/(\d+(?:\.\d+)?)(억|만|k|m)?/g, (_, n, u) => { t += +n * ({ 억: 1e8, 만: 1e4, m: 1e6, k: 1e3 }[u] || 1); });
    t = Math.round(t); return t <= 1e13 ? t : NaN;
  }
  const cash = s => { s = String(s ?? '').replace(/[,\s]/g, ''); return !s ? 0 : /^\d{1,12}$/.test(s) ? +s : NaN; };


  function icm(st, pay) {
    const n = st.length, T = st.reduce((a, b) => a + b, 0), q = new Float64Array(1 << n), ev = new Array(n).fill(0); q[0] = 1;
    for (let S = 0; S < (1 << n) - 1; S++) {
      let left = T, k = 0; for (let i = 0; i < n; i++) if (S >> i & 1) { left -= st[i]; k++; }
      for (let i = 0; i < n; i++) if (!(S >> i & 1)) { const x = q[S] * st[i] / left; ev[i] += x * (pay[k] || 0); q[S | 1 << i] += x; }
    }
    return ev;
  }
  const chop = (st, pay) => { const n = st.length, T = st.reduce((a, b) => a + b, 0), lo = pay[n - 1] || 0, rest = pay.reduce((a, b) => a + b, 0) - lo * n; return st.map(x => lo + rest * x / T); };

  function cut(v, tot, step, st) {
    const out = v.map(x => Math.floor((x + 1e-7) / step) * step), order = v.map((x, i) => i).sort((a, b) => (v[b] - out[b]) - (v[a] - out[a]) || st[b] - st[a] || a - b);
    let left = tot - out.reduce((a, b) => a + b, 0);
    for (let j = 0; left >= step; j = (j + 1) % order.length) { out[order[j]] += step; left -= step; }
    if (left > 0) out[st.indexOf(Math.max(...st))] += left;
    return out;
  }

  const blank = () => ({ p: [['', ''], ['', ''], ['', '']], pay: ['', '', ''], unit: 0, step: 1, keep: '', how: 'icm', off: ['', '', ''] });
  const str = (x, n) => typeof x === 'string' || typeof x === 'number' ? String(x).slice(0, n) : '';
  function clean(o) {
    const b = blank(); if (!o || typeof o !== 'object' || !Array.isArray(o.p) || o.p.length < 2) return b;
    const p = o.p.slice(0, MAX).map(x => Array.isArray(x) ? [str(x[0], 12), str(x[1], 20)] : ['', '']), a = Array.isArray(o.pay) ? o.pay : [], f = Array.isArray(o.off) ? o.off : [];
    return { p, pay: Array.from({ length: Math.max(p.length, Math.min(MAX, a.length)) }, (_, i) => str(a[i], 16)), unit: UNIT[o.unit] ? +o.unit : 0, step: STEP.includes(o.step) ? o.step : 1,
      keep: str(o.keep, 16), how: Object.prototype.hasOwnProperty.call(HOW, o.how) ? o.how : 'icm', off: p.map((_, i) => str(f[i], 16)) };
  }
  let d = clean(OH.store.get('딜', null)), open = false, guest = false, more = d.off.some(Boolean), note = '', ask = false;
  const save = () => { if (!guest && !OH.store.set('딜', d)) note = '⚠ 저장이 안 됐습니다. 이 기기의 저장 공간을 확인해 주세요.'; };
  const nm = i => d.p[i][0].trim() || (i + 1) + '번';
  const mon = x => won(x) + UNIT[d.unit];

  function calc(x) {
    const n = x.p.length, st = x.p.map(r => chip(r[1])), pay = Array.from({ length: n }, (_, i) => cash(x.pay[i])), keep = cash(x.keep), who = i => x.p[i][0].trim() || (i + 1) + '번';
    let i = st.findIndex(Number.isNaN); if (i >= 0) return { err: `${who(i)} 칩을 읽지 못했습니다. 1,250,000 이나 850k 처럼 적어 주세요.` };
    i = pay.findIndex(Number.isNaN); if (i >= 0) return { err: `${i + 1}등 상금은 숫자만 적어 주세요.` };
    if (Number.isNaN(keep)) return { err: '1등에게 남겨 둘 돈은 숫자만 적어 주세요.' };
    i = st.indexOf(0); if (i >= 0) return { wait: st.every(s => !s) && pay.every(s => !s) ? '남은 사람의 칩과 남은 상금을 적으면 여기에 바로 나옵니다.' : `${who(i)} 칩을 적어 주세요.` };
    if (!pay[0]) return { wait: '1등 상금부터 적어 주세요.' };
    i = pay.findIndex((v, j) => j && v > pay[j - 1]); if (i >= 0) return { err: `${i + 1}등 상금이 ${i}등보다 큽니다. 순서를 봐 주세요.` };
    if (keep > pay[0] - pay[1]) return { err: `남겨 둘 돈은 1등과 2등 상금 차이(${won(pay[0] - pay[1])})까지만 됩니다.` };
    pay[0] -= keep;
    const tot = pay.reduce((a, b) => a + b, 0), T = st.reduce((a, b) => a + b, 0), raw = { icm: icm(st, pay), chop: chop(st, pay), even: st.map(() => tot / n) }, out = {};
    if (!tot) return { wait: '나눌 상금이 없습니다.' };

    const lo = pay[n - 1];
    Object.keys(raw).forEach(k => out[k] = cut(raw[k].map(v => Math.max(0, v - lo)), tot - lo * n, k === 'even' ? 1 : x.step, st).map(v => v + lo));
    return { n, st, pay, keep, tot, T, raw, out, pct: st.map(s => s / T * 100) };
  }

  const css = document.createElement('style');
  css.textContent = `.dl{max-width:720px;margin:0 auto}.dl .p{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr) 44px;gap:6px;margin-bottom:6px}
.dl .p button{padding:0;color:var(--dim)}.dl .w,.dl .o{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}.dl .w label,.dl .o label{display:block;font-size:13px;color:var(--dim)}.dl .w input,.dl .w select,.dl .o input{margin-top:3px}
.dl .r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:9px 0;border-bottom:1px solid var(--line);align-items:center}.dl .r b{overflow-wrap:anywhere}
.dl .r .m{font-size:20px;font-weight:700;text-align:right;color:var(--point);font-variant-numeric:tabular-nums}.dl .bar{grid-column:1/-1;height:4px;border-radius:2px;background:var(--card2)}.dl .bar i{display:block;height:100%;border-radius:2px;background:var(--point)}
.dl .t{overflow-x:auto}.dl table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.dl td,.dl th{padding:7px 4px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap;font-weight:400}.dl th{color:var(--dim);font-size:12px}
.dl td:first-child,.dl th:first-child{text-align:left;white-space:normal;overflow-wrap:anywhere;min-width:52px}.dl .on2{color:var(--point);font-weight:700}`;
  document.head.appendChild(css);

  function result() {
    const r = calc(d); if (r.err) return `<div class="band" role="status">⚠ ${esc(r.err)}</div>`; if (r.wait) return `<div class="note">${esc(r.wait)}</div>`;
    const v = r.out[d.how], top = Math.max(...v);
    return `<div class="box" style="margin-top:0"><div class="chips">${Object.keys(HOW).map(k => `<button data-b="deal.how" data-v="${k}" class="${d.how === k ? 'on' : ''}" aria-pressed="${d.how === k}">${HOW[k][0]}</button>`).join('')}</div>
        <div class="note">${HOW[d.how][1]}${d.how === 'even' && d.step > 1 ? ' (끊는 단위와 상관없이 똑같이 나눔)' : ''}</div>
        ${v.map((x, i) => `<div class="r"><span><b>${esc(nm(i))}</b> <span class="sub">칩 ${r.pct[i].toFixed(1)}%</span></span><span class="m">${mon(x)}</span><span class="bar"><i style="width:${r.pct[i].toFixed(1)}%"></i></span></div>`).join('')}
        <div class="note">나눈 돈 합계 ${mon(r.tot)}${r.keep ? ` · 끝까지 쳐서 1등한 사람이 ${mon(r.keep)} 더 받음` : ' · 남은 상금과 똑같습니다'}</div>
        ${top > r.pay[0] ? `<div class="band">⚠ ${Math.max(...r.raw[d.how]) > r.pay[0] ? `이 방법은 칩 1등이 1등 상금(${mon(r.pay[0])})보다 많이 받습니다. ICM 으로 보는 편이 맞습니다.` : `끊는 단위 때문에 1등 상금(${mon(r.pay[0])})보다 많이 받는 사람이 생겼습니다. 끊는 단위를 작게 골라 주세요.`}</div>` : ''}
        <div class="row" style="margin-top:8px"><button class="main" style="flex:1" data-b="deal.share">카톡에 보낼 글 복사</button></div></div>
      <h2>세 방법 견주기</h2><div class="t"><table><tr><th>${UNIT[d.unit]}</th>${Object.keys(HOW).map(k => `<th>${HOW[k][0]}</th>`).join('')}</tr>
        ${v.map((_, i) => `<tr><td>${esc(nm(i))}</td>${Object.keys(HOW).map(k => `<td class="${d.how === k ? 'on2' : ''}">${won(r.out[k][i])}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  function offer() {
    const r = calc(d); if (!r.out) return '<div class="note">위 칸을 먼저 채워 주세요.</div>';
    const o = d.off.map(cash), bad = o.findIndex(Number.isNaN); if (bad >= 0) return `<div class="band">⚠ ${esc(nm(bad))} 금액은 숫자만 적어 주세요.</div>`;
    const has = d.off.map(x => String(x).trim() !== ''); if (!has.some(Boolean)) return '';
    const s = o.reduce((a, b) => a + b, 0), gap = r.tot - s, full = has.every(Boolean);
    return `<div class="band${full && !gap ? ' soft' : ''}" style="margin-top:8px">${!gap && full ? '합계가 나눌 상금과 똑같습니다' : gap < 0 ? `⚠ 나눌 상금보다 ${mon(-gap)} 많습니다` : gap ? `아직 ${mon(gap)} 남았습니다` : '합계는 맞지만 빈 사람이 있습니다'}</div>
      ${o.map((x, i) => { if (!has[i]) return ''; const g = x - r.out.icm[i]; return `<div class="kv"><span>${esc(nm(i))}</span><b>${g ? `ICM 보다 ${mon(Math.abs(g))} ${g > 0 ? '많음' : '적음'}` : 'ICM 과 같음'}</b></div>`; }).join('')}`;
  }
  function view() {
    const n = d.p.length, IN = (f, v, ph, lab) => `<input inputmode="numeric" maxlength="16" data-f="${f}" value="${esc(v)}" placeholder="${ph}" aria-label="${esc(lab)}" autocomplete="off">`;
    return `<div class="dl" data-form="deal"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h1 style="margin:0">파이널 딜 계산기</h1>${inBank() ? '<button class="sm" data-b="deal.close">‹ 내 기록</button>' : ''}</div>
      <div role="status">${note ? `<div class="band soft">${esc(note)}</div>` : ''}</div>
      ${guest ? '<div class="band soft">받은 링크의 숫자입니다. 내가 적어 둔 숫자는 그대로 있습니다.<div class="row" style="margin-top:8px"><button class="sm" data-b="deal.mine">내 숫자로 돌아가기</button><button class="sm" data-b="deal.take">이 숫자를 내 것으로</button></div></div>' : ''}
      <h2 style="margin-top:8px">남은 사람 ${n}명 <span class="sub">이름은 안 적어도 됩니다</span></h2>
      ${d.p.map((r, i) => `<div class="p"><input data-f="n${i}" maxlength="12" value="${esc(r[0])}" placeholder="${i + 1}번" aria-label="${i + 1}번 이름" autocomplete="off"><input data-f="c${i}" maxlength="20" value="${esc(r[1])}" placeholder="칩 (예: 1,250,000)" aria-label="${i + 1}번 칩" autocomplete="off"><button data-b="deal.del" data-i="${i}" aria-label="${i + 1}번 빼기" ${n <= 2 ? 'disabled' : ''}>✕</button></div>`).join('')}
      <div class="row"><button class="sm" data-b="deal.add" ${n >= MAX ? 'disabled' : ''}>＋ 사람 더하기</button><button class="sm" data-b="deal.reset">${ask ? '한 번 더 누르면 비워집니다' : '모두 비우기'}</button></div>
      <h2>남은 상금</h2><div class="w">${d.p.map((_, i) => `<label>${i + 1}등 (${UNIT[d.unit]})${IN('w' + i, d.pay[i] || '', '0', i + 1 + '등 상금')}</label>`).join('')}</div>
      <div class="w" style="margin-top:8px"><label>돈 단위<select data-f="unit">${UNIT.map((u, i) => `<option value="${i}" ${d.unit === i ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
        <label>끊는 단위<select data-f="step">${STEP.map(s => `<option value="${s}" ${d.step === s ? 'selected' : ''}>${won(s)}${UNIT[d.unit]}</option>`).join('')}</select></label>
        <label>1등에게 남겨 둘 돈${IN('keep', d.keep, '0', '1등에게 남겨 둘 돈')}</label></div>
      <h2>이렇게 나누면 됩니다</h2><div id="dl_out">${result()}</div>
      <h2>말로 나온 금액 맞춰 보기</h2>${more ? `<div class="o">${d.p.map((r, i) => `<label><span id="dl_n${i}">${esc(nm(i))}</span>${IN('o' + i, d.off[i] || '', '0', i + 1 + '번 합의 금액')}</label>`).join('')}</div><div id="dl_off">${offer()}</div>` : '<button class="sm" data-b="deal.more">제안받은 금액 적어 보기</button>'}
      <div class="note" style="margin-top:16px">실력 차이·자리·블라인드·세금은 셈에 안 들어갑니다. 딜은 남은 사람 모두가 좋다고 할 때만 되고, 대회 규칙으로 막는 곳도 있으니 먼저 물어보세요. 참가권이 섞인 상금은 얼마로 칠지 서로 정한 뒤 그 금액으로 적어 주세요.</div>
      <div class="note">🔒 적은 숫자는 이 기기에만 저장됩니다.</div></div>`;
  }
  function shareText() {
    const r = calc(d); if (!r.out) return '';
    const link = location.href.split(/[?#]/)[0] + '#deal=' + [r.st.join(','), Array.from({ length: r.n }, (_, i) => cash(d.pay[i])).join(','), d.unit, d.step, r.keep, d.how].join('/');
    return `파이널 딜 계산 — ${HOW[d.how][0]} 방식\n` + r.out[d.how].map((x, i) => `${nm(i)} (칩 ${r.pct[i].toFixed(1)}%) ${mon(x)}`).join('\n') + `\n합계 ${mon(r.tot)}` + (r.keep ? `\n1등하면 ${mon(r.keep)} 더` : '') + `\n\n숫자 바꿔 보기: ${link}`;
  }
  const inBank = () => OH.ON('bank') && !!OH.BLOCKS.bank.host;
  const up = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; }, 0);
  function act(a, s) {
    if (a !== 'reset') ask = false; note = '';
    if (a === 'open') { open = true; up(); }
    else if (a === 'close') { open = false; up(); }
    else if (a === 'how') { if (Object.prototype.hasOwnProperty.call(HOW, s.v)) d.how = s.v; save(); }
    else if (a === 'add') { if (d.p.length < MAX) { d.p.push(['', '']); d.off.push(''); while (d.pay.length < d.p.length) d.pay.push(''); save(); } }
    else if (a === 'del') { if (d.p.length > 2) { d.p.splice(+s.i, 1); d.off.splice(+s.i, 1); save(); } }
    else if (a === 'more') more = true;
    else if (a === 'reset') { if (!ask) { ask = true; return; } ask = false; d = blank(); more = false; save(); }
    else if (a === 'mine') { guest = false; d = clean(OH.store.get('딜', null)); more = d.off.some(Boolean); }
    else if (a === 'take') { guest = false; save(); if (!note) note = '내 숫자로 저장했습니다.'; }
    else if (a === 'share') {
      const t = shareText(); if (!t) return;
      const say = x => { note = x; OH.render(); up(); }, no = () => say('복사가 막혀 있습니다. 화면을 찍어서 보내 주세요.');
      try { navigator.clipboard.writeText(t).then(() => say('복사했습니다. 카톡방에 붙여 넣으세요.'), no); } catch (e) { no(); }
      return false;
    }
  }
  function input(el, e) {
    const k = el.dataset.f; if (!k) return;
    const i = +k.slice(1);
    if (k === 'unit' || k === 'step') { if (e.type !== 'change') return; d[k] = +el.value; save(); return true; }
    if (k === 'keep') d.keep = el.value;
    else if (k[0] === 'n') { d.p[i][0] = el.value; const x = document.getElementById('dl_n' + i); if (x) x.textContent = nm(i); }
    else if (k[0] === 'c') d.p[i][1] = el.value; else if (k[0] === 'w') d.pay[i] = el.value; else if (k[0] === 'o') d.off[i] = el.value;
    save();
    if (e.type === 'change') return;
    const o = document.getElementById('dl_out'), f = document.getElementById('dl_off'); if (o) o.innerHTML = result(); if (f) f.innerHTML = offer();
  }
  function fromHash() {
    const m = /^#deal=([\d,]+)\/([\d,]+)\/(\d)\/(\d+)\/(\d+)\/(icm|chop|even)$/.exec(location.hash); if (!m) return false;
    const st = m[1].split(','), pay = m[2].split(','); if (st.length < 2 || st.length > MAX || pay.length !== st.length) return false;
    const x = clean({ p: st.map(c => ['', +c ? won(c) : '']), pay: pay.map(c => +c ? won(c) : ''), unit: +m[3], step: +m[4], keep: +m[5] ? won(m[5]) : '', how: m[6] });
    if (!calc(x).out) return false;
    d = x; guest = open = true; more = false; note = ''; OH.S.tab = inBank() ? 'bank' : 'deal'; OH.S.pub = null; up(); return true;
  }
  OH.reg('deal', { keep: { key: '딜', label: '적어 둔 딜 계산', unit: '개', tab: 'bank', keys: ['딜'], count: () => OH.store.get('딜', null) ? 1 : 0, give: () => OH.store.get('딜', null),
      take(v) { if (!v || typeof v !== 'object' || OH.store.get('딜', null)) return 0; const old = d; d = clean(v); if (OH.store.set('딜', d)) return 1; d = old; return -1; } },
    get tab() { return inBank() ? null : { id: 'deal', label: '딜 계산', solo: true, view }; }, act, input,
    slots: { bankTop: () => '<div class="row" style="margin-top:10px"><button style="flex:1" data-b="deal.open">마지막 테이블 시상 나누기 계산 (딜 · ICM)</button></div>' },
    snap: () => ({ o: open }), restore: v => { open = !!(v && v.o); },
    pipes: { bankView: h => open ? view() : h },
    test: { icm, chop, cut, chip, cash, calc, clean, shareText } });
  window.addEventListener('hashchange', () => { if (OH.ON('deal') && fromHash()) OH.render(); });
  if (OH.ON('deal')) fromHash();
})();
