

var NOW = (function () {
  'use strict';
  var MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;

  var RULE = {
    press: 90 * MIN,
    reg: 30 * MIN,
    over: 30 * MIN,
    end: 30 * MIN,
    old: 40 * MIN,
    ask: 60 * MIN,
    alone: 10 * MIN,
    tvEnd: 10 * MIN,
    early: 30 * MIN, late: 120 * MIN,
    same: 30 * MIN,
    money: false,
    lines: 60, tables: 3, shelf: 5, ahead: 6, aheadMax: 14, rows: 90, levels: 40
  };
  var FRAME = ['매장', '기본', '포스터기본'], FROM = ['직원', '업체', '읽기'];
  var ACTS = ['시작', '멈춤', '다시', '다음', '앞', '더', '덜', '마감', '열기', '표', '끝', '되돌림'];


  function two(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate()); }
  function bizDay(ms) { return ymd(new Date(ms + 3 * HOUR)); }
  function zero(day) { var p = String(day).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) - 9 * HOUR; }
  function dayStart(day) { return zero(day) + 6 * HOUR; }
  function addDay(day, n) { return ymd(new Date(zero(day) + 9 * HOUR + n * DAY)); }
  function hm(ms) { var d = new Date(ms + 9 * HOUR); return two(d.getUTCHours()) + ':' + two(d.getUTCMinutes()); }
  function startMs(day, s) { var m = /^(\d\d?):(\d\d)/.exec(s || ''); if (!m || +m[1] > 29 || +m[2] > 59) return null; var h = +m[1]; return zero(day) + (h < 6 ? h + 24 : h) * HOUR + +m[2] * MIN; }
  function num(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function clock(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' + two(Math.floor(s / 60) % 60) : two(Math.floor(s / 60))) + ':' + two(s % 60); }
  function span(ms) { var m = Math.max(1, Math.ceil(ms / MIN)); return m >= 60 ? Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + m % 60 + '분' : '') : m + '분'; }
  function isInt(v, lo, hi) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= lo && v <= hi; }
  function max0(a, f) { var r = 0, i, v; for (i = 0; i < a.length; i++) { v = f ? f(a[i]) : a[i]; if (v > r) r = v; } return r; }




  var CASH = (function () {
    var H = '[일이삼사오육륙칠팔구]', D = '\\d[\\d,.]*', HN = '(?:수|몇)?(?:(?:' + H + '?[천백십])+' + H + '?|' + H + ')', DN = D + '(?:\\s*[천백십](?:\\s*(?:\\d|' + H + ')?\\s*[백십])*)?';
    var CNT = '(?:칩|chips?(?![a-z])|스택|stack|명|인(?![가-힣])|bb(?![a-z])|장(?!소)|매(?![장주일월])|석|점(?!심)|티켓|ticket|seat|자리|큼|%)', NOT = '(?!\\s*' + CNT + '|\\s*[~-]\\s*\\d[\\d,.]*\\s*만?\\s*' + CNT + ')';
    var TAIL = '(?:\\s*(?:\\d|' + H + ')\\s*천(?:\\s*\\d\\s*백)?|(?!\\s*\\d\\s*천))';
    var BIGD = '(?:' + DN + '\\s*억(?:\\s*' + DN + '\\s*만|\\s*' + D + '\\s*[천백](?!\\s*만))?|' + DN + '\\s*만' + TAIL + '|' + D + '\\s*천(?![가-힣]))';
    var BIGH = '(?:' + HN + '\\s*억(?:\\s*(?:' + HN + '|' + DN + ')\\s*만|\\s*(?:\\d|' + H + ')?\\s*천)?|' + HN + '\\s*만' + TAIL + ')';
    var WON = '\\s*(?:원|won(?![a-z])|krw(?![a-z])|불(?![가-힣])|달러)(?:짜리|빵|대(?!회)|권(?!리)|의)?', GW = '(?:보장(?:\\s*금액|금)?|gtd(?![a-z])|gtv(?![a-z])|guaranteed)', AFT = '(?:\\s*(?:' + GW + '|상당|규모|이상|시상|상금|총상금))*';
    var PRE = '(?:(?:총\\s*상금|상금|시상금?|프라이즈(?:\\s*풀)?|prize(?:\\s*pool)?|우승(?:\\s*상금)?|\\d{1,2}(?:\\s*[~-]\\s*\\d{1,2})?\\s*(?:등|위)|1st|' + GW + '|road\\s+to|total|총)\\s*[:：]?\\s*(?:각\\s*)?)*';
    var END = '(?=$|[^가-힣a-z0-9]|토너|데일리|위클리|먼슬리|메인|새틀|대회|프리|딥스택|터보|하이퍼|바운티|이벤트|스페셜|게임|매치|배(?![가-힣])|컵)';
    var STOP = '(?![\\d,.]*\\d|\\s*' + CNT + '|\\s*(?:부|차|회|시|분|일|월|년|등|위|팀|개|번|lv|레벨|t(?![a-z]))|[가-힣a-z]|\\s*[/:~-]\\s*\\d)', NUM = '(?:(?!20[23]\\d(?!\\d))' + D + '(?:\\s*[천백십])?(?:\\s*[kmp](?![a-z]))?|(?:' + H + '?[천백십])+' + H + '?)';
    var list = [
      ['(^|[^가-힣a-z0-9])(' + PRE + ')' + BIGH + NOT + '(?:' + WON + AFT + '|' + AFT + END + ')', '$1 '],
      ['()(' + PRE + ')' + BIGD + NOT + '(?:' + WON + ')?' + AFT, ' '],
      ['(^|[^가-힣a-z0-9])(' + PRE + ')(?:(?:' + H + '?[천백십])+|만)원(?:짜리|빵|대(?!회)|권(?!리)|의|(?![가-힣]))' + AFT, '$1 '],
      ['([가-힣])((?:' + '[이삼사오육륙칠팔구]?[천백십])*만\\s*원)(?:짜리|빵|대(?!회)|권(?!리)|의)?' + AFT, 0],
      ['()(?:[₩$€¥]|krw|usd)\\s*' + D + '(?:\\s*[kmb](?![a-z]))?' + AFT, ' '], ['()' + D + '\\s*(?:krw|usd|vnd|php|jpy|twd|won)(?![a-z])' + AFT, ' '],
      ['()(' + PRE + ')\\d{1,3}(?:,\\d{3})+(?!\\d|,\\d)' + NOT + '\\s*(?:원|[pk](?![a-z])|포인트)?' + AFT, ' '],
      ['()(' + PRE + ')\\d+(?:원(?![정칙])|\\s+원(?![가-힣]))(?:짜리|빵|대(?!회)|권(?!리)|의)?' + AFT, ' '], ['()(' + PRE + ')\\d{3,}\\s*(?:p(?![a-z0-9])|포인트)' + AFT, ' '],
      ['(^|[^가-힣a-z0-9,.])' + D + '\\s*[ptkm]?\\s*' + GW, '$1 '], ['(^|[^가-힣a-z0-9])(?:' + H + '?[천백십])+' + H + '?\\s*' + GW, '$1 '],
      ['(^|[^a-z가-힣]|총)(?:' + GW + '|총\\s*상금|상금|시상금?|프라이즈(?:\\s*풀)?|prize(?:\\s*pool)?|우승(?:\\s*상금)?|1st)\\s*[:：]?\\s*' + NUM + STOP, '$1 '],
      ['(^|[^\\d~-])\\d{1,2}(?:\\s*[~-]\\s*\\d{1,2})?\\s*(?:등|위)\\s*[:：]?\\s*(?:각\\s*)?' + '\\d[\\d,.]+(?:\\s*[kmp](?![a-z]))?' + STOP, '$1 ']
    ], i; for (i = 0; i < list.length; i++) list[i][0] = new RegExp(list[i][0], 'gi'); return list;
  })();
  var MEGA = new RegExp('(^|[^A-Za-z0-9가-힣.,~-])\\d[\\d,.]*\\s?M(?![A-Za-z0-9가-힣])(?!\\s*(?:칩|[Cc]hip|스택|[Ss]tack))', 'g'), OZERO = /\d[\dOoОоㅇ○〇,.]*(?=\s*(?:[천백십]?\s*[만억원]|보장|gtd|상금))/gi;
  var CITY = /[인부이사춘과홍제순김합영예화옥진서포연]$/;
  function glued(m, a, b) { return /천/.test(b.charAt(0)) && CITY.test(a) ? a + '천 ' : /[일월화수목금토]$/.test(a) || a ? a + ' ' : ' '; }
  function plain(s) {
    s = String(s == null ? '' : s); if (RULE.money) return s; var i, r = s.replace(/[\u200b-\u200d\u2060\ufeff]/g, '').replace(/[\uff10-\uff19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); }).replace(OZERO, function (m) { return m.replace(/[OoОоㅇ○〇]/g, '0'); }), q = r;
    for (i = 0; i < CASH.length; i++) r = r.replace(CASH[i][0], CASH[i][1] || glued); r = r.replace(MEGA, '$1 '); if (r === q) return s;
    r = r.replace(/\(\s*\)|\[\s*\]/g, ' ').replace(/\s+/g, ' ').replace(/\s([:,)\]])/g, '$1').replace(/([(\[])\s/g, '$1').replace(/^[\s:·+\-,\/|~&]+|[\s:·+\-,\/|~&]+$/g, ''); return /[A-Za-z가-힣]/.test(r) ? r : '토너먼트';
  }
  function ticket(s) {
    s = String(s == null ? '' : s); if (RULE.money || !s) return s; var a = s.split(/\s+or\s+|또는|혹은|\/|\+|,(?!\d)/i), r = [], i, x; for (i = 0; i < a.length; i++) { x = a[i].replace(/\s*gtd\s*$/i, '').replace(/^\s+|\s+$/g, ''); if (/\d\s*[장매]/.test(x) && plain(x) === x) r.push(x); } return r.join(' · ');
  }


  function hs(s) { var a = 7, i, c; s = String(s); for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); a = (a * 31 + c) >>> 0; if (c >= 0xD800 && c < 0xDC00 && i + 1 < s.length && (s.charCodeAt(i + 1) & 0xFC00) === 0xDC00) i++; } return a.toString(36); }
  function keyOf(place, t) { return [place, t.날짜, t.시작 || '', t.이름 || ''].join('|'); }
  function tourId(place, t) { return 'f' + hs([place, t.날짜, t.시작, t.이름].join('|')); }


  var STEP = (function () {
    var a = [20, 40, 60, 80, 100, 200, 300, 400, 500, 600, 800], k, m, w = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
    for (k = 1000; k <= 1000000; k *= 10) for (m = 0; m < w.length; m++) a.push(Math.round(w[m] * k)); return a;
  })();
  function money(bb, n) { var a = [bb], i; for (i = 0; i < STEP.length && a.length < n; i++) if (STEP[i] > bb) a.push(STEP[i]); while (a.length < n) a.push(a[a.length - 1] * 2); return a; }
  function build(o) {
    var m = money(o.bb || 200, RULE.levels), L = [], i, r; for (i = 1; i <= RULE.levels; i++) { L.push([o.분(i), Math.floor(m[i - 1] / 2), m[i - 1], o.앤티 ? m[i - 1] : 0]); r = o.쉼 ? o.쉼(i) : 0; if (r) L.push([r]); }
    return seal({ 틀: o.틀, 이름: o.이름, 줄: L, 마감lv: o.마감lv || null });
  }
  function seal(t) { var o = { 번호: '', 틀: t.틀, 이름: t.이름, 줄: t.줄, 마감lv: t.마감lv || null }; o.번호 = 't' + hs(JSON.stringify([o.틀, o.이름, o.줄, o.마감lv])); return o; }
  function levels(t) { var n = 0, i; for (i = 0; i < t.줄.length; i++) if (t.줄[i].length > 1) n++; return n; }

  function cleanTable(v) {
    if (!v || typeof v !== 'object' || FRAME.indexOf(v.틀) < 0 || !Array.isArray(v.줄) || !v.줄.length || v.줄.length > RULE.rows) return null;
    var L = [], i, r, name = String(v.이름 == null ? '' : v.이름).replace(/[\u0000-\u001f\u2028\u2029<>]/g, '').slice(0, 20) || '블라인드 표';
    for (i = 0; i < v.줄.length; i++) { r = v.줄[i]; if (!Array.isArray(r) || !isInt(r[0], 1, 240)) return null;
      if (r.length === 1) { if (!L.length || L[L.length - 1].length === 1) return null; L.push([r[0]]); continue; }
      if (r.length !== 4 || !isInt(r[1], 0, 1e10) || !isInt(r[2], 0, 1e10) || !isInt(r[3], 0, 1e10)) return null; L.push([r[0], r[1], r[2], r[3]]); }
    var o = { 틀: v.틀, 이름: name, 줄: L, 마감lv: null }, n = levels(o); if (v.마감lv != null) { if (!isInt(v.마감lv, 1, n)) return null; o.마감lv = v.마감lv; } return seal(o);
  }

  function posterMin(t) {
    var g = t.구조, v = t.레벨, i;
    if (Array.isArray(g) && g.length) return function (l) { var n = 0; for (i = 0; i < g.length; i++) if (l >= +g[i].부터 && (l <= +g[i].까지 || i === g.length - 1)) n = +g[i].분; return n || +g[0].분; };
    if (!v || !Array.isArray(v.분) || !(v.분[0] > 0)) return null;
    if (Array.isArray(v.표) && v.표.length) return function (l) { var n = v.분[0], k; for (k = 0; k < v.표.length; k++) if (l >= v.표[k][0]) n = v.표[k][1]; return n; };
    return function (l) { return v.바뀜 && l >= v.바뀜 ? v.분[1] || v.분[0] : v.분[0]; };
  }
  function regLevel(t) {
    if (t.레벨 && isInt(t.레벨.레지, 1, RULE.levels)) return t.레벨.레지;
    var s = String(t.레지마감 || ''), m = /(\d{1,2})\s*(?:레벨|lv|level)|(?:레벨|lv|level)\.?\s*(\d{1,2})/i.exec(s); if (!m) return null; var n = +(m[1] || m[2]); if (/시작\s*전|이전/.test(s)) n--; return n >= 1 && n <= RULE.levels ? n : null;
  }
  function posterTable(t) {
    var f = posterMin(t), rest = t.휴식; if (!f) return null;
    return build({ 틀: '포스터기본', 이름: '포스터 시간', 분: function (l) { return Math.min(240, Math.max(1, Math.round(f(l)))); }, bb: 200, 마감lv: regLevel(t), 쉼: function (l) { var i; if (Array.isArray(rest)) for (i = 0; i < rest.length; i++) if (rest[i][0] === l && rest[i][1] >= 1) return Math.min(240, Math.round(rest[i][1])); return 0; } });
  }
  function baseTable(min, t) { return build({ 틀: '기본', 이름: '기본 틀 ' + min + '분', 분: function () { return min; }, bb: 200, 마감lv: t ? regLevel(t) : null }); }
  function shopTable(o) {
    return build({ 틀: '매장', 이름: o.이름 || '매장 표', 분: function () { return o.분; }, bb: o.bb, 앤티: !!o.앤티, 마감lv: o.마감lv, 쉼: function (l) { return o.쉼 && l % o.쉼 === 0 ? 10 : 0; } });
  }
  function withReg(t, lv) { return seal({ 틀: t.틀, 이름: t.이름, 줄: t.줄, 마감lv: lv && lv <= levels(t) ? lv : null }); }

  function lastTable(t, last) {
    var i, a = last || [], own = null, r, p; for (i = 0; i < a.length && !own; i++) if (a[i].이름 === t.이름 && a[i].표) own = a[i].표;
    r = own || (a[0] && a[0].표); if (!r) return null; if (r.틀 === '포스터기본') { p = posterTable(t); return p || (own ? own : null); }
    return own || !regLevel(t) ? r : withReg(r, regLevel(t));
  }


  function blank() { return { S: null, M: null, D: 0, X: {}, R: null, E: null, T: null }; }
  function copy(g) { var x = {}, k; for (k in g.X) if (Object.prototype.hasOwnProperty.call(g.X, k)) x[k] = g.X[k]; return { S: g.S, M: g.M, D: g.D, X: x, R: g.R, E: g.E, T: g.T }; }
  function len(t, g, i) { return t.줄[i][0] * MIN + (g.X[i] || 0); }
  function ran(g, now) { return Math.max(0, (g.M != null ? g.M : now) - g.S + g.D); }
  function lvAt(t, i) { var n = 0, k; for (k = 0; k <= i && k < t.줄.length; k++) if (t.줄[k].length > 1) n++; return n; }
  function cell(t, g, now) { var e = ran(g, now), a = 0, i, w; for (i = 0; i < t.줄.length; i++) { w = len(t, g, i); if (e < a + w) return { i: i, e: e, from: a, len: w, past: e - a, left: a + w - e }; a += w; } return { i: -1, e: e, from: a, len: 0, past: e - a, left: 0, over: true }; }
  function regOf(t, g, now) {
    if (g.S == null) return { closed: false, at: null, left: null }; if (g.R === 0) return { closed: false, at: null, left: null, again: true }; if (g.R != null) return { closed: now >= g.R, at: g.R, left: Math.max(0, g.R - now), hand: true };
    if (!t.마감lv) return { closed: false, at: null, left: null };
    var a = 0, n = 0, i, e = ran(g, now), left; for (i = 0; i < t.줄.length; i++) { a += len(t, g, i); if (t.줄[i].length > 1 && ++n === t.마감lv) break; }
    left = a - e; return { closed: left <= 0, at: g.M == null ? now + left : null, left: Math.max(0, left) };
  }
  function row(t, i) { var q = t.줄[i]; return { lv: lvAt(t, i), sb: q[1], bb: q[2], an: q[3], min: q[0] }; }

  function pos(t, g, now) {
    if (!t || g.S == null) return { st: 'before' }; var at = g.E != null && now > g.E ? g.E : now, c = cell(t, g, at), L = t.줄, j, x, r = { st: g.E != null ? 'end' : c.over ? 'over' : g.M != null ? 'pause' : 'run', reg: regOf(t, g, at), ran: c.e };
    if (g.E != null) r.reg.closed = true; if (c.over) { r.lv = levels(t); r.i = L.length; r.left = 0; r.rest = false; r.next = null; r.toBreak = null; return r; }
    r.i = c.i; r.left = c.left; r.past = c.past; r.rest = L[c.i].length === 1; r.lv = lvAt(t, c.i); if (!r.rest) { r.sb = L[c.i][1]; r.bb = L[c.i][2]; r.an = L[c.i][3]; }
    r.endAt = g.M == null && g.E == null ? at + c.left : null; r.next = null; r.toBreak = null; r.then = c.i + 1 < L.length ? (L[c.i + 1].length === 1 ? 'rest' : 'level') : null;
    for (j = c.i + 1; j < L.length; j++) if (L[j].length > 1) { r.next = row(t, j); break; }
    if (!r.rest) for (j = c.i + 1, x = c.left; j < L.length; j++) { if (L[j].length === 1) { r.toBreak = x; break; } x += len(t, g, j); } return r;
  }
  function endsAt(t, g, now) { if (g.S == null || g.M != null) return null; var a = 0, i; for (i = 0; i < t.줄.length; i++) a += len(t, g, i); return now + a - ran(g, now); }
  function find(list, id) { var i; for (i = 0; i < (list || []).length; i++) if (list[i].번호 === id) return list[i]; return null; }

  function press(tables, g0, a, at, x) {
    var g = copy(g0), t = g.T ? find(tables, g.T) : null, c, i, n, lv, k, q;
    if (a === '시작') { if (g.S != null || g.E != null || !find(tables, x)) return null; g.S = at; g.T = x; g.D = 0; g.X = {}; g.M = null; g.R = null; return g; }
    if (g.S == null || g.E != null || !t) return null;
    if (a === '끝') { g.E = at; return g; }
    if (a === '멈춤') { if (g.M != null) return null; g.M = at; return g; }
    if (a === '다시') { if (g.M == null) return null; g.D -= Math.max(0, at - g.M); g.M = null; return g; }
    if (a === '마감') { if (regOf(t, g, at).closed) return null; g.R = at; return g; }
    if (a === '열기') { if (!regOf(t, g, at).closed) return null; g.R = 0; return g; }
    c = cell(t, g, at);
    if (a === '다음') { if (c.over || c.i >= t.줄.length - 1) return null; g.D += c.left; return g; }
    if (a === '앞') { if (c.over) { g.D -= c.past + len(t, g, t.줄.length - 1); return g; } g.D -= c.past + (c.i ? len(t, g, c.i - 1) : 0); return g; }
    if (a === '더' || a === '덜') { if (c.over) return null; if (a === '덜' && c.left <= MIN) return null; if (a === '더' && c.len >= 300 * MIN) return null; n = (g.X[c.i] || 0) + (a === '더' ? MIN : -MIN); if (n) g.X[c.i] = n; else delete g.X[c.i]; return g; }
    if (a === '표') {
      q = find(tables, x); if (!q || x === g.T) return null; lv = c.over ? levels(t) : lvAt(t, c.i); var rest = !c.over && t.줄[c.i].length === 1, from = 0, want = -1; n = 0;
      for (i = 0; i < q.줄.length; i++) { if (q.줄[i].length > 1) n++; if (n === Math.min(lv, levels(q)) && q.줄[i].length > 1) { want = i; if (rest && i + 1 < q.줄.length) want = i + 1; break; } }
      for (k = 0; k < want; k++) from += q.줄[k][0] * MIN; k = c.over ? q.줄[want][0] * MIN - 1000 : q.줄[want].length === 1 || !rest ? Math.min(c.past, q.줄[want][0] * MIN - 1000) : 0;
      g.T = x; g.X = {}; g.D += from + k - c.e; return g;
    }
    return null;
  }

  function head(L) { return L && L.length ? L[L.length - 1] : null; }
  function face(L) { var h = head(L); return h ? h.꼴 : blank(); }
  function alive(L) { var s = [], i; for (i = 0; i < L.length; i++) { if (L[i].a === '되돌림' && s.length && s[s.length - 1].i === L[i].x) s.pop(); else s.push(L[i]); } return s; }
  function add(L, l, tables, now) {
    var i, h = head(L), g, s, p, at; for (i = 0; i < L.length; i++) if (L[i].i === l.i) return 'dup'; if ((l.본 || '') !== (h ? h.i : '')) return 'late';
    at = Math.min(l.t, now); if (h && at < h.t) at = h.t;
    if (l.a === '되돌림') { s = alive(L); if (!s.length || s[s.length - 1].i !== l.x || s[s.length - 1].a === '되돌림') return 'no'; p = s[s.length - 2]; if (!p && L[0].본) return 'no'; g = p ? copy(p.꼴) : blank(); if (g.T && !find(tables, g.T)) return 'no'; }
    else g = press(tables, face(L), l.a, at, l.x);
    if (!g) return 'no'; p = { i: l.i, 본: l.본 || '', a: l.a, t: at, 꼴: g }; if (l.w) p.w = l.w; if (l.x) p.x = l.x; L.push(p); if (L.length > RULE.lines) L.shift(); return 'ok';
  }
  function used(L, tables) { var r = [], i, x; for (i = L.length - 1; i >= 0 && r.length < RULE.tables; i--) { x = L[i].꼴.T && find(tables, L[i].꼴.T); if (x && r.indexOf(x) < 0) r.push(x); } return r; }


  function count(ev) {
    var n = 0, some = false, out = 0, any = false, left = null, i, e, a = (ev || []).slice().sort(function (x, y) { return x.t - y.t; });
    for (i = 0; i < a.length; i++) { e = a[i]; if (!e.n && e.k !== '남=') continue; if (e.k === '바' || e.k === '리') { n += e.n; some = true; if (left != null) left += e.n; } else if (e.k === '탈') { any = true; out += e.n; if (left != null) left -= e.n; } else if (e.k === '남=') left = e.n; }
    n = Math.min(99999, Math.max(0, n)); if (left == null && any && some) left = n - out; if (left != null) { left = Math.max(0, left); if (some) left = Math.min(left, n); } return { 엔: some ? n : null, 남: left };
  }
  function tOf(e) { return e.t; }
  function lastPress(r) { return Math.max(max0(r.ev || [], tOf), max0(r.시계 || [], tOf)); }
  function tableOf(r, g) { return g.T ? find(r.표, g.T) : null; }

  function endOf(r, now) {
    var g = face(r.시계), t = tableOf(r, g), c, q, s; if (g.E != null) return g.E; if (g.S == null || !t) return null; c = count(r.ev); if (c.남 !== 1) return null; q = regOf(t, g, now); if (!q.closed) return null;
    s = Math.max(max0(r.ev || [], tOf), q.at || 0) + RULE.alone; return s;
  }

  function until(r, day, now) {
    var g = face(r.시계), t = tableOf(r, g), a = lastPress(r) + RULE.press, q, e = endOf(r, now), x;
    if (t && g.S != null && g.M == null) { q = regOf(t, g, now); if (q.at != null) a = Math.max(a, q.at + RULE.reg); x = endsAt(t, g, now); if (x != null) a = Math.min(a, x + RULE.over); }
    if (e != null) a = Math.min(a, e + RULE.end); return Math.min(a, dayStart(addDay(day, 1)));
  }

  function line(r, place, id, now) {
    var d = r.일정, g, t, p, c, s, till, a = [], i, x, e, sure, end, fin; if (!d) return null; g = face(r.시계); t = tableOf(r, g); c = count(r.ev); s = startMs(d.날, d.시작);
    e = endOf(r, now); end = e != null && e <= now; fin = end && id.charAt(0) !== 'x';
    sure = g.S != null && id.charAt(0) !== 'x' && s != null && g.S >= s - RULE.early && g.S <= s + RULE.late; if (!sure && !fin && !(c.엔 >= 2)) return null;
    till = until(r, d.날, now); if (till <= now && !fin && !(t && g.S != null && id.charAt(0) !== 'x' && regOf(t, g, now).closed)) return null; p = pos(t, g, now); sure = t && t.틀 === '매장';
    if (t && (p.st === 'run' || p.st === 'pause') && !end) for (i = p.i, x = now; i < t.줄.length && a.length < RULE.aheadMax; i++) { if (a.length >= RULE.ahead && (x > till || p.st === 'pause')) break; a.push(t.줄[i].length === 1 ? [len(t, g, i) / MIN, 0] : sure ? [len(t, g, i) / MIN, lvAt(t, i)].concat(t.줄[i].slice(1)) : [len(t, g, i) / MIN, lvAt(t, i)]); x += i === p.i ? p.left : len(t, g, i); }
    var q = p.reg || { closed: false, at: null }, begin = id.charAt(0) === 'x' && g.S != null ? hm(g.S) : d.시작 || '';
    return { 펍: place, id: id, k: [place, d.날, begin, d.이름].join('|'), 날짜: d.날, 시작: begin, 이름: d.이름, 엔: c.엔, 남: c.남, 레벨: a.length ? p.lv : null, 다음: a.length && p.st === 'run' ? Math.round(p.endAt) : null,
      멈춤: p.st === 'pause' && !end, 마감: !!q.closed || end, 끝: end, 바뀜: Math.min(lastPress(r), now), 출처: '직원', 시작함: g.S != null, 앞: a.length ? a : null, 틀: t ? t.틀 : null, 마감lv: t && g.R == null ? t.마감lv : null, 열림: q.again && !end || undefined, 마감때: q.at != null ? Math.round(end ? Math.min(q.at, e) : q.at) : null, 까지: Math.round(till) };
  }


  function clone(x) { var o = {}, k; for (k in x) if (Object.prototype.hasOwnProperty.call(x, k)) o[k] = x[k]; return o; }

  function ahead(x, now) {
    var o = clone(x), a = x.앞, i = 0, end = x.다음; o.쉼 = false; o.칸 = null; o.뒤 = null; if (x.마감때 != null && x.마감때 <= now) o.마감 = true; if (!a || !a.length) return o;
    if (!x.멈춤) { if (end == null) return o; while (end <= now) { i++; if (i >= a.length) { o.레벨 = null; o.다음 = null; o.앞 = null; return o; } end += a[i][0] * MIN; } o.다음 = end; }
    o.앞 = a.slice(i); o.칸 = a[i]; o.쉼 = !a[i][1]; if (a[i][1]) o.레벨 = a[i][1]; else if (i && a[i - 1][1]) o.레벨 = a[i - 1][1]; for (i = 1; i < o.앞.length && !o.뒤; i++) if (o.앞[i][1]) o.뒤 = o.앞[i]; return o;
  }

  function done(x, now) { return !!x && (x.끝 === true || x.남 === 1 && x.엔 >= 2 && !!ahead(x, now).마감); }
  function same(a, b) { if (a.펍 !== b.펍) return false; if (a.id === b.id) return true; var x = startMs(a.날짜, a.시작), y = startMs(b.날짜, b.시작); return x != null && y != null && Math.abs(x - y) <= RULE.same; }
  function better(a, b, now) {
    var x = FROM.indexOf(a.출처 || '직원'), y = FROM.indexOf(b.출처 || '직원'); if (x === y) return a.바뀜 >= b.바뀜; if (x > y) return !better(b, a, now); return !(now - a.바뀜 > RULE.old && b.바뀜 > a.바뀜);
  }
  function one(list, now) { var r = [], i, j, hit; for (i = 0; i < list.length; i++) { if (list[i].까지 != null && list[i].까지 <= now) continue; hit = -1; for (j = 0; j < r.length; j++) if (r[j].출처 !== list[i].출처 && same(r[j], list[i])) hit = j; if (hit < 0) r.push(list[i]); else if (better(list[i], r[hit], now)) r[hit] = list[i]; } return r; }
  function iso(ms) { return ms == null ? undefined : new Date(ms).toISOString(); }

  function board(x, now) {
    var o = ahead(x, now), q = o.칸, n = o.뒤, live = o.멈춤 ? null : o.다음; return { id: 'n' + o.id, 펍: [o.펍], 이름: plain(o.이름), 시작: o.시작, 진행: true, 매장수: 1, 출처: o.출처 || '직원', 닫힘: o.마감 || undefined, 마감: iso(o.마감때), 마감lv: o.마감lv || undefined, 조각: [{ 때: iso(o.바뀜) }],
      붙임: (o.출처 === '업체' ? '매장 시계에서 온 숫자' : o.출처 === '읽기' ? '' : '매장이 직접 누른 숫자') + (o.틀 === '기본' && q ? ' · 레벨 시간은 기본 틀' : o.틀 === '포스터기본' && q ? ' · 레벨 시간은 포스터 기준' : ''),
      지금: { 때: iso(o.바뀜), lv: q ? (o.쉼 ? n && n[1] : q[1]) : !x.앞 && o.레벨 && (o.다음 == null || o.다음 > now) ? o.레벨 : null, sb: q && !o.쉼 && q[3] ? q[2] : null, bb: q && !o.쉼 && q[3] ? q[3] : null, 쉼: !!o.쉼, 멈춤: !!o.멈춤, 끝시: live && live > now ? iso(live) : null, 다음: n ? { lv: n[1], sb: n[3] ? n[2] : null, bb: n[3] || null } : null, 남은: o.남, 엔: o.엔 } };
  }


  function flat(s) { return String(s || '').replace(/\s/g, '').toLowerCase(); }
  function today(data, piece, place, day) {
    var all = data && Array.isArray(data.대회) ? data.대회 : [], p = piece || {}, own = [], base = [], r = [], seen = {}, i, j, t, k, id, o, hit, gone = {}, has = function (a, v) { return Array.isArray(a) && a.indexOf(v) >= 0; };
    if (has(p.rest, day)) return []; for (i = 0; i < (p.gone || []).length; i++) if (p.gone[i]) gone[p.gone[i].k] = 1;
    for (i = 0; i < all.length; i++) { t = all[i]; if (!t || t.펍 !== place || t.날짜 !== day) continue; id = t.id || tourId(place, t); while (seen[id]) id += 'x'; seen[id] = 1; base.push({ id: id, t: t, k: keyOf(place, t) }); }
    for (i = 0; i < (p.tours || []).length; i++) if (p.tours[i] && p.tours[i].날짜 === day) own.push(p.tours[i]);
    var covers = function (x, b) { var n = 0, m; if (has(x.대신, b.k)) return true; if (flat(x.이름) !== flat(b.t.이름)) return false; if ((x.시작 || '') === (b.t.시작 || '')) return true; for (m = 0; m < base.length; m++) if (flat(base[m].t.이름) === flat(b.t.이름)) n++; return n === 1; };
    var put = function (id, t, o) { r.push({ id: id, 날: day, 이름: String(t.이름 || '대회').slice(0, 60), 사진: String(t.사진 || '').slice(0, 120), 시작: startMs(day, t.시작) == null ? '' : t.시작, 참가비: ticket(t.참가비), 보장: ticket(t.보장), 레지마감: t.레지마감 || '', 구조: t.구조 || null, 레벨: t.레벨 || (o && !t.구조 ? o.레벨 : null) || null, 휴식: t.조건 && t.조건.휴식 || o && o.조건 && o.조건.휴식 || null }); };
    for (j = 0; j < own.length; j++) {
      t = own[j]; if (flat(t.이름) !== '토너먼트' || !t.시작 || (t.대신 || []).length) continue; k = null; o = 0; for (i = 0; i < base.length; i++) if (base[i].t.시작 === t.시작) { o++; k = base[i]; }
      if (o !== 1) continue; hit = false; for (i = 0; i < own.length; i++) if (has(own[i].대신, k.k)) hit = true; if (hit) continue; t = clone(t); t.이름 = k.t.이름; t.대신 = [k.k]; own[j] = t;
    }
    for (i = 0; i < base.length; i++) { if (gone[base[i].k]) continue; hit = false; for (j = 0; j < own.length; j++) if (covers(own[j], base[i])) hit = true; if (!hit) put(base[i].id, base[i].t); }
    for (j = 0; j < own.length; j++) { if (own[j].취소) continue; o = null; for (i = 0; i < base.length; i++) if (covers(own[j], base[i])) o = base[i].t; put(own[j].id, own[j], o); }
    return r.sort(function (a, b) { return (startMs(day, a.시작) || 9e15) - (startMs(day, b.시작) || 9e15); });
  }

  function list(a, recs, day) {
    var r = [], have = {}, extra = [], i, j, t, d, id, hit, g; for (i = 0; i < a.length; i++) have[a[i].id] = 1;
    for (id in recs) if (Object.prototype.hasOwnProperty.call(recs, id) && !have[id] && recs[id].일정) { t = clone(recs[id].일정); t.id = id; t.날 = day; if (id.charAt(0) === 'x' && !t.시작) { g = face(recs[id].시계); if (g.S != null) t.시작 = hm(g.S); } extra.push(t); }
    for (i = 0; i < a.length; i++) { t = a[i]; d = recs[t.id] && recs[t.id].일정; hit = false; if (!d && t.시작) for (j = 0; j < extra.length; j++) if (extra[j].시작 === t.시작 && extra[j].id.charAt(0) !== 'x') hit = true; if (hit) continue; t = clone(t); if (d) { t.이름 = d.이름; t.보장 = ticket(d.보장); t.참가비 = ticket(d.참가비); } r.push(t); }
    r = r.concat(extra); for (i = 0; i < r.length; i++) r[i].줄 = i; return r.sort(function (x, y) { return (startMs(day, x.시작) || 9e15) - (startMs(day, y.시작) || 9e15) || x.줄 - y.줄; });
  }

  function look(r, now) { var g = face(r.시계), t = tableOf(r, g), p = pos(t, g, now), e = endOf(r, now); if (e != null && e > now) e = null; if (e != null && p.st !== 'end') { p.st = 'end'; p.reg.closed = true; } return { r: r, g: g, T: t, p: p, c: count(r.ev), e: e }; }

  return { plain: plain, ticket: ticket, RULE: RULE, MIN: MIN, HOUR: HOUR, FRAME: FRAME, ACTS: ACTS, bizDay: bizDay, dayStart: dayStart, addDay: addDay, hm: hm, startMs: startMs, num: num, clock: clock, span: span, hs: hs, tourId: tourId, keyOf: keyOf, money: money, seal: seal, levels: levels, cleanTable: cleanTable, regLevel: regLevel, posterTable: posterTable, baseTable: baseTable, shopTable: shopTable, lastTable: lastTable,
    blank: blank, copy: copy, pos: pos, regOf: regOf, endsAt: endsAt, find: find, press: press, head: head, face: face, alive: alive, add: add, used: used, count: count, lastPress: lastPress, tableOf: tableOf, endOf: endOf, until: until, line: line, ahead: ahead, done: done, one: one, same: same, better: better, board: board, today: today, list: list, look: look };
})();
