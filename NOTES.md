Status: DRAFT — four-item menu and Planting Help deployed as a preview; Dec 31, 2026, 5:34 PM PT; merged current main (7cf5b16, including agent-readable step 2) and updated footer; Planting Help waitlist confirmation, scope fine print and 3-business-day reply included; not merged or live, awaiting Lobo's production endpoint and Eric's yes.

# Site menu preview with Planting Help (Dec 31, 2026)

- Menu preview: https://6b3702a2dfa1f75f92f8164b--ienn-pr62-preview-1106.netlify.app/index.html
- Planting Help on this menu preview: https://6b3702a2dfa1f75f92f8164b--ienn-pr62-preview-1106.netlify.app/planting-help.html
- Menu: Shop (order.html), Planting Help (planting-help.html), Care Guides (care/index.html), About (about.html). Same links in the footer. Shared files: site-nav.css and site-nav.js.
- Public pages: index.html, order.html, about.html, credits.html, care/index.html, plant-care.html, pickup-info.html, planting-help.html and confirm.html.
- Mobile: Menu button opens an overlay below the header. The homepage keeps its existing header height.
- The Planting Help footer, inherited from the older branch, now uses the live contact wording without Andrew's name.
- planting-help.html remains noindex,nofollow and absent from sitemap.xml. robots.txt is unchanged.
- Comparison screenshots: preview-shots/menu-compare-mobile-closed.png, preview-shots/menu-compare-mobile-open.png, preview-shots/menu-compare-desktop.png.
- Deployed preview checked on all nine public pages at 390x844 and 1280x800: all internal menu and footer links returned 200, 0 console errors, no horizontal overflow, plants visible on opening the shop. Full hummingbird playback on mobile and desktop, including reduced motion, had no overlaps and no layout shift. Unit tests: 31 passed; only the 6 pre-existing failures remain.
- Menu draft PR: https://github.com/inlandempirenativenursery-bit/ienn-website/pull/119
- Branch: preview/menu-planting-help-1231
- Includes draft PR #117 (preview/planting-help-1231) and a forward merge of origin/main 6e51c977c5963268e438e841bb60fde94e2eb4e9.
- Do not merge or deploy to production.


## Planting Help intake page (preview, Dec 31, 2026)

- Preview: https://6b3700a20febae9e5337427e--ienn-pr62-preview-1106.netlify.app/planting-help.html
- Draft PR: #117 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/117
- Branch: preview/planting-help-1231
- Rollback: origin/main 9dd9737. Nothing from this branch is live. Do not merge, do not deploy to production.
- Page: `planting-help.html` + `planting-help.css` + `planting-help.js`. Leaflet 1.9.4 is self-hosted in `assets/leaflet/` (BSD-2-Clause, LICENSE included). No build step.
- `<meta name="robots" content="noindex,nofollow">`. Not in sitemap.xml or robots.txt. In this preview only, the new header and footer menus link to Planting Help.
- Phase 2 (the dossier script) is not part of this work.

### Copy
Yuki's copy draft v2 (with Eric's 10:44 AM PT answers) is pasted exactly into the COPY object at the top of planting-help.js. Its keys match the labels in:
/workspace/yuki/2026-12-31-planting-help/copy.md
- Final hero copy: Eric picked Yuki's option 3 at 11:02 AM PT. page.headline: "Reimagine your garden with California natives." page.subhead: "Tell us about your spot, and we'll suggest plants that fit." page.cta: "Begin". The internal page.headline.status note is final and is not rendered.
- "Free to request." was removed entirely. The submit button reads "Request".
- The photo is optional and the form takes one photo; it uses step3.photo.hint. photo_hint_multi is stored but unused.
- The confirmation shows confirm.a.title / confirm.a.body (Yuki's recommended option A). CONFIRM_OPTION switches to "b".
- Eric approved at 5:15 PM PT on Dec 31 changing the reply promise from "within 48 hours" to "within 3 business days". Yuki's updated copy is applied to confirm.a.body, confirm.b.body, thanks.a.body and thanks.b.body. Lobo still needs to update the automatic thank-you sent by his endpoint.
- nav.planting_help and footer.planting_help labels appear in the static header and footer menus of this preview only.
- thanks.* is the automatic thank-you that Lobo's endpoint sends. It is not shown on the page, and changing it here does not change what the endpoint sends.
- v2 check at 390x844: mocked submit only, no new staging submits; 0 errors, no horizontal overflow, v2 copy rendered.
- No AI, bot, chatbot, concierge, or landscape architect wording. No pickup street address.

### Submit moment
Eric approved building Yuki's submit moment (Dec 31, 11:08 AM PT). Spec: /workspace/yuki/2026-12-31-planting-help/submit-moment-concept.md.
- Starts only after a successful submit (or the empty-endpoint preview confirmation). The confirmation appears immediately and never waits for the animation. On an error, nothing plays.
- Eric asked for a slower grow with more steps (Dec 31, 11:14 AM PT). With Yuki's 11:21 AM PT timings: the pin fades into the existing pixel sprout at 300 ms, then small at 1100 ms, medium at 1900 ms, budding at 2700 ms and flowering at 3700 ms. The flowering plant stays, and the seasonal label appears together with the flowering frame at 3700 ms, as in Yuki's spec and prototype. Each stage uses a 180 ms eased crossfade, included in its hold.
- All small, medium, budding and flowering frames, for every season, are Yuki's own exports from /workspace/yuki/2026-12-31-planting-help/pixel-src/seasonal/seasonal-frames.json. Updated to Yuki's redrawn small, medium and budding frames. No frames were derived. The sprout art is unchanged and is displayed at the same 3 px per art pixel as the other frames. Tapping the grown plant three times brings one pollinator, once per visit.
- With prefers-reduced-motion, the grown plant, label and confirmation appear at once, and the pollinator appears still.
- ?season=winter|spring|summer|fall or ?month=1..12 previews a season; season takes precedence.
- Background is a plain sand panel, as in Yuki's prototype, with no address and no satellite tile. No replay button, sound or confetti.
- planting-help-moment.js loads asynchronously after the page loads. Art is inline SVG; no image requests.
- Five-stage check with mocked submits at 390x844 across all four seasons: 0 errors, no overflow. The thank-you was painted 32–34 ms after the mocked success, and the label appeared with flowering at 3704–3707 ms. Each stage's drawn height was greater than the previous stage's in every season. Screenshots and recording: preview-shots/submit-moment-*.

### Waitlist confirmation and scope (Dec 31, 2026)
- Eric approved the waitlist at 5:22 PM PT. A successful reply (`ok: true`) showing `status` equal to "waitlist" (case-insensitive) displays `waitlist.screen.title` and `waitlist.screen.body`; "received", a missing status, or any other status displays the normal thank-you. Detection is in `isWaitlistReply` in planting-help.js. The existing default CORS POST reads the JSON, and the five-stage animation and timing are unchanged.
- Failed, unparseable, and error replies keep the existing error messages and the person's input.
- The form shows Yuki's `scope.fineprint` directly under the main form button, using the existing muted fine-print style.
- Mocked mobile checks at 390x844 (10 cases): passed; successful confirmations painted about 32 ms after the reply. Screenshots: preview-shots/waitlist-confirm-mobile.png and preview-shots/scope-fineprint-mobile.png.
- Repo tests before merging current main retained six known failures; see the later forward-merge results below.

### Forward merge of main (Dec 31, 2026)
Forward-merged #117, which includes origin/main 7cf5b161403bdaee6cb0040dbc52ac1feeeb4ed7 (cleaner cards, hummingbird and contact wording, order-tier plants, and agent-readable step 2). The Planting Help footer uses main's exact contact line and keeps the four-item menu in the footer. The footer conflict was resolved in favor of main's contact wording and #119's footer links.
Index, order and plant-care conflicts kept both main's plant data and Specs styling and #119's menu.
Footer screenshot: preview-shots/footer-after-main-merge.png.
After merging: 32 repo test files passed; only the six known failures remain. Catalog check: 32 plants, 0 file/region(s) out of date. The Planting Help endpoint remains the staging endpoint until Lobo provides production.

### Map tiles
USGS The National Map, "USGS Imagery Only": `https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}`. No key.
- Terms: USGS says National Map map services and data "are free and in the public domain. There are no restrictions", and asks for the credit "Map services and data available from U.S. Geological Survey, National Geospatial Program." (https://www.usgs.gov/faqs/what-are-terms-uselicensing-map-services-and-data-national-map). The service is mostly NAIP orthoimagery.
- Attribution shown on the map: "Imagery: USGS The National Map, USDA NAIP", plus Leaflet's own attribution.
- Limit: the cache tops out at zoom level 16 (about 2 m/pixel). Leaflet allows zooming to 19 by upscaling, so close zooms look soft. Esri World Imagery has sharper close zooms, but it is licensed under the Esri Master License Agreement, so it was not used.
- The notes suggested USGS NAIP as the public-domain base, which is why this source was chosen.

### Address search
- Primary: Photon by komoot, `https://photon.komoot.io/api/`, which supports search-as-you-type. Queries are debounced 350 ms, with a location bias at 34.06,-117.35 and bbox -117.95,33.40,-116.00,34.60 (western Riverside and San Bernardino counties). California results are listed first.
  - Terms: the Photon README says the demo server is "okay to also use this server in projects where you have very occasional searches", with no availability guarantee. A public intake form at beta volume fits that. If volume grows, self-host Photon. Data is © OpenStreetMap contributors (ODbL).
  - Photon answers 403 to browser requests whose Referer is a `*.netlify.app` host. It answers 200 for inlandempirenativenursery.com and inlandempirenativenursery-bit.github.io. On `*.netlify.app` preview hosts the page skips Photon and uses the fallback below.
- Fallback: US Census Bureau Geocoder, `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress`, called as JSONP. It is public domain, needs no key, and understands intersections such as "Sierra Ave & Baseline Ave". It is not a true type-ahead service, but it returns matches while typing after the debounce.
- Nominatim was not used, because its usage policy forbids client-side autocomplete.
- The typed text always lets the person continue without picking a suggestion or dropping a pin (cross streets).

### Endpoint
`window.IENN_PLANTING_HELP_ENDPOINT` in `planting-help.html`. This preview points at Lobo's STAGING id:
`https://script.google.com/macros/s/AKfycbxeY9KZd2R_QC6EyYGoE1unwAuG-MtdOXIHfea00hY_8pP_WOncHKiN86wL7c7LZeUv/exec`
If it is set to "", the page runs in preview mode: nothing is sent, the payload is logged to the console, and the confirmation is shown.
POST sends the JSON string with no custom headers, so the browser sends `Content-Type: text/plain;charset=UTF-8` and there is no CORS preflight. This is the same pattern as shop.js. Apps Script replies with a 302, which fetch follows.

### Payload contract (JSON)
```
{
  lat: number | null,
  lng: number | null,
  pinSource: "gps" | "search" | "drag" | "none",
  addressText: string,      // the picked suggestion label; or the typed text when there is no pin and nothing was picked
  crossStreets: string,     // typed text that was not picked from suggestions (also filled when there is no pin)
  yardPart: "front" | "back" | "side",
  water: "hose" | "drip" | "none" | "not sure" | "",
  budget: "<500" | "500-1500" | "1500+" | "",
  notes: string,
  shareOk: boolean,
  name: string,
  email: string,
  phone: string,
  src: string,              // from ?src=, kept for the whole flow (sessionStorage)
  hp: string,               // honeypot; non-empty means spam
  photo: { name, type: "image/jpeg", dataBase64 } | null,   // resized client-side to max 1600 px, JPEG
  userAgent: string,
  submittedAt: string       // ISO time
}
```
No `action` field.
Reply: `{ok:true,id:"PH-YYYYMMDD-xxxx",status:"received"}` or `{ok:true,id:"PH-YYYYMMDD-xxxx",status:"waitlist"}`, and the confirmation shows the id as "Reference: …".
Errors `{ok:false,error}` are mapped to gentle messages, and the person's input is kept:
- missing_location: back to screen 1
- missing_area, invalid_area: back to screen 2
- invalid_photo, photo_too_large: back to screen 3
- missing_contact, invalid_email, invalid_phone, rate_limited, busy, server: shown on screen 4

Honeypot: if it is filled, the page still sends the payload, including `hp`, so the server can drop it (staging returns a fake success). The page does not show the confirmation.

### Staging test submits (Dec 31, 2026, about 10:45 AM PT)
Two real submits to the staging id only, both with notes "TEST — Robo preview":
1. Search pin plus photo, back, drip, 500-1500, email inlandempirenativenursery@gmail.com gave `PH-20261231-ser3`.
2. Cross streets only, front, not sure, 1500+, phone 909-555-0142 gave `PH-20261231-jb3e`.

### Notes for Lobo / Yuki
- The photo input takes one photo, and Yuki's v2 single-photo hint is in use. Yuki notes the backend accepts up to 3 photos; supporting more needs a frontend payload change if Eric wants multi-photo.
- When a pin comes from GPS, `addressText` is empty unless the person typed something.
- For cross streets typed without picking a suggestion, the same text goes in both `addressText` and `crossStreets`.

---

## Earlier notes (catalog refresh, from main)


Status: PREVIEW — waiting on Eric's yes; not live.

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

## Earlier notes retained from the menu preview


Status: PREVIEW — waiting on Eric's yes; not live.

# Order-tier pixel plants (Dec 31, 2026)

Preview: https://6b36feff594965637ee27645--ienn-pr62-preview-1106.netlify.app/order.html?tierpreview=225
Branch: preview/order-tiers-1231
Base / rollback: origin/main 6e51c977c5963268e438e841bb60fde94e2eb4e9

- Yuki's pixel plants grow once after a successful order, based on the tax-included total shown on confirmation: under $45 existing rotating blooms, $45 poppy, $90 brittlebush, $135 splendid mariposa lily, $180 big berry manzanita, $225 coast live oak with California sister butterfly.
- Reopening View my order shows the regular bloom. Reduced motion shows the final plant and label without the butterfly.
- Preview-only review helper: order.html?tierpreview=NN. Enabled only with that flag on localhost and the ienn-pr62-preview-1106 Netlify preview hosts. It sends and stores nothing and is disabled on production hosts.
- On narrow phones, the butterfly's final upward exit stays to the left of the close button. Plant and butterfly sizes are unchanged.

## Earlier change

## Agent-readable plant catalog: per-size availability (Dec 31, 2026)

Preview: https://6b36909a79f098bde222b349--ienn-pr62-preview-1106.netlify.app/order.html
Draft PR: #113 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/113
Branch: preview/catalog-per-size-1231
Rollback: origin/main b014dd8 (nothing is live from this branch; to undo after a future merge, revert the merge commit on main).

### What changed
- index.html and order.html: each size shown on the card now carries its own availability word in the plain-text catalog, e.g. "Narrowleaf milkweed — Asclepias fascicularis — 4-inch: In stock; 1-gal: Available on request". Previously one word per plant hid differences between sizes.
- The catalog remains inside the same `<noscript>` block right after `#plant-list`, between `<!-- CATALOG:START -->` and `<!-- CATALOG:END -->`. Plant order, the "as of <date>" line and the live shop link are unchanged.
- No prices, no stock counts, no addresses. Names use the site's own display-name mapping; hidden plants are skipped; sizes mirror the card (untracked 2" / Tree pot on-request sizes are not listed).
- Plants with no shown sizes remain "Coming soon". Labels follow the card: In stock, Only a few left, Available on request.
- No JS/CSS touched, so no cache tags bumped.

### Why this is not cloaking
`<noscript>` content is shown to any browser with JavaScript off and is present in the raw HTML for every client. Nothing is hidden from users and shown only to crawlers, and no CSS hides it. With JavaScript on, browsers do not render `<noscript>` contents, so shoppers see the unchanged shop.

### How the catalog stays current
It is a snapshot written at build time. To refresh:
1. On this branch (or a new preview branch from main): `node tools/build-catalog.js` (fetches the live feed, read-only, and rewrites the marked region in both pages).
2. `node tools/build-catalog.js --check` exits 1 if the pages are out of date with the feed (ignores the date line).
3. Review `git diff`, run `node tests/build-catalog.test.js`, then ship through the normal path: draft preview -> Eric's OK -> merge.
No automation commits to main. A future scheduled job could open a PR with the refreshed catalog for review; not built.

### Verification (Dec 31, 2026, analytics + GoatCounter blocked, script.google.com POSTs blocked)
- Raw HTML of preview index.html and order.html: 32 plants each inside <noscript>, with per-size availability. No prices, stock counts or address in the block.
- 24 size labels checked against the preview cards by selecting each size: all match.
- order.html at 390x844 with JavaScript on, full page, animations disabled, preview banner hidden: pixel-identical to live (0 differing pixels). 0 page errors.
- Tests: no new failures; the same 6 pre-existing failures (apps-script, display-name-penstemon, low-stock-flag, photo-shells, plant-health-policy, quick-wins). tests/build-catalog.test.js passes.

### Earlier live change: homepage hummingbird and contact wording (Dec 31, 2026)

Preview: https://6b36aeb2a76784610e78cfe7--ienn-pr62-preview-1106.netlify.app/index.html
Draft PR: #118 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/118
Branch: preview/hummingbird-we-1231
Base / rollback: origin/main d87dd9b

- Standardized contact wording on order.html, pickup-info.html, plant-care.html and care/index.html. Apps Script untouched.
- Three logo taps within 1.5 seconds on the homepage show Yuki's Anna's hummingbird once per session, using the original 4x PNG frames.
- The bird is a fixed transparent overlay across the tagline and rises above the About us link. It does not add space or move page content. The bird is 48 px below 700 px viewport width and 60 px otherwise.
- Code and art load only after the third tap. No sound. Reduced motion shows a still bird for 1.5 seconds, then fades for 0.4 seconds.
- Unit tests: 31 passed; only the 6 pre-existing failures remain.

### Earlier change: cleaner shop cards (merged in PR #116)

### Cleaner shop cards: retail-ready sizes only, Notify me for 1-gallon, Coming soon at the bottom (Dec 31, 2026)

Preview: https://6b36a9e55babf6babc348639--ienn-pr62-preview-1106.netlify.app/order.html
Draft PR: #116 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/116
Branch: preview/clean-cards-1231
Rollback: origin/main 9dd9737

### Update (Dec 31, 2026, 11 AM PT)
- Removed the thumb trait filter row (Pollinators, Fragrant, Full sun, Low water), its JS handlers and CSS from order.html and index.html. Category chips and Curated Sets remain.
- Removed unused legacy request labels from the frontend and the dashed request-size CSS. In-stock size buttons show only size and price. Unrelated pickup wording remains.
- Cache tags: shop.js, shop.css, shop-settings.js, site-delight.js and plant-search.js ?v=cc1231b. notify-me.js unchanged (?v=cc1231).
- Updated tests: site-delight, mobile-order-ux, clean-cards (cache tag), card-carousel-fix (cache tag), the test for the removed homepage announcement (allows only legacy request CSS removal).
- Verified deployed preview at 390x844 on order.html and index.html with analytics and non-GET requests blocked: 0 console errors, no horizontal overflow, all 32 cards loaded, plants visible on open. Chaparral yucca shows only "Notify me when available".
- Unit tests: 31 passed; only the 6 pre-existing failures remain.
- Comparison: preview-shots/side-by-side-clean-cards-b-390x844.png

### Footer update (Dec 31, 2026)
- Removed Andrew from the index.html and about.html footers and from the shop.js Ask us note. Footer now shows the nursery phone and plants@ email; existing contact and social links kept.
- shop.js cache tag: ?v=cc1231c. Other assets unchanged from the previous update.

### What changed
- shop.js: cards show only retail-ready sizes (qty > 0). Young-stock "Available on request" sizes (qty 0 + canRequest) are no longer shown or addable; tray lines and prefill links drop them too. Low-stock badge logic unchanged.
- shop.js sort: two tiers. Plants with a retail-ready size first, then plants with nothing buyable ("Coming soon"), feed order within each tier (photo-first tie-break kept as before).
- notify-me.js: Notify me only for the 1-gallon. A plant with some retail-ready size shows "Notify me when available · 1-gallon sold out" only when its 1-gallon is not retail-ready. A plant with nothing retail-ready keeps one "Notify me when available" button, and the signup is recorded for the 1-gallon (was "any"). Never for 4-inch, 2-inch or Tree pot.
- tools/build-catalog.js: noscript catalog mirrors the new card rules and order (folds in draft PR #115's feed sync). index.html and order.html regenerated from the live feed.
- Cache tags: shop.js and notify-me.js ?v=cc1231.
- Backend (Apps Script, sheet) untouched. Prices, badges, Curated Sets, info folds and checkout unchanged.

### Earlier verification of the first preview (Dec 31, 2026, 390x844, analytics + GoatCounter blocked, all non-GET requests blocked)
- 0 page errors on preview index.html and order.html. Plants visible on open (order.html: 4 cards partly or fully in view).
- Order on both pages: 8 active plants (White sage, Black sage, Southern bush monkeyflower, Narrowleaf milkweed, Datura, Bush sunflower, Sugarbush, Deergrass), then 24 Coming soon plants starting with Yarrow, California buckwheat, ... Chaparral yucca.
- No "Available on request" text on any card.
- 1-gallon Notify me on Narrowleaf milkweed and Datura ("· 1-gallon sold out"); all 24 Coming soon cards have one Notify me button recorded for the 1-gallon.
- Seeded tray with Narrowleaf milkweed 1-gal (on request) and Chaparral yucca 4-inch kept only Bush sunflower 4-inch. Prefill link for milkweed 1-gal added nothing; Datura 4-inch was added. Add to tray on White sage 1-gal worked.
- Raw noscript catalog on both pages matches the card order (32 plants), no "Available on request", no prices, counts or address.
- Tests: only the 6 pre-existing failures. tests/clean-cards.test.js passes.
- Screenshots in preview-shots/; side-by-side: preview-shots/side-by-side-clean-cards-390x844.png

Preview checks at 390x844 and 1280x800, normal and reduced motion: 0 console errors, no horizontal overflow, no overlap with buttons or links. CLS 0; sections, plant cards and footer below the header stayed in the same positions before, during and after playback.
