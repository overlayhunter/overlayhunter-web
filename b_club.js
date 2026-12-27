



(function () {
  "use strict";
  const OH = window.OH, H = OH.h, { esc, md, DOW, dOf, addDay, won } = H;
  const KEY = '모임_할거리', NICK = '자랑_별명', APP = '오버레이 사냥꾼';
  const CHECK = ['신분증 챙기기 (19세 이상)', '참가비와 결제 방법 확인하기', '레지 마감 시각 확인하기', '가서 "처음이에요"라고 말하기'];
  const KINDS = [['prize', '🏆 입상'], ['seat', '🎟 참가권'], ['month', '📅 이번 달 기록'], ['quiz', '🧠 퀴즈 점수']];
  const THEMES = [['금색', '#17140a', '#f5a623'], ['남색', '#0d1b33', '#6db3ff'], ['초록', '#0e2a1d', '#5fd39a']];
  const st = { v: 'home', msg: '', c: null, jump: false };
  const txt = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);


  const load = () => { const o = OH.store.obj(KEY); return { 날: Array.isArray(o.날) ? o.날.filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).slice(-90) : [], 챙김: Array.isArray(o.챙김) ? o.챙김.filter(i => i >= 0 && i < CHECK.length) : [], 본: o.본 && typeof o.본 === 'object' ? o.본 : null }; };
  const save = o => OH.store.set(KEY, o);
  const nickNow = () => { const n = OH.store.get(NICK, ''); return typeof n === 'string' ? n.slice(0, 12) : ''; };
  const recs = () => { const k = OH.ON('bank') && OH.BLOCKS.bank && OH.BLOCKS.bank.keep; const g = k && k.give ? k.give() : null; return g && Array.isArray(g.recs) ? g.recs : []; };
  const seats = () => { const k = OH.ON('tick') && OH.BLOCKS.tick && OH.BLOCKS.tick.keep; const g = k && k.give ? k.give() : null; return g && Array.isArray(g.표) ? g.표.filter(x => x.장 > 0) : []; };
  const lastQuiz = () => OH.store.arr('퀴즈점수').filter(x => x.점 >= 0 && x.점 <= 100).slice(-1)[0] || null;


  function seen() {
    const p = OH.store.get('퀴즈판', null), m = lastQuiz();
    return { n: Object.keys(OH.store.obj('quiz')).length, t: m ? +m.때 || 0 : 0, p: p && p.phase === 'end' && Array.isArray(p.picks) ? p.판 + '|' + p.picks.map(x => x.글).join('/') : '' };
  }
  function mark() {
    const o = load(), now = seen(), was = o.본;
    if (was && now.n === was.n && now.t === was.t && (now.p === was.p || !now.p)) return false;
    const did = !!was && (now.n > was.n || now.t > was.t || !!now.p && now.p !== was.p);
    if (did && !o.날.includes(OH.TODAY)) o.날.push(OH.TODAY);
    o.본 = { n: now.n, t: now.t, p: now.p || (was ? was.p : '') };
    save(o); return did;
  }
  function streak() {
    const d = new Set(load().날); let day = d.has(OH.TODAY) ? OH.TODAY : addDay(OH.TODAY, -1), n = 0;
    while (d.has(day)) { n++; day = addDay(day, -1); }
    return n;
  }




  const swap = (s, re, no, to) => {
    let out = '', at = 0, m; re.lastIndex = 0;
    while ((m = re.exec(s))) { if (m.index && no(s[m.index - 1], m[0])) { re.lastIndex = m.index + 1; continue; } out += s.slice(at, m.index) + to(m); at = re.lastIndex; }
    return out + s.slice(at);
  };
  const 글자뒤 = (p, m) => /^라인/.test(m) ? /[가-힣]/.test(p) : /^id/i.test(m) && /[a-z]/i.test(p);
  const noId = s => swap(swap(s, /(?:(?:카카오\s?톡|카톡|라인|텔레(?:그램)?|인스타(?:그램)?)\s*)?(?:아이디|아디|id(?![a-z]))\s*(?:는|은)?\s*[:：=\-]?\s*@?[a-z0-9._\-]{3,}/gi, 글자뒤, () => ''),
    /(?:카카오\s?톡|카톡|라인|텔레그램|텔레|인스타그램|인스타|[Kk]akao(?:[Tt]alk)?)\s*[:：=]?\s*@?[a-z0-9_][A-Za-z0-9._\-]{3,}/g, 글자뒤, () => '').replace(/@[A-Za-z0-9._\-]{3,}/g, '');
  const noLink = s => noId(String(s || '')).replace(/(https?:\/\/|www\.)\S+/gi, '').replace(/[a-z0-9-]+\.(com|net|kr|io|gg|me|co)\b\S*/gi, '').replace(/01[016789][\s.-]?\d{3,4}[\s.-]?\d{0,4}/g, '');
  const noMoney = s => s.replace(/(\d[\d,.]*\s*(억|천만|백만|만|천)?\s*원)|(\d[\d,.]*\s*(억|천만|백만|만)(?!\s*(칩|GTD|\d)))|(\d{1,3}(,\d{3})+(?!,\d|\s*(칩|GTD|명|만|억|천|\d)))|(\d{5,}(?!\s*(칩|GTD|명|\d)))/gi, '○○');

  const KWON = /[일이삼사오육칠팔구십백천만억]*[십백천만억][일이삼사오육칠팔구십백천만억]*(?:\s?[십백천만억])*\s?(?:원|불|달러)(?!정|래|인|장|형)/g;
  const KNUM = /(?:(?:[일이삼사오육칠팔구]?[십백천]만|[일이삼사오육칠팔구]백|[삼오육칠팔구]천|[일이삼사오육칠팔구]억)(?:\s?[일이삼사오육칠팔구]?[십백천]만?)*|\d+\s?[백천])(?=$|[^가-힣]|을|를|이나|이|은|는|도|벌|땄|따|먹|넘|정도|짜리|쯤|씩|가량)(?!\s*(?:칩|GTD|명|개런티|\d))/gi;
  const clean = (s, money) => { const t = txt(noLink(s), 60); return money ? t : swap(swap(noMoney(t), KWON, (p, m) => m[0] === '만' && /[가-힣]/.test(p), () => '○○'), KNUM, p => /[가-힣\d]/.test(p), () => '○○'); };


  const blank = kind => ({ kind, nick: nickNow(), title: '', place: '', date: OH.TODAY, rank: '', entry: '', seat: '', prize: '', say: '', money: false, theme: 0, n: 0, itm: 0, score: 0, tier: '' });
  function monthCard(c) {
    const m = OH.TODAY.slice(0, 7), a = recs().filter(r => String(r.날짜).startsWith(m));
    c.n = a.length; c.itm = a.filter(r => +r.상금 > 0 || r.참가권).length;
    c.prize = String(a.reduce((s, r) => s + (r.통화 === 'KRW' || !r.통화 ? +r.상금 || 0 : 0), 0) || '');
    return c;
  }
  function quizCard(c) {
    const m = lastQuiz(); if (!m) return c;
    c.score = m.점; c.date = m.날짜; c.tier = m.점 >= 90 ? '오버레이 사냥꾼' : m.점 >= 70 ? '명사수' : m.점 >= 45 ? '추적꾼' : '새내기';
    return c;
  }
  function make(kind) { const c = blank(kind); if (kind === 'month') monthCard(c); if (kind === 'quiz') quizCard(c); return c; }
  function fromRec(r) {
    const c = make(r.순위 ? 'prize' : r.참가권 ? 'seat' : 'prize');
    Object.assign(c, { title: r.이름 || '', place: r.장소 || '', date: r.날짜, rank: r.순위 ? String(r.순위) : '', entry: r.엔트리 ? String(r.엔트리) : '', seat: r.참가권 || '', prize: (!r.통화 || r.통화 === 'KRW') && +r.상금 > 0 ? String(r.상금) : '' });
    return c;
  }
  const fromSeat = x => Object.assign(make('seat'), { seat: x.이름 || '참가권', place: x.곳 || '' });
  const ready = c => c.kind === 'prize' ? !!(txt(c.rank, 6) || txt(c.title, 40)) : c.kind === 'seat' ? !!txt(c.seat, 40) : c.kind === 'month' ? c.n > 0 : !!c.tier;


  function parts(c) {
    const show = !!c.money, t = s => clean(s, show), rank = txt(c.rank, 6).replace(/\D/g, ''), entry = txt(c.entry, 7).replace(/\D/g, '');
    const o = { badge: '', big: '', sub: '', lines: [], say: t(c.say), nick: clean(c.nick, show) || '이름 없는 사냥꾼', money: '' };
    if (c.kind === 'prize') { o.badge = '입상'; o.big = rank ? rank + '등' : '입상'; o.sub = entry ? entry + '명 참가' : ''; o.lines = [t(c.title), t(c.place)]; }
    else if (c.kind === 'seat') { o.badge = '참가권 획득'; o.big = t(c.seat) || '참가권'; o.lines = [t(c.title), t(c.place)]; }
    else if (c.kind === 'month') { o.badge = (+OH.TODAY.slice(5, 7)) + '월 내 기록'; o.big = c.n + '번 참가'; o.sub = '입상 ' + c.itm + '번'; }
    else { o.badge = '홀덤 퀴즈 5문제'; o.big = c.score + '점'; o.sub = '5문제 평균'; }
    o.lines = o.lines.filter(Boolean);
    if (/^\d{4}-\d\d-\d\d$/.test(c.date) && c.kind !== 'month') o.lines.push(c.date.slice(0, 4) + '년 ' + (+c.date.slice(5, 7)) + '월 ' + (+c.date.slice(8)) + '일');
    const p = +String(c.prize).replace(/\D/g, '');
    if (show && p > 0 && (c.kind === 'prize' || c.kind === 'month')) o.money = '상금 ' + won(p) + '원';
    return o;
  }
  function draw(c) {
    const o = parts(c), [, bg, pt] = THEMES[c.theme] || THEMES[0], W = 1080, Hh = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = pt; g.lineWidth = 8; g.strokeRect(40, 40, W - 80, Hh - 80);
    g.lineWidth = 2; g.strokeRect(62, 62, W - 124, Hh - 124);
    const line = (s, y, px, col, bold, max = 900) => { do g.font = `${bold ? 800 : 500} ${px}px sans-serif`; while (g.measureText(s).width > max && --px > 22); let v = s; while (g.measureText(v).width > max && v.length > 2) v = v.slice(0, -2) + '…'; g.fillStyle = col; g.fillText(v, W / 2, y); };
    line('♠ ♥ ♦ ♣', 170, 44, pt, false);
    line(o.badge, 270, 52, '#ffffff', true);
    g.fillStyle = pt; g.fillRect(W / 2 - 90, 304, 180, 6);
    line(o.big, 530, 210, pt, true);
    if (o.sub) line(o.sub, 620, 48, '#d8d3c5', false);
    line(o.nick, 770, 92, '#ffffff', true);
    let y = 860; o.lines.forEach(s => { line(s, y, 46, '#d8d3c5', false); y += 68; });
    if (o.money) { line(o.money, y + 10, 52, pt, true); y += 76; }
    if (o.say) line('“' + o.say + '”', Math.max(y + 40, 1130), 46, '#ffffff', false);
    line(APP + ' · 본인이 적은 기록', Hh - 100, 34, pt, true);
    return cv;
  }
  const fileName = c => '자랑_' + (KINDS.find(k => k[0] === c.kind) || KINDS[0])[1].replace(/^\S+\s/, '').replace(/\s/g, '') + '_' + OH.TODAY + '.png';
  function blobOf(url) { const [h, b] = url.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: h.slice(5, h.indexOf(';')) }); }
  function download(c) { const u = URL.createObjectURL(blobOf(draw(c).toDataURL('image/png'))), l = document.createElement('a'); l.href = u; l.download = fileName(c); document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  function say(m) { st.msg = m; const e = document.getElementById('cl_msg'); if (e) e.textContent = m; }
  function send(c) {
    let file; try { file = new File([blobOf(draw(c).toDataURL('image/png'))], fileName(c), { type: 'image/png' }); } catch (e) { }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).then(() => say('보냈습니다.'), e => { if (!e || e.name !== 'AbortError') { download(c); say('보내기가 안 돼서 그림을 저장했습니다. 저장한 그림을 보내 주세요.'); } }); return; }
    download(c); say('이 기기는 바로 보내기가 안 됩니다. 저장한 그림을 보내 주세요.');
  }


  function askText(t) {
    const p = OH.base.pubById[t.펍] || {};
    return ['같이 갈 사람?', [p.이름, OH.h.shown(t).이름 || '대회'].filter(Boolean).join(' · '), `${md(t.날짜)}(${DOW[dOf(t.날짜).getDay()]}) ${t.시작 ? t.시작 + ' 시작' : '시작 시간 미정'}`, t.장소 || p.주소 || ''].filter(Boolean).join('\n');
  }
  function ask(t, el) {
    const s = noLink(askText(t)), done = x => { if (el) el.textContent = x; };
    const old = () => { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); done(ok ? '복사됨 · 친구에게 붙여 넣기' : '복사가 막혔습니다'); };
    if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text: s }).catch(e => { if (e && e.name !== 'AbortError') old(); });
    else if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => done('복사됨 · 친구에게 붙여 넣기'), old);
    else old();
  }


  const sources = () => {
    const r = recs().filter(x => x.순위 || x.참가권 || +x.상금 > 0).sort((a, b) => String(b.날짜).localeCompare(String(a.날짜))).slice(0, 4).map(x => ({ id: 'r' + x.id, t: `${md(x.날짜)} ${x.이름 || x.장소 || '기록'}`, s: [x.순위 ? x.순위 + '등' : '', x.참가권 ? '참가권' : ''].filter(Boolean).join(' · ') || '상금 받은 날' }));
    const s = seats().slice(0, 3).map(x => ({ id: 't' + x.id, t: [x.곳, x.이름].filter(Boolean).join(' · '), s: '내 이용권' }));
    return r.concat(s);
  };
  function home() {
    const n = streak(), o = load(), today = o.날.includes(OH.TODAY), q = OH.ON('quiz'), p = q && OH.ON('play') && window.OHPLAYVIEW;
    const week = [6, 5, 4, 3, 2, 1, 0].map(i => { const d = addDay(OH.TODAY, -i), on = o.날.includes(d); return `<span class="${on ? 'on' : ''}${i ? '' : ' now'}" role="img" aria-label="${md(d)} ${on ? '풀었음' : '안 풀었음'}"><b>${on ? '✔' : ''}</b><small>${i ? DOW[dOf(d).getDay()] : '오늘'}</small></span>`; }).join('');
    const stamps = stampList(), src = sources();
    return `<div class="cl"><h1>자랑 · 할 거리</h1>
      <h2>자랑 카드 만들기</h2>
      <div class="sub">입상·참가권·기록을 그림 한 장으로. 별명만 들어가고 시상 숫자는 가려집니다.</div>
      <div class="cl-g">${KINDS.map(([k, t]) => `<button class="main" data-b="club.new" data-id="${k}">${t}</button>`).join('')}</div>
      ${src.length ? `<div class="sub" style="margin-top:10px">내가 적어 둔 것으로 바로 만들기</div>${src.map(x => `<button class="cl-row" data-b="club.pick" data-id="${esc(x.id)}"><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><i>›</i></button>`).join('')}` : ''}
      <h2>오늘 할 거리</h2>
      ${q ? `<div class="box"><b class="cl-n">${n ? `🔥 ${n}일째 이어서 푸는 중` : '🔥 오늘부터 이어 풀기'}</b><div class="cl-week">${week}</div>
        <div class="sub">${today ? '오늘 몫은 했습니다. 내일 또 오면 하루 늘어납니다.' : '오늘 한 문제만 풀면 하루가 쌓입니다.'}</div>
        <button class="main cl-w" data-b="quiz.open" data-id="">오늘의 문제 풀기</button>
        ${p ? '<button class="cl-w" data-b="play.open" data-k="0">직접 한 판 쳐 보기</button>' : ''}</div>` : ''}
      <button class="cl-row" data-tab="today"><span><b>오늘 갈 수 있는 대회 보기</b><small>레지 마감이 가까운 순</small></span><i>›</i></button>
      ${OH.ON('bank') ? '<button class="cl-row" data-tab="bank"><span><b>다녀온 대회 적어 두기</b><small>적어 두면 자랑 카드가 저절로 채워집니다</small></span><i>›</i></button>' : ''}
      ${OH.ON('pub') ? '<button class="cl-row" data-tab="pubs"><span><b>자주 가는 매장 ★ 해 두기</b><small>첫 화면에 그 매장 대회가 먼저 나옵니다</small></span><i>›</i></button>' : ''}
      <h2>같이 어울리기</h2>
      <a class="btn cl-row" data-old href="/meetup/"><span><b>정모</b><small>정모 날짜와 참가 방법</small></span><i>›</i></a>
      <a class="btn cl-row" data-old href="/review/"><span><b>매장 후기</b><small>다녀온 손님이 쓴 글</small></span><i>›</i></a>
      <a class="btn cl-row rv-write" target="_blank" rel="noopener" href="https://script.google.com/macros/s/AKfycbzbQ2vXWISMZxaTxfSoPIIbj564PpcpiJyQwwHpEi5YxA6Nb6mfNpWjf7C7xGtIFQnaLg/exec"><span><b>후기 쓰기</b><small>핀볼 이용권으로 다녀오신 분</small></span><i>›</i></a>
      ${rooms()}${devBox()}
      <h2>처음 가는 날 챙길 것 <small>${o.챙김.length}/${CHECK.length}</small></h2>
      ${CHECK.map((t, i) => `<button class="cl-row" data-b="club.check" data-id="${i}" aria-pressed="${o.챙김.includes(i)}"><span>${o.챙김.includes(i) ? '✅' : '⬜'} ${esc(t)}</span></button>`).join('')}
      <h2>내 도장 <small>${stamps.filter(x => x[2]).length}/${stamps.length}</small></h2>
      <div class="cl-stamps">${stamps.map(([i, t, on]) => `<div class="${on ? 'on' : ''}"><b>${on ? i : '·'}</b><small>${t}</small></div>`).join('')}</div>
      <div class="note">도장과 기록은 이 폰에만 남고 나만 봅니다.</div></div>`;
  }
  function stampList() {
    const r = recs(), places = new Set(r.map(x => txt(x.장소, 40)).filter(Boolean)).size, d = load(), fav = OH.ON('mine') && OH.BLOCKS.mine.favs ? OH.BLOCKS.mine.favs().length : 0, n = streak();
    return [['📝', '첫 기록', r.length >= 1], ['🗺', '매장 3곳 가 봄', places >= 3], ['📚', '기록 10개', r.length >= 10], ['🧠', '첫 문제', Object.keys(OH.store.obj('quiz')).length >= 1], ['🔥', '3일 이어 풀기', n >= 3], ['💪', '7일 이어 풀기', n >= 7], ['★', '단골 매장 정함', fav >= 1], ['🎒', '갈 준비 끝', d.챙김.length === CHECK.length]];
  }
  function rooms() {
    const q = OH.BLOCKS.quick, r = OH.ON('quick') && q.test && q.test.ROOMS ? q.test.ROOMS.filter(x => x.url) : [];
    return r.map(x => `<a class="btn cl-row" target="_blank" rel="noopener" href="${esc(x.url)}"><span><b>${esc(x.name)} 들어가기</b><small>카카오톡 오픈채팅</small></span><i>›</i></a>`).join('');
  }
  function devBox() {
    /*개발>*/
    if (OH.DEV && OH.ON('board') && OH.BLOCKS.board.test) {
      const n = OH.BLOCKS.board.test.notis().length;
      return `<div class="box"><b>여럿이 같이 쓰는 것 (시험판)</b>
        <button class="main cl-w" data-b="board.qb" data-id="mate">🤝 같이 갈 사람 찾기</button>
        <button class="cl-w" data-b="board.qb" data-id="brag">🏆 자랑 게시판</button>
        <button class="cl-w" data-b="board.qb" data-id="all">💬 게시판 전체</button>
        <button class="cl-w" data-b="board.noti">🔔 새 댓글 ${n}개</button></div>`;
    }
    /*<개발*/
    return '';
  }
  const field = (f, label, max, ph, mode) => `<label class="cl-f"><span>${label}</span><input data-f="${f}" maxlength="${max}" autocomplete="off" ${mode ? 'inputmode="numeric"' : ''} placeholder="${esc(ph)}" value="${esc(st.c[f])}"></label>`;
  function cardView() {
    const c = st.c;
    if (c.kind === 'quiz') quizCard(c); else if (c.kind === 'month') monthCard(c);
    const ok = ready(c);
    const none = c.kind === 'month' ? '이번 달에 적은 기록이 없습니다. 내 기록에 한 번 적으면 만들 수 있습니다.' : c.kind === 'quiz' ? '5문제 점수가 아직 없습니다. 5문제를 풀면 만들 수 있습니다.' : c.kind === 'seat' ? '아래에 참가권 이름을 적으면 그림이 나옵니다.' : '아래에 순위나 대회 이름을 적으면 그림이 나옵니다.';
    return `<div class="cl" data-form="club"><div class="sticky row"><button class="sm" data-b="club.back">‹ 뒤로</button><b>자랑 카드</b></div>
      <div class="cl-g cl-k">${KINDS.map(([k, t]) => `<button data-b="club.kind" data-id="${k}" class="${c.kind === k ? 'on' : ''}" aria-pressed="${c.kind === k}">${t}</button>`).join('')}</div>
      <div id="cl_prev">${preview()}</div>
      <div id="cl_none" class="band soft"${ok ? ' hidden' : ''}>${none}</div>
      ${!ok && c.kind === 'month' ? '<button class="main cl-w" data-tab="bank">내 기록 적으러 가기</button>' : !ok && c.kind === 'quiz' ? '<button class="main cl-w" data-b="club.quiz5">5문제 풀러 가기</button>' : ''}
      <button class="main cl-w" data-b="club.save"${ok ? '' : ' disabled'}>그림으로 저장</button>
      <button class="cl-w" data-b="club.send"${ok ? '' : ' disabled'}>친구에게 그림 보내기</button>
      ${boardBtn(ok)}
      <div class="sub" id="cl_msg" role="status">${esc(st.msg)}</div>
      <h2>고치기</h2>
      ${field('nick', '별명 (진짜 이름 말고)', 12, '안 적으면 "이름 없는 사냥꾼"')}
      ${c.kind === 'prize' ? field('rank', '몇 등', 6, '3', 1) + field('entry', '몇 명 참가', 7, '128', 1) : ''}
      ${c.kind === 'seat' ? field('seat', '참가권 이름', 40, '메인 대회 참가권') : ''}
      ${c.kind === 'prize' || c.kind === 'seat' ? field('title', '대회 이름', 40, '안 적어도 됨') + field('place', '매장', 30, '안 적어도 됨') + `<label class="cl-f"><span>날짜</span><input data-f="date" type="date" value="${esc(c.date)}"></label>` : ''}
      ${field('say', '한마디', 30, '안 적어도 됨')}
      ${c.kind === 'prize' || c.kind === 'month' ? `<button class="cl-row" data-b="club.money" aria-pressed="${c.money}"><span>${c.money ? '✅ 시상 숫자 보이는 중' : '🙈 시상 숫자 가리는 중'}<small>${c.money ? '다시 누르면 가립니다' : '누르면 적은 시상이 그림에 나옵니다'}</small></span></button>${c.money && c.kind === 'prize' ? field('prize', '상금 (원)', 12, '숫자만', 1) : ''}` : ''}
      <div class="sub" style="margin-top:8px">색</div><div class="cl-g cl-t">${THEMES.map((t, i) => `<button data-b="club.theme" data-id="${i}" class="${c.theme === i ? 'on' : ''}" aria-pressed="${c.theme === i}">${t[0]}</button>`).join('')}</div>
      <div class="note">그림에는 주소와 전화번호가 들어가지 않습니다.</div></div>`;
  }
  function boardBtn(ok) {
    /*개발>*/
    if (OH.DEV && OH.ON('board')) return `<button class="cl-w" data-b="club.toboard"${ok ? '' : ' disabled'}>자랑 게시판에 올리기 (시험판)</button>`;
    /*<개발*/
    return '';
  }
  const preview = () => ready(st.c) ? `<img class="cl-img" alt="자랑 카드 미리 보기. 길게 누르면 저장할 수 있습니다" src="${draw(st.c).toDataURL('image/png')}">` : '';
  const view = () => st.v === 'card' && st.c ? cardView() : home();

  function open(c) { st.c = c; st.v = 'card'; st.msg = ''; st.jump = true; OH.S.tab = 'club'; OH.S.pub = null; }
  function act(a, d, el) {
    if (a === 'go') { st.v = 'home'; st.jump = true; OH.S.tab = 'club'; OH.S.pub = null; }
    else if (a === 'ask') { const t = OH.base.tourById(d.id); if (t) ask(t, el); return false; }
    else if (a === 'new') open(make(d.id));
    else if (a === 'pick') {
      const id = String(d.id), x = id[0] === 'r' ? recs().find(r => 'r' + r.id === id) : seats().find(s => 't' + s.id === id);
      if (!x) return; open(id[0] === 'r' ? fromRec(x) : fromSeat(x));
    }
    else if (a === 'back') { st.v = 'home'; st.jump = true; }
    else if (a === 'quiz5') { if (OH.ON('quiz')) { OH.S.tab = 'quiz'; OH.S.pub = null; OH.BLOCKS.quiz.act('set', {}); } }
    else if (a === 'kind') { const old = st.c; st.c = Object.assign(make(d.id), { nick: old.nick, say: old.say, theme: old.theme }); st.msg = ''; }
    else if (a === 'theme') st.c.theme = +d.id || 0;
    else if (a === 'money') st.c.money = !st.c.money;
    else if (a === 'save') { if (ready(st.c)) { download(st.c); say('저장했습니다. 사진첩이나 다운로드 폴더를 보세요. 안 보이면 그림을 길게 눌러 저장해 주세요.'); } return false; }
    else if (a === 'send') { if (ready(st.c)) send(st.c); return false; }
    else if (a === 'check') { const o = load(), i = +d.id; o.챙김 = o.챙김.includes(i) ? o.챙김.filter(x => x !== i) : o.챙김.concat(i); save(o); }
    /*개발>*/
    else if (a === 'toboard') { const o = parts(st.c); OH.BLOCKS.board.act('brag', { head: st.c.kind === 'seat' ? '참가권' : st.c.kind === 'prize' ? '입상' : '기타', title: (o.badge + ' ' + o.big).slice(0, 60), stat: [o.big, o.sub].filter(Boolean).join(' · ').slice(0, 40), body: [o.lines.join(' · '), o.say].filter(Boolean).join('\n') }); }
    /*<개발*/
  }
  function input(el) {
    const f = el.dataset.f; if (!f || !st.c) return;
    st.c[f] = el.value; if (f === 'nick') OH.store.set(NICK, el.value.slice(0, 12));
    hold();
    const p = document.getElementById('cl_prev'); if (p) p.innerHTML = preview();
    const ok = ready(st.c), n = document.getElementById('cl_none'); if (n) n.hidden = ok;
    document.querySelectorAll('.cl [data-b="club.save"],.cl [data-b="club.send"],.cl [data-b="club.toboard"]').forEach(b => { b.disabled = !ok; });
  }

  const DRAFT = 'oh_자랑_쓰던';
  function hold() { try { if (st.c) sessionStorage.setItem(DRAFT, JSON.stringify({ v: st.v, c: st.c })); } catch (e) { } }
  function unhold() {
    try {
      const n = performance.getEntriesByType('navigation')[0]; if (!n || n.type !== 'reload') return;
      const d = JSON.parse(sessionStorage.getItem(DRAFT)); if (!d || !d.c || !KINDS.some(k => k[0] === d.c.kind)) return;
      st.c = Object.assign(blank(d.c.kind), d.c); st.v = d.v === 'card' ? 'card' : 'home';
    } catch (e) { }
  }
  unhold();
  function after() {
    hold();
    const did = mark();
    if (OH.S.tab !== 'club') return;
    if (did && st.v === 'home') OH.render();
    if (st.jump) { st.jump = false; const e = document.getElementById('list'); if (e) e.scrollTop = 0; window.scrollTo(0, 0); }
  }

  const css = document.createElement('style');
  css.textContent = `.cl{max-width:720px;margin:0 auto;min-width:0}.cl h2 small{font-weight:400;color:var(--dim)}
.cl-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.cl-g button{min-height:52px;font-weight:700}.cl-t{grid-template-columns:repeat(3,1fr)}
.cl-w{width:100%;margin-top:8px;min-height:52px}
.cl .cl-row{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;text-align:left;margin-top:8px;min-height:56px;padding:6px 14px}.cl-row span{min-width:0;overflow-wrap:anywhere}.cl-row small{display:block;color:var(--dim);font-size:13px}.cl-row i{font-style:normal;flex:none}
.cl-n{font-size:19px}.cl-week{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:10px 0;text-align:center}.cl-week b{display:flex;align-items:center;justify-content:center;height:34px;border:1px solid var(--line);border-radius:8px}.cl-week .on b{background:var(--point);color:var(--point-ink);border-color:var(--point)}.cl-week .now b{border-width:2px;border-color:var(--point)}.cl-week small{font-size:12px;color:var(--dim)}
.cl-stamps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center}.cl-stamps div{border:1px dashed var(--line);border-radius:12px;padding:8px 2px;min-width:0;color:var(--dim)}.cl-stamps b{display:block;font-size:24px;line-height:32px}.cl-stamps small{display:block;font-size:12px;line-height:1.25;word-break:keep-all}.cl-stamps .on{border:2px solid var(--point);color:var(--ink)}
.cl-img{display:block;width:100%;max-width:380px;height:auto;margin:10px auto;border-radius:12px}
.cl-f{display:block;margin-top:8px}.cl-f span{display:block;font-size:13px;color:var(--dim)}.cl-f input{width:100%;min-height:48px}
.cl-mid{margin:10px 0}.cl-mid button{width:100%;min-height:48px;font-weight:800;word-break:keep-all;background:#f5a623;color:#17140a;border:2px solid #17140a}`;
  document.head.appendChild(css);

  OH.reg('club', {
    tab: { id: 'club', label: '자랑 · 할 거리', solo: true, view }, act, input, after,
    slots: {
      popShare: t => t.날짜 >= OH.TODAY ? `<button type="button" data-b="club.ask" data-id="${esc(t.id)}">🤝 같이 갈래?</button>` : '',
      todayMid: () => `<div class="cl-mid"><button data-b="club.go">🏆 자랑 카드 만들기 · ${streak() ? streak() + '일째 ' : ''}할 거리 ›</button></div>`,
      bankTop: () => `<div class="row" style="margin-top:10px"><button style="flex:1;min-height:48px" data-b="club.go">🏆 자랑 카드 만들기</button></div>`,
    },
    keep: { key: '할거리', label: '할 거리 기록', unit: '일', tab: 'club', keys: [KEY, NICK], count: () => load().날.length, give: () => ({ 날: load().날, 챙김: load().챙김, 별명: nickNow() }),
      peek: v => { const had = new Set(load().날); return v && Array.isArray(v.날) ? v.날.filter(d => !had.has(d)).length : 0; },
      take(v) { const o = load(), add = v && Array.isArray(v.날) ? v.날.filter(d => /^\d{4}-\d\d-\d\d$/.test(d) && !o.날.includes(d)) : []; o.날 = o.날.concat(add).sort().slice(-90); if (v && Array.isArray(v.챙김)) o.챙김 = [...new Set(o.챙김.concat(v.챙김.filter(i => i >= 0 && i < CHECK.length)))]; if (v && typeof v.별명 === 'string' && !nickNow()) OH.store.set(NICK, v.별명.slice(0, 12)); return save(o) ? add.length : -1; } },
    snap: () => ({ v: st.v }), restore: x => { st.v = x && x.v === 'card' && st.c ? 'card' : 'home'; },
    test: { st, askText, make, parts, draw, clean, mark, streak, ready },
  });
})();
