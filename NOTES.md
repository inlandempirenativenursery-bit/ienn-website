Status: PREVIEW — waiting on Eric's yes; not live.

# Agent-readable plant pages, step 1 (Dec 31, 2026)

Preview: https://6b3687b0c709a76be2ab7658--ienn-pr62-preview-1106.netlify.app (order.html: https://6b3687b0c709a76be2ab7658--ienn-pr62-preview-1106.netlify.app/order.html)
Draft PR: #112 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/112
Branch: preview/agent-readable-1231
Rollback: origin/main 99af081 (nothing is live from this branch; to undo after a future merge, revert the merge commit on main).

## What changed
- index.html and order.html: a plain-text plant catalog inside a `<noscript>` block placed right after `#plant-list`, between `<!-- CATALOG:START -->` and `<!-- CATALOG:END -->`. Each line: common name, botanical name, sizes shown on the card, availability word. Plus an "as of <date>" line and a link to the live shop.
- No prices, no stock counts, no addresses. Names use the site's own display-name mapping; hidden plants are skipped; sizes mirror the card (untracked 2" / Tree pot on-request sizes are not listed).
- Unavailable plants use the card's own word "Coming soon" (the shop cards do not say "Back soon"; that wording is only on Curated Sets).
- robots.txt (allow all, points to sitemap) and sitemap.xml (/, order.html, about.html, credits.html on the www host; confirm, pickup-info, plant-care and /care/ are noindex and left out).
- No JS/CSS touched, so no cache tags bumped.

## Why this is not cloaking
`<noscript>` content is shown to any browser with JavaScript off and is present in the raw HTML for every client. Nothing is hidden from users and shown only to crawlers, and no CSS hides it. With JavaScript on, browsers do not render `<noscript>` contents, so shoppers see the unchanged shop.

## How the catalog stays current
It is a snapshot written at build time. To refresh:
1. On this branch (or a new preview branch from main): `node tools/build-catalog.js` (fetches the live feed, read-only, and rewrites the marked region in both pages).
2. `node tools/build-catalog.js --check` exits 1 if the pages are out of date with the feed (ignores the date line).
3. Review `git diff`, run `node tests/build-catalog.test.js`, then ship through the normal path: draft preview -> Eric's OK -> merge.
No automation commits to main. A future scheduled job could open a PR with the refreshed catalog for review; not built.

## Verification (Dec 31, 2026, analytics + GoatCounter blocked, script.google.com POSTs blocked)
- Raw HTML of preview index.html and order.html: 32 plants each inside <noscript>. No "$", no stock counts, no address in the block.
- /robots.txt and /sitemap.xml return 200 on the preview (live still 404).
- With JavaScript off, the catalog is visible on both pages.
- Pixel diff vs live, full page, animations disabled, preview banner hidden: index + order at 390x844 are identical (0 differing pixels). Desktop 1280x900 differs by 3-4 pixels of badge anti-aliasing only. All 32 cards: same ids, boxes and text. 0 page errors.
- Screenshots: preview-shots/ (side-by-side: preview-shots/side-by-side-order-mobile-390x844.png).
- Tests: no new failures vs main (apps-script, display-name-penstemon, low-stock-flag, photo-shells, plant-health-policy, quick-wins already fail on main). New tests/build-catalog.test.js passes.
