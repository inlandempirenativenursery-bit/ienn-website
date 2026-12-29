/* Curated Sets strip + 3-of-5 / 5-of-5 slide-up picker (preview only).
 * Data: Lobo's ?view=inventory `sets` when the feed returns a non-empty array, else Eric's locked rosters (Dec 28, 2026).
 * { id, label, bestFor, can3, can5, species: [{ id, common, photo, trait, available }] }
 * window.IENN_CURATED_SETS_SOURCE = "feed" | "fallback"; window.IENNCuratedSets = checkout helpers used by shop.js.
 */
(function () {
  var mount = document.getElementById("curated-sets");
  if (!mount) return;

  var STORE_KEY = "ienn-sets-preview-v1";
  var FEED_CACHE = "ienn-inventory-v3";   // shop.js's last good ?view=inventory copy
  var SET_PRICE = { 3: 45, 5: 75 };

  function slug(t) { return String(t || "").toLowerCase().replace(/\(.*?\)/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  /* Catalog photo: same lookup the plant cards use (plant-photos.js aliases, e.g. Bush sunflower -> california-encelia,
     Southern bush monkeyflower -> sticky-monkeyflower). WebP when the full-size WebP exists, else the JPEG (Deergrass). */
  function catalogPhoto(common, id) {
    if (typeof ienPhoto === "function") {
      var ph = ienPhoto(common || id);
      if (ph && ph.src) {
        var full = typeof IENN_PHOTO_WEBP_FULL !== "undefined" ? IENN_PHOTO_WEBP_FULL : [];
        var key = String(ph.src).replace(/^assets\/plants\//, "").replace(/\.jpg$/, "");
        if (full.indexOf(key) >= 0) return "assets/plants/" + key + ".webp";
        return ph.src;   // JPEG when no full-size WebP exists (e.g. Deergrass)
      }
    }
    return "assets/plants/" + (id || slug(common)) + ".jpg";
  }
  /* Staging sends assets/plants/<slug>.jpg, and every set species has that .jpg in the repo (checked Dec 28).
     If a .jpg ever fails to load, swap to the .webp sibling once, then to the catalog photo. */
  function photoFallback(img) {
    var src = img.getAttribute("src") || "", step = img.getAttribute("data-cs-fallback") || "0";
    if (step === "0" && /\.jpe?g$/i.test(src)) {
      img.setAttribute("data-cs-fallback", "1");
      img.src = src.replace(/\.jpe?g$/i, ".webp");
      return;
    }
    if (step !== "2") {
      img.setAttribute("data-cs-fallback", "2");
      var alt = catalogPhoto(img.getAttribute("data-cs-common") || "", "");
      if (alt && alt !== src) { img.src = alt; return; }
    }
  }
  function resolvePhoto(photo, common, id) {
    var p = photo == null ? "" : String(photo).trim();
    if (!p) return catalogPhoto(common, id);
    if (/^(https?:)?\/\//i.test(p) || p.charAt(0) === "/" || p.indexOf("assets/") === 0 || p.indexOf("./") === 0) return p;
    if (p.indexOf("/") >= 0) return p;
    return "assets/plants/" + p;   // bare file name from the feed
  }

  /* Eric's locked initial rosters (Dec 28, 2026). ids = shop catalog ids (slug of the feed common name).
     "Back" = the species Eric marked "currently Back". Traits only where the earlier preview already had one. */
  function sp(common, trait, available, fullName) {
    var id = slug(common);
    return { id: id, common: common, fullName: fullName, trait: trait || "", photo: catalogPhoto(common, id), available: available !== false };
  }
  var FALLBACK_SETS = [
    { id: "pollinator", label: "Pollinator Set", bestFor: "sunny borders with staggered nectar blooms", can3: true, can5: false, species: [
      sp("Narrowleaf milkweed", "", true, "Narrowleaf milkweed (Asclepias fascicularis)"),
      sp("California buckwheat", "Full sun \u00b7 Long nectar season", true, "California buckwheat (Eriogonum fasciculatum)"),
      sp("Desert marigold", "Full sun \u00b7 Bright gold flowers", true, "Desert marigold (Baileya multiradiata)"),
      sp("Bush sunflower", "", true, "Bush sunflower (Encelia californica)"),
      sp("Yarrow", "", false, "Yarrow (Achillea millefolium)")
    ] },
    { id: "foundation", label: "Foundation Set", bestFor: "tough, long-lived structure that holds the yard and shelters softer natives", can3: true, can5: false, species: [
      sp("White sage", "Full sun \u00b7 Low water", true, "White sage (Salvia apiana)"),
      sp("Black sage", "Full sun \u00b7 Very low water", true, "Black sage (Salvia mellifera)"),
      sp("California sagebrush", "Full sun \u00b7 Soft silver foliage", false, "California sagebrush (Artemisia californica)"),
      sp("Sugarbush", "Full sun \u00b7 Evergreen anchor", true, "Sugarbush (Rhus ovata)"),
      sp("Deergrass", "", true, "Deergrass (Muhlenbergia rigens)")
    ] },
    { id: "color", label: "Color Set", bestFor: "long-season flower and foliage color in full sun", can3: true, can5: false, species: [
      sp("Southern bush monkeyflower", "", true, "Southern bush monkeyflower (Diplacus longiflorus)"),
      sp("Desert marigold", "Full sun \u00b7 Bright gold flowers", true, "Desert marigold (Baileya multiradiata)"),
      sp("California fuchsia", "Full sun \u00b7 Late-summer scarlet", false, "California fuchsia (Epilobium canum)"),
      sp("Showy penstemon", "Full sun \u00b7 Spring violet spikes", true, "Showy penstemon (Penstemon spectabilis)"),
      sp("Brittlebush", "", false, "Brittlebush (Encelia farinosa)")
    ] }
  ];

  var SETS = FALLBACK_SETS;
  var SETS_SOURCE = "fallback";
  var feedPlants = [];   // latest feed plants, for fullName lookup at checkout

  function truthy(v) { return !(v === false || v === 0 || v === "false" || v === "0" || v === "no"); }
  function normalizeFeedSets(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (s) { return s && (s.id || s.label) && Array.isArray(s.species); }).map(function (s) {
      var species = s.species.filter(Boolean).map(function (x) {
        var common = String(x.common || x.name || "");
        var id = String(x.id || slug(common));
        return { id: id, common: common, fullName: x.fullName || "", trait: x.trait == null ? "" : String(x.trait), photo: resolvePhoto(x.photo, common, id), available: truthy(x.available) };
      });
      var ready = species.filter(function (x) { return x.available; }).length;
      return {
        id: String(s.id || slug(s.label)), label: String(s.label || s.id), bestFor: s.bestFor == null ? "" : String(s.bestFor),
        can3: typeof s.can3 === "boolean" ? s.can3 : ready >= 3,
        can5: typeof s.can5 === "boolean" ? s.can5 : ready >= 5,
        species: species
      };
    });
  }
  function applyFeed(d) {
    if (!d || typeof d !== "object") return;
    if (Array.isArray(d.plants)) feedPlants = d.plants;
    var fs = normalizeFeedSets(d.sets);
    if (fs.length) { SETS = fs; SETS_SOURCE = "feed"; }
    else { SETS = FALLBACK_SETS; SETS_SOURCE = "fallback"; }
    window.IENN_CURATED_SETS_SOURCE = SETS_SOURCE;
    try { console.debug("[Curated Sets] source: " + SETS_SOURCE + " (" + SETS.length + " sets)"); } catch (e) {}
    mount.setAttribute("data-sets-source", SETS_SOURCE);
    renderStrip(); renderBottomCards(); syncTrayUI();
  }

  var savedSets = [];
  try {
    var raw = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    if (Array.isArray(raw)) savedSets = raw;
  } catch (e) { savedSets = []; }

  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(savedSets)); } catch (e) {}
  }

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (tag === "img") n.addEventListener("error", function () { photoFallback(n); });
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") n.className = attrs[k];
      else if (k === "disabled") n.disabled = !!attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    return n;
  }

  function readySpecies(set) {
    return set.species.filter(function (sp) { return !!sp.available; });
  }

  /* ---- Compact chip strip (Yuki compact spec) ---- */
  function renderStrip() {
    mount.innerHTML = "";
    var row = el("div", { class: "cs-chips", role: "list", "aria-label": "Curated Sets" });
    SETS.forEach(function (set) {
      var ready = readySpecies(set);
      var can3 = typeof set.can3 === "boolean" ? set.can3 : ready.length >= 3;
      var thumb = (ready[0] || set.species[0]);
      var chip = el("button", { type: "button", class: "cs-chip", role: "listitem", "data-open-set": set.id, disabled: !can3, "aria-label": set.label + (can3 ? ", from $45" : ", back soon") });
      chip.appendChild(el("img", { src: thumb.photo, alt: "", class: "cs-chip-img", decoding: "async" }));
      chip.appendChild(el("span", { class: "cs-chip-name" }, set.label));
      chip.appendChild(el("span", { class: "cs-chip-price" }, can3 ? "from $45" : "Back soon"));
      chip.addEventListener("click", function () {
        mount.querySelectorAll(".cs-chip").forEach(function (c) { c.classList.remove("is-active"); });
        chip.classList.add("is-active");
        openSheet(set, 3);
      });
      row.appendChild(chip);
    });
    mount.appendChild(row);
  }


  /* ---- Bottom-of-shop full cards (Yuki original card design) ---- */
  function renderBottomCards() {
    var bottom = document.getElementById("curated-sets-bottom");
    if (!bottom) return;
    bottom.innerHTML = "";
    var head = el("div", { class: "cs-head" });
    head.appendChild(el("h2", { class: "cs-heading", id: "cs-bottom-heading" }, "Not sure where to start?"));
    bottom.appendChild(head);
    var strip = el("div", { class: "cs-strip" });
    SETS.forEach(function (set) {
      var ready = readySpecies(set);
      var can3 = typeof set.can3 === "boolean" ? set.can3 : ready.length >= 3;
      var can5 = typeof set.can5 === "boolean" ? set.can5 : ready.length >= 5;
      var card = el("article", { class: "cs-card", "data-set-id": set.id });
      var photos = el("div", { class: "cs-photos" });
      (ready.length >= 3 ? ready : set.species).slice(0, 3).forEach(function (sp) {
        photos.appendChild(el("img", { src: sp.photo, alt: sp.common, loading: "lazy", decoding: "async" }));
      });
      card.appendChild(photos);
      var body = el("div", { class: "cs-body" });
      body.appendChild(el("h3", { class: "cs-title" }, set.label));
      body.appendChild(el("span", { class: "cs-best-label" }, "Best for:"));
      body.appendChild(el("p", { class: "cs-best-text" }, set.bestFor));
      var actions = el("div", { class: "cs-actions" });
      var btn3 = el("button", { type: "button", class: "cs-btn cs-btn-primary", disabled: !can3, "data-open-set": set.id, "data-mode": "3" }, can3 ? "Build your 3-Plant Set \u00b7 $45" : "3-Plant Set \u00b7 Back soon");
      btn3.addEventListener("click", function () { openSheet(set, 3); });
      var btn5 = el("button", { type: "button", class: "cs-btn cs-btn-outline", disabled: !can5, "data-open-set": set.id, "data-mode": "5" }, can5 ? "Add all 5 \u00b7 $75" : "5-Plant Set \u00b7 Back soon");
      btn5.addEventListener("click", function () { openSheet(set, 5); });
      actions.appendChild(btn3); actions.appendChild(btn5);
      body.appendChild(actions);
      card.appendChild(body);
      strip.appendChild(card);
    });
    bottom.appendChild(strip);
    var dots = el("div", { class: "cs-dots", "aria-hidden": "true" });
    var dotEls = SETS.map(function (_, i) { var d = el("span", { class: "cs-dot" + (i === 0 ? " is-active" : "") }); dots.appendChild(d); return d; });
    bottom.appendChild(dots);
    strip.addEventListener("scroll", function () {
      var cards = strip.querySelectorAll(".cs-card");
      if (!cards.length) return;
      var step = cards[0].offsetWidth + 12;
      var idx = Math.max(0, Math.min(SETS.length - 1, Math.round(strip.scrollLeft / step)));
      dotEls.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
    }, { passive: true });
  }

  /* ---- Slide-Up Picker Sheet ---- */
  var backdrop = el("div", { class: "cs-backdrop", id: "cs-backdrop", hidden: "" });
  var sheet = el("div", {
    class: "cs-sheet",
    id: "cs-sheet",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "cs-sheet-title",
    hidden: ""
  });
  var toast = el("div", { class: "cs-toast", role: "status", "aria-live": "polite" });

  document.body.appendChild(backdrop);
  document.body.appendChild(sheet);
  document.body.appendChild(toast);

  var replacingUid = null;   // tray "Re-pick" replaces that saved set instead of adding a new one
  var checkoutIssue = "";    // gentle re-pick message after a backend oversell / lineup-changed reply
  var activeSet = null;
  var activeMode = 3;
  var picks = [];
  var openerEl = null;
  var toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-shown"); }, 2200);
  }

  function openSheet(set, mode) {
    activeSet = set;
    activeMode = mode;
    openerEl = document.activeElement;
    if (mode === 5) {
      picks = set.species.filter(function (s) { return !!s.available; }).map(function (s) { return s.id; });
    } else {
      picks = [];
    }
    renderSheet();
    backdrop.hidden = false;
    sheet.hidden = false;
    document.body.classList.add("cs-sheet-open");
    void sheet.offsetHeight;
    backdrop.classList.add("is-open");
    sheet.classList.add("is-open");
    var closeBtn = sheet.querySelector(".cs-close");
    if (closeBtn) setTimeout(function () { closeBtn.focus(); }, 60);
  }

  function closeSheet() {
    replacingUid = null;
    if (sheet.hidden) return;
    backdrop.classList.remove("is-open");
    sheet.classList.remove("is-open");
    document.body.classList.remove("cs-sheet-open");
    mount.querySelectorAll(".cs-chip.is-active").forEach(function (c) { c.classList.remove("is-active"); });
    setTimeout(function () {
      backdrop.hidden = true;
      sheet.hidden = true;
      sheet.style.transform = "";
      if (openerEl && openerEl.focus) openerEl.focus({ preventScroll: true });
    }, 320);
  }

  function togglePick(speciesId) {
    if (activeMode === 5) return;
    var idx = picks.indexOf(speciesId);
    if (idx >= 0) {
      picks.splice(idx, 1);
    } else if (picks.length < 3) {
      picks.push(speciesId);
    } else {
      return;
    }
    updateSheetState();
  }

  function renderSheet() {
    sheet.innerHTML = "";
    var ready = readySpecies(activeSet);
    var can5 = typeof activeSet.can5 === "boolean" ? activeSet.can5 : ready.length >= 5;

    var head = el("div", { class: "cs-sheet-head", id: "cs-sheet-head" });
    head.appendChild(el("span", { class: "cs-grab", "aria-hidden": "true" }));
    var closeBtn = el("button", { type: "button", class: "cs-close", "aria-label": "Close picker" }, "\u00d7");
    closeBtn.addEventListener("click", closeSheet);
    head.appendChild(closeBtn);
    head.appendChild(el("h3", { class: "cs-sheet-title", id: "cs-sheet-title" }, activeSet.label));
    sheet.appendChild(head);

    var body = el("div", { class: "cs-sheet-body" });
    var intro = el("div", { class: "cs-intro" });
    intro.appendChild(el("span", { class: "cs-best-label" }, "Best for:"));
    intro.appendChild(el("p", { class: "cs-best-text" }, activeSet.bestFor));
    body.appendChild(intro);

    var photos = el("div", { class: "cs-photos cs-photos-slim" });
    (ready.length >= 3 ? ready : activeSet.species).slice(0, 3).forEach(function (sp) {
      photos.appendChild(el("img", { src: sp.photo, alt: sp.common, decoding: "async" }));
    });
    body.appendChild(photos);

    var sw = el("div", { class: "cs-switch", role: "radiogroup", "aria-label": "Set size" });
    [[3, "3-Plant \u00b7 $45", true], [5, can5 ? "5-Plant \u00b7 $75" : "5-Plant \u00b7 Back soon", can5]].forEach(function (o) {
      var b = el("button", { type: "button", role: "radio", class: "cs-switch-opt" + (activeMode === o[0] ? " is-on" : ""), "aria-checked": activeMode === o[0] ? "true" : "false", disabled: !o[2], id: "cs-mode-" + o[0] }, o[1]);
      b.addEventListener("click", function () {
        if (activeMode === o[0]) return;
        activeMode = o[0];
        picks = activeMode === 5 ? activeSet.species.filter(function (x) { return !!x.available; }).map(function (x) { return x.id; }) : [];
        var y = body.scrollTop; renderSheet(); var nb = sheet.querySelector(".cs-sheet-body"); if (nb) nb.scrollTop = y;
      });
      sw.appendChild(b);
    });
    body.appendChild(sw);

    body.appendChild(el("p", { class: "cs-choose-label" }, activeMode === 5 ? "All 5 locked in" : "Choose 3"));
    body.appendChild(el("div", { class: "cs-slots" + (activeMode === 5 ? " is-five" : ""), id: "cs-slots" }));

    var grid = el("div", { class: "cs-picker-grid", id: "cs-picker-grid" });
    activeSet.species.forEach(function (sp) {
      var soldOut = !sp.available;
      var cardBtn = el("button", { type: "button", class: "cs-pick-card" + (soldOut ? " is-soldout" : ""), disabled: soldOut, "data-species-id": sp.id, "aria-pressed": "false" });
      var pwrap = el("div", { class: "cs-pick-photo-wrap" });
      pwrap.appendChild(el("img", { src: sp.photo, alt: sp.common, decoding: "async" }));
      pwrap.appendChild(el("span", { class: "cs-pick-badge", "aria-hidden": "true" }, ""));
      cardBtn.appendChild(pwrap);
      var info = el("div", { class: "cs-pick-info" });
      info.appendChild(el("div", { class: "cs-pick-name" }, sp.common));
      info.appendChild(el("p", { class: "cs-pick-trait" }, sp.trait));
      if (soldOut) info.appendChild(el("span", { class: "cs-soldout-tag" }, "Back soon"));
      cardBtn.appendChild(info);
      if (!soldOut) cardBtn.addEventListener("click", function () { togglePick(sp.id); });
      grid.appendChild(cardBtn);
    });
    body.appendChild(grid);
    body.appendChild(el("p", { class: "cs-disclaimer cs-disclaimer-sheet" }, "Each set is hand-picked for the season, and the plants shown are the plants you take home. Looking for something specific? Reach out and we\u2019ll put one together with you."));
    sheet.appendChild(body);

    var foot = el("div", { class: "cs-sheet-foot" });
    var confirmBtn = el("button", { type: "button", class: "cs-btn cs-btn-primary cs-confirm-btn", id: "cs-confirm-btn" });
    confirmBtn.addEventListener("click", function () {
      if (activeMode === 3 && picks.length < 3) return;
      var chosen = picks.map(function (id) { return activeSet.species.find(function (x) { return x.id === id; }); }).filter(Boolean);
      var entry = { uid: "set-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), setId: activeSet.id, setName: activeSet.label, count: activeMode, price: activeMode === 5 ? 75 : 45, picks: chosen.map(function (x) { return x.id; }), speciesNames: chosen.map(function (x) { return x.common; }) };
      var replaceNow = replacingUid;
      var ri = replaceNow ? savedSets.findIndex(function (x) { return x.uid === replaceNow; }) : -1;
      if (ri >= 0) { entry.uid = replaceNow; savedSets[ri] = entry; } else savedSets.push(entry);
      checkoutIssue = "";
      persist();
      var addedName = activeSet.label;
      closeSheet(); syncTrayUI();
      var cb = document.getElementById("cartbar-count");
      if (cb) { cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump"); }
      showToast("Added " + addedName + " to your tray");
    });
    foot.appendChild(confirmBtn);
    sheet.appendChild(foot);

    var y0 = null;
    head.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    head.addEventListener("touchmove", function (e) { if (y0 == null) return; sheet.style.transform = "translateY(" + Math.max(0, e.touches[0].clientY - y0) + "px)"; }, { passive: true });
    head.addEventListener("touchend", function (e) { var d = y0 == null ? 0 : e.changedTouches[0].clientY - y0; y0 = null; sheet.style.transform = ""; if (d > 80) closeSheet(); });

    updateSheetState();
  }

  function updateSheetState() {
    var slotsEl = document.getElementById("cs-slots");
    var gridEl = document.getElementById("cs-picker-grid");
    var confirmBtn = document.getElementById("cs-confirm-btn");
    if (!slotsEl || !gridEl || !confirmBtn) return;

    var isFull = activeMode === 3 && picks.length === 3;

    slotsEl.innerHTML = "";
    for (var i = 0; i < activeMode; i++) {
      var spId = picks[i];
      var sp = spId ? activeSet.species.find(function (s) { return s.id === spId; }) : null;
      var slot = el("button", {
        type: "button",
        class: "cs-slot cs-slot-btn" + (sp ? " is-filled" : ""),
        disabled: !sp || activeMode === 5,
        "aria-label": sp ? (activeMode === 3 ? "Unpick " + sp.common : sp.common) : ("Empty slot " + (i + 1))
      });
      if (sp) {
        slot.appendChild(el("img", { src: sp.photo, alt: sp.common }));
        slot.appendChild(el("span", { class: "cs-slot-badge" }, String(i + 1)));
        if (activeMode === 3) {
          (function (idToRemove) {
            slot.addEventListener("click", function () { togglePick(idToRemove); });
          })(sp.id);
        }
      } else {
        slot.appendChild(el("span", { class: "cs-slot-num-empty" }, String(i + 1)));
      }
      slotsEl.appendChild(slot);
    }

    gridEl.querySelectorAll(".cs-pick-card").forEach(function (card) {
      var id = card.getAttribute("data-species-id");
      var sp = activeSet.species.find(function (s) { return s.id === id; });
      if (!sp || !sp.available) return;
      var pickIdx = picks.indexOf(id);
      var picked = pickIdx >= 0;
      card.classList.toggle("is-picked", picked);
      card.classList.toggle("is-dimmed", isFull && !picked);
      card.setAttribute("aria-pressed", picked ? "true" : "false");
      var badge = card.querySelector(".cs-pick-badge");
      if (badge) badge.textContent = picked ? String(pickIdx + 1) : "";
    });

    if (activeMode === 5) {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Add all 5 · $75";
    } else if (isFull) {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Lock in my set · $45";
    } else {
      confirmBtn.disabled = true;
      var rem = 3 - picks.length;
      confirmBtn.textContent = "Choose " + rem + " more · $45";
    }
  }

  backdrop.addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (e) {
    if (!sheet.hidden && e.key === "Escape") {
      e.preventDefault();
      closeSheet();
    }
  });

  /* ---- Tray Integration (grouped line inside existing #summary-body + #cartbar) ---- */
  var syncing = false;
  var summaryObs = null;

  function parseSinglePlantSummary(sb) {
    var count = 0;
    var sub = 0;
    if (!sb) return { count: 0, sub: 0 };
    sb.querySelectorAll("li:not(.cs-tray-item)").forEach(function (li) {
      var txt = li.textContent || "";
      var mq = txt.match(/^\s*(\d+)\s*×/);
      var mp = txt.match(/=\s*\$([0-9]+(?:\.[0-9]+)?)/);
      if (mq) count += parseInt(mq[1], 10);
      if (mp) sub += parseFloat(mp[1]);
    });
    return { count: count, sub: sub };
  }

  function formatMoney(n) {
    return "$" + (Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2));
  }

  function syncTrayUI() {
    if (syncing) return;
    syncing = true;
    if (summaryObs) summaryObs.disconnect();
    try {
      var sb = document.getElementById("summary-body");
      var cbar = document.getElementById("cartbar");
      var cbCount = document.getElementById("cartbar-count");
      if (!sb || !cbar || !cbCount) return;

      sb.querySelectorAll(".cs-tray-item").forEach(function (n) { n.remove(); });
      sb.querySelectorAll(".cs-sets-only-ul, .cs-sets-only-tot").forEach(function (n) { n.remove(); });

      var singles = parseSinglePlantSummary(sb);
      var setsPlants = savedSets.reduce(function (a, s) { return a + s.count; }, 0);
      var setsSub = savedSets.reduce(function (a, s) { return a + s.price; }, 0);
      var totalCount = singles.count + setsPlants;
      var totalSub = singles.sub + setsSub;

      if (savedSets.length) {
        var emptyP = sb.querySelector("p.empty");
        if (emptyP) emptyP.remove();

        var ul = sb.querySelector("ul");
        if (!ul) {
          ul = el("ul", { class: "cs-sets-only-ul" });
          sb.appendChild(ul);
        }

        savedSets.forEach(function (item) {
          var needs = needsRepick(item);
          var li = el("li", { class: "cs-tray-item" + (needs ? " cs-needs-repick" : ""), "data-set-uid": item.uid });
          var main = el("div", { class: "cs-tray-main" });
          main.appendChild(el("div", { class: "cs-tray-title" }, item.setName + " · " + item.count + " plants · $" + item.price));
          main.appendChild(el("span", { class: "cs-tray-species" }, item.speciesNames.join(" · ")));
          if (needs) {
            var note = el("p", { class: "cs-repick-note", role: "status" }, "This set has changed or one of its plants is no longer available. Please re-pick it.");
            var rp = el("button", { type: "button", class: "cs-repick-btn" }, "Re-pick this set");
            rp.addEventListener("click", function () { startRepick(item); });
            note.appendChild(rp);
            main.appendChild(note);
          }
          li.appendChild(main);

          var rm = el("button", { type: "button", class: "rm", "aria-label": "Remove " + item.setName }, "Remove");
          rm.addEventListener("click", function () {
            savedSets = savedSets.filter(function (s) { return s.uid !== item.uid; });
            persist();
            syncTrayUI();
          });
          li.appendChild(rm);
          ul.insertBefore(li, ul.firstChild);
        });

        var tot = sb.querySelector("p.cart-total");
        if (!tot) {
          tot = el("p", { class: "cart-total cs-sets-only-tot" });
          sb.appendChild(tot);
        }
        tot.innerHTML = "";
        tot.appendChild(document.createTextNode("Total: " + formatMoney(totalSub) + " "));
        tot.appendChild(el("small", { class: "tax-note" }, "Taxes included"));

        var qe = document.getElementById("qty-error");
        if (qe) qe.style.display = "none";
        if (checkoutIssue) {
          var ci = el("p", { class: "cs-repick-note cs-checkout-issue", role: "alert" }, checkoutIssue);
          sb.appendChild(ci);
        }
      } else if (singles.count === 0 && !sb.querySelector("p.empty")) {
        sb.innerHTML = "";
        sb.appendChild(el("p", { class: "empty" }, "No plants added yet."));
      }

      cbar.hidden = totalCount === 0;
      document.body.classList.toggle("tray-open", totalCount > 0);
      cbCount.textContent = totalCount + (totalCount === 1 ? " item" : " items") + " · " + formatMoney(totalSub) + " ";
      cbCount.appendChild(el("small", {}, "tax incl."));

      document.querySelectorAll(".co-btn, #cartbar-go").forEach(function (b) {
        b.classList.toggle("is-empty", !totalCount);
        b.classList.toggle("has-items", !!totalCount);
        b.setAttribute("aria-disabled", totalCount ? "false" : "true");
        var lbl = b.id === "cartbar-go" ? "View tray / Check out" : "Check out";
        b.textContent = totalCount ? lbl + " (" + totalCount + ")" : lbl;
      });
    } finally {
      syncing = false;
      var sEl = document.getElementById("summary-body");
      if (summaryObs && sEl) summaryObs.observe(sEl, { childList: true });
    }
  }

  var summaryEl = document.getElementById("summary-body");
  if (summaryEl && typeof MutationObserver === "function") {
    summaryObs = new MutationObserver(function () {
      if (!syncing && savedSets.length) syncTrayUI();
    });
    summaryObs.observe(summaryEl, { childList: true });
  }

  /* ---- Saved-set checks against the latest lineup (never substitutes plants) ---- */
  function findSet(id) { return SETS.find(function (s) { return s.id === id; }) || null; }
  function needsRepick(item) {
    if (item.serverRepick) return true;
    var set = findSet(item.setId);
    if (!set) return true;
    var picks = item.picks || [];
    if (picks.length !== item.count) return true;
    if (item.count === 5 && set.can5 === false) return true;
    return picks.some(function (id) {
      var x = set.species.find(function (y) { return y.id === id; });
      return !x || !x.available;
    });
  }
  function startRepick(item) {
    var set = findSet(item.setId) || SETS[0];
    if (!set) return;
    replacingUid = item.uid;
    openSheet(set, item.count === 5 && set.can5 !== false ? 5 : 3);
  }
  function fullNameFor(id, common) {
    var hit = feedPlants.find(function (p) { return slug(p.name) === id || (common && String(p.name).toLowerCase() === String(common).toLowerCase()); });
    if (hit) return hit.fullName || hit.name;
    var f = null;
    FALLBACK_SETS.forEach(function (s) { s.species.forEach(function (x) { if (!f && (x.id === id || x.common === common)) f = x.fullName; }); });
    return f || common || id;
  }

  var SET_ERRORS = {
    SET_DUPLICATE: "Each plant in a set can be chosen only once, so your order was not placed. Please re-pick that set.",
    SET_INVALID_PICKS: "One of your sets doesn't have the right number of plants, so your order was not placed. Please re-pick that set.",
    SET_LINEUP_CHANGED: "A set's lineup was recently updated, so your order was not placed. Please re-pick that set and try again. Nothing was substituted.",
    SET_OUT_OF_STOCK: "A plant in your order is not available right now, so your order was not placed. Please update your set and try again. Nothing was substituted.",
    SET_UNAVAILABLE: "One of your sets is not available right now, so your order was not placed. Please remove it or check back soon.",
    SET_TOTAL_MISMATCH: "The order total doesn't match the plants in your tray, so your order was not placed. Please refresh the page and try again."
  };
  function setTouches(it, r) {
    var names = (r && Array.isArray(r.plants) ? r.plants : []).map(function (n) { return String(n).toLowerCase(); });
    if (!names.length) return true;
    return (it.speciesNames || []).some(function (n) { return names.indexOf(String(n).toLowerCase()) >= 0; });
  }

  window.IENNCuratedSets = {
    source: function () { return SETS_SOURCE; },
    sets: function () { return SETS; },
    saved: function () { return savedSets.slice(); },
    plantCount: function () { return savedSets.reduce(function (a, s) { return a + s.count; }, 0); },
    /* Each saved set expands into one line per picked plant: real catalog plant (fullName), 1 gal, qty 1, tagged with the set. */
    orderLines: function () {
      var out = [];
      savedSets.forEach(function (item) {
        (item.picks || []).forEach(function (id, i) {
          var common = (item.speciesNames || [])[i] || "";
          out.push({ plant: fullNameFor(id, common), plantId: id, sizeKey: "1 gal", qty: 1, set: item.setName, setId: item.setId, setUid: item.uid });
        });
      });
      return out;
    },
    /* Staging v81 contract: sets: [{ set: <set id>, size: 3|5, picks: [<Catalog ids from the feed>] }] */
    orderSets: function () {
      return savedSets.map(function (item) { return { set: item.setId, size: item.count, picks: (item.picks || []).slice() }; });
    },
    /* Returns a gentle message if any saved set must be re-picked, else "". */
    checkoutBlock: function () {
      return savedSets.some(needsRepick) ? "One of your sets has changed or a plant in it is no longer available. Please re-pick that set before placing your order." : "";
    },
    /* Backend rejection (whole order rejected). Returns the gentle inline message, or "" if not a sets error. Never substitutes. */
    onOrderResponse: function (r) {
      if (!r || r.ok) return "";
      var code = String(r.error || r.code || "").toUpperCase();
      var msg = SET_ERRORS[code];
      if (!msg) {
        var blob = "";
        try { blob = JSON.stringify(r).toLowerCase(); } catch (e) {}
        var lc = code.toLowerCase();
        var flagged = savedSets.length && (r.repick === true || r.lineupChanged === true ||
          /repick|re-pick|re_pick|lineup|oversell|set_changed|sets_changed/.test(lc) ||
          /re-?pick|lineup|oversell/.test(blob));
        if (!flagged) return "";
        msg = "One of your sets changed or a plant in it just sold out, so your order was not placed. Please re-pick that set. Nothing was substituted.";
        code = "LEGACY";
      }
      if (code !== "SET_TOTAL_MISMATCH") {
        savedSets.forEach(function (it) { if (code !== "SET_OUT_OF_STOCK" || setTouches(it, r)) it.serverRepick = true; });
        persist();
      }
      checkoutIssue = msg;
      syncTrayUI();
      return msg;
    },
    clear: function () { savedSets = []; checkoutIssue = ""; persist(); syncTrayUI(); },
    /* Preview hosts never POST. Records the exact payload shop.js would send, for review/testing only. */
    previewPayload: function (payload) { window.IENN_PREVIEW_LAST_ORDER_PAYLOAD = payload; return payload; }
  };

  document.addEventListener("ienn-inventory", function (e) { applyFeed(e.detail); });
  (function () {
    var d = window.IENN_LAST_INVENTORY;
    if (!d) { try { var c = JSON.parse(localStorage.getItem(FEED_CACHE)); d = c && c.d; } catch (e) {} }
    if (d) applyFeed(d);
    else { window.IENN_CURATED_SETS_SOURCE = SETS_SOURCE; mount.setAttribute("data-sets-source", SETS_SOURCE); try { console.debug("[Curated Sets] source: fallback (feed not loaded yet)"); } catch (e) {} }
  })();

  renderStrip();
  renderBottomCards();
  syncTrayUI();
})();
