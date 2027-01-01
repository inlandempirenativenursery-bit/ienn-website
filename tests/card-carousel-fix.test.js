/* Unit test: the third "clean photo" panel on plant cards must fill the card height on every card.
   Bug (Dec 24, 2026, iPhone Safari): .pane-clean used height:100%. On cards whose .card-track height is auto
   (notify-me size rows on index.html + order.html, and "Available on request" young-stock cards on index.html),
   the percentage could not resolve and WebKit collapsed the panel to 0 px: the card went white on the third panel,
   there was nothing to touch, and swiping/tapping back did nothing. Fix: height:auto + align-self:stretch. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };

const css = read('shop.css');
const rules = [...css.matchAll(/(^|[}\n])\s*\.pane-clean\s*\{([^}]*)\}/g)].map(m => m[2]);
ok(rules.length >= 1, 'shop.css has a .pane-clean rule');
const base = rules.find(r => /flex\s*:/.test(r));
ok(!!base, '.pane-clean base rule found');
ok(/height\s*:\s*auto/.test(base), '.pane-clean uses height:auto (percentage height collapses on auto-height tracks)');
ok(!/height\s*:\s*100%/.test(base), '.pane-clean does not use height:100%');
ok(/align-self\s*:\s*stretch/.test(base), '.pane-clean stretches to the track height');

// No later rule may put a percentage height back on the clean panel.
const later = [...css.matchAll(/([^{}]*\.pane-clean[^{}]*)\{([^}]*)\}/g)].filter(m => /height\s*:\s*\d+%/.test(m[2]) && !/img|picture/.test(m[1]));
ok(later.length === 0, 'no percentage height on .pane-clean in shop.css: ' + later.map(m => m[1].trim()).join(', '));
const notify = read('notify-me.js');
const nLater = [...notify.matchAll(/([^{}]*\.pane-clean[^{}]*)\{([^}]*)\}/g)].filter(m => /height\s*:\s*\d+%/.test(m[2]));
ok(nLater.length === 0, 'notify-me.js does not set a percentage height on .pane-clean');

// The clean panel image still fills the panel.
ok(/\.pane-clean img \{[^}]*position:absolute;[^}]*inset:0;[^}]*height:100%/.test(css), '.pane-clean img still fills the panel');

// Both pages load the shared stylesheet with a refreshed cache key so phones pick up the fix.
for (const f of ['index.html', 'order.html']) {
  const h = read(f);
  ok(/<link rel="stylesheet" href="shop\.css\?v=cc1231b">/.test(h), f + ' loads shop.css?v=cc1231b');
  ok(/shop\.js/.test(h), f + ' still loads shop.js (card panels built there)');
}
// Panel loop logic unchanged: front -> basics -> clean photo -> front.
const js = read('shop.js');
ok(/pane-clean/.test(js) && /Third panel: the front photo alone/.test(js), 'shop.js still builds the clean photo third panel');

console.log('card-carousel-fix: ' + n + '/' + n + ' passed');
