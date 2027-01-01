#!/usr/bin/env node
/* Agent-readable plant catalog.
   Step 1: fetches the shop's inventory feed (read-only GET) and rewrites the marked region
   <!-- CATALOG:START --> ... <!-- CATALOG:END --> in index.html and order.html with a plain-text
   plant list (common name, botanical name, and each size shown on the card with its own availability word).
   The region sits inside a <noscript> block, so shoppers with JavaScript see the normal shop
   and readers of the raw HTML (and no-JS browsers) get the list. No prices, no stock counts.
   Step 2: from Lobo's Catalog export (data/catalog-fields.csv) it also writes
     - schema.org Product JSON-LD between <!-- PLANTDATA:START --> / <!-- PLANTDATA:END --> in index.html and order.html
     - /llms.txt
     - data/plant-specs.js (the Specs accordion on plant-care.html)
   Only Catalog fields are used: common, botanical, status, short_trait ("Growing notes", exact text) and
   sizes_price_availability. The feed's per-size qty is never used. Missing fields are left out.
   Usage: node tools/build-catalog.js            (fetch live feed, rewrite everything)
          node tools/build-catalog.js --feed f.json   (use a saved feed instead)
          node tools/build-catalog.js --catalog c.csv (use another Catalog export)
          node tools/build-catalog.js --check  (exit 1 if anything differs from what the sources would write)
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
const DSTART = "<!-- PLANTDATA:START -->";
const DEND = "<!-- PLANTDATA:END -->";
const CATALOG_CSV = path.join(ROOT, "data", "catalog-fields.csv");
const SHOP = "https://www.inlandempirenativenursery.com/order.html";
const SITE = "https://www.inlandempirenativenursery.com/";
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
  // Same card rules as shop.js (Eric, Dec 31, 2026): only retail-ready sizes (qty > 0) are listed; young-stock
  // "Available on request" sizes are not shown, so plants whose only sizes were on request are "Coming soon".
  const shownSize = (z) => inStock(z);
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
    .map((p, i) => ({ p, i, s: hasStock(p) ? 0 : 1, f: p.image ? 0 : 1 }))   // two tiers, same as shop.js sortPlants
    .sort((x, y) => x.s - y.s || x.f - y.f || x.i - y.i)
    .map((x) => x.p);
  plants = dedupeShown(plants);

  function sizeLabel(z) {
    if (IENNStock.lowStock(z)) return "Only a few left";
    if (!IENNStock.isAsk(z) && z.qty != null && z.qty > 0) return "In stock";
    return "We'll confirm availability";   // no stock baseline: the card says this
  }
  return plants.map((p) => {
    const sizes = p.sizes.filter(shownSize);
    const botanical = p.botanical || split(p.fullName)[1] || "";
    return {
      name: p.name || botanical,
      botanical,
      sizes: sizes.map((z) => SHORT[z.key] || z.size || z.key),
      availability: sizes.map(sizeLabel),
      avail: sizes.length ? "" : "Coming soon",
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
    if (r.sizes.length) parts.push(r.sizes.map((size, i) => esc(size) + ": " + esc(r.availability[i])).join("; "));
    else parts.push(esc(r.avail));
    lines.push("<li>" + parts.join(" \u2014 ") + "</li>");
  }
  lines.push("</ul>");
  lines.push("</section>");
  lines.push(END);
  return lines.join("\n");
}

function region(html, file, start, end) {
  start = start || START; end = end || END;
  const a = html.indexOf(start), b = html.indexOf(end);
  if (a < 0 || b < 0 || b < a) throw new Error(file + ": missing " + start + " / " + end + " markers");
  return { a, b: b + end.length };
}

/* ---------- Step 2: Catalog export ---------- */

function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  const head = rows.shift().map((h) => h.trim());
  return rows.filter((r) => r.some((x) => x !== "")).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] == null ? "" : r[i]).trim()])));
}

function parseSizes(s) {
  return String(s || "").split("|").map((x) => x.trim()).filter(Boolean).map((x) => {
    const m = /^(.+?)=\$([0-9]+(?:\.[0-9]+)?):([a-z_]+)$/.exec(x);
    if (!m) throw new Error("unreadable size entry: " + x);
    return { size: m[1].trim(), price: m[2], status: m[3] };
  });
}

// Plants in the same order as the noscript catalog (feed order), then any Catalog rows the feed doesn't list.
function catalogRows(csvText, feedRows) {
  const rows = parseCsv(csvText).map((r) => {
    if (!r.common) throw new Error("Catalog row without common name: " + JSON.stringify(r));
    const sizes = parseSizes(r.sizes_price_availability);
    const shown = sizes.filter((z) => z.status === "in_stock");
    const oneGal = sizes.find((z) => /^1-gallon$/i.test(z.size));
    let offers = shown.map((z) => ({ size: z.size, price: z.price, availability: "InStock" }));
    if (r.status === "coming_soon" && !offers.length && oneGal) offers = [{ size: oneGal.size, price: oneGal.price, availability: "OutOfStock" }];
    return {
      id: r.id, name: r.common, feedName: r.feed_name || r.common, botanical: r.botanical || "",
      status: r.status, notes: r.short_trait || "", shown: shown.map((z) => ({ size: z.size, price: z.price })), offers,
    };
  });
  const order = new Map(feedRows.map((r, i) => [r.name.toLowerCase(), i]));
  return rows.map((r, i) => ({ r, i, k: order.has(r.name.toLowerCase()) ? order.get(r.name.toLowerCase()) : 1e6 }))
    .sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.r);
}

function careUrl(botanical) { return SITE + "plant-care.html?species=" + encodeURIComponent(botanical); }

function products(rows) {
  return rows.map((r) => {
    const p = { "@type": "Product", name: r.name };
    if (r.botanical && r.botanical !== r.name) p.alternateName = r.botanical;
    if (r.botanical) p.url = careUrl(r.botanical);
    const props = [];
    if (r.botanical && r.botanical !== r.name) props.push({ "@type": "PropertyValue", name: "Botanical name", value: r.botanical });
    if (r.notes) props.push({ "@type": "PropertyValue", name: "Growing notes", value: r.notes });
    if (props.length) p.additionalProperty = props;
    if (r.offers.length) {
      p.offers = r.offers.map((o) => ({ "@type": "Offer", name: o.size, price: o.price, priceCurrency: "USD", availability: "https://schema.org/" + o.availability, url: SHOP }));
      if (p.offers.length === 1) p.offers = p.offers[0];
    }
    return p;
  });
}

function renderJsonLd(rows) {
  const doc = {
    "@context": "https://schema.org", "@type": "ItemList", name: "Plants at Inland Empire Native Nursery",
    numberOfItems: rows.length,
    itemListElement: products(rows).map((p, i) => ({ "@type": "ListItem", position: i + 1, item: p })),
  };
  const json = JSON.stringify(doc, null, 1).replace(/</g, "\\u003c");
  return [DSTART, '<script type="application/ld+json" id="ienn-plant-data">', json, "<\/script>", DEND].join("\n");
}

function renderLlms(rows) {
  const L = [];
  L.push("# Inland Empire Native Nursery");
  L.push("");
  L.push("> Inland Empire Native Nursery (IENN) grows California native plants for Inland Empire gardens. Plants are picked up in Fontana on Saturdays, 10 a.m.\u20132 p.m., near Sierra & Baseline.");
  L.push("");
  L.push("Phone: (909) 333-0550 (call or text)");
  L.push("Email: plants@inlandempirenativenursery.com");
  L.push("");
  L.push("## Pages");
  L.push("");
  L.push("- [Home](" + SITE + "): the nursery's home page and plant shop.");
  L.push("- [Shop and order form](" + SHOP + "): choose plants and sizes, then send a pickup order. We email you to confirm your pickup.");
  L.push("- [About us](" + SITE + "about.html): about the nursery.");
  L.push("- [Plant care guides](" + SITE + "care/): a care sheet for each plant.");
  L.push("- [Pickup info](" + SITE + "pickup-info.html): ordering and pickup questions.");
  L.push("- [Photo credits](" + SITE + "credits.html): photo sources.");
  L.push("");
  L.push("## Plants");
  L.push("");
  L.push("Sizes and prices below are the ones the shop currently shows. Prices include tax. Availability changes; the shop has current availability.");
  L.push("");
  for (const r of rows) {
    const parts = [r.botanical && r.botanical !== r.name ? r.name + " (" + r.botanical + ")" : r.name];
    if (r.shown.length) parts.push(r.shown.map((z) => z.size + " $" + z.price).join(", "));
    if (r.notes) parts.push("Growing notes: " + r.notes);
    let line = "- " + parts.join(" \u2014 ");
    if (r.botanical) line += " \u2014 [Care guide](" + careUrl(r.botanical) + ")";
    L.push(line);
  }
  L.push("");
  return L.join("\n");
}

function renderSpecs(rows) {
  const out = {};
  for (const r of rows) {
    const e = { name: r.name };
    if (r.botanical) e.botanical = r.botanical;
    if (r.notes) e.notes = r.notes;
    if (r.shown.length) e.sizes = r.shown.map((z) => z.size + ", $" + z.price);
    out[r.botanical.toLowerCase()] = e;
    out["name:" + r.name.toLowerCase()] = e;
  }
  return "/* Generated by tools/build-catalog.js from data/catalog-fields.csv (Lobo's Catalog export). Do not edit by hand.\n" +
    "   Specs accordion on plant-care.html: botanical name, growing notes (short_trait) and the sizes and prices the shop shows. */\n" +
    "var IENN_PLANT_SPECS = " + JSON.stringify(out, null, 1) + ";\n";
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

function syncFile(file, want, check, label) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (cur === want) return 0;
  if (!check) fs.writeFileSync(file, want);
  console.log("  " + label + (check ? " out of date" : " updated"));
  return 1;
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
  // Step 2
  const ci = args.indexOf("--catalog");
  const csvText = fs.readFileSync(ci >= 0 ? args[ci + 1] : CATALOG_CSV, "utf8");
  const crows = catalogRows(csvText, rows);
  if (!crows.length) throw new Error("Catalog export has no plants; refusing to write");
  const ld = renderJsonLd(crows);
  for (const f of PAGES) {
    const file = path.join(ROOT, f);
    const html = fs.readFileSync(file, "utf8");
    const { a, b } = region(html, f, DSTART, DEND);
    if (html.slice(a, b) !== ld) { changed++; if (!check) fs.writeFileSync(file, html.slice(0, a) + ld + html.slice(b)); }
  }
  changed += syncFile(path.join(ROOT, "llms.txt"), renderLlms(crows), check, "llms.txt");
  changed += syncFile(path.join(ROOT, "data", "plant-specs.js"), renderSpecs(crows), check, "data/plant-specs.js");
  console.log((check ? "check: " : "wrote: ") + rows.length + " plants, " + changed + " file/region(s) " + (check ? "out of date" : "updated"));
  if (check && changed) process.exit(1);
}

module.exports = { catalog, render, START, END, DSTART, DEND, parseCsv, catalogRows, products, renderJsonLd, renderLlms, renderSpecs };
if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
