/* Agent-readable catalog (step 1): the generated block lists the shop's plants, with no prices, stock counts or addresses,
   sits inside <noscript>, and robots.txt / sitemap.xml exist. Run: node tests/build-catalog.test.js */
"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const ROOT = path.resolve(__dirname, "..");
const { catalog, render, START, END } = require(path.join(ROOT, "tools/build-catalog.js"));
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }

const feed = { countDate: "2026-12-04", plants: [
  { name: "Sacred datura", botanical: "Datura wrightii", image: "x", sizes: [{ key: '2"', qty: 0, canRequest: false }, { key: '4"', qty: 2, canRequest: true, lowStock: true }, { key: "Tree pot", qty: null }, { key: "1 gal", qty: 0, canRequest: true }] },
  { name: "Coyote brush", botanical: "Baccharis pilularis", sizes: [{ key: "1 gal", qty: 3 }] },
  { name: "California buckwheat", botanical: "Eriogonum fasciculatum", image: "x", sizes: [{ key: '2"', qty: 0, canRequest: true }, { key: "1 gal", qty: 0, canRequest: false }] },
  { name: "Desert marigold", botanical: "Baileya multiradiata", image: "x", sizes: [{ key: "1 gal", qty: 0, canRequest: false }] },
  { name: "A & B <test>", botanical: "Genus <species>", image: "x", sizes: [{ key: "1 gal", qty: 9 }] },
] };
feed.plants.push({ name: "Narrowleaf milkweed", botanical: "Asclepias fascicularis", image: "x", sizes: [
  { key: '2"', qty: 0, canRequest: false }, { key: '4"', qty: 25, canRequest: false, lowStock: false },
  { key: "Tree pot", qty: null }, { key: "1 gal", qty: 0, canRequest: true }] });
feed.plants.push({ name: "Size escape", botanical: "X", image: "x", sizes: [{ key: "other", size: "<b>&</b>", qty: 8, lowStock: false }] });
const rows = catalog(feed);
const byName = Object.fromEntries(rows.map((r) => [r.name, r]));
ok(byName["Datura"], "display name mapping applied (Sacred datura -> Datura)");
ok(!byName["Coyote brush"], "hidden plant skipped");
ok(byName["Datura"].availability.join() === "Only a few left,Available on request", "low stock and request words per size");
ok(byName["Datura"].sizes.join() === "4-inch,1-gal", "shown sizes only: " + byName["Datura"].sizes);
ok(byName["California buckwheat"].availability.join() === "Available on request" && byName["California buckwheat"].sizes.join() === "2-inch", "counted 2-inch young stock shown as request");
ok(byName["Desert marigold"].avail === "Coming soon" && byName["Desert marigold"].sizes.length === 0, "unavailable word");
const sample = render(rows, "December 31, 2026");
ok(sample.includes("A &amp; B &lt;test&gt;") && sample.includes("Genus &lt;species&gt;"), "HTML escaped");
ok(!sample.includes("$"), "no prices in sample");
ok(sample.includes("<li>Narrowleaf milkweed — <i>Asclepias fascicularis</i> — 4-inch: In stock; 1-gal: Available on request</li>"), "each size has its own availability (milkweed)");
ok(sample.includes("<li>Datura — <i>Datura wrightii</i> — 4-inch: Only a few left; 1-gal: Available on request</li>"), "low stock rendered per size");
ok(sample.includes("<li>Desert marigold — <i>Baileya multiradiata</i> — Coming soon</li>"), "no shown sizes rendered as Coming soon");
ok(sample.includes("&lt;b&gt;&amp;&lt;/b&gt;: In stock"), "size name escaped");
const unknown = render(catalog({ countDate: null, plants: [{ name: "Unknown", botanical: "U", sizes: [{ key: "1 gal", qty: null }] }] }), "December 31, 2026");
ok(unknown.includes("1-gal: We'll confirm availability"), "no baseline: confirm availability");

for (const f of ["index.html", "order.html"]) {
  const html = fs.readFileSync(path.join(ROOT, f), "utf8");
  const a = html.indexOf(START), b = html.indexOf(END);
  ok(a > 0 && b > a, f + " has catalog markers");
  const block = html.slice(a, b);
  const before = html.slice(0, a), after = html.slice(b);
  ok(before.lastIndexOf("<noscript>") > before.lastIndexOf("</noscript>"), f + " catalog is inside <noscript>");
  const items = block.match(/<li>/g) || [];
  ok(items.length >= 20, f + " lists plants: " + items.length);
  ok(/White sage/.test(block) && /Salvia apiana/.test(block), f + " has plant names");
  ok(!block.includes("$"), f + " catalog has no prices");
  ok(!/\bqty\b|\bin stock:\s*\d|\d+\s+(left|available|in stock)/i.test(block), f + " catalog has no stock counts");
  ok(!/17105|Elaine|22430|Pico St/i.test(block), f + " catalog has no address");
  ok(!/Sizes: /.test(block), f + " uses per-size availability");
  for (const line of block.match(/<li>.*<\/li>/g) || []) {
    const last = line.replace(/<\/li>$/, "").split(" — ").pop();
    ok(last === "Coming soon" || last.split("; ").every((x) => /^.+: (In stock|Only a few left|Available on request|We'll confirm availability)$/.test(x)), f + " per-size line: " + line);
  }
  ok(/as of [A-Z][a-z]+ \d{1,2}, \d{4}/.test(block) && /live shop/.test(block), f + " has as-of date and live shop pointer");
  ok(!/display\s*:\s*none|ienn-catalog[^>]*hidden/.test(block), f + " no hidden-text tricks");
}
const robots = fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8");
ok(/User-agent: \*/.test(robots) && /Allow: \//.test(robots) && robots.includes("Sitemap: https://www.inlandempirenativenursery.com/sitemap.xml"), "robots.txt");
const sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
ok(sm.includes("https://www.inlandempirenativenursery.com/order.html") && !/confirm|pickup-info|plant-care|\/care\//.test(sm), "sitemap.xml lists public pages only");
console.log("build-catalog.test.js: " + n + " checks passed");
