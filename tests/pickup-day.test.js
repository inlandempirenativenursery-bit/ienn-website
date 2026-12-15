/* Unit tests: optional preferred pickup day (dated Saturday labels in PT) folded into the existing notes string; event wiring + allowlist.
   Device timezone cases run in child processes with TZ=UTC / Asia/Tokyo / Pacific/Kiritimati. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const shop = read('shop.js'), order = read('order.html'), vc = read('visit-count.js'), settings = read('shop-settings.js');

// markup
assert.ok(order.includes('<label for="pickup-day">Preferred pickup day (optional)</label>'));
assert.ok(order.includes('<select id="pickup-day" name="pickup-day"><option value="">No preference</option><option value="this-saturday">This Saturday</option><option value="next-saturday">Next Saturday</option><option value="another-time">Another time (tell us in Notes)</option></select>'));
assert.ok(order.indexOf('id="pickup-day"') < order.indexOf('id="notes"') && order.indexOf('id="payment"') < order.indexOf('id="pickup-day"'));
assert.ok(order.includes('Pickup Saturdays 10 a.m. – 2 p.m.'), 'pickup wording untouched');
assert.ok(!/id="notes"[^>]*maxlength/.test(order));

// extract helpers and run them against a fake select
const start = shop.indexOf('var PICKUP_DAY_KINDS'), end = shop.indexOf('function mailtoHref');
assert.ok(start > 0 && end > start);
let selValue = '';
const opts = { 'this-saturday': { textContent: 'This Saturday' }, 'next-saturday': { textContent: 'Next Saturday' } };
const sel = { get value() { return selValue; }, querySelector: (q) => opts[(q.match(/value="([^"]+)"/) || [])[1]] };
const ctx = { Intl, document: { getElementById: (id) => (id === 'pickup-day' ? sel : null) } };
vm.createContext(ctx);
vm.runInContext(shop.slice(start, end) + '\nthis.f = notesWithPickupDay; this.sat = pickupSaturdays; this.refresh = refreshPickupDayLabels;', ctx);

// fake clocks: instants are written in UTC; PT is UTC-8 in December.
let checks = 0;
const clocks = [
  ['Tue Dec 15 9:46 AM PT', '2026-12-15T17:46:00Z', 'Dec 19', 'Dec 26'],
  ['Sat Dec 19 1:59 PM PT', '2026-12-19T21:59:00Z', 'Dec 19', 'Dec 26'],
  ['Sat Dec 19 2:00 PM PT', '2026-12-19T22:00:00Z', 'Dec 26', 'Jan 2'],
  ['Sat Dec 19 11:30 PM PT', '2026-12-20T07:30:00Z', 'Dec 26', 'Jan 2'],
  ['Sun Dec 20 10 AM PT', '2026-12-20T18:00:00Z', 'Dec 26', 'Jan 2'],
  ['Sat Dec 26 1:59 PM PT (year boundary ahead)', '2026-12-26T21:59:00Z', 'Dec 26', 'Jan 2'],
  ['Sat Dec 26 2:00 PM PT -> Jan 2, 2027', '2026-12-26T22:00:00Z', 'Jan 2', 'Jan 9'],
  ['Thu Dec 31 2026 PT', '2027-01-01T07:00:00Z', 'Jan 2', 'Jan 9'],
  ['Fri Mar 12 2027 11 PM PDT (after DST start)', '2027-03-13T06:00:00Z', 'Mar 13', 'Mar 20'],
  ['Sat Mar 13 2027 2:00 PM PDT', '2027-03-13T22:00:00Z', 'Mar 20', 'Mar 27']
];
for (const [name, iso, t, n] of clocks) {
  const r = ctx.sat(new Date(iso));
  assert.strictEqual(r['this-saturday'].label, t, name + ' this');
  assert.strictEqual(r['next-saturday'].label, n, name + ' next');
  ctx.refresh(new Date(iso));
  assert.strictEqual(opts['this-saturday'].textContent, 'This Saturday, ' + t, name + ' label this');
  assert.strictEqual(opts['next-saturday'].textContent, 'Next Saturday, ' + n, name + ' label next');
  selValue = 'this-saturday'; assert.strictEqual(ctx.f(''), 'Preferred pickup: Sat, ' + t, name + ' notes this');
  selValue = 'next-saturday'; assert.strictEqual(ctx.f('Call me.'), 'Preferred pickup: Sat, ' + n + '\nCall me.', name + ' notes next');
  checks += 5;
}
// device timezone mismatch: same instant, device in UTC / Tokyo / Kiritimati (already Sunday there while PT is Saturday)
if (!process.env.PD_CHILD) {
  for (const tz of ['UTC', 'Asia/Tokyo', 'Pacific/Kiritimati', 'America/Los_Angeles']) {
    const out = spawnSync(process.execPath, [__filename], { env: { ...process.env, TZ: tz, PD_CHILD: '1' }, encoding: 'utf8' });
    assert.strictEqual(out.status, 0, 'TZ=' + tz + ' ' + out.stderr);
    checks++;
  }
  // Kiritimati is UTC+14: Sat Dec 19 1:59 PM PT = Sun Dec 20 7:59 AM there; must still show Dec 19
  const r = spawnSync(process.execPath, ['-e', 'const s=require("fs").readFileSync(process.argv[1],"utf8");eval(s.slice(s.indexOf("  function pickupSaturdays"), s.indexOf("  var pickupShown")));console.log(pickupSaturdays(new Date("2026-12-19T21:59:00Z"))["this-saturday"].label, new Date("2026-12-19T21:59:00Z").getDay())', path.join(__dirname, '..', 'shop.js')], { env: { ...process.env, TZ: 'Pacific/Kiritimati' }, encoding: 'utf8' });
  assert.strictEqual(r.stdout.trim(), 'Dec 19 0', 'device already Sunday, PT still Saturday before 2 PM: ' + r.stdout + r.stderr);
  checks++;
}

const cases = [
  ['', '', ''],
  ['', 'Call me.', 'Call me.'],
  ['another-time', '', 'Preferred pickup: Another time (see notes)'],
  ['another-time', 'Sunday?', 'Preferred pickup: Another time (see notes)\nSunday?'],
  ['bogus', 'Call me.', 'Call me.']
];
ctx.refresh(new Date('2026-12-15T17:46:00Z'));
selValue = 'this-saturday'; assert.strictEqual(ctx.f('Leave by the gate.'), 'Preferred pickup: Sat, Dec 19\nLeave by the gate.');
cases.forEach(([v, notes, want]) => { selValue = v; assert.strictEqual(ctx.f(notes), want, v + ' / ' + notes); });
selValue = 'this-saturday';
const long = ctx.f('a'.repeat(1500));
assert.strictEqual(long.length, 1000, 'combined notes capped at backend 1000 limit');
assert.ok(long.startsWith('Preferred pickup: Sat, Dec 19\n'), 'pickup line never trimmed');
checks += cases.length + 3;

// labels recomputed when the form opens (not only on page load)
const oc = shop.slice(shop.indexOf('function openCheckout()'), shop.indexOf('function closeCheckout()'));
assert.ok(oc.includes('refreshPickupDayLabels();'), 'openCheckout recomputes the Saturday labels');
checks++;

// submit uses the helper for notes only; payload shape unchanged; preview guard still first
assert.ok(shop.includes('notes: notesWithPickupDay(v("notes"))'));
assert.ok(shop.includes('var payload = { name: f.name, email: f.email, phone: f.phone, notes: f.notes, pickup: PICKUP, payment: v("payment"), items:'));
const submit = shop.slice(shop.indexOf('form.addEventListener("submit"'));
assert.ok(submit.indexOf('blockPreviewOrderSubmit(form, btn, serr)) return') < submit.indexOf('notesWithPickupDay'));
assert.ok(shop.includes('if (iennIsPreviewHost() && btn) { btn.disabled = true;'));

// event wiring: option kind only (pd.value), never the date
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
checks += 12;
console.log('pickup-day unit: all passed (' + checks + ' checks)' + (process.env.PD_CHILD ? ' TZ=' + process.env.TZ : ''));
