/* Visit counting: events fire with the right names, no cookies, no personal fields, and
   nothing is sent from localhost. Run: NODE_PATH=<playwright node_modules> node tests/visit-count.e2e.js */
const { chromium } = require(process.env.PW || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
const S = (k, l, p, q) => ({ key: k, size: l, price: p, qty: q });
const sizes = () => [S('4"', '4-inch pot', 6, 10), S('1 gal', '1-gallon', 15, 5)];
const plants = [
  { name: 'White sage', fullName: 'White sage (Salvia apiana)', botanical: 'Salvia apiana', sizes: sizes() },
  { name: 'Yarrow', fullName: 'Yarrow (Achillea millefolium)', botanical: 'Achillea millefolium', sizes: sizes() }
];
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

  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await require('./stub-analytics')(ctx);
    const page = await ctx.newPage(), errs = [], blocked = [], thirdParty = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('request', (req) => {
      const u = req.url();
      if (/gc\.zgo\.at|goatcounter\.com|cloudflareinsights\.com/.test(u)) thirdParty.push(u);
    });
    await page.route(/script\.google\.com/, (route) => /view=inventory/.test(route.request().url())
      ? route.fulfill({ contentType: 'application/json', body: JSON.stringify(feed) })
      : route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, orderId: 'T-1', total: 6 }) }));

    await page.goto(url + 'order.html?plant=yarrow', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#plant-list button.add', { timeout: 15000 });
    await page.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'plant-link'), null, { timeout: 8000 });

    const afterLand = await page.evaluate(() => ({
      log: (window.__iennVisitLog || []).slice(),
      cookie: document.cookie,
      siteId: (window.IENN_VISIT_COUNT || {}).siteId,
      wouldSend: typeof iennVisitCountShouldSend === 'function' && iennVisitCountShouldSend()
    }));
    check(afterLand.log.length === 1 && afterLand.log[0].name === 'plant-link' && afterLand.log[0].slug === 'yarrow',
      'plant-link fires with slug yarrow (' + JSON.stringify(afterLand.log) + ')');
    check(Object.keys(afterLand.log[0]).sort().join(',') === 'name,slug', 'plant-link fields are only name and slug');
    check(afterLand.siteId === '', 'siteId is the empty placeholder');
    check(afterLand.wouldSend === false, 'localhost does not send');
    check(afterLand.cookie === '', 'document.cookie stays empty after a plant-link landing');
    const cookies1 = await ctx.cookies();
    check(cookies1.length === 0, 'no cookies set after landing (' + JSON.stringify(cookies1) + ')');

    await page.locator('.card[data-id="yarrow"] .chip[data-key="4\\""]').click();
    await page.locator('.card[data-id="yarrow"] button.add').click();
    await page.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'added-to-tray'), null, { timeout: 4000 });

    await page.locator('#cartbar-go').click();
    await page.waitForSelector('#checkout:not([hidden])', { timeout: 4000 });

    const mid = await page.evaluate(() => {
      const log = (window.__iennVisitLog || []).slice();
      const leaked = JSON.stringify(log);
      return { log, cookie: document.cookie, leaked: /@|909|Example|Ada|phone|email/i.test(leaked) };
    });
    const names = mid.log.map((e) => e.name);
    check(names[0] === 'plant-link' && names.includes('added-to-tray') && names.includes('order-form-opened'),
      'event order includes plant-link, added-to-tray, order-form-opened (' + names.join(', ') + ')');
    const added = mid.log.find((e) => e.name === 'added-to-tray');
    check(added && added.slug === 'yarrow' && Object.keys(added).sort().join(',') === 'name,slug', 'added-to-tray sends only name and slug yarrow');
    const opened = mid.log.find((e) => e.name === 'order-form-opened');
    check(opened && Object.keys(opened).join(',') === 'name', 'order-form-opened is a count-only event');
    check(mid.cookie === '' && mid.leaked === false, 'still no cookies or personal fields after Add and checkout');

    const submitted = await page.evaluate(() => {
      const ev = iennVisitEvent('order-submitted', {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        phone: '9095550100',
        notes: 'leave it at the desk',
        address: '123 Example Street',
        slug: 'yarrow'
      });
      return { ev, log: (window.__iennVisitLog || []).slice(), cookie: document.cookie };
    });
    check(submitted.ev && submitted.ev.name === 'order-submitted' && submitted.ev.slug === 'yarrow', 'order-submitted keeps an optional slug');
    const evKeys = Object.keys(submitted.ev).sort().join(',');
    check(evKeys === 'name,slug', 'order-submitted keys are only name (event) and slug, not form fields (' + evKeys + ')');
    const dump = JSON.stringify(submitted.log);
    check(!dump.includes('Ada') && !dump.includes('ada@') && !dump.includes('9095550100') && !dump.includes('Example Street'),
      'personal fields never appear in the visit log');
    check(submitted.cookie === '', 'document.cookie still empty after order-submitted');
    const cookies2 = await ctx.cookies();
    check(cookies2.length === 0, 'no cookies set after the funnel (' + JSON.stringify(cookies2) + ')');
    check(thirdParty.filter((u) => /gc\.zgo\.at|goatcounter\.com/.test(u)).length === 0,
      'no GoatCounter requests from localhost (siteId empty): ' + thirdParty.join(' | '));
    check(errs.length === 0, 'no page errors ' + errs.join('|'));

    // unknown plant: no plant-link event
    const page2 = await ctx.newPage();
    await page2.route(/script\.google\.com/, (route) => /view=inventory/.test(route.request().url())
      ? route.fulfill({ contentType: 'application/json', body: JSON.stringify(feed) }) : route.abort());
    await page2.goto(url + 'order.html?plant=no-such-plant', { waitUntil: 'domcontentloaded' });
    await page2.waitForSelector('#plant-list button.add', { timeout: 15000 });
    await page2.waitForTimeout(800);
    const unknown = await page2.evaluate(() => window.__iennVisitLog || []);
    check(unknown.every((e) => e.name !== 'plant-link'), 'unknown ?plant= slug does not fire plant-link (' + JSON.stringify(unknown) + ')');
    await page2.close();
    await ctx.close();
  } catch (e) {
    fail++; n++; console.error('FAIL: ' + e.stack);
  } finally {
    await browser.close();
    srv.close();
  }
  console.log(fail ? fail + ' of ' + n + ' FAILED' : 'visit-count e2e: ' + n + '/' + n + ' passed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
