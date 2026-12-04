/* Fast shop (warm loads): last good feed from localStorage right away, stale cards queue Add until fresh data, 24 h cap, preview-feed rules.
   Mock feed only; nothing is sent. Run: NODE_PATH=<playwright node_modules> node tests/fast-shop.e2e.js */
const { chromium } = require(process.env.PW || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
const S = (k, l, p, q) => ({ key: k, size: l, price: p, qty: q });
const names = [['White sage', 'Salvia apiana'], ['Yarrow', 'Achillea millefolium'], ['Black sage', 'Salvia mellifera'], ['Sugarbush', 'Rhus ovata'], ['Deergrass', 'Muhlenbergia rigens']];
const mk = (over) => ({ version: 3, taxIncluded: true, plants: names.map(([n, b]) => ({ name: n, fullName: n + ' (' + b + ')', botanical: b, sizes: [S('4"', '4-inch pot', (over[n] || {}).p4 || 6, (over[n] || {}).q4 != null ? over[n].q4 : 10), S('1 gal', '1-gallon', 15, (over[n] || {}).q1 != null ? over[n].q1 : 5)] })) });
const cachedFeed = mk({});                                   // what the visitor saw last time
const freshFeed = mk({ Yarrow: { p4: 7, q4: 2 }, 'White sage': { q1: 0 } });   // since then: Yarrow 4" now $7 with 2 left, White sage 1 gal sold out
const PREV = 'https://script.google.com/macros/s/PREVIEWTEST123/exec';

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x'), f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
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
  /* opts: ageMs (cache age; undefined = no cache), mode: 'gate' (feed held until release()) | 'fail', previewUrl, nocacheFeed */
  async function open(rel, opts) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    if (fs.existsSync(path.join(__dirname, 'stub-analytics.js'))) await require('./stub-analytics')(ctx);
    await ctx.addInitScript((o) => {
      if (o.age != null && !sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('ienn-inventory-v3', JSON.stringify({ t: Date.now() - o.age, n: o.feed.plants.length, d: o.feed })); }
      if (o.prev) window.IENN_PREVIEW_FEED_URL = o.prev;
    }, { age: opts.ageMs, feed: cachedFeed, prev: opts.previewUrl });
    const page = await ctx.newPage(), reqs = [], errs = []; let release; const gate = new Promise((r) => { release = r; });
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.route(/script\.google\.com/, async (route) => {
      const rq = route.request(); reqs.push({ method: rq.method(), url: rq.url() });
      if (!/view=inventory/.test(rq.url())) return route.fulfill({ contentType: 'text/html', body: '<h1>x</h1>' });
      if (opts.mode === 'fail') return route.abort('failed');
      if (opts.mode === 'gate' && !/nocache=1/.test(rq.url())) await gate;
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify(/nocache=1/.test(rq.url()) && opts.nocacheFeed ? opts.nocacheFeed : (opts.liveFeed || freshFeed)) });
    });
    await page.goto(url + rel, { waitUntil: 'domcontentloaded' });
    return { ctx, page, reqs, errs, release };
  }
  const snap = (page) => page.evaluate(() => { const l = document.getElementById('plant-list'), st = document.getElementById('inv-status');
    const card = (id) => l.querySelector('.card[data-id="' + id + '"]');
    return { cards: l.querySelectorAll('.card:not(.is-pending):not(.skel)').length, pending: l.querySelectorAll('.card.is-pending').length, adds: l.querySelectorAll('button.add').length,
      status: st && !st.hidden ? st.textContent : '', tray: localStorage.getItem('ienn-cart-v2'), yarrow: card('yarrow') ? card('yarrow').innerText : '', yarrowAdd: card('yarrow') ? card('yarrow').querySelector('button.add').textContent : '',
      sage: card('white-sage') ? card('white-sage').innerText : '' }; });

  try {
    // 1. Warm (cache 1 h old), feed held: cards + timestamp at once; Add queues; fresh data arrives -> quiet re-render, new price, Add runs against fresh stock
    let t = await open('order.html', { ageMs: 3600e3, mode: 'gate' });
    await t.page.waitForSelector('#plant-list button.add', { timeout: 8000 });
    let s = await snap(t.page);
    check(s.cards === 5 && s.pending === 0, 'warm load: 5 real cards painted from the saved copy while the feed is still held (' + s.cards + ')');
    check(/Showing stock from .* checking for updates/.test(s.status), 'warm load: timestamp status line "' + s.status + '"');
    check(/\$6/.test(s.yarrow), 'warm load: shows the saved price ($6) until fresh data');
    await t.page.locator('.card[data-id="yarrow"] .stepper .plus, .card[data-id="yarrow"] .stepper button:last-child').first().click();   // qty 2
    await t.page.locator('.card[data-id="yarrow"] button.add').click();
    s = await snap(t.page);
    check(s.yarrowAdd === 'Checking stock…' && (!s.tray || s.tray === '{}'), 'stale Add: button says "Checking stock…", nothing added to the tray yet (tray=' + s.tray + ')');
    t.release(); await t.page.waitForFunction(() => /\$7/.test((document.querySelector('.card[data-id="yarrow"]') || {}).innerText || ''), null, { timeout: 8000 });
    await t.page.waitForTimeout(300); s = await snap(t.page);
    check(/\$7/.test(s.yarrow) && !/checking for updates/.test(s.status), 'fresh data: price now $7, "checking for updates" gone (status="' + s.status + '")');
    check(/yarrow\|4"":?\s*2|"yarrow\|4\\"":2/.test(s.tray || '') || (JSON.parse(s.tray || '{}')['yarrow|4"'] === 2), 'queued Add ran on fresh stock: 2 Yarrow in the tray (' + s.tray + ')');
    check(s.yarrowAdd === 'In your tray', 'card now says In your tray (2 of 2 left) (' + s.yarrowAdd + ')');
    check(/Added: 2 × Yarrow/.test(s.status), 'status confirms the add: "' + s.status + '"');
    check(t.errs.length === 0, 'no page errors ' + t.errs.join('|'));
    await t.ctx.close();

    // 2. Queued Add for a size that sold out meanwhile, and one that is clamped to real stock
    t = await open('order.html', { ageMs: 3600e3, mode: 'gate' });
    await t.page.waitForSelector('#plant-list button.add');
    await t.page.locator('.card[data-id="white-sage"] .chip[data-key="1 gal"]').click();
    await t.page.locator('.card[data-id="white-sage"] button.add').click();
    for (let i = 0; i < 4; i++) await t.page.locator('.card[data-id="black-sage"] .stepper button:last-child').click();   // qty 5
    await t.page.locator('.card[data-id="black-sage"] button.add').click();
    t.release(); await t.page.waitForFunction(() => /Added|Stock changed/.test((document.getElementById('inv-status') || {}).textContent || ''), null, { timeout: 8000 });
    s = await snap(t.page); const tray = JSON.parse(s.tray || '{}');
    check(!tray['white-sage|1 gal'], 'sold-out size is not added (tray=' + s.tray + ')');
    check(tray['black-sage|4"'] === 5 || tray['black-sage|1 gal'] === 5 || Object.keys(tray).some((k) => /black-sage/.test(k)), 'in-stock Add is applied');
    check(/sold out now/.test(s.status), 'status explains the sold-out one: "' + s.status + '"');
    await t.ctx.close();

    // 3. Cache older than 24 h: ignored, shells instead (no Add, no price) until the feed answers
    t = await open('order.html', { ageMs: 25 * 3600e3, mode: 'gate' });
    await t.page.waitForSelector('#plant-list .card.is-pending', { timeout: 8000 }); await t.page.waitForTimeout(500);
    s = await snap(t.page);
    check(s.cards === 0 && s.pending >= 1 && s.adds === 0 && /Loading today/.test(s.status), '25 h-old copy ignored: shells only, "' + s.status + '"');
    t.release(); await t.page.waitForSelector('#plant-list button.add', { timeout: 8000 });
    await t.ctx.close();
    t = await open('order.html', { ageMs: 23 * 3600e3, mode: 'gate' });
    await t.page.waitForSelector('#plant-list button.add', { timeout: 8000 }); s = await snap(t.page);
    check(s.cards === 5, '23 h-old copy still used'); t.release(); await t.ctx.close();

    // 4. Feed fails: the saved copy stays, the queued Add runs on it, with the existing "may be out of date" note
    t = await open('order.html', { ageMs: 3600e3, mode: 'fail' });
    await t.page.waitForSelector('#plant-list button.add'); await t.page.locator('.card[data-id="yarrow"] button.add').click();
    await t.page.waitForFunction(() => /Couldn.t refresh live stock/.test((document.getElementById('inv-status') || {}).textContent || ''), null, { timeout: 15000 });
    s = await snap(t.page);
    check(/Stock may be out of date/.test(s.status) && s.cards === 5, 'feed failure: saved list stays with the out-of-date note');
    check(Object.keys(JSON.parse(s.tray || '{}')).some((k) => /yarrow/.test(k)), 'feed failure: the queued Add ran on the saved list (' + s.tray + ')');
    await t.ctx.close();

    // 5. Preview feed rules: GET ?view=inventory only; no nocache on load; one debounced nocache re-check after Adds; tray trims to the re-check
    const lowYarrow = mk({ Yarrow: { p4: 7, q4: 1 }, 'White sage': { q1: 0 } });
    t = await open('index.html', { ageMs: undefined, mode: 'live', liveFeed: cachedFeed, previewUrl: PREV, nocacheFeed: lowYarrow });
    await t.page.waitForSelector('#plant-list button.add', { timeout: 8000 });
    check(t.reqs.length >= 1 && t.reqs.every((r) => r.url.startsWith(PREV + '?view=inventory') && r.method === 'GET'), 'preview feed: page load reads the preview URL by GET ?view=inventory');
    check(!t.reqs.some((r) => /nocache/.test(r.url)), 'preview feed: no nocache on page load');
    await t.page.locator('.card[data-id="yarrow"] .stepper button:last-child').click(); await t.page.locator('.card[data-id="yarrow"] .stepper button:last-child').click();   // qty 3
    await t.page.locator('.card[data-id="yarrow"] button.add').click();
    await t.page.locator('.card[data-id="black-sage"] button.add').click(); await t.page.locator('.card[data-id="sugarbush"] button.add').click();
    await t.page.waitForFunction(() => { try { return JSON.parse(localStorage.getItem('ienn-cart-v2'))['yarrow|4"'] === 1; } catch (e) { return false; } }, null, { timeout: 15000 });
    const nc = t.reqs.filter((r) => /nocache=1/.test(r.url));
    check(nc.length === 1 && nc[0].method === 'GET' && nc[0].url === PREV + '?view=inventory&nocache=1', 'preview feed: 3 quick Adds -> exactly one debounced GET ?view=inventory&nocache=1 (' + nc.length + ')');
    s = await snap(t.page); check(JSON.parse(s.tray)['yarrow|4"'] === 1, 'tray trimmed to the re-check stock (Yarrow 3 -> 1)');
    check(t.reqs.every((r) => r.method === 'GET' && r.url.startsWith(PREV)), 'preview feed: every request to it is a GET (no POST, no other action)');
    await t.ctx.close();

    // 6. Production path (no preview URL injected): APPS_SCRIPT_URL; nocache only on the debounced re-check after an Add
    t = await open('index.html', { ageMs: undefined, mode: 'live', liveFeed: cachedFeed });
    await t.page.waitForSelector('#plant-list button.add'); await t.page.locator('.card[data-id="yarrow"] button.add').click(); await t.page.waitForTimeout(4000);
    check(t.reqs.length >= 1 && t.reqs.every((r) => !/PREVIEWTEST/.test(r.url) && /view=inventory/.test(r.url) && r.method === 'GET'), 'no preview URL injected: production feed URL only, GET only');
    check(!/nocache/.test(t.reqs[0].url) && t.reqs.filter((r) => /nocache=1/.test(r.url)).length <= 1, 'production (FEED_NOCACHE on): no nocache on page load, at most one debounced re-check after an Add');
    await t.ctx.close();

    // 7. Orders can't reach any feed URL on a preview host: submit is blocked before any POST
    t = await open('order.html', { ageMs: undefined, mode: 'live', liveFeed: cachedFeed, previewUrl: PREV });
    await t.page.waitForSelector('#plant-list button.add'); await t.page.locator('.card[data-id="yarrow"] button.add').click();
    await t.page.evaluate(() => { document.getElementById('order-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); });
    await t.page.waitForTimeout(800);
    check(!t.reqs.some((r) => r.method === 'POST'), 'preview host: submitting the order form sends no POST anywhere');
    check(await t.page.evaluate(() => /Orders disabled/.test(document.querySelector('.submit-btn').textContent)), 'preview host: order button reads "Orders disabled (preview)"');
    await t.ctx.close();
  } finally { await browser.close(); srv.close(); }
  console.log(fail ? fail + ' of ' + n + ' FAILED' : 'fast-shop e2e: ' + n + '/' + n + ' passed');
  process.exit(fail ? 1 : 0);
})();
