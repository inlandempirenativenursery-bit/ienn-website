# Visit counting (preview)

Privacy-friendly counts of shop visits and the order funnel. Recommended provider: **GoatCounter** (see below). This is a preview: `IENN_VISIT_COUNT.siteId` is set to the public site code `inlandempirenativenursery` (endpoint `https://inlandempirenativenursery.goatcounter.com/count`). Nothing is sent from preview hosts or localhost. Counts go to that endpoint only after this change is merged to `main` (not part of this preview) and only on the live shop hosts.

Existing Cloudflare Web Analytics page-view beacons on some pages stay as they are. They do not cover the custom events below. After GoatCounter is live, Eric can decide whether to keep or remove the Cloudflare snippet.

## What is counted

- **Page views** (GoatCounter built-in), on the public pages that load `visit-count.js`: `index.html`, `order.html`, `about.html`, `credits.html`, `pickup-info.html`, `plant-care.html`, and `care/index.html`.
- **plant-link** — a `?plant=<slug>` link landed on a real shop card. Field: `slug` only (the card id, after any rename alias).
- **added-to-tray** — a plant was added to the tray (immediate Add, or a queued Add that succeeded after a fresh-stock check). Field: `slug` only.
- **order-form-opened** — the checkout drawer opened. Count only.
- **order-submitted** — the order request succeeded (`r.ok`). Count only (an optional slug is allowed; no form fields).

GoatCounter records each custom event under the path `event-name` or `event-name:slug` (for example `plant-link:yarrow`). That path is the event name; it does not start with `/`.

## Story source tags (`src`)

Story and campaign links can add `src` so Instagram, Facebook, email, QR, and business card visits can be told apart. Only these values are counted (case-insensitive): `ig`, `fb`, `email`, `qr`, `card`. Anything else is ignored — free text is never recorded.

Link format for Sofi (and anyone writing story links):

```
https://www.inlandempirenativenursery.com/order.html?plant=yarrow&src=ig
```

`index.html?plant=yarrow&src=ig` works the same. Use `src=fb`, `src=email`, `src=qr`, or `src=card` for the other sources. Business card QR codes use `order.html?src=card`. The shop treats `src` like `plant`: it is never used to prefill the tray.

When a whitelisted `src` is on the URL, we also send `src:ig` (once for that landing). The value is remembered in `sessionStorage` under `ienn-visit-src` (this tab only, no cookies) so later funnel steps on the same visit stay attributed even after the query string is gone.

Base events still fire, so totals do not depend on filtering by source. The attributed extras are:

| When | Base event (always) | Attributed extra (if `src` is known) |
|---|---|---|
| `?src=ig` on the URL | — | `src:ig` |
| Plant-link landing | `plant-link:yarrow` | `plant-link-ig:yarrow` |
| Added to tray | `added-to-tray:yarrow` | `added-to-tray-ig:yarrow` |
| Order form opened | `order-form-opened` | `order-form-opened-ig` |
| Order submitted | `order-submitted` | `order-submitted-ig` |

The source is a suffix on the event name (`-ig`, `-fb`, `-email`, `-qr`, `-card`). The plant slug, when there is one, still comes after a colon.

## What is not counted

- No cookies, no fingerprint for analytics, and no cookie banner. The optional story source is stored in sessionStorage only (`ienn-visit-src`), never in a cookie, and only if it is one of `ig`, `fb`, `email`, `qr`, or `card`.
- No names, emails, phone numbers, notes, payment method, or addresses.
- No pickup details.
- `confirm.html` is not tagged (its URL carries an order id and a one-time token).
- Apps Script and the inventory feed are untouched. Counts are never sent to the order backend.
- Preview hosts (Netlify drafts, and any host that is not the live shop) and localhost never send, even with the site code set. The GoatCounter script is not loaded on those hosts. GoatCounter also ignores localhost unless `allow_local` is set; this code never sets that.

## How to turn it off

1. In `visit-count.js`, set `IENN_VISIT_COUNT.siteId` to `""`. The helper script still loads (a few kilobytes) but does not fetch GoatCounter or send events.
2. Or remove the `<script src="visit-count.js?v=vc1215card">` tags from the pages.

## How to turn it on (after this preview is approved)

The GoatCounter account and public site code are already in `visit-count.js` (`inlandempirenativenursery` → `https://inlandempirenativenursery.goatcounter.com/count`). Merge only after Eric’s OK. Do not deploy with Netlify `--prod`; production is GitHub Pages from `main`. Preview hosts and localhost will still send nothing.

In the GoatCounter dashboard, set the site’s domain (Settings) to `www.inlandempirenativenursery.com` if it is not already, so the “view site” / `#toggle-goatcounter` link points at the live shop. GoatCounter does not need an allowed-domains list for the beacon; this site already sends only from the live hosts. Optionally add your own IP under **Settings → Tracking → Ignore IPs** so your visits are not counted. Custom events do not need to be registered ahead of time: they show up as paths such as `plant-link:yarrow` and `src:ig`.

Hosted GoatCounter is currently free for reasonable public use, including a small or medium business. Sending millions of pageviews a day is not. Donations via GitHub Sponsors are optional. Terms and privacy: [terms](https://www.goatcounter.com/terms), [privacy](https://www.goatcounter.com/help/privacy) (checked 5 Dec 2026).

## Options considered (checked 5 Dec 2026)

| Option | Cost | Custom events | Account | Notes |
|---|---|---|---|---|
| **GoatCounter** (recommended) | Free for reasonable public use; donations optional | Yes, `goatcounter.count({ path, event: true })` | Yes — Eric must create it | ~3.5 KB gzip, async, no cookies, no personal data stored. Best fit for plant-link slugs and funnel counts. |
| Plausible | 30-day trial, then **$9/month** Starter at 10k monthly pageviews ($14 Growth, $19 Business). Higher volume costs more | Yes; custom events count toward the pageview cap | Yes — paid account after the trial | Also cookieless and light, but paid from day 31 for a small shop. |
| Cloudflare Web Analytics | Free, JS beacon only (no CDN required) | No useful custom events for Add / order form / submit | A Cloudflare account already exists for the current page-view snippet | Already live for page views on some pages. Does not answer “which plant links” or funnel steps. This preview does not add Cloudflare as a CDN. |
| Self-hosted analytics | Server and upkeep | Varies | N/A | Too heavy for this site. |

## Tests

- `node tests/visit-count.test.js`
- `NODE_PATH=… node tests/visit-count.e2e.js` (Playwright). Confirms event names, source tagging, non-whitelisted `src` values dropped, no cookies, prefill untouched, no personal fields, and no GoatCounter requests from localhost.
