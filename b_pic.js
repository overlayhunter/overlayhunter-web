

(function () {
  "use strict";
  const OH = window.OH, H = OH.h, B = OH.base, { esc, md, DOW, dOf } = H;
  const W = 1080, MAXH = 3000, HEAD = 210, FOOT = 140, PAD = 44, TIMEW = 170, X = PAD + TIMEW + 16, TEXTW = W - X - PAD;
  let date = '', region = '', msg = '', pages = [], made = '', copyText = '';
  const day = d => md(d) + '(' + DOW[dOf(d).getDay()] + ')';

  const withFilter = (r, fn) => { const S = OH.S, o = [S.fr, S.ft, S.fw]; S.fr = r; S.ft = S.fw = ''; try { return fn(); } finally { [S.fr, S.ft, S.fw] = o; } };
  function regions(d, keep) {
    const box = document.createElement('div');
    box.innerHTML = withFilter(keep, () => H.filterBar(B.toursOf(null, d)));
    return [...box.querySelectorAll('select[data-flt="fr"] option')].filter(o => o.value)
      .map(o => ({ v: o.value, l: o.textContent.replace(/ \d+$/, '').replace(/ 전체$/, '') }));
  }
  const closeText = t => {
    const s = H.endText(t, true).replace(/^레지 마감 /, '').replace(/ 마감됨$|까지 참가$/, '').replace(/쯤 마감\s*예상$/, '쯤 예상');

    return H.closeMin(t) >= 1440 && H.startMin(t) < 1440 && !s.startsWith('다음 날') ? '다음 날 ' + s : s;
  };
  const gtd = t => { if (!t.보장) return ''; const s = H.gtdText(t), u = H.gtdUnit(t); return u && u !== '참가권' && !s.includes(u) ? `${s} (${u})` : s; };
  function rows(d, r) {
    const ts = withFilter(r, () => B.toursOf(null, d).filter(H.fOk)), names = new Map(regions(d, r).map(x => [x.v, x.l]));
    return H.inOrder(ts, true).map(t => {
      const p = B.pubById[t.펍];
      return { id: String(t.id), time: String(t.시작 || ''), shop: p.이름, area: !r || r === '서울' ? (a => p.이름.includes(a) ? '' : a)(names.get(p.지역) || '') : '', name: String(t.이름 || '대회'),
        who: t.자격 ? '참가 자격 ' + t.자격 : '', fee: H.feeOf(t), gtd: gtd(t), close: closeText(t), place: t.장소미정 ? '장소 추후공지' : t.장소 ? '장소 ' + t.장소 : '' };
    });
  }
  const regionName = () => region ? (regions(date, region).find(x => x.v === region) || { l: region }).l : '';
  const title = () => `${day(date)} ${regionName() ? regionName() + ' ' : ''}홀덤 대회`;
  const stamp = () => { const m = String(OH.D.만든때 || ''); return m.length >= 16 ? md(m.slice(0, 10)) + ' ' + m.slice(11, 16) : md(OH.D.기준); };


  const font = (px, bold) => `${bold ? 800 : 500} ${px}px ${getComputedStyle(document.body).fontFamily || 'sans-serif'}`;

  function wrap(g, text, f, max) {
    g.font = f; const out = []; let line = '';
    for (const word of String(text).split(/\s+/).filter(Boolean)) {
      const next = line ? line + ' ' + word : word;
      if (g.measureText(next).width <= max) { line = next; continue; }
      if (line) out.push(line);
      line = '';
      for (const ch of Array.from(word)) { if (line && g.measureText(line + ch).width > max) { out.push(line); line = ''; } line += ch; }
    }
    if (line) out.push(line);
    return out;
  }
  function measure(g, r) {
    const L = [], add = (text, px, bold, color) => { if (text) wrap(g, text, font(px, bold), TEXTW).forEach(s => L.push({ s, px, bold, color, h: Math.round(px * 1.32) })); };
    add(r.shop + (r.area ? ' · ' + r.area : ''), 42, true, '#0C2240');
    add(r.name, 36, false, '#0C2240');
    add(r.who, 32, true, '#0C2240');
    add([r.gtd, r.close && '마감 ' + r.close].filter(Boolean).join(' · '), 34, false, '#0C2240');
    add(r.place, 30, false, '#3D4E66');
    const time = wrap(g, r.time, font(46, true), TIMEW);
    return { L, time, h: 36 + Math.max(L.reduce((n, x) => n + x.h, 0), time.length * 60) };
  }
  function draw(list) {
    const probe = document.createElement('canvas').getContext('2d'), groups = [[]];
    let used = 0;
    for (const r of list) {
      const m = measure(probe, r);
      if (used && used + m.h > MAXH - HEAD - FOOT) { groups.push([]); used = 0; }
      groups[groups.length - 1].push(m); used += m.h;
    }
    const head = title();
    return groups.map((grp, i) => {
      const c = document.createElement('canvas'); c.width = W; c.height = HEAD + grp.reduce((n, m) => n + m.h, 0) + FOOT;
      const g = c.getContext('2d'); g.textBaseline = 'top';
      const put = (s, x, y, px, bold, color) => { g.font = font(px, bold); g.fillStyle = color; g.fillText(s, x, y); };
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, c.height);
      g.fillStyle = '#1E88E5'; g.fillRect(0, 0, W, HEAD - 20);
      let px = 64; do g.font = font(px, true); while (g.measureText(head).width > W - PAD * 2 && --px > 30);
      put(head, PAD, 38, px, true, '#0C2240');
      put(`매장 대회 ${list.length}개 · 시작 시각 순`, PAD, 126, 32, false, '#0C2240');
      if (groups.length > 1) { const n = `${i + 1}/${groups.length}`; g.font = font(40, true); put(n, W - PAD - g.measureText(n).width, 122, 40, true, '#0C2240'); }
      let y = HEAD;
      grp.forEach(m => {
        m.time.forEach((s, k) => put(s, PAD, y + k * 60, 46, true, '#0C2240'));
        let ly = y; m.L.forEach(x => { put(x.s, X, ly, x.px, x.bold, x.color); ly += x.h; });
        y += m.h; g.fillStyle = '#D5DEEA'; g.fillRect(PAD, y - 20, W - PAD * 2, 2);
      });
      put(`overlayhunter.kr · 자료 시각 ${stamp()}`, PAD, y + 20, 32, true, '#0C2240');
      put('가기 전에 매장에 확인해 주세요', PAD, y + 70, 28, false, '#3D4E66');
      return c.toDataURL('image/png');
    });
  }
  const asText = list => [`${title()} (${list.length}개)`, ''].concat(list.map(r => [`${r.time ? r.time + ' ' : ''}${r.shop}${r.area ? ' (' + r.area + ')' : ''}`, r.name, r.who,
    r.gtd, r.close && '마감 ' + r.close, r.place].filter(Boolean).join(' · ')), '', `overlayhunter.kr · 자료 시각 ${stamp()}`, '가기 전에 매장에 확인해 주세요').join('\n');

  const fileName = i => `홀덤대회_${date.slice(5)}${regionName() ? '_' + regionName().replace(/[^가-힣A-Za-z0-9]+/g, '') : ''}${pages.length > 1 ? '_' + (i + 1) : ''}.png`;
  const files = () => pages.map((u, i) => { const bin = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); return new File([a], fileName(i), { type: 'image/png' }); });
  const canShare = () => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.png', { type: 'image/png' })] })); } catch (e) { return false; } };

  function view() {
    if (!date || date < OH.TODAY) date = OH.TODAY;
    const dates = [...new Set([OH.TODAY, date].concat(B.all().map(t => t.날짜).filter(d => d >= OH.TODAY)))].sort().slice(0, 40);
    if (!dates.includes(date)) dates.push(date);
    const regs = regions(date, region);
    if (region && !regs.some(x => x.v === region)) region = '';
    const list = rows(date, region), key = JSON.stringify([date, region, stamp(), list]);
    if (key !== made) { pages = list.length ? draw(list) : []; copyText = list.length ? asText(list) : ''; made = key; msg = ''; }
    const opt = (v, l, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`;
    return `<div class="tpic"><h1>대회 표 그림</h1><div class="form" data-form="pic"><label>날짜<select data-f="date">${dates.map(d => opt(d, day(d) + (d === OH.TODAY ? ' 오늘' : ''), date)).join('')}</select></label>
      <label>지역<select data-f="region">${opt('', '전체', region)}${regs.map(x => opt(x.v, x.l, region)).join('')}</select></label></div>
      <div class="note">고른 날·지역의 매장 대회를 모두 담습니다(${OH.h.shopMoney() ? '시간·참가비' : '다른'} 거르기는 빼고).</div>
      ${pages.length ? `<div class="tpic-row">${canShare() ? '<button class="main" data-b="pic.send">보내기</button>' : ''}<button data-b="pic.copy">글로 복사</button></div>
      <div class="sub" role="status">${esc(msg)}</div>${msg.startsWith('복사하지') ? `<textarea class="tpic-text" readonly aria-label="복사할 글">${esc(copyText)}</textarea>` : ''}
      <div class="note">그림마다 바로 아래에 ‘그림 저장’이 있습니다. 그림을 길게 눌러도 저장됩니다.</div>
      ${pages.map((u, i) => `<img src="${u}" alt="${esc(title())} 표 그림 ${i + 1}/${pages.length}"><a class="btn tpic-save" download="${esc(fileName(i))}" href="${u}">그림 저장${pages.length > 1 ? ` (${i + 1}/${pages.length})` : ''}</a>`).join('')}`
        : '<div class="st dim">올라온 매장 대회가 없습니다</div>'}</div>`;
  }
  function copy() {
    const say = x => { msg = x; OH.render(); }, ok = () => say('복사했습니다. 붙여 넣으시면 됩니다.'), no = () => say('복사하지 못했습니다. 아래 글을 길게 눌러 복사해 주세요.');
    const old = () => { const a = document.createElement('textarea'); a.value = copyText; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); let done = false; try { done = document.execCommand('copy'); } catch (e) { } a.remove(); done ? ok() : no(); };
    try { navigator.clipboard.writeText(copyText).then(ok, old); } catch (e) { old(); }
  }
  const openBtn = (d, text) => `<button type="button" class="tpic-open" data-b="pic.open" data-d="${esc(d)}">${text}</button>`;

  const css = document.createElement('style');
  css.textContent = `.tpic{max-width:720px;margin:0 auto}.tpic select{width:100%;min-height:48px}.tpic img{display:block;width:100%;height:auto;margin-top:12px;border:1px solid var(--line);-webkit-touch-callout:default}
.tpic-row{display:flex;gap:8px;margin-top:10px}.tpic-row button{flex:1;min-height:48px}.tpic .tpic-save{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:8px;font-weight:800}
.tpic-text{width:100%;min-height:180px;margin-top:8px}#list .tpic-open{display:block;width:100%;min-height:48px;margin:10px 0;font-weight:800}`;
  document.head.appendChild(css);

  OH.reg('pic', {
    tab: { id: 'pic', label: '대회 표 그림', view, solo: true },
    slots: { todayEnd: () => openBtn(OH.TODAY, '오늘 대회 표 그림 ›'), calEnd: () => openBtn(OH.S.day >= OH.TODAY ? OH.S.day : OH.TODAY, '대회 표 그림 만들기 ›') },
    act(a, d) {
      if (a === 'open') { date = d.d; region = OH.S.fr || ''; msg = ''; made = ''; OH.S.tab = 'pic'; OH.S.pub = null; setTimeout(() => { const l = document.getElementById('list'); if (l) l.scrollTop = 0; scrollTo(0, 0); }, 0); return; }
      if (a === 'copy') { copy(); return false; }
      if (a === 'send') {
        const fail = e => { if (e && e.name === 'AbortError') return; msg = '보내지 못했습니다. 그림을 저장해 보내 주세요.'; OH.render(); };
        try { navigator.share({ files: files() }).catch(fail); } catch (e) { fail(e); }
        return false;
      }
    },
    input(el, e) {
      if (e.type !== 'change') return;
      if (el.dataset.f === 'date') date = el.value; else if (el.dataset.f === 'region') region = el.value; else return;
      return true;
    },
    snap: () => ({ date, region }),
    restore: x => { if (x && typeof x.date === 'string') { date = x.date; region = typeof x.region === 'string' ? x.region : ''; } },
    test: { rows, pages: () => pages, text: () => copyText, title },
  });
})();
