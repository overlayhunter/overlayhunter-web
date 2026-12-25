

(function () {
  "use strict";
  function detect(ua, touch) {
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
    var android = /Android/.test(ua);
    var os = ios ? "ios" : android ? "android" : "pc";
    var app = /KAKAOTALK/i.test(ua) ? "kakao"
      : /NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|BAND\/|everytimeApp|; wv\)/i.test(ua) ? "inapp"
      : /SamsungBrowser/.test(ua) ? "samsung"
      : ios && /CriOS|FxiOS|EdgiOS|Whale/.test(ua) ? "iosother"
      : ios ? "safari"
      : /Chrome\//.test(ua) && !/EdgA|OPR\/|Whale|Firefox/.test(ua) ? "chrome"
      : "other";
    return { os: os, app: app };
  }
  window.osbDetect = detect;

  function chromeIntent() {
    var rest = location.host + "/app/";
    return "intent://" + rest + "#Intent;scheme=" + location.protocol.replace(":", "") +
      ";package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(location.origin + "/app/") + ";end";
  }
  function li(a) { return "<ol><li>" + a.join("</li><li>") + "</li></ol>"; }


  function keepFirst() {
    try { if (!["즐겨찾기", "가계부", "핸드첩", "quiz"].some(function (k) { var v = localStorage.getItem("oh_" + k); return v && v !== "[]" && v !== "{}"; })) return ""; } catch (e) { return ""; }
    return '<p>이미 적어 둔 기록이나 즐겨찾기가 있으면, 먼저 <a href="/?tab=my" style="color:inherit"><b>내 정보</b></a>에서 파일로 보관해 주세요. 새로 연 앱에는 안 보일 수 있습니다.</p>';
  }

  function guide(env, canPrompt) {
    var url = location.origin + "/app/";
    if (env.app === "kakao" || env.app === "inapp") {
      var who = env.app === "kakao" ? "카카오톡" : "다른 앱";
      var out = "<h2>먼저 바깥 브라우저로 열어 주세요</h2><p>지금은 " + who + " 안에서 열린 창이라 여기서는 설치가 안 될 수 있습니다.</p>" + keepFirst();
      if (env.os === "android") out += '<a class="btn" data-k="out" href="' + chromeIntent() + '">크롬으로 열기</a>';
      else if (env.app === "kakao") out += '<a class="btn" data-k="out" href="kakaotalk://web/openExternal?url=' + encodeURIComponent(url) + '">사파리로 열기</a>';
      out += "<p>단추가 안 되면 손으로 해 주세요.</p>" + li(env.os === "ios"
        ? ["화면 아래나 위의 <b>공유 단추 또는 점 3개</b>를 누릅니다", "<b>Safari로 열기</b>(다른 브라우저로 열기)를 누릅니다"]
        : ["화면 오른쪽의 <b>점 3개</b>를 누릅니다", "<b>다른 브라우저로 열기</b>를 누릅니다"]);
      return out + '<button class="btn sub" data-k="copy">주소 복사하기</button>';
    }
    if (env.os === "ios") return "<h2>아이폰에 설치하기</h2>" + keepFirst() + li([
      (env.app === "safari" ? "화면 아래(또는 점 3개 안)의 <b>공유 단추</b>" : "주소창 옆의 <b>공유 단추</b>") + '를 누릅니다 <span class="ico" aria-hidden="true">&#x2191;&#xFE0E;</span>',
      "목록에서 <b>홈 화면에 추가</b>를 누릅니다(안 보이면 아래로 내립니다)",
      "<b>웹 앱으로 열기</b>가 보이면 켠 채로 <b>추가</b>를 누릅니다"]);
    if (env.os === "android" && env.app === "samsung") return "<h2>크롬에서 설치해 주세요</h2><p>삼성 인터넷에서는 설치가 조용히 안 되거나 경고가 뜬다는 말이 있어 크롬을 권합니다.</p>" + keepFirst() +
      '<a class="btn" data-k="out" href="' + chromeIntent() + '">크롬으로 열기</a><button class="btn sub" data-k="copy">주소 복사하기</button>';
    if (canPrompt) return '<h2>앱으로 설치하기</h2><p>단추를 누르면 바탕화면에 아이콘이 생깁니다. 돈은 들지 않습니다.</p><button class="btn" data-k="install">설치하기</button>';
    if (env.os === "android") return "<h2>안드로이드에 설치하기</h2>" + li([
      "크롬 오른쪽 위 <b>점 3개</b>를 누릅니다",
      "<b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 누릅니다",
      "<b>설치</b>를 누릅니다"]) + "<p>이미 설치했다면 바탕화면에서 '오사방' 아이콘을 눌러 주세요.</p>";
    return "<h2>컴퓨터에 설치하기</h2><p>크롬·엣지 주소창 오른쪽의 설치 아이콘을 누르거나, 폰에서 이 쪽을 열어 주세요.</p>";
  }

  var css = ":host{display:block;font:16px/1.6 system-ui,sans-serif;color:var(--osb-ink,#f4f4f4);word-break:keep-all}" +
    ":host([hidden]){display:none}" +
    ".box{background:var(--osb-card,#1f1f1f);border:1px solid var(--osb-line,#3a3a3a);border-radius:16px;padding:18px}" +
    "h2{margin:0 0 8px;font-size:20px;color:var(--osb-accent,#F0A53A)}p{margin:8px 0}ol{margin:8px 0;padding-left:22px}li{margin:8px 0}" +
    ".btn{display:block;box-sizing:border-box;width:100%;margin:12px 0 0;padding:14px;border:0;border-radius:12px;background:var(--osb-accent,#F0A53A);color:#141414;font:800 17px system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer}" +
    ".sub{background:transparent;color:inherit;border:1px solid var(--osb-line,#555)}.ico{display:inline-block;border:2px solid currentColor;border-radius:4px;padding:0 4px;line-height:1.2}";

  class OsbInstall extends HTMLElement {
    connectedCallback() {
      var self = this;
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this.paint();
      if (this._bound) return;
      this._bound = true;
      window.addEventListener("osb-prompt", function () { self.paint(); });
      window.addEventListener("osb-off", function () { self.paint(); });
      window.addEventListener("appinstalled", function () { self.done = true; self.paint(); });
    }
    paint() {
      var self = this;
      var standalone = matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
      this.hidden = !!window.__osbOff;
      if (this.hidden) return;
      var body = standalone ? "<h2>이미 앱으로 열려 있습니다</h2><p>따로 설치하실 것은 없습니다. 아래를 누르면 대회 일정이 나옵니다.</p>"
        : this.done ? "<h2>설치했습니다</h2><p>바탕화면의 '오사방' 아이콘으로 열어 주세요.</p>"
        : guide(detect(navigator.userAgent, navigator.maxTouchPoints || 0), !!window.__osbPrompt);
      this.shadowRoot.innerHTML = "<style>" + css + '</style><div class="box">' + body + "</div>";
      this.shadowRoot.querySelectorAll("[data-k]").forEach(function (b) {
        if (b.dataset.k === "copy") b.onclick = function () {
          var u = location.origin + "/app/";
          (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject())
            .then(function () { b.textContent = "복사했습니다"; })
            .catch(function () { b.textContent = u; });
        };
        if (b.dataset.k === "install") b.onclick = function () {
          var p = window.__osbPrompt;
          window.__osbPrompt = null;
          if (p) { p.prompt(); p.userChoice.then(function () { self.paint(); }); }
        };
      });
    }
  }
  if (!customElements.get("osb-install")) customElements.define("osb-install", OsbInstall);
})();
