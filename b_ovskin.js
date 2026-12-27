

window.OH_OVSKIN = function (h) {
  "use strict";
  const { esc, now, KST, chip, num } = h, GRACE = 9e4, OLD = 40;
  let V = {};
  const T = (k, v) => { V[k] = v; return `<span data-os="${k}">${v}</span>`; };
  const sig = s => { let a = 5381; s = s.replace(/(data-os="[^"]*">)[^<]*/g, '$1'); for (let i = 0; i < s.length; i++) a = (a * 33 ^ s.charCodeAt(i)) >>> 0; return a.toString(36); };


  function rest(g, c) {
    if (!c || c.쉼 || !g.휴 || !g.블 || !(g.분 > 0)) return null;
    let lv = c.lv, 끝 = c.끝;
    for (let i = 0; i < 40; i++) { if (g.휴[lv] > 0) return 끝; lv++; if (!g.블[lv]) return null; 끝 += g.분 * 6e4; }
    return null;
  }
  const 직접 = g => !!(h.직접 && h.직접(g)), 붙인 = g => g.붙임 && 직접(g) ? '<br>' + esc(g.붙임) : '';

  function vm(r, g) {
    const m = { r, g, p: h.pub(g.펍[0]) || {}, 끝: h.endOf(g), 마감: r ? r.끝 <= now() : h.shutPlain(g) };
    if (r) {
      const c = h.clock(r), all = f => r.ps.every(f), one = r.ps.length === 1 ? r.ps[0] : {};
      const nx = c && !c.쉼 && g.블 && g.블[c.lv + 1];
      Object.assign(m, { 때: r.때, lv: c ? c.lv : r.lv, sb: c ? c.sb : one.sb, bb: c ? c.bb : r.bb, 시계: c ? c.끝 : null, 쉼: !!(c && c.쉼), 지남: r.ps.some(x => x.끝시) && !c,
        남은: all(x => x.남은 != null) ? r.남은 : null, 첫: all(x => x.첫 != null) ? r.첫 : null, 리: all(x => x.리 != null) ? r.리 : null,
        엔: all(x => x.엔트리 != null || (x.첫 != null && x.리 != null)) ? r.엔 : null, 총칩: r.총칩, 칩: g.바인[0].칩, 다음: nx ? { lv: c.lv + 1, sb: nx[0], bb: nx[1] } : null, 휴: rest(g, c), 매장: r.ps.length });
      if (!m.다음 && c && !c.쉼 && one.다음 && one.다음.bb && one.다음.lv > c.lv) m.다음 = one.다음;
      m.평균 = m.남은 > 0 ? m.총칩 / m.남은 : null;
    } else {
      const n = g.지금, e = n.끝시 ? KST(n.끝시) : null, 산 = e != null && e > now() - GRACE;
      Object.assign(m, { 때: KST(n.때), lv: n.lv, sb: n.sb, bb: n.bb, 시계: 산 ? e : null, 쉼: !!n.쉼, 지남: e != null && !산, 남은: n.남은, 첫: n.첫, 리: n.리, 엔: n.엔, 총칩: n.총칩,
        칩: g.바인 && g.바인[0] ? g.바인[0].칩 : null, 다음: n.다음 && n.다음.bb && !n.쉼 && 산 ? n.다음 : null, 휴: null, 매장: n.매장 || 1, 멈춤: !!n.멈춤 && 직접(g) });
      m.평균 = n.평균 || (n.총칩 && n.남은 > 0 ? n.총칩 / n.남은 : null);
    }
    m.옛 = h.mins(now() - m.때) > OLD;
    m.빈 = m.남은 === 0 && m.엔 === 0; if (m.빈) m.평균 = null;
    m.종료 = r ? h.doneR(r) : h.doneP(g);
    m.그때 = m.시계 == null && !m.멈춤 && (!r || r.확인 || !!g.공개);
    m.앉 = !m.마감 && !m.그때 && m.칩 && m.bb ? Math.round(m.칩 / m.bb) : 0;
    m.숫자 = !!(m.lv || m.bb || m.남은 != null || m.엔 != null);
    if (m.첫 != null && m.남은 > m.첫) m.첫 = null;
    return m;
  }
  const age = m => h.left(Math.max(0, h.mins(now() - m.때))) + ' 전';
  const cell = (k, v, c) => `<span class="os-k${c ? ' ' + c : ''}"><i>${k}</i><b>${v}</b></span>`;
  const bbs = v => (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('ko-KR') + ' BB';


  function reg(m) {
    const g = m.g;
    if (m.종료 && m.끝 != null && m.끝 <= now()) return `<span class="os-r"><i>레지 마감</i><b>${(m.g.누른끝 ? h.hm : h.hc)(m.끝)}</b></span>`;
    if (m.마감) return `<span class="os-r"><b>레지 마감</b>${m.끝 != null && m.끝 <= now() ? `<i>${h.hc(m.끝)}</i>` : ''}</span>`;
    if (m.끝 != null) return `<span class="os-r${m.끝 - now() <= 18e5 ? ' soon' : ''}"><i>${m.끝 - now() <= 18e5 ? '곧 레지 마감' : '레지 마감까지'}</i><b>${T('cl', h.dur(m.끝 - now()))}</b></span>`;
    return g.마감lv ? `<span class="os-r"><i>레지 마감</i><b>${g.마감lv}레벨까지</b></span>` : '<span class="os-r"><i>마감 시각 모름</i></span>';
  }

  function mid(m) {
    const at = h.stamp(m.때) + ' 기준', lv = m.lv ? (m.쉼 ? '다음 ' : '') + 'LEVEL ' + m.lv : '', x = (a, b, c, w) => `<span class="os-m${w ? ' w' : ''}${w === 2 ? ' v' : ''}">${a ? `<i>${a}</i>` : ''}<strong>${b}</strong>${c ? `<small>${c}</small>` : ''}</span>`;
    if (m.종료) return x('', '종료', at, 1);
    if (m.시계 != null) return x(m.마감 && !m.쉼 ? (lv ? T('lv', lv) : '이번 레벨') + '<br>남은 시간' : m.쉼 || lv ? T('lv', m.쉼 ? '쉬는 시간' : lv) : '', T('ck', h.dur(m.시계 - now())), m.쉼 ? h.hm(m.시계) + ' 다시 시작' : '');
    if (m.마감) return x(lv, '레지 마감', m.숫자 ? at : '', 1);
    if (m.멈춤) return x(lv, '멈춤', at, 1);
    if (m.쉼) return x(lv, '쉬는 시간', at, 1);
    if (lv) return x('', lv, at + '<span class="os-hide"> · </span><br>남은 시간 모름' + (m.지남 ? '<br>새 숫자 기다리는 중' : ''), 2);
    return x('', '진행 중', m.숫자 ? at : '들어온 숫자 없음', 1);
  }
  function sides(m) {
    const L = [], R = [];
    if (m.빈) return [cell('인원', m.마감 ? '숫자 없음' : '집계 전'), ''];
    if (m.남은 != null) L.push(cell('남은 인원', num(m.남은) + (m.첫 != null ? `<u>/${num(m.첫)}</u>` : '')));
    if (m.평균) L.push(cell('평균 스택', chip(m.평균)));
    if (m.휴 != null) R.push(cell('다음 쉬는 시간', T('br', h.dur(m.휴 - now())))); else if (m.엔 != null) R.push(cell('엔트리', num(m.엔)));
    if (m.평균 && m.bb && !m.옛) R.push(cell('평균 BB', bbs(m.평균 / m.bb)));
    if (!L.length && R.length > 1) L.push(R.shift());
    if (!R.length && L.length > 1) R.push(L.pop());
    return [L.join(''), R.join('')];
  }
  function blinds(m) {
    if (!m.bb) return '';
    const n = m.다음, sit = m.r ? m.앉 : 0, 이름 = (m.쉼 ? '다음 ' : m.그때 ? '그때 ' : '') + '블라인드';
    const 지금 = cell(이름, m.sb ? `${chip(m.sb)} / ${chip(m.bb)}` : `BB ${chip(m.bb)}`), 뒤 = n ? cell('다음 블라인드', `${chip(n.sb || 0)} / ${chip(n.bb)}`) : '';
    if (n && sit) return `<div class="os-bl b3">${지금}${뒤}${cell('지금 앉으면', sit + ' BB')}</div>`;
    return `<div class="os-bl">${지금}${n ? 뒤 : sit ? cell('지금 앉으면', sit + ' BB') : ''}</div>`;
  }

  const whyNot = (r, 빈) => 빈 ? '인원 집계 전' : r.확인 ? '숫자가 들어온 지 오래됨' : !r.ps.every(c => c.엔트리 != null || (c.첫 != null && c.리 != null)) ? '리엔트리 수를 모름' : !(r.g.보장 > 0) ? '보장(GTD)을 모름' : '리엔트리 참가비를 모름';
  function band(m) {
    const { r, g } = m; if (!r || m.마감 || m.빈) return '';
    if (g.표) { const [t, w] = seat(g); return r.확인 ? '' : `<div class="os-w"><b>${t.replace(/ (\d+장)$/, ' <i>$1</i>')}${w ? `<small>${w}</small>` : ''}</b><span>자리 확률 <em>약 ${Math.round(r.옵[0].s * g.표 * 100)}%</em></span></div>`; }
    const v = h.gap(r); if (v == null) return '';
    const n = Math.round(v * 100);
    const d = Math.round(r.ev * 100);
    return `<div class="os-w ${n >= 1 ? 'on' : 'z'}"><b>${n >= 1 ? `오버레이 ${n}% <i>덜 참</i>` : `보장 ${Math.round(r.찬 * 100)}% 채움`}</b><span>${d ? `내 몫이 참가비보다 <em>${Math.abs(d).toLocaleString('ko-KR')}% ${d > 0 ? '큼' : '작음'}</em>` : '내 몫이 참가비와 <em>같음</em>'}</span></div>`;
  }

  function seat(g) { const w = h.D.길[g.길] || {}, wb = w.이름 ? h.WB(w) : ''; return [`${esc(w.짧게 || g.표말 || '참가권')} ${g.표}장`, wb ? '본대회 ' + esc(wb) : '']; }
  const none = m => m.마감 ? '' : !m.r ? '오버레이 셈 안 됨' : m.g.표 ? (m.r.확인 || m.빈 ? '확률 셈 안 됨 · ' + whyNot(m.r, m.빈) : '') : m.빈 || h.gap(m.r) == null ? '오버레이 셈 안 됨 · ' + whyNot(m.r, m.빈) : '';
  const cost = g => h.fee(g) || `참가비 ${h.man(g.바인[0].돈)} 원`;

  const mine = m => !m.r || h.NM(m.g) || m.마감 || m.빈 ? '' : m.g.표 ? `약 ${h.man(m.r.본전)} 원` : `${h.man(m.r.옵[0].몫)} 원`;
  const money = m => !m.r || h.NM(m.g) ? '' : [!m.g.표 && m.g.보장 > 0 && `총 시상 ${h.man(m.g.보장)} 원`, cost(m.g), mine(m) && `${m.g.표 ? '자리 한 장에 평균' : '내 몫'} ${mine(m)}`].filter(Boolean).map(x => `<span class="os-nw">${x}</span>`).join(' · ');
  const many = m => m.r ? (m.매장 > 1 ? m.매장 + '개 매장이 한 게임' : '') : m.g.매장수 > 1 ? (m.매장 > 1 ? m.매장 + '개 매장 합친 숫자' : '여러 매장이 같이 여는 판 · 이 매장 숫자만') : '';
  const stage = (m, go) => { const [l, r] = sides(m); return `<span class="os-s">${l}</span>${go ? mid(m).replace(/<\/span>$/, go + '</span>') : mid(m)}<span class="os-s r">${r}</span>`; };
  const route = m => { const a = /<a [^>]*>/.exec(h.route(m.p)); return a ? a[0].replace('class="btn"', 'class="os-a"') + (a[0].includes('/link/to/') ? '길찾기' : '지도') + '</a>' : ''; };

  const more = m => band(m) || mine(m) ? `이 시각 뒤에 사람이 더 왔으면 ${m.g.표 ? '내 확률이' : '숫자가'} 줄어듭니다` : '';
  function build(r, g, low) {
    V = {};
    const m = vm(r, g), id = esc(g.id), name = `<b>${h.pubHtml(g)}</b><small>${esc(h.GN(g))}</small>`, note = [r && g.표 && !m.마감 && !band(m) ? seat(g).filter(Boolean).join(' · ') : '', money(m), many(m)].filter(Boolean).join(' · ') + (low && r && g.표 && !m.마감 && !r.확인 && !h.NM(g) ? ' <em>셈값 가장 낮음</em>' : '');
    const s = `<div class="os-h">${h.on('pub') ? `<button class="os-n" data-b="over.pub" data-id="${esc(g.펍[0])}">${name}</button>` : `<span class="os-n">${name}</span>`}${reg(m)}</div>${band(m)}${note ? `<div class="os-o">${note}</div>` : ''}
      <button class="os-z" data-b="over.big" data-id="${id}">${stage(m, '<span class="os-go">크게 보기 ›</span>')}</button>${blinds(m)}
      <div class="os-f"><span>${m.옛 ? '<em>확인 필요</em> ' : ''}${h.stamp(m.때)} 현황판 기준 <span class="os-nw">· ${T('age', age(m))}</span>${붙인(g)}${m.마감 ? '' : `<br>${none(m) ? none(m) + ' · ' : ''}<span class="os-nw">가기 전 전화 확인</span>`}</span>${g.그림 ? `<button class="os-a" data-b="over.poster" data-id="${id}">포스터</button>` : ''}${route(m)}</div>${more(m) ? `<div class="os-q">${more(m)}</div>` : ''}`;
    const k = sig(s + m.마감);
    return { k, V, html: `<div class="os-c${m.마감 ? ' end' : ''}" data-ovc="${id}"${low ? ' data-oslow="1"' : ''} data-oh="${k}">${s}</div>` };
  }


  function board(r, g) {
    V = {};
    const m = vm(r, g), row = (k, v) => v ? `<div><i>${k}</i><b>${v}</b></div>` : '', nm = h.NM(g), start = g.시작 ? esc(g.시작) + ' 시작' : '';
    const 엔 = m.엔 != null ? num(m.엔) + (m.첫 != null && m.리 != null ? `<small>첫 참가 ${num(m.첫)} · 리엔트리 ${num(m.리)}</small>` : '') : m.첫 != null ? `<small>첫 참가 ${num(m.첫)} · 리엔트리 수 모름</small>` : '';
    const s = `<div class="os-c L${m.마감 ? ' end' : ''}"><div class="os-h"><span class="os-n"><b>${esc(h.GN(g))}</b><small>${[start, many(m)].filter(Boolean).join(' · ')}</small></span>${reg(m)}</div>${band(m)}<div class="os-z">${stage(m)}</div>${blinds(m)}</div>
      <div class="os-t">${row('레지 마감', m.마감 ? '' : h.regText(g))}${row('다음 블라인드', m.다음 ? `${chip(m.다음.sb || 0)} / ${chip(m.다음.bb)}<small>LEVEL ${m.다음.lv}${m.시계 != null ? ' · ' + h.hm(m.시계) + '부터' : ''}</small>` : '')}${row('엔트리', m.빈 ? (m.마감 ? '숫자 없음' : '집계 전') : 엔)}${row('전체 칩', m.총칩 ? chip(m.총칩) : '')}${row('시작 칩', m.칩 ? chip(m.칩) : '')}${row('지금 앉으면', m.앉 ? m.앉 + ' BB' : '')}${r && !nm && !g.표 && g.보장 > 0 ? row('총 시상', h.man(g.보장) + ' 원' + (g.시상말 ? `<small>${esc(g.시상말)}</small>` : '')) : ''}${r && !nm ? row('참가비', h.fee(g) || h.man(g.바인[0].돈) + ' 원') : ''}${mine(m) && !g.표 ? row('내 몫', mine(m)) : ''}${r && g.표 && !m.마감 && !band(m) ? row('따는 자리', seat(g)[0] + (seat(g)[1] ? `<small>${seat(g)[1]}</small>` : '')) : ''}${mine(m) && g.표 ? row('자리 한 장에 평균', `${mine(m)}<small>${h.sum1(r)}</small>`) + row('시상', g.시상말 ? `<small>${esc(g.시상말)}</small>` : '') : ''}${m.매장 > 1 && r ? r.ps.map(c => row(esc(c.곳 || '매장'), `${c.남은 != null ? num(c.남은) + '명 · ' : ''}${chip(c.총칩)}`)).join('') : ''}</div>
      <p class="os-p">${m.옛 ? '<em>확인 필요</em> ' : ''}${h.stamp(m.때)} 자료 · ${T('age', age(m))}${붙인(g)}${m.지남 && !m.마감 ? '<br>' + h.PASSED : ''}${m.마감 ? '' : (r ? [none(m), more(m)].filter(Boolean).map(x => '<br>' + x).join('') : g.까닭 && g.까닭[0] ? '<br>' + esc(h.why(g.까닭[0])) : '') + '<br>가기 전 전화 확인'}</p>
      ${mine(m) ? `<details class="os-d" data-od="fee"><summary>참가비별로 보기</summary>${r.옵.map(o => `<div><span>${esc(o.b.이름)} · ${h.man(o.b.돈)} 원 · ${chip(o.b.칩)} 칩</span><b>${g.표 ? `확률 약 ${Math.round(o.s * g.표 * 100)}%` : `${h.man(o.몫)} 원 (${h.pct(o.ev)})`}</b></div>`).join('')}</details>` : ''}
      ${r && !m.마감 ? `<details class="os-d" data-od="words"><summary>엔트리·% 숫자 읽는 법</summary>${h.WORDS}</details>` : ''}
      <div class="os-g">${h.route(m.p).replace(/class="btn"/g, 'class="btn main"')}${r && !g.표 && !m.마감 && h.tab() === 'over' ? `<button data-b="over.calc" data-id="${esc(g.id)}">계산기</button>` : ''}</div>`;
    return { k: sig(s), V, html: s };
  }
  function big(g, r) {
    const b = board(r, g), pz = h.PZ(g);
    return `<div class="pn" role="dialog" aria-label="${esc(h.pubName(g))} 현황판 크게 보기"><div class="hd"><b>${h.pubHtml(g)}</b><button data-ovx="1">닫기</button></div><div class="vw"><div class="mv"><div class="s1">${h.logo(g)}</div><div class="s2"><div class="os-bd" data-osb="${esc(g.id)}" data-oh="${b.k}">${b.html}</div></div><div class="s3">${pz ? h.prize(g) : ''}</div></div></div>
      <div class="ft"><button data-ovs="1">현황판</button>${g.그림 ? '<button data-ovs="0">포스터</button>' : ''}${pz ? '<button data-ovs="2">시상</button>' : ''}${h.on('pub') ? `<button class="main" data-b="over.pub" data-id="${esc(g.펍[0])}">이 펍으로 ›</button>` : ''}</div></div>`;
  }

  const text = (el, V) => el.querySelectorAll('[data-os]').forEach(x => { const v = V[x.dataset.os], n = x.firstChild; if (v != null && n && n.data !== v) n.data = v; });
  function swap(el, fresh) {
    const a = el.contains(document.activeElement) ? document.activeElement.dataset.b : '', old = el.querySelectorAll('.plg');
    fresh.querySelectorAll('.plg').forEach((x, i) => { if (old[i]) x.replaceWith(old[i]); });
    el.replaceWith(fresh);
    if (a) { const b = fresh.querySelector(`[data-b="${a}"]`); if (b) b.focus({ preventScroll: true }); }
  }

  function tick(touch, busy) {
    document.querySelectorAll('.os-c[data-ovc]').forEach(el => {
      const x = h.pick(el.dataset.ovc); if (!x) return;
      const n = build(x.r, x.g, !!el.dataset.oslow); if (n.k === el.dataset.oh || busy || touch) return text(el, n.V);
      const t = document.createElement('template'); t.innerHTML = n.html; swap(el, t.content.firstElementChild);
    });
    const b = document.querySelector('.os-bd'), x = b && h.pick(b.dataset.osb); if (!x) return;
    const n = board(x.r, x.g); if (n.k === b.dataset.oh || touch) return text(b, n.V);
    const open = [...b.querySelectorAll('details[open]')].map(d => d.dataset.od); b.innerHTML = n.html; b.dataset.oh = n.k;
    open.forEach(k => { const d = b.querySelector(`[data-od="${k}"]`); if (d) d.open = true; });
  }

  const st = document.createElement('style'); st.textContent = `
  .os-c{min-width:0;padding:10px 12px;border-radius:18px;color:#fff;background:linear-gradient(135deg,#1868CB 0%,#0F4FAF 100%);box-shadow:0 10px 20px -12px rgba(21,101,192,.6);word-break:keep-all;overflow-wrap:anywhere}
  .os-c.end{background:linear-gradient(135deg,#566982 0%,#3E5069 100%);box-shadow:none}
  .os-c i,.os-c u,.os-c em,.os-w i,.os-w em,.os-t i,.os-p em{font-style:normal;text-decoration:none}
  .os-h{display:flex;align-items:flex-start;gap:8px;justify-content:space-between}
  .os-n{flex:1 1 0;min-width:0;min-height:44px;padding:0;margin:0;border:0;border-radius:8px;background:none;color:#fff;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;text-align:left;line-height:1.25}
  .os-c .plg,#ovp.os-on .hd .plg{vertical-align:middle;transform:translateY(-1px)}
  .os-n b{font-size:17px;font-weight:800}.os-n small{font-size:13px;font-weight:600;color:#E3EFFF;margin-top:1px}
  .os-r{flex:none;max-width:48%;min-height:40px;padding:4px 10px;border-radius:12px;background:rgba(8,28,54,.30);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.2}
  .os-r i{font-size:12px;font-weight:600;color:#E3EFFF}.os-r b{white-space:nowrap;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums}
  .os-r.soon{background:#40C4FF;color:#0C2240}.os-r.soon i{color:#0C2240;font-weight:700}
  .os-o{font-size:13px;font-weight:700;margin:3px 0 0;color:#fff}
  .os-z{position:relative;width:100%;min-height:76px;margin:2px 0 0;padding:2px 0;border:0;border-radius:10px;background:none;color:#fff;font:inherit;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:6px;text-align:left;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
  .os-go{display:table;margin:3px auto 0;padding:0 9px;white-space:nowrap;border:1px solid rgba(255,255,255,.55);border-radius:10px;font-size:12px;font-weight:700;line-height:1.45}
  .os-s{display:flex;flex-direction:column;gap:5px;min-width:0}.os-s.r{text-align:right}
  .os-k{display:block;min-width:0}.os-k i{display:block;font-size:12px;font-weight:600;line-height:1.25;color:#E3EFFF}.os-k b{display:block;white-space:nowrap;overflow-wrap:normal;font-size:18px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums}.os-k u{font-size:13px;font-weight:700;color:#E3EFFF}
  .os-m{display:block;text-align:center;min-width:0}.os-m i{display:block;font-size:15px;font-weight:800;line-height:1.2;letter-spacing:.02em}.os-m strong{display:block;font-size:46px;font-weight:800;line-height:1.08;letter-spacing:-1px;font-variant-numeric:tabular-nums;white-space:nowrap}.os-m small{display:block;font-size:12px;font-weight:600;line-height:1.3;color:#E3EFFF}
  .os-m.w strong{font-size:28px;letter-spacing:-.5px;line-height:1.2}.os-m.w.v strong{font-size:21px}
  .os-bl{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;border-top:1px solid rgba(255,255,255,.28);padding-top:5px;margin-top:3px;text-align:center}.os-bl .os-k b{font-size:17px;white-space:normal}
  .os-bl.b3{grid-template-columns:1.3fr 1.3fr 1fr;grid-auto-flow:row}.os-c .os-bl.b3 .os-k b{font-size:15px;white-space:normal}
  .os-w{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 10px;margin-top:5px;padding:3px 12px;border-radius:12px;background:#fff;color:#111;line-height:1.25;word-break:keep-all}
  .os-w b{font-size:19px;font-weight:800}.os-w b i{font-size:14px;font-weight:700}.os-w span{font-size:13px;font-weight:600;color:#44546A}.os-w em{font-size:18px;font-weight:800;color:#111;font-variant-numeric:tabular-nums}.os-w small{display:block;font-size:12px}
  .os-w b small{font-weight:600;color:#44546A}.os-o em{display:inline-block;margin-left:4px;padding:0 7px;border-radius:6px;background:#40C4FF;color:#0C2240;font-weight:800}
  .os-w.on,.os-w.on span,.os-w.on em{background:#C62828;color:#fff}.os-w.on b{font-size:27px;letter-spacing:-.5px}.os-w.on b i{font-size:16px}.os-w.on span{font-size:12px;text-align:right}.os-w.on em{display:block;font-size:22px;line-height:1.1}
  .os-w.z{background:rgba(8,28,54,.30)}.os-w.z,.os-w.z span,.os-w.z em{color:#fff}.os-w.z b{font-size:16px}.os-w.z em{font-size:16px}
  .os-q{margin-top:2px;font-size:12px;font-weight:600;line-height:1.35;color:#E3EFFF}
  .os-f{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:6px;margin-top:5px;font-size:12px;font-weight:600;line-height:1.35;color:#E3EFFF}.os-f>span{flex:1 1 15em;min-width:0}.os-nw{white-space:nowrap}
  .os-f em,.os-p em{display:inline-block;padding:0 6px;border-radius:6px;background:#40C4FF;color:#0C2240;font-weight:800}
  .os-a{flex:none;min-width:44px;min-height:44px;padding:0 13px;border:0;border-radius:12px;background:rgba(8,28,54,.30);color:#fff;font-family:inherit;font-size:14px;font-weight:700;line-height:1.2;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;white-space:nowrap}
  a.os-a{background:#fff;color:#1257BE}.os-c.end a.os-a{background:rgba(8,28,54,.30);color:#fff}
  .os-hide{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .os-c button:focus-visible,.os-c a:focus-visible{outline:3px solid #40C4FF;outline-offset:2px}
  #ovp.os-on{background:rgba(12,34,64,.72)}#ovp.os-on .pn{background:#F5F7FA;color:#111;border-radius:20px;overflow:hidden}
  #ovp.os-on .hd{align-self:stretch;width:auto;max-width:none;margin:0;background:#fff;border-bottom:1px solid #E3E9F1}#ovp.os-on .hd b{font-size:19px;min-width:0;overflow-wrap:anywhere;word-break:keep-all}#ovp.os-on .hd button,#ovp.os-on .ft button{background:#EDF3FA;color:#1F2D3D;border:0;border-radius:12px;font-weight:700}
  #ovp.os-on .ft{background:#fff;border-top:1px solid #E3E9F1;display:flex;flex-wrap:wrap}#ovp.os-on .ft button{flex:1 1 0}#ovp.os-on .ft .on{background:#DCEBFF;color:#1257BE}#ovp.os-on .ft .main{flex:1 1 100%;background:#1565C0;color:#fff}
  #ovp.os-on .s2{display:block;position:relative;z-index:1;box-shadow:0 0 0 2px #F5F7FA;background:#F5F7FA;padding:12px;overflow-y:auto;overscroll-behavior:contain}#ovp.os-on .s1{align-items:center;color:#44546A}#ovp.os-on .s3{background:#0C2240;color:#fff}
  .os-c.L{padding:14px}.os-c.L .os-n b{font-size:18px}.os-c.L .os-z{min-height:120px;margin-top:8px}.os-c.L .os-m strong{font-size:min(84px,14.5vw)}.os-c.L .os-m.w strong{font-size:min(44px,9vw)}.os-c.L .os-m i{font-size:18px}.os-c.L .os-bl{padding-top:10px;margin-top:8px}.os-c.L .os-k b{font-size:20px}
  .os-c.L .os-w{margin-top:10px}.os-c.L .os-m.w.v strong{font-size:min(32px,7.5vw)}
  .os-t{margin-top:10px;background:#fff;border:1px solid #E3E9F1;border-radius:16px;padding:2px 14px}.os-t>div{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid #E3E9F1}.os-t>div:first-child{border-top:0}.os-t i{flex:none;font-size:14px;font-weight:600;color:#44546A}.os-t b{min-width:0;text-align:right;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums}.os-t small{display:block;font-size:12.5px;font-weight:600;color:#44546A}.os-t:empty{display:none}
  .os-p{margin:10px 2px;font-size:13px;font-weight:600;line-height:1.5;color:#44546A;word-break:keep-all}
  .os-d{margin:8px 0;padding:0 14px;background:#fff;border:1px solid #E3E9F1;border-radius:16px;font-size:14px;line-height:1.6;word-break:keep-all}.os-d summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}.os-d[open]{padding-bottom:10px}.os-d div{display:flex;justify-content:space-between;gap:10px}
  .os-g{display:flex;flex-wrap:wrap;gap:8px}.os-g>*{flex:1 1 130px}.os-g button{background:#fff;color:#1F2D3D;font-weight:700}
  @media(min-width:700px){.os-c{padding:12px 16px}.os-c.L .os-m strong{font-size:84px}.os-c.L .os-m.w strong{font-size:44px}.os-c.L .os-m.w.v strong{font-size:32px}}
  @media(max-width:350px){.os-c{padding:10px}.os-n b{font-size:16px}.os-r{padding:4px 7px}.os-r b{font-size:15px}.os-m strong{font-size:38px}.os-m.w strong{font-size:22px}.os-m.w.v strong{font-size:18px}.os-c .os-bl.b3 .os-k b{font-size:14px}.os-k b,.os-bl .os-k b{font-size:15.5px}.os-k u{font-size:12px}.os-w{padding:3px 10px}.os-w b{font-size:18px}.os-a{padding:0 10px}.os-c.L{padding:12px 10px}.os-c.L .os-k b{font-size:15px}.os-w.on b{font-size:23px}.os-w.on em{font-size:20px}}
  @media(max-width:374px){.os-f>span{flex-basis:100%}.os-w.on span{text-align:left}.os-w.on em{display:inline;font-size:16px}}
  @media(max-width:310px){.os-w{gap:0 6px}.os-w.on b{font-size:20px}.os-w.on b i{font-size:14px}.os-w.on em{font-size:18px}}`;
  document.head.appendChild(st);
  return { card: (r, g, n) => build(r, g, n === 1 && !!g.표).html, big, tick };
};
