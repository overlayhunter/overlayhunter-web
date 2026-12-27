


(function () {
  "use strict";
  const OH = window.OH, { esc, md, DOW, dOf, byTime, won } = OH.h, B = OH.base;
  const FOOT = '※ 19세 이상';
  let newest = null, sel = null, hand = false, text = null, textOf = null, last = null, said = '';

  const struct = t => (t.구조 || []).filter(r => +r.부터 && +r.까지 && +r.분).map(r => `${r.부터}~${r.까지}레벨 ${r.분}분`).join(' · ');
  function make(t, p) {
    t = OH.h.shown(t);
    const L = [];
    L.push(`[${p.이름}] ${md(t.날짜)}(${DOW[dOf(t.날짜).getDay()]}) ${t.이름 || '대회'}`);
    const time = [t.시작 && '시작 ' + t.시작, t.레지마감 && '레지 마감 ' + OH.h.lvText(t.레지마감).replace(/(\d+레벨)\s*마감/g, '$1까지')].filter(Boolean).join(' · ');
    if (time) L.push('⏰ ' + time);
    if (t.보장) L.push('🏆 ' + t.보장);
    const chip = [+t.시작칩 ? '시작 칩 ' + won(t.시작칩) : '', +t.기준엔트리 ? '기준 엔트리 ' + (+t.기준엔트리) + '명' : ''].filter(Boolean).join(' · ');
    if (chip) L.push('🔹 ' + chip);
    const st = [struct(t), +t.휴식n && +t.휴식분 ? `휴식 ${+t.휴식n}레벨마다 ${+t.휴식분}분` : ''].filter(Boolean).join(' · ');
    if (st) L.push('⏱ ' + st);
    if (String(t.기타 || '').trim()) L.push('📝 ' + String(t.기타).trim());
    if (p.주소) L.push('📍 ' + p.주소 + (p.층 ? ' ' + p.층 : '') + (p.역 ? ` (${p.역[0]}에서 직선 ${p.역[1]}m)` : ''));
    L.push(FOOT);
    return L.join('\n');
  }
  const mineOf = me => B.all().filter(t => t.펍 === me && t.날짜 >= OH.TODAY).sort((a, b) => a.날짜.localeCompare(b.날짜) || byTime(a, b));
  function view(me) {
    const p = B.pubById[me], ts = mineOf(me);
    if (!ts.length) return '<div class="st dim" style="margin-top:10px">오늘부터 잡힌 대회가 없습니다. ‘대회 입력’에서 하나 넣으면 여기에 카톡방 글이 저절로 만들어집니다.</div>';

    const fr = ts.reduce((a, b) => String(b.넣은때 || '') > String(a.넣은때 || '') ? b : a, ts[0]);
    if (fr.넣은때 && newest !== fr.id + fr.넣은때) { newest = fr.id + fr.넣은때; if (OH.h.canGo(fr)) { sel = fr.id; hand = false; } }
    let t = ts.find(x => x.id === sel);

    if (!t || (!hand && !OH.h.canGo(t))) { t = ts.find(x => OH.h.canGo(x)) || ts[ts.length - 1]; sel = t.id; }
    const fresh = make(t, p);
    if (textOf !== t.id + '|' + fresh) { text = fresh; textOf = t.id + '|' + fresh; said = ''; }
    return `<div class="box" data-form="kakao"><b>카톡방에 올릴 글</b>
        <div class="note">대회 입력에 넣은 값으로 만든 글입니다. 고쳐 쓴 뒤 ‘복사’ → 카톡방에 직접 붙여 넣어 주세요(저절로 보내지 않습니다).</div>
        <label class="sub" style="display:block;margin-top:10px">어느 대회<select data-f="sel">${ts.map(x => `<option value="${esc(x.id)}" ${x.id === t.id ? 'selected' : ''}>${md(x.날짜)}(${DOW[dOf(x.날짜).getDay()]}) ${esc(x.시작 || '')} ${esc(x.이름 || '대회')}</option>`).join('')}</select></label>
        <textarea data-f="text" id="kk_text" rows="11" style="margin-top:10px;min-height:230px;font-size:15px;line-height:1.5">${esc(text)}</textarea>
        <div class="row" style="margin-top:10px"><button class="main" data-b="kakao.copy" id="kk_copy" style="flex:1">복사</button><button data-b="kakao.reset">처음 글로</button></div>
        <div class="note" id="kk_said">${esc(said)}</div></div>`;
  }
  function copy(s) {
    last = s;
    const old = () => { const e = document.getElementById('kk_text'); if (!e) return false; e.focus(); e.select(); try { return document.execCommand('copy'); } catch (er) { return false; } };
    const say = ok => { said = ok ? '복사됨 — 카톡방에 붙여 넣으세요.' : '복사가 막혔습니다 — 글을 길게 눌러 직접 복사해 주세요.'; const n = document.getElementById('kk_said'); if (n) n.textContent = said; const b = document.getElementById('kk_copy'); if (b && ok) b.textContent = '복사됨'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => say(true), () => say(old())); else say(old());
  }
  OH.reg('kakao', {
    ownerTabs: { id: 'kakao', label: '카톡 글', view },
    act(a) {
      if (a === 'copy') { const e = document.getElementById('kk_text'); copy(e ? e.value : text || ''); return false; }
      if (a === 'reset') { textOf = null; }
    },
    input(el) {
      if (el.dataset.f === 'text') { text = el.value; return; }
      if (el.dataset.f === 'sel') { sel = el.value; hand = true; textOf = null; return true; }
    },
    test: { make, FOOT, last: () => last, text: () => text },
  });
})();

/*개발>*/



(function () {
  "use strict";
  const OH = window.OH; if (!OH || !OH.DEV) return;
  const desk = () => OH.ON('desk') && OH.BLOCKS.desk, K = OH.BLOCKS.kakao; if (!K) return;
  const ua = () => navigator.userAgent;
  const phone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(ua()) || /Macintosh/.test(ua()) && navigator.maxTouchPoints > 1;
  const inApp = () => /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|\bLine\/|DaumApps|; wv\)/i.test(ua());
  const label = () => phone() ? '내 방에 보내기' : '그림 복사';
  const two = n => String(n).padStart(2, '0'), hm = () => { const d = new Date(); return two(d.getHours()) + ':' + two(d.getMinutes()); };

  function draw(t) {
    const url = desk().png(t); if (!/^data:image\/png;base64,.{2000}/.test(url)) return null;
    const b = atob(url.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return { url, file: new File([u], `현황판_${hm().replace(':', '')}.png`, { type: 'image/png' }) };
  }

  function posted(t) { const w = OH.pipe('deskFresh', null, t); if (w) w.then(() => mark(t)); else mark(t); }
  function mark(t) {
    const d = desk(), now = Date.now(), r = d.pack(t), p = Object.assign({}, d.test.st(t.id).posted, { last: now });
    d.test.dues(t).forEach(x => { p[x.id] = now; });
    d.take(t, Object.assign(r, { posted: p, at: now })); OH.pipe('deskSaved', null, t.id);
  }
  const save = f => { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const shut = () => { const e = document.getElementById('kk_send'); if (e) e.remove(); };
  function help(t, g, why) {
    shut(); const e = document.createElement('div'), kakao = /KAKAOTALK/i.test(ua()), android = /Android/i.test(ua());
    e.id = 'kk_send'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', '그림 보내기');
    e.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:999;background:rgba(0,0,0,.82);overflow:auto;padding:16px';

    const open = phone() && inApp() && (kakao || android), br = android ? '크롬' : '사파리', again = phone() && !inApp() && !!navigator.share, big = 'style="width:100%;min-height:52px;margin-top:8px"';
    e.innerHTML = `<div class="box" style="max-width:460px;margin:0 auto"><b class="dk-t">${why}</b>
      <p>${phone() ? '‘그림 저장’을 누른 뒤, 카톡방에서 사진으로 골라 보내 주세요. 저장이 안 되면 아래 그림을 길게 눌러 저장하세요.' : '‘그림 저장’을 누른 뒤, 저장한 그림을 카톡방에 끌어다 놓아 주세요.'}</p>
      ${again ? `<button type="button" class="main" data-kk="again" ${big}>한 번 더 보내기</button>` : ''}
      <button type="button" class="${again ? '' : 'main'}" data-kk="save" ${big}>그림 저장</button>
      ${open ? `<button type="button" data-kk="chrome" ${big}>${br}로 열기</button><p class="note">${br}에서 열면 바로 보낼 수 있습니다. ${br}에서는 매장 링크를 한 번 더 눌러 주세요.</p>` : phone() && inApp() ? '<p class="note">오른쪽 위나 아래의 메뉴에서 ‘브라우저로 열기’를 누르면 바로 보낼 수 있습니다.</p>' : ''}
      <img src="${g.url}" alt="지금 현황판 그림" style="width:100%;height:auto;margin-top:8px">
      <button type="button" data-kk="shut" ${big}>닫기</button></div>`;
    e.addEventListener('click', ev => {
      const b = ev.target.closest('[data-kk]'); if (!b) return; const k = b.dataset.kk;
      if (k === 'shut') shut();
      else if (k === 'again') { shut(); send(t); }
      else if (k === 'save') { save(g.file); posted(t); b.textContent = '저장했습니다 · 한 번 더 저장'; }
      else if (k === 'chrome') location.href = kakao ? 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href) : 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;end';
    });
    document.body.appendChild(e);
  }
  let sharing = false;
  function send(t) {
    if (sharing) return;
    const d = desk(), g = draw(t); if (!g) { d.say('그림을 만들지 못했습니다. 한 번 더 눌러 주세요.'); return; }
    if (phone()) {
      let can = false; try { can = !inApp() && !!navigator.share && !!navigator.canShare && navigator.canShare({ files: [g.file] }); } catch (e) { }
      if (!can) return help(t, g, '이 화면에서는 바로 보낼 수 없습니다');
      sharing = true; setTimeout(() => { sharing = false; }, 3000);
      navigator.share({ files: [g.file] }).finally(() => { sharing = false; }).then(() => { posted(t); d.say(`${hm()}에 넘겼습니다.`); }, e => { if (e && e.name === 'AbortError') d.say('올리지 않고 닫으셨습니다.'); else help(t, g, '바로 보내지 못했습니다'); });
      return;
    }
    const no = () => help(t, g, '그림을 복사하지 못했습니다');
    if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) return no();
    navigator.clipboard.write([new ClipboardItem({ 'image/png': g.file })]).then(() => { posted(t); d.say(`${hm()} 그림을 복사했습니다. 카톡방 입력칸에${phone() ? '서 길게 눌러 붙여넣고' : '서 Ctrl+V 를 누르고'} 보내 주세요.`); }, no);
  }


  function dress() {
    const root = document.getElementById('dk'); if (!root || !OH.ON('kakao')) return;
    const t = desk() && desk().pickNow(); if (!t || OH.pipe('deskOn', false, t.펍)) return;
    const put = (e, v) => { if (e && e.textContent !== v) e.textContent = v; };
    root.querySelectorAll('[data-b="desk.share"]').forEach(b => {
      put(b, label()); const box = b.closest('.box'); if (!box) return;
      const h = box.querySelector('.dk-t'), p = box.querySelector('p:not(.dk-ok)');
      if (box.querySelector('canvas')) { put(h, '보낼 그림'); box.querySelectorAll('.dk-pre,.row.dk-2').forEach(x => { x.hidden = true; x.style.display = 'none'; }); return; }
      if (h && h.textContent === '우리 방에 올리기') put(h, '우리 방에 보내기');
      put(p, phone() ? '누르면 지금 현황판 그림 한 장이 만들어집니다. 카톡을 고르고 우리 매장 방만 고르시면 됩니다.' : '누르면 지금 현황판 그림이 복사됩니다. 카톡방 입력칸에서 Ctrl+V 를 누르고 보내 주세요.');
    });
  }
  window.addEventListener('load', () => { new MutationObserver(dress).observe(document.body, { childList: true, subtree: true }); dress(); });


  K.pipes = Object.assign(K.pipes || {}, { deskShare: (v, t) => {
    if (v || !desk()) return v;
    const wait = OH.pipe('deskFresh', null, t);
    if (wait) { desk().say('지금 숫자를 확인하는 중입니다.'); wait.then(() => send(t)); } else send(t);
    return true;
  } });
})();
/*<개발*/
