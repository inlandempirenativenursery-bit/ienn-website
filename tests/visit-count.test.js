/* Unit tests for visit-count.js: event names, field allowlist, and send-vs-skip hosts. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'visit-count.js'), 'utf8');
const settings = fs.readFileSync(path.join(__dirname, '..', 'shop-settings.js'), 'utf8');
const shop = fs.readFileSync(path.join(__dirname, '..', 'shop.js'), 'utf8');

function memoryStorage() {
  const m = {};
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); },
    removeItem: (k) => { delete m[k]; }
  };
}

function load(opts) {
  opts = opts || {};
  const sent = [];
  const store = opts.store || memoryStorage();
  const ctx = {
    IENN_VISIT_COUNT: undefined,
    location: { hostname: opts.hostname || 'localhost', search: opts.search || '' },
    sessionStorage: store,
    window: { goatcounter: { count: (ev) => sent.push(ev) } },
    document: undefined,
    globalThis: undefined
  };
  ctx.window.location = ctx.location;
  ctx.window.sessionStorage = store;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(settings + '\n' + src, ctx);
  if (opts.siteId !== undefined) ctx.IENN_VISIT_COUNT.siteId = opts.siteId;
  return { ctx, sent, store };
}

// site code is set; live hosts would send; preview/localhost never send
const fresh = load();
assert.strictEqual(fresh.ctx.IENN_VISIT_COUNT.siteId, 'inlandempirenativenursery');
assert.strictEqual(fresh.ctx.iennVisitCountSiteId(), 'inlandempirenativenursery');
assert.strictEqual(fresh.ctx.iennVisitCountShouldSend('www.inlandempirenativenursery.com'), true);
assert.strictEqual(fresh.ctx.iennVisitCountShouldSend('inlandempirenativenursery.com'), true);
assert.strictEqual(fresh.ctx.iennVisitCountShouldSend('inlandempirenativenursery-bit.github.io'), true);
assert.strictEqual(fresh.ctx.iennVisitCountShouldSend('localhost'), false);
assert.strictEqual(fresh.ctx.iennVisitCountShouldSend('ienn-pr62-preview-1106.netlify.app'), false);

const live = load({ hostname: 'www.inlandempirenativenursery.com' });
assert.strictEqual(live.ctx.iennVisitCountShouldSend(), true);
assert.strictEqual(live.ctx.iennVisitCountShouldSend('www.inlandempirenativenursery.com'), true);
['localhost', '127.0.0.1', 'ienn-pr62-preview-1106.netlify.app', 'deploy-preview-99--x.netlify.app', ''].forEach((h) => {
  assert.strictEqual(live.ctx.iennVisitCountShouldSend(h), false, 'must not send on ' + h);
});

// events: allowlisted names, slug only, personal fields dropped
live.ctx.__iennVisitLog = [];
function plain(v) { return JSON.parse(JSON.stringify(v)); }   // vm objects are a different realm
const ev = live.ctx.iennVisitEvent('added-to-tray', {
  slug: 'White-Sage',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '9095550100',
  notes: 'please hide the order',
  address: '123 Example Street',
  pickup: 'Fontana (near Sierra & Baseline) · Saturdays 10 a.m. – 2 p.m.'
});
assert.deepStrictEqual(plain(ev), { name: 'added-to-tray', slug: 'white-sage' });
assert.deepStrictEqual(Object.keys(ev).sort(), ['name', 'slug']);
assert.deepStrictEqual(plain(live.ctx.__iennVisitLog[0]), plain(ev));
assert.deepStrictEqual(plain(live.sent), [{ path: 'added-to-tray:white-sage', event: true }]);
assert.ok(!JSON.stringify(live.sent).includes('Ada'));
assert.ok(!JSON.stringify(live.sent).includes('ada@'));
assert.ok(!JSON.stringify(live.sent).includes('9095550100'));
assert.ok(!JSON.stringify(live.sent).includes('Example Street'));
assert.ok(!JSON.stringify(live.sent).includes('123 Example'));

// bad / missing slugs are omitted; unknown events are ignored
assert.strictEqual(live.ctx.iennVisitEvent('not-a-real-event', { slug: 'yarrow' }), null);
assert.deepStrictEqual(plain(live.ctx.iennVisitEvent('order-form-opened', { slug: '../etc/passwd', name: 'x' })), { name: 'order-form-opened' });
assert.deepStrictEqual(plain(live.ctx.iennVisitEvent('order-submitted', { email: 'a@b.c' })), { name: 'order-submitted' });
assert.deepStrictEqual(live.ctx.iennVisitEventPath({ name: 'plant-link', slug: 'yarrow' }), 'plant-link:yarrow');
assert.ok(!live.ctx.iennVisitEventPath({ name: 'order-submitted' }).startsWith('/'));

// localhost records the log but does not send, even with a siteId
const local = load({ hostname: 'localhost', siteId: 'ienn' });
local.ctx.iennVisitEvent('plant-link', { slug: 'yarrow' });
assert.deepStrictEqual(plain(local.ctx.__iennVisitLog), [{ name: 'plant-link', slug: 'yarrow' }]);
assert.deepStrictEqual(plain(local.sent), []);

// hooks exist in shop.js; order-submitted fires only after a successful reply, with no form fields
assert.ok(shop.includes('iennVisitEvent("added-to-tray", { slug: p.id })'));
assert.ok(shop.includes('iennVisitEvent("added-to-tray", { slug: x.id })'));
assert.ok(shop.includes('iennVisitEvent("order-form-opened")'));
assert.ok(shop.includes('iennVisitEvent("plant-link", { slug: p.id })'));
const submit = shop.slice(shop.indexOf('form.addEventListener("submit"'));
const sentAt = submit.indexOf('iennVisitEvent("order-submitted")');
const okAt = submit.indexOf('if (r.ok)');
assert.ok(sentAt > okAt && sentAt > 0, 'order-submitted must run only after r.ok');
assert.ok(!submit.slice(sentAt, sentAt + 80).includes('f.name'));
assert.ok(!submit.slice(sentAt, sentAt + 80).includes('f.email'));

// public pages load the script; confirm.html (order id + token in the URL) does not
const root = path.join(__dirname, '..');
['index.html', 'order.html', 'about.html', 'credits.html', 'pickup-info.html', 'plant-care.html'].forEach((f) => {
  const html = fs.readFileSync(path.join(root, f), 'utf8');
  assert.ok(html.includes('visit-count.js?v=vc1215card'), f + ' should load visit-count.js');
});
assert.ok(fs.readFileSync(path.join(root, 'care/index.html'), 'utf8').includes('/visit-count.js?v=vc1215card'));
const confirm = fs.readFileSync(path.join(root, 'confirm.html'), 'utf8');
assert.ok(!confirm.includes('visit-count.js'), 'confirm.html must not load visit counting');
assert.ok(shop.includes('k === "plant" || k === "src"'), 'prefill skips src the same way it skips plant');

// source tags: whitelist only, never free text; attributed extras; sessionStorage only
assert.deepStrictEqual(Array.from(live.ctx.IENN_VISIT_SOURCES), ['ig', 'fb', 'email', 'qr', 'card']);
assert.deepStrictEqual(['ig','fb','email','qr','card'].map((s) => live.ctx.iennVisitSanitizeSrc(s)), ['ig','fb','email','qr','card']);
assert.strictEqual(live.ctx.iennVisitSanitizeSrc(' CARD '), 'card');
assert.strictEqual(live.ctx.iennVisitSanitizeSrc('IG'), 'ig');
assert.strictEqual(live.ctx.iennVisitSanitizeSrc(' fb '), 'fb');
['instagram', 'ig-story', 'https://x', 'campaign-hello', 'yarrow', '1'].forEach((s) => {
  assert.strictEqual(live.ctx.iennVisitSanitizeSrc(s), '', 'dropped: ' + s);
});

const tagged = load({ hostname: 'www.inlandempirenativenursery.com', siteId: 'ienn', search: '?plant=yarrow&src=ig' });
assert.strictEqual(tagged.ctx.iennVisitCaptureSrc(), 'ig');
assert.strictEqual(tagged.store.getItem('ienn-visit-src'), 'ig');
assert.deepStrictEqual(plain(tagged.ctx.__iennVisitLog), [{ name: 'src', src: 'ig' }]);
assert.deepStrictEqual(plain(tagged.sent), [{ path: 'src:ig', event: true }]);
const plant = tagged.ctx.iennVisitEvent('plant-link', { slug: 'yarrow', src: 'please-ignore-this' });
assert.deepStrictEqual(plain(plant), { name: 'plant-link', slug: 'yarrow', src: 'ig' });
assert.deepStrictEqual(plain(tagged.sent).map((e) => e.path), ['src:ig', 'plant-link:yarrow', 'plant-link-ig:yarrow']);
tagged.ctx.iennVisitEvent('added-to-tray', { slug: 'yarrow' });
tagged.ctx.iennVisitEvent('order-form-opened');
tagged.ctx.iennVisitEvent('order-submitted');
assert.deepStrictEqual(plain(tagged.sent).map((e) => e.path), [
  'src:ig', 'plant-link:yarrow', 'plant-link-ig:yarrow',
  'added-to-tray:yarrow', 'added-to-tray-ig:yarrow',
  'order-form-opened', 'order-form-opened-ig',
  'order-submitted', 'order-submitted-ig'
]);
assert.ok(!JSON.stringify(tagged.sent).includes('please-ignore'));

// business card QR scans: ?src=card is remembered and attributed like ig
const card = load({ hostname: 'www.inlandempirenativenursery.com', siteId: 'ienn', search: '?plant=yarrow&src=card' });
assert.strictEqual(card.ctx.iennVisitCaptureSrc(), 'card');
assert.strictEqual(card.store.getItem('ienn-visit-src'), 'card');
assert.deepStrictEqual(plain(card.ctx.__iennVisitLog), [{ name: 'src', src: 'card' }]);
assert.deepStrictEqual(plain(card.sent), [{ path: 'src:card', event: true }]);
card.ctx.iennVisitEvent('plant-link', { slug: 'yarrow' });
card.ctx.iennVisitEvent('added-to-tray', { slug: 'yarrow' });
card.ctx.iennVisitEvent('order-form-opened');
card.ctx.iennVisitEvent('order-submitted');
assert.deepStrictEqual(plain(card.sent).map((e) => e.path), [
  'src:card', 'plant-link:yarrow', 'plant-link-card:yarrow',
  'added-to-tray:yarrow', 'added-to-tray-card:yarrow',
  'order-form-opened', 'order-form-opened-card',
  'order-submitted', 'order-submitted-card'
]);
const cardOnly = load({ hostname: 'www.inlandempirenativenursery.com', siteId: 'ienn', search: '?src=card' });
assert.strictEqual(cardOnly.ctx.iennVisitCaptureSrc(), 'card');
assert.strictEqual(cardOnly.store.getItem('ienn-visit-src'), 'card');
assert.deepStrictEqual(plain(cardOnly.sent), [{ path: 'src:card', event: true }]);
const cardNext = load({ hostname: 'www.inlandempirenativenursery.com', siteId: 'ienn', search: '', store: cardOnly.store });
assert.strictEqual(cardNext.ctx.iennVisitCaptureSrc(), 'card');
cardNext.ctx.iennVisitEvent('added-to-tray', { slug: 'yarrow' });
assert.deepStrictEqual(plain(cardNext.sent).map((e) => e.path), ['added-to-tray:yarrow', 'added-to-tray-card:yarrow']);
const cardPreview = load({ hostname: 'ienn-pr62-preview-1106.netlify.app', search: '?src=card' });
assert.strictEqual(cardPreview.ctx.iennVisitCaptureSrc(), 'card');
assert.strictEqual(cardPreview.store.getItem('ienn-visit-src'), 'card');
assert.deepStrictEqual(plain(cardPreview.sent), []);

// invalid src is ignored and does not overwrite a saved source
const kept = load({ hostname: 'www.inlandempirenativenursery.com', siteId: 'ienn', search: '?src=instagram-campaign', store: tagged.store });
assert.strictEqual(kept.ctx.iennVisitCaptureSrc(), 'ig');
assert.strictEqual(kept.store.getItem('ienn-visit-src'), 'ig');
assert.ok(!(kept.ctx.__iennVisitLog || []).some((e) => e.name === 'src'));
assert.deepStrictEqual(plain(kept.sent), []);

const junk = load({ hostname: 'www.inlandempirenativenursery.com', siteId: 'ienn', search: '?src=free-text-campaign' });
assert.strictEqual(junk.ctx.iennVisitCaptureSrc(), '');
assert.strictEqual(junk.store.getItem('ienn-visit-src'), null);
assert.deepStrictEqual(junk.ctx.__iennVisitLog || [], []);
junk.ctx.iennVisitEvent('plant-link', { slug: 'yarrow' });
assert.deepStrictEqual(plain(junk.sent), [{ path: 'plant-link:yarrow', event: true }]);

console.log('visit-count: all passed');
