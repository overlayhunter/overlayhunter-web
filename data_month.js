window.OH_MONTH = {
  큰대회: [
    { 키: 'apl', 이름: 'APL 윈터게임', 색: '#C92A2F', 대회사: 'APL', 핵심: '메인 이벤트', 왜: '세종대학교에서 5일 동안 열리는 큰 대회입니다. 메인 이벤트 1B KRW, 26일 둘째 날·27일 결승. 이번 주 펍의 "APL 새틀"은 이 대회 참가권을 따는 예선입니다.' },
    { 키: 'wpl', 이름: '더 홀덤 마스터즈 · WPL', 색: '#7A4FD0', 찾기: 'WPL 메인 이벤트', 왜: 'GTD 9억짜리 본대회입니다. 매일 열리는 첫날 경기(DAY1) 중 하루를 골라 나가고, 1월 3일에 둘째 날과 결승을 합니다. 야자수 지점의 "28DAYS ALL IN"은 이 대회 초대권이 걸린 대회입니다.' },
    { 키: 'cpm', 이름: 'CPM 하노이(해외)', 색: '#0B7A5E', 대회사: 'CENTER-P', 핵심: 'MAIN EVENT|CHAMPIONSHIP', 왜: '베트남 하노이에서 12일 동안 열리는 해외 대회입니다. 챔피언십은 1월 5~7일, 메인 이벤트는 1월 8일부터입니다. 가실 분은 항공·숙소를 먼저 보셔야 하는 일정입니다.' },
    { 키: 'apsf', 이름: '풀팟×APS 챔피언십 III', 색: '#B83A0A', 찾기: '에이피에스 CHAMPIONSHIP', 왜: '전국 매장 예선을 거쳐 모이는 본선입니다. 뉴스톤아레나에서 3일 동안 열리고, 마지막 날 가장 큰 GTD는 4억입니다.' },
    { 키: 'aps', 이름: '풀팟×APS 전국 예선', 색: '#A85F00', 찾기: '에이피에스 MAIN EVENT OFFLINE', 왜: '챔피언십 III(1월 15~17일)의 첫날 경기를 전국 매장에서 나눠 하는 날입니다. 사는 곳과 가까운 매장을 고르시면 됩니다.' },
    { 키: 'orca', 이름: 'ORCA 챔피언십', 색: '#1864AB', 찾기: 'ORCA (CHAMPIONSHIP|BIG|미니)', 왜: '27일 챔피언십(GTD 1,500만)을 앞두고 24일·26일에 참가권을 따는 새틀이 열립니다. 챔피언십 장소는 아직 공지 전입니다.' },
    { 키: 'blue', 이름: '블루칩 시리즈', 색: '#0B7285', 찾기: 'BLUESTATION|BLUE CHIP', 왜: '매주 일요일 매장을 옮겨 열리고, 1월 10일 상암 홀덤월드 메인(GTD 1,500만)으로 이어지는 시리즈입니다.' },
    { 키: 'upt', 이름: '적토마의 K스타오디션', 색: '#364FC7', 대회사: '적토마의 K스타오디션', 찾기: '^UPT', 왜: 'UPT 포커 토너먼트 2026 GOOD BYE 30,000,000 GTD 12월 30일(수) 오후 6시 · 3인 팀전 TEAM BATTLE 1월 3일(일).' },
    { 키: 'bil', 이름: 'APS×풀팟 10억', 색: '#8A5A00', 찾기: '1 BILLION', 왜: 'GTD 10억짜리 큰 대회입니다. 메인 이벤트 날짜가 먼저 공개됐습니다.' }
  ],
    공휴일: ['2026-12-25', '2027-01-01', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-03', '2027-05-05', '2027-05-13', '2027-07-19', '2027-08-16', '2027-09-14', '2027-09-15', '2027-09-16', '2027-10-04', '2027-10-11', '2027-12-27'],
    마감순(ts, H, ga) {
    const key = t => { const c = H.closeMin(t) ?? H.guessClose(t); return [H.isOver(t) ? 2 : c == null ? 1 : 0, c ?? H.startMin(t) ?? 9999, ga && ga(t) ? 0 : 1]; };
    return ts.map(t => [key(t), t]).sort(([a], [b]) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map(x => x[1]);
  },
    남음(t, H) {
    let m = H.closeIn(t), c = H.closeMin(t);
    if (m == null && (c = H.guessClose(t)) != null) m = Math.round(c - H.nowOf(t));
    return m > 0 && m <= 10 ? `약 ${m}분 남음 (${H.clock(Math.round(c))}쯤 마감)` : '';
  },
    참가비(t, feeWon) {
    const c = t.조건 || {}, a = [c.첫값 > 0 && `첫 바인 ${c.첫값}만`, c.첫값1 > 0 && `1레벨 ${c.첫값1}만`].filter(Boolean); if (!a.length) return '';
    const w = feeWon(t); if (w != null) a.push(`그 뒤 ${+(w / 1e4).toFixed(2)}만`);
    return a.join(' · ');
  },
    조건줄(t, esc) {
    const c = t.조건 || {}, n = v => Number(v).toLocaleString('ko-KR');
    const chip = [c.칩 && '시작칩 ' + n(c.칩), c.재칩 && c.재칩.length && '리엔트리 칩 ' + c.재칩.map(n).join('/')].filter(Boolean).join(' · ');
    return (chip ? `<p>${chip}</p>` : '') + (c.혜택 && c.혜택.length ? `<p><b>혜택</b> <small>(포스터에 적힌 글)</small>${c.혜택.map(x => '<br>' + esc(window.OH && OH.h ? OH.h.lvWord(x) : x)).join('')}</p>` : '');
  },
    연동: [['APL', 'APL', '#C92A2F'], ['HOLDEM MASTERS|홀덤 마스터즈|WPL', '더 홀덤 마스터즈', '#7A4FD0'], ['러너원|RUNNER ONE|\\bR1\\b|캐럿', '러너원', '#C2255C'], ['ORCA', 'ORCA', '#1864AB'], ['블루칩|BLUE ?CHIP|BLUESTATION', '블루칩', '#0B7285'], ['에이피에스|APS', 'APS', '#B83A0A'], ['UPT', 'UPT', '#364FC7']]
};
