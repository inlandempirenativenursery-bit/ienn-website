/* Unit tests: website quick wins 2026-12-19.
   1) nursery phone (909) 333-0550 everywhere on the site, Andrew's personal number gone from site files;
   2) on-page confirmation repeats the exact preferred pickup day;
   3) tray / order-form tracking wiring still present; plant-link landing keeps a one-tap Add.
   Also: no exact pickup street address in site files. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };

// ---- 1. phone
const OLD = /609[\s.\-\u2011\u2010]*(?:&#8209;)?9373|19096099373|9096099373/;
const siteFiles = execSync("git ls-files", { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean)
  .filter((f) => !/^apps-script/.test(f) && !/^tests\/(apps-script|gas-harness)/.test(f) && /\.(html|js|css|json|md|txt|webmanifest|xml)$/.test(f));
const left = siteFiles.filter((f) => OLD.test(read(f)));
ok(left.length === 0, 'Andrew\'s personal number still in site files: ' + left.join(', '));
['index.html', 'about.html', 'order.html'].forEach((f) => {
  const s = read(f);
  ok(s.includes('tel:+19093330550') && s.includes('(909)&nbsp;333&#8209;0550'), f + ' shows (909) 333-0550 with tel:+19093330550');
  ok(!/sms:\+1(?!9093330550)/.test(s), f + ' sms links use the nursery line');
});
ok(/CONTACT_PHONE = "\(909\) 333-0550", CONTACT_TEL = "\+19093330550"/.test(read('shop-settings.js')), 'shop-settings.js contact constants');
ok(/IENN_PHONE = "\(909\) 333-0550", IENN_TEL = "\+19093330550"/.test(read('inventory.js')), 'inventory.js contact constants');
ok(read('shop.js').includes('call or text Andrew: ') && read('shop.js').includes('CONTACT_PHONE'), 'send-error message uses the shared contact constants');
// the frontend never renders contactPhone from the feed, so a feed still carrying the old number cannot show it
['shop.js', 'stock-view.js', 'inventory.js', 'feed-order.js', 'shop-settings.js'].forEach((f) => ok(!/contactPhone/i.test(read(f)), f + ' does not read feed contactPhone'));
['index.html', 'order.html'].forEach((f) => {
  ok(read(f).includes('shop-settings.js?v=qw1219') && read(f).includes('shop.js?v=qw1219'), f + ' cache-busting bumped to qw1219');
});

// ---- 2. confirmation shows the picked pickup day
const shop = read('shop.js'), order = read('order.html');
ok(/<p class="pickup-line confirm-pickup-day" id="confirm-pickup-day" hidden><\/p>/.test(order), 'confirmation has a hidden preferred-pickup line');
ok(order.indexOf('id="confirm-pickup-day"') > order.indexOf('<p class="pickup-line">Pickup: Fontana'), 'preferred-pickup line sits under the pickup line');
ok(shop.includes('pickupDayText = pickupDayConfirmText();   // read before the form resets'), 'picked day captured before reset');
ok(/showConfirm\(ls, r\.orderId, r\.total != null \? r\.total : sub, IENNStock\.notices\(r\), pickupDayText\)/.test(shop), 'confirmation receives the picked day');
ok(shop.includes('pickupDay: pickupDayText || ""'), 'last order remembers the picked day for "View my order"');
{
  // run the helper against a fake select
  const vm = require('vm');
  const a = shop.indexOf('function pickupDayConfirmText'), b = shop.indexOf('function setConfirmPickupDay');
  ok(a > 0 && b > a, 'pickupDayConfirmText helper present');
  const mk = (value, shown) => {
    const ctx = { document: { getElementById: () => ({ value }) }, pickupShown: shown, PICKUP_DAY_KINDS: { 'this-saturday': 1, 'next-saturday': 1, 'another-time': 1 },
      pickupSaturdays: () => ({ 'this-saturday': { short: 'Sat, Dec 26' }, 'next-saturday': { short: 'Sat, Jan 2' } }) };
    vm.createContext(ctx); vm.runInContext(shop.slice(a, b), ctx); return ctx.pickupDayConfirmText();
  };
  const shown = { 'this-saturday': { short: 'Sat, Dec 19' }, 'next-saturday': { short: 'Sat, Dec 26' } };
  ok(mk('this-saturday', shown) === 'Preferred pickup: Sat, Dec 19', 'this Saturday -> exact date');
  ok(mk('next-saturday', shown) === 'Preferred pickup: Sat, Dec 26', 'next Saturday -> exact date');
  ok(mk('another-time', shown) === 'Preferred pickup: Another time (see notes)', 'another time');
  ok(mk('', shown) === '', 'no preference -> nothing extra');
  ok(mk('this-saturday', null) === 'Preferred pickup: Sat, Dec 26', 'falls back to freshly computed Saturdays');
}

// ---- 3. tracking wiring
['"added-to-tray"', '"order-form-opened"', '"order-submitted"', '"pickup-day-selected"'].forEach((e) => ok(shop.includes('iennVisitEvent(' + e), 'shop.js fires ' + e));
ok(read('visit-count.js').includes('s.onload = iennVisitFlushQueue;'), 'queued events flush when count.js loads');

// ---- address rule: no exact pickup street address in public site files
const ADDR = /1710[5]|El[a]ine|P[i]co/;
const addrHits = siteFiles.filter((f) => /\.(html|js|css|json|webmanifest)$/.test(f) && ADDR.test(read(f)));
ok(addrHits.length === 0, 'exact pickup address in: ' + addrHits.join(', '));

console.log('quick-wins unit: all passed (' + n + ' checks)');
