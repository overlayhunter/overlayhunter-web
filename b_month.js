

(function () {
  "use strict";
  const OH = window.OH, D = OH.D, S = OH.S, H = OH.h, { esc, md, DOW, dOf, iso, addDay } = H, C = window.OH_MONTH;
  if (!C || !H.closeIn) return;
  const css = document.createElement('style');
  css.textContent = `
.mo{background:var(--종이,#FFFFFF);color:var(--먹,#0C2240);border:1px solid #B8C7DA;box-shadow:0 2px 8px rgba(12,34,64,.12);border-radius:2px;margin:0 2px 14px;overflow:hidden}
.mo button{min-height:0;border:0;background:none;color:inherit;border-radius:0;padding:0;box-shadow:none}
.mo-h{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;gap:8px}
.mo-h h1{margin:0;font:800 26px/1.1 var(--제목,sans-serif);color:inherit;flex:1;text-align:center}
.mo-h button{min-width:44px;min-height:44px;font-size:22px;font-weight:800;border:1px solid #B8C7DA;background:#fff}.mo-h button.mo-t{font-size:15px;padding:0 10px}
.mo-g{display:grid;grid-template-columns:62px repeat(7,minmax(0,1fr))}
.mo-dw{border-block:2px solid var(--먹,#0C2240);font-weight:800;font-size:14px;text-align:center;background:#fff}.mo-dw span{padding:3px 0}.mo-sat{color:#1565C0}.mo-sun{color:#C62828}
.mo-w{position:relative;border-bottom:1px solid #D5DEEA;grid-auto-rows:min-content;padding-bottom:4px;row-gap:2px}
.mo-th{grid-column:2/9;font-size:13.5px;font-weight:700;color:#3D4E66;padding:1px 8px 0 4px;line-height:1.35;word-break:keep-all}.mo-w:last-child{border:0}.mo-w.on{background:#EAF4FF;box-shadow:inset 5px 0 0 var(--꿀,#1E88E5)}
.mo-w>.mo-wk{grid-column:1;font-weight:800;font-size:13.5px;white-space:nowrap;line-height:1.2;flex-direction:column;gap:2px;justify-content:flex-start;padding:6px 0 0 6px;min-height:44px}
.mo-wk small{font-size:12px;font-weight:600;color:#5F7189}
.mo-d{grid-row:1;flex-direction:column;gap:0!important;font-size:16px;font-weight:800;padding:4px 0 2px!important;line-height:1.15}
.mo-d small{font-size:12px;font-weight:600;color:#5F7189;min-height:14px}.mo .mo-d{min-height:44px}.mw .st.dim,.mw .note{color:#4A5D78}.mw .mw-d.on small,.mw .mw-d.on .mo-sat,.mw .mw-d.on .mo-sun{color:#0C2240}.mo-d.out{color:#5F7189;font-weight:500}.mo-d.past:not(.now){color:#5F7189}
.mo-d.now i{background:var(--먹,#0C2240);color:#40C4FF}.mo-d i{font-style:normal;border-radius:99px;min-width:28px;padding:2px 4px;text-align:center}
.mo .mo-b{justify-content:flex-start;height:44px;min-height:44px;margin:0 2px;padding:0 6px;border-radius:4px;color:#fff;font-size:13px;font-weight:800;line-height:44px;overflow:hidden;white-space:nowrap;display:block;text-align:left;text-overflow:ellipsis;letter-spacing:-.03em}
.mo .mo-b.n{display:flex;align-items:center;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;font-size:12px;line-height:13.5px;letter-spacing:-.05em;text-overflow:clip}   /* 하루·이틀짜리 = 두 줄까지 */
.mo-b.l{border-top-left-radius:0;border-bottom-left-radius:0;margin-left:0}.mo-b.r{border-top-right-radius:0;border-bottom-right-radius:0;margin-right:0}
.mw{background:var(--종이,#FFFFFF);color:var(--먹,#0C2240);border:1px solid #B8C7DA;box-shadow:0 2px 8px rgba(12,34,64,.12);margin:0 2px 14px;padding:12px;scroll-margin-top:8px}
.mw-t{margin:0 0 8px;font-size:16px;font-weight:700;line-height:1.35;word-break:keep-all}.mw h2{margin:0 0 4px;color:inherit;font:800 22px/1.25 var(--제목,sans-serif)}.mw h3{margin:14px 0 6px;font-size:15px;font-weight:800}
.mw-s{border-left:7px solid var(--c);background:#fff;padding:7px 10px;margin-bottom:6px;font-size:15px;line-height:1.45;word-break:keep-all}.mw-s b{font-size:16px}.mw-s em{font-style:normal;font-weight:700;color:var(--c);margin-left:6px;white-space:nowrap}
.mw .mw-d{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:8px;width:100%;text-align:left;align-items:start;background:#fff;border:0;border-radius:0;border-top:1px solid #D5DEEA;padding:8px;min-height:52px;color:inherit;box-shadow:none}
.mw .mw-d.on{background:var(--꿀,#1E88E5);color:#fff}.mw-d>b{font-size:16px;line-height:1.2}.mw-d>b small{display:block;font-size:13px}.mw-d ul{list-style:none;margin:0;padding:0;font-size:15px;line-height:1.4;word-break:keep-all;min-width:0}
.mw-d li i{display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--c);margin-right:6px}.mw-d li small{color:#4A5D78;font-size:13px}.mw-d>span{font-weight:800;font-size:14px;white-space:nowrap}
.mw-in{background:#fff;padding:0 8px 8px}
.rc{position:relative;isolation:isolate;margin:0 2px 14px;background:var(--먹,#0C2240);border:1px solid #B8C7DA;box-shadow:4px 4px 0 var(--꿀,#1E88E5);color:#fff;overflow:hidden;padding:10px 0 12px}
.rc-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:0 14px 8px;font:800 21px/1.2 var(--제목,sans-serif)}.rc-t small{font:13px/1.2 "Pretendard","Malgun Gothic",sans-serif;color:#D5DEEA}
.rc-s{position:relative;height:var(--rh);--rh:min(300px,44vh)}
.rc-s button{position:absolute;left:50%;top:0;height:100%;width:calc(var(--rh)*.72);margin-left:calc(var(--rh)*-.36);padding:0;border:2px solid #fff;border-radius:4px;overflow:hidden;background:#12305A;transition:transform .55s cubic-bezier(.3,.8,.3,1),opacity .55s,filter .55s;min-height:0}
.rc-s img{width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}
.rc-c{text-align:center;padding:10px 12px 0;min-height:76px;line-height:1.35;word-break:keep-all}.rc-c b{font-size:19px}.rc-c .rc-n{font-size:15px;color:#DCE8F6;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.rc-k{display:inline-block;font-size:13px;font-weight:800;padding:1px 8px;border-radius:3px;margin-right:6px;color:#fff;vertical-align:2px}
.rc .rc-a{position:absolute;top:42%;z-index:20;width:44px;height:52px;min-height:0;font-size:24px;background:rgba(255,255,255,.92);color:#0C2240;border:0;border-radius:4px;padding:0}
.tt{background:var(--종이,#FFFFFF);color:var(--먹,#0C2240);border:1px solid #B8C7DA;box-shadow:0 2px 8px rgba(12,34,64,.12);margin:0 2px 14px;padding:4px 10px 10px}
.tt h3{margin:10px 0 5px;font:800 19px/1.2 var(--제목,sans-serif);display:flex;gap:8px;align-items:baseline}.tt h3 small{font:13px "Pretendard","Malgun Gothic",sans-serif;color:#4A5D78}
.tt-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:5px}
.tt .tt-c{display:grid;grid-template-columns:minmax(42px,max-content) minmax(0,1fr);gap:0 6px;text-align:left;min-height:48px;padding:4px 6px 4px 8px;background:#fff;color:inherit;border:1px solid #D5DEEA;border-left:6px solid var(--c,#A9B8CC);border-radius:3px;box-shadow:none;align-items:center;transition:transform .12s,box-shadow .12s}
.tt-past>summary{min-height:44px;display:flex;align-items:center;flex-wrap:wrap;gap:0 8px;cursor:pointer;font-weight:800;font-size:17px;margin:10px 0 4px}.tt-past>summary::after{content:'펼치기 ▾';margin-left:auto;font-size:14px}.tt-past[open]>summary::after{content:'접기 ▴'}.tt-past>summary small{font-weight:400;font-size:13px}
.tt-c>b{font-size:15px;font-variant-numeric:tabular-nums}.tt-c span{min-width:0;line-height:1.22}.tt-c span b,.tt-c span small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.tt-c span b{font-size:15px;letter-spacing:-.03em}.tt-c small{font-size:12.5px;color:#4A5D78}
.tt-c.ga{background:#EAF4FF}.tt-c.done{background:#EEF2F7;color:#4A5D78}.tt-c.done small{color:#4A5D78}.tt-c small em{font-style:normal;font-weight:800;color:#1565C0}.tt-c.hot small em{color:#fff}.tt-c small i{font-style:normal;font-weight:800;color:#0C2240}.tt-c small em+i::before{content:"· "}.tt-c u{display:block;text-decoration:none;font-size:11.5px;font-weight:800;line-height:1.1;letter-spacing:-.04em;color:#4A5D78}.tt-c u.ok{color:#1B7A45}.tt-c u.hu{color:#C62828}
.tt .tt-c.hot,.tt .tt-c:focus-visible{transform:scale(1.07);z-index:3;position:relative;background:var(--꿀,#1E88E5);color:#fff;box-shadow:0 5px 14px rgba(12,34,64,.35);outline:0}.tt-c.hot small,.tt-c.hot u,.tt-c.hot small i{color:#fff}
.tt-l{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;margin-top:9px;color:#4A5D78}.tt-l i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:4px;vertical-align:-1px}
#ttp{position:fixed;z-index:60;width:430px;max-width:calc(100vw - 16px);display:none;grid-template-columns:46% minmax(0,1fr);background:#fff;color:#0C2240;border:1px solid #B8C7DA;box-shadow:0 14px 40px rgba(0,0,0,.6);pointer-events:none}
#ttp.on{display:grid;animation:ttp .16s ease-out}@keyframes ttp{from{transform:translateY(8px) scale(.96);opacity:.3}}
#ttp.pin{pointer-events:auto;box-shadow:0 0 0 200vmax rgba(0,0,0,.55)}#ttp img{width:100%;height:100%;aspect-ratio:auto 5/7;max-height:70vh;object-fit:contain;display:block;background:#0C2240;cursor:zoom-in}
#ttp .nop{padding:18px 48px 18px 12px;font-size:14px;background:#0C2240;color:#FFFFFF;align-self:stretch}#ttp .in{padding:12px;font-size:15px;line-height:1.45;word-break:keep-all;overflow-wrap:anywhere;min-width:0}#ttp .in>b{font:800 20px/1.2 var(--제목,sans-serif);display:block;margin-bottom:4px;padding-right:30px}#ttp .in p{margin:3px 0}
#ttp .bt{display:none;flex-wrap:wrap;gap:6px;margin-top:8px}#ttp.pin .bt,#ttp.pin .bt2{display:flex}#ttp .bt2{display:none;gap:6px;margin-top:8px}#ttp .bt2:empty{display:none}#ttp .bt2>button{flex:1 1 0;min-width:0;min-height:44px;margin:0;padding:0 6px;background:#fff;color:#0C2240;border:1px solid #B8C7DA;font-size:14px;font-weight:700;line-height:1.2;word-break:keep-all}#ttp .bt>*{text-wrap:balance}#ttp .bt>.es-home{order:3}#ttp .in p.tt-wh{font-size:14px;color:#3D4E66;margin-bottom:6px}#ttp .bt .btn,#ttp .bt button{min-height:44px;background:#FFFFFF;color:#0C2240;border:1px solid #B8C7DA;font-size:14px;padding:0 9px}
#ttp .x{display:none;position:absolute;right:0;top:0;width:44px;height:44px;min-height:0;background:#0C2240;color:#fff;border:0;border-radius:0;font-size:22px;padding:0;z-index:2}#ttp.pin .x{display:block}
#ttp.big{left:50%!important;top:50%!important;transform:translate(-50%,-50%);width:auto;grid-template-columns:1fr;animation:none}#ttp.big img{max-height:92vh;max-width:94vw;width:auto;object-fit:contain;cursor:zoom-out}#ttp.big .in{display:none}
#ttp.fr{width:min(760px,calc(100vw - 16px));grid-template-columns:56% minmax(0,1fr)}#ttp .fx{display:none}#ttp.big{width:min-content}#ttp.big .fx{display:flex;flex-wrap:wrap;align-items:center;gap:1px 12px;margin:0;padding:6px 52px 6px 12px;min-height:44px;font-size:15px;line-height:1.35;font-weight:700;word-break:keep-all}#ttp.big .fx b{font:800 18px/1.2 var(--제목,sans-serif)}#ttp.big img{height:auto;max-height:calc(92vh - 92px)}
@media (max-width:599px){.rc-t small{display:none}.mo-th{font-size:12px}.mo-g{grid-template-columns:44px repeat(7,minmax(0,1fr))}.mo-w>.mo-wk{font-size:13px;padding-left:3px;white-space:normal}.mo-wk small{font-size:12px;letter-spacing:-.04em}.mo .mo-b{font-size:12px;padding:0 3px}.mo .mo-b.n{font-size:11px;line-height:13px;padding:0 1px 0 3px;height:44px}.mo-h h1{font-size:21px}.tt-g{grid-template-columns:repeat(2,minmax(0,1fr))}.tt .tt-c{grid-template-columns:minmax(39px,max-content) minmax(0,1fr);padding-left:5px}
 #ttp{left:8px!important;right:8px;top:auto!important;bottom:70px;width:auto}#ttp.fr:not(.big){width:auto;grid-template-columns:1fr;max-height:calc(100vh - 80px);overflow:auto;padding-top:44px;background:#0C2240}#ttp.fr .in{background:#fff}#ttp.fr:not(.big) img{height:auto;max-height:max(190px,calc(100vh - 384px))}#ttp.big{right:auto;bottom:auto}.mo,.mw,.tt,.rc{margin-left:-6px;margin-right:-6px}.mw .mw-d{grid-template-columns:44px minmax(0,1fr) auto;padding:8px 4px}}
@media (min-width:600px) and (max-height:900px){.rc-s{--rh:min(190px,24vh)}.rc-c{padding-top:6px;min-height:64px}}
@media (max-width:599px){.rc{display:grid;grid-template-columns:44% minmax(0,1fr);padding:7px 0 8px;margin-bottom:9px}.rc-t{grid-column:1/3;font-size:17px;padding:0 10px 5px;min-height:38px;align-items:center}.rc-s{--rh:min(136px,24vh);overflow:hidden}
 .rc-c{text-align:left;padding:0 10px 0 8px;min-height:0;line-height:1.3;min-width:0}.rc-c b{font-size:16px;line-height:1.2;display:block}.rc-c .rc-n{font-size:13.5px}.rc-c b+.rc-n,.rc-c .rc-f{white-space:normal}.rc-k{font-size:12px;margin:0 0 2px}
 .rc .rc-a{top:2px;height:44px;width:46px;font-size:20px;padding:0}.rc .rc-a[data-n="-1"]{left:auto!important;right:60px}.rc .rc-a[data-n="1"]{right:8px!important}.thead{margin-top:0}}
.tt .rc,.tt .hp-card{margin:12px 0 14px}.tt .hp-card button{background:#fff;color:#0C2240;border-color:#0C2240}.tt-hi{margin:0 4px 8px;font-weight:800;font-size:15px;line-height:1.35}.tt-tip{margin:0 4px 6px;font-size:14px;color:var(--sub,var(--dim))}
.tt-c span b,.tt-c span small{white-space:normal;display:block;overflow-wrap:anywhere}.tt-c span b{word-break:keep-all}
@media (min-width:600px){.tt-g{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px}}
.mw .mw-up{width:100%;min-height:44px;margin:0 0 8px;font-size:15px;background:#0C2240;color:#fff;border:0}.mo .mo-b.n[title*="POWER"]{letter-spacing:-.1em;padding:0 0 0 2px}@media (max-width:599px){.mo .mo-b.n{height:auto;min-height:44px;padding-block:2px}}
@media (prefers-reduced-motion:reduce){.rc-s button,.tt .tt-c{transition:none}#ttp.on{animation:none}}
.tt-gt,.tt-nf,#ttpbg{display:none}.tt-c em.tt-left{display:block;font-style:normal;font-weight:800;font-size:13px;color:#C62828}.tt-c span small.tt-pk{display:block;color:#1565C0;-webkit-line-clamp:unset}
#list button.tt-ans{display:block;width:calc(100% - 4px);margin:0 2px 8px;min-height:56px;padding:8px 12px;text-align:left;background:#0C2240;color:#fff;border:1px solid #B8C7DA;border-radius:2px;font-size:15px;line-height:1.35;word-break:keep-all}
.tt-ans b{display:block;font-size:19px;line-height:1.2}.tt-ans .tt-who{display:block;font-size:12px;line-height:1.2;opacity:.85}#list button.tt-ans{padding-top:3px;padding-bottom:3px;line-height:1.3}.tt .tt-tip{color:#4A5D78}.tt-run{display:flex;gap:6px;align-items:center;margin:0 2px 8px}.tt-run span{flex:none;font-size:12px;font-weight:700;line-height:1.25;white-space:nowrap}.tt-run button{flex:1 1 auto;min-width:0;min-height:44px;padding:2px 8px;font-size:14px;font-weight:800;line-height:1.2;white-space:normal;word-break:keep-all}.tt-dl{font-style:normal;font-weight:800;white-space:nowrap}.hgo{margin-top:4px;flex-wrap:wrap;gap:6px}.hgo>*{min-height:44px;display:flex;align-items:center;justify-content:center}@media (min-width:600px){#ttp:not(.fr):not(.big){width:600px}}#ttp .nop0{grid-column:1/-1;padding-right:52px;border-bottom:1px solid #D5DEEA}.tt-ans em{font-style:normal;color:#1976D2}
.tt-new{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:0 4px 8px;font-size:14px;line-height:1.3}.tt-new button{min-height:44px;font-size:14px;padding:0 10px;background:#fff;color:#0C2240;border:1px solid #0C2240}.tt-new button.on{background:var(--꿀,#1E88E5);color:#fff}
.tt-old{display:flex;align-items:center;gap:10px;margin:0 2px 8px;padding:6px 8px 6px 12px;font-size:15px;background:#EAF4FF;color:#0C2240;border:1px solid #B8C7DA;font-weight:700;line-height:1.4;word-break:keep-all}.tt-old span{flex:1}.tt-old button{flex:none;min-height:44px;padding:4px 10px;line-height:1.25;font-size:14px}#list .tt-old button{background:#0C2240;color:#EAF4FF;border:0}#list button.tt-nx{display:block;width:calc(100% - 4px);margin:-3px 2px 8px;min-height:44px;padding:4px 12px;text-align:left;background:#EAF4FF;color:#0C2240;border:1px solid #B8C7DA;border-radius:2px;font-size:15px;font-weight:800}
.mw-q{display:flex;gap:6px;margin:0 2px 10px}.mw-q button{flex:1;min-height:44px;padding:0 4px;font-size:15px}
.mw .mw-fav{width:100%;min-height:44px;margin:0 0 8px;background:#fff;color:#0C2240;border:1px solid #B8C7DA}.mw .mw-fav.on{background:#0C2240;color:#fff}
.mw-r{margin-top:14px;border:2px dashed #5F7189;padding:8px;background:#FFFFFF}.mw-r h4{margin:0;font-size:16px}.mw-r p{margin:2px 0 8px;font-size:13.5px;line-height:1.4;color:#3D4E66;word-break:keep-all}
.mw .mw-r button.mw-rr{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;width:100%;min-height:52px;margin:0 0 4px;padding:6px 8px;text-align:left;background:#fff;color:#0C2240;border:1px dashed #A9B8CC;border-radius:3px;font-size:14px;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere}
.mw-rr>b{font-size:16px}.mw-rr b{display:block}.mw-rr small{display:block;color:#4A5D78;font-size:12.5px}
.mw .mw-d{scroll-margin-top:10px}
#ttp .tt-dt{margin:4px 0;font-size:16px;font-weight:800}#ttp .tt-dt.old{margin:6px 0 10px;padding:8px 10px;background:#C62828;color:#fff;line-height:1.4;word-break:keep-all}#ttp .tt-dt.old b{display:block;font-size:16px;color:#fff}#ttp .tt-dt.old button{min-height:44px;margin-top:6px;background:#fff;color:#0C2240;border:0;font-weight:800}
@keyframes ttp-up{from{transform:translateY(48px);opacity:.4}}
@media (max-width:599px){.tt-g{grid-template-columns:minmax(0,1fr)}
.tt .tt-c{grid-template-columns:54px minmax(0,1fr) minmax(0,max-content);gap:0 8px;min-height:56px}.tt .tt-c.hot,.tt .tt-c:focus-visible{transform:none}
.tt .tt-c>b{font-size:18px}.tt .tt-c span b{display:block;font-size:16px;overflow:visible;-webkit-line-clamp:unset}.tt .tt-c span small{display:block;font-size:13.5px;overflow:visible;-webkit-line-clamp:unset}
.tt .tt-c span small .tt-nm{display:block}.tt-c .tt-nf{display:inline}
.tt-gt{display:block;max-width:104px;text-align:right;font-size:16px;font-weight:900;line-height:1.15;overflow-wrap:anywhere}.tt-gt small{display:block;font-size:11px;font-weight:700;color:#4A5D78}.tt-gt.long{max-width:120px;font-size:13px}
#ttp.on:not(.pin){display:none}#ttp.pin~#ttpbg{display:block;position:fixed;inset:0;z-index:59}
#ttp.pin:not(.fr):not(.big){display:flex;flex-direction:column;left:0!important;right:0;bottom:0;width:100%;max-width:100%;max-height:92vh;overflow:auto;overscroll-behavior:contain;border-width:3px 0 0;border-radius:14px 14px 0 0;animation:ttp-up .18s ease-out}
#ttp.pin:not(.fr):not(.big)>*{flex:none}
#ttp.pin:not(.fr):not(.big) .x{position:sticky;top:0;align-self:flex-end;margin-bottom:-48px;width:60px;height:48px;font-size:28px;border-radius:0 0 0 12px}
#ttp.pin:not(.fr):not(.big) img{width:100%;height:auto;max-height:38vh}
#ttp.pin:not(.fr):not(.big) .bt{position:sticky;bottom:0;margin:8px -12px -12px;padding:8px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #D5DEEA}
#ttp.pin:not(.fr):not(.big) .bt>*{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.2;padding:0 4px;word-break:keep-all}
#ttp.pin:not(.fr):not(.big) .bt>.es-home{flex-basis:100%;order:3}
#ttp.pin:not(.fr):not(.big) .bt>.go,#ttp.pin:not(.fr):not(.big) .bt>[data-b="bank.endgo"]{order:-1;flex:1 0 100%;min-height:54px;font-size:18px;font-weight:800}
#ttp.pin:not(.fr):not(.big) .bt>[data-b="bank.endgo"]~.go{order:0;flex:1 1 0;min-height:44px;font-size:14px}}
#ttp.pin .bt>.go,#ttp.pin .bt>[data-b="bank.endgo"]{order:-1;background:var(--꿀,#1E88E5);font-weight:800;color:#fff}#ttp.pin .bt>[data-b="bank.endgo"]~.go{order:0;background:#FFFFFF}
@media (min-width:600px){#ttp.pin .bt>button,#ttp.pin .bt>a{flex:1 1 auto}#ttp.pin .bt>.es-home{flex:1 1 180px}}
@media (max-width:599px) and (max-height:700px){#ttp.pin:not(.fr):not(.big) .bt{gap:5px;padding:6px 10px calc(6px + env(safe-area-inset-bottom))}#ttp.pin:not(.fr):not(.big) .bt>*{font-size:13px}#ttp.pin:not(.fr):not(.big) .bt>.go{min-height:46px;font-size:16px}}
@media (min-width:600px){#ttp.pin:not(.fr):not(.big){inset:0!important;margin:auto;width:min(620px,calc(100vw - 16px));height:fit-content;max-height:calc(100vh - 16px);overflow:auto}}
@media (min-width:1000px){#list button.tt-ans{padding:5px 18px;font-size:18px}.tt-ans b{display:inline-block;font-size:26px;margin-right:20px}.tt-ans .tt-who{font-size:13px}.tt-run button{flex:0 1 auto;padding:2px 18px;font-size:16px}.tt-run span{font-size:14px}}
@media (prefers-reduced-motion:reduce){#ttp.pin{animation:none!important}}
@media (min-width:600px){#ttp.pin:not(.fr):not(.big) .bt{position:sticky;bottom:0;background:#fff;padding:6px 0;border-top:1px solid #D5DEEA}}
#ttp.pin .tt-dt.old button{display:none}#ttp.fr .bt>.main{flex:1 1 100%;min-height:48px}#ttp .bt2{flex-wrap:wrap}#ttp .bt2>button{flex:1 1 28%}
#ttp.pin .bt>.bt-p,#ttp.pin .bt>.bt-m,#ttp.pin .bt>.bt-c,#ttp.pin:not(.fr):not(.big) .bt>.bt-p,#ttp.pin:not(.fr):not(.big) .bt>.bt-m,#ttp.pin:not(.fr):not(.big) .bt>.bt-c{display:flex;flex:1 0 100%;flex-wrap:wrap;gap:6px;padding:0;order:0}
#ttp.pin .bt>.bt-c,#ttp.pin:not(.fr):not(.big) .bt>.bt-c{order:2}#ttp.pin .bt>.bt-m,#ttp.pin:not(.fr):not(.big) .bt>.bt-m{order:3}
#ttp.pin .bt>.bt-c[hidden],#ttp.pin .bt>.bt-m[hidden],#ttp.pin:not(.fr):not(.big) .bt>.bt-c[hidden],#ttp.pin:not(.fr):not(.big) .bt>.bt-m[hidden]{display:none}
#ttp .bt .bt-p>*{flex:1 1 0;min-width:0;min-height:52px!important;margin:0;padding:2px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.2;font-size:16px;font-weight:800;word-break:keep-all;text-decoration:none;background:#FFFFFF;color:#0C2240;border:1px solid #B8C7DA}
#ttp .bt-p>.go,#ttp .bt-p>a.btn.go{background:var(--꿀,#1E88E5);color:#fff}#ttp .bt-p small{font-size:11px;font-weight:700;line-height:1.1}
#ttp.pin .bt>.bt-mb,#ttp.pin:not(.fr):not(.big) .bt>.bt-mb{flex:1 0 100%;order:1;min-height:44px;margin:0;padding:0;background:none;border:0;box-shadow:none;color:#0C2240;font-size:14px;font-weight:700;text-decoration:underline}
#ttp .bt-m>*,#ttp .bt-c>button{flex:1 1 40%;min-width:0;min-height:44px;margin:0;padding:0 6px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.2;font-size:14px;font-weight:700;background:#fff;color:#0C2240;border:1px solid #0C2240;word-break:keep-all}
#ttp .bt-c>button{background:#FFFFFF}
#ttp .tt-pic{margin:6px 0;font-size:14px;line-height:1.4;padding:6px 8px;background:#EAF4FF;color:#0C2240}
#ttp .tt-first{margin:4px 0}#ttp .tt-first button{min-height:44px;padding:0;background:none;border:0;box-shadow:none;color:#0C2240;font-size:15px;font-weight:800;text-decoration:underline;text-align:left}
#ttp .tt-home{margin:8px 0 0}#ttp .tt-home a{display:flex;width:100%}#ttp .tt-more{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#ttp .tt-more a{flex:1;display:flex;align-items:center;justify-content:center;min-height:44px;background:#fff;color:#0C2240;border:1px solid #B8C7DA;text-decoration:none;font-size:14px}
#ttp .nop0~.in{grid-column:1/-1}
@media (min-width:600px){#ttp:has(.nop0):not(.big){width:440px}#ttp.pin:has(.nop0):not(.fr):not(.big){width:min(460px,calc(100vw - 16px))}}
#list .tt-sum .tt-now{flex:1 1 auto;min-width:0;cursor:pointer;min-height:44px}
#list .tt-sum h1{display:block;white-space:normal;word-break:keep-all;font-size:20px;line-height:1.15}#list .tt-sum h1 small{display:block;font:700 13px/1.3 "Pretendard","Malgun Gothic",sans-serif}#list .tt-sum h1 em{font-size:26px}
#list .tt-sum .sub{font-size:13.5px;line-height:1.25;margin-top:2px;word-break:keep-all}#list .tt-sum>button{flex:none}
#list .tt-sum .tt-who{display:block;font-size:11.5px;line-height:1.2;margin-bottom:1px;word-break:keep-all}
#list .tt-sum .tt-unk{display:block;font-size:12px;line-height:1.3;margin-top:2px;word-break:keep-all}
@media (max-width:599px){#list .tt-sum h1{font-size:18px}#list .tt-sum h1 em{font-size:22px}}
@media (max-height:599px){#list .tt-sum .tt-who{display:none}}
@media (max-width:359px){#list .tt-sum>button{display:none}}
@media (max-width:359px) and (max-height:700px){#list .thead.tt-sum{min-height:0;margin-bottom:4px;padding-top:3px;padding-bottom:3px}#list .tt-sum .sub{font-size:12.5px;line-height:1.15;margin-top:0}#list .tt-sum .tt-who{font-size:11px;line-height:1.1;margin-bottom:0}#list .tt-run{margin-bottom:2px}}`;
  document.head.appendChild(css);


  const amt = s => { s = String(s || ''); const m = /(\d+)\s*억/.exec(s); if (m) return m[1] * 1e8; const n = /\d{1,3}(?:,\d{3}){2,}/.exec(s); return n ? +n[0].replace(/,/g, '') : 0; };
  const AUTO = ['#5C7C2E', '#8D5A2B', '#5F3DC4', '#495057'];
  let SR = null, SRk = null, SRm = null;
  function series() {
    const sw = H.shopMoney() + '|' + H.hostMoney();
    if (SR && SRk === D.대회사일정 && SRm === sw) return SR;
    SRk = D.대회사일정; SRm = sw;
    const out = C.큰대회.map(r => { const h = r.대회사 || /WPL|APL|APS|UPT|CENTER|CPM|에이피에스/i.test(r.이름), cut = h ? !H.hostMoney() : !H.shopMoney(); return { ...r, 이름: cut && r.이름_금액뺌 || r.이름, 왜: cut && r.왜_금액뺌 || (h ? H.cleanHost : H.cleanText)(r.왜), 날: {} }; }), put = (s, d, x) => (s.날[d] = s.날[d] || []).push(x), etc = {};
    for (const h of D.대회사일정) {
      let s = out.find(r => r.대회사 === h.이름 || (h.큰대회 && r.키 === h.큰대회)); if (!s) out.push(s = { 키: 'h' + out.length, 이름: h.이름, 색: AUTO[out.length % 4], 왜: h.왜 ? H.cleanHost(h.왜) : h.장소 ? h.장소 + '에서 열리는 대회사 일정입니다.' : '날마다 여는 곳이 다릅니다. 가기 전에 대회사에 확인하세요.', 날: {} });
      if (h.장소) s.곳 = h.장소; h.일정.forEach(r => { if (r && r.날짜 && r.이름) put(s, r.날짜, { 시작: r.시작, 이름: r.이름, 핵심: !s.핵심 || new RegExp(s.핵심, 'i').test(r.이름) && !/satellite/i.test(r.이름), 보장: r.보장 }); });
    }
    for (const t of OH.base.all()) {
      const p = OH.base.pubById[t.펍], s = out.find(r => r.찾기 && new RegExp(r.찾기, 'i').test(H.raw(t).이름 || ''));
      const nm = H.shown(t).이름, r0 = H.raw(t), x = { 시작: t.시작, 이름: nm, 펍: p.이름, 핵심: true, 보장: H.shown(t).보장 };
      if (s) { if (!(s.대회사 && (s.날[t.날짜] || []).some(y => y.시작 === x.시작 && y.이름 === x.이름))) put(s, t.날짜, x); }
      else if (amt(r0.보장) >= 1e7) { const k = r0.이름; if (!etc[k]) out.push(etc[k] = { 키: 'e' + out.length, 이름: nm.length > 24 ? short(nm) : nm, 색: AUTO[out.length % 4], 왜: '', 곳: p.이름, 돈: H.gtdText(t), 날: {} }); put(etc[k], t.날짜, x); }
    }
    out.forEach(s => { if (!s.곳) return; const d = Object.keys(s.날).sort(); s.왜 = s.곳 + ' · ' + md(d[0]) + (d.length > 1 ? '~' + md(d[d.length - 1]) : '') + (s.돈 ? ' · ' + s.돈 : ''); });
    return SR = out.filter(s => Object.keys(s.날).length);
  }

  const short = k => { const x = k.replace(/[\d,]{8,}\s*GTD/i, '').replace(/\s+/g, ' ').trim() || k; if (x.length <= 24) return x; const c = x.slice(0, 23), i = c.lastIndexOf(' '); return (i > 11 ? c.slice(0, i) : c) + '…'; };
  const link = n => { const l = C.연동.find(([re]) => new RegExp(re, 'i').test(n || '')); return l ? { 이름: l[1], 색: l[2] } : null; };
  const ORD = ['1주차', '2주차', '3주차', '4주차', '5주차', '6주차'], monday = d => addDay(d, -((dOf(d).getDay() + 6) % 7));
  const span = s => { const k = Object.keys(s.날).sort(), a = k[0], b = k[k.length - 1]; return a === b ? md(a) : md(a) + '~' + md(b); };

  function theme(w) {
    const e = addDay(w, 6), big = series().filter(s => s.왜 && C.큰대회.some(r => r.키 === s.키)), ks = s => Object.keys(s.날).sort();
    const now = big.filter(s => ks(s).some(d => d >= w && d <= e)).slice(0, 2).map(s => { const k = ks(s), last = k[k.length - 1]; return s.이름 + (k.length > 1 && last <= e && last >= w ? ' 마지막 날까지' : ''); });
    const next = e < OH.TODAY ? [] : big.filter(s => { const k = ks(s); return k[0] > e && k[0] <= addDay(e, 7); }).slice(0, 2).map(s => s.이름);
    return (now.length ? now.join(' · ') : '') + (next.length ? (now.length ? ' / ' : '') + '다음 주 ' + next.join(' · ') + ' 시작' : '');
  }
  let wk = null, day = null, jump = false, favOnly = false, restOpen = false, perk = false, newb = false;

  const feeW = t => tier(t) || H.feeText(H.shown(t).참가비);
  const tier = t => { const c = t.조건 || {}; return c.첫값 != null || c.첫값1 != null ? (H.feeOf ? H.feeOf(t) : C.참가비(t, H.feeWon)) : ''; };
  const favs = () => OH.ON('mine') && OH.BLOCKS.mine.favs ? OH.BLOCKS.mine.favs() : [];
  const isOld = () => !OH.PIN && !!D.기준 && D.기준 < OH.TODAY;
  const hasPerk = t => H.condPerks(t).length > 0 && !H.isOver(t);


  const NEWB = /신규|첫\s*방문|처음\s*(?:오|방문)|첫\s*바(?:이)?인?(?:\s*은)?\s*무료|프리\s*롤(?!\s*칩)/;
  const newWhy = t0 => { const t = H.shown(t0), a = [].concat(t.조건 && t.조건.혜택 || []).filter(x => NEWB.test(x) && !/제외|불가/.test(x)); if (H.feeLow(t) === 0 && /^(?:무료|free)/i.test(String(t.참가비 || '').trim())) a.unshift('참가비 ' + H.feeText(t.참가비)); return a; };
  const isNew = t => !H.isOver(t) && newWhy(t).length > 0;


  const WD = '월화수목금토일';
  function repeatOn(text, d) {
    let s = String(text || '').replace(/\s+/g, '').toUpperCase(); if (!s) return false;
    const w = (dOf(d).getDay() + 6) % 7, holi = (C.공휴일 || []).includes(d);
    if (/격주|매월|첫째|둘째|셋째|넷째|마지막/.test(s) || /제외|휴무/.test(s) && !/주말(제외|휴무)/.test(s)) return false;
    if (/평일|주말(제외|휴무)/.test(s)) return w < 5 && !holi;
    s = s.replace(/\(.*?\)/g, '');
    if (/^(매일|EVERYDAY|DAILY)$/.test(s)) return true;
    if (/^(매주)?주말$/.test(s)) return w > 4;
    s = s.replace(/매주|요일/g, '');
    const days = new Set();
    s = s.replace(/([월화수목금토일])[~\-–]([월화수목금토일])/g, (_, a, b) => { for (let i = WD.indexOf(a); ; i = (i + 1) % 7) { days.add(i); if (i === WD.indexOf(b)) break; } return ''; });
    if (!/^[월화수목금토일,·\/&]*$/.test(s)) return false;
    for (const c of s) if (WD.includes(c)) days.add(WD.indexOf(c));
    return days.has(w);
  }

  function repeats(d) {
    if (d < OH.TODAY || d > addDay(OH.TODAY, 7)) return [];
    const posted = new Set(OH.base.toursOf(null, d).map(t => t.펍)), seen = new Set(), from = addDay(OH.TODAY, -7);
    return OH.base.all().filter(t => t.반복 && t.날짜 < d && t.날짜 <= OH.TODAY && t.날짜 >= from)
      .sort((a, b) => b.날짜.localeCompare(a.날짜))
      .filter(t => {
        const n = String(t.이름 || ''), k = t.펍 + '|' + n.replace(/\(.*?\)|\s/g, '') + '|' + t.시작; if (seen.has(k)) return false; seen.add(k);
        if (posted.has(t.펍) || OH.base.closedOn(t.펍, d) || !repeatOn(t.반복, d)) return false;
        const mon = /(\d{1,2})월/.exec(n); if (mon && +mon[1] !== +d.slice(5, 7)) return false;
        if (/크리스마스|X-?MAS|CHRISTMAS|\d{1,2}\/\d{1,2}|\d{1,2}월\s*\d{1,2}일/i.test(n)) return false;
        if (t.새틀 || /새틀|SATELLITE/i.test(n)) { const l = link(n), h = l && D.대회사일정.find(h => h.이름 === l.이름); if (h && h.기간.끝 <= d) return false; }
        return true;
      }).filter((t, i, L) => !L.some((o, j) => o.펍 === t.펍 && (j < i && t.시작 && ['시작', '참가비', '보장', '레지마감'].every(k => H.raw(o)[k] === H.raw(t)[k]) || !t.시작 && o.시작 && H.raw(o).이름 === H.raw(t).이름))).sort(H.byTime);
  }
  function repeatBox(d) {
    if (d === OH.TODAY && !isOld()) return '';
    let a = repeats(d); if (favOnly && favs().length) { const f = favs(); a = a.filter(t => f.includes(t.펍)); }
    if (!a.length) return '';
    const row = t => `<button class="mw-rr" data-pub="${esc(t.펍)}"><b>${esc(t.시작 || (t.이벤트 ? '이벤트' : '미정'))}</b><span><b>${OH.h.plg(OH.base.pubById[t.펍])}${esc(OH.base.pubById[t.펍].이름)}</b>${esc(H.shown(t).이름 || '대회')}${(a => a ? `<small>${esc(a)}</small>` : '')([feeW(t) ? '참가비 ' + feeW(t) : H.noMoney(t) ? '' : '참가비 표기 없음', H.gtdText(t)].filter(Boolean).join(' · '))}<small>${md(t.날짜)} 포스터에 '${esc(t.반복)}'</small></span></button>`;
    return `<div class="mw-r"><h4>매일 여는 대회 · ${d === OH.TODAY ? '오늘' : md(d)} 포스터 전 ${a.length}개</h4><p>지난 포스터에 요일이 적힌 대회입니다. <b>확정이 아닙니다.</b> ${H.shopMoney() ? '시간과 참가비가' : '시간과 참가 조건이'} 바뀔 수 있으니 가기 전에 매장에 확인해 주세요.</p>${/-12-31$/.test(d) || ((window.OH_MONTH || {}).공휴일 || []).includes(d) ? '<p><b>연휴라 평소와 다를 수 있음</b></p>' : ''}${H.more(a, 'rp' + d, row)}</div>`;
  }
  function dayBody(d) {
    const f = favs(), only = favOnly && f.length;
    let a = H.inOrder(OH.base.toursOf(null, d)); if (only) a = a.filter(t => f.includes(t.펍));
    return `${OH.ON('mine') ? `<button class="mw-fav ${favOnly ? 'on' : ''}" data-b="month.fav" aria-pressed="${favOnly}">★ 즐겨찾기만${f.length ? ' ' + f.length : ''}</button>${favOnly && !f.length ? '<div class="st dim">아직 즐겨찾기한 펍이 없습니다. 펍 화면의 ☆ 를 눌러 주세요.</div>' : ''}` : ''}${only ? (a.length ? '' : '<div class="st dim">즐겨찾기한 매장의 이날 포스터는 아직 없습니다</div>') : H.hostBlock(d)}${H.more(a, 'mw' + d + (only ? 'f' : ''), H.oRow)}${repeatBox(d)}${d > OH.TODAY ? H.laterNote : ''}`;
  }
  function quickDays() {
    const T = OH.TODAY, next = w => { for (let i = 1; i <= 7; i++) if (dOf(addDay(T, i)).getDay() === w) return addDay(T, i); };
    const ds = [...new Set([addDay(T, 1), next(6), next(0)])].sort();
    return `<div class="mw-q">${ds.map(d => `<button data-b="month.go" data-d="${d}">${d === addDay(T, 1) ? '내일' : DOW[dOf(d).getDay()] + '요일'} ${md(d)}</button>`).join('')}</div>`;
  }

  function weekPanel(w, no) {
    const ds = [0, 1, 2, 3, 4, 5, 6].map(i => addDay(w, i)), ss = series().filter(s => ds.some(d => s.날[d])), T = OH.TODAY;
    const top = ss.slice(0, 2).map(s => s.이름).join(' · ');
    const rows = ds.map(d => {
      const n = H.numOf(OH.base.toursOf(null, d)), my = ss.filter(s => s.날[d]), open = day === d;
      const li = my.map(s => {
        const all = s.날[d].slice().sort((a, b) => (a.시작 || '99').localeCompare(b.시작 || '99')), key = all.filter(x => x.핵심), use = key.length ? key : all;
        const pubs = [...new Set(all.map(x => x.펍).filter(Boolean))], ti = [...new Set(use.map(x => x.시작).filter(Boolean))];
        const whatH = w => esc(w).split(/(, | · )/).map(x => { const p = OH.base.pubs.find(p => esc(p.이름) === x.replace(/ 외 \d+곳$/, '')); return p ? '<span style="white-space:nowrap">' + OH.h.plg(p) + x + '</span>' : x; }).join('');
        const what = s.대회사 ? use.slice(0, 2).map(x => (x.시작 ? x.시작 + ' ' : '') + x.이름.replace(/^APL WINTER GAMES\s*(#\d+\s*)?/i, '')).join(' / ') + (all.length > 2 ? ` 등 ${all.length}개` : '') : (pubs.length > 12 ? pubs.slice(0, 10).join(', ') + ` 외 ${pubs.length - 10}곳` : pubs.join(', ')) + (ti.length ? ' · ' + ti.join(', ') : ' · 시간 미정');
        return `<li style="--c:${s.색}"><i></i><b>${esc(s.이름)}</b> <small>${s.대회사 ? esc(what) : whatH(what)}</small></li>`;
      }).join('');
      const more = n ? `대회 ${n}개${open ? ' ▴' : ' ▾'}` : my.length ? (open ? '▴' : '▾') : '';
      return `<button class="mw-d ${open ? 'on' : ''}" data-b="month.day" data-d="${d}" aria-expanded="${open}"><b>${md(d)}<small class="${i7(d)}">${DOW[dOf(d).getDay()]}${d === T ? ' 오늘' : ''}</small></b><ul>${li || `<li><small>${d < T ? '지난 날' : n ? '대회' : '아직 올라온 일정 없음'}</small></li>`}</ul><span>${more}</span></button>
        ${open ? `<div class="mw-in"><button class="mw-up" data-b="month.top">▴ 달력으로 돌아가기</button>${dayBody(d)}</div>` : ''}`;
    }).join('');
    return `<section class="mw" id="mw"><h2>${no} (${md(ds[0])}~${md(ds[6])})</h2>${top ? `<p class="mw-t">${esc(theme(w) || top)}</p>` : ''}
      ${ss.map(s => `<div class="mw-s" style="--c:${s.색}"><b>${esc(s.이름)}</b><em>${span(s)}</em><br>${esc(s.왜)}</div>`).join('') || '<div class="st dim">이 주에 올라온 큰 대회는 아직 없습니다</div>'}
      <h3>날짜별 · 누르면 그날 대회가 모두 나옵니다</h3>${rows}</section>`;
  }
  const i7 = d => dOf(d).getDay() === 6 ? 'mo-sat' : dOf(d).getDay() === 0 ? 'mo-sun' : '';

  const 짧게 = n => { const s = String(n).replace(/\(.*?\)/g, '').replace(/^.*\s·\s/, '').replace(/^THE\s+/i, '').replace(/\s*(CHAMPIONSHIP|TOURNAMENT|SERIES|EVENT|챔피언십|시리즈|마스터즈)\s*(?=$|[IVX]+$)/i, ' ').replace(/^UPT (굿바이).*/, 'UPT $1').replace('풀팟×APS 전국 예선', '풀팟 APS예선').replace(/\s+\S*…$/, '').replace(/^POWERHOUSE.*/, 'POWER HOUSE').replace(/BOUNTY.*/i, '바운티').trim(); return s || n; };
  function cal() {
    S.cal = 'month'; SR = null; const T = OH.TODAY, ym = S.calAt.slice(0, 7), a = ym + '-01'; const weeks = []; for (let w = monday(a); w.slice(0, 7) <= ym; w = addDay(w, 7)) weeks.push(w);
    const dflt = weeks.includes(monday(S.day)) && S.day.slice(0, 7) === ym ? monday(S.day) : weeks[0];
    if (!weeks.includes(wk)) { wk = dflt; day = null; }
    const all = series();
    const body = weeks.map((w, n) => {
      const ds = [0, 1, 2, 3, 4, 5, 6].map(i => addDay(w, i)), lanes = [], bars = [];
      for (const s of all) for (let i = 0; i < 7; i++) {
        if (!s.날[ds[i]]) continue; let j = i; while (j < 6 && s.날[ds[j + 1]]) j++;
        let L = lanes.findIndex(x => x <= i - 1); if (L < 0) L = lanes.push(-1) - 1; lanes[L] = j;
        const l = i === 0 && s.날[addDay(w, -1)], r = j === 6 && s.날[addDay(w, 7)];
        bars.push(`<button class="mo-b ${l ? 'l' : ''} ${r ? 'r' : ''} ${j - i < 2 ? 'n' : ''}" style="grid-column:${i + 2}/${j + 3};grid-row:${L + 2};background:${s.색}" data-b="month.week" data-w="${w}" title="${esc(s.이름)} ${span(s)}">${esc(j - i < 2 ? 짧게(s.이름) : s.이름).replace('K스타오디션', 'K스타<wbr>오디션')}</button>`); i = j;
      }
      const th = theme(w); return `<div class="mo-g mo-w ${w === wk ? 'on' : ''}">${th ? `<div class="mo-th" style="grid-row:${lanes.length + 2}">${esc(th)}</div>` : ''}<button class="mo-wk" style="grid-row:1/${lanes.length + (th ? 3 : 2)}" data-b="month.week" data-w="${w}" aria-label="${ORD[n]} 보기">${ORD[n]}<small>보기 ▾</small></button>
        ${ds.map((d, i) => { const c = H.numOf(OH.base.toursOf(null, d)); return `<button class="mo-d ${i7(d)} ${d === T ? 'now' : ''} ${d < T ? 'past' : ''} ${d.slice(0, 7) !== ym ? 'out' : ''}" style="grid-column:${i + 2}" data-b="month.day" data-d="${d}" data-w="${w}" aria-label="${H.dayLabel(d)} 대회 ${c}개"><i>${+d.slice(8)}</i><small>${c && d >= T ? c + '개' : ''}</small></button>`; }).join('')}${bars.join('')}</div>`;
    }).join('');
    return `${quickDays()}<div class="mo"><div class="mo-h"><button data-b="month.move" data-n="-1" aria-label="앞 달">‹</button><h1>${+ym.slice(0, 4)}년 ${+ym.slice(5)}월</h1><button class="mo-t" data-b="month.move" data-n="0">이번 달</button><button data-b="month.move" data-n="1" aria-label="다음 달">›</button></div>
      <div class="mo-g mo-dw"><span></span>${['월', '화', '수', '목', '금', '토', '일'].map((x, i) => `<span class="${i === 5 ? 'mo-sat' : i === 6 ? 'mo-sun' : ''}">${x}</span>`).join('')}</div>${body}</div>
      ${weekPanel(wk, ORD[weeks.indexOf(wk)])}<div class="note">막대 = 여러 날 이어지는 대회나 ${H.shopMoney() ? 'GTD 1,000만 이상' : '규모가 큰'} 대회 · 숫자 = 지금까지 올라온 대회 수 · 가기 전에 주최 측에 확인해 주세요</div>${OH.slot('calEnd')}`;
  }


  const okPic = t => /^(https:\/\/overlayhunter\.kr\/|front\/m\/|\/api\/pic\/[\w-]{24}$)/.test(t.사진 || '');
  const tiny = new Set(OH.D.작은그림 || []), small = u => { const n = (/(?:^|\/)p\/([\d-]+\/[\w-]+)\.jpg/.exec(u || '') || [])[1]; return n && tiny.has(n) ? `front/p/${n}s.webp` : big2s(u); }, big2s = u => String(u || '').replace(/^(front\/m\/.+)\.webp$/, '$1s.webp');

  const ORD_P = (OH.D.포스터순서 && OH.D.포스터순서.length ? OH.D.포스터순서 : ['다산 로티', '청량리 T9', '의정부 베가라운지']).filter(n => !/야자수/.test(n));
  const ord = t => { const n = OH.base.pubById[t.펍].이름, u = t.사진 || '', m = /\/(?:p|m)\/([\d-]+)\/(\d+)/.exec(u), k = m && m[1] === OH.TODAY ? +m[2] + (u[0] === 'f' ? 0 : 1000) : null; if (/야자수/.test(n)) return 5000 + (k ?? 999); if (k != null) return k; const i = ORD_P.findIndex(x => n.startsWith(x) || x.startsWith(n)); return 2000 + (i < 0 ? 500 : i); };
  let at = 0, auto = 0, listMode = false;

  const frontT = x => x.찾기 ? OH.base.all().filter(t => t.날짜 >= OH.TODAY && new RegExp(x.찾기).test(t.이름 || '')).sort((a, b) => a.날짜 < b.날짜 ? -1 : a.날짜 > b.날짜 ? 1 : H.byTime(a, b)) : [];
  const 새앞 = L => L.filter(x => x.한장).reverse().sort((a, b) => b.시작.localeCompare(a.시작)).concat(L.filter(x => !x.한장));
  const fronts = () => 새앞(OH.D.앞포스터 || []).filter(x => x.시작 <= OH.TODAY && OH.TODAY <= x.끝).filter(x => { if (x.시작 !== x.끝) return true; const t = frontT(x)[0]; return !t || t.날짜 !== OH.TODAY || H.canGo(t); }).map(x => ({ 앞: 1, id: '', 사진: x.사진, 이름: x.이름, x }));
  const fDays = x => { const f = s => `${+s.slice(5, 7)}/${+s.slice(8)}`; return x.시작 === x.끝 ? f(x.시작) : `${f(x.시작)}~${f(x.끝)}`; };
  let P0 = [];
  function picks() {
    const big = fronts().filter(o => o.x.찾기).map(o => new RegExp(o.x.찾기)), all = OH.base.toursOf(null, OH.TODAY).filter(okPic).filter(t => !big.some(r => r.test(t.이름 || ''))), open = all.filter(H.canGo);
    const seen = new Set(), src = open.slice().sort((a, b) => ord(a) - ord(b) || H.byTime(a, b)), out = src.filter(t => !seen.has(t.사진) && seen.add(t.사진));
    return out;
  }
  const state = H.stateOf;
  function reco() {
    const Q = picks(), sp = OH.ON('spon') && OH.BLOCKS.spon.has, F = fronts().filter(o => !sp || !sp(o.x)), P = P0 = F.concat(Q); if (!P.length || (P.length < 3 && !F.length)) return ''; at %= P.length;
    return `<section class="rc" id="rc" aria-label="오늘의 추천 포스터"><div class="rc-t"><span>오늘의 추천 포스터</span>${Q.length ? `<small>마감 전 매장 ${new Set(Q.map(t => t.펍)).size}곳</small>` : ''}</div>
      <div class="rc-s">${P.map((t, i) => `<button data-b="month.pick" data-i="${i}" data-id="${esc(t.id)}" aria-label="${esc(t.앞 ? t.이름 : OH.base.pubById[t.펍].이름)} 포스터" data-p="${esc(small(t.사진))}" data-o="${esc(t.사진)}"></button>`).join('')}</div>
      ${P.length < 2 ? '' : `<button class="rc-a" style="left:8px" data-b="month.turn" data-n="-1" aria-label="앞 포스터">‹</button><button class="rc-a" style="right:8px" data-b="month.turn" data-n="1" aria-label="다음 포스터">›</button>`}<div class="rc-c"></div></section>`;
  }

  let rcSeen = false;
  const fill = box => { const w = innerWidth < 600 ? 1 : 3; box.querySelectorAll('.rc-s button').forEach(el => { if (el.firstChild || +el.dataset.k > w) return; const i = new Image(); i.alt = ''; i.onerror = () => { i.onerror = null; if (el.dataset.o && el.dataset.o !== el.dataset.p) i.src = el.dataset.o; }; i.src = el.dataset.p; el.append(i); }); };
  const rcEye = new IntersectionObserver(es => { const e = es[es.length - 1]; rcSeen = e.isIntersecting; if (rcSeen) fill(e.target); });
  function turn() {
    const box = document.getElementById('rc'); if (!box) return;
    const b = [...box.querySelectorAll('.rc-s button')], n = b.length; at = (at % n + n) % n;
    b.forEach((el, i) => { let d = i - at; if (d > n / 2) d -= n; if (d < -n / 2) d += n; const k = Math.min(Math.abs(d), 4); el.dataset.k = k;
      el.style.transform = `translateX(${d * 78}%) scale(${[1, .8, .66, .55, .5][k]})`; el.style.zIndex = 10 - k; el.style.opacity = k > 3 ? 0 : 1; el.style.filter = k ? 'brightness(.55)' : ''; el.style.pointerEvents = k > 3 ? 'none' : ''; el.tabIndex = k ? -1 : 0; });
    if (!box.dataset.eye) { box.dataset.eye = 1; rcEye.disconnect(); rcEye.observe(box); }
    if (rcSeen) fill(box);
    const o = P0[at]; if (o && o.앞) { box.querySelector('.rc-c').innerHTML = `<span class="rc-k" style="background:#5F7189">대회사</span><b>${esc(o.이름)}</b><div class="rc-n">${esc(o.x.곳)}</div><div class="rc-n">${fDays(o.x)}</div>${o.x.글 ? `<div class="rc-n rc-f">${esc(o.x.글)}</div>` : ''}`; return; }
    const t = OH.base.tourById(b[at].dataset.id), l = link(t.이름), s = state(t);
    box.querySelector('.rc-c').innerHTML = `<span class="rc-k" style="background:${l ? l.색 : '#5F7189'}">${l ? esc(l.이름) + ' 연동' : '펍 대회'}</span><b>${OH.h.plg(OH.base.pubById[t.펍])}${esc(OH.base.pubById[t.펍].이름)}</b><div class="rc-n">${esc(H.shown(t).이름)}</div><div class="rc-n">${t.시작 ? esc(t.시작) + ' 시작' : '시작 시간 미정'}${s ? ' · ' + s : ''}</div>${feeW(t) ? `<div class="rc-n rc-f">참가비 ${esc(feeW(t))}</div>` : ''}`;
  }
  setInterval(() => { const b = document.getElementById('rc'); if (!b || document.hidden || b.matches(':hover') || (pop.classList.contains('pin'))) return; if (innerWidth < 600 && ++auto > 12) return; at++; turn(); }, 3500);


  const man = H.man, bare = (x, l) => l && x.toUpperCase().startsWith(l.이름.toUpperCase() + ' ') ? x.slice(l.이름.length + 1) : l ? x.replace(/^(?:\d+\s*(?:TH|회)\s*)?(?:THE HOLDEM MASTERS|더 홀덤 마스터즈)\s+(?=\S)/i, '') : x;
  const feeS = t0 => { const t = H.shown(t0); if (/\(베트남 동\)/.test(t.참가비 || '')) return String(t.참가비).replace(/\s*\((?!베트남 동)[^()]*\)/g, ''); if (H.feeWon(t) != null && !/첫\s*바|리바/.test(t.참가비)) return H.wonText(H.feeWon(t)); if (/^free$/i.test(String(t.참가비 || '').trim())) return '무료'; const x = String(t.참가비 || '').replace(/\(.*?\)/g, '').split(/\s+(?:or|\/)\s+/i)[0].replace(/\b(\d{1,3}),?0000?\b(?!\d)/g, (a, n) => { const v = +a.replace(/,/g, ''); return v >= 1e4 && v % 1e4 === 0 ? v / 1e4 + '만' : a; }).replace(/^매장\s*시설\s*이용료\s*/, '').replace(/\s+/g, ' ').trim(); const y = x.replace(/^(?:매장|야자수)\s*이용권/, '이용권'); return y && y.length <= 9 ? y : ''; };
  const gtdFirst = t => { const n = String(t.이름 || '대회'), g0 = String(t.보장 || '').trim(), g = man(g0); if (!g || g.length > 18) return n; const rest = n.replace(g0, '').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim(); return rest ? g + ' · ' + rest : g; };
  const st2 = t => { return state(t); };
  let dup = {};
  const chip = t => { const l = link(t.이름), v = H.shown(t), s = st2(t), p = OH.base.pubById[t.펍], done = !H.canGo(t), left = C.남음(t, H), g = man(v.보장).replace(/TOTAL|GTD/gi, '').trim(), first = tier(t);
    return `<button class="tt-c ${done ? 'done' : p.등급 === '가맹' ? 'ga' : ''}" data-b="month.show" data-id="${esc(t.id)}" style="${l ? '--c:' + l.색 : ''}"><b>${esc(t.시작 || (t.이벤트 ? '이벤트' : '미정'))}${s ? `<u class="${{ '참가 가능': 'ok', '참가 가능 예상': 'ok', '마감 임박': 'hu' }[s] || ''}" title="${s}">${{ '참가 가능': '가능', '참가 가능 예상': '가능 예상', '마감 임박': '임박', '종료': '종료', '레지 마감': '마감', '마감 예상': '마감 예상', '시작함': '시작함' }[s]}</u>` : ''}</b><span><b>${OH.h.plg(p)}${esc(p.이름)}</b><small>${((c, g) => done || left ? '' : c != null ? `<i class="tt-dl">마감 ${H.clock(c)}</i> ` : g != null ? `<i class="tt-dl">마감 예상 ${H.clock(Math.round(g / 5) * 5)}쯤</i> ` : '')(H.closeMin(t), H.guessClose(t))}${(f => first ? `<em>${first}</em> ` : f ? `<em>참가 ${esc(f)}</em> ` : v.참가비 ? '<em class="tt-nf">참가비는 눌러서 보기</em> ' : H.noMoney(t) ? '' : '<em class="tt-nf">참가비 표기 없음</em> ')(feeS(t))}${l && !(t.대회사 && String(p.이름).toUpperCase().includes(l.이름.toUpperCase())) ? `<i>${esc(l.이름)}</i> ` : ''}<span class="tt-nm ${t.대회사 ? 'host' : ''} ${dup[t.펍 + t.시작] > 1 ? 'dup' : ''}">${esc(gtdFirst({ 이름: bare(String(v.이름 || '대회'), l), 보장: v.보장 }))}</span></small>${perk && hasPerk(t) ? `<small class="tt-pk">${v.조건.혜택.map(esc).join('<br>')}</small>` : newb ? `<small class="tt-pk">${newWhy(t).map(x => esc(H.lvWord(x))).join('<br>')}</small>` : ''}${left ? `<em class="tt-left">${left}</em>` : ''}${OH.slot('chipLine', t)}</span>${g ? `<strong class="tt-gt${String(g).length > 12 ? ' long' : ''}">${esc(g)}${H.noMoney(t) ? '' : `<small>${(u => /KRW|Ticket Valued SEATS/i.test(g) ? '' : u === '단위 표기 없음' ? 'GTD<br>' + u : u ? u + ' GTD' : 'GTD')(H.gtdUnit(t))}</small>`}</strong>` : ''}</button>`; };
  let pastOpen = false;
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('tt-past')) pastOpen = e.target.open; }, true);
  function table(ts, mid) {
    const oB = !perk && !newb && !S.fr && !S.ft && !S.fw && OH.ON('online') ? OH.BLOCKS.online : null, on = oB && oB.today ? oB.today() : [];
    dup = {}; ts.forEach(t => dup[t.펍 + t.시작] = (dup[t.펍 + t.시작] || 0) + 1);

    const m = t => H.startMin(t) ?? 9999, G = [['새벽', '6시 전', t => m(t) < 360], ['낮', '18시 전', t => m(t) >= 360 && m(t) < 1080], ['저녁', '18시~21시', t => m(t) >= 1080 && m(t) < 1260], ['밤', '21시 뒤', t => m(t) >= 1260 && m(t) < 9999], ['시간 미정·매장 이벤트', '', t => m(t) === 9999]];
    const ls = [...new Map(ts.map(t => link(t.이름)).filter(Boolean).map(l => [l.이름, l])).values()];
    const all = H.inOrder(ts), none = t => m(t) === 9999, late = t => !none(t) && H.isLate(t), of = f => all.filter(f), T4 = G.map(([n, s, f]) => [n, s, of(t => f(t) && !late(t)), on.filter(x => f({ 시작: x.시작 }))]);
    const R = [...T4.slice(0, -1), ['지난 대회', H.lateName(of(late)), of(late), []], T4[T4.length - 1]].filter(r => r[2].length || r[3].length);
    let c = 0; const at0 = Math.max(0, R.findIndex(r => (c += r[2].length) >= 4));
    const one = t => t.온라인 ? oB.chip(t) : chip(t), mix = (a, o) => { const r = a.slice(); o.forEach(x => { const i = r.findIndex(t => !t.온라인 && m(t) > x.분); r.splice(i < 0 ? r.length : i, 0, x); }); return r; };
    const grid = (n, a) => `<div class="tt-g">${ts.length > 150 ? H.more(a, 'tt' + n, one) : a.map(one).join('')}</div>`;
    return `<section class="tt" id="tt">${R.map(([n, s, a, o], i) => { if (!a.length && !o.length) return ''; const head = `${[n, a.length ? a.length + '개' : ''].filter(Boolean).join(' ')}${o.length ? `${a.length ? ' ·' : ''} 온라인 ${o.length}개` : ''} <small>${s}</small>`; return (n === '지난 대회' ? `<details class="tt-past"${pastOpen || R.length === 1 ? ' open' : ''}><summary>${head}</summary>${grid(n, a)}</details>` : `<h3>${head}</h3>${grid(n, o.length ? mix(a, o) : a)}`) + (i === at0 ? mid || '' : ''); }).join('')}
      <div class="tt-l">${ls.map(l => `<span><i style="background:${l.색}"></i>${esc(l.이름)}</span>`).join('')}<span><i style="background:#A9B8CC"></i>펍 자체 대회</span>${ts.some(t => OH.base.pubById[t.펍].등급 === '가맹') ? '<span><i style="background:#EAF4FF;border:1px solid #A9B8CC"></i>오사방 제휴 펍</span>' : ''}${on.length ? '<span><i class="tt-onk"></i>온라인 앱 새틀(게임머니, 현금 아님)</span>' : ''}</div>${on.length && oB.store ? oB.store(on) : ''}<div class="tt-l">${H.shopMoney() || ts.some(t => H.gtdText(t) && (!H.noMoney(t) || /GTD/i.test(H.gtdText(t)))) ? '<span><b>GTD</b> 주최 측이 최소한 이만큼은 시상하겠다고 약속한 크기</span>' : ''}<span><b>가능</b> 시작했지만 아직 참가할 수 있음</span><span><b>임박</b> 레지 마감 1시간 안</span><span><b>가능 예상</b> 마감이 레벨로만 적혀 시각을 셈한 것(시각 뒤에 '쯤')</span>${ts.some(t => /\d\s*[A-Z]{1,4}\b/.test(feeS(t))) ? '<span><b>참가 5T·6BTT</b> 매장마다 따로 쓰는 이용권·포인트 단위. 값은 매장에 확인</span>' : ''}</div></section>`;
  }

  function nextDay() { const d = addDay(OH.TODAY, 1), k = H.numOf(OH.base.toursOf(null, d)); return `<button class="tt-nx" data-b="month.go" data-d="${d}">${md(d)}(${DOW[dOf(d).getDay()]}) 대회 ${k ? k + '개 ' : ''}보기 ›</button>`; }

  function answer(ts, all, brief) {
    const open = H.goList(ts), n = open.length, old = isOld(), T = OH.TODAY;
    const what = perk ? '혜택 있는 대회' : newb ? '처음 가기 좋은 대회' : ts.length < all.length ? '고른 대회' : '홀덤 대회', head = `${old ? '지금까지 올라온 ' + (what === '홀덤 대회' ? '대회' : what) : '오늘 ' + what} ${H.numOf(ts)}개`;
    const date = `${md(T)}(${DOW[dOf(T).getDay()]})`;
    const unk = ts.filter(t => !t.이벤트 && H.startMin(t) == null && H.canGo(t) && !open.includes(t)).length;
    const box = (attr, h1, sub, only) => `<div class="thead tt-sum"><div${attr ? ` class="tt-now" role="button" tabindex="0" ${attr}` : ' class="tt-now"'}><small class="tt-who">오늘 갈 수 있는 홀덤 대회와 펍을 찾는 곳</small><h1>${h1}</h1><div class="sub">${date}${sub}</div>${unk && !only ? `<small class="tt-unk">시작 시간 확인 필요 ${unk}개는 따로</small>` : ''}</div><button data-b="month.list">시작 빠른<br>차례로 보기</button></div>`;
    if (!ts.length) return box('', `${old ? '지금까지 올라온 대회' : perk ? '혜택 있는 대회' : newb ? '처음 가기 좋은 대회' : all.length ? '고른 대회' : '오늘 홀덤 대회'} <em>0개</em>`, '');
    if (!n && unk && unk === H.numOf(ts)) return box('', `시작 시간 확인이 필요한 대회 <em>${unk}개</em>`, ' · 매장에 먼저 물어보세요', true);
    if (!n) return box(`data-b="month.go" data-d="${addDay(T, old ? 0 : 1)}"`, `<small>${head}</small>지금 갈 수 있는 대회가 없습니다`, ` · ${old ? '매일 여는 대회 보기' : '내일 대회 보기'} ›`);
    let best = null;
    for (const t of open) { if (OH.PIN || t.날짜 !== T) break; const c = H.closeMin(t), k = c ?? H.guessClose(t); if (k != null && k > H.nowMin() && (!best || k < best.k)) best = { t, k, g: c == null }; }
    return box('data-b="month.now"', `<small>${head} 중</small>지금 갈 수 있는 대회 <em>${n}개</em>`,
      best ? ` · 가장 빨리 마감 <span class="tt-fast">${brief ? '' : OH.h.plg(OH.base.pubById[best.t.펍]) + esc(OH.base.pubById[best.t.펍].이름) + ' '}${(C.남음(best.t, H) || '').replace(/ \(.*\)$/, '') || H.clock(best.g ? Math.round(best.k / 5) * 5 : best.k) + (best.g ? '쯤(예상)' : '')} ›</span>` : ' · 시작 빠른 차례로 ›')
      + (!old && !OH.PIN && n <= 3 ? nextDay() : '');
  }

  function picLine() {
    const pics = new Set(); OH.base.all().forEach(t => { if (t.본날 === D.기준) [t.사진, ...(t.사진더 || [])].forEach(u => u && pics.add(u)); });
    return pics.size ? ` · ${D.기준 === OH.TODAY ? '오늘' : md(D.기준)} 올라온 포스터 ${pics.size}장` : '';
  }
  function news(all) {
    const rest = OH.base.pubs.filter(p => OH.base.closedOn(p.id, OH.TODAY)), pk = new Set(all.filter(hasPerk).map(t => t.펍)).size;
    const nk = new Set(all.filter(isNew).map(t => t.펍)).size;
    if (!rest.length && !pk && !perk && !nk && !newb) return '';
    return `<div class="tt-new">${pk || perk ? `<button class="${perk ? 'on' : ''}" data-b="month.perk" aria-pressed="${perk}">혜택 있는 곳 ${pk}곳${perk ? ' ✕' : ''}</button>` : ''}${nk || newb ? `<button class="${newb ? 'on' : ''}" data-b="month.newb" aria-pressed="${newb}">처음 가기 좋은 곳 ${nk}곳${newb ? ' ✕' : ''}</button>` : ''}${rest.length ? `<button data-b="month.rest" aria-expanded="${restOpen}">오늘 쉬는 매장 ${rest.length}곳 ${restOpen ? '▴' : '▾'}</button>` : ''}${restOpen ? rest.map(p => `<button data-pub="${esc(p.id)}">${OH.h.plg(p)}${esc(p.이름)}</button>`).join('') : ''}</div>`;
  }
  function today() {
    const T = OH.TODAY, all = OH.slotAll('todayTours', OH.base.toursOf(null, T)), ok = all.filter(H.fOk), ts = perk ? ok.filter(hasPerk) : newb ? ok.filter(isNew) : ok;
    if (listMode) return `<button class="main" data-b="month.list" style="width:100%;margin-bottom:12px">‹ 한눈에 보는 표로 돌아가기</button>` + OH.slot('todaySpon') + H.oldToday();
    const hero = OH.slot('todayHero');
    const old = isOld(), band = old ? `<div class="tt-old" role="status"><span>오늘 포스터는 아직 ${all.length ? '다 안' : '안'} 올라왔습니다. ${D.기준 === addDay(T, -1) ? '어제' : ''}(${md(D.기준)})까지 모은 자료입니다.</span><button data-b="month.go" data-d="${T}">매일 여는<br>대회 보기 ›</button></div>` : '';
    const big = (b => b && ts.length ? `<div class="tt-big"><h3>대회사별로 묶어 보기</h3>${b}</div>` : b)(H.hostBlock(T, true));
    const spon = OH.slot('todaySpon');
    const run = H.hostsOn(T).filter(x => x.rs.some(r => H.hostRegOk(x.h, r))), runLine = run.length && !spon ? `<div class="tt-run"><span>지금 열리는<br>큰 대회</span>${run.map(({ h }) => `<button data-b="month.bundle" data-h="${esc(h.이름)}">${esc(h.이름)} ›</button>`).join('')}</div>` : '';

    const top = perk || newb || !ts.length, help = OH.slot('firstTop') + OH.slot('firstCard');
    return (hero || '') + band + spon + OH.slot('todayNow') + answer(ts, all, !!spon) + runLine + OH.slot('todayMine', all) + (top ? news(all) : '') + `
      ${H.filterBar(all)}${H.hiddenNote(all, ok)}${ts.length ? table(ts, '<p class="tt-tip">대회를 누르면 포스터·' + (H.shopMoney() ? '참가비·' : '') + '길찾기가 나옵니다</p>' + (top ? '' : news(all)) + help + OH.slot('todayMid') + reco()) + big : perk || newb ? `<div class="st dim">지금 ${perk ? '혜택이 적힌' : '처음 가기 좋은'} 대회가 없습니다</div>` : all.length ? H.noMatch(all) : reco() + `<div class="st dim">${old ? '오늘 포스터는 아직 안 올라왔습니다' : '오늘 올라온 대회 없음'}</div>`}${ts.length ? '' : help + OH.slot('todayMid') + big}
      ${OH.slot('terms', 'today')}<div class="note">자료 ${esc((D.만든때 || D.기준).slice(5))}${picLine()} · 가기 전에 매장에 확인해 주세요</div>${OH.slot('todayEnd')}
      ${(m => m ? '<h2>동네로 찾는 펍 지도</h2>' + m : '')(OH.slot('todayTop', true))}`;
  }


  const pop = document.createElement('div'); pop.id = 'ttp'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', '대회 포스터'); document.body.appendChild(pop);

  pop.addEventListener('error', e => { if (e.target.tagName !== 'IMG') return; const n = document.createElement('div'); n.className = 'nop'; n.textContent = '포스터 그림을 불러오지 못했습니다'; e.target.replaceWith(n); }, true);
  const veil = document.createElement('div'); veil.id = 'ttpbg'; document.body.appendChild(veil);
  let y0 = null;
  pop.addEventListener('touchstart', e => { y0 = pop.scrollTop <= 0 && e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  pop.addEventListener('touchend', e => { if (y0 != null && innerWidth < 600 && pop.classList.contains('pin') && !pop.classList.contains('big') && pop.scrollTop <= 0 && e.changedTouches[0].clientY - y0 > 90) hide(); y0 = null; }, { passive: true });
  const hide = () => { pop.className = ''; document.querySelectorAll('.tt-c.hot').forEach(x => x.classList.remove('hot')); };
  const hostOf = o => (D.대회사일정 || []).find(h => { const a = String(h.이름).toUpperCase(), b = String(o.이름).toUpperCase(); return b === a || b.startsWith(a + ' ') || a === 'APS · CENTER-P' && b.startsWith('CENTER-P '); });
  const bundleOf = x => { if (!x.찾기) return null; const re = new RegExp(x.찾기); return H.hostsOn(OH.TODAY).find(({ h, rs }) => re.test(h.이름) || rs.some(r => re.test(r.이름)) || [].concat(C.큰대회 || []).some(k => k.키 === h.큰대회 && k.찾기 === x.찾기)); };
  function front(o) { if (!o) return; hide(); pop.innerHTML = `<button class="x" data-b="month.close" aria-label="닫기">×</button><img data-b="month.big" src="${esc(o.사진)}" alt="${esc(o.이름)} 포스터"><div class="in"><b>${esc(o.이름)}</b><p><strong>${fDays(o.x)}</strong></p><p>${esc(o.x.곳)}</p>${o.x.글 ? `<p>${esc(o.x.글)}</p>` : ''}${(h => h ? `<div class="bt"><button class="main" data-b="month.host" data-h="${esc(h.이름)}" data-d="${o.x.시작 > OH.TODAY ? o.x.시작 : OH.TODAY}">일정 보기</button>${h.좌표 || h.장소_주소 ? H.routeBtns({ 이름: h.장소 || h.이름, 좌표: h.좌표, 주소: h.장소_주소 || h.장소, 해외: h.지역 === '해외' }, true) : ''}</div>` : bundleOf(o.x) && !(o.x.시작 === o.x.끝 && frontT(o.x).filter(t => t.날짜 === o.x.시작).length === 1) ? `<div class="bt"><button class="main" data-b="month.bundle" data-h="${esc(bundleOf(o.x).h.이름)}">오늘 대회 보기</button></div>` : (t => t ? `<div class="bt"><button class="main" data-b="month.show" data-id="${esc(t.id)}">${t.날짜 === OH.TODAY ? '오늘' : fDays({ 시작: t.날짜, 끝: t.날짜 })} 대회 보기</button></div>` : '')(frontT(o.x)[0]))(hostOf(o))}${OH.ON('seo') ? `<div class="bt2"><button type="button" data-b="seo.host" data-p="${(OH.D.앞포스터 || []).indexOf(o.x)}">이 대회 보내기</button></div>` : ''}${OH.slot('frontMore', o.x)}</div>`; const sb = pop.querySelector('.bt2>button'), bb = pop.querySelector('.bt'); if (sb && bb) { sb.parentNode.remove(); bb.appendChild(sb); }
    pop.className = 'on pin fr'; mid(); }
  function mid() { pop.style.left = Math.max(8, (innerWidth - pop.offsetWidth) / 2) + 'px'; pop.style.top = Math.max(8, (innerHeight - pop.offsetHeight) / 2) + 'px'; }
  const regLine = t => { if (H.ended(t)) return ''; const r = H.regEnd(t), e = H.endText(t, true), lv = /레벨|lv/i.test(r) ? r.replace(/\s*[/(]?\s*\d{1,2}:\d{2}\)?/g, '') : ''; return H.closeMin(t) != null ? `<p><strong>${esc(e)}</strong>${lv ? ` <small>${esc(lv)}</small>` : ''}</p>` : r ? `<p>레지 마감 ${esc(r)}${H.guessClose(t) != null ? ` <small>${esc(e)}</small>` : ''}</p>` : e ? `<p>${esc(e)}</p>` : ''; };
  const nmOnly = t => { const n = String(H.shown(t).이름 || ''), g = String(H.shown(t).보장 || '').trim(); return g && n.replace(g, '').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim() || n; };

  const dayText = t => { const d = t.날짜, n = d === OH.TODAY ? '오늘 ' : d === addDay(OH.TODAY, 1) ? '내일 ' : d === addDay(OH.TODAY, -1) ? '어제 ' : ''; return n + md(d) + '(' + DOW[dOf(d).getDay()] + ')'; };
  const dayLine = (t, p) => !t.날짜 ? '' : H.isPast(t) ? `<div class="tt-dt old"><b>${dayText(t)} 대회입니다. 이미 끝났습니다.</b>${p.가상 ? '' : `<button data-b="month.pub" data-p="${esc(p.id)}">이 매장 오늘 일정 보기 ›</button>`}</div>` : `<p class="tt-dt">${dayText(t)}</p>`;

  const today0 = () => OH.PIN ? OH.TODAY : H.realDay();
  const canIcs = t => /^\d{1,2}:\d\d$/.test(t.시작 || '') && !!t.날짜 && t.날짜 >= today0() && !H.isOver(t);
  const placeOf = (t, p) => t.장소미정 ? '' : t.장소 || (p.주소 ? p.주소 + (p.층 && !p.주소.includes(p.층) ? ' ' + p.층 : '') : '');
  function icsText(t) {
    const p = OH.base.pubById[t.펍], [h, m] = t.시작.split(':').map(Number), [y, mo, d] = t.날짜.split('-').map(Number);
    const at = Date.UTC(y, mo - 1, d, h - 9, m), z = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
    const q = x => String(x).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1');
    const fold = line => { let out = '', n = 0; for (const c of line) { const k = new TextEncoder().encode(c).length; if (n + k > 73) { out += '\r\n '; n = 1; } out += c; n += k; } return out; };
    const cm = H.closeMin(t), alarm = (trig, text) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + q(text), trig, 'END:VALARM'];
    const r = H.regEnd(t), det = [r && '레지 마감 ' + r, H.feeOf(t) && H.feeLine(t), '끝나는 시각은 자료에 없어 1시간으로 넣었습니다', '가기 전에 매장에 확인해 주세요'].filter(Boolean).join('\n'), name = p.이름 + ' ' + (H.shown(t).이름 || '대회'), where = placeOf(t, p);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//overlayhunter//KR', 'BEGIN:VEVENT', 'UID:' + t.id + '-' + t.날짜 + '@overlayhunter', 'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(at), 'DTEND:' + z(at + 36e5),
      'SUMMARY:' + q(name), where && 'LOCATION:' + q(where), 'DESCRIPTION:' + q(det), ...alarm('TRIGGER:-PT1H', name), ...(cm != null ? alarm('TRIGGER;VALUE=DATE-TIME:' + z(Date.UTC(y, mo - 1, d, -9, cm - 30)), '레지 마감 30분 전 · ' + name) : []), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).map(fold).join('\r\n') + '\r\n';
  }
  function ics(t, el) {
    if (!/KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent)) {
      try {
        const u = URL.createObjectURL(new Blob([icsText(t)], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a');
        if (!('download' in a)) throw 0;
        a.href = u; a.download = 'holdem-' + t.날짜 + '.ics'; a.addEventListener('click', e => e.stopPropagation()); (el.parentNode || document.body).appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
        return;
      } catch (e) { }
    }
    const p = OH.base.pubById[t.펍], r = H.regEnd(t), s = [p.이름 + ' ' + (t.이름 || '대회'), `${md(t.날짜)}(${DOW[dOf(t.날짜).getDay()]}) ${t.시작} 시작`, r && '레지 마감 ' + r, placeOf(t, p)].filter(Boolean).join('\n');
    const done = ok => { el.textContent = ok ? '파일을 받을 수 없어 일정 글을 복사했습니다(알람은 안 만들어짐)' : '파일 받기와 복사가 막혔습니다'; };
    const old = () => { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;opacity:0'; el.parentNode.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); done(ok); };
    if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => done(true), old); else old();
  }

  function shareParts(t) {
    let end = OH.slot('popEnd', t);
    const info = (end.match(/<button data-b="seo\.send"[^>]*>[^<]*<\/button>/) || [''])[0], ask = OH.slot('popShare', t);
    if (info) end = end.replace(info, '');
    const two = !!ask, send = two ? '<button type="button" data-b="month.share" aria-expanded="false">보내기</button>' : info.replace(/>[^<]*<\/button>/, '>보내기</button>');
    const cal = canIcs(t) ? `<button type="button" data-b="month.ics" data-id="${esc(t.id)}">내 달력에 넣기</button>` : '';
    return [end, send, cal, two ? `<div class="bt-c" hidden>${info.replace(/>[^<]*<\/button>/, '>정보만</button>')}${ask}</div>` : ''];
  }

  function barHtml(main, rest, ask) {
    const end = (rest.match(/<button[^>]*data-b="bank\.endgo"[^>]*>[^<]*<\/button>/) || [''])[0];
    if (end) rest = rest.replace(end, '');
    return `<div class="bt">${end}<div class="bt-p">${main}</div>${rest ? '<button type="button" class="bt-mb" data-b="month.moreb" aria-expanded="false">더 보기 ▾</button>' : ''}${ask}${rest ? `<div class="bt-m" hidden>${rest}</div>` : ''}</div>`;
  }
  const hours = s => s.replace(/마감까지 약 (\d+)분/g, (m, n) => +n < 60 ? m : `마감까지 약 ${Math.floor(n / 60)}시간${n % 60 ? ' ' + n % 60 + '분' : ''}`);

  new MutationObserver(() => pop.querySelectorAll('.es-pop').forEach(e => e.childNodes.forEach(n => { if (n.nodeType !== 3) return; const v = hours(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }))).observe(pop, { childList: true, subtree: true });

  new MutationObserver(() => { const m = pop.querySelector('.bt>.bt-m'); if (!m) return; pop.querySelectorAll('.bt>[data-b^="bank."]:not([data-b="bank.endgo"])').forEach(e => m.prepend(e)); const e = m.querySelector('[data-b="bank.endgo"]'); if (e) m.parentNode.prepend(e); }).observe(pop, { childList: true, subtree: true });
  function show(id, el, pin) {
    const t = OH.base.tourById(id); if (!t) return; const p = OH.base.pubById[t.펍], l = link(t.이름), s = st2(t);
    hide(); if (el && el.classList.contains('tt-c')) el.classList.add('hot');
    const past = H.isPast(t);
    const same = t.시작 && t.사진 ? [...new Set(OH.base.toursOf(t.펍, t.날짜).filter(x => x.사진 === t.사진 && x.시작).map(x => x.시작))] : [];
    const late3 = !past && s === '시작함' && H.guessClose(t) == null && H.startMin(t) != null && H.nowMin() - H.startMin(t) >= 180;
    const picNote = same.length > 1 && okPic(t) ? `<p class="tt-pic">이 포스터에는 ${same.sort((a, b) => H.startMin({ 시작: a }) - H.startMin({ 시작: b })).map(esc).join('·')} 대회가 함께 적혀 있습니다. 지금 보는 것은 <b>${esc(t.시작)}</b> 대회입니다.</p>` : '';
    const route = t.장소 || t.장소미정 ? '' : H.routeBtns(p, true), pubBtn = `data-b="month.pub" data-p="${esc(p.id)}"`;
    const [endRest, send, cal, askRow] = shareParts(t), go = route.replace(/class="btn"/, 'class="btn go"').replace(/>(카카오맵 길찾기|네이버지도|카카오맵에서 이름으로 찾기|구글 지도에서 보기)</, (m, x) => `>길찾기<small>${x.startsWith('카카오') ? '카카오맵' : x.startsWith('네이버') ? '네이버지도' : '구글 지도'}</small><`), tourBtns = OH.slot('tourAct', t).replace('>내 기록 시작<', '>지금 치기 시작<');
    pop.innerHTML = `<button class="x" data-b="month.close" aria-label="닫기">×</button>${okPic(t) ? `<img data-b="month.big" src="${esc(t.사진)}" alt="${esc(p.이름)} 포스터"><p class="fx" style="order:-1"><b>${OH.h.plg(p)}${esc(p.이름)}</b><span>${dayText(t)}</span><span>${t.시작 ? esc(t.시작) + ' 시작' : '시작 시간 미정'}</span>${H.closeMin(t) != null || H.ended(t) ? `<span>${esc(H.endText(t, true))}</span>` : H.regEnd(t) ? `<span>레지 마감 ${esc(H.regEnd(t))}</span>` : ''}${feeW(t) ? `<span>참가비 ${esc(feeW(t))}</span>` : ''}${H.gtdText(t) ? `<span>${esc(H.gtdText(t))}</span>` : ''}</p>` : t.대회포스터 ? `<img data-b="month.big" src="${esc(t.대회포스터)}" alt="${esc(t.대회사)} 대회 전체 안내 포스터">` : '<div class="in nop0">' + (t.출처 === '사장님 입력' ? '매장이 직접 적은 대회입니다' : '포스터가 아직 없습니다') + '</div>'}
      <div class="in"><b>${OH.h.plg(p)}${esc(p.이름)}</b>${l ? `<span class="rc-k" style="background:${l.색}">${esc(l.이름)} 연동</span>` : ''}${dayLine(t, p)}${t.대회사 && OH.ON('storebtn') && OH.BLOCKS.storebtn ? OH.BLOCKS.storebtn.row([t.대회사]) : ''}${(a => a ? `<p class="tt-wh">${esc(a)}</p>` : '')(t.장소미정 ? '장소 추후 공지' : t.장소 ? '장소 ' + t.장소 : [p.역 ? p.역[0] + ' 직선 ' + p.역[1] + 'm' : '', p.주소 ? p.주소 + (p.층 && !p.주소.includes(p.층) ? ' ' + p.층 : '') : ''].filter(Boolean).join(' · '))}<p>${esc(nmOnly(t))}</p><p><strong>${t.시작 ? esc(t.시작) + ' 시작' : t.이벤트 ? '매장 이벤트' : '시작 시간 미정'}</strong>${s ? ' · ' + s : ''}${H.lateUnknown(t) ? ` · 마감 시각은 ${t.대회사 ? '주최' : '매장'} 확인` : ''}</p>${late3 ? '<p><strong style="color:#C62828">마감 시각을 모르고, 시작한 지 3시간이 넘었습니다. 가기 전에 매장에 확인해 주세요.</strong></p>' : ''}${picNote}${(x => x ? `<p><strong style="color:#C62828">${x}</strong></p>` : '')(C.남음(t, H))}${regLine(t)}${feeW(t) || !H.noMoney(t) ? `<p>참가비 ${(f => f ? `<b>${f}</b><br><small>포스터 표기: ${esc(t.참가비 || '없음')}</small>` : esc(feeW(t) || '표기 없음').replace(/ (?=\d+장)/g, '&nbsp;'))(tier(t))}${H.feeNote(t) ? `<br><small>${H.feeNote(t)}</small>` : ''}</p>` : ''}${H.gtdText(t) ? `<p>${esc(H.gtdText(t))}${H.gtdNote(t) ? ` <small>(${H.gtdNote(t)})</small>` : ''}</p>` : ''}${hours(OH.slot('popLine', t))}${t.덧 ? `<p>${esc(t.덧)}</p>` : ''}${C.조건줄(H.shown(t), esc)}${!past && OH.ON('help') ? '<p class="tt-first"><button type="button" data-b="help.go">처음 가세요? 가는 날 순서 ›</button></p>' : ''}${(t.사진더 || []).length ? `<div class="tt-more">${t.사진더.map((u, i) => `<a class="btn" target="_blank" rel="noopener" href="${esc(u)}">포스터 ${i + 2}장째</a>`).join('')}</div>` : ''}<div class="bt2">${endRest}</div>
      ${past ? barHtml(`${p.가상 ? go : `<button class="go" ${pubBtn}>이 매장 오늘 일정 보기</button>${go.replace('btn go', 'btn')}`}`, tourBtns + send + cal, askRow) : barHtml(`${go}${p.가상 ? '' : `<button ${pubBtn}>매장 보기</button>`}${send}`, tourBtns + cal, askRow)}${OH.ON('opin') && OH.BLOCKS.opin ? '' : `<p class="rep"><small>정보가 틀렸으면 <a href="mailto:battalions5533@gmail.com?subject=${encodeURIComponent('대회 정보 고쳐 주세요 - ' + p.이름 + ' ' + md(t.날짜) + ' ' + nmOnly(t))}" style="color:inherit;display:inline-block;padding:8px 0">메일로 알려 주세요</a></small></p>`}</div>`;
    const home = pop.querySelector('.es-homep'), bar = pop.querySelector('.bt');
    if (home && past) home.remove(); else if (home && bar) { home.className = 'tt-home'; bar.before(home); }
    if (pin && OH.markWords) pop.querySelectorAll('.in').forEach(OH.markWords);
    pop.className = 'on' + (pin ? ' pin' : ''); pop.scrollTop = 0;
    if (!el || !el.isConnected) mid();
    else { const r = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; let x = r.right + 14; if (x + w > innerWidth - 8) x = r.left - w - 14; if (x < 8) x = Math.max(8, Math.min(innerWidth - w - 8, r.left)); let y = r.top + r.height / 2 - h / 2;
      if (x < r.right && x + w > r.left) y = r.bottom + 10 + h < innerHeight ? r.bottom + 10 : r.top - h - 10;
      pop.style.left = x + 'px'; pop.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px'; }
  }
  document.addEventListener('mouseover', e => { if (!OH.ON('month') || pop.classList.contains('pin')) return; const c = e.target.closest && e.target.closest('.tt-c:not(.tt-on)'); if (c) { if (!c.classList.contains('hot')) show(c.dataset.id, c, false); } else hide(); });
  document.addEventListener('click', e => { if (pop.classList.contains('pin') && !e.composedPath().some(n => n === pop || (n.matches && n.matches('.tt-c,.rc,.sp-c,.qt-r,.pinline [data-b="month.show"]')))) hide(); });
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#ttp [data-b="help.go"]')) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('tt-now') && e.target.dataset.b) { e.preventDefault(); e.target.click(); } });


  const hostPage = h => { if (h && OH.ON('ad') && OH.BLOCKS.ad && OH.BLOCKS.ad.hostPage) OH.BLOCKS.ad.hostPage(h); };
  function act(a, d, el) {
    if (a === 'week') { wk = d.w; day = null; jump = true; }
    else if (a === 'day') { const same = day === d.d; if (d.w) wk = d.w; day = same && !d.w ? null : d.d; S.day = d.d; jump = !!d.w; }
    else if (a === 'move') { const n = +d.n; wk = day = null; if (!n) S.calAt = S.day = OH.TODAY; else { const x = dOf(S.calAt.slice(0, 7) + '-01'); x.setMonth(x.getMonth() + n); S.calAt = iso(x); if (S.calAt.slice(0, 7) === OH.TODAY.slice(0, 7)) S.calAt = OH.TODAY; } }
    else if (a === 'list') { listMode = !listMode; hide(); }
    else if (a === 'top') { const e = document.querySelector('.mo'); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); return false; }
    else if (a === 'turn') { at += +d.n; turn(); return false; }
    else if (a === 'pick') { if (+d.i !== at) { at = +d.i; turn(); } else if (d.id) show(d.id, el, true); else front(P0[at]); return false; }
    else if (a === 'show') { show(d.id, el, true); return false; }
    else if (a === 'front') { const x = (OH.D.앞포스터 || [])[+d.p]; if (x) front({ 앞: 1, id: '', 사진: x.사진, 이름: x.이름, x }); return false; }
    else if (a === 'big') { pop.classList.toggle('big'); return false; }
    else if (a === 'share') { const c = pop.querySelector('.bt-c'); if (c) { c.hidden = !c.hidden; el.setAttribute('aria-expanded', String(!c.hidden)); } return false; }
    else if (a === 'moreb') { const m = pop.querySelector('.bt-m'); if (m) { m.hidden = !m.hidden; el.setAttribute('aria-expanded', String(!m.hidden)); el.textContent = m.hidden ? '더 보기 ▾' : '접기 ▴'; } return false; }
    else if (a === 'close') { hide(); return false; }
    else if (a === 'pub') { hide(); S.pub = d.p; }
    else if (a === 'go') { hide(); S.tab = 'cal'; S.pub = null; goDay(d.d); }
    else if (a === 'now') { listMode = true; perk = newb = false; hide(); setTimeout(() => { const e = document.getElementById('list'); if (e) e.scrollTop = 0; }, 0); }
    else if (a === 'fav') favOnly = !favOnly;
    else if (a === 'rest') restOpen = !restOpen;
    else if (a === 'perk') { perk = !perk; newb = false; }
    else if (a === 'newb') { newb = !newb; perk = false; }
    else if (a === 'ics') { const t = OH.base.tourById(d.id); if (t && el) ics(t, el); return false; }
    else if (a === 'bundle') { hide(); listMode = false; perk = newb = false; S.tab = 'today'; S.pub = null; S.openH = d.h; if (!H.hostsOn(OH.TODAY).some(x => x.h.이름 === d.h && x.rs.some(r => H.hostRegOk(x.h, r)))) S.fr = '';
      setTimeout(() => { const e = [...document.querySelectorAll('#list .hhead')].find(x => x.dataset.horg === d.h); if (e) e.scrollIntoView({ block: 'start' }); }, 80); hostPage(d.h); }
    else if (a === 'host') { hide(); S.tab = 'cal'; S.pub = null; S.openH = d.h; S.calAt = S.day = d.d; wk = monday(d.d); day = d.d; jump = true; hostPage(d.h); }
  }
  function after() {
    if (S.tab !== 'today') hide();
    turn();
    if (jump) { jump = false; setTimeout(() => {
      const e = day && document.querySelector('.mw-d.on') || document.getElementById('mw'); if (e) e.scrollIntoView({ block: 'start' }); }, 0); }
  }
  function goDay(d) { S.calAt = S.day = d; wk = monday(d); day = d; jump = true; }
  OH.reg('month', { act, after, today, cal, test: { repeatOn, repeats }, tmr: () => { S.calAt = S.day = addDay(OH.TODAY, 1); wk = monday(S.day); day = S.day; jump = true; },
    goDay,
    fronts: () => fronts().map(o => o.x),
    snap: () => ({ wk, day, at: S.calAt, listMode, favOnly, perk, newb, restOpen }), restore: v => { if (v) { wk = v.wk; day = v.day; listMode = !!v.listMode; favOnly = !!v.favOnly; perk = !!v.perk; newb = !!v.newb; restOpen = !!v.restOpen; if (v.at) S.calAt = v.at; } }, stop: hide });
})();
