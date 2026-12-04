/* Plant link: ?plant=<slug> on index.html and order.html lands on that plant's card (mock feed; nothing is sent).
   Run: NODE_PATH=<playwright node_modules> node tests/plant-link.e2e.js   (CHROME=/usr/bin/google-chrome) */
const { chromium } = require(process.env.PW || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
const S = (k, l, p, q) => ({ key: k, size: l, price: p, qty: q });
const sizes = () => [S('4"', '4-inch pot', 6, 10), S('1 gal', '1-gallon', 15, 5)];
const real = [['White sage', 'Salvia apiana'], ['Black sage', 'Salvia mellifera'], ['Coyote brush', 'Baccharis pilularis'], ['Sugarbush', 'Rhus ovata']];
const plants = real.map(([n, b]) => ({ name: n, fullName: n + ' (' + b + ')', botanical: b, sizes: sizes() }));
for (let i = 1; i <= 26; i++) plants.push({ name: 'Mock plant ' + i, fullName: 'Mock plant ' + i, botanical: '', sizes: sizes() });   // pushes the target past the first render batch
plants.push({ name: 'Yarrow', fullName: 'Yarrow (Achillea millefolium)', botanical: 'Achillea millefolium', sizes: sizes() });
plants.push({ name: 'Southern woodland penstemon', fullName: 'Southern woodland penstemon (Penstemon grinnellii)', botanical: 'Penstemon grinnellii', sizes: sizes() });
const feed = { version: 3, taxIncluded: true, plants };

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x'), f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/order.html' : u.pathname));
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: 'http://127.0.0.1:' + srv.address().port + '/' }));
  });
}

(async () => {
  const { srv, url } = await startServer();
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  let fail = 0, n = 0;
  const check = (ok, msg) => { n++; if (!ok) { fail++; console.error('FAIL: ' + msg); } else console.log('ok: ' + msg); };
  async function open(rel, opts) {
    opts = opts || {};
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    if (fs.existsSync(path.join(__dirname, 'stub-analytics.js'))) await require('./stub-analytics')(ctx);
    if (opts.tab) await ctx.addInitScript((t) => { try { sessionStorage.setItem('ienn-type-tab', t); } catch (e) {} }, opts.tab);
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.route(/script\.google\.com/, (route) => /view=inventory/.test(route.request().url())
      ? route.fulfill({ contentType: 'application/json', body: JSON.stringify(feed) }) : route.fulfill({ contentType: 'text/html', body: '<h1>x</h1>' }));
    await page.goto(url + rel, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#plant-list button.add', { timeout: 15000 });
    return { ctx, page, errs };
  }
  const state = (page, id) => page.evaluate((id) => {
    const c = document.querySelector('#plant-list .card[data-id="' + id + '"]'), r = c && c.getBoundingClientRect();
    return { exists: !!c, visible: !!c && c.offsetParent !== null, inView: !!r && r.top >= 0 && r.top < window.innerHeight * 0.6 && r.bottom > 0, y: window.pageYOffset,
      type: document.getElementById('plant-list').getAttribute('data-type'), tray: localStorage.getItem('ienn-cart-v2'), count: (document.getElementById('cartbar-count') || {}).textContent };
  }, id);
  const trayEmpty = (s) => !s.tray || s.tray === '{}';
  const glow = (page) => page.waitForFunction(() => !!document.querySelector('#plant-list .card.ps-hit'), null, { timeout: 4000, polling: 'raf' }).then(() => true, () => false);

  try {
    for (const rel of ['order.html', 'index.html']) {
      // lands on a card past the first render batch, highlights it, tray untouched
      let t = await open(rel + '?plant=yarrow');
      const g = await glow(t.page); await t.page.waitForTimeout(1600);
      let s = await state(t.page, 'yarrow');
      check(s.exists && s.inView, rel + ' ?plant=yarrow scrolls to the Yarrow card (y=' + s.y + ')');
      check(g, rel + ' the card glows (ps-hit)');
      check(trayEmpty(s), rel + ' tray stays empty (' + s.tray + ')');
      check(await t.page.evaluate(() => !document.querySelector('.card.ps-hit')), rel + ' the glow is brief');
      check(t.errs.length === 0, rel + ' no page errors ' + t.errs.join('|'));
      await t.ctx.close();

      // a filtered tab must not hide the card
      t = await open(rel + '?plant=yarrow', { tab: 'shrub' }); await t.page.waitForTimeout(1600);
      s = await state(t.page, 'yarrow');
      check(s.visible && s.inView && s.type === 'all', rel + ' with the Shrubs tab saved, Yarrow is visible and the grid is on All (data-type=' + s.type + ')');
      await t.ctx.close();

      // old renamed slug (alias map) and slug of the shown name both work
      t = await open(rel + '?plant=grinnells-beardtongue'); await t.page.waitForTimeout(1600);
      s = await state(t.page, 'southern-woodland-penstemon'); check(s.exists && s.inView, rel + ' old slug grinnells-beardtongue lands on Southern woodland penstemon');
      await t.ctx.close();

      // unknown slug and hidden plant: normal shop, nothing scrolled, no error, tray empty
      for (const bad of ['no-such-plant', 'coyote-brush', '1', '']) {
        t = await open(rel + '?plant=' + bad); await t.page.waitForTimeout(1200);
        s = await state(t.page, bad || 'x');
        const cards = await t.page.evaluate(() => document.querySelectorAll('#plant-list .card').length);
        check(s.y === 0 && cards >= 12 && trayEmpty(s) && t.errs.length === 0 && !(await t.page.evaluate(() => /not found|error/i.test(document.body.innerText))),
          rel + ' ?plant=' + JSON.stringify(bad) + ' shows the normal shop (y=' + s.y + ', cards=' + cards + ')');
        await t.ctx.close();
      }
    }

    // existing prefill still works and ?plant does not interfere
    let t = await open('order.html?white-sage=1'); let s = await state(t.page, 'white-sage');
    check(/white-sage\|/.test(s.tray || '') && s.y === 0, 'order.html?white-sage=1 still prefills the tray without scrolling (' + s.tray + ')');
    await t.ctx.close();
    t = await open('order.html?plant=yarrow&white-sage=1'); await t.page.waitForTimeout(1600); s = await state(t.page, 'yarrow');
    check(/white-sage\|/.test(s.tray || '') && !/yarrow/.test(s.tray || '') && s.inView, 'plant + prefill together: lands on Yarrow, tray has only White sage (' + s.tray + ')');
    await t.ctx.close();
  } finally { await browser.close(); srv.close(); }
  console.log(fail ? fail + ' of ' + n + ' FAILED' : 'plant-link e2e: ' + n + '/' + n + ' passed');
  process.exit(fail ? 1 : 0);
})();
