Status: PREVIEW — order-tier pixel plants on the order thank-you deployed as draft; Dec 31, 2026, 5:19 PM PT; not merged or live, awaiting Eric's approval.

# Order-tier pixel plants (Dec 31, 2026)

Preview: https://6b36feff594965637ee27645--ienn-pr62-preview-1106.netlify.app/order.html?tierpreview=225
Branch: preview/order-tiers-1231
Base / rollback: origin/main 6e51c977c5963268e438e841bb60fde94e2eb4e9

- Yuki's pixel plants grow once after a successful order, based on the tax-included total shown on confirmation: under $45 existing rotating blooms, $45 poppy, $90 brittlebush, $135 splendid mariposa lily, $180 big berry manzanita, $225 coast live oak with California sister butterfly.
- Reopening View my order shows the regular bloom. Reduced motion shows the final plant and label without the butterfly.
- Preview-only review helper: order.html?tierpreview=NN. Enabled only with that flag on localhost and the ienn-pr62-preview-1106 Netlify preview hosts. It sends and stores nothing and is disabled on production hosts.
- On narrow phones, the butterfly's final upward exit stays to the left of the close button. Plant and butterfly sizes are unchanged.

## Earlier change

# Homepage hummingbird and contact wording (Dec 31, 2026)

Preview: https://6b36aeb2a76784610e78cfe7--ienn-pr62-preview-1106.netlify.app/index.html
Draft PR: #118 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/118
Branch: preview/hummingbird-we-1231
Base / rollback: origin/main d87dd9b

- Standardized contact wording on order.html, pickup-info.html, plant-care.html and care/index.html. Apps Script untouched.
- Three logo taps within 1.5 seconds on the homepage show Yuki's Anna's hummingbird once per session, using the original 4x PNG frames.
- The bird is a fixed transparent overlay across the tagline and rises above the About us link. It does not add space or move page content. The bird is 48 px below 700 px viewport width and 60 px otherwise.
- Code and art load only after the third tap. No sound. Reduced motion shows a still bird for 1.5 seconds, then fades for 0.4 seconds.
- Unit tests: 31 passed; only the 6 pre-existing failures remain.

## Earlier change: cleaner shop cards (merged in PR #116)

### Cleaner shop cards: retail-ready sizes only, Notify me for 1-gallon, Coming soon at the bottom (Dec 31, 2026)

Preview: https://6b36a9e55babf6babc348639--ienn-pr62-preview-1106.netlify.app/order.html
Draft PR: #116 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/116
Branch: preview/clean-cards-1231
Rollback: origin/main 9dd9737

## Update (Dec 31, 2026, 11 AM PT)
- Removed the thumb trait filter row (Pollinators, Fragrant, Full sun, Low water), its JS handlers and CSS from order.html and index.html. Category chips and Curated Sets remain.
- Removed unused legacy request labels from the frontend and the dashed request-size CSS. In-stock size buttons show only size and price. Unrelated pickup wording remains.
- Cache tags: shop.js, shop.css, shop-settings.js, site-delight.js and plant-search.js ?v=cc1231b. notify-me.js unchanged (?v=cc1231).
- Updated tests: site-delight, mobile-order-ux, clean-cards (cache tag), card-carousel-fix (cache tag), the test for the removed homepage announcement (allows only legacy request CSS removal).
- Verified deployed preview at 390x844 on order.html and index.html with analytics and non-GET requests blocked: 0 console errors, no horizontal overflow, all 32 cards loaded, plants visible on open. Chaparral yucca shows only "Notify me when available".
- Unit tests: 31 passed; only the 6 pre-existing failures remain.
- Comparison: preview-shots/side-by-side-clean-cards-b-390x844.png

## Footer update (Dec 31, 2026)
- Removed Andrew from the index.html and about.html footers and from the shop.js Ask us note. Footer now shows the nursery phone and plants@ email; existing contact and social links kept.
- shop.js cache tag: ?v=cc1231c. Other assets unchanged from the previous update.

## What changed
- shop.js: cards show only retail-ready sizes (qty > 0). Young-stock "Available on request" sizes (qty 0 + canRequest) are no longer shown or addable; tray lines and prefill links drop them too. Low-stock badge logic unchanged.
- shop.js sort: two tiers. Plants with a retail-ready size first, then plants with nothing buyable ("Coming soon"), feed order within each tier (photo-first tie-break kept as before).
- notify-me.js: Notify me only for the 1-gallon. A plant with some retail-ready size shows "Notify me when available · 1-gallon sold out" only when its 1-gallon is not retail-ready. A plant with nothing retail-ready keeps one "Notify me when available" button, and the signup is recorded for the 1-gallon (was "any"). Never for 4-inch, 2-inch or Tree pot.
- tools/build-catalog.js: noscript catalog mirrors the new card rules and order (folds in draft PR #115's feed sync). index.html and order.html regenerated from the live feed.
- Cache tags: shop.js and notify-me.js ?v=cc1231.
- Backend (Apps Script, sheet) untouched. Prices, badges, Curated Sets, info folds and checkout unchanged.

## Earlier verification of the first preview (Dec 31, 2026, 390x844, analytics + GoatCounter blocked, all non-GET requests blocked)
- 0 page errors on preview index.html and order.html. Plants visible on open (order.html: 4 cards partly or fully in view).
- Order on both pages: 8 active plants (White sage, Black sage, Southern bush monkeyflower, Narrowleaf milkweed, Datura, Bush sunflower, Sugarbush, Deergrass), then 24 Coming soon plants starting with Yarrow, California buckwheat, ... Chaparral yucca.
- No "Available on request" text on any card.
- 1-gallon Notify me on Narrowleaf milkweed and Datura ("· 1-gallon sold out"); all 24 Coming soon cards have one Notify me button recorded for the 1-gallon.
- Seeded tray with Narrowleaf milkweed 1-gal (on request) and Chaparral yucca 4-inch kept only Bush sunflower 4-inch. Prefill link for milkweed 1-gal added nothing; Datura 4-inch was added. Add to tray on White sage 1-gal worked.
- Raw noscript catalog on both pages matches the card order (32 plants), no "Available on request", no prices, counts or address.
- Tests: only the 6 pre-existing failures. tests/clean-cards.test.js passes.
- Screenshots in preview-shots/; side-by-side: preview-shots/side-by-side-clean-cards-390x844.png

Preview checks at 390x844 and 1280x800, normal and reduced motion: 0 console errors, no horizontal overflow, no overlap with buttons or links. CLS 0; sections, plant cards and footer below the header stayed in the same positions before, during and after playback.
