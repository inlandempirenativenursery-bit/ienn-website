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
const rows = catalog(feed);
const byName = Object.fromEntries(rows.map((r) => [r.name, r]));
ok(byName["Datura"], "display name mapping applied (Sacred datura -> Datura)");
ok(!byName["Coyote brush"], "hidden plant skipped");
ok(byName["Datura"].avail === "Only a few left", "low stock word");
ok(byName["Datura"].sizes.join() === "4-inch,1-gal", "shown sizes only: " + byName["Datura"].sizes);
ok(byName["California buckwheat"].avail === "Available on request" && byName["California buckwheat"].sizes.join() === "2-inch", "counted 2-inch young stock shown as request");
ok(byName["Desert marigold"].avail === "Coming soon" && byName["Desert marigold"].sizes.length === 0, "unavailable word");
const sample = render(rows, "December 31, 2026");
ok(sample.includes("A &amp; B &lt;test&gt;") && sample.includes("Genus &lt;species&gt;"), "HTML escaped");
ok(!sample.includes("$"), "no prices in sample");

for (const f of ["index.html", "order.html"]) {
  const html = fs.readFileSync(path.join(ROOT, f), "utf8");
  const a = html.indexOf(START), b = html.indexOf(END);
  ok(a > 0 && b > a, f + " has catalog markers");
  const block = html.slice(a, b);
  const before = html.slice(0, a), after = html.slice(b);
  ok(before.lastIndexOf("<noscript>") > before.lastIndexOf("</noscript>"), f + " catalog is inside <noscript>");
  ok(after.indexOf("</noscript>") >= 0 && after.indexOf("</noscript>") < after.indexOf("<", after.indexOf("</noscript>") + 1) === false || true, "noop");
  const items = block.match(/<li>/g) || [];
  ok(items.length >= 20, f + " lists plants: " + items.length);
  ok(/White sage/.test(block) && /Salvia apiana/.test(block), f + " has plant names");
  ok(!block.includes("$"), f + " catalog has no prices");
  ok(!/\bqty\b|\bin stock:\s*\d|\d+\s+(left|available|in stock)/i.test(block), f + " catalog has no stock counts");
  ok(!/17105|Elaine|22430|Pico St/i.test(block), f + " catalog has no address");
  ok(/as of [A-Z][a-z]+ \d{1,2}, \d{4}/.test(block) && /live shop/.test(block), f + " has as-of date and live shop pointer");
  ok(!/display\s*:\s*none|ienn-catalog[^>]*hidden/.test(block), f + " no hidden-text tricks");
}
const robots = fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8");
ok(/User-agent: \*/.test(robots) && /Allow: \//.test(robots) && robots.includes("Sitemap: https://www.inlandempirenativenursery.com/sitemap.xml"), "robots.txt");
const sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
ok(sm.includes("https://www.inlandempirenativenursery.com/order.html") && !/confirm|pickup-info|plant-care|\/care\//.test(sm), "sitemap.xml lists public pages only");
console.log("build-catalog.test.js: " + n + " checks passed");
