
(function () {
  "use strict";
  const OH = window.OH, D = window.OH_OVER; if (!OH || !D) return;
  const { esc } = OH.h, B = OH.base, KST = s => new Date(/[Z+]/.test(s.slice(10)) ? s : s + ':00+09:00').getTime();
  let live = {}, calc = null, calcId = '', openId = null, sortBy = 'ev', helpId = null, calcOpen = false;
  const now = () => Date.now(), mins = ms => Math.round(ms / 60000);



  const 숫칸 = /^(lv|sb|bb|남초|남은|첫|리|엔|엔트리|평균|총칩|매장|보장|시상|표|덤|분|마감lv|매장수|기준|정가|돈|칩|끊김)$/;
  const 한칸 = new RegExp(숫칸.source + '|^(때|끝시|마감|id|길|live)$');
  const 때꼴 = /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:?\d\d)?$/;
  const 막 = s => s.replace(/</g, '＜').replace(/>/g, '＞');
  const 수 = v => { if (typeof v === 'number') return Number.isFinite(v) ? v : undefined; const s = typeof v === 'string' ? v.replace(/,/g, '').trim() : ''; return /^-?\d+(\.\d+)?$/.test(s) ? +s : undefined; };
  const 표거름 = (o, f) => { const r = {}; for (const k in o || {}) { const v = f(o[k]); if (v !== undefined) r[막(k)] = v; } return r; };
  const 블거름 = o => 표거름(o, x => { const a = [].concat(x).map(수); return a.length > 1 && a.every(n => n !== undefined) ? a : undefined; });
  const 거름 = (v, k) => {
    if (v == null || typeof v === 'boolean') return v;
    if (typeof v === 'object' && 한칸.test(k)) return undefined;
    if (k === '펍') return Array.isArray(v) ? v.map(x => 거름(x, 'id')).filter(x => typeof x === 'string' || typeof x === 'number') : undefined;
    if (Array.isArray(v)) return v.map(x => 거름(x));
    if (typeof v === 'object') { const o = {}; for (const n in v) o[막(n)] = n === '블' ? 블거름(v[n]) : n === '휴' ? 표거름(v[n], 수) : 거름(v[n], n); return o; }
    if (숫칸.test(k)) return 수(v);
    if (typeof v !== 'string') return v;
    if (k === '때' || k === '끝시' || k === '마감') return 때꼴.test(v) && Number.isFinite(KST(v)) ? v : '';
    return k === 'id' || k === '길' || k === 'live' ? v.replace(/[<>"'`\\]/g, '') : 막(v);
  };
  const 글거름 = v => v && JSON.parse(막(JSON.stringify(v)));
  const 판거름 = l => (Array.isArray(l) ? l : []).map(g => 거름(g)).filter(g => g && g.펍 && g.펍.length && g.조각 && g.조각.length && g.조각.every(c => c.때) && (g.진행 ? g.지금 && g.지금.때 : g.마감 && g.바인 && g.바인[0] && g.바인.every(b => b.돈 !== undefined && b.칩 > 0)));
  D.판 = 판거름(D.판); D.대기 = 글거름(D.대기) || []; D.길 = 글거름(D.길) || {};
  const 처음 = { 날: D.날, 판: D.판, 대기: D.대기 }, DROP = 180;
  let 진행 = [], 서버 = false, 서버글 = '', 끊김 = false;
  function take(j) {
    if (j && Array.isArray(j.판)) j.판 = 판거름(j.판);
    if (j && j.곳) j.곳 = 거름(j.곳);

    서버 = !!(j && Array.isArray(j.판) && (j.날 === OH.TODAY || (j.날 === OH.h.addDay(OH.TODAY, -1) && j.유효까지 && now() <= KST(j.유효까지))));
    if (서버) {
      const 산 = !j.유효까지 || now() <= KST(j.유효까지);
      const fresh = !산 ? [] : j.판.filter(g => g.조각 && g.조각.length && now() - Math.min(...g.조각.map(c => KST(c.때))) <= DROP * 6e4);
      끊김 = !fresh.length && (j.판.length > 0 || j.끊김 > 0); D.날 = j.날; D.판 = fresh.filter(g => !g.진행); D.대기 = []; 진행 = fresh.filter(g => g.진행); live = {};
    } else {
      D.날 = 처음.날; D.판 = 처음.판; D.대기 = 처음.대기; 진행 = [];
      live = j && (!j.날 || j.날 === OH.TODAY) ? j.곳 || {} : {};
    }
  }
  const hm = ms => new Date(ms + 9 * 36e5).toISOString().slice(11, 16);
  const md = ms => { const d = new Date(ms + 9 * 36e5); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate(); };
  const hc = ms => hm(Math.round(ms / 6e4) * 6e4);
  const stamp = ms => md(ms) + ' ' + hm(ms);
  const left = m => m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`;
  const man = v => { const w = Math.round(v * 100) / 100; return (w >= 100 ? Math.round(w).toLocaleString('ko-KR') : (Math.round(w * 10) / 10)) + '만'; };
  const chip = v => v >= 1e5 ? Math.round(v / 1e3).toLocaleString('ko-KR') + 'K' : Math.round(v).toLocaleString('ko-KR');
  const pct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v * 100)) + '%';
  const pub = id => B.pubById[id], pubName = g => g.펍.map(id => (pub(id) || {}).이름).filter(Boolean).join(' · ');
  const pubHtml = g => g.펍.map(pub).filter(p => p && p.이름).map(p => OH.h.plg(p) + esc(p.이름)).join(' · ');


  const whole = r => r.ps.every(c => c.총칩 > 0) && r.g.조각.length >= Math.max(r.g.펍.length, r.g.매장수 || 0);

  function share(총칩, 칩) { return 칩 / (총칩 + 칩); }
  function work(g) {
    const ps = g.조각.map(c => { const l = c.live && live[c.live]; return l && KST(l.때) >= KST(c.때) ? Object.assign({}, c, l, { 엔트리: undefined }) : c; });
    const sum = f => ps.reduce((a, c) => a + (f(c) || 0), 0), 총칩 = sum(c => c.총칩);
    const 엔 = sum(c => c.엔트리 != null ? c.엔트리 : (c.첫 || 0) + (c.리 || 0));
    const r = { g, ps, 총칩, 엔, 남은: sum(c => c.남은), 첫: sum(c => c.첫), 리: ps.some(c => c.리 != null) ? sum(c => c.리) : null, 때: Math.min(...ps.map(c => KST(c.때))) };
    r.끝 = KST(g.마감); r.남 = mins(r.끝 - now()); r.묵은 = mins(now() - r.때);
    r.lv = Math.max(...ps.map(c => c.lv || 0)); r.bb = Math.max(...ps.map(c => c.bb || 0));
    const b = g.바인[0], 새칩 = g.바인[g.바인.length - 1].칩;
    r.옵 = g.바인.map(b => { const s = share(총칩, b.칩); return g.표 ? { b, s, 본전: Math.max(0, (b.돈 - s * (g.덤 || 0)) / (s * g.표)) } : { b, s, 몫: s * g.시상, ev: s * g.시상 / b.돈 - 1 }; });
    if (!g.표) { r.ev = r.옵[0].ev; r.더 = Math.max(0, Math.floor((b.칩 * g.시상 / b.돈 - 총칩 - b.칩) / 새칩)); r.찬 = g.바인.length < 2 && r.리 > 0 ? null : 엔 * (g.정가 || b.돈) / g.보장; }
    else { r.본전 = r.옵[0].본전; r.찬 = g.기준 ? 엔 / g.기준 : null; }
    r.확인 = r.묵은 > 40;
    r.딱지 = g.표 ? '시트' : r.ev >= .3 ? '오버레이 아주 큼' : r.ev >= .05 ? '오버레이 큼' : r.ev >= -.1 ? '본전 근처' : r.찬 >= 1 ? 'GTD 넘은 인기 판' : '인기 판';
    return r;
  }

  function clock(r) {
    const g = r.g, t = now(), L = r.ps.find(c => c.끝시 && KST(c.끝시) > t - 9e4);
    if (L) return { lv: L.lv, sb: L.sb, bb: L.bb, 끝: KST(L.끝시), 쉼: L.쉼, 셈: false };
    const c = r.ps.find(c => c.남초 != null); if (!c || !g.블) return null;
    let lv = c.lv, 끝 = KST(c.때) + c.남초 * 1000;
    for (let i = 0; i < 40; i++) {
      const b = g.블[lv]; if (!b) return null;
      if (t < 끝) return { lv, sb: b[0], bb: b[1], 끝, 쉼: false, 셈: true };
      const w = (g.휴 && g.휴[lv] || 0) * 6e4, n = g.블[lv + 1]; if (!n) return null;
      if (t < 끝 + w) return { lv: lv + 1, sb: n[0], bb: n[1], 끝: 끝 + w, 쉼: true, 셈: true };
      끝 += w + g.분 * 6e4; lv++;
    }
    return null;
  }
  const two = n => String(n).padStart(2, '0');
  const dur = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' : '') + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); };
  function face(r) {
    const c = clock(r), g = r.g, b = g.바인[0].칩, bb = c ? c.bb : r.bb, lv = c ? c.lv : r.lv, 옛 = !c && (r.확인 || g.공개), n = g.마감lv && !옛 ? g.마감lv - lv : null;
    return { lv: c && c.쉼 ? 'BREAK' : 옛 ? stamp(r.때) + (g.공개 ? ' 자료' : ' 사진') : 'LEVEL ' + lv, clk: c ? dur(c.끝 - now()) : '--:--', bl: c && c.bb ? `${(c.sb || 0).toLocaleString()} / ${c.bb.toLocaleString()}` : bb ? 'BB ' + bb.toLocaleString() : '', nx: c && c.쉼 ? `다음 LV${lv}` : 옛 && g.공개 ? '그때 블라인드' : '블라인드',
      age: left(Math.max(0, mins(now() - r.때))) + ' 전', tag: mins(now() - r.때) > STALE ? '오래된 숫자' : '', bbs: bb && !옛 ? Math.round(b / bb) + 'BB' : '-', cl: dur(r.끝 - now()), ln: n == null ? hc(r.끝) + ' 마감' : n > 0 ? `${n}레벨 남음` : '이번 레벨이 끝', hot: r.끝 - now() < 18e5 };
  }
  const K = (r, k, f) => `<span data-ovk="${r.g.id}|${k}">${f[k]}</span>`;
  const STALE = 30, ROUTE_OLD = 60, ROUTE_LEFT = 20;




  const flat = s => String(s || '').toUpperCase().replace(/[^A-Z0-9가-힣]/g, '');
  const 영문 = { 홀덤마스터즈: 'HOLDEMMASTERSMAIN' };
  const sameOrg = (org, name) => { const A = OH.BLOCKS.ad, a = A && A.orgs && A.orgs().find(a => A.isHost({ 이름: org }, a)); return String(org).split(' · ').concat(a ? A.names(a) : []).some(w => { w = flat(w).replace(/^더/, ''); return [w, 영문[w]].some(v => v && flat(name).includes(v)); }); };
  const orgOf = (p, t) => t.대회사 || (((window.OH_MONTH || {}).큰대회 || []).find(k => k.여는회사 && k.찾기 && k.여는곳 === (B.pubById[p] || {}).이름 && new RegExp(k.찾기, 'i').test(OH.h.raw(t).이름 || '')) || {}).여는회사;
  const byOrg = g => { const p = [].concat(g.펍)[0]; return !!(g.대회사 || (B.pubById[p] || {}).행사장) || (OH.h.isHost({ 이름: g.이름 }) && B.toursOf(p, D.날).some(t => (o => !!o && sameOrg(o, g.이름))(orgOf(p, t)))); };
  const NM = g => byOrg(g) ? !OH.h.hostMoney() : !OH.h.shopMoney(), GN = g => NM(g) ? (s => 매장것.has(g) && g.누름 && window.NOW ? window.NOW.plain(s) || '대회' : s)(MONEY.test.name(g.이름, g.보장)) : String(g.이름 || ''), GT = (g, s) => s && NM(g) ? (byOrg(g) ? OH.h.cleanHost : OH.h.cleanText)(s) : s || '';
  const PZ = g => !!g.상 && (!NM(g) || g.상.every(x => (String(x[1]).match(/\d[\d,.]*\s*\S?/g) || []).every(m => /[장매석]$/.test(m))));
  const WB = w => OH.h.noMoney({ 이름: w.이름 }) ? '' : w.보장;
  const fee = g => g.정가 && g.정가 !== g.바인[0].돈 ? `첫 바인 ${man(g.바인[0].돈)}(원래 ${man(g.정가)})` : '';
  const logo = g => g.그림 ? `<img src="${esc(g.그림)}" alt="${esc(pubName(g))} 오늘 포스터" loading="lazy">` : '<span>포스터 없음</span>';
  function board(r) {
    const f = face(r), g = r.g;
    return `<div class="ov-b" data-ovb="${g.id}"><button class="ov-p" data-b="over.big" data-id="${g.id}" aria-label="${esc(pubName(g))} 포스터 크게">${logo(g)}</button>
      <div class="ov-c1"><em>${K(r, 'lv', f)}</em><strong>${K(r, 'clk', f)}</strong><p><small>${K(r, 'nx', f)}</small> ${K(r, 'bl', f)}</p></div>
      <div class="ov-c2"><div><i>남은 인원</i><b>${r.남은 > r.첫 ? '' : `<u>${r.첫}명 중 </u>`}${r.남은}</b></div><div><i>엔트리</i><b>${r.엔}</b></div><div><i>전체 칩</i><b>${chip(r.총칩)}</b></div></div>
      <div class="ov-at"><b>인원·총칩은 ${stamp(r.때)} ${g.공개 ? '자료' : '사진'}</b> <span>${K(r, 'age', f)} 숫자</span> <em>${K(r, 'tag', f)}</em><small>${g.공개 ? '이 시각' : '사진'} 뒤에 사람이 더 왔으면 ${g.표 ? '내 확률이' : '아래 숫자가'} 줄어듭니다</small></div></div>
      ${g.조각.length > 1 ? `<div class="ov-co"><b>${g.조각.length}개 매장이 한 게임</b>${r.ps.map(c => `<span>${esc(c.곳)} <u>${c.남은 != null ? c.남은 + '명 · ' : ''}${chip(c.총칩)}</u></span>`).join('')}</div>` : ''}`;
  }
  const pt = (k, v, s, c) => `<div class="${c || ''}"><i>${k}</i><b>${v}</b><small>${s}</small></div>`;
  function points(r) {
    const g = r.g, o = r.옵[0], f = face(r), cl = pt('레지 마감 ' + hc(r.끝), K(r, 'cl', f), K(r, 'ln', f), f.hot ? 'hurry' : ''), bb = pt('지금 앉으면', K(r, 'bbs', f), chip(g.바인[0].칩) + ' 칩 ÷ 지금 BB');
    if (g.표) return `<div class="ov-k">${pt('내 확률', '약 ' + Math.round(o.s * g.표 * 100) + '%', `남은 ${r.남은}명 + 나`)}${bb}${cl}</div>`;
    if (NM(g)) return `<div class="ov-k" style="grid-template-columns:1fr 1fr">${bb}${cl}</div>`;
    return `<div class="ov-k">${pt('내 몫', man(o.몫) + ' 원', fee(g).replace('(', '<br>(') || man(g.바인[0].돈) + ' 원 내고')}${bb}${cl}</div>`;
  }
  const ago = r => r.묵은 > 0 ? ' · ' + left(r.묵은) + ' 전' : '';
  const asOf = r => `<div class="ov-d${r.확인 ? ' warn' : ''}">${r.확인 ? '<b>확인 필요</b>' : ''}<span>${stamp(r.때)} 자료${ago(r)}</span></div>${붙인(r.g) ? `<div class="ov-d"><span>${붙인(r.g)}</span></div>` : ''}`;
  const pc1 = v => Math.round(v * 1000) / 10 + '%';
  const sum1 = r => { const g = r.g, o = r.옵[0], d = g.덤 || 0; return `셈: ${d ? `(참가비 ${man(g.바인[0].돈)} − 이용권 ${d}장 값 중 내 몫 ${man(o.s * d)})` : `참가비 ${man(g.바인[0].돈)}`} ÷ 자리 확률 ${pc1(o.s * g.표)}${d ? ' (1장 = 1만 원)' : ''}${r.본전 ? '' : ' → 이용권 몫이 참가비보다 커서 0'}`; };
  const helpBtn = id => `<button class="ov-q" data-b="over.help" data-id="${id}" aria-label="셈 방법 보기" aria-expanded="${helpId === id}">?</button>`;

  const WHY = { '자리·이용권을 주는 판': '참가권이나 이용권을 주는 대회라', '시상이 초대권·이용권': '시상이 초대권이나 이용권이라', '여러 날에 나눠 여는 대회': '여러 날에 나눠 여는 대회라', '여러 매장이 같이 여는 판': '여러 매장이 함께 여는 대회라', 'GTD 금액을 모름': '보장 금액(GTD)을 아직 확인하지 못해', 'GTD 단위가 분명하지 않음': '보장 금액(GTD)의 단위가 분명하지 않아', '레지 마감': '참가 접수가 끝난 판이라', '돈이 아닌 이용권·포인트 참가비': '참가비가 이용권·포인트라', '보장 상금(GTD)이 아닌 총상금 표기': '보장 상금(GTD)이 아니라 총상금으로 적힌 대회라', '포스터와 현황판의 참가비 차이': '포스터와 현황판의 참가비가 달라 확인이 필요해', '포스터와 현황판의 보장 금액 차이': '포스터와 현황판의 보장 금액이 달라 확인이 필요해' };
  const WHY0 = { 'GTD 금액을 모름': '포스터의 시상을 아직 확인하지 못해', 'GTD 단위가 분명하지 않음': '포스터에 적힌 시상의 단위가 분명하지 않아', '보장 상금(GTD)이 아닌 총상금 표기': '보장(GTD)이 아니라 총 시상으로 적힌 대회라', '포스터와 현황판의 보장 금액 차이': '포스터와 현황판의 보장이 달라 확인이 필요해' };
  const why = x => ((!OH.h.shopMoney() && WHY0[x]) || WHY[x] || (/모름$/.test(x) ? x.replace(/[을를] 모름$/, '') + ' 정보가 아직 없어' : /다름$/.test(x) ? '현황판과 포스터에 적힌 것이 서로 달라' : x + ' 때문에')) + ' 오버레이 %는 셈하지 않습니다';
  const WORDS = '<div>남은 인원 50명 중 32 = 들어온 50명 가운데 32명이 아직 앉아 있음</div><div>엔트리 = 참가 횟수. 탈락하고 다시 들어온 것도 셈</div><div>○% 채움 = 모인 참가비가 총 시상(GTD)의 몇 %인지. 100%가 안 되면 모자란 만큼을 주최 측이 채움</div><div>참가비보다 20% 큼(참가비 대비 +20%) = 지금 앉으면 계산상 내 몫이 참가비보다 20% 큼(실제로 받는 것이 아님)</div>';
  const helpBox = id => helpId === id ? `<div class="ov-hp">${WORDS}${id === 'words' ? '' : '<div>내 몫 = 내 칩 ÷ 전체 칩(내 칩 포함) × 시상</div><div>참가비 대비 = 내 몫 ÷ 참가비 − 1 (0%면 낸 것과 같음)</div><div>새틀 한 장 셈값 = (참가비 − 내 몫의 이용권) ÷ (내 칩 ÷ 전체 칩 × 자리 수)</div>'}</div>` : '';
  function card(r, n) {
    const S = SK(); if (S) return S.card(r, r.g, n);
    const g = r.g, old = r.확인, ob = badge(r), hot = !old && (g.표 ? n === 1 : NEW() ? ob > 0 : r.ev >= .05), w = D.길[g.길] || { 짧게: g.표말 || '참가권' }, p = pub(g.펍[0]) || {};
    const tag = old ? '확인 필요' : g.표 ? (hot && !(typeof NM === 'function' && NM(g)) ? '셈값 가장 낮음' : '자리 ' + g.표 + '장') : NEW() && /오버레이/.test(r.딱지) ? '' : r.딱지;
    return `<div class="card ov-c ${hot ? 'hot' : ''}${old ? ' old' : ''}" data-ovc="${g.id}"><div class="ov-h${NEW() ? ' ov-wr' : ''}">${OH.ON('pub') ? `<button class="ov-nm" data-b="over.pub" data-id="${g.펍[0]}">${pubHtml(g)} ›</button>` : `<b class="ov-nm">${pubHtml(g)}</b>`}${tag && !ob ? `<span class="ov-t">${tag}</span>` : ''}</div>
      ${ob ? `<div class="ov-on${r.끝 - now() <= 18e5 ? ' soon' : ''}" data-ovend="${r.끝}"><b>오버레이 ${ob}%</b><i>덜 참</i><span>레지 마감까지 <em>${K(r, 'cl', face(r))}</em></span></div>` : ''}
      ${NEW() && isSpon(g) ? `<div class="ov-gn"><span>${esc(GN(g))}</span></div>` : ''}
      ${asOf(r)}
      ${g.표 ? `<div class="ov-go">${NM(g) ? '' : `<div><i>내는 돈</i><b>${man(g.바인[0].돈)} 원</b></div><u>→</u>`}<div class="to"><i>따는 자리</i><b>${esc(w.짧게)}</b>${WB(w) ? `<small>${esc(WB(w))}</small>` : ''}</div><div><i>자리</i><b>${g.표}장</b><small>${r.남은 + 1}명이 다툼</small></div></div>${NM(g) ? '' : `
      <div class="ov-s">자리 한 장에 평균 <b>약 ${man(r.본전)} 원</b>쯤 드는 셈${g.덤 ? ' <em>이용권 ' + g.덤 + '장 값 뺌</em>' : ''}${helpBtn(g.id)}<small>${sum1(r)}</small></div>`}`
        : `<div class="ov-big${r.ev < -.1 ? ' low' : ''}"><div><i>참가비 대비${helpBtn(g.id)}</i><b>${pct(r.ev)}</b></div><span>${NM(g) ? '' : `총 시상 ${man(g.보장)} 원${g.시상말 ? `<small>${esc(g.시상말)}</small>` : '<br>'}`}${r.찬 == null ? '' : `<u>${Math.round(r.찬 * 100)}% 채움</u>`}${fee(g) && !NM(g) ? `<small>원래 참가비 ${man(g.정가)} 원으로 계산</small>` : ''}</span></div>`}
      ${helpBox(g.id)}
      ${board(r)}${points(r)}
      ${openId === g.id && !NM(g) ? `<div class="ov-o">${r.옵.map(x => `<div><span>${esc(x.b.이름)} · ${man(x.b.돈)} · ${chip(x.b.칩)} 칩</span><b>${g.표 ? '확률 약 ' + Math.round(x.s * g.표 * 100) + '%' : man(x.몫) + ' (' + pct(x.ev) + ')'}</b></div>`).join('')}${g.조각.length > 1 ? '<div><span>여러 매장 셈: 내 칩 ÷ (모든 매장 칩 합 + 내 칩) × 시상 전체</span></div>' : ''}${g.표 && g.시상말 ? `<small>${esc(g.시상말)}</small>` : ''}</div>` : ''}
      <div class="row ov-a">${(OH.h.routeBtns ? OH.h.routeBtns(p, true) : '').replace('class="btn"', 'class="btn main"')}<button class="sm" data-b="over.big" data-id="${g.id}">포스터 크게</button>${PZ(g) ? `<button class="sm" data-b="over.prize" data-id="${g.id}">시상 보기</button>` : ''}${NM(g) ? '' : `<button class="sm" data-b="over.open" data-id="${g.id}">${openId === g.id ? '접기' : '참가비별'}</button>`}${g.표 ? '' : `<button class="sm" data-b="over.calc" data-id="${g.id}">계산기</button>`}</div>
      <div class="ov-f">${stamp(r.때)} 자료 · 현황판 기준${old ? ' · 가기 전 전화 확인' : ''}</div></div>`;
  }


  const num = v => v.toLocaleString('ko-KR');
  const ageText = ms => left(Math.max(0, mins(now() - ms))) + ' 전';
  const regText = g => g.닫힘 || (g.마감 && KST(g.마감) <= now()) ? '마감됨' : g.마감 ? hc(KST(g.마감)) : g.마감lv ? g.마감lv + '레벨까지' : '';
  const PASSED = '그 뒤 블라인드가 바뀌었습니다 · 새 숫자 기다리는 중';
  function plain(g) {
    const S = SK(); if (S) return S.card(null, g);
    const n = g.지금, t = KST(n.때), old = mins(now() - t) > 40, cell = (k, v) => v ? `<div><i>${k}</i><b>${v}</b></div>` : '';
    const cells = cell('남은 인원', n.남은 != null ? (n.첫 != null && !(n.남은 > n.첫) ? '<u>' + num(n.첫) + '명 중 </u>' : '') + num(n.남은) : '') + cell('엔트리', n.엔 != null ? num(n.엔) : '') +
      cell('평균 칩', n.평균 ? chip(n.평균) : '') + cell('레지 마감', regText(g));
    const 직접 = 매장것.has(g), lv = (직접 && n.멈춤 ? '멈춤 · ' : '') + (n.lv ? (n.쉼 ? '쉬는 시간 · 다음 LV' : 'LEVEL ') + n.lv : '');
    const next = 직접 && n.다음 && n.다음.lv && !n.다음.bb && !n.쉼 && n.끝시 ? `다음 LV${n.다음.lv} · ${hm(KST(n.끝시))}부터` : n.다음 && n.다음.bb && !n.쉼 ? `다음 LV${n.다음.lv} ${num(n.다음.sb || 0)} / ${num(n.다음.bb)}${n.끝시 ? ' · ' + hm(KST(n.끝시)) + '부터' : ''}` : n.쉼 && n.끝시 ? hm(KST(n.끝시)) + ' 다시 시작' : '';
    const p = pub(g.펍[0]) || {}, ends = n.끝시 && (next || n.쉼) ? KST(n.끝시) : 0;
    return `<div class="card ov-g${old ? ' old' : ''}" data-ovg="${g.id}" data-ovt="${t}"><div class="ov-h${NEW() ? ' ov-wr' : ''}">${OH.ON('pub') ? `<button class="ov-nm" data-b="over.pub" data-id="${g.펍[0]}">${pubHtml(g)} ›</button>` : `<b class="ov-nm">${pubHtml(g)}</b>`}${regChip(g)}</div>
      <div class="ov-gn">${g.그림 ? `<img src="${esc(g.그림)}" alt="${esc(p.이름 || '')} 오늘 포스터" loading="lazy">` : ''}<span>${esc(GN(g))}${g.시작 ? `<small>${esc(g.시작)} 시작</small>` : ''}${g.매장수 > 1 ? `<small>${n.매장 > 1 ? n.매장 + '개 매장 합친 숫자' : '여러 매장이 같이 여는 판 · 이 매장 숫자만'}</small>` : ''}</span></div>
      <div class="ov-gl"${ends ? ` data-ove="${ends}"` : ''}>${lv ? `<em>${ends && ends <= now() ? stamp(t) + ' 기준 ' : ''}${lv}</em>` : ''}${n.bb ? `<strong>${num(n.sb || 0)} / ${num(n.bb)}</strong>` : ''}${next ? `<small>${ends && ends <= now() ? PASSED : next}</small>` : ''}</div>
      ${cells ? `<div class="ov-gc">${cells}</div>` : ''}
      <div class="ov-f">${stamp(t)} 자료 · <span class="ov-age">${ageText(t)}</span>${붙인(g) ? '<br>' + 붙인(g) : ''}${g.까닭 && g.까닭[0] ? '<br>' + esc(why(g.까닭[0])) : ''}</div>
      <div class="row ov-a">${(OH.h.routeBtns ? OH.h.routeBtns(p, true) : '').replace('class="btn"', 'class="btn main"')}</div></div>`;
  }
  const shutPlain = g => !!(g.닫힘 || (g.마감 && KST(g.마감) <= now()));

  const doneP = g => { if (!NEW()) return false; if (g.끝남) return true; const n = g.지금, k = Math.max(g.펍.length, g.매장수 || 0); return !!n && shutPlain(g) && n.남은 === 1 && n.엔 >= 2 && (k <= 1 || n.매장 >= k); };
  const doneR = r => r.끝 <= now() && r.남은 === 1 && r.엔 >= 2 && r.ps.every(c => c.남은 != null) && whole(r);
  const box2 = (h, l) => l.length ? `<h2>${h}</h2><div class="ov-l">${l.map(plain).join('')}</div>` : '';
  const plains = l => { if (!NEW()) return l.length ? `<h2>지금 진행 현황 ${l.length}개</h2><div class="ov-l">${l.filter(g => g.펍.some(pub)).map(plain).join('')}</div>` : ''; const a = l.filter(g => g.펍.some(pub)), run = a.filter(g => !doneP(g)), fin = a.filter(doneP); return box2(`지금 진행 현황 ${run.length}개`, run) + box2(`종료 ${fin.length}개`, fin); };


  const box = document.createElement('div'); box.id = 'ovp'; document.body.appendChild(box);
  let at0 = null, slideT = 0, shown = null, skip = null, opened = null;
  const prize = g => `<div class="ov-pz${g.상.length > 12 ? ' many' : ''}"><h3>등수별 시상${g.표 ? `<b>${g.표}자리</b>` : NM(g) ? '' : `<b>총 ${man(g.보장)} 원</b>`}</h3><div class="ls">${g.상.map((x, i) => `<div class="${i ? '' : 'top'}"><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join('')}</div>${GT(g, g.상말) ? `<p>${esc(GT(g, g.상말))}</p>` : ''}</div>`;
  function big(id, 손, 장) {
    const S = SK(), x = S && pick(id);
    if (x) { clearTimeout(slideT); shown = id; opened = 손 || null; box.className = 'on os-on' + (손 ? ' hv' : ''); box.innerHTML = S.big(x.g, x.r); slide(장 == null ? 1 : 장); return; }
    const r = rows_all().find(r => r.g.id === id) || (NEW() && (items().find(x => x.id === id && x.r) || {}).r); if (!r) return;
    clearTimeout(slideT); shown = id; opened = 손 || null; box.className = 'on' + (손 ? ' hv' : '');
    box.innerHTML = `<div class="pn" role="dialog" aria-label="${esc(pubName(r.g))} 오늘 게임"><div class="hd"><b>${pubHtml(r.g)}</b><button data-ovx="1">닫기</button></div><div class="vw"><div class="mv"><div class="s1">${logo(r.g)}</div><div class="s2${NEW() && r.끝 <= now() ? ' ov-done' : ''}"><h3>${esc(GN(r.g))}</h3>${asOf(r)}${board(r)}${NEW() && r.끝 <= now() ? '' : points(r)}</div><div class="s3">${PZ(r.g) ? prize(r.g) : `<h3>${r.g.상 ? '시상은 포스터에서 볼 수 있습니다' : '시상표 없음'}</h3>`}</div></div></div><div class="ft"><button data-ovs="0">포스터</button><button data-ovs="1">실시간 현황판</button>${PZ(r.g) ? '<button data-ovs="2">시상 보기</button>' : ''}<button class="main" data-b="over.pub" data-id="${r.g.펍[0]}">이 펍으로 ›</button></div></div>`;
    slide(장 || 0); if (!장) slideT = setTimeout(() => slide(1), 2600);
  }
  function slide(n) { box.classList.toggle('two', n === 1); box.classList.toggle('tri', n === 2); box.querySelectorAll('[data-ovs]').forEach(b => b.classList.toggle('on', +b.dataset.ovs === n)); }
  function hideBig() { clearTimeout(slideT); if (shown) skip = shown; shown = opened = null; box.className = ''; box.innerHTML = ''; }
  box.addEventListener('click', e => { const s = e.target.closest('[data-ovs]'); if (s) { clearTimeout(slideT); slide(+s.dataset.ovs); return; } if (e.target.closest('[data-ovx],[data-b]') || !e.target.closest('.pn')) setTimeout(hideBig, 0); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && shown) hideBig(); });
  let hovT = 0, hovId = null, tchT = 0, tch = null, eat = false;
  const zone = t => t && t.closest && t.closest('.ov-b,.ov-nm,.os-z') && t.closest('[data-ovc]');
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (opened) { const p = box.querySelector('.pn').getBoundingClientRect(), in_ = e.clientX > p.left - 30 && e.clientX < p.right + 30 && e.clientY > p.top - 30 && e.clientY < p.bottom + 30; if (!in_ && Math.hypot(e.clientX - opened.x, e.clientY - opened.y) > 60) hideBig(); return; }
    if (shown) return;
    const z = zone(e.target), id = z && z.dataset.ovc; if (id !== skip) skip = null;
    if (id === hovId) return; hovId = id; clearTimeout(hovT); if (id && !skip) hovT = setTimeout(() => { if (hovId === id && !shown) big(id, { x: e.clientX, y: e.clientY }); }, 1000);
  });
  document.addEventListener('touchstart', e => { const z = zone(e.target); if (!z || shown) return; tch = e.touches[0]; tch = { x: tch.clientX, y: tch.clientY }; tchT = setTimeout(() => { eat = true; big(z.dataset.ovc); }, 900); }, { passive: true });
  document.addEventListener('touchmove', e => { const t = e.touches[0]; if (tch && Math.hypot(t.clientX - tch.x, t.clientY - tch.y) > 12) clearTimeout(tchT); }, { passive: true });
  document.addEventListener('touchend', e => { clearTimeout(tchT); tch = null; if (eat) { eat = false; if (e.cancelable) e.preventDefault(); } }, { passive: false });
  document.addEventListener('contextmenu', e => { if (tch && zone(e.target)) e.preventDefault(); });
  setInterval(() => {
    document.querySelectorAll('[data-ove]').forEach(x => { const t = +x.dataset.ove, s = x.querySelector('small'), e = x.querySelector('em'), c = x.closest('[data-ovt]'); if (t > now()) return; if (s && s.textContent !== PASSED) s.textContent = PASSED; if (e && c && !e.textContent.includes('기준')) e.textContent = stamp(+c.dataset.ovt) + ' 기준 ' + e.textContent; });
    document.querySelectorAll('[data-ovt]').forEach(x => { const t = +x.dataset.ovt, a = x.querySelector('.ov-age'), s = ageText(t); if (a && a.textContent !== s) a.textContent = s; x.classList.toggle('old', mins(now() - t) > 40); });
    const L = document.querySelectorAll('[data-ovk]'); if (!L.length) return; const m = {};
    L.forEach(x => { const [id, k] = x.dataset.ovk.split('|'); const 판 = D.판.find(g => g.id === id); if (!판) return; const f = m[id] || (m[id] = face(work(판))); if (x.textContent !== f[k]) x.textContent = f[k]; });
  }, 1000);

  const 매장것 = new WeakSet(); let 통과 = null;
  const 판들 = () => {
    const a = D.판.concat(진행), b = OH.pipe('overNow', a, D.날); if (b === a || !Array.isArray(b)) return a; if (통과 && 통과.b === b) return 통과.r;
    const 원 = new Set(a), r = b.flatMap(g => { if (원.has(g)) return [g]; if (g.끝남 && !NEW()) return []; const x = 판거름([g])[0]; if (!x) return []; 매장것.add(x); return [x]; }); 통과 = { b, r }; return r;
  };
  const 진행들 = () => 판들().filter(g => g.진행), 셈들 = () => 판들().filter(g => !g.진행 && !g.미확인);
  const 붙인 = g => 매장것.has(g) && g.붙임 ? esc(g.붙임) : '';
  function rows() {
    const a = 셈들().map(work).filter(whole).filter(r => r.남 > 0 && r.g.펍.some(pub));
    const back = r => r.묵은 > ROUTE_OLD || r.남 <= ROUTE_LEFT ? 1 : 0;
    return { 돈: a.filter(r => !r.g.표).sort((x, y) => back(x) - back(y) || y.ev - x.ev), 표: a.filter(r => r.g.표).sort((x, y) => back(x) - back(y) || x.본전 - y.본전) };
  }
  const total = c => c.총칩 + (c.더 || 0) * (c.새칩 || 0);
  const full = c => [c.돈, c.시상, c.총칩, c.칩].every(x => x > 0) && (!c.더 || c.새칩 > 0);
  const result = c => { if (!full(c)) return '숫자를 넣으면 여기에 셈이 나옵니다.'; const s = share(total(c), c.칩); return out(c, s, s * c.시상); };
  function calcBox() {
    const c = calc || {};
    const f = (k, n, u) => `<label>${n}<span><input inputmode="numeric" data-ov="${k}" value="${c[k] >= 10000 ? c[k].toLocaleString('ko-KR') : c[k] || ''}">${u}</span></label>`;
    return `<button class="ov-fold" data-b="over.fold" aria-expanded="${calcOpen}">내 자리 계산기 ${calcOpen ? '접기 ▴' : '열기 ▾'}</button>${calcOpen ? `<div class="box ov-calc" id="ovCalc"><b>${calc && calc.곳 ? esc(calc.곳) + (calc.돈 > 0 || OH.h.shopMoney() ? ' 숫자로 계산 중' : ' 칩 숫자를 넣었습니다. 참가비와 시상은 직접 적어 주세요') : '현황판 숫자를 넣어 보세요'}</b><div class="ov-in">${f('돈', '참가비', OH.h.anyMoney() ? '만원' : '')}${f('시상', '총 시상(GTD)', OH.h.anyMoney() ? '만원' : '')}${f('총칩', '지금 총 칩', '')}${f('칩', '내가 받을 칩', '')}${f('더', '앞으로 더 올 사람', '명')}${f('새칩', '새로 온 분이 받을 칩', '')}</div>
      <div id="ovOut">${result(c)}</div><small class="ov-ex">셈: 내 칩 ÷ 전체 칩(더 올 분 칩 포함) × 총 시상</small></div>` : ''}`;
  }
  const own = v => OH.h.anyMoney() ? man(v) + ' 원' : (Math.round(v * 100) / 100).toLocaleString('ko-KR', { maximumFractionDigits: v < 1000 ? 2 : 0 });
  const out = (c, s, v) => `전체 칩의 <b>${(s * 100).toFixed(2)}%</b> → 내 몫 <b>${own(v)}</b><br>${v >= c.돈 ? `계산으로는 참가비보다 <b>${own(v - c.돈)}</b> 많음 (${pct(v / c.돈 - 1)})` : `계산으로는 참가비보다 <b>${own(c.돈 - v)}</b> 적음 (${pct(v / c.돈 - 1)})`}`;
  function routes(표) {
    const L = [];
    for (const k in D.길) {
      const w = D.길[k], mine = 표.filter(r => r.g.길 === k), why = r => [r.묵은 > ROUTE_OLD ? left(r.묵은) + ' 전 사진' : '', r.남 <= ROUTE_LEFT ? '마감 ' + left(r.남) + ' 남음' : ''].filter(Boolean).join(' · ');
      const best = mine.find(r => !why(r)), outs = mine.filter(why).map(r => `<div class="sub ov-out">${pubHtml(r.g)}: ${why(r)}이라 이 길에서는 뺐습니다</div>`).join('');
      if (!best) { if (outs) L.push(outs); continue; }
      let nx = '';
      if (w.다음) { const n = w.다음.find(x => KST(x[0]) > Math.max(now(), best.끝)); if (n) nx = `${n[0].slice(5, 10).replace('-', '/')} ${n[0].slice(11)} ${n[1]}`; }
      else { const t = B.all().filter(t => new RegExp(w.찾기).test(t.이름) && t.날짜 > D.날).sort((a, b) => (a.날짜 + a.시작).localeCompare(b.날짜 + b.시작))[0]; if (t) nx = `${t.날짜.slice(5).replace('-', '/')} ${t.시작 || ''}`; }
      L.push(`<div class="card ov-r"><div><i>지금</i><b>${pubHtml(best.g)}</b><small>${NM(best.g) ? '' : (fee(best.g) || '참가비 ' + man(best.g.바인[0].돈) + ' 원') + ' · '}${hc(best.끝)} 마감</small>${NM(best.g) ? '' : `<small>자리 한 장에 평균 약 ${man(best.본전)} 원${best.g.덤 ? ` (이용권 ${best.g.덤}장 값 뺌)` : ''}</small>`}<small class="${best.확인 ? 'ov-w' : ''}">${stamp(best.때)} 자료${best.확인 ? ' · 확인 필요' : ''}</small></div><u>›</u><div><i>따면</i><b>${esc(best.g.표말)}</b><small>${best.g.표}장 걸림 · 남은 ${best.남은}명</small></div><u>›</u><div><i>여기로</i><b>${esc(w.이름)}${WB(w) ? ' ' + esc(WB(w)) : ''}</b><small>${esc(w.장소)}${nx ? ' · 다음 ' + nx : ''}</small></div></div>${outs}`);
    }
    return L.join('');
  }
  const SORTS = { ev: ['참가비 대비 높은 순', (x, y) => y.ev - x.ev], close: ['마감 빠른 순', (x, y) => x.끝 - y.끝 || y.ev - x.ev], fee: ['참가비 낮은 순', (x, y) => x.g.바인[0].돈 - y.g.바인[0].돈 || y.ev - x.ev] };

  const seen = r => whole(r) && r.엔 > 0 && Number.isInteger(r.엔) ? `마지막으로 본 엔트리 <b>${r.엔}</b> (${stamp(r.때)} ${r.g.공개 ? '자료' : '사진'})` : '';
  const ended = () => D.날 < OH.h.addDay(OH.TODAY, -1) ? [] : D.판.filter(g => !g.미확인 && !g.표 && g.보장 && KST(g.마감) <= now() && g.펍.some(pub)).map(work);
  const dayName = () => { const y = OH.h.addDay(OH.TODAY, -1); return (D.날 === y ? '어제 ' : '') + OH.h.md(D.날); };
  const pastRow = r => `<button class="ov-row" data-b="over.pub" data-id="${r.g.펍[0]}"><b>${pubHtml(r.g)}</b>${NM(r.g) ? '' : `<strong>GTD ${man(r.g.보장)} 원</strong>`}<span>${esc(GN(r.g))}</span>${seen(r) ? `<span>${seen(r)}</span>` : ''}</button>`;


  const clear = t => t.GTD단위 ? t.GTD단위 === '원' : /억|\d\s*(만|원)|^\s*\d{1,3}(,\d{3}){2,}|^\s*\d{7,}/.test(String(t.보장 || ''));

  function gtdMan(x) {
    const s = String(x || '').replace(/,/g, '').trim(); let m;
    if ((m = /^([\d.]+)\s*억/.exec(s))) return m[1] * 1e4;
    if ((m = /^([\d.]+)\s*만/.exec(s))) return +m[1];
    m = /^(\d{7,})\s*(?:GTD|원)/i.exec(s); return m ? m[1] / 1e4 : 0;
  }
  function bigToday() {
    const R = OH.h.raw, big = t => gtdMan(R(t).보장);
    const all = B.all().filter(t => t.날짜 === OH.TODAY && pub(t.펍) && (OH.h.shopMoney() || OH.h.isHost(t)) && clear(R(t)) && big(t)), go = all.filter(OH.h.canGo);
    const l = (go.length ? go : all).sort((a, b) => big(b) - big(a)).slice(0, 5);
    return l.length ? `<h2>오늘 ${OH.h.shopMoney() ? 'GTD 큰 대회' : '대회사 큰 대회'} ${l.length}개</h2><div class="sub">${go.length ? '지금 갈 수 있는 대회 가운데' : '오늘 대회 가운데(지금 갈 수 있는 대회 없음)'}</div>${l.map(t => `<button class="ov-row" data-b="over.pub" data-id="${t.펍}"><b>${esc(pub(t.펍).이름)}</b>${(g => g ? `<strong>${esc(g)}</strong><span>` : `<span>${esc(OH.h.shown(t).이름 || '대회')} · `)(OH.h.gtdText(t))}${OH.h.gtdText(t) && /DAY\s*\d\s*-?\s*[A-Z]\b/i.test(t.이름 || '') ? '여러 날 나눠 여는 대회 전체 상금 · ' : ''}${t.시작 ? esc(t.시작) + ' 시작' : '시작 시간 미정'}${OH.h.endText(t, true) ? ' · ' + esc(OH.h.endText(t, true)) : ''}</span></button>`).join('')}${OH.h.shopMoney() ? '<small class="ov-ex">돈 단위가 분명한 GTD 만 큰 차례로. 800GTD 처럼 단위가 안 적힌 것, 이용권·참가권·포인트가 걸린 대회는 뺌</small>' : ''}` : '';
  }

  function popLine(t) {
    if (t.날짜 !== D.날 || OH.h.ended(t)) return '';
    const c = OH.h.closeMin(t); if (c == null) return '';
    const g = D.판.find(g => !g.미확인 && g.펍.includes(t.펍) && Math.abs((KST(g.마감) - KST(D.날 + 'T00:00')) / 6e4 - c) <= 10); if (!g) return '';
    const r = work(g);
    if (r.끝 <= now()) return seen(r) ? `<p class="ov-pl">${seen(r)}<br><small>지난 자료 · 최종 숫자가 아닙니다</small></p>` : '';
    const k = clock(r), bb = k ? k.bb : r.묵은 <= STALE ? r.bb : 0, chips = g.바인[0].칩;
    return bb ? `<p class="ov-pl"><b>지금 앉으면 약 ${Math.round(chips / bb)}BB</b><br><small>${chips.toLocaleString('ko-KR')}칩 ÷ 빅블라인드 ${bb.toLocaleString('ko-KR')} · ${stamp(r.때)} 현황판${k && k.셈 ? '에서 시간으로 셈함' : ''}</small></p>` : '';
  }
  const lastSeen = () => Math.max(0, ...D.판.flatMap(g => work(g).ps.map(c => KST(c.때))));

  function yday() {
    const l = OH.h.lateTours().filter(t => pub(t.펍)); if (!l.length) return '';
    const u = t => OH.h.lateUnknown(t), anyU = l.some(u);
    return `<div id="ovYday"><h2>어제 시작 ${l.length}개 · 접수 중 ${l.filter(t => !u(t)).length}개</h2><div class="sub">${OH.h.md(l[0].날짜)}에 시작한 대회입니다. 레지 마감이 지나면 여기서 빠집니다.${anyU ? ' 마감 시각을 모르는 대회는 시작 3시간 뒤에 빠집니다.' : ''}</div>${l.map(t => `<button class="ov-row" ${OH.ON('month') ? `data-b="month.show" data-id="${esc(t.id)}"` : `data-b="over.pub" data-id="${esc(t.펍)}"`}><b>${esc(pub(t.펍).이름)}</b><strong>${u(t) ? `시작함 · 마감 시각은 ${t.대회사 ? '주최' : '매장'} 확인` : esc(OH.h.endText(t, true))}</strong><span>${esc(t.시작)} 시작 · ${esc(OH.h.shown(t).이름 || '대회')}</span></button>`).join('')}</div>`;
  }
  const waitHtml = wait => wait.length ? `<h2>현황판 기다리는 판</h2><div class="ov-l">${wait.map(w => `<div class="card"><b>${esc(pub(w.펍).이름)}</b><div class="sub">${esc(typeof GN === 'function' ? GN(w) : w.이름)}</div>${(m => m ? `<div class="sub">${esc(m)}</div>` : '')(typeof GT === 'function' ? GT(w, w.말) : w.말)}<button class="sm" data-b="over.pub" data-id="${w.펍}">펍 보기 ›</button></div>`).join('')}</div>` : '';
  function view() {
    if (sortBy === 'fee' && !OH.h.shopMoney()) sortBy = 'ev';
    const { 돈, 표 } = rows(), top = 돈.filter(r => r.ev >= .05), rest = 돈.filter(r => r.ev < .05), a = 돈[0], b = 표[0], last = lastSeen();
    wasRoom = roomSig(); const shownRoom = new Set(roomPubs()), wait = waitList().filter(w => !shownRoom.has(w.펍));
    const g = (l, n0) => `<div class="ov-l">${l.map((r, i) => card(r, i + 1 + (n0 || 0))).join('')}</div>`;
    const flag = r => `<small>${stamp(r.때)} 자료${r.확인 ? ' · 확인 필요' : ''}</small>`;
    const head = !(a || b)
      ? 서버 || 진행들().length ? (진행들().length ? '' : `<div class="ov-none"><b>${끊김 ? '지금은 새 숫자를 못 받고 있습니다' : '지금은 도는 판이 없습니다'}</b><p>매장 시계에 숫자가 들어오면 여기에 저절로 나옵니다.</p><button class="ov-today" data-tab="today">오늘 대회 보기 ›</button></div>` + bigToday())
      : `<div class="ov-none">${window.OHOFF && OHOFF('boardpic') ? '' : `<b>지금은 새로 온 현황판이 없습니다</b><p>이 화면은 매장의 현황판 사진(참가 인원)이 들어온 판만 보여 줍니다. 지금은 셈할 수 있는 마감 전 판이 없습니다.</p><p>${last ? '마지막 사진 ' + stamp(last) + ' · ' : ''}새 사진이 오면 여기에 저절로 나옵니다. 그동안은 오늘 대회에서 시작 시각과 마감을 보세요.</p>`}<button class="ov-today" data-tab="today">오늘 대회 보기 ›</button></div>` +
        (p => p.length ? `<h2>지난 자료 · ${dayName()} 가장 컸던 판 ${p.length}개</h2>${p.map(pastRow).join('')}<small class="ov-ex">지난 현황판 기준이라 지금은 참가할 수 없고, 최종 숫자가 아닙니다</small>` : '')(ended().filter(r => !r.g.펍.some(p => shownRoom.has(p))).sort((x, y) => y.g.보장 - x.g.보장).slice(0, 3)) +
        bigToday()
      : `<div class="ov-tt">${a && a.ev >= .05 ? `<button class="ov-top${a.확인 ? ' old' : ''}" data-b="over.go" data-id="${a.g.id}"><span>${a.확인 ? '확인 필요 · ' : '지금 '}${OH.h.anyMoney() ? 'GTD' : '오버레이'} 1순위</span><b>${pubHtml(a.g)} ${pct(a.ev)}</b><p>마감까지 ${K(a, 'cl', face(a))}</p>${flag(a)}</button>` : ''}${b ? `<button class="ov-top${b.확인 ? ' old' : ''}" data-b="over.go" data-id="${b.g.id}"><span>${b.확인 ? '확인 필요 · ' : '지금 '}새틀 1순위</span><b>${NM(b.g) ? '' : man(b.g.바인[0].돈) + ' → '}${esc((D.길[b.g.길] || {}).짧게 || b.g.표말 || '참가권')}</b><p>${esc(pubName(b.g))} · ${K(b, 'cl', face(b))}</p>${flag(b)}</button>` : ''}</div>`;
    const sorter = 돈.length ? `<div class="ov-so" role="group" aria-label="${OH.h.anyMoney() ? 'GTD' : '오버레이'} 판 줄 세우기">${Object.keys(SORTS).filter(k => k !== 'fee' || OH.h.shopMoney()).map(k => `<button class="${sortBy === k ? 'on' : ''}" aria-pressed="${sortBy === k}" data-b="over.sort" data-id="${k}">${SORTS[k][0].replace('높은 ', '')}</button>`).join('')}</div>` : '';
    const main = sortBy === 'ev'
      ? (top.length ? `<h2>참가비보다 내 몫이 큰 판</h2>${g(top)}` : '')
      : (돈.length ? `<h2>${OH.h.anyMoney() ? 'GTD' : '오버레이'} 판 · ${SORTS[sortBy][0]}</h2>${g(돈.slice().sort(SORTS[sortBy][1]))}` : '');
    if (NEW()) {
      const N = newList(), none = !N.l.length, gone = new Set(N.l.map(x => x.id));
      const past = ended().filter(r => !gone.has(r.g.id) && !r.g.펍.some(p => shownRoom.has(p))).sort((x, y) => y.g.보장 - x.g.보장).slice(0, 3);
      const room = OH.slot('overRoom');
      const empty = N.open ? '' : wasRoom ? `<div class="ov-none"><b>접수 중인 것이 확인된 현황판은 아직 없습니다</b><button class="ov-today" data-tab="today">오늘 대회 보기 ›</button></div>` : none
        ? (서버 ? `<div class="ov-none"><b>${끊김 ? '지금은 새 숫자를 못 받고 있습니다' : '지금은 도는 판이 없습니다'}</b><p>매장 시계에 숫자가 들어오면 여기에 저절로 나옵니다.</p><button class="ov-today" data-tab="today">오늘 대회 보기 ›</button></div>`
          : `<div class="ov-none">${window.OHOFF && OHOFF('boardpic') ? '' : `<b>지금은 새로 온 현황판이 없습니다</b><p hidden></p><p>${last ? '마지막 사진 ' + stamp(last) + ' · ' : ''}새 사진이 오면 여기에 저절로 나옵니다.</p>`}<button class="ov-today" data-tab="today">오늘 대회 보기 ›</button></div>`)
        : `<div class="ov-none"><b>지금 접수 중인 현황판이 없습니다</b><button class="ov-today" data-tab="today">오늘 대회 보기 ›</button></div>`;
      const money = !OH.h.shopMoney || OH.h.shopMoney();
      const sorter2 = N.l.some(x => x.r && !x.g.표) ? `<div class="ov-so" role="group" aria-label="줄 세우기">${Object.keys(SORTS).filter(k => k !== 'fee' || money).map(k => `<button class="${sortBy === k ? 'on' : ''}" aria-pressed="${sortBy === k}" data-b="over.sort" data-id="${k}">${k === 'ev' ? '지금 갈 곳 순' : SORTS[k][0].replace('높은 ', '')}</button>`).join('')}</div>` : '';
      return OH.slot('overTop') + `<h1>오늘 오버레이 현황</h1><p class="sub" style="margin:0 0 8px">오버레이 = 모인 참가비보다 걸린 시상(GTD)이 더 큰 판입니다.</p>` + empty + sorter2 + N.open + yday() +
        (a || b ? `<p class="sub" style="margin:10px 0">숫자는 평균으로 계산한 것이고, 실제로 받는 것이 아닙니다.</p>` : '') + `<button class="ov-words" data-b="over.help" data-id="words" aria-expanded="${helpId === 'words'}">엔트리·% 숫자 읽는 법 ${helpId === 'words' ? '▴' : '▾'}</button>${helpBox('words')}` +
        (a || b ? `<div class="ov-lm"><span>늦게 앉을수록 숫자가 달라지고, 실력이나 등수별 시상 차이는 넣지 않은 계산입니다.</span>${helpBtn('top')}</div>${helpBox('top')}` : '') +
        room + (표.length ? `<h2>새틀 · ${money ? '가장 싸게 가는' : '지금 갈 수 있는'} 길</h2>${routes(표)}` : '') + N.shut + OH.slot('overEnd') +
        (!서버 && !(a || b) && past.length ? `<h2>지난 자료 · ${dayName()} 가장 컸던 판 ${past.length}개</h2>${past.map(pastRow).join('')}<small class="ov-ex">지난 현황판 기준이라 지금은 참가할 수 없고, 최종 숫자가 아닙니다</small>` : '') +
        (!N.open && 서버 && none ? bigToday() : !N.open && !서버 ? bigToday() : '') +
        calcBox() + waitHtml(wait) +
        `<details class="sub ov-note"><summary>오버레이는 이렇게 셈합니다</summary>내 몫 = 내 칩 ÷ 전체 칩 × 시상. 모두 실력이 같다고 보고 계산한 것이라 실제 결과와 다릅니다. ${money ? '시상은 포스터 GTD 금액, 이용권 1장·1P는 1만원으로 셈했습니다. ' : ''}할인받고 들어온 사람은 현황판에 따로 안 나오면 원래 참가비로 셈합니다. 콜라보는 한 게임으로 보고 모든 매장 칩을 더해 셈합니다. 새틀 확률도 칩 몫으로 어림한 값입니다. 줄 세우기: 접수 중인 판이 먼저(대회사 → 덜 찬 비율이 큰 판 → 셈이 안 되는 판은 마감이 가까운 것부터), 레지 마감한 판은 아래입니다.</details>`;
    }
    return OH.slot('overTop') + `<h1>오늘 오버레이 현황</h1><p class="sub" style="margin:0 0 10px">오버레이 = 모인 참가비보다 걸린 시상(GTD)이 더 큰 판입니다.${돈.length || 표.length ? ' 아래 숫자는 평균으로 계산한 것이고, 실제로 받는 것이 아닙니다.' : ''}</p>` + `<button class="ov-words" data-b="over.help" data-id="words" aria-expanded="${helpId === 'words'}">엔트리·% 숫자 읽는 법 ${helpId === 'words' ? '▴' : '▾'}</button>${helpBox('words')}` + yday() + head +
      (a || b ? `<div class="ov-lm"><span>늦게 앉을수록 숫자가 달라지고, 실력이나 등수별 시상 차이는 넣지 않은 계산입니다.</span>${helpBtn('top')}</div>${helpBox('top')}` : '') +
      sorter + main +
      Object.keys(D.길).map(k => { const l = 표.filter(r => r.g.길 === k); return l.length ? `<h2>${esc(D.길[k].이름)} 자리 따러 가기</h2>${OH.h.shopMoney() ? '<div class="sub ov-sh">한 장 셈값 낮은 순</div>' : ''}${g(l)}` : ''; }).join('') +
      (표.length ? `<h2>새틀 · ${OH.h.shopMoney() ? '가장 싸게 가는' : '지금 갈 수 있는'} 길</h2>${routes(표)}` : '') +
      (sortBy === 'ev' && rest.length ? `<h2>참가비와 비슷하거나 작은 판</h2>${g(rest, top.length)}` : '') +
      plains(진행들()) +
      OH.slot('overRoom') + calcBox() +
      waitHtml(wait) +
      `<details class="sub ov-note"><summary>오버레이는 이렇게 셈합니다</summary>내 몫 = 내 칩 ÷ 전체 칩 × 시상. 모두 실력이 같다고 보고 계산한 것이라 실제 결과와 다릅니다. ${OH.h.shopMoney() ? '시상은 포스터 GTD 금액, 이용권 1장·1P는 1만원으로 셈했습니다. ' : ''}할인받고 들어온 사람은 현황판에 따로 안 나오면 원래 참가비로 셈합니다. 콜라보는 한 게임으로 보고 모든 매장 칩을 더해 셈합니다. 새틀 확률도 칩 몫으로 어림한 값입니다. 모든 매장을 같은 식으로 줄 세우고, 마감 20분 안이거나 사진이 1시간 넘은 판은 뒤로 보냅니다.</details>`;
  }
  function act(a, d) {
    const id = d.id;
    if (a === 'pub') { if (!OH.ON('pub')) return false; OH.S.tab = 'pubs'; OH.S.pub = id; setTimeout(() => scrollTo(0, 0), 60); return; }
    if (a === 'big') { big(id); return false; }
    if (a === 'prize') { big(id, null, 2); return false; }
    if (a === 'poster') { big(id, null, 0); return false; }
    if (a === 'go') { const x = document.querySelector(`[data-ovc="${id}"]`); if (x) x.scrollIntoView({ block: 'start', behavior: 'smooth' }); return false; }
    if (a === 'sort') { if (SORTS[id]) { sortBy = id; was = []; } return; }
    if (a === 'help') { helpId = helpId === id ? null : id; return; }
    if (a === 'open') { openId = openId === id ? null : id; return; }
    if (a === 'fold') { calcOpen = !calcOpen; return; }
    if (a === 'calc') { const 판 = D.판.find(g => g.id === id); if (!판) return; calcOpen = true; calcId = id; const r = work(판), b = r.g.바인; calc = { 곳: pubName(r.g), 돈: NM(r.g) ? 0 : b[0].돈, 시상: NM(r.g) ? 0 : r.g.시상, 총칩: r.총칩, 칩: b[0].칩, 더: 0, 새칩: b[b.length - 1].칩 };
      setTimeout(() => { const x = document.getElementById('ovCalc'); if (x) x.scrollIntoView({ block: 'center' }); }, 60); }
  }
  document.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.ov; if (!k) return;
    calc = calc || {};
    calc[k] = parseFloat(String(e.target.value).replace(/[^0-9.]/g, '')) || 0;
    const o = document.getElementById('ovOut'); if (o) o.innerHTML = result(calc);
  });
  const pubDetail = p => { let l = rows_all().filter(r => r.g.펍.includes(p.id)), q = 진행들().filter(g => g.펍.includes(p.id));
    if (NEW()) { const o = ordered().filter(x => x.g.펍.includes(p.id) && !(x.r && x.마감)).map(x => x.id), by = (a, b) => o.indexOf(a) - o.indexOf(b); l = l.slice().sort((a, b) => by(a.g.id, b.g.id)); q = q.slice().sort((a, b) => by(a.id, b.id)); }
    if (l.length || q.length) return l.map(r => `<h2>지금 오버레이</h2><div class="ov-l">${card(r, '·')}</div>`).join('') + box2('지금 진행 현황', q.filter(g => !doneP(g))) + box2('종료', q.filter(doneP));
    const old = ended().filter(r => r.g.펍.includes(p.id) && seen(r)); return old.length ? `<h2>지난 자료 · ${dayName()}</h2>${old.map(r => `<p class="ov-pl">${esc(GN(r.g))}<br>${seen(r)}<br><small>지난 현황판 · 최종 숫자가 아닙니다</small></p>`).join('')}` : ''; };
  const rows_all = () => { const x = rows(); return x.돈.concat(x.표); };


  const NEW = () => (window.OHSW || {}).overOrder !== false;
  const runPub = id => { const s = OH.ON('sat') && OH.BLOCKS.sat; return !!s && s.test.runPubs().some(p => p.id === id); };


  const bigT = t => !!OH.h.isBig(t) || !!(OH.h.isHost && OH.h.isHost(t));
  const isSpon = g => !!g.대회사 || (매장것.has(g) && g.누름 ? !!g.큰판 && !g.펍.some(runPub) : !g.펍.some(runPub) && bigT({ 이름: g.이름, 새틀: g.표, 펍: g.펍[0] }));

  const gap = r => !r.g.표 && !r.확인 && r.g.보장 > 0 && r.ps.every(c => c.엔트리 != null || (c.첫 != null && c.리 != null)) && Number.isFinite(r.찬) ? 1 - r.찬 : null;
  const badge = r => { const v = gap(r); return NEW() && v != null && Math.round(v * 100) >= 1 && r.끝 > now() ? Math.round(v * 100) : 0; };
  const endOf = g => g.마감 ? KST(g.마감) : null;

  function items() {
    const a = 셈들().map(work).filter(whole).filter(r => r.g.펍.some(pub) && (r.끝 > now() || r.묵은 <= DROP))
      .map(r => ({ id: r.g.id, r, g: r.g, 끝: r.끝, 마감: r.끝 <= now(), 종료: doneR(r), 대회사: isSpon(r.g), 비율: gap(r) }));
    const b = 진행들().filter(g => g.펍.some(pub)).map(g => ({ id: g.id, g, 끝: endOf(g), 마감: shutPlain(g), 종료: doneP(g), 대회사: isSpon(g), 비율: null }));
    return a.concat(b);
  }
  const late = x => x.끝 == null ? 9e15 : x.끝;
  const tier = x => x.대회사 ? 0 : x.비율 != null ? 1 : 2;
  const kan = x => x.종료 ? 2 : x.마감 ? 1 : 0;
  const byNew = (x, y) => (kan(x) - kan(y)) || (x.마감 ? (y.대회사 - x.대회사) || (y.끝 || 0) - (x.끝 || 0)
    : tier(x) - tier(y) || (y.비율 == null ? -9 : y.비율) - (x.비율 == null ? -9 : x.비율) || late(x) - late(y));
  const fee1 = x => x.g.바인 && x.g.바인[0] ? x.g.바인[0].돈 : 9e9;
  const ordered = () => items().sort((x, y) => sortBy === 'ev' ? byNew(x, y) : (kan(x) - kan(y)) || (sortBy === 'fee' ? fee1(x) - fee1(y) : 0) || late(x) - late(y));
  const sigOf = l => l.map(x => x.id + ':' + x.칸).join(',');


  let was = [], wasSig = '', wasMode = NEW(), press = false, finger = false, actAt = 0, pressAt = 0, liveSig = '', kept = {};
  const HOLD = 8000;
  const busy = () => ((press || finger) && Date.now() - actAt < HOLD) || Date.now() - pressAt < 3000 || !!shown || !!(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.ov);
  const mark = () => { actAt = Date.now(); };
  document.addEventListener('pointerdown', () => { press = true; mark(); }, true);
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { press = false; pressAt = Date.now(); }, true));

  ['touchend', 'touchcancel'].forEach(n => document.addEventListener(n, e => { finger = !!(e.touches && e.touches.length); if (!finger) press = false; pressAt = Date.now(); mark(); }, true));
  document.addEventListener('touchstart', () => { finger = true; mark(); }, { capture: true, passive: true });
  document.addEventListener('touchmove', mark, { capture: true, passive: true });
  window.addEventListener('wheel', () => { pressAt = Date.now(); }, { passive: true });
  function lay() {
    let l = ordered();
    const at = new Map(was.map((x, i) => [x.id, [i, x.칸]]));
    if (busy() && was.length) {
      l = l.map((x, i) => at.has(x.id) ? Object.assign(x, { 자리: at.get(x.id)[0], 칸: at.get(x.id)[1] }) : Object.assign(x, { 자리: 1000 + i, 칸: kan(x), 새: true })).sort((a, b) => a.자리 - b.자리);
    } else {
      l.forEach(x => { x.칸 = kan(x); });
      if (!SK() && l.some(x => !x.칸 && (x.id === openId || x.id === helpId))) {
        const held = x => at.has(x.id) && at.get(x.id)[1] === x.칸;
        const q = l.filter(held).sort((a, b) => a.칸 - b.칸 || at.get(a.id)[0] - at.get(b.id)[0]); let i = 0;
        l = l.map(x => held(x) ? q[i++] : x);
      }
    }
    return l;
  }
  function arranged() {
    const l = lay();
    was = l.filter(x => !x.새).map(x => ({ id: x.id, 칸: x.칸 })); wasSig = sigOf(l);
    return l;
  }

  OH.h.boardRank = (t, shut) => NEW() ? ((shut == null ? !OH.h.canGo(t) : shut) ? 2 : 0) + (t.대회사 || (!runPub(t.펍) && bigT(t)) ? 0 : 1) : 0;
  OH.h.pubShut = pid => { if (!NEW()) return 0; const ts = B.toursOf(pid, OH.TODAY).filter(t => !t.이벤트); return ts.length && !ts.some(OH.h.canGo) && !OH.h.lateTours().some(t => t.펍 === pid) ? 1 : 0; };

  const shutCard = r => { const S = SK(); if (S) return S.card(r, r.g); const g = r.g, p = pub(g.펍[0]) || {}; return `<div class="card ov-g ov-shut" data-ovc="${g.id}"><div class="ov-h ov-wr">${OH.ON('pub') ? `<button class="ov-nm" data-b="over.pub" data-id="${g.펍[0]}">${pubHtml(g)} ›</button>` : `<b class="ov-nm">${pubHtml(g)}</b>`}<span class="ov-gt">${doneR(r) ? '종료' : '레지 마감'}</span></div>
      <div class="ov-gn"><span>${esc(typeof GN === 'function' ? GN(g) : g.이름)}<small>${(typeof hc === 'function' ? hc : hm)(r.끝)} 접수 마감 · 남은 ${r.남은}명${r.ps.every(c => c.엔트리 != null || (c.첫 != null && c.리 != null)) ? ' · 엔트리 ' + r.엔 : ''}</small></span></div>
      <div class="ov-f">${stamp(r.때)} 자료</div>
      <div class="row ov-a">${(OH.h.routeBtns ? OH.h.routeBtns(p, true) : '').replace('class="btn"', 'class="btn main"')}<button class="sm" data-b="over.big" data-id="${g.id}">포스터 크게</button></div></div>`; };

  const chipText = end => { const m = Math.ceil((end - now()) / 6e4); return m <= 0 ? '레지 마감' : (m <= 30 ? '곧 마감 · ' : '접수 중 · ') + left(m) + ' 남음'; };
  const regChip = g => { if (doneP(g)) return '<span class="ov-gt">종료</span>'; if (!NEW()) return '<span class="ov-gt">진행 현황</span>'; if (shutPlain(g)) return '<span class="ov-gt">레지 마감</span>'; const e = endOf(g); return e == null ? '<span class="ov-gt">진행 현황</span>' : `<span class="ov-gt on${e - now() <= 18e5 ? ' soon' : ''}" data-ovleft="${e}">${chipText(e)}</span>`; };

  const pick = id => { const a = 셈들().find(g => g.id === id); if (a) return { r: work(a), g: a }; const b = 진행들().find(g => g.id === id); return b ? { r: null, g: b } : null; };
  const 옷 = window.OH_OVSKIN ? window.OH_OVSKIN({ D, esc, now, KST, mins, hm, hc, stamp, left, dur, chip, num, man, pct, pub, pubName, pubHtml, clock, gap, endOf, shutPlain, regText, why, fee, logo, prize, NM, GN, PZ, WB, sum1, doneP, doneR, WORDS, PASSED, pick, 직접: g => 매장것.has(g),
    on: k => OH.ON(k), tab: () => OH.S.tab, route: p => OH.h.routeBtns ? OH.h.routeBtns(p, true) : '' }) : null;

  let 벗음 = OH.store.get('ovskin', 1) === 0;
  const SK = () => { const v = (window.OHSW || {}).ovSkin; return 옷 && (typeof v === 'boolean' ? v : !벗음) ? 옷 : null; };

  OH.h.overSkin = () => !!SK(); OH.h.overPubs = () => [...new Set(items().flatMap(x => x.g.펍))]; OH.h.overBusy = () => busy();
  const roomPubs = () => OH.ON('boardpic') && OH.h.overRoomPubs ? OH.h.overRoomPubs() : [], roomSig = () => roomPubs().slice().sort().join(); let wasRoom = '';

  const waitList = () => D.판.filter(g => g.미확인 || !whole(work(g))).map(g => ({ g, 펍: g.펍[0], 이름: g.이름, 보장: g.보장, 말: g.미확인 ? '여러 매장이 같이 여는 판이라 매장 숫자를 확인하고 있습니다. 확인되면 보여 드립니다' : '여러 매장이 같이 여는 판입니다. 매장 숫자가 다 모이면 보여 드립니다', 마감: g.마감 })).concat(D.대기).filter(w => KST(w.마감) > now() && pub(w.펍));
  OH.h.overSponWait = () => waitList().flatMap(w => { const g = w.g || { 대회사: w.대회사, 펍: [w.펍], 이름: String(w.이름 || ''), 표: w.표 }; return isSpon(g) || byOrg(g) ? g.펍 : []; });
  let wasSkin = !!SK();
  const change = () => {
    const v = (window.OHSW || {}).ovSkin; if (typeof v === 'boolean' && v === 벗음) { 벗음 = !v; if (v) OH.store.del('ovskin'); else OH.store.set('ovskin', 0); }
    if (wasSkin !== !!SK() && !busy()) { wasSkin = !!SK(); kept = {}; if (OH.S.tab === 'over' || document.querySelector('[data-ovc],[data-ovg]')) OH.render(); }
  };
  window.addEventListener('ohsw', change);
  setInterval(() => {
    change();
    if (SK() && !document.hidden) SK().tick(((press || finger) && Date.now() - actAt < HOLD) || Date.now() - pressAt < 3000, busy());
  }, 1000);
  function newList() {
    const l = arranged(), open = l.filter(x => !x.칸), shut = l.filter(x => x.칸 === 1), fin = l.filter(x => x.칸 === 2);
    const low = {}; open.forEach(x => { if (x.r && x.g.표 && !x.r.확인 && (!low[x.g.길] || x.r.본전 < low[x.g.길].본전)) low[x.g.길] = x.r; });

    const one = x => !x.r ? plain(x.g) : x.칸 ? shutCard(x.r) : x.마감 && kept[x.id] ? kept[x.id] : (kept[x.id] = card(x.r, x.g.표 && low[x.g.길] === x.r ? 1 : '·'));
    const box = q => `<div class="ov-l">${q.map(one).join('')}</div>`;
    const noEnd = x => !x.r && !x.g.마감 && !(x.g.마감lv && x.g.지금 && x.g.지금.lv);
    const unknown = open.filter(noEnd).length, known = open.length - unknown;
    const head = [known ? `지금 접수 중 ${known}개` : '', unknown ? `마감 시각 모름 ${unknown}개` : ''].filter(Boolean).join(' · ');
    return { l, open: open.length ? `<h2>${head}</h2>${box(open)}` : '', shut: (shut.length ? `<h2>레지 마감한 판 ${shut.length}개</h2>${box(shut)}` : '') + (fin.length ? `<h2>종료 ${fin.length}개</h2>${box(fin)}` : '') };
  }
  setInterval(() => {
    document.querySelectorAll('[data-ovend]').forEach(x => { if (+x.dataset.ovend <= now() && !busy()) x.remove(); });
    document.querySelectorAll('[data-ovleft]').forEach(x => { const e = +x.dataset.ovleft, s = chipText(e); if (x.textContent !== s) x.textContent = s; x.classList.toggle('soon', e > now() && e - now() <= 18e5); x.classList.toggle('on', e > now()); });
    if (!OH.ON('over') || document.hidden) return;
    if (OH.S.tab === 'over') { if (!busy() && (wasMode !== NEW() || (NEW() && sigOf(lay()) !== wasSig) || roomSig() !== wasRoom)) { wasMode = NEW(); OH.render(); } }
    else if (OH.S.tab === 'live') {
      const s = String(NEW()) + B.toursOf(null, OH.TODAY).filter(t => !OH.h.canGo(t)).map(t => t.id).join(',');
      if (liveSig && s !== liveSig && !busy()) OH.render(); if (!busy() || !liveSig) liveSig = s;
    } else liveSig = '';
  }, 1000);
  async function pull() {
    if (location.protocol === 'file:') return;
    at = Date.now(); let next = null;
    try { const r = await fetch('over_live.json', { cache: 'no-cache' }); if (r.ok) next = await r.json(); } catch (e) { }
    if (!next) { slow = Math.min(600, (slow || every() || 60) * 2); return; }
    slow = 0;
    const 글 = JSON.stringify([next, OH.TODAY, Math.floor(now() / 6e5)]);
    if (글 === 서버글) return;
    서버글 = 글; take(next);
    if (OH.S.tab === 'over' && !shown && !(document.activeElement && document.activeElement.dataset.ov)) OH.render();
  }
  let at = 0, slow = 0;
  const every = () => { const p = (window.OHSW || {}).poll; return p && p.over != null ? +p.over : 60; };
  const tick = () => { if (every() && !document.hidden && (OH.S.tab === 'over' || document.querySelector('[data-ovc],[data-ovg]')) && Date.now() - at >= (slow || every()) * 1000) pull(); };
  const st = document.createElement('style'); st.textContent = `
  .ov-g{padding:14px}.ov-gt{white-space:nowrap;font-weight:800;font-size:14px;padding:5px 10px;border:1px solid var(--line)}
  .ov-gn{display:flex;gap:10px;align-items:center;margin:8px 0;font-size:16px;font-weight:700;word-break:keep-all}.ov-gn img{width:56px;height:74px;object-fit:cover;object-position:50% 22%;flex:none}.ov-gn span{min-width:0;overflow-wrap:anywhere}.ov-gn small{display:block;font-size:13px;color:var(--dim);font-weight:700}
  .ov-gl{background:#081C36;color:#fff;text-align:center;padding:10px 8px}.ov-gl em{display:block;font-style:normal;color:#40C4FF;font-weight:700;font-size:16px}.ov-gl strong{display:block;font-size:34px;line-height:1.15;font-variant-numeric:tabular-nums}.ov-gl small{display:block;font-size:14px;color:#C3D3E8}
  .ov-gt.on{background:#0C2240;color:#fff;border-color:#0C2240}.ov-gt.soon{background:#FFD640;color:#0C2240;border-color:#FFD640}.ov-h .ov-gt{flex:none}
  .ov-on{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;background:#C62828;color:#fff;padding:8px 12px;margin:8px 0 0}.ov-on b{font-size:28px;line-height:1.15;font-weight:800;white-space:nowrap}.ov-on i{font-style:normal;font-size:16px;font-weight:700;white-space:nowrap}.ov-on span{margin-left:auto;font-size:15px;font-weight:700;white-space:nowrap}.ov-on em{font-style:normal;font-size:21px;font-weight:800;font-variant-numeric:tabular-nums}.ov-on.soon span{background:#FFD640;color:#0C2240;padding:0 6px}
  .ov-shut{opacity:.8}
  .ov-h.ov-wr{flex-wrap:wrap}.ov-h.ov-wr .ov-nm{flex:1 1 6em;overflow-wrap:anywhere}.ov-h.ov-wr .ov-gt,.ov-h.ov-wr .ov-t{margin-left:auto}#ovp .s2.ov-done .ov-at small{display:none}
  .ov-gc{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-top:0}.ov-gc>div{background:var(--card);padding:8px 6px;text-align:center;min-width:0}.ov-gc i{display:block;font-style:normal;font-size:13px;color:var(--dim)}.ov-gc b{font-size:23px;font-weight:800;line-height:1.2}.ov-gc>div:last-child:nth-child(odd){grid-column:1/-1}.ov-gc u{text-decoration:none;font-size:15px;color:var(--dim)}
  .ov-g.old .ov-gl,.ov-g.old .ov-gc{opacity:.55}
  .ov-words{display:block;min-height:44px;margin:0 0 10px;padding:0 14px;font-size:15px;font-weight:700}
  .ov-tt{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:8px 0 4px}.ov-top{background:var(--point);color:var(--point-ink);padding:12px 16px;border:0;border-radius:0;display:block;text-align:left;min-height:0;font:inherit;width:100%}.ov-top>span{font-size:15px;font-weight:700;display:block}.ov-top b{display:block;font-size:26px;line-height:1.25}.ov-top p{margin:2px 0 0;font-size:18px;font-weight:700}
  .ov-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,480px),1fr));gap:16px;align-items:start}
  .ov-c{padding:14px}.ov-h{display:flex;gap:10px;align-items:center;justify-content:space-between}.ov-nm{background:none;border:0;padding:0;font-size:25px;font-weight:800;line-height:1.2;text-align:left;justify-content:flex-start;flex:1;min-width:0;color:inherit}
  .ov-t{white-space:nowrap;font-weight:800;font-size:18px;padding:6px 12px;background:var(--line);color:#fff}.hot .ov-t{background:#C62828;font-size:27px;line-height:1.1;padding:8px 14px;transform:rotate(-4deg)}
  .ov-big{display:flex;align-items:center;gap:16px;margin:8px 0 10px}.ov-big i{display:flex;align-items:center;font-style:normal;font-size:15px;font-weight:700;color:var(--dim)}.ov-big b{display:block;font-size:68px;line-height:1;font-weight:800;letter-spacing:-2px;white-space:nowrap}.hot .ov-big b{color:#C62828}.ov-big span{font-size:21px;font-weight:800;line-height:1.3}.ov-big u{text-decoration:none;font-size:18px}
  .ov-go{display:flex;align-items:flex-start;gap:12px;margin:10px 0}.ov-go i{font-style:normal;font-size:14px;color:var(--dim);display:block}.ov-go b{font-size:34px;line-height:1.1;font-weight:800;display:block;white-space:nowrap}.ov-go small{font-size:16px;font-weight:700}.ov-go>u{text-decoration:none;font-size:28px;line-height:1.1;padding-top:20px}.ov-go .to{flex:1}.hot .ov-go .to b{color:#C62828}
  .ov-b{display:grid;grid-template-columns:104px 1fr auto;background:#081C36;color:#fff;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.ov-p{padding:0;border:0;border-radius:0;background:#0E2748;width:104px;min-height:152px;overflow:hidden;position:relative;color:#fff;font-size:13px}.ov-p img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
  .ov-c1{text-align:center;padding:10px 6px;align-self:center;min-width:0}.ov-c1 em{font-style:normal;font-size:19px;font-weight:700;color:#40C4FF}.ov-c1 strong{display:block;font-size:64px;line-height:1.05;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-1px}.ov-c1 p{margin:4px 0 0;font-size:20px;font-weight:700;white-space:nowrap}.ov-c1 small{font-size:14px;color:#A9BDD6}
  .ov-c2{border-left:1px solid #2A4A78;padding:10px 12px;display:flex;flex-direction:column;justify-content:space-between;text-align:center}.ov-c2 i{display:block;font-style:normal;font-size:12px;color:#40C4FF}.ov-c2 b{font-size:22px;line-height:1.2}.ov-c2 u{text-decoration:none;color:#A9BDD6;font-size:16px}
  .ov-at{grid-column:1/-1;border-top:1px solid #2A4A78;padding:8px 10px;text-align:center;font-size:17px;line-height:1.5;word-break:keep-all}.ov-at b{font-size:19px;color:#40C4FF}.ov-at span{font-weight:700;white-space:nowrap}.ov-at em{font-style:normal}.ov-at em:not(:has(span:not(:empty))){display:none}.ov-at em>span:not(:empty){display:inline-block;font-weight:800;font-size:15px;background:#FFD640;color:#0C2240;padding:1px 8px;white-space:nowrap}.ov-at small{display:block;font-size:14px;color:#C3D3E8}
  .ov-b:has(.ov-at em>span:not(:empty)) .ov-c2 b,.ov-b:has(.ov-at em>span:not(:empty)) .ov-c2 u{color:#8DA3BF}
  .ov-big.low b{font-size:34px}.ov-big small{display:block;font-size:13px;color:var(--dim)}.ov-out{margin:0 0 8px;word-break:keep-all}
  #ovp .ov-d:not(.warn){display:none}#ovp .ov-at{padding:5px 8px;font-size:15px;line-height:1.4}#ovp .ov-at b{font-size:17px}#ovp .ov-at small{font-size:12.5px}
  #ovp .s2{overflow-y:auto;justify-content:safe center}#ovp .s2>*{flex:none}
  @media(max-height:700px){#ovp .pn{height:98vh}#ovp .hd,#ovp .ft{padding:6px 10px;gap:6px}#ovp .s2 h3{font-size:17px;margin:0 0 4px}#ovp .s2 .ov-d{margin:0 0 4px;padding:2px 8px;font-size:14px}#ovp .s2 .ov-d b{font-size:15px}#ovp .s2 .ov-c1{padding:4px 6px}#ovp .s2 .ov-c1 em{font-size:18px}#ovp .s2 .ov-c1 strong{font-size:56px}#ovp .s2 .ov-c1 p{font-size:19px;margin:0}#ovp .s2 .ov-c2{padding:4px 10px}#ovp .s2 .ov-k{margin:0}#ovp .s2 .ov-k>div{padding:4px}#ovp .s2 .ov-k b{font-size:20px}#ovp .s2 .ov-co{padding:3px 10px;font-size:13px}}
  .ov-co{background:#143259;color:#fff;padding:8px 12px;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px}.ov-co b{color:#40C4FF;width:100%}.ov-co u{text-decoration:none;font-weight:700}
  .ov-k{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);margin-bottom:10px;border:1px solid var(--line);border-top:0}.ov-k>div{background:var(--card);padding:9px 6px;text-align:center;min-width:0}.ov-k i{display:block;font-style:normal;font-size:14px;color:var(--dim)}.ov-k b{display:block;font-size:29px;line-height:1.2;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}.ov-k small{font-size:13px;color:var(--dim)}.ov-k .hurry b{color:#C62828}
  .ov-d{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:6px 0 0;font-size:16px;font-weight:700}.ov-d b{font-size:18px}.ov-d.warn{background:#FFD640;color:#0C2240;padding:6px 10px}#ovp .ov-d{justify-content:center;margin:0 0 8px}
  .ov-c.old .ov-t{background:#FFD640;color:#0C2240}.ov-c.old .ov-big b,.ov-c.old .ov-big span,.ov-c.old .ov-s b,.ov-c.old .ov-go .to b,.ov-c.old .ov-k b{color:var(--dim)}.ov-c.old .ov-b{opacity:.6}
  @media(max-width:839px){#nav button:has(#navLate)::before{height:14px;background-size:14px 14px}}
  .ov-top small{display:block;font-size:14px;font-weight:700;margin-top:2px}.ov-top.old{background:var(--card);color:inherit;border:3px dashed #FFD640}.ov-none{margin:8px 0;word-break:keep-all}.ov-none b{font-size:18px}.ov-none p{margin:2px 0;font-size:14px;color:var(--dim)}.ov-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 10px;width:100%;margin:6px 0;padding:10px 12px;text-align:left;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);word-break:keep-all}.ov-row span{width:100%;font-size:14px}.ov-ex,.ov-s small{display:block;font-size:13px;font-weight:400;color:var(--dim);word-break:keep-all}.ov-s em{font-style:normal;font-size:14px;white-space:nowrap}.ov-fold{width:100%;min-height:48px;margin:14px 0 6px;font-weight:800}.ov-pl{margin:6px 0}.ov-today{margin-top:10px;width:100%;min-height:48px;font-size:18px;font-weight:800;background:#0C2240;color:#fff}
  .ov-lm{display:flex;align-items:center;gap:10px;margin:8px 0;font-size:14px;color:var(--dim);word-break:keep-all}.ov-lm span{flex:1}
  .ov-q{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;min-width:44px;height:44px;min-height:44px;padding:0;margin-left:8px;border-radius:50%;font-size:19px;font-weight:800;vertical-align:middle}
  .ov-hp{border:1px solid var(--line);padding:10px 12px;margin:0 0 10px;font-size:15px;line-height:1.7;word-break:keep-all}
  .ov-so{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.ov-so button{min-height:46px;padding:6px 4px;font-size:14px;font-weight:700;line-height:1.3;word-break:keep-all;text-wrap:balance}.ov-so .on{background:var(--point);color:var(--point-ink)}
  .ov-s{font-size:17px;font-weight:700;margin:0 0 10px;word-break:keep-all}.ov-s b{font-size:26px;white-space:nowrap}.ov-sh{margin:-4px 0 8px}.ov-r small{display:block}.ov-r small.ov-w{color:inherit;font-weight:800}
  .ov-a{gap:8px;flex-wrap:wrap}.ov-f{font-size:13px;color:var(--dim);margin-top:8px}
  .ov-o{padding:6px 0;margin-bottom:6px;font-size:15px}.ov-o div{display:flex;justify-content:space-between;gap:8px;padding:3px 0}
  #ovp{display:none;position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.9);align-items:center;justify-content:center}#ovp.on{display:flex;animation:ovin .18s ease-out}@keyframes ovin{from{opacity:0}}#ovp.hv{pointer-events:none}#ovp.hv .pn{pointer-events:auto}#ovp .pn{width:min(620px,96vw);height:min(94vh,900px);background:#081C36;color:#fff;display:flex;flex-direction:column}
  #ovp .hd,#ovp .ft{display:flex;gap:8px;align-items:center;padding:10px}#ovp .hd{justify-content:space-between}#ovp .hd b{flex:1;margin-right:auto;text-align:left;font-size:23px}#ovp .ft button{flex:1;background:#143259;color:#fff}#ovp .ft .on{border-color:#1E88E5;color:#40C4FF}#ovp .ft .main{background:#1E88E5;color:#fff}#ovp .hd button{background:#143259;color:#fff}
  #ovp .vw{flex:1;overflow:hidden;min-height:0}#ovp .mv{height:300%;transition:transform .55s cubic-bezier(.2,.8,.2,1)}#ovp.two .mv{transform:translateY(-33.3333%)}#ovp.tri .mv{transform:translateY(-66.6667%)}#ovp .s1,#ovp .s2,#ovp .s3{height:33.3333%;display:flex;flex-direction:column;justify-content:center}#ovp .s1 img{width:100%;height:100%;object-fit:contain}#ovp .s2{padding:0 14px}#ovp h3{font-size:24px;margin:0 0 12px;text-align:center}#ovp .ov-b{grid-template-columns:1fr auto;border:1px solid #2A4A78}#ovp .ov-p{display:none}#ovp .ov-c1 strong{font-size:min(104px,22vw)}#ovp .ov-c1 em{font-size:26px}#ovp .ov-c1 p{font-size:25px}#ovp .ov-k{--card:#0E2748;--line:#2A4A78;--dim:#B5C7DE}#ovp .hurry b{color:#FF8A80}
  #ovp .ft{display:grid;grid-template-columns:repeat(3,1fr)}#ovp .ft button{padding-left:4px;padding-right:4px;white-space:nowrap}#ovp .ft .main{grid-column:1/-1}
  #ovp .s3{padding:0 16px}.ov-pz{display:flex;flex-direction:column;max-height:100%;min-height:0}#ovp .ov-pz h3{display:flex;justify-content:space-between;align-items:baseline;color:#40C4FF;font-size:22px;margin:0 0 6px}.ov-pz h3 b{color:#fff;font-size:28px}.ov-pz .ls{overflow:auto;min-height:0}.ov-pz .ls div{display:flex;justify-content:space-between;align-items:baseline;padding:1px 10px;border-top:1px solid #234572;font-size:19px;line-height:1.45}.ov-pz .ls b{font-size:23px;font-variant-numeric:tabular-nums}.ov-pz .ls .top{background:#1E88E5;color:#fff;font-size:24px;font-weight:800}.ov-pz .ls .top b{font-size:32px}.ov-pz p{margin:8px 0 0;font-size:15px;color:#B5C7DE}.many .ls{columns:2;column-gap:14px}.many .ls .top{column-span:all}.many .ls div{padding:6px 6px;font-size:16px;break-inside:avoid;white-space:nowrap}.many .ls b{font-size:18px}.many .ls .top b{font-size:25px}
  #ovp .s1,#ovp .s3{min-height:0;overflow:hidden}@media(prefers-reduced-motion:reduce){#ovp .mv{transition:none}#ovp.on{animation:none}}
  @media(max-width:560px){.ov-b{grid-template-columns:84px 1fr}.ov-p{width:84px;min-height:128px}.ov-c1 strong{font-size:54px}.ov-c2{grid-column:1/-1;border-left:0;border-top:1px solid #2A4A78;flex-direction:row;justify-content:space-around}#ovp .ov-b{grid-template-columns:1fr}.ov-big b{font-size:56px}.ov-big.low b{font-size:30px}.ov-big span{font-size:18px}.ov-go{gap:7px}.ov-go b{font-size:25px}.ov-go>u{font-size:20px}.ov-k b{font-size:23px}.ov-nm{font-size:21px}.hot .ov-t{font-size:20px;padding:7px 10px}}
  .card.ov-r{display:flex;flex-direction:row;align-items:center;gap:10px;margin-bottom:10px}.ov-r>div{flex:1;min-width:0}.ov-r i{font-style:normal;font-size:13px;color:var(--dim);display:block}.ov-r b{font-size:17px;line-height:1.3;display:block}.ov-r small{font-size:13px;color:var(--dim)}.ov-r u{text-decoration:none;font-size:26px}
  .ov-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.ov-in label{font-size:14px}.ov-in span{display:flex;align-items:center;gap:6px}.ov-in input{width:100%;min-width:0;font-size:17px;padding:9px}
  #ovOut{font-size:18px;line-height:1.6}.ov-note{margin:14px 0;line-height:1.6}.ov-note summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}.ov-note summary::after{content:'▾';margin-left:6px}.ov-note[open] summary::after{content:'▴'}
  @media(max-width:560px){.card.ov-r{flex-direction:column;align-items:stretch;gap:4px}.ov-r u{transform:rotate(90deg);align-self:center;line-height:1}}`;
  document.head.appendChild(st);
  OH.reg('over', { tab: { id: 'over', label: '오버레이', solo: true, view }, slots: { pubDetail, popLine }, act,
    after: () => { if (shown && at0 !== OH.S.tab) hideBig(); at0 = OH.S.tab; if (at0 !== 'over') was = []; },
    snap: () => ({ c: calcId, o: openId, k: calcOpen, s: sortBy, h: helpId }),
    restore: v => { v = v || {}; openId = v.o || null; helpId = v.h || null; sortBy = SORTS[v.s] ? v.s : 'ev'; const c = v.c || '';
      if (c !== calcId) { calcId = ''; calc = null; if (c && D.판.some(g => g.id === c)) act('calc', { id: c }); } calcOpen = !!v.k; },
    stop: () => { clearTimeout(hovT); hideBig(); } });
  pull(); setInterval(tick, 5000); document.addEventListener('visibilitychange', tick);
})();
