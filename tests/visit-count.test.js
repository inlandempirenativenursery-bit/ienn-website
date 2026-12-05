/* Unit tests for visit-count.js: event names, field allowlist, and send-vs-skip hosts. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'visit-count.js'), 'utf8');
const settings = fs.readFileSync(path.join(__dirname, '..', 'shop-settings.js'), 'utf8');
const shop = fs.readFileSync(path.join(__dirname, '..', 'shop.js'), 'utf8');

function load(opts) {
  opts = opts || {};
  const sent = [];
  const ctx = {
    IENN_VISIT_COUNT: undefined,
    location: { hostname: opts.hostname || 'localhost' },
    window: { goatcounter: { count: (ev) => sent.push(ev) } },
    document: undefined,
    globalThis: undefined
  };
  ctx.window.location = ctx.location;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(settings + '\n' + src, ctx);
  if (opts.siteId !== undefined) ctx.IENN_VISIT_COUNT.siteId = opts.siteId;
  return { ctx, sent };
}

// siteId starts empty (placeholder)
const fresh = load();
assert.strictEqual(fresh.ctx.IENN_VISIT_COUNT.siteId, '');
assert.strictEqual(fresh.ctx.iennVisitCountShouldSend('www.inlandempirenativenursery.com'), false);

// live host + siteId: would send; preview/localhost never send
const live = load({ hostname: 'www.inlandempirenativenursery.com', siteId: 'ienn' });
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
  assert.ok(html.includes('visit-count.js?v=vc1205'), f + ' should load visit-count.js');
});
assert.ok(fs.readFileSync(path.join(root, 'care/index.html'), 'utf8').includes('/visit-count.js?v=vc1205'));
const confirm = fs.readFileSync(path.join(root, 'confirm.html'), 'utf8');
assert.ok(!confirm.includes('visit-count.js'), 'confirm.html must not load visit counting');

console.log('visit-count: all passed');
