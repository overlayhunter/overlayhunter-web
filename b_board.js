


/*개발>*/
(function () {
  "use strict";
  if (!window.OH.DEV) return;
  const OH = window.OH, esc = OH.h.esc, store = OH.store;


  const BOARDS = [
    { id: 'free', name: '자유', heads: ['잡담', '질문', '정보', '유머', '영상 얘기'], hint: '아무 얘기나 편하게' },
    { id: 'brag', name: '자랑', heads: ['인머니', '입상', '참가권', 'ROI', '뱅크롤', '기타'], hint: '어떻게 해냈는지 한마디(안 적어도 됨)', brag: true },
    { id: 'hand', name: '핸드 질문', heads: ['프리플랍', '플랍 이후', '버블·ICM', '봐주세요', '리뷰 요청'], hint: '스택은 BB 로 적으면 답이 빨리 달려요' },
    { id: 'tour', name: '대회 후기', heads: ['후기', '일정 질문', '구조·블라인드', '해외'], hint: '다녀온 대회 얘기 · 갈 대회 질문' },
    { id: 'pub', name: '펍 얘기', heads: ['방문 후기', '질문', '같이 가요', '분실물'], hint: '주차·분위기·구조 같은 다녀온 얘기' },
    { id: 'newb', name: '초보 질문', heads: ['용어', '규칙', '매너', '뭐든'], hint: '이런 것도 물어봐도 됩니다' },
    { id: 'notice', name: '공지', heads: [], hint: '', hidden: true },
  ];
  const OPEN = BOARDS.filter(b => !b.hidden);
  const BRAG_NOTE = '본인이 적은 기록이며 확인된 값이 아닙니다 · 돈 거래·환전 얘기는 가립니다';
  const SHARE_TAG = '[오사방 게시판]';
  const BEST_UP = 3;
  const HIDE_REP = 3;
  const PAGE = 20;
  const POLICY = '19세 이상 · 도박 사이트 홍보·링크·머니 거래 글은 바로 가립니다 · 도박 문제 상담 1336';
  const BAN = [/https?:\/\//i, /www\./i, /[a-z0-9-]+\.(com|net|kr|io|gg|me)\b/i, /가입\s*코드/, /추천인/, /총판/, /충전/, /환전/, /텔레\s*(그램)?\s*(아이디|문의)/, /토토/, /바카라/, /슬롯/, /룰렛/, /배당/];
  const HAND_TPL = '블라인드: \n내 스택: BB\n내 자리: \n내 카드: \n프리플랍: \n플랍: \n턴: \n리버: \n고민되는 곳: ';
  const bById = Object.fromEntries(BOARDS.map(b => [b.id, b]));


  const M = 60000, now0 = Date.now();
  const SAMPLE = [
    { b: 'hand', head: '버블·ICM', title: '버블 직전 12BB, 버튼에서 A9s 올인 맞나요?', body: '남은 인원 19명, 18등부터 인머니입니다.\n내 스택 12BB, 버튼. 앞에 다 폴드.\nSB 25BB, BB 8BB.\n그냥 밀었는데 SB 가 스냅콜 AJ… 결과는 둘째 치고 이 자리에서 미는 게 맞는지 궁금합니다.', up: 7, down: 1, views: 214, ago: 35,
      cm: [{ nick: '예시', body: 'BB 가 8BB 라 콜 범위가 넓어서 저는 밉니다.', ago: 30 }, { nick: '예시', body: '버블 압박은 SB 가 더 받는 자리라 밀어도 된다고 봐요.', ago: 22 }, { nick: '예시', body: '결과는 잊으세요 ㅋㅋ', ago: 9 }] },
    { b: 'free', head: '유머', title: '칩 리더였는데 30분 만에 집에 가는 법', body: '1. 칩 리더가 된다\n2. 기분이 좋아진다\n3. 모든 핸드가 예뻐 보인다\n4. 집', up: 12, down: 0, views: 530, ago: 95,
      cm: [{ nick: '예시', body: '3번에서 웃고 4번에서 울었다', ago: 80 }, { nick: '예시', body: '내 얘기를 왜 여기에', ago: 41 }] },
    { b: 'tour', head: '후기', title: '첫 데이2 진출 후기 (조금 깁니다)', body: '토너먼트 시작한 지 넉 달 만에 처음으로 데이2 갔습니다.\n데이1 은 거의 카드가 안 와서 15~20BB 로 버티기만 했고,\n마지막 레벨에 더블업 두 번으로 겨우 살았네요.\n데이2 는 40분 만에 끝났지만 ㅎㅎ 다음엔 인머니 후기로 오겠습니다.', up: 5, down: 0, views: 188, ago: 180,
      cm: [{ nick: '예시', body: '축하합니다! 버티는 것도 실력', ago: 170 }] },
    { b: 'newb', head: '용어', title: '레지 마감이 정확히 뭔가요?', body: '포스터에 "레지 마감 Lv8" 이라고 적혀 있던데, 그 전까지만 들어갈 수 있다는 뜻인가요? 늦게 가면 칩은 똑같이 받나요?', up: 2, down: 0, views: 97, ago: 12,
      cm: [{ nick: '예시', body: '네, 그 레벨이 끝나기 전까지만 참가(재참가) 할 수 있다는 뜻입니다. 칩은 보통 똑같이 받는데 블라인드가 올라 있어서 BB 로는 적어져요.', ago: 8 }] },
    { b: 'free', head: '잡담', title: '퇴근하고 한 판 치러 가는 길', body: '오늘은 왠지 느낌이 좋다. (매번 그랬음)', up: 3, down: 0, views: 64, ago: 6, cm: [] },
    { b: 'hand', head: '플랍 이후', title: '리버 팟 사이즈 벳에 탑페어 굿키커, 콜?', body: '블라인드: 중반, 앤티 있음\n내 스택: 45BB\n내 자리: BB\n내 카드: KQ\n프리플랍: 컷오프 2.2BB 오픈, 저만 콜\n플랍: K 7 2 무늬 다 다름 — 체크, 상대 1/3 팟, 콜\n턴: 5 — 체크, 체크\n리버: 9 — 체크, 상대 팟 사이즈\n고민되는 곳: 턴을 쉬고 리버에 크게 치는 게 뭔지 모르겠습니다.', up: 4, down: 0, views: 151, ago: 260,
      cm: [{ nick: '예시', body: '턴 체크백 뒤 리버 큰 벳은 블러프도 꽤 섞여서 저는 콜합니다.', ago: 240 }, { nick: '예시', body: '상대가 어떤 사람인지가 제일 중요할 듯', ago: 200 }] },
    { b: 'pub', head: '질문', title: '주차 편한 펍 찾을 때 뭘 보세요?', body: '차 가지고 다니는데, 다들 주차는 어떻게 확인하고 가시나요? 여기 펍 화면에 주차 칸이 있길래 그거 보고 가는데 다른 팁 있으면 알려주세요.', up: 1, down: 0, views: 77, ago: 400, cm: [{ nick: '예시', body: '저는 전화 한 통 하고 갑니다. 주말엔 만차가 많아서요.', ago: 380 }] },
    { b: 'tour', head: '일정 질문', title: '레지 마감 직전에 들어가는 거 어떻게 생각함?', body: '시작부터 치는 게 나은지, 마감 직전에 짧은 스택으로 들어가는 게 나은지 맨날 고민입니다. 다들 어떻게 하시나요?', up: 6, down: 2, views: 302, ago: 700,
      cm: [{ nick: '예시', body: '초반 레벨이 재밌어서 저는 무조건 처음부터', ago: 650 }, { nick: '예시', body: '시간 없을 땐 늦레지도 나쁘지 않아요', ago: 500 }] },
    { b: 'free', head: '정보', title: '블라인드 15분이랑 20분, 체감 차이 큽니다', body: '같은 시작 칩이어도 20분 구조가 한 레벨에 핸드를 몇 판 더 봅니다. 포스터 볼 때 시작 칩만 보지 말고 레벨 시간도 같이 보세요.', up: 9, down: 0, views: 410, ago: 1500, cm: [] },
    { b: 'newb', head: '매너', title: '처음 가는 펍, 알아 두면 좋은 매너 있을까요', body: '다음 주에 처음 가 봅니다. 민폐 끼치기 싫어서요.', up: 3, down: 0, views: 120, ago: 2000,
      cm: [{ nick: '예시', body: '차례 아닐 때 액션 안 하기, 폴드한 카드 얘기 안 하기. 이 둘만 지켜도 충분해요.', ago: 1900 }] },
    { b: 'brag', head: '입상', title: '첫 파이널 테이블 갔습니다', stat: '128명 중 3등', body: '여섯 달 만에 처음입니다. 마지막엔 10BB 로 버티다가 플립 두 번 이겼네요. 다음엔 우승 자랑하러 오겠습니다.', up: 8, down: 0, views: 260, ago: 50,
      cm: [{ nick: '예시', body: '와 부럽다… 축하합니다', ago: 44 }, { nick: '예시', body: '플립 두 번이면 그날은 되는 날', ago: 20 }] },
    { b: 'brag', head: '참가권', title: '새틀라이트로 메인 대회 참가권 땄어요', stat: '참가권 1장', body: '세 번 도전 끝에 드디어. 메인 대회 후기도 올리겠습니다.', up: 4, down: 0, views: 140, ago: 320, cm: [{ nick: '예시', body: '메인에서도 잘 달리시길!', ago: 300 }] },
    { b: 'brag', head: 'ROI', title: '기록 100판 채웠습니다', stat: 'ROI +24% · 100판', body: '한 판도 안 빼고 적은 숫자입니다. 적기 시작하니까 무리한 날이 눈에 보이더라고요.', up: 2, down: 0, views: 88, ago: 900, cm: [] },
    { b: 'notice', head: '', title: '게시판 이용 안내 — 세 줄만 읽어 주세요', notice: true, body: '1. 읽기는 로그인 없이, 글·댓글 쓰기는 카카오 로그인 한 번이면 됩니다(따로 가입 없음). 서로 존중만 지켜 주세요.\n2. 도박 사이트 홍보·링크, 돈 거래·환전 글은 바로 가립니다.\n3. 불편한 글은 🚩 신고를 눌러 주세요. 신고가 쌓이면 운영자가 보기 전에도 먼저 가려집니다.\n\n추천을 ' + BEST_UP + '개 받은 글은 ★ 개념글에 올라갑니다.', up: 0, down: 0, views: 0, ago: 3000, cm: [], nick: '운영자' },
  ].map((p, i) => Object.assign(p, { id: 's' + i, nick: p.nick || '예시', sample: !p.notice, ts: now0 - p.ago * M, cm: p.cm.map((c, j) => ({ id: 's' + i + 'c' + j, nick: c.nick, body: c.body, ts: now0 - c.ago * M })) }));


  let mine = store.arr('게시판_글').filter(p => p.id && BOARDS.some(b => b.id === p.b) && typeof p.title === 'string');
  let ov = store.obj('게시판_덧');
  let me = Object.assign({ nick: '', voted: {}, reported: [], reportedC: [], login: '' }, store.obj('게시판_나'));
  const LOGINS = { kakao: '카카오', google: '구글' };
  if (!LOGINS[me.login]) me.login = '';
  let draft = store.get('게시판_쓰던글', null); if (!draft || typeof draft !== 'object' || Array.isArray(draft)) draft = null;
  if (!Array.isArray(me.blocked)) me.blocked = [];
  let meets = store.arr('게시판_모임').filter(m => m && m.id && /^\d{4}-\d\d-\d\d$/.test(m.date));
  let md0 = null;
  const saveMe = () => store.set('게시판_나', me), saveOv = () => store.set('게시판_덧', ov), saveMine = () => store.set('게시판_글', mine);
  const st = { note: '', v: 'list', board: 'all', head: '', sort: 'new', q: '', pid: null, pubf: null, n: PAGE, msg: '', undo: null, err: '', cmt: '', delAsk: false, scroll: 0, lastV: '' };


  const O = id => ov[id] || (ov[id] = { up: 0, down: 0, views: 0, cm: [], rep: 0 });
  const o0 = id => ov[id] || { up: 0, down: 0, views: 0, cm: [], rep: 0 };
  const up = p => (p.up || 0) + o0(p.id).up, down = p => (p.down || 0) + o0(p.id).down, views = p => (p.views || 0) + o0(p.id).views;
  const cms = p => (p.cm || []).concat(o0(p.id).cm).filter(c => !me.reportedC.includes(c.id) && !gone(c.id) && (c.me || !isBlocked(c.nick)));
  const isBest = p => up(p) >= BEST_UP;
  const isMine = p => mine.some(x => x.id === p.id);
  const all = () => SAMPLE.concat(mine);
  const isBlocked = n => !!n && n !== 'ㅇㅇ' && me.blocked.includes(n);
  const gone = id => { const o = o0(id); return !!(o.gone || o.hid) || o.rep >= HIDE_REP; };
  const shown = () => all().filter(p => !me.reported.includes(p.id) && !gone(p.id) && (p.notice || isMine(p) || !isBlocked(p.nick)));
  const byId = id => all().find(p => p.id === id) || null;
  const nick = () => (me.nick || '').trim() || 'ㅇㅇ';
  function ago(ts) {
    const m = Math.max(0, Math.floor((Date.now() - ts) / M));
    if (m < 1) return '방금'; if (m < 60) return m + '분 전'; if (m < 1440) return Math.floor(m / 60) + '시간 전';
    const d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate();
  }
  const OKLINK = /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com|youtu\.be|overlayhunter\.kr)(?:\/[\w\-?=&%.\/]*)?/gi;
  const CONTACT = [/공\s*일\s*공/, /(카톡|카카오\s*톡?|라인|텔레(그램)?)\s*(아이디|id|주소|추가)/i, /(아이디|\bid)\s*[:：=]?\s*[a-z0-9_.-]{3,}/i, /@[a-z0-9_.]{3,}/i, /오픈\s*(채팅|카톡|톡|방)/, /(톡|카톡|전화|연락)\s*(주세요|줘|주삼|바람)/];
  const PHONE = /0[\s.\-()_]*1[\s.\-()_]*[016789](?:[\s.\-()_]*\d){7,8}/;
  function contact(text) {
    const t = String(text).replace(OKLINK, ' ');
    if (PHONE.test(t)) return '전화번호';
    for (const r of CONTACT) { const m = t.match(r); if (m) return m[0]; } return null;
  }
  const MONEY = [[/(?:^|[^가-힣])내기/, '내기'], /(밥|술|돈|커피|바인)\s*내기/, /판돈/, [/(?:^|[^한두세 ]|(?:^|[^한두세]) )모금/, '모금'], /각출/, /송금/, /입금/, /계좌/, /스테이킹/, /백킹/, /지분/, /(돈|원|만|천)\s*(을|를)?\s*(걸|빌)/, /걸고\s*(치|칠|할|한판|한 판)/, /돈\s*(을)?\s*모/, /빌려\s*(줘|주|드)/, /(\d|만|천)\s*원?\s*(빵|씩\s*(걸|모|내서))/, /반띵|뿜빠이|엔빵/];
  function money(text) { for (const x of MONEY) { const m = String(text).match(x[0] || x); if (m) return x[1] || m[0]; } return null; }
  function banned(text) { const c = contact(text); if (c) return c; text = String(text).replace(OKLINK, ' '); for (const r of BAN) { const m = String(text).match(r); if (m) return m[0]; } return null; }
  const whyNot = (bad) => bad === '전화번호' ? '전화번호는 적을 수 없습니다. 댓글이나 참가 단추를 써 주세요.' : `전화번호·아이디·홍보·링크·돈 거래로 보이는 말('${bad}')이 있어 올릴 수 없습니다`;
  function listPosts() {
    let ps = shown().filter(p => !p.notice);
    if (st.sort === 'mine') ps = ps.filter(isMine);
    if (st.board !== 'all') ps = ps.filter(p => p.b === st.board);
    if (st.head) ps = ps.filter(p => p.head === st.head);
    if (st.pubf) ps = ps.filter(p => p.pub === st.pubf);
    if (st.sort === 'best') ps = ps.filter(isBest);
    const q = st.q.trim().toLowerCase();
    if (q) ps = ps.filter(p => (p.title + '\n' + p.body + '\n' + p.nick).toLowerCase().includes(q));
    return ps.sort((a, b) => b.ts - a.ts);
  }
  function hot() {
    const sc = p => up(p) * 2 + cms(p).length;
    return shown().filter(p => !p.notice && Date.now() - p.ts < 2880 * M && sc(p) >= 4).sort((a, b) => sc(b) - sc(a)).slice(0, 3);
  }


  const row = (p, showBoard) => `<button class="bd-row" data-b="board.open" data-id="${p.id}">
    <div class="bd-t">${isBest(p) ? '<span class="bd-star">★</span> ' : ''}<span class="bd-h">${esc(p.notice ? '공지' : p.head || '')}</span> ${esc(p.title)}${cms(p).length ? ` <b class="bd-c">[${cms(p).length}]</b>` : ''}</div>
    ${p.stat ? `<div class="bd-stat">🏆 ${esc(p.stat)}</div>` : ''}<div class="bd-m">${showBoard ? esc(bById[p.b].name) + ' · ' : ''}${p.sample ? '<i>예시 글</i>' : esc(p.nick)} · ${ago(p.ts)} · 조회 ${views(p)}${up(p) ? ` · <span class="bd-u">추천 ${up(p)}</span>` : ''}</div></button>`;
  function rowsHtml() {
    const ps = listPosts();
    if (!ps.length) return `<div class="bd-empty">${st.q.trim() ? `'${esc(st.q.trim())}' 로 찾은 글이 없습니다` : st.sort === 'mine' ? '아직 내가 쓴 글이 없습니다' : st.sort === 'best' ? `아직 개념글이 없습니다 — 추천 ${BEST_UP}개를 받으면 여기에 올라옵니다` : '아직 글이 없습니다. 첫 글의 주인공이 되어 보세요'}
      <div style="margin-top:12px"><button class="main" data-b="board.write">✏ 글쓰기</button></div></div>`;
    const pin = st.sort === 'new' && !st.q.trim() && !st.head && !st.pubf ? shown().filter(p => p.notice).map(p => row(p, false)).join('') : '';
    return pin + ps.slice(0, st.n).map((p, i) => OH.slot('feedAd', i) + row(p, st.board === 'all')).join('') +
      (ps.length > st.n ? `<button class="bd-more" data-b="board.more">더 보기 (${ps.length - st.n}개 남음)</button>` : '');
  }
  function listView() {
    const b = bById[st.board], chip = (id, name) => `<button data-b="board.b" data-id="${id}" class="${st.board === id ? 'on' : ''}">${name}</button>`;
    const pubName = st.pubf && (OH.base.pubById[st.pubf] || {}).이름;
    const hs = hot();
    return `<div class="bd"><h1>게시판</h1>
      ${st.msg ? `<div class="band soft">${esc(st.msg)}${st.undo ? ` <button class="sm" data-b="board.unrep" data-id="${st.undo}">되돌리기</button>` : ''}</div>` : ''}
      <div class="bd-tools"><button data-b="board.mate">🤝 같이 갈 사람</button><button data-b="board.noti">🔔 알림${fresh().length ? ` <b class="bd-c">${fresh().length}</b>` : ''}</button></div>
      <div class="chips">${chip('all', '전체')}${OPEN.map(x => chip(x.id, x.name)).join('')}</div>
      ${b ? `<div class="chips bd-heads"><button class="sm ${!st.head ? 'on' : ''}" data-b="board.h" data-v="">전체</button>${b.heads.map(h => `<button class="sm ${st.head === h ? 'on' : ''}" data-b="board.h" data-v="${esc(h)}">${esc(h)}</button>`).join('')}</div><div class="note" style="margin:0 0 8px">${esc(b.brag ? BRAG_NOTE : b.hint)}</div>` : ''}
      ${pubName ? `<div class="band soft">'${esc(pubName)}' 얘기만 보는 중 <button class="sm" data-b="board.pubclear">전체 보기</button></div>` : ''}
      <div class="bd-bar" data-form="board"><input data-f="q" type="search" placeholder="제목·내용·별명 찾기" value="${esc(st.q)}" enterkeyhint="search">
        <button class="sm ${st.sort === 'new' ? 'on' : ''}" data-b="board.s" data-v="new">최신</button><button class="sm ${st.sort === 'best' ? 'on' : ''}" data-b="board.s" data-v="best">★ 개념글</button><button class="sm ${st.sort === 'mine' ? 'on' : ''}" data-b="board.s" data-v="mine">내 글</button></div>
      ${st.board === 'all' && st.sort === 'new' && !st.q.trim() && hs.length ? `<div class="box bd-hot"><b>지금 뜨는 글</b>${hs.map((p, i) => `<button class="bd-hrow" data-b="board.open" data-id="${p.id}"><em>${i + 1}</em><span>${esc(p.title)}</span><b class="bd-c">[${cms(p).length}]</b></button>`).join('')}</div>` : ''}
      <div id="bd_rows">${rowsHtml()}</div>
      <button class="bd-wide" data-b="board.admin">🛠 운영자 처리 (시험판)${things().length ? ` · ${things().length}건` : ''}</button>
      <div class="note">${POLICY}</div>
      <div class="note">시제품: '예시' 딱지 글은 화면 보기용이고, 내가 쓴 글·댓글·추천은 이 기기에만 남습니다.</div>
      <div style="height:76px"></div>
      <button class="main bd-fab" data-b="board.write">✏ 글쓰기</button></div>`;
  }
  function postView() {
    const p = byId(st.pid);
    if (!p || !shown().includes(p)) { st.v = 'list'; return listView(); }
    const b = bById[p.b], v = me.voted[p.id] || 0, cs = cms(p), pubName = p.pub && (OH.base.pubById[p.pub] || {}).이름;
    const others = shown().filter(x => x.b === p.b && x.id !== p.id).sort((a, c) => c.ts - a.ts).slice(0, 5);
    return `<div class="bd"><div class="sticky row"><button class="sm" data-b="board.back">‹ 목록</button><span class="sub">${esc(b.name)} 게시판</span></div>
      <h1 class="bd-title">${isBest(p) ? '<span class="bd-star">★</span> ' : ''}<span class="bd-h">${esc(p.notice ? '공지' : p.head || '')}</span> ${esc(p.title)}</h1>
      <div class="sub">${esc(p.nick)}${p.sample ? ' · 예시 글' : ''} · ${ago(p.ts)} · 조회 ${views(p)}${pubName ? ' · ' + esc(pubName) : ''}</div>
      ${p.stat ? `<div class="bd-brag"><div class="sub">${esc(p.head)} 자랑</div><b>🏆 ${esc(p.stat)}</b></div>` : ''}
      ${p.body ? `<div class="bd-body">${esc(p.body)}</div>` : '<div style="border-bottom:1px solid var(--line);margin-top:12px"></div>'}
      ${p.notice ? '' : `<div class="bd-vote"><button class="${v === 1 ? 'main' : ''}" data-b="board.up">${b.brag ? '😍 부럽다' : '👍 추천'} ${up(p)}</button><button class="${v === -1 ? 'on' : ''}" data-b="board.down">👎 ${down(p)}</button></div>
      <div class="note" style="text-align:center">${b.brag ? '부럽다' : '추천'} ${BEST_UP}개를 받으면 ★ 개념글에 올라갑니다</div>`}
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="sm" data-b="board.share">💬 카톡방에 ${b.brag ? '자랑하기' : '공유'}</button>
        ${p.notice ? '' : isMine(p) ? `<button class="sm" data-b="board.del">${st.delAsk ? '정말 지우기' : '내 글 지우기'}</button>` : `<button class="sm" data-b="board.report">🚩 신고</button>${p.nick !== 'ㅇㅇ' ? `<button class="sm" data-b="board.block" data-v="${esc(p.nick)}">이 사람 차단</button>` : ''}`}</div>
      ${st.note ? `<div class="band soft">${esc(st.note)}</div>` : ''}
      ${b.brag ? `<div class="note">${BRAG_NOTE}</div>` : ''}
      ${p.notice ? '' : `<h2>댓글 ${cs.length}</h2>
      ${cs.map(c => `<div class="bd-cm"><div class="bd-m"><b>${esc(c.nick)}</b> · ${ago(c.ts)}${c.me ? `<button class="sm" style="margin-left:auto" data-b="board.cdel" data-id="${esc(c.id)}">${st.cAsk === c.id ? '정말 지우기' : '지우기'}</button>` : `<button class="bd-x" data-b="board.crep" data-id="${c.id}" aria-label="댓글 신고">🚩</button>`}</div><div class="bd-cb">${esc(c.body)}</div></div>`).join('') || '<div class="st dim">첫 댓글을 남겨 보세요</div>'}
      ${!me.login ? `<div class="box" style="text-align:center"><div class="sub">댓글은 로그인한 뒤에 쓸 수 있습니다 · 읽기는 그대로</div><button class="main" style="width:100%;margin-top:8px" data-b="board.gate" data-v="cmt">💬 로그인하고 댓글 쓰기</button></div>` : `<div class="box" data-form="board"><div class="bd-cw"><input data-f="nick" maxlength="12" placeholder="별명(ㅇㅇ)" value="${esc(me.nick)}" aria-label="별명">
        <textarea data-f="cmt" rows="2" maxlength="500" placeholder="${b.brag ? '축하 한마디' : '댓글 쓰기'}">${esc(st.cmt)}</textarea></div>
        ${st.err ? `<div class="st hot" style="margin-top:6px">${esc(st.err)}</div>` : ''}
        <button class="main" style="width:100%;margin-top:8px" data-b="board.cmt">댓글 올리기</button></div>`}`}
      ${others.length ? `<h2>${esc(b.name)} 게시판 다른 글</h2>${others.map(x => row(x, false)).join('')}` : ''}
      <div style="margin-top:14px" class="row"><button data-b="board.back">‹ 목록</button><button class="main" style="margin-left:auto" data-b="board.write">✏ 글쓰기</button></div>
      <div class="note">${POLICY}</div></div>`;
  }
  function writeView() {
    const d = draft, b = bById[d.b];
    const pubs = OH.base.pubs.slice().sort((a, c) => String(a.이름).localeCompare(String(c.이름), 'ko'));
    return `<div class="bd" data-form="board"><div class="sticky row" style="padding-right:96px"><button class="sm" data-b="board.cancel">‹ 취소</button><b>글쓰기</b><button class="main sm" style="margin-left:auto" data-b="board.save">올리기</button></div>
      <div class="sub" style="margin-top:6px">어느 게시판에?</div>
      <div class="chips">${OPEN.map(x => `<button data-b="board.wb" data-id="${x.id}" class="${d.b === x.id ? 'on' : ''}">${x.name}</button>`).join('')}</div>
      <div class="chips bd-heads">${b.heads.map(h => `<button class="sm ${d.head === h ? 'on' : ''}" data-b="board.wh" data-v="${esc(h)}">${esc(h)}</button>`).join('')}</div>
      <input data-f="title" maxlength="60" placeholder="${b.brag ? '무엇을 자랑하나요? (예: 첫 파이널 테이블)' : '제목'}" value="${esc(d.title)}">
      ${b.brag ? `<input data-f="stat" maxlength="40" style="margin-top:8px" placeholder="숫자 한 줄 (예: 128명 중 3등 · 참가권 1장 · ROI +24%/100판)" value="${esc(d.stat || '')}">
        <div class="note">${BRAG_NOTE}</div>` : ''}
      <textarea data-f="body" maxlength="5000" style="min-height:${b.brag ? 110 : 200}px;margin-top:8px" placeholder="${esc(b.hint)}">${esc(d.body)}</textarea>
      ${d.b === 'hand' ? `<button class="sm" style="margin-top:6px" data-b="board.tpl">📋 핸드 양식 넣기</button>` : ''}
      ${d.b === 'pub' ? `<select data-f="pub" style="margin-top:8px" aria-label="어느 펍 얘기인지"><option value="">어느 펍 얘기인가요? (안 골라도 됨)</option>${pubs.map(x => `<option value="${x.id}" ${d.pub === x.id ? 'selected' : ''}>${esc(x.이름)}</option>`).join('')}</select>` : ''}
      <div class="bd-nick"><span class="sub">별명</span><input data-f="nick" maxlength="12" placeholder="ㅇㅇ (안 적어도 됨)" value="${esc(me.nick)}"></div>
      ${st.err ? `<div class="band soft">${esc(st.err)}</div>` : ''}
      <button class="main" style="width:100%;margin-top:12px" data-b="board.save">올리기</button>
      <div class="note">${LOGINS[me.login] || ''} 로그인됨(시험판) · 쓰던 글은 나갔다 와도 남아 있습니다 <button class="sm bd-lo" data-b="board.logout">로그인 풀기</button></div>
      <div class="note">${POLICY}</div></div>`;
  }
  const WANT = { mate: '모집을 올리려면', join: '같이 가려면', write: '글을 쓰려면', cmt: '댓글을 쓰려면', vote: '추천하려면', rep: '신고하려면' };
  const inKakao = /KAKAOTALK/i.test(navigator.userAgent);
  function gateView() {
    return `<div class="bd bd-gate"><div class="sticky row"><button class="sm" data-b="board.cancel">‹ 돌아가기</button><b>로그인</b></div>
      <h1 class="bd-title" style="text-align:center;margin-top:28px">${WANT[st.want] || WANT.write} 로그인이 필요합니다</h1>
      <div class="sub" style="text-align:center">읽기·검색·일정·펍 보기는 로그인 없이 그대로</div>
      <button class="bd-lg bd-kakao" data-b="board.login" data-v="kakao"><b>💬</b> 카카오로 3초 만에 시작</button>
      ${inKakao ? `<a class="btn bd-lg" href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}">구글로 하시려면 바깥 브라우저로 열기</a>` : '<button class="bd-lg bd-google" data-b="board.login" data-v="google"><b>G</b> 구글로 계속하기</button>'}
      <div class="note" style="text-align:center">따로 적으실 것은 없습니다. 단추 한 번이면 가입도 같이 됩니다.<br>끝나면 보시던 자리로 돌아옵니다.</div>
      <div class="band soft" style="margin-top:18px">시험판입니다. 누르면 진짜 로그인 없이 로그인된 것으로만 바뀝니다.</div></div>`;
  }

  const T = () => OH.TODAY, md = OH.h.md, DOW = OH.h.DOW, dOf = OH.h.dOf;
  const M0 = () => [{ id: 'm0', sample: true, nick: '예시', pub: (OH.base.pubs[0] || {}).id || '', date: OH.h.addDay(T(), 1), time: '19:00', seats: 3, memo: '처음 가는 분도 괜찮아요. 끝나고 복기해요.', ts: now0 - 40 * M, joins: [{ nick: '예시', ts: now0 - 20 * M }] }];
  const allMeets = () => M0().concat(meets);
  const joinsOf = m => (m.joins || []).concat(o0(m.id).joins || []).filter(j => j.me || !isBlocked(j.nick));
  const mMine = m => meets.some(x => x.id === m.id);
  const shownMeets = () => allMeets().filter(m => m.date >= T() && !gone(m.id) && !me.reported.includes(m.id) && (mMine(m) || !isBlocked(m.nick))).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const mById = id => allMeets().find(m => m.id === id) || null;
  const pubName = id => (OH.base.pubById[id] || {}).이름 || '매장';
  const when = m => `${md(m.date)}(${DOW[dOf(m.date).getDay()]})${m.time ? ' ' + m.time : ''}`;
  const saveMeets = () => store.set('게시판_모임', meets);
  const msgBox = () => st.msg ? `<div class="band soft" role="status">${esc(st.msg)}${st.undo ? ` <button class="sm" data-b="board.unrep" data-id="${st.undo}">되돌리기</button>` : ''}</div>` : '';
  const head = (title, back) => `<div class="sticky row"><button class="sm" data-b="board.${back || 'mback'}">‹ 뒤로</button><b>${title}</b></div>`;
  const mateCard = m => {
    const js = joinsOf(m), in_ = js.some(j => j.me), own = mMine(m), full = m.closed || js.length >= m.seats, who = own ? '내 모집' : m.sample ? '예시 글' : m.nick;
    return `<div class="box bd-mate" data-mid="${m.id}"><b>${esc(pubName(m.pub))}</b><div class="bd-stat">${when(m)} · ${full ? '모집 끝' : `${m.seats - js.length}자리 남음`}</div>
      ${m.memo ? `<div class="bd-cb">${esc(m.memo)}</div>` : ''}<div class="bd-m">${esc(who)}${js.length ? ' · 같이 가는 분: ' + js.map(j => esc(j.nick)).join(', ') : ''}</div>
      <div class="row bd-acts">${own ? `<button data-b="board.mclose" data-id="${m.id}">${m.closed ? '다시 모집' : '모집 마감'}</button><button data-b="board.mdel" data-id="${m.id}">${st.cAsk === m.id ? '정말 지우기' : '지우기'}</button>`
        : `<button class="${in_ ? '' : 'main'}" data-b="board.mjoin" data-id="${m.id}"${!in_ && full ? ' disabled' : ''}>${in_ ? '참가 취소' : full ? '모집 끝' : '나도 갈래'}</button><button data-b="board.mrep" data-id="${m.id}">🚩 신고</button>${m.nick !== 'ㅇㅇ' ? `<button data-b="board.block" data-v="${esc(m.nick)}">차단</button>` : ''}`}
      <button data-b="board.mpub" data-id="${esc(m.pub)}">매장 보기</button></div></div>`;
  };
  function mateView() {
    const ms = shownMeets().filter(m => !st.mpubf || m.pub === st.mpubf);
    return `<div class="bd">${head('같이 갈 사람 찾기', 'back')}${msgBox()}
      <div class="sub">전화번호·카톡 아이디는 적을 수 없고, 돈을 걸거나 모으는 글은 올라가지 않습니다.</div>
      <button class="main bd-wide" data-b="board.mnew">✏ 모집 올리기</button>
      ${st.mpubf ? `<div class="band soft">'${esc(pubName(st.mpubf))}'만 보는 중 <button class="sm" data-b="board.mall">전체 보기</button></div>` : ''}
      ${ms.map(mateCard).join('') || '<div class="bd-empty">올라온 모집이 없습니다</div>'}
      <div class="note">시험판: '예시' 딱지는 화면 보기용이고, 내가 올린 것은 이 기기에만 남습니다.<br>${POLICY}</div></div>`;
  }
  function mateWrite() {
    const d = md0, pubs = OH.base.pubs.filter(p => !p.행사장).slice().sort((a, c) => String(a.이름).localeCompare(String(c.이름), 'ko'));
    return `<div class="bd" data-form="board">${head('모집 올리기', 'mate')}
      <label class="bd-f">어느 매장<select data-f="m_pub"><option value="">매장을 골라 주세요</option>${pubs.map(x => `<option value="${x.id}" ${d.pub === x.id ? 'selected' : ''}>${esc(x.이름)}</option>`).join('')}</select></label>
      <label class="bd-f">날짜<input data-f="m_date" type="date" min="${T()}" value="${esc(d.date)}"></label>
      <label class="bd-f">시간<input data-f="m_time" type="time" value="${esc(d.time)}"></label>
      <label class="bd-f">몇 명 더<select data-f="m_seats">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${+d.seats === n ? 'selected' : ''}>${n}명</option>`).join('')}</select></label>
      <label class="bd-f">한마디<input data-f="m_memo" maxlength="80" placeholder="예: 처음 가요, 같이 가실 분" value="${esc(d.memo)}"></label>
      <label class="bd-f">별명<input data-f="nick" maxlength="12" placeholder="ㅇㅇ" value="${esc(me.nick)}"></label>
      ${st.err ? `<div class="band soft" role="alert">${esc(st.err)}</div>` : ''}
      <button class="main bd-wide" data-b="board.msave">모집 올리기</button>
      <div class="note">전화번호·카톡 아이디는 적지 마세요. 돈을 걸거나 모으는 글은 올라가지 않습니다.</div></div>`;
  }
  function notis() {
    const out = [];
    mine.forEach(p => cms(p).filter(c => !c.me).forEach(c => out.push({ ts: c.ts, open: 'board.open', id: p.id, t: `${c.nick} 님이 댓글을 달았습니다`, s: p.title + ' — ' + c.body })));
    meets.forEach(m => joinsOf(m).filter(j => !j.me).forEach(j => out.push({ ts: j.ts, open: 'board.mate', id: m.id, t: `${j.nick} 님이 같이 간다고 했습니다`, s: pubName(m.pub) + ' ' + when(m) })));
    return out.sort((a, b) => b.ts - a.ts);
  }
  const fresh = () => notis().filter(n => n.ts > (me.seen || 0));
  function notiView() {
    const ns = notis(), seen = st.seenWas || 0;
    return `<div class="bd">${head('알림', 'back')}
      ${ns.map(n => `<button class="bd-row" data-b="${n.open}" data-id="${n.id}"><div class="bd-t">${n.ts > seen ? '<b class="bd-c">새 </b>' : ''}${esc(n.t)}</div><div class="bd-m">${esc(n.s)} · ${ago(n.ts)}</div></button>`).join('') || '<div class="bd-empty">아직 알림이 없습니다. 내 글에 댓글이 달리면 여기에 모입니다.</div>'}
      <button class="bd-wide" data-b="board.fake"${mine.length || meets.length ? '' : ' disabled'}>시험: 다른 사람 댓글·참가 하나 받아 보기</button>
      ${mine.length || meets.length ? '' : '<div class="note">글이나 모집을 하나 올리면 눌러 볼 수 있습니다.</div>'}
      <h2>차단한 사람</h2>${me.blocked.map(n => `<div class="row bd-acts"><span style="flex:1">${esc(n)}</span><button data-b="board.unblock" data-v="${esc(n)}">차단 풀기</button></div>`).join('') || '<div class="st dim">없습니다</div>'}</div>`;
  }
  function things() {
    const out = [];
    all().forEach(p => { out.push({ id: p.id, kind: '글', nick: p.nick, text: p.title }); (p.cm || []).concat(o0(p.id).cm).forEach(c => out.push({ id: c.id, kind: '댓글', nick: c.nick, text: c.body })); });
    allMeets().forEach(m => out.push({ id: m.id, kind: '모집', nick: m.nick, text: pubName(m.pub) + ' ' + when(m) + ' ' + (m.memo || '') }));
    return out.filter(x => { const o = o0(x.id); return !o.gone && (o.rep > 0 || o.hid); });
  }
  function adminView() {
    const xs = things();
    return `<div class="bd">${head('운영자 처리 (시험판)', 'back')}${msgBox()}
      <div class="sub">신고가 ${HIDE_REP}번 모이면 모두에게 잠시 가려집니다. 여기서 숨기거나 되살리거나 지웁니다.</div>
      ${xs.map(x => { const o = o0(x.id); return `<div class="box bd-adm" data-aid="${x.id}"><b>${x.kind}</b> · ${esc(x.nick)}<div class="bd-cb">${esc(x.text)}</div><div class="bd-m">신고 ${o.rep || 0}번 · ${gone(x.id) ? '가려짐' : '보이는 중'}</div>
        <div class="row bd-acts"><button data-b="board.ahide" data-id="${x.id}">숨기기</button><button data-b="board.ashow" data-id="${x.id}">되살리기</button><button data-b="board.adel" data-id="${x.id}">${st.cAsk === x.id ? '정말 지우기' : '지우기'}</button></div></div>`; }).join('') || '<div class="bd-empty">처리할 신고가 없습니다</div>'}</div>`;
  }
  const view = () => st.v === 'post' ? postView() : st.v === 'write' ? writeView() : st.v === 'gate' ? gateView() : st.v === 'mate' ? mateView() : st.v === 'mateWrite' && md0 ? mateWrite() : st.v === 'noti' ? notiView() : st.v === 'admin' ? adminView() : listView();


  const newDraft = () => ({ b: bById[st.board] && !bById[st.board].hidden ? st.board : 'free', head: '', title: '', body: '', stat: '', pub: st.pubf || '' });
  function go(v) { st.v = v; st.err = ''; st.note = ''; st.delAsk = false; }
  function toWrite() { if (me.login) go('write'); else { st.want = 'write'; go('gate'); } }
  const knock = (want, a, d) => { st.from = 'post'; st.want = want; st.then = { a, d: Object.assign({}, d) }; go('gate'); };
  const toMate = () => { if (me.login) go('mateWrite'); else { st.from = 'mate'; st.want = 'mate'; st.then = null; go('gate'); } };
  const addRep = id => { me.reported.push(id); O(id).rep++; saveMe(); saveOv(); };
  function act2(a, d) {
    if (a === 'mate') { OH.S.tab = 'board'; OH.S.pub = null; st.mpubf = null; go('mate'); }
    else if (a === 'mpubgo') { OH.S.tab = 'board'; OH.S.pub = null; st.mpubf = d.id; go('mate'); }
    else if (a === 'mall') st.mpubf = null;
    else if (a === 'mback') go('list');
    else if (a === 'mnew') { if (!md0) md0 = { pub: st.mpubf || '', date: T(), time: '19:00', seats: 2, memo: '' }; toMate(); }
    else if (a === 'msave') {
      if (!me.login) return toMate();
      const d0 = md0, text = d0.memo + '\n' + nick(), bad = banned(text) || money(text);
      if (!d0.pub) st.err = '매장을 골라 주세요';
      else if (!d0.date || d0.date < T()) st.err = '오늘이나 그 뒤 날짜를 골라 주세요';
      else if (bad) st.err = whyNot(bad);
      else { meets.push({ id: 'g' + Date.now().toString(36), nick: nick(), pub: d0.pub, date: d0.date, time: d0.time, seats: +d0.seats || 1, memo: d0.memo.trim(), ts: Date.now(), joins: [] }); if (!saveMeets()) { meets.pop(); st.err = '저장하지 못했습니다'; return; } md0 = null; st.mpubf = null; go('mate'); st.msg = '모집을 올렸습니다.'; }
    }
    else if (a === 'mjoin') {
      const m = mById(d.id); if (!m) return;
      if (!me.login) { st.from = 'mate'; st.want = 'join'; st.then = { a, d: Object.assign({}, d) }; return go('gate'); }
      const o = O(m.id); o.joins = o.joins || []; const i = o.joins.findIndex(j => j.me);
      if (i >= 0) { o.joins.splice(i, 1); st.msg = '참가를 취소했습니다.'; }
      else if (!m.closed && joinsOf(m).length < m.seats) { if (contact(nick())) { st.msg = '별명에는 전화번호·아이디를 쓸 수 없습니다.'; return; } o.joins.push({ nick: nick(), ts: Date.now(), me: 1 }); st.msg = '같이 간다고 남겼습니다.'; }
      saveOv();
    }
    else if (a === 'mclose') { const m = meets.find(x => x.id === d.id); if (m) { m.closed = !m.closed; saveMeets(); } }
    else if (a === 'mdel') { if (st.cAsk !== d.id) { st.cAsk = d.id; return; } st.cAsk = ''; meets = meets.filter(m => m.id !== d.id); delete ov[d.id]; saveMeets(); saveOv(); st.msg = '모집을 지웠습니다.'; }
    else if (a === 'mrep') { if (!me.login) { st.from = 'mate'; st.want = 'rep'; st.then = { a, d: Object.assign({}, d) }; return go('gate'); } addRep(d.id); st.msg = '신고를 받았습니다. 내 화면에서 가렸습니다.'; st.undo = d.id; }
    else if (a === 'mpub') { OH.S.tab = 'pubs'; OH.S.pub = d.id; }
    else if (a === 'noti') { OH.S.tab = 'board'; OH.S.pub = null; st.seenWas = me.seen || 0; me.seen = Date.now(); saveMe(); go('noti'); }
    else if (a === 'fake') {
      const p = mine[mine.length - 1];
      if (p) { O(p.id).cm.push({ id: 'f' + Date.now().toString(36), nick: '예시', body: '저도 궁금했어요', ts: Date.now() }); saveOv(); }
      else if (meets.length) { const o = O(meets[meets.length - 1].id); o.joins = (o.joins || []).concat({ nick: '예시', ts: Date.now() }); saveOv(); }
      st.seenWas = me.seen || 0; me.seen = Date.now(); saveMe();
    }
    else if (a === 'block') { if (d.v && !me.blocked.includes(d.v)) me.blocked.push(d.v); saveMe(); if (st.v === 'post') go('list'); st.msg = `'${d.v}' 님의 글·댓글·모집을 내 화면에서 가립니다. 알림 화면에서 풀 수 있습니다.`; }
    else if (a === 'unblock') { me.blocked = me.blocked.filter(n => n !== d.v); saveMe(); }
    else if (a === 'admin') go('admin');
    else if (a === 'ahide') { O(d.id).hid = 1; saveOv(); st.msg = '숨겼습니다.'; }
    else if (a === 'ashow') { const o = O(d.id); o.hid = 0; o.rep = 0; me.reported = me.reported.filter(x => x !== d.id); me.reportedC = me.reportedC.filter(x => x !== d.id); saveOv(); saveMe(); st.msg = '되살렸습니다.'; }
    else if (a === 'adel') { if (st.cAsk !== d.id) { st.cAsk = d.id; return; } st.cAsk = ''; O(d.id).gone = 1; saveOv(); st.msg = '지웠습니다.'; }
    else return false;
    return true;
  }
  function act(a, d) {
    if (a !== 'unrep') { st.msg = ''; st.undo = null; }
    if (a !== 'del') st.delAsk = false;
    st.note = '';
    if (/^(mate|mpubgo|mall|mback|mnew|msave|mjoin|mclose|mdel|mrep|mpub|noti|fake|block|unblock|admin|ahide|ashow|adel)$/.test(a)) { act2(a, d); return; }
    if (a === 'b') { st.board = d.id; st.head = ''; st.n = PAGE; st.pubf = null; }
    else if (a === 'h') { st.head = d.v; st.n = PAGE; }
    else if (a === 's') { st.sort = d.v; st.n = PAGE; }
    else if (a === 'more') st.n += PAGE;
    else if (a === 'pubclear') st.pubf = null;
    else if (a === 'open') {
      if (st.v === 'list') st.scroll = (document.getElementById('list') || {}).scrollTop || 0;
      st.pid = d.id; st.cmt = ''; go('post'); st.lastV = '';
      if (byId(d.id)) { O(d.id).views++; saveOv(); }
    }
    else if (a === 'back') go('list');
    else if (a === 'write') { if (!draft) draft = newDraft(); if (!bById[draft.b] || bById[draft.b].hidden) draft.b = 'free'; if (st.v !== 'gate' && st.v !== 'write') st.from = st.v; toWrite(); }
    else if (a === 'brag') { draft = { b: 'brag', head: d.head, title: d.title, stat: d.stat, body: d.body, pub: '' }; saveDraft(); OH.S.tab = 'board'; OH.S.pub = null; go('list'); st.from = 'list'; toWrite(); }
    else if (a === 'gate') { st.then = null; st.from = st.v; st.want = d.v === 'cmt' ? 'cmt' : 'write'; go('gate'); }
    else if (a === 'login' && st.from === 'mate') { if (LOGINS[d.v]) { me.login = d.v; saveMe(); } const t = st.then; st.then = null; go(st.want === 'mate' ? 'mateWrite' : 'mate'); if (t && me.login) return act(t.a, t.d); }
    else if (a === 'login') { if (LOGINS[d.v]) { me.login = d.v; saveMe(); } const t = st.then; st.then = null; if (st.want !== 'write' && byId(st.pid)) { go('post'); if (t && me.login) return act(t.a, t.d); } else { if (!draft) draft = newDraft(); go('write'); } }
    else if (a === 'logout') { me.login = ''; saveMe(); go(st.from === 'post' && byId(st.pid) ? 'post' : 'list'); }
    else if (a === 'cancel') go(st.from === 'mate' && st.v === 'gate' ? 'mate' : st.from === 'post' && byId(st.pid) ? 'post' : 'list');
    else if (a === 'wb') { draft.b = d.id; draft.head = ''; saveDraft(); }
    else if (a === 'wh') { draft.head = draft.head === d.v ? '' : d.v; saveDraft(); }
    else if (a === 'tpl') { if (!draft.body.includes('내 스택:')) { draft.body = (draft.body ? draft.body.replace(/\s+$/, '') + '\n\n' : '') + HAND_TPL; saveDraft(); } }
    else if (a === 'save') {
      if (!me.login) { toWrite(); return; }
      const brag = !!bById[draft.b].brag, stat = brag ? (draft.stat || '').trim() : '';
      const t = draft.title.trim(), body = draft.body.trim(), bad = banned(t + '\n' + body + '\n' + stat + '\n' + nick());
      if (t.length < 2) st.err = '제목을 두 글자 이상 적어 주세요';
      else if (body.length < 2 && !(brag && stat)) st.err = brag ? '숫자 한 줄이나 내용 중 하나는 적어 주세요' : '내용을 적어 주세요';
      else if (bad || (draft.head === '같이 가요' && money(t + '\n' + body))) st.err = whyNot(bad || money(t + '\n' + body));
      else {
        const p = { id: 'u' + Date.now().toString(36), b: draft.b, head: draft.head || bById[draft.b].heads[0], title: t, body, nick: nick(), ts: Date.now(), pub: draft.b === 'pub' ? draft.pub || '' : '', stat, cm: [] };
        mine.push(p); if (!saveMine()) { mine.pop(); st.err = '저장하지 못했습니다(기기 저장 공간)'; return; }
        draft = null; store.del('게시판_쓰던글');
        st.board = p.b; st.head = ''; st.sort = 'new'; st.q = ''; st.pubf = null; st.pid = p.id; st.cmt = ''; go('post'); st.scroll = 0; st.lastV = '';
      }
    }
    else if (a === 'up' || a === 'down') {
      const p = byId(st.pid); if (!p) return;
      if (!me.login) return knock('vote', a, d);
      const o = O(p.id), was = me.voted[p.id] || 0, want = a === 'up' ? 1 : -1;
      if (was === 1) o.up--; if (was === -1) o.down--;
      if (was === want) delete me.voted[p.id]; else { me.voted[p.id] = want; if (want === 1) o.up++; else o.down++; }
      saveOv(); saveMe();
    }
    else if (a === 'cmt') {
      if (!me.login) { st.from = 'post'; st.want = 'cmt'; go('gate'); return; }
      const p = byId(st.pid), body = st.cmt.trim(), bad = banned(body + '\n' + nick());
      if (!p) return;
      if (!body) st.err = '댓글 내용을 적어 주세요';
      else if (bad || (p.head === '같이 가요' && money(body))) st.err = whyNot(bad || money(body));
      else { O(p.id).cm.push({ id: 'c' + Date.now().toString(36), nick: nick(), body, ts: Date.now(), me: 1 }); saveOv(); st.cmt = ''; st.err = ''; }
    }
    else if (a === 'crep' && !me.login) knock('rep', a, d);
    else if (a === 'cdel') {
      const p = byId(st.pid); if (!p) return;
      if (st.cAsk !== d.id) { st.cAsk = d.id; return; }
      st.cAsk = ''; const o = O(p.id); o.cm = o.cm.filter(c => !(c.id === d.id && c.me)); saveOv(); st.note = '댓글을 지웠습니다.';
    }
    else if (a === 'crep') { me.reportedC.push(d.id); O(d.id).rep++; saveMe(); saveOv(); st.note = '댓글 신고를 받았습니다. 내 화면에서 가렸습니다.'; }
    else if (a === 'share') {
      const p = byId(st.pid); if (!p) return;
      const text = `${SHARE_TAG} ${bById[p.b].brag ? '🏆 ' : ''}${p.title}${p.stat ? ' — ' + p.stat : ''}`;
      const say = x => { st.note = x; OH.render(); }, no = () => say('복사하지 못했습니다. 이 화면을 찍어서 보내 주세요.');
      const copy = () => { try { if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => say('글 제목을 복사했습니다 — 카톡방에 붙여 넣으세요'), no); else setTimeout(no, 0); } catch (e) { setTimeout(no, 0); } };
      let done = false;
      try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ text }).catch(e => { if (!e || e.name !== 'AbortError') copy(); }); done = true; } } catch (e) { }
      if (!done) copy();
      st.shared = text;
    }
    else if (a === 'report') {
      const p = byId(st.pid); if (!p) return;
      if (!me.login) return knock('rep', a, d);
      me.reported.push(p.id); O(p.id).rep++; saveMe(); saveOv();
      go('list'); st.msg = '신고를 받았습니다. 이 글은 내 화면에서 가렸습니다.'; st.undo = p.id;
    }
    else if (a === 'unrep') {
      me.reported = me.reported.filter(x => x !== d.id); if (ov[d.id]) ov[d.id].rep = Math.max(0, ov[d.id].rep - 1); saveMe(); saveOv(); st.msg = ''; st.undo = null;
    }
    else if (a === 'del') {
      if (!st.delAsk) { st.delAsk = true; return; }
      mine = mine.filter(x => x.id !== st.pid); delete ov[st.pid]; saveMine(); saveOv(); go('list'); st.msg = '글을 지웠습니다.';
    }
    else if (a === 'qb' || a === 'qwrite') {
      OH.S.tab = 'board'; OH.S.pub = null; go('list');
      if (a === 'qb') { st.board = d.id; st.head = ''; st.sort = 'new'; st.q = ''; st.n = PAGE; st.pubf = null; st.scroll = 0; }
      else { if (!draft) draft = newDraft(); st.from = 'list'; toWrite(); }
    }
    else if (a === 'pubgo' || a === 'pubwrite') {
      OH.S.tab = 'board'; OH.S.pub = null; st.board = 'pub'; st.head = ''; st.sort = 'new'; st.q = ''; st.n = PAGE; st.pubf = d.id; go('list');
      if (a === 'pubwrite') { draft = Object.assign(draft && draft.title ? draft : newDraft(), { b: 'pub', pub: d.id }); st.from = 'list'; toWrite(); }
    }
  }
  const saveDraft = () => store.set('게시판_쓰던글', draft);
  function input(el) {
    const f = el.dataset.f; if (!f) return;
    if (f === 'q') { st.q = el.value; st.n = PAGE; const r = document.getElementById('bd_rows'); if (r) r.innerHTML = rowsHtml(); }
    else if (f === 'nick') { me.nick = el.value.slice(0, 12); saveMe(); }
    else if (f === 'cmt') st.cmt = el.value;
    else if (md0 && f.startsWith('m_')) md0[f.slice(2)] = el.value;
    else if (draft && (f === 'title' || f === 'body' || f === 'pub' || f === 'stat')) { draft[f] = el.value; saveDraft(); }
  }
  function after() {
    if (OH.S.tab !== 'board') { st.lastV = ''; return; }
    try { sessionStorage.setItem('oh_게시판_자리', JSON.stringify(snap())); } catch (e) { }
    const key = st.v + ':' + (st.v === 'post' ? st.pid : ''), el = document.getElementById('list');
    if (key !== st.lastV && el) el.scrollTop = st.v === 'list' ? st.scroll : 0;
    st.lastV = key;
  }
  function pubBox(p) {
    const ps = shown().filter(x => x.pub === p.id).sort((a, b) => b.ts - a.ts);
    return `<h2>이 펍 얘기 ${ps.length || ''}</h2>${ps.slice(0, 3).map(x => row(x, false)).join('') || '<div class="st dim">아직 올라온 얘기가 없습니다</div>'}
      <div class="row" style="margin-top:8px">${ps.length > 3 ? `<button class="sm" data-b="board.pubgo" data-id="${p.id}">다 보기</button>` : ''}<button class="sm" data-b="board.pubwrite" data-id="${p.id}">✏ 이 펍 얘기 쓰기</button><button class="sm" data-b="board.mpubgo" data-id="${p.id}">🤝 같이 갈 사람${shownMeets().filter(m => m.pub === p.id).length ? ' ' + shownMeets().filter(m => m.pub === p.id).length : ''}</button></div>`;
  }


  const css = document.createElement('style');
  css.textContent = `.bd{max-width:760px;margin:0 auto;min-width:0}
.bd button,.bd .chips button,.bd-x,.bd-bar input,.bd-cw input{min-height:44px}.bd-x{min-width:44px}
.bd-tools{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}.bd-tools button{min-height:52px;font-weight:700}
.bd-wide{width:100%;margin-top:10px;min-height:52px}.bd-mate{margin-top:10px}.bd-acts{flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
.bd-cm .bd-m{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.bd-cm .bd-x{float:none;margin-left:auto}
.bd-f{display:block;margin-top:10px;font-size:13px;color:var(--dim)}.bd-f input,.bd-f select{display:block;width:100%;min-height:48px;margin-top:2px}
.bd-row{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);border-radius:0;background:none;padding:11px 2px;min-height:var(--tap)}
.bd-t{font-size:16px;line-height:1.35;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bd-h{color:var(--dim);font-size:13px;border:1px solid var(--line);border-radius:6px;padding:0 5px;white-space:nowrap}
.bd-h:empty{display:none}
.bd-c{color:var(--point);font-weight:700}.bd-star{color:var(--point)}.bd-u{color:var(--ok)}
.bd-m{color:var(--faint);font-size:12.5px;margin-top:3px;overflow-wrap:anywhere}.bd-m i{font-style:normal;border:1px dashed var(--faint);border-radius:5px;padding:0 4px;font-size:11px}
.bd-bar{display:flex;gap:6px;margin:0 0 8px}.bd-bar input{flex:1;min-height:40px}.bd-bar button{flex:none}
.bd-lo{display:block;margin-top:8px;min-height:44px;white-space:nowrap}
@media (max-width:479px){.bd-bar{flex-wrap:wrap}.bd-bar input{flex:1 1 100%;min-height:44px}.bd-bar button{flex:1}}
.bd-heads{margin-top:-4px}
.bd-hot{margin:0 0 6px;padding:10px 12px}.bd-hrow{display:flex;width:100%;gap:8px;border:0;background:none;justify-content:flex-start;padding:0;min-height:40px;text-align:left}
.bd-hrow em{font-style:normal;color:var(--point);font-weight:700;flex:none}.bd-hrow span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bd-stat{color:var(--point);font-weight:700;font-size:14px;margin-top:2px;overflow-wrap:anywhere}
.bd-brag{border:1px solid var(--point);border-radius:var(--r);padding:14px;margin-top:12px;text-align:center}.bd-brag b{display:block;font-size:24px;color:var(--point);overflow-wrap:anywhere;margin-top:2px}
.bd-x{border:0;background:none;min-height:28px;padding:0 6px;font-size:11px;opacity:.45;float:right}
.bd-empty{text-align:center;color:var(--dim);padding:36px 8px}
.bd-more{width:100%;margin-top:10px}
.bd-fab{position:fixed;right:calc(var(--side,0px) + 16px);bottom:72px;z-index:5;border-radius:999px;min-height:56px;padding:0 20px;font-size:16px;box-shadow:0 6px 18px rgba(0,0,0,.55)}
.bd-title{padding-right:0;font-size:19px;line-height:1.35;overflow-wrap:anywhere;margin-top:6px}
.bd-body{white-space:pre-wrap;overflow-wrap:anywhere;font-size:16.5px;line-height:1.65;padding:16px 0 20px;border-bottom:1px solid var(--line);margin-top:10px}
.bd-vote{display:flex;gap:10px;justify-content:center;margin:16px 0 4px}.bd-vote button{min-width:112px;min-height:52px;font-weight:700}
.bd-cm{padding:10px 0;border-bottom:1px solid var(--line)}.bd-cm .bd-m b{color:var(--dim)}.bd-cb{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:2px}
.bd-cw{display:grid;grid-template-columns:1fr;gap:6px}.bd-cw input{max-width:160px;min-height:40px}.bd-cw textarea{min-height:56px}
.bd-lg{display:flex;width:100%;max-width:420px;margin:14px auto 0;min-height:56px;font-size:17px;font-weight:700;border-radius:12px;gap:10px;justify-content:center}.bd-lg b{font-size:20px}
.bd-kakao{background:#FEE500;border-color:#FEE500;color:#191600;margin-top:28px}.bd-google{background:#fff;border-color:#dadce0;color:#1f1f1f;min-height:50px;font-size:15.5px}.bd-google b{color:#4285F4}
.bd-nick{display:flex;gap:8px;align-items:center;margin-top:8px}.bd-nick input{max-width:220px}.bd-nick span{flex:none}
@media (min-width:600px),(max-height:479px) and (orientation:landscape){.bd-fab{bottom:16px}}`;
  document.head.appendChild(css);

  const snap = () => ({ v: st.v === 'write' || st.v === 'gate' ? (st.from === 'post' ? 'post' : 'list') : st.v, pid: st.v === 'list' ? null : st.pid, board: st.board, head: st.head, sort: st.sort, pubf: st.pubf });
  function restore(x) { if (!x) return; Object.assign(st, { board: x.board, head: x.head, sort: x.sort, pubf: x.pubf, pid: x.pid, n: PAGE }); go(x.v === 'post' && byId(x.pid) ? 'post' : 'list'); }
  const quick = () => [{ label: '✏ 글쓰기', b: 'board.qwrite' }].concat(OPEN.map(b => ({ label: b.name + ' 게시판', b: 'board.qb', id: b.id })));

  try { const n = performance.getEntriesByType('navigation')[0]; if (n && n.type === 'reload' && new URLSearchParams(location.search).get('tab') === 'board') restore(JSON.parse(sessionStorage.getItem('oh_게시판_자리'))); } catch (e) { }
  OH.reg('board', {
    tab: { id: 'board', solo: true, label: '게시판', view },
    slots: { pubDetail: p => pubBox(p) },
    act, input, after, snap, restore, quick,
    test: { contact, money, notis, things, meets: () => meets, shownMeets, BOARDS, OPEN, LOGINS, BRAG_NOTE, BEST_UP, POLICY, st, banned, isBest, up, cms, all, shown, listPosts, mine: () => mine, draft: () => draft, me: () => me },
  });
})();
/*<개발*/

