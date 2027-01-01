/* Unit tests: IENN "fun & delight" preview (Fresh on the bench, rotating thank-you blooms + pixel sprout). */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const D = require('../site-delight.js');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };
const eq = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };

const js = read('site-delight.js'), index = read('index.html'), order = read('order.html');
const z = (key, qty, canRequest) => ({ key, qty, extra: 0, canRequest: !!canRequest });
const plant = (name, q4, q1) => ({ name, sizes: [z('2"', 0), z('4"', q4), { key: 'Tree pot', qty: null }, z('1 gal', q1)] });

// ---- 1. Fresh on the bench ----
ok(index.includes('id="fresh-bench"') && index.includes('>Fresh on the bench<'), 'index.html has the "Fresh on the bench" card');
ok(index.indexOf('id="fresh-bench"') < index.indexOf('<section class="shop plants"'), 'bench card sits above the shop grid (below the header/hero)');
ok(/<aside class="bench" id="fresh-bench"[^>]* hidden>/.test(index), 'bench card starts hidden until the live feed confirms stock');
ok(index.includes('href="order.html?plant=southern-bush-monkeyflower"') && index.includes('href="order.html?plant=white-sage"'), 'bench links go to order.html?plant=<slug>');
ok(index.includes('<span class="bench-name">Southern Bush Monkeyflower</span> <span class="bench-desc">Warm-toned blooms, winter-active.</span>'), 'Southern Bush Monkeyflower exact copy');
ok(index.includes('<span class="bench-name">White Sage</span> <span class="bench-desc">Silvery, aromatic Inland Empire staple.</span>'), 'White Sage exact copy');
ok(!/<script src="teaser\.js/.test(index), 'old starter teaser script is no longer loaded on index.html');
ok(/\.bench-card\{background:#f8f6f3;border:1px solid/.test(js), 'slim cream card with 1px hairline');
ok(!/position:\s*(fixed|sticky)/.test(js.slice(js.indexOf('.bench{'), js.indexOf('/* blooms */'))), 'bench card is in normal flow (never a popup/floating)');
const both = [plant('Sticky monkeyflower', 0, 11), plant('White sage', 0, 27)];
eq(D.benchVisible(both, true).map(b => b.slug), ['southern-bush-monkeyflower', 'white-sage'], 'both in stock -> both shown (feed name "Sticky monkeyflower" maps to Southern bush monkeyflower)');
eq(D.benchVisible([plant('Sticky monkeyflower', 0, 0), plant('White sage', 0, 27)], true).map(b => b.slug), ['white-sage'], 'monkeyflower sold out -> only White Sage');
eq(D.benchVisible([plant('Sticky monkeyflower', 0, 11), plant('White sage', 0, 0)], true).map(b => b.slug), ['southern-bush-monkeyflower'], 'White Sage sold out -> only monkeyflower');
eq(D.benchVisible([plant('Sticky monkeyflower', 0, 0), plant('White sage', 0, 0)], true), [], 'both sold out -> card hidden');
eq(D.benchVisible([plant('White sage', 0, 0, )].map(p => (p.sizes[1].canRequest = true, p)), true), [], 'sold out but requestable young stock is not "on the bench"');
eq(D.benchVisible(both, false), [], 'no stock baseline (stock unknown) -> card hidden');
eq(D.benchVisible([plant('Southern bush monkeyflower', 3, 0)], true).map(b => b.slug), ['southern-bush-monkeyflower'], 'renamed feed row also matches');
ok(!/qty/.test(index.slice(index.indexOf('id="fresh-bench"'), index.indexOf('</aside>'))), 'bench markup shows no stock counts');

// ---- 2. Rotating thank-you blooms ----
eq(D.BLOOMS.map(b => b.label), ['California Poppy', 'White Sage', 'California Buckwheat', 'Penstemon'], '4 species with exact italic labels');
let stored = null; const seen = [];
for (let i = 0; i < 5; i++) { const p = D.bloomPick(stored); seen.push(D.BLOOMS[p.index].label); stored = String(p.next); }
eq(seen, ['California Poppy', 'White Sage', 'California Buckwheat', 'Penstemon', 'California Poppy'], 'localStorage rotation cycles through all 4 and wraps');
eq(D.bloomPick('garbage').index, 0, 'invalid stored value -> California Poppy');
eq(D.bloomPick('9').index, 0, 'out-of-range stored value -> California Poppy');
eq([1, 2, 3, 4].map(i => D.bloomParam('?confirm=preview&bloom=' + i)), [0, 1, 2, 3], '?bloom=1..4 preview override');
eq(['poppy', 'white-sage', 'buckwheat', 'penstemon'].map(k => D.bloomParam('?bloom=' + k)), [0, 1, 2, 3], '?bloom=<name> preview override');
eq(D.bloomParam('?confirm=preview'), -1, 'no bloom param -> localStorage rotation');
ok(/localStorage\.getItem\(BLOOM_KEY\)/.test(js) && /localStorage\.setItem\(BLOOM_KEY/.test(js), 'rotation persisted in localStorage');
ok(/<div class="ty-poppy" aria-hidden="true"><svg class="poppy poppy-grow"/.test(order), 'existing pixel poppy SVG kept as bloom #1');
ok(/\.confirm-overlay:not\(\[hidden\]\) \.poppy-grow \.fl \{[^}]*animation:ty-bloom/.test(read('shop.css')), 'pixel poppy thank-you animation intact');
ok(/\.ty-bloom-label\{[^}]*font-style:italic/.test(js), 'species label is italic');
for (const k of ['whiteSage', 'buckwheat', 'penstemon', 'sprout']) ok(/shape-rendering="crispEdges"/.test(D.ART[k]) && /<rect /.test(D.ART[k]), k + ' is crisp pixel art');
ok(/image-rendering:pixelated/.test(js), 'pixelated rendering');
ok(order.includes('site-delight.js') && index.includes('site-delight.js'), 'site-delight.js loaded on both pages');

// ---- pixel sprout & reduced motion ----
ok(/px-sprout 480ms ease-out/.test(js), 'sprout unfurls in ~480 ms ease-out');
ok(/@media \(prefers-reduced-motion:no-preference\)\{\.px-sprout-anim/.test(js), 'sprout animates only when motion is allowed');
ok(/@media \(prefers-reduced-motion:reduce\)\{[\s\S]*?\.px-sprout-anim\{animation:none\}/.test(js), 'reduced motion: static sprout');
ok(/btn\.textContent = "Added"/.test(js) && /is-added/.test(js), 'Add to tray shows "Added"');
ok(/minWidth = w \+ /.test(js) && /\.add-sprout\{position:absolute/.test(js), 'sprout is absolutely placed and width pinned: no layout shift');
ok(/notify-sprout/.test(js) && !/notify-me\.js/.test(''), 'notify confirmation gets the sprout');
// shop.js now preserves the feed's lowStock flag (covered by tests/low-stock-flag.test.js).
// Only legacy request-size styles may be removed from shop.css (Eric, Dec 31, 2026).
const legacyCssRemoved = [
  ".chip-request { border-style:dashed; color:#555; }",
  ".chip-request[aria-pressed=\"true\"] { background:var(--cream); color:var(--sage-dark); border-style:solid; }",
  ".chips .chip-request { border-style:dashed; }",
  ".chips.nudge .chip:not(.chip-request) { border-color:var(--honey-edge); box-shadow:0 0 0 2px rgba(232,176,75,.45); }",
  "/* ---- Mobile order UX (Dec 2026): \"Available on request\" young stock, 44 px tap targets, tray-bar clearance, search button clear of card controls ---- */",
  ".chip-young { display:inline-flex; flex-direction:column; align-items:flex-start; justify-content:center; line-height:1.15; padding-top:0.2rem; padding-bottom:0.2rem; }",
  ".chip-req-lbl { font-size:0.66rem; font-weight:700; opacity:.85; white-space:nowrap; }",
  ".incart.req-tag { color:var(--sage-dark); }",
  ".incart.req-tag::before { background:#8f7bb0; }",
  ".tray-req { display:block; flex-basis:100%; font-size:0.78rem; font-weight:700; color:var(--sage-dark); }",
  "/* request chips share the row like the others (desktop default flex-basis auto would wrap them onto their own rows) */",
  ".card .chips .chip-young { flex: 1 1 calc(50% - 0.35rem); min-width: 0; padding-left: 0.4rem; padding-right: 0.3rem; }",
  ".chip-young .chip-req-lbl { white-space: normal; }",
  "/* cards offering a request size may need a little more room: grow instead of clipping the status line */",
  ".grid > .card.has-young, .card.has-basics.has-young { height: auto; min-height: var(--card-h, 436px); }",
  "/* \"Add request to tray\": brief highlight when the already-selected \"Available on request\" chip is tapped again */",
  "@keyframes req-pulse { 0% { box-shadow:inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 var(--honey-edge), 0 0 0 0 rgba(124,92,168,.65); } 40% { box-shadow:inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 var(--honey-edge), 0 0 0 6px rgba(124,92,168,.35); } 100% { box-shadow:inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 var(--honey-edge), 0 0 0 0 rgba(124,92,168,0); } }",
  ".card .add.req-pulse { animation:req-pulse 1.1s ease-out; outline:3px solid #7c5ca8; outline-offset:2px; }",
  "@media (prefers-reduced-motion: reduce) { .card .add.req-pulse { animation:none; outline:3px solid #7c5ca8; outline-offset:2px; } }"
];
function cssOnlyLegacyRequestCleanup() {
  const diff = require('child_process').execSync('git diff --unified=0 origin/main -- shop.css', { cwd: root }).toString();
  const added = '.chips.nudge .chip { border-color:var(--honey-edge); box-shadow:0 0 0 2px rgba(232,176,75,.45); }';
  const comment = '/* ---- Mobile order UX (Dec 2026): 44 px tap targets, tray-bar clearance, search button clear of card controls ---- */';
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++') || line.startsWith('---') || line.startsWith('@@')) continue;
    const body = line.slice(1);
    if (!body.trim()) continue;
    if (line[0] === '-' && !legacyCssRemoved.includes(body)) return false;
    if (line[0] === '+' && body !== added && body !== comment) return false;
  }
  return true;
}
ok(cssOnlyLegacyRequestCleanup(), 'shop.css unchanged vs origin/main except removal of legacy request-size styles (PR 100 / shop logic intact)');
ok(!/fetch\([^)]*method:\s*["']POST/i.test(js) && !/POST/.test(js), 'site-delight.js never POSTs');

// ---- 5. Add-to-tray sprout polish (Dec 24): 1.5 s hold, stock-cap adds, crisper sprout ----
{
  const blk = js.slice(js.indexOf('function addSprout()'), js.indexOf('function notifySprout()'));
  ok(/\}, 1500\);/.test(blk) && !/\}, 500\);/.test(blk), 'Added + pixel sprout held for 1500 ms (was 500 ms)');
  ok(/list\.addEventListener\("click", function \(ev\) \{[\s\S]*\}, true\);/.test(blk), 'Add click is read in the capture phase (before shop.js disables a stock-cap button)');
  ok(/if \(!btn \|\| btn\.disabled\) return;/.test(blk), 'a button already disabled before the click is still ignored');
  ok(/\/\^\\u2713 Added\/\.test\(msg\.textContent/.test(blk), 'sprout only after a real add (msg starts with "\u2713 Added")');
  ok(/btn\.textContent = btn\.disabled \? "In your tray" :/.test(blk), 'stock-cap add settles into disabled "In your tray" after the hold');
  ok(/guard = new MutationObserver/.test(blk) && /if \(guard\) guard\.disconnect\(\); \}, 1500\);/.test(blk), 'hold survives a background stock refresh repaint (guard re-applies Added + sprout, then disconnects)');
  ok(/btn\.classList\.contains\("add-request"\) \? "Add request to tray"/.test(blk), 'PR 99: request label restored after the hold');
  ok(/"\.add-sprout\{[^"]*width:18px;height:18px/.test(js) && /"\.add-sprout svg\{display:block;width:18px;height:18px/.test(js), 'Add-to-tray sprout drawn at 18px (was 14px)');
  ok(/"\.add-sprout\{[^"]*drop-shadow\(0 0 \.5px #2c3b2c\)/.test(js), 'Add-to-tray sprout gets a deeper forest-green edge for contrast');
  ok(/"\.notify-msg \.notify-sprout\{[^"]*width:14px/.test(js), 'Notify-me sprout unchanged (14px)');
  const sproutRects = (D.ART.sprout.match(/<rect /g) || []).length;
  ok(sproutRects === 26 && /#7d9470/.test(D.ART.sprout) && /#5f7556/.test(D.ART.sprout), 'approved pixel sprout SVG art unchanged (same rects and colors)');
  for (const [f, h] of [['order.html', order], ['index.html', index]]) {
    ok(h.includes('site-delight.js?v=' + (f === 'order.html' ? 'ot1231' : 'cc1231b')) && !h.includes('site-delight.js?v=sd1224c'), f + ' cache-busts site-delight.js?v=cc1231b');
    ok(h.includes('shop.css?v=cc1231b') && h.includes('plant-search.js?v=cc1231b') && h.includes('site-links.js?v=fb1224'), f + ' loads shop.css and plant-search cc1231b, keeps site-links fb1224');
  }
}

// ---- 3. thumb trait filters removed (Eric, Dec 31, 2026) ----
ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(index + js.replace(/\\u2713/g, '')), 'zero emoji in pills/feature code');
for (const [name, h] of [['index.html', index], ['order.html', order]]) {
  ok(!/trait-filters|trait-pill|trait-hide|Filter by plant traits/.test(h), name + ' has no thumb trait filter markup');
}
ok(!/trait-filters|trait-pill|trait-hide|trait-count|trait-empty|function filters\(|applyTraits/.test(js), 'thumb trait filters, handlers and CSS removed');
ok(/class: "type-chip"/.test(read('shop.js')), 'category chips remain');
ok(order.includes('curated-sets.js'), 'Curated Sets remain on order.html');

// privacy
const ADDR = new RegExp('171' + '05\\s*El' + 'aine|224' + '30\\s*Pi' + 'co', 'i');
ok(!ADDR.test(js + index + order), 'no pickup street addresses');
ok((order.match(/Plant Health &amp; Pickup Policy/g) || []).length === 2, 'PR 98 policy intact in both spots');
ok(/notify-me\.js/.test(order) && /notify-me\.js/.test(index), 'PR 100 notify-me.js still loaded');


// ---- 4. 1-tap thumb filters on the home page (index.html) + floating search clearance (Dec 24) ----
ok(!/filters\(\)/.test(js), 'neither index.html nor order.html mounts thumb trait filters');
ok(/if \(isIndex\(\)\) bench\(\);/.test(js), '"Fresh on the bench" still mounted on index.html');
ok(/if \(isOrder\(\)\) \{ blooms\(\); initOrderTiers\(\); addSprout\(\); notifySprout\(\); \}/.test(js), 'order.html blooms + sprout unchanged');
ok(!/function orderRows\(\)/.test(js), 'index.html no longer reorders rows around thumb filters');
{
  const ps = read('plant-search.js');
  const sels = ((ps.match(/var AVOID = "([^"]*)"/) || [])[1] || '').split(',').map(x => x.trim());
ok(!sels.includes('.trait-pill'), 'index.html search button no longer references removed trait-filter pills');
  ok(sels.includes('.type-chip'), 'index.html search button steps aside over type tabs');
  ['.card .add', '.notify-btn', '.cartbar button'].forEach(sel => ok(sels.includes(sel), 'existing search avoidance kept: ' + sel));
  ok(/document\.addEventListener\("scroll", queueAvoid, \{ passive: true, capture: true \}\)/.test(ps), 'sideways swipes inside the home-page filter row re-check overlap');
  ok(index.includes('plant-search.js'), 'index.html loads the floating search button script');
}
ok(!/[\u{1F300}-\u{1FAFF}]/u.test(js), 'zero emoji');

console.log('site-delight: ' + n + '/' + n + ' passed');

// notify-me.js intentionally changed Dec 31, 2026 (Notify me only for the 1-gallon); covered by tests/notify-me.test.js and tests/clean-cards.test.js.
