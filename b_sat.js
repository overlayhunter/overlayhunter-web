




(function () {
  "use strict";
  const OH = window.OH, { esc, md, DOW, dOf, byTime } = OH.h, B = OH.base, R = window.OH_SAT;
  if (!R || !Array.isArray(R.큰대회)) return;
  const rx = s => { try { return new RegExp(s, 'i'); } catch (e) { return null; } };
  const SAT = rx(R.새틀낱말), MAIN = rx(R.본대회낱말);
  const edge = p => '(?:^|[^A-Za-z0-9])(?:' + p + ')(?![A-Za-z0-9])';
  const SERIES = R.큰대회.map(s => Object.assign({}, s, { re: rx(edge(s.pat)) })).filter(s => s.id && s.이름 && s.re);
  const RULE = [
    '자료에 어느 큰 대회의 새틀인지 표시된 대회는 그 표시대로 이음',
    '표시가 없으면, 대회 이름에 새틀 낱말(새틀·SATELLITE·TICKETS GTD·SEATS GTD·메인 시트·티켓/시트권 ○장)과 큰 대회 이름이 같이 있을 때만 이음',
    '큰 대회 이름이 둘 이상 들어 있거나 새틀 낱말이 없으면 잇지 않음(틀리게 잇느니 안 이음)',
    '큰 대회 순서 = 오버레이 사냥꾼과 함께하는 대회사를 먼저, 그 안에서는 날짜순(남은 새틀이 가까운 대회부터, 같으면 이름순)',
    '펍 순서 = 제휴 띄우기 규칙 그대로(제휴 먼저 → 지역 고정 순서 → 가나다). 띄우기를 끄면 지역 → 가나다만',
    '큰 대회의 날짜·장소·금액은 자료에 있는 것만 보임(없으면 비워 둠 — 지어내지 않음)',
  ];
  let focus = null, open = false, jump = false;


  const asTour = x => x && typeof x === 'object' ? x : { 이름: x };
  function match(x) {
    const t = OH.h.raw(asTour(x)), n = String(t.이름 || '');
    if (t.새틀) return SERIES.find(s => s.id === t.새틀) || null;
    if (!SAT || !SAT.test(n)) return null;
    const hit = SERIES.filter(s => s.re.test(n));
    return hit.length === 1 ? hit[0] : null;
  }

  function isMain(x, s) {
    const t = OH.h.raw(asTour(x)), n = String(t.이름 || '');
    return !t.새틀 && !!MAIN && MAIN.test(n) && !(SAT && SAT.test(n)) && s.re.test(n) && SERIES.filter(x => x.re.test(n)).length === 1;
  }
  const ORD = () => Array.isArray(OH.D.지역단추) ? OH.D.지역단추 : [];
  function pubOrder(a, b) {
    const ga = p => OH.ON('boost') && p.등급 === '가맹' ? 0 : 1, ri = p => { const i = ORD().indexOf(p.지역); return i < 0 ? 99 : i; };
    return ga(a) - ga(b) || ri(a) - ri(b) || a.이름.localeCompare(b.이름, 'ko');
  }
  const go = t => OH.h.canGo(t) ? 1 : 0;

  const adB = () => OH.ON('ad') && OH.BLOCKS.ad && OH.BLOCKS.ad.orgs ? OH.BLOCKS.ad : null;
  const ownerOf = s => { const a = adB(); return a ? a.orgs().find(o => a.names(o).some(w => s.이름 === w || s.re.test(w)) || (OH.D.대회사일정 || []).some(h => h.큰대회 === s.id && a.isHost(h, o))) || null : null; };
  const isAlly = s => adB() ? !!ownerOf(s) : !!s.제휴;
  const onB = () => OH.ON('online') && OH.BLOCKS.online && OH.BLOCKS.online.of ? OH.BLOCKS.online : null, online = s => onB() ? onB().of(s.id) : [];
  const 내려받기 = k => OH.ON('storebtn') && OH.BLOCKS.storebtn ? OH.BLOCKS.storebtn.row([k]) : '';
  const hostOf = s => (OH.D.대회사일정 || []).find(h => h.큰대회 === s.id && h.기간.끝 >= OH.TODAY);

  const inHall = h => h ? h.일정.filter(r => /satelli|새틀/i.test(r.이름 || '') && r.날짜 >= OH.TODAY && !OH.h.started(Object.assign({ 시차분: h.시차분 }, r))) : [];


  const runPubs = () => Object.values(B.pubById).filter(p => p.등급 === '가맹' && /러너\s*펍|RUNNER\s*PUB/i.test(p.이름)
    && p.이름.replace(/RUNNER\s*PUB|러너\s*펍|HOLD'?EM|LOUNGE|홀덤|[\s()·\-]/gi, ''));
  const runToday = all => { const ids = new Set(runPubs().map(p => p.id)); return all.filter(t => t.날짜 === OH.TODAY && !t.이벤트 && ids.has(t.펍)); };
  function links() {
    const all = B.all().filter(t => t.날짜 >= OH.TODAY && B.pubById[t.펍]);
    const out = SERIES.map(s => {
      const run = s.id === 'r1' ? runToday(all) : [];
      const sats = all.filter(t => (match(t) || {}).id === s.id || run.includes(t)).sort((a, b) => go(b) - go(a) || a.날짜.localeCompare(b.날짜) || byTime(a, b));
      const pubs = [...new Set(sats.filter(t => !run.includes(t)).map(t => t.펍))].map(id => B.pubById[id]).sort(pubOrder).map(p => ({ p, ts: sats.filter(t => t.펍 === p.id && !run.includes(t)) })).sort((a, b) => go(b.ts[0]) - go(a.ts[0]));
      const mains = all.filter(t => isMain(t, s)).sort((a, b) => a.날짜.localeCompare(b.날짜) || byTime(a, b));
      const near = [sats.find(go), ...inHall(hostOf(s)), ...online(s)].filter(Boolean).map(t => t.날짜).sort()[0] || '9999';
      return { s, run, sats, pubs, mains, near, ally: isAlly(s), first: sats.length ? sats[0].날짜 : '9999' };
    });
    return out.sort((a, b) => b.ally - a.ally || a.near.localeCompare(b.near) || a.s.이름.localeCompare(b.s.이름, 'ko'));
  }
  const day = d => `${md(d)}(${DOW[dOf(d).getDay()]})`;
  const pubA = p => OH.ON('pub') ? `<a href="#" data-b="sat.pub" data-id="${p.id}" style="color:inherit">${OH.h.plg(p)}${esc(p.이름)}</a>` : OH.h.plg(p) + esc(p.이름);


  function chosen() {
    const h = OH.ON('host') && OH.BLOCKS && OH.BLOCKS.host;
    return h && h.sats ? h.sats().map(c => { const hit = SERIES.filter(s => s.re.test(c.대회 + ' ' + c.이름)); return Object.assign({ sid: c.큰대회 || (hit.length === 1 ? hit[0].id : '') }, c); }) : [];
  }
  const chosenHtml = L => L.map(c => `<div class="sat-pub"><div class="row" style="justify-content:space-between"><b>${esc(c.회사)} 새틀 펍</b><span class="tag satn">대회사 지정</span></div>
      <div class="sub">${day(c.날짜)} ${esc(c.시작 || '시간 미정')} · ${esc(c.이름)}${c.시작함 ? ' (시작함)' : ''}${c.GTD && OH.h.hostMoney() ? ` · GTD ${esc(c.GTD)}` : ''}</div>
      <div class="row">${c.펍.map(id => OH.ON('pub') ? `<button class="sm" data-b="sat.pub" data-id="${esc(id)}">${OH.h.plg(B.pubById[id])}${esc(B.pubById[id].이름)}</button>` : `<b>${OH.h.plg(B.pubById[id])}${esc(B.pubById[id].이름)}</b>`).join('')}</div></div>`).join('');

  const runHtml = x => {
    if (!runPubs().length) return '';
    const L = x.run.slice().sort(byTime);
    return `<div class="sat-runs"><div class="note" style="margin-top:12px">러너펍 제휴 매장 게임에서 얻는 캐럿으로 러너원(R1) 대회 참가 · 조건은 매장 포스터</div>
      <h2 style="margin-top:8px">오늘 제휴 러너펍 매장 게임${L.length ? ` ${L.length}개` : ''}</h2>
      ${!L.length ? '<div class="note">오늘 올라온 제휴 러너펍 매장 게임이 아직 없습니다</div>' : L.some(go) ? '' : '<div class="note">오늘 게임은 모두 마감했습니다</div>'}
      ${L.map(t => { const p = B.pubById[t.펍]; return `${window.OHOFF && OHOFF('month') ? `<div class="sat-run${go(t) ? '' : ' sat-x'}">` : `<button type="button" class="qt-r sat-run${go(t) ? '' : ' sat-x'}" data-b="month.show" data-id="${esc(t.id)}">`}<b>${OH.h.plg(p)}${esc(p.이름)}</b><span>${esc(t.시작 || '시간 미정')}${OH.h.closeTag(t)} · ${esc(t.이름)}</span>${t.캐럿비율 ? `<span>${esc(t.캐럿비율)}</span>` : ''}</${window.OHOFF && OHOFF('month') ? 'div' : 'button'}>`; }).join('')}</div>`;
  };
  function view() {
    const L = links(), host = x => hostOf(x.s);
    const C = chosen(), of = x => C.filter(c => c.sid === x.s.id), rest = C.filter(c => !L.some(x => x.s.id === c.sid));
    const has = L.filter(x => x.sats.length || (x.s.id === 'r1' && runPubs().length) || host(x) || of(x).length || online(x.s).length || (x.ally && x.mains.length)), none = L.filter(x => !has.includes(x));
    const head = h => `<div class="sub" style="margin-top:6px">일정 ${day(h.기간.시작)}~${day(h.기간.끝)} · ${esc(h.장소)}</div>` +
      h.일정.filter(r => r.본대회 && r.날짜 >= OH.TODAY && !OH.h.started(Object.assign({ 시차분: h.시차분 }, r))).slice(0, 3).map(r => `<div class="sub">${day(r.날짜)} ${esc(r.시작 || '시간 미정')} · ${esc(r.이름)}</div>`).join('');
    const hall = h => { const L = inHall(h); return L.length ? `<h2 style="margin-top:12px">대회장에서 여는 새틀 ${L.length}개</h2>` + L.slice(0, 3).map(r => `<div class="sub">${day(r.날짜)} ${esc(r.시작 || '시간 미정')} · ${esc(r.이름)}</div>`).join('') + (L.length > 3 ? '<div class="note">나머지는 달력에서 그날을 누르면 나옵니다</div>' : '') + (h.시차분 ? '<div class="note">시각은 현지 시각입니다</div>' : '') : ''; };
    const tk = k => k ? `<div class="sat-tk">${k.필요.map(([n, w]) => `<span>새틀 → <b>${esc(n)}</b> → ${esc(w)}</span>`).join('')}</div><div class="sub">${[k.유효 && `쓸 수 있는 기간 ${esc(k.유효)}`, k.넘기기 && `남에게 넘기기 ${esc(k.넘기기)}`, k.덧 && esc(k.덧), `${md(k.확인)} 확인, 바뀔 수 있으니 주최 안내를 보세요`].filter(Boolean).join('<br>')}</div>` : '';
    const way = x => x.s.티켓 ? tk(x.s.티켓) : `<div class="sat-tk"><span>새틀 → ${esc(x.s.이름)} 본 대회</span></div><div class="sub">필요한 티켓 장수는 확인 중</div>`;
    const onl = x => onB() ? onB().html(x.s.id) : '';
    const box = x => `<div class="box sat-box ${focus === x.s.id ? 'sat-on' : ''}" id="sat_${x.s.id}">
        <div class="name"><span>${esc(x.s.이름)}${x.s.풀이 ? ` <span class="sub">${esc(x.s.풀이)}</span>` : ''}</span>${x.sats.length ? `<span class="tag satn">${(n => n ? `갈 수 있는 새틀 ${n}개` : '오늘 새틀은 마감')(x.sats.filter(go).length)} · 펍 ${new Set(x.sats.map(t => t.펍)).size}곳</span>` : ''}</div>
        ${내려받기(x.s.id)}
        ${x.s.id === 'r1' && onB() ? onB().link(x.s.id) : ''}${way(x)}
        ${x.s.id === 'r1' ? runHtml(x) : ''}
        ${host(x) ? head(host(x)) : x.mains.length ? `<div class="sub" style="margin-top:6px">본 대회: ${x.mains.slice(0, 2).map(t => `${day(t.날짜)} ${esc(t.시작 || '')} ${esc(t.이름)} · ${OH.h.plg(B.pubById[t.펍])}${esc(B.pubById[t.펍].이름)}`).join(' / ')}${x.mains.length > 2 ? ` 외 ${x.mains.length - 2}개` : ''}</div>`
          : '<div class="note">본 대회 일정: 확인 중</div>'}
        ${chosenHtml(of(x))}
        ${onl(x)}
        ${hall(host(x))}${x.pubs.length ? '<h2 style="margin-top:12px">이 대회 새틀 여는 펍</h2>' : x.run.length ? '' : `<div class="note" style="margin-top:12px">${inHall(host(x)).length ? '펍에서 여는 새틀은 아직 올라오지 않았습니다' : '아직 올라온 새틀이 없습니다'}</div>`}
        ${OH.h.more(x.pubs, 'sat' + x.s.id, g => `<div class="sat-pub"><div class="row" style="justify-content:space-between"><b>${pubA(g.p)}</b>${g.p.등급 === '가맹' ? '<span class="tag ga">제휴</span>' : ''}</div>
          ${g.ts.map(t => `<div class="sub${go(t) ? '' : ' sat-x'}">${day(t.날짜)} ${esc(t.시작 || '시간 미정')}${OH.h.closeTag(t)} · ${esc(t.이름)}${((f, g) => !OH.h.noMoney(t) ? `<div class="sat-ln">낼 것 <b>${esc(f || '포스터에 표기 없음')}</b> → 걸린 것 <b>${esc(g || '포스터에 표기 없음')}</b></div>` : f || g ? `<div class="sat-ln">${[f && `낼 것 <b>${esc(f)}</b>`, g && `걸린 것 <b>${esc(g)}</b>`].filter(Boolean).join(' → ')}</div>` : '')(OH.h.feeOf(t), OH.h.gtdText(t))}${OH.h.endText(t, true) ? esc(OH.h.endText(t, true)) : ''}</div>`).join('')}</div>`)}</div>`;
    return `<h1>대회사 새틀 · 따면 가는 대회</h1>
      <div class="note" style="margin:0 0 8px">새틀 = 큰 대회 참가권이 걸린 작은 대회. 어느 새틀을 따면 어느 대회에 가는지 대회사별로 모았습니다. 오늘부터 올라온 것만.</div>
      ${rest.length ? `<div class="box sat-box">${chosenHtml(rest)}</div>` : ''}
      ${has.map(box).join('') || (rest.length ? '' : '<div class="st dim">지금 올라온 새틀이 없습니다.</div>')}
      ${none.length ? `<div class="note" style="margin-top:12px">새틀로 확인된 대회가 아직 없는 곳: ${none.map(x => esc(x.s.이름)).join(' · ')}. 참가권을 시상으로 주는 대회는 여기에서 빠질 수 있습니다.</div>` : ''}
      <div style="margin-top:14px"><button class="sm" data-b="sat.rule" aria-expanded="${open}">잇는 기준 · 보이는 순서 ${open ? '닫기' : '보기'}</button>
        ${open ? `<div class="box"><b>새틀을 잇는 기준</b>${RULE.map((r, i) => `<div class="sub" style="margin-top:6px">${i + 1}. ${r}</div>`).join('')}</div>` : ''}</div>`;
  }
  const css = document.createElement('style');
  css.textContent = `.tag.sat,.tag.satn{border:1px solid var(--ok);color:var(--ok)}
button.tag.sat{cursor:pointer;background:none;min-height:32px;padding:4px 10px;font-size:12px;line-height:1.2;font-weight:inherit;position:relative}
button.tag.sat::after{content:"";position:absolute;inset:-6px -2px}
.sat-tk{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0 3px}.sat-tk span{border:1px solid var(--line);border-radius:6px;padding:5px 9px;font-size:14px}
.sat-on1{margin-top:4px;overflow-wrap:anywhere}.sat-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:4px 0 8px}.sat-top button{min-height:44px}
.sat-box.sat-on{border-color:var(--ok)} .sat-run{display:block;width:100%;min-height:52px;margin:0 0 6px;padding:7px 12px;text-align:left;line-height:1.4;white-space:normal;overflow-wrap:anywhere}.sat-run>b,.sat-run>span{display:block}.sat-run.sat-x{opacity:.6} .sat-pub{padding:10px 0;border-top:1px solid var(--line)} .sat-pub .sub{margin-top:2px;overflow-wrap:anywhere}.sat-pub .sat-x{opacity:.6}.sat-ln{color:var(--ink);word-break:keep-all}`;
  document.head.appendChild(css);

  OH.reg('sat', {
    tab: { id: 'sat', label: '새틀', view, solo: true },
    idOf: (who, can) => { const a = adB(), s = SERIES.find(s => { const o = ownerOf(s); return o ? o.who === who : !a && s.이름 === who; }); if (!s) return null; const x = links().find(x => x.s.id === s.id); return x && (can ? x.near !== '9999' : true) ? s.id : null; },
    find: who => { const x = links().find(x => x.sats.length && (x.s.이름 === who || x.s.re.test(who))); return x ? x.s.id : null; },
    slots: {
      tourBadge(t) { const s = match(t); return s ? `<button class="tag sat" data-b="sat.go" data-id="${s.id}" title="${esc(s.이름)} 새틀 여는 펍 모아 보기">${esc(s.이름)} 새틀</button> ` : ''; },
      pubTop(p) {
        const mine = links().map(x => ({ s: x.s, n: x.sats.filter(t => t.펍 === p.id).length })).filter(x => x.n);
        return mine.length ? `<div class="sat-top"><b>이 펍이 여는 새틀</b>${mine.map(x => `<button class="sm" data-b="sat.go" data-id="${x.s.id}">${x.n}개 → ${esc(x.s.이름)} 대회 ›</button>`).join('')}</div>` : '';
      },
    },
    act(a, d) {
      if (a === 'rule') open = !open;
      else if (a === 'go') { focus = d.id || null; jump = d.on ? 'onl_' : 'sat_'; OH.S.tab = 'sat'; OH.S.pub = null; }
      else if (a === 'pub') { if (arguments[3] && arguments[3].preventDefault) arguments[3].preventDefault(); if (B.pubById[d.id] && OH.ON('pub')) { OH.S.tab = 'pubs'; OH.S.pub = d.id; } }
    },
    after() {

      document.querySelectorAll('.ohead button.tag.sat').forEach(b => { const e = document.createElement('span'); e.className = b.className; e.textContent = b.textContent; b.replaceWith(e); });
      document.querySelectorAll('.orow .obody .obtn').forEach(box => {
        const t = B.tourById(box.closest('.orow').querySelector('.ohead').dataset.orow), s = t && match(t);
        if (s && !box.querySelector('[data-b="sat.go"]')) box.insertAdjacentHTML('beforeend', `<button data-b="sat.go" data-id="${s.id}">${esc(s.이름)} 새틀 여는 펍 보기</button>`);
      });

      if (OH.S.tab !== 'sat' || !focus || !jump) return;
      const e = document.getElementById(jump + focus) || document.getElementById('sat_' + focus); jump = false; if (e && e.scrollIntoView) e.scrollIntoView({ block: 'start' });
    },
    snap: () => ({ f: focus, o: open }), restore(v) { focus = (v && v.f) || null; open = !!(v && v.o); },
    test: { SERIES, RULE, match, isMain, links, runPubs, focus: () => focus },
  });
})();
