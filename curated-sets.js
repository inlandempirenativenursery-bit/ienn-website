/* Curated Sets strip + 3-of-5 / 5-of-5 slide-up picker (clickable preview, placeholder species)
 * Matches Lobo's ?view=inventory sets shape:
 * { id, label, bestFor, can3, can5, species: [{ id, common, photo, trait, available }] }
 */
(function () {
  var mount = document.getElementById("curated-sets");
  if (!mount) return;

  var STORE_KEY = "ienn-sets-preview-v1";

  var SETS = [
    {
      id: "pollinator",
      label: "Pollinator Set",
      bestFor: "sunny borders with staggered nectar blooms",
      can3: true,
      can5: true,
      species: [
        { id: "white-sage", common: "White sage", trait: "Full sun · Low water", photo: "assets/plants/white-sage.webp", available: true },
        { id: "narrow-leaf-milkweed", common: "Narrow-leaf milkweed", trait: "Full sun · Monarch host", photo: "assets/plants/narrow-leaf-milkweed.webp", available: true },
        { id: "cleveland-sage", common: "Cleveland sage", trait: "Full sun · Fragrant blooms", photo: "assets/plants/cleveland-sage.webp", available: true },
        { id: "california-buckwheat", common: "California buckwheat", trait: "Full sun · Long nectar season", photo: "assets/plants/california-buckwheat.webp", available: true },
        { id: "black-sage", common: "Black sage", trait: "Full sun · Very low water", photo: "assets/plants/black-sage.webp", available: true }
      ]
    },
    {
      id: "foundation",
      label: "Foundation Set",
      bestFor: "tough, long-lived structure that holds the yard and shelters softer natives",
      can3: true,
      can5: true,
      species: [
        { id: "sugarbush", common: "Sugarbush", trait: "Full sun · Evergreen anchor", photo: "assets/plants/sugarbush.webp", available: true },
        { id: "toyon", common: "Toyon", trait: "Sun to part shade · Year-round screen", photo: "assets/plants/toyon.webp", available: true },
        { id: "coyote-brush", common: "Coyote brush", trait: "Full sun · Tough & wind-hardy", photo: "assets/plants/coyote-brush.webp", available: true },
        { id: "california-sagebrush", common: "California sagebrush", trait: "Full sun · Soft silver foliage", photo: "assets/plants/california-sagebrush.webp", available: true },
        { id: "purple-needlegrass", common: "Purple needlegrass", trait: "Full sun · Deep-rooted grass", photo: "assets/plants/purple-needlegrass.webp", available: true }
      ]
    },
    {
      id: "color",
      label: "Color Set",
      bestFor: "long-season flower and foliage color in full sun",
      can3: true,
      can5: false,
      species: [
        { id: "apricot-mallow", common: "Apricot mallow", trait: "Full sun · Warm coral blooms", photo: "assets/plants/apricot-mallow.webp", available: true },
        { id: "california-fuchsia", common: "California fuchsia", trait: "Full sun · Late-summer scarlet", photo: "assets/plants/california-fuchsia.webp", available: true },
        { id: "sticky-monkeyflower", common: "Sticky monkeyflower", trait: "Sun to light shade · Long bloom", photo: "assets/plants/sticky-monkeyflower.webp", available: true },
        { id: "showy-penstemon", common: "Showy penstemon", trait: "Full sun · Spring violet spikes", photo: "assets/plants/showy-penstemon.webp", available: true },
        { id: "desert-marigold", common: "Desert marigold", trait: "Full sun · Bright gold flowers", photo: "assets/plants/desert-marigold.webp", available: false }
      ]
    }
  ];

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
      savedSets.push({ uid: "set-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), setId: activeSet.id, setName: activeSet.label, count: activeMode, price: activeMode === 5 ? 75 : 45, picks: chosen.map(function (x) { return x.id; }), speciesNames: chosen.map(function (x) { return x.common; }) });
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
          var li = el("li", { class: "cs-tray-item", "data-set-uid": item.uid });
          var main = el("div", { class: "cs-tray-main" });
          main.appendChild(el("div", { class: "cs-tray-title" }, item.setName + " · " + item.count + " plants · $" + item.price));
          main.appendChild(el("span", { class: "cs-tray-species" }, item.speciesNames.join(" · ")));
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

  renderStrip();
  renderBottomCards();
  syncTrayUI();
})();
