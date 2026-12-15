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
    check(afterLand.siteId === 'inlandempirenativenursery', 'siteId is the public GoatCounter site code (' + afterLand.siteId + ')');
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
      'no GoatCounter requests from localhost (preview/localhost never send): ' + thirdParty.join(' | '));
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

    async function shopPage(rel, context) {
      const pg = await context.newPage(), pageErrs = [];
      pg.on('pageerror', (e) => pageErrs.push(String(e)));
      await pg.route(/script\.google\.com/, (route) => /view=inventory/.test(route.request().url())
        ? route.fulfill({ contentType: 'application/json', body: JSON.stringify(feed) }) : route.abort());
      await pg.goto(url + rel, { waitUntil: 'domcontentloaded' });
      await pg.waitForSelector('#plant-list button.add', { timeout: 15000 });
      return { pg, pageErrs };
    }

    // whitelisted src: extra events, sessionStorage only, plant-link still lands, no cookies
    const ctxIg = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await require('./stub-analytics')(ctxIg);
    let t = await shopPage('order.html?plant=yarrow&src=ig', ctxIg);
    await t.pg.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'plant-link'), null, { timeout: 8000 });
    const igLand = await t.pg.evaluate(() => {
      const c = document.querySelector('#plant-list .card[data-id="yarrow"]');
      const r = c && c.getBoundingClientRect();
      return {
        log: (window.__iennVisitLog || []).slice(),
        src: sessionStorage.getItem('ienn-visit-src'),
        cookie: document.cookie,
        inView: !!r && r.top >= 0 && r.top < window.innerHeight * 0.6,
        tray: localStorage.getItem('ienn-cart-v2')
      };
    });
    const igNames = igLand.log.map((e) => e.name + (e.slug ? ':' + e.slug : ''));
    check(igNames[0] === 'src' && igLand.log[0].src === 'ig' && !igLand.log[0].slug, 'src:ig fires on a whitelisted landing (' + igNames.join(', ') + ')');
    check(igNames.includes('plant-link:yarrow') && igNames.includes('plant-link-ig:yarrow'), 'plant-link and plant-link-ig:yarrow both fire');
    check(igLand.src === 'ig' && igLand.cookie === '', 'src is stored in sessionStorage only (cookie=' + JSON.stringify(igLand.cookie) + ')');
    check((await ctxIg.cookies()).length === 0, 'no cookies after a tagged plant-link');
    check(igLand.inView, 'plant-link with src still lands on the Yarrow card');
    check(!igLand.tray || igLand.tray === '{}', 'tagged plant-link does not prefill the tray (' + igLand.tray + ')');

    await t.pg.locator('.card[data-id="yarrow"] .chip[data-key="4\\""]').click();
    await t.pg.locator('.card[data-id="yarrow"] button.add').click();
    await t.pg.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'added-to-tray-ig'), null, { timeout: 4000 });
    await t.pg.locator('#cartbar-go').click();
    await t.pg.waitForSelector('#checkout:not([hidden])', { timeout: 4000 });
    const igMid = await t.pg.evaluate(() => {
      iennVisitEvent('order-submitted', { name: 'Ada Lovelace', email: 'ada@example.com', phone: '9095550100', notes: 'x', address: '123 Example Street' });
      return { log: (window.__iennVisitLog || []).slice(), cookie: document.cookie, src: sessionStorage.getItem('ienn-visit-src') };
    });
    const igAll = igMid.log.map((e) => e.name + (e.slug ? ':' + e.slug : ''));
    check(igAll.includes('added-to-tray:yarrow') && igAll.includes('added-to-tray-ig:yarrow'), 'added-to-tray is attributed with -ig');
    check(igAll.includes('order-form-opened') && igAll.includes('order-form-opened-ig'), 'order-form-opened is attributed with -ig');
    check(igAll.includes('order-submitted') && igAll.includes('order-submitted-ig'), 'order-submitted is attributed with -ig');
    check(!JSON.stringify(igMid.log).includes('Ada') && !JSON.stringify(igMid.log).includes('ada@') && !JSON.stringify(igMid.log).includes('Example Street'), 'tagged events still drop personal fields');
    check(igMid.cookie === '' && (await ctxIg.cookies()).length === 0 && igMid.src === 'ig', 'still no cookies after attributed funnel');
    check(t.pageErrs.length === 0, 'no page errors on tagged landing ' + t.pageErrs.join('|'));

    // src is remembered for later pages in the same tab (query string gone).
    // sessionStorage is per tab, so this is a same-page navigation, not a new tab.
    await t.pg.locator('#checkout-close').click().catch(() => {});
    await t.pg.goto(url + 'order.html', { waitUntil: 'domcontentloaded' });
    await t.pg.waitForSelector('#plant-list .card[data-id="white-sage"] button.add', { timeout: 15000 });
    const sage = t.pg.locator('.card[data-id="white-sage"]');
    await sage.locator('.chip').filter({ hasText: '4-inch' }).click();
    await sage.locator('button.add').click();
    await t.pg.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'added-to-tray-ig' && e.slug === 'white-sage'), null, { timeout: 8000 });
    const carried = await t.pg.evaluate(() => ({
      src: sessionStorage.getItem('ienn-visit-src'),
      log: (window.__iennVisitLog || []).slice(),
      cookie: document.cookie
    }));
    check(carried.src === 'ig', 'sessionStorage still has ig after a same-tab navigation');
    check(carried.log.some((e) => e.name === 'added-to-tray-ig' && e.slug === 'white-sage'), 'later added-to-tray is still attributed: ' + JSON.stringify(carried.log));
    check(!(carried.log || []).some((e) => e.name === 'src'), 'src:ig is not fired again when the URL has no src');
    check(carried.cookie === '' && (await ctxIg.cookies()).length === 0, 'session carry uses no cookies');
    await t.pg.close();
    await ctxIg.close();


    // business card QR scan (?src=card) behaves like the ig landing
    const ctxCard = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await require('./stub-analytics')(ctxCard);
    const cardGc = [];
    ctxCard.on('request', (rq) => { if (/goatcounter|gc\.zgo\.at/.test(rq.url())) cardGc.push(rq.url()); });
    t = await shopPage('order.html?plant=yarrow&src=card', ctxCard);
    await t.pg.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'plant-link'), null, { timeout: 8000 });
    const cardLand = await t.pg.evaluate(() => ({
      log: (window.__iennVisitLog || []).slice(),
      src: sessionStorage.getItem('ienn-visit-src'),
      cookie: document.cookie,
      tray: localStorage.getItem('ienn-cart-v2')
    }));
    const cardNames = cardLand.log.map((e) => e.name + (e.slug ? ':' + e.slug : ''));
    check(cardNames[0] === 'src' && cardLand.log[0].src === 'card' && !cardLand.log[0].slug, 'src:card fires on a business card landing (' + cardNames.join(', ') + ')');
    check(cardNames.includes('plant-link:yarrow') && cardNames.includes('plant-link-card:yarrow'), 'plant-link and plant-link-card:yarrow both fire');
    check(cardLand.src === 'card' && cardLand.cookie === '' && (await ctxCard.cookies()).length === 0, 'card src is stored in sessionStorage only');
    check(!cardLand.tray || cardLand.tray === '{}', 'card plant-link does not prefill the tray (' + cardLand.tray + ')');
    await t.pg.locator('.card[data-id="yarrow"] .chip[data-key="4\\""]').click();
    await t.pg.locator('.card[data-id="yarrow"] button.add').click();
    await t.pg.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'added-to-tray-card'), null, { timeout: 4000 });
    await t.pg.locator('#cartbar-go').click();
    await t.pg.waitForSelector('#checkout:not([hidden])', { timeout: 4000 });
    const cardMid = await t.pg.evaluate(() => {
      iennVisitEvent('order-submitted');
      return { log: (window.__iennVisitLog || []).slice(), src: sessionStorage.getItem('ienn-visit-src') };
    });
    const cardAll = cardMid.log.map((e) => e.name + (e.slug ? ':' + e.slug : ''));
    check(cardAll.includes('added-to-tray:yarrow') && cardAll.includes('added-to-tray-card:yarrow'), 'added-to-tray is attributed with -card');
    check(cardAll.includes('order-form-opened') && cardAll.includes('order-form-opened-card'), 'order-form-opened is attributed with -card');
    check(cardAll.includes('order-submitted') && cardAll.includes('order-submitted-card'), 'order-submitted is attributed with -card');
    check(cardMid.src === 'card', 'sessionStorage still holds card through the funnel');
    check(cardGc.length === 0, 'no GoatCounter requests from localhost for src=card (' + cardGc.length + ')');
    check(t.pageErrs.length === 0, 'no page errors on card landing ' + t.pageErrs.join('|'));
    await t.pg.close();
    await ctxCard.close();

    const ctxCardOnly = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await require('./stub-analytics')(ctxCardOnly);
    t = await shopPage('order.html?src=card', ctxCardOnly);
    const cardOnly = await t.pg.evaluate(() => ({ tray: localStorage.getItem('ienn-cart-v2'), src: sessionStorage.getItem('ienn-visit-src'), log: (window.__iennVisitLog || []).slice() }));
    check(!cardOnly.tray || cardOnly.tray === '{}', 'order.html?src=card does not prefill a plant (' + cardOnly.tray + ')');
    check(cardOnly.src === 'card', 'src=card-only link stores card');
    check(cardOnly.log.length === 1 && cardOnly.log[0].name === 'src' && cardOnly.log[0].src === 'card', 'src=card-only link logs src:card (' + JSON.stringify(cardOnly.log) + ')');
    await t.pg.goto(url + 'order.html', { waitUntil: 'domcontentloaded' });
    await t.pg.waitForSelector('#plant-list .card[data-id="white-sage"] button.add', { timeout: 15000 });
    const cardCarried = await t.pg.evaluate(() => sessionStorage.getItem('ienn-visit-src'));
    check(cardCarried === 'card', 'card is remembered after a same-tab navigation (' + cardCarried + ')');
    await t.pg.close();
    await ctxCardOnly.close();

    // non-whitelisted src is ignored (never recorded as free text)
    const ctxBad = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await require('./stub-analytics')(ctxBad);
    t = await shopPage('order.html?plant=yarrow&src=instagram-campaign', ctxBad);
    await t.pg.waitForFunction(() => (window.__iennVisitLog || []).some((e) => e.name === 'plant-link'), null, { timeout: 8000 });
    const bad = await t.pg.evaluate(() => ({
      log: (window.__iennVisitLog || []).slice(),
      src: sessionStorage.getItem('ienn-visit-src'),
      cookie: document.cookie,
      stored: Object.keys(sessionStorage)
    }));
    check(bad.log.length === 1 && bad.log[0].name === 'plant-link' && bad.log[0].slug === 'yarrow',
      'non-whitelisted src does not add events (' + JSON.stringify(bad.log) + ')');
    check(!JSON.stringify(bad.log).includes('instagram-campaign') && !JSON.stringify(bad.log).includes('instagram'),
      'free-text src is never recorded');
    check(bad.src == null && !bad.stored.includes('ienn-visit-src') && bad.cookie === '' && (await ctxBad.cookies()).length === 0,
      'invalid src is not saved (' + JSON.stringify(bad) + ')');
    await t.pg.close();
    await ctxBad.close();

    // prefill ignores src the same way it ignores plant
    const ctxPre = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await require('./stub-analytics')(ctxPre);
    t = await shopPage('order.html?white-sage=1&src=ig', ctxPre);
    const pre = await t.pg.evaluate(() => ({
      tray: localStorage.getItem('ienn-cart-v2'),
      src: sessionStorage.getItem('ienn-visit-src'),
      cookie: document.cookie,
      log: (window.__iennVisitLog || []).slice()
    }));
    let preTray = {};
    try { preTray = JSON.parse(pre.tray || '{}'); } catch (e) {}
    check(Object.keys(preTray).some((k) => k.indexOf('white-sage|') === 0 && preTray[k] === 1),
      'order.html?white-sage=1&src=ig still prefills White sage (' + pre.tray + ')');
    check(pre.src === 'ig', 'prefill link still captures src=ig');
    check(pre.cookie === '' && (await ctxPre.cookies()).length === 0, 'prefill+src sets no cookies');
    await t.pg.close();
    t = await shopPage('order.html?src=ig', ctxPre);
    const srcOnly = await t.pg.evaluate(() => localStorage.getItem('ienn-cart-v2'));
    // new page, same origin: cart may still hold the previous prefill unless we used a new context.
    // Use a fresh context for the src-only case.
    await t.pg.close();
    await ctxPre.close();
    const ctxSrcOnly = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await require('./stub-analytics')(ctxSrcOnly);
    t = await shopPage('order.html?src=ig', ctxSrcOnly);
    const empty = await t.pg.evaluate(() => ({ tray: localStorage.getItem('ienn-cart-v2'), src: sessionStorage.getItem('ienn-visit-src') }));
    check(!empty.tray || empty.tray === '{}', 'order.html?src=ig does not prefill a plant named src (' + empty.tray + ')');
    check(empty.src === 'ig', 'src-only link still stores ig');
    check((await ctxSrcOnly.cookies()).length === 0, 'src-only link sets no cookies');
    await t.pg.close();
    await ctxSrcOnly.close();
  } catch (e) {
    fail++; n++; console.error('FAIL: ' + e.stack);
  } finally {
    await browser.close();
    srv.close();
  }
  console.log(fail ? fail + ' of ' + n + ' FAILED' : 'visit-count e2e: ' + n + '/' + n + ' passed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
