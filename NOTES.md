Status: PREVIEW — unlinked, noindex; copy final; five-stage submit moment with Yuki's redrawn frames; reply promise is within 3 business days; waitlist confirmation and scope fine print included; merged current main (7cf5b16, including agent-readable step 2) and updated footer, Dec 31, 2026, 5:34 PM PT; waiting on Lobo's production endpoint and Eric's yes. Not live.

# Planting Help intake page (preview, Dec 31, 2026)

- Preview: https://6b37029ce4a23f6cf9fbc9f4--ienn-pr62-preview-1106.netlify.app/planting-help.html
- Draft PR: #117 https://github.com/inlandempirenativenursery-bit/ienn-website/pull/117
- Branch: preview/planting-help-1231
- Rollback: origin/main 9dd9737. Nothing from this branch is live. Do not merge, do not deploy to production.
- Page: `planting-help.html` + `planting-help.css` + `planting-help.js`. Leaflet 1.9.4 is self-hosted in `assets/leaflet/` (BSD-2-Clause, LICENSE included). No build step.
- `<meta name="robots" content="noindex,nofollow">`. Not in sitemap.xml, not in robots.txt, not linked from any page, menu, or footer.
- Phase 2 (the dossier script) is not part of this work.

## Copy
Yuki's copy draft v2 (with Eric's 10:44 AM PT answers) is pasted exactly into the COPY object at the top of planting-help.js. Its keys match the labels in:
/workspace/yuki/2026-12-31-planting-help/copy.md
- Final hero copy: Eric picked Yuki's option 3 at 11:02 AM PT. page.headline: "Reimagine your garden with California natives." page.subhead: "Tell us about your spot, and we'll suggest plants that fit." page.cta: "Begin". The internal page.headline.status note is final and is not rendered.
- "Free to request." was removed entirely. The submit button reads "Request".
- The photo is optional and the form takes one photo; it uses step3.photo.hint. photo_hint_multi is stored but unused.
- The confirmation shows confirm.a.title / confirm.a.body (Yuki's recommended option A). CONFIRM_OPTION switches to "b".
- Eric approved at 5:15 PM PT on Dec 31 changing the reply promise from "within 48 hours" to "within 3 business days". Yuki's updated copy is applied to confirm.a.body, confirm.b.body, thanks.a.body and thanks.b.body. Lobo still needs to update the automatic thank-you sent by his endpoint.
- nav.planting_help and footer.planting_help exist as keys but are not rendered, because the page stays unlinked.
- thanks.* is the automatic thank-you that Lobo's endpoint sends. It is not shown on the page, and changing it here does not change what the endpoint sends.
- v2 check at 390x844: mocked submit only, no new staging submits; 0 errors, no horizontal overflow, v2 copy rendered.
- No AI, bot, chatbot, concierge, or landscape architect wording. No pickup street address.

## Submit moment
Eric approved building Yuki's submit moment (Dec 31, 11:08 AM PT). Spec: /workspace/yuki/2026-12-31-planting-help/submit-moment-concept.md.
- Starts only after a successful submit (or the empty-endpoint preview confirmation). The confirmation appears immediately and never waits for the animation. On an error, nothing plays.
- Eric asked for a slower grow with more steps (Dec 31, 11:14 AM PT). With Yuki's 11:21 AM PT timings: the pin fades into the existing pixel sprout at 300 ms, then small at 1100 ms, medium at 1900 ms, budding at 2700 ms and flowering at 3700 ms. The flowering plant stays, and the seasonal label appears together with the flowering frame at 3700 ms, as in Yuki's spec and prototype. Each stage uses a 180 ms eased crossfade, included in its hold.
- All small, medium, budding and flowering frames, for every season, are Yuki's own exports from /workspace/yuki/2026-12-31-planting-help/pixel-src/seasonal/seasonal-frames.json. Updated to Yuki's redrawn small, medium and budding frames. No frames were derived. The sprout art is unchanged and is displayed at the same 3 px per art pixel as the other frames. Tapping the grown plant three times brings one pollinator, once per visit.
- With prefers-reduced-motion, the grown plant, label and confirmation appear at once, and the pollinator appears still.
- ?season=winter|spring|summer|fall or ?month=1..12 previews a season; season takes precedence.
- Background is a plain sand panel, as in Yuki's prototype, with no address and no satellite tile. No replay button, sound or confetti.
- planting-help-moment.js loads asynchronously after the page loads. Art is inline SVG; no image requests.
- Five-stage check with mocked submits at 390x844 across all four seasons: 0 errors, no overflow. The thank-you was painted 32–34 ms after the mocked success, and the label appeared with flowering at 3704–3707 ms. Each stage's drawn height was greater than the previous stage's in every season. Screenshots and recording: preview-shots/submit-moment-*.

## Waitlist confirmation and scope (Dec 31, 2026)
- Eric approved the waitlist at 5:22 PM PT. A successful reply (`ok: true`) showing `status` equal to "waitlist" (case-insensitive) displays `waitlist.screen.title` and `waitlist.screen.body`; "received", a missing status, or any other status displays the normal thank-you. Detection is in `isWaitlistReply` in planting-help.js. The existing default CORS POST reads the JSON, and the five-stage animation and timing are unchanged.
- Failed, unparseable, and error replies keep the existing error messages and the person's input.
- The form shows Yuki's `scope.fineprint` directly under the main form button, using the existing muted fine-print style.
- Mocked mobile checks at 390x844 (10 cases): passed; successful confirmations painted about 32 ms after the reply. Screenshots: preview-shots/waitlist-confirm-mobile.png and preview-shots/scope-fineprint-mobile.png.
- Repo tests before merging current main retained six known failures; see the later forward-merge results below.

## Forward merge of main (Dec 31, 2026)
Forward-merged origin/main 7cf5b161403bdaee6cb0040dbc52ac1feeeb4ed7 (cleaner cards, hummingbird and contact wording, order-tier plants, and agent-readable step 2). The Planting Help footer now uses the same contact line as main. No conflict in the site files; the NOTES conflict kept this preview's status and main's history.
Footer screenshot: preview-shots/footer-after-main-merge.png.
After merging: 32 repo test files passed; only the six known failures remain. Catalog check: 32 plants, 0 file/region(s) out of date. The Planting Help endpoint remains the staging endpoint until Lobo provides production.

## Map tiles
USGS The National Map, "USGS Imagery Only": `https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}`. No key.
- Terms: USGS says National Map map services and data "are free and in the public domain. There are no restrictions", and asks for the credit "Map services and data available from U.S. Geological Survey, National Geospatial Program." (https://www.usgs.gov/faqs/what-are-terms-uselicensing-map-services-and-data-national-map). The service is mostly NAIP orthoimagery.
- Attribution shown on the map: "Imagery: USGS The National Map, USDA NAIP", plus Leaflet's own attribution.
- Limit: the cache tops out at zoom level 16 (about 2 m/pixel). Leaflet allows zooming to 19 by upscaling, so close zooms look soft. Esri World Imagery has sharper close zooms, but it is licensed under the Esri Master License Agreement, so it was not used.
- The notes suggested USGS NAIP as the public-domain base, which is why this source was chosen.

## Address search
- Primary: Photon by komoot, `https://photon.komoot.io/api/`, which supports search-as-you-type. Queries are debounced 350 ms, with a location bias at 34.06,-117.35 and bbox -117.95,33.40,-116.00,34.60 (western Riverside and San Bernardino counties). California results are listed first.
  - Terms: the Photon README says the demo server is "okay to also use this server in projects where you have very occasional searches", with no availability guarantee. A public intake form at beta volume fits that. If volume grows, self-host Photon. Data is © OpenStreetMap contributors (ODbL).
  - Photon answers 403 to browser requests whose Referer is a `*.netlify.app` host. It answers 200 for inlandempirenativenursery.com and inlandempirenativenursery-bit.github.io. On `*.netlify.app` preview hosts the page skips Photon and uses the fallback below.
- Fallback: US Census Bureau Geocoder, `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress`, called as JSONP. It is public domain, needs no key, and understands intersections such as "Sierra Ave & Baseline Ave". It is not a true type-ahead service, but it returns matches while typing after the debounce.
- Nominatim was not used, because its usage policy forbids client-side autocomplete.
- The typed text always lets the person continue without picking a suggestion or dropping a pin (cross streets).

## Endpoint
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

## Notes for Lobo / Yuki
- The photo input takes one photo, and Yuki's v2 single-photo hint is in use. Yuki notes the backend accepts up to 3 photos; supporting more needs a frontend payload change if Eric wants multi-photo.
- When a pin comes from GPS, `addressText` is empty unless the person typed something.
- For cross streets typed without picking a suggestion, the same text goes in both `addressText` and `crossStreets`.

---

# Earlier notes (catalog refresh, from main)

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
