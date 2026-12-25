

/*개발>*/
(function () {
  "use strict";
  const OH = window.OH, { esc, md, won } = OH.h, B = OH.base;
  const FIELDS = [
    ['buyin', '바이인', 50000, '원', '한 사람이 한 번 내는 돈'],
    ['entry', '엔트리', 30, '명', '리바인 포함, 한 타임 기준'],
    ['prize', '시상 총액', 1000000, '원', '한 타임에 나가는 시상'],
    ['dealers', '딜러 수', 2, '명', ''],
    ['wage', '딜러 시급', 15000, '원', ''],
    ['hours', '러닝타임', 5, '시간', '한 타임이 도는 시간'],
    ['royalty', '로열티', 0, '%', '매출에서 떼는 비율'],
    ['fee', '광고·제휴비', 0, '원/월', ''],
    ['rent', '월세', 3000000, '원/월', ''],
    ['etc', '그 밖 고정비', 1000000, '원/월', '관리비·직원·전기 등'],
    ['days', '한 달 영업일', 26, '일', ''],
    ['turns', '하루 타임 수', 2, '타임', '지금 하루에 몇 번 돌리나'],
  ];
  const DEF = Object.fromEntries(FIELDS.map(f => [f[0], f[2]]));
  let me = null, v = null, touched = false, pulled = null;
  const css = document.createElement('style');
  css.textContent = `#list,#detail{scroll-padding-bottom:76px}#calc_sum{position:sticky;bottom:-28px;z-index:3;margin:12px calc(-1*var(--pad)) 0;padding:8px var(--pad) 10px;background:var(--card);border-top:1px solid var(--point);display:flex;gap:12px;justify-content:space-between;align-items:center;font-size:13px;color:var(--dim);cursor:pointer}
#calc_sum b{display:block;font-size:17px;color:var(--point);white-space:nowrap} #calc_sum .bad b{color:var(--warn)} #calc_sum .up{flex:none;font-size:12px;color:var(--faint)}
@media (min-width:700px){#calc_sum{display:none}}`;
  document.head.appendChild(css);
  function moneyOf(s) {
    let tot = 0, rest = String(s || '').replace(/,/g, '');
    const small = x => { let v = 0; x.replace(/(\d+(?:\.\d+)?)\s*([천백십])?/g, (_, n, u) => { v += +n * ({ 천: 1e3, 백: 1e2, 십: 10 }[u] || 1); }); return v; };
    rest = rest.replace(/((?:\d+(?:\.\d+)?\s*[천백십]?\s*)+)(억|만)/g, (_, n, u) => { tot += small(n) * (u === '억' ? 1e8 : 1e4); return ' '; });
    rest = rest.replace(/((?:\d+(?:\.\d+)?\s*[천백십]?\s*)+)원/g, (_, n) => { tot += small(n); return ' '; });
    rest.replace(/\d{5,}/g, n => { tot += +n; });
    return tot ? Math.round(tot) : null;
  }
  function hoursOf(t) {
    let min = 0, lv = 0;
    (t.구조 || []).forEach(r => { const a = +r.부터, b = +r.까지, m = +r.분; if (a && b && m && b >= a) { min += (b - a + 1) * m; lv = Math.max(lv, b); } });
    if (!min) return null;
    if (+t.휴식n && +t.휴식분) min += Math.floor((lv - 1) / +t.휴식n) * +t.휴식분;
    return Math.round(min / 30) / 2;
  }
  const load = pid => { me = pid; let s = OH.store.get('계산기_' + pid, null); if (!s || typeof s !== 'object' || Array.isArray(s)) s = null; touched = !!s; v = Object.assign({}, DEF, s || {}); };
  const n = k => Math.max(0, +v[k] || 0);

  function calc() {
    const sales = n('buyin') * n('entry'), deal = n('dealers') * n('wage') * n('hours'), roy = sales * n('royalty') / 100;
    const per = sales - n('prize') - deal - roy;
    const fixed = n('rent') + n('fee') + n('etc'), days = n('days') || 1, dayFixed = fixed / days;
    const need = per > 0 ? Math.ceil(dayFixed / per) : null;
    const turns = n('turns') || 1, keep = n('buyin') * (1 - n('royalty') / 100);
    const beEntry = keep > 0 ? Math.ceil((dayFixed / turns + n('prize') + deal) / keep) : null;
    return { sales, deal, roy, per, fixed, dayFixed, need, turns, beEntry, month: per * turns * days - fixed };
  }
  function outHtml() {
    const r = calc(), w = x => (x < 0 ? '−' : '') + won(Math.abs(Math.round(x))) + '원';
    return `<div class="kv"><span>한 타임 매출 <span class="sub">(바이인 × 엔트리)</span></span><b>${w(r.sales)}</b></div>
      <div class="kv"><span>− 시상</span><b>${w(n('prize'))}</b></div>
      <div class="kv"><span>− 딜러비 <span class="sub">(${n('dealers')}명 × ${won(n('wage'))}원 × ${n('hours')}시간)</span></span><b>${w(r.deal)}</b></div>
      <div class="kv"><span>− 로열티 <span class="sub">(${n('royalty')}%)</span></span><b>${w(r.roy)}</b></div>
      <div class="kv big ${r.per < 0 ? 'bad' : ''}"><span>한 타임에 남는 돈</span><b>${w(r.per)}</b></div>
      <div class="kv"><span>한 달 고정비 <span class="sub">(월세+광고·제휴비+그 밖)</span></span><b>${w(r.fixed)}</b></div>
      <div class="kv"><span>하루 몫 고정비 <span class="sub">(÷ ${n('days') || 1}일)</span></span><b>${w(r.dayFixed)}</b></div>
      <div class="kv big ${r.need == null ? 'bad' : ''}"><span>하루 몇 타임 돌려야 남나</span><b>${r.need == null ? '이 조건으론 돌릴수록 손해' : r.need + '타임부터'}</b></div>
      <div class="kv"><span>하루 ${r.turns}타임일 때 본전 엔트리</span><b>${r.beEntry == null ? '—' : '타임당 ' + won(r.beEntry) + '명'}</b></div>
      <div class="kv big ${r.month < 0 ? 'bad' : ''}"><span>한 달에 남는 돈 <span class="sub">(하루 ${r.turns}타임)</span></span><b>${w(r.month)}</b></div>`;
  }
  function sumHtml() {
    const r = calc(), w = x => (x < 0 ? '−' : '') + won(Math.abs(Math.round(x))) + '원';
    return `<span class="${r.per < 0 ? 'bad' : ''}">한 타임에 남는 돈<b>${w(r.per)}</b></span><span class="${r.month < 0 ? 'bad' : ''}">한 달에 남는 돈<b>${w(r.month)}</b></span><span class="up">자세히 ▲</span>`;
  }
  function ownerView(pid) {
    if (pid !== me || !v) { load(pid); pulled = null; }
    const mine = B.all().filter(t => t.펍 === pid && t.출처 === '사장님 입력' && (+t.바이인원 || +t.기준엔트리 || moneyOf(t.보장) || hoursOf(t)));
    return `<div class="two" data-form="calc"><div>
        <div class="box" style="margin-top:0"><b>얼마 남나</b>${touched ? '' : '<div class="note" id="calc_ex">예시 숫자입니다. 내 가게 숫자로 바꿔 주세요.</div>'}<div id="calc_out" style="margin-top:6px">${outHtml()}</div></div>
        <div class="note">🔒 이 숫자는 이 기기에만 저장됩니다. 우리 서버로 가지 않고, 회원·다른 펍에는 보이지 않습니다.</div>
        <div class="note">세금·카드 수수료·음료 매출은 넣지 않은 단순 계산.</div>
      </div><div>
        ${mine.length ? `<div class="row"><select id="calc_from" style="flex:1;min-width:140px">${mine.map(t => `<option value="${t.id}">${md(t.날짜)} ${esc(t.이름)}</option>`).join('')}</select><button data-b="calc.pull">이 대회 숫자 가져오기</button></div>${pulled ? `<div class="note" style="color:var(--dim)">${pulled}</div>` : ''}` : ''}
        <div class="form" style="margin-top:10px">${FIELDS.map(f => `<label>${f[1]} <span class="sub">${f[3]}${f[4] ? ' · ' + f[4] : ''}</span><input type="number" inputmode="decimal" min="0" data-f="${f[0]}" value="${esc(v[f[0]])}"></label>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button data-b="calc.reset">내 숫자 지우기</button></div>
      </div></div><div id="calc_sum" data-b="calc.up">${sumHtml()}</div>`;
  }
  const save = () => { touched = true; OH.store.set('계산기_' + me, v); };
  function input(el) {
    if (!el.dataset.f || !v) return;
    v[el.dataset.f] = el.value; save(); document.getElementById('calc_ex')?.remove();
    const o = document.getElementById('calc_out'); if (o) o.innerHTML = outHtml();
    const s = document.getElementById('calc_sum'); if (s) s.innerHTML = sumHtml();
  }
  function act(a) {
    if (a === 'up') { const e = document.getElementById('list'); if (e) e.scrollTo({ top: 0, behavior: 'smooth' }); return false; }
    if (a === 'reset') { OH.store.del('계산기_' + me); load(me); pulled = null; }
    else if (a === 'pull') {
      const t = B.tourById(document.getElementById('calc_from').value); if (!t) return;
      const got = [], pz = moneyOf(t.보장), hr = hoursOf(t);
      if (+t.바이인원) { v.buyin = +t.바이인원; got.push('바이인 ' + won(v.buyin) + '원'); }
      if (+t.기준엔트리) { v.entry = +t.기준엔트리; got.push('엔트리 ' + v.entry + '명'); }
      if (pz) { v.prize = pz; got.push('시상 ' + won(pz) + '원'); }
      if (hr) { v.hours = hr; got.push('러닝타임 ' + hr + '시간(구조 끝까지 — 보통 더 일찍 끝나면 줄여 주세요)'); }
      save();
      pulled = (got.length ? '가져옴: ' + got.join(' · ') : '가져올 숫자가 없습니다') + (t.보장 && !pz ? ` · 프라이즈 '${esc(t.보장)}'는 돈이 아니라서 시상 칸은 그대로` : '');
    }
  }
  OH.reg('calc', { ownerTabs: { id: 'calc', label: '계산기', view: ownerView }, act, input,
    test: { moneyOf, hoursOf, calc: x => { const keep = v, km = me; v = Object.assign({}, DEF, x); const r = calc(); v = keep; me = km; return r; } } });
})();
/*<개발*/
