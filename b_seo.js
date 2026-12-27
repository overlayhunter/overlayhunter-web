





(function () {
  "use strict";
  const OH = window.OH, { esc } = OH.h, P = window.OH_PAGES || null;
  const q = k => { const m = new RegExp('[?&]' + k + '=([^&#]+)').exec(location.search); try { return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; } };
  const page = (kind, id) => (P && P[kind] && typeof P[kind][id] === 'string') ? P.폴더 + '/' + P[kind][id] : null;
  const link = (u, t) => `<a href="${esc(encodeURI(u))}" style="color:var(--dim);display:inline-block;padding:12px 0">${t} ›</a>`;
  const link2 = (u, t) => `<a href="${esc(u)}" style="color:var(--dim);display:inline-block;padding:12px 0">${t} ›</a>`;

  let ev = null, to = '', gone = '';
  const home = () => { const c = document.querySelector('link[rel=canonical]'); return c && c.href || location.origin + location.pathname; };
  const evUrl = t => home() + '?pub=' + encodeURIComponent((OH.base.pubById[t.펍] || {}).코드 || t.펍) + '&ev=' + encodeURIComponent(t.id);

  function mapUrl(t, p) {
    const at = t.장소 || p.주소, k = x => 'https://map.kakao.com/link/search/' + encodeURIComponent(x);
    if (t.장소미정) return '';
    const u = t.장소 ? k(t.장소) : p.좌표 && !p.해외 ? `https://map.kakao.com/link/to/${encodeURIComponent(p.이름)},${p.좌표[0]},${p.좌표[1]}` : !at ? '' : p.해외 ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(at) : k(at);
    return u ? '길찾기 ' + u : '';
  }
  function evText(t) {
    const H = OH.h, p = OH.base.pubById[t.펍];
    return [p.이름 + ' · ' + (H.shown(t).이름 || '대회'), `${H.md(t.날짜)}(${H.DOW[H.dOf(t.날짜).getDay()]}) ${t.시작 ? t.시작 + ' 시작' : '시작 시간 미정'}`, t.보장 ? H.gtdText(t) : '', evUrl(t), mapUrl(t, p)].filter(Boolean).join('\n');
  }

  function hostText(d) {
    const H = OH.h, fr = OH.D.앞포스터 || [];
    let x = d.p != null ? fr[+d.p] : null, day = d.d;
    if (!x) {
      const h = (OH.D.대회사일정 || []).find(h => h.이름 === d.h); if (!h) return '';
      const name = String(h.이름).toUpperCase(), 것 = fr.filter(f => { const b = String(f.이름).toUpperCase(); return b === name || b.startsWith(name + ' ') || name === 'APS · CENTER-P' && b.startsWith('CENTER-P ') || f.한장 && f.대회사 === h.이름; }),

        f = 것.find(f => /총/.test(f.글 || '') && (!f.한장 || (h.일정 || []).every(r => r.한장 === f.한장) || f.시작 !== f.끝 && f.시작 === h.기간.시작 && f.끝 === h.기간.끝 && !것.some(y => y !== f && y.시작 === f.시작 && y.끝 === f.끝)));
      x = { 이름: h.이름, 시작: h.기간.시작, 끝: h.기간.끝, 곳: h.장소 || h.장소말, 글: f && f.글 };
    }
    if (!day) day = x.시작 > OH.TODAY ? x.시작 : OH.TODAY;
    const dd = v => `${H.md(v)}(${H.DOW[H.dOf(v).getDay()]})`;
    return [x.이름, x.시작 === x.끝 ? dd(x.시작) : dd(x.시작) + ' ~ ' + dd(x.끝), x.곳 || '', x.글 || '', home() + '?tab=cal&day=' + day].filter(Boolean).join('\n');
  }
  function send(t, el) { share(evText(t), el); }
  function share(s, el) {
    const say = x => { if (el) el.textContent = x; }, old = () => { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); say(ok ? '복사됨 · 붙여 넣기' : '복사가 막혔습니다'); };
    if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text: s }).catch(e => { if (e && e.name !== 'AbortError') old(); });
    else if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => say('복사됨 · 붙여 넣기'), old);
    else old();
  }
  function open() {
    const pub = q('pub'), tab = q('tab');
    if (tab && /^[a-z]+$/.test(tab)) OH.S.tab = tab;
    const day = q('day');
    if (day && /^\d{4}-\d\d-\d\d$/.test(day)) { OH.S.tab = 'cal'; OH.S.cal = 'week'; OH.S.day = OH.S.calAt = day; to = day; }
    if (OH.S.tab === 'cal' && q('cal') === 'month') OH.S.cal = 'month';
    const rg = q('region'); if (rg && OH.base.pubs.some(p => p.지역 === rg)) { OH.S.tab = 'pubs'; OH.S.region = rg; }
    const fd = (q('find') || '').trim(); if (fd && fd.length <= 20) { OH.S.tab = 'pubs'; OH.S.q = fd; }
    const hit = pub && (OH.base.pubById[pub] ? pub : (OH.D.펍.find(p => p.코드 === pub) || {}).id);
    const t = q('ev') && OH.base.tourById(q('ev'));
    const soon = t && t.날짜 >= OH.h.addDay(OH.TODAY, -1);
    if (soon && OH.BLOCKS.month && OH.ON('month')) { ev = t; return; }
    if (soon && window.OHOFF && OHOFF('month')) { if (!day) OH.S.tab = 'today'; return; }
    if (hit) { OH.S.tab = tab === 'today' ? 'today' : 'pubs'; OH.S.pub = hit; if (q('ev')) gone = hit; }
  }
  OH.reg('seo', {
    after() {
      if (gone && OH.S.pub !== gone) gone = '';
      if (to && !ev) { const d = to; to = ''; const M = OH.BLOCKS.month; if (M && M.goDay && OH.ON('month')) setTimeout(() => { if (OH.S.tab === 'cal' && !OH.S.pub) { M.goDay(d); OH.render(); } }, 0); }
      if (!ev) return; const t = ev, M = OH.BLOCKS.month; ev = null; to = '';
      setTimeout(() => { if (t.날짜 !== OH.TODAY) { M.act('go', { d: t.날짜 }); OH.render(); } setTimeout(() => M.act('show', { id: t.id }, null), 60); }, 0);
    },
    act(a, d, el) { if (a === 'send') { const t = OH.base.tourById(d.id); if (t) send(t, el); } else if (a === 'host') { const s = hostText(d); if (s) share(s, el); } return false; },
    slots: {
      pubTop: p => gone === p.id ? '<div class="st hot" role="status" style="margin:8px 0">받으신 대회는 이미 끝났거나 일정이 바뀌었습니다. 대신 이 매장 화면을 열었습니다.</div>' : '',
      popEnd: t => `<button data-b="seo.send" data-id="${esc(t.id)}">친구에게 보내기</button>`,
      pubDetail(p) { const u = page('펍', p.id), r = page('지역', p.지역); const c = page('매장달력', p.id);
        return u || c ? `<div class="note" style="margin-top:10px">${u ? link(u, '이 펍 소개 글 보기') : ''}${r ? ' · ' + link(r, '이 지역 일정·달력 구독') : ''}${c && /^https?:$/.test(location.protocol) ? ' · ' + link2(new URL(encodeURI(c), location.href).href.replace(/^https?:/, 'webcal:'), '이 매장 달력 구독') : ''}${c ? ' · ' + link(c, '매장 달력 파일 받기') : ''}</div>` : ''; },
      pubListFoot() { return P ? `<div class="note" style="margin-top:14px">${link(P.폴더 + '/index.html', '글로 정리한 펍·대회 보기')} · ${link(P.폴더 + '/총정리.html', '이달 큰 대회')} · ${link(P.폴더 + '/안내/족보.html', '족보 순서')}</div>` : ''; },
    },
    test: { page, q, evText, evUrl, hostText, has: () => !!P },
  });
  open();
})();
