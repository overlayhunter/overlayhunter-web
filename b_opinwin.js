

(function () {
  "use strict";
  const OH = window.OH; if (!OH) return;
  const d = document, S = OH.store, esc = OH.h.esc;
  const QUEUE = '의견_못보냄', ME = '의견_폰', MAX = 20, LIMIT = 300;
  const KINDS = [['wrong', '정보가 틀려요'], ['broken', '안 눌려요·고장'], ['hard', '불편해요'], ['wish', '이런 게 있으면']];
  const SCREEN = { store: '우리 매장', host: '대회사', hpic: '대회사 포스터', today: '오늘', cal: '달력', pubs: '펍', over: '오버레이', bank: '내 기록', quiz: '퀴즈', live: '현황판', sat: '새틀', more: '더보기', board: '게시판' };


  const SUR = '김이박최정강조윤장임한오서신권황안송전홍유고문양손배백허남심노하곽성차주우구민류나진지엄채원천방공현함변염여추도소석선설마길연위표명기반라왕금옥육인맹제모탁국편용';

  const swap = (s, re, no, to) => {
    let out = '', at = 0, m; re.lastIndex = 0;
    while ((m = re.exec(s))) { if (m.index && no(s[m.index - 1], m[0])) { re.lastIndex = m.index + 1; continue; } out += s.slice(at, m.index) + to(m); at = re.lastIndex; }
    return out + s.slice(at);
  };
  const 수뒤 = p => /\d/.test(p), 글뒤 = p => /[가-힣]/.test(p);
  const MASKS = [
    [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '(메일 가림)'],
    [/(?:https?:\/\/|www\.|open\.kakao\.com)\S*/g, '(주소 가림)'],
    [/\d{6}[- ]?[1-4]\d{6}(?!\d)/g, '(번호 가림)', 수뒤],
    [/(?:\+?82[-. ]?)?0?1[016789][-. )]{0,2}\d{3,4}[-. ]{0,2}\d{4}(?!\d)/g, '(전화 가림)', 수뒤],
    [/0\d{1,2}[-. )]{1,2}\d{3,4}[-. ]\d{4}(?!\d)/g, '(전화 가림)', 수뒤],
    [/[공영]\s*일\s*[공영일육칠팔구](?:[\s-]*[공영일이삼사오육칠팔구]){7,8}/g, '(전화 가림)'],
    [/\d(?:[-. ]?\d){8,}(?![\d,])/g, '(번호 가림)', p => /[\d,]/.test(p)],
    [/((?:카톡|카카오톡|카카오|인스타|텔레그램|텔레|라인|(?:ID|id|Id))\s*(?:아이디|ID|id)?\s*(?:는|은|:|=)?\s*)@?[A-Za-z][A-Za-z0-9._-]{3,29}/g, '$1(아이디 가림)', (p, m) => /^(?:ID|id|Id)/.test(m) && /[A-Za-z]/.test(p)],
    [/((?:아이디)\s*(?:는|은|:|=)?\s*)@?[A-Za-z0-9][A-Za-z0-9._-]{3,29}/g, '$1(아이디 가림)'],
    [/@[A-Za-z0-9._]{3,}/g, '(아이디 가림)'],
    [/((?:제|내|저의)\s*이름[은이:]?\s*)[가-힣]{2,4}?(?=이에요|예요|입니다|인데|이고|이라|라고|[\s,.!]|$)/g, '$1(이름 가림)'],
    [new RegExp('((?:저는|전|저)\\s+)[' + SUR + '][가-힣]{2}(?=이에요|예요|입니다|인데|이라고|라고)', 'g'), '$1(이름 가림)'],
    [new RegExp('[' + SUR + '][가-힣]{2}(?=\\s?(?:드림|올림)(?![가-힣]))', 'g'), '(이름 가림)', 글뒤],
    [new RegExp('[' + SUR + '][가-힣]{2}(?=\\s?(?:사장|딜러|실장|매니저|점장))', 'g'), '(이름 가림)', 글뒤],
  ];
  const mask = s => MASKS.reduce((v, [p, r, no]) => no ? swap(v, p, no, m => r.replace('$1', () => m[1])) : v.replace(p, r), String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029]/g, ' ')).trim();

  const css = d.createElement('style');
  css.textContent = `#op_win{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.6);display:none;overflow:auto;overscroll-behavior:contain;padding:8px}
#op_win.on{display:block}
#op_box{max-width:440px;margin:0 auto;background:#fff;color:#0C2240;border:1px solid #B8C7DA;border-radius:12px;padding:10px 12px 14px;word-break:keep-all;overflow-wrap:anywhere;line-height:1.4}
#op_box h2{margin:0;font-size:19px;color:#0C2240;outline:0}
#op_box h2::before,#op_box h2::after{display:none}
#op_box .op-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
#op_box button{min-height:44px;background:#FFFFFF;color:#0C2240;border:1px solid #B8C7DA;border-radius:8px;font-size:15px;font-weight:700;box-shadow:none}
#op_box .op-x{width:48px;font-size:24px;padding:0;border:0;background:none}
#op_box .op-kinds{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}
#op_box .op-kinds button[aria-pressed=true]{background:#0C2240;color:#fff}
#op_box .op-kinds button[aria-pressed=true]::before{content:"✓ "}
#op_box textarea{box-sizing:border-box;width:100%;min-height:72px;font:inherit;font-size:16px;padding:8px;border:1px solid #B8C7DA;border-radius:8px;background:#fff;color:#0C2240;resize:vertical}
#op_box .op-warn{margin:4px 0 8px;font-size:14px;font-weight:700;display:flex;justify-content:space-between;gap:8px}
#op_box .op-send{width:100%;min-height:52px;background:#1E88E5;font-size:18px;font-weight:800;color:#fff}
#op_box .op-send:disabled{opacity:.6}
#op_box .op-msg{margin:8px 0 0;font-size:15px;font-weight:800;color:#C62828}
#op_box .op-with{margin:8px 0 0;font-size:12px;color:#4d473a}
#op_box .op-done{text-align:center;font-size:19px;font-weight:800;margin:18px 0}
#op_toast{position:fixed;left:12px;right:12px;bottom:76px;z-index:99;max-width:420px;margin:0 auto;padding:12px;border-radius:8px;background:#0C2240;color:#fff;font-size:15px;text-align:center}`;
  d.head.appendChild(css);
  const win = d.createElement('div'); win.id = 'op_win'; d.body.appendChild(win);


  let kind = '', text = '', ctx = null, busy = false, opener = null, pushed = false;

  const tourOf = id => { const t = id && OH.base.tourById(id); return t ? { id: String(t.id), pub: String(t.펍 || ''), date: t.날짜 || '', start: t.시작 || '', name: String(t.이름 || '').slice(0, 80) } : null; };
  const build = () => {
    let h = 5381; const s = [...d.querySelectorAll('script[src*="?v="]')].map(x => x.getAttribute('src')).join('');
    for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
    return String(OH.D.기준 || '') + (s ? '-' + h.toString(36) : '');
  };
  function context(ds) {
    const s = OH.S, open = (s.tab === 'today' || s.tab === 'cal') ? s.openT : null;
    const tour = tourOf(ds.t || (ds.p ? null : open));
    const pid = ds.p || (tour && tour.pub) || s.pub || '';
    const me = /^(store|host|hpic)$/.test(s.tab) && OH.SEAT.any && window.OHA && window.OHA.seat() || null;
    return { screen: String(s.tab || ''), pub: me ? String(me.place) : OH.base.pubById[pid] ? String(pid) : '', me: me ? String(me.name || '') : '', tour, w: innerWidth, h: innerHeight, ver: build(), direct: !!ds.t };
  }
  const withText = () => {
    const p = ctx.pub && OH.base.pubById[ctx.pub], t = ctx.tour;
    return ['보던 화면(' + (SCREEN[ctx.screen] || ctx.screen) + ')', t ? '대회(' + [OH.h.md(t.date || OH.TODAY), t.start, t.name].filter(Boolean).join(' ') + ')' : '', ctx.me || p ? '매장(' + (ctx.me || p.이름) + ')' : '',
      '화면 크기 ' + ctx.w + '×' + ctx.h, '지금 보는 홈페이지 판(' + ctx.ver + ')', '같은 기기에서 온 글인지만 아는 번호(이름·전화 아님)'].filter(Boolean).join(', ');
  };

  const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(v => v.toString(16).padStart(2, '0')).join('');
  function phone() { let v = S.get(ME, ''); if (!/^[0-9a-f]{12}$/.test(v)) { v = hex(6); S.set(ME, v); } return v; }
  const stamp = () => new Date(Date.now() + 9 * 3600e3).toISOString().replace(/\D/g, '').slice(0, 14);

  function draw() {
    win.innerHTML = `<div id="op_box" role="dialog" aria-modal="true" aria-labelledby="op_h">
      <div class="op-head"><h2 id="op_h" tabindex="-1">의견 보내기</h2><button type="button" class="op-x" data-b="opin.close" aria-label="닫기">×</button></div>
      <div class="op-kinds" role="group" aria-label="어떤 의견인가요">${KINDS.map(([k, n]) => `<button type="button" data-b="opin.kind" data-k="${k}" aria-pressed="${k === kind}">${n}</button>`).join('')}</div>
      <div data-form="opin"><textarea data-f="text" maxlength="${LIMIT}" rows="3" aria-label="한 줄 쓰기" aria-describedby="op_warn" placeholder="${hint()}">${esc(text)}</textarea></div>
      <p class="op-warn"><span id="op_warn">이름·전화번호는 적지 마세요</span><span id="op_n" aria-hidden="true">${text.length}/${LIMIT}</span></p>
      <button type="button" class="op-send" data-b="opin.send"${busy ? ' disabled' : ''}>${busy ? '보내는 중' : '보내기'}</button>
      <p class="op-msg" role="alert" hidden></p>
      <p class="op-with">같이 가는 것: ${esc(withText())}<br>홈페이지를 고치는 데만 씁니다. 홈페이지 저장 칸의 글은 60일 뒤 지워지고, 운영자 컴퓨터에 받아 둔 사본은 남습니다.</p></div>`;
  }
  const hint = () => kind === 'wrong' ? OH.h.shopMoney() ? '예: 참가비가 달라요' : '예: 시작 시각이 달라요' : kind === 'broken' ? '예: 길찾기가 안 눌려요' : kind === 'hard' ? '예: 글씨가 작아요' : kind === 'wish' ? OH.h.shopMoney() ? '예: 참가비 순으로 보고 싶어요' : '예: 가까운 순으로 보고 싶어요' : '한 줄만 적어 주세요';
  const msg = t => { const m = win.querySelector('.op-msg'); if (m) { m.textContent = t; m.hidden = !t; } };

  const app = () => d.getElementById('app');
  function open(ds, el) {
    if (win.classList.contains('on')) return;
    ds = Object.assign({}, ds);
    ctx = context(ds);
    if (ds.t || ds.p) kind = 'wrong';
    opener = el;
    d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    draw();
    win.classList.add('on'); win.scrollTop = 0;
    if (app()) app().inert = true;
    const first = (ds.t || ds.p) ? win.querySelector('textarea') : win.querySelector('#op_h');
    if (first) first.focus({ preventScroll: true });

    if (OH.ON('quick') && history.state && typeof history.state.ohq === 'number') d.body.click();
    else { try { history.pushState({ op: 1 }, ''); pushed = true; } catch (e) { } }
    if ((S.get(QUEUE, []) || []).length) flush();
  }
  function close(fromBack) {
    if (!win.classList.contains('on')) return;
    win.classList.remove('on'); win.innerHTML = '';
    if (app()) app().inert = false;
    if (pushed) { pushed = false; if (!fromBack) history.back(); }
    let el = opener && opener.isConnected && opener.getClientRects().length ? opener : d.getElementById('op_btn');
    if (el && !el.hidden) el.focus({ preventScroll: true });
  }
  win.addEventListener('click', e => { if (e.target === win && !text.trim()) close(); });
  d.addEventListener('keydown', e => {
    if (!win.classList.contains('on')) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const all = [...win.querySelectorAll('button,textarea')].filter(x => !x.disabled), a = all[0], z = all[all.length - 1];
    if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  addEventListener('popstate', () => { if (pushed) close(true); });

  function toast(t) {
    let x = d.getElementById('op_toast'); if (x) x.remove();
    x = d.createElement('div'); x.id = 'op_toast'; x.setAttribute('role', 'status'); x.textContent = t; d.body.appendChild(x);
    setTimeout(() => x.remove(), 5000);
  }


  async function post(item) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 7000);
    try {
      const r = await fetch('/api/say', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(item), signal: stop.signal, credentials: 'omit' });
      let j = null; try { j = await r.json(); } catch (e) { }
      if (r.ok && j && j.ok === true) return { r: 'ok' };
      if (j && (r.status === 400 || r.status === 413)) return { r: 'bad', msg: j.msg };
      return { r: 'later', full: r.status === 429 };
    } catch (e) { return { r: 'later' }; }
    finally { clearTimeout(timer); }
  }
  const queue = () => { const q = S.get(QUEUE, []); return Array.isArray(q) ? q : []; };
  function keep(item) {
    const q = queue().filter(x => x.id !== item.id); q.push(item);
    const dropped = Math.max(0, q.length - MAX);
    return S.set(QUEUE, q.slice(-MAX)) === false ? null : { dropped };
  }
  let flushing = false;
  async function flush() {
    if (flushing) return; flushing = true; let sent = 0;
    try {
      for (const item of queue()) {
        const got = await post(item);
        if (got.r === 'later') break;
        S.set(QUEUE, queue().filter(x => x.id !== item.id));
        if (got.r === 'ok') sent++;
      }
    } finally { flushing = false; }
    if (sent) toast('아까 못 보낸 의견 ' + sent + '개를 이제 보냈어요');
  }

  function done(line) {
    const box = win.querySelector('#op_box'); if (!box) return toast(line);
    box.innerHTML = `<div class="op-head"><h2 id="op_h" tabindex="-1">의견 보내기</h2><button type="button" class="op-x" data-b="opin.close" aria-label="닫기">×</button></div>
      <p class="op-done" role="status">${esc(line)}</p><button type="button" class="op-send" data-b="opin.close">닫기</button>`;
    box.querySelector('.op-send').focus({ preventScroll: true });
  }
  let draft = null;
  async function send() {
    if (busy) return;
    if (!kind) return msg('위의 네 가지 가운데 하나를 골라 주세요.');
    const clean = mask(text).slice(0, LIMIT).replace(/\p{Surrogate}/gu, '');
    if (clean.length < 2 && !(kind === 'wrong' && ctx.tour)) return msg('무엇인지 한 줄만 적어 주세요.');
    const sig = JSON.stringify([kind, clean, ctx.tour && ctx.tour.id, ctx.pub]);
    if (!draft || draft.sig !== sig) draft = { sig, id: stamp() + '-' + hex(6) };
    const item = { id: draft.id, d: phone(), kind, text: clean, screen: ctx.screen, pub: ctx.pub, tour: ctx.tour, w: ctx.w, h: ctx.h, ver: ctx.ver };
    busy = true; msg('');
    const button = (on) => { const b = win.querySelector('button[data-b="opin.send"]'); if (b) { b.disabled = !on; b.textContent = on ? '보내기' : '보내는 중'; } };
    const was = text, same = () => text === was;
    button(false);
    const got = await post(item);
    busy = false;
    if (got.r === 'bad') { button(true); return msg(got.msg || '이 글은 받을 수 없어요.'); }
    if (got.r === 'ok') {
      S.set(QUEUE, queue().filter(x => x.id !== item.id));
      draft = null;
      if (same()) { text = ''; kind = ''; done('잘 받았어요'); } else { button(true); toast('잘 받았어요'); }
      return flush();
    }
    const k = keep(item);
    if (!k) { button(true); return msg('보내지 못했고 폰에 두지도 못했어요. 창을 닫지 말고 잠시 뒤 다시 눌러 주세요.'); }
    draft = null;
    const line = (got.full ? '오늘은 더 받지 못해요. ' : '아직 보내지 못했어요. ') + '폰에 두었다가 다음에 다시 보낼게요' + (k.dropped ? ' (20개까지만 두어서 가장 오래된 것은 지웠어요)' : '');
    if (same()) { text = ''; kind = ''; done(line); } else { button(true); toast(line); }
  }

  OH.opinWin = {
    open, close: () => close(), flush,
    act(a, ds) {
      if (a === 'close') return close();
      if (a === 'send') return send();
      if (a === 'kind') {
        kind = ds.k; msg('');
        win.querySelectorAll('.op-kinds button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === kind)));
        const t = win.querySelector('textarea'); if (t) t.placeholder = hint();
      }
    },
    input(el) { text = el.value; const n = win.querySelector('#op_n'); if (n) n.textContent = text.length + '/' + LIMIT; },
    test: { mask },
  };
})();
