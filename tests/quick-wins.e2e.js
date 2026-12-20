/* Website quick wins 2026-12-19 (mock feed; orders are intercepted, never sent; GoatCounter intercepted).
   1) phone (909) 333-0550 on every page/contact spot, even if the feed still carries an older contactPhone;
   2) on-page confirmation names the exact picked pickup day (live-host simulation with the order POST intercepted);
   3) tray / order-form events reach GoatCounter on a live-host simulation; plant-link landing adds in one tap.
   Run: NODE_PATH=<playwright node_modules> node tests/quick-wins.e2e.js            (Chromium)
        NODE_PATH=<playwright node_modules> ENGINE=webkit node tests/quick-wins.e2e.js   (WebKit, iPhone 13) */
const pw = require(process.env.PW || 'playwright');
const ENGINE = process.env.ENGINE || 'chromium';
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
const S = (k, l, p, q) => ({ key: k, size: l, price: p, qty: q });
// Feed shaped like the live one: single-size (white sage 1 gal only), multi-size (yarrow, bush sunflower), and an OLD contactPhone.
const feed = { version: 3, taxIncluded: true, countDate: '2026-12-04', contactPhone: '(909) 609-9373', plants: [
  { name: 'White sage', fullName: 'White sage (Salvia apiana)', botanical: 'Salvia apiana', sizes: [S('2"', '2-inch pot', 3, 0), S('4"', '4-inch pot', 6, 0), S('1 gal', '1-gallon', 15, 27)] },
  { name: 'Black sage', fullName: 'Black sage (Salvia mellifera)', botanical: 'Salvia mellifera', sizes: [S('2"', '2-inch pot', 3, 0), S('4"', '4-inch pot', 6, 0), S('1 gal', '1-gallon', 15, 3)] },
  { name: 'Yarrow', fullName: 'Yarrow (Achillea millefolium)', botanical: 'Achillea millefolium', sizes: [S('2"', '2-inch pot', 3, 0), S('4"', '4-inch pot', 6, 25), S('1 gal', '1-gallon', 15, 4)] },
  { name: 'Bush sunflower', fullName: 'Bush sunflower (Encelia californica)', botanical: 'Encelia californica', sizes: [S('4"', '4-inch pot', 6, 20), S('1 gal', '1-gallon', 15, 12)] },
  { name: 'Sugarbush', fullName: 'Sugarbush (Rhus ovata)', botanical: 'Rhus ovata', sizes: [S('4"', '4-inch pot', 6, 0), S('1 gal', '1-gallon', 15, 11)] },
  { name: 'Southern bush monkeyflower', fullName: 'Southern bush monkeyflower (Diplacus longiflorus)', botanical: 'Diplacus longiflorus', sizes: [S('1 gal', '1-gallon', 15, 11)] }] };
for (let i = 1; i <= 12; i++) feed.plants.push({ name: 'Mock plant ' + i, fullName: 'Mock plant ' + i, botanical: '', sizes: [S('4"', '4-inch pot', 6, 3)] });
const OLD = /609[\s.\-\u2011\u2010]*9373|19096099373/;
const ADDR = /1710[5]|El[a]ine|P[i]co/;

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x'), f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

(async () => {
  const { srv, port } = await startServer();
  const browser = await pw[ENGINE].launch(ENGINE === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/google-chrome' } : {});
  let fail = 0, n = 0;
  const check = (ok, msg) => { n++; if (!ok) { fail++; console.error('FAIL: ' + msg); } else console.log('ok: ' + msg); };
  const tag = ENGINE === 'webkit' ? ' [webkit/iPhone 13]' : ' [chromium]';
  function expectedSats(now) {
    const P = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now).forEach((p) => { P[p.type] = p.value; });
    const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(P.weekday); let add = (6 - dow + 7) % 7;
    if (dow === 6 && (+P.hour) * 60 + (+P.minute) >= 840) add = 7;
    const f = (n) => { const d = new Date(Date.UTC(+P.year, +P.month - 1, +P.day + n, 12)); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCDate(); };
    return { t: f(add), n: f(add + 7) };
  }

  async function open(opts) {
    opts = opts || {};
    const dev = ENGINE === 'webkit' ? pw.devices['iPhone 13'] : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
    const ctx = await browser.newContext({ ...dev });
    const posts = [], gc = [], outbound = [];
    if (opts.live) {   // serve the local checkout under the live host name; nothing leaves the machine
      await ctx.route(/^https:\/\/www\.inlandempirenativenursery\.com\//, async (route) => {
        const u = new URL(route.request().url());
        try { const r = await fetch('http://127.0.0.1:' + port + u.pathname + u.search); const body = Buffer.from(await r.arrayBuffer());
          await route.fulfill({ status: r.status, contentType: r.headers.get('content-type') || 'application/octet-stream', body }); } catch (e) { await route.fulfill({ status: 404, body: '' }); }
      });
    }
    await require('./stub-analytics')(ctx);   // analytics stubbed locally
    await ctx.route(/goatcounter\.com/, (r) => { gc.push(r.request().url()); return r.abort(); });
    await ctx.addInitScript("(() => { const w = window; Object.defineProperty(w, 'goatcounter', { configurable: true, get() { return w.__gcObj; }, set(v) { w.__gcObj = v; if (v && typeof v.count === 'function') { const c = v.count; v.count = function (x) { (w.__gcSent = w.__gcSent || []).push(x && x.path); }; } } }); })();");
    await ctx.route(/script\.google\.com/, async (route) => {
      const req = route.request();
      if (req.method() === 'POST') {
        posts.push(req.postData());
        if (opts.postFails) return route.abort();
        return route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, orderId: 'TEST-0000', total: 15 }) });
      }
      if (/view=inventory/.test(req.url())) return route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(feed) });
      return route.fulfill({ contentType: 'text/html', body: '<h1>x</h1>' });
    });
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('request', (r) => { if (r.method() === 'POST' && !/script\.google\.com/.test(r.url())) outbound.push(r.url()); });
    const base = opts.live ? 'https://www.inlandempirenativenursery.com/' : 'http://127.0.0.1:' + port + '/';
    await page.goto(base + (opts.page || 'order.html') + (opts.q || ''), { waitUntil: 'domcontentloaded' });
    return { ctx, page, errs, posts, gc, outbound };
  }
  const phones = (page) => page.evaluate(() => ({
    text: document.body.innerText + ' ' + [...document.querySelectorAll('[href^="tel:"],[href^="sms:"]')].map((a) => a.getAttribute('href')).join(' '),
    tels: [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')),
    html: document.documentElement.outerHTML }));

  // ---------- 1. phone ----------
  for (const pg of ['index.html', 'about.html', 'order.html', 'pickup-info.html', 'credits.html']) {
    const { ctx, page, errs } = await open({ page: pg });
    if (pg === 'order.html' || pg === 'index.html') await page.waitForSelector('#plant-list .card', { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(800);
    const p = await phones(page);
    check(!OLD.test(p.text) && !OLD.test(p.html), pg + ': Andrew\'s personal number not shown' + tag);
    if (p.tels.length) check(p.tels.every((h) => h === 'tel:+19093330550'), pg + ': tel links = tel:+19093330550 ' + JSON.stringify(p.tels) + tag);
    if (['index.html', 'about.html', 'order.html'].includes(pg)) check(p.tels.length > 0 && /\(909\)\s*333[\-\u2011]0550/.test(p.text), pg + ': shows (909) 333-0550' + tag);
    check(!ADDR.test(p.html), pg + ': no exact pickup street address' + tag);
    check(errs.length === 0, pg + ': no page errors ' + errs.join('|') + tag);
    await ctx.close();
  }
  {   // confirmation modal + send-error message (live-host simulation, POST intercepted / aborted)
    const { ctx, page, errs } = await open({ live: true });
    await page.waitForSelector('#plant-list .card[data-id="white-sage"] button.add', { timeout: 20000 });
    await page.locator('.card[data-id="white-sage"] button.add').click();
    await page.click('#cartbar-go'); await page.waitForSelector('#checkout:not([hidden])');
    await page.fill('#name', 'Test Only'); await page.fill('#email', 'test@example.com');
    await page.evaluate(() => document.getElementById('order-form').requestSubmit());
    await page.waitForSelector('#confirm:not([hidden])', { timeout: 10000 });
    const c = await page.evaluate(() => { const m = document.getElementById('confirm'); return { text: m.innerText, tels: [...m.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')), html: m.outerHTML }; });
    check(/\(909\)\s*333[\-\u2011]0550/.test(c.text) && c.tels.length && c.tels.every((h) => h === 'tel:+19093330550') && !OLD.test(c.html), 'confirmation modal: (909) 333-0550 only' + tag);
    check(!ADDR.test(c.html), 'confirmation modal: no exact pickup street address' + tag);
    await ctx.close();
  }
  {
    const { ctx, page, posts } = await open({ live: true, postFails: true });
    await page.waitForSelector('#plant-list .card[data-id="white-sage"] button.add', { timeout: 20000 });
    await page.locator('.card[data-id="white-sage"] button.add').click();
    await page.click('#cartbar-go'); await page.waitForSelector('#checkout:not([hidden])');
    await page.fill('#name', 'Test Only'); await page.fill('#email', 'test@example.com');
    await page.evaluate(() => document.getElementById('order-form').requestSubmit());
    await page.waitForFunction(() => /couldn't send/.test((document.querySelector('.submit-error, #submit-error') || document.body).innerText || ''), null, { timeout: 10000 }).catch(() => {});
    const e = await page.evaluate(() => ({ text: document.getElementById('checkout').innerText, links: [...document.querySelectorAll('#checkout a[href^="tel:"],#checkout a[href^="sms:"]')].map((a) => a.getAttribute('href')) }));
    check(posts.length === 1, 'send-error case: POST intercepted (never reached Apps Script)' + tag);
    check(/couldn't send/.test(e.text) && /\(909\)\s*333-0550/.test(e.text) && e.links.some((h) => /^tel:\+19093330550$/.test(h)) && e.links.every((h) => /19093330550/.test(h)) && !OLD.test(e.text + e.links.join(' ')), 'send-error message: (909) 333-0550 only ' + JSON.stringify(e.links) + tag);
    await ctx.close();
  }

  // ---------- 2. confirmation pickup day ----------
  async function order(choice, clockIso) {
    const t = await open({ live: true });
    if (clockIso) { await t.page.clock.install({ time: new Date(clockIso) }); await t.page.reload(); }
    const page = t.page;
    await page.waitForSelector('#plant-list .card[data-id="white-sage"] button.add', { timeout: 20000 });
    await page.locator('.card[data-id="white-sage"] button.add').click();
    await page.click('#cartbar-go'); await page.waitForSelector('#checkout:not([hidden])');
    if (choice) await page.selectOption('#pickup-day', choice);
    await page.fill('#name', 'Test Only'); await page.fill('#email', 'test@example.com'); await page.fill('#notes', 'Mock test, not a real order.');
    await page.evaluate(() => document.getElementById('order-form').requestSubmit());
    await page.waitForSelector('#confirm:not([hidden])', { timeout: 10000 });
    return t;
  }
  const line = (page) => page.evaluate(() => { const e = document.getElementById('confirm-pickup-day'); return e ? { hidden: e.hidden, text: e.textContent, visible: !!(e.offsetWidth || e.offsetHeight) } : null; });
  for (const [clockIso, label] of [[null, 'now'], ['2026-12-19T22:30:00Z', 'Sat Dec 19 2:30 PM PT (rolled)']]) {
    const ex = expectedSats(clockIso ? new Date(clockIso) : new Date());
    for (const [choice, want] of [['this-saturday', 'Preferred pickup: Sat, ' + ex.t], ['next-saturday', 'Preferred pickup: Sat, ' + ex.n], ['another-time', 'Preferred pickup: Another time (see notes)'], ['', '']]) {
      const t = await order(choice, clockIso);
      const l = await line(t.page);
      const desc = label + ' choice=' + (choice || 'no preference');
      if (want) check(l && !l.hidden && l.visible && l.text === want, desc + ': confirmation shows ' + JSON.stringify(l) + ' (want ' + JSON.stringify(want) + ')' + tag);
      else check(l && l.hidden && !l.visible && l.text === '', desc + ': confirmation shows no preferred-pickup line ' + JSON.stringify(l) + tag);
      let p = null; try { p = JSON.parse(t.posts[0]); } catch (e) {}
      check(t.posts.length === 1 && p && (!want || p.notes.startsWith(want + '\n')), desc + ': notes line matches confirmation ' + JSON.stringify(p && p.notes) + tag);
      const html = await t.page.evaluate(() => document.getElementById('confirm').outerHTML);
      check(!ADDR.test(html), desc + ': confirmation has no exact pickup street address' + tag);
      // View my order reopens the same confirmation with the same line
      await t.page.click('#back-to-plants'); await t.page.waitForSelector('#last-order-link:not([hidden])', { timeout: 5000 }).catch(() => {});
      await t.page.click('#view-order-2').catch(() => {});
      await t.page.waitForSelector('#confirm:not([hidden])', { timeout: 5000 }).catch(() => {});
      const l2 = await line(t.page);
      check(l2 && l2.text === want && l2.hidden === !want, desc + ': "View my order" keeps the line ' + JSON.stringify(l2) + tag);
      check(t.errs.length === 0, desc + ': no page errors ' + t.errs.join('|') + tag);
      check(t.outbound.length === 0, desc + ': no other outbound POST' + tag);
      await t.ctx.close();
    }
  }
  {   // preview host: orders stay disabled, nothing posted
    const t = await open({});
    await t.page.waitForSelector('#plant-list .card[data-id="white-sage"] button.add', { timeout: 20000 });
    await t.page.locator('.card[data-id="white-sage"] button.add').click();
    await t.page.click('#cartbar-go'); await t.page.waitForSelector('#checkout:not([hidden])');
    await t.page.selectOption('#pickup-day', 'next-saturday');
    await t.page.fill('#name', 'Test Only'); await t.page.fill('#email', 'test@example.com');
    await t.page.evaluate(() => document.getElementById('order-form').requestSubmit());
    await t.page.waitForTimeout(600);
    check(t.posts.length === 0 && /Orders disabled \(preview\)/.test(await t.page.locator('.submit-btn').textContent()), 'preview host: submit still blocked, nothing posted' + tag);
    await t.ctx.close();
  }

  // ---------- 3a. plant link: one tap Add ----------
  for (const [slug, kind, wantKey] of [['white-sage', 'single-size', 'white-sage|1 gal'], ['black-sage', 'single-size', 'black-sage|1 gal'], ['sugarbush', 'single-size', 'sugarbush|1 gal'],
    ['yarrow', 'multi-size', null], ['bush-sunflower', 'multi-size', null]]) {
    const t = await open({ q: '?plant=' + slug + '&src=ig' });
    const page = t.page;
    await page.waitForSelector('.card[data-id="' + slug + '"] button.add', { timeout: 20000 });
    await page.waitForTimeout(2000);
    const before = await page.evaluate((slug) => {
      const c = document.querySelector('.card[data-id="' + slug + '"]'), add = c.querySelector('button.add'), r = add.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { inView: r.top >= 0 && r.bottom <= innerHeight, covered: !(top && add.contains(top)), disabled: add.disabled,
        pressed: [...c.querySelectorAll('.chip[aria-pressed="true"]')].map((x) => x.dataset.key) };
    }, slug);
    check(before.inView && !before.covered && !before.disabled, slug + ' (' + kind + '): linked card\'s Add to tray is on screen, uncovered, enabled ' + JSON.stringify(before) + tag);
    check(before.pressed.length === 1, slug + ' (' + kind + '): a size is preselected so Add needs no size tap ' + JSON.stringify(before.pressed) + tag);
    await page.locator('.card[data-id="' + slug + '"] button.add').tap();
    await page.waitForTimeout(800);
    const after = await page.evaluate(() => ({ cart: JSON.parse(localStorage.getItem('ienn-cart-v2') || '{}'), bar: (document.getElementById('cartbar') || {}).innerText || '' }));
    const keys = Object.keys(after.cart);
    check(keys.length === 1 && after.cart[keys[0]] === 1 && (!wantKey || keys[0] === wantKey) && keys[0].indexOf(slug + '|') === 0 && /1 item/.test(after.bar), slug + ' (' + kind + '): one tap adds 1 to the tray ' + JSON.stringify(after.cart) + tag);
    check(t.errs.length === 0, slug + ': no page errors ' + t.errs.join('|') + tag);
    await t.ctx.close();
  }

  // ---------- 3b. tracking events on a live-host simulation ----------
  for (const src of ['?plant=yarrow&src=ig', '?plant=yarrow']) {
    const t = await open({ live: true, q: src });
    const page = t.page;
    await page.waitForSelector('.card[data-id="yarrow"] button.add', { timeout: 20000 });
    await page.waitForTimeout(800);
    await page.locator('.card[data-id="yarrow"] button.add').tap();
    await page.click('#cartbar-go'); await page.waitForSelector('#checkout:not([hidden])');
    await page.selectOption('#pickup-day', 'this-saturday');
    await page.fill('#name', 'Test Only'); await page.fill('#email', 'test@example.com');
    await page.evaluate(() => document.getElementById('order-form').requestSubmit());
    await page.waitForSelector('#confirm:not([hidden])', { timeout: 10000 });
    await page.waitForTimeout(500);
    const sent = await page.evaluate(() => (window.__gcSent || []).slice());
    const ig = /src=ig/.test(src);
    const want = ['plant-link:yarrow', 'added-to-tray:yarrow', 'order-form-opened', 'pickup-day-selected:this-saturday', 'order-submitted'].concat(ig ? ['src:ig', 'plant-link-ig:yarrow', 'added-to-tray-ig:yarrow', 'order-form-opened-ig', 'pickup-day-selected-ig:this-saturday', 'order-submitted-ig'] : []);
    const missing = want.filter((w) => !sent.includes(w));
    check(missing.length === 0, 'live-host sim ' + src + ': all funnel events handed to GoatCounter (missing: ' + missing.join(',') + ') sent=' + JSON.stringify(sent) + tag);
    check(t.gc.length === 0, 'live-host sim ' + src + ': no request reached goatcounter.com' + tag);
    check(t.posts.length === 1, 'live-host sim ' + src + ': order POST intercepted once' + tag);
    check(t.errs.length === 0, 'live-host sim ' + src + ': no page errors ' + t.errs.join('|') + tag);
    await t.ctx.close();
  }

  await browser.close(); srv.close();
  console.log((fail ? 'FAILED ' + fail + ' of ' : 'all passed ') + n + tag);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
