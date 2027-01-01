/* "Notify me when available" + seasonal newsletter opt-in (draft preview, not live).
   Used by index.html and order.html. Hooks into the shared shop grid via the "ienn-grid-rendered" event and a
   MutationObserver on #plant-list (progressive batches), so shop.js itself is unchanged.
   Backend contract: Lobo's waitlist spec (Apps Script v77, proposed): POST kind:"waitlist" to the prod /exec URL.
   Preview hosts (anything but the live shop hosts) never POST: they show a preview-mode notice instead. */
(function () {
  "use strict";
  var COPY = {
    trigger: "Notify me when available",
    optIn: "Send me seasonal availability notes when new native plants are ready\u2014just a few drops a year, no spam.",
    submit: "Notify me",
    success: "You're on the list. We'll let you know when it's back.",
    duplicate: "You're already on the list for this plant.",
    preview: "Preview only \u2014 notify-me signups aren't sent from this preview, so nothing was saved.",
    badEmail: "Please enter a valid email.",
    retry: "Sorry, something went wrong. Please try again."
  };
  var SIZES = ['2"', '4"', 'Tree pot', '1 gal'];
  var SIZE_SHORT = { '2"': "2-inch", '4"': "4-inch", 'Tree pot': "Tree pot", '1 gal': "1-gallon" };
  var SRC_OK = ["ig", "fb", "email", "qr", "card"];
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var TIMEOUT_MS = 15000;

  function slug(t) { return String(t || "").toLowerCase().replace(/\(.*?\)/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function isAsk(z) { return !!z && (z.key === '2"' || z.key === "Tree pot") && !(Number(z.qty) > 0); }   // untracked on-request sizes (same rule as stock-view.js)
  function canReq(z) { return !!z && (z.canRequest === true || (z.canRequest == null && Number(z.extra) > 0)); }
  /* Eric, Dec 31, 2026: Notify me is only for the 1-gallon. Retail-ready = qty > 0 (young-stock "Available on request" no longer counts). */
  function soldOutSize(z) { return !!z && !isAsk(z) && z.qty != null && Number(z.qty) === 0 && !canReq(z); }   // kept for the exported API
  var NOTIFY_SIZE = "1 gal";
  function retailReady(z) { return !!z && z.qty != null && Number(z.qty) > 0; }
  /* -> { plant: bool, sizes: ["1 gal"] } ; null when nothing qualifies (or no stock baseline: stock unknown).
     - Plant with nothing retail-ready: plant-level button, signup recorded for the 1-gallon.
     - Plant with some retail-ready size: size-level "1-gallon" button only when the 1-gallon is not retail-ready.
     - Never for 4-inch, 2-inch or Tree pot. */
  function eligibility(p, baseline) {
    if (!p || !baseline || !Array.isArray(p.sizes)) return null;
    if (!p.sizes.some(retailReady)) {
      if (p.sizes.some(function (z) { return z && z.qty == null && !isAsk(z); })) return null;   // unknown stock, never "sold out"
      return { plant: true, sizes: [NOTIFY_SIZE] };
    }
    var gal = p.sizes.filter(function (z) { return z && z.key === NOTIFY_SIZE; })[0];
    if (gal && gal.qty == null) return null;   // unknown stock, never "sold out"
    return gal && retailReady(gal) ? null : { plant: false, sizes: [NOTIFY_SIZE] };
  }
  function pageSource(pathname) { return /(^|\/)order(\.html)?$/.test(String(pathname || "")) ? "order-page" : "index-page"; }
  function paramFrom(search, names) {
    var q = String(search || "").replace(/^\?/, ""); if (!q) return "";
    var parts = q.split("&");
    for (var i = 0; i < parts.length; i++) {
      var eq = parts[i].indexOf("="); if (eq < 0) continue;
      var k, v; try { k = decodeURIComponent(parts[i].slice(0, eq).replace(/\+/g, " ")).trim().toLowerCase(); v = decodeURIComponent(parts[i].slice(eq + 1).replace(/\+/g, " ")); } catch (e) { continue; }
      if (names.indexOf(k) >= 0) { v = String(v).trim().toLowerCase(); if (SRC_OK.indexOf(v) >= 0) return v; }
    }
    return "";
  }
  /* source: captured visit src (sessionStorage "ienn-visit-src", whitelist ig|fb|email|qr|card), else ?src= / ?utm_source= if whitelisted, else order-page / index-page. */
  function source(opts) {
    opts = opts || {};
    var saved = ""; try { saved = String(opts.savedSrc || "").trim().toLowerCase(); } catch (e) {}
    if (SRC_OK.indexOf(saved) >= 0) return saved;
    var fromUrl = paramFrom(opts.search, ["src", "utm_source"]);
    if (fromUrl) return fromUrl;
    return pageSource(opts.pathname);
  }
  function normSize(s) { if (s == null || s === "" || s === "any") return "any"; return SIZES.indexOf(s) >= 0 ? s : null; }
  function buildPayload(o) {
    o = o || {};
    var size = normSize(o.size);
    return { kind: "waitlist", email: String(o.email || "").trim().toLowerCase(), plantSlug: String(o.plantSlug || ""), size: size == null ? String(o.size) : size,
      newsletter: o.newsletter === true, source: o.source || "order-page", hp: String(o.hp || "") };
  }
  function validEmail(e) { e = String(e || "").trim(); return e.length > 0 && e.length <= 200 && EMAIL_RE.test(e); }
  function isPreview(hostname, isPreviewFn) {
    if (typeof isPreviewFn === "function") { try { return !!isPreviewFn(hostname); } catch (e) { return true; } }
    var h = String(hostname || "").toLowerCase();
    return !(h === "www.inlandempirenativenursery.com" || h === "inlandempirenativenursery.com" || h === "inlandempirenativenursery-bit.github.io");
  }
  /* Map a server response to UI feedback. */
  function interpret(r) {
    if (r && r.ok === true && r.duplicate === true) return { state: "duplicate", message: COPY.duplicate, done: true };
    if (r && r.ok === true) return { state: "success", message: COPY.success, done: true };
    if (r && r.ok === false) {
      var m = typeof r.message === "string" && r.message.trim() ? r.message.trim() : COPY.retry;
      return { state: "error", error: r.error || "server", message: m, done: false };
    }
    return { state: "error", error: "server", message: COPY.retry, done: false };
  }

  var api = { COPY: COPY, slug: slug, eligibility: eligibility, soldOutSize: soldOutSize, source: source, pageSource: pageSource, buildPayload: buildPayload,
    validEmail: validEmail, isPreview: isPreview, interpret: interpret, normSize: normSize, SIZES: SIZES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window === "undefined" || typeof document === "undefined") return;
  window.IENNNotify = api;

  /* ---------------- browser UI ---------------- */
  var list = document.getElementById("plant-list");
  if (!list) return;
  var plantsById = {}, baseline = false, feedUrl = null, feedLoading = false, feedAt = 0;
  var done = {};   // plantSlug|size -> confirmation text (kept across grid re-renders)
  try { var pv = window.IENN_PREVIEW_FEED_URL; if (typeof pv === "string" && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(pv) && typeof iennIsPreviewHost === "function" && iennIsPreviewHost()) feedUrl = pv + "?view=inventory"; else feedUrl = APPS_SCRIPT_URL + "?view=inventory"; } catch (e) { feedUrl = null; }

  function css() {
    if (document.getElementById("ienn-notify-css")) return;
    var s = document.createElement("style"); s.id = "ienn-notify-css";
    s.textContent = [
      ".notify-row{display:flex;flex-wrap:wrap;gap:4px;margin-top:auto;padding-top:4px}",
      ".grid > .card.has-notify{height:auto;min-height:var(--card-h,436px)}",
      ".card.has-notify .card-track{height:auto;min-height:var(--card-h,436px)}",
      ".card.has-notify.has-basics .pane-front{height:auto;min-height:var(--card-h,436px);overflow:visible}",
      ".card.has-notify .pane-basics,.card.has-notify .pane-clean{align-self:stretch}",
      ".notify-size-row .notify-btn{flex-direction:row!important;flex-wrap:wrap;font-size:0.76rem;padding:4px 10px}",
      ".notify-size-row .notify-size{display:inline;width:auto;font-size:0.72rem}",
      ".notify-size-row .notify-size::before{content:'· '}",
      ".notify-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:44px;min-width:44px;max-width:100%;padding:4px 8px;border:1.5px solid #6b7f5e;border-radius:999px;background:#fff;color:#2f4a2a;font:600 0.78rem/1.15 inherit;font-family:inherit;cursor:pointer;text-align:center}",
      ".notify-btn:hover{background:#eef2ee}",
      ".notify-btn:focus-visible,.notify-dialog :focus-visible{outline:3px solid #f2b84b;outline-offset:2px}",
      ".notify-btn[data-done='1']{border-style:dashed;color:#3f6b3a;cursor:default}",
      ".notify-size{font-size:0.72rem;font-weight:600;color:#4b5563;display:block;width:100%}",
      ".notify-dialog{border:0;border-radius:14px;padding:0;max-width:min(92vw,420px);width:100%;box-shadow:0 12px 40px rgba(0,0,0,.28);color:#1f2937}",
      ".notify-dialog::backdrop{background:rgba(20,30,20,.45)}",
      ".notify-dialog form{display:flex;flex-direction:column;gap:10px;padding:16px;margin:0}",
      ".notify-dialog h2{margin:0;font-size:1.05rem;color:#2f4a2a}",
      ".notify-dialog .notify-plant{margin:0;font-size:0.92rem}",
      ".notify-dialog label{font-size:0.9rem;font-weight:600}",
      ".notify-dialog input[type=email]{width:100%;box-sizing:border-box;min-height:44px;font-size:16px;padding:8px 10px;border:1px solid #b9c2b4;border-radius:8px}",
      ".notify-opt{display:flex;align-items:flex-start;gap:10px;min-height:44px;padding:6px 0;cursor:pointer;font-weight:400!important;font-size:0.9rem!important;line-height:1.35}",
      ".notify-opt input{flex:none;width:24px;height:24px;margin:2px 0 0;accent-color:#3f6b3a}",
      ".notify-sizes{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px}",
      ".notify-sizes legend{font-size:0.9rem;font-weight:600;padding:0;margin-bottom:4px}",
      ".notify-sizes label{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:4px 12px;border:1.5px solid #b9c2b4;border-radius:999px;cursor:pointer;font-weight:600}",
      ".notify-sizes label:has(input:checked){border-color:#3f6b3a;background:#eef2ee}",
      ".notify-sizes input{width:18px;height:18px;margin:0;accent-color:#3f6b3a}",
      ".notify-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}",
      ".notify-actions button{min-height:44px;min-width:44px;padding:6px 16px;border-radius:999px;font-size:1rem;font-weight:700;cursor:pointer;font-family:inherit}",
      ".notify-send{background:#3f6b3a;border:1.5px solid #3f6b3a;color:#fff}",
      ".notify-send[disabled]{opacity:.6;cursor:default}",
      ".notify-cancel{background:#fff;border:1.5px solid #b9c2b4;color:#1f2937}",
      ".notify-msg{margin:0;font-size:0.9rem;min-height:1.2em}",
      ".notify-msg.err{color:#9a3412;font-weight:600}",
      ".notify-msg.ok{color:#2f4a2a;font-weight:600}",
      ".notify-hp{position:absolute!important;left:-10000px!important;top:auto!important;width:1px;height:1px;overflow:hidden}",
      "@media (max-width:639px){.notify-btn{font-size:0.72rem;padding:4px 6px}.notify-dialog{margin:auto auto 0;border-radius:14px 14px 0 0;max-width:100vw}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  function loadFeed(cb) {
    if (feedUrl && Date.now() - feedAt < 60000 && Object.keys(plantsById).length) { cb(); return; }
    if (!feedUrl || feedLoading) { if (!feedUrl) cb(); return; }
    feedLoading = true;
    fetch(feedUrl, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var base = (typeof IENNStock !== "undefined") ? IENNStock.hasBaseline(d, null) : !!(d && d.countDate);
      var arr = (d && (d.plants || d.inventory || d.items)) || [];
      var map = {};
      arr.forEach(function (p) { if (!p || typeof p !== "object") return; var id = slug(p.name || p.common); if (id) map[id] = { id: id, sizes: (p.sizes || []).map(function (z) { return { key: z.key, qty: z.qty == null ? null : Number(z.qty), extra: z.extra == null ? null : Number(z.extra), canRequest: z.canRequest == null ? null : z.canRequest === true }; }) }; });
      plantsById = map; baseline = base; feedAt = Date.now();
    }).catch(function () {}).then(function () { feedLoading = false; cb(); });
  }

  function label(size) { return SIZE_SHORT[size] || size; }
  function key(sl, size) { return sl + "|" + size; }

  function decorate() {
    var cards = list.querySelectorAll(".card[data-id]");
    Array.prototype.forEach.call(cards, function (card) {
      var id = card.dataset.id, p = plantsById[id];
      var body = card.querySelector(".pane-front .body") || card.querySelector(":scope > .body");
      var old = card.querySelector(".notify-row");
      if (!body || !p) { if (old) old.remove(); card.classList.remove("has-notify"); return; }
      var e = eligibility(p, baseline);
      if (!e) { if (old) old.remove(); card.classList.remove("has-notify"); return; }
      var sig = JSON.stringify(e);
      if (old && old.dataset.sig === sig) { refreshDone(old, id, e); return; }
      if (old) old.remove();
      var row = document.createElement("div"); row.className = "notify-row"; row.dataset.sig = sig;
      var host = body;   // always inside the card body: no overlay on the photo
      if (!host) return;
      row.classList.add(e.plant ? "notify-inline" : "notify-size-row"); card.classList.toggle("has-notify", !e.plant);
      var btn = document.createElement("button"); btn.type = "button"; btn.className = "notify-btn";
      var nameEl = card.querySelector("h3"); var pname = nameEl ? nameEl.textContent.replace(/^[A-Z]\d/, "").trim() : id;
      if (e.plant) { btn.textContent = COPY.trigger; btn.setAttribute("aria-label", COPY.trigger + ": " + pname); btn.dataset.size = NOTIFY_SIZE; }
      else if (e.sizes.length === 1) { btn.innerHTML = ""; btn.appendChild(document.createTextNode(COPY.trigger)); var sm = document.createElement("span"); sm.className = "notify-size"; sm.textContent = label(e.sizes[0]) + " sold out"; btn.appendChild(sm); btn.style.flexDirection = "column"; btn.dataset.size = e.sizes[0]; btn.setAttribute("aria-label", COPY.trigger + ": " + pname + ", " + label(e.sizes[0])); }
      else { btn.textContent = COPY.trigger; btn.dataset.size = ""; btn.setAttribute("aria-label", COPY.trigger + ": " + pname + ", sold-out sizes"); }
      btn.setAttribute("aria-haspopup", "dialog");
      btn.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); if (btn.dataset.done === "1") return; openDialog(id, pname, e, btn); });
      row.appendChild(btn); host.appendChild(row);
      refreshDone(row, id, e);
    });
  }
  function refreshDone(row, id, e) {
    var btn = row.querySelector(".notify-btn"); if (!btn) return;
    var sizes = e.plant ? ["any"] : e.sizes;
    var all = sizes.every(function (s) { return done[key(id, s)]; });
    if (all) { btn.dataset.done = "1"; btn.textContent = "\u2713 On the notify list"; btn.setAttribute("aria-disabled", "true"); }
  }
  var pending = false;
  function schedule() { if (pending) return; pending = true; setTimeout(function () { pending = false; loadFeed(decorate); }, 60); }
  document.addEventListener("ienn-grid-rendered", schedule);
  if ("MutationObserver" in window) new MutationObserver(schedule).observe(list, { childList: true });
  css(); schedule();

  /* dialog */
  var dlg = null, lastFocus = null;
  function mk(tag, attrs, text) { var x = document.createElement(tag); for (var a in (attrs || {})) x.setAttribute(a, attrs[a]); if (text != null) x.textContent = text; return x; }
  function currentSource() {
    var saved = ""; try { saved = sessionStorage.getItem("ienn-visit-src") || ""; } catch (e) {}
    return source({ savedSrc: saved, search: location.search, pathname: location.pathname });
  }
  function previewHost() { return isPreview(location.hostname, typeof iennIsPreviewHost === "function" ? iennIsPreviewHost : null); }

  function openDialog(id, pname, e, trigger) {
    lastFocus = trigger;
    if (dlg) dlg.remove();
    dlg = mk("dialog", { class: "notify-dialog", "aria-labelledby": "notify-title" });
    var f = mk("form", { novalidate: "", method: "dialog" });
    f.appendChild(mk("h2", { id: "notify-title" }, COPY.trigger));
    var pl = mk("p", { class: "notify-plant" }); pl.appendChild(mk("strong", {}, pname));
    var chosen = e.plant ? NOTIFY_SIZE : e.sizes.length === 1 ? e.sizes[0] : null;
    if (!e.plant && e.sizes.length === 1) pl.appendChild(document.createTextNode(" \u00b7 " + label(e.sizes[0]) + " sold out"));
    f.appendChild(pl);
    if (!e.plant && e.sizes.length > 1) {
      var fs = mk("fieldset", { class: "notify-sizes" }); fs.appendChild(mk("legend", {}, "Which size?"));
      e.sizes.forEach(function (s, i) { var l = mk("label"); var r = mk("input", { type: "radio", name: "notify-size", value: s }); if (i === 0) { r.checked = true; chosen = s; } r.addEventListener("change", function () { chosen = s; }); l.appendChild(r); l.appendChild(document.createTextNode(label(s))); fs.appendChild(l); });
      f.appendChild(fs);
    }
    var lid = "notify-email";
    f.appendChild(mk("label", { for: lid }, "Email"));
    var em = mk("input", { type: "email", id: lid, name: "email", autocomplete: "email", inputmode: "email", required: "", maxlength: "200", "aria-describedby": "notify-msg" });
    f.appendChild(em);
    var hpWrap = mk("div", { class: "notify-hp", "aria-hidden": "true" });
    hpWrap.appendChild(mk("label", { for: "notify-hp" }, "Website"));
    var hp = mk("input", { type: "text", id: "notify-hp", name: "hp", tabindex: "-1", autocomplete: "off" });
    hpWrap.appendChild(hp); f.appendChild(hpWrap);
    var ol = mk("label", { class: "notify-opt", for: "notify-news" });
    var cb = mk("input", { type: "checkbox", id: "notify-news", name: "newsletter" }); cb.checked = false; cb.defaultChecked = false;
    ol.appendChild(cb); ol.appendChild(mk("span", {}, COPY.optIn)); f.appendChild(ol);
    var msg = mk("p", { class: "notify-msg", id: "notify-msg", role: "status", "aria-live": "polite" }); f.appendChild(msg);
    var acts = mk("div", { class: "notify-actions" });
    var cancel = mk("button", { type: "button", class: "notify-cancel" }, "Close");
    var send = mk("button", { type: "submit", class: "notify-send" }, COPY.submit);
    acts.appendChild(cancel); acts.appendChild(send); f.appendChild(acts);
    dlg.appendChild(f); document.body.appendChild(dlg);
    function close() { try { dlg.close(); } catch (x) {} dlg.remove(); dlg = null; if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); decorate(); }
    cancel.addEventListener("click", close);
    dlg.addEventListener("cancel", function (ev) { ev.preventDefault(); close(); });
    dlg.addEventListener("click", function (ev) { if (ev.target === dlg) close(); });
    function say(text, cls) { msg.textContent = text; msg.className = "notify-msg" + (cls ? " " + cls : ""); }
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = em.value.trim();
      if (!validEmail(email)) { say(COPY.badEmail, "err"); em.setAttribute("aria-invalid", "true"); em.focus(); return; }
      em.removeAttribute("aria-invalid");
      var size = chosen || "any";
      if (!SLUG_RE.test(id) || id.length > 80) { say(COPY.retry, "err"); return; }
      var payload = buildPayload({ email: email, plantSlug: id, size: size, newsletter: cb.checked, source: currentSource(), hp: hp.value });
      dlg.dataset.lastPayload = JSON.stringify(payload);   // for preview verification only (no email leaves the page)
      if (previewHost()) {   // never POST to Apps Script from preview hosts
        say(COPY.preview, "ok"); send.disabled = true; dlg.dataset.previewBlocked = "1";
        return;
      }
      send.disabled = true; say("Sending\u2026");
      var ctl = typeof AbortController === "function" ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch(APPS_SCRIPT_URL, { method: "POST", body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (r) { var o = interpret(r); say(o.message, o.done ? "ok" : "err"); if (o.done) { done[key(id, size)] = o.message; em.disabled = true; cb.disabled = true; } else send.disabled = false; })
        .catch(function () { say(COPY.retry, "err"); send.disabled = false; })
        .then(function () { clearTimeout(t); });
    });
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    setTimeout(function () { em.focus({ preventScroll: true }); }, 30);
  }
})();
