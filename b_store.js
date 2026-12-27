


(function () {
  'use strict';
  const OH = window.OH, A = window.OHA; if (!OH || !A || !/[?&]my=1(?=&|$)/.test(location.search)) return;
  if (!OH.SEAT.any) return;
  const h = OH.h, esc = h.esc, S = OH.S, B = OH.base, KEY = '매장_올린것', LATE = '이 폰에 적어 두었습니다. 이어지면 저절로 올라갑니다';
  const norm = s => String(s || '').replace(/\s/g, '').toLowerCase(), RW = t => t && h.raw ? h.raw(t) : t, keyOf = t => [t.펍, t.날짜, t.시작 || '', RW(t).이름 || ''].join('|');
  const isHM = s => /^\d\d:\d\d$/.test(s || ''), part = () => OH.BLOCKS.partner, own = () => OH.BLOCKS.login && OH.BLOCKS.login.test;
  const at = ms => { const d = new Date(ms); return d.getHours() + '시 ' + d.getMinutes() + '분'; };
  const dayW = d => (d === OH.TODAY ? '오늘 ' : d === h.addDay(OH.TODAY, 1) ? '내일 ' : d === h.addDay(OH.TODAY, -1) ? '어제 ' : '') + h.md(d) + '(' + h.DOW[h.dOf(d).getDay()] + ')';
  let scr = '', posts = {}, pubAt = 0, loadedAt = 0, busy = false, loadSay = '', cutSay = '', msg = '', ask = '';
  let shot = null, openD = '', cuts = OH.store.arr('매장_끊을폰').filter(x => x && x.id && x.place);
  let d = null, cur = '', fresh = null, undo = [], clash = null, phones = null, link = null, taps = 0, memo = null, memoD = null, memoSay = '', memoBusy = false;
  const seat = () => A.seat(), pid = () => (seat() || {}).place || '', isShop = () => (seat() || {}).kind === 'shop', post = () => A.can('post');
  const go = s => { scr = s; msg = ''; ask = ''; clash = null; if (s !== 'tour') { fresh = null; undo = []; } setTimeout(() => { const l = document.getElementById('list'); if (l) l.scrollTop = 0; }, 0); };


  function pubIn() {
    const s = seat(); if (!s || s.kind !== 'shop' || B.pubById[s.place]) return; const p = { id: s.place, 이름: s.name, 지역: '', 주소: '' }; B.pubById[s.place] = p; OH.D.펍.push(p);
  }
  const queue = () => OH.store.arr('계정_보낼것').filter(x => x && x.body && x.body.place === pid());
  function overlay() {
    queue().forEach(x => { const b = x.body, o = posts[b.id];
      if (x.path === 'post/save') posts[b.id] = Object.assign({}, o || { id: b.id, ver: b.ver }, { kind: b.kind, day: b.day, body: b.body, next: null, st: 'late', at: x.at });
      else if (x.path === 'post/gone' && o) posts[b.id] = Object.assign({}, o, { st: 'gone', body: b.how === 'cancel' ? Object.assign({}, o.body, { 취소: x.at }) : o.body }); });
  }
  const toTour = (p, next) => { const b = next && p.next ? p.next.body || p.next : p.body, day = next && p.next ? p.next.날짜 || p.next.day || p.day : p.day;
    return Object.assign({}, b, { id: p.id, 펍: pid(), 날짜: day, 바뀜: p.at }, b.그림 ? { 임시사진: '/api/pic/' + b.그림 } : {}); };
  function sync() {
    pubIn(); if (!isShop() || !part()) return; const L = Object.values(posts), live = p => p.st !== 'gone' && p.st !== 'no';
    part().mine(pid(), { tours: L.filter(p => p.kind === 'tour' && (live(p) || p.st === 'gone' && p.body.취소)).map(p => toTour(p)), gone: L.filter(p => p.kind === 'cancel' && live(p)).map(p => Object.assign({ 바뀜: p.at }, p.body)), rest: L.filter(p => p.kind === 'rest' && live(p)).map(p => p.day) });
  }
  function keep() { OH.store.set(KEY, { place: pid(), at: loadedAt, posts: Object.values(posts).filter(p => p.st !== 'late') }); }
  function cached() { const c = OH.store.obj(KEY); posts = {}; if (c.place === pid()) (c.posts || []).forEach(p => { if (p && p.id && p.body) posts[p.id] = p; }); overlay(); sync(); }
  async function load() {
    if (busy || !isShop()) return; busy = true; const who = pid();
    const j = await A.call('post/mine?place=' + who + '&from=' + h.addDay(OH.TODAY, -30) + '&to=' + h.addDay(OH.TODAY, 31)); busy = false; if (who !== pid()) return load();
    if (j.ok) { posts = {}; j.posts.forEach(p => { posts[p.id] = p; }); loadedAt = Date.now(); pubAt = j.pubAt; memo = typeof j.note === 'string' ? j.note : null; loadSay = ''; keep(); overlay(); sync(); } else loadSay = j.code === 'net' ? '인터넷이 끊겨 전에 받아 둔 것을 보여 드립니다' : j.msg;
    soft();
  }
  let soon = 0; const refresh = () => { clearTimeout(soon); soon = setTimeout(load, Math.max(300, loadedAt + 15000 - Date.now())); };

  const soft = () => { if (S.tab !== 'store' || scr === 'form') return; const a = document.activeElement; if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && a.closest('#list')) return; if (scr === 'count' && document.querySelector('#dk .dk-top')) { if (OH.BLOCKS.desk.redraw) OH.BLOCKS.desk.redraw(); return; } OH.render(); };


  const toursOn = day => B.toursOf(pid(), day).map(RW).sort(h.byTime), ids = o => o && posts[o.id];
  const ours = s => /^front\//.test(s || '') || /^https:\/\/overlayhunter\.kr\/p\/\d{4}-\d\d-\d\d\/\d{1,3}\.(?:jpe?g|png|webp)(?:\?v=\d{1,12})?$/.test(s || '') ? s : '';
  const canSee = t => ours(t.사진) || t.임시사진 || '';
  const thumb = t => { const u = canSee(t); return u ? `<img src="${esc(u.replace(/^(front\/m\/.+[^s])\.webp$/, '$1s.webp'))}" data-full="${esc(u)}" alt="" loading="lazy" onerror="if(this.src.indexOf(this.dataset.full)<0)this.src=this.dataset.full;else this.remove()">` : ''; };
  const past = n => { const seen = new Set(), from = h.addDay(OH.TODAY, -n);
    const a = B.toursOf(pid()).map(RW).filter(t => t.날짜 < OH.TODAY && t.날짜 >= from), g = Object.values(posts).filter(p => p.kind === 'tour' && p.st === 'gone' && p.body.취소 && p.day < OH.TODAY && p.day >= from).map(p => toTour(p));
    return a.concat(g).sort((x, y) => y.날짜.localeCompare(x.날짜) || h.byTime(x, y)).filter(t => { const k = norm(t.이름) + (t.시작 || ''); return !seen.has(k) && seen.add(k); }); };
  const lastDay = () => { const y = h.addDay(OH.TODAY, -1), a = past(30), t = a.filter(x => x.날짜 === y); return t.length ? { y: true, a: t } : { y: false, a: a.slice(0, 1) }; };
  const sh = t => h.shown ? h.shown(RW(t)) : t, line = t => `${esc(t.시작 || '시각 없음')} ${esc(sh(t).이름 || '대회')}`;

  const backed = p => !!p && p.kind === 'tour' && p.st === 'ok' && !!p.say, why1 = p => p.say && p.say.replace(/\.$/, '') !== '고쳐서 다시 올려 주세요' ? ' · ' + p.say : '', backSay = p => (p.next ? '고친 것을 다시 올려 주세요' : '포스터를 다시 올려 주세요') + why1(p);

  const waiting = p => !!p && (p.st === 'wait' || !!p.next), whyWait = p => waiting(p) && p.st !== 'late' && !p.say ? [...new Set((p.why || []).filter(w => w.k !== 'pic2').map(w => w.say).filter(s => s && s !== '확인하고 올려 드립니다'))].join(' · ') : '';

  const newpic = p => p.st !== 'late' && !waiting(p) && !!p.body.그림 && (p.why || []).some(w => w.k === 'newpic'), shown = p => !p || !!p.body.취소 || p.st === 'late' || p.st === 'ok' && !held(p);

  const held = p => !!p && p.st !== 'late' && p.when > Date.now(), whenAt = p => { const y = h.addDay(p.day, -1), zero = Date.parse(p.day + 'T00:00:00+09:00'), now = y === OH.TODAY; return (p.when >= zero ? (now ? '오늘' : dayW(y)) + ' 밤 12시부터' : p.when <= zero - 18 * 36e5 ? dayW(y) + ' 아침 6시부터' : (now ? '오늘' : dayW(y)) + ' ' + new Date(p.when + 9 * 36e5).toISOString().slice(11, 16) + ' 마감 뒤에') + ' 손님에게 보여요'; }, whenSay = p => (p.st === 'wait' ? '확인이 끝나면 ' : p.next ? '앞의 것은 ' : '') + whenAt(p);
  const stat = t => { const p = posts[t.id]; if (!p) return ['ok', '모아 온 일정 · 손님 화면에 나가는 중']; if (backed(p)) return ['no', backSay(p)]; if (p.next) return ['wait', '고친 것은 확인 중입니다. ' + (held(p) ? whenSay(p) : '지금은 앞의 것이 보입니다')]; return p.st === 'late' ? ['wait', LATE] : p.st === 'wait' ? ['wait', (p.say ? '글은 확인 중입니다. ' + backSay(p) : '확인하고 올려 드립니다') + (held(p) ? ' · ' + whenSay(p) : '')] : p.st === 'no' ? ['no', '고쳐서 다시 올려 주세요' + why1(p)] : p.st === 'gone' ? ['no', '내렸습니다'] : held(p) ? ['wait', whenSay(p)] : ['ok', (newpic(p) ? '포스터는 확인 중 · ' : canSee(toTour(p)) ? '' : '포스터 없이 글만 · ') + '손님 화면에 나가는 중 · ' + at(p.at) + '에 바뀜']; };


  const btn = (a, t, c, x) => `<button type="button" class="${c || ''}" data-b="store.${a}" ${x || ''}>${t}</button>`;
  const big = (a, t, s, c, x) => btn(a, `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`, 'bs-big ' + (c || ''), x);
  const head = (t, back) => `<div class="bs-h">${back === false ? '' : btn('go', '‹ 뒤로', 'bs-back', `data-v="${back || 'home'}"`)}<h1>${t}</h1></div>`;
  const note = () => (cutSay ? `<div class="band" role="alert">${esc(byKind(cutSay, cutSay.replace('이 매장에', '이 대회사에').replace('사장님께', '담당자께')))}</div>` : '') + (msg ? `<div class="band soft${/^(연결했습니다|되돌렸습니다|고치기 전으로)/.test(msg) ? ' good' : ''}" role="alert">${msg}</div>` : '') + (A.left ? `<div class="band soft" role="status">${LATE} · ${A.left}개</div>` : loadSay ? `<div class="band soft" role="status">${esc(loadSay)}</div>` : '');
  const SAY = () => OH.ON('opin') && OH.BLOCKS.opin ? `<button type="button" class="bs-w bs-say" data-b="opin.open">의견 보내기</button>` : '';
  const FOOT = () => `${seat() ? '<p class="bs-s"><a href="/my/?p=login" style="color:inherit;display:inline-flex;align-items:center;min-height:48px">로그인된 기기 · 로그아웃</a></p>' : ''}<details class="bs-help"><summary>도움말</summary><p>${post() ? '그대로 두시면 지금 보이는 대로 나갑니다. 바꾸실 때만 ‘바꾸기’를 누르고 사진을 고르시면 됩니다. 잘못 올리셨으면 ‘바로 내리기’를 누르세요.' : '손님이 앉으면 ‘바인’, 다시 앉으면 ‘리엔트리’를 누르시면 됩니다. 잘못 누르셨으면 되돌리기를 누르세요.'}</p><p>다음에 바로 여시려면 브라우저 메뉴에서 ‘홈 화면에 추가’를 눌러 주세요.</p><p>인터넷이 끊겨도 적으신 것은 이 폰에 남고, 이어지면 저절로 올라갑니다.</p><p><a class="btn" href="/ad/" data-old>물어보기</a></p></details>`;
  const card = (t, a, sub, day) => btn(a, `${thumb(t)}<span><b>${line(t)}</b><small>${sub}</small></span>`, 'bs-card', `data-id="${esc(t.id)}"${day ? ` data-d="${day}"` : ''}`);
  const repic = p => A.has('pic') && A.has('tour') ? `<div data-form="store" style="margin-top:8px">${pickFile('포스터 사진 고르기', '', p.id)}</div>` : '';
  const noPic = p => !p.next || !!p.body.그림 && !p.next.그림 && !p.next.사진, retry = p => (p.next ? btn('edit', '고치기', '', `data-id="${esc(p.id)}" style="width:100%;margin-top:8px"`) : '') + (noPic(p) ? repic(p) : '');
  const row = (t, sub) => card(t, 'see', sub) + (backed(posts[t.id]) ? retry(posts[t.id]) : '');
  const money = t => [t.참가비 && h.feeText(sh(t).참가비 || ''), t.보장 && h.gtdText(t)].filter(Boolean).map(esc).join(' · ');



  const memoN = () => [...String(memoD === null ? memo || '' : memoD)].length + ' / 120자';
  async function memoPut() {
    if (memoBusy || memoD === null || memoD === memo) { if (!memoBusy) { memoSay = '바뀐 것이 없습니다'; OH.render(); } return; }
    const who = pid(), v = memoD; memoBusy = true; memoSay = ''; OH.render(); const j = await A.call('post/note', { place: who, note: v }); memoBusy = false; if (who !== pid()) return;
    if (j.ok) { memo = j.note; if (memoD === v) memoD = null; memoSay = memo ? '저장했습니다. 잠시 뒤 손님 화면에 보입니다' : '안내 글을 비웠습니다'; } else memoSay = j.code === 'net' ? '인터넷이 끊겨 저장하지 못했습니다. 이어진 뒤 다시 눌러 주세요' : j.msg; if (S.tab === 'store') OH.render();
  }

  function home() {
    const s = seat(), rest = posts[`r-${pid()}-${OH.TODAY}`], resting = rest && rest.st !== 'gone', T = toursOn(OH.TODAY), y = lastDay(), shops = A.seats.filter(x => x.kind === 'shop');
    const bad = Object.values(posts).filter(p => p.kind === 'tour' && p.st === 'no' && p.day >= OH.TODAY), ret = Object.values(posts).filter(p => backed(p) && p.day >= OH.TODAY), next = B.toursOf(pid()).map(RW).filter(t => t.날짜 > OH.TODAY).sort((a, b) => a.날짜.localeCompare(b.날짜) || h.byTime(a, b));
    const yt = y.a[0], off = Object.values(posts).filter(p => p.kind === 'tour' && p.st === 'gone' && p.day === OH.TODAY), canPic = A.has('tour') && A.has('pic');
    const nd = next.length ? next[0].날짜 : '', near = next.filter(t => t.날짜 === nd), ready = resting ? near : T.concat(near), rows = l => l.map(t => row(t, stat(t)[1])).join('');
    return `${head(esc(s.name), false)}${shops.length > 1 ? `<label class="bs-f">매장 고르기<select data-form="store" data-f="place">${shops.map(x => `<option value="${esc(x.place)}" ${x.place === s.place ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}${note()}
      ${bad.map(p => `<div class="band"><b>${line(toTour(p))}</b> 고쳐서 다시 올려 주세요${why1(p) ? '<br>' + esc(p.say) : ''}${btn('edit', '고치기', '', `data-id="${esc(p.id)}" style="width:100%;margin-top:8px"`)}</div>`).join('')}
      ${ret.map(p => `<div class="band soft bs-ret" role="alert"><b>${p.day === OH.TODAY ? '' : dayW(p.day) + ' '}${line(toTour(p))}</b><br>${esc(backSay(p))}${retry(p)}</div>`).join('')}
      ${resting ? `<div class="band soft">오늘은 쉬는 날로 해 두셨습니다.${btn('unrest', '쉼 풀기', '', 'style="width:100%;margin-top:8px"')}</div>` : T.length ? `<h2>오늘 올라간 대회</h2>` + rows(T) : ''}
      ${near.length ? `<h2>다음 대회 · ${dayW(nd)}</h2>` + rows(near) : ''}${ready.length ? '<p class="bs-s"><b>그대로 두시면 이대로 나갑니다.</b></p>' : ''}
      ${canPic ? `<div data-form="store">${ready.some(canSee) ? pickFile('바꾸기', 'main') : pickFile('포스터 넣기', 'main first')}</div><p class="bs-s">사진만 고르시면 됩니다. ${PICS}</p>` : A.has('tour') ? big('go', '오늘 대회 올리기', '', 'main', 'data-v="pick"') : ''}
      ${off.map(p => `<div class="box"><b>${line(toTour(p))}</b><p class="bs-s">${p.body.취소 ? '취소한 대회' : '내린 대회'}</p>${btn('reup', '되돌리기', '', `data-id="${esc(p.id)}" style="width:100%"`)}</div>`).join('')}
      ${A.has('desk') ? btn('go', '지금 숫자 바꾸기', 'bs-w', 'data-v="count"') : ''}
      ${fold('tour', '대회 고치기 · 다시 쓰기', `<div class="bs-4">${A.has('tour') ? big('go', '대회 고치기', '시작, 참가비, GTD, 레지 마감', '', 'data-v="pick"') : ''}${big('again', yt && !y.y ? '지난번 것 다시 쓰기' : '어제 것 다시 쓰기', yt ? (y.a.length > 1 ? `어제 대회 ${y.a.length}개` : esc(y.y ? '어제' : dayW(yt.날짜)) + ' ' + line(yt)) : '아직 다시 쓸 대회가 없습니다', '', yt ? '' : 'disabled')}${big('go', '지난 기록', '한 달 안에 여신 대회', '', 'data-v="past"')}</div>
      ${A.has('rest') && !resting ? btn('rest', '오늘 쉽니다', 'bs-w') : ''}`)}
      ${post() && memo !== null ? fold('memo', '매장 안내 글', `<p class="bs-s">매장 링크로 들어온 손님에게 보이는 짧은 글입니다. 비워 두면 안 보입니다.</p><div data-form="store"><label class="bs-f">안내 글<textarea data-f="memo" rows="4" maxlength="120" style="width:100%;font-size:18px;padding:10px">${esc(memoD === null ? memo : memoD)}</textarea></label></div><p class="bs-s" id="bs_memo" role="status">${esc(memoSay || memoN())}</p>${btn('memo', memoBusy ? '저장하는 중입니다' : '안내 글 저장', 'bs-w', memoBusy ? 'disabled' : '')}`) : ''}
      ${A.can('boss') ? fold('phones', '직원 초대 · 내보내기', `<p class="bs-s">직원에게 초대 링크를 보내면 됩니다. 그만둔 직원은 여기서 내보냅니다.</p>${btn('go', '직원 초대 · 내보내기', 'bs-w', 'data-v="phones"')}`) : ''}
      ${next.length > near.length ? `<h2>올려 둔 대회</h2>${next.slice(near.length, near.length + 5).map(t => row(t, dayW(t.날짜) + ' · ' + stat(t)[1])).join('')}` : ''}
      ${ask === 'rest' ? `<div class="band soft" role="alert">${T.length ? `오늘 대회 ${T.length}개가 모두 내려갑니다. ` : '손님 화면에 오늘 쉬는 날로 나갑니다. '}쉴까요?<div class="bs-2">${btn('rest', '네, 쉽니다', 'main', 'data-yes="1"')}${btn('no', '아니요')}</div></div>` : ''}
      <div class="bs-2"><a class="btn" href="/?pub=${encodeURIComponent(pid())}" target="_blank" rel="noopener">손님 화면 보기</a></div>`;
  }


  const PICS = '포스터는 하루 2장까지 보입니다. 같은 포스터를 여러 대회에 쓰면 1장으로 셉니다.', ANY = '토너먼트';
  const fold = (k, t, x) => `<details class="bs-fold" data-fold="${k}" ${openD === k ? 'open' : ''}><summary>${t}</summary>${x}</details>`;
  const setDay = v => { shot.day = v; shot.more = false; shot.hr = null; shot.step = toursOn(v).length ? 'which' : 'when'; };
  function shoot(file, to) {
    if (shot && shot.see) URL.revokeObjectURL(shot.see); d = null; const T = toursOn(OH.TODAY), me = shot = { day: to ? to.next && to.next.날짜 || to.day : OH.TODAY, more: false, hr: null, see: URL.createObjectURL(file), id: '', say: '', err: '', had: null, step: T.length ? 'which' : 'when' };
    me.wait = A.pic(file, pid()).then(j => { me.wait = null; if (j.ok) { me.id = j.id; me.say = j.st === 'ok' ? '' : NEWPIC; const o = j.had && Object.values(posts).filter(p => p.kind === 'tour' && p.body.그림 === j.id && p.body.시작).sort((a, b) => b.at - a.at)[0]; if (o) me.had = toTour(o); }
      else me.err = j.code === 'net' ? '인터넷이 끊겨 포스터를 올리지 못했습니다. 이어진 뒤 다시 골라 주세요.' : j.msg; if (shot === me && scr === 'quick' && !(d && d.sending)) OH.render(); });
    if (!to && T.length === 1 && canSee(T[0])) me.step = 'one';
    go('quick'); if (to) stick(toTour(to), true); else if (T.length === 1 && !canSee(T[0])) stick(T[0], true, true);
  }
  const wear = () => { const me = d, s = shot; Object.assign(me, { see: s.see, 그림: s.id, 사진: '', newPic: true, picSt: s.say, quick: true }); if (s.wait) me.wait = s.wait.then(() => { me.wait = null; me.그림 = s.id; me.picSt = s.say; me.picErr = s.err; }); };
  function stick(t, same, auto) { fill(t, shot.day, same); d.auto = !!auto; if (!d.이름.trim()) d.이름 = ANY; d.sep = !same; wear(); send(); }

  const alike = (day, had) => { const w = h.dOf(day).getDay(), seen = new Set(); return (had ? [had] : []).concat((day > OH.TODAY ? toursOn(OH.TODAY) : []).concat(past(30)).sort((x, y) => (h.dOf(y.날짜).getDay() === w) - (h.dOf(x.날짜).getDay() === w))).filter(t => { const k = norm(t.이름) + t.시작; return t.시작 && !seen.has(k) && seen.add(k); }).slice(0, 3); };
  const said = t => [money(t), t.레지마감 && '마감 ' + esc(h.lvText(t.레지마감))].filter(Boolean).join(' · ');
  function quick() {
    const s = shot; if (!s) { scr = 'home'; return home(); }
    const img = `<img class="bs-shot" src="${esc(s.see)}" alt="고르신 포스터">`; if (d && d.sending) return `${head('포스터 올리기')}${note()}${img}<p class="bs-none" role="status">올리는 중입니다</p>`;
    if (s.err) return `${head('포스터 올리기')}${note()}<div class="band" role="alert">${esc(s.err)}</div><div data-form="store">${pickFile('다시 고르기', 'main')}</div>${btn('blank', '사진 없이 적기', 'bs-w')}`;
    const days = `<div class="bs-2 bs-days" role="group" aria-label="포스터 날짜">${[OH.TODAY, h.addDay(OH.TODAY, 1)].map(x => btn('day', dayW(x).replace(/\(.*/, ''), s.day === x ? 'main' : '', `data-v="${x}" aria-pressed="${s.day === x}"`)).join('')}</div>`;
    const tm = h.addDay(OH.TODAY, 1), L = toursOn(tm).slice(0, 2), G = L.length ? [] : alike(tm, s.had).slice(0, 1), next1 = s.day === OH.TODAY && (L.length || G.length) ? `<h2>${dayW(tm)} 대회면</h2>${L.map(t => card(t, 'puton', canSee(t) ? '이 대회의 포스터를 바꿉니다' : '이 대회에 붙입니다', tm)).join('')}${G.map(t => card(t, 'same', said(t) || dayW(t.날짜) + ' 대회와 같게', tm)).join('')}` : '';
    const one = s.step === 'one' && toursOn(OH.TODAY)[0]; if (one) return `${head('어느 대회 포스터인가요?')}${note()}${img}<p class="bs-s">오늘 ${line(one)}에는 이미 포스터가 있습니다.</p>${btn('puton', '오늘 것 바꾸기', 'main bs-w', `data-id="${esc(one.id)}"`)}${next1}${btn('day', '다른 날 대회', 'bs-w', `data-v="${h.addDay(OH.TODAY, 1)}"`)}${btn('newone', '새 대회로 하나 더 올리기', 'bs-w')}`;
    if (s.step === 'which') return `${head('어느 대회 포스터인가요?')}${note()}${img}${days}${toursOn(s.day).map(t => card(t, 'puton', canSee(t) ? '이 대회의 포스터를 바꿉니다' : '이 대회에 붙입니다')).join('')}${next1}${btn('newone', '새 대회로 하나 더 올리기', 'bs-w')}`;
    const a = alike(s.day, s.had), hm = (n, m) => String(n).padStart(2, '0') + ':' + String(m).padStart(2, '0'), H = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23].flatMap(n => [hm(n, 0), hm(n, 30)]),
      hrW = n => n < 6 ? (n ? '새벽 ' + n : '밤 12') + '시' : n + '시';
    return `${head('몇 시에 시작하나요?')}${note()}${img}${days}<p class="bs-s">한 번만 누르시면 바로 올라갑니다.</p>
      ${a.length ? `<h2>지난번과 같으면</h2>${a.map(t => btn('same', `<span><b>${line(t)}</b><small>${said(t) || dayW(t.날짜) + ' 대회'}</small></span>`, 'bs-card', `data-id="${esc(t.id)}"`)).join('')}` : ''}
      <h2>${a.length ? '다르면 시작 시각만' : '시작 시각'}</h2><div class="bs-hr four">${H.map(v => btn('at', v, '', `data-v="${v}"`)).join('')}</div>
      ${!s.more ? btn('more', '다른 시각', 'bs-w') : `<div id="bs_more"><h2>${s.hr === null ? '몇 시인가요?' : hrW(s.hr) + ' 몇 분인가요?'}</h2><div class="bs-hr four">${s.hr === null ? Array.from({ length: 24 }, (_, i) => (i + 6) % 24).map(n => btn('hr', hrW(n), 'sm', `data-v="${n}"`)).join('') : Array.from({ length: 12 }, (_, i) => hm(s.hr, i * 5)).map(v => btn('at', v, '', `data-v="${v}"`)).join('')}</div>${s.hr === null ? '' : btn('more', '‹ 시 다시 고르기', 'bs-w')}</div>`}
      <p class="bs-s">참가비와 GTD는 포스터로 보여 드립니다.</p>${btn('other', '참가비 · GTD도 적기', 'bs-w')}`;
  }


  const pickFile = (t, c, id) => `<label class="bs-file ${c || ''}"><b>${t}</b><input type="file" accept="image/*" data-f="pic"${id ? ` data-to="${esc(id)}"` : ''}></label>`;
  function pick() {
    const T = toursOn(OH.TODAY), a = past(7).slice(0, 6);
    return `${head('대회 고치기')}${note()}<div data-form="store">${A.has('pic') ? pickFile('포스터 사진 고르기', 'main') : ''}</div>
      ${a.length ? `<h2>지난 대회 그대로 쓰기</h2><p class="bs-s">누르시면 칸이 채워집니다. 바뀐 것만 고치시면 됩니다.</p>${a.map(t => card(t, 'use', dayW(t.날짜) + (money(t) ? ' · ' + money(t) : ''))).join('')}` : ''}
      ${T.length ? `<h2>오늘 이미 있는 대회 고치기</h2>${T.map(t => card(t, 'edit', money(t) || '모르는 값은 비어 있습니다')).join('')}` : ''}
      ${btn('blank', '사진 없이 적기', 'bs-w')}`;
  }


  const lvOf = s => (/(\d+)\s*(?:LV|레벨|레밸)/i.exec(s || '') || /LV\s*\.?\s*(\d+)/i.exec(s || '') || [])[1] || '', tmOf = s => { const m = String(s || '').match(/\d{1,2}:\d{2}/g); return m && m.length === 1 ? m[0].padStart(5, '0') : ''; };
  const close = () => d.마감손 ? [d.레벨 && d.레벨 + ' LV', d.때 && (d.레벨 ? '(' + d.때 + ')' : d.때)].filter(Boolean).join(' ') : d.레지마감 || '';
  const won = n => Number(n).toLocaleString('en-US');
  function fee(v) { const s = String(v || '').trim(), n = s.replace(/[,\s원]/g, ''), m = /^(\d+(?:\.\d+)?)만$/.exec(n); return m ? won(Math.round(m[1] * 1e4)) : /^\d+$/.test(n) ? won(+n && +n <= 300 ? n * 1e4 : +n) : s; }
  function gtd(v) { const s = String(v || '').trim(), n = s.replace(/[,\s원]/g, ''); return !s || /GTD/i.test(s) ? s : /^\d+$/.test(n) ? (+n < 1e4 ? n + 'GTD' : won(n) + ' GTD') : /^[\d.]+(만|억)$/.test(n) ? n + ' GTD' : s; }
  function fill(t, day, same) {
    const p = same && posts[t.id], b = p && p.next ? p.next.body || p.next : p ? p.body : t;
    d = { id: p ? p.id : '', ver: p ? p.ver : 0, day, 이름: b.이름 || '', 시작: b.시작 || '', _시작: b.시작 || '', 참가비: b.참가비 || '', 보장: b.보장 || '', 레지마감: b.레지마감 || '', _마감: b.레지마감 || '', 레벨: lvOf(b.레지마감), 때: tmOf(b.레지마감), 마감손: false,
      구조: (b.구조 || []).map(r => Object.assign({}, r)), 그림: b.그림 || (/^\/api\/pic\//.test(b.임시사진 || '') ? b.임시사진.slice(9) : ''), 사진: ours(b.사진), 대신: (p && b.대신 || []).slice(), src: t, same: !!same, from: same ? '' : dayW(t.날짜), why: {}, moveOk: false, sep: false, 처음: { 이름: b.이름 || '', 참가비: b.참가비 || '', 보장: b.보장 || '', 레지마감: b.레지마감 || '' }, 무시각: !!same && !b.시작 };
    if (same && !p) d.대신 = [keyOf(t)]; d.see = d.그림 ? '/api/pic/' + d.그림 : d.사진; cur = '';
  }
  const blank = () => { d = { id: '', ver: 0, day: OH.TODAY, 이름: '', 시작: '', 참가비: '', 보장: '', 레지마감: '', 레벨: '', 때: '', 구조: [], 그림: '', 사진: '', 대신: [], why: {}, see: '', from: '' }; };
  const NEWPIC = '포스터는 확인 중입니다. 시간과 참가비는 먼저 나갑니다';
  function photo(file, to) {
    if (!file) return; if (to && posts[to]) return shoot(file, posts[to]); if (!d || scr !== 'form') return shoot(file);
    if (d.see && /^blob:/.test(d.see)) URL.revokeObjectURL(d.see);
    const me = d, no = me.picNo = (me.picNo || 0) + 1; Object.assign(me, { see: URL.createObjectURL(file), 그림: '', 사진: '', picSt: '사진을 올리는 중입니다', newPic: true });
    me.wait = A.pic(file, pid()).then(j => { if (me.picNo !== no) return; me.wait = null;
      if (j.ok) { me.그림 = j.id; me.picSt = j.st === 'ok' ? '' : NEWPIC; }
      else me.picSt = j.code === 'net' ? '그림은 인터넷이 이어진 뒤 다시 올려 주세요. 글은 올라갑니다' : j.msg;
      const e = document.getElementById('bs_pic'); if (e && d === me) e.textContent = me.picSt; });
    go('form');
  }
  const dup = () => {
    if (!d || d.id || d.same) return null; const a = toursOn(d.day).filter(t => norm(t.이름) === norm(d.이름) && norm(d.이름)); return a.find(t => t.시작 === d.시작) || (a.length === 1 && norm(d.이름) !== norm(ANY) ? a[0] : null); };
  const say = f => `<small class="bs-why" data-why="${f}" role="alert">${esc(d.why[f] || '')}</small>`;
  const inp = (f, t, x) => `<label class="bs-f${d.why[f] ? ' bad' : ''}">${t}<input data-f="${f}" value="${esc(d[f] || '')}" ${x || ''}>${say(f)}</label>`;
  const hid = () => !!h.noMoney && h.noMoney({ 펍: pid(), 이름: (d || {}).이름 || '' });
  const look = () => { const v = { 펍: pid(), 이름: d.이름, 참가비: fee(d.참가비), 보장: gtd(d.보장) }, a = d.참가비 && h.feeText((h.shown ? h.shown(v) : v).참가비 || ''), g = d.보장 && h.gtdText(v), c = close(); return [a, g, c && '레지 마감 ' + h.lvText(c)].filter(Boolean).join(' · '); };
  const moved = () => { const m = own(); return m && !d.moveOk && !d.마감손 && d.레지마감 ? m.moved(d) : null; };
  const moveHtml = () => { const m = moved(); return m ? `<div class="band soft" id="bs_move" role="alert">시작을 ${m.글} ${m.n > 0 ? '늦추셨습니다' : '당기셨습니다'}. 레지 마감도 ${esc(m.앞)}에서 <b>${m.때}</b>으로 ${m.n > 0 ? '늦출까요?' : '당길까요?'}<div class="bs-2">${btn('move', '같이 옮기기', 'main', 'data-yes="1"')}${btn('move', '마감은 그대로')}</div></div>` : ''; };
  const hour = t => esc(t.시작 ? t.시작.replace(/^0/, '').replace(':00', '시').replace(/:(\d\d)$/, '시 $1분') : '그') + ' 대회';
  const dupIn = () => { const u = dup(); if (!u) return ''; d.dupSeen = true; return `<div class="band soft" role="status"><b>${dayW(d.day)}에 이미 ‘${line(u)}’ 대회가 있습니다.</b><div class="bs-2">${btn('dup', hour(u) + ' 고치기', 'main', 'data-v="0"')}${btn('dup', '하나 더 올리기', '', 'data-v="1"')}</div></div>`; }, dupHtml = () => `<div id="bs_dup">${dupIn()}</div>`;

  let down = false, partT = 0; const part2 = () => { clearTimeout(partT); partT = setTimeout(() => { if (down) return part2(); if (scr !== 'form' || !d || S.tab !== 'store') return; const a = document.getElementById('bs_dup'), b = document.getElementById('bs_mv'); if (a) a.innerHTML = dupIn(); if (b) b.innerHTML = moveHtml(); }, 300); };
  ['pointerdown', 'pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { down = n === 'pointerdown'; }, true));

  document.addEventListener('click', e => { const i = e.target; if (S.tab !== 'store' || !i || i.type !== 'file' || i.dataset.f !== 'pic' || i._oh) return; i._oh = true; i.addEventListener('change', () => { if (!i.isConnected && i.files && i.files[0]) { photo(i.files[0], i.dataset.to); OH.render(); } }); }, true);
  const wonSay = v => { const s = String(v || '').replace(/[,\s원]|GTD/gi, ''), m = /^(\d+(?:\.\d+)?)(만|억)?$/.exec(s); if (!m || !+m[1]) return ''; const n = m[2] === '억' ? m[1] * 1e4 : m[2] || +m[1] < 1e4 ? +m[1] : m[1] / 1e4, e = Math.floor(n / 1e4), r = Math.round((n - e * 1e4) * 10) / 10; return `${e ? e.toLocaleString('en-US') + '억 ' : ''}${r || !e ? r.toLocaleString('en-US') + '만 ' : ''}원이 맞나요?`; };
  function form() {
    if (!d) { scr = 'home'; return home(); } const days = []; for (let i = 0; i < 15; i++) days.push(h.addDay(OH.TODAY, i)); if (!days.includes(d.day)) days.unshift(d.day);
    return `${head(d.same || d.id ? '대회 고치기' : '이대로 올릴까요?', d.same || d.id ? 'home' : 'pick')}${note()}
      ${dupHtml()}${d.from ? `<p class="bs-s">${esc(d.from)} 대회를 그대로 가져왔습니다. <b>바뀐 것만</b> 고쳐 주세요.</p>` : d.newPic && !d.same && !d.id ? '<p class="bs-s">포스터를 보시고 칸을 채워 주세요. 모르는 칸은 비워 두셔도 됩니다.</p>' : ''}
      <div class="bs-form" data-form="store"><div class="bs-po">${d.see ? `<a href="${esc(d.see)}" target="_blank" rel="noopener" aria-label="포스터 크게 보기"><img src="${esc(d.see)}" alt="올릴 포스터"></a>` : ''}<div>${d.see && !d.newPic && !d.same ? '<p class="bs-warn">포스터에 적힌 날짜를 봐 주세요</p>' : ''}<p class="bs-s" id="bs_pic" role="status">${esc(d.picSt || '')}</p><p class="bs-s">${PICS}</p>${say('그림')}${A.has('pic') ? pickFile(d.see ? '다른 사진으로' : '포스터 사진 넣기') : ''}${d.see ? btn('nopic', '사진 빼기') : ''}</div></div>
      ${inp('이름', '대회 이름', 'maxlength="40" autocomplete="off"')}
      <div class="bs-two"><label class="bs-f${d.why.날짜 ? ' bad' : ''}">날짜<select data-f="day">${days.map(x => `<option value="${x}" ${x === d.day ? 'selected' : ''}>${dayW(x)}</option>`).join('')}</select>${say('날짜')}</label>${inp('시작', '시작 시각', 'type="time"')}</div>
      <div id="bs_mv">${moveHtml()}</div>
      <div class="bs-two">${inp('참가비', '참가비', 'maxlength="60" autocomplete="off" placeholder="예: 5만"')}${inp('보장', 'GTD', 'maxlength="40" autocomplete="off" placeholder="예: 300만"')}</div>${hid() ? '<p class="bs-s">금액은 손님 화면에 글로 나가지 않고 포스터로만 보입니다.</p>' : ''}<p class="bs-s" id="bs_won" role="status">${d.보장 ? 'GTD ' + wonSay(d.보장) : ''}</p>
      <div class="bs-two">${inp('레벨', '레지 마감 레벨', 'inputmode="numeric" maxlength="2" autocomplete="off" placeholder="예: 12"')}${inp('때', '레지 마감 시각', 'type="time"')}</div>${say('레지마감')}
      <p class="bs-look">손님에게 보이는 글: <b id="bs_look">${esc(look() || '아직 없음')}</b></p>
      <details class="bs-help" ${d.more ? 'open' : ''}><summary>더 적기 (블라인드 시간)</summary><p class="bs-s">적어 두시면 지금 몇 레벨인지 저절로 셉니다.</p>${d.구조.map((r, i) => `<div class="bs-lv">${['부터', '까지', '분'].map(k => `<label>${k === '분' ? '분' : '레벨 ' + k}<input inputmode="numeric" maxlength="3" data-lv="${i}" data-k="${k}" value="${esc(r[k] || '')}"></label>`).join('')}</div>`).join('')}${btn('lv', '한 줄 더하기')}${say('구조')}</details></div>
      <div class="bs-send">${btn('send', d.sending ? '올리는 중입니다' : '이대로 올리기', 'main bs-go', d.sending ? 'disabled' : '')}</div>`;
  }

  const LONG = { 이름: 40, 참가비: 60, 보장: 40, 레지마감: 30 };
  const kept = (x, body) => Object.keys(LONG).filter(k => x.처음 && x.처음[k] && x[k] === x.처음[k] && !(k === '레지마감' && x.마감손) && String(body[k] || '').length > LONG[k]).concat(x.무시각 && !x.시작 ? '시작' : []);
  async function send() {
    const me = d; if (!me || me.sending) return; me.why = {}; if (!me.이름.trim()) me.why.이름 = '대회 이름을 적어 주세요'; if (!me.시작 && !me.무시각) me.why.시작 = '시작 시각을 골라 주세요';
    if (Object.keys(me.why).length) { if (scr !== 'form') go('form'); return whyShow(); } if (moved()) { OH.render(); const e = document.getElementById('bs_move'); if (e) { e.scrollIntoView({ block: 'center' }); e.classList.add('hit'); } return; }
    if (!me.quick && !me.dupOk && !me.dupSeen && dup()) { OH.render(); const e = document.getElementById('bs_dup'); if (e) { e.scrollIntoView({ block: 'center' }); e.firstChild.classList.add('hit'); } return; }
    if (me.wait) { me.sending = true; OH.render(); await me.wait; me.sending = false; if (d !== me) return; if (me.quick && me.picErr) { d = null; go('quick'); OH.render(); return; } }
    const x = d, u = dup(), f = fee(x.참가비), g = x.구조.map(r => ({ 부터: +r.부터, 까지: +r.까지, 분: +r.분 })).filter(r => r.부터 && r.까지 && r.분), body = {};
    if (u && !x.sep) { const p = posts[u.id]; if (p) { x.id = p.id; x.ver = p.ver; x.대신 = (p.body.대신 || []).slice(); } else { x.대신 = [keyOf(u)]; x.src = u; x.same = true; }
      if (!x.newPic) { const b = p ? (p.next ? p.next.body || p.next : p.body) : u; x.그림 = b.그림 || (/^\/api\/pic\//.test(b.임시사진 || '') ? b.임시사진.slice(9) : ''); x.사진 = ours(b.사진); } }
    const all = { 이름: x.이름.trim(), 시작: x.시작, 참가비: f, 바이인원: /^[\d,]+$/.test(f) ? +f.replace(/,/g, '') : 0, 보장: gtd(x.보장), 레지마감: close(), 구조: g, 그림: x.그림, 사진: x.그림 ? '' : x.사진, 대신: x.대신 };
    Object.keys(all).forEach(k => { const v = all[k]; if (Array.isArray(v) ? v.length : v) body[k] = v; }); const keep = kept(x, body);
    const isNew = !x.id; if (isNew) x.id = A.newId('o'); const was = posts[x.id], to = { id: x.id, kind: 'tour', day: x.day, ver: x.ver, body, st: 'late', at: Date.now(), sent: true };
    fresh = { id: x.id, did: 'save', auto: !!x.auto, isNew: isNew || !was || was.st === 'gone', say: '올리는 중입니다' }; posts[x.id] = to; cur = x.id;
    if (x.same && x.src && !posts[x.src.id] && x.src.id !== x.id) { const n = Object.assign({}, toTour(to)); Object.values(OH.BLOCKS).forEach(b => { try { if (b.onTourEdit) b.onTourEdit(x.src, n); } catch (e) { console.warn(e); } }); }
    sync(); const keepDraft = d, f0 = fresh; go('tour'); d = keepDraft; fresh = f0; undo = f0.isNew ? [] : [x.id];
    if (!A.put('post/save', { place: pid(), id: x.id, kind: 'tour', day: x.day, ver: x.ver, body, keep }, x.id)) msg = '이 폰에 저장할 자리가 없습니다. 화면을 닫지 마시고 잠시 기다려 주세요';
    OH.render();
  }
  function whyShow() { OH.render(); const e = document.querySelector('#list .bs-f.bad'); if (e) { e.scrollIntoView({ block: 'center' }); const i = e.querySelector('input,select'); if (i) i.focus({ preventScroll: true }); } }


  const looking = new Set();
  const d0 = p => d && d.id === p.id && /확인 중/.test(d.picSt || '');
  function tour() {
    const p = posts[cur], c = RW(B.tourById(cur)), t = p ? toTour(p, !!p.next) : c; if (!t) { scr = 'home'; return home(); }
    const gone = p && p.st === 'gone' || fresh && fresh.did === 'gone', st = p ? stat(t) : stat(c), me = fresh && (fresh.id === cur || fresh.did === 'gone') ? fresh : null;
    const sent = !gone && p && (p.st === 'no' || backed(p)), stuck = me && me.cut && p && /^(late|gone)$/.test(p.st);
    const top = gone ? (stuck ? '아직 못 내렸습니다' : (p ? p.body.취소 : me && me.how === 'cancel') ? '취소했습니다' : '내렸습니다') : me && sent ? (p.st === 'no' ? '확인 뒤 돌려보냈습니다' : p.next ? '고친 것을 돌려보냈습니다' : '포스터를 돌려보냈습니다') : me ? (p.st === 'late' ? (stuck ? '아직 못 올렸습니다' : me.late ? LATE : me.say) : p.next || p.st === 'wait' ? '확인하고 올려 드립니다' : '올라갔습니다 · ' + at(p.at)) : line(t);
    const v = Object.assign({}, t, { 보장: t.보장 || null }), draw = () => { const o = S.openT; S.openT = null; try { return h.oRow(v, { date: t.날짜 !== OH.TODAY }); } finally { S.openT = o; } }, pic = canSee(t), later = p && (p.st === 'late' ? !!p.body.그림 && (d0(p) || looking.has(p.body.그림)) : newpic(p)), small = gone ? '' : !me || sent || p.next || p.st === 'wait' && p.say ? st[1] : held(p) ? whenSay(p) : '';
    return `${head(dayW(t.날짜))}${note()}${clash && clash.id === cur ? `<div class="bs-2" style="margin:0 0 12px">${btn('mine', '내 것으로 바꾸기')}${btn('theirs', '그대로 두기')}</div>` : ''}<div class="bs-top ${gone ? 'no' : st[0]}" role="status"><b>${esc(top)}</b>${small ? `<small>${esc(small)}</small>` : ''}${!gone && whyWait(p) ? `<small>${esc(whyWait(p))}</small>` : ''}</div>
      ${gone ? `<p class="bs-s">${stuck ? '손님 화면은 아직 그대로입니다.' : top === '취소했습니다' ? '손님 화면에 ‘취소됨’으로 보입니다.' : me && me.seen === false ? '손님 화면에 안 보입니다.' : '손님 화면에서 빠집니다.'}</p>` : `<h2>${stuck ? '손님 화면은 아직 그대로입니다' : sent && p.st === 'no' ? '지금은 손님 화면에 안 보입니다' : sent && p.next ? (held(p) ? '' : '지금은 앞의 것이 보입니다. ') + '아래는 돌려보낸 것입니다' : p && (p.st === 'wait' || p.next) ? '확인이 끝나면 이렇게 나갑니다' : '손님 화면에 이렇게 나갑니다'}</h2><div class="bs-pv" inert>${draw()}${pic ? `${later ? `<p class="bs-cap">${NEWPIC}</p>` : ''}<img class="${later ? 'wait' : ''}" src="${esc(pic)}" alt="포스터">` : ''}</div>${held(p) || waiting(p) || stuck || p && p.st === 'no' ? '' : '<p class="bs-s">손님 화면에는 보통 몇 분 안에 바뀝니다.</p>'}`}
      ${!gone && p && p.st !== 'late' && p.day > OH.TODAY && (held(p) ? !waiting(p) || backed(p) : p.body.기다림 === 2) && A.has('tour') ? btn('show', held(p) ? '지금 바로 보이기' : '다시 기다리게 하기', 'bs-w', `data-id="${esc(p.id)}" data-v="${held(p) ? 1 : 0}"`) : ''}
      ${ask === 'cancel' ? `<div class="band soft" role="alert">${shown(p) ? '손님 화면에 ‘취소됨’으로 보입니다.' : '지금 손님 화면에 안 보이는 대회입니다.'} 취소할까요?<div class="bs-2">${btn('cancel', '네, 취소합니다', 'main', 'data-yes="1"')}${btn('no', '아니요')}</div></div>` : ''}
      ${!gone && backed(p) && noPic(p) ? repic(p) : ''}
      ${fresh && fresh.auto && fresh.id === cur && !gone && p && p.st !== 'late' && shot && shot.see ? btn('nextday', `${dayW(h.addDay(OH.TODAY, 1))} 포스터였으면 누르기`, 'bs-w') : ''}
      <div class="bs-2">${gone ? '' : btn('down', '바로 내리기', 'bs-red') + btn('edit', '고치기', '', `data-id="${esc(cur)}"`)}${undo.length && (gone || (posts[cur] || {}).st !== 'no') ? btn('undo', gone ? '되돌리기' : '고치기 전으로 되돌리기') : ''}${!gone && t.날짜 === OH.TODAY && ask !== 'cancel' && A.has('tour') ? btn('cancel', '이 대회 취소') : ''}</div>
      ${gone ? '' : t.날짜 === OH.TODAY && A.has('desk') ? btn('go', '지금 숫자 바꾸기', 'bs-w', 'data-v="count"') : ''}${btn('go', '첫 화면으로', 'main bs-w', 'data-v="home"')}`;
  }

  function takeDown(how) {
    const id = cur, p = posts[id], t = p ? toTour(p) : RW(B.tourById(id)), now = Date.now(), jobs = []; if (!t) return; const era = how === 'erase';
    const put = (path, body, k) => { A.put(path, Object.assign({ place: pid() }, body), k); jobs.push(k); };
    if (p && p.st !== 'gone') {
      const cov = era && part() ? part().orig().filter(o => o.펍 === pid() && part().covers(Object.assign({ 대신: [] }, t), o)) : [];
      cov.forEach(o => hide(o, true)); put('post/gone', { id, ver: p.ver, how }, id); posts[id] = Object.assign({}, p, { st: 'gone', next: null, at: now, body: era || !shown(p) ? p.body : Object.assign({}, p.body, { 취소: now }) });
    } else hide(t, era);
    function hide(o, 지움) {
      const k = keyOf(o), old = Object.values(posts).find(x => x.kind === 'cancel' && x.body.k === k), cid = old ? old.id : A.newId('c'), body = Object.assign({ k, 이름: RW(o).이름 || '', 시작: o.시작 || '' }, 지움 ? { 지움: true } : {});
      put('post/save', { id: cid, kind: 'cancel', day: o.날짜, ver: old ? old.ver : 0, body }, cid); posts[cid] = { id: cid, kind: 'cancel', day: o.날짜, ver: old ? old.ver : 0, body, st: 'late', at: now };
    }
    sync(); go('tour'); fresh = { id, did: 'gone', how, t, seen: !p || p.st === 'gone' || shown(p) }; undo = jobs;
  }
  function back() {
    undo.slice().reverse().forEach(id => { const p = posts[id]; A.put('post/back', { place: pid(), id, ver: p ? p.ver : 0 }, id); }); undo = []; const was = fresh; go('home'); msg = was && was.did === 'gone' ? '되돌렸습니다. 다시 보입니다' : '고치기 전으로 되돌렸습니다'; loadedAt = 0; setTimeout(load, 700);
  }


  function count() {
    const DK = OH.BLOCKS.desk, T = DK && DK.toursOf ? DK.toursOf(pid()) : toursOn(OH.TODAY), top = post() ? head('지금 숫자 바꾸기') : head(esc(seat().name), false);
    if (!A.has('desk')) return `${top}<p class="bs-none">지금은 쓸 수 없는 기능입니다</p>`;
    if (!T.length || !OH.BLOCKS.desk) return `${top}${note()}<p class="bs-none">오늘 잡힌 대회가 없습니다</p>${post() ? btn('go', '오늘 대회 올리기', 'main bs-w', 'data-v="pick"') : `<p class="bs-s">사장님 폰에서 대회를 올리시면 여기에 나옵니다.</p>${btn('reload', '다시 보기', 'main bs-w')}`}`;
    return `${top}${note()}<div class="bs-dk">${OH.BLOCKS.desk.ownerTabs.view(pid())}</div>`;
  }
  function history_() {
    const seen = new Set(), rec = OH.store.obj('리모컨'), cnt = OH.BLOCKS.desk && OH.BLOCKS.desk.test && OH.BLOCKS.desk.test.count, from = h.addDay(OH.TODAY, -30);
    const a = B.toursOf(pid()).map(RW).filter(t => t.날짜 < OH.TODAY && t.날짜 >= from).concat(Object.values(posts).filter(p => p.kind === 'tour' && p.st === 'gone' && p.body.취소 && p.day < OH.TODAY).map(p => toTour(p))).filter(t => !seen.has(t.id) && seen.add(t.id)).sort((x, y) => y.날짜.localeCompare(x.날짜) || h.byTime(x, y));
    const en = t => { const r = rec[t.id]; try { const c = r && Array.isArray(r.ev) && r.ev.length && cnt(r); return c ? '엔트리 ' + c.엔 : ''; } catch (e) { return ''; } };
    let day = ''; return `${head('지난 기록')}${note()}${a.length ? '<p class="bs-s">누르시면 그 대회를 그대로 다시 쓸 수 있습니다.</p>' : '<p class="bs-none">한 달 안에 올린 대회가 없습니다</p>'}${a.map(t => { const n = t.날짜 !== day ? `<h2>${dayW(day = t.날짜)}</h2>` : ''; return n + card(t, 'use', [money(t), t.취소 ? '취소됨' : '', en(t)].filter(Boolean).join(' · ') || '적힌 값이 없습니다'); }).join('')}`;
  }
  const seenW = s => s === OH.TODAY ? '오늘 씀' : s ? h.md(s) + '에 마지막으로 씀' : '아직 안 씀';
  const BOSS = () => isShop() ? '사장님' : '담당자';
  let hosted = false; const byKind = (shop, host) => { if (A.seats.length) hosted = A.seats.every(s => s.kind === 'host'); return hosted ? host : shop; }, tabName = () => { document.title = byKind('우리 매장', '대회사') + ' | 오버레이 사냥꾼'; };
  let openN = '';

  const cutKeep = () => OH.store.set('매장_끊을폰', cuts.map(c => ({ id: c.id, place: c.place, tv: c.tv })));
  async function cutNow(c) {
    if (c.going || !cuts.includes(c)) return; c.going = true; clearTimeout(c.timer); const j = await A.call('acct/cut', { place: c.place, phone: c.id }); c.going = false; const dead = !c.tv && (j.links || j.code === 'none' && !!(link || phones && phones.invites.length));
    if (j.code === 'net' || j.status === 429 || j.status >= 500) { if (scr === 'phones') msg = '인터넷이 이어지면 내보냅니다. 이 화면을 다시 열어 주세요'; c.timer = setTimeout(() => cutNow(c), 15000); }
    else { cuts = cuts.filter(x => x !== c); cutKeep(); if (c.place === pid() && scr === 'phones') { msg = j.ok ? c.tv ? '끊었습니다' : '내보냈습니다. 그 직원이 올린 포스터는 그대로 있습니다' + ((j.tvs || []).length ? `. 그 직원이 붙인 ${esc(j.tvs.join(', '))} 화면도 같이 끊었습니다` : '') + (dead ? '. 안 쓴 초대 링크도 함께 못 쓰게 했습니다. 필요하면 새로 만들어 주세요' : '') : j.code === 'none' ? dead ? '안 쓴 초대 링크도 함께 못 쓰게 했습니다. 필요하면 새로 만들어 주세요' : '' : esc(j.msg); if (dead) { link = null; if (phones) phones.invites = []; } if (phones && (j.ok || j.code === 'none')) phones.phones = phones.phones.filter(f => f.id !== c.id); } }
    if (scr === 'phones' && S.tab === 'store') { soft(); if (j.ok || j.code === 'none') list(); }
  }
  const cutAll = () => cuts.slice().forEach(cutNow);

  const cutBye = () => cuts.forEach(c => { if (c.bye) return; c.bye = true; clearTimeout(c.timer); if (!c.going && navigator.sendBeacon) navigator.sendBeacon('/api/acct/cut', new Blob([JSON.stringify({ place: c.place, phone: c.id })], { type: 'application/json' })); });
  document.addEventListener('visibilitychange', () => document.hidden ? cutBye() : cutAll()); addEventListener('pagehide', cutBye); addEventListener('pageshow', e => { if (e.persisted) cutAll(); }); addEventListener('online', cutAll); if (cuts.length) setTimeout(cutAll, 1500);
  document.addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.fold; if (!k) return; if (k[0] === 'n') openN = e.target.open ? k : openN === k ? '' : openN; else openD = e.target.open ? k : openD === k ? '' : openD; }, true);
  function people() {
    const host = !isShop(); if (!A.can('boss')) return `${head('직원 초대')}<p class="bs-none">${BOSS()}만 할 수 있습니다</p>`;
    return `${host ? `<div class="bs-h"><button type="button" class="bs-back" data-tab="host">‹ 뒤로</button><h1>직원 초대 · 내보내기</h1></div>` : head('직원 초대 · 내보내기')}${note()}
      ${link ? `<div class="box"><b>이 링크를 직원 카톡으로 보내 주세요. 직원은 링크를 누르고 구글로 로그인하면 됩니다.</b><p class="bs-url" id="bs_url">${esc(link.url)}</p><p class="bs-s">링크 하나에 한 사람만 이어지고, 한 번 쓰면 끝납니다. 24시간 안에 눌러야 합니다.</p><div class="bs-2">${navigator.share ? btn('share', '카톡으로 보내기', 'main') : ''}${btn('copy', link.copied ? '복사했습니다' : '복사하기', navigator.share ? '' : 'main')}</div></div>` : A.has('invite') ? btn('invite', '직원 초대 링크 만들기', 'main bs-w') + `<p class="bs-s">직원도 ${host ? '대회와 포스터를' : '포스터를'} 바로 올릴 수 있습니다.</p>` : ''}
      <h2>이어진 사람</h2><p class="bs-s">내보내면 그 사람의 모든 기기에서 바로 막히고, ${host ? '' : '그 사람이 붙인 매장 TV 와 '}아직 안 쓴 초대 링크도 같이 끊깁니다. 올린 포스터는 그대로 남습니다.</p>
      ${phones === null ? '<p class="bs-none">불러오는 중입니다</p>' : phones.phones.map(f => `<div class="box"><b>${esc(f.nick || '이름 없음')}</b>${f.me ? ' <span class="tag live">나</span>' : ''}<p class="bs-s">${f.role === 'boss' ? BOSS() : f.role === 'tv' ? '매장 TV · 보기만' : f.post ? '직원' : '직원 · 숫자만'} · ${seenW(f.seen)}${f.made && !f.me ? ' · ' + h.md(h.iso(new Date(f.made))) + '에 이음' : ''}</p>${f.me ? '' : cuts.some(c => c.id === f.id && c.place === pid()) ? `<div class="bs-cut" role="status"><span>${f.role === 'tv' ? '이 TV 를 끊습니다' : '내보냅니다'}</span>${btn('uncut', '취소', 'main', `data-id="${esc(f.id)}"`)}</div>` : btn('cut', f.role === 'tv' ? '끊기' : '내보내기', 'bs-red bs-w0', `data-id="${esc(f.id)}"`) + `<details class="bs-more" data-fold="n${esc(f.id)}" ${openN === 'n' + f.id ? 'open' : ''}><summary>별명 바꾸기${f.role === 'boss' || host ? '' : ' · 맡길 일'}</summary><div data-form="store"><input data-nick="${esc(f.id)}" maxlength="12" autocomplete="off" aria-label="별명" value="${esc(f.nick || '')}"><p class="bs-s">사람 이름 말고 ‘카운터 직원’처럼 적어 주세요.</p></div><div class="bs-2">${btn('nick', '이 별명으로', '', `data-id="${esc(f.id)}"`)}${f.role === 'boss' || host ? '' : btn('may', f.post ? '숫자만 맡기기' : '포스터도 올리게 하기', '', `data-id="${esc(f.id)}" data-v="${f.post ? 0 : 1}"`)}</div></details>`}</div>`).join('')}
      ${phones && phones.invites.length ? `<h2>아직 안 쓴 링크</h2><p class="bs-s">누가 나가거나 내보내지면 여기 링크는 모두 못 쓰게 됩니다. 그때는 새로 만들어 주세요.</p>${phones.invites.map(i => `<div class="box"><p class="bs-s">${i.role === 'boss' ? BOSS() : '직원'} 링크 · ${esc(dayW(h.iso(new Date(i.exp))))} ${at(i.exp)}까지</p>${btn('cutlink', '이 링크 못 쓰게 하기', '', `data-id="${esc(i.id)}"`)}</div>`).join('')}` : ''}
      <h2>새 폰 · 다른 브라우저</h2><p class="bs-s">새 폰에서 <b>${esc(location.host.replace(/^www\./, ''))}/in/</b> 을 열고 같은 구글 계정으로 로그인하시면 됩니다.</p><a class="btn bs-w" href="/my/?p=login">모든 기기 로그아웃</a>`;
  }
  async function list() { const j = await A.call('acct/list?place=' + pid()); if (j.ok) phones = j; else { phones = phones || { phones: [], invites: [] }; msg = esc(j.code === 'net' ? '인터넷을 확인하고 다시 눌러 주세요' : j.msg); } if (scr === 'phones') OH.render(); }
  const doing = async (path, body, f) => { const j = await A.call(path, Object.assign({ place: pid() }, body)); msg = j.ok ? '' : esc(j.code === 'net' ? '인터넷을 확인하고 다시 눌러 주세요' : j.msg); if (j.ok && f) f(j); if (scr === 'phones') { OH.render(); if (j.ok) list(); } };


  function view() {
    const s = seat();
    if (!s && A.stops.length) return `<div class="bs">${head(byKind('우리 매장', '대회사'), false)}<div class="band" role="alert">${esc(A.stops.join(', '))} · 지금 정지된 상태입니다. 연결이 끊긴 것은 아니고 올리신 것도 그대로 있습니다. 다시 여시려면 오버레이 사냥꾼에 물어봐 주세요.</div><a class="btn main bs-w" href="/ad/" data-old>물어보기</a>${FOOT()}</div>`;
    if (!s) return `<div class="bs">${head(byKind('우리 매장', '대회사'), false)}${cutSay ? note() : ''}<p>${asked ? '로그인이 풀렸거나 이어진 ' + byKind('매장이', '대회사가') + ' 없습니다. 구글로 다시 로그인해 주세요.' : '여는 중입니다'}</p>${asked ? '<p class="bs-s">로그인해도 ' + byKind('매장이', '대회사가') + ' 안 나오면 새 초대 링크를 받아 주세요. 올리신 포스터는 그대로 있습니다.</p>' : ''}${asked ? '<a class="btn main bs-w" href="/in/">구글로 로그인하기</a>' : ''}${FOOT()}</div>`;
    if (!s.live) return `<div class="bs">${head(esc(s.name), false)}<div class="band">지금은 쓸 수 없습니다. 오버레이 사냥꾼에 물어봐 주세요</div><a class="btn main bs-w bs-go" href="/ad/" data-old>물어보기</a></div>`;
    pubIn(); if (!isShop() && scr !== 'phones') scr = 'phones'; else if (isShop() && !post()) scr = 'count'; else if (!scr) scr = 'home'; if (/^(pick|form|quick)$/.test(scr) && !A.has('tour')) { scr = 'home'; msg = '지금은 쓸 수 없는 기능입니다'; }
    if (scr === 'phones' && phones === null) setTimeout(list, 0);
    return `<div class="bs${A.can('boss') ? '' : ' staff'}" data-scr="${scr}">${{ home, pick, form, quick, tour, count, past: history_, phones: people }[scr]()}${SAY()}${FOOT()}</div>`;
  }
  function act(a, x) {
    taps++;
    if (a === 'go' && x.v === 'count' && (A.seat() || {}).now) { location.href = '/count/'; return; }
    if (a === 'go') { if (x.v === 'phones') { phones = null; link = null; } if (x.v !== 'form') d = null; if (x.v === 'home') shot = null; go(x.v); if (x.v === 'home' && Date.now() - loadedAt > 30000) refresh(); }
    else if (a === 'again') { const y = lastDay(); if (y.a.length === 1) { fill(y.a[0], OH.TODAY); go('form'); } else go('pick'); }
    else if (a === 'use' || a === 'edit') { const t = a === 'edit' && posts[x.id] ? toTour(posts[x.id], true) : RW(B.tourById(x.id)) || posts[x.id] && toTour(posts[x.id]); if (!t) return; fill(t, a === 'edit' ? t.날짜 : OH.TODAY, a === 'edit'); go('form'); }
    else if (a === 'blank') { blank(); go('form'); } else if (a === 'other') { if (!shot) return; blank(); d.day = shot.day; d.이름 = ANY; wear(); d.quick = false; go('form'); }
    else if (a === 'day') { if (!shot || d && d.sending) return; setDay(x.v); } else if (a === 'more' || a === 'hr') { if (!shot) return; shot.more = true; shot.hr = a === 'hr' ? +x.v : null; setTimeout(() => { const e = document.getElementById('bs_more'); if (e) e.scrollIntoView({ block: 'nearest' }); }, 0); }
    else if (a === 'nextday') { if (!shot || !fresh || !fresh.auto) return; undo = [fresh.id]; back(); d = null; go('quick'); setDay(h.addDay(OH.TODAY, 1)); } else if (a === 'newone') { if (shot) shot.step = 'when'; }
    else if (a === 'puton' || a === 'same') { const t = shot && (a === 'same' && shot.had && shot.had.id === x.id ? shot.had : RW(B.tourById(x.id)) || posts[x.id] && toTour(posts[x.id])); if (!t || d && d.sending) return; if (x.d) shot.day = x.d; stick(t, a === 'puton'); return false; }
    else if (a === 'at') { if (!shot || d && d.sending) return; blank(); d.day = shot.day === OH.TODAY && x.v < '06:00' && new Date().getHours() >= 6 ? h.addDay(OH.TODAY, 1) : shot.day; d.이름 = ANY; d.시작 = x.v; { const l = alike(d.day, shot.had), o = past(30).find(t => t.시작 === x.v); if (o && !l.some(t => t.시작 === x.v)) { const b = RW(o); d.이름 = b.이름 || ANY; d.레지마감 = b.레지마감 || ''; } } d.sep = true;
      wear(); send(); return false; } else if (a === 'see') { cur = x.id; go('tour'); }
    else if (a === 'nopic') { d.picNo = (d.picNo || 0) + 1; Object.assign(d, { see: '', 그림: '', 사진: '', picSt: '', newPic: false, wait: null }); }
    else if (a === 'move') { const m = moved(); if (m && x.yes) { d.레지마감 = m.마감; d.때 = m.때; } d.moveOk = true; }
    else if (a === 'lv') { const l = d.구조[d.구조.length - 1]; if (d.구조.length < 20) d.구조.push({ 부터: l && +l.까지 ? +l.까지 + 1 : d.구조.length ? '' : 1, 까지: '', 분: l ? l.분 : '' }); d.more = true; }
    else if (a === 'dup') { d.sep = x.v === '1'; d.dupOk = true; send(); return false; } else if (a === 'send') { send(); return false; }
    else if (a === 'down') takeDown('erase'); else if (a === 'cancel') { if (x.yes) takeDown('cancel'); else ask = 'cancel'; } else if (a === 'no') ask = ''; else if (a === 'undo') back(); else if (a === 'reup') { const p = posts[x.id]; if (!p) return; const k = (p.body.대신 || []).concat(keyOf(toTour(p))); undo = Object.values(posts).filter(c => c.kind === 'cancel' && c.st !== 'gone' && c.day === p.day && k.includes(c.body.k)).map(c => c.id).concat(p.id); fresh = { did: 'gone' }; back(); }
    else if (a === 'rest') { if (!x.yes) { ask = 'rest'; setTimeout(() => { const e = document.querySelector('#list [data-yes]'); if (e) e.scrollIntoView({ block: 'center' }); }, 0); return; } const id = `r-${pid()}-${OH.TODAY}`, o = posts[id]; posts[id] = { id, kind: 'rest', day: OH.TODAY, ver: o ? o.ver : 0, body: {}, st: 'late', at: Date.now() }; A.put('post/save', { place: pid(), id, kind: 'rest', day: OH.TODAY, ver: posts[id].ver, body: {} }, id); sync(); go('home'); }
    else if (a === 'memo') memoPut();
    else if (a === 'unrest') { const id = `r-${pid()}-${OH.TODAY}`, o = posts[id]; if (o) { A.put('post/gone', { place: pid(), id, ver: o.ver, how: 'erase' }, id); posts[id] = Object.assign({}, o, { st: 'gone' }); sync(); } go('home'); }
    else if (a === 'mine') { const c = clash, o = c && posts[c.id]; if (!o) return; posts[c.id] = Object.assign({}, o, { day: c.day, body: c.body, next: null, st: 'late', at: Date.now() }); A.put('post/save', { place: pid(), id: c.id, kind: 'tour', day: c.day, ver: o.ver, body: c.body, keep: c.keep }, c.id); sync(); go('tour'); fresh = { id: c.id, did: 'save', say: '올리는 중입니다' }; undo = [c.id]; } else if (a === 'theirs') { clash = null; msg = ''; }
    else if (a === 'show') { const p = posts[x.id], on = x.v === '1'; if (!p) return; posts[p.id] = Object.assign({}, p, { when: 0, body: Object.assign({}, p.body, { 기다림: on ? 2 : 1 }) }); A.put('post/show', { place: pid(), id: p.id, ver: p.ver, on }, p.id); }
    else if (a === 'reload') load();
    else if (a === 'invite') { doing('acct/invite', { role: 'staff', post: 1 }, j => { link = j; }); return false; }
    else if (a === 'share') { navigator.share({ text: seat().name + ' 직원 초대 링크입니다. 누르고 구글로 로그인하시면 됩니다.', url: link.url }).catch(() => { }); return false; }
    else if (a === 'copy') { const ok = () => { link.copied = true; OH.render(); }, hand = () => { const r = document.createRange(); r.selectNodeContents(document.getElementById('bs_url')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); if (document.execCommand('copy')) ok(); }; if (navigator.clipboard) navigator.clipboard.writeText(link.url).then(ok, hand); else hand(); return false; }
    else if (a === 'may') { doing('acct/set', { phone: x.id, post: +x.v }); return false; } else if (a === 'cut') { if (cuts.some(c => c.id === x.id && c.place === pid())) return; const c = { id: x.id, place: pid(), tv: !!phones && phones.phones.some(f => f.id === x.id && f.role === 'tv') }; cuts.push(c); cutKeep(); c.timer = setTimeout(() => cutNow(c), 4000); }
    else if (a === 'uncut') { cuts = cuts.filter(c => { if (c.id !== x.id || c.place !== pid() || c.going) return true; clearTimeout(c.timer); return false; }); cutKeep(); }
    else if (a === 'nick') { const e = document.querySelector(`#list [data-nick="${x.id}"]`); if (e && e.value.trim()) doing('acct/set', { phone: x.id, nick: e.value.trim() }, () => { openN = ''; }); return false; } else if (a === 'cutlink') { doing('acct/cut', { invite: x.id }, () => { link = null; }); return false; }
  }
  function input(el, e) {
    const f = el.dataset.f; if (f === 'pic') { if (e.type === 'change' && el.files && el.files[0]) { photo(el.files[0], el.dataset.to); return true; } return; }
    if (el.dataset.nick) return;
    if (f === 'memo') { memoD = el.value; memoSay = ''; const n = document.getElementById('bs_memo'); if (n) n.textContent = memoN(); return; }
    if (f === 'place') { if (e.type === 'change') { d = null; memo = memoD = null; memoSay = ''; A.pick(el.value); } return; } if (!d) return;
    if (el.dataset.lv != null) { d.구조[+el.dataset.lv][el.dataset.k] = el.value.replace(/\D/g, ''); d.more = true; return; } if (!f) return;
    const was = d[f]; d[f] = el.value; if (was !== el.value) d.touched = true; if (f === '레벨' || f === '때') { if (was !== el.value) d.마감손 = true; }
    if (was !== el.value && d.why[f]) { delete d.why[f]; const w = document.querySelector(`#list [data-why="${f}"]`); if (w) { w.textContent = ''; w.parentElement.classList.remove('bad'); } }
    const l = document.getElementById('bs_look'); if (l) l.textContent = look() || '아직 없음'; const w = document.getElementById('bs_won'); if (w) w.textContent = d.보장 ? 'GTD ' + wonSay(d.보장) : '';
    if (e.type === 'change' && /^(시작|day|이름)$/.test(f)) part2();
  }
  function after() {
    const on = S.tab === 'store'; document.body.classList.toggle('bs-on', on); if (!on) return;
    const t = document.getElementById('top'); if (t && OH.DEV) t.hidden = true;
    if (Date.now() - loadedAt > 300000 && A.seats.length && !tried) { tried = true; load(); }
  }


  A.on((w, v) => {
    if (w === 'sent') {
      const it = v.item, r = v.res, id = it.body.id; if (it.body.place !== pid() || !/^post\//.test(it.path)) return;
      if (r.ok && r.post) { if (fresh && fresh.id === id) { fresh.cut = false; if (fresh.did === 'gone' && it.path === 'post/save') fresh.seen = shown(r.post); } if (!queue().some(x => x.body.id === id)) posts[id] = r.post; else if (posts[id]) posts[id].ver = r.post.ver; if (d && d.id === id) d.ver = r.post.ver;
        const g = r.post.body && (r.post.next && (r.post.next.body || r.post.next) || r.post.body).그림; if (g) { looking.delete(g); if ((r.why || []).some(y => y.k === 'newpic')) looking.add(g); }
        const no2 = it.path !== 'post/gone' && (r.why || []).find(y => y.k === 'pic2'); if (no2) { if (d && d.id === id) Object.assign(d, { 그림: '', 사진: '', see: '', picSt: '', newPic: false }); if (S.tab === 'store') msg = esc(no2.say); } }
      else if (r.code === 'no' && it.path === 'post/save' && it.body.kind === 'tour') {
        const p = posts[id]; delete posts[id]; if (!d || d.id !== id) { fill(toTour(p || { id, day: it.body.day, at: it.at, body: it.body.body }), it.body.day); d.id = id; const kp = it.body.keep || []; Object.keys(d.처음).forEach(k => { if (!kp.includes(k)) d.처음[k] = ''; }); d.무시각 = kp.includes('시작'); } d.ver = it.body.ver; d.why = {}; (r.why || []).forEach(y => { const f = y.field === '바이인원' ? '참가비' : y.field === '프라이즈' ? '보장' : y.field; d.why[f] = y.say; });
        sync(); refreshNow(); if (S.tab === 'store') { go('form'); msg = esc(r.msg || '고쳐서 다시 올려 주세요'); whyShow(); } return;
      } else if (r.code === 'old' && r.post) { posts[id] = r.post; msg = '다른 폰에서 먼저 고쳤습니다. 지금은 아래처럼 되어 있습니다'; clash = it.path === 'post/save' && r.post.kind === 'tour' && cur === id ? { id, body: it.body.body, day: it.body.day, keep: it.body.keep || [] } : null; if (d && d.id === id) d.ver = r.post.ver; fresh = null; undo = []; }
      else { const m = esc(r.msg || '올리지 못했습니다'); refreshNow(); msg = m; fresh = null; }
      if (v.left === 0) keep(); sync(); soft();
    } else if (w === 'late') { if (v.res.code === 'closed' || v.res.code === 'seat') { cutSay = v.res.msg; if (fresh && fresh.id === v.item.body.id) fresh.cut = true; } else if (fresh && fresh.id === v.item.body.id) fresh.late = true; soft(); }
    else if (w === 'cut') { cutSay = v.msg; if (!cutAsk) { cutAsk = true; A.me().then(() => { cutAsk = false; soft(); }); } }
    else if (w === 'me') { asked = true; tabName(); if (A.seats.length && !cutAsk) cutSay = ''; const n = pid(); if (n !== at_) { at_ = n; loadedAt = 0; cached(); load(); } soft(); }
    else if (w === 'pick') { at_ = pid(); phones = null; link = null; loadedAt = 0; cached(); go(''); if (S.tab === 'store') OH.render(); load(); }
  });
  const refreshNow = () => { loadedAt = 0; setTimeout(load, 300); };
  let tried = false, asked = A.seats.length > 0, cutAsk = false, at_ = pid();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.tab === 'store' && Date.now() - loadedAt > 60000) load(); });

  document.addEventListener('click', e => {
    const b = S.tab === 'store' && e.target.closest && e.target.closest('#list [data-b="desk.sheet"][data-v="who"],#list [data-b="desk.tour"],#list [data-b^="login."],#list [data-b="quick.tab"]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); act(b.dataset.b === 'login.unrest' ? 'unrest' : 'go', { v: b.dataset.v === 'who' ? (A.can('boss') ? 'phones' : 'count') : post() ? 'pick' : 'count' }); OH.render();
  }, true);

  const css = document.createElement('style');
  css.textContent = `body.bs-on #nav,body.bs-on #adslot,body.bs-on #oq_btn,body.bs-on #op_btn,body.bs-on #top,body.bs-on #skipnav,.bs .dk-out2,.bs.staff [data-b="desk.sheet"][data-v="who"]{display:none!important}body.bs-on #app::before,body.bs-on #app::after{display:none!important}body.bs-on #app{grid-template:"body" minmax(0,1fr) / minmax(0,1fr)!important}
    body.bs-on #list{padding-bottom:0!important}.bs .dk-top{background:var(--card);border:1px solid var(--line)}.bs .dk-top .dk-c b,.bs .dk-top .dk-s{color:#8CC8FF}.bs{max-width:640px;margin:0 auto;font-size:17px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere}.bs h1{font-size:24px;margin:0;line-height:1.3;min-width:0}.bs h2{font-size:19px;margin:22px 0 8px}.bs p{margin:6px 0 10px}.bs button,.bs a.btn,.bs summary{min-height:52px;font-size:17px;white-space:normal;line-height:1.3}.bs button:disabled{opacity:.55}
    .bs-h{display:flex;align-items:center;gap:10px;margin-bottom:10px;min-height:52px}.bs .bs-back{flex:none;padding:0 14px}.bs-s,.bs small{color:var(--dim);font-size:16px;font-weight:400}.bs-none{padding:14px;border:1px dashed var(--line);border-radius:12px;color:var(--dim)}.bs-w{width:100%;margin-top:12px}
    .bs-4{display:grid;gap:10px;margin:14px 0}.bs .bs-big{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;min-height:76px;padding:10px 18px;text-align:left;border-radius:16px}.bs-big b{font-size:21px}.bs-big.main small{color:var(--point-ink)}
    .bs-2{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.bs-2>*{flex:1 1 140px}.bs .bs-card{display:flex;gap:12px;align-items:center;justify-content:flex-start;text-align:left;width:100%;min-height:72px;padding:10px 12px;margin:8px 0;border-radius:14px;background:var(--card)}.bs-card img{width:48px;height:60px;object-fit:cover;border-radius:6px;flex:none}.bs-card span{min-width:0;display:grid;gap:2px}.bs-card b{font-size:18px}
    .bs-file{position:relative;display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:12px;border:1px solid var(--line);background:var(--card2);padding:8px 14px;text-align:center;cursor:pointer}.bs-file.main{min-height:88px;background:var(--point);color:var(--point-ink);font-size:22px;border-radius:16px}.bs-file input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;min-height:0}.bs-file:focus-within{outline:3px solid var(--point);outline-offset:3px}
    .bs-file.first{min-height:124px;font-size:26px;margin-top:4px}.bs-fold{border:1px solid var(--line);border-radius:14px;padding:0 14px;margin-top:12px;background:var(--card)}.bs-fold[open]{padding-bottom:14px}.bs .bs-fold>summary{color:var(--ink);font-weight:700}.bs-fold .bs-4{margin:4px 0 0}.bs .bs-w0{width:100%}.bs-more input{width:100%;min-height:52px;font-size:18px}
    .bs-shot{display:block;max-width:100%;max-height:230px;margin:0 auto 12px;border-radius:10px}.bs-hr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.bs-hr.four{grid-template-columns:repeat(4,minmax(0,1fr))}.bs .bs-hr button{min-height:60px;font-size:20px;font-weight:700;padding:4px 2px}.bs .bs-hr button.sm{font-size:17px}.bs-days{margin:0 0 12px}.bs .bs-days button{min-height:60px;font-size:19px;font-weight:700}.bs-ret{border-width:2px}.bs .band.good{border-color:var(--ok)}
    .bs-cut{position:relative;display:flex;align-items:center;gap:12px;justify-content:space-between;overflow:hidden;border:1px solid var(--warn);border-radius:12px;padding:8px 8px 8px 14px}.bs-cut::after{content:'';position:absolute;left:0;bottom:0;height:4px;width:100%;background:var(--warn);transform-origin:left;animation:bsCut 4s linear forwards}@keyframes bsCut{to{transform:scaleX(0)}}.bs-cut button{min-width:110px}
    .bs-form{display:grid;gap:12px;margin:10px 0}.bs-po{display:flex;gap:12px;align-items:flex-start}.bs-po>a{flex:0 0 42%;max-width:230px}.bs-po img{width:100%;max-height:300px;object-fit:contain;object-position:top;border-radius:10px;display:block;background:#000}.bs-po>div{flex:1;min-width:0;display:grid;gap:8px}.bs-po p{margin:0}.bs-warn{color:var(--point);font-weight:700}
    .bs-f{display:grid;gap:4px;font-size:16px;min-width:0;align-content:start}.bs-f input,.bs-f select,.bs-lv input{width:100%;min-width:0;min-height:52px;font-size:18px}.bs-f.bad input,.bs-f.bad select{border:2px solid var(--warn)}.bs .bs-why{color:var(--warn);font-weight:700}.bs .bs-why:empty{display:none}.bs-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}.bs-lv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:8px;font-size:16px}
    .bs-look{background:var(--card);border-radius:10px;padding:10px 12px;margin:0!important}.bs-send{position:sticky;bottom:0;padding:10px 0 calc(8px + env(safe-area-inset-bottom));background:var(--bg);z-index:3}.bs .bs-go{width:100%;min-height:64px;font-size:21px}.bs .band.hit{outline:3px solid var(--point)}
    .bs-top{border-radius:14px;padding:14px 16px;background:var(--card);border-left:6px solid var(--ok);display:grid;gap:4px}.bs-top b{font-size:21px}.bs-top.wait{border-color:var(--point)}.bs-top.no{border-color:var(--warn)}.bs-pv{border:2px solid var(--line);border-radius:14px;padding:4px 12px;background:var(--bg)}.bs-pv>img{display:block;max-width:100%;max-height:360px;margin:10px auto;border-radius:8px}.bs-pv .orow{border-bottom:0}.bs-pv .bs-cap{margin:12px 0 0;text-align:center;color:var(--point);font-size:16px}.bs-pv>img.wait{opacity:.55;margin-top:6px}.bs .bs-red{border-color:var(--warn);color:var(--warn)}
    .bs-url{user-select:all;background:var(--card2);padding:10px;border-radius:8px;font-size:16px}.bs-code{font-size:32px;letter-spacing:4px}.bs-help{margin-top:22px;border-top:1px solid var(--line)}.bs-form .bs-help{margin-top:0}.bs summary{display:flex;align-items:center;cursor:pointer;color:var(--dim)}.bs .band{font-size:17px}.bs .box p{margin:4px 0 8px}
    @media (max-width:340px){.bs h1{font-size:21px}.bs-big b{font-size:19px}.bs-po>a{flex-basis:38%}.bs-f input,.bs-f select{padding:0 8px;font-size:17px}}`;
  document.head.appendChild(css);

  OH.reg('store', { tab: { id: 'store', label: '우리 매장', solo: true, view }, act, input, after, refresh, snap: () => S.tab === 'store' ? scr + '|' + (scr === 'tour' ? cur : '') : '', restore: v => { const [s, c] = String(v || '').split('|'); if (!s) return; if (s === 'form' && !d) return go('home'); go(s); if (c) cur = c; },
    test: { load, posts: () => posts, draft: () => d, fee, gtd, scr: () => scr, taps: () => taps, fresh: () => fresh, undo: () => undo } });

  const mf = document.querySelector('link[rel=manifest]'); if (mf) mf.remove(); tabName();
  const q = new URLSearchParams(location.search), want = q.get('do'), tab = q.get('tab');
  if (tab === 'store' || !tab || tab === 'owner' && A.seats.length) {
    S.tab = 'store'; cached(); if (tab === 'owner') scr = 'count'; else if (want === 'new') scr = 'home'; else if (/^(count|past|phones)$/.test(want || '')) scr = want; else if (want === 'hi') msg = '연결했습니다. 이제 포스터 사진만 고르시면 됩니다';
    if (want === 'again') { const y = lastDay(); if (y.a.length === 1) { fill(y.a[0], OH.TODAY); scr = 'form'; } else scr = 'pick'; }
    if (want) { const u = new URL(location.href); u.searchParams.delete('do'); history.replaceState(history.state, '', u); }
  } else cached();
  if (!A.seats.length) A.me().then(() => { asked = true; soft(); });
})();
