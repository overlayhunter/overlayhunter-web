


const VERSION = "1226-c9e5c726";
const PREFIX = "osb-";
const NAME = k => PREFIX + k + "-" + VERSION;
const TIMEOUT = 4000;
const MAX_PAGES = 30, MAX_POSTERS = 60, POSTER_DAYS = 7;
let OFF = false;
const SHELL = ["/offline.html", "/app/app.js", "/app/install.js", "/app/icons/icon-192.png"];


const PAGE_OK = [/^\/$/, /^\/index\.html$/, /^\/(schedule|tour|news|guide|quiz|meetup|about|app)(\/|$)/,
                 /^\/%EA%B8%80%ED%8E%98%EC%9D%B4%EC%A7%80\//];

const DATA_OK = [/^\/data\//, /\/(data(_\w+)?|\w+_data)\.js$/];
const NEVER = [/^\/(api|c|yt|kakao|free|coupon|coupons|login|logout|signin|auth|oauth|account|admin|my)(\/|$)/i,
               /^\/pubs\/poster(\/|$)/i, /^\/sw\.js$/, /^\/app\/switch\.json$/];
const SECRET_QUERY = /^(token|key|code|session|auth|k|t|pw|password)$/i;
const TRACK_QUERY = /^(from|utm_.*|fbclid|gclid|n_media|n_query)$/i;

const VIEW_QUERY = /^(tab|pub|day|cal|my|do)$/;

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(NAME("shell"));
    await Promise.all(SHELL.map(async u => {
      const r = await fetch(u, { cache: "reload" });

      if (r.status !== 200) throw new Error("shell " + u + " " + r.status);
      await c.put(u, new Response(await r.blob(), { status: 200, headers: r.headers }));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys())
      if (k.startsWith(PREFIX) && !k.endsWith("-" + VERSION)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", e => {
  const d = e.data || {};
  if (d.type === "off") { OFF = true; e.waitUntil(shutDown()); }
  if (d.type === "version") e.source && e.source.postMessage({ type: "version", version: VERSION });
  if (d.type === "save" && Array.isArray(d.urls)) e.waitUntil(saveList(d.urls.slice(0, 80)));
});

async function shutDown() {
  const sweep = async () => { for (const k of await caches.keys()) if (k.startsWith(PREFIX)) await caches.delete(k); };
  await sweep();
  await self.registration.unregister();
  await new Promise(ok => setTimeout(ok, 1500));
  await sweep();
}


async function saveList(urls) {
  for (const u of urls) {
    try {
      const url = new URL(u, self.location.origin);
      const plan = classify(url, false);
      if (!plan || plan.kind === "pass") continue;
      const r = await fetch(url.href, { cache: "no-cache" });
      if (storable(r)) await put(plan, r);
    } catch (err) {   }
  }
}


function classify(url, isNavigate) {
  if (url.origin !== self.location.origin) return null;
  const p = url.pathname;
  if (p === "/my/" && [...url.searchParams.keys()].every(k => k === "p"))
    return { kind: "page", key: new URL(p, url.origin).href, cache: NAME("pages"), max: MAX_PAGES };
  if (NEVER.some(re => re.test(p))) return null;
  const q = [...url.searchParams.keys()];
  if (q.some(k => SECRET_QUERY.test(k))) return null;
  if (url.searchParams.has("now")) return null;

  const isData = DATA_OK.some(re => re.test(p));
  const isFile = /\.(css|js|mjs|json|png|jpe?g|webp|gif|svg|ico|woff2?|ttf)$/i.test(p);

  if (isData || (!isFile && PAGE_OK.some(re => re.test(p)))) {
    const clean = new URL(url.pathname, url.origin);
    let extra = false;
    const bust = /\/data_boardpic\.js$/.test(p);
    for (const [k, v] of url.searchParams) {
      if (bust && k === "v") continue;
      if (TRACK_QUERY.test(k) || (!isData && VIEW_QUERY.test(k) && /^\/(index\.html)?$/.test(p))) continue;
      if (isData) clean.searchParams.append(k, v); else extra = true;
    }
    if (extra) return isNavigate ? { kind: "pass" } : null;
    return { kind: isData ? "data" : "page", key: clean.href, cache: NAME("pages"), max: MAX_PAGES, stamped: isData && clean.searchParams.has("v") };
  }
  if (isFile && p !== "/manifest.webmanifest" && !/\.json$/i.test(p)) {
    const poster = p.startsWith("/p/");
    const fixed = url.searchParams.has("v") || p.startsWith("/app/icons/");
    return { kind: fixed ? "fixed" : "asset", key: url.href, poster,
             cache: NAME(poster ? "posters" : "assets"), max: poster ? MAX_POSTERS : 200 };
  }
  return isNavigate ? { kind: "pass" } : null;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (OFF || req.method !== "GET" || req.headers.has("range") || req.headers.has("authorization")) return;
  const nav = req.mode === "navigate";
  const plan = classify(new URL(req.url), nav);
  if (!plan) return;
  if (plan.kind === "pass") e.respondWith(fetch(req).catch(() => offlinePage()));
  else if (plan.kind === "fixed") e.respondWith(cacheFirst(e, plan));
  else e.respondWith(networkFirst(e, plan, nav));
});

function storable(r) {
  if (!r || r.status !== 200 || r.redirected || (r.type !== "basic" && r.type !== "default")) return false;
  return !/no-store|private/i.test(r.headers.get("cache-control") || "");
}

async function put(plan, res) {
  try {
    if (OFF) return;
    const c = await caches.open(plan.cache);
    const h = new Headers(res.headers);
    h.set("x-osb-saved", String(Date.now()));
    const body = await res.blob();
    if (!(await goodData(plan.key, body))) return;
    if (OFF) return;
    await c.delete(plan.key, { ignoreSearch: !!plan.stamped });
    await c.put(plan.key, new Response(body, { status: 200, headers: h }));
    await trim(c, plan);
  } catch (err) {   }
}

async function trim(c, plan) {
  let keys = await c.keys();
  if (plan.poster) {
    const limit = kstDay(Date.now() - POSTER_DAYS * 864e5);
    for (const k of keys) {
      const m = k.url.match(/\/p\/(\d{4}-\d{2}-\d{2})\//);
      if (m && m[1] < limit) await c.delete(k);
    }
    keys = await c.keys();
  }

  const keep = k => /^\/(index\.html|data\.js|my\/)?$/.test(new URL(k.url).pathname);
  const old = plan.poster ? keys : keys.filter(k => !keep(k));
  for (let i = 0; i < keys.length - plan.max && i < old.length; i++) await c.delete(old[i]);
}

async function goodData(key, body) {
  if (new URL(key).pathname !== "/data.js") return true;
  try {
    const s = (await body.text()).trim();
    if (!s.startsWith("window.OH_DATA=")) return false;
    const d = JSON.parse(s.slice(15).replace(/;$/, ""));
    return Array.isArray(d.펍) && d.펍.length > 0 && Array.isArray(d.대회);
  } catch (err) { return false; }
}

async function cacheFirst(e, plan) {
  const hit = await (await caches.open(plan.cache)).match(plan.key)
           || await caches.match(plan.key, { cacheName: NAME("shell") });
  if (hit) return hit;
  const r = await fetch(e.request);
  if (storable(r)) e.waitUntil(put(plan, r.clone()));
  return r;
}

async function networkFirst(e, plan, nav) {
  const c = await caches.open(plan.cache);
  const hit = await c.match(plan.key)
           || (plan.stamped ? await c.match(plan.key, { ignoreSearch: true }) : undefined)
           || (plan.kind === "asset" ? await caches.match(plan.key, { cacheName: NAME("shell") }) : undefined);

  const net = fetch(e.request, { cache: "no-cache" }).then(async r => {
    if (hit && storable(r) && !(await goodData(plan.key, await r.clone().blob()))) throw new Error("bad data");
    if (storable(r)) await put(plan, r.clone());
    else if (r.status === 404 || r.status === 410 || r.type === "opaqueredirect" || r.redirected) await c.delete(plan.key);
    return r;
  });

  if (!hit) {
    try { return await net; }
    catch (err) { return plan.kind === "page" && nav ? offlinePage() : Response.error(); }
  }

  let timer;
  const first = await Promise.race([
    net.catch(() => "fail"),
    new Promise(ok => { timer = setTimeout(() => ok("slow"), TIMEOUT); })
  ]);
  clearTimeout(timer);
  if (first !== "fail" && first !== "slow" && first.status < 500) return first;

  const why = first === "slow" ? "slow" : first === "fail" ? "offline" : "server";
  const id = nav ? e.resultingClientId : e.clientId;
  if (why === "slow") e.waitUntil(net.then(r => { if (r.status === 200) return tell(id, { type: "fresh", url: plan.key }); }).catch(() => {}));
  if (plan.kind === "asset") return hit;
  const saved = Number(hit.headers.get("x-osb-saved")) || 0;
  if (plan.kind === "page") return stalePage(hit, saved, why);
  e.waitUntil(tell(id, { type: "stale", url: plan.key, saved, why }));
  const h = new Headers(hit.headers);
  h.set("x-osb-stale", why);
  return new Response(await hit.blob(), { status: 200, headers: h });
}

async function tell(id, msg) {
  for (let i = 0; i < 10 && id; i++) {
    const cl = await self.clients.get(id);
    if (cl) return cl.postMessage(msg);
    await new Promise(ok => setTimeout(ok, 300));
  }
}

const KST = 9 * 36e5;
const kstDay = ms => new Date(ms + KST).toISOString().slice(0, 10);
function when(ms) {
  const d = new Date(ms + KST), h = d.getUTCHours(), m = d.getUTCMinutes();
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${"일월화수목금토"[d.getUTCDay()]}) ` +
         `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}시 ${m}분`;
}


async function stalePage(hit, saved, why) {
  const old = !saved || kstDay(saved) !== kstDay(Date.now());
  const reason = why === "slow" ? "인터넷이 느려" : why === "server" ? "홈페이지가 잠깐 답이 없어" : "인터넷이 안 돼";
  const bar = `<div id="osb-stale" role="status" data-saved="${saved}" style="all:initial;display:block;position:fixed;left:0;right:0;bottom:0;z-index:2147483647;box-sizing:border-box;padding:10px 14px calc(10px + env(safe-area-inset-bottom));font:700 14px/1.45 system-ui,sans-serif;text-align:center;word-break:keep-all;background:${old ? "#b3261e" : "#1E88E5"};color:#fff">` +
    `<span data-osb="head">${old ? "오늘 일정이 아닐 수 있습니다. " : ""}</span>${saved ? when(saved) : "시각을 알 수 없는 때"}에 저장한 화면입니다. ${reason} 새 일정을 못 받았습니다. ` +
    `<a href="" style="color:inherit;text-decoration:underline;cursor:pointer">다시 받기</a></div>`;
  let html = await hit.text();
  html = /<body[^>]*>/i.test(html) ? html.replace(/<body[^>]*>/i, m => m + bar) : bar + html;
  return new Response(html, { status: 200, headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-osb-stale": why } });
}

async function offlinePage() {
  const r = await caches.match("/offline.html", { cacheName: NAME("shell") });
  return r || new Response("<!doctype html><meta charset=utf-8><p>인터넷이 없습니다.</p>",
                           { headers: { "content-type": "text/html; charset=utf-8" } });
}
