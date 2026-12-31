Status: PREVIEW — waiting on Eric's yes; not live.

# Cleaner shop cards: retail-ready sizes only, Notify me for 1-gallon, Coming soon at the bottom (Dec 31, 2026)

Preview: https://6b36a1fbc345abf50b505db3--ienn-pr62-preview-1106.netlify.app/order.html
Draft PR: #116 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/116
Branch: preview/clean-cards-1231
Rollback: origin/main 9dd9737

## What changed
- shop.js: cards show only retail-ready sizes (qty > 0). Young-stock "Available on request" sizes (qty 0 + canRequest) are no longer shown or addable; tray lines and prefill links drop them too. Low-stock badge logic unchanged.
- shop.js sort: two tiers. Plants with a retail-ready size first, then plants with nothing buyable ("Coming soon"), feed order within each tier (photo-first tie-break kept as before).
- notify-me.js: Notify me only for the 1-gallon. A plant with some retail-ready size shows "Notify me when available · 1-gallon sold out" only when its 1-gallon is not retail-ready. A plant with nothing retail-ready keeps one "Notify me when available" button, and the signup is recorded for the 1-gallon (was "any"). Never for 4-inch, 2-inch or Tree pot.
- tools/build-catalog.js: noscript catalog mirrors the new card rules and order (folds in draft PR #115's feed sync). index.html and order.html regenerated from the live feed.
- Cache tags: shop.js and notify-me.js ?v=cc1231.
- Backend (Apps Script, sheet) untouched. Prices, badges, Curated Sets, info folds and checkout unchanged.

## Verification (Dec 31, 2026, 390x844, analytics + GoatCounter blocked, all non-GET requests blocked)
- 0 page errors on preview index.html and order.html. Plants visible on open (order.html: 4 cards partly or fully in view).
- Order on both pages: 8 active plants (White sage, Black sage, Southern bush monkeyflower, Narrowleaf milkweed, Datura, Bush sunflower, Sugarbush, Deergrass), then 24 Coming soon plants starting with Yarrow, California buckwheat, ... Chaparral yucca.
- No "Available on request" text on any card.
- 1-gallon Notify me on Narrowleaf milkweed and Datura ("· 1-gallon sold out"); all 24 Coming soon cards have one Notify me button recorded for the 1-gallon.
- Seeded tray with Narrowleaf milkweed 1-gal (on request) and Chaparral yucca 4-inch kept only Bush sunflower 4-inch. Prefill link for milkweed 1-gal added nothing; Datura 4-inch was added. Add to tray on White sage 1-gal worked.
- Raw noscript catalog on both pages matches the card order (32 plants), no "Available on request", no prices, counts or address.
- Tests: only the 6 pre-existing failures. tests/clean-cards.test.js passes.
- Screenshots in preview-shots/; side-by-side: preview-shots/side-by-side-clean-cards-390x844.png
