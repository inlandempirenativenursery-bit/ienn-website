/* Unit tests: IENN "fun & delight" preview (Fresh on the bench, rotating thank-you blooms + pixel sprout, 1-tap trait filters). */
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
for (const f of ['shop.css']) { let same = true; try { require('child_process').execSync('git diff --quiet origin/main -- ' + f, { cwd: root }); } catch (e) { same = false; } ok(same, f + ' unchanged vs origin/main (PR 100 / shop logic intact)'); }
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
    ok(h.includes('site-delight.js?v=sd1224c') && !h.includes('sd1224b'), f + ' cache-busts site-delight.js?v=sd1224c');
    ok(h.includes('shop.css?v=cc1224') && h.includes('plant-search.js?v=ps1224') && h.includes('site-links.js?v=fb1224'), f + ' keeps shop.css cc1224, plant-search ps1224, site-links fb1224');
  }
}

// ---- 3. 1-tap trait filters ----
eq(D.TRAITS.map(t => t[1]), ['Pollinators', 'Fragrant', 'Full sun', 'Low water'], 'exact 4 pill labels');
ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(D.TRAITS.map(t => t[1]).join('') + index + js.replace(/\\u2713/g, '')), 'zero emoji in pills/feature code');
eq(D.countLine(3), 'Showing 3 plants', 'species-match line');
eq(D.countLine(1), 'Showing 1 plant', 'singular species-match line');
eq(D.EMPTY_COPY, 'No plants match all selected traits\u2014tap a filter to broaden.', 'exact empty-state copy');
ok(D.matchesAll(['pollinators', 'lowwater'], ['pollinators', 'lowwater']) && !D.matchesAll(['pollinators'], ['pollinators', 'lowwater']), 'multi-select is AND');
ok(D.matchesAll([], []), 'no selection matches all');
ok(/\.trait-filters\{display:flex;flex-wrap:nowrap;[^}]*overflow-x:auto;[^}]*-webkit-overflow-scrolling:touch/.test(js), 'single swipeable row, no wrapping');
ok(/\.trait-pill\{[^}]*min-height:44px/.test(js), '44 px tap height');
ok(/\.trait-pill\[aria-pressed=\\"true\\"\]\{background:#3F5143;[^}]*color:#f8f6f3\}/.test(js), 'active = deep forest sage fill, cream text');
ok(/\.trait-pill\{[^}]*transition:[^}]*150ms/.test(js) && /\.trait-pill:active\{transform:scale\(0\.98\)\}/.test(js), '150 ms transition + 0.98 press scale');
ok(/prefers-reduced-motion:reduce\)\{\.trait-pill\{transition:none\}\.trait-pill:active\{transform:none\}/.test(js), 'press scale honours reduced motion');
ok(/list\.parentNode\.insertBefore\(bar, list\)/.test(js), 'filter row inserted directly above the plant grid (after the type tabs)');

// verified trait map from data/plant-basics.js
const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('data/plant-basics.js') + ';this.b=iennBasics;this.dn=iennDisplayName;this.db=iennDisplayBotanical;this.hidden=typeof iennHidden==="function"?iennHidden:function(){return false};', ctx);
const basicsSrc = read('data/plant-basics.js');
const names = [...basicsSrc.matchAll(/"([^"]+)": "([^"]+)"/g)];
const feed = [['White sage','Salvia apiana'],['Black sage','Salvia mellifera'],['Sticky monkeyflower','Diplacus longiflorus'],['Yarrow','Achillea millefolium'],['Narrowleaf milkweed','Asclepias fascicularis'],['California buckwheat','Eriogonum fasciculatum'],['Datura','Datura wrightii'],['Bush sunflower','Encelia californica'],['Desert marigold','Baileya multiradiata'],['Showy penstemon','Penstemon spectabilis'],['Sugarbush','Rhus ovata'],['Chaparral yucca','Hesperoyucca whipplei'],['Deergrass','Muhlenbergia rigens'],['California sagebrush','Artemisia californica'],['Brittlebush','Encelia farinosa'],['Woolly blue curls','Trichostema lanatum'],['California fuchsia','Epilobium canum'],['Matilija poppy','Romneya coulteri'],['Conejo buckwheat','Eriogonum crocatum'],['Four-winged saltbush','Atriplex canescens'],['Deerweed','Acmispon glaber'],['Apricot mallow','Sphaeralcea ambigua'],['Scarlet monkeyflower','Erythranthe cardinalis'],['Blue grama','Bouteloua gracilis'],["St. Catherine's lace",'Eriogonum giganteum'],['Morning glory','Calystegia macrostegia'],['California poppy','Eschscholzia californica'],['Scarlet bugler','Penstemon centranthifolius'],['Showy milkweed','Asclepias speciosa'],['Woollypod milkweed','Asclepias eriocarpa'],['Southern woodland penstemon','Penstemon grinnellii'],['Purple needlegrass','Stipa pulchra']];
const map = {};
for (const [nm, bot] of feed) map[ctx.dn(nm)] = D.traitsFor(ctx.b(ctx.db(bot)));
eq(map['California sagebrush'], ['fragrant', 'fullsun', 'lowwater'], 'California sagebrush: fragrant (scent), full sun, low water; not pollinators (birds only)');
eq(map['Deergrass'], ['fullsun'], 'Deergrass: full sun only (water 2, birds only)');
eq(map['Yarrow'], ['pollinators', 'fragrant', 'fullsun', 'lowwater'], 'Yarrow: approved care copy says "low water needs"');
eq(map['Blue grama'], ['pollinators', 'fullsun', 'lowwater'], 'Blue grama: butterflies; desc says low-water bunchgrass');
eq(map['Scarlet monkeyflower'], ['pollinators', 'fullsun'], 'Scarlet monkeyflower: regular water (3) -> not low water');
eq(map['Showy milkweed'], ['pollinators', 'fragrant', 'fullsun', 'lowwater'], 'Showy milkweed: care intro says fragrant flowers');
eq(map['Narrowleaf milkweed'], ['pollinators', 'fullsun'], 'Narrowleaf milkweed: water 2, no low-water copy');
eq(map['Morning glory'], ['pollinators', 'fullsun'], 'Morning glory: water 2');
eq(map["St. Catherine's lace"], ['pollinators', 'fullsun'], "St. Catherine's lace: low-moderate water, no low-water copy");
eq(map['White sage'], ['pollinators', 'fragrant', 'fullsun', 'lowwater'], 'White sage all four');
eq(D.traitsFor(null), [], 'unknown plant -> no traits (never invented)');
const lines = Object.keys(map).map(k => '| ' + k + ' | ' + ['pollinators', 'fragrant', 'fullsun', 'lowwater'].map(t => map[k].includes(t) ? 'yes' : '').join(' | ') + ' |');
if (process.env.PRINT_MAP) console.log(lines.join('\n'));

// privacy
const ADDR = new RegExp('171' + '05\\s*El' + 'aine|224' + '30\\s*Pi' + 'co', 'i');
ok(!ADDR.test(js + index + order), 'no pickup street addresses');
ok((order.match(/Plant Health &amp; Pickup Policy/g) || []).length === 2, 'PR 98 policy intact in both spots');
ok(/notify-me\.js/.test(order) && /notify-me\.js/.test(index), 'PR 100 notify-me.js still loaded');


// ---- 4. 1-tap thumb filters on the home page (index.html) + floating search clearance (Dec 24) ----
ok(/if \(isIndex\(\) \|\| isOrder\(\)\) filters\(\);/.test(js), 'index.html mounts the same 1-tap trait filters as order.html');
ok(/if \(isIndex\(\)\) bench\(\);/.test(js), '"Fresh on the bench" still mounted on index.html');
ok(/if \(isOrder\(\)\) \{ blooms\(\); addSprout\(\); notifySprout\(\); \}/.test(js), 'order.html blooms + sprout unchanged');
ok(/function orderRows\(\)/.test(js) && /insertBefore\(tabs, bar\)/.test(js) && /new MutationObserver\(orderRows\)\.observe\(list\.parentNode, \{ childList: true \}\)/.test(js), 'index.html: type tabs kept before the trait-filter row even when the grid renders later');
{
  const ps = read('plant-search.js');
  const sels = ((ps.match(/var AVOID = "([^"]*)"/) || [])[1] || '').split(',').map(x => x.trim());
  ok(sels.includes('.trait-pill'), 'index.html search button steps aside over trait-filter pills (e.g. "Low water")');
  ok(sels.includes('.type-chip'), 'index.html search button steps aside over type tabs');
  ['.card .add', '.notify-btn', '.cartbar button'].forEach(sel => ok(sels.includes(sel), 'existing search avoidance kept: ' + sel));
  ok(/document\.addEventListener\("scroll", queueAvoid, \{ passive: true, capture: true \}\)/.test(ps), 'sideways swipes inside the home-page filter row re-check overlap');
  ok(index.includes('plant-search.js'), 'index.html loads the floating search button script');
}
ok(!/[\u{1F300}-\u{1FAFF}]/u.test(js), 'zero emoji');

console.log('site-delight: ' + n + '/' + n + ' passed');

// notify-me.js intentionally changed Dec 31, 2026 (Notify me only for the 1-gallon); covered by tests/notify-me.test.js and tests/clean-cards.test.js.
