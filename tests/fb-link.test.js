// Facebook link: the site points to the Inland Empire Native Nursery business Page
// (https://www.facebook.com/profile.php?id=61596686310212), never the old profile id.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const OLD_ID = '6159537' + '4847391'; // split so this test file itself never contains the old id
const NEW_URL = 'https://www.facebook.com/profile.php?id=61596686310212';
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// every tracked text file in the repo (site files, scripts, docs, tests)
const files = execSync('git ls-files', { cwd: root, encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter((f) => !/\.(png|jpe?g|webp|gif|ico|woff2?|ttf|otf|pdf)$/i.test(f))
  .filter((f) => fs.existsSync(path.join(root, f)));

let old = 0;
files.forEach((f) => {
  const n = read(f).split(OLD_ID).length - 1;
  if (n) console.error(f + ': ' + n + ' occurrence(s) of old Facebook id');
  old += n;
});
assert.strictEqual(old, 0, 'old Facebook profile id ' + OLD_ID + ' must not appear anywhere');

// every Facebook link on the site uses the business Page URL
const PAGES = ['index.html', 'about.html', 'order.html'];
PAGES.forEach((f) => {
  const html = read(f);
  const fb = [...html.matchAll(/<a\b[^>]*class="[^"]*\bfb-link\b[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.ok(fb.length >= 1, f + ' should have a Facebook link');
  fb.forEach((tag) => {
    const href = (tag.match(/href="([^"]*)"/) || [])[1];
    assert.strictEqual(href, NEW_URL, f + ' Facebook link href');
  });
  assert.ok(html.includes('<script src="site-links.js'), f + ' loads site-links.js');
});

// the shared script that rewrites a.fb-link hrefs at runtime
const links = read('site-links.js');
const m = links.match(/IENN_FACEBOOK_URL\s*=\s*'([^']*)'/);
assert.ok(m, 'site-links.js defines IENN_FACEBOOK_URL');
assert.strictEqual(m[1], NEW_URL, 'site-links.js IENN_FACEBOOK_URL');

// any other facebook.com URL anywhere in the repo must carry the new id
files.forEach((f) => {
  [...read(f).matchAll(/facebook\.com\/[^"'\s<>)]*/g)].forEach((u) => {
    if (/profile\.php/.test(u[0])) assert.ok(u[0].includes('id=61596686310212'), f + ': ' + u[0]);
  });
});

console.log('fb-link.test.js: ok (' + PAGES.length + ' pages + site-links.js -> ' + NEW_URL + ', 0 old ids)');
