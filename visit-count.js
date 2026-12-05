/* IENN visit counting (GoatCounter). All config lives here.
   Page views are built-in. Custom events: plant-link, added-to-tray, order-form-opened, order-submitted.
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
var IENN_VISIT_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var IENN_VISIT_SITE_ID_RE = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
var IENN_VISIT_QUEUE = [];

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

function iennVisitEvent(name, fields) {
  var ev = iennVisitSanitize(name, fields);
  if (!ev) return null;
  iennVisitRecord(ev);
  iennVisitSendPath(iennVisitEventPath(ev));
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

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iennVisitCountInstall);
  else iennVisitCountInstall();
}
