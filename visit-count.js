/* IENN visit counting (GoatCounter). All config lives here.
   Page views are built-in. Custom events: plant-link, added-to-tray, order-form-opened, order-submitted.
   Optional story source: ?src=ig|fb|email|qr (whitelist only). A valid src is kept in sessionStorage
   (not a cookie) so later funnel events can be attributed.
   No cookies, no personal data, no fingerprinting. Nothing is sent on preview hosts or localhost,
   and nothing is sent until IENN_VISIT_COUNT.siteId is filled in.
   Turn off: set siteId to "" (or remove this script from the pages). */
var IENN_VISIT_COUNT = {
  provider: "goatcounter",
  /* Public site code only (not a secret). After Eric creates the GoatCounter account, paste the
     subdomain here — e.g. "ienn" sends to https://ienn.goatcounter.com/count */
  siteId: "",
  scriptSrc: "https://gc.zgo.at/count.js"
};

var IENN_VISIT_EVENT_NAMES = ["plant-link", "added-to-tray", "order-form-opened", "order-submitted"];
var IENN_VISIT_SOURCES = ["ig", "fb", "email", "qr"];
var IENN_VISIT_SRC_KEY = "ienn-visit-src";
var IENN_VISIT_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var IENN_VISIT_SITE_ID_RE = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
var IENN_VISIT_QUEUE = [];
var IENN_VISIT_SRC_CAPTURED = false;

function iennVisitCountLiveHost(hostname) {
  if (typeof iennIsLiveShopHost === "function") return iennIsLiveShopHost(hostname);
  var h = String(hostname != null ? hostname : (typeof location !== "undefined" && location.hostname) || "").toLowerCase();
  return h === "www.inlandempirenativenursery.com" || h === "inlandempirenativenursery.com" || h === "inlandempirenativenursery-bit.github.io";
}

function iennVisitCountSiteId() {
  var id = IENN_VISIT_COUNT && IENN_VISIT_COUNT.siteId ? String(IENN_VISIT_COUNT.siteId).trim().toLowerCase() : "";
  return IENN_VISIT_SITE_ID_RE.test(id) ? id : "";
}

function iennVisitCountShouldSend(hostname) {
  return !!(iennVisitCountSiteId() && iennVisitCountLiveHost(hostname));
}

function iennVisitSanitizeSlug(slug) {
  var s = String(slug == null ? "" : slug).trim().toLowerCase().slice(0, 80);
  return IENN_VISIT_SLUG_RE.test(s) ? s : "";
}

function iennVisitSanitizeSrc(value) {
  var s = String(value == null ? "" : value).trim().toLowerCase();
  return IENN_VISIT_SOURCES.indexOf(s) >= 0 ? s : "";
}

function iennVisitStorage() {
  try { if (typeof sessionStorage !== "undefined") return sessionStorage; } catch (e) {}
  return null;
}

function iennVisitSavedSrc() {
  var store = iennVisitStorage();
  if (!store) return "";
  try { return iennVisitSanitizeSrc(store.getItem(IENN_VISIT_SRC_KEY)); } catch (e) { return ""; }
}

function iennVisitRememberSrc(src) {
  var s = iennVisitSanitizeSrc(src);
  if (!s) return "";
  var store = iennVisitStorage();
  if (store) { try { store.setItem(IENN_VISIT_SRC_KEY, s); } catch (e) {} }
  return s;
}

function iennVisitSrcFromSearch(search) {
  var q = search;
  if (q == null && typeof location !== "undefined") q = location.search;
  if (!q) return "";
  q = String(q);
  if (q.charAt(0) === "?") q = q.slice(1);
  var parts = q.split("&");
  for (var i = 0; i < parts.length; i++) {
    var eq = parts[i].indexOf("="), key, val;
    if (eq < 0) { key = parts[i]; val = ""; }
    else { key = parts[i].slice(0, eq); val = parts[i].slice(eq + 1); }
    try {
      key = decodeURIComponent(key.replace(/\+/g, " ")).trim().toLowerCase();
      val = decodeURIComponent(val.replace(/\+/g, " "));
    } catch (e) { continue; }
    if (key === "src") return iennVisitSanitizeSrc(val);
  }
  return "";
}

function iennVisitCurrentSrc() {
  return iennVisitSavedSrc() || iennVisitSrcFromSearch();
}

function iennVisitSanitize(name, fields) {
  if (IENN_VISIT_EVENT_NAMES.indexOf(name) < 0) return null;
  var out = { name: name };
  if (fields && Object.prototype.hasOwnProperty.call(fields, "slug")) {
    var slug = iennVisitSanitizeSlug(fields.slug);
    if (slug) out.slug = slug;
  }
  return out;
}

function iennVisitEventPath(ev) {
  if (!ev || !ev.name) return "";
  return ev.slug ? ev.name + ":" + ev.slug : ev.name;
}

function iennVisitLogRoot() {
  if (typeof globalThis !== "undefined") return globalThis;
  if (typeof window !== "undefined") return window;
  return this;
}

function iennVisitRecord(ev) {
  var root = iennVisitLogRoot();
  if (!root.__iennVisitLog) root.__iennVisitLog = [];
  root.__iennVisitLog.push(ev);
}

function iennVisitSendPath(path) {
  if (!path || !iennVisitCountShouldSend()) return;
  if (typeof window !== "undefined" && window.goatcounter && typeof window.goatcounter.count === "function") {
    window.goatcounter.count({ path: path, event: true });
    return;
  }
  IENN_VISIT_QUEUE.push(path);
}

function iennVisitFlushQueue() {
  if (!iennVisitCountShouldSend()) { IENN_VISIT_QUEUE.length = 0; return; }
  if (!(typeof window !== "undefined" && window.goatcounter && typeof window.goatcounter.count === "function")) return;
  while (IENN_VISIT_QUEUE.length) window.goatcounter.count({ path: IENN_VISIT_QUEUE.shift(), event: true });
}

function iennVisitCaptureSrc(search) {
  if (IENN_VISIT_SRC_CAPTURED) return iennVisitCurrentSrc();
  IENN_VISIT_SRC_CAPTURED = true;
  var fromUrl = iennVisitSrcFromSearch(search);
  if (fromUrl) {
    iennVisitRememberSrc(fromUrl);
    var ev = { name: "src", src: fromUrl };
    iennVisitRecord(ev);
    iennVisitSendPath("src:" + fromUrl);
    return fromUrl;
  }
  return iennVisitSavedSrc();
}

function iennVisitEvent(name, fields) {
  var ev = iennVisitSanitize(name, fields);
  if (!ev) return null;
  var src = iennVisitCurrentSrc();
  if (src) ev.src = src;
  iennVisitRecord(ev);
  iennVisitSendPath(iennVisitEventPath(ev));
  if (src) {
    var extra = { name: ev.name + "-" + src, src: src };
    if (ev.slug) extra.slug = ev.slug;
    iennVisitRecord(extra);
    iennVisitSendPath(iennVisitEventPath(extra));
  }
  return ev;
}

function iennVisitCountInstall() {
  if (typeof document === "undefined" || !iennVisitCountShouldSend()) return;
  if (document.getElementById("ienn-visit-count-script")) return;
  var s = document.createElement("script");
  s.id = "ienn-visit-count-script";
  s.async = true;
  s.src = IENN_VISIT_COUNT.scriptSrc;
  s.setAttribute("data-goatcounter", "https://" + iennVisitCountSiteId() + ".goatcounter.com/count");
  s.onload = iennVisitFlushQueue;
  (document.head || document.documentElement).appendChild(s);
}

function iennVisitCountBoot() {
  iennVisitCaptureSrc();
  iennVisitCountInstall();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iennVisitCountBoot);
  else iennVisitCountBoot();
}
