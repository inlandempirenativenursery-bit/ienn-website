#!/usr/bin/env node
/* Agent-readable plant catalog (step 1).
   Fetches the shop's inventory feed (read-only GET) and rewrites the marked region
   <!-- CATALOG:START --> ... <!-- CATALOG:END --> in index.html and order.html with a plain-text
   plant list (common name, botanical name, sizes shown on the card, availability word).
   The region sits inside a <noscript> block, so shoppers with JavaScript see the normal shop
   and readers of the raw HTML (and no-JS browsers) get the list. No prices, no stock counts.
   Usage: node tools/build-catalog.js            (fetch live feed, rewrite both pages)
          node tools/build-catalog.js --feed f.json   (use a saved feed instead)
          node tools/build-catalog.js --check  (exit 1 if the pages differ from what the feed would write)
   Refresh: run it, review the diff, ship through preview -> Eric's OK -> merge. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const FEED = "https://script.google.com/macros/s/AKfycby_sfzJNwCYq1Sf6qwcBb_batYrvGDR3LUlc5YJFs-C-hbd4vAkH7rvBrkDATWrVX3X/exec?view=inventory";
const PAGES = ["index.html", "order.html"];
const START = "<!-- CATALOG:START -->";
const END = "<!-- CATALOG:END -->";
const SHOP = "https://www.inlandempirenativenursery.com/order.html";
const SHORT = { '2"': "2-inch", '4"': "4-inch", "Tree pot": "Tree pot", "1 gal": "1-gal" };

// Same helpers the shop pages load.
const IENNStock = require(path.join(ROOT, "stock-view.js"));
const IENNOrder = require(path.join(ROOT, "feed-order.js"));
const basics = {};
vm.createContext(basics);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data/plant-basics.js"), "utf8"), basics);

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function split(full) { const m = /^(.*?)\s*\((.*)\)\s*$/.exec(full || ""); return m ? [m[1], m[2]] : [String(full || "").trim(), ""]; }

// Mirrors shop.js
const ASK_KEYS = ['2"', "Tree pot"];
function askSize(z) { return !!z && ASK_KEYS.indexOf(z.key) >= 0 && !(Number(z.qty) > 0); }
function canAdd(z) { return IENNStock.available(z) || (!!z && (z.qty > 0 || IENNStock.canReq(z))); }

function dedupeShown(list) {
  const seen = {};
  const stock = (p) => (p.sizes || []).reduce((t, z) => t + (z.qty > 0 ? z.qty : 0), 0);
  list.forEach((p) => {
    const k = String(p.name).toLowerCase(), o = seen[k];
    if (!o || (o.feedName && !p.feedName) || (!!o.feedName === !!p.feedName && stock(p) > stock(o))) seen[k] = p;
  });
  return list.filter((p) => seen[String(p.name).toLowerCase()] === p);
}

function catalog(feed) {
  const raw = Array.isArray(feed.plants) ? feed.plants : [];
  const baseline = IENNStock.hasBaseline(feed, raw);
  const inStock = (z) => !!z && !askSize(z) && (baseline ? z.qty > 0 : (z.qty == null || z.qty > 0));
  const youngReq = (z) => !!z && baseline && IENNStock.youngReq(z);
  const shownSize = (z) => inStock(z) || youngReq(z);
  const hasStock = (p) => p.sizes.some(inStock);

  let plants = IENNStock.view(raw, baseline)
    .filter((p) => !(typeof basics.iennHidden === "function" && basics.iennHidden(p)))
    .map((p) => {
      p = Object.assign({}, p, { sizes: (p.sizes || []).slice() });
      const dn = typeof basics.iennDisplayName === "function" && basics.iennDisplayName(p.name);
      if (dn && dn !== p.name) { p.feedName = p.feedName || p.name; p.name = dn; }
      if (typeof basics.iennDisplayBotanical === "function" && p.botanical) p.botanical = basics.iennDisplayBotanical(p.botanical);
      return p;
    });
  plants = IENNOrder.order(plants)
    .map((p, i) => ({ p, i, s: hasStock(p) ? 0 : p.sizes.some(youngReq) ? 1 : 2, f: p.image ? 0 : 1 }))
    .sort((x, y) => x.s - y.s || x.f - y.f || x.i - y.i)
    .map((x) => x.p);
  plants = dedupeShown(plants);

  return plants.map((p) => {
    const sizes = p.sizes.filter(shownSize);
    let avail;
    if (!sizes.length) avail = "Coming soon";
    else {
      const only = sizes.filter(canAdd), ready = only.filter(inStock);
      let pick = null;
      if (baseline ? only.length : only.length === 1) pick = ready.length ? ready[0] : only[0];
      if (pick && youngReq(pick)) avail = "Available on request";
      else if (pick && IENNStock.lowStock(pick)) avail = "Only a few left";
      else if (pick && !IENNStock.isAsk(pick) && pick.qty != null && pick.qty > 0) avail = "In stock";
      else avail = sizes.some(youngReq) && !sizes.some(inStock) ? "Available on request" : "In stock";
    }
    const botanical = p.botanical || split(p.fullName)[1] || "";
    return {
      name: p.name || botanical,
      botanical,
      sizes: sizes.map((z) => SHORT[z.key] || z.size || z.key),
      avail,
    };
  });
}

function todayPT(d) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "long", day: "numeric" }).format(d || new Date());
}

function render(rows, asOf) {
  const lines = [];
  lines.push(START);
  lines.push('<section class="ienn-catalog" aria-label="Plant catalog">');
  lines.push("<h2>Plant catalog</h2>");
  lines.push("<p>Plants Inland Empire Native Nursery offers, as of " + esc(asOf) + ". Availability changes; see the <a href=\"" + SHOP + "\">live shop</a> for current availability.</p>");
  lines.push("<ul>");
  for (const r of rows) {
    const parts = [esc(r.name)];
    if (r.botanical && r.botanical !== r.name) parts.push("<i>" + esc(r.botanical) + "</i>");
    if (r.sizes.length) parts.push("Sizes: " + r.sizes.map(esc).join(", "));
    parts.push(esc(r.avail));
    lines.push("<li>" + parts.join(" \u2014 ") + "</li>");
  }
  lines.push("</ul>");
  lines.push("</section>");
  lines.push(END);
  return lines.join("\n");
}

function region(html, file) {
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < 0 || b < a) throw new Error(file + ": missing " + START + " / " + END + " markers");
  return { a, b: b + END.length };
}

async function loadFeed(args) {
  const i = args.indexOf("--feed");
  if (i >= 0) return JSON.parse(fs.readFileSync(args[i + 1], "utf8"));
  const res = await fetch(FEED, { redirect: "follow" });
  if (!res.ok) throw new Error("feed HTTP " + res.status);
  const d = await res.json();
  if (!d || !Array.isArray(d.plants) || !d.plants.length) throw new Error("feed has no plants; refusing to write an empty catalog");
  return d;
}

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const feed = await loadFeed(args);
  const rows = catalog(feed);
  if (!rows.length) throw new Error("no visible plants; refusing to write");
  let changed = 0;
  for (const f of PAGES) {
    const file = path.join(ROOT, f);
    const html = fs.readFileSync(file, "utf8");
    const { a, b } = region(html, f);
    const current = html.slice(a, b);
    // Keep the existing "as of" date when only checking, so a date rollover alone isn't a diff.
    const m = /as of ([^.]+)\. Availability/.exec(current);
    const block = render(rows, check && m ? m[1] : todayPT());
    if (current !== block) {
      changed++;
      if (!check) fs.writeFileSync(file, html.slice(0, a) + block + html.slice(b));
    }
  }
  console.log((check ? "check: " : "wrote: ") + rows.length + " plants, " + changed + " page(s) " + (check ? "out of date" : "updated"));
  if (check && changed) process.exit(1);
}

module.exports = { catalog, render, START, END };
if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
