



(function () {
  "use strict";
  const OH = window.OH; if (!OH) return;
  const { esc, md, DOW, dOf, addDay, byTime } = OH.h, B = OH.base, S = OH.store;
  const MAIL = 'battalions5533@gmail.com';
  const WEEKS = 56;
  const login = () => OH.ON('login') ? OH.BLOCKS.login : null;
  const can = () => { const d = OH.ON('desk') && OH.BLOCKS.desk; return !d || !d.can || d.can('post'); };
  const mail = (subject, body) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}${body ? '&body=' + encodeURIComponent(body) : ''}`;
  const norm = s => String(s || '').replace(/\s/g, '').toLowerCase();
  const addr = p => p.주소 ? p.주소 + (p.층 ? ' ' + p.층 : '') : '주소 모름';
  const station = p => p.역 && p.역[0] ? p.역[0] : '';
  const dayName = d => `${md(d)}(${DOW[dOf(d).getDay()]})`;
  const upcoming = pid => B.toursOf(pid).filter(t => t.날짜 >= OH.TODAY).sort((a, b) => a.날짜.localeCompare(b.날짜) || byTime(a, b));
  const tourWord = t => `${esc(t.시작 || '시각 미정')} ${esc(t.이름 || '대회')}`;
  const btn = (a, label, cls, id) => `<button type="button" class="${cls || ''}" data-b="shop.${a}"${id != null ? ` data-id="${esc(id)}"` : ''}>${label}</button>`;


  let g = 'intro', q = '', pick = null, nw = { 이름: '', 동네: '', 주소: '', stage: 0, bad: '' }, gAsk = false, gUndo = null, quitUndo = null, gMsg = '';
  const chosen = () => { const c = S.obj('shop_고름'); return c.pid && B.pubById[c.pid] ? B.pubById[c.pid] : null; };


  const steps = done => `<ol class="sh-steps"><li class="${done ? 'ok' : 'on'}"><i>${done ? '✓' : 1}</i><span><b>매장 고르기</b><small>${done ? '끝났습니다' : '지금 됩니다'}</small></span></li></ol><p class="sh-later">사장님 정보 · 주인 확인은 정식 오픈 때 됩니다.</p>`;

  function phone(c) {
    const ts = c ? upcoming(c.id).slice(0, 3) : [];
    const rows = c ? (ts.length ? ts.map(x => `<li><small>${x.날짜 === OH.TODAY ? '오늘' : dayName(x.날짜)}</small><b>${tourWord(x)}</b>${x.조건 && x.조건.칩 ? `<small>시작칩 ${Number(x.조건.칩).toLocaleString('ko-KR')}</small>` : ''}</li>`).join('') : '<li><b>올라온 대회 없음</b></li>')
      : '<li><small>날짜</small><b>시작 시각 · 대회 이름</b></li><li><small>날짜</small><b>시작 시각 · 대회 이름</b></li>';
    return `<aside class="sh-phone" aria-label="손님 화면 미리 보기"><p class="sh-phone-t">손님 화면에는 이렇게 뜹니다</p><div class="sh-frame"><b class="sh-t">${c ? esc(c.이름) : '우리 매장 이름'}</b><p>${c ? esc(addr(c)) : '매장 주소'}</p><ul>${rows}</ul><span>길찾기</span></div></aside>`;
  }
  const back = to => `<div class="sh-back">${btn('g', '‹ 뒤로', '', to)}</div>`;

  function intro() {
    const n = new Set(B.all().filter(t => t.날짜 >= OH.TODAY).map(t => t.펍)).size, c = chosen();
    return `<div class="sh-wide"><div><h1>홀덤펍 사장님께</h1>
      ${quitUndo ? `<div class="band soft" role="status">그만뒀습니다. ${md(quitUndo.day)}에 이 기기에서 지웠습니다.<div class="sh-row">${btn('quitundo', '되돌리기')}</div></div>` : ''}
      ${gUndo ? `<div class="band soft" role="status">골라 둔 매장을 지웠습니다.<div class="sh-row">${btn('undo', '되돌리기')}</div></div>` : ''}
      ${c ? `<div class="box"><b>골라 두신 매장 · ${esc(c.이름)}</b><div class="sh-row">${btn('g', '어디까지 됐는지 보기', '', 'wait')}</div></div>` : ''}
      <ul class="box sh-ul"><li>오늘 대회가 손님 화면에 뜹니다</li><li>폰에서 숫자만 누르면 현황판이 만들어집니다</li><li>만든 현황판 그림과 글을 복사해 우리 매장 오픈카톡방에 붙여 넣습니다</li></ul>
      <h2>지금 바로 되는 것</h2>
      <div class="sh-col">${btn('g', '내 매장 정보 확인하기', 'main sh-big', 'find')}<a class="btn sh-big" href="${mail('사장님 문의')}">메일 쓰기</a>${OH.ON('login') && OH.ON('poster') ? '<button type="button" class="sh-big" data-tab="owner">포스터 만들어 보기</button><p class="sh-later">들어가서 매장을 고른 뒤 ‘포스터’를 누르시면 됩니다.</p>' : ''}</div>
      <p class="sh-later">사장님 정보 · 주인 확인은 정식 오픈 때 됩니다.</p>
      <div class="box">${n ? `<p class="sh-p">지금 일정이 올라와 있는 매장 <b>${n}곳</b></p>` : ''}<p class="sh-p">언제든 그만두실 수 있습니다. 그만두면 직접 넣은 대회와 쉬는 날 표시가 이 기기에서 지워집니다.</p><p class="sh-p">비용은 문의 주시면 따로 안내해 드립니다.</p></div>
      <div class="sh-col">
        ${OH.ON('easy') ? '<button type="button" data-tab="easy">사장님 간편 시작으로 연습해 보기</button>' : ''}
        </div></div>${phone(c)}</div>`;
  }

  const hay = p => norm([p.이름].concat(p.다른이름 || [], p.간판 || [], p.지역 || [], station(p), p.주소 || []).join('|'));

  const parts = (w, h) => h.includes(w) || [...w].some((c, i) => i > 1 && i < w.length - 1 && h.includes(w.slice(0, i)) && parts(w.slice(i), h));
  function search(list, text) {
    const k = norm(text), ws = String(text).split(/\s+/).map(norm).filter(Boolean); if (!k) return [];
    let out = list.filter(p => { const h = hay(p); return h.includes(k) || ws.every(w => h.includes(w)); });
    if (!out.length) out = list.filter(p => { const h = hay(p); return ws.every(w => parts(w, h)); });
    const score = p => { const names = [p.이름].concat(p.다른이름 || [], p.간판 || []).map(norm), n = names.join('|');
      return (names.includes(k) ? 1000 : 0) + (n.includes(k) ? 500 : 0) + (ws.every(w => n.includes(w)) ? 200 : 0) + ws.filter(w => norm(p.이름).includes(w)).length * 10; };
    return out.map((p, i) => [score(p), i, p]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[2]);
  }

  const isPlace = text => { const ws = String(text).split(/\s+/).map(norm).filter(Boolean); return ws.length > 0 && ws.every(w => B.pubs.some(p => String(p.지역 || '').split(/[·()\/,]/).map(norm).includes(w) || norm(station(p)) === w || norm(station(p)) === w + '역')); };
  function results() {
    const k = norm(q);
    if (!k) return '<p class="sh-p sub">매장 이름, 동네, 가까운 역 가운데 하나를 적어 주세요.</p>';
    const all = search(B.pubs, q);
    if (!all.length) return '<p class="sh-p" role="status">찾는 매장이 없습니다. 다른 낱말로 찾아보시거나 아래 ‘없는 매장이에요’를 눌러 주세요.</p>';
    const same = all.filter(p => norm([p.이름].concat(p.다른이름 || []).join('|')).includes(k)).length;
    const note = isPlace(q) ? (all.length > 1 ? `‘${esc(q.trim())}’ 지역이나 역 둘레에서 찾은 매장입니다. 주소를 꼭 봐 주세요.` : '') : same > 2 ? `이름이 비슷한 매장이 ${same}곳 있습니다. 주소를 꼭 봐 주세요.` : '';
    return `${note ? `<div class="band soft">${note}</div>` : ''}<div role="status" class="sub">${all.length}곳${all.length > 30 ? ' 가운데 30곳만 보입니다. 더 자세히 적어 주세요.' : ''}</div>${all.slice(0, 30).map(pubRow).join('')}`;
  }
  function pubRow(p) {
    const t = upcoming(p.id)[0];
    return `<button type="button" class="sh-pub" data-b="shop.pick" data-id="${esc(p.id)}"><b>${OH.h.plg(p)}${esc(p.이름)}</b><span>${esc([p.지역, station(p)].filter(Boolean).join(' · '))}</span><span>${esc(addr(p))}</span><span>${t ? `${t.날짜 === OH.TODAY ? '오늘' : dayName(t.날짜)} ${tourWord(t)}` : '올라온 대회 없음'}</span></button>`;
  }
  function find() {
    const p = pick && B.pubById[pick];
    if (p) return `${back('unpick')}<h1>이 매장이 맞나요?</h1><div class="box sh-ask" id="sh_focus"><b class="sh-t">${OH.h.plg(p)}${esc(p.이름)}</b><p class="sh-p">${esc(addr(p))}${station(p) ? '<br>' + esc(station(p)) : ''}</p>
      <div class="sh-col">${btn('yes', '맞습니다', 'main sh-big', p.id)}${btn('g', '아닙니다', '', 'unpick')}</div></div>`;
    return `${back('intro')}<h1>우리 매장 찾기</h1>${steps(false)}<p class="sh-p sub">신청 보내기는 정식 오픈 때 됩니다. 지금은 매장을 찾아 이 기기에 골라 둘 수 있습니다.</p>
      <div data-form="shop"><input type="search" data-f="q" value="${esc(q)}" maxlength="40" placeholder="매장 이름이나 동네, 역" aria-label="매장 이름이나 동네, 역"></div>
      <div id="sh_res">${results()}</div><div class="sh-col sh-gap">${btn('g', '없는 매장이에요', '', 'new')}</div>`;
  }

  function similar() {
    const core = norm(nw.이름).replace(/홀덤|펍|pub|holdem/g, ''), words = String(nw.이름).split(/\s+/).map(norm).filter(w => w.length > 1 && !/^(홀덤|홀덤펍|펍|pub|holdem)$/.test(w)), ad = norm(nw.주소);
    return B.pubs.filter(p => {
      const names = norm([p.이름].concat(p.다른이름 || [], p.간판 || []).join('|'));
      return (core.length > 1 && names.includes(core)) || words.some(w => names.includes(w)) || (ad.length > 5 && p.주소 && norm(p.주소).includes(ad));
    }).slice(0, 8);
  }
  const newText = () => `사장님 화면에 없는 매장입니다.\n매장 이름: ${nw.이름.trim()}\n동네·가까운 역: ${nw.동네.trim() || '적지 않음'}\n주소·층: ${nw.주소.trim() || '적지 않음'}`;
  function newShop() {
    const F = (label, f, hint) => `<label class="sh-f">${label}<input type="text" data-f="${f}" maxlength="80" value="${esc(nw[f])}" placeholder="${hint}"></label>`;
    if (nw.stage === 2) {
      const text = newText(); let href = mail('없는 매장 알림'); try { href = mail('없는 매장 알림', text); } catch (e) { }
      return `${back('newedit')}<h1>알리는 글이 됐습니다</h1><p class="sh-p">아직 보내지 않았습니다. 아래 단추를 누르면 쓰시는 메일 앱이 열립니다. 거기에서 보내 주세요.</p>
        <pre class="box sh-pre">${esc(text)}</pre><div class="sh-col"><a class="btn main sh-big" href="${href}">메일 열기</a><button type="button" data-copy="${esc(text)}">글 복사</button></div><p class="sh-p sub">보낼 곳 ${MAIL}</p>`;
    }
    const near = nw.stage === 1 ? similar() : [];
    return `${back('find')}<h1>없는 매장 알리기</h1><p class="sh-p">매장 정보만 적어 주세요. 사람 이름이나 전화번호는 적지 않으셔도 됩니다.</p>
      <div class="box sh-col" data-form="shop">${F('매장 이름', '이름', '간판에 적힌 이름')}${F('동네나 가까운 역', '동네', '비워 두셔도 됩니다')}${F('주소와 층', '주소', '비워 두셔도 됩니다')}</div>
      ${nw.bad ? `<div class="band" role="alert">${nw.bad}</div>` : ''}
      ${nw.stage === 1 ? `<div id="sh_focus">${near.length ? `<h2>혹시 이 매장인가요?</h2>${near.map(pubRow).join('')}` : '<p class="sh-p" role="status">비슷한 매장이 없습니다.</p>'}</div><div class="sh-col sh-gap">${btn('new2', '그래도 새 매장입니다', 'main sh-big')}</div>`
        : `<div class="sh-col sh-gap">${btn('new1', '비슷한 매장이 있는지 보기', 'main sh-big')}</div>`}`;
  }


  function found(p) {
    const ts = upcoming(p.id).slice(0, 3), text = `매장 이름: ${p.이름}\n주소: ${addr(p)}\n틀린 곳: `;
    return `<h2>손님에게 보이는 일정</h2>${ts.length ? `<ul class="box sh-ul">${ts.map(t => `<li>${t.날짜 === OH.TODAY ? '오늘' : dayName(t.날짜)} ${tourWord(t)}</li>`).join('')}</ul>` : '<p class="sh-p">올라온 대회가 없습니다.</p>'}
      <div class="sh-col">${OH.ON('pub') && !p.행사장 ? `${btn('see', '우리 매장 화면 보기', 'sh-big', p.id)}` : ''}<a class="btn sh-big" href="${mail('틀린 곳 알려 드립니다 - ' + p.이름, text)}">틀린 곳 알려 주기</a><button type="button" data-copy="${esc('받는 곳: ' + MAIL + '\n' + text)}">틀린 곳 적을 글 복사</button></div>
      <p class="sh-later">메일 앱에 글이 채워집니다. 틀린 곳을 적고 직접 보내 주세요.</p><h2>정식 오픈 알림</h2>`;
  }
  function wait() {
    const p = chosen(); if (!p) { g = 'intro'; return intro(); }
    return `${back('intro')}<h1>어디까지 됐나</h1><div class="box"><b class="sh-t">${OH.h.plg(p)}${esc(p.이름)}</b><p class="sh-p">${esc(addr(p))}</p></div>
      ${gMsg ? `<div class="sh-ok" role="status">${gMsg}</div>` : ''}${steps(true)}
      ${found(p)}
      <p class="sh-p">아직 어디에도 보내지 않았습니다. 이 기기에만 적어 두었습니다.</p>
      <div class="sh-col"><a class="btn main sh-big" href="${mail('신청하고 싶은 매장 - ' + p.이름, '매장 이름: ' + p.이름 + '\n주소: ' + addr(p))}">정식 오픈하면 알려 달라고 메일 쓰기</a><button type="button" data-copy="${esc('신청하고 싶은 매장 - ' + p.이름 + '\n주소: ' + addr(p) + '\n정식 오픈하면 알려 주세요.')}">메일이 안 열리면 글 복사</button><p class="sh-p sub">보낼 곳 ${MAIL}</p>
        ${OH.ON('easy') ? '<button type="button" data-tab="easy">그동안 사장님 간편 시작으로 연습해 보기</button>' : ''}${gAsk ? '' : btn('cancel', '고른 것 취소')}</div>
      ${gAsk ? `<div class="band soft" role="alert" id="sh_focus"><b>골라 두신 매장을 지울까요?</b><div class="sh-row">${btn('cancel2', '네, 지웁니다')}${btn('cancelno', '아니요')}</div></div>` : ''}`;
  }
  const guestView = () => `<div class="sh">${({ intro, find, new: newShop, wait })[g]()}</div>`;


  let cur = null, page = '', ask = null, said = null, addQ = '', quitStep = 0, scroll = '';


  const rests = () => S.arr('바탕_쉼');
  const restOn = (pid, d) => rests().find(r => r.펍 === pid && r.날짜 === d);
  const weekly = () => S.arr('shop_요일').filter(w => Array.isArray(w.made));
  const ownOn = (pid, d) => B.toursOf(pid, d).filter(t => t.출처 === '사장님 입력');
  const refresh = () => { const l = login(); if (l && l.test && l.test.apply) l.test.apply(); };
  function addRest(pid, d, wd) {
    if (restOn(pid, d)) return true;
    const own = ownOn(pid, d), rec = { 펍: pid, 날짜: d, own };
    if (wd != null) rec.주 = wd;
    if (!S.set('바탕_쉼', rests().concat([rec]))) return false;
    own.forEach(t => B.delTour(t.id));
    return true;
  }
  function dropRest(pid, d) {
    const r = restOn(pid, d); if (!r) return;
    (r.own || []).forEach(t => B.saveTour(t));
    S.set('바탕_쉼', rests().filter(x => !(x.펍 === pid && x.날짜 === d)));
  }
  const datesOf = wd => { const out = []; for (let i = 0; i < WEEKS; i++) { const d = addDay(OH.TODAY, i); if (dOf(d).getDay() === wd) out.push(d); } return out; };

  function extend() {
    const ws = weekly(); let n = 0;
    ws.forEach(w => datesOf(w.요일).forEach(d => {
      if (w.made.includes(d)) return;
      w.made.push(d); n++;
      if (!ownOn(w.펍, d).length) addRest(w.펍, d, w.요일);
    }));
    if (n) { S.set('shop_요일', ws); refresh(); }
  }
  function weekOn(pid, wd) {
    const made = datesOf(wd);
    if (!S.set('shop_요일', weekly().filter(w => !(w.펍 === pid && w.요일 === wd)).concat([{ 펍: pid, 요일: wd, made }]))) return false;
    const ok = made.every(d => addRest(pid, d, wd));
    refresh(); return ok;
  }
  function weekOff(pid, wd) {
    rests().filter(r => r.펍 === pid && r.주 === wd && r.날짜 >= OH.TODAY).forEach(r => dropRest(pid, r.날짜));
    S.set('shop_요일', weekly().filter(w => !(w.펍 === pid && w.요일 === wd)));
    refresh();
  }
  const fromData = (pid, d) => !restOn(pid, d) && !!B.closedOn(pid, d);
  const pressed = pid => { const o = S.obj('리모컨'); return B.toursOf(pid, OH.TODAY).some(t => o[t.id] && Array.isArray(o[t.id].ev) && o[t.id].ev.length); };

  function askHtml(pid) {
    if (!ask) return '';
    let head, list, note = '';
    if (ask.d) {
      const ts = B.toursOf(pid, ask.d).sort(byTime), today = ask.d === OH.TODAY;
      head = `${today ? '오늘' : dayName(ask.d)} 쉬시나요?`;
      list = ts.length ? `<p class="sh-p">${today ? '오늘' : '이날'} 대회 <b>${ts.length}개</b>가 이미 올라와 있습니다. 쉬는 날로 하면 손님 화면에서 빠지고 휴무로 보입니다.</p><ul class="sh-ul">${ts.map(t => `<li>${tourWord(t)}</li>`).join('')}</ul>` : '<p class="sh-p">손님에게 휴무로 보입니다.</p>';
      if (today && pressed(pid)) note = '<p class="sh-p">‘대회 중’에서 누른 숫자는 지워지지 않습니다.</p>';
    } else {
      const ts = datesOf(ask.wd).reduce((a, d) => a.concat(B.toursOf(pid, d)), []).sort((a, b) => a.날짜.localeCompare(b.날짜) || byTime(a, b));
      head = `매주 ${DOW[ask.wd]}요일 쉬시나요?`;
      list = ts.length ? `<p class="sh-p">${DOW[ask.wd]}요일에 이미 올라온 대회 <b>${ts.length}개</b>가 손님 화면에서 빠집니다.</p><ul class="sh-ul">${ts.slice(0, 5).map(t => `<li>${dayName(t.날짜)} ${tourWord(t)}</li>`).join('')}${ts.length > 5 ? `<li>그 밖에 ${ts.length - 5}개</li>` : ''}</ul>` : `<p class="sh-p">앞으로 ${DOW[ask.wd]}요일은 손님에게 휴무로 보입니다.</p>`;
    }
    return `<div class="box sh-ask" id="sh_focus" role="alert"><b class="sh-t">${head}</b>${list}${note}<div class="sh-col">${btn('restyes', '네, 쉽니다', 'main sh-big')}${btn('no', '아니요')}</div></div>`;
  }
  const saidHtml = () => !said ? '' : `<div class="sh-ok" role="status" id="sh_said">${said.text}${said.undo ? `<div class="sh-row">${btn('back', '되돌리기')}</div>` : ''}</div>`;

  function restSec(pid) {
    const t = OH.TODAY, tm = addDay(t, 1), wk = weekly().filter(w => w.펍 === pid).map(w => w.요일);
    const quick = (d, word) => fromData(pid, d) ? `<button type="button" disabled style="opacity:.85">${word}은 원래 휴무</button>` : restOn(pid, d) ? btn('open', `${word} 쉼 풀기`, 'on', d) : btn('rest', `${word} 쉼`, 'sh-big', d);
    const mine = rests().filter(r => r.펍 === pid && r.날짜 >= t).sort((a, b) => a.날짜.localeCompare(b.날짜));
    const one = mine.filter(r => r.주 == null), own = new Set(mine.map(r => r.날짜));
    const got = OH.D.휴무.filter(c => c.펍 === pid && !(c.종류 === '임시' && (own.has(c.날짜) || c.날짜 < t)) && !(c.종류 === '긴' && c.끝 && c.끝 < t));
    const gotWord = c => c.종류 === '정기' ? `매주 ${(c.요일 || []).map(i => DOW[i]).join('·')}요일` : c.종류 === '임시' ? dayName(c.날짜) : `${dayName(c.시작)}부터 ${c.끝 ? dayName(c.끝) + '까지' : '당분간'}`;
    const lines = wk.sort().map(w => `<li><span><b>매주 ${DOW[w]}요일</b></span>${btn('week', '풀기', '', w)}</li>`)
      .concat(one.map(r => `<li><span><b>${dayName(r.날짜)}</b>${r.날짜 === t ? ' 오늘' : r.날짜 === tm ? ' 내일' : ''}</span>${btn('open', '풀기', '', r.날짜)}</li>`))
      .concat(got.map(c => `<li><span><b>${gotWord(c)}</b><small>올라온 자료 · 틀리면 메일로 알려 주세요</small></span></li>`));
    return `<h2>쉬는 날</h2>${saidHtml()}<div class="sh-two">${quick(t, '오늘')}${quick(tm, '내일')}</div>
      <div class="box" data-form="shop"><label class="sh-f">다른 날 고르기<input type="date" data-f="date" min="${t}"></label><div class="sh-col sh-gap">${btn('date', '고른 날 쉼')}</div></div>
      <div class="box"><b>매주 쉬는 요일</b><div class="sh-week">${DOW.map((w, i) => `<button type="button" data-b="shop.week" data-id="${i}" class="${wk.includes(i) ? 'main' : ''}" aria-pressed="${wk.includes(i)}">${wk.includes(i) ? '✓ ' : ''}${w}</button>`).join('')}</div></div>
      ${askHtml(pid)}<h2>앞으로 쉬는 날</h2>${lines.length ? `<ul class="box sh-list">${lines.join('')}</ul>` : '<p class="sh-p sub">정해 둔 쉬는 날이 없습니다. 쉬시는 날은 위에서 눌러 주세요.</p>'}`;
  }


  const prep = pid => Object.assign({}, S.obj('shop_준비')[pid]);
  const setPrep = (pid, k, v) => { const o = S.obj('shop_준비'); o[pid] = Object.assign(prep(pid), { [k]: v }); S.set('shop_준비', o); };
  const PREP = [['info', '매장 정보 확인', '이름과 주소가 맞는지 보기', '보기'], ['staff', '직원 폰 연결', '직원마다 누를 수 있는 단추를 나눠 줍니다. 누가 무엇을 하는지는 지금 볼 수 있습니다.', '보기'], ['room', '우리 오픈카톡방 연결', '그 전까지는 ‘대회 중’에서 현황판을 복사해 방에 붙여 넣으시면 됩니다.', '']];
  function prepSec(pid) {
    const p = prep(pid), done = !!p.info;
    if (p.later) return `<div class="box sh-line"><b>${done ? '지금 할 준비 끝' : '첫 준비 1개 남음'}</b>${btn('later', '펼치기')}</div>`;
    const staffable = OH.ON('desk');
    const li = ([k, t, d, open]) => `<li><span><b>${p[k] ? '✓ ' : ''}${t}</b><small>${p[k] ? '끝났습니다' : d}</small></span><div class="sh-row">${open && !(k === 'staff' && !staffable) ? btn(k === 'info' ? 'page' : 'staff', open, '', k === 'info' ? 'set' : '') : ''}${k === 'info' ? btn('done', p[k] ? '완료 표시 풀기' : '완료로 표시', '', k) : ''}</div></li>`;
    return `<h2>첫 준비</h2><p class="sh-p sub">${done ? '지금 하실 것은 끝났습니다. 나머지 두 개는 정식 오픈 때 하시면 됩니다.' : '지금 하실 것은 하나입니다. 나중에 하셔도 됩니다.'}</p><ul class="box sh-list sh-prep">${li(PREP[0])}</ul><h3>정식 오픈 때 하실 것</h3><ul class="box sh-list sh-prep">${PREP.slice(1).map(li).join('')}</ul><div class="sh-col">${btn('later', done ? '접기' : '나중에 하기')}</div>`;
  }


  const mine = () => { const a = S.get('shop_내매장', []); return (Array.isArray(a) ? a : []).filter(id => B.pubById[id]); };
  const todayWord = id => B.closedOn(id, OH.TODAY) && !B.toursOf(id, OH.TODAY).length ? '오늘 휴무' : `오늘 대회 ${B.toursOf(id, OH.TODAY).length}개`;
  function addRes() {
    const k = norm(addQ), have = mine();
    if (!k) return '';
    const all = search(B.pubs.filter(p => !have.includes(p.id)), addQ);
    return all.length ? `${all.slice(0, 30).map(p => `<button type="button" class="sh-pub" data-b="shop.add" data-id="${esc(p.id)}"><b>${OH.h.plg(p)}${esc(p.이름)} 더하기</b><span>${esc(addr(p))}</span></button>`).join('')}${all.length > 30 ? '<p class="sh-p sub">30곳만 보입니다. 더 자세히 적어 주세요.</p>' : ''}` : '<p class="sh-p">찾는 매장이 없습니다.</p>';
  }
  const shopsPage = pid => `<h2>매장 바꾸기</h2>${mine().map(id => `<div class="sh-shop">${btn('switch', `<b>${OH.h.plg(B.pubById[id])}${esc(B.pubById[id].이름)}</b><small>${id === pid ? '지금 보는 중' : todayWord(id)}</small>`, 'sh-pub' + (id === pid ? ' on' : ''), id)}${id !== pid ? btn('unadd', '빼기', '', id) : ''}</div>`).join('')}
    ${saidHtml()}<div class="box" data-form="shop"><b>다른 매장 더하기</b><p class="sh-p">지금은 연습용이라 이 기기에만 목록을 둡니다. 진짜 매장 확인은 정식 오픈 때 됩니다.</p><input type="search" data-f="add" maxlength="40" value="${esc(addQ)}" placeholder="매장 이름이나 동네" aria-label="더할 매장 찾기"></div><div id="sh_add">${addRes()}</div>`;


  function templates(pid) {
    const m = new Map();
    B.toursOf(pid).forEach(t => { const k = norm(t.이름) + '|' + (t.시작 || ''), v = m.get(k); if (!v) m.set(k, { t, n: 1 }); else { v.n++; if (t.날짜 > v.t.날짜) v.t = t; } });
    return [...m.values()].sort((a, b) => b.n - a.n || b.t.날짜.localeCompare(a.t.날짜)).slice(0, 3).map(v => v.t);
  }
  function setPage(pid) {
    const p = B.pubById[pid], tm = templates(pid), times = [...new Set(upcoming(pid).map(t => t.시작).filter(Boolean))].sort(), ok = prep(pid).info;
    const rows = [['매장 이름', p.이름], ['주소', addr(p)], ['가까운 역', station(p) || '확인 필요'], ['동네', p.지역 || '확인 필요'], ['간판 이름', p.간판], ['이렇게도 찾아집니다', (p.다른이름 || []).join(', ')], ['여는 시간', '확인 필요'], ['매장 전화', '확인 필요'], ['올라온 대회 시작 시각', times.join(', ') || '올라온 대회 없음']].filter(r => r[1]);
    return `<h2>자주 쓰는 대회 틀</h2>${tm.length ? tm.map(t => `<div class="box"><b>${tourWord(t)}</b>${t.참가비 ? `<div class="sub">참가비 ${esc(OH.h.feeText(t.참가비) || t.참가비)}</div>` : ''}<div class="sh-col sh-gap">${btn('again', '이 틀로 오늘 대회 넣기', '', t.id)}</div></div>`).join('') : '<p class="sh-p sub">올라온 대회가 아직 없습니다. 아래 단추로 처음 하나를 넣어 주세요.</p>'}
      <div class="sh-col">${btn('tour', '대회 입력 열기')}</div>
      <h2>손님에게 보이는 매장 정보</h2><dl class="box sh-dl">${rows.map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
      <div class="sh-col">${ok ? '<div class="sh-ok" role="status">✓ 맞다고 표시해 두었습니다</div>' : btn('infook', '나머지는 맞습니다', 'main sh-big')}
      <a class="btn" href="${mail('매장 정보 고쳐 주세요 - ' + p.이름, '매장 이름: ' + p.이름 + '\n틀린 곳: ')}">틀린 곳 메일로 고치기</a></div>`;
  }


  const FAQ = [['숫자를 잘못 눌렀어요', '‘대회 중’ 화면의 ‘되돌리기’ 단추를 누르면 방금 누른 것이 빠집니다.'],
    ['대회를 취소했어요', '‘대회 입력’ 화면에서 그 대회 줄의 ‘되살리기’를 누르면 다시 나옵니다.'],
    ['폰을 바꿨어요', '넣으신 대회와 쉬는 날은 지금은 그 폰에만 있습니다. 새 폰에서는 다시 넣어 주세요.'],
    ['직원이 그만뒀어요', '직원 링크를 끊는 기능은 정식 오픈 때 됩니다. 급하면 메일로 알려 주세요.'],
    ['방에 안 올라가요', '‘대회 중’의 ‘우리 방에 올리기’를 누르고 폰에서 우리 매장 방을 고르세요. 그래도 안 되면 ‘그림 먼저 보기’에서 그림을 저장하고 글을 복사해 직접 올려 주세요.']];
  const helpPage = () => `<h2>자주 묻는 것</h2>${FAQ.map(f => `<details class="box sh-faq"><summary>${f[0]}</summary><p class="sh-p">${f[1]}</p></details>`).join('')}
    <h2>그래도 안 되면</h2><div class="sh-col"><a class="btn main sh-big" href="${mail('사장님 화면 도움 - ' + B.pubById[cur].이름)}">메일로 물어보기</a></div><p class="sh-p sub">${MAIL}</p>`;


  const cancelsOf = pid => S.arr('바탕_취소').filter(c => c.펍 === pid);
  const net = () => OH.ON('desknet') && OH.BLOCKS.desknet.forget ? OH.BLOCKS.desknet : null;
  function quitPage(pid) {
    const p = B.pubById[pid], own = B.toursOf(pid).filter(t => t.출처 === '사장님 입력').length + rests().filter(r => r.펍 === pid).reduce((a, r) => a + (r.own || []).length, 0);
    return `<h2>이 매장 관리 그만두기</h2><div class="box"><b>지워지는 것(이 기기에서)</b><ul class="sh-ul"><li>직접 넣은 대회 ${own}개와 그 대회로 만든 포스터·시계</li><li>쉬는 날 표시와 취소 표시</li><li>첫 준비 끝 표시, 내 매장 목록의 ${esc(p.이름)}</li>${net() && net().linkedTo(pid) ? '<li>이 기기에 이어 둔 매장 기록(다시 쓰시려면 구글로 로그인하시면 됩니다)</li>' : ''}</ul></div>
      <div class="box"><b>남는 것</b><ul class="sh-ul"><li>원래 올라와 있던 대회 일정과 포스터. 쉬는 날이나 취소로 가려 둔 대회도 손님 화면에 다시 나옵니다. 내리고 싶으시면 메일로 알려 주세요.</li><li>‘대회 중’에서 누른 숫자와 설정</li></ul></div>
      ${quitStep ? `<div class="box sh-ask" id="sh_focus" role="alert"><b class="sh-t">정말 그만두시나요?</b><p class="sh-p">${OH.h.plg(p)}${esc(p.이름)} 사장님 화면에서 나갑니다.</p><div class="sh-col">${btn('quit2', '정말 그만두기', 'main sh-big')}${btn('page', '아니요, 계속 쓰기', '', '')}</div></div>` : `<div class="sh-col">${btn('quit1', '그만두기')}${btn('page', '아니요, 계속 쓰기', '', '')}</div>`}`;
  }
  function quit(pid) {
    const own = B.toursOf(pid).filter(t => t.출처 === '사장님 입력').map(t => Object.assign({}, t));
    quitUndo = { pid, day: OH.TODAY, own, 쉼: rests().filter(r => r.펍 === pid), 취소: cancelsOf(pid), 요일: weekly().filter(w => w.펍 === pid), 준비: S.obj('shop_준비')[pid], 내: mine(), 링크: net() ? net().forget(pid) : null };
    own.forEach(t => B.delTour(t.id));
    S.set('바탕_쉼', rests().filter(r => r.펍 !== pid));
    S.set('바탕_취소', S.arr('바탕_취소').filter(c => c.펍 !== pid));
    S.set('shop_요일', weekly().filter(w => w.펍 !== pid));
    const o = S.obj('shop_준비'); delete o[pid]; S.set('shop_준비', o);
    S.set('shop_내매장', mine().filter(id => id !== pid));
    refresh();
    if (login()) login().act('out', {});
    page = ''; quitStep = 0; g = 'intro'; pick = null; OH.S.tab = 'shopin';
  }
  function unquit() {
    const u = quitUndo; if (!u) return; quitUndo = null;
    u.own.forEach(t => B.saveTour(t));
    S.set('바탕_쉼', rests().filter(r => r.펍 !== u.pid).concat(u.쉼));
    S.set('바탕_취소', S.arr('바탕_취소').filter(c => c.펍 !== u.pid).concat(u.취소));
    S.set('shop_요일', weekly().filter(w => w.펍 !== u.pid).concat(u.요일));
    if (u.준비) { const o = S.obj('shop_준비'); o[u.pid] = u.준비; S.set('shop_준비', o); }
    S.set('shop_내매장', u.내);
    if (u.링크 && net()) net().remember(u.링크);
    refresh();
    enter(u.pid); said = { text: '되돌렸습니다. 그만두기 전 그대로입니다.' }; OH.S.tab = 'owner'; scroll = 'sh_said';
  }
  function enter(pid) { const l = login(); if (!l) return; l.enter(pid); l.act('sub', { id: 'shop' }); page = ''; ask = null; said = null; addQ = ''; quitStep = 0; }

  function ownerView(pid) {
    if (cur !== pid) { cur = pid; page = ''; ask = null; said = null; addQ = ''; quitStep = 0; }
    if (!mine().includes(pid)) S.set('shop_내매장', mine().concat([pid]));
    extend();
    const many = mine().length > 1;
    const menu = (id, label) => btn('page', `<span>${label}</span><span>›</span>`, 'sh-menu', id);
    if (page) return `<div class="sh"><div class="sh-back">${btn('page', '‹ 내 매장', '', '')}</div>${page === 'set' ? setPage(pid) : page === 'shops' ? shopsPage(pid) : page === 'help' ? helpPage() : quitPage(pid)}</div>`;
    return `<div class="sh">${many ? `<div class="sh-col">${btn('page', `<span>${OH.h.plg(B.pubById[pid])}${esc(B.pubById[pid].이름)} ▾</span><span>매장 바꾸기</span>`, 'sh-menu', 'shops')}</div>` : ''}
      ${prepSec(pid)}${restSec(pid)}
      <h2>더 보기</h2><div class="sh-col">${menu('set', '내 매장 설정')}${many ? '' : menu('shops', '다른 매장도 보기')}${menu('help', '도움 받기')}${menu('quit', '그만두기')}</div></div>`;
  }


  const top = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; scrollTo(0, 0); }, 0);
  const GUEST = ['g', 'pick', 'yes', 'new1', 'new2', 'cancel', 'cancel2', 'cancelno', 'undo', 'quitundo', 'see'];
  function guestAct(a, d) {
    gAsk = false; gMsg = '';
    if (a !== 'quitundo' && a !== 'g') quitUndo = null;
    if (a !== 'undo' && a !== 'g') gUndo = null;
    if (a === 'g') {
      if (d.id === 'unpick') pick = null;
      else if (d.id === 'newedit') nw.stage = 0;
      else { if (d.id === 'new') nw = { 이름: q.trim().slice(0, 80), 동네: '', 주소: '', stage: 0, bad: '' }; g = d.id; pick = null; }
      top();
    } else if (a === 'pick') { pick = d.id; g = 'find'; top(); }
    else if (a === 'yes') {
      if (!S.set('shop_고름', { pid: d.id })) gMsg = '이 기기에 저장하지 못했습니다. 저장 공간을 확인해 주세요.'; else gMsg = '저장했습니다. 이 기기에만 적어 두었습니다.';
      g = 'wait'; pick = null; top();
    } else if (a === 'new1' || a === 'new2') {
      nw.bad = nw.이름.trim() ? '' : '매장 이름을 적어 주세요.';
      if (nw.bad) return;
      nw.stage = a === 'new1' ? 1 : 2;
      if (a === 'new1') scroll = 'sh_focus'; else top();
    } else if (a === 'cancel') { gAsk = true; scroll = 'sh_focus'; }
    else if (a === 'cancel2') { gUndo = S.obj('shop_고름'); S.del('shop_고름'); g = 'intro'; top(); }
    else if (a === 'undo') { if (gUndo) S.set('shop_고름', gUndo); gUndo = null; g = 'wait'; gMsg = '되돌렸습니다.'; }
    else if (a === 'quitundo') { unquit(); }
    else if (a === 'see') { OH.S.tab = 'today'; OH.S.pub = d.id; top(); }
  }
  function act(a, d) {
    if (GUEST.includes(a)) return guestAct(a, d);
    const pid = cur; if (!pid || !login() || !can()) return;
    if (a !== 'quit2') quitStep = 0;
    if (a === 'page') { page = d.id || ''; ask = null; said = null; top(); return; }
    if (a === 'no') { ask = null; return; }
    if (a === 'rest') { if (restOn(pid, d.id) || fromData(pid, d.id)) return; ask = { d: d.id }; said = null; scroll = 'sh_focus'; }
    else if (a === 'date') {
      const el = document.querySelector('.sh [data-f="date"]'), v = el ? el.value : '';
      ask = null;
      if (!/^\d{4}-\d\d-\d\d$/.test(v)) said = { text: '날짜를 먼저 골라 주세요.' };
      else if (v < OH.TODAY) said = { text: '지난 날은 고를 수 없습니다.' };
      else if (restOn(pid, v) || fromData(pid, v)) said = { text: `${dayName(v)}은 이미 쉬는 날입니다.` };
      else { ask = { d: v }; said = null; }
      scroll = ask ? 'sh_focus' : 'sh_said';
    } else if (a === 'week') {
      const wd = +d.id;
      if (weekly().some(w => w.펍 === pid && w.요일 === wd)) { ask = null; weekOff(pid, wd); said = { text: `저장했습니다. 매주 ${DOW[wd]}요일 쉬는 날 표시를 풀었습니다.`, undo: { weekOn: wd } }; scroll = 'sh_said'; }
      else { ask = { wd }; said = null; scroll = 'sh_focus'; }
    } else if (a === 'restyes') {
      if (!ask) return;
      const x = ask; ask = null; let ok;
      if (x.d) { ok = addRest(pid, x.d); refresh(); said = { text: `저장했습니다. ${dayName(x.d)}은 손님에게 휴무로 보입니다.`, undo: { open: x.d } }; }
      else { ok = weekOn(pid, x.wd); said = { text: `저장했습니다. 매주 ${DOW[x.wd]}요일은 손님에게 휴무로 보입니다.`, undo: { weekOff: x.wd } }; }
      if (!ok) said = { text: '이 기기에 저장하지 못했습니다. 저장 공간을 확인해 주세요.' };
      scroll = 'sh_said';
    } else if (a === 'open') {
      const r = restOn(pid, d.id); if (!r) return;
      ask = null; dropRest(pid, d.id); refresh();
      said = { text: `저장했습니다. ${dayName(d.id)} 쉬는 날 표시를 풀었습니다.`, undo: { rest: d.id, wd: r.주 } }; scroll = 'sh_said';
    } else if (a === 'back') {
      const u = said && said.undo; if (!u) return;
      if (u.open) { dropRest(pid, u.open); refresh(); }
      else if (u.rest) { addRest(pid, u.rest, u.wd); refresh(); }
      else if (u.weekOn != null) weekOn(pid, u.weekOn);
      else if (u.weekOff != null) weekOff(pid, u.weekOff);
      else if (u.list) S.set('shop_내매장', u.list);
      said = { text: '되돌렸습니다.' }; scroll = 'sh_said';
    } else if (a === 'done') { const p = prep(pid); setPrep(pid, d.id, !p[d.id]); }
    else if (a === 'later') setPrep(pid, 'later', !prep(pid).later);
    else if (a === 'prepre') { const o = S.obj('shop_준비'); delete o[pid]; S.set('shop_준비', o); }
    else if (a === 'infook') setPrep(pid, 'info', true);
    else if (a === 'staff') { login().act('sub', { id: 'desk' }); OH.BLOCKS.desk.act('sheet', { v: 'who' }); top(); }
    else if (a === 'tour') { login().act('sub', { id: 'tour' }); top(); }
    else if (a === 'again') { login().act('sub', { id: 'tour' }); login().act('again', { id: d.id }); }
    else if (a === 'switch') { if (d.id !== pid) enter(d.id); else page = ''; top(); }
    else if (a === 'add') { if (B.pubById[d.id] && !mine().includes(d.id)) { S.set('shop_내매장', mine().concat([d.id])); addQ = ''; said = { text: `저장했습니다. ${esc(B.pubById[d.id].이름)}을 목록에 넣었습니다.` }; scroll = 'sh_said'; } }
    else if (a === 'unadd') { const old = mine(); S.set('shop_내매장', old.filter(id => id !== d.id)); said = { text: `${esc(B.pubById[d.id].이름)}을 목록에서 뺐습니다.`, undo: { list: old } }; scroll = 'sh_said'; }
    else if (a === 'quit1') { quitStep = 1; scroll = 'sh_focus'; }
    else if (a === 'quit2') { quit(pid); top(); }
  }
  function input(el) {
    const f = el.dataset.f, put = (id, h) => { const e = document.getElementById(id); if (e) e.innerHTML = h; };

    if (f === 'q') { if (q === el.value) return; q = el.value; put('sh_res', results()); }
    else if (f === 'add') { if (addQ === el.value) return; addQ = el.value; put('sh_add', addRes()); }
    else if (f === '이름' || f === '동네' || f === '주소') nw[f] = el.value;
  }
  function after() {
    if (!scroll) return; const id = scroll; scroll = '';
    setTimeout(() => { const e = document.getElementById(id); if (e) e.scrollIntoView({ block: 'nearest' }); }, 0);
  }

  const css = document.createElement('style');
  css.textContent = `.sh{overflow-wrap:anywhere;word-break:keep-all}.sh h2{margin:18px 0 8px}.sh button,.sh a.btn{min-height:48px;text-align:center;padding-top:8px;padding-bottom:8px;line-height:1.35}.sh input{font-size:16px}
.sh-p{margin:8px 0;font-size:16px;line-height:1.55}.sh .sub{font-size:14px}.sh-t{display:block;font-size:20px}.sh-col{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}.sh-gap{margin-top:10px}.sh-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.sh .sh-big{min-height:56px;font-size:17px}.sh-back{margin-bottom:8px}
.sh-ul{margin:8px 0;padding-left:20px;font-size:16px;line-height:1.55}ul.box.sh-ul{padding:12px 14px 12px 34px}.sh-ul li+li{margin-top:4px}
.sh-later{margin:6px 0;font-size:14px;line-height:1.5;color:var(--dim)}.sh-phone{display:none}
@media (min-width:900px){.sh-wide{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:28px;align-items:start}.sh-phone{display:block;position:sticky;top:8px}}
.sh-phone-t{font-weight:800;margin:14px 0 8px}.sh-frame{border:8px solid var(--ink);border-radius:28px;padding:20px 14px;background:var(--card);min-height:420px}.sh-frame p{font-size:14px;color:var(--dim);margin:4px 0 12px}.sh-frame ul{list-style:none;margin:0;padding:0}.sh-frame li{border-top:1px solid var(--line);padding:10px 0;display:flex;flex-direction:column}.sh-frame li small{font-size:13px;color:var(--dim)}.sh-frame li b{font-size:14px}.sh-frame>span{display:block;text-align:center;border:1px solid var(--line);border-radius:10px;padding:10px;margin-top:8px;font-size:14px}
.sh-steps{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px}.sh-steps li{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--card)}.sh-steps i{flex:none;width:32px;height:32px;border-radius:50%;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700}.sh-steps span{display:flex;flex-direction:column;min-width:0}.sh-steps small{font-size:14px;color:var(--dim)}.sh-steps .on{border-color:var(--point)}.sh-steps .on i{border-color:var(--point);color:var(--point)}.sh-steps .ok i{border-color:var(--ok);color:var(--ok)}
.sh .sh-pub{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;width:100%;text-align:left;margin:8px 0 0;gap:2px}.sh-pub span,.sh-pub small{font-size:14px;color:var(--dim);text-align:left}.sh-pub b{font-size:16px;text-align:left}
.sh-f{display:grid;gap:4px;font-size:14px}.sh-pre{white-space:pre-wrap;font:inherit;font-size:15px;overflow-wrap:anywhere}
.sh-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.sh-week{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:8px}.sh-week button{padding-left:4px;padding-right:4px}
.sh .sh-ask{border:2px solid var(--point)}.sh-ok{border:2px solid var(--ok);border-radius:10px;padding:8px 12px;margin:8px 0;font-size:15px;line-height:1.5}
.sh-list{list-style:none;padding:0 14px}.sh-list li{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)}.sh-list li:last-child{border-bottom:0}.sh-list span{display:flex;flex-direction:column;min-width:0}.sh-list small{font-size:14px;color:var(--dim)}.sh-list button{flex:none}.sh-prep li{flex-direction:column;align-items:stretch}.sh-prep .sh-row{margin-top:0;justify-content:flex-end}
.sh-line{display:flex;gap:8px;justify-content:space-between;align-items:center}.sh .sh-menu{width:100%;justify-content:space-between;min-height:56px}
.sh-shop{display:flex;gap:8px;align-items:stretch}.sh-shop .sh-pub{flex:1;min-width:0}.sh-shop>button:not(.sh-pub){margin-top:8px;flex:none}
.sh-dl{margin:8px 0}.sh-dl div{display:flex;gap:10px;padding:6px 0;border-bottom:1px solid var(--line);font-size:15px}.sh-dl div:last-child{border-bottom:0}.sh-dl dt{flex:0 0 96px;color:var(--dim);font-size:14px}.sh-dl dd{margin:0;min-width:0}
.sh-faq summary{min-height:44px;display:flex;align-items:center;font-weight:700;font-size:16px;cursor:pointer}`;
  document.head.appendChild(css);

  if (login()) extend();
  OH.reg('shop', {
    tab: { id: 'shopin', label: '우리 매장 신청', view: guestView, solo: true },
    ownerTabs: { id: 'shop', label: '내 매장', view: ownerView },
    act, input, after,
    snap: () => ({ g, pick, page }), restore: v => { if (v) { g = v.g || 'intro'; pick = v.pick || null; page = v.page || ''; ask = null; quitStep = 0; gAsk = false; } },
    test: { rests, weekly, mine, extend },
  });
})();
