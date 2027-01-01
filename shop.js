/* Shared shop: plant grid, size chips, Add to tray, tray (localStorage "ienn-cart-v2"), Check out. Used by index.html and order.html; the checkout drawer only exists on order.html. */
(function () {
  var KEY = "ienn-cart-v2", CACHE = "ienn-inventory-v3", cart = {}, PLANTS = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
  var list = document.getElementById("plant-list"), status = document.getElementById("inv-status");
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function el(tag, attrs, text) { var e = document.createElement(tag); for (var a in attrs) e.setAttribute(a, attrs[a]); if (text != null) e.textContent = text; return e; }
  function money(n) { return "$" + (Math.round(n * 100) / 100).toFixed(2); }
  function slug(t) { return String(t).toLowerCase().replace(/\(.*?\)/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function clamp(v) { v = parseInt(v, 10); return isNaN(v) || v < 1 ? 1 : Math.min(v, 99); }
  var ASK_KEYS = ['2"', 'Tree pot'];   // on-request sizes (no weekly counts): "Ask us", never addable
  function askSize(z) { return !!z && ASK_KEYS.indexOf(z.key) >= 0 && !(Number(z.qty) > 0); }   // a counted size with ready stock (e.g. 2" needlegrass) sells normally
  function canAdd(z) { return IENNStock.available(z) || (!!z && (z.qty > 0 || IENNStock.canReq(z))); }   // qty null = offline/unknown (orderable); qty 0 only with canRequest
  function zstate(z) { return z.qty == null ? "ask" : z.qty > 0 ? "ok" : "out"; }
  function pstate(p) { var c = p.sizes.filter(function (z) { return !askSize(z); });
    if (c.some(function (z) { return z.qty > 0; })) return "ok"; if (!c.length || c.some(function (z) { return z.qty == null || IENNStock.canReq(z); })) return "ask"; return "out"; }
  function byId(id) { return PLANTS.find(function (p) { return p.id === id; }); }
  function sizeOf(p, k) { return p && p.sizes.find(function (z) { return z.key === k; }); }
  function lines() {
    return Object.keys(cart).map(function (k) { var i = k.lastIndexOf("|"), p = byId(k.slice(0, i)), z = sizeOf(p, k.slice(i + 1));
      if (!(p && z && canAdd(z) && keepSize(z))) return null; var q = Math.min(cart[k], IENNStock.maxQty(z)); if (!(q > 0)) return null;   // never send more than ready stock (request sizes: more than the young stock on hand)
      return { key: k, p: p, z: z, q: q, total: q * z.price, req: youngReq(z) }; }).filter(Boolean);
  }
  function appeal(p) { var t = (p.name + " " + p.botanical).toLowerCase(); for (var i = 0; i < APPEAL_KEYWORDS.length; i++) if (t.indexOf(APPEAL_KEYWORDS[i]) >= 0) return i; return 999; }
  function rk(p) { return p.rank == null || p.rank === "" || isNaN(Number(p.rank)) ? 1e9 : Number(p.rank); }
  /* Primary sort key: same test the card uses. With a stock baseline a plant is "in stock" if any size has qty > 0 or canRequest (otherwise it shows "Coming soon"); without a baseline, anything not fully out. */
  /* Front shows only retail-ready sizes (qty > 0). Young-stock "Available on request" sizes (qty 0 + canRequest) are no longer shown or addable (Eric, Dec 31, 2026);
     never the untracked on-request sizes (2", Tree pot). */
  function inStock(z) { return !!z && !askSize(z) && (BASELINE ? z.qty > 0 : (z.qty == null || z.qty > 0)); }
  /* Young stock: counted size, qty 0, canRequest => "Available on request", addable to the tray as a request (incl. counted 2" young stock). */
  function youngReq(z) { return !!z && BASELINE && IENNStock.youngReq(z); }
  function shownSize(z) { return inStock(z); }   // sizes shown on the card front: retail-ready sizes only
  function keepSize(z) { return inStock(z); }    // tray lines kept on reconcile: retail-ready sizes only
  function hasStock(p) { return p.sizes.some(inStock); }
  function sortPlants(a) {   // stable, two tiers: plants with a retail-ready size first, then plants with nothing buyable ("Coming soon"); within each tier photo first, then feed order (feed-order.js)
    return IENNOrder.order(a).map(function (p, i) { return { p: p, i: i, s: hasStock(p) ? 0 : 1, f: p.image ? 0 : 1 }; })
      .sort(function (x, y) { return x.s - y.s || x.f - y.f || x.i - y.i; }).map(function (x) { return x.p; });
  }
  function split(full) { var m = /^(.*?)\s*\((.*)\)\s*$/.exec(full || ""); return m ? [m[1], m[2]] : [String(full || "").trim(), ""]; }

  var BATCH = 12, shown = 0, io = null;
  /* Re-render safety (feed refresh ~5s after load, every few minutes, on tab focus):
     - UI keeps each card's chosen size + stepper qty so a re-render restores them;
     - a re-render waits while a pointer/touch is down on the grid, so a tap on Add is never split across old/new nodes;
     - the previously revealed batch count is kept. */
  var UI = {}, pressing = false, pendingRender = false, infos = [];   // infos: each card's showInfo, so a stock refresh can repaint buttons without a re-render
  list.addEventListener("pointerdown", function () { pressing = true; }, true);
  function release() { if (!pressing) return; pressing = false; if (pendingRender) setTimeout(function () { if (!pressing && pendingRender) render(); }, 0); }
  ["pointerup", "pointercancel"].forEach(function (t) { document.addEventListener(t, function () { setTimeout(release, 0); }, true); });
  /* Plant search (UI in plant-search.js): suggestions only, never filters the grid (Eric 2026-10-25: no jumping while typing). Picking a suggestion scrolls to that card.
     Case-, accent- and punctuation-insensitive matching on the shown common name and the botanical name. */
  function norm(t) { t = String(t || ""); if (t.normalize) t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return t.toLowerCase().replace(/['\u2018\u2019`]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  /* For the search bar's suggestions: the current shown list (hidden plants already removed, display names applied), in card order. */
  window.iennSearchNorm = norm;
  window.iennSearchPlants = function () { return PLANTS.map(function (p) { var th = p.srcset ? String(p.srcset).split(",")[0].trim().split(/\s+/)[0] : p.image;
    return { id: p.id, name: p.name, botanical: p.botanical || split(p.fullName)[1] || "", thumb: th || "" }; }); };
  /* Card element for a plant id, rendering further batches first if it isn't on the page yet (progressive render). */
  window.iennCardFor = function (id) { var i = -1; PLANTS.some(function (p, k) { if (p.id === id) { i = k; return true; } return false; }); if (i < 0) return null;
    var grew = false; while (shown <= i && shown < PLANTS.length) { more(); grew = true; } if (grew) update();
    var c = null; Array.prototype.some.call(list.querySelectorAll(".card"), function (x) { if (x.dataset.id === id) { c = x; return true; } return false; });
    if (c && TYPE !== "all" && c.dataset.group !== TYPE) setType("all", true);   // search pick on a filtered-out card: show All first
    return c; };
  /* Plant-type tabs (Keith/Eric 2026-10-30): one scrollable chip row above the grid. Filters by hiding cards (CSS), so search,
     cart and order stay on the full list. Plants with no life-form are in All only. Tab is remembered for this tab session only. */
  var TYPES = [["all", "All"], ["shrub", "Shrubs"], ["perennial", "Perennials"], ["wild", "Wildflowers"], ["grass", "Grasses"], ["tree", "Trees"], ["more", "More"]],
      FORM_GROUP = { Shrub: "shrub", Perennial: "perennial", Wildflower: "wild", Annual: "wild", Grass: "grass", Tree: "tree", "Small tree": "tree", Succulent: "more", Vine: "more" },
      TKEY = "ienn-type-tab", TYPE = "all", tbar = null;
  try { TYPE = sessionStorage.getItem(TKEY) || "all"; } catch (e) {}
  function typeGroup(p) { var b = typeof iennBasics === "function" && iennBasics(p.botanical); return b && b.form ? FORM_GROUP[b.form] || "" : ""; }
  function setType(t, quiet) {
    var y0 = tbar ? tbar.getBoundingClientRect().top : 0; TYPE = t; try { sessionStorage.setItem(TKEY, t); } catch (e) {}
    if (t !== "all") { var grew = false; while (shown < PLANTS.length) { more(); grew = true; } if (grew) update(); }   // filtered view: all cards on the page
    list.setAttribute("data-type", t);
    if (tbar) tbar.querySelectorAll(".type-chip").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.type === t ? "true" : "false"); });
    if (tbar && !quiet) { var dy = tbar.getBoundingClientRect().top - y0; if (dy) window.scrollBy(0, dy); }   // keep the chip row where the finger is: no page jump
  }
  function buildTypes() {
    var n = { all: PLANTS.length }; PLANTS.forEach(function (p) { var g = typeGroup(p); if (g) n[g] = (n[g] || 0) + 1; });
    if (!tbar) { tbar = el("div", { class: "type-tabs", role: "group", "aria-label": "Filter by plant type" }); list.parentNode.insertBefore(tbar, list); }
    tbar.innerHTML = "";
    TYPES.forEach(function (t) { if (t[0] !== "all" && !n[t[0]]) return;
      var b = el("button", { type: "button", class: "type-chip", "data-type": t[0], "aria-pressed": "false" }, t[1]);
      b.appendChild(el("small", { "aria-hidden": "true" }, String(n[t[0]]))); b.setAttribute("aria-label", t[1] + ", " + n[t[0]] + " plants");
      b.addEventListener("click", function () { setType(t[0]); }); tbar.appendChild(b); });
    if (TYPE !== "all" && !n[TYPE]) TYPE = "all"; setType(TYPE, true);
  }
  function render() {
    if (pressing) { pendingRender = true; return; } pendingRender = false;
    var keep = shown;
    var shells = Array.prototype.slice.call(list.querySelectorAll(".card.is-pending"));
    var bySrc = {};
    shells.forEach(function (c) {
      var img = c.querySelector(".ph img");
      var key = img && (img.getAttribute("src") || img.src || "").split("?")[0];
      if (key && !bySrc[key]) bySrc[key] = c;
    });
    list.setAttribute("aria-busy", "false"); shown = 0; infos = []; if (io) io.disconnect();
    var oldMore = list.querySelector(".grid-more"); if (oldMore) oldMore.remove();
    var mark = null;
    if (shells.length) { mark = el("div", { "aria-hidden": "true" }); list.insertBefore(mark, list.firstChild); }
    else list.innerHTML = "";
    function place(p, j) {
      var src = (p.image || "").split("?")[0], shell = src && bySrc[src], live;
      if (shell) { delete bySrc[src]; live = card(p, j, shell); }
      else live = card(p, j);
      if (mark) list.insertBefore(live, mark); else list.appendChild(live);
    }
    if (shells.length) {
      /* Upgrade matching shells in place (image never leaves the document, so LCP is not reset). */
      PLANTS.slice(0, BATCH).forEach(place);
      shown = Math.min(PLANTS.length, BATCH);
      if (mark) mark.remove();
      Array.prototype.slice.call(list.querySelectorAll(".card.is-pending")).forEach(function (c) { c.remove(); });
      if (shown < PLANTS.length) {
        var s = el("div", { class: "grid-more", "aria-hidden": "true" }); list.appendChild(s);
        if ("IntersectionObserver" in window) { io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); more(); update(); } }, { rootMargin: "800px" }); io.observe(s); }
        else more();
      }
      while (keep > shown && shown < PLANTS.length) more();
    } else {
      more(); while (keep > shown && shown < PLANTS.length) more();
    }
    update(); buildTypes();
    shellPhotos = {};
    document.dispatchEvent(new CustomEvent("ienn-grid-rendered"));
  }
  function more() {   // progressive render: next BATCH cards when the sentinel scrolls near view
    var old = list.querySelector(".grid-more"); if (old) old.remove();
    PLANTS.slice(shown, shown + BATCH).forEach(function (p, j) { list.appendChild(card(p, shown + j)); });
    shown = Math.min(PLANTS.length, shown + BATCH);
    if (shown < PLANTS.length) {
      var s = el("div", { class: "grid-more", "aria-hidden": "true" }); list.appendChild(s);
      if ("IntersectionObserver" in window) { io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); more(); update(); } }, { rootMargin: "800px" }); io.observe(s); }
      else more();
    }
  }
  function SEAL_AT() { var q = null; try { q = new URLSearchParams(location.search).get("seal"); } catch (e) {}
    return q === "photo" || q === "body" ? q : (typeof SEAL_PLACEMENT === "string" ? SEAL_PLACEMENT : "body"); }
  var SHORT = { '2"': "2-inch", '4"': "4-inch", 'Tree pot': "Tree pot", '1 gal': "1-gal" };
  function askNote() { var n = el("span", { class: "ask-note" }); n.appendChild(document.createTextNode("Ask us: "));
    n.appendChild(el("a", { class: "contact-tel", href: "tel:" + CONTACT_TEL }, "call")); n.appendChild(document.createTextNode(" or "));
    n.appendChild(el("a", { class: "contact-sms", href: "sms:" + CONTACT_TEL }, "text")); return n; }
  var shellPhotos = {};
  function takeShellPhotos() {
    var map = {};
    Array.prototype.forEach.call(list.querySelectorAll(".card.is-pending .ph picture, .card.is-pending .ph > img"), function (node) {
      var img = node.tagName === "IMG" ? node : node.querySelector("img");
      var key = img && (img.getAttribute("src") || img.src || "").split("?")[0];
      if (key && !map[key]) map[key] = node;
    });
    return map;
  }
  function plantPhotoEl(p, idx) {
    var sizes = "(max-width: 600px) 48vw, 260px";
    if (p.image && shellPhotos[p.image]) {
      var node = shellPhotos[p.image]; delete shellPhotos[p.image];
      var img = node.tagName === "IMG" ? node : node.querySelector("img");
      if (img) {
        img.alt = p.name;
        img.loading = idx < 4 ? "eager" : "lazy";
        if (idx < 2) img.setAttribute("fetchpriority", "high");
        else img.removeAttribute("fetchpriority");
      }
      return node;   // keep the already-painted LCP image in the DOM
    }
    var img = el("img", { src: p.image, alt: p.name, loading: idx < 4 ? "eager" : "lazy", decoding: "async" });
    if (idx < 2) img.setAttribute("fetchpriority", "high");
    if (p.srcset) { img.setAttribute("srcset", p.srcset); img.setAttribute("sizes", sizes); }
    if (p.webpSrcset) {
      var pic = el("picture");
      pic.appendChild(el("source", { type: "image/webp", srcset: p.webpSrcset, sizes: sizes }));
      pic.appendChild(img);
      return pic;
    }
    return img;
  }
    function card(p, idx, existing) {
      var ps = pstate(p), card = existing || el("article", { class: "card" + (ps === "out" ? " sold-out" : ""), "aria-labelledby": p.id + "-name" });
      card.className = "card" + (ps === "out" ? " sold-out" : "");
      card.setAttribute("aria-labelledby", p.id + "-name");
      card.removeAttribute("aria-busy");
      delete card.dataset.pending;
      card.dataset.id = p.id; card.dataset.group = typeGroup(p) || ""; if (String(p.name).length >= 16) card.classList.add("long-name");   // may wrap to 2 lines: slightly smaller title, tighter gaps (shop.css)
      var ph = existing && existing.querySelector(".ph");
      if (ph) {
        Array.prototype.slice.call(ph.children).forEach(function (c) {
          if (c.tagName === "PICTURE" || c.tagName === "IMG" || (c.classList && c.classList.contains("leaf"))) return;
          c.remove();
        });
        Array.prototype.slice.call(card.children).forEach(function (c) { if (c !== ph) c.remove(); });
      } else {
        ph = el("div", { class: "ph" });
        if (p.image) ph.appendChild(plantPhotoEl(p, idx)); else { ph.appendChild(el("span", { class: "leaf" }, "🌿")); ph.setAttribute("aria-hidden", "true"); }
      }
      if (p.image) {
        var kept = ph.querySelector("img");
        if (kept) {
          kept.alt = p.name;
          kept.loading = idx < 4 ? "eager" : "lazy";
          if (idx < 2) kept.setAttribute("fetchpriority", "high");
          else kept.removeAttribute("fetchpriority");
        } else ph.appendChild(plantPhotoEl(p, idx));
      }
      var lo = p.sizes.filter(function (z) { return shownSize(z) && isFinite(z.price); }).map(function (z) { return z.price; });
      if (lo.length) ph.appendChild(el("span", { class: "price-tag", "aria-hidden": "true" }, (lo.length > 1 ? "from $" : "$") + Math.min.apply(null, lo)));
      if (p.badge) ph.appendChild(el("span", { class: "pick-badge" + (p.badgeAuto ? " auto-" + p.badgeAuto : "") }, String(p.badge)));
      if (p.badge) ph.removeAttribute("aria-hidden");
      capOverlays(ph); if (ph.parentNode !== card) card.appendChild(ph);
      if (!existing) {
        card.addEventListener("touchstart", function () { card.classList.add("lift"); }, { passive: true });
        ["touchend", "touchcancel"].forEach(function (t) { card.addEventListener(t, function () { setTimeout(function () { card.classList.remove("lift"); }, 160); }); });
      }
      var cr = p.image && typeof ienPhoto === "function" && ienPhoto(p.name); cr = cr && cr.src === p.image && cr.credit;
      if (cr) { var ca = el("a", { class: "photo-credit", href: cr.url, target: "_blank", rel: "noopener", title: cr.text }, String(cr.text).replace(/^Photo:\s*/, "© "));   // credit sits inside the photo (bottom-right); an <a>, so capOverlays never counts it
        ca.addEventListener("click", function (e) { e.stopPropagation(); }); ph.appendChild(ca); }
      var seal = typeof iennSeal === "function" && iennSeal(p.botanical), sealAt = SEAL_AT();
      if (seal && sealAt === "photo") ph.appendChild(iennSealEl(seal, "photo"));   // a <div>, outside capOverlays' span count; never copied to the clean-photo panel (that clones only img + credit)
      var b = el("div", { class: "body" });
      var h3 = el("h3", { id: p.id + "-name" }); h3.appendChild(el("span", { class: "slot", "aria-hidden": "true" }, String.fromCharCode(65 + Math.floor(idx / 6)) + (idx % 6 + 1))); h3.appendChild(document.createTextNode(p.name)); b.appendChild(h3);
      if (p.botanical) b.appendChild(el("span", { class: "note" }, p.botanical));
      if (seal && sealAt !== "photo") b.appendChild(iennSealEl(seal, "body"));
      var bx = typeof iennBasics === "function" && iennBasics(p.botanical);

      /* With a stock baseline, a size is shown only if qty > 0 (retail-ready). No such size => "Coming soon". */
      var sizes = p.sizes.filter(shownSize);
      if (!sizes.length) { card.classList.add("coming-soon"); b.appendChild(el("span", { class: "soon-pill" }, "Coming soon")); card.appendChild(b); return withBasics(card, p, bx); }
      if (sizes.some(youngReq)) card.classList.add("has-young");
      var badge = el("span", { class: "badge " + ps }, ps === "ok" ? "Available · Get yours now" : ps === "ask" ? "We'll confirm availability" : "Coming soon");
      b.appendChild(badge);
      var pick = null, only = sizes.filter(function (z) { return canAdd(z); }), ready = only.filter(inStock); if (BASELINE ? only.length : only.length === 1) pick = ready.length ? ready[0] : only[0];   // default: first in-stock size, else first requestable size
      var fs = el("fieldset", { class: "chips" }); fs.appendChild(el("legend", {}, "Size"));
      var info = el("span", { class: "price" }), ask = askNote(); ask.hidden = true;
      var add, minus, inp, plus, msg;
      function want() { return clamp(inp ? inp.value : 1); }
      function room() { return pick ? Math.max(0, IENNStock.maxQty(pick) - (cart[p.id + "|" + pick.key] || 0)) : 99; }
      function addLabel() { return pick && youngReq(pick) ? "Add request to tray" : "Add to tray"; }   // request size selected => "Add request to tray"
      var CAPMSG = "That's all we have for now", REQCAP = "That's all we can take as a request for now";
      function capMsg() { return pick && youngReq(pick) ? REQCAP : CAPMSG; }
      function showInfo() {
        var ok = canAdd(pick), st = pick ? IENNStock.sizeState(pick, (cart[p.id + "|" + pick.key] || 0) + want()) : null;
        info.textContent = "";
        ask.hidden = !(st === "ask");
        if (add) { add.disabled = false; add.textContent = addLabel(); add.classList.toggle("add-request", !!(pick && youngReq(pick))); add.dataset.ready = ok ? "1" : "0"; }
        if (pick) hint.textContent = "";
        var rm = room();
        if (inp && pick) inp.max = String(Math.max(1, rm));
        [minus, inp, plus].forEach(function (x) { if (x) x.disabled = !ok; });
        if (plus && ok) { var atCap = want() >= rm; plus.disabled = atCap; plus.classList.toggle("at-cap", atCap); }
        if (add && ok && rm <= 0) { add.disabled = true; add.textContent = "In your tray"; [minus, inp, plus].forEach(function (x) { if (x) x.disabled = true; }); }
        if (msg && !msg.dataset.keep) { msg.className = "incart"; msg.textContent = "";
          if (ok && rm <= 0) { msg.classList.add("cap-msg"); msg.textContent = CAPMSG; }
          else if (ok && IENNStock.lowStock(pick)) { msg.classList.add("stock-tag", "low-tag"); msg.textContent = "Only a few left"; }
          else if (ok && pick && !IENNStock.isAsk(pick) && pick.qty != null && pick.qty > 0) { msg.classList.add("stock-tag", "in-tag"); msg.textContent = "In stock"; } }
      }
      var saved = UI[p.id], savedZ = saved && sizes.find(function (z) { return z.key === saved.key && canAdd(z); });
      if (savedZ) pick = savedZ;
      sizes.forEach(function (z) {
        var c = el("button", { type: "button", class: "chip", "data-key": z.key, "aria-pressed": (BASELINE || savedZ) && z === pick ? "true" : "false" },
          (SHORT[z.key] || z.label) + " $" + z.price);
        c.setAttribute("aria-label", z.label + ", $" + z.price);
        c.addEventListener("click", function () {
          fs.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
          pick = z; inp.value = Math.min(want(), IENNStock.maxQty(z)); remember(); showInfo();
        });
        fs.appendChild(c);
      });
      var hint = el("p", { class: "size-hint", "aria-live": "polite" }); b.appendChild(fs); b.appendChild(hint); b.appendChild(info);
      var row = el("div", { class: "row" });
      var stp = el("div", { class: "stepper", role: "group", "aria-label": "Quantity of " + p.name });
      minus = el("button", { type: "button", "aria-label": "Fewer " + p.name }, "−");
      inp = el("input", { type: "number", min: "1", max: "99", value: "1", inputmode: "numeric", "aria-label": "Quantity of " + p.name });
      plus = el("button", { type: "button", "aria-label": "More " + p.name }, "+");
      [minus, inp, plus].forEach(function (x) { stp.appendChild(x); });
      function remember() { UI[p.id] = { key: pick ? pick.key : (UI[p.id] && UI[p.id].key), qty: clamp(inp.value) }; }
      if (saved && saved.qty > 1) inp.value = Math.min(saved.qty, pick ? IENNStock.maxQty(pick) : 99);
      function cap(v) { return Math.min(clamp(v), Math.max(1, room())); }
      function flash(t) { if (!msg) return; msg.dataset.keep = "1"; msg.className = "incart cap-msg"; msg.textContent = t; clearTimeout(msg._t); msg._t = setTimeout(function () { delete msg.dataset.keep; showInfo(); }, 2600); }
      minus.addEventListener("click", function () { inp.value = cap(inp.value - 1); remember(); showInfo(); });
      plus.addEventListener("click", function () { var nv = clamp(+inp.value + 1); inp.value = cap(nv); remember(); showInfo(); if (pick && nv > room()) flash(capMsg()); });
      inp.addEventListener("input", function () { remember(); showInfo(); });
      inp.addEventListener("change", function () { var raw = clamp(inp.value); inp.value = cap(raw); remember(); showInfo(); if (pick && raw > room()) flash(capMsg()); });
      add = el("button", { type: "button", class: "add" }, "Add to tray");
      msg = el("div", { class: "incart", "aria-live": "polite" });
      add.addEventListener("click", function () {
        if (!canAdd(pick)) {
          hint.textContent = "Choose a size first"; fs.classList.remove("nudge"); void fs.offsetWidth; fs.classList.add("nudge"); return;
        }
        hint.textContent = "";
        if (stale) { queueAdd(p.id, pick.key, clamp(inp.value)); add.disabled = true; add.textContent = "Checking stock\u2026"; return; }   // list is from the saved copy: add only against fresh data
        var k = p.id + "|" + pick.key, wantN = (cart[k] || 0) + clamp(inp.value), mx = IENNStock.maxQty(pick);
        var capped = wantN > mx; if (capped) wantN = mx;
        if (wantN <= (cart[k] || 0)) { flash(capMsg()); return; }
        cart[k] = Math.min(wantN, 99); lastAdded = k; save(); inp.value = 1; remember(); update(); showInfo(); bumpTray(); scheduleRecheck();
        if (typeof iennVisitEvent === "function") iennVisitEvent("added-to-tray", { slug: p.id });
        msg.dataset.keep = "1"; msg.className = "incart"; msg.textContent = capped ? "✓ Added. " + capMsg() : "✓ Added " + wantN + " × " + pick.label + (youngReq(pick) ? " as a request" : "");
        clearTimeout(msg._t); msg._t = setTimeout(function () { delete msg.dataset.keep; showInfo(); }, 2600);
      });
      row.appendChild(stp); row.appendChild(add);
      b.appendChild(row); b.appendChild(msg); showInfo(); infos.push(showInfo);
      card.appendChild(b); return withBasics(card, p, bx);
  }
  /* Plant basics: swipe right-to-left (or tap "Plant basics ›") to a second panel. Data: data/plant-basics.js. */
  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(w, h, inner, cls) { var s = document.createElementNS(SVGNS, "svg"); s.setAttribute("viewBox", "0 0 " + w + " " + h); s.setAttribute("aria-hidden", "true"); if (cls) s.setAttribute("class", cls); s.innerHTML = inner; return s; }
  /* Universal, conventional-color icon set (24 grid) */
  var ICON = {
    drop: '<path fill="#2f86d6" d="M12 2.5C8.8 7.6 5.5 10.7 5.5 15a6.5 6.5 0 0 0 13 0c0-4.3-3.3-7.4-6.5-12.5z"/><path fill="#fff" opacity=".6" d="M9.2 14.2c0-1.4.8-2.7 1.6-3.6.3 1.4-.2 3.2-1.6 3.6z"/>',
    full: '<g fill="#f59e0b"><path d="M12 .8l1.8 3.6h-3.6zM12 23.2l-1.8-3.6h3.6zM.8 12l3.6-1.8v3.6zM23.2 12l-3.6 1.8v-3.6zM4.1 4.1l3.8 1.3-2.5 2.5zM19.9 19.9L16 18.6l2.5-2.5zM4.1 19.9l1.3-3.8 2.5 2.5zM19.9 4.1l-1.3 3.8-2.5-2.5z"/></g><circle cx="12" cy="12" r="5.6" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.2"/>',
    part: '<g fill="#f59e0b"><path d="M10 1l1.6 3.2H8.4zM1 10l3.2-1.6v3.2zM3.6 3.6l3.4 1.1-2.3 2.3zM16.4 3.6l-1.1 3.4-2.3-2.3z"/></g><circle cx="10" cy="10" r="4.8" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.1"/><path fill="#fff" stroke="#94a3b8" stroke-width="1.4" d="M8 21a3.8 3.8 0 0 1 .3-7.6 5.2 5.2 0 0 1 9.8 1.3 3.2 3.2 0 0 1-.4 6.3z"/>',
    shade: '<path fill="#94a3b8" d="M6.5 19.5a4.5 4.5 0 0 1 .4-9 6.2 6.2 0 0 1 11.7 1.6 3.8 3.8 0 0 1-.5 7.4z"/><path fill="#cbd5e1" d="M9 12.5a4 4 0 0 1 7.4-1.4 5 5 0 0 0-7.4 1.4z"/>',
    soil: '<path fill="#16a34a" d="M12 12V7c-1.3-3-5-3.3-6.5-2 1.5 2.8 4.2 3.5 6.5 2zm0-2.5c1.3-3 5-3.3 6.5-2-1.5 2.8-4.2 3.5-6.5 2z"/><path stroke="#15803d" stroke-width="1.6" d="M12 13V6.5"/><path fill="#92400e" d="M2 13.5h20v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><g fill="#b45309"><circle cx="6" cy="17" r="1.2"/><circle cx="11" cy="18.5" r="1"/><circle cx="16.5" cy="16.5" r="1.3"/><circle cx="19" cy="19.3" r=".9"/></g>',
    pollinators: '<path fill="#f97316" stroke="#111" stroke-width="1.3" stroke-linejoin="round" d="M11.3 10.8C9.6 5.4 4 3.6 2.4 5.6c-1.3 1.8.4 5.6 3.4 6.4 2 .5 4 .1 5.5-1.2zM12.7 10.8C14.4 5.4 20 3.6 21.6 5.6c1.3 1.8-.4 5.6-3.4 6.4-2 .5-4 .1-5.5-1.2z"/><path fill="#fb923c" stroke="#111" stroke-width="1.3" stroke-linejoin="round" d="M11.3 12.2c-3.6.6-6.4 3.4-5.6 5.8.7 1.9 4 1.5 5.6-1.6zM12.7 12.2c3.6.6 6.4 3.4 5.6 5.8-.7 1.9-4 1.5-5.6-1.6z"/><path fill="none" stroke="#111" stroke-width=".8" d="M11 9.6L5 6.5M10.8 10.4L4 10M11 12.8l-4 3.2M13 9.6l6-3.1M13.2 10.4L20 10M13 12.8l4 3.2"/><g fill="#fff"><circle cx="3.4" cy="6.6" r=".55"/><circle cx="3.9" cy="9.4" r=".55"/><circle cx="20.6" cy="6.6" r=".55"/><circle cx="20.1" cy="9.4" r=".55"/><circle cx="6.6" cy="17.8" r=".5"/><circle cx="17.4" cy="17.8" r=".5"/></g><rect x="11.1" y="7" width="1.8" height="11" rx=".9" fill="#111"/><path fill="none" stroke="#111" stroke-width="1.1" stroke-linecap="round" d="M11.6 7.4L10 3.8M12.4 7.4L14 3.8"/>',
    hummingbirds: '<path fill="#15803d" d="M8.5 14.8C8 10 10.6 7 13.6 6.7l1.6 6.2c-1.4 2.8-3.8 4.8-6.7 5.4z"/><path fill="#22c55e" d="M9.6 13.2L2 6.6c3.6-.5 6.7.8 8.8 3.4z"/><path fill="#16a34a" d="M8.6 18.2l-2.2 3.8 3.3-2.5z"/><path fill="#db2777" d="M13.4 6.6c2.4-.5 4.3 1 4.4 3.1.1 2.1-1.2 3.8-3 4.6l-1.9.4z"/><path fill="#f472b6" d="M15.6 8.1c1 .2 1.6 1 1.6 1.8-.6-.3-1.3-.5-2.1-.4z"/><path stroke="#1f2937" stroke-width="1.5" stroke-linecap="round" d="M17.6 9.2l5-1.4"/><circle cx="15.6" cy="8.9" r=".75" fill="#111"/><path fill="#f5f5f4" d="M9.2 14.6c1.4.4 2.6.1 3.6-.6l.2 1.7c-1.4.8-2.8 1-4.1.6z"/>',
    birds: '<path fill="#1d4ed8" d="M3 19.5l5.6-5.2 1.6 1.8z"/><path fill="#9ca3af" d="M7.5 15.5c.5-4 3.8-6.6 7.6-6.2l1 7c-2.3 2-5.6 2.4-8.6-.8z"/><path fill="#f1f5f9" d="M9.5 16.2c2.6 1.4 5.2 1.2 7-.4l.2 1.4c-2 2.2-5.4 2.2-7.2-1z"/><path fill="#2563eb" d="M14.2 9.4c.2-2.8 2.4-4.6 4.8-4.2 1.4.3 2.2 1.4 2.2 2.6l-2 1.3c-.2 1.8-1.2 3.4-2.8 4.3z"/><path fill="#3b82f6" d="M8.2 13.6c2-2.6 5.6-3 8-1.2-1.5 2.6-5 3.6-8 1.2z"/><path fill="none" stroke="#2563eb" stroke-width="1" d="M14.8 12.6c.9.3 1.8.1 2.4-.6"/><path fill="#111" d="M21 7.6l2.4.5-2.3.9z"/><circle cx="18.8" cy="7.2" r=".7" fill="#111"/><path fill="#f8fafc" d="M17.8 8.3c.8.3 1.8.2 2.4-.3l-.4 1c-.6.3-1.4.2-2-.2z"/><path fill="none" stroke="#57534e" stroke-width="1.1" stroke-linecap="round" d="M12 17.8l-.5 2.8M13.8 17.8l.3 2.8"/>',
    fragrant: '<g fill="#ec4899"><circle cx="12" cy="14" r="2.8"/><circle cx="12" cy="20" r="2.8"/><circle cx="9" cy="17" r="2.8"/><circle cx="15" cy="17" r="2.8"/></g><circle cx="12" cy="17" r="1.8" fill="#fbbf24"/><path fill="none" stroke="#a855f7" stroke-width="1.6" stroke-linecap="round" d="M7 10c-1.3-1.6 1.3-2.4 0-4.5M12 9.5c-1.3-1.6 1.3-2.6 0-6M17 10c-1.3-1.6 1.3-2.4 0-4.5"/>',
    containers: '<path fill="#c2410c" d="M5 11.5h14l-1.8 9.2a1.5 1.5 0 0 1-1.5 1.3H8.3a1.5 1.5 0 0 1-1.5-1.3z"/><rect x="4" y="9.8" width="16" height="3.2" rx="1.2" fill="#9a3412"/><path fill="#16a34a" d="M12 9.8V5.5c-1.2-2.6-4.5-3-6-1.8 1.4 2.4 3.8 3.2 6 1.8M12 7c1.2-2.6 4.5-3 6-1.8-1.4 2.4-3.8 3.2-6 1.8"/>',
    bloom: '<g fill="#a78bfa"><circle cx="12" cy="6.5" r="3.8"/><circle cx="17.4" cy="10.4" r="3.8"/><circle cx="15.3" cy="16.8" r="3.8"/><circle cx="8.7" cy="16.8" r="3.8"/><circle cx="6.6" cy="10.4" r="3.8"/></g><circle cx="12" cy="12" r="2.9" fill="#fbbf24"/>',
    heat: '<path fill="#fff" stroke="#374151" stroke-width="1.4" d="M9.8 4.5a2.2 2.2 0 0 1 4.4 0v9a4.3 4.3 0 1 1-4.4 0z"/><circle cx="12" cy="17.2" r="2.6" fill="#dc2626"/><rect x="11" y="7" width="2" height="9" rx="1" fill="#dc2626"/>'
  };
  var SUNL = { full: "Full sun", part: "Part sun", shade: "Shade" }, WATL = ["", "Low water", "Moderate water", "Regular water"];
  var SOILL = { "Fast-draining": "Fast-draining", "Clay-tolerant": "Clay OK", "Adaptable": "Any soil" };
  var SEAS = [["W", "Win", "Winter"], ["Sp", "Spr", "Spring"], ["Su", "Sum", "Summer"], ["F", "Fall", "Fall"]];
  ICON.butterflies = ICON.pollinators;   // butterflies-only chip (e.g. Blue grama: skippers, no bee records)
  var WILDL = { pollinators: "Bees & butterflies", butterflies: "Butterflies", hummingbirds: "Hummingbirds", birds: "Birds", fragrant: "Fragrant", containers: "Pot-friendly", heat: "Heat tough" };
  function ft(a) { function i(v) { return Math.round(v * 12); }   // sizes under 1 ft read in inches (e.g. low grasses)
    if (a[1] < 1) return (a[0] === a[1] ? i(a[0]) : i(a[0]) + "\u2013" + i(a[1])) + " in";
    if (a[0] < 1) return i(a[0]) + " in\u2013" + a[1] + " ft";
    return (a[0] === a[1] ? a[0] : a[0] + "\u2013" + a[1]) + " ft"; }
  function icon(name, label, off) { var s = svg(24, 24, ICON[name], "bi" + (off ? " off" : "")); if (label) { s.setAttribute("role", "img"); s.removeAttribute("aria-hidden"); s.setAttribute("aria-label", label); var t = document.createElementNS(SVGNS, "title"); t.textContent = label; s.insertBefore(t, s.firstChild); } return s; }
  /* Generic solid silhouettes by life form, one green; drawn in a box gw wide x gh tall sitting on the ground line. */
  function plantShape(x, cx, base, gw, gh) {
    var G = "#4d7c55", r = gw / 2, f = x.shape || x.form || "Shrub", P = function (d) { return '<path fill="' + G + '" d="' + d + '"/>'; }, L = function (d, w) { return '<path fill="none" stroke="' + G + '" stroke-width="' + (w || 1.4) + '" stroke-linecap="round" d="' + d + '"/>'; }, top = base - gh, o = "";
    if (false) return '<rect x="' + (cx - 1.2) + '" y="' + (base - gh * .1) + '" width="2.4" height="' + (gh * .1) + '" fill="' + G + '"/>' + P("M" + cx + " " + top + "C" + (cx + r * .35) + " " + (top + gh * .3) + " " + (cx + r * .55) + " " + (base - gh * .35) + " " + (cx + r * .4) + " " + (base - gh * .1) + "H" + (cx - r * .4) + "C" + (cx - r * .55) + " " + (base - gh * .35) + " " + (cx - r * .35) + " " + (top + gh * .3) + " " + cx + " " + top + "z");
    if (f === "Small tree" || f === "SmallTree") { var sw = Math.max(gw, gh * 1.2) / 2, sch = gh * .72, sb = top + sch;   // small tree / large shrub: 2-3 short stems, low rounded lumpy canopy
      [-.28, 0, .28].forEach(function (k) { o += P("M" + (cx + k * sw * .25 - 1.1) + " " + base + "L" + (cx + k * sw * .7 - .9) + " " + (sb - sch * .2) + "h1.8L" + (cx + k * sw * .25 + 1.1) + " " + base + "z"); });
      [[-.5, .55, .5, .42], [.5, .55, .5, .42], [0, .38, .6, .45], [-.2, .62, .55, .38], [.25, .62, .55, .38]].forEach(function (l) { o += '<ellipse cx="' + (cx + l[0] * sw) + '" cy="' + (top + l[1] * sch) + '" rx="' + (l[2] * sw) + '" ry="' + (l[3] * sch) + '" fill="' + G + '"/>'; });
      return o; }
    if (f === "Tree") { var cw = Math.max(gw, gh * 1.5) / 2, ch = gh * .62, ctop = top, cb = ctop + ch, tk = Math.max(2.4, cw * .12);   // coast-live-oak: short trunk, branching, broad lumpy canopy
      o += P("M" + (cx - tk) + " " + base + "L" + (cx - tk * .7) + " " + (cb - ch * .05) + "L" + (cx - cw * .55) + " " + (cb - ch * .25) + "L" + (cx - cw * .5) + " " + (cb - ch * .15) + "L" + (cx - tk * .2) + " " + (cb + ch * .1) + "L" + (cx + tk * .2) + " " + (cb + ch * .1) + "L" + (cx + cw * .5) + " " + (cb - ch * .15) + "L" + (cx + cw * .55) + " " + (cb - ch * .25) + "L" + (cx + tk * .7) + " " + (cb - ch * .05) + "L" + (cx + tk) + " " + base + "z");
      [[-.62, .62, .4, .38], [.62, .62, .4, .38], [-.3, .4, .45, .45], [.3, .38, .45, .45], [0, .3, .4, .42], [-.85, .72, .2, .25], [.85, .72, .2, .25], [0, .65, .7, .3]].forEach(function (l) { o += '<ellipse cx="' + (cx + l[0] * cw) + '" cy="' + (ctop + l[1] * ch) + '" rx="' + (l[2] * cw) + '" ry="' + (l[3] * ch) + '" fill="' + G + '"/>'; });
      return o; }
    if (f === "Grass") { for (var i = -4; i <= 4; i++) { var tx = cx + i * r * .26, ty = top + Math.abs(i) * gh * .1 + gh * .05; o += L("M" + (cx + i * .6) + " " + base + "Q" + (cx + i * r * .1) + " " + (base - gh * .6) + " " + tx + " " + ty, 2.2); }
      [-.45, .05, .5].forEach(function (k) { var sx = cx + k * r * .8; o += L("M" + cx + " " + base + "Q" + sx + " " + (base - gh * .5) + " " + (sx + k * 2) + " " + (top - 1), .8) + '<ellipse cx="' + (sx + k * 2) + '" cy="' + top + '" rx="1.1" ry="2.4" fill="' + G + '"/>'; });
      return P("M" + (cx - r * .3) + " " + base + "Q" + cx + " " + (base - gh * .3) + " " + (cx + r * .3) + " " + base + "z") + o; }
    if (f === "Vine") { var vh = gh * .85, vt = base - vh, pp = cx, amp = Math.max(4, Math.min(gw * .25, 8));   // simple: post + one twining stem + a few leaves
      o += '<rect x="' + (pp - 1.4) + '" y="' + vt + '" width="2.8" height="' + vh + '" rx="1" fill="#a8a29e"/>';
      o += L("M" + pp + " " + base + "C" + (pp + amp) + " " + (base - vh * .2) + " " + (pp - amp) + " " + (base - vh * .4) + " " + pp + " " + (base - vh * .55) + "S" + (pp + amp) + " " + (base - vh * .85) + " " + (pp - 1) + " " + (vt + 1), 1.8);
      [[.18, 1], [.42, -1], [.66, 1], [.88, -1]].forEach(function (q) { var ly = base - vh * q[0], lx = pp + q[1] * amp * .9, sz = Math.max(3, amp * .7);
        o += P("M" + (lx - q[1] * sz * .3) + " " + ly + "Q" + (lx + q[1] * sz * .6) + " " + (ly - sz * .9) + " " + (lx + q[1] * sz * 1.4) + " " + (ly - sz * .2) + "Q" + (lx + q[1] * sz * .6) + " " + (ly + sz * .5) + " " + (lx - q[1] * sz * .3) + " " + ly + "z"); });
      return o; }
    if (f === "Succulent") { for (var j = -5; j <= 5; j++) { var ang = j / 5 * 1.3, len = gh * .62 * (1 - Math.abs(j) * .05); o += P("M" + (cx - 2.2) + " " + base + "L" + (cx + Math.sin(ang) * Math.max(len, r * .9)) + " " + (base - Math.cos(ang) * len) + "L" + (cx + 2.2) + " " + base + "z"); }
      return o + L("M" + cx + " " + (base - gh * .3) + "V" + (top + gh * .2), 2) + P("M" + (cx - 2.4) + " " + (top + gh * .3) + "Q" + cx + " " + (top - 1) + " " + (cx + 2.4) + " " + (top + gh * .3) + "z"); }
    if (f === "Wildflower" || f === "Annual") { var fh = gh * .38;   // poppy: low feathery foliage, slender stems, open cups
      for (var m = -6; m <= 6; m++) { var ex = cx + m * r * .15, ey = base - fh * (1 - Math.abs(m) * .1); o += L("M" + (cx + m * .4) + " " + base + "Q" + (cx + m * r * .06) + " " + (base - fh * .5) + " " + ex + " " + ey, 1.4); }
      [[-.55, .78], [-.05, 1], [.5, .86]].forEach(function (q) { var fx = cx + q[0] * r, fy = base - gh * q[1] + gh * .14, cr = Math.max(2.6, gh * .13);
        o += L("M" + (cx + q[0] * r * .3) + " " + (base - fh * .6) + "Q" + (fx - q[0] * 2) + " " + (fy + gh * .3) + " " + fx + " " + (fy + cr * .3), 1);
        o += P("M" + (fx - cr) + " " + (fy - cr * .7) + "Q" + (fx - cr * .9) + " " + (fy + cr * .6) + " " + fx + " " + (fy + cr * .6) + "Q" + (fx + cr * .9) + " " + (fy + cr * .6) + " " + (fx + cr) + " " + (fy - cr * .7) + "Q" + (fx + cr * .5) + " " + (fy - cr * .1) + " " + fx + " " + (fy - cr * .55) + "Q" + (fx - cr * .5) + " " + (fy - cr * .1) + " " + (fx - cr) + " " + (fy - cr * .7) + "z"); });
      return o; }
    if (f === "Perennial") { var ch = gh * .5;
      o += P("M" + (cx - r) + " " + base + "Q" + (cx - r) + " " + (base - ch) + " " + (cx - r * .4) + " " + (base - ch) + "Q" + cx + " " + (base - ch * 1.3) + " " + (cx + r * .4) + " " + (base - ch) + "Q" + (cx + r) + " " + (base - ch) + " " + (cx + r) + " " + base + "z");
      [-.5, 0, .45].forEach(function (k, i) { var fx = cx + k * r, fy = top + (i === 1 ? 0 : gh * .12); o += L("M" + fx + " " + (base - ch * .8) + "V" + (fy + 2), 1) + '<circle cx="' + fx + '" cy="' + (fy + 2) + '" r="' + Math.max(1.6, gh * .07) + '" fill="' + G + '"/>'; });
      return o; }
    var sh = gh;   // Shrub (and Perennial/Wildflower): solid rounded mound
    return P("M" + (cx - r) + " " + base + "C" + (cx - r * 1.05) + " " + (base - sh * .75) + " " + (cx - r * .5) + " " + (base - sh) + " " + cx + " " + (base - sh) + "C" + (cx + r * .5) + " " + (base - sh) + " " + (cx + r * 1.05) + " " + (base - sh * .75) + " " + (cx + r) + " " + base + "z");
  }
  function sizeArt(x) {   // plant silhouette vs a 6' person, true scale per frame, auto-zoomed so the plant reads well
    var W = 96, H = 50, base = H - 1, room = H - 7, hmax = x.h[1];
    var sc = hmax <= 3 ? room * .9 / hmax : room / Math.max(6, hmax);   // small: zoom in (person cropped); mid: fit person; big: fit plant
    var ph = 6 * sc, gh = hmax * sc, gw = Math.min(60, Math.max(22, x.w[1] * sc * 1.1)), px = 4, cx = 24 + gw / 2, o = "";
    var hr = ph * .085, bw = ph * .1;
    o += '<g fill="#9ca3af"><circle cx="' + (px + 6) + '" cy="' + (base - ph + hr) + '" r="' + hr + '"/><path d="M' + (px + 6 - bw) + ' ' + base + 'V' + (base - ph * .5) + 'Q' + (px + 6 - bw * 1.2) + ' ' + (base - ph * .79) + ' ' + (px + 6) + ' ' + (base - ph * .8) + 'Q' + (px + 6 + bw * 1.2) + ' ' + (base - ph * .79) + ' ' + (px + 6 + bw) + ' ' + (base - ph * .5) + 'V' + base + 'z"/></g>';
    o += '<path d="M' + (px + 6) + ' ' + base + 'V' + (base - ph * .44) + '" stroke="#fff" stroke-width="' + Math.max(.6, bw * .25) + '"/>';
    o += plantShape(x, cx + 4, base, gw, gh);
    o += '<path d="M0 ' + base + 'H' + W + '" stroke="#d6d3d1" stroke-width="1.5"/>';
    return svg(W, H, o, "size-art");
  }
  function chip(iconEls, label, cls) { var c = el("span", { class: "fchip" + (cls ? " " + cls : "") }); var ic = el("span", { class: "fchip-i", "aria-hidden": "true" }); iconEls.forEach(function (n) { ic.appendChild(n); }); c.appendChild(ic); c.appendChild(el("span", { class: "fchip-t" }, label)); return c; }

  /* Compact link to species care page when Eric-approved care exists. Full intro/bullets live on plant-care.html only. */
  function speciesCareLink(x) {
    if (!x || !x.careBullets || !x.careBullets.length || !x.careBotanical) return null;
    var wrap = el("p", { class: "species-care-link" });
    var a = el("a", { href: "plant-care.html?species=" + encodeURIComponent(x.careBotanical) }, "More info & care");
    a.addEventListener("click", function (e) { e.stopPropagation(); });
    wrap.appendChild(a);
    return wrap;
  }
  function basicsPane(p, x) {
    var pane = el("section", { class: "pane-basics", "aria-label": "Plant basics: " + p.name }), inn = el("div", { class: "basics-in" });
    var hd = el("div", { class: "basics-hd" }); var back = null;
    if (x.form) hd.appendChild(el("span", { class: "form-ribbon" }, x.form)); inn.appendChild(hd);
    var care = el("div", { class: "care" });
    /* water: a level 1-3, or a range [min,max] (e.g. [1,2] = "Low–moderate water"; drops above min shown half-tone) */
    var wr = Array.isArray(x.water) ? x.water : [x.water, x.water], wlo = wr[0], whi = wr[1];
    var drops = []; for (var i = 1; i <= 3; i++) { var dr = icon("drop", null, i > whi); if (i > wlo && i <= whi) dr.classList.add("half"); drops.push(dr); }
    care.appendChild(chip(drops, wlo === whi ? WATL[wlo] : WATL[wlo].replace(/ water$/, "") + "\u2013" + WATL[whi].replace(/ water$/, "").toLowerCase() + " water", "water"));
    care.appendChild(chip(x.sun.slice(0, 2).map(function (k) { return icon(k); }), x.sun.map(function (k) { return SUNL[k]; }).join(" / ").replace("Full sun / Part sun", "Sun / part sun"), "sun"));
    care.appendChild(chip([icon("soil")], SOILL[x.soil] || x.soil, "soil"));
    inn.appendChild(care);
    var bl = el("div", { class: "seasons", role: "img", "aria-label": "Blooms: " + (x.bloom.length ? SEAS.filter(function (q) { return x.bloom.indexOf(q[0]) >= 0; }).map(function (q) { return q[2]; }).join(", ") : "no showy flowers") });
    var bh = el("span", { class: "bloom-h", "aria-hidden": "true" }); bh.appendChild(icon("bloom")); bh.appendChild(el("span", { class: "fchip-t" }, "Blooms")); bl.appendChild(bh);
    var bs = el("span", { class: "bloom-s", "aria-hidden": "true" }); SEAS.forEach(function (q) { bs.appendChild(el("span", { class: "sp" + (x.bloom.indexOf(q[0]) >= 0 ? " on" : "") }, q[1])); }); bl.appendChild(bs); inn.appendChild(bl);
    var wl = el("div", { class: "feats" }); (x.wild || []).concat(x.ie ? ["heat"] : []).forEach(function (k) { wl.appendChild(chip([icon(k)], WILDL[k], "f-" + k)); }); inn.appendChild(wl);
    var sz = el("div", { class: "size", role: "img", "aria-label": "Mature size " + ft(x.h) + (x.form === "Vine" ? " long" : " tall") + ", " + ft(x.w) + " wide" }); sz.appendChild(sizeArt(x));
    var sv = el("span", { class: "size-v" }); sv.appendChild(el("b", {}, ft(x.h) + (x.form === "Vine" ? " long" : " tall"))); sv.appendChild(el("b", {}, ft(x.w) + " wide")); sz.appendChild(sv); inn.appendChild(sz);
    var sc = speciesCareLink(x); if (sc) inn.appendChild(sc);
    inn.appendChild(el("p", { class: "basics-fine" }, "Results vary by site"));
    var d2 = el("div", { class: "flip-dots", "aria-hidden": "true" }); d2.appendChild(el("i")); d2.appendChild(el("i", { class: "on" })); inn.appendChild(d2);
    pane.appendChild(inn);
    return { pane: pane };
  }
  /* Eric's rule: never more than 3 text overlays on the front photo. Priority: badge > price > life-form > anything else. */
  var OVERLAY_PRIORITY = [".pick-badge", ".price-tag", ".form-ribbon"], MAX_OVERLAYS = 3;
  function capOverlays(ph) { if (!ph) return; var all = Array.prototype.filter.call(ph.children, function (c) { return c.tagName === "SPAN" && !c.classList.contains("leaf"); });
    function pr(c) { for (var i = 0; i < OVERLAY_PRIORITY.length; i++) if (c.matches(OVERLAY_PRIORITY[i])) return i; return 99; }
    all.sort(function (a, b) { return pr(a) - pr(b); }).slice(MAX_OVERLAYS).forEach(function (c) { c.remove(); }); }
  /* Credit gets whatever width the bottom-left ribbon leaves (never overlaps it); ellipsis only if still too long. */
  var fitQ = [];
  function fitCredit(ph) { fitQ.push(ph); if (fitQ.length === 1) requestAnimationFrame(fitAll); }
  function fitAll() { var q = fitQ; fitQ = []; q.forEach(fitOne); }
  function fitOne(ph) { var c = ph.querySelector(".photo-credit"), r = ph.querySelector(".form-ribbon"); if (!c || !ph.clientWidth) return;
    var used = r ? r.offsetLeft + r.offsetWidth + 6 : 6; c.style.maxWidth = Math.max(40, ph.clientWidth - used - 5) + "px"; }
  window.addEventListener("resize", function () { Array.prototype.forEach.call(document.querySelectorAll(".ph .photo-credit"), function (c) { fitOne(c.parentNode); }); });
  var peeked = false; try { peeked = sessionStorage.getItem("ienn-peek") === "1"; } catch (e) {}
  /* Third panel: the front photo alone, full-bleed, no overlays (so shoppers can see the plant). Panels loop front -> basics -> photo -> front. */
  var CLEAN = true;
  function withBasics(card, p, x) {
    if (!x) return card;
    var track = el("div", { class: "card-track" }), front = el("div", { class: "pane-front" });
    /* If the card is already on the page (photo shells), wrap in place so the LCP <img> is never disconnected. */
    if (card.isConnected) { card.appendChild(track); track.appendChild(front); while (card.firstChild !== track) front.appendChild(card.firstChild); }
    else { while (card.firstChild) front.appendChild(card.firstChild); }
    var bp = basicsPane(p, x), ph0 = front.querySelector(".ph");
    if (ph0 && x.form) ph0.appendChild(el("span", { class: "form-ribbon on-photo", "aria-hidden": "true" }, x.form));
    if (ph0 && ph0.querySelector(".photo-credit")) fitCredit(ph0);
    capOverlays(ph0);
    var fimg0 = ph0 && ph0.querySelector("img"), cp = null;
    if (CLEAN && fimg0) { cp = el("div", { class: "pane-clean", "aria-hidden": "true" }); var srcEl = fimg0.closest("picture") || fimg0; var ci = srcEl.cloneNode(true); var ciImg = ci.tagName === "PICTURE" ? ci.querySelector("img") : ci; if (ciImg) ciImg.removeAttribute("loading"); cp.appendChild(ci);
      var oc = ph0.querySelector(".photo-credit"); if (oc) { var cc = oc.cloneNode(true); cc.style.maxWidth = ""; cc.addEventListener("click", function (e) { e.stopPropagation(); }); cp.appendChild(cc); } }
    var NP = cp ? 3 : 2;
    function dots(on) { var d = el("div", { class: "flip-dots", "aria-hidden": "true" }); for (var k = 0; k < NP; k++) d.appendChild(el("i", k === on ? { class: "on" } : {})); return d; }
    if (cp) { var od = bp.pane.querySelector(".flip-dots"); if (od) od.replaceWith(dots(1)); var cd = dots(2); cd.classList.add("on-clean"); cp.appendChild(cd); }
    var d1 = dots(0);
    if (ph0) ph0.after(d1);
    var fimg = ph0 && ph0.querySelector("img");   // faded copy of the front photo behind the back (same URL, cached)
    if (fimg) { var srcEl = fimg.closest("picture") || fimg; var bgWrap = srcEl.cloneNode(true); var bg = bgWrap.tagName === "PICTURE" ? bgWrap.querySelector("img") : bgWrap; bg.className = ((bg.className ? bg.className + " " : "") + "back-bg").trim(); bg.setAttribute("alt", ""); bg.setAttribute("aria-hidden", "true"); bg.setAttribute("loading", "lazy"); bg.setAttribute("decoding", "async"); if (bgWrap.tagName === "PICTURE") bgWrap.classList.add("back-bg-wrap"); bp.pane.insertBefore(bgWrap, bp.pane.firstChild); bp.pane.classList.add("has-bg"); }
    if (front.parentNode !== track) track.appendChild(front); track.appendChild(bp.pane); if (cp) track.appendChild(cp); if (track.parentNode !== card) card.appendChild(track); card.classList.add("has-basics");
    var side = 0, drag = null, swallow = false;
    function show(on) { card.classList.toggle("showing-basics", !!on); front.setAttribute("aria-hidden", on ? "true" : "false"); bp.pane.setAttribute("aria-hidden", on === 1 ? "false" : "true"); if (cp) cp.setAttribute("aria-hidden", on === 2 ? "false" : "true"); }
    function to(i) { side = Math.max(0, Math.min(NP - 1, i | 0)); track.style.transition = ""; track.style.transform = side ? "translateX(-" + side * 100 + "%)" : ""; show(side); }
    /* Horizontal drag-to-flip (iOS Safari friendly): card is touch-action:pan-y, so vertical page scroll stays native; we only take over once the drag is clearly horizontal. */
    track.addEventListener("touchstart", function (e) { if (e.touches.length !== 1) { drag = null; return; } var t0 = e.touches[0]; drag = { x: t0.clientX, y: t0.clientY, dx: 0, mode: null, w: track.clientWidth || 1 }; }, { passive: true });
    track.addEventListener("touchmove", function (e) { if (!drag) return; var t1 = e.touches[0], dx = t1.clientX - drag.x, dy = t1.clientY - drag.y;
      if (!drag.mode) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; drag.mode = Math.abs(dx) > Math.abs(dy) * 1.2 ? "h" : "v"; if (drag.mode === "h") track.style.transition = "none"; }
      if (drag.mode !== "h") return; e.preventDefault(); drag.dx = dx;
      var off = -side * drag.w + dx; off = Math.max(-(NP - 1) * drag.w, Math.min(0, off)); track.style.transform = "translateX(" + off + "px)"; }, { passive: false });
    function endDrag() { if (!drag) return; var d = drag; drag = null; if (d.mode !== "h") return; swallow = true; setTimeout(function () { swallow = false; }, 350);
      track.style.transition = ""; if (Math.abs(d.dx) > 30) to((side + (d.dx < 0 ? 1 : -1) + NP) % NP); else to(side); }
    track.addEventListener("touchend", endDrag); track.addEventListener("touchcancel", endDrag);
    track.addEventListener("click", function (e) { if (swallow) { e.preventDefault(); e.stopPropagation(); } }, true);
    if (ph0) { ph0.setAttribute("role", "button"); ph0.setAttribute("tabindex", "0"); ph0.setAttribute("aria-label", "Show plant basics for " + p.name); ph0.removeAttribute("aria-hidden"); ph0.classList.add("flippable");
      ph0.addEventListener("click", function (e) { if (e.target.closest("a")) return; to(1); });
      ph0.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); to(1); setTimeout(function () { bp.pane.focus({ preventScroll: true }); }, 350); } }); }
    bp.pane.setAttribute("tabindex", "0"); bp.pane.setAttribute("role", "button"); bp.pane.setAttribute("aria-label", "Plant basics for " + p.name + ". Press to flip back.");
    bp.pane.addEventListener("click", function (e) { if (e.target.closest("a")) return; to(cp ? 2 : 0); });
    if (cp) { cp.setAttribute("tabindex", "0"); cp.setAttribute("role", "button"); cp.setAttribute("aria-label", "Photo of " + p.name + ". Press to go back to the front.");
      cp.addEventListener("click", function (e) { if (e.target.closest("a")) return; to(0); });
      cp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); to(0); if (ph0) setTimeout(function () { ph0.focus({ preventScroll: true }); }, 350); } }); }
    bp.pane.addEventListener("keydown", function (e) { if (e.target.closest("a")) return; if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); if (cp && e.key !== "Escape") { to(2); setTimeout(function () { cp.focus({ preventScroll: true }); }, 350); return; } to(0); if (ph0) setTimeout(function () { ph0.focus({ preventScroll: true }); }, 350); } });
    bp.pane.setAttribute("aria-hidden", "true");
    bp.pane.classList.add("compact");   // uniform compact cards: back always uses the compact layout
    if (!peeked && card.querySelector(".add, .soon-pill")) { peeked = true; try { sessionStorage.setItem("ienn-peek", "1"); } catch (e) {}   // one gentle peek per session, first card only
      if (!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) setTimeout(function () { if (!card.isConnected || side) return; track.style.transform = "translateX(-46px)"; setTimeout(function () { if (!side) track.style.transform = ""; }, 650); }, 1400); }
    return card;
  }

  var lastAdded = null, BASELINE = false, clampNote = "";
  /* Live stock changed since the tray was filled: trim lines to what's ready now, drop sizes that ran out. */
  function reconcile() {
    if (!BASELINE) return; var trimmed = false, gone = false;
    Object.keys(cart).forEach(function (k) { var i = k.lastIndexOf("|"), p = byId(k.slice(0, i)), z = sizeOf(p, k.slice(i + 1));
      if (!p || !z || !keepSize(z)) { delete cart[k]; gone = true; return; }
      var mx = IENNStock.maxQty(z); if (cart[k] > mx) { cart[k] = mx; trimmed = true; } });
    if (trimmed || gone) { save(); clampNote = gone && trimmed ? "Stock changed since you visited, so we trimmed your tray to what's ready now." : gone ? "Some plants in your tray just sold out, so we took them off." : "Stock changed since you visited, so we trimmed your tray to what's ready now."; }
  }
  function bumpTray() { var cb = document.getElementById("cartbar-count"); cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump"); }
  function update() {
    refreshStrip();
    var ls = lines(), count = ls.reduce(function (a, l) { return a + l.q; }, 0), sub = ls.reduce(function (a, l) { return a + l.total; }, 0);
    document.querySelectorAll(".card").forEach(function (c) { c.classList.toggle("in-cart", ls.some(function (l) { return l.p.id === c.dataset.id; })); });
    var sb = document.getElementById("summary-body"); if (sb) sb.innerHTML = "";
    if (!sb) {}
    if (sb && clampNote) sb.appendChild(el("p", { class: "clamp-note", role: "status" }, clampNote));
    if (sb && stale && ls.length) sb.appendChild(el("p", { class: "clamp-note", role: "status" }, "Updating prices and stock\u2026"));
    if (!sb) {}
    else if (!ls.length) sb.appendChild(el("p", { class: "empty" }, "No plants added yet."));
    else {
      var ul = el("ul");
      ls.forEach(function (l) {
        var li = el("li", l.key === lastAdded ? { class: "drop" } : {}); var ls_ = el("span", {}, l.q + " × " + l.p.name + " "); ls_.appendChild(el("span", { class: "nw" }, "(" + l.z.label + ")")); ls_.appendChild(document.createTextNode(" @ $" + l.z.price + " = ")); ls_.appendChild(el("span", { class: "nw" }, money(l.total))); li.appendChild(ls_);
        var tq = el("span", { class: "tq", role: "group", "aria-label": "Quantity of " + l.p.name }), mx = IENNStock.maxQty(l.z);
        var dm = el("button", { type: "button", "aria-label": "One fewer " + l.p.name }, "−"), dp = el("button", { type: "button", "aria-label": "One more " + l.p.name }, "+");
        dm.addEventListener("click", function () { if (l.q <= 1) delete cart[l.key]; else cart[l.key] = l.q - 1; lastAdded = null; save(); update(); });
        dp.addEventListener("click", function () { cart[l.key] = Math.min(l.q + 1, mx); lastAdded = null; save(); update(); });
        dp.disabled = l.q >= mx; tq.appendChild(dm); tq.appendChild(el("span", { "aria-live": "polite" }, String(l.q))); tq.appendChild(dp); li.appendChild(tq);
        if (l.q >= mx && l.z.qty != null) li.appendChild(el("small", { class: "tray-cap" }, l.req ? "That's all we can take as a request for now" : "That's all we have"));
        var rm = el("button", { type: "button", class: "rm", "aria-label": "Remove " + l.p.name + " " + l.z.label }, "Remove");
        rm.addEventListener("click", function () { delete cart[l.key]; save(); update(); });
        li.appendChild(rm); ul.appendChild(li);
      });
      sb.appendChild(ul);
      var tot = el("p", { class: "cart-total" }, "Total: " + money(sub) + " ");
      tot.appendChild(el("small", { class: "tax-note" }, "Taxes included")); sb.appendChild(tot);
      var qe = document.getElementById("qty-error"); if (qe) qe.style.display = "none";
    }
    var cbar = document.getElementById("cartbar"); cbar.hidden = count === 0;
    document.body.classList.toggle("tray-open", count > 0);   // bottom clearance so the tray bar never covers the companion strip / bottom cards
    coState(count);
    var cb = document.getElementById("cartbar-count"); cb.textContent = count + (count === 1 ? " item" : " items") + " · " + money(sub) + " "; cb.appendChild(el("small", {}, "tax incl."));
    return ls;
  }

  /* Check out buttons (header on home, tray bar on both): ghost + aria-disabled when empty, glowing with a count once filled. */
  function coState(count) {
    var hh = document.getElementById("co-hint"); if (count && hh) hh.classList.remove("show");
    document.querySelectorAll(".co-btn, #cartbar-go").forEach(function (b) {
      b.classList.toggle("is-empty", !count); b.classList.toggle("has-items", !!count);
      b.setAttribute("aria-disabled", count ? "false" : "true");
      var lbl = b.id === "cartbar-go" ? "View tray / Check out" : "Check out"; b.textContent = count ? lbl + " (" + count + ")" : lbl;
      if (b.tagName === "A") b.href = count ? CHECKOUT_URL : "#";
      b.title = count ? "" : "Add a plant first";
    });
  }
  var CHECKOUT_URL = "order.html?checkout=1", coTimer;
  function coHint() { var h = document.getElementById("co-hint"); if (!h) { h = el("div", { id: "co-hint", class: "co-hint", role: "status", "aria-live": "polite" }); document.body.appendChild(h); }
    h.textContent = "Add a plant first"; h.classList.add("show"); clearTimeout(coTimer); coTimer = setTimeout(function () { h.classList.remove("show"); }, 1600); }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".co-btn, #cartbar-go"); if (!b) return;
    if (b.getAttribute("aria-disabled") === "true") { e.preventDefault(); e.stopImmediatePropagation(); coHint(); } }, true);


  /* Preview host banner on every shop page (index + order). Order POST blocked only in checkout form. */
  function showPreviewBanner() {
    if (typeof iennIsPreviewHost !== "function" || !iennIsPreviewHost()) return;
    if (document.getElementById("ienn-preview-banner")) return;
    var b = el("div", { id: "ienn-preview-banner", role: "status" });
    b.setAttribute("aria-live", "polite");
    b.textContent = "Preview only — orders are disabled here. The live shop is unchanged.";
    b.style.cssText = "position:sticky;top:0;z-index:10000;background:#7a3b00;color:#fff;text-align:center;padding:0.55rem 0.75rem;font-weight:700;font-size:0.9rem;line-height:1.3;";
    if (document.body) document.body.insertBefore(b, document.body.firstChild);
  }
  function blockPreviewOrderSubmit(form, btn, serr) {
    if (typeof iennIsPreviewHost !== "function" || !iennIsPreviewHost()) return false;
    showPreviewBanner();
    if (btn) { btn.disabled = true; btn.textContent = "Orders disabled (preview)"; btn.setAttribute("aria-disabled", "true"); }
    if (serr) {
      serr.style.display = "block";
      serr.textContent = "This is a preview site. Orders are not sent. Use the live shop at www.inlandempirenativenursery.com to place an order.";
    }
    return true;
  }
  try { if (document.body) showPreviewBanner(); else document.addEventListener("DOMContentLoaded", showPreviewBanner); } catch (e0) {}

  if (document.getElementById("checkout")) (function () {   // checkout drawer + order form (order.html only)
  var PICKUP = "Fontana (near Sierra & Baseline) · Saturdays 10 a.m. – 2 p.m.";
  var drawer = document.getElementById("checkout"), backdrop = document.getElementById("checkout-backdrop"), opener = null;
  function focusables() { return [].slice.call(drawer.querySelectorAll("button:not([disabled]),a[href],input,select,textarea")).filter(function (x) { return x.offsetParent !== null; }); }
  function openCheckout() {
    opener = document.activeElement; drawer.hidden = false; backdrop.hidden = false; drawer.classList.remove("closing");
    try { document.dispatchEvent(new CustomEvent("ienn:order-prepare")); } catch (ePrep) {}
    document.body.classList.add("drawer-open"); update();
    refreshPickupDayLabels();   // recompute the Saturday dates each time the form opens
    if (typeof iennVisitEvent === "function") iennVisitEvent("order-form-opened");
    setTimeout(function () { document.getElementById("checkout-close").focus(); }, 30);
  }
  function closeCheckout() {
    if (drawer.hidden) return; drawer.classList.add("closing"); backdrop.hidden = true; document.body.classList.remove("drawer-open");
    setTimeout(function () { drawer.hidden = true; drawer.classList.remove("closing"); drawer.style.transform = ""; }, 200);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  window.iennOpenCheckout = openCheckout;
  document.getElementById("cartbar-go").addEventListener("click", openCheckout);
  var hdrCo = document.getElementById("hdr-checkout"); if (hdrCo && hdrCo.tagName === "BUTTON") hdrCo.addEventListener("click", openCheckout);
  document.getElementById("keep-shopping").addEventListener("click", function () { closeCheckout(); setTimeout(function () { document.getElementById("plant-list").scrollIntoView({ behavior: "smooth", block: "start" }); }, 220); });
  document.getElementById("checkout-close").addEventListener("click", closeCheckout);
  backdrop.addEventListener("click", closeCheckout);
  document.addEventListener("keydown", function (e) {
    if (drawer.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeCheckout(); }
    else if (e.key === "Tab") { var f = focusables(); if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } else if (!drawer.contains(document.activeElement)) { e.preventDefault(); a.focus(); } }
  });
  (function () { var head = document.getElementById("drawer-head"), y0 = null;   // swipe down on the header to close (phones)
    head.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    head.addEventListener("touchmove", function (e) { if (y0 == null) return; var d = Math.max(0, e.touches[0].clientY - y0); drawer.style.transform = "translateY(" + d + "px)"; }, { passive: true });
    head.addEventListener("touchend", function (e) { var d = y0 == null ? 0 : e.changedTouches[0].clientY - y0; y0 = null; drawer.style.transform = ""; if (d > 80) closeCheckout(); });
  })();
  function previewOrderFields() { return { name: v("name"), email: v("email"), phone: v("phone"), notes: notesWithPickupDay(v("notes")) }; }
  function curatedLines() { try { return window.IENNCuratedSets && window.IENNCuratedSets.orderLines ? window.IENNCuratedSets.orderLines() : []; } catch (e) { return []; } }
  /* Order body keeps shop.js's shape {name,email,phone,notes,pickup,payment,items:[{plant (fullName), sizeKey, qty}]}.
     Curated Sets (staging v81 contract): items holds ONLY single-plant lines; sets go in
     sets: [{ set: <set id>, size: 3|5, picks: [<Catalog ids>] }]. The server expands each pick itself, so set plants
     must not also be in items (that would double-count -> SET_TOTAL_MISMATCH). With sets, total = singles + sets. */
  function buildOrderPayload(ls, f) {
    var payload = { name: f.name, email: f.email, phone: f.phone, notes: f.notes, pickup: PICKUP, payment: v("payment"), items: ls.map(function (l) { return { plant: l.p.fullName, sizeKey: l.z.key, qty: l.q }; }) };
    var api = window.IENNCuratedSets;
    if (api && api.orderSets && api.saved && api.saved().length) {
      payload.sets = api.orderSets();
      payload.total = ls.reduce(function (a, l) { return a + l.total; }, 0) + api.saved().reduce(function (a, s) { return a + (s.count === 5 ? 75 : 45); }, 0);
    }
    return payload;
  }
  function fieldErr(id, msg) { var f = document.getElementById(id); f.setAttribute("aria-invalid", msg ? "true" : "false"); document.getElementById(id + "-err").textContent = msg || ""; return !msg; }
  function v(id) { return document.getElementById(id).value.trim(); }


  var form = document.getElementById("order-form"), btn = form.querySelector(".submit-btn"), serr = document.getElementById("server-error");
  (function () {   // count-only: which pickup-day option was picked (never notes or other form values)
    var pd = document.getElementById("pickup-day"); if (!pd) return;
    refreshPickupDayLabels();
    pd.addEventListener("change", function () { if (PICKUP_DAY_KINDS[pd.value] && typeof iennVisitEvent === "function") iennVisitEvent("pickup-day-selected", { slug: pd.value }); });
  })();
  if (iennIsPreviewHost() && btn) { btn.disabled = true; btn.textContent = "Orders disabled (preview)"; btn.setAttribute("aria-disabled", "true"); }
  function confirmCareSlugFor(item) {
    var bot = item && (item.botanical || (item.p && item.p.botanical) || "");
    if (typeof iennDisplayBotanical === "function" && bot) bot = iennDisplayBotanical(bot) || bot;
    var care = (typeof iennApprovedCare === "function" && bot) ? iennApprovedCare(bot) : null;
    var key = care && care.careBotanical ? care.careBotanical : bot;
    return (typeof iennCareSlug === "function" && key) ? iennCareSlug(key) : "";
  }
  function confirmCareSlugs(items) {
    var seen = {}, out = [];
    (items || []).forEach(function (x) {
      var s = confirmCareSlugFor(x);
      if (!s || seen[s]) return;
      seen[s] = 1;
      out.push(s);
    });
    return out;
  }
  function setConfirmCareLink(items) {
    var a = document.getElementById("confirm-care-hub-link");
    if (!a) return;
    var slugs = confirmCareSlugs(items);
    a.href = slugs.length ? ("/care/?p=" + slugs.join(",")) : "/care/";
    a.target = "_blank";
    a.rel = "noopener";
  }
  function fillConfirmItems(items) {
    var cl = document.getElementById("confirm-list"); cl.innerHTML = "";
    (items || []).forEach(function (x) {
      cl.appendChild(el("li", {}, x.qty + " \u00d7 " + x.name + " (" + x.size + ") \u2014 " + money(x.total)));
    });
    setConfirmCareLink(items);
  }
  /* On-page confirmation: repeat the exact preferred pickup day the customer picked (same text as the notes line).
     No preference shows nothing extra. Never an address. */
  function pickupDayConfirmText() {
    var sel = document.getElementById("pickup-day"), k = sel ? sel.value : "";
    if (!PICKUP_DAY_KINDS[k]) return "";
    return "Preferred pickup: " + (k === "another-time" ? "Another time (see notes)" : (pickupShown || pickupSaturdays(new Date()))[k].short);
  }
  function setConfirmPickupDay(text) {
    var e = document.getElementById("confirm-pickup-day"); if (!e) return;
    e.textContent = text || ""; e.hidden = !text;
  }
  function showConfirm(ls, orderId, total, notes, pickupDayText) {
    setConfirmPickupDay(pickupDayText);
    document.getElementById("confirm-id").textContent = orderId ? "Order number: " + orderId : "";
    fillConfirmItems((ls || []).map(function (l) { return { name: l.p.name, size: l.z.label, qty: l.q, total: l.total, botanical: l.p.botanical || "" }; }).concat(curatedLines().map(function (x) { return { name: String(x.plant).replace(/\s*\(.*\)\s*$/, "") + " (" + x.set + ")", size: "1-gallon", qty: 1, total: 15, botanical: (String(x.plant).match(/\((.*)\)/) || [])[1] || "" }; })));
    var cn = document.getElementById("confirm-notices"); cn.innerHTML = ""; (notes || []).forEach(function (m) { cn.appendChild(el("p", { class: "stock-note" }, m)); }); cn.hidden = !(notes && notes.length);
    var ct = document.getElementById("confirm-total"); ct.textContent = "Total: " + money(total) + " ";
    ct.appendChild(el("small", { class: "tax-note" }, "Taxes included"));
    saveLastOrder(ls, orderId, total, pickupDayText);
    document.getElementById("last-order-link").hidden = true; form.reset(); closeCheckout();
    cart = {}; save(); update();
    try { if (window.IENNCuratedSets && window.IENNCuratedSets.clear) window.IENNCuratedSets.clear(); } catch (eS) {}
    tierReview = null;
    openConfirm(true);
    confirmDecor("ienn:order-confirmed", { total: total, orderId: orderId });
  }
  function confirmDecor(name, detail) {
    try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (eD) {}
  }
  var tierReview = null;
  /* Optional preferred pickup day: folded into the existing notes string (no backend change).
     Backend keeps the first 1000 characters of notes, so the customer's notes are trimmed to fit, never the pickup line. */
  var PICKUP_DAY_KINDS = { "this-saturday": 1, "next-saturday": 1, "another-time": 1 }, NOTES_MAX = 1000;
  /* Saturday dates in America/Los_Angeles, whatever the device timezone. Once Saturday's 2 p.m. PT pickup window
     closes, "This Saturday" rolls to the next Saturday, so a past Saturday never shows. Pure: takes a Date. */
  function pickupSaturdays(now) {
    var parts = {}, wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
    var dow = wd[parts.weekday], add = (6 - dow + 7) % 7;
    if (dow === 6 && (+parts.hour) * 60 + (+parts.minute) >= 14 * 60) add = 7;
    function sat(n) {
      var d = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day + n, 12));
      var mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
      return { label: mon + " " + d.getUTCDate(), short: "Sat, " + mon + " " + d.getUTCDate() };
    }
    return { "this-saturday": sat(add), "next-saturday": sat(add + 7) };
  }
  var pickupShown = null;   // the Saturdays the labels currently show, so the notes line matches the label the customer picked
  function refreshPickupDayLabels(now) {
    var sel = document.getElementById("pickup-day"); if (!sel) return null;
    pickupShown = pickupSaturdays(now || new Date());
    ["this-saturday", "next-saturday"].forEach(function (k) {
      var o = sel.querySelector('option[value="' + k + '"]');
      if (o) o.textContent = (k === "this-saturday" ? "This Saturday, " : "Next Saturday, ") + pickupShown[k].label;
    });
    return pickupShown;
  }
  function notesWithPickupDay(notes) {
    var sel = document.getElementById("pickup-day"), k = sel ? sel.value : "", day = "";
    if (PICKUP_DAY_KINDS[k]) day = k === "another-time" ? "Another time (see notes)" : (pickupShown || pickupSaturdays(new Date()))[k].short;
    if (!day) return notes;
    var line = "Preferred pickup: " + day;
    if (!notes) return line;
    var room = NOTES_MAX - line.length - 1;
    return line + "\n" + (notes.length > room ? notes.slice(0, Math.max(0, room)).trim() : notes);
  }
  function mailtoHref(ls, f) {
    var body = "Name: " + f.name + "\nPickup: " + PICKUP + "\nPayment: " + v("payment") + "\nRef: " + f.name + "\nEmail: " + f.email + "\nPhone: " + f.phone + "\n\n" + ls.map(function (l) { return l.q + " x " + l.p.name + " (" + l.z.label + ") $" + l.z.price; }).join("\n") +
      "\n\nNotes: " + f.notes;
    return "mailto:" + ORDER_EMAIL + "?subject=" + encodeURIComponent("Plant order from " + f.name) + "&body=" + encodeURIComponent(body);
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); serr.style.display = "none";
    try { if (typeof iennIsPreviewHost === "function" && iennIsPreviewHost() && window.IENNCuratedSets && window.IENNCuratedSets.previewPayload) window.IENNCuratedSets.previewPayload(buildOrderPayload(lines(), previewOrderFields())); } catch (eP) {}   // preview only: record what would be sent (nothing is POSTed)
    if (blockPreviewOrderSubmit(form, btn, serr)) return;   // never POST on preview hosts (incl. localhost)
    if (stale) { serr.textContent = "We\u2019re still updating prices and stock. Give it a moment, then place your order."; serr.style.display = "block"; return; }   // never order from the saved copy
    var ls = update(), ok = true, f = { name: v("name"), email: v("email"), phone: v("phone"), notes: notesWithPickupDay(v("notes")) };
    ok = fieldErr("name", f.name ? "" : "Please enter your name.") && ok;
    ok = fieldErr("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) ? "" : "Please enter a valid email so we can confirm pickup.") && ok;
    ok = fieldErr("phone", !f.phone || f.phone.replace(/\D/g, "").length >= 10 ? "" : "Please enter a 10-digit phone number or leave it blank.") && ok;
    var csLines = curatedLines();
    if (!ls.length && !csLines.length) { document.getElementById("qty-error").style.display = "block"; ok = false; }
    var csBlock = window.IENNCuratedSets && window.IENNCuratedSets.checkoutBlock ? window.IENNCuratedSets.checkoutBlock() : "";
    if (csBlock) { serr.textContent = csBlock; serr.style.display = "block"; ok = false; }
    if (!ok) { (form.querySelector("[aria-invalid=true]") || document.getElementById("review")).focus(); return; }
    btn.disabled = true; btn.textContent = "Sending…";
    var payload = buildOrderPayload(ls, f);
    var sub = ls.reduce(function (a, l) { return a + l.total; }, 0) + csLines.length * 15, pickupDayText = pickupDayConfirmText();   // read before the form resets
    fetch(APPS_SCRIPT_URL, { method: "POST", body: JSON.stringify(payload) })   // text/plain = no CORS preflight
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (r) {
        btn.disabled = false; btn.textContent = "Place order";
        if (r.ok) { if (typeof iennVisitEvent === "function") iennVisitEvent("order-submitted"); return showConfirm(ls, r.orderId, r.total != null ? r.total : sub, IENNStock.notices(r), pickupDayText); }
        var csMsg = ""; try { csMsg = (window.IENNCuratedSets && window.IENNCuratedSets.onOrderResponse && window.IENNCuratedSets.onOrderResponse(r)) || ""; } catch (eC) {}
        serr.innerHTML = ""; serr.appendChild(document.createTextNode(csMsg || r.message || "Sorry, something went wrong. Please try again."));
        if (r.error === "stock") {   // order NOT placed: keep the tray as is so they can adjust; messages are text only
          var pm = IENNStock.problems(r); if (pm.length) { var ul = el("ul", { class: "stock-problems" }); pm.forEach(function (m) { ul.appendChild(el("li", {}, m)); }); serr.appendChild(ul); }
        }
        serr.style.display = "block"; serr.scrollIntoView({ block: "nearest" }); document.getElementById("review").focus({ preventScroll: true });
      })
      .catch(function () {   // order NOT placed: keep the cart, offer call/text and email
        btn.disabled = false; btn.textContent = "Place order";
        serr.innerHTML = ""; serr.appendChild(document.createTextNode("We couldn't send your order just now. Your cart is saved. Please try again, or call or text us: "));
        serr.appendChild(el("a", { class: "contact-tel", href: "tel:" + CONTACT_TEL }, CONTACT_PHONE)); serr.appendChild(document.createTextNode(" · "));
        serr.appendChild(el("a", { class: "contact-sms", href: "sms:" + CONTACT_TEL + "?&body=" + encodeURIComponent("Plant order: " + ls.map(function (l) { return l.q + " x " + l.p.name + " (" + l.z.label + ")"; }).join(", ")) }, "Text your order"));
        serr.appendChild(document.createTextNode(" · ")); serr.appendChild(el("a", { class: "contact-mail", href: mailtoHref(ls, f) }, "Email your order"));
        serr.style.display = "block";
      });
  });
  /* Last order (this tab only): plants, sizes, quantities, order id. No address, no stock counts. */
  var LAST = "ienn-last-order";
  function saveLastOrder(ls, orderId, total, pickupDayText) { try { sessionStorage.setItem(LAST, JSON.stringify({ orderId: orderId || "", total: total, pickupDay: pickupDayText || "", items: ls.map(function (l) { return { name: l.p.name, size: l.z.label, qty: l.q, total: l.total, botanical: l.p.botanical || "" }; }) })); } catch (e) {} }
  function lastOrder() { try { return JSON.parse(sessionStorage.getItem(LAST)); } catch (e) { return null; } }
  function showLastOrder() {
    if (tierReview) {
      document.getElementById("confirm-id").textContent = "Order number: PREVIEW";
      fillConfirmItems(tierReview.items);
      setConfirmPickupDay("");
      document.getElementById("confirm-notices").hidden = true;
      var reviewTotal = document.getElementById("confirm-total");
      reviewTotal.textContent = "Total: " + money(tierReview.total) + " ";
      reviewTotal.appendChild(el("small", { class: "tax-note" }, "Taxes included"));
      document.getElementById("last-order-link").hidden = true;
      confirmDecor("ienn:order-restored");
      openConfirm(true);
      return;
    }
    var o = lastOrder(); if (!o) return;
    document.getElementById("confirm-id").textContent = o.orderId ? "Order number: " + o.orderId : "";
    fillConfirmItems(o.items || []);
    setConfirmPickupDay(typeof o.pickupDay === "string" ? o.pickupDay : "");
    document.getElementById("confirm-notices").hidden = true;
    var ct = document.getElementById("confirm-total"); ct.textContent = "Total: " + money(o.total) + " "; ct.appendChild(el("small", { class: "tax-note" }, "Taxes included"));
    document.getElementById("last-order-link").hidden = true;
    confirmDecor("ienn:order-restored");
    openConfirm(true);
  }
  /* Thank-you modal: overlay + dialog card. Closes on ×, Esc, click outside, or Back to plants. Focus stays inside while open. */
  var tyPrev = null;
  function openConfirm(keepDecor) {
    var ov = document.getElementById("confirm-overlay"), c = document.getElementById("confirm");
    if (keepDecor !== true) confirmDecor("ienn:order-restored");
    tyPrev = document.activeElement; ov.hidden = false; c.hidden = false; c.scrollTop = 0;
    document.documentElement.classList.add("ty-open");
    setTimeout(function () { c.focus({ preventScroll: true }); }, 30);
  }
  function closeConfirm() {
    var ov = document.getElementById("confirm-overlay"); if (ov.hidden) return;
    form.reset(); ov.hidden = true; document.getElementById("confirm").hidden = true;
    confirmDecor("ienn:order-closed");
    document.documentElement.classList.remove("ty-open");
    document.getElementById("last-order-link").hidden = !(lastOrder() || tierReview); update();
    var pl = document.getElementById("plant-list"); if (pl) pl.scrollIntoView({ behavior: "smooth", block: "start" });
    if (tyPrev && tyPrev.focus && document.contains(tyPrev) && tyPrev !== document.body) tyPrev.focus({ preventScroll: true });
  }
  document.getElementById("confirm-close").addEventListener("click", closeConfirm);
  document.getElementById("confirm-overlay").addEventListener("click", function (e) { if (e.target === this) closeConfirm(); });
  document.addEventListener("keydown", function (e) {
    var ov = document.getElementById("confirm-overlay"); if (ov.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeConfirm(); return; }
    if (e.key === "Tab") {
      var f = [].filter.call(document.getElementById("confirm").querySelectorAll("button,a[href]"), function (x) { return x.offsetParent !== null; });
      var reviewPicker = document.getElementById("ienn-tier-picker");
      if (reviewPicker) f = f.concat([].slice.call(reviewPicker.querySelectorAll("button")));
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement.id === "confirm")) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.getElementById("back-to-plants").addEventListener("click", closeConfirm);
  document.getElementById("view-order").addEventListener("click", showLastOrder);
  document.getElementById("view-order-2").addEventListener("click", showLastOrder);
  /* Preview-only review helper. Production hosts never enable it. It sends and stores nothing. */
  (function () {
    var host = location.hostname.toLowerCase();
    var previewHost = host === "localhost" || host === "127.0.0.1" ||
      host === "ienn-pr62-preview-1106.netlify.app" || /--ienn-pr62-preview-1106\.netlify\.app$/.test(host);
    if (!previewHost || typeof iennIsPreviewHost !== "function" || !iennIsPreviewHost()) return;
    var raw = new URLSearchParams(location.search).get("tierpreview");
    if (raw === null || !/^\d+(?:\.\d{1,2})?$/.test(raw)) return;
    var reviewAmount = Number(raw);
    if (!isFinite(reviewAmount)) return;
    var picker = null;
    function reviewBelowBanner() {
      var banner = document.getElementById("ienn-preview-banner");
      var ov = document.getElementById("confirm-overlay"), c = document.getElementById("confirm");
      if (!ov || !c) return;
      var h = banner ? Math.ceil(banner.getBoundingClientRect().height) : 0;
      var bottom = picker ? Math.ceil(picker.getBoundingClientRect().height) : 0;
      ov.style.top = h + "px";
      ov.style.bottom = "0";
      c.style.maxHeight = "calc(100dvh - " + h + "px - " + bottom + "px - 1.5rem)";
      ov.style.paddingTop = ".75rem"; ov.style.paddingBottom = "calc(" + bottom + "px + .75rem)";
    }
    function buildPicker() {
      if (picker) return;
      var style = document.createElement("style");
      style.id = "ienn-tier-picker-css";
      style.textContent =
        "#ienn-tier-picker{position:fixed;left:0;right:0;bottom:0;z-index:1300;box-sizing:border-box;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));background:#fffdf9;border-top:1px solid #d9d6cd;box-shadow:0 -3px 12px rgba(28,34,28,.12)}" +
        "#ienn-tier-picker .tp-label{text-align:center;font:500 11px/14px Montserrat,system-ui,sans-serif;color:#5b6659;margin:0 0 4px}" +
        "#ienn-tier-picker .tp-buttons{display:grid;grid-template-columns:repeat(6,minmax(44px,1fr));gap:4px;max-width:520px;margin:0 auto}" +
        "#ienn-tier-picker button{box-sizing:border-box;min-width:44px;min-height:44px;width:100%;height:44px;margin:0;padding:0;border:1px solid #8e9d8d;border-radius:8px;background:#fff;color:#3f5143;font:600 14px Montserrat,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}" +
        "#ienn-tier-picker button[aria-pressed=true]{background:#4a5d4e;border-color:#4a5d4e;color:#fff}" +
        "#ienn-tier-picker button:focus-visible{outline:3px solid #a66b20;outline-offset:1px}" +
        "html.ty-tier-review body{padding-bottom:90px}";
      document.head.appendChild(style);
      picker = document.createElement("div");
      picker.id = "ienn-tier-picker";
      picker.setAttribute("role", "group");
      picker.setAttribute("aria-label", "Preview order totals");
      var label = document.createElement("div");
      label.className = "tp-label"; label.textContent = "Preview only · choose an order total to replay";
      picker.appendChild(label);
      var buttons = document.createElement("div"); buttons.className = "tp-buttons";
      picker.appendChild(buttons);
      [30, 45, 90, 135, 180, 225].forEach(function (amount) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = String(amount);
        b.setAttribute("data-tier-total", String(amount));
        b.setAttribute("aria-label", "Replay preview with $" + amount);
        b.addEventListener("click", function (e) {
          e.preventDefault();
          reviewAmount = amount;
          showReview();
        });
        buttons.appendChild(b);
      });
      document.body.appendChild(picker);
      document.documentElement.classList.add("ty-tier-review");
      window.addEventListener("resize", reviewBelowBanner);
    }
    function showReview() {
      buildPicker();
      reviewBelowBanner();
      var values = picker.querySelectorAll("button");
      for (var i = 0; i < values.length; i++) values[i].setAttribute("aria-pressed", String(Number(values[i].getAttribute("data-tier-total")) === reviewAmount));
      tierReview = { total: reviewAmount, items: [] };
      document.getElementById("confirm-id").textContent = "Order number: PREVIEW";
      fillConfirmItems(tierReview.items);
      setConfirmPickupDay("");
      document.getElementById("confirm-notices").hidden = true;
      var ct = document.getElementById("confirm-total");
      ct.textContent = "Total: " + money(reviewAmount) + " ";
      ct.appendChild(el("small", { class: "tax-note" }, "Taxes included"));
      document.getElementById("last-order-link").hidden = true;
      var wasOpen = !document.getElementById("confirm-overlay").hidden, previous = tyPrev;
      openConfirm(true);
      if (wasOpen) tyPrev = previous;
      confirmDecor("ienn:order-confirmed", { total: reviewAmount, orderId: "PREVIEW", preview: true });
    }
    /* A page restored from the back/forward cache keeps its state; restore the review layout. */
    window.addEventListener("pageshow", function (e) {
      if (e.persisted && picker) reviewBelowBanner();
    });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(showReview, 0); });
    else setTimeout(showReview, 0);
  })();

  document.getElementById("last-order-link").hidden = !lastOrder();
  /* Preview for review/screenshots: order.html?confirm=preview shows the thank-you modal with EXAMPLE data (nothing saved or sent). */
  try { window.iennCareSlug = typeof iennCareSlug === "function" ? iennCareSlug : window.iennCareSlug; window.iennConfirmCareSlugs = confirmCareSlugs; } catch (eC) {}
  if (/[?&]confirm=preview\b/.test(location.search)) (function () {
    var tries = 0;
    function go() {
      if (!(PLANTS || []).length && tries++ < 40) { setTimeout(go, 200); return; }   /* wait for the catalog; still never sends an order */
      document.getElementById("confirm-id").textContent = "Order number: INV-EXAMPLE";
      var ex = [], tot = 0; /* real catalog names/prices from the loaded list; no made-up prices */
      PLANTS.some(function (p) { var z = (p.sizes || []).filter(function (z) { return isFinite(z.price) && ASK_KEYS.indexOf(z.key) < 0; })[0]; if (z) ex.push({ qty: ex.length ? 1 : 2, name: p.name, size: z.label, total: (ex.length ? 1 : 2) * z.price, botanical: p.botanical || "" }); return ex.length >= 3; });
      ex.forEach(function (x) { tot += x.total; });
      fillConfirmItems(ex);
      setConfirmPickupDay("");
      document.getElementById("confirm-notices").hidden = true;
      var ct = document.getElementById("confirm-total"); ct.textContent = "Total: " + money(tot) + " "; ct.appendChild(el("small", { class: "tax-note" }, "Taxes included"));
      openConfirm();
    }
    setTimeout(go, 200);
  })();


  })();

  /* Badges: a manual `badge` string from the feed (sheet "Badge" column) always wins. Otherwise, only when the feed carries real
     sales data: top plant = "#1 Selling", next 3 = "Popular". Only numeric `popularity` > 0 counts; `rank` is never used. Never invented. One per card. */
  function autoBadges(raw) {
    var num = function (v) { return v != null && v !== "" && isFinite(Number(v)) ? Number(v) : null; }, out = {}, order;
    var pop = raw.filter(function (p) { return num(p.popularity) > 0; });
    order = pop.slice().sort(function (a, b) { return num(b.popularity) - num(a.popularity); });
    order.slice(0, 4).forEach(function (p, i) { out[p.name] = i === 0 ? "top" : "pop"; });
    return out;
  }
  function fromInventory(d) {
    var ab = autoBadges(d.plants || []);
    return (d.plants || []).map(function (p) {
      return { id: slug(p.name), name: p.name, fullName: p.fullName || p.name, botanical: p.botanical || "", badge: p.badge && String(p.badge).trim() ? String(p.badge).trim().slice(0, 24) : ab[p.name] === "top" ? "#1 Selling" : ab[p.name] === "pop" ? "Popular" : "", badgeAuto: p.badge && String(p.badge).trim() ? "" : ab[p.name] || "", rank: p.rank, pinned: p.pinned, image: p.image || (typeof ienPhoto === "function" && ienPhoto(p.name) || {}).src || "", srcset: p.image ? "" : (typeof ienPhoto === "function" && ienPhoto(p.name) || {}).srcset || "", webpSrcset: p.image ? "" : (typeof ienPhoto === "function" && ienPhoto(p.name) || {}).webpSrcset || "",
        sizes: (p.sizes || []).map(function (z) { var n = { key: z.key, label: z.size || SIZE_LABELS[z.key] || z.key, price: isFinite(Number(z.price)) && z.price !== "" && z.price != null ? Number(z.price) : PRICES[z.key], qty: z.qty == null ? null : Number(z.qty), extra: z.extra == null ? null : Number(z.extra), canRequest: z.canRequest == null ? null : z.canRequest === true }; if (typeof z.lowStock === "boolean") n.lowStock = z.lowStock; return n; }) };
    });
  }
  function fallback() {
    return FALLBACK_PLANTS.map(function (p) { var nb = split(p.name);
      return { id: slug(nb[0]), name: nb[0], fullName: p.name, botanical: p.botanical || nb[1], image: (typeof ienPhoto === "function" && ienPhoto(nb[0]) || {}).src || "", srcset: (typeof ienPhoto === "function" && ienPhoto(nb[0]) || {}).srcset || "", webpSrcset: (typeof ienPhoto === "function" && ienPhoto(nb[0]) || {}).webpSrcset || "", sizes: p.sizes.map(function (k) { return { key: k, label: SIZE_LABELS[k], price: PRICES[k], qty: null }; }) }; });
  }
  var params = new URLSearchParams(location.search), prefilled = false;
  /* Old card slugs from before a sheet rename -> current slug, so saved order.html?<old-slug>=N links still prefill. */
  var SLUG_ALIAS = { "grinnell-s-beardtongue": "southern-woodland-penstemon", "grinnells-beardtongue": "southern-woodland-penstemon" };   // Penstemon grinnellii, renamed Nov 10
  function prefill() { // home-page cart link: order.html?white-sage=2 or ?white-sage|1%20gal=1 (slug or slug|size)
    if (prefilled) return; prefilled = true;
    params.forEach(function (v, k) {
      if (k === "plant" || k === "src") return;   // ?plant=<slug> is a landing link (see landOnPlant); ?src= is a visit-count tag — never a tray prefill
      var parts = k.split("|"); parts[0] = SLUG_ALIAS[parts[0]] || parts[0];
      var p = PLANTS.find(function (x) { return x.id === parts[0] || x.id.indexOf(parts[0] + "-") === 0 || parts[0].indexOf(x.id) === 0; }), q = parseInt(v, 10);
      if (!p || !(q > 0)) return;
      var z = (parts[1] && p.sizes.find(function (s) { return s.key === parts[1] || s.label === parts[1]; })) || p.sizes.find(inStock);
      if (canAdd(z) && keepSize(z)) cart[p.id + "|" + z.key] = Math.min(q, IENNStock.maxQty(z));
    });
    save();
  }
  /* Plant link (for Instagram/Facebook stories): index.html?plant=<slug> or order.html?plant=<slug>. <slug> is the card id (data-id on the card),
     or the slug of the name shown on the card; old renamed slugs (SLUG_ALIAS) work too. Once the first real list renders (cached or live) the
     page scrolls to that plant's card and glows it briefly (the same ps-hit glow as picking a plant in search). A filtered tab is switched to All.
     An unknown or hidden plant is ignored: the normal shop, no error. It never touches the tray (prefill() skips "plant"). */
  var PLANT_PARAM = String(params.get("plant") || "").trim().toLowerCase().slice(0, 80), plantLanded = !PLANT_PARAM, plantTouched = false;
  ["wheel", "touchmove", "keydown", "mousedown"].forEach(function (t) { window.addEventListener(t, function () { plantTouched = true; }, { passive: true, capture: true }); });
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function plantByParam(s) {
    s = SLUG_ALIAS[s] || s;
    return PLANTS.find(function (x) { return x.id === s; }) || PLANTS.find(function (x) { return slug(x.name) === s; }) || null;
  }
  function plantLinkScroll(card) {
    var header = document.querySelector("header"), sticky = !!header && getComputedStyle(header).position === "sticky";
    var off = (sticky ? header.getBoundingClientRect().bottom : 0) + 12, y = window.pageYOffset + card.getBoundingClientRect().top - off;
    return Math.max(0, y);
  }
  function landOnPlant(final) {   // final = the live list is showing: if the plant still isn't there, stop trying
    var p = plantByParam(PLANT_PARAM), card = p && window.iennCardFor ? window.iennCardFor(p.id) : null;
    if (!card) { if (final) plantLanded = true; return; }
    plantLanded = true;
    if (typeof iennVisitEvent === "function") iennVisitEvent("plant-link", { slug: p.id });
    if (plantTouched) return;   // the visitor already started scrolling: don't yank the page
    window.scrollTo({ top: plantLinkScroll(card), behavior: reducedMotion() ? "auto" : "smooth" });
    card.setAttribute("tabindex", "-1"); card.focus({ preventScroll: true });
    card.addEventListener("blur", function rm() { card.removeAttribute("tabindex"); card.removeEventListener("blur", rm); });
    setTimeout(function () { card.classList.remove("ps-hit"); void card.offsetWidth; card.classList.add("ps-hit"); setTimeout(function () { card.classList.remove("ps-hit"); }, 1300); }, reducedMotion() ? 0 : 350);
    setTimeout(function () { if (!plantTouched && card.isConnected) window.scrollTo({ top: plantLinkScroll(card), behavior: "auto" }); }, 900);   // photos above may have settled: re-aim once
  }
  /* Companion strip (?plant=<slug> only): 2-3 plants that are in stock right now, in a full-width row right under the row of the linked card.
     Which plants: plant-companions.js (same sun + water as the linked plant per data/plant-basics.js, else "Also in stock now"; never the
     linked plant, never sold out, no quantities). Needs a real stock count (BASELINE). Each row has its own Add (one, first available size). */
  var strip = null, stripSig = "", stripResize = null;
  function removeStrip() { if (strip && strip.parentNode) strip.parentNode.removeChild(strip); strip = null; stripSig = ""; }
  function firstAddable(p) { return p.sizes.filter(inStock).filter(canAdd)[0] || null; }
  function sellable(p) { return !!firstAddable(p); }
  function stripCards() { return Array.prototype.filter.call(list.children, function (c) { return c.classList && c.classList.contains("card"); }); }
  function stripAnchor(card) {   // last card in the same grid row as the linked card (phones: 2 per row, so maybe its right-hand neighbour)
    var a = card, n = card.nextElementSibling;
    while (n && n.classList.contains("card") && n.offsetTop === card.offsetTop) { a = n; n = n.nextElementSibling; }
    return a;
  }
  function stripAdd(p, btn) {
    var z = firstAddable(p); if (!z) return;
    if (stale) { queueAdd(p.id, z.key, 1); btn.disabled = true; btn.textContent = "Checking\u2026"; return; }
    var k = p.id + "|" + z.key, have = cart[k] || 0, mx = IENNStock.maxQty(z);
    if (have >= mx) { refreshStrip(); return; }
    cart[k] = Math.min(have + 1, mx, 99); lastAdded = k; save(); update(); bumpTray(); scheduleRecheck();
    if (typeof iennVisitEvent === "function") iennVisitEvent("added-to-tray", { slug: p.id });
    btn.textContent = "Added \u2713"; setTimeout(refreshStrip, 1600);
  }
  function refreshStrip() {
    if (!strip) return;
    Array.prototype.forEach.call(strip.querySelectorAll(".comp-add"), function (b) {
      var p = byId(b.dataset.id), z = p && firstAddable(p); if (!z) { b.disabled = true; b.textContent = "Sold out"; return; }
      var have = cart[p.id + "|" + z.key] || 0, full = have >= IENNStock.maxQty(z);
      b.disabled = full; b.textContent = full ? "In tray" : have ? "Add more" : "Add";
    });
  }
  function placeStrip() {
    var linked = PLANT_PARAM && BASELINE ? plantByParam(PLANT_PARAM) : null, card = null;
    if (linked) stripCards().some(function (c) { if (c.dataset.id === linked.id && !c.classList.contains("is-pending")) { card = c; return true; } return false; });
    var beside = [];   // cards already in the linked card's row are on screen with their own Add: don't repeat them in the strip
    if (card) stripCards().forEach(function (c) { if (c !== card && c.offsetTop === card.offsetTop && c.offsetParent) beside.push(c.dataset.id); });
    var comps = card && typeof IENNCompanions === "object" ? IENNCompanions.pick(linked, PLANTS, { basics: typeof iennBasics === "function" ? iennBasics : null, sellable: sellable, max: 3, exclude: beside }) : [];
    if (!comps.length) { removeStrip(); return; }
    var sig = [linked.id, linked.sizes.some(inStock) ? "1" : "0"].concat(comps.map(function (c) { var z = firstAddable(c.plant); return c.plant.id + "|" + c.kind + "|" + z.key + "|" + z.price; })).join(",");
    if (!strip || sig !== stripSig || !strip.parentNode) {
      removeStrip(); stripSig = sig;
      strip = el("section", { class: "companions", "aria-labelledby": "companions-h" });
      strip.appendChild(el("h3", { id: "companions-h" }, linked.sizes.some(inStock) ? "Also available now" : "Available now"));
      var ul = el("ul", { class: "comp-list" });
      comps.forEach(function (c) {
        var p = c.plant, z = firstAddable(p), li = el("li", { class: "comp" }), th = el("span", { class: "comp-ph", "aria-hidden": "true" });
        var thumb = p.srcset ? String(p.srcset).split(",")[0].trim().split(/\s+/)[0] : p.image;
        if (thumb) { var g = el("img", { src: thumb, alt: "", width: "56", height: "56", loading: "lazy", decoding: "async" }); th.appendChild(g); } else th.appendChild(el("span", { class: "leaf" }, "\ud83c\udf3f"));
        var tx = el("span", { class: "comp-tx" });
        tx.appendChild(el("b", { class: "comp-name" }, p.name));
        tx.appendChild(el("span", { class: "comp-size" }, z.label + " \u00b7 $" + z.price));
        tx.appendChild(el("span", { class: "comp-tag " + c.kind }, c.kind === "match" ? "Same sun & water: " + c.traits : "Also in stock now"));
        var b = el("button", { type: "button", class: "comp-add", "data-id": p.id, "aria-label": "Add 1 " + p.name + ", " + z.label + ", $" + z.price + ", to tray" }, "Add");
        b.addEventListener("click", function () { stripAdd(p, b); });
        li.appendChild(th); li.appendChild(tx); li.appendChild(b); ul.appendChild(li);
      });
      strip.appendChild(ul);
    }
    var at = stripAnchor(card); if (at.nextElementSibling !== strip) list.insertBefore(strip, at.nextElementSibling);
    refreshStrip();
    if (!stripResize) { stripResize = 1; var rt = null; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(placeStrip, 150); }); }
  }
  var lastSig = null;
  /* During a sheet rename the feed can briefly carry both the old row and the new one (e.g. "Sticky monkeyflower" and "Southern bush monkeyflower").
     Both then show under the same display name: keep one card, preferring the row already named that way, then the one with stock. */
  function dedupeShown(list) { var seen = {};
    function stock(p) { return (p.sizes || []).reduce(function (t, z) { return t + (z.qty > 0 ? z.qty : 0); }, 0); }
    list.forEach(function (p) { var k = String(p.name).toLowerCase(), o = seen[k];
      if (!o || (o.feedName && !p.feedName) || (!!o.feedName === !!p.feedName && stock(p) > stock(o))) seen[k] = p; });
    return list.filter(function (p) { return seen[String(p.name).toLowerCase()] === p; }); }
  function publishInventory(d) {   // Curated Sets (preview): share the raw ?view=inventory reply, including any `sets`
    if (!d || typeof d !== "object") return;
    try { window.IENN_LAST_INVENTORY = d; document.dispatchEvent(new CustomEvent("ienn-inventory", { detail: d })); } catch (e) {}
  }
  function use(l, msg, d, quick) { publishInventory(d); BASELINE = IENNStock.hasBaseline(d, l); PLANTS = sortPlants(IENNStock.view(l, IENNStock.hasBaseline(d, l)).filter(function (p) { return !(typeof iennHidden === "function" && iennHidden(p)); })).map(function (p) { var dn = typeof iennDisplayName === "function" && iennDisplayName(p.name); if (dn && dn !== p.name) { p.feedName = p.feedName || p.name; p.name = dn; } if (typeof iennDisplayBotanical === "function" && p.botanical) p.botanical = iennDisplayBotanical(p.botanical); return p; });
    PLANTS = dedupeShown(PLANTS);   // display-name overrides; id/fullName keep the feed name for cart + orders
    if (!quick) { stale = false; prefill(); reconcile(); flushQueued(); }
    var sig = JSON.stringify([BASELINE, PLANTS]); if (sig !== lastSig) { lastSig = sig; render(); } else { update(); infos.forEach(function (f) { f(); }); }   // same data: keep the grid as is (buttons repainted in place)
    if (!plantLanded) landOnPlant(!quick);   // ?plant=<slug> link
    placeStrip();   // ?plant=<slug> only: companion strip under the linked card
    if (quick) return; status.textContent = msg || ""; status.hidden = !msg;
    if (flushNote) { var fn = flushNote; flushNote = ""; status.className = "inv-status"; status.textContent = (msg ? msg + " " : "") + fn; status.hidden = false;
      if (!msg) { clearTimeout(noteTimer); noteTimer = setTimeout(function () { if (!stale && status.textContent === fn) status.hidden = true; }, 7000); } }
    if (params.get("checkout") === "1" && !autoOpened && lines().length) { autoOpened = true; if (window.iennOpenCheckout) window.iennOpenCheckout(); } }
  var autoOpened = false;
  /* Fast shop (warm loads). The last good feed paints at once from localStorage ("stale" until this visit's own fetch answers):
     - the status line says when the saved copy is from and that it is updating; the fresh list then replaces it quietly;
     - Add on a stale card is queued ("Checking stock…") and runs against the fresh list when it arrives, clamped to real stock;
       the order form won't submit while stale (the server also checks stock and prices on every order);
     - a saved copy older than CACHE_MAX_AGE_MS is ignored (loading shells instead);
     - after an Add, one debounced re-check asks the feed for live stock (&nocache=1, only where the feed supports it, never on page load). */
  var stale = false, queued = [], flushNote = "", noteTimer = null, recheckTimer = null, lastRecheck = 0;
  function queueAdd(id, key, n) { queued.push({ id: id, key: key, n: n }); }
  function flushQueued() {
    if (!queued.length) return; var q = queued; queued = [];
    var added = [], notes = [];
    q.forEach(function (x) {
      var p = byId(x.id), z = sizeOf(p, x.key), k = x.id + "|" + x.key;
      if (!(p && z && canAdd(z))) { notes.push((p ? p.name : "That plant") + (z ? " (" + z.label + ")" : "") + " is sold out now, so it wasn\u2019t added."); return; }
      var have = cart[k] || 0, want = Math.min(have + x.n, IENNStock.maxQty(z), 99);
      if (want > have) { cart[k] = want; lastAdded = k; added.push(want - have + " \u00d7 " + p.name + " (" + z.label + ")"); if (typeof iennVisitEvent === "function") iennVisitEvent("added-to-tray", { slug: x.id }); }
      else notes.push("That\u2019s all we have of " + p.name + " (" + z.label + ").");
    });
    save();
    flushNote = (added.length ? "Added: " + added.join(", ") + "." : "") + (notes.length ? (added.length ? " " : "Stock changed: ") + notes.join(" ") : "");
    if (added.length) setTimeout(bumpTray, 0);
  }
  function stamp(t) { var d = new Date(t), now = new Date(), same = d.toDateString() === now.toDateString();
    return same ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : d.toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }); }
  /* Point-of-sale re-check: only when this feed supports &nocache=1 (preview feed now; production once its backend has it: FEED_NOCACHE = true in shop-settings.js). */
  function canRecheck() { return !!previewFeed() || (typeof FEED_NOCACHE === "boolean" && FEED_NOCACHE); }
  function scheduleRecheck() {
    if (!canRecheck() || recheckTimer || stale) return;
    var wait = Math.max(1500, lastRecheck + 10000 - Date.now());   // debounce, and stay under the server's 1 rebuild / 10 s
    recheckTimer = setTimeout(function () { recheckTimer = null; recheck(); }, wait);
  }
  function recheck() {
    if (loadingNow || stale) { scheduleRecheck(); return; } lastRecheck = Date.now();
    getFeed(true).then(function (d) {
      var l = fromInventory(d), c = cached();
      if (!l.length || d.ok === false || d.fallback === true || (c && c.n && rawCount(d) < Math.ceil(c.n * SHORT))) return;   // anything odd: keep what's showing
      try { localStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), n: rawCount(d), d: d })); } catch (e) {}
      good = live = true; use(l, "", d);
    }).catch(function () {});
  }
  /* Loading the live feed (Apps Script ?view=inventory, typically 5-9 s to respond):
     - First visit (nothing cached): photo-only shells for plants we already have pictures for (static plant-photos.js + plant-basics.js),
       so the first card images can paint before the feed returns. No price, stock, quantity or Add button until live data arrives.
     - Each request gets FEED_TIMEOUT_MS; a failed, timed-out, flagged (fallback:true / ok:false) or suspiciously short reply is retried FEED_RETRIES times.
     - If it still fails: last good feed from localStorage (with a dated note), else the built-in offline list (with a note), and keep retrying quietly.
     - Once a good list is showing, a failed background refresh keeps it as is (never downgrades to a shorter list).
     - A shell whose plant is missing from the feed is dropped when the live grid renders; it never showed availability. */
  var TIMEOUT = typeof FEED_TIMEOUT_MS === "number" ? FEED_TIMEOUT_MS : 25000, RETRIES = typeof FEED_RETRIES === "number" ? FEED_RETRIES : 1;
  var SHORT = typeof FEED_SHORT_RATIO === "number" ? FEED_SHORT_RATIO : 0.7, good = false, live = false, loadingNow = false, retryTimer = null;
  try { localStorage.removeItem("ienn-inventory-v2"); } catch (e) {}   // old cache could hold a short list
  var CACHE_MAX_AGE_MS = typeof FEED_CACHE_MAX_AGE_MS === "number" ? FEED_CACHE_MAX_AGE_MS : 24 * 3600 * 1000;   // older than this: ignore the saved copy
  function cached() { var c = null; try { c = JSON.parse(localStorage.getItem(CACHE)); } catch (e) {}
    return c && c.d && (c.d.plants || []).length && isFinite(c.t) && Date.now() - c.t < CACHE_MAX_AGE_MS && c.t - Date.now() < 300000 ? c : null; }
  function rawCount(d) { return d && Array.isArray(d.plants) ? d.plants.length : 0; }
  function photoShellPlants() {
    var seen = {}, out = [];
    function add(name, botanical) {
      if (!name && !botanical) return;
      var photo = typeof ienPhoto === "function" && (ienPhoto(name) || ienPhoto(String(name || "").replace(/^common\s+/i, "")) || (botanical && ienPhoto(botanical)));
      if (!photo || !photo.src) return;
      var shown = (typeof iennDisplayName === "function" && name && iennDisplayName(name)) || name || botanical;
      var bot = botanical && typeof iennDisplayBotanical === "function" ? iennDisplayBotanical(botanical) : (botanical || "");
      var p = { id: slug(shown || name), name: shown, botanical: bot, image: photo.src, srcset: photo.srcset || "", webpSrcset: photo.webpSrcset || "", sizes: [], pending: true };
      if (typeof iennHidden === "function" && iennHidden(p)) return;
      if (seen[photo.src]) return;
      seen[photo.src] = 1;
      out.push(p);
    }
    if (typeof IENN_BASICS_SPECIES === "object") {
      Object.keys(IENN_BASICS_SPECIES).forEach(function (bot) {
        var s = IENN_BASICS_SPECIES[bot] || {};
        add(s.careCommon || bot, s.careBotanical || bot);
      });
    }
    if (typeof IENN_PHOTOS !== "undefined") {
      IENN_PHOTOS.forEach(function (k) { add(String(k).replace(/-/g, " "), ""); });
    }
    /* Paint likely first-viewport / LCP photos first. The live feed order replaces this list. */
    var FIRST = ["yarrow", "white-sage", "sticky-monkeyflower", "narrow-leaf-milkweed"];
    out.sort(function (a, b) {
      function idx(p) { var src = p.image || ""; for (var i = 0; i < FIRST.length; i++) if (src.indexOf("/" + FIRST[i] + ".") >= 0 || src.indexOf("/" + FIRST[i] + "-") >= 0) return i; return 100; }
      return idx(a) - idx(b);
    });
    return out;
  }
  function preloadShellPhotos(plants) {
    plants.slice(0, 4).forEach(function (p, i) {
      var href = "";
      if (p.webpSrcset) href = p.webpSrcset.split(",")[0].trim().split(" ")[0];
      else if (p.srcset) href = p.srcset.split(",")[0].trim().split(" ")[0];
      else href = p.image || "";
      if (!href || document.querySelector('link[rel="preload"][href="' + href + '"]')) return;
      var l = document.createElement("link"); l.rel = "preload"; l.as = "image";
      if (/\.webp$/i.test(href)) l.type = "image/webp";
      if (i === 0) l.setAttribute("fetchpriority", "high");
      l.href = href; document.head.appendChild(l);
    });
  }
  function pendingCard(p, idx) {
    var card = el("article", { class: "card has-basics is-pending" + (String(p.name).length >= 16 ? " long-name" : ""), "aria-labelledby": p.id + "-name", "aria-busy": "true" });
    card.dataset.id = p.id; card.dataset.pending = "1";
    var ph = el("div", { class: "ph" });
    if (p.image) ph.appendChild(plantPhotoEl(p, idx));
    else { ph.appendChild(el("span", { class: "leaf" }, "🌿")); ph.setAttribute("aria-hidden", "true"); }
    card.appendChild(ph);
    var b = el("div", { class: "body" });
    b.appendChild(el("h3", { id: p.id + "-name" }, p.name));
    if (p.botanical) b.appendChild(el("span", { class: "note" }, p.botanical));
    b.appendChild(el("p", { class: "pending-avail", role: "status" }, "Checking availability\u2026"));
    card.appendChild(b);
    return card;
  }
  /* ?plant=<slug> link: if the linked plant has a photo shell, show it first so the first screen is the plant they tapped, not another one. */
  function linkedFirst(plants) {
    if (!PLANT_PARAM) return plants; var id = SLUG_ALIAS[PLANT_PARAM] || PLANT_PARAM, i = -1;
    plants.some(function (p, k) { if (p.id === id) { i = k; return true; } return false; });
    return i > 0 ? [plants[i]].concat(plants.slice(0, i), plants.slice(i + 1)) : plants;
  }
  function showPhotoShells(plants) {
    preloadShellPhotos(plants);
    list.innerHTML = "";
    plants.slice(0, 4).forEach(function (p, i) { list.appendChild(pendingCard(p, i)); });
    list.setAttribute("aria-busy", "true");
    status.className = "inv-status loading"; status.textContent = "Loading today\u2019s plants\u2026"; status.hidden = false;
  }
  function showLoading() {   // first visit: photo shells (no stock/price/Add). Skeletons only if we have no stills.
    if (good || list.querySelector(".card:not(.skel):not(.is-pending)")) return;   // a live or offline list is already showing
    if (list.querySelector(".is-pending")) {
      list.setAttribute("aria-busy", "true"); status.className = "inv-status loading"; status.textContent = "Loading today\u2019s plants\u2026"; status.hidden = false;
      return;
    }
    var plants = photoShellPlants();
    if (plants.length) { showPhotoShells(linkedFirst(plants)); return; }
    if (list.querySelectorAll(".skel").length < 6) { list.innerHTML = ""; for (var i = 0; i < 6; i++) list.appendChild(el("div", { class: "card skel", "aria-hidden": "true" })); }
    list.setAttribute("aria-busy", "true"); status.className = "inv-status loading"; status.textContent = "Loading today\u2019s plants\u2026"; status.hidden = false;
  }
  try { window.iennPhotoShellPlants = photoShellPlants; } catch (e0) {}
  /* Preview hosts only: the feed can come from a test copy of the backend (window.IENN_PREVIEW_FEED_URL, injected into the preview deploy, never in the repo).
     It is only ever read with GET ?view=inventory; orders always use APPS_SCRIPT_URL and are blocked on preview hosts. */
  function previewFeed() { var u = window.IENN_PREVIEW_FEED_URL; return typeof u === "string" && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) && typeof iennIsPreviewHost === "function" && iennIsPreviewHost() ? u : ""; }
  function getFeed(nocache) {
    var ctl = "AbortController" in window ? new AbortController() : null, timer;
    var t = new Promise(function (_, no) { timer = setTimeout(function () { if (ctl) ctl.abort(); no("timeout"); }, TIMEOUT); });
    var f = fetch((previewFeed() || APPS_SCRIPT_URL) + "?view=inventory" + (nocache && canRecheck() ? "&nocache=1" : ""), { cache: "no-store", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw "http " + r.status; return r.text(); }).then(function (x) { return JSON.parse(x); });
    return Promise.race([f, t]).then(function (d) { clearTimeout(timer); return d; }, function (e) { clearTimeout(timer); throw e; });
  }
  function load(attempt) {
    attempt = attempt || 0; if (attempt === 0 && loadingNow) return; loadingNow = true; clearTimeout(retryTimer);
    if (attempt === 0) showLoading();
    getFeed().then(function (d) {
      var l = fromInventory(d), c = cached(), n = rawCount(d);
      if (!l.length || d.ok === false || d.fallback === true) throw "fallback";
      // far fewer plants than the last good feed: likely a backend fallback, so retry; if the retry says the same (and isn't flagged), it's a real change: accept it
      if (c && c.n && n < Math.ceil(c.n * SHORT) && attempt < RETRIES) throw "short";
      try { localStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), n: n, d: d })); } catch (e) {}
      if (window.iennPromo) window.iennPromo(d.promo);
      loadingNow = false; good = live = true; status.className = "inv-status"; use(l, "", d);
    }).catch(function (why) {
      if (attempt < RETRIES) { retryTimer = setTimeout(function () { load(attempt + 1); }, 1500); return; }   // still "Loading…" while retrying
      loadingNow = false; status.className = "inv-status";
      retryTimer = setTimeout(function () { load(0); }, 60000);   // keep trying quietly
      var c = cached();
      if (live) return;   // live list already showing: keep it as is
      if (good && c) { use(fromInventory(c.d), "Couldn\u2019t refresh live stock \u2014 showing the list from " + new Date(c.t).toLocaleString() + ". Stock may be out of date.", c.d); return; }   // cached list showing: add the note (and let queued Adds run on it; the server still checks every order)
      if (c) { good = true; use(fromInventory(c.d), "Couldn\u2019t refresh live stock \u2014 showing the list from " + new Date(c.t).toLocaleString() + ". Stock may be out of date.", c.d); }
      else use(fallback(), "Live stock is unavailable right now \u2014 showing our offline plant list. Stock may be out of date; we\u2019ll confirm availability.");
    });
  }
  // Instant first paint from the last good feed (full list); with nothing cached, a loading state (not the short built-in list).
  (function () { var c = cached(); try { if (c && fromInventory(c.d).length) { stale = true; use(fromInventory(c.d), "", c.d, true); good = true;
      status.className = "inv-status loading"; status.textContent = "Showing stock from " + stamp(c.t) + " \u00b7 checking for updates\u2026"; status.hidden = false; } else showLoading(); } catch (e) { showLoading(); } })();
  load();
  setInterval(function () { load(0); }, REFRESH_MINUTES * 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) load(0); });
})();
/* No-show pickup policy: one source of truth in shop-settings.js (PICKUP_POLICY). */
(function () { if (typeof PICKUP_POLICY === "undefined") return;
  var ic = '<svg class="pp-ic" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  Array.prototype.forEach.call(document.querySelectorAll("[data-pickup-policy]"), function (n) {
    n.innerHTML = ic; var t = document.createElement("span"), b = document.createElement("b"); b.textContent = PICKUP_POLICY.lead;
    t.appendChild(b); t.appendChild(document.createTextNode(" " + PICKUP_POLICY.text)); n.appendChild(t); });
})();
