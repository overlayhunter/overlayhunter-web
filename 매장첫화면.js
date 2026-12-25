/* 매장 첫 화면의 움직이는 것들. /pubs/코드/ 쪽이 부름. 글과 칸은 모두 쪽 안에 이미 있고 여기서는
   ① 지난 날 대회 숨기기·시작함 표시 ② 매장이 창구에서 올린 것(안내 글·대회·포스터·쉬는 날) 합치기 ③ 현황판 숫자 ④ 포스터 크게 보기
   ⑤ 이 매장 링크로 들어온 표시(이 창이 열려 있는 동안만) ⑥ 다른 쪽에서 매장으로 돌아가는 단추.
   끄기: app/switch.json 의 off 에 "door" → 첫 화면이 사라지고 원래 쪽이 그대로 보임. "partner"·"over"·"live" 를 끄면 그 자료만 안 부름. */
(function () {
  'use strict';
  var KEY = 'oh_door', box = document.getElementById('oh_store'), old = document.getElementById('oh_old');
  var ses = { get: function () { try { var v = JSON.parse(sessionStorage.getItem(KEY)); return v && /^[a-z0-9]{2,12}$/i.test(v.c) && v.n ? v : null; } catch (e) { return null; } }, set: function (v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } }, no: function () { try { sessionStorage.removeItem(KEY); } catch (e) { } } };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var each = function (list, f) { Array.prototype.forEach.call(list, f); };
  var arr = function (v) { return Array.isArray(v) ? v : []; }, obj = function (v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  var get = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  /* 한국 시각. 매장 화면의 '오늘'은 밤 0시에 바뀜(켜 둔 화면도 1분 안에). 어제 날짜 대회 중 아직 도는 것은 새벽 6시까지 '어제 시작해 진행 중'으로 따로.
     현황판 숫자는 앱과 같이 새벽 6시에 바뀌는 영업일로 맞춤(밤을 넘겨 도는 대회 숫자가 0시에 끊기지 않게) */
  var H = 36e5, now = function () { return Date.now(); }, kst = function (ms) { return new Date(ms + 9 * H).toISOString(); };
  var today = function () { return kst(now()).slice(0, 10); }, bday = function () { return kst(now() - 6 * H).slice(0, 10); }, addDay = function (d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); };
  var mins = function (hm) { var m = /^(\d\d):(\d\d)$/.exec(hm || ''); if (!m) return null; var n = +m[1] * 60 + +m[2]; return n < 360 ? n + 1440 : n; };
  var at = function (d, m) { return Date.parse(d + 'T00:00:00+09:00') + m * 6e4; };   // 대회 날짜 + 영업일 분(새벽은 +1440) → 진짜 시각
  var startAt = function (t) { var m = mins(t.s); return m == null ? null : at(t.d, m); }, endAt = function (t) { return t.end ? at(t.d, t.end) : null; };
  function lastNight(t, t0) {   // 어제 날짜 대회 중 아직 도는 판: 새벽 6시 전 + 시작 시각이 있고 + (새벽 대회라 아직 안 했거나 시작한 지 10시간 안)
    if (t.d !== addDay(t0, -1) || now() >= Date.parse(t0 + 'T06:00:00+09:00')) return false;
    var s = startAt(t); return s != null && (s > now() || now() - s < 10 * H);
  }
  /* 매장 대회 글에 금액(참가비·보장·상금·바운티·억/만/원)을 적지 않음. 참가권은 'N장' 그대로. 포스터 그림과 대회사 띠는 그대로 */
  var MONEY = /(?:(?:총\s*)?(?:상금|보장|gtd|개런티|바운티|참가비|바인)\s*[:：]?\s*)?(?:\d[\d,.]*\s*(?:억|만|천)(?:\s*\d[\d,.]*\s*(?:만|천))?(?:\s*원)?|\d{1,3}(?:,\d{3})+(?!\s*(?:칩|chips?|스택|점|포인트))(?:\s*원)?|\d+\s*원|\d+(?:\.\d+)?\s*[km](?![a-z])(?=\s*(?:gtd|보장|개런티))|\d{3,}(?=\s*(?:gtd|보장|개런티)))(?:\s*(?:gtd|보장|개런티|바인|상금))?/gi;
  var noMoney = function (s, d) { var t = String(s || '').replace(MONEY, ' ').replace(/[(\[]\s*[)\]]/g, '').replace(/\s{2,}/g, ' ').replace(/^[\s·,/|:-]+|[\s·,/|:-]+$/g, ''); return t.replace(/\s/g, '').length < 2 ? (d == null ? '대회' : d) : t; };
  var ticket = function (v) { var s = String(v || '').trim(); MONEY.lastIndex = 0; return /^(?:무료|free|프리롤)/i.test(s) ? '무료' : !MONEY.test(s) && /^(?:참가권\s*)?\d+\s*장$/.test(s) ? s : ''; };
  var md = function (d) { return +d.slice(5, 7) + '/' + +d.slice(8) + '(' + '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()] + ')'; };
  var clock = function (ms) { var s = kst(ms); return +s.slice(11, 13) + '시 ' + +s.slice(14, 16) + '분'; };

  /* ── 다른 쪽에서 매장으로 돌아가는 작은 단추 ── */
  function pill(d) {
    if (document.getElementById('oh_door')) return;
    var a = el('a', '', '‹ ' + d.n); a.id = 'oh_door'; a.href = '/pubs/' + d.c + '/'; a.setAttribute('aria-label', d.n + ' 매장 화면으로 돌아가기');
    a.style.cssText = 'position:fixed;left:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:900;box-sizing:border-box;display:block;max-width:min(62vw,280px);min-height:44px;padding:0 16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:2px solid #fff;border-radius:22px;background:#1E88E5;color:#fff;font:800 15px/40px Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.45)';
    var k = document.querySelector('.t2-dock'), up = k ? k.offsetHeight : 0; if (up) a.style.bottom = up + 10 + 'px';   // 옛 쪽 아래 고정 줄 위로
    document.body.appendChild(a); document.body.style.setProperty('padding-bottom', up + 70 + 'px', 'important');
  }
  var door = ses.get(), inside = false;
  try { inside = !!document.referrer && new URL(document.referrer).host === location.host; } catch (e) { }
  if (box && !inside) ses.set(door = { c: box.dataset.c, n: box.dataset.n });   // 밖(카톡 인사말·검색)에서 이 매장 주소로 바로 온 사람만. 홈에서 넘어온 사람은 그대로

  /* 앱에서 고른 글자 크기(보통·크게·아주 크게)를 여기서도 똑같이 */
  var vp = document.querySelector('meta[name=viewport]'), vp0 = vp && vp.content;
  function size(on) {
    var k = 1; try { k = [1, 1.125, 1.25][+JSON.parse(localStorage.getItem('oh_글자크기'))] || 1; } catch (e) { }
    if (k === 1 || !vp) return; if (!matchMedia('(pointer:coarse)').matches) { document.documentElement.style.zoom = on ? k : ''; return; }
    vp.content = vp0; if (on) vp.content = 'width=' + Math.max(288, Math.round(document.documentElement.clientWidth / k));
  }
  if (box) { size(true); addEventListener('orientationchange', function () { setTimeout(function () { if (!box.hidden) size(true); }, 250); }); }

  function off() {   // 꺼졌을 때: 새 칸을 걷고 원래 쪽을 그대로
    ses.no(); var p = document.getElementById('oh_door'); if (p) { p.remove(); document.body.style.removeProperty('padding-bottom'); }
    if (!box) return; if (!old) return location.replace('/?pub=' + box.dataset.c); size(false);   // 원래 쪽이 없던 매장은 앱의 그 매장 화면으로
    box.hidden = true; var c = document.getElementById('oh_store_css'), b = document.getElementById('oh_back'); if (c) c.media = 'not all'; if (b) b.hidden = false;
    old.open = true; old.firstElementChild.style.display = 'none';
  }
  if (door && !(box && box.dataset.c === door.c)) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (ses.get()) pill(door); }); else pill(door); }
  var OFF = [], sw = get('/app/switch.json').then(function (j) { OFF = arr(j && j.off); if (j && j.on === false || OFF.indexOf('door') >= 0) { off(); return false; } return true; });
  if (!box) return;

  /* ── 포스터 크게 보기: 한 번 더 누르면 두 배, × 나 바깥을 누르면 닫힘. 열 때 화면 기록을 한 칸 쌓아, 폰 '뒤로'는 매장 화면에 둔 채 그림만 닫음 ── */
  var view = null, back = null, step = false, going = 0;
  function shut() { if (!view) return; view.remove(); view = null; document.documentElement.style.overflow = ''; if (back) back.focus({ preventScroll: true }); }
  function close() { if (!view) return; shut(); if (step) { step = false; going = now(); history.back(); } }   // 쌓은 한 칸을 되돌려, 닫은 뒤의 '뒤로'가 헛돌지 않게
  addEventListener('popstate', function () { step = false; going = 0; shut(); });
  try { if (history.state && history.state.oh_view) history.back(); } catch (e) { }   // 그림을 연 채 새로고침한 때
  function open(a) {
    if (view || now() - going < 700) return; back = a; view = el('div'); view.id = 'oh_view'; view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-label', '포스터 크게 보기');
    var m = el('img'), x = el('button', '', '×'); m.alt = a.querySelector('img').alt; m.src = a.getAttribute('href'); x.type = 'button'; x.setAttribute('aria-label', '닫기');
    m.onerror = function () { m.onerror = null; m.src = a.querySelector('img').src; };
    view.onclick = function (e) { if (e.target === m) view.classList.toggle('z'); else close(); };
    view.appendChild(m); view.appendChild(x); document.body.appendChild(view); document.documentElement.style.overflow = 'hidden'; x.focus();
    try { history.pushState({ oh_view: 1 }, ''); step = true; } catch (e) { step = false; }
  }
  box.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.ps a'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); open(a); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  box.addEventListener('error', function (e) { var t = e.target; if (t.tagName !== 'IMG') return; var p = t.closest('.ps a'); if (p) { p.dataset.bad = 1; p.remove(); posters(); } else t.remove(); }, true);

  /* ── 자료: 쪽 안의 줄(하루 한 번 만든 것) + 매장이 직접 올린 것 ── */
  var id = box.dataset.id, $ = function (s) { return box.querySelector(s); }, list = $('.ls'), P = $('.ps:not(.pq)'), Q = $('.pq');   // Q = 아래 '지난 대회' 포스터 칸(옛 쪽엔 없을 수 있음)
  var BASE = Array.prototype.map.call(list.querySelectorAll('.t'), function (n) { return { d: n.dataset.d, s: n.dataset.s, n: n.dataset.n, k: n.dataset.k, p: n.dataset.p || '', end: +n.dataset.e || null, el: n }; });
  var PICS = Array.prototype.map.call(box.querySelectorAll('.ps > a'), function (n) { return { p: n.dataset.p || '', d: n.dataset.d, o: 'o' in n.dataset, el: n }; });   // o = 쪽을 만든 날에 이미 지난 포스터
  var place = null, live = [], over = null, all = false;
  var norm = function (s) { return String(s || '').replace(/\s/g, '').toLowerCase(); }, txt = function (v, n) { return v == null ? '' : String(v).slice(0, n || 60); };
  var isDay = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s || ''); }, isHM = function (s) { return /^\d\d:\d\d$/.test(s || ''); };
  var pic = function (t) { var a = String(t.사진 || ''), b = String(t.임시사진 || ''); return /^front\/[^<>"'\\?#]+$/.test(a) && a.indexOf('..') < 0 ? '/' + a : /^\/api\/pic\/[\w-]{24}$/.test(b) ? b : ''; };
  function covers(o, t) {   // 매장이 올린 o 가 모아 온 t 를 갈음하나(앱의 매장 소식 합치기와 같은 규칙)
    return arr(o.대신).indexOf(t.k) >= 0 || o.날짜 === t.d && norm(o.이름) === norm(t.n) && ((o.시작 || '') === (t.s || '') || BASE.filter(function (x) { return x.d === t.d && norm(x.n) === norm(t.n); }).length === 1);
  }
  function merged() {
    var t0 = today(), rest = [], gone = {}, own = [], rows = [], cut = [], codes = {}, pics = [];
    if (place) {
      rest = arr(place.rest).filter(isDay); arr(place.gone).forEach(function (g) { if (g && typeof g.k === 'string') gone[g.k] = g; });
      own = arr(place.tours).filter(function (t) { return t && isDay(t.날짜) && txt(t.이름).trim() && /^o[a-z0-9]{8,24}$/.test(t.id || ''); });
    }
    var isOff = function (d) { return rest.indexOf(d) >= 0; }, say = function (d, s, n) { if (d === t0 && !isOff(d)) cut.push({ d: d, s: s, n: n, no: true }); };
    var keep = function (t) { return t.d >= t0 || lastNight(t, t0); };
    BASE.forEach(function (t) {
      if (!keep(t)) return; var g = gone[t.k], mine = own.filter(function (o) { return covers(o, t); });
      if (g) { if (!g.지움 && !mine.some(function (o) { return !o.취소; })) say(t.d, t.s, t.n); return; }
      if (isOff(t.d) || mine.length) return; rows.push(t); if (t.p) codes[t.p] = 1;
    });
    own.forEach(function (o) {
      var r = { d: o.날짜, s: isHM(o.시작) ? o.시작 : '', n: txt(o.이름, 40), own: o };
      if (!keep(r)) return; if (o.취소) return say(o.날짜, r.s, r.n); if (isOff(o.날짜)) return;
      rows.push(r); if (o.원사진) codes[o.원사진] = 1; var u = pic(o); if (u && o.날짜 >= t0) pics.push({ d: o.날짜, u: u, n: r.n, at: +o.바뀜 || 0 });
    });
    return { rows: rows.concat(cut), codes: codes, pics: pics, rest: isOff(t0), cut: cut.length };
  }
  function row(t) {   // 매장이 올린 대회 한 줄(글자로만 넣음)
    if (t.el) return t.el; var o = t.own || {}, a = el(t.no ? 'div' : 'a', 't'), b = el('b', t.s ? '' : 's', t.s || '시간 미정'), m = el('span');
    if (!t.no) { a.href = '/?pub=' + box.dataset.c + '&ev=' + encodeURIComponent(o.id); a.rel = 'nofollow'; }
    m.appendChild(el('strong', '', noMoney(t.n)));
    var tk = ticket(o.참가비), L = [tk === '무료' ? '참가 무료' : tk ? '참가권 ' + txt(tk, 20).replace(/^참가권\s*/, '') : '', o.레지마감 ? '레지 마감 ' + noMoney(txt(o.레지마감, 30), '') : ''].filter(function (x) { return x && x !== '레지 마감 '; }).join(' · ');   // 참가비·보장 금액은 안 보임
    if (L) m.appendChild(el('small', '', L)); a.appendChild(b); a.appendChild(m); if (!t.no) { var i = el('i', '', '›'); i.setAttribute('aria-hidden', 'true'); a.appendChild(i); } return a;
  }
  function posters() { var n = P.querySelectorAll('a:not([hidden])').length; P.hidden = !n; P.classList.toggle('n2', n > 1); if (Q) { var m = Q.querySelectorAll('a:not([hidden])').length; Q.parentNode.hidden = !m; Q.classList.toggle('n2', m > 1); } }
  function draw() {
    var t0 = today(), M = merged(), shut = M.rest || (box.dataset.off || '').split(',').indexOf(t0) >= 0 && !M.rows.some(function (t) { return t.d === t0; });   // 휴무로 적혔어도 그날 대회가 올라와 있으면 대회를 보임(앱과 같음)
    $('.cl').hidden = !shut;
    var rows = M.rows.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : (mins(a.s) || 9999) - (mins(b.s) || 9999); });
    list.textContent = ''; var last = '', cap = all ? 999 : 8;
    rows.slice(0, cap).forEach(function (t) {
      if (t.d !== last) { last = t.d; list.appendChild(el('p', 'dh', t.d < t0 ? (rows.every(function (r) { return r.d >= t0 || (startAt(r) || 0) <= now(); }) ? '어제 시작해 진행 중' : '어젯밤부터 이어지는 대회 ' + md(t.d)) : (t.d === t0 ? '오늘 ' : t.d === addDay(t0, 1) ? '내일 ' : '') + md(t.d))); }
      var n = row(t), st = startAt(t), en = endAt(t), e = n.querySelector('em'); if (e) e.remove(); n.classList.remove('x');
      var w = t.no ? '오늘 취소됨' : en && now() >= en ? '참가 마감' : st != null && now() >= st ? '시작함' : '';
      if (w) { var tag = el('em', t.no ? 'c' : '', w), m = n.querySelector('span'); m.insertBefore(tag, m.firstChild); } n.hidden = false; if (t.no || w === '참가 마감') n.classList.add('x'); list.appendChild(n);
    });
    if (rows.length > cap) { var b = el('button', 'mr', '대회 ' + (rows.length - cap) + '개 더 보기'); b.type = 'button'; b.onclick = function () { all = true; draw(); }; list.appendChild(b); }
    $('.em').hidden = rows.length > 0 || shut;
    /* 포스터: 맨 위 = 오늘·앞날 것만 날짜 순(같은 날이면 매장이 올린 것·새로 올린 것이 앞), 두 장까지.
       지난 포스터는 맨 위에 두지 않고, 오늘 포스터가 없을 때만 아래 '지난 대회' 칸에 날짜를 적어 두 장까지(이레 안) */
    each(box.querySelectorAll('.ps a.o'), function (n) { n.remove(); }); var seen = {};
    var mine = M.pics.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : b.at - a.at; }).filter(function (x) { if (seen[x.u]) return false; seen[x.u] = 1; return true; }).map(function (x) {
      var a = el('a', 'o'), m = el('img'); a.href = m.src = x.u; m.alt = x.n + ' 포스터'; m.decoding = 'async'; a.appendChild(m); a.appendChild(el('span')); return { d: x.d, el: a, own: 1 };
    });
    var ok = PICS.filter(function (x) { return !x.el.dataset.bad && !seen[x.el.getAttribute('href')]; });
    var top = mine.concat(ok.filter(function (x) { return x.d >= t0 && M.codes[x.p]; })).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : (b.own || 0) - (a.own || 0); }).slice(0, 2);
    var y = addDay(t0, -1), past = top.some(function (x) { return x.d === t0; }) ? [] : ok.filter(function (x) { return x.d < t0 && x.d >= addDay(t0, -7); }).sort(function (a, b) { return a.d < b.d ? 1 : -1; }).slice(0, 2);
    var put = function (L, to, say) { L.forEach(function (x) { x.el.hidden = false; to.appendChild(x.el); var s = x.el.querySelector('span'); if (s) s.textContent = say(x.d) + md(x.d) + ' 포스터'; }); };
    PICS.forEach(function (x) { x.el.hidden = true; });
    put(top, P, function (d) { return d === t0 ? '오늘 ' : '다음 대회 '; }); if (Q) put(past, Q, function (d) { return d === y ? '어제 ' : '지난 '; });
    posters();
    var note = place && typeof place.note === 'string' ? noMoney(txt(place.note, 120).replace(/[\u0000-\u0009\u000b-\u001f\u007f\u2028-\u202e\u2066-\u2069]/g, '').trim(), '') : ''; $('.nt').hidden = !note; $('.nt p').textContent = note;
    board(bday()); each(box.querySelectorAll('.rn [data-e]'), function (n) { if (n.dataset.e < t0) n.hidden = true; });
  }
  /* 숫자: 매장이 직접 누른 것이 먼저, 없으면 모은 현황판 숫자. 3시간 넘은 것은 안 보임. t0 = 새벽 6시에 바뀌는 영업일 */
  function board(t0) {
    var B = $('.bd'), cards = [], num = function (v) { return v == null || isNaN(+v) ? null : Math.max(0, Math.round(+v)); };
    var words = function (lv, en, left) { return [lv ? lv + '레벨' : '', en ? '엔트리 ' + en : '', left != null && en ? '남은 ' + left + '명' : ''].filter(Boolean).join(' · '); };
    live.forEach(function (x) {
      if (!x || x.펍 !== id || x.날짜 !== t0 || !(now() - x.바뀜 < 3 * H)) return; var w = x.끝 ? '대회 끝' : words(num(x.레벨), num(x.엔), num(x.남)); if (!w) return;
      var o = arr(place && place.tours).filter(function (t) { return t.id === x.id; })[0], b = BASE.filter(function (t) { return t.k === x.k || t.d === t0 && t.s && t.s === x.시작; })[0]; cards.push([[x.시작, noMoney(o ? txt(o.이름, 40) : b ? b.n : '', '')].filter(Boolean).join(' ') || '오늘 대회', w, clock(x.바뀜) + '에 매장이 직접 누른 숫자']);
    });
    var T = function (s) { return Date.parse(/[Z+]/.test(String(s).slice(10)) ? s : s + ':00+09:00'); };
    if (!cards.length && over && over.날 === t0 && (!over.유효까지 || now() <= T(over.유효까지))) arr(over.판).forEach(function (g) {
      var c = arr(g.조각); if (arr(g.펍).indexOf(id) < 0 || !c.length) return; var at = Math.min.apply(null, c.map(function (x) { return T(x.때); })); if (!(now() - at <= 3 * H)) return;
      var sum = function (f) { return c.reduce(function (a, x) { return a + (f(x) || 0); }, 0); }, en = sum(function (x) { return x.엔트리 != null ? x.엔트리 : (x.첫 || 0) + (x.리 || 0); });
      var w = words(Math.max.apply(null, c.map(function (x) { return x.lv || 0; })), en, c.every(function (x) { return x.남은 != null; }) ? sum(function (x) { return x.남은; }) : null); if (w) cards.push([noMoney(txt(g.이름, 60), '') || '오늘 대회', w, clock(at) + ' 현황판 기준' + (arr(g.펍).length > 1 ? ' · 여러 매장을 더한 숫자' : '')]);
    });
    B.hidden = !cards.length; var W = $('.bl'); W.textContent = ''; cards.slice(0, 4).forEach(function (c) { var d = el('div', 'bn'); d.appendChild(el('b', '', c[0])); d.appendChild(el('strong', '', c[1])); d.appendChild(el('small', '', c[2])); W.appendChild(d); });
  }
  var got = 0;
  function load() {
    got = now(); var use = function (k) { return OFF.indexOf(k) < 0; };
    if (use('partner')) get('/partner_live.json').then(function (j) { if (!j || j.v !== 1) return; place = obj(j.places)[id] || null; live = use('live') ? arr(j.live) : []; draw(); });
    if (use('over')) get('/over_live.json').then(function (j) { if (j && Array.isArray(j.판)) { over = j; draw(); } });
  }
  draw(); sw.then(function (on) { if (!on) return; load(); document.addEventListener('visibilitychange', function () { if (document.hidden) return; draw(); if (now() - got > 6e4) load(); }); setInterval(function () { if (!document.hidden) draw(); }, 6e4); });
})();
