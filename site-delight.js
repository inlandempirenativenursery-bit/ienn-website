/* IENN "fun & delight" preview (draft, not live):
   1. index.html  "Fresh on the bench" slim card below the header/hero, stock-aware from the live inventory feed (GET ?view=inventory only).
   2. order.html  rotating pixel thank-you blooms (California Poppy, White Sage, California Buckwheat, Penstemon) + tiny pixel sprout on
      "Add to tray" and beside the "Notify me" confirmation. notify-me.js is not modified (preview-host disablement + payload unchanged).
   3. order.html + index.html  1-tap thumb trait filters (Pollinators, Fragrant, Full sun, Low water), multi-select AND, combined with the plant-type tabs.
   Traits come only from data/plant-basics.js (iennBasics: sun, water, wild tags, desc + approved care copy). Nothing invented. */
(function (root) {
  "use strict";
  var ART = {"whiteSage": "<svg class=\"px-bloom\" aria-hidden=\"true\" focusable=\"false\" width=\"96\" height=\"112\" viewBox=\"0 0 12 14\" shape-rendering=\"crispEdges\"><rect x=\"5\" y=\"0\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"1\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"1\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"7\" y=\"1\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"2\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"2\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"6\" y=\"2\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"3\" y=\"3\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"3\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"6\" y=\"3\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"7\" y=\"3\" width=\"1\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"8\" y=\"3\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"3\" y=\"4\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"4\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"6\" y=\"4\" width=\"1\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"7\" y=\"4\" width=\"2\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"5\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#d8d0e6\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"2\" y=\"7\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"7\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"1\" y=\"8\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"8\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"3\" y=\"8\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"7\" y=\"8\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"9\" y=\"8\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"10\" y=\"8\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"9\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"3\" y=\"9\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"4\" y=\"9\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"9\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"7\" y=\"9\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"8\" y=\"9\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"0\" y=\"10\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"3\" y=\"10\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"10\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"10\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"10\" y=\"10\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"1\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"11\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"3\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"11\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"9\" y=\"11\" width=\"1\" height=\"1\" fill=\"#8fa08c\"/><rect x=\"10\" y=\"11\" width=\"1\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"2\" y=\"12\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"12\" width=\"2\" height=\"1\" fill=\"#6f8269\"/><rect x=\"8\" y=\"12\" width=\"2\" height=\"1\" fill=\"#b9c4b4\"/><rect x=\"5\" y=\"13\" width=\"2\" height=\"1\" fill=\"#6f8269\"/></svg>", "buckwheat": "<svg class=\"px-bloom\" aria-hidden=\"true\" focusable=\"false\" width=\"96\" height=\"112\" viewBox=\"0 0 12 14\" shape-rendering=\"crispEdges\"><rect x=\"2\" y=\"0\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"0\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"1\" y=\"1\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"2\" y=\"1\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"3\" y=\"1\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"7\" y=\"1\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"9\" y=\"1\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"10\" y=\"1\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"1\" y=\"2\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#b5777f\"/><rect x=\"4\" y=\"2\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"7\" y=\"2\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"2\" width=\"1\" height=\"1\" fill=\"#b5777f\"/><rect x=\"9\" y=\"2\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"2\" y=\"3\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"3\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"3\" y=\"4\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"4\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"8\" y=\"4\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"5\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"6\" y=\"5\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"2\" y=\"7\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"8\" y=\"7\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"1\" y=\"8\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"2\" y=\"8\" width=\"1\" height=\"1\" fill=\"#5b6639\"/><rect x=\"3\" y=\"8\" width=\"1\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"8\" y=\"8\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"9\" y=\"8\" width=\"1\" height=\"1\" fill=\"#f4efe3\"/><rect x=\"10\" y=\"8\" width=\"1\" height=\"1\" fill=\"#c98f96\"/><rect x=\"2\" y=\"9\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"9\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"8\" y=\"9\" width=\"2\" height=\"1\" fill=\"#c98f96\"/><rect x=\"5\" y=\"10\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"2\" y=\"11\" width=\"3\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"11\" width=\"1\" height=\"1\" fill=\"#5b6639\"/><rect x=\"6\" y=\"11\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"12\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/><rect x=\"5\" y=\"13\" width=\"2\" height=\"1\" fill=\"#6f7a4a\"/></svg>", "penstemon": "<svg class=\"px-bloom\" aria-hidden=\"true\" focusable=\"false\" width=\"96\" height=\"128\" viewBox=\"0 0 12 16\" shape-rendering=\"crispEdges\"><rect x=\"5\" y=\"0\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"1\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"6\" y=\"1\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"4\" y=\"2\" width=\"1\" height=\"1\" fill=\"#c3a3cf\"/><rect x=\"5\" y=\"2\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"7\" y=\"2\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"3\" width=\"4\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"7\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"4\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"7\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"5\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"5\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"6\" width=\"1\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"8\" y=\"6\" width=\"1\" height=\"1\" fill=\"#c3a3cf\"/><rect x=\"9\" y=\"6\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"7\" width=\"4\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"2\" y=\"8\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"8\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"1\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"2\" y=\"9\" width=\"1\" height=\"1\" fill=\"#c3a3cf\"/><rect x=\"3\" y=\"9\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"9\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"1\" y=\"10\" width=\"4\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"10\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"2\" y=\"11\" width=\"2\" height=\"1\" fill=\"#a98bbd\"/><rect x=\"5\" y=\"11\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"2\" y=\"12\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"12\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"12\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"13\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"13\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"13\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"13\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"13\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"9\" y=\"13\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"10\" y=\"13\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"14\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"14\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"8\" y=\"14\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"15\" width=\"2\" height=\"1\" fill=\"#5f7556\"/></svg>", "sprout": "<svg class=\"px-sprout\" aria-hidden=\"true\" focusable=\"false\" width=\"88\" height=\"80\" viewBox=\"0 0 11 10\" shape-rendering=\"crispEdges\"><rect x=\"1\" y=\"1\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"8\" y=\"1\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"0\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"2\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"8\" y=\"2\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"10\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"6\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"9\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"4\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"3\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"4\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"9\" y=\"4\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"5\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"9\" width=\"4\" height=\"1\" fill=\"#5f7556\"/></svg>"};
  var BLOOMS = [
    { key: "poppy", label: "California Poppy" },
    { key: "whiteSage", label: "White Sage", svg: ART.whiteSage },
    { key: "buckwheat", label: "California Buckwheat", svg: ART.buckwheat },
    { key: "penstemon", label: "Penstemon", svg: ART.penstemon }
  ];
  var BLOOM_KEY = "ienn-ty-bloom-v1";
  var BENCH = [
    { slug: "southern-bush-monkeyflower", feed: ["sticky-monkeyflower", "southern-bush-monkeyflower"], name: "Southern Bush Monkeyflower", desc: "Warm-toned blooms, winter-active." },
    { slug: "white-sage", feed: ["white-sage"], name: "White Sage", desc: "Silvery, aromatic Inland Empire staple." }
  ];
  var TRAITS = [["pollinators", "Pollinators"], ["fragrant", "Fragrant"], ["fullsun", "Full sun"], ["lowwater", "Low water"]];
  var EMPTY_COPY = "No plants match all selected traits\u2014tap a filter to broaden.";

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

  /* ---------- traits ---------- */
  function traitsFor(basics) {
    var out = []; if (!basics) return out;
    var wild = Array.isArray(basics.wild) ? basics.wild : [];
    var text = [basics.desc, basics.careIntro].concat(Array.isArray(basics.careBullets) ? basics.careBullets : []).filter(Boolean).join(" ");
    if (wild.indexOf("pollinators") >= 0 || wild.indexOf("butterflies") >= 0 || wild.indexOf("hummingbirds") >= 0) out.push("pollinators");
    if (wild.indexOf("fragrant") >= 0 || /fragr|aromatic|\bscent/i.test(text)) out.push("fragrant");
    if (Array.isArray(basics.sun) && basics.sun.indexOf("full") >= 0) out.push("fullsun");
    var w = basics.water, low = (typeof w === "number" && w === 1) || /low[- ]water/i.test(text);
    if (low) out.push("lowwater");
    return out;
  }
  function matchesAll(traits, selected) { return (selected || []).every(function (t) { return (traits || []).indexOf(t) >= 0; }); }
  function countLine(n) { return "Showing " + n + (n === 1 ? " plant" : " plants"); }

  var api = { ART: ART, BLOOMS: BLOOMS, BENCH: BENCH, TRAITS: TRAITS, EMPTY_COPY: EMPTY_COPY, benchInStock: benchInStock, benchVisible: benchVisible,
    bloomPick: bloomPick, bloomParam: bloomParam, traitsFor: traitsFor, matchesAll: matchesAll, countLine: countLine, slug: slug };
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
      /* sprout */
      ".card .add{position:relative}",
      ".add-sprout{position:absolute;right:5px;top:50%;width:18px;height:18px;margin-top:-9px;pointer-events:none;image-rendering:pixelated;filter:drop-shadow(0 0 .5px #2c3b2c) drop-shadow(0 0 .5px #2c3b2c)}",
      ".add-sprout svg{display:block;width:18px;height:18px;image-rendering:pixelated}",
      ".card .add.is-added{background:#dfe8da;color:#3f5143;box-shadow:inset 0 1px 0 rgba(255,255,255,.5), 0 3px 0 #b9c7b3}",
      "@media (prefers-reduced-motion:no-preference){.px-sprout-anim{animation:px-sprout 480ms ease-out both;transform-origin:50% 100%}}",
      "@keyframes px-sprout{0%{opacity:0;transform:translateY(5px) scaleY(.35)}100%{opacity:1;transform:none}}",
      ".notify-msg .notify-sprout{display:inline-block;vertical-align:-2px;margin-right:5px;width:14px;height:14px}",
      ".notify-msg .notify-sprout svg{display:block;width:14px;height:14px;image-rendering:pixelated}",
      /* trait filters */
      ".trait-filters{display:flex;flex-wrap:nowrap;gap:.5rem;overflow-x:auto;padding:.15rem .1rem .35rem;margin:.1rem 0 .15rem;scrollbar-width:none;-webkit-overflow-scrolling:touch}",
      ".trait-filters::-webkit-scrollbar{display:none}",
      ".trait-pill{flex:0 0 auto;min-height:44px;padding:0 1rem;border-radius:999px;border:1px solid #9aaa92;background:#f8f6f3;color:#3f5143;font-family:Montserrat,system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;font-size:.9rem;font-weight:600;cursor:pointer;white-space:nowrap;transition:background-color 150ms ease,color 150ms ease,border-color 150ms ease,transform 150ms ease}",
      ".trait-pill[aria-pressed=\"true\"]{background:#3F5143;border-color:#3F5143;color:#f8f6f3}",
      ".trait-pill:active{transform:scale(0.98)}",
      ".trait-pill:focus-visible{outline:3px solid #4a5a4a;outline-offset:2px}",
      ".trait-count{margin:.1rem 1rem .45rem;font-size:.82rem;color:#5b6659;min-height:1.1em}",
      ".trait-count[hidden],.trait-empty[hidden]{display:none}",
      ".trait-empty{margin:.5rem 1rem 1rem;padding:.9rem 1rem;background:#f8f6f3;border:1px solid #d9e2d4;border-radius:10px;color:#4a5a4a;font-size:.92rem;text-align:center}",
      "#plant-list .card.trait-hide{display:none!important}",
      "@media (prefers-reduced-motion:reduce){.trait-pill{transition:none}.trait-pill:active{transform:none}.px-sprout-anim{animation:none}}"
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

  /* ---------------- 3. trait filters (order.html + index.html) ---------------- */
  var selected = [];
  function cardTraits(card) {
    if (card._traits) return card._traits;
    var p = null, all = (window.iennSearchPlants ? window.iennSearchPlants() : []);
    all.forEach(function (x) { if (x.id === card.dataset.id) p = x; });
    var b = p && typeof iennBasics === "function" ? iennBasics(p.botanical) : null;
    card._traits = traitsFor(b); return card._traits;
  }
  function renderAllCards() {
    var list = document.getElementById("plant-list"); if (!list || !list.querySelector(".grid-more")) return;
    var all = window.iennSearchPlants ? window.iennSearchPlants() : [];
    if (all.length && window.iennCardFor) window.iennCardFor(all[all.length - 1].id);   // renders remaining progressive batches
  }
  function applyTraits() {
    var list = document.getElementById("plant-list"); if (!list) return;
    if (selected.length) renderAllCards();
    var type = list.getAttribute("data-type") || "all", n = 0;
    list.querySelectorAll(".card[data-id]").forEach(function (c) {
      if (c.classList.contains("is-pending")) return;
      var ok = matchesAll(cardTraits(c), selected);
      c.classList.toggle("trait-hide", !ok);
      if (ok && (type === "all" || c.dataset.group === type)) n++;
    });
    var line = document.getElementById("trait-count"), empty = document.getElementById("trait-empty");
    if (!line) return;
    if (!selected.length) { line.hidden = true; empty.hidden = true; line.textContent = ""; return; }
    line.hidden = false;
    line.textContent = n > 0 ? countLine(n) : "";
    empty.hidden = n > 0;
  }
  function filters() {
    var list = document.getElementById("plant-list"); if (!list) return;
    if (document.getElementById("trait-filters")) { applyTraits(); return; }
    var bar = document.createElement("div"); bar.id = "trait-filters"; bar.className = "trait-filters"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Filter by plant traits");
    TRAITS.forEach(function (t) {
      var b = document.createElement("button"); b.type = "button"; b.className = "trait-pill"; b.dataset.trait = t[0]; b.setAttribute("aria-pressed", "false"); b.textContent = t[1];
      b.addEventListener("click", function () {
        var i = selected.indexOf(t[0]); if (i >= 0) selected.splice(i, 1); else selected.push(t[0]);
        b.setAttribute("aria-pressed", i >= 0 ? "false" : "true"); applyTraits();
      });
      bar.appendChild(b);
    });
    var line = document.createElement("p"); line.id = "trait-count"; line.className = "trait-count"; line.setAttribute("role", "status"); line.setAttribute("aria-live", "polite"); line.hidden = true;
    var empty = document.createElement("p"); empty.id = "trait-empty"; empty.className = "trait-empty"; empty.textContent = EMPTY_COPY; empty.hidden = true;
    list.parentNode.insertBefore(bar, list); list.parentNode.insertBefore(line, list); list.parentNode.insertBefore(empty, list);
    document.addEventListener("ienn-grid-rendered", function () { setTimeout(applyTraits, 0); });
    if ("MutationObserver" in window) new MutationObserver(function () { if (selected.length) applyTraits(); }).observe(list, { attributes: true, attributeFilter: ["data-type"] });
    var tabs = document.querySelector(".type-tabs"); if (tabs) tabs.addEventListener("click", function () { setTimeout(applyTraits, 0); });
    /* index.html renders its grid (and type tabs) after this runs, and buildTypes() inserts .type-tabs right before the list,
       which would land the tabs between the filter row and the grid. Keep the order type tabs -> trait filters -> count -> grid. */
    function orderRows() {
      var tabs = list.parentNode.querySelector(":scope > .type-tabs"); if (!tabs) return;
      if (tabs.compareDocumentPosition(bar) & 2) list.parentNode.insertBefore(tabs, bar);   // tabs after the filter row -> move tabs before it
    }
    orderRows();
    if ("MutationObserver" in window) new MutationObserver(orderRows).observe(list.parentNode, { childList: true });
    applyTraits();
  }

  function start() {
    css();
    if (isIndex()) bench();
    if (isIndex() || isOrder()) filters();
    if (isOrder()) { blooms(); addSprout(); notifySprout(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})(this);
