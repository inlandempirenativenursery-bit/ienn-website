# Fast shop: site side (preview)

What already shipped before this change (PR 43, PR 88): the last good feed is saved in `localStorage` (`ienn-inventory-v3`) and painted at once on the next visit; a first visit gets photo shells reading "Checking availability…"; a failed refresh keeps the saved list. This change builds on that and closes the gaps.

## What changed in `shop.js`
- **Saved copy is shown as saved.** The status line reads "Showing stock from 2:41 PM · checking for updates…" until this visit's own fetch answers, then disappears quietly (no re-render when nothing changed; a changed list re-renders in place).
- **Add on a saved copy is a re-check, not a sale.** Tapping Add while the list is still the saved copy queues the add: the button says "Checking stock…". When the fresh list arrives the add runs against it, clamped to real stock (sold-out sizes are skipped with a note, e.g. "Added: 2 × Yarrow (4-inch pot)." or "White sage (1-gallon) is sold out now, so it wasn't added."). Prices in the tray come from the fresh list. The order form won't submit while the list is still the saved copy, and the server still checks stock and prices on every order.
- **24 h cap.** A saved copy older than 24 h is ignored (loading shells instead). `FEED_CACHE_MAX_AGE_MS` in `shop-settings.js` can override it; the default lives in `shop.js`.
- **Feed failure.** Unchanged in spirit: the saved list stays with the "Stock may be out of date" note, and queued Adds run on it (the server confirms availability on the order).
- **Point-of-sale re-check (only where the feed supports it).** After an Add, one debounced GET of `?view=inventory&nocache=1` (at least 1.5 s after the last Add and at least 10 s after the previous re-check, to stay under the server's one rebuild per 10 s) refreshes the list and trims the tray to real stock with the existing "Stock changed…" note. Never on page load. It runs only when the feed supports it: on a preview host with a preview feed URL injected, or when `FEED_NOCACHE = true` is set in `shop-settings.js` once the production backend has the same param.

## Preview feed (preview hosts only)
On a preview host only (`iennIsPreviewHost()`), if `window.IENN_PREVIEW_FEED_URL` is defined (it must match `https://script.google.com/macros/s/<id>/exec`), the inventory feed is read from there with GET `?view=inventory`. Production hosts always use `APPS_SCRIPT_URL`. Orders always use `APPS_SCRIPT_URL` and are blocked on preview hosts before any request is made, so nothing can be posted to the preview feed.

The preview feed URL is **not in this repo** (the repo is public and that deployment runs the full order code). The preview deploy script injects `window.IENN_PREVIEW_FEED_URL=...` into the deployed copy of `shop-settings.js` only. Without it, a preview reads production's feed like before.

## Not changed
`apps-script/`, the feed itself, logos, photos, shop.css, shop-settings.js.

**Status 2026-12-04:** `FEED_NOCACHE = true` in production. The live feed (backend v72) accepted `?view=inventory&nocache=1` (first GET rebuilt, a second within 10 s returned the saved copy). Turn off by setting it to `false` in `shop-settings.js` and bumping its `?v=`.
