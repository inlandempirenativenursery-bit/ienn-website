/* Unit tests: optional preferred pickup day is folded into the existing notes string; event wiring + allowlist. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const shop = read('shop.js'), order = read('order.html'), vc = read('visit-count.js'), settings = read('shop-settings.js');

// markup
assert.ok(order.includes('<label for="pickup-day">Preferred pickup day (optional)</label>'));
assert.ok(order.includes('<select id="pickup-day" name="pickup-day"><option value="">No preference</option><option value="this-saturday">This Saturday</option><option value="next-saturday">Next Saturday</option><option value="another-time">Another time (tell us in Notes)</option></select>'));
assert.ok(order.indexOf('id="pickup-day"') < order.indexOf('id="notes"') && order.indexOf('id="payment"') < order.indexOf('id="pickup-day"'));
assert.ok(order.includes('Pickup Saturdays 10 a.m. – 2 p.m.'), 'pickup wording untouched');
assert.ok(!/id="notes"[^>]*maxlength/.test(order));

// extract the helper and run it against a fake select
const start = shop.indexOf('var PICKUP_DAY_TEXT'), end = shop.indexOf('function mailtoHref');
assert.ok(start > 0 && end > start);
let selValue = '';
const ctx = { document: { getElementById: (id) => (id === 'pickup-day' ? { value: selValue } : null) } };
vm.createContext(ctx);
vm.runInContext(shop.slice(start, end) + '\nthis.f = notesWithPickupDay;', ctx);
const cases = [
  ['', '', ''],
  ['', 'Call me.', 'Call me.'],
  ['this-saturday', '', 'Preferred pickup: This Saturday'],
  ['this-saturday', 'Call me.', 'Preferred pickup: This Saturday\nCall me.'],
  ['next-saturday', '', 'Preferred pickup: Next Saturday'],
  ['next-saturday', 'Call me.', 'Preferred pickup: Next Saturday\nCall me.'],
  ['another-time', '', 'Preferred pickup: Another time'],
  ['another-time', 'Sunday?', 'Preferred pickup: Another time\nSunday?'],
  ['bogus', 'Call me.', 'Call me.']
];
cases.forEach(([v, notes, want]) => { selValue = v; assert.strictEqual(ctx.f(notes), want, v + ' / ' + notes); });
selValue = 'this-saturday';
const long = ctx.f('a'.repeat(1500));
assert.strictEqual(long.length, 1000, 'combined notes capped at backend 1000 limit');
assert.ok(long.startsWith('Preferred pickup: This Saturday\n'), 'pickup line never trimmed');

// submit uses the helper for notes only; payload shape unchanged; preview guard still first
assert.ok(shop.includes('notes: notesWithPickupDay(v("notes"))'));
assert.ok(shop.includes('var payload = { name: f.name, email: f.email, phone: f.phone, notes: f.notes, pickup: PICKUP, payment: v("payment"), items:'));
const submit = shop.slice(shop.indexOf('form.addEventListener("submit"'));
assert.ok(submit.indexOf('blockPreviewOrderSubmit(form, btn, serr)) return') < submit.indexOf('notesWithPickupDay'));
assert.ok(shop.includes('if (iennIsPreviewHost() && btn) { btn.disabled = true;'));

// event wiring
assert.ok(shop.includes('iennVisitEvent("pickup-day-selected", { slug: pd.value })'));
assert.ok(vc.includes('"order-submitted", "pickup-day-selected"]'));
const sent = [];
const store = {};
const vctx = { location: { hostname: 'www.inlandempirenativenursery.com', search: '?src=fb' },
  sessionStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
  window: { goatcounter: { count: (e) => sent.push(e.path) } } };
vctx.window.location = vctx.location; vctx.globalThis = vctx;
vm.createContext(vctx); vm.runInContext(settings + '\n' + vc, vctx);
vctx.iennVisitCaptureSrc();
const ev = JSON.parse(JSON.stringify(vctx.iennVisitEvent('pickup-day-selected', { slug: 'next-saturday', notes: 'x', email: 'a@b.c' })));
assert.deepStrictEqual(ev, { name: 'pickup-day-selected', slug: 'next-saturday', src: 'fb' });
assert.deepStrictEqual(sent, ['src:fb', 'pickup-day-selected:next-saturday', 'pickup-day-selected-fb:next-saturday']);
assert.strictEqual(vctx.iennVisitEvent('pickup-day-selected', { slug: '<b>' }).slug, undefined, 'bad slug dropped');
console.log('pickup-day unit: all passed (' + (cases.length + 16) + ' checks)');
