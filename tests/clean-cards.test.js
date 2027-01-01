/* Cleaner shop cards (Dec 31, 2026, Eric):
   - young-stock "Available on request" sizes (qty 0 + canRequest) are not shown or addable; only retail-ready sizes (qty > 0)
   - two-tier sort: plants with a retail-ready size first, then nothing-buyable plants; feed order within each tier
   - Notify me only for the 1-gallon
   Run: node tests/clean-cards.test.js */
"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); };
const shop = read("shop.js");

// ---- on-request sizes hidden ----
ok(/function shownSize\(z\) \{ return inStock\(z\); \}/.test(shop), "card front shows retail-ready sizes only");
ok(/function keepSize\(z\) \{ return inStock\(z\); \}/.test(shop), "tray keeps retail-ready sizes only");
ok(shop.includes("if (!(p && z && canAdd(z) && keepSize(z))) return null;"), "tray lines drop on-request sizes");
ok(shop.includes("if (!p || !z || !keepSize(z)) { delete cart[k]; gone = true; return; }"), "reconcile drops sizes that are not retail-ready");
ok(/\|\| p\.sizes\.find\(inStock\);/.test(shop) && !shop.includes("p.sizes.find(youngReq)"), "prefill links never pick an on-request size");
ok(/function inStock\(z\) \{ return !!z && !askSize\(z\) && \(BASELINE \? z\.qty > 0 : \(z\.qty == null \|\| z\.qty > 0\)\); \}/.test(shop), "retail-ready = qty > 0 with a stock baseline; untracked 2\"/Tree pot excluded");

// ---- two-tier sort ----
ok(shop.includes("s: hasStock(p) ? 0 : 1, f: p.image ? 0 : 1"), "shop sort has two tiers: buyable, then nothing buyable");
ok(!shop.includes("p.sizes.some(youngReq) ? 1 : 2"), "old on-request tier removed");
const cat = read("tools/build-catalog.js");
ok(cat.includes("const shownSize = (z) => inStock(z);"), "catalog lists retail-ready sizes only");
ok(cat.includes("s: hasStock(p) ? 0 : 1, f: p.image ? 0 : 1"), "catalog uses the same two-tier order");
const { catalog } = require(path.join(ROOT, "tools/build-catalog.js"));
const feed = require("/workspace/clean-cards-work/feed2.json");
const rows = catalog(feed);
const firstSoon = rows.findIndex((r) => !r.sizes.length);
ok(firstSoon > 0 && rows.slice(firstSoon).every((r) => !r.sizes.length) && rows.slice(0, firstSoon).every((r) => r.sizes.length), "catalog: every buyable plant before every Coming soon plant");
ok(!rows.some((r) => r.availability.includes("Available on request")), "catalog: no Available on request");
const soon = rows.filter((r) => !r.sizes.length).map((r) => r.name);
ok(soon.includes("California buckwheat") && soon.includes("Chaparral yucca"), "on-request-only plants are Coming soon");

// ---- Notify me only for 1-gal ----
const N = require(path.join(ROOT, "notify-me.js"));
const z = (key, qty, extra, canRequest) => ({ key, qty, extra: extra == null ? 0 : extra, canRequest: canRequest == null ? false : canRequest });
const cases = [
  ["White sage", [z('2"', 0), z('4"', 0), z("Tree pot", null), z("1 gal", 27)], null],
  ["Narrowleaf milkweed", [z('2"', 0), z('4"', 5, 1, true), z("Tree pot", null), z("1 gal", 0, 1, true)], { plant: false, sizes: ["1 gal"] }],
  ["Deergrass", [z('2"', 0), z('4"', 0, 2, true), z("Tree pot", null), z("1 gal", 1, 1, true)], null],
  ["California buckwheat", [z('2"', 0, 1, true), z('4"', 0), z("Tree pot", null), z("1 gal", 0)], { plant: true, sizes: ["1 gal"] }],
  ["Yarrow", [z('2"', 0), z('4"', 0), z("Tree pot", 0), z("1 gal", 0)], { plant: true, sizes: ["1 gal"] }],
  ["4-inch only, no 1-gal row", [z('4"', 3)], { plant: false, sizes: ["1 gal"] }],
];
for (const [name, sizes, want] of cases) assert.deepStrictEqual(N.eligibility({ sizes }, true), want, name), n++;
const src = read("notify-me.js");
ok(src.includes('var chosen = e.plant ? NOTIFY_SIZE : e.sizes.length === 1 ? e.sizes[0] : null;'), "plant-level signup submits the 1-gallon");
ok(!/sizes: \['4"'\]|sizes\.includes\('4"'\)/.test(src), "no 4-inch notify");
for (const f of ["index.html", "order.html"]) {
  ok(read(f).includes('shop.js?v=' + (f === 'order.html' ? 'otp1231' : 'cc1231c')) && read(f).includes('notify-me.js?v=cc1231'), f + " cache tags bumped");
  const html = read(f), blk = html.slice(html.indexOf("<!-- CATALOG:START -->"), html.indexOf("<!-- CATALOG:END -->"));
  ok(!blk.includes("Available on request"), f + " catalog has no Available on request");
}
console.log("clean-cards.test.js: " + n + " checks passed");
