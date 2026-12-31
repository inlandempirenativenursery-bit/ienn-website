Status: PREVIEW — waiting on Eric's yes; not live.

# Agent-readable plant catalog: per-size availability (Dec 31, 2026)

Preview: https://6b36909a79f098bde222b349--ienn-pr62-preview-1106.netlify.app/order.html
Draft PR: #113 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/113
Branch: preview/catalog-per-size-1231
Rollback: origin/main b014dd8 (nothing is live from this branch; to undo after a future merge, revert the merge commit on main).

## What changed
- index.html and order.html: each size shown on the card now carries its own availability word in the plain-text catalog, e.g. "Narrowleaf milkweed — Asclepias fascicularis — 4-inch: In stock; 1-gal: Available on request". Previously one word per plant hid differences between sizes.
- The catalog remains inside the same `<noscript>` block right after `#plant-list`, between `<!-- CATALOG:START -->` and `<!-- CATALOG:END -->`. Plant order, the "as of <date>" line and the live shop link are unchanged.
- No prices, no stock counts, no addresses. Names use the site's own display-name mapping; hidden plants are skipped; sizes mirror the card (untracked 2" / Tree pot on-request sizes are not listed).
- Plants with no shown sizes remain "Coming soon". Labels follow the card: In stock, Only a few left, Available on request.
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
- Raw HTML of preview index.html and order.html: 32 plants each inside <noscript>, with per-size availability. No prices, stock counts or address in the block.
- 24 size labels checked against the preview cards by selecting each size: all match.
- order.html at 390x844 with JavaScript on, full page, animations disabled, preview banner hidden: pixel-identical to live (0 differing pixels). 0 page errors.
- Tests: no new failures; the same 6 pre-existing failures (apps-script, display-name-penstemon, low-stock-flag, photo-shells, plant-health-policy, quick-wins). tests/build-catalog.test.js passes.
