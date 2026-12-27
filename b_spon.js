






(function () {
  "use strict";
  const OH = window.OH, H = OH.h, { esc, md, DOW, dOf } = H;
  const SATW = /satelli|새틀/i, MAINW = /main\s*event|메인\s*이벤트/i;
  const satBlock = () => OH.ON('sat') && OH.BLOCKS.sat && OH.BLOCKS.sat.test ? OH.BLOCKS.sat : null;
  const left = r => r.날짜 >= OH.TODAY && !H.started({ 날짜: r.날짜, 시작: r.시작, 시차분: r.시차분 });

  const at = r => { const m = H.startMin(r); return (dOf(r.날짜) - dOf(OH.TODAY)) / 6e4 + (m == null ? 1439 : m + (r.시차분 || 0)); };
  const byAt = (a, b) => at(a) - at(b);
  const when = r => (r.날짜 === OH.TODAY ? '오늘' : `${md(r.날짜)}(${DOW[dOf(r.날짜).getDay()]})`) + (r.시작 ? ' ' + r.시작 : '') + (r.시차분 ? ' 현지' : '');

  const CUR = { cpm: 'VND' };
  const bare = v => String(v).replace(/\s*GTD\s*$/i, '');
  function gtd(r) {
    if (!r.보장) return '';
    if (!r.곳) return H.gtdText(r);
    if (!H.hostMoney()) return r.보장;
    if (r.해외) { const c = /VND|USD|PHP|JPY|TWD|KRW|원|동/.test(r.보장) ? '' : CUR[r.대회]; return c === undefined ? '' : bare(r.보장) + (c ? ' ' + c : ''); }
    return /KRW/.test(r.보장) ? bare(r.보장) : H.hostGtd(r.보장);
  }

  function roster() {
    const a = OH.ON('ad') && OH.BLOCKS.ad && OH.BLOCKS.ad.orgs ? OH.BLOCKS.ad : null;
    if (a) return a.orgs().map(o => ({ who: o.who, host: h => a.isHost(h, o), hit: n => a.named(n, o), logo: a.logoOf(o), ment: [o.ment, o.ment2].filter(Boolean), keep: o.keep }));
    return (OH.D.대회사일정 || []).map(h => ({ who: h.이름, host: x => x === h, hit: () => false, logo: '' }));
  }

  const match = t => { const s = satBlock(); return s ? s.test.match(t) : null; };
  function goal(r) {
    const n = String(r.이름 || ''), to = /SATELLITE\s+TO\s+(.+?)(?:\s*-\s*1\s+IN\s+\d+)?\s*$/i.exec(n);
    if (to) return to[1];
    if (r.곳) {
      const m = /(Mini\s+)?(?:Main\s+Event|M-E)\s+(?:Milestone\s+)?Satellite/i.exec(n);
      if (m) return (m[1] ? '미니 ' : '') + '메인 이벤트';
      const x = /^(?:APL\s+WINTER\s+GAMES\s+)?(?:S-\d+\s+)?([^—]+?)\s+(?:Milestone\s+)?Satellite/i.exec(n);
      return x ? x[1] : '';
    }
    const s = r.새틀 && match(r);
    return s ? s.이름 : '';
  }
  const online = who => (OH.ON('online') && OH.BLOCKS.online && OH.BLOCKS.online.rows || []).filter(r => r.회사 === who && left(r)).sort(byAt);

  const proof = t => t.새틀 !== 'r1' || /러너\s*원|RUNNER\s*ONE|\bR1\b/i.test(JSON.stringify(Object.assign({}, t, { 새틀: 0, 사진: 0, 펍: 0 }))) || !!(satBlock() && satBlock().test.runPubs().some(p => p.id === t.펍));
  function rowsOf(o) {
    const hosts = (OH.D.대회사일정 || []).filter(h => h.기간 && h.기간.끝 >= OH.TODAY && o.host(h)), sid = hosts.map(h => h.큰대회).filter(Boolean);
    const mine = hosts.flatMap(h => (h.일정 || []).filter(r => r && r.이름).map(r => ({ 날짜: r.날짜, 시작: r.시작, 이름: r.이름, 보장: r.보장, 걸림: !!H.raw(r).보장, 본대회: r.본대회, 펍: r.펍, 시차분: h.시차분 || 0, 해외: !!h.시차분 || h.지역 === '해외', 곳: h.이름, 대회: h.큰대회, 한장: r.한장 })));
    const key = r => [r.날짜, r.시작, r.펍].join(), have = new Set(mine.filter(r => r.펍).map(key));
    const pub = OH.base.all().filter(t => t.날짜 >= OH.TODAY && OH.base.pubById[t.펍] && (o.hit(H.raw(t).이름) || (t.새틀 && (sid.includes(t.새틀) || (s => !!s && o.hit(s.이름))(match(t))))) && !have.has(key(t)));
    const ok = pub.filter(proof), cut = pub.filter(left).length > ok.filter(left).length;
    return { hosts, cut, rows: mine.concat(ok).filter(left).sort(byAt) };
  }
  const isSat = r => !!r.새틀 || SATW.test(H.raw(r).이름 || '') || !!match(r);

  const r1N = o => { const s = o.who === '러너1' ? satBlock() : null, x = s && s.test.links().find(x => x.s.id === 'r1'); return x ? x.sats.filter(H.canGo).length : 0; };
  const shown = who => who === '러너1' ? '러너원' : who;

  const frontOf = (F, R) => R.map(r => r && r.한장 && F.find(x => x.한장 === r.한장)).find(Boolean) || F.find(x => x.한장 && !F.some(y => !y.한장 && y.시작 === x.시작 && y.끝 === x.끝)) || F.find(x => !x.한장) || F[0] || null;
  let last = [];
  function cards() {
    const F = OH.BLOCKS.month && OH.BLOCKS.month.fronts ? OH.BLOCKS.month.fronts() : [];
    return roster().map((o, i) => {
      const { hosts, rows, cut } = rowsOf(o), on = online(o.who), n1 = r1N(o);
      const r1 = o.who === '러너1' && !!satBlock() && satBlock().test.runPubs().length > 0;
      if (!rows.length && !on.length && !cut && !n1 && !r1) return null;

      const ids = new Set(o.who === '러너1' && satBlock() ? satBlock().test.runPubs().map(p => p.id) : []);
      const run = OH.base.all().filter(t => ids.has(t.펍) && !t.이벤트 && left(t)).map(t => Object.assign({}, t, { 새틀: t.새틀 || 'r1' }));
      const S = rows.filter(r => isSat(r) && !ids.has(r.펍)).concat(run).sort(byAt), rest = rows.filter(r => !isSat(r) && !ids.has(r.펍)), main = rest.find(r => MAINW.test(r.이름)), next = main || rest[0];
      const sat = (main && S.find(r => MAINW.test(goal(r) || ''))) || S.find(goal) || S[0];
      return { i, o, n1, r1, host: hosts[0], hosts, sat, next, isMain: !!main, far: !!(sat && next && !goal(sat) && at(sat) > at(next)), on, front: frontOf(F.filter(x => o.hit(x.이름)), [next, sat]), first: Math.min(...[sat, next, on[0]].filter(Boolean).map(at)) };
    }).filter(Boolean).sort((a, b) => a.first - b.first || a.i - b.i);
  }
  const place = r => (p => p ? p.이름 : '')(r.펍 && OH.base.pubById[r.펍]);
  const short = n => String(n).replace(/^풀팟홀덤 X 에이피에스\s*/, '').replace(/^(?:APL (?:WINTER GAMES|SEOUL)\s+)+/, '');
  const 내려받기 = 키 => OH.ON('storebtn') && OH.BLOCKS.storebtn ? OH.BLOCKS.storebtn.row(키) : '';
  const 작은받기 = 키 => OH.ON('storebtn') && OH.BLOCKS.storebtn && OH.BLOCKS.storebtn.mini ? OH.BLOCKS.storebtn.mini(키) : '';
  const anyCal = () => !(window.OHOFF && OHOFF('month') && OHOFF('sat'));
  const roomOf = o => !(o.keep && !(o.who === 'APS' && OH.ON('ad') && OH.BLOCKS.ad.homeOf)) && OH.ON('ad') && !!OH.BLOCKS.ad.test && OH.BLOCKS.ad.test.ADS.some(x => x.who === o.who && x.room);
  const idle = c => anyCal() || roomOf(c.o) ? '' : ' disabled style="opacity:1"';
  function card(c) {
    const s = c.sat, g = s && goal(s), n = c.next, o = c.on[0], x = c.front;
    const S = s ? `<span class="sp-s"><i>${c.far ? '그 뒤 새틀' : '새틀'}</i> <b>${esc(when(s))}</b> ${esc(place(s))} ${g ? `→ <b>${esc(g)}</b>${/milestone/i.test(s.이름) ? ` <small>${esc(short(s.이름))}</small>` : ''}` : esc(short(s.이름))}</span>` : '';
    const N = n ? `<span class="sp-m"><i>${c.isMain ? '본 대회' : '다음 대회'}</i> <b>${esc(when(n))}</b> ${gtd(n) ? `<b>${esc(gtd(n))}</b> ` : ''}${esc([gtd(n) ? short(n.이름).replace(/\s*[\d,]+\s*GTD\b/i, '') : short(n.이름), place(n)].filter(Boolean).join(' · '))}</span>` : '';
    const R = c.n1 ? `<span class="sp-r"><b>새틀 ${c.n1}개 보기</b></span>` : c.r1 ? `<span class="sp-r"><b>제휴 러너펍 매장 게임 보기</b></span>` : '';
    const 단추 = 내려받기([c.o.who]), 작은 = 작은받기([c.o.who]), 일정 = (n || s) && anyCal();
    return `<div class="sp-c${단추 ? ' sp-has' : ''}" data-who="${esc(c.o.who)}"><button class="sp-p"${idle(c)} data-b="spon.open" data-who="${esc(c.o.who)}" aria-label="${esc(shown(c.o.who))} ${x ? '포스터 크게 보기' : '자세히 보기'}">${x ? `<img src="${esc(x.사진)}" alt="${esc(x.이름)} 포스터">` : c.o.logo || `<b>${esc(shown(c.o.who))}</b>`}</button>
      <div class="sp-t"><div class="sp-h${작은 ? 일정 ? ' sp-hm' : ' sp-hm sp-h0' : ''}"><b>${esc(shown(c.o.who))}</b>${작은}${일정 ? `<button data-b="spon.cal" data-who="${esc(c.o.who)}">일정 보기 ›</button>` : ''}</div>${(c.o.ment || []).map(x => `<p class="sp-word">${esc(x)}</p>`).join('')}
      ${n || s || o || R ? `<button class="sp-b${s && o ? ' sp-3' : ''}"${idle(c)} data-b="spon.open" data-who="${esc(c.o.who)}">${R}${c.far ? N : S}${o ? `<span class="sp-o"><i>온라인 새틀</i> <b>${esc(when(o))}</b> → <b>${esc(o.가는)}</b>${o.무료 ? ' · 무료' : ''}<small>게임머니(현금 아님) · ${esc(o.확인)} 확인</small></span>` : ''}${c.far ? S : N}</button>` : ''}${단추}</div></div>`;
  }
  let left0 = 0;
  function view() {
    last = cards(); if (!last.length) return '';
    return `<section class="sp" id="spon" aria-label="대회사 대회${OH.ON('sat') ? ' · 새틀' : ''}"><div class="sp-top"><h2>대회사 대회${OH.ON('sat') ? ' · 새틀' : ''}</h2>${OH.ON('sat') ? '<button data-b="sat.go">새틀 모두 ›</button>' : ''}</div><div class="sp-run">${last.map(card).join('')}</div></section>`;
  }

  const rank = r => r.본대회 || (MAINW.test(r.이름) && !isSat(r)) ? 0 : (r.걸림 ?? !!H.raw(r).보장) && !isSat(r) ? 1 : 2;
  function over() {
    const seen = new Set(), L = roster().flatMap(o => rowsOf(o).rows.filter(r => r.날짜 === OH.TODAY).map(r => ({ o, r }))).sort((a, b) => rank(a.r) - rank(b.r) || byAt(a.r, b.r)).filter(x => { const k = x.o.who + x.r.시작 + x.r.이름; return seen.has(k) ? false : seen.add(k); });

    const one = L.filter((x, i) => L.findIndex(y => y.o.who === x.o.who) === i), two = one.concat(L.filter(x => !one.includes(x))).slice(0, 2);
    return L.length ? `<section class="sp-ov"><h2>오늘 대회사 대회</h2>${two.sort((a, b) => byAt(a.r, b.r)).map(({ o, r }) => `<button${anyCal() ? '' : ' disabled style="opacity:1"'} data-b="spon.cal" data-who="${esc(o.who)}" data-d="${r.날짜}"><b>${esc(r.시작 || '시간 미정')}${r.시차분 ? ' 현지' : ''}</b><span><b>${esc(o.who)}</b> ${esc(short(r.이름))}${gtd(r) ? ` · ${esc(gtd(r))}` : ''}</span>${anyCal() ? '<i>›</i>' : ''}</button>`).join('')}${내려받기(two.map(x => x.o.who))}<small>올라온 일정 기준 · 참가 인원은 자료가 없어 적지 않습니다</small></section>` : '';
  }
  const css = document.createElement('style');
  css.textContent = `.sp{margin:0 0 8px;min-width:0}.sp-top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px}.sp-top h2{margin:0;font-size:17px;line-height:1.25}.sp-top button,.sp-h button{flex:none;min-height:44px;border:0;background:none;padding:0 6px;font-size:14px;font-weight:700;color:var(--point);white-space:nowrap}
.sp-run{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;overscroll-behavior-x:contain}.sp-run::-webkit-scrollbar{display:none}
.sp-top h2::after,.sp-ov h2::after{display:none}.sp-c{flex:0 0 90%;max-width:400px;min-width:0;box-sizing:border-box;scroll-snap-align:start;display:flex;gap:8px;height:176px;padding:6px;border:1px solid var(--point);border-radius:var(--r);background:var(--card);overflow:hidden}.sp-c:only-child{flex-basis:100%}
.sp-p{flex:none;width:104px;height:100%;min-height:0;padding:0;border:0;border-radius:6px;background:#0C2240;color:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center}.sp-p>img{width:100%;height:100%;object-fit:contain;display:block}.sp-p .ad-logo{width:92px;height:62px;font-size:20px}.sp-p>b{font-size:17px;padding:4px;overflow-wrap:anywhere}
.sp-t{flex:1;min-width:0;display:flex;flex-direction:column}.sp-h{display:flex;align-items:center;justify-content:space-between;gap:4px;margin:-8px 0 -8px}.sp-h>b{min-width:0;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#list button.sp-b{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;gap:4px;padding:0;border:0;background:none;text-align:left;font-weight:400;font-size:14px;line-height:1.3;white-space:normal;overflow:hidden}
.sp-b>span{flex:none;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;word-break:keep-all;overflow-wrap:anywhere}.sp-b>.sp-m,.sp-3>.sp-s{-webkit-line-clamp:2}.sp-b i{font-style:normal;font-size:12px;font-weight:700;color:var(--ok)}.sp-b .sp-m i{color:var(--point)}.sp-b small{font-size:12px;color:var(--dim)}.sp-o small{display:block;letter-spacing:-.4px}
.sp-ov{margin:0 0 12px;padding:8px 10px;border:1px solid var(--point);border-radius:var(--r);background:var(--card)}.sp-ov h2{margin:0 0 2px;font-size:16px}.sp-ov button{display:flex;width:100%;gap:8px;align-items:center;justify-content:flex-start;min-height:44px;padding:4px 0;border:0;border-top:1px solid var(--line);background:none;text-align:left;font-size:14px;font-weight:400;line-height:1.3}.sp-ov button>b{flex:none}.sp-ov button>span{flex:1;min-width:0;overflow-wrap:anywhere}.sp-ov i{font-style:normal}.sp-ov small{font-size:12px;color:var(--dim)}
@media (max-width:599px) and (max-height:739px){.sp{margin-bottom:4px}.sp-c{height:118px}.sp-p{width:68px}.sp-p .ad-logo{width:62px;height:42px;font-size:15px}.sp-b>span,.sp-b>.sp-m{-webkit-line-clamp:2}#list button.sp-b{font-size:13px;gap:2px;line-height:1.25}.sp-3>.sp-s,.sp-3>.sp-m{-webkit-line-clamp:1}.sp-s small{display:none}}
@media (max-width:599px) and (max-height:599px){.sp-top{min-height:0;height:26px}.sp-top h2{font-size:15px}.sp-top button{position:relative;min-height:26px;height:26px}.sp-c{height:78px;padding:4px 6px}.sp-p{width:46px}.sp-p .ad-logo{width:44px;height:32px;font-size:13px}.sp-h{margin:-8px 0 -10px}.sp-h>b{font-size:16px}.sp-b>span,.sp-b>.sp-m{-webkit-line-clamp:1}.sp-b>.sp-o{-webkit-line-clamp:2}.sp-3>.sp-o{display:none}}
@media (min-height:600px),(min-width:600px){.sp-c{height:auto;min-height:176px}.sp-p{height:auto;align-self:stretch;position:relative}.sp-p>img{position:absolute;inset:0}
#list button.sp-b{flex:1 0 auto;overflow:visible}.sp-b>span,.sp-b>.sp-m,.sp-b>.sp-o,.sp-3>.sp-s,.sp-3>.sp-m{display:block;-webkit-line-clamp:unset;overflow:visible}
.sp-t>.sp-h:only-child{margin:auto 0;justify-content:center}}
@media (max-width:599px) and (min-height:600px) and (max-height:739px){.sp-c{height:auto;min-height:118px}}
.sp-h>b:only-child{padding:10px 0}.sp-b>.sp-r{color:var(--point);font-size:15px}
@media (max-width:599px) and (min-height:600px){.sp-top{min-height:32px}.sp-top button{margin:-6px 0}}
@media (max-width:374px) and (min-height:600px){.sp{margin-bottom:2px}.sp-c{min-height:0;padding:4px 6px}.sp-p{width:72px}.sp-p .ad-logo{width:66px;height:44px;font-size:15px}#list button.sp-b{font-size:13px;line-height:1.25;gap:2px}.sp-b>.sp-r{font-size:14px}}
@media (max-width:359px) and (min-height:600px){.sp{margin:-8px 0 0}.sp-top{min-height:20px}.sp-top h2{font-size:14px}.sp-top button{margin:-12px 0}.sp-c{flex-basis:96%;display:block;position:relative;min-height:0;padding:1px 6px}.sp-p{position:absolute;z-index:1;left:6px;top:1px;width:34px;height:24px}.sp-c .sp-p{height:24px}.sp-p .ad-logo{width:34px;height:22px;font-size:9px}.sp-p>b{font-size:9px;padding:0}.sp-h{margin:-10px 0 -9px;padding-left:40px}.sp-h>b:only-child{padding:10px 0}#list button.sp-b{font-size:12px;line-height:1.18;gap:0}.sp-b i,.sp-b small{font-size:11.5px}}`;
  css.textContent += '.sp-word{flex:none;margin:0 0 2px;font-size:13px;letter-spacing:-.5px;font-weight:700;line-height:1.25;word-break:keep-all;overflow-wrap:anywhere}@media (max-width:359px){.sp-word{font-size:12px}}@media (max-width:599px) and (max-height:739px){.sp-word{line-height:1.1;margin:0}}@media (max-width:599px) and (max-height:599px){.sp-word{font-size:12px}.sp-c{height:94px}}';
  document.head.appendChild(css);

  const of = who => cards().find(c => c.o.who === who);
  function cal(c, d) {
    const r = c.next || c.sat; if (!r || !OH.ON('month')) return false;
    const 줄 = d ? rowsOf(c.o).rows.find(x => x.날짜 === d) || r : c.sat && c.next && at(c.sat) < at(c.next) ? c.sat : r, day = d || 줄.날짜;
    const 묶 = c.hosts.find(h => h.이름 === 줄.곳) || c.hosts.find(h => (h.일정 || []).some(x => x && x.날짜 === day)) || c.host;
    OH.BLOCKS.month.act('host', { h: 묶 ? 묶.이름 : null, d: day }); return true;
  }
  OH.reg('spon', {
    slots: { todaySpon: view, overTop: over },
    act(a, d) {
      const c = of(d.who); if (!c) return false;
      if (a === 'cal') return cal(c, d.d) || (OH.S.tab = 'sat', true);
      if (a !== 'open') return false;
      if (!(c.o.keep && !(c.o.who === 'APS' && OH.ON('ad') && OH.BLOCKS.ad.homeOf)) && OH.ON('ad') && OH.BLOCKS.ad.room && OH.BLOCKS.ad.room(c.o.who)) return false;
      if (c.n1 || c.r1) return satBlock().act('go', { id: 'r1' });
      const i = c.front ? (OH.D.앞포스터 || []).indexOf(c.front) : -1, s = satBlock();
      if (i >= 0 && OH.ON('month')) { OH.BLOCKS.month.act('front', { p: i }); return false; }
      const id = s && (c.sat || c.on.length) && s.idOf ? s.idOf(c.o.who) : null;
      if (id) return s.act('go', { id });
      return cal(c) || (c.o.who === '러너1' && c.host && OH.ON('month') ? (OH.BLOCKS.month.act('host', { h: c.host.이름, d: OH.TODAY }), true) : !OH.ON('month') && (OH.S.tab = 'sat', true));
    },
    after() { const e = document.querySelector('#spon .sp-run'); if (!e) return; if (left0) e.scrollLeft = left0; e.addEventListener('scroll', () => { left0 = e.scrollLeft; }, { passive: true }); e.addEventListener('error', x => { if (x.target.tagName === 'IMG') x.target.remove(); }, true); },
    has: x => last.some(c => c.front === x),
    test: { cards, goal, online, over, at, todayWho: () => roster().filter(o => rowsOf(o).rows.some(r => r.날짜 === OH.TODAY)).map(o => o.who) },
  });
})();
