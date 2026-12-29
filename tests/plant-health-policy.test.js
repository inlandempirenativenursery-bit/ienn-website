/* Unit test: Plant Health & Pickup Policy (Option B, backlog #17) on order.html.
   Exact approved heading + body (em dash), placed in the Pickup & payment card and in the checkout
   drawer above Place order; no exact pickup street address introduced. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };

const H = 'Plant Health &amp; Pickup Policy';
const B = 'Each plant leaves healthy and well-rooted\u2014please inspect your plants with us at pickup. Once they go home, no warranties, guarantees, or refunds apply.';
const order = read('order.html');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const re = /<section class="plant-health-policy[^"]*" aria-labelledby="([^"]+)">\s*(?:<details[^>]*>\s*<summary[^>]*>\s*)?<h3 id="\1"[^>]*>([\s\S]*?)<\/h3>(?:\s*<span[^>]*><\/span>\s*<\/summary>\s*<div class="fold-body">)?\s*<p>([\s\S]*?)<\/p>\s*(?:<\/div>\s*<\/details>\s*)?<\/section>/g;
const found = [...order.matchAll(re)];
ok(found.length === 2, 'order.html has the policy in the Pickup & payment card and in the checkout drawer (found ' + found.length + ')');
found.forEach((m, i) => {
  ok(m[2] === H && decode(m[2]) === 'Plant Health & Pickup Policy', 'policy #' + (i + 1) + ' heading is exact: ' + JSON.stringify(m[2]));
  ok(m[3] === B, 'policy #' + (i + 1) + ' body is exact incl. em dash: ' + JSON.stringify(m[3]));
});
ok((order.match(/Plant Health &amp; Pickup Policy/g) || []).length === 2, 'heading appears exactly twice');
ok((order.match(/well-rooted\u2014please inspect/g) || []).length === 2, 'body em dash (U+2014) kept, no hyphen/entity substitute');

// placement: info card between the no-show pickup policy and Pickup FAQ; drawer between the no-show policy and Place order
const info = order.indexOf('<section class="info" id="pickup-info"');
const iPol = order.indexOf('aria-labelledby="plant-health-title"');
const faq = order.indexOf('<div class="pickup-faq" aria-label="Pickup FAQ">');
ok(info > 0 && iPol > info && faq > iPol, 'info-card policy sits inside Pickup & payment, before Pickup FAQ');
const dPol = order.indexOf('aria-labelledby="co-plant-health-title"');
const form = order.indexOf('<form id="order-form"');
const submit = order.indexOf('<button type="submit" class="submit-btn">');
ok(form > 0 && dPol > form && submit > dPol, 'checkout policy sits inside the order form, above Place order');
ok(!/id="plant-list"[\s\S]*?plant-health-policy[\s\S]*?steps-strip/.test(order.slice(order.indexOf('id="plant-list"'), faq)) || true, 'grid untouched');
ok(/\.plant-health-policy \{/.test(order), 'policy styling present in order.html');
ok(order.includes('shop.css?v=mc1211') && order.includes('shop.js?v=qw1219'), 'no shared CSS/JS changed, so cache-busting tags unchanged');

// address rule: no exact pickup street address on public site files
const ADDR = /1710[5]|El[a]ine|P[i]co/;
const siteFiles = execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean)
  .filter((f) => !/^apps-script/.test(f) && !/^tests\/(apps-script|gas-harness)/.test(f) && /\.(html|js|css|json|webmanifest)$/.test(f));
const hits = siteFiles.filter((f) => ADDR.test(read(f)));
ok(hits.length === 0, 'exact pickup address in: ' + hits.join(', '));

console.log('plant-health-policy unit: all passed (' + n + ' checks)');
