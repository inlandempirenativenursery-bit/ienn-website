/* Unit tests: "Notify me when available" + seasonal newsletter opt-in (draft preview). */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const N = require('../notify-me.js');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };
const eq = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };

const OPT_IN = 'Send me seasonal availability notes when new native plants are ready\u2014just a few drops a year, no spam.';
const z = (key, qty, extra, canRequest) => ({ key, qty, extra: extra == null ? 0 : extra, canRequest: canRequest == null ? false : canRequest });

// ---- eligibility ----
const soldOutPlant = { id: 'desert-marigold', sizes: [z('2"', 0), z('4"', 0), { key: 'Tree pot', qty: null, extra: null, canRequest: false }, z('1 gal', 0)] };
eq(N.eligibility(soldOutPlant, true), { plant: true, sizes: ['1 gal'] }, 'fully sold-out plant -> plant-level notify, recorded for the 1-gallon');

const requestableOnly = { id: 'chaparral-yucca', sizes: [z('2"', 0), z('4"', 0, 3, true), { key: 'Tree pot', qty: null }, z('1 gal', 0, 1, true)] };
eq(N.eligibility(requestableOnly, true), { plant: true, sizes: ['1 gal'] }, 'only on-request sizes (qty 0 + canRequest) -> nothing retail-ready -> plant-level notify for the 1-gallon');

const youngReq = { id: 'california-buckwheat', sizes: [z('2"', 0, 1, true), z('4"', 0), { key: 'Tree pot', qty: null }, z('1 gal', 0)] };
const yr = N.eligibility(youngReq, true);
ok(yr && yr.plant === true, 'requestable young-stock 2" no longer counts as available -> plant-level notify');
eq(yr.sizes, ['1 gal'], 'notify recorded for the 1-gallon only');

const inStockMixed = { id: 'white-sage', sizes: [z('2"', 0), z('4"', 0), { key: 'Tree pot', qty: null }, z('1 gal', 27)] };
eq(N.eligibility(inStockMixed, true), null, 'in-stock 1-gallon with sold-out 4" -> no notify (Notify me is only for the 1-gallon)');
eq(N.eligibility({ id: 'nm', sizes: [z('2"', 0), z('4"', 5), { key: 'Tree pot', qty: null }, z('1 gal', 0, 2, true)] }, true), { plant: false, sizes: ['1 gal'] }, 'in-stock 4" with 1-gallon on request -> size-level notify for the 1-gallon');

const allIn = { id: 'yarrow', sizes: [z('2"', 0), z('4"', 25), { key: 'Tree pot', qty: null }, z('1 gal', 4)] };
eq(N.eligibility(allIn, true), null, 'all counted sizes in stock -> no notify');

const reqSize = { id: 'deergrass', sizes: [z('2"', 0), z('4"', 0, 16, true), { key: 'Tree pot', qty: null }, z('1 gal', 1, 8, true)] };
eq(N.eligibility(reqSize, true), null, 'in-stock 1-gallon -> no notify even if the 4" is on request');

const unknown = { id: 'x', sizes: [z('4"', null), z('1 gal', null)] };
eq(N.eligibility(unknown, true), null, 'unknown qty (null) is never treated as sold out');
eq(N.eligibility(soldOutPlant, false), null, 'no stock baseline (stock unknown) -> no notify');

// extra>0 with canRequest missing counts as requestable (same rule as stock-view.js)
eq(N.eligibility({ id: 'e', sizes: [{ key: '4"', qty: 0, extra: 2 }, { key: '1 gal', qty: 0, extra: 0 }] }, true), { plant: true, sizes: ['1 gal'] }, 'young stock (extra>0) is not retail-ready -> plant-level notify for the 1-gallon');

// ---- payload ----
const p = N.buildPayload({ email: '  Person@Example.COM ', plantSlug: 'california-sagebrush', size: 'any', newsletter: false, source: 'order-page', hp: '' });
eq(p, { kind: 'waitlist', email: 'person@example.com', plantSlug: 'california-sagebrush', size: 'any', newsletter: false, source: 'order-page', hp: '' }, 'payload shape matches spec, email trimmed + lowercased');
eq(Object.keys(p).sort(), ['email', 'hp', 'kind', 'newsletter', 'plantSlug', 'size', 'source'], 'payload has exactly the spec fields');
eq(N.buildPayload({ email: 'a@b.co', plantSlug: 'white-sage', size: '4"', newsletter: true, source: 'ig' }).size, '4"', 'size key 4" passed exactly');
eq(N.buildPayload({ email: 'a@b.co', plantSlug: 'white-sage' }).size, 'any', 'missing size -> any');
eq(N.buildPayload({ email: 'a@b.co', plantSlug: 'white-sage', newsletter: 'yes' }).newsletter, false, 'newsletter is a real boolean, only true when checked');
for (const s of ['2"', '4"', 'Tree pot', '1 gal', 'any']) eq(N.normSize(s), s, 'allowed size ' + s);
eq(N.normSize(undefined), 'any', 'omitted size -> any');

// email validation (same regex as orders)
ok(N.validEmail('person@example.com'), 'valid email accepted');
ok(!N.validEmail('nope') && !N.validEmail('a@b') && !N.validEmail('') && !N.validEmail('a b@c.d'), 'invalid emails rejected');
ok(!N.validEmail('a'.repeat(200) + '@example.com'), 'email over 200 chars rejected');
eq(N.slug('California sagebrush (Artemisia californica)'), 'california-sagebrush', 'plantSlug = frontend slug of the common name');

// ---- source ----
eq(N.source({ pathname: '/order.html' }), 'order-page', 'order page default source');
eq(N.source({ pathname: '/order' }), 'order-page', 'order page default source (clean URL)');
eq(N.source({ pathname: '/' }), 'index-page', 'index default source');
eq(N.source({ pathname: '/index.html' }), 'index-page', 'index.html default source');
eq(N.source({ pathname: '/order.html', search: '?src=ig' }), 'ig', '?src=ig');
eq(N.source({ pathname: '/', search: '?utm_source=fb' }), 'fb', '?utm_source=fb');
eq(N.source({ pathname: '/order.html', savedSrc: 'qr', search: '?src=ig' }), 'qr', 'captured visit src wins');
eq(N.source({ pathname: '/order.html', search: '?src=twitter' }), 'order-page', 'non-whitelisted src falls back to page');
eq(N.source({ pathname: '/', savedSrc: 'evil' }), 'index-page', 'non-whitelisted saved src ignored');
for (const s of ['ig', 'fb', 'email', 'qr', 'card']) eq(N.source({ pathname: '/', search: '?src=' + s }), s, 'whitelist ' + s);

// ---- preview hosts ----
const settings = read('shop-settings.js');
const ctx = {}; vm.createContext(ctx); vm.runInContext(settings, ctx);
for (const h of ['deploy-preview-123--ienn-pr62-preview-1106.netlify.app', 'localhost', '127.0.0.1', 'ienn-pr62-preview-1106.netlify.app', '']) {
  ok(N.isPreview(h, ctx.iennIsPreviewHost) === true, 'preview host blocked: ' + h);
  ok(ctx.iennIsPreviewHost(h) === true, 'site guard agrees preview: ' + h);
}
for (const h of ['www.inlandempirenativenursery.com', 'inlandempirenativenursery.com', 'inlandempirenativenursery-bit.github.io']) {
  ok(N.isPreview(h, ctx.iennIsPreviewHost) === false, 'live host allowed: ' + h);
  ok(N.isPreview(h) === false, 'live host allowed (fallback list): ' + h);
}
ok(N.isPreview('localhost') === true && N.isPreview('x.netlify.app') === true, 'fallback preview detection');
const src = read('notify-me.js');
const guardAt = src.indexOf('if (previewHost())');
const postAt = src.indexOf('fetch(APPS_SCRIPT_URL, { method: "POST"');
ok(guardAt > 0 && postAt > guardAt && src.slice(guardAt, postAt).includes('return;'), 'preview-host check returns before the only POST');
eq((src.match(/method: "POST"/g) || []).length, 1, 'exactly one POST in notify-me.js');
ok(!/headers\s*:/.test(src.slice(postAt, postAt + 200)), 'POST sends no custom headers (text/plain;charset=UTF-8)');
ok(src.includes('COPY.preview') && /Preview only/.test(src), 'preview notice shown instead of sending');

// ---- responses ----
eq(N.interpret({ ok: true, duplicate: false }), { state: 'success', message: N.COPY.success, done: true }, 'ok duplicate:false -> success');
eq(N.interpret({ ok: true, duplicate: true }), { state: 'duplicate', message: N.COPY.duplicate, done: true }, 'ok duplicate:true -> already on list');
eq(N.interpret({ ok: false, error: 'rate', message: 'Too many requests. Please try again in a few minutes.' }), { state: 'error', error: 'rate', message: 'Too many requests. Please try again in a few minutes.', done: false }, 'rate error shows server message');
eq(N.interpret({ ok: false, error: 'busy', message: "We're busy right now. Please try again in a moment." }).message, "We're busy right now. Please try again in a moment.", 'busy message');
eq(N.interpret({ ok: false, error: 'invalid', message: 'Please enter a valid email.' }).message, 'Please enter a valid email.', 'invalid message');
eq(N.interpret({ ok: false, error: 'server' }).message, N.COPY.retry, 'missing message -> generic retry');
eq(N.interpret(null).state, 'error', 'unreadable response -> error');
eq(N.interpret({ ok: true, orderId: 'X' }).state, 'success', 'ok without duplicate treated as success');

// ---- copy ----
eq(N.COPY.optIn, OPT_IN, 'exact Option A opt-in copy (em dash U+2014)');
ok(src.includes('cb.checked = false; cb.defaultChecked = false;'), 'newsletter checkbox unchecked by default');
ok(src.includes('tabindex: "-1"') && src.includes('autocomplete: "off"') && src.includes('"Website"'), 'honeypot hp is off-screen, not tabbable, labelled Website');
ok(/\.notify-dialog input\[type=email\]\{[^}]*font-size:16px/.test(src), 'email input 16px (no iOS zoom)');
ok(/\.notify-opt\{[^}]*min-height:44px/.test(src) && /\.notify-btn\{[^}]*min-height:44px/.test(src), 'tap targets >= 44px');

// ---- pages ----
for (const f of ['index.html', 'order.html']) ok(read(f).includes('<script src="notify-me.js?v=cc1231"></script>'), f + ' loads notify-me.js');
const order = read('order.html');
eq((order.match(/Plant Health &amp; Pickup Policy/g) || []).length, 2, 'PR 98 policy still in both spots on order.html');
const ADDR = /1710[5]|El[a]ine|P[i]co/;
ok(!ADDR.test(src) && !ADDR.test(order) && !ADDR.test(read('index.html')), 'no pickup street address');

console.log('notify-me unit: all passed (' + n + ' checks)');
