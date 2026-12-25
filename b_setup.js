




/*개발>*/
(function () {
  "use strict";
  const OH = window.OH; if (!OH || !OH.DEV) return;
  const { esc, md, DOW, dOf, addDay, won } = OH.h, B = OH.base;
  const KEY = '매장_현황판', PICS = '매장_그림', NOW = '매장_세팅중';


  const pics = () => OH.store.obj(PICS);
  const picId = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'mg_' + (h >>> 0).toString(36) + 'x' + s.length.toString(36); };
  const picOf = t => t && ((t.그림 && pics()[t.그림]) || t.사진) || '';

  function cleanPics(keep) {
    let used = String(keep || '');
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.endsWith(PICS)) used += localStorage.getItem(k); } } catch (e) { return; }
    const a = pics(); let n = 0; Object.keys(a).forEach(id => { if (!used.includes(id)) { delete a[id]; n++; } }); if (n) OH.store.set(PICS, a);
  }
  function putPic(data) {
    const id = picId(data), a = pics(); if (a[id]) return id;
    a[id] = data; if (OH.store.set(PICS, a) !== false) return id;
    cleanPics(JSON.stringify([pic, src, undo])); const b = pics(); b[id] = data; return OH.store.set(PICS, b) !== false ? id : '';
  }

  function moveOld() {
    const by = new Map(); B.all().forEach(t => { if (t.출처 === '사장님 입력' && /^data:image\//.test(t.사진 || '')) by.set(t.사진, (by.get(t.사진) || []).concat(t)); });
    by.forEach((list, data) => {
      const id = picId(data), ok = () => { const a = pics(); if (a[id]) return true; a[id] = data; return OH.store.set(PICS, a) !== false; };
      const first = ok();
      if (!first && list.length < 2) return;
      const was = list.map(t => clone(t)); list.forEach(t => { const n = clone(t); n.그림 = id; delete n.사진; B.saveTour(n); });
      if (!first && !ok()) was.forEach(t => B.saveTour(t));
    });
  }
  const MODES = {
    auto: ['자동', '저절로: 시작, 레벨, 휴식, 레지 마감이 알아서 넘어감', '누를 것: 바인 받은 수(켜 두면 리엔트리·애드온도). 방에 올릴 때만 ‘올리기’. 남은 사람은 안 나옵니다'],
    semi: ['반자동', '저절로: 시작, 레벨, 휴식, 레지 마감이 알아서 넘어감', '누를 것: 바인 받은 수, 넘어갈 때마다 ‘확인’, 남은 사람을 켜면 탈락'],
    hand: ['손으로', '저절로: 지금 레벨의 남은 시간만 셈', '누를 것: ‘대회 시작’, ‘다음으로’, ‘레지 마감’, 바인, 탈락까지 직접'],
  };
  const USES = [['리', '리엔트리'], ['애', '애드온'], ['얼', '얼리칩'], ['할', '얼리 할인'], ['남', '남은 사람'], ['상', '상금표']];

  const FIELDS = [['이름', '대회 이름', 'text', '예: 수요 딥스택'], ['시작', '시작 시각', 'time', ''], ['레지', '레지 마감', 'text', '예: 22:10 또는 12레벨'], ['참가비', '참가비', 'text', '예: 100,000'],
    ['GTD', 'GTD', 'text', '예: 1000GTD'], ['칩', '시작 칩', 'num', '예: 50000'], ['분', '한 레벨 몇 분', 'num', '예: 20'], ['뒤분', '뒤에 바뀌는 분', 'num', '안 바뀌면 비움'], ['바뀜', '몇 레벨부터 바뀜', 'num', '안 바뀌면 비움'],
    ['리', '리엔트리 칩', 'text', '예: 70,000'], ['애', '애드온 칩', 'num', '예: 100000'], ['얼', '얼리칩', 'text', '예: 2레벨 전 +10,000'], ['할', '얼리 할인', 'text', '예: 1레벨 전 1만 할인'], ['상', '등수별 상금', 'text', '예: 300만 / 150만 / 100만']];
  const CELL = { 분: '분', 뒤분: '분', 바뀜: '분' };
  let was0 = null, pid = null, src = null, f = null, base = null, pic = '', view = 'pick', said = '', undo = [], dows = [], lit = '', own = { on: {} };

  const clone = o => JSON.parse(JSON.stringify(o));
  const lg = () => OH.ON('login') && OH.BLOCKS.login;
  const all = () => OH.store.obj(KEY);
  const shop = () => { const c = all()[pid] || {}; return { mode: MODES[c.mode] ? c.mode : '', on: c.on || {}, p: c.p || {}, 손때: c.손때 }; };
  const pkey = t => String(t.이름 || '').replace(/\s/g, '') + '|' + (t.시작 || '');
  const load1 = t => { const r = shop().p[pkey(t)] || {}; return { mode: r.mode, on: Object.assign({}, r.on), 손때: r.손때 }; };
  const desk = () => OH.ON('desk') && OH.BLOCKS.desk;
  const conf = () => { const d = desk(), u = shop(); return { mode: MODES[own.mode] ? own.mode : u.mode || (d && d.modeOf && MODES[d.modeOf(pid)] ? d.modeOf(pid) : 'semi'), on: Object.assign({}, u.on, own.on) }; };
  const isOn = k => { const v = conf().on[k]; if (v != null) return !!v; return k === '리' ? true : k === '남' || k === '상' ? true : !!(f && f[k]); };
  const HM = /^\d{1,2}:\d\d$/;
  const nums = s => (String(s || '').match(/\d[\d,]*/g) || []).map(x => +x.replace(/,/g, '')).filter(x => x > 0);


  function read(t) {
    const c = t.조건 || {}, v = t.레벨 || {}, lines = [].concat(c.혜택 || []);

    const soon = x => /얼리|EARLY|사전\s*예약|예약 혜택|레벨|랩|\dLV|LV\s*\.?\s*\d|브레이크 종료 전|선착순/i.test(x), 할 = lines.filter(x => soon(x) && /할인|무료|\d\s*[ET]\s*할인/.test(x)), 얼 = lines.filter(x => soon(x) && /칩|chip/i.test(x));
    const [a, b] = Array.isArray(v.분) ? v.분 : [], two = a && b && a !== b;
    return { 이름: t.이름 || '', 시작: t.시작 || '', 레지: t.레지마감 || '', 참가비: t.참가비 || '', GTD: t.보장 || '', 칩: c.칩 ? String(c.칩) : '', 분: a ? String(a) : '', 뒤분: two ? String(b) : '', 바뀜: two && v.바뀜 ? String(v.바뀜) : '',
      리: [].concat(c.재칩 || []).filter(Boolean).map(x => won(x)).join(' / '), 애: c.애드온 ? String(c.애드온) : '', 얼: 얼.join(' / '), 할: 할.join(' / '), 상: t.상금 || '' };
  }

  function build(day) {
    const t = src ? clone(src) : { 구조: [] }, c = Object.assign({}, t.조건), was = src ? read(src) : {}, ch = k => (f[k] || '') !== (was[k] || '');
    t.날짜 = day; t.이름 = f.이름.trim(); t.시작 = f.시작;
    if (ch('레지')) t.레지마감 = f.레지.trim() || null;
    if (ch('참가비')) { t.참가비 = f.참가비.trim() || null; delete t.바이인원; delete t.덧말; delete c.첫값; delete c.첫값1; }
    if (ch('GTD')) { t.보장 = f.GTD.trim() || null; delete t.프라이즈; if (!ch('상')) delete t.상금; }
    if (ch('상')) { if (f.상.trim()) t.상금 = f.상.trim(); else delete t.상금; }
    if (ch('칩')) { delete c.bb; delete c.bb셈; delete t.블; if (+f.칩) c.칩 = +f.칩; else delete c.칩; t.시작칩 = f.칩; }
    if (ch('리')) { const r = nums(f.리); if (r.length) c.재칩 = r; else delete c.재칩; }
    if (!isOn('리')) delete c.재칩;
    if (ch('애')) { if (+f.애) c.애드온 = +f.애; else delete c.애드온; t.애드온칩 = f.애; }
    if (ch('얼') || ch('할')) { const old = [].concat((src && src.조건 || {}).혜택 || []), mine = [was.얼, was.할].join(' / '); c.혜택 = [...new Set(old.filter(x => !mine.includes(x)).concat([f.얼, f.할].filter(x => x.trim())))]; if (!c.혜택.length) delete c.혜택; }
    if (ch('분') || ch('뒤분') || ch('바뀜')) {
      if (+f.분) { const v = Object.assign({}, t.레벨); v.분 = [+f.분, +f.뒤분 || +f.분]; if (+f.뒤분 && +f.바뀜) v.바뀜 = +f.바뀜; else delete v.바뀜; delete v.표; delete v.마감; t.레벨 = v; } else delete t.레벨;
    }
    if (t.레벨 && (ch('레지') || ch('시작') || (!src && f.레지))) {
      const v = Object.assign({}, t.레벨), at = /(\d{1,2}):(\d\d)/.exec(f.레지), lv = /(\d+)\s*(?:레벨|LV)/i.exec(f.레지), s = /(\d{1,2}):(\d\d)/.exec(f.시작);
      if (ch('레지') || !src) { delete v.마감; delete v.레지; if (lv) v.레지 = +lv[1]; }
      if (at && s) v.마감 = (+at[1] * 60 + +at[2] - (+s[1] * 60 + +s[2]) + 1440) % 1440;
      t.레벨 = v;
    }
    if (Object.keys(c).length) t.조건 = c; else delete t.조건;
    if (pic) { t.그림 = pic; delete t.사진; delete t.사진더; }
    else if (/^data:image\//.test(t.사진 || '')) { const id = putPic(t.사진); if (id) { t.그림 = id; delete t.사진; } }
    return t;
  }


  function push() {
    if (!f || !f.이름.trim()) return;
    const early = nums((String(f.얼).match(/\+\s*[\d,]+/g) || []).join(' '));
    const a = all(), u = a[pid] || (a[pid] = {}), key = pkey({ 이름: f.이름.trim(), 시작: f.시작 });
    u.p = Object.assign({}, u.p, { [key]: { mode: own.mode, on: own.on, 손때: own.손때, auto: { 애: !!f.애, 얼: !!f.얼, 할: !!f.할 }, 애칩: +f.애 || '', 얼칩: early.length === 1 ? early[0] : '', 얼글: String(f.얼).trim(), 할글: String(f.할).trim() } });
    OH.store.set(KEY, a);
  }
  function asDefault() {
    const a = all(), u = a[pid] || (a[pid] = {}), m = conf().mode, on = Object.assign({}, u.on, own.on, { 리: isOn('리'), 남: isOn('남'), 상: isOn('상') });
    if (m === 'hand' && u.mode !== 'hand') u.손때 = Date.now();
    u.mode = m; u.on = on; OH.store.set(KEY, a);
  }

  function remember() {
    if (!pid) return; const a = OH.store.obj(NOW);
    if (!f) delete a[pid]; else a[pid] = { src, f, base, pic, view, dows, own };
    OH.store.set(NOW, a);
  }
  function recall() {
    const r = OH.store.obj(NOW)[pid]; if (!r || !r.f || !r.base) return;
    src = r.src || null; pic = r.pic || ''; view = ['main', 'edit', 'diff'].includes(r.view) ? r.view : 'main'; dows = Array.isArray(r.dows) ? r.dows : []; own = Object.assign({ on: {} }, r.own);
    f = {}; base = {}; FIELDS.forEach(([k]) => { f[k] = String(r.f[k] || ''); base[k] = String(r.base[k] || ''); });
  }


  const mmss = m => (+m ? String(+m).padStart(2, '0') + ':00' : '--:--');
  function cells() {
    const mode = conf().mode, c = (src && src.조건) || {}, chip = +f.칩 ? won(+f.칩) + (c.bb && +f.칩 === c.칩 ? ` (${c.bb}BB)` : '') : '';
    const out = [['시작', '시작', f.시작], ['레지', '레지 마감', f.레지 ? OH.h.lvText(f.레지) : ''], ['참가비', '참가비', f.참가비 ? OH.h.feeText(f.참가비) : ''], ['GTD', 'GTD', f.GTD], ['칩', '시작 칩', chip],
      ['분', '레벨 시간', f.분 ? f.분 + '분' + (f.뒤분 ? ` → ${f.바뀜 || '?'}레벨부터 ${f.뒤분}분` : '') : '']];
    if (isOn('리')) out.push(['리', '리엔트리 칩', f.리]);
    if (isOn('애')) out.push(['애', '애드온 칩', +f.애 ? won(+f.애) : '']);
    if (conf().on.얼 !== false) out.push(['얼', '얼리칩', f.얼]);
    if (conf().on.할 !== false) out.push(['할', '얼리 할인', f.할]);
    if (isOn('남') && mode !== 'auto') out.push(['남', '남은 사람', '대회 중에 셈']);
    if (isOn('상')) out.push(['상', '상금', prizeText()]);
    return out;
  }
  const NEED = ['상', '얼', '할'];

  function prizeData() { const d = desk(); if (!src || !d || !d.prizeOf || f.GTD !== (src.보장 || '')) return []; try { return d.prizeOf(Object.assign(clone(src), { 상금: '' })); } catch (e) { return []; } }
  function prizeText() {
    const list = f.상 ? String(f.상).split(/[\/\n]+/).map((x, i) => [(i + 1) + '등', x.trim()]).filter(x => x[1]) : prizeData();
    return list.slice(0, 4).map(x => x[0] + ' ' + x[1]).join(' · ') + (list.length > 4 ? ` 외 ${list.length - 4}칸` : '');
  }
  function board(small) {
    const mode = conf().mode, cell = (k, n, v) => { const need = !v && NEED.includes(k), tag = small ? 'button type="button" data-b="setup.cell"' : need ? 'button type="button" data-b="setup.fix"' : 'div';
      return `<${tag} class="su-c${lit === k ? ' lit' : ''}${need ? ' need' : ''}${String(v || '').length > 14 ? ' wide' : ''}" data-cell="${k}" data-k="${k}"><i>${n}</i><b>${v ? esc(v) : need ? `<em>비어 있음</em>${small ? '' : '<u>눌러서 적기</u>'}` : '<em>빈 칸</em>'}</b></${tag.split(' ')[0]}>`; };
    return `<div class="su-tv${small ? ' small' : ''}"><div class="su-h"><span>${esc(B.pubById[pid].이름)}</span><${small ? 'button type="button" data-b="setup.cell"' : 'div'} class="su-n${lit === '이름' ? ' lit' : ''}" data-cell="이름" data-k="이름">${esc(f.이름 || '대회 이름 빈 칸')}</${small ? 'button' : 'div'}></div>
      ${small ? '' : `<div class="su-clock"><span>LEVEL 1 · 남은 시간</span><strong>${mmss(f.분)}</strong><small>${mode === 'hand' ? '‘대회 시작’을 눌러야 갑니다' : f.시작 ? esc(f.시작) + '에 저절로 시작' : '시작 시각 빈 칸'}</small></div>`}
      <div class="su-g">${cells().map(x => cell(...x)).join('')}</div></div>`;
  }


  const btn = (a, label, cls, extra) => `<button type="button" class="${cls || ''}" data-b="setup.${a}" ${extra || ''}>${label}</button>`;
  function posters() {
    const seen = new Set(), past = t => t.날짜 < OH.TODAY ? 1 : 0;
    return B.all().filter(t => t.펍 === pid && picOf(t)).sort((a, b) => past(a) - past(b) || (past(a) ? b.날짜.localeCompare(a.날짜) : a.날짜.localeCompare(b.날짜)) || OH.h.byTime(a, b)).filter(t => { const k = String(t.이름).replace(/\s/g, '') + t.시작; return !seen.has(k) && seen.add(k); }).slice(0, 8);
  }
  function pickView() {
    const list = posters();
    return `<h2>1. 포스터를 한 장 고르세요</h2>
      <div data-form="setup"><label class="su-file">새 포스터 그림 올리기<input type="file" accept="image/*" data-f="그림"></label></div>
      <p class="note">새 그림의 글자는 아직 저절로 못 읽습니다. 올리신 뒤 칸에 직접 적어 주세요. 그림은 이 폰에만 남습니다.</p>
      ${list.length ? `<p class="su-s">아래 포스터는 미리 읽어 둔 것이라 누르면 칸이 채워집니다.</p><div class="su-pick">${list.map(t => `<button type="button" data-b="setup.pick" data-id="${esc(t.id)}"><img src="${esc(picOf(t))}" alt="" onerror="this.outerHTML='<em>그림 없음</em>'"><b>${esc(md(t.날짜))} ${esc(t.시작 || '')}</b><span>${esc(t.이름 || '대회')}</span></button>`).join('')}</div>`
        : '<div class="st dim">이 매장의 읽어 둔 포스터가 아직 없습니다.</div>'}
      ${said ? `<p class="su-ok" role="status">${said}</p>` : ''}`;
  }
  const saidHtml = () => said ? `<div class="su-ok" role="status">${said}${undo.length && f && OH.ON('desk') && B.toursOf(pid, OH.TODAY).some(t => t.이름 === f.이름 && t.시작 === f.시작) ? btn('desk', '대회 중 화면 열기 ›', 'su-big main') : ''}${undo.length ? btn('undo', '방금 저장 되돌리기', 'su-big') : ''}</div>` : '';
  function mainView() {
    const mode = conf().mode, today = OH.TODAY, tm = addDay(today, 1), img = (pic && pics()[pic]) || picOf(src);
    return `${btn('other', '‹ 다른 포스터 고르기', 'sm')}
      ${img ? `<details class="su-img"${src ? '' : ' open'}><summary>고른 포스터 보기</summary><img src="${esc(img)}" alt="고른 포스터"></details>` : ''}
      ${!src ? '<div class="band soft">새 그림은 저절로 못 읽었습니다. ‘칸 적기 · 고치기’를 눌러 적어 주세요.</div>' : ''}
      <h2>현황판이 이렇게 나갑니다</h2>${board()}
      ${btn('edit', src ? '틀린 곳 고치기' : '칸 적기 · 고치기', 'su-big' + (src ? '' : ' main'))}
      <h2>2. 어떻게 돌릴까요</h2><p class="su-s">여기서 고른 것은 <b>이 포스터에만</b> 남습니다.</p><div class="su-mode">${Object.keys(MODES).map(k => `<button type="button" data-b="setup.mode" data-v="${k}" class="${k === mode ? 'on' : ''}" aria-pressed="${k === mode}"><b>${MODES[k][0]}${k === 'semi' ? ' (처음 값)' : ''}</b><span>${MODES[k][1]}</span><span>${MODES[k][2]}</span></button>`).join('')}</div>
      <h2>3. 쓰는 것만 켜 두세요</h2><div class="su-use">${USES.map(([k, n]) => `<button type="button" data-b="setup.use" data-k="${k}" class="${isOn(k) ? 'on' : ''}" aria-pressed="${isOn(k)}"><b>${n}</b><span>${isOn(k) ? '씀' : (k === '얼' || k === '할') && conf().on[k] == null ? '안 적음' : '안 씀'}</span></button>`).join('')}</div>
      ${btn('default', '이렇게 고른 것을 매장 기본값으로', 'su-big')}<p class="su-s">따로 고른 적 없는 포스터는 매장 기본값을 따릅니다.</p>
      <h2>4. 이 포스터 언제 쓸까요</h2>
      ${saidHtml()}
      ${btn('day', `오늘도 이 포스터 · ${md(today)}(${DOW[dOf(today).getDay()]})`, 'su-big main', `data-d="${today}"`)}
      ${btn('day', `내일도 이 포스터 · ${md(tm)}(${DOW[dOf(tm).getDay()]})`, 'su-big', `data-d="${tm}"`)}
      <div class="box"><b>요일마다 이 포스터</b><p class="su-s">요일을 누르면 앞으로 4주에 넣습니다. 휴무일은 건너뜁니다.</p><div class="su-dow">${[1, 2, 3, 4, 5, 6, 0].map(n => btn('dow', DOW[n], dows.includes(n) ? 'on' : '', `data-n="${n}" aria-pressed="${dows.includes(n)}"`)).join('')}</div>
      ${btn('weekly', dows.length ? `${[1, 2, 3, 4, 5, 6, 0].filter(n => dows.includes(n)).map(n => DOW[n]).join('·')}요일마다 넣기` : '요일을 먼저 누르세요', 'su-big', dows.length ? '' : 'disabled')}</div>
      ${OH.ON('desk') ? btn('desk', '대회 중 화면 열기 ›', 'su-big') : ''}`;
  }
  const editView = () => `<div class="su-stick">${board(true)}</div>${!src && pic ? '<p class="su-ok">새 그림은 저절로 못 읽습니다. <b>대회 이름</b>과 <b>시작 시각</b>만 적어도 됩니다. 다 적고 맨 아래 ‘다 적었습니다 · 확인’.</p>' : ''}<p class="su-s">칸을 누르면 위에서 그 자리에 불이 들어옵니다.</p>
    <div class="su-form" data-form="setup">${FIELDS.map(([k, n, type, ph]) => `<label>${n}<input data-f="${k}" type="${type === 'num' ? 'number' : type}" ${type === 'num' ? 'inputmode="numeric" min="0"' : ''} placeholder="${k === '상' && !f.상 && prizeData().length ? esc('자료에 있음: ' + prizeText()) : ph}" value="${esc(f[k])}"></label>`).join('')}</div>
    ${said ? `<p class="su-ok" role="alert">${said}</p>` : ''}${btn('review', !src && pic ? '다 적었습니다 · 확인' : '바뀐 것 보고 저장', 'su-big main')}${btn('cancel', '고치지 않고 돌아가기', 'su-big')}`;
  const changed = () => FIELDS.filter(([k]) => (f[k] || '') !== (base[k] || ''));
  const laterOnes = () => { const l = lg(); return l && l.series && src ? l.series(Object.assign(clone(src), { 펍: pid, 날짜: dayOfSave() })) : []; };
  function diffView() {
    const list = changed(), day = dayOfSave(), more = laterOnes().length, one = day === OH.TODAY ? '오늘' : md(day);
    return `<h2>이렇게 바뀝니다</h2><div class="su-diff">${list.map(([k, n]) => `<div><i>${n}</i><s>${esc(base[k] || '빈 칸')}</s><span>→</span><b>${esc(f[k] || '빈 칸')}</b></div>`).join('')}</div>
      ${more ? `<p class="su-ok"><b>${one}만 바뀝니다.</b><br>뒤 날짜에 같은 대회가 ${more}개 있습니다. 앞으로 것도 같이 바꿀까요?</p>${btn('save', `${one}만 바꾸기`, 'su-big main')}${btn('save', `앞으로 ${more}개도 같이 바꾸기`, 'su-big', 'data-all="1"')}`
        : `<p class="su-s">저장하면 ${md(day)}(${DOW[dOf(day).getDay()]}) 대회에 들어갑니다.</p>${!src && day === OH.TODAY && OH.ON('desk') ? btn('save', '이대로 오늘 대회 열기', 'su-big main', 'data-go="1"') : btn('save', '이대로 저장', 'su-big main')}`}${btn('edit', '더 고치기', 'su-big')}`;
  }
  const dayOfSave = () => src && src.날짜 >= OH.TODAY ? src.날짜 : OH.TODAY;

  function html(me) {
    if (pid !== me) { pid = me; src = f = base = null; pic = ''; view = 'pick'; said = ''; undo = []; dows = []; own = { on: {} }; recall(); }
    if (view === 'diff' && f && !changed().length) view = 'main';
    return `<div class="su">${view === 'pick' || !f ? pickView() : view === 'edit' ? editView() : view === 'diff' ? diffView() : mainView()}</div>`;
  }


  function put(day, batch) {
    const l = lg(); if (!l || !l.keep) return false;
    if (!batch.length) was0 = { src: src && clone(src), f: Object.assign({}, f), base: Object.assign({}, base), pic };
    const r = l.keep(pid, src, build(day)); if (!r) return false;
    batch.push(r); return true;
  }
  function ready() {
    if (f.이름.trim() && f.시작) return true;
    said = '대회 이름과 시작 시각을 먼저 적어 주세요.'; view = 'edit'; return false;
  }
  function after1(batch) {
    const t = batch.length && B.tourById(batch[0].id); if (!t) return;
    const re = isOn('리') ? '' : f.리;
    src = clone(t); pic = ''; f = read(src); if (re) f.리 = re; base = Object.assign({}, f);
  }
  const top = () => setTimeout(() => { const s = document.querySelector('.su'); if (s) s.scrollIntoView({ block: 'start' }); }, 0);
  const toSaid = () => setTimeout(() => { const s = document.querySelector('.su .su-ok'); if (s) s.scrollIntoView({ block: 'center' }); }, 0);

  function act(a, d) { const r = act1(a, d); remember(); return r; }
  function act1(a, d) {
    if (a === 'pick') { const t = OH.h.raw(B.tourById(d.id)); if (!t) return; src = clone(t); pic = ''; f = read(src); base = Object.assign({}, f); own = load1(src); view = 'main'; said = ''; undo = []; lit = ''; top(); }
    else if (a === 'other') { view = 'pick'; src = f = base = null; pic = ''; said = ''; undo = []; top(); }
    else if (a === 'mode') { if (d.v === 'hand' && conf().mode !== 'hand') own.손때 = Date.now(); own.mode = d.v; said = ''; push(); }
    else if (a === 'use') { own.on = Object.assign({}, own.on, { [d.k]: !isOn(d.k) }); said = ''; push(); }
    else if (a === 'default') { asDefault(); said = '매장 기본값으로 정했습니다. 따로 고른 적 없는 포스터에 적용됩니다.'; toSaid(); }
    else if (a === 'fix') { view = 'edit'; said = ''; lit = d.k; setTimeout(() => { const e = document.querySelector(`.su-form [data-f="${d.k}"]`); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' }); } }, 0); }
    else if (a === 'edit') { view = 'edit'; said = ''; lit = ''; top(); }
    else if (a === 'cancel') { f = Object.assign({}, base); view = 'main'; lit = ''; said = ''; top(); }
    else if (a === 'cell') { const e = document.querySelector(`.su-form [data-f="${d.k}"]`); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' }); } return false; }
    else if (a === 'review') { if (!ready()) return; if (!changed().length) { said = '바뀐 칸이 없습니다.'; return; } said = ''; view = 'diff'; top(); }
    else if (a === 'save') {
      const n = changed().length, batch = [], day = dayOfSave(), later = laterOnes(), old = src && clone(src);
      if (put(day, batch)) {
        const now = B.tourById(batch[0].id), more = d.all && later.length && now ? lg().spread(batch[0].prev || old, now, later) : [];
        batch.push(...more); push(); undo = batch; after1(batch);
        said = `저장했습니다. ${md(day)} 대회 · 바뀐 칸 ${n}개` + (more.length ? ` · 뒤 날짜 ${more.length}개도 같이` : later.length ? ` · 뒤 날짜 ${later.length}개는 그대로` : '');
        if (d.go) { toSaid(); return act1('desk', {}); }
      } else said = '저장하지 못했습니다.';
      view = 'main'; lit = ''; toSaid();
    }
    else if (a === 'day') {
      if (!ready()) return;
      const batch = [], day = d.d;
      if (B.closedOn(pid, day)) said = `${md(day)}은 쉬는 날로 되어 있어 넣지 않았습니다.`;
      else if (put(day, batch)) { push(); undo = batch; said = `넣었습니다. ${md(day)}(${DOW[dOf(day).getDay()]}) ${esc(f.시작)} ${esc(f.이름)}`; after1(batch); }
      else said = '저장하지 못했습니다.';
      toSaid();
    }
    else if (a === 'dow') { const n = +d.n; dows = dows.includes(n) ? dows.filter(x => x !== n) : dows.concat(n); }
    else if (a === 'weekly') {
      if (!dows.length || !ready()) return;
      const batch = [], skip = [], from = src, keepPic = pic; let fail = 0;
      for (let i = 0; i < 28; i++) {
        const day = addDay(OH.TODAY, i); if (!dows.includes(dOf(day).getDay())) continue;
        if (B.closedOn(pid, day)) { skip.push(md(day)); continue; }
        src = from; pic = keepPic; if (!put(day, batch)) fail++;
      }
      push(); undo = batch; after1(batch);
      said = `4주 동안 ${batch.length}일에 넣었습니다.${skip.length ? ` 쉬는 날이라 건너뜀: ${skip.join(', ')}` : ''}${fail ? ` 저장 공간이 모자라 ${fail}일은 못 넣었습니다.` : ''}`; toSaid();
    }
    else if (a === 'undo') {
      const l = lg(); if (l && l.undo) l.undo(undo);
      const n = undo.filter(r => !r.prev).length, m = undo.length - n; undo = []; said = `되돌렸습니다.${n ? ` 방금 넣은 ${n}개가 빠졌습니다.` : ''}${m ? ` 고친 ${m}개는 고치기 전으로 돌아갔습니다.` : ''}`;
      if (was0) { src = was0.src; pic = was0.pic; f = src ? read(src) : was0.f; base = src ? Object.assign({}, f) : was0.base; was0 = null; }
      else { view = 'pick'; src = f = base = null; }
      toSaid();
    }
    else if (a === 'desk') { const day = B.toursOf(pid, OH.TODAY).find(t => t.이름 === f.이름 && t.시작 === f.시작), d0 = OH.BLOCKS.desk; if (day && d0 && d0.choose) d0.choose(pid, day.id); if (lg()) setTimeout(() => { const b = document.querySelector('[data-b="login.sub"][data-id="desk"]'); if (b) b.click(); }, 0); return false; }
  }


  function input(el, e) {
    if (el.type === 'file') {
      if (e.type !== 'change' || !el.files[0]) return;
      const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => {
        const s = Math.min(1, 720 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        const id = putPic(cv.toDataURL('image/jpeg', .78)); if (!id) { said = '이 폰의 저장 공간이 모자라 그림을 담지 못했습니다.'; OH.render(); return; }
        pic = id; src = null; f = {}; FIELDS.forEach(([k]) => { f[k] = ''; }); base = Object.assign({}, f); own = { on: {} }; view = 'edit'; lit = ''; said = ''; undo = []; remember(); OH.render(); top();
      }; im.onerror = () => { said = '그림을 열지 못했습니다. 다른 그림을 골라 주세요.'; OH.render(); }; im.src = r.result; };
      r.readAsDataURL(el.files[0]); return;
    }
    const k = el.dataset.f; if (!f || !k) return;
    f[k] = el.value; lit = CELL[k] || k; remember();
    const s = document.querySelector('.su-stick'); if (s) s.innerHTML = board(true);
  }
  document.addEventListener('focusin', e => {
    const el = e.target; if (!el.matches || !el.matches('.su-form input')) return;
    lit = CELL[el.dataset.f] || el.dataset.f;
    document.querySelectorAll('.su-stick [data-cell]').forEach(x => x.classList.toggle('lit', x.dataset.cell === lit));
    const c = document.querySelector('.su-stick [data-cell="' + lit + '"]'), g = c && c.closest('.su-g'); if (g) g.scrollTop = c.offsetTop - g.offsetTop - 4;
  });


  const vv = window.visualViewport, short = () => document.documentElement.classList.toggle('su-short', (vv ? vv.height : innerHeight) < 620);
  (vv || window).addEventListener('resize', short); short();
  const css = document.createElement('style');
  css.textContent = `.su h2{margin:18px 0 8px}.su-s,.su p.su-s{font-size:15px;line-height:1.5;margin:6px 0;word-break:keep-all}.su button{min-height:48px;word-break:keep-all}
    .su .su-big{display:block;width:100%;margin-top:8px;min-height:54px;font-size:17px}
    .su-file{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px;border:2px dashed var(--point);font-size:18px;font-weight:800;text-align:center;cursor:pointer}.su-file input{max-width:100%;min-height:44px;font-size:14px}
    .su-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.su .su-pick button{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:4px;padding:6px;text-align:left;min-width:0}.su-pick img{width:100%;aspect-ratio:4/5;object-fit:cover}.su-pick em{display:flex;align-items:center;justify-content:center;aspect-ratio:4/5;font-style:normal;color:var(--dim)}.su-pick span{font-size:14px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.3}
    .su-img summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.su-img img{width:100%;max-width:420px;display:block}
    .su-tv{background:#101217;color:#fff;border-radius:10px;padding:10px;min-width:0}.su-h{text-align:center}.su-h>span{display:block;font-size:13px;opacity:.75}.su .su-n{display:block;width:100%;min-height:0;background:none;border:2px solid transparent;color:#ffd23f;font-size:19px;font-weight:800;padding:4px;overflow-wrap:anywhere}
    .su-clock{text-align:center;padding:6px 0 10px}.su-clock span,.su-clock small{display:block;font-size:14px;opacity:.8}.su-clock strong{font-size:56px;line-height:1.1;font-variant-numeric:tabular-nums}
    .su-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.su .su-c{display:block;min-width:0;background:#1d212b;color:#fff;border:2px solid transparent;border-radius:6px;padding:6px 8px;text-align:left;overflow-wrap:anywhere}.su-c.wide{grid-column:1/-1}.su-c i{display:block;font-style:normal;font-size:12px;opacity:.7}.su-c b{font-size:15px}.su-c em{font-style:normal;opacity:.45}.su .su-c.need{border:2px dashed #ffd23f;cursor:pointer}.su .su-c.need em{opacity:1;color:#ffd23f}.su-c.need u{margin-left:8px;font-size:13px;font-weight:400}
    .su .su-tv .lit{border-color:#ffd23f;background:#5a4700;box-shadow:0 0 12px #ffd23f}
    .su-stick{position:sticky;top:0;z-index:5}.su-short .su .su-tv.small .su-h,.su-short .su .su-tv.small .su-c:not(.lit){display:none}.su-short .su .su-tv.small:not(:has(.su-c.lit)) .su-h{display:block}.su-short .su .su-tv.small:not(:has(.su-c.lit)) .su-h>span{display:none}.su-short .su .su-form input{scroll-margin:130px 0 20px}.su-tv.small .su-g{max-height:28vh;overflow-y:auto}.su .su-tv.small .su-c{min-height:44px;padding:3px 8px}.su .su-tv.small .su-n{min-height:44px;font-size:16px}
    .su-mode{display:grid;gap:8px}.su .su-mode button{display:block;text-align:left;padding:10px 12px}.su-mode b{display:block;font-size:18px}.su-mode span{display:block;font-size:14px;line-height:1.45;font-weight:400}.su .su-mode button.on,.su .su-use button.on{border:3px solid var(--point)}
    .su-use{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.su .su-use button{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:8px 10px}.su-use button:not(.on){opacity:.6}
    .su-dow{display:grid;grid-template-columns:repeat(auto-fit,minmax(44px,1fr));gap:4px}.su .su-dow button{min-width:0;padding:0}.su .su-dow button.on{background:var(--point);color:var(--point-ink)}
    .su-form{display:grid;gap:10px}.su-form label{display:grid;gap:4px;font-size:15px}.su-form input{width:100%;min-width:0;min-height:48px;font-size:17px;scroll-margin:45vh 0 20px}
    .su-diff>div{display:grid;grid-template-columns:minmax(0,1fr) 22px minmax(0,1fr);gap:4px;align-items:baseline;padding:10px 0;border-bottom:1px solid var(--line)}.su-diff i{grid-column:1/-1;font-style:normal;font-size:14px;color:var(--dim)}.su-diff s{color:var(--dim);overflow-wrap:anywhere}.su-diff b{font-size:18px;color:var(--point);overflow-wrap:anywhere}
    .su-ok{border:2px solid var(--ok);padding:10px 12px;margin:10px 0;font-size:16px;line-height:1.5;word-break:keep-all}`;
  document.head.appendChild(css);
  moveOld(); cleanPics();
  OH.reg('setup', { ownerTabs: { id: 'setup', label: '현황판 세팅', view: html }, act, input, snap: () => OH.S.tab === 'owner' ? view : '', restore: v => { if (v) { view = v; said = ''; lit = ''; } } });
})();
/*<개발*/
