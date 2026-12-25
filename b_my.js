



(function () {
  "use strict";
  const OH = window.OH, esc = OH.h.esc;
  const ORD = ['찜', '가계부', '이용권', '핸드첩', '퀴즈', '딜'], at = k => (ORD.indexOf(k.key) + 1) || 99;
  const parts = () => OH.list('keep').sort((a, b) => at(a) - at(b)), total = () => parts().reduce((a, k) => a + k.count(), 0);
  const has = k => k.count() > 0 || !!(k.has && k.has());
  let pend = null;
  const ETC = ['거르기', '알림_설정', '처음카드_그만', 'adreq_draft', 'shop_고름'];
  const inApp = /KAKAOTALK|NAVER\(|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);
  const file = () => new File([pack()], '오사방_내기록_' + OH.TODAY + '.txt', { type: 'text/plain' });
  let msg = '', ask = false;
  try { msg = sessionStorage.getItem('oh_my_msg') || ''; sessionStorage.removeItem('oh_my_msg'); } catch (e) { }

  function pack() { const o = { 오사방기록: 1, 날짜: OH.TODAY }; parts().forEach(k => { if (has(k)) o[k.key] = k.give(); }); return JSON.stringify(o, null, 1); }
  const canSend = () => { try { return matchMedia('(pointer:coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [file()] }); } catch (e) { return false; } };
  const marked = () => parts().forEach(k => k.saved && k.saved());
  function read(o) {
    if (typeof o === 'string') { try { o = JSON.parse(o.replace(/^\uFEFF/, '')); } catch (e) { return null; } }
    if (!o || typeof o !== 'object') return null;
    return o.오사방기록 === 1 ? o : o.가계부 === 1 && Array.isArray(o.recs) ? { 오사방기록: 1, 가계부: o } : o.핸드첩 === 1 && Array.isArray(o.recs) ? { 오사방기록: 1, 핸드첩: o } : null;
  }

  function count(k, v) {
    if (k.peek) return k.peek(v);
    if (Array.isArray(v)) { const old = k.give(); return new Set(v.filter(x => typeof x === 'string' && x && !old.includes(x))).size; }
    return v && typeof v === 'object' && !k.count() ? 1 : 0;
  }
  function offer(text) {
    const all = read(text); if (!all) return false;
    const got = [], old = [];
    parts().forEach(k => { if (all[k.key] == null) return; const n = count(k, all[k.key]), x = k.extra && k.extra(all[k.key]); if (n) got.push(`${k.label} ${n}${k.unit}`); if (x) got.push(x); if (k.count()) old.push(`${k.label} ${k.count()}${k.unit}`); });
    pend = got.length ? { all, got: got.join(' · '), old: old.join(' · ') } : null;
    msg = pend ? '' : '새로 가져올 것이 없습니다. 이미 다 들어 있습니다.';
    return true;
  }

  function take(o) {
    const all = read(o);
    if (!all) return '';
    const got = [], bad = [];
    parts().forEach(k => { if (all[k.key] == null) return; const x = k.extra && k.extra(all[k.key]), n = k.take(all[k.key]); if (n < 0) bad.push(k.label); else { if (n) got.push(`${k.label} ${n}${k.unit}`); if (x) got.push(x); } });
    return (bad.length ? `⚠ 저장하지 못한 것이 있습니다(${bad.join(' · ')}). 이 기기의 저장 공간을 확인해 주세요. ` : '') + (got.length ? `가져왔습니다: ${got.join(' · ')}. 원래 있던 것은 그대로입니다.` : bad.length ? '' : '새로 가져올 것이 없습니다. 이미 다 들어 있습니다.');
  }
  const NOFILE = '오사방에서 보관한 파일이 아닙니다. 지금 기록은 그대로입니다.';

  function view() {
    const ps = parts(), n = ps.some(has), send = n && canSend(), notes = ps.map(k => k.note && k.note()).filter(Boolean);
    return `<h1>내 정보</h1><div class="sub">가입하지 않아도 됩니다. 적으신 것은 이 기기에만 있고, 다른 사람은 볼 수 없습니다.</div>
      ${msg ? `<div class="band soft" role="status" id="my_msg">${esc(msg)}</div>` : ''}
      <div class="box my-list">${ps.filter(k => k.key !== '딜' || k.count()).map(k => `<button data-b="my.to" data-id="${k.tab}"><span>${k.label}</span><b>${!k.count() && has(k) ? '설정만 있음' : k.count() + k.unit}</b></button>`).join('')}</div>
      <h2>잃어버리지 않게 보관하기</h2>${notes.map(x => `<div class="band soft" id="my_note">${x}</div>`).join('')}
      ${inApp && n ? '<div class="band soft">다른 앱 안에서 열린 화면이라 파일이 안 받아질 수 있습니다. 받은 파일이 정말 있는지 꼭 확인해 주세요.</div>' : ''}
      ${n ? `<div class="my-btns">${send ? '<button class="main" data-b="my.send">카톡·메일로 보내 두기</button><button data-b="my.save">이 기기에 파일로 받기</button>' : '<button class="main" data-b="my.save">한 파일로 모두 보관</button>'}</div>
        <div class="note">${send ? "보낼 곳은 카톡 '나와의 채팅'이나 내 메일이 좋습니다." : "받은 파일은 카톡 '나와의 채팅'이나 내 메일로 보내 두면 안전합니다."}</div>` : '<div class="st dim">아직 적어 둔 것이 없습니다. 펍을 즐겨찾기하거나 대회를 적으면 여기 모입니다.</div>'}
      <h2>폰을 바꾸실 때</h2>
      <div class="box hp"><ol><li>옛 폰에서 위의 보관 단추를 누릅니다.</li><li>그 파일을 카톡 '나와의 채팅'이나 메일로 보냅니다.</li><li>새 폰에서 이 화면을 열고 아래 단추를 눌러 그 파일을 고릅니다.</li></ol></div>
      ${pend ? `<div class="band soft" role="alert" id="my_pend"><b>가져올 것: ${esc(pend.got)}</b>${pend.old ? `<br>지금 있는 것(${esc(pend.old)})은 그대로 두고 더합니다.` : ''}<div class="row" style="margin-top:8px"><button class="main" data-b="my.yes">가져오기</button><button data-b="my.nope">그만두기</button></div></div>` : ''}
      <div class="my-btns"><button id="my_go" data-b="my.pick">다른 폰 기록 가져오기</button></div>
      <div data-form="my" hidden><input type="file" id="my_file" accept=".txt,.json,application/json,text/plain" data-f="file"></div>
      <div class="note">가져와도 지금 있는 기록은 지워지지 않습니다. 같은 기록은 한 번만 들어갑니다.</div>
      ${n ? `<h2>지우기</h2>${ask ? `<div class="band" role="alert" id="my_ask"><b>이 기기의 내 기록을 모두 지울까요?</b><br>지우면 되돌릴 수 없습니다. 먼저 보관해 두시는 것이 좋습니다.
        <div class="row" style="margin-top:10px"><button data-b="my.save">먼저 파일로 보관</button><button data-b="my.wipe" data-yes="1">모두 지우기</button><button data-b="my.no">그만두기</button></div></div>`
        : '<button class="sm" data-b="my.wipe">이 기기의 내 기록 모두 지우기</button>'}` : ''}`;
  }
  const top = () => setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; scrollTo(0, 0); }, 0);
  const seek = id => setTimeout(() => { const e = document.getElementById(id); if (e) e.scrollIntoView({ block: 'center' }); }, 0);
  function act(a, d) {
    if (a === 'pick') { document.getElementById('my_file').click(); return false; }
    if (a === 'yes') { if (!pend) return; msg = take(pend.all); pend = null; top(); return; }
    if (a === 'nope') { pend = null; return; }
    if (a === 'to') { pend = null; msg = ''; OH.S.tab = d.id; OH.S.pub = null; top(); return; }
    if (a === 'go') { msg = ''; ask = false; OH.S.tab = 'my'; OH.S.pub = null; if (d.at === 'pick') seek('my_go'); else top(); return; }
    if (a === 'send') {
      navigator.share({ files: [file()] }).then(() => { marked(); msg = '보냈습니다. 받은 곳에 파일이 있는지 한 번 확인해 주세요.'; OH.render(); top(); }, e => { if (e && e.name === 'AbortError') return; msg = "보내지 못했습니다. '이 기기에 파일로 받기'를 눌러 주세요."; OH.render(); top(); });
      return false;
    }
    if (a === 'save') {
      const f = file(), u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
      if (/KAKAOTALK/i.test(navigator.userAgent)) { msg = `카톡 안에서는 파일이 저장되지 않을 수 있습니다. 이 기기의 '다운로드'에 '${f.name}'이 없으면 저장이 안 된 것입니다.`; }
      else marked(), msg = `보관 파일을 만들었습니다. 이 기기의 '다운로드'에서 '${f.name}'을 찾아 카톡 '나와의 채팅'이나 메일로 보내 두세요.`; if (!ask) top();
    } else if (a === 'no') ask = false;
    else if (a === 'wipe') {
      if (d.yes !== '1') { ask = true; return; }
      parts().forEach(k => k.keys.forEach(x => OH.store.del(x))); ETC.forEach(x => OH.store.del(x));
      try { sessionStorage.setItem('oh_my_msg', '이 기기의 내 기록을 모두 지웠습니다.'); } catch (e) { }
      const u = new URL(location.href); u.searchParams.set('tab', 'my'); u.hash = ''; location.replace(u);
      return false;
    }
  }
  function input(el, e) {
    if (el.dataset.f !== 'file' || e.type !== 'change' || !el.files[0]) return;
    el.files[0].text().then(t => { if (!offer(t)) { pend = null; msg = NOFILE; } el.value = ''; OH.render(); if (pend) seek('my_pend'); else top(); });
  }
  const css = document.createElement('style');
  css.textContent = `.my-list{padding:2px 14px}.my-list button{display:flex;width:100%;min-height:52px;align-items:center;justify-content:space-between;background:none;border:0;border-radius:0;border-bottom:1px solid var(--line);padding:0;font-size:16px;color:inherit}.my-list button:last-child{border-bottom:0}.my-list b::after{content:' ›';font-weight:600}
.my-btns{display:grid;gap:8px;margin-top:8px}.my-btns button{width:100%;min-height:50px;font-size:16px}.hp ol{margin:0;padding-left:22px}.hp li+li{margin-top:6px}
.morelist [data-tab=my]::before{background-image:url("옷_조각/icon-me.svg")}`;
  document.head.appendChild(css);
  OH.reg('my', { tab: { id: 'my', label: '내 정보 · 기록 옮기기', solo: true, view }, act, input, take, offer, test: { pack, take, total } });
})();
