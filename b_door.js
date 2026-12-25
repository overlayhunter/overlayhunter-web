/* 매장이 나눠 준 링크(/pubs/코드/)로 들어온 손님에게만: 어느 화면에서든 그 매장으로 한 번에 돌아가는 작은 단추.
   들어온 표시는 매장 첫 화면(첫화면.js)이 이 창에만 적어 둠. 그냥 들어온 손님에게는 아무것도 안 보임. 끄기: app/switch.json 의 off 에 "door" */
(function () {
  "use strict";
  const OH = window.OH; if (!OH) return;
  const d = document;
  const from = () => { try { const v = JSON.parse(sessionStorage.getItem('oh_door')); return v && /^[a-z0-9]{2,12}$/i.test(v.c) && v.n ? v : null; } catch (e) { return null; } };
  if (!from()) return OH.reg('door', {});
  const css = d.createElement('style');
  css.textContent = `body.dr-on #body{position:relative}
#dr_btn{position:absolute;z-index:7;left:10px;bottom:10px;display:block;box-sizing:border-box;max-width:min(64%,280px);height:44px;padding:0 16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:2px solid #fff;border-radius:22px;background:#1E88E5;color:#fff;font-size:15px;font-weight:800;line-height:40px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.45)}
#dr_btn[hidden]{display:none}
body.dr-on #list::after,body.dr-on #detail::after{content:"";display:block;height:60px}`;
  const btn = d.createElement('a'); btn.id = 'dr_btn'; btn.hidden = true;
  const put = () => {
    const v = from(), box = d.getElementById('body'); if (!v || !box) return hide();
    if (!css.isConnected) d.head.appendChild(css);
    btn.href = '/pubs/' + v.c + '/'; btn.textContent = '‹ ' + v.n; btn.setAttribute('aria-label', v.n + ' 매장 화면으로 돌아가기');
    if (btn.parentNode !== box) box.appendChild(btn);
    btn.hidden = false; d.body.classList.add('dr-on');
  };
  const hide = () => { btn.hidden = true; d.body.classList.remove('dr-on'); };
  OH.reg('door', { after: put, stop: hide });
})();
