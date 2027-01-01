/* IENN "fun & delight" preview (draft, not live):
   1. index.html  "Fresh on the bench" slim card below the header/hero, stock-aware from the live inventory feed (GET ?view=inventory only).
   2. order.html  rotating pixel thank-you blooms (California Poppy, White Sage, California Buckwheat, Penstemon) + tiny pixel sprout on
      "Add to tray" and beside the "Notify me" confirmation. notify-me.js is not modified (preview-host disablement + payload unchanged).
   Thumb trait filters removed Dec 31, 2026 (Eric); category tabs and Curated Sets remain. */
(function (root) {
  "use strict";
  var ART = {"whiteSage": "<svg class=\"px-bloom\" aria-hidden=\"true\" focusable=\"false\" width=\"96\" height=\"112\" viewBox=\"0 0 12 14\" shape-rendering=\"crispEdges\"><rect x=\"5\" y=\"0\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"1\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"1\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"7\" y=\"1\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"2\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"2\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"6\" y=\"2\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"3\" y=\"3\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"3\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"6\" y=\"3\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"7\" y=\"3\" width=\"1\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"8\" y=\"3\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"3\" y=\"4\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"4\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"6\" y=\"4\" width=\"1\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"7\" y=\"4\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"5\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"2\" y=\"7\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"7\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"1\" y=\"8\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"8\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"3\" y=\"8\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"7\" y=\"8\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"9\" y=\"8\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"10\" y=\"8\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"9\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"3\" y=\"9\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"4\" y=\"9\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"9\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"7\" y=\"9\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"8\" y=\"9\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"0\" y=\"10\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"3\" y=\"10\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"10\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"10\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"10\" y=\"10\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"1\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"11\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"3\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"11\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"9\" y=\"11\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"10\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"12\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"12\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"12\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"13\" width=\"2\" height=\"1\" fill=\"#6f8269\"/></svg>", "buckwheat": "<svg class=\"px-bloom\" aria-hidden=\"true\" focusable=\"false\" width=\"96\" height=\"112\" viewBox=\"0 0 12 14\" shape-rendering=\"crispEdges\"><rect x=\"2\" y=\"0\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"0\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"1\" y=\"1\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"2\" y=\"1\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"3\" y=\"1\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"7\" y=\"1\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"9\" y=\"1\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"10\" y=\"1\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"1\" y=\"2\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#b5777f\"/><rect x=\"4\" y=\"2\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"7\" y=\"2\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"2\" width=\"1\" height=\"1\" fill=\"#b5777f\"/><rect x=\"9\" y=\"2\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"2\" y=\"3\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"3\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"3\" y=\"4\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"4\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"4\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"5\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"6\" y=\"5\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"2\" y=\"7\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"8\" y=\"7\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"1\" y=\"8\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"2\" y=\"8\" width=\"1\" height=\"1\" fill=\"#5b6639\"/><rect x=\"3\" y=\"8\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"8\" y=\"8\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"9\" y=\"8\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"10\" y=\"8\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"2\" y=\"9\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"9\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"8\" y=\"9\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"5\" y=\"10\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"2\" y=\"11\" width=\"3\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"11\" width=\"1\" height=\"1\" fill=\"#5b6639\"/><rect x=\"6\" y=\"11\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"12\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"13\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/></svg>", "penstemon": "<svg class=\"px-bloom\" aria-hidden=\"true\" focusable=\"false\" width=\"96\" height=\"128\" viewBox=\"0 0 12 16\" shape-rendering=\"crispEdges\"><rect x=\"5\" y=\"0\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"1\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"6\" y=\"1\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"4\" y=\"2\" width=\"1\" height=\"1\" fill=\"#c3a3cf\"/><rect x=\"5\" y=\"2\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"7\" y=\"2\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"3\" width=\"4\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"7\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"4\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"7\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"5\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"5\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"6\" width=\"1\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"8\" y=\"6\" width=\"1\" height=\"1\" fill=\"#c3a3cf\"/><rect x=\"9\" y=\"6\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"7\" width=\"4\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"2\" y=\"8\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"8\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"1\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"2\" y=\"9\" width=\"1\" height=\"1\" fill=\"#c3a3cf\"/><rect x=\"3\" y=\"9\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"9\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"1\" y=\"10\" width=\"4\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"10\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"2\" y=\"11\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"11\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"2\" y=\"12\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"12\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"12\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"13\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"13\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"13\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"13\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"13\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"9\" y=\"13\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"10\" y=\"13\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"14\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"14\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"14\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"15\" width=\"2\" height=\"1\" fill=\"#5f7556\"/></svg>", "sprout": "<svg class=\"px-sprout\" aria-hidden=\"true\" focusable=\"false\" width=\"88\" height=\"80\" viewBox=\"0 0 11 10\" shape-rendering=\"crispEdges\"><rect x=\"1\" y=\"1\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"8\" y=\"1\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"0\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"2\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"8\" y=\"2\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"10\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"6\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"9\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"4\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"3\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"4\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"9\" y=\"4\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"5\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"9\" width=\"4\" height=\"1\" fill=\"#5f7556\"/></svg>"};
  var BLOOMS = [
    { key: "poppy", label: "California Poppy" },
    { key: "whiteSage", label: "White Sage", svg: ART.whiteSage },
    { key: "buckwheat", label: "California Buckwheat", svg: ART.buckwheat },
    { key: "penstemon", label: "Penstemon", svg: ART.penstemon }
  ];
  var TIER_TIMES = [
    { key: "poppy", min: 45, times: [300, 1100, 1900, 2700, 3700] },
    { key: "brittlebush", min: 90, times: [300, 1300, 2300, 3300, 4300] },
    { key: "mariposa", min: 135, times: [300, 1130, 1960, 2800, 3630, 4460] },
    { key: "manzanita", min: 180, times: [300, 1220, 2130, 3050, 3970, 4880] },
    { key: "oak", min: 225, times: [300, 1185, 2070, 2955, 3840, 4725, 5610] }
  ];
  var BLOOM_KEY = "ienn-ty-bloom-v1";
  var BENCH = [
    { slug: "southern-bush-monkeyflower", feed: ["sticky-monkeyflower", "southern-bush-monkeyflower"], name: "Southern Bush Monkeyflower", desc: "Warm-toned blooms, winter-active." },
    { slug: "white-sage", feed: ["white-sage"], name: "White Sage", desc: "Silvery, aromatic Inland Empire staple." }
  ];
  function slug(t) { return String(t || "").toLowerCase().replace(/\(.*?\)/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  /* ---------- bench stock ---------- */
  /* In stock = the live feed (with a real count baseline) lists the plant and at least one size has qty > 0.
     Unknown stock (no baseline / qty null) -> not shown, so the card never claims something is on the bench without data. */
  function benchInStock(plants, item, baseline) {
    if (!baseline || !Array.isArray(plants)) return false;
    var p = null;
    plants.forEach(function (x) { if (!x) return; var s = slug(x.name); if (!p && (item.feed.indexOf(s) >= 0 || s === item.slug)) p = x; });
    if (!p || !Array.isArray(p.sizes)) return false;
    return p.sizes.some(function (z) { return z && z.qty != null && Number(z.qty) > 0; });
  }
  function benchVisible(plants, baseline) { return BENCH.filter(function (it) { return benchInStock(plants, it, baseline); }); }

  /* ---------- blooms ---------- */
  /* Returns { index, next } ; stored value = index to show next time. Invalid/missing -> 0. */
  function bloomPick(stored) {
    var n = parseInt(stored, 10); if (!(n >= 0 && n < BLOOMS.length)) n = 0;
    return { index: n, next: (n + 1) % BLOOMS.length };
  }
  /* ?bloom=1..4 or ?bloom=poppy|white-sage|buckwheat|penstemon forces a bloom for review (does not change the stored rotation). */
  function bloomParam(search) {
    var m = /[?&]bloom=([a-z0-9-]+)/i.exec(String(search || "")); if (!m) return -1;
    var v = m[1].toLowerCase();
    if (/^[1-4]$/.test(v)) return Number(v) - 1;
    var map = { poppy: 0, "california-poppy": 0, "white-sage": 1, sage: 1, buckwheat: 2, "california-buckwheat": 2, penstemon: 3 };
    return map[v] == null ? -1 : map[v];
  }

  var api = { ART: ART, BLOOMS: BLOOMS, BENCH: BENCH, benchInStock: benchInStock, benchVisible: benchVisible,
    bloomPick: bloomPick, bloomParam: bloomParam, slug: slug, tierFor: tierFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;

  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function isOrder() { return /(^|\/)order(\.html)?$/.test(location.pathname); }
  function isIndex() { return !isOrder() && /(^|\/)(index\.html)?$/.test(location.pathname); }
  function feedUrl() {
    var pv = window.IENN_PREVIEW_FEED_URL;
    if (typeof pv === "string" && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(pv) && typeof iennIsPreviewHost === "function" && iennIsPreviewHost()) return pv + "?view=inventory";
    return typeof APPS_SCRIPT_URL === "string" ? APPS_SCRIPT_URL + "?view=inventory" : null;
  }

  function css() {
    if (document.getElementById("ienn-delight-css")) return;
    var s = document.createElement("style"); s.id = "ienn-delight-css";
    s.textContent = [
      /* Fresh on the bench */
      ".bench{max-width:1080px;margin:0.6rem auto 0.2rem;padding:0 1rem}",
      ".bench[hidden]{display:none}",
      ".bench-card{background:#f8f6f3;border:1px solid #c9c2d6;border-radius:12px;padding:0.7rem 0.9rem 0.75rem}",
      ".bench-title{margin:0 0 0.35rem;font-family:Fraunces,\"Fraunces Fallback\",Georgia,serif;font-style:italic;font-weight:600;font-size:1.05rem;color:#4a5a4a}",
      ".bench-list{list-style:none;margin:0;padding:0;display:grid;gap:0.35rem}",
      "@media (min-width:700px){.bench-list{grid-template-columns:1fr 1fr;gap:0.75rem}}",
      ".bench-list li[hidden]{display:none}",
      ".bench-link{display:flex;flex-direction:column;justify-content:center;min-height:44px;padding:0.35rem 0.6rem;border-radius:8px;text-decoration:none;color:#3d4b3d;background:#fffdf9;border:1px solid #d9e2d4}",
      ".bench-link:hover{border-color:#b9a7d6}",
      ".bench-link:focus-visible{outline:3px solid #4a5a4a;outline-offset:2px}",
      ".bench-name{font-weight:700;font-size:0.95rem;color:#3f5143}",
      ".bench-desc{font-size:0.82rem;font-style:italic;color:#5b6659}",
      /* blooms */
      ".ty-bloom-label{display:block;margin:0.1rem 0 0;font-style:italic;font-size:0.8rem;color:#5b6659}",
      ".confirm-modal .ty-poppy:has(.px-bloom){height:auto}",
      ".ty-poppy .px-bloom{width:auto;height:104px;display:inline-block;image-rendering:pixelated}",
      /* order-tier plants */
      "#confirm-overlay.ty-tier-mode:not([hidden]),#confirm-overlay.ty-tier-mode:not([hidden]) #confirm.ty-tier-mode{animation:none}",
      "#confirm.ty-text-wait #confirm-title,#confirm.ty-text-wait .ty-sub,#confirm.ty-text-wait .tk-body{visibility:hidden}",
      "#confirm .ty-poppy.ty-tier-slot{display:flex;align-items:flex-end;justify-content:center}",
      ".ty-tier-art{position:relative;display:inline-block;flex:none;line-height:0;isolation:isolate;pointer-events:none}",
      ".ty-tier-art svg{display:block;image-rendering:pixelated;shape-rendering:crispEdges}",
      ".ty-tier-frame{position:absolute;left:0;bottom:0;opacity:0;transition:opacity 180ms linear}",
      ".ty-tier-frame.is-on{opacity:1}",
      ".ty-tier-visitor{position:absolute;left:210px;top:90px;z-index:3;opacity:0;transition:opacity 220ms linear;pointer-events:none}",
      ".ty-tier-visitor.is-on{opacity:1}",
      ".ty-tier-visitor svg{position:absolute;left:0;top:0;opacity:0}",
      ".ty-tier-visitor svg.is-on{opacity:1}",
      "#confirm .ty-bloom-label.ty-tier-label{margin:.35rem 0 0;min-height:2.4em;opacity:0;transition:opacity 400ms ease}",
      "#confirm .ty-bloom-label.ty-tier-label.is-on{opacity:1}",
      ".ty-tier-bot{display:block;font:italic 500 1.05rem/1.1 \"Cormorant Garamond\",serif;color:#4A5D4E}",
      ".ty-tier-common{display:block;font:500 .62rem/1.2 Montserrat,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5F7161;margin-top:3px}",
      ".ty-tier-frame.is-instant,#confirm .ty-bloom-label.ty-tier-label.is-instant{transition:none}",
      "@media (prefers-reduced-motion:reduce){.ty-tier-frame,#confirm .ty-bloom-label.ty-tier-label,.ty-tier-visitor{transition:none}}",
      /* sprout */
      ".card .add{position:relative}",
      ".add-sprout{position:absolute;right:5px;top:50%;width:18px;height:18px;margin-top:-9px;pointer-events:none;image-rendering:pixelated;filter:drop-shadow(0 0 .5px #2c3b2c) drop-shadow(0 0 .5px #2c3b2c)}",
      ".add-sprout svg{display:block;width:18px;height:18px;image-rendering:pixelated}",
      ".card .add.is-added{background:#dfe8da;color:#3f5143;box-shadow:inset 0 1px 0 rgba(255,255,255,.5), 0 3px 0 #b9c7b3}",
      "@media (prefers-reduced-motion:no-preference){.px-sprout-anim{animation:px-sprout 480ms ease-out both;transform-origin:50% 100%}}",
      "@keyframes px-sprout{0%{opacity:0;transform:translateY(5px) scaleY(.35)}100%{opacity:1;transform:none}}",
      ".notify-msg .notify-sprout{display:inline-block;vertical-align:-2px;margin-right:5px;width:14px;height:14px}",
      ".notify-msg .notify-sprout svg{display:block;width:14px;height:14px;image-rendering:pixelated}",
      "@media (prefers-reduced-motion:reduce){.px-sprout-anim{animation:none}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  /* ---------------- 1. Fresh on the bench (index.html) ---------------- */
  function bench() {
    var host = document.getElementById("fresh-bench"); if (!host) return;
    var url = feedUrl(); if (!url) return;
    fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var plants = (d && d.plants) || [];
      var base = (typeof IENNStock !== "undefined" && IENNStock.hasBaseline) ? IENNStock.hasBaseline(d, plants) : !!(d && d.countDate);
      var vis = benchVisible(plants, base).map(function (x) { return x.slug; });
      host.querySelectorAll("[data-bench]").forEach(function (li) { li.hidden = vis.indexOf(li.getAttribute("data-bench")) < 0; });
      host.hidden = vis.length === 0;
    }).catch(function () { host.hidden = true; });
  }

  /* ---------------- 2a. rotating thank-you blooms (order.html) ---------------- */
  function blooms() {
    var slot = document.querySelector("#confirm .ty-poppy"); if (!slot) return;
    var poppy = slot.innerHTML;
    var forced = bloomParam(location.search), idx;
    if (forced >= 0) idx = forced;
    else { var stored = null; try { stored = localStorage.getItem(BLOOM_KEY); } catch (e) {} var p = bloomPick(stored); idx = p.index; try { localStorage.setItem(BLOOM_KEY, String(p.next)); } catch (e) {} }
    var b = BLOOMS[idx];
    slot.innerHTML = b.svg ? b.svg : poppy;
    slot.setAttribute("data-bloom", b.key);
    var lab = document.querySelector("#confirm .ty-bloom-label");
    if (!lab) { lab = document.createElement("p"); lab.className = "ty-bloom-label"; slot.parentNode.insertBefore(lab, slot.nextSibling); }
    lab.textContent = b.label;
  }

  /* ---------- 2a. order-tier plants: once, right after a new order ---------- */
  /* California sister offsets, in art pixels from the oak canvas top-left. */
  var SISTER_PATH = [
    { t: 6650, x: 70, y: 30, f: "sisterMid" },
    { t: 6900, x: 62, y: 22, f: "sisterOpen" },
    { t: 7150, x: 55, y: 17, f: "sisterMid" },
    { t: 7400, x: 49, y: 13, f: "sisterOpen" },
    { t: 7600, x: 46, y: 11, f: "sisterOpen" },
    { t: 8150, x: 46, y: 11, f: "sisterOpen" },
    { t: 8300, x: 50, y: 6, f: "sisterOpen" },
    { t: 8450, x: 57, y: 0, f: "sisterMid" },
    { t: 8650, x: 66, y: -8, f: "sisterOpen" }
  ];
  function tierFor(total) {
    var n = Number(total), found = null;
    if (!isFinite(n)) return null;
    n = Math.round(n * 100) / 100;   // the same cents shown on the confirmation total
    TIER_TIMES.forEach(function (t) { if (n >= t.min) found = t; });
    return found;
  }

  var tierScript = document.currentScript;
  var tierArtUrl = "/order-tier-plants.js?v=ot1231";
  try { if (tierScript && tierScript.src) tierArtUrl = new URL("order-tier-plants.js?v=ot1231", tierScript.src).href; } catch (e) {}
  var tierData = null, tierLoading = null, regularBloom = null, tierRun = null;
  var playedOrders = [];

  function loadTierArt() {
    if (tierData) return Promise.resolve(tierData);
    if (tierLoading) return tierLoading;
    tierLoading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = tierArtUrl; s.async = true;
      s.onload = function () {
        var d = window.IENNOrderTierArt;
        if (!d || !d.art || !d.plants) { tierLoading = null; s.remove(); reject(new Error("Tier art unavailable")); return; }
        Object.assign(ART, d.art);
        tierData = d; resolve(d);
      };
      s.onerror = function () { tierLoading = null; s.remove(); reject(new Error("Tier art unavailable")); };
      document.head.appendChild(s);
    });
    return tierLoading;
  }

  function confirmElements() {
    return { overlay: document.getElementById("confirm-overlay"), modal: document.getElementById("confirm"),
      slot: document.querySelector("#confirm .ty-poppy"), lab: document.querySelector("#confirm .ty-bloom-label") };
  }
  function stopTier() {
    if (!tierRun) return;
    tierRun.stopped = true;
    tierRun.timers.forEach(clearTimeout);
    if (tierRun.raf) cancelAnimationFrame(tierRun.raf);
    if (tierRun.unlisten) tierRun.unlisten();
    tierRun = null;
  }
  function restoreRegularBloom() {
    var hadTier = !!tierRun;
    stopTier();
    var e = confirmElements();
    if (!e.slot || !regularBloom) return;
    if (!hadTier && !e.slot.classList.contains("ty-tier-slot")) return;
    e.slot.innerHTML = regularBloom.html;
    e.slot.setAttribute("data-bloom", regularBloom.key);
    e.slot.className = regularBloom.cls;
    e.slot.removeAttribute("style");
    if (e.lab) { e.lab.className = "ty-bloom-label"; e.lab.textContent = regularBloom.label; }
    e.modal.classList.remove("ty-tier-mode", "ty-text-wait");
    e.overlay.classList.remove("ty-tier-mode");
  }

  function scaledTier(svg, w, h) {
    return svg.replace("<svg ", '<svg width="' + (w * 3) + '" height="' + (h * 3) + '" ');
  }

  function playTier(detail) {
    var e = confirmElements();
    if (!e.slot || !e.modal || !e.lab || !regularBloom) return;
    restoreRegularBloom();
    var tier = tierFor(detail.total);
    if (!tier) return;
    var id = detail.orderId ? String(detail.orderId) : "";
    if (id && !detail.preview) {
      if (playedOrders.indexOf(id) !== -1) return;
      playedOrders.push(id);
    }
    var run = { timers: [], raf: 0, stopped: false, start: performance.now(), unlisten: null };
    tierRun = run;
    function later(fn, at) {
      var wait = Math.max(0, at - (performance.now() - run.start));
      run.timers.push(setTimeout(function () { if (!run.stopped && tierRun === run) fn(); }, wait));
    }
    e.modal.classList.add("ty-tier-mode");
    e.overlay.classList.add("ty-tier-mode");
    var textShown = reduced(), startArt = null;
    if (!textShown) {
      e.modal.classList.add("ty-text-wait");
      later(function () {
        e.modal.classList.remove("ty-text-wait");
        textShown = true;
        /* Let the confirmation text show before building the decorative frames. */
        later(function () { if (startArt) { var go = startArt; startArt = null; go(); } }, performance.now() - run.start + 1);
      }, 30);
    }
    e.slot.setAttribute("aria-hidden", "true");
    e.slot.classList.add("ty-tier-slot");
    e.slot.innerHTML = "";
    e.slot.setAttribute("data-bloom", "tier-" + tier.key);
    e.lab.className = "ty-bloom-label ty-tier-label";
    e.lab.innerHTML = "";

    function render(d) {
      if (run.stopped || tierRun !== run) return;
      var P = d.plants[tier.key];
      var art = document.createElement("div");
      art.className = "ty-tier-art"; art.setAttribute("aria-hidden", "true");
      art.style.width = (P.width * 3) + "px"; art.style.height = (P.height * 3) + "px";
      e.slot.style.height = (P.height * 3) + "px";
      var last = P.stages.length - 1;
      var bot = document.createElement("span"), common = document.createElement("span");
      bot.className = "ty-tier-bot"; bot.textContent = P.botanical;
      common.className = "ty-tier-common"; common.textContent = P.common;
      e.lab.appendChild(bot); e.lab.appendChild(common);

      var frames = [], visitor = null, current = -1;
      function addFrame(i, animate) {
        var f = document.createElement("div");
        f.className = "ty-tier-frame";
        f.setAttribute("data-stage", P.stages[i]);
        f.innerHTML = scaledTier(ART[P.stages[i]], P.width, P.height);
        if (!animate) f.classList.add("is-instant", "is-on");
        art.insertBefore(f, visitor || null);
        frames[i] = f;
        return f;
      }
      function finalNow() {
        run.timers.forEach(clearTimeout); run.timers = [];
        if (run.raf) cancelAnimationFrame(run.raf);
        run.raf = 0; visitor = null; frames = [];
        art.innerHTML = ""; e.modal.classList.remove("ty-text-wait");
        addFrame(last, false);
        e.lab.classList.add("is-instant", "is-on");
      }
      e.slot.appendChild(art);
      if (reduced()) { finalNow(); return; }

      P.stages.forEach(function (_, i) { addFrame(i, true); });
      function showStage(i) {
        if (i === current) return;
        var prev = current; current = i;
        frames.forEach(function (f, j) {
          if (j !== i && j !== prev) { f.classList.remove("is-on"); }
        });
        if (prev >= 0) {
          frames[prev].style.zIndex = "0";
          frames[prev].classList.add("is-on");
        }
        frames[i].style.zIndex = "1";
        frames[i].classList.add("is-on");
        if (prev >= 0) {
          var old = frames[prev];
          later(function () { if (current !== prev) old.classList.remove("is-on"); }, performance.now() - run.start + 180);
        }
        if (i === last) e.lab.classList.add("is-on");
      }

      var elapsed = performance.now() - run.start, reached = -1;
      tier.times.forEach(function (t, i) { if (t <= elapsed) reached = i; });
      if (reached >= 0) showStage(reached);
      tier.times.forEach(function (t, i) { if (i > reached) later(function () { showStage(i); }, t); });

      if (tier.key === "oak" && elapsed < 8650) {
        later(function () {
          visitor = document.createElement("div");
          visitor.className = "ty-tier-visitor";
          visitor.setAttribute("aria-hidden", "true");
          visitor.style.width = "57px"; visitor.style.height = "45px";
          visitor.innerHTML = ["sisterOpen", "sisterMid", "sisterShut"].map(function (k) {
            return scaledTier(ART[k], 19, 15).replace("<svg ", '<svg data-k="' + k + '" ');
          }).join("");
          art.appendChild(visitor);
          var wings = visitor.querySelectorAll("svg");
          function draw() {
            if (run.stopped || tierRun !== run || !visitor) return;
            var t = performance.now() - run.start;
            if (t >= 8650) { visitor.remove(); visitor = null; run.raf = 0; return; }
            t = Math.max(6650, t);
            var a = SISTER_PATH[0], b = SISTER_PATH[SISTER_PATH.length - 1];
            for (var i = 0; i < SISTER_PATH.length - 1; i++) {
              if (t >= SISTER_PATH[i].t && t <= SISTER_PATH[i + 1].t) { a = SISTER_PATH[i]; b = SISTER_PATH[i + 1]; break; }
            }
            var u = (t - a.t) / (b.t - a.t);
            var x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
            if (t > 8150) {
              /* On narrow phones, leave upward without covering the close button. */
              var close = document.getElementById("confirm-close");
              if (close) {
                var ar = art.getBoundingClientRect(), cr = close.getBoundingClientRect();
                var limit = (cr.left - 4 - 57 - ar.left) / 3;
                if (ar.top + y * 3 < cr.bottom + 2 && x > limit) x = Math.max(46, limit);
              }
            }
            visitor.style.left = (x * 3) + "px"; visitor.style.top = (y * 3) + "px";
            var f = u < 0.5 ? a.f : b.f;
            for (var j = 0; j < wings.length; j++) wings[j].classList.toggle("is-on", wings[j].getAttribute("data-k") === f);
            visitor.classList.add("is-on");
            run.raf = requestAnimationFrame(draw);
          }
          draw();
        }, 6650);
        later(function () {
          if (visitor) { visitor.remove(); visitor = null; }
          if (run.raf) cancelAnimationFrame(run.raf);
          run.raf = 0;
        }, 8650);
      }
      if (window.matchMedia) {
        var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        var change = function () { if (mq.matches && !run.stopped && tierRun === run) finalNow(); };
        if (mq.addEventListener) {
          mq.addEventListener("change", change);
          run.unlisten = function () { mq.removeEventListener("change", change); };
        }
      }
    }
    function ready(d) {
      if (run.stopped || tierRun !== run) return;
      if (textShown || reduced()) render(d);
      else {
        var P = d.plants[tier.key];
        e.slot.style.height = (P.height * 3) + "px";
        startArt = function () { render(d); };
      }
    }
    if (tierData) ready(tierData);
    else loadTierArt().then(ready, function () { if (!run.stopped && tierRun === run) restoreRegularBloom(); });
  }

  function initOrderTiers() {
    var e = confirmElements();
    if (!e.slot || !e.lab) return;
    regularBloom = { html: e.slot.innerHTML, key: e.slot.getAttribute("data-bloom") || "poppy", cls: e.slot.className, label: e.lab.textContent };
    document.addEventListener("ienn:order-confirmed", function (ev) { playTier(ev.detail || {}); });
    document.addEventListener("ienn:order-restored", restoreRegularBloom);
    document.addEventListener("ienn:order-closed", function () {
      /* Keep the final plant out of the next opening; cancel anything still running. */
      restoreRegularBloom();
    });
    document.addEventListener("ienn:order-prepare", function () { loadTierArt().catch(function () {}); });
    function preload() {
      setTimeout(function () { loadTierArt().catch(function () {}); }, 1500);
    }
    if (document.readyState === "complete") preload();
    else window.addEventListener("load", preload, { once: true });
  }

  /* ---------------- 2b. pixel sprout ---------------- */
  function sproutEl(cls) { var s = document.createElement("span"); s.className = cls; s.setAttribute("aria-hidden", "true"); s.innerHTML = ART.sprout; var v = s.firstChild; if (v && !reduced()) v.setAttribute("class", "px-sprout-anim"); return s; }
  function addSprout() {
    var list = document.getElementById("plant-list"); if (!list) return;
    list.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest("button.add") : null;
      // capture phase: runs BEFORE shop.js's own click handler, so btn.disabled is the pre-click state.
      // (shop.js disables the button synchronously when the add reaches the stock cap, which used to hide the sprout.)
      if (!btn || btn.disabled) return;
      var row = btn.parentNode, msg = row && row.parentNode ? row.parentNode.querySelector(".incart") : null;
      setTimeout(function () {
        if (!msg || !/^\u2713 Added/.test(msg.textContent || "")) return;   // only after a real add (not "choose a size" / capped)
        if (btn.dataset.sprout === "1") return;
        var w = btn.getBoundingClientRect().width; btn.style.minWidth = w + "px";   // no layout shift while label changes
        var orig = btn.textContent; btn.dataset.sprout = "1"; btn.classList.add("is-added"); btn.textContent = "Added";
        var sp = sproutEl("add-sprout"); btn.appendChild(sp);
        // shop.js repaints the button in place after a background stock refresh (showInfo), which would wipe
        // "Added" + sprout early. While the hold is running, put them back; shop.js's disabled state is left alone.
        var guard = null;
        if ("MutationObserver" in window) {
          guard = new MutationObserver(function () {
            if (btn.dataset.sprout !== "1" || !btn.isConnected) return;
            if (btn.textContent !== "Added") btn.textContent = "Added";
            if (!btn.contains(sp)) btn.appendChild(sp);
            if (!btn.classList.contains("is-added")) btn.classList.add("is-added");
          });
          guard.observe(btn, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] });
        }
        setTimeout(function () { if (btn.isConnected) { btn.textContent = btn.disabled ? "In your tray" : btn.classList.contains("add-request") ? "Add request to tray" : (orig === "In your tray" ? "Add to tray" : orig); /* capped add settles into disabled "In your tray"; PR 99: keep the request label if a request chip is selected */ btn.classList.remove("is-added"); if (sp.parentNode) sp.parentNode.removeChild(sp); btn.style.minWidth = ""; } delete btn.dataset.sprout; if (guard) guard.disconnect(); }, 1500);
      }, 0);
    }, true);   // capture
  }
  function notifySprout() {
    if (!("MutationObserver" in window)) return;
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        var t = m.target.nodeType === 1 ? m.target : m.target.parentNode; var msg = t && t.closest ? t.closest(".notify-msg") : null;
        if (!msg || !msg.classList.contains("ok") || msg.querySelector(".notify-sprout")) return;
        if (!/Preview only|on the list/i.test(msg.textContent || "")) return;
        msg.insertBefore(sproutEl("notify-sprout"), msg.firstChild);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"] });
  }

  function start() {
    css();
    if (isIndex()) bench();
    if (isOrder()) { blooms(); initOrderTiers(); addSprout(); notifySprout(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})(this);
