

(function () {
  "use strict";
  const OH = window.OH, B = OH.base;
  const RULE = [
    '제휴 펍 카드는 크게(노란 테 · 이름 크게 · 오늘 대회 3개까지 다 보임)',
    '대회 목록 순서에는 제휴 우대가 없음: 모두 시작 빠른 순, 같은 시각이면 대회사 대회 → 마감 빠른 순',
    '제휴 펍끼리 순서는 지역 → 가나다 그대로 — 돈을 더 냈다고·친하다고 앞에 두지 않음',
    '핀볼만 후원하는 곳은 그 밖의 펍과 똑같이. 크기·순서·딱지 우대 없음',
    '휴무인 제휴 펍은 자리는 지키되 흐리게(띄우지 않음)',
  ];
  let open = false;
  const isGa = pid => (B.pubById[pid] || {}).등급 === '가맹';
  const up = p => p.등급 === '가맹' && !B.closedOn(p.id, OH.TODAY);
  OH.reg('boost', {
    pipes: {
      cardCls: (cls, p) => cls + (up(p) ? ' big' : ''),
      cardMore: (n, p) => up(p) ? Math.max(0, n - 2) : n,
      rowCls: (cls, t) => cls + (isGa(t.펍) ? ' ga' : ''),
    },
    slots: {
      cardExtra(p) {
        if (!up(p)) return '';
        const ts = OH.h.cardTours(p.id, OH.TODAY).slice(1, 3);
        return ts.map(t => `<div class="sub nx">${OH.h.esc(t.시작 || '시간 미정')} · ${OH.h.esc(OH.h.shown(t).이름 || '대회')}</div>`).join('');
      },
      pubListFoot: () => `<div class="note" style="margin-top:14px"><b>제휴</b> = 오사방 제휴 매장이라 카드를 크게 보여 드립니다.</div><div style="margin-top:8px"><button class="sm" data-b="boost.rule">보이는 순서 기준 ${open ? '닫기' : '보기'}</button>
        ${open ? `<div class="box"><b>제휴 펍을 먼저 보여 드리는 규칙</b>${RULE.map((r, i) => `<div class="sub" style="margin-top:6px">${i + 1}. ${r}</div>`).join('')}</div>` : ''}</div>`,
    },
    act(a) { if (a === 'rule') open = !open; },
    test: { RULE },
  });
})();
