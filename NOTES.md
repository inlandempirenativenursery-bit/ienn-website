Status: PREVIEW — waiting on Eric's yes; not live.

# Cleaner shop cards: retail-ready sizes only, Notify me for 1-gallon, Coming soon at the bottom (Dec 31, 2026)

Preview: (pending deploy)
Draft PR: (pending)
Branch: preview/clean-cards-1231
Rollback: origin/main 9dd9737

## What changed
- shop.js: cards show only retail-ready sizes (qty > 0). Young-stock "Available on request" sizes (qty 0 + canRequest) are no longer shown or addable; tray lines and prefill links drop them too. Low-stock badge logic unchanged.
- shop.js sort: two tiers. Plants with a retail-ready size first, then plants with nothing buyable ("Coming soon"), feed order within each tier (photo-first tie-break kept as before).
- notify-me.js: Notify me only for the 1-gallon. A plant with some retail-ready size shows "Notify me when available · 1-gallon sold out" only when its 1-gallon is not retail-ready. A plant with nothing retail-ready keeps one "Notify me when available" button, and the signup is recorded for the 1-gallon (was "any"). Never for 4-inch, 2-inch or Tree pot.
- tools/build-catalog.js: noscript catalog mirrors the new card rules and order (folds in draft PR #115's feed sync). index.html and order.html regenerated from the live feed.
- Cache tags: shop.js and notify-me.js ?v=cc1231.
- Backend (Apps Script, sheet) untouched. Prices, badges, Curated Sets, info folds and checkout unchanged.
