


(function () {
  "use strict";
  const OH = window.OH, { esc, byTime, startMin, pubLink } = OH.h, B = OH.base;
  const M = 60000, AFTER = 120, NOREG = 300, MAX = 600;
  const SAY = '포스터에 적힌 레벨 시간으로 셈한 값, 1레벨쯤 다를 수 있음';
  const two = n => String(n).padStart(2, '0'), hm = ms => { const d = new Date(ms); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  const mmss = min => { const s = Math.max(0, Math.ceil(min * 60)); return two(Math.floor(s / 60)) + ':' + two(s % 60); };
  const dur = min => { const m = Math.max(1, Math.ceil(min)); return m >= 60 ? Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + m % 60 + '분' : '') : m + '분'; };
  let timer = null;


  function model(v, rest) {
    const [a, b] = v.분, ch = v.바뀜 || Infinity, R = v.레지;
    const len = l => { if (Array.isArray(v.표)) { let n = a; for (const [k, w] of v.표) if (l >= k) n = w; return n; } return l < ch ? a : b; };
    const told = Array.isArray(rest) && rest.length ? new Map(rest) : null;
    let slots = null;
    if (!told && v.쉼 != null && R) {
      slots = []; for (let p = 5; p < R; p += 5) slots.push(p);
      if (v.쉼뒤) slots.push(R);
      if (!slots.length && v.쉼 > 0) slots.push(Math.floor(R / 2) || 1);
    }
    const brk = l => told ? told.get(l) || 0 : slots ? (slots.includes(l) ? v.쉼 / slots.length : l >= R && !(v.쉼뒤 && l === R) && l % 5 === 0 ? 10 : 0) : l % 5 === 0 ? 10 : 0;
    let reg = v.마감 || null;
    if (reg == null && R) { reg = 0; for (let l = 1; l <= R; l++) reg += len(l) + (l < R ? brk(l) : 0); reg = Math.round(reg); }
    return { len, brk, reg, guess: !told && v.쉼 == null && !v.마감, told: !!told };
  }
  function pos(m, e) {
    let acc = 0, at = null;
    for (let l = 1; l <= 100; l++) {
      acc += m.len(l);
      if (!at && e < acc) at = { lv: l, rest: false, left: acc - e };
      const w = m.brk(l);
      if (w) {
        if (at) { at.toBreak = at.rest ? null : acc - e; return at; }
        if (e < acc + w) at = { lv: l, rest: true, left: acc + w - e };
        acc += w;
      }
      if (at && at.rest) return at;
    }
    return at;
  }

  const eligible = t => !OH.PIN && t && t.레벨 && Array.isArray(t.레벨.분) && t.날짜 === OH.TODAY && startMin(t) != null;
  const t0Of = t => { const [y, mo, d] = t.날짜.split('-').map(Number); return new Date(y, mo - 1, d, 0, startMin(t)).getTime(); };
  function real(t, t0, reg) {
    if (OH.pipe('shopReg', null, t)) return true;
    if (OH.ON('live') && OH.BLOCKS.live.test.st()[t.id]) return true;
    if (OH.ON('desk') && OH.BLOCKS.desk.test.has(t.id)) return true;
    if (OH.ON('boardpic')) { const i = OH.BLOCKS.boardpic.test.info(t.펍); if (i && !i.old && i.ms >= t0) return true; }
    const O = window.OH_OVER;
    return !!(OH.ON('over') && O && O.날 === t.날짜 && (O.판 || []).some(g => {
      if (g.미확인 || !(g.펍 || []).includes(t.펍) || !g.마감) return false;
      const end = new Date(/[Z+]/.test(g.마감.slice(10)) ? g.마감 : g.마감 + ':00+09:00').getTime();
      return reg != null ? Math.abs(end - (t0 + reg * M)) <= 75 * M : end > t0 && end - t0 <= 8 * 3600000;
    }));
  }
  function state(t) {
    if (!eligible(t) || OH.h.ended(t)) return null;
    const m = model(t.레벨, t.조건 && t.조건.휴식), t0 = t0Of(t), e = (Date.now() - t0) / M;
    if (e < 0 || e >= Math.min(MAX, m.reg != null ? m.reg + AFTER : NOREG) || real(t, t0, m.reg)) return null;
    const p = pos(m, e); if (!p) return null;
    return Object.assign(p, { how: `${t.시작} 시작 + 레벨 ${t.레벨.분[0]}분${Array.isArray(t.레벨.표) && t.레벨.표.length ? '(' + t.레벨.표.filter(x => x[0] > 1).map(([l, n]) => `${l}레벨부터 ${n}분`).join(', ') + ')' : t.레벨.바뀜 && t.레벨.분[1] !== t.레벨.분[0] ? `(${t.레벨.바뀜}레벨부터 ${t.레벨.분[1]}분)` : ''} + ${m.told ? '포스터에 적힌 쉬는 시간' : m.guess ? '쉬는 시간(모름 · 5레벨마다 10분으로 어림)' : '쉬는 시간'}`, guess: m.guess, reg: m.reg, regAt: m.reg == null ? null : t0 + m.reg * M, toReg: m.reg == null ? null : m.reg - e });
  }


  const regLen = (v, t) => { if (v != null || !t || !t.레벨 || !Array.isArray(t.레벨.분)) return v; const r = model(t.레벨, t.조건 && t.조건.휴식).reg; return r == null ? v : r; };

  const how = s => s.guess ? '(휴식 몰라 어림)' : '(어림)';
  const line = s => { const lv = `<em>지금 ${s.rest ? '휴식' : s.lv + '레벨'}쯤</em>`; return s.regAt == null ? lv + how(s) : s.toReg > 0 ? `${lv}이고 ${hm(Math.round(s.regAt / 3e5) * 3e5)}쯤까지 들어갈 수 있어요${how(s)}` : `${lv}이고 접수는 마감된 듯해요${how(s)}`; };
  const mins = n => n < 60 ? n + '분' : Math.floor(n / 60) + '시간' + (n % 60 ? ' ' + n % 60 + '분' : '');
  const TEXT = {
    badge: line,
    pop: s => `지금 ${s.rest ? '휴식' : s.lv + '레벨'} 무렵(어림)${s.regAt == null ? '' : s.toReg > 0 ? ` · 레지 마감까지 약 ${mins(Math.ceil(s.toReg))} (${hm(Math.round(s.regAt / 3e5) * 3e5)}쯤)` : ' · 레지 마감 지남'}<small>셈: ${esc(s.how)}. ${SAY}</small>`,
    lv: s => '예상 ' + (s.rest ? '휴식 (' + s.lv + '레벨 뒤)' : s.lv + '레벨쯤'),
    left: s => mmss(s.left),
    what: s => s.rest ? '휴식 끝까지' : '다음 레벨까지',
    brk: s => s.rest ? '지금 휴식쯤' : s.toBreak == null ? '-' : dur(s.toBreak) + ' 뒤쯤',
    reg: s => s.regAt == null ? '모름' : s.toReg > 0 ? '약 ' + dur(s.toReg) + ' 남음' : '지남',
    regat: s => s.regAt == null ? '' : '(' + hm(s.regAt) + '쯤 마감)'
  };
  const span = (t, k, s, tag, cls) => `<${tag || 'span'} class="${cls || ''}" data-es="${esc(t.id)}|${k}"${s ? '' : ' hidden'}>${s ? TEXT[k](s) : ''}</${tag || 'span'}>`;


  function homeDown() {
    document.querySelectorAll('#ttp .es-homep').forEach(p => { const bt = p.parentElement.querySelector('.bt'); if (bt) { bt.appendChild(p.firstElementChild); p.remove(); } });
  }
  function popExtra(t) {
    queueMicrotask(homeDown);
    const bb = t.조건 && t.조건.bb, p = B.pubById[t.펍], c = OH.h.closeMin(t);
    return (eligible(t) ? span(t, 'pop', state(t), 'p', 'es-pop') : '') +
      (bb ? `<p class="es-bb">시작 <b>${esc(bb)}BB</b> <small>1레벨 기준 · BB = 빅블라인드</small></p>` : '') +
      (c >= 1320 && !t.장소미정 && !t.장소 && p && !p.해외 && Array.isArray(p.좌표) && OH.ON('route') ? `<p class="es-homep"><a class="btn es-home" target="_blank" rel="noopener" href="https://map.kakao.com/link/from/${encodeURIComponent(p.이름)},${p.좌표.join(',')}">끝나고 집에 가는 길</a></p>` : '');
  }
  const running = () => B.toursOf(null, OH.TODAY).map(t => ({ t, s: state(t) })).filter(x => x.s)
    .sort((a, b) => (OH.h.boardRank ? OH.h.boardRank(a.t, a.s.toReg != null && a.s.toReg <= 0) - OH.h.boardRank(b.t, b.s.toReg != null && b.s.toReg <= 0) : 0) || key(a.s) - key(b.s) || byTime(a.t, b.t));
  const key = s => s.toReg == null ? 5000 : s.toReg > 0 ? s.toReg : 10000 - s.toReg;
  const card = ({ t, s }) => `<div class="es-card"><div class="es-h"><b>${pubLink(t.펍)}</b><span>${esc(t.시작 || '')} ${esc(t.이름 || '대회')}</span></div>
    <div class="es-m">${span(t, 'lv', s, 'strong')}<span><small>${span(t, 'what', s)}</small> ${span(t, 'left', s, 'b')}</span></div>
    <dl><div><dt>다음 휴식</dt><dd>${span(t, 'brk', s)}</dd></div><div><dt>레지 마감까지</dt><dd>${span(t, 'reg', s)} <small>${span(t, 'regat', s)}</small></dd></div></dl></div>`;
  const listHtml = rs => rs.length ? `<h2>예상 현황판 <small>${rs.length}개</small></h2><p class="es-say"><b>예상</b> · ${SAY}. 매장이 실제로 시작한 시각은 모름</p><div class="es-grid">${rs.map(card).join('')}</div>` : '';
  const ids = rs => rs.map(x => x.t.id).join(',');
  function list() { const rs = OH.PIN ? [] : running(); return `<div class="es-list" data-ids="${esc(ids(rs))}">${listHtml(rs)}</div>`; }

  function note() {
    for (const id of ['list', 'detail']) {
      const box = document.getElementById(id); if (!box) continue;
      let n = box.querySelector(':scope > .es-note');
      if (!box.querySelector('.es-badge:not([hidden]),.es-card')) { if (n) n.remove(); continue; }
      if (!n) { n = document.createElement('div'); n.className = 'es-note'; n.innerHTML = `<b>어림</b> = ${SAY}. 휴식을 모르면 5레벨마다 10분으로 셈`; box.appendChild(n); }
    }
  }
  function tick() {
    const L = document.querySelector('.es-list');
    if (L) { const rs = OH.PIN ? [] : running(); if (L.dataset.ids !== ids(rs)) { L.dataset.ids = ids(rs); L.innerHTML = listHtml(rs); } }
    const memo = {};
    document.querySelectorAll('[data-es]').forEach(el => {
      const [id, k] = el.dataset.es.split('|');
      const s = id in memo ? memo[id] : (memo[id] = state(B.tourById(id)));
      if (el.hidden !== !s) el.hidden = !s;
      if (s) { const h = TEXT[k](s); if (el._h !== h) { el.innerHTML = h; el._h = h; } }
    });
    note();
  }
  function after() { tick(); if (!timer) timer = setInterval(tick, 1000); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } document.querySelectorAll('.es-note,.es-pop').forEach(n => n.remove()); }

  const css = document.createElement('style');
  css.textContent = `.es-badge[hidden],.es-pop[hidden],.es-badge [hidden],.es-card [hidden]{display:none!important}
    .es-badge{display:inline-block;max-width:100%;white-space:normal;word-break:keep-all;font-size:13px;line-height:1.35;font-weight:700;border:1px dashed currentColor;border-radius:2px;padding:1px 6px;font-variant-numeric:tabular-nums}
    .es-badge em,.es-pop em{font-style:normal;font-weight:900}
    .ohead .l1 .es-badge{order:10}
    .ohead:has(.es-badge:not([hidden]))+.obody{margin-top:0}
    .ohead .l1:has(.es-badge:not([hidden])){flex-wrap:wrap;row-gap:3px}
    .es-note{position:static;margin-top:8px;padding:6px 8px;font-size:12.5px;line-height:1.35;text-align:center;word-break:keep-all;background:var(--card2);color:var(--ink);border:1px solid var(--line)}
    .es-say{font-size:14px;color:var(--dim);margin:4px 0 10px;word-break:keep-all}
    .es-grid{display:grid;gap:var(--gap,10px);grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}
    .es-card{background:var(--card);color:var(--ink);border:1px dashed var(--line);border-radius:var(--r,4px);padding:10px 12px;min-width:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
    .es-h b{display:block;font-size:17px}.es-h span{display:block;font-size:13px;color:var(--dim);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .es-m{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 10px;margin:6px 0}.es-m strong{font-size:21px}.es-m b{font-size:19px}.es-m small{color:var(--dim)}
    .es-card dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0}.es-card dt{font-size:12px;color:var(--dim)}.es-card dd{margin:0;font-size:14px;font-weight:700;word-break:keep-all}.es-card dd small{font-weight:400;color:var(--dim)}
    .es-pop small,.es-bb small{display:block;font-size:12px;color:#4A5D78}.es-home{display:inline-flex;align-items:center;justify-content:center;min-height:44px;pointer-events:auto}
    #ttp a.btn.es-home{background:#FFFFFF;color:#0C2240;border:1px solid #B8C7DA;flex-basis:100%;padding:0 10px;font-weight:700;text-decoration:none}`;
  document.head.appendChild(css);

  OH.reg('est', {
    slots: {
      tourBadge: t => eligible(t) ? span(t, 'badge', state(t), 'span', 'es-badge') + ' ' : '',
      popLine: popExtra,
      boardPics: list
    },
    pipes: { regLen },
    after, stop,
    test: { model, pos, state, running, timer: () => !!timer }
  });
})();
