



(function () {
  "use strict";
  const OH = window.OH, H = OH.h, { esc, md, DOW, dOf, addDay } = H, B = OH.base, KEY = '이용권', SOON = 7;
  const day = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(dOf(s)) ? s : '', txt = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
  const cnt = (x, d) => { const n = Math.floor(+x); return n >= 0 && n < 1000 ? n : d; };
  const cleanOne = o => o && typeof o === 'object' && (txt(o.곳, 40) || txt(o.이름, 60)) ? { id: txt(o.id, 24) || newId(), 펍: typeof o.펍 === 'string' ? o.펍 : '', 곳: txt(o.곳, 40), 이름: txt(o.이름, 60), 장: cnt(o.장, 1), 쓴: cnt(o.쓴, 0), 기한: day(o.기한), 메모: txt(o.메모, 120), 기록: txt(o.기록, 40) } : null;
  const newId = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clean = v => { const a = v && Array.isArray(v.표) ? v.표 : [], seen = new Set(); return { 표: a.map(cleanOne).filter(x => x && !seen.has(x.id) && seen.add(x.id)).slice(0, 300), 넘김: v && Array.isArray(v.넘김) ? v.넘김.filter(x => typeof x === 'string').slice(-200) : [], 뺀: v && Array.isArray(v.뺀) ? v.뺀.filter(x => typeof x === 'string').slice(-300) : [] }; };
  let db = clean(OH.store.get(KEY, null)), f = null, ask = '', msg = '', undo = null, jump = false;
  const save = () => { const ok = OH.store.set(KEY, db); if (!ok) msg = '⚠ 저장이 안 됐습니다. 비공개(시크릿) 창이면 보통 창으로 열어 주세요.'; return ok; };
  const left = x => x.기한 ? Math.round((dOf(x.기한) - dOf(OH.TODAY)) / 864e5) : null;
  const alive = x => x.장 > 0 && !(left(x) < 0), live = () => db.표.filter(alive).sort((a, b) => (a.기한 || '9').localeCompare(b.기한 || '9') || a.곳.localeCompare(b.곳));
  const dd = s => `${md(s)}(${DOW[dOf(s).getDay()]})`, word = n => n === 0 ? '오늘까지' : `${n}일 남음`;
  const name = x => [x.곳, x.이름].filter(Boolean).join(' · ');
  const at = (pid, d) => pid ? live().filter(x => x.펍 === pid && (!x.기한 || !d || d <= x.기한)) : [], sum = a => a.reduce((n, x) => n + x.장, 0);
  const pubOf = s => { const k = txt(s, 40).replace(/\s/g, ''); const p = k && B.pubs.find(p => p.이름.replace(/\s/g, '') === k); return p ? p.id : ''; };
  const calHref = x => { const a = addDay(x.기한, -1) < OH.TODAY ? x.기한 : addDay(x.기한, -1); return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('이용권 기한 ' + name(x)) + '&dates=' + a.replace(/-/g, '') + '/' + addDay(x.기한, 1).replace(/-/g, ''); };


  const flat = s => String(s || '').replace(/\s/g, '');
  const plan = (rid, 곳, d, n, 이름) => {
    if (!rid || db.뺀.includes(rid) || !(n > 0)) return null;
    const pid = pubOf(곳), here = live().filter(x => (pid && x.펍 === pid || !(pid && x.펍) && flat(곳) && flat(x.곳) === flat(곳)) && (!x.기한 || !d || d <= x.기한));
    const same = here.filter(x => flat(x.이름) && flat(x.이름) === flat(이름)), list = []; let rest = Math.floor(n);
    for (const x of same.length ? same : here) { if (!rest) break; const c = Math.min(x.장, rest); list.push({ x, c, 이름: name(x) }); rest -= c; }
    return list.length ? { list, n: Math.floor(n) - rest, 모자람: rest } : null;
  };
  const use = (...a) => {
    const p = plan(...a); if (!p) return 0; const old = JSON.stringify(db);
    p.list.forEach(({ x, c }) => { x.장 -= c; x.쓴 += c; }); db.뺀.push(a[0]); undo = null;
    if (OH.store.set(KEY, db)) return p.n; db = clean(JSON.parse(old)); return -1;
  };

  const css = document.createElement('style');
  css.textContent = `.tk-line{display:flex;align-items:center;justify-content:space-between;gap:10px;border:2px solid var(--point);border-radius:10px;background:var(--card);padding:6px 6px 6px 12px;margin:0 0 10px}.tk-line span{min-width:0;overflow-wrap:anywhere}.tk-line button{min-height:44px;flex:none}
.tk{margin:0 0 10px}.tk h3{margin:0;font-size:17px;line-height:1.35;overflow-wrap:anywhere;word-break:keep-all}.tk .tk-m{display:flex;flex-wrap:wrap;gap:4px 12px;margin:6px 0 8px}.tk .tk-m b{font-size:17px}.tk .hot{color:#a61b1b;font-weight:800}.tk .row{flex-wrap:wrap}.tk .row>*{flex:1 1 40%;min-height:44px}.tk-old{opacity:.75}`;
  document.head.appendChild(css);

  const dList = () => `<datalist id="tk_pubs">${B.pubs.filter(p => !p.행사장).map(p => `<option value="${esc(p.이름)}">`).join('')}</datalist>`;
  const form = () => `<div class="box" id="tk_form"><b>${f.id ? '이용권 고치기' : '이용권 적기'}</b><div class="form" data-form="tick" style="margin-top:8px">
      <label class="wide">어디 것<input data-f="곳" list="tk_pubs" maxlength="40" autocomplete="off" value="${esc(f.곳)}" placeholder="매장이나 대회 이름"></label>${dList()}
      <label class="wide">무엇<input data-f="이름" maxlength="60" autocomplete="off" value="${esc(f.이름)}" placeholder="예: 매장 이용권, 본선 참가권"></label>
      <label>몇 장<input data-f="장" type="number" inputmode="numeric" min="1" max="999" value="${esc(f.장)}"></label>
      <label>언제까지 (모르면 비움)<input data-f="기한" type="date" value="${esc(f.기한)}"></label>
      <label class="wide">메모 (안 적어도 됨)<input data-f="메모" maxlength="120" autocomplete="off" value="${esc(f.메모)}" placeholder="예: 평일만, 한 번에 1장"></label></div>
      ${msg ? `<div class="band" role="alert">${esc(msg)}</div>` : ''}<div class="row" style="margin-top:10px"><button class="main" style="flex:2" data-b="tick.save">저장</button><button style="flex:1" data-b="tick.cancel">그만두기</button></div></div>`;
  const next = x => {
    const p = B.pubById[x.펍]; if (!p) return '';
    const ts = B.all().filter(t => t.펍 === x.펍 && t.날짜 >= OH.TODAY && (!x.기한 || t.날짜 <= x.기한) && !(t.날짜 === OH.TODAY && H.isOver && H.isOver(t))).sort((a, b) => a.날짜.localeCompare(b.날짜) || H.byTime(a, b));
    return ts.length ? `<div class="sub">${x.기한 ? '기한 안에 올라온' : '올라온'} 이 매장 대회 ${ts.length}개 · 이용권을 받는 대회인지는 매장에 확인해 주세요</div>${ts.slice(0, 2).map(t => H.oRow(t, { date: true })).join('')}` : `<div class="sub">${x.기한 ? '기한 안에 올라온' : '올라온'} 이 매장 대회가 아직 없습니다</div>`;
  };
  const card = x => { const n = left(x); return `<div class="box tk" data-tk="${esc(x.id)}"><h3>${esc(name(x))}</h3>
      <div class="tk-m"><b>${x.장}장</b>${x.기한 ? `<span class="${n <= SOON ? 'hot' : ''}">${dd(x.기한)}까지 · ${word(n)}</span>` : '<span class="sub">기한 안 적음</span>'}${x.쓴 ? `<span class="sub">${x.쓴}장 씀</span>` : ''}</div>${x.메모 ? `<div class="sub" style="margin-bottom:6px">${esc(x.메모)}</div>` : ''}${next(x)}
      <div class="row" style="margin-top:8px"><button data-b="tick.use" data-id="${esc(x.id)}">한 장 썼음</button>${OH.ON('club') && x.장 > 0 ? `<button data-b="club.pick" data-id="t${esc(x.id)}">🏆 자랑 카드</button>` : ''}${x.기한 ? `<a class="btn" target="_blank" rel="noopener" href="${esc(calHref(x))}">달력에 담기</a>` : ''}<button data-b="tick.edit" data-id="${esc(x.id)}">고치기</button>${delBtn(x)}</div></div>`; };
  const delBtn = x => `<button data-b="tick.del" data-id="${esc(x.id)}">${ask === x.id ? '한 번 더 누르면 지움' : '지우기'}</button>`;

  const won = () => { const k = OH.ON('bank') && OH.BLOCKS.bank && OH.BLOCKS.bank.keep; if (!k || !k.give) return []; const g = k.give(), from = addDay(OH.TODAY, -90), had = new Set(db.표.map(x => x.기록).concat(db.넘김));
    return (g && Array.isArray(g.recs) ? g.recs : []).filter(r => r && r.참가권 && r.id && String(r.날짜) >= from && !had.has(String(r.id))).sort((a, b) => String(b.날짜).localeCompare(String(a.날짜))).slice(0, 5); };
  function view() {
    const on = live(), off = db.표.filter(x => !alive(x)), w = won();
    return `<h1>내 이용권</h1><div class="sub" style="margin-bottom:8px">🔒 이 폰에만 저장됩니다. 나만 봅니다.</div>
      ${undo ? `<div class="band soft" role="status">${esc(undo.말)} <button class="sm" data-b="tick.undo">되돌리기</button></div>` : ''}${msg && !f ? `<div class="band" role="alert">${esc(msg)}</div>` : ''}
      ${f ? form() : `<button class="main" style="width:100%;margin-bottom:10px" data-b="tick.add">＋ 이용권 적기</button>`}
      ${w.length && !f ? `<h2>기록에 적은 참가권</h2>${w.map(r => `<div class="box tk"><h3>${esc([r.장소, r.참가권].filter(Boolean).join(' · '))}</h3><div class="sub">${day(r.날짜) ? dd(r.날짜) : ''} 기록</div><div class="row" style="margin-top:8px"><button data-b="tick.take" data-id="${esc(r.id)}">여기에 담기</button><button data-b="tick.skip" data-id="${esc(r.id)}">안 담기</button></div></div>`).join('')}` : ''}
      ${on.length ? `<h2>쓸 수 있는 것 ${sum(on)}장</h2>${on.map(card).join('')}` : f ? '' : '<div class="st dim">적어 둔 이용권이 없습니다. 적어 두면 기한이 가까울 때 오늘 화면에 먼저 보입니다.</div>'}
      ${off.length ? `<details class="morefold"><summary>다 썼거나 기한 지난 것 ${off.length}개</summary>${off.map(x => `<div class="box tk tk-old"><h3>${esc(name(x))}</h3><div class="tk-m"><span>${x.장 ? `${x.장}장 남음 · ${dd(x.기한)}에 기한 지남` : `다 씀${x.쓴 ? ` · ${x.쓴}장` : ''}`}</span></div><div class="row"><button data-b="tick.edit" data-id="${esc(x.id)}">고치기</button>${delBtn(x)}</div></div>`).join('')}</details>` : ''}
      <div class="note">내가 적어 두는 메모입니다. 여기서 사고팔거나 넘길 수 없습니다. 쓸 수 있는 날과 대회는 매장에 확인해 주세요.</div>`;
  }
  const find = id => db.표.find(x => x.id === id);
  function act(a, d) {
    if (a !== 'del') ask = ''; if (a !== 'undo' && a !== 'save') { undo = null; } if (a !== 'save') msg = '';
    if (a === 'go') { OH.S.tab = 'tick'; OH.S.pub = null; }
    else if (a === 'add') { f = { 곳: '', 이름: '', 장: 1, 기한: '', 메모: '' }; jump = true; }
    else if (a === 'edit') { const x = find(d.id); if (!x) return; f = Object.assign({}, x); jump = true; }
    else if (a === 'cancel') f = null;
    else if (a === 'take') { const r = won().find(r => String(r.id) === d.id); if (!r) return; f = { 곳: txt(r.장소, 40), 이름: txt(r.참가권, 60), 장: 1, 기한: '', 메모: '', 기록: String(r.id) }; jump = true; }
    else if (a === 'skip') { db.넘김.push(d.id); save(); }
    else if (a === 'save') {
      if (!f) return; const bad = !txt(f.곳, 40) && !txt(f.이름, 60) ? '어디 것인지, 무엇인지 하나는 적어 주세요.' : !(cnt(f.장, -1) >= 1) ? '몇 장인지 1부터 999 사이로 적어 주세요.' : f.기한 && !day(f.기한) ? '날짜를 다시 골라 주세요.' : '';
      if (bad) { msg = bad; jump = true; return; }
      const x = cleanOne(Object.assign({}, f, { 펍: pubOf(f.곳) })), i = db.표.findIndex(y => y.id === f.id); msg = '';
      if (i >= 0) db.표[i] = x; else db.표.push(x);
      if (save()) f = null; else if (i < 0) db.표.pop();
    }
    else if (a === 'use') { const x = find(d.id); if (!x || x.장 < 1) return; undo = { 말: `${name(x)} 한 장 뺐습니다.`, 앞: Object.assign({}, x) }; x.장--; x.쓴++; save(); }
    else if (a === 'del') { const x = find(d.id); if (!x) return; if (ask !== d.id) { ask = d.id; return; } ask = ''; undo = { 말: `${name(x)} 지웠습니다.`, 앞: Object.assign({}, x) }; db.표 = db.표.filter(y => y !== x); if (x.기록) db.넘김.push(x.기록); save(); }
    else if (a === 'undo') { if (!undo) return; const o = undo.앞, i = db.표.findIndex(y => y.id === o.id); if (i >= 0) db.표[i] = o; else db.표.push(o); if (o.기록) db.넘김 = db.넘김.filter(k => k !== o.기록); undo = null; save(); }
  }
  function input(el) { if (f && el.dataset.f) f[el.dataset.f] = el.value; }
  function after() { if (!jump) return; jump = false; const e = document.getElementById('tk_form'); if (e) e.scrollIntoView({ block: 'nearest' }); }
  const mine = a => a.length ? `🎫 내 이용권 ${sum(a)}장${a[0].기한 ? ` <small>${dd(a[0].기한)}까지</small>` : ''}` : '';

  OH.reg('tick', {
    tab: { id: 'tick', label: '내 이용권', solo: true, view }, act, input, after,
    keep: { key: KEY, label: '이용권', unit: '개', tab: 'tick', keys: [KEY], count: () => db.표.length, give: () => db,
      peek(v) { const had = new Set(db.표.map(x => x.id)); return clean(v).표.filter(x => !had.has(x.id)).length; },
      take(v) { const c = clean(v), had = new Set(db.표.map(x => x.id)), add = c.표.filter(x => !had.has(x.id)); if (!add.length) return 0; const old = db; db = { 표: db.표.concat(add), 넘김: [...new Set(db.넘김.concat(c.넘김))], 뺀: [...new Set(db.뺀.concat(c.뺀))] }; if (OH.store.set(KEY, db)) return add.length; db = old; return -1; } },
    spend: { plan, use, used: rid => db.뺀.includes(rid) },
    slots: {
      todayNow: () => { const x = live().find(x => x.기한 && left(x) <= SOON); return x ? `<div class="tk-line"><span>🎫 곧 끝나는 이용권 · <b>${esc(name(x))}</b> ${word(left(x))}</span><button type="button" data-b="tick.go">보기</button></div>` : ''; },
      popLine: t => { const m = mine(at(t.펍, t.날짜)); return m ? `<p><strong>${m}</strong></p>` : ''; },
      tourBadge: t => at(t.펍, t.날짜).length ? ' <span title="이 매장 이용권 있음" role="img" aria-label="이 매장 이용권 있음">🎫</span>' : '',
      bankTop: () => { const a = live(), x = a.find(x => x.기한); return `<div class="row" style="margin-top:10px"><button style="flex:1" data-b="tick.go">내 이용권${a.length ? ` ${sum(a)}장${x ? ` · 가장 빠른 기한 ${dd(x.기한)}` : ''}` : ' 적어 두기 (기한 알려 줌)'}</button></div>`; },
    },
    snap: () => ({ f: f && Object.assign({}, f) }), restore: v => { f = v && v.f ? Object.assign({}, v.f) : null; ask = msg = ''; undo = null; },
    test: { clean, left, live, at, pubOf, db: () => db } });
})();
