Status: LIVE — order-tier plants (#121, merge 73849ad, live Dec 31, 2026 5:30 PM PT; rollback 6e51c97 / tag backup-pre-pr121) and agent-readable step 2 (#120, merged Dec 31, 2026 ~5:33 PM PT on Eric's 5:28 yes; rollback 73849ad / tag backup-pre-pr120).

# Order-tier pixel plants (Dec 31, 2026)

Preview: https://6b36feff594965637ee27645--ienn-pr62-preview-1106.netlify.app/order.html?tierpreview=225
Branch: preview/order-tiers-1231
Base / rollback: origin/main 6e51c977c5963268e438e841bb60fde94e2eb4e9

- Yuki's pixel plants grow once after a successful order, based on the tax-included total shown on confirmation: under $45 existing rotating blooms, $45 poppy, $90 brittlebush, $135 splendid mariposa lily, $180 big berry manzanita, $225 coast live oak with California sister butterfly.
- Reopening View my order shows the regular bloom. Reduced motion shows the final plant and label without the butterfly.
- Preview-only review helper: order.html?tierpreview=NN. Enabled only with that flag on localhost and the ienn-pr62-preview-1106 Netlify preview hosts. It sends and stores nothing and is disabled on production hosts.
- On narrow phones, the butterfly's final upward exit stays to the left of the close button. Plant and butterfly sizes are unchanged.

## Earlier change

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
