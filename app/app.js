

(function () {
  "use strict";
  var d = document, w = window, KST = 9 * 36e5;

  function day(ms) { return new Date((ms === undefined ? Date.now() : ms) + KST).toISOString().slice(0, 10); }
  var openedDay = day(), openedAt = Date.now();

  function head(sel, tag, attrs) {
    if (d.querySelector(sel)) return;
    var el = d.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    d.head.appendChild(el);
  }


  w.addEventListener("beforeinstallprompt", function (e) {
    if (!d.querySelector("osb-install")) return;
    e.preventDefault();
    w.__osbPrompt = e;
    w.dispatchEvent(new Event("osb-prompt"));
  });
  if (d.querySelector("osb-install") && !w.customElements.get("osb-install")) {
    var s = d.createElement("script");
    s.src = "/app/install.js";
    d.head.appendChild(s);
  }

  var sw = navigator.serviceWorker;

  function turnOff() {
    w.__osbOff = true;
    var st = d.createElement("style");
    st.textContent = "a[data-app]{display:none!important}";
    d.head.appendChild(st);
    w.dispatchEvent(new Event("osb-off"));
    var m = d.querySelector('link[rel="manifest"]');
    if (m) m.remove();
    if (!sw) return;
    sw.getRegistrations().then(function (list) {
      list.forEach(function (r) {
        var x = r.active || r.waiting || r.installing;
        if (x && new URL(x.scriptURL).pathname === "/sw.js") {
          if (r.active) r.active.postMessage({ type: "off" });
          r.unregister();
        }
      });
    });
    if (w.caches) caches.keys().then(function (ks) {
      ks.forEach(function (k) { if (k.indexOf("osb-") === 0) caches.delete(k); });
    });
  }

  function turnOn() {
    head('link[rel="manifest"]', "link", { rel: "manifest", href: "/manifest.webmanifest" });
    head('meta[name="theme-color"]', "meta", { name: "theme-color", content: "#F0A53A" });
    if (!sw) return;
    var first = !sw.controller;

    function keep(to) {
      var urls = [location.href];
      performance.getEntriesByType("resource").forEach(function (e) {
        if (e.name.indexOf(location.origin + "/") === 0 && /\.(css|js|png|jpe?g|webp|svg|woff2?)(\?|$)/.test(e.name)) urls.push(e.name);
      });
      to.postMessage({ type: "save", urls: urls });
    }
    if (!first) sw.addEventListener("controllerchange", function () { if (!w.__osbOff && sw.controller) keep(sw.controller); });
    sw.register("/sw.js", { scope: "/", updateViaCache: "none" }).then(function (reg) {
      w.__osbReg = reg;
      if (!first) return;
      sw.ready.then(function (r) {
        var urls = [location.href];
        performance.getEntriesByType("resource").forEach(function (e) {
          if (e.name.indexOf(location.origin + "/") === 0 && /\.(css|js|png|jpe?g|webp|svg|woff2?)(\?|$)/.test(e.name)) urls.push(e.name);
        });
        r.active.postMessage({ type: "save", urls: urls });
      });
    }).catch(function () {});
  }

  fetch("/app/switch.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .catch(function () { return null; })
    .then(function (s) { w.OHSW = s || {}; w.dispatchEvent(new Event("ohsw")); if (s && s.on === false) turnOff(); else turnOn(); });

  setInterval(function () {
    if (d.visibilityState === "hidden") return;
    fetch("/app/switch.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) { if (s) { w.OHSW = s; w.dispatchEvent(new Event("ohsw")); } }).catch(function () {});
  }, 600000);


  if (w.matchMedia("(display-mode: standalone)").matches && navigator.storage && navigator.storage.persist)
    navigator.storage.persist().catch(function () {});


  function lift() {
    var el = d.getElementById("osb-stale");
    if (!el) return;
    var top = w.innerHeight;
    [0.1, 0.5, 0.9].forEach(function (x) {
      d.elementsFromPoint(w.innerWidth * x, w.innerHeight - 3).forEach(function (n) {
        for (; n && n !== d.body && n !== d.documentElement && n !== el; n = n.parentElement) {
          if (getComputedStyle(n).position !== "fixed") continue;
          var r = n.getBoundingClientRect();
          if (r.height < w.innerHeight / 4 && r.bottom >= w.innerHeight - 4) top = Math.min(top, r.top);
        }
      });
    });

    var nv = d.getElementById("nav"), left = 0;
    if (nv) {
      var q = nv.getBoundingClientRect();
      if (q.height && q.bottom >= w.innerHeight - 4) {
        if (q.width > q.height) top = Math.min(top, q.top);
        else if (q.left <= 4) left = q.right;
      }
    }
    el.style.left = left + "px";
    el.style.bottom = (w.innerHeight - top) + "px";
    d.documentElement.style.setProperty("--osb-h", el.offsetHeight + "px");
  }
  w.addEventListener("load", function () { lift(); setTimeout(lift, 800); });
  w.addEventListener("resize", lift);
  w.addEventListener("scroll", lift, { passive: true });
  setTimeout(lift, 300);


  function bar(text, red, button) {
    var el = d.getElementById("osb-stale");
    if (!el) {
      el = d.createElement("div");
      el.id = "osb-stale";
      el.setAttribute("role", "status");
      el.style.cssText = "all:initial;display:block;position:fixed;left:0;right:0;bottom:0;z-index:2147483647;box-sizing:border-box;padding:10px 14px calc(10px + env(safe-area-inset-bottom));font:700 14px/1.45 system-ui,sans-serif;text-align:center;word-break:keep-all";
      d.body.appendChild(el);
    }
    el.style.background = red ? "#b3261e" : "#F0A53A";
    el.style.color = red ? "#fff" : "#141414";
    el.textContent = text + " ";
    var a = d.createElement("a");
    a.href = "";
    a.textContent = button;
    a.style.cssText = "color:inherit;text-decoration:underline;cursor:pointer";
    a.onclick = function (e) {
      e.preventDefault();
      var S = w.OH && w.OH.S;
      if (/[?&](tab|pub|day)=/.test(location.search)) location.reload();
      else if (S && S.tab) location.replace("/?tab=" + encodeURIComponent(S.tab) + (S.pub ? "&pub=" + encodeURIComponent(S.pub) : ""));
      else location.reload();
    };
    el.appendChild(a);
    lift();
  }

  if (sw) {
    sw.addEventListener("message", function (e) {
      var m = e.data || {};
      if (m.type === "fresh") bar("새 일정이 도착했습니다.", false, "새로 보기");
      if (m.type === "stale" && !d.getElementById("osb-stale")) {
        var t = new Date(m.saved + KST), old = day(m.saved) !== day();
        bar((old ? "오늘 일정이 아닐 수 있습니다. " : "") + (t.getUTCMonth() + 1) + "월 " + t.getUTCDate() + "일 " +
            t.getUTCHours() + "시 " + t.getUTCMinutes() + "분에 저장한 자료입니다.", old, "다시 받기");
      }
    });
    if (sw.startMessages) sw.startMessages();
  }


  var busy = false, askedAt = 0, askedDay = "";
  function check(cameOnline) {
    var stale = d.getElementById("osb-stale");
    var changed = day() !== openedDay;

    var old = !!(w.OH && w.OH.D && !w.OH.PIN && w.OH.D.기준 !== day()) && Date.now() - openedAt > 18e5;
    if (busy || d.visibilityState === "hidden" || !(changed || old || (cameOnline && stale))) return;
    var a = d.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    if (!cameOnline && askedDay === day() && Date.now() - askedAt < 18e5) return;
    askedAt = Date.now(); askedDay = day();
    busy = true;
    var late = "날짜가 바뀌었습니다. 지금 화면은 오늘 일정이 아닙니다.";
    if (cameOnline && stale) {
      fetch("/app/switch.json?now=" + Date.now(), { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw 0; location.reload(); })
        .catch(function () { busy = false; });
      return;
    }

    fetch("/data.js?now=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) {
        busy = false;
        var m = /"만든때"\s*:\s*"([^"]*)"/.exec(t), mine = w.OH && w.OH.D && w.OH.D.만든때;
        if (m && mine && m[1] !== mine) bar("새 일정이 도착했습니다.", false, "새로 보기");
        else if (changed) bar(late, true, "다시 받기");
      })
      .catch(function () { busy = false; if (changed) bar(late, true, "다시 받기"); });
  }
  d.addEventListener("visibilitychange", function () { check(false); });
  w.addEventListener("pageshow", function () { check(false); });
  w.addEventListener("focus", function () { check(false); });
  w.addEventListener("online", function () { check(true); });
  setInterval(function () { check(false); }, 30000);
})();
