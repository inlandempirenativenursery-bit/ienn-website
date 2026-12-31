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
ok(cssOnlyLegacyRequestCleanup(), 'shop.css unchanged vs origin/main except removal of legacy request-size styles');

console.log('starter-teaser-removed: ' + n + '/' + n + ' passed');

// notify-me.js intentionally changed Dec 31, 2026 (Notify me only for the 1-gallon); covered by tests/notify-me.test.js and tests/clean-cards.test.js.
