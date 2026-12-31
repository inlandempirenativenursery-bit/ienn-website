/* Unit test: the homepage "Starter packs coming soon" (lilac aster) teaser is removed (draft preview),
   and the pixel poppy thank-you animation on order.html is untouched. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };

// ---- teaser removed ----
const index = read('index.html'), settings = read('shop-settings.js'), order = read('order.html');
ok(!fs.existsSync(path.join(root, 'teaser.js')), 'teaser.js removed');
ok(!/teaser\.js/.test(index), 'index.html no longer loads teaser.js');
ok(!/starter-teaser|st-shape-|st-flower|st-juicy|st-confetti|@keyframes st-/.test(index), 'index.html has no teaser CSS left');
ok(!/STARTER_TEASER/.test(settings), 'shop-settings.js has no STARTER_TEASER_* config left');
ok(!/Starter packs coming soon|Planting bundles/i.test(index + settings), 'no "Starter packs coming soon" / "Planting bundles" copy on index.html or shop-settings.js');
const refs = execSync("git grep -l -E 'teaser\\.js|STARTER_TEASER|starter-teaser|ienn-starter-teaser' -- ':!docs' ':!fonts/README.txt' ':!tests/starter-teaser-removed.test.js' || true", { cwd: root }).toString().trim();
ok(refs === '', 'no runtime file references the teaser (found: ' + refs + ')');
ok(/<script src="notify-me\.js/.test(index) && /<script src="notify-me\.js/.test(order), 'notify-me.js still loaded on index.html and order.html (PR 100 intact)');
ok((order.match(/Plant Health &amp; Pickup Policy/g) || []).length === 2, 'PR 98 Plant Health & Pickup Policy still in both spots on order.html');

// ---- pixel poppy thank-you animation intact ----
ok(/<div class="ty-poppy" aria-hidden="true"><svg class="poppy poppy-grow"/.test(order), 'order.html thank-you modal still has the pixel poppy SVG');
ok(/\.confirm:not\(\[hidden\]\) \.poppy \{ animation:poppy-pop/.test(order) && /@keyframes poppy-pop/.test(order), 'order.html poppy-pop animation CSS intact');
const shopCss = read('shop.css');
ok(/\.confirm-overlay:not\(\[hidden\]\) \.poppy-grow \.st \{[^}]*animation:ty-stem/.test(shopCss) && /\.confirm-overlay:not\(\[hidden\]\) \.poppy-grow \.fl \{[^}]*animation:ty-bloom/.test(shopCss), 'shop.css poppy stem/bloom step animations intact');
// order.html and shop.js carry the low-stock badge integration (tests/low-stock-flag.test.js).
for (const f of ['shop.css']) {
  let same = true;
  try { execSync('git diff --quiet origin/main -- ' + f, { cwd: root }); } catch (e) { same = false; }
  ok(same, f + ' unchanged vs origin/main');
}

console.log('starter-teaser-removed: ' + n + '/' + n + ' passed');

// notify-me.js intentionally changed Dec 31, 2026 (Notify me only for the 1-gallon); covered by tests/notify-me.test.js and tests/clean-cards.test.js.
