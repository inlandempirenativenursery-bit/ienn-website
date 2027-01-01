Status: PREVIEW — draft PR #120 (preview/agent-readable-step2-1231), Specs italicizes only the scientific name, preview https://6b36ff9f43a588ae37af715d--ienn-pr62-preview-1106.netlify.app (Dec 31, 2026 5:22 PM PST); not merged, not live. Waiting on Eric's yes.

# Agent-readable plant pages, step 2 (Dec 31, 2026)

Base: origin/main 6e51c97. Step 1 (noscript catalog, robots.txt, sitemap.xml) shipped in #112.
The old branch name preview/agent-readable-1231 belongs to merged #112, so step 2 uses preview/agent-readable-step2-1231.

## Data source
Lobo's Catalog export data/catalog-fields.csv (copy of /workspace/agent-readable-1231/catalog-fields.csv), 32 plants.
Fields: common, botanical, status, short_trait, sizes_price_availability. No sun, water, soil or mature-size fields exist, so none are shown.
The live feed has botanical, sizes, price and qty but no sun/water/soil/size; feed qty is never used.
short_trait is present for 14 plants and blank for 18.

## What changed
- index.html and order.html: schema.org ItemList of Product JSON-LD in <head> between PLANTDATA markers, generated at build time (raw HTML, no JS needed).
  Offers: only in_stock sizes as InStock; coming_soon plants get the 1-gallon offer as OutOfStock; on_request/unavailable sizes left out.
  4 plants marked available but with no in_stock size (California buckwheat, Desert marigold, Showy penstemon, Chaparral yucca) have no offers.
- llms.txt at the site root, generated from the same data. No exact address, no Planting Help link.
- plant-care.html?species=... (the per-plant care sheet, linked as "More info & care"): collapsed "Specs" button (aria-expanded), plain paragraphs: botanical name, growing notes if present, shown sizes and prices.
  Data from generated data/plant-specs.js. Shop grid and cards untouched.
- tools/build-catalog.js writes all of the above; --check covers them.

## Checks
- Pixel diff vs live, shop top, preview banner removed before scripts run: index and order at 390x844 and 1280x800 = 0 differing pixels.
- Specs opens and closes on phone and desktop; 0 page errors; no overflow.
- JSON-LD parses from raw HTML and matches the CSV exactly.
- Hummingbird overlay: pointer-events none, no overlap with any link or button on phone or desktop.
- Unit tests: only the known 6 failures.
- Care guides are real HTML text (care hub list and care sheet text are filled in by JS from data/plant-basics.js; Plant Care Basics on pickup-info and order is static HTML). No text in images.
- Follow-up after Eric's review: in Specs, "Botanical name:" is regular (Cormorant Garamond 400) and only the scientific name is italic (<i>). Verified on all 32 plants at 390x844; 31 test files pass, only the known 6 failures. Code commit b548563.
