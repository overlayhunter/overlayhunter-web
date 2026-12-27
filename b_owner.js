


(function () {
  "use strict";
  if (!window.OH.SEAT.shop) return;
  const OH = window.OH, { esc, md, DOW, dOf, addDay, won } = OH.h, B = OH.base;
  let me = OH.store.get('로그인_펍', null), sub = OH.store.get('로그인_칸', '') || '', draft = null, msg = null, delAsk = null;
  if (me && !B.pubById[me]) me = null;
  let asked = '', flash = false;

  const blank = () => ({ id: null, 날짜: OH.TODAY, 이름: '', 시작: '', 레지마감: '', 바이인원: '', 덧말: '', 기준엔트리: '', 프라이즈: '', 시작칩: '',
    구조: [{ 부터: '', 까지: '', 분: '' }], 휴식n: '', 휴식분: '', 기타: '', 얼리칩: '', 얼리레벨: '', 애드온원: '', 애드온칩: '', 리바인: '' });
  const MORE = ['얼리칩', '얼리레벨', '애드온원', '애드온칩', '리바인'];
  const num = v => Number(v).toLocaleString('ko-KR');

  function ownLines(t) {
    if (t.출처 !== '사장님 입력') return [];
    const add = [+t.애드온원 > 0 && !OH.h.noMoney(t) && won(t.애드온원) + '원', +t.애드온칩 > 0 && '칩 ' + num(t.애드온칩)].filter(Boolean).join(' · ');
    const early = +t.얼리칩 > 0 ? '+' + num(t.얼리칩) + (+t.얼리레벨 > 0 ? ` (${+t.얼리레벨}레벨까지)` : '') : '';
    const re = String(t.리바인 ?? '') === '' ? '' : +t.리바인 > 0 ? +t.리바인 + '번까지' : '없음';
    return [['얼리칩', early], ['애드온', add], ['리바인', re], ['블라인드', structText(t)], ['휴식', +t.휴식n && +t.휴식분 ? `${+t.휴식n}레벨마다 ${+t.휴식분}분` : ''],
      ['기준 엔트리', +t.기준엔트리 ? +t.기준엔트리 + '명' : ''], ['안내', (x => OH.h.noMoney(t) ? OH.h.cleanText(x) : x)(String(t.기타 || '').trim())]].filter(x => x[1]);
  }
  const ownHtml = t => ownLines(t).map(([k, v]) => `<p class="ow-x">${k} ${esc(v)}</p>`).join('');
  const ownDetail = p => B.all().filter(t => t.펍 === p.id && t.날짜 >= OH.TODAY && t.날짜 <= addDay(OH.TODAY, 6) && ownLines(t).length).sort((a, b) => a.날짜.localeCompare(b.날짜) || OH.h.byTime(a, b))
    .map(t => `<div class="box"><b>${md(t.날짜)} ${esc(t.시작 || '')} ${esc(OH.h.shown(t).이름 || '대회')}</b><div class="sub">매장이 적은 안내</div>${ownHtml(t)}</div>`).join('');

  const regTxt = s => OH.h.lvText(s).replace(/(\d+레벨)\s*마감/g, '$1까지');
  const dow = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? DOW[dOf(s).getDay()] + '요일' : '';



  const ORIG = OH.D.대회.slice(), OFF = OH.D.휴무.slice();
  const RW = t => OH.h.raw(t);
  const keyOf = t => [t.펍, t.날짜, t.시작 || '', RW(t).이름 || ''].join('|');
  const norm = s => String(s || '').replace(/\s/g, '').toLowerCase();
  const cancels = () => OH.store.arr('바탕_취소'), rests = () => OH.store.arr('바탕_쉼');
  const owns = () => B.all().filter(t => t.출처 === '사장님 입력');
  let stopAsk = null, restAsk = false, moveOk = false, backList = null;
  const can = w => { const d = OH.ON('desk') && OH.BLOCKS.desk; return !d || !d.can || d.can(w); };
  const restOn = (pid, day) => rests().find(r => r.펍 === pid && r.날짜 === day);

  const covers = (o, t) => o.펍 === t.펍 && ((o.대신 || []).includes(keyOf(t)) || (o.날짜 === t.날짜 && norm(o.이름) === norm(RW(t).이름)
    && (o.시작 === t.시작 || ORIG.filter(x => x.펍 === t.펍 && x.날짜 === t.날짜 && norm(RW(x).이름) === norm(RW(t).이름)).length === 1)));
  function apply() {
    const own = owns(), rs = rests(), gone = new Set();
    cancels().forEach(c => { gone.add(c.k); (c.대신 || []).forEach(k => gone.add(k)); });
    OH.D.대회 = ORIG.filter(t => !gone.has(keyOf(t)) && !rs.some(r => r.펍 === t.펍 && r.날짜 === t.날짜) && !own.some(o => covers(o, t)));
    OH.D.휴무 = OFF.concat(rs.map(r => ({ 펍: r.펍, 종류: '임시', 날짜: r.날짜 })));
  }
  const addCancel = rec => OH.store.set('바탕_취소', cancels().filter(c => c.k !== rec.k).concat([rec]));
  const cancelRec = t => ({ k: keyOf(t), 펍: t.펍, 날짜: t.날짜, 시작: t.시작 || '', 이름: RW(t).이름 || '' });
  function unrest(pid, day) {
    const r = restOn(pid, day); if (!r) return false;
    (r.own || []).forEach(t => B.saveTour(t));
    OH.store.set('바탕_쉼', rests().filter(x => !(x.펍 === pid && x.날짜 === day)));
    return true;
  }

  const goneToday = pid => cancels().filter(c => !c.지움 && c.날짜 === OH.TODAY && (!pid || c.펍 === pid) && B.pubById[c.펍] && !restOn(c.펍, c.날짜));
  const goneHtml = (pid, withPub) => goneToday(pid).map(c => `<div class="st cx-line"><span class="tag off">오늘 취소됨</span> ${withPub ? esc(B.pubById[c.펍].이름) + ' · ' : ''}${esc(c.시작)} ${esc(OH.h.cleanName(c.이름))}</div>`).join('');


  function money(v) {
    const s = String(v || '').replace(/,/g, ''), e = /(\d+(?:\.\d+)?)\s*억/.exec(s), m = /(\d+(?:\.\d+)?)\s*만/.exec(s);
    if (e || m) return (e ? +e[1] * 1e8 : 0) + (m ? +m[1] * 1e4 : 0);
    const n = /\d{5,}/.exec(s) || /^\s*(\d+)\s*(?:GTD)?\s*$/i.exec(s);
    return n ? +(n[1] || n[0]) : null;
  }
  function odd(d) {
    const last = owns().filter(t => t.펍 === me && t.id !== d.id).sort((a, b) => String(b.넣은때).localeCompare(String(a.넣은때)));
    const was = d._앞 || {};
    const pb = +was.바이인원 || +((last.find(t => +t.바이인원) || {}).바이인원) || 0;
    const pg = money(was.프라이즈) || money((last.find(t => money(t.보장)) || {}).보장) || 0;
    const far = (a, b) => a && b && (a / b > 10 || b / a > 10), out = [];
    const b = +d.바이인원 || 0, g = money(d.프라이즈) || 0;
    if (b > 1e6 || far(b, pb)) out.push(`참가비가 ${won(b)}원 맞나요?${far(b, pb) ? ` (앞 대회 ${won(pb)}원)` : ''}`);
    if (g > 1e9 || far(g, pg)) out.push(`프라이즈가 ${won(g)} 맞나요?${far(g, pg) ? ` (앞 대회 ${won(pg)})` : ''}`);
    return out;
  }
  const isHM = s => /^\d\d:\d\d$/.test(s || '');
  const oneHM = s => { const m = String(s || '').match(/\d{1,2}:\d{2}/g); return m && m.length === 1 ? m[0] : ''; };
  let hold = null;
  const used = r => ['부터', '까지', '분'].some(k => String(r[k] ?? '') !== '');



  const BAN = ['\uce74\uc9c0\ub178', '바카라', '슬롯', '토토', '룰렛', '배당', '충전', '환전', '머니상', '총판', '텔레그램'];
  const banHit = d => { const s = [d.이름, d.덧말, d.프라이즈, d.기타].join(' '); return BAN.filter(w => s.includes(w)); };
  function check(d) {
    const bad = [], warn = [];
    const hit = banHit(d); if (hit.length) bad.push('쓸 수 없는 말(' + hit.join(' · ') + ') — 대회 이름·덧말·프라이즈·기타에서 빼 주세요');
    if (!/^\d{4}-\d\d-\d\d$/.test(d.날짜 || '')) bad.push('날짜');
    if (!String(d.이름).trim()) bad.push('대회 이름');
    if (!d.시작) bad.push('시작 시각');
    if (!d.레지마감) warn.push('레지 마감이 비었음');
    else if (isHM(d.시작) && isHM(d.레지마감) && d.레지마감 < d.시작) warn.push('레지 마감이 시작보다 빠릅니다(자정을 넘기는 대회면 그대로 두세요)');
    if (!d.바이인원 && !String(d.덧말).trim() && !d._참가비) warn.push('바이인이 비었음');
    let prev = 0;
    d.구조.forEach((r, i) => {
      if (!used(r)) return;
      const a = +r.부터, b = +r.까지, m = +r.분;
      if (!a || !b || !m) warn.push(`구조 ${i + 1}째 줄에 빈 칸`);
      else { if (a > b) warn.push(`구조 ${i + 1}째 줄: 시작 레벨이 끝 레벨보다 큼`); if (a !== prev + 1) warn.push(`구조 ${i + 1}째 줄: ${prev + 1}레벨부터 이어져야 함`); prev = b; }
    });
    return { bad, warn };
  }
  const structText = t => (t.구조 || []).filter(r => +r.부터 && +r.까지 && +r.분).map(r => `${r.부터}~${r.까지}레벨 ${r.분}분`).join(' · ');

  const nameKey = s => norm(s).replace(/토너먼트|tournament|대회/g, '').replace(/[^0-9a-z가-힣]/g, '') || norm(s);
  const oneOff = (a, b) => {
    if (a.length > b.length) [a, b] = [b, a];
    if (b.length - a.length > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + (a.length === b.length ? 1 : 0)) === b.slice(i + 1);
  };
  function sameTour(a, b) {
    a = RW(a); b = RW(b);
    const x = nameKey(a.이름), y = nameKey(b.이름);
    if (!x || !y) return false;
    if (x === y) return true;

    const code = s => s.replace(/[^0-9a-z]/g, ''), p = money(a.참가비), q = money(b.참가비);
    if (code(x) !== code(y) || (p != null && q != null && p !== q)) return false;
    const [s, l] = x.length < y.length ? [x, y] : [y, x];

    return s.length >= 4 && ((oneOff(x, y) && (x.length !== y.length || a.시작 === b.시작)) || (p != null && p === q && l.includes(s)));
  }


  const LADDER = [20, 40, 60, 80, 100, 200, 300, 400, 500, 600, 800].concat(...[1e3, 1e4, 1e5, 1e6].map(k => [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8].map(m => Math.round(m * k))));
  const blindTable = bb => { const a = [bb].concat(LADDER.filter(v => v > bb)); while (a.length < 40) a.push(a[a.length - 1] * 2); return a.slice(0, 40).map(v => [Math.floor(v / 2), v, 0]); };
  const lvCount = () => Math.min(40, Math.max(0, ...draft.구조.map(r => +r.까지 || 0)) || 20);
  const blRows = () => draft.블.표.slice(0, lvCount()).map((r, i) => `<div class="ow-bl"><b>${i + 1}</b>${[0, 1, 2].map(k => `<input data-bl="${i}" data-f="블칸${k}" type="number" inputmode="numeric" min="0" aria-label="${i + 1}레벨 ${['SB', 'BB', '앤티'][k]}" value="${r[k] || ''}">`).join('')}</div>`).join('');
  const blindHtml = () => { const b = draft.블; return `<div class="ow-blbox"><label>1레벨 빅블라인드(BB) — 이것만 넣으면 뒤는 저절로 채웁니다<input data-f="블첫" type="number" inputmode="numeric" min="1" placeholder="예: 200" value="${b ? b.첫 : ''}"></label>
    <div id="ow_bl" ${b ? '' : 'hidden'}><div class="band soft">아래 금액은 1레벨 값으로 <b>저절로 채운 것</b>입니다. 매장 시계와 다르면 고쳐 주세요. 레벨 시간이 없는 대회는 금액이 안 나옵니다.</div>
    <details class="ow-more ow-blsee" ${b && b.열림 ? 'open' : ''}><summary>레벨별 금액 보기 · 고치기</summary><div class="ow-bl"><b>레벨</b><b>SB</b><b>BB</b><b>앤티</b></div><div id="ow_blrows">${b ? blRows() : ''}</div></details>
    <label class="ow-ck"><input type="checkbox" data-f="블확인" ${b && b.확인 ? 'checked' : ''}><span>금액을 확인했습니다. 매장 TV·현황판에 보여 주기</span></label></div></div>`; };

  const F = (label, key, type, ph, cls) =>`<label class="${cls || ''}">${label}<input data-f="${key}" type="${type}" ${type === 'number' ? 'inputmode="numeric" min="0"' : ''} placeholder="${ph || ''}" value="${esc(draft[key])}"></label>`;
  function formHtml() {
    return `<div class="box" data-form="login"><b>${draft.id || draft.대신 ? '대회 고치기' : draft._다시 ? '지난 대회 다시 열기' : '새 대회 입력'}</b>
      <div class="note">한 번 넣으면 포스터 · 회원 일정 · 펍 자리 · 현황판 · 계산기가 이 값을 같이 씁니다.</div>
      <div class="form" style="margin-top:10px">
        <label>날짜 <span id="f_dow" style="color:var(--point)">${dow(draft.날짜)}</span><input data-f="날짜" type="date" value="${esc(draft.날짜)}"></label>
        ${F('시작', '시작', 'time')}${F('레지 마감', '레지마감', 'time')}
        ${draft.레지마감 && !isHM(draft.레지마감) ? `<div class="note wide">지금 적힌 레지 마감: ${esc(regTxt(draft.레지마감))} (시각을 새로 고르지 않으면 그대로 둡니다)</div>` : ''}
        ${F('대회 이름', '이름', 'text', '예: 수요 딥스택', 'wide')}
        ${F('바이인(원)', '바이인원', 'number', '비어 있음')}${F('바이인 덧말(선택 · 금액 뒤에 붙음)', '덧말', 'text', '예: 매장이용권 5장')}
        ${draft._참가비 ? `<div class="note wide">지금 적힌 참가비: ${esc(draft._참가비)} (바이인이나 덧말을 새로 넣으면 그 값으로 바뀝니다)</div>` : ''}
        ${F('기준 엔트리(명)', '기준엔트리', 'number', '비어 있음')}${F('프라이즈', '프라이즈', 'text', '예: 300만 GTD')}
        ${F('시작 칩', '시작칩', 'number', '비어 있음')}
      </div>
      <details class="ow-more" ${draft._더 || MORE.some(k => String(draft[k] ?? '') !== '') ? 'open' : ''}><summary>더 적기 (얼리칩 · 애드온 · 리바인)</summary>
        <div class="form">${F('얼리칩: 더 드리는 칩', '얼리칩', 'number', '비어 있음')}${F('몇 레벨까지', '얼리레벨', 'number', '비어 있음')}
        ${F('애드온 값(원)', '애드온원', 'number', '비어 있음')}${F('애드온 칩', '애드온칩', 'number', '비어 있음')}
        ${F('리바인 몇 번까지', '리바인', 'number', '비어 있음')}</div></details>
      <h2>블라인드 구조</h2>
      <div class="note" style="margin:0 0 6px">비워 두셔도 됩니다. 비우면 현황판 시계는 쓸 수 없습니다.</div>
      ${draft.구조.map((r, i) => `<div class="srow">
        <label class="sub">몇 레벨부터<input data-row="${i}" data-f="부터" type="number" inputmode="numeric" min="1" value="${esc(r.부터)}"></label>
        <label class="sub">몇 레벨까지<input data-row="${i}" data-f="까지" type="number" inputmode="numeric" min="1" value="${esc(r.까지)}"></label>
        <label class="sub">한 레벨 몇 분<input data-row="${i}" data-f="분" type="number" inputmode="numeric" min="1" value="${esc(r.분)}"></label>
        <button data-b="login.rowdel" data-i="${i}" ${draft.구조.length < 2 ? 'disabled' : ''} title="이 줄 빼기">−</button></div>`).join('')}
      <button class="sm" data-b="login.rowadd">+ 구간 추가</button>
      ${blindHtml()}
      <div class="form" style="margin-top:10px">
        ${F('휴식: 몇 레벨마다', '휴식n', 'number', '비어 있음')}${F('휴식 몇 분', '휴식분', 'number', '비어 있음')}
        <label class="wide">기타 정보<textarea data-f="기타" placeholder="예: 리바인 2회 · 얼리버드 칩 +5,000">${esc(draft.기타)}</textarea></label>
      </div>
      ${msgHtml()}
      <div class="row" style="margin-top:12px"><button class="main" data-b="login.save" style="flex:1">저장</button><button data-b="login.cancel">닫기</button></div>
    </div>`;
  }

  const mins = s => +s.slice(0, 2) * 60 + +s.slice(3);
  function moved(d) {
    const at = oneHM(d.레지마감);
    if (!isHM(d._시작) || !isHM(d.시작) || !at || d.시작 === d._시작 || d.레지마감 !== d._마감) return null;
    let n = mins(d.시작) - mins(d._시작); if (n > 720) n -= 1440; if (n < -720) n += 1440;
    const e = (mins(at.padStart(5, '0')) + n + 1440) % 1440, h = Math.floor(Math.abs(n) / 60), m = Math.abs(n) % 60;
    const 새 = String(Math.floor(e / 60)).padStart(2, '0') + ':' + String(e % 60).padStart(2, '0');
    return { n, 앞: at, 때: 새, 마감: d.레지마감.replace(at, 새), 글: [h && h + '시간', m && m + '분'].filter(Boolean).join(' ') };
  }
  const msgHtml = () => !msg ? '' : msg.move ? `<div class="band soft" id="ow_msg" role="alert">시작을 ${msg.move.글} ${msg.move.n > 0 ? '늦추셨습니다' : '당기셨습니다'}. 레지 마감도 ${esc(msg.move.앞)}에서 <b>${msg.move.때}</b>${msg.move.n > 0 ? '으로 늦출까요?' : '으로 당길까요?'}<div class="row" style="margin-top:8px"><button class="main" data-b="login.move" data-v="1">같이 옮기기</button><button data-b="login.move" data-v="0">마감은 그대로</button></div></div>` : msg.bad ? `<div class="band" id="ow_msg">${msg.text}</div>`
    : msg.series ? `<div class="band soft" id="ow_msg" role="alert"><b>${msg.day === OH.TODAY ? '오늘' : md(msg.day)}만 바뀝니다.</b><br>뒤 날짜에 같은 대회가 ${msg.series}개 있습니다. 앞으로 것도 같이 바꿀까요?<div class="row" style="margin-top:8px"><button class="main" data-b="login.save" data-all="0" style="flex:1 1 100%;min-height:48px">${msg.day === OH.TODAY ? '오늘' : '이 날'}만 바꾸기</button><button data-b="login.save" data-all="1" style="flex:1 1 100%;min-height:48px">앞으로 ${msg.series}개도 같이 바꾸기</button></div></div>`
    : msg.ask ? `<div class="band soft" id="ow_msg">${msg.text}<div class="row" style="margin-top:8px"><button class="main" data-b="login.save">맞습니다, 저장</button></div></div>`
    : `<div class="ow-ok" id="ow_msg" role="status">${msg.text}</div>`;
  const when = t => `${md(t.날짜)}(${DOW[dOf(t.날짜).getDay()]}) ${esc(t.시작 || '')}`;
  const btn = (a, id, label, extra) => `<button class="sm" data-b="login.${a}" data-id="${esc(id)}" ${extra || ''}>${label}</button>`;
  const stopHtml = t => stopAsk !== t.id ? '' : `<div class="band soft" style="flex:1 1 100%" role="alert"><b style="overflow-wrap:anywhere">${esc(t.시작 || '')} ‘${esc(t.이름 || '대회')}’ 대회를 취소할까요?</b><br>${t.참가비 ? '참가비 ' + esc(OH.h.feeText(t.참가비)) + '<br>' : ''}손님 일정에서 바로 빠집니다.<div class="row" style="margin-top:8px">${btn('stop', t.id, '네, 취소합니다', 'data-yes="1"')}${btn('no', t.id, '아니요')}</div></div>`;
  const stopWord = day => day === OH.TODAY ? '오늘 취소' : '취소';
  function tourTab() {
    const mine = owns().filter(t => t.펍 === me).sort((a, b) => a.날짜.localeCompare(b.날짜) || OH.h.byTime(a, b));
    const rows = mine.map(t => `<div class="trow own"><div class="n"><span><b>${when(t)}</b> ${esc(t.이름)}</span>
        <span class="sub" style="white-space:normal;word-break:keep-all">${[t.레지마감 && '마감 ' + regTxt(t.레지마감), t.참가비 && OH.h.feeText(t.참가비), t.보장, structText(t)].filter(Boolean).map(esc).join(' · ')}</span></div>
      ${btn('edit', t.id, '고치기')}${t.날짜 < OH.TODAY ? btn('again', t.id, '오늘도 이대로') : btn('copy', t.id, '다음 날도', 'title="같은 내용으로 다음 날 대회 만들기"') + btn('stop', t.id, stopWord(t.날짜))}${btn('del', t.id, delAsk === t.id ? '정말 지움?' : '지우기')}${stopHtml(t)}
      ${delAsk === t.id ? '<div class="st hot" style="flex:1 1 100%">아직 지워지지 않았습니다. ‘정말 지움?’을 한 번 더 눌러야 지워집니다.</div>' : ''}</div>`).join('');

    const shown = OH.D.대회.filter(t => t.펍 === me && t.날짜 >= OH.TODAY);
    const rest = ORIG.filter(t => t.펍 === me && t.날짜 >= OH.TODAY && restOn(me, t.날짜) && !owns().some(o => covers(o, t)));
    const cx = cancels().filter(c => c.펍 === me && c.날짜 >= OH.TODAY);
    const found = shown.concat(rest).map(t => ({ t })).concat(cx.map(c => ({ t: c, c: true }))).sort((a, b) => a.t.날짜.localeCompare(b.t.날짜) || OH.h.byTime(a.t, b.t));
    const foundRows = found.map(({ t, c }) => `<div class="trow own"><div class="n"><span><b>${when(t)}</b> ${esc(t.이름 || '대회')}</span>
        <span class="sub" style="white-space:normal;word-break:keep-all">${c ? '취소함 · 손님 일정에서 빠졌습니다' : restOn(me, t.날짜) ? '쉼 · 손님에게 휴무로 보입니다' : [t.레지마감 && '마감 ' + regTxt(t.레지마감), t.참가비 && OH.h.feeText(t.참가비), t.보장].filter(Boolean).map(esc).join(' · ')}</span></div>
      ${c ? btn('back', t.k, '되살리기') : restOn(me, t.날짜) ? '' : btn('edit', t.id, '고치기') + btn('copy', t.id, '다음 날도') + btn('stop', t.id, stopWord(t.날짜)) + stopHtml(t)}</div>`).join('');

    const near = new Set(), old = ORIG.filter(t => t.펍 === me && t.날짜 < OH.TODAY && t.날짜 >= addDay(OH.TODAY, -7) && !owns().some(o => covers(o, t))).sort((a, b) => b.날짜.localeCompare(a.날짜) || OH.h.byTime(a, b))
      .filter(t => { const k = norm(t.이름) + t.시작; return !near.has(k) && near.add(k); }).slice(0, 4);
    const oldRows = old.map(t => `<div class="trow own"><div class="n"><span><b>${when(t)}</b> ${esc(t.이름 || '대회')}</span><span class="sub">${[t.레지마감 && '마감 ' + regTxt(t.레지마감), t.참가비 && OH.h.feeText(t.참가비), t.보장].filter(Boolean).map(esc).join(' · ')}</span></div>${btn('again', t.id, '오늘도 이대로')}</div>`).join('');
    const off = restOn(me, OH.TODAY);
    const day = off ? `<div class="band">오늘(${md(OH.TODAY)})은 쉼입니다. 손님 화면에 휴무로 보입니다.</div><button data-b="login.unrest" style="width:100%;margin-bottom:8px">오늘 쉼 풀기</button>`
      : restAsk ? `<div class="band soft" role="alert"><b>오늘 쉬시나요?</b><br>${B.toursOf(me, OH.TODAY).length ? `오늘 대회 ${B.toursOf(me, OH.TODAY).length}개가 손님 화면에서 빠지고 휴무로 보입니다.` : '손님에게 휴무로 보입니다.'} 나중에 다시 풀 수 있습니다.<div class="row" style="margin-top:8px">${btn('rest', '', '네, 오늘 쉽니다', 'data-yes="1"')}${btn('no', '', '아니요')}</div></div>`
      : '<button data-b="login.rest" style="width:100%;margin-top:18px">오늘 쉼 (손님에게 휴무로 보이기)</button>';
    return `${draft ? formHtml() : `${off ? day : ''}${(OH.list('ownerTabs') || []).some(x => x.id === 'setup') ? '<button class="main" data-b="login.sub" data-id="setup" style="width:100%;margin-bottom:8px;min-height:56px">포스터 한 장 골라 현황판 세팅 ›</button>' : ''}<button class="main" data-b="login.new" style="width:100%">+ 새 대회 입력</button>${hold ? `<button data-b="login.more" style="width:100%;margin-top:8px">적던 대회 이어서 적기${hold.이름 ? ` · ${esc(hold.이름)}` : ''}</button>` : ''}${msgHtml()}`}
      <h2>내가 넣은 대회 ${mine.length}개</h2>${rows || '<div class="st dim">아직 없습니다. 위 단추로 하나 넣어 보세요.</div>'}
      ${found.length ? `<h2>우리 매장에 올라와 있는 대회</h2>${foundRows}` : ''}
      ${oldRows ? `<h2>최근에 연 대회</h2><div class="note" style="margin:0 0 6px">누르면 내용이 그대로 채워집니다. 보시고 저장만 누르시면 됩니다.</div>${oldRows}` : ''}${off || draft ? '' : day}`;
  }

  function lastOne() {
    if (restOn(me, OH.TODAY)) return null;
    const gone = new Set(cancels().map(c => c.k)), today = B.toursOf(me, OH.TODAY), from = addDay(OH.TODAY, -7);
    return owns().filter(t => t.펍 === me).concat(ORIG.filter(t => t.펍 === me && !gone.has(keyOf(t)) && !owns().some(o => covers(o, t))))
      .filter(t => t.날짜 < OH.TODAY && t.날짜 >= from && !restOn(me, t.날짜) && !today.some(x => norm(x.이름) === norm(t.이름) && x.시작 === t.시작))
      .sort((a, b) => b.날짜.localeCompare(a.날짜) || OH.h.byTime(a, b))[0] || null;
  }
  const againHtml = t => `<button class="ow-again" data-b="login.again" data-id="${esc(t.id)}"><b>${t.날짜 === addDay(OH.TODAY, -1) ? '어제 대회 그대로 열기' : `지난 대회(${md(t.날짜)}) 그대로 열기`}</b><span>${esc(t.시작 || '')} ${esc(t.이름 || '대회')}</span></button>`;
  const guideHtml = () => !can('post') || OH.store.get('사장님_안내끔', false) ? '' : `<div class="ow-guide"><ol><li>대회 올리기</li><li>포스터 만들기</li><li>대회 중에는 엔트리 올리고 내리기</li></ol><button data-b="login.hideguide">다시 안 보기</button></div>`;
  function view() {
    if (!me) {
      const ga = B.pubs.filter(p => p.등급 === '가맹').sort((a, b) => a.이름.localeCompare(b.이름, 'ko'));
      return `<h1>사장님 화면</h1><div class="box" data-form="login"><b>들어가기</b>
        <div class="note">매장을 고르면 바로 들어갑니다. 계정은 제휴 매장에만 드립니다.</div>
        <div class="row" style="margin-top:10px"><select id="lg_pub" style="flex:1;min-width:160px">${ga.map(p => `<option value="${p.id}">${esc(p.이름)}</option>`).join('')}</select>
        <button class="main" data-b="login.in">들어가기</button></div></div>${OH.slot('deskBad', null)}`;
    }
    const more = OH.list('ownerTabs'), first = more.filter(t => t.id === 'desk' && B.toursOf(me, OH.TODAY).length);
    const tabs = can('post') ? first.concat({ id: 'tour', label: '대회 입력', view: tourTab }, more.filter(t => !first.includes(t))) : more.filter(t => t.id === 'desk');
    const cur = tabs.find(t => t.id === sub) || tabs[0];
    sub = cur.id;
    const last = can('post') && !draft && (cur === tabs[0] || sub === 'tour') ? lastOne() : null;
    const head = guideHtml() + (last ? againHtml(last) : ''), low = cur.id === 'desk';
    return `<div class="row" style="flex-wrap:nowrap;margin-bottom:10px"><h1 style="margin:0;flex:1;min-width:0">${esc(B.pubById[me].이름)} <span class="tag ga">${esc(OH.ON('desk') && OH.BLOCKS.desk.roleName ? OH.BLOCKS.desk.roleName() : '사장님')}</span></h1>
      <button class="sm" data-b="login.out" style="flex:none">나가기</button></div>
      ${low ? '' : head}<div class="chips ow-tabs">${tabs.map(t => `<button data-b="login.sub" data-id="${t.id}" class="${t.id === sub ? 'on' : ''}">${t.label}</button>`).join('')}</div>${cur.view(me)}${low ? head : ''}`;
  }
  function act(a, d) {
    if (!['in', 'out', 'sub'].includes(a) && !can('post')) return;
    if (a !== 'del') delAsk = null;
    if (a !== 'stop' || !d.yes) stopAsk = null;
    if (a !== 'rest' || !d.yes) restAsk = false;
    if (a !== 'save') moveOk = false;
    if (a === 'no') return;
    if (a === 'hideguide') { OH.store.set('사장님_안내끔', true); return; }
    if (a === 'more') { if (hold) { draft = hold; hold = null; msg = null; } return; }
    if (a !== 'save') asked = '';
    if (a === 'in') { me = document.getElementById('lg_pub').value; OH.store.set('로그인_펍', me); OH.store.set('사장님_다녀감', true); sub = ''; OH.store.del('로그인_칸'); draft = null; msg = null; }
    else if (a === 'out') { me = null; sub = ''; OH.store.del('로그인_칸'); OH.store.del('로그인_펍'); draft = null; msg = null; }
    else if (a === 'sub') { sub = d.id; OH.store.set('로그인_칸', sub); msg = null; }
    else if (a === 'new') { draft = blank(); msg = null; }
    else if (a === 'cancel') { draft = null; msg = null; }
    else if (a === 'edit' || a === 'copy' || a === 'again') {
      const t = RW(B.tourById(d.id) || ORIG.find(x => x.id === d.id)); if (!t) return;
      sub = 'tour';
      draft = Object.assign(blank(), JSON.parse(JSON.stringify(t)));
      if (!Array.isArray(draft.구조) || !draft.구조.length) draft.구조 = blank().구조;

      draft._참가비 = !draft.바이인원 && !draft.덧말 ? t.참가비 || '' : '';
      if (!draft.프라이즈 && t.보장) draft.프라이즈 = t.보장;
      if (t.조건) { if (!draft.시작칩 && t.조건.칩) draft.시작칩 = t.조건.칩; if (!draft.애드온칩 && t.조건.애드온) draft.애드온칩 = t.조건.애드온; }
      draft._앞 = { 바이인원: draft.바이인원 || money(draft._참가비) || '', 프라이즈: draft.프라이즈 };
      draft._마감 = draft.레지마감; draft._시작 = draft.시작;
      if (t.출처 !== '사장님 입력') { draft.id = null; draft.대신 = [keyOf(t)]; }
      if (a !== 'edit') { draft.id = null; delete draft.대신; delete draft.본날; draft.날짜 = a === 'again' ? OH.TODAY : addDay(t.날짜, 1); }
      if (a === 'again') draft._다시 = true; else delete draft._다시;
      const chip = +draft.시작칩, inBB = +(t.조건 || {}).bb;
      if (!draft.블 && chip > 0 && inBB > 0 && Number.isInteger(chip / inBB)) draft.블 = { 첫: chip / inBB, 표: blindTable(chip / inBB), 확인: false };
      msg = a === 'again' ? { text: '오늘 날짜로 채웠습니다. 맞으면 저장을 눌러 주세요.' } : null; flash = true;
    }
    else if (a === 'del') {
      if (delAsk !== d.id) { delAsk = d.id; msg = null; return; }
      const t = B.tourById(d.id); delAsk = null; if (!t) return;
      const others = owns().filter(o => o.id !== t.id);
      ORIG.filter(x => covers(t, x) && !others.some(o => covers(o, x))).forEach(x => addCancel(Object.assign(cancelRec(x), { 지움: true })));
      B.delTour(t.id); apply(); msg = { text: '지웠습니다. 손님 일정에서도 빠집니다.' }; flash = true;
    }
    else if (a === 'stop') {
      const own = owns().find(t => t.id === d.id), t = own || ORIG.find(x => x.id === d.id); if (!t) return;
      if (!d.yes) { stopAsk = d.id; msg = null; return; }
      stopAsk = null;
      const rec = cancelRec(t);
      if (own) { rec.own = own; rec.대신 = ORIG.filter(x => covers(own, x)).map(keyOf); B.delTour(own.id); }
      addCancel(rec); apply(); draft = null; flash = true;
      msg = { text: `취소했습니다. 손님 일정에서 빠집니다 — ${when(t)} ${esc(t.이름 || '대회')}. 아래 ‘되살리기’로 돌릴 수 있습니다.` };
    }
    else if (a === 'back') {
      const rec = cancels().find(c => c.k === d.id); if (!rec) return;
      OH.store.set('바탕_취소', cancels().filter(c => c.k !== d.id));
      if (rec.own) B.saveTour(rec.own);
      apply(); msg = { text: '되살렸습니다. 손님 일정에 다시 나옵니다.' }; flash = true;
    }
    else if (a === 'rest') {
      if (restOn(me, OH.TODAY)) return;
      if (!d.yes) { restAsk = true; msg = null; return; }
      restAsk = false;
      const own = owns().filter(t => t.펍 === me && t.날짜 === OH.TODAY);
      OH.store.set('바탕_쉼', rests().concat([{ 펍: me, 날짜: OH.TODAY, own }]));
      own.forEach(t => B.delTour(t.id)); apply(); draft = null; flash = true;
      msg = { text: '오늘 쉼으로 바꿨습니다. 오늘 대회는 빠지고 손님에게 휴무로 보입니다.' };
    }
    else if (a === 'unrest') { unrest(me, OH.TODAY); apply(); msg = { text: '쉼을 풀었습니다. 오늘 대회가 다시 나옵니다.' }; flash = true; }
    else if (a === 'unseries') { if (backList) { undo(backList); backList = null; msg = { text: '되돌렸습니다. 고치기 전으로 돌아갔습니다.' }; flash = true; } }
    else if (a === 'rowadd') { const last = draft.구조[draft.구조.length - 1], from = +last.까지 + 1; draft.구조.push(+last.까지 ? { 부터: from, 까지: from + 5, 분: last.분 || '' } : { 부터: '', 까지: '', 분: '' }); }
    else if (a === 'rowdel') { if (draft.구조.length > 1) draft.구조.splice(+d.i, 1); }
    else if (a === 'move') {
      if (!draft) return; const x = moved(draft); if (d.v === '1' && x) draft.레지마감 = x.마감; moveOk = true; act('save', {}); return;
    }
    else if (a === 'save') {
      const c = check(draft);
      if (c.bad.length) { msg = { bad: true, text: '고칠 곳: ' + c.bad.map(esc).join(' · ') }; flash = true; return; }
      const q = odd(draft), sig = q.join('|');
      if (q.length && asked !== sig) { asked = sig; msg = { ask: true, text: q.map(esc).join('<br>') + '<br>틀렸으면 위에서 고쳐 주세요.' }; flash = true; return; }
      const mv = moved(draft);
      if (mv && !moveOk) { msg = { move: mv }; flash = true; return; }
      const was = draft.id && owns().find(o => o.id === draft.id), prev = was ? JSON.parse(JSON.stringify(was)) : null, later = series(prev);
      if (later.length && d.all == null) { msg = { series: later.length, day: prev.날짜 }; flash = true; return; }
      moveOk = false; asked = '';
      const t = Object.assign({}, draft, {
        구조: draft.구조.filter(used),
        id: draft.id || 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), 펍: me, 이름: String(draft.이름).trim(),
        참가비: [+draft.바이인원 ? won(draft.바이인원) + '원' : '', String(draft.덧말).trim()].filter(Boolean).join(' · ') || draft._참가비 || null,
        보장: String(draft.프라이즈).trim() || null, 출처: '사장님 입력', 넣은때: new Date().toISOString(),
      });
      if (draft.구조.some(used) || draft.레지마감 !== draft._마감) delete t.레벨;
      if (t.블) { t.블 = Object.assign({}, t.블); delete t.블.열림; } else delete t.블;
      delete t._앞; delete t._마감; delete t._참가비; delete t._시작; delete t._더; delete t._다시;

      const cond = Object.assign({}, draft.조건);
      if (+draft.시작칩) { if (cond.칩 !== +draft.시작칩) delete cond.bb; cond.칩 = +draft.시작칩; } else { delete cond.칩; delete cond.bb; }
      if (+draft.애드온칩) cond.애드온 = +draft.애드온칩; else delete cond.애드온;
      if (+draft.바이인원 || String(draft.덧말).trim()) { delete cond.첫값; delete cond.첫값1; }
      if (Object.keys(cond).length) t.조건 = cond; else delete t.조건;
      const opened = unrest(me, t.날짜);
      t.본날 = t.날짜;
      t.대신 = [...new Set((t.대신 || []).concat(ORIG.filter(x => covers(t, x)).map(keyOf)))];
      OH.store.set('바탕_취소', cancels().filter(c => !(c.펍 === me && c.날짜 === t.날짜 && norm(c.이름) === norm(t.이름))));
      if (!draft.id) ORIG.filter(x => covers(t, x)).slice(0, 1).forEach(x => Object.values(OH.BLOCKS).forEach(b => { try { if (b.onTourEdit) b.onTourEdit(x, t); } catch (e) { console.error(e); } }));
      const ok = B.saveTour(t);
      apply(); flash = true;
      const more = ok && later.length && d.all === '1' ? spread(prev, t, later) : [];
      backList = ok && later.length ? [{ id: t.id, prev }].concat(more) : null;
      B.all().filter(x => x.id !== t.id && x.펍 === me && x.날짜 === t.날짜 && sameTour(x, t)).forEach(x => c.warn.push(`이 날 ${x.시작 || ''} ‘${x.이름}’이 이미 올라와 있습니다. 같은 대회면 아래 그 줄에서 ‘${stopWord(x.날짜)}’를 눌러 주세요`));
      if (opened) c.warn.push('이 날의 ‘쉼’은 풀었습니다');
      msg = { text: (ok ? `저장됨 — ${md(t.날짜)} ${dow(t.날짜)} ${esc(t.시작)} ${esc(t.이름)}` : '이 기기 저장소가 가득 차 저장하지 못했습니다') + (c.warn.length ? '<br>살펴볼 것: ' + c.warn.map(esc).join(' · ') : '') };
      if (backList) msg.text += `<br>${more.length ? `뒤 날짜 ${more.length}개도 같이 바꿨습니다.` : `${md(t.날짜)}만 바꿨습니다. 뒤 날짜 ${later.length}개는 그대로입니다.`}<br><button class="sm" style="margin-top:8px" data-b="login.unseries">방금 바꾼 것 되돌리기</button>`;
      if (ok) { draft = null; if ((OH.list('ownerTabs') || []).some(x => x.id === 'poster')) { OH.S.posterTour = t.id; msg.text += '<br><button class="sm" style="margin-top:8px" data-b="login.sub" data-id="poster">이 대회 포스터 만들기 ›</button>'; } }
    }
  }

  function nextDay(id) {
    if (!me || !can('post')) return '대회를 만들 권한이 없는 폰입니다.';
    const t = RW(B.tourById(id) || ORIG.find(x => x.id === id)); if (!t) return '대회를 찾지 못했습니다.';
    const day = addDay(t.날짜, 1), label = `${md(day)} ${t.시작 || ''}`;
    if (restOn(me, day)) return `${md(day)}은 쉬는 날로 되어 있어 만들지 않았습니다.`;
    if (B.all().some(x => x.펍 === me && x.날짜 === day && sameTour(x, t))) return `${label} 대회가 이미 있습니다.`;
    const n = Object.assign(JSON.parse(JSON.stringify(t)), { id: 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), 펍: me, 날짜: day, 본날: day, 출처: '사장님 입력', 넣은때: new Date().toISOString() });
    n.대신 = ORIG.filter(x => covers(n, x)).map(keyOf);
    OH.store.set('바탕_취소', cancels().filter(c => !(c.펍 === me && c.날짜 === day && norm(c.이름) === norm(n.이름))));
    const ok = B.saveTour(n); apply();
    return ok ? `만들었습니다 — ${label} ${n.이름 || '대회'}. ‘대회 입력’에서 고칠 수 있습니다.` : '이 기기 저장소가 가득 차 만들지 못했습니다.';
  }

  function keep(pub, src, t) {
    if (me !== pub || !can('post')) return null;
    const same = o => o.펍 === me && o.날짜 === t.날짜 && ((src && o.id === src.id) || (norm(o.이름) === norm(t.이름) && o.시작 === t.시작));
    const own = owns().find(same);
    const n = Object.assign(JSON.parse(JSON.stringify(t)), { id: own ? own.id : 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), 펍: me, 본날: t.날짜, 출처: '사장님 입력', 넣은때: new Date().toISOString() });
    if (!Array.isArray(n.구조)) n.구조 = [];
    n.대신 = [...new Set((own && own.대신 || []).concat(ORIG.filter(x => covers(n, x) || (src && x.날짜 === n.날짜 && keyOf(x) === keyOf(src))).map(keyOf)))];
    const cx = cancels();
    OH.store.set('바탕_취소', cx.filter(c => !(c.펍 === me && c.날짜 === n.날짜 && norm(c.이름) === norm(n.이름))));
    if (!own && src && src.날짜 === n.날짜) Object.values(OH.BLOCKS).forEach(b => { try { if (b.onTourEdit) b.onTourEdit(src, n); } catch (e) { console.error(e); } });
    const prev = own ? JSON.parse(JSON.stringify(own)) : null;
    if (!B.saveTour(n)) { if (prev) B.saveTour(prev); else B.delTour(n.id); return null; }
    apply();
    return { id: n.id, prev };
  }
  function undo(list) {
    (list || []).forEach(r => { if (r.prev) B.saveTour(r.prev); else B.delTour(r.id); });
    apply();
  }

  if (me) OH.store.set('사장님_다녀감', true);
  const beenHere = () => !!OH.store.get('사장님_다녀감', false);

  const series = b => !b || b.날짜 < OH.TODAY ? [] : owns().filter(o => o.펍 === b.펍 && o.id !== b.id && o.날짜 > b.날짜 && norm(o.이름) === norm(b.이름) && (o.시작 || '') === (b.시작 || ''));

  function spread(before, after, list) {
    const copy = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v)), skip = ['id', '펍', '날짜', '본날', '대신', '넣은때', '출처'];
    const bare = v => v == null || (Array.isArray(v) && !v.length) ? '""' : JSON.stringify(v);
    const diff = (a, b) => Object.keys(Object.assign({}, a, b)).filter(k => bare(a[k]) !== bare(b[k]));
    const put = (to, from, k) => { if (from[k] === undefined) delete to[k]; else to[k] = copy(from[k]); };
    const done = list.map(o => {
      const n = copy(o);
      diff(before, after).filter(k => !skip.includes(k)).forEach(k => {
        if (k !== '조건') return put(n, after, k);
        const a = before.조건 || {}, b = after.조건 || {}, c = Object.assign({}, n.조건); diff(a, b).forEach(x => put(c, b, x)); if (Object.keys(c).length) n.조건 = c; else delete n.조건;
      });
      n.대신 = [...new Set((o.대신 || []).concat(ORIG.filter(x => covers(o, x)).map(keyOf)))];
      return B.saveTour(n) ? { id: o.id, prev: copy(o) } : null;
    }).filter(Boolean);
    apply();
    return done;
  }
  function input(el) {
    if (!draft || !el.dataset.f) return;
    const f = el.dataset.f;
    if (f === '블첫') {
      const v = Math.floor(+el.value), old = draft.블;
      if (!(v > 0)) draft.블 = null; else if (!old || old.첫 !== v) draft.블 = { 첫: v, 표: blindTable(v), 확인: false, 열림: old && old.열림 };
      const box = document.getElementById('ow_bl'); if (box) { box.hidden = !draft.블; if (draft.블) { document.getElementById('ow_blrows').innerHTML = blRows(); box.querySelector('[data-f="블확인"]').checked = draft.블.확인; } }
      return;
    }
    if (f === '블확인') { if (draft.블) draft.블.확인 = el.checked; return; }
    if (el.dataset.bl != null) { if (draft.블) draft.블.표[+el.dataset.bl][+f.slice(2)] = Math.max(0, Math.floor(+el.value) || 0); return; }
    if (el.dataset.row != null) { draft.구조[+el.dataset.row][f] = el.value; const r = f === '까지' && draft.블 && document.getElementById('ow_blrows'); if (r) r.innerHTML = blRows(); }
    else draft[el.dataset.f] = el.value;
    if (el.dataset.f === '날짜') { const s = document.getElementById('f_dow'); if (s) s.textContent = dow(el.value); }
  }
  function after() {
    if (!flash) return; flash = false;
    const e = document.getElementById('ow_msg') || document.querySelector('[data-form="login"]'); if (e) e.scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('toggle', e => { if (!draft || !e.target.classList || !e.target.classList.contains('ow-more')) return; if (e.target.classList.contains('ow-blsee')) { if (draft.블) draft.블.열림 = e.target.open; } else draft._더 = e.target.open; }, true);


  document.addEventListener('focusin', e => { const el = e.target; if (!el.matches || !el.matches('[data-form="login"] input[type=number]')) return; const was = el.value; setTimeout(() => { if (document.activeElement === el && el.value === was) el.select(); }, 0); });
  const css = document.createElement('style');
  css.textContent = '.ow-blbox{margin-top:12px}.ow-blbox>label{display:grid;gap:4px;font-size:15px;word-break:keep-all}.ow-blbox>label input{min-height:48px;font-size:17px;width:100%;min-width:0}.ow-bl{display:grid;grid-template-columns:36px repeat(3,minmax(0,1fr));gap:4px;align-items:center;margin-bottom:4px;text-align:center}.ow-bl input{min-width:0;width:100%;min-height:44px;font-size:16px;padding:0 4px;text-align:right}#list .ow-blbox .ow-ck{display:flex;flex-direction:row;align-items:center;gap:10px;min-height:48px;margin-top:8px;font-size:16px;font-weight:700;word-break:keep-all}#list .ow-ck input{width:26px;height:26px;min-height:0;flex:none;accent-color:var(--point)}#list .chips.ow-tabs{flex-wrap:wrap;overflow:visible}@media(max-width:700px){#list .chips.ow-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding-top:0;padding-bottom:4px}#list .chips.ow-tabs button{min-width:0;min-height:44px;padding:2px;font-size:14px;line-height:1.2;white-space:normal;word-break:keep-all}}.ow-ok{border:2px solid var(--ok);border-radius:10px;padding:8px 12px;margin:8px 0;font-size:15px;line-height:1.5}.cx-line{overflow-wrap:anywhere}.ow-more{margin-top:10px}.ow-more summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}.ow-x{margin:4px 0;overflow-wrap:anywhere;white-space:pre-line}.ow-guide{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;padding:6px 8px;margin:0 0 8px}.ow-guide ol{flex:1;min-width:0;margin:0;padding-left:20px;font-size:14px;line-height:1.5;word-break:keep-all}#list .ow-guide button{flex:none;min-height:44px;padding:4px 8px;font-size:14px}#list .ow-again{display:block;width:100%;min-height:52px;margin:0 0 8px;padding:6px 10px;word-break:keep-all;overflow-wrap:anywhere}.ow-again b,.ow-again span{display:block}.ow-again span{font-size:14px;font-weight:400}';
  document.head.appendChild(css);
  apply();
  OH.reg('login', { tab: { id: 'owner', label: '사장님', view, solo: true }, act, input, after, structText,
    nextDay, keep, undo, series, spread, quick: () => beenHere() ? [{ b: 'quick.tab', id: 'owner', label: '우리 매장' }] : [],
    slots: { pubMark: p => goneToday(p.id).length ? '<span class="tag off">오늘 취소 있음</span>' : '', cardExtra: p => goneHtml(p.id), pubDetail: p => goneHtml(p.id) + ownDetail(p), popLine: ownHtml, todayMine: () => goneHtml(null, true) },
    enter(pid) { if (!B.pubById[pid]) return; me = pid; OH.store.set('로그인_펍', me); OH.store.set('사장님_다녀감', true); sub = 'desk'; draft = null; msg = null; },
    snap: () => OH.S.tab === 'owner' && me ? { s: sub, d: !!draft } : '',
    restore(v) { if (!v || !me) return; sub = v.s; msg = null; if (draft && !v.d) { hold = draft; draft = null; } else if (!draft && v.d && hold) { draft = hold; hold = null; } },
    resting: pid => !!restOn(pid, OH.TODAY),
    who: () => me && B.pubById[me] ? B.pubById[me].이름 : '',
    test: { who: () => me, moved, check, apply, money, odd } });
})();


