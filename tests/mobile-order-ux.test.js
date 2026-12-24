/* Unit tests: mobile order UX (Dec 23, 2026).
   1) "Available on request" young stock (qty 0 + canRequest) is recognised and capped at the young stock on hand (never shown);
      in-stock sizes keep the hard cap at ready qty; untracked 2"/Tree pot are never "young request".
   2) shop.js shows requestable sizes on the card front, labels them "Available on request", keeps them in the tray, marks them in the tray.
   3) order.html checkout drawer (and the rest of order.html) says "Call or text us" beside (909) 333-0550, no "Call or text Andrew".
   4) Mobile polish CSS: Add to tray / size chips >= 44 px, bottom clearance while the tray bar shows, search button steps aside.
   5) Option B Plant Health & Pickup Policy still in both spots; no exact pickup street address. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };
const S = require('../stock-view.js');
const z = (key, qty, extra, canRequest) => ({ key, qty, extra, canRequest: canRequest === undefined ? extra > 0 : canRequest });

// ---- 1. stock-view
ok(typeof S.youngReq === 'function', 'stock-view exports youngReq');
ok(S.youngReq(z('4"', 0, 3)) === true, '4" qty 0 + extra => young request');
ok(S.youngReq(z('2"', 0, 45)) === true, 'counted 2" qty 0 + extra => young request');
ok(S.youngReq(z('1 gal', 0, 11, true)) === true, 'canRequest true => young request');
ok(S.youngReq(z('1 gal', 0, 0)) === false, 'qty 0, no extra => not requestable');
ok(S.youngReq(z('4"', 0, 4, false)) === false, 'explicit canRequest false wins');
ok(S.youngReq(z('1 gal', 3, 1)) === false, 'in-stock size is not a request size (hard cap stays)');
ok(S.youngReq(z('2"', null, null)) === false, 'untracked 2" is not young request');
ok(S.youngReq({ key: '4"', qty: 0, extra: 4 }) === true, 'older feed without canRequest field uses extra > 0');
ok(S.maxQty(z('4"', 0, 3)) === 3, 'request cap = young stock on hand');
ok(S.maxQty(z('2"', 0, 45)) === 45, 'request cap for counted 2" young stock');
ok(S.maxQty(z('1 gal', 0, 0, true)) === 99, 'canRequest without extra count => 99');
ok(S.maxQty(z('1 gal', 3, 5)) === 3, 'in-stock size still capped at ready qty');
ok(S.maxQty(z('4"', 1, 0)) === 1, 'low in-stock size capped at ready qty');
ok(S.maxQty(z('2"', null, null)) === 99, 'unknown qty unchanged');

// ---- 2. shop.js wiring
const shop = read('shop.js');
ok(/function youngReq\(z\) \{ return !!z && BASELINE && IENNStock\.youngReq\(z\); \}/.test(shop), 'shop.js youngReq only with a stock baseline');
ok(shop.includes('var sizes = p.sizes.filter(shownSize)'), 'card front shows in-stock + requestable sizes');
ok(shop.includes('reqOnly ? el("span", { class: "badge ask req-badge" }, ON_REQUEST)'), 'sole-stock request plant badge says "Available on request"');
ok(shop.includes('c.appendChild(el("small", { class: "chip-req-lbl" }, ON_REQUEST));'), 'requestable size chip labelled "Available on request"');
ok(shop.includes('pick = ready.length ? ready[0] : only[0]'), 'default size is the first in-stock size, else the first requestable size');
ok(shop.includes('msg.textContent = ON_REQUEST;'), 'status line under the card says "Available on request"');
ok(shop.includes('" as a request"'), 'add confirmation says "as a request"');
ok(shop.includes('if (!p || !z || !keepSize(z)) { delete cart[k]; gone = true; return; }'), 'reconcile keeps request lines in the tray');
ok(shop.includes('li.appendChild(el("small", { class: "tray-req" }, ON_REQUEST + " · we\'ll confirm"));'), 'tray marks requested items');
ok(shop.includes('req: youngReq(z)'), 'tray lines know they are requests');
ok(shop.includes('items: ls.map(function (l) { return { plant: l.p.fullName, sizeKey: l.z.key, qty: l.q }; })'), 'order payload format unchanged');
ok(shop.includes('document.body.classList.toggle("tray-open", count > 0)'), 'body gets tray-open while the tray bar shows');
ok(read('shop-settings.js').includes('var ON_REQUEST = "Available on request"'), 'label text is "Available on request"');

// ---- 3. copy
const order = read('order.html');
const drawer = order.slice(order.indexOf('id="checkout"'), order.indexOf('<footer'));
ok(!/call or text andrew/i.test(order), 'no "Call or text Andrew" left on order.html');
ok(!/andrew/i.test(drawer), 'checkout drawer no longer names Andrew');
ok((drawer.match(/Call or text us: <a class="contact-tel" href="tel:\+19093330550">\(909\)&nbsp;333&#8209;0550<\/a>/g) || []).length === 1, 'drawer fine print: "Call or text us" beside (909) 333-0550');
ok(/call\/text us at <a href="tel:\+19093330550">\(909\)&nbsp;333&#8209;0550<\/a>/.test(drawer), 'drawer contact line: "call/text us at" (909) 333-0550');
ok((order.match(/Call or text us/g) || []).length === 3, 'confirmation, drawer and footer all say "Call or text us"');

// ---- 4. mobile polish CSS + search
const css = read('shop.css');
const px = (re) => { const all = [...css.matchAll(re)].map(m => Number(m[1])); return all.length ? Math.max(...all) : 0; };
ok(px(/\.card\.has-basics \.chips \.chip \{ min-height:(\d+)px/g) >= 44, 'size chips min-height >= 44');
ok(px(/\.card\.has-basics \.add \{ min-height:(\d+)px/g) >= 44, 'Add to tray min-height >= 44');
ok(!/has-basics \.chips \.chip \{ min-height:3\dpx/.test(css) && !/has-basics \.add \{ min-height:4[0-3]px/.test(css), 'old 36/42 px rules gone');
ok(/body\.tray-open \{ padding-bottom:calc\(96px \+ 72px/.test(css), 'bottom padding added while tray bar visible');
ok(/\.ps-btn\.ps-avoid \{[^}]*pointer-events:none/.test(css), 'search button ignores taps while stepped aside');
const ps = read('plant-search.js');
ok(ps.includes('btn.classList.toggle("ps-avoid", hit)'), 'plant-search steps aside when overlapping card controls');
ok(ps.includes('.card .stepper button') && ps.includes('.card .add'), 'overlap check covers + and Add to tray');

// ---- 5. no regressions
const B = 'Each plant leaves healthy and well-rooted\u2014please inspect your plants with us at pickup. Once they go home, no warranties, guarantees, or refunds apply.';
ok((order.match(new RegExp(B, 'g')) || []).length === 2, 'Option B Plant Health & Pickup Policy still in both spots');
const files = ['order.html', 'index.html', 'shop.js', 'shop.css', 'stock-view.js', 'plant-search.js', 'about.html', 'pickup-info.html'];
files.forEach(f => ok(!new RegExp('171' + '05[ ]*El' + 'aine|224' + '30[ ]*Pi' + 'co', 'i').test(read(f)), f + ': no pickup street address'));

// ---- 6. "Add request to tray" label + already-selected request chip feedback (Dec 23 evening)
{
  const shop2 = read('shop.js'), css2 = read('shop.css');
  ok(/function addLabel\(\) \{ return pick && youngReq\(pick\) \? "Add request to tray" : "Add to tray"; \}/.test(shop2), 'button label: request size selected => "Add request to tray", else "Add to tray"');
  ok(shop2.includes('add.textContent = addLabel(); add.classList.toggle("add-request"'), 'showInfo sets the label on every size change (chip switch updates it immediately)');
  ok(shop2.includes('var again = yr && c.getAttribute("aria-pressed") === "true";'), 'chip click remembers whether the request chip was already selected');
  ok(shop2.includes('if (again) pulseRequest();'), 'tapping the already-selected request chip triggers the feedback');
  ok(/function pulseRequest\(\) \{ if \(!add\) return; add\.classList\.remove\("req-pulse"\); void add\.offsetWidth; add\.classList\.add\("req-pulse"\);/.test(shop2), 'feedback hook adds .req-pulse to the action button');
  ok(/\.card \.add\.req-pulse \{ animation:req-pulse/.test(css2) && /@keyframes req-pulse/.test(css2), 'pulse animation styled');
  ok(/@media \(prefers-reduced-motion: reduce\) \{ \.card \.add\.req-pulse \{ animation:none; outline:3px solid/.test(css2), 'reduced motion: no animation, static highlight ring');
  // behaviour of the label rule, mirrored from addLabel
  const S2 = require('../stock-view.js');
  const label = (z, baseline) => (z && baseline && S2.youngReq(z)) ? 'Add request to tray' : 'Add to tray';
  ok(label(z('4"', 0, 3), true) === 'Add request to tray', 'request size => Add request to tray');
  ok(label(z('2"', 0, 45), true) === 'Add request to tray', 'counted 2" young stock => Add request to tray');
  ok(label(z('4"', 5, 4), true) === 'Add to tray', 'in-stock size => Add to tray');
  ok(label(z('1 gal', 27, 0), true) === 'Add to tray', 'in-stock size without extra => Add to tray');
  ok(label(null, true) === 'Add to tray', 'no size selected => Add to tray');
  // coexistence with PR 100 notify-me.js
  ok(read('order.html').includes('notify-me.js') && read('index.html').includes('notify-me.js'), 'notify-me.js still included on order.html and index.html after merging main');
  const N = require('../notify-me.js');
  const cy = { sizes: [z('2"', 0, 0, false), z('4"', 0, 3), z('Tree pot', null, null, false), z('1 gal', 0, 1)] };
  const e1 = N.eligibility(cy, true);
  ok(e1 === null, 'Chaparral yucca: requestable sizes => no plant-level notify; untracked-style sold-out 2" is not a notify size (notify-me rule)');
  const cy2 = { sizes: [z('2"', 0, 0, false), z('4"', 0, 3), z('Tree pot', null, null, false), z('1 gal', 0, 0, false)] };
  const e1b = N.eligibility(cy2, true);
  ok(e1b && !e1b.plant && e1b.sizes.join() === '1 gal', 'requestable 4" + truly sold-out 1 gal => size notify for 1 gal only');
  const cb = { sizes: [z('2"', 0, 1), z('4"', 0, 0, false), z('Tree pot', null, null, false), z('1 gal', 0, 0, false)] };
  const e2 = N.eligibility(cb, true);
  ok(e2 && !e2.plant && e2.sizes.join() === '4",1 gal', 'California buckwheat: requestable 2" + sold-out 4"/1 gal => size notify for the sold-out sizes only');
  const ws = { sizes: [z('2"', 0, 0, false), z('4"', 0, 0, false), z('Tree pot', null, null, false), z('1 gal', 27, 0, false)] };
  const e3 = N.eligibility(ws, true);
  ok(e3 && !e3.plant && e3.sizes.includes('4"'), 'White sage: sold-out 4" keeps its notify button');
  const gone = { sizes: [z('2"', 0, 0, false), z('4"', 0, 0, false), z('Tree pot', null, null, false), z('1 gal', 0, 0, false)] };
  const e4 = N.eligibility(gone, true);
  ok(e4 && e4.plant === true, 'fully sold-out non-requestable plant keeps plant-level "Notify me when available"');
}

// ---- 7. floating search button never covers the 1-tap trait filters or type tabs (Dec 24)
{
  const ps3 = read('plant-search.js');
  const avoidList = (ps3.match(/var AVOID = "([^"]*)"/) || [])[1] || '';
  const sels = avoidList.split(',').map(x => x.trim());
  ok(sels.includes('.trait-pill'), 'search overlap check covers trait-filter pills (#trait-filters .trait-pill, e.g. "Low water")');
  ok(sels.includes('.type-chip'), 'search overlap check covers type tabs (.type-tabs .type-chip)');
  ['.card .add', '.card .stepper button', '.card .stepper input', '.card .chip', '.comp-add', '.notify-btn', '.card .photo-credit', '.cartbar button', '.cartbar a']
    .forEach(sel => ok(sels.includes(sel), 'existing avoidance kept: ' + sel));
  ok(/document\.addEventListener\("scroll", queueAvoid, \{ passive: true, capture: true \}\)/.test(ps3), 'sideways swipes inside the filter rows re-check overlap');
  ok(/observe\(list\.parentNode, \{ childList: true \}\)/.test(ps3), 're-checks when the trait-filter row is inserted beside the grid');
  ok(/className = "trait-pill"/.test(read("site-delight.js")), 'trait pills still use class trait-pill');
  ok(/class: "type-chip"/.test(read('shop.js')), 'type tabs still use class type-chip');
}

console.log('mobile-order-ux unit tests: ' + n + ' checks passed');
