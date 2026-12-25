
(function () {
  "use strict";
  const OH = window.OH; if (!OH) return;
  const d = document, b = d.body;
  const css = d.createElement('style');
  css.textContent = `#op_btn{position:fixed;z-index:8;right:calc(1px + env(safe-area-inset-right));bottom:calc(6px + env(safe-area-inset-bottom));width:44px;min-width:44px;height:44px;min-height:44px;padding:0;border-radius:10px;background:#f5a623;color:#17140a;border:2px solid #17140a;font-size:14px;font-weight:800;white-space:nowrap}
#op_btn[hidden]{display:none}
body.op-on #nav{padding-right:calc(46px + env(safe-area-inset-right))}
body.op-on #nav button{min-width:44px}
@media (min-width:360px) and (max-width:374px){body.op-on #nav button{padding:0;font-size:11px;letter-spacing:-.3px}}
@media (max-width:359px){body.op-on #nav{padding-right:env(safe-area-inset-right);margin-top:48px}#op_btn{right:4px;width:64px}body.op-on .bd-fab{bottom:124px}}
@media (min-width:600px),(max-height:479px) and (orientation:landscape){body.op-on #nav{padding-right:0;margin-top:0}body.op-on #list,body.op-on #detail{padding-bottom:64px}#op_btn{right:calc(var(--side,0px) + 12px);bottom:10px;width:60px;height:48px;font-size:16px}body.op-on .bd-fab{bottom:72px}}
.op-go{min-height:44px;width:100%;font-weight:700}
.op-trial{margin:0 2px 6px;font-size:13px;line-height:1.4;color:var(--dim);word-break:keep-all}`;
  d.head.appendChild(css);
  const btn = d.createElement('button');
  btn.type = 'button'; btn.id = 'op_btn'; btn.textContent = '의견';
  btn.setAttribute('data-b', 'opin.open'); btn.setAttribute('aria-haspopup', 'dialog');
  b.appendChild(btn); b.classList.add('op-on');


  function place() {
    const n = d.getElementById('nav'), st = btn.style;
    st.left = st.right = st.bottom = st.width = st.height = st.fontSize = '';
    if (!n) return;
    if (!matchMedia('(max-height:479px) and (orientation:landscape)').matches) { if (innerWidth < 360) st.bottom = n.offsetHeight + 2 + 'px'; return; }
    const low = Math.max(0, ...[...n.querySelectorAll('button')].map(x => x.getBoundingClientRect().bottom)), r = n.getBoundingClientRect();
    if (r.width < 120 && low <= innerHeight - 106) Object.assign(st, { left: r.left + (r.width - 48) / 2 + 'px', right: 'auto', bottom: '62px', width: '48px', height: '44px', fontSize: '14px' });
  }
  addEventListener('resize', place);
  const get = () => OH.need('b_opinwin.js').then(() => OH.opinWin);
  const sorry = () => alert('불러오지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.');
  const waiting = () => (OH.store.get('의견_못보냄', []) || []).length;
  const flush = () => { if (waiting() && location.protocol !== 'file:') get().then(w => w.flush()).catch(() => { }); };
  addEventListener('online', flush);
  setTimeout(flush, 4000);

  const mine = (attr, id) => `<button type="button" class="op-go" data-b="opin.open" ${attr}="${OH.h.esc(id)}">이 정보가 틀려요</button>`;

  const trial = /\.pages\.dev$|^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  OH.reg('opin', {
    slots: { todayNow: () => trial ? '<p class="op-trial">체험판입니다 · 틀린 정보는 <b>의견</b> 단추로 알려 주세요</p>' : '', popEnd: t => mine('data-t', t.id), pubDetail: p => mine('data-p', p.id) },
    act(a, data, el) {
      if (a === 'open') get().then(w => w.open(data, el)).catch(sorry);
      else if (OH.opinWin) OH.opinWin.act(a, data);
      return false;
    },
    input(el) { if (OH.opinWin) OH.opinWin.input(el); },
    after() { btn.hidden = false; b.classList.add('op-on'); place(); },
    stop() { btn.hidden = true; b.classList.remove('op-on'); if (OH.opinWin) OH.opinWin.close(); },
  });
})();
