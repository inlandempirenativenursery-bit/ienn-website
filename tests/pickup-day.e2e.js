// Preferred pickup day (optional) on the order form: notes prefix + pickup-day-selected event.
// The would-be order payload is captured by intercepting the POST (never sent anywhere). Local files are served under the
// live hostname www.inlandempirenativenursery.com via request interception so the submit path runs; every outbound request is mocked.
// Run: NODE_PATH=<playwright node_modules> node tests/pickup-day.e2e.js            (Chromium, CHROME=/usr/bin/google-chrome)
//      NODE_PATH=<playwright node_modules> ENGINE=webkit node tests/pickup-day.e2e.js   (WebKit, iPhone 13 profile)
const pw = require(process.env.PW || 'playwright');
const ENGINE = process.env.ENGINE || 'chromium';
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const S = (k, l, p, q) => ({ key: k, size: l, price: p, qty: q });
const feed = { version: 3, taxIncluded: true, countDate: '2026-12-01', plants: [
  { name: 'White sage', fullName: 'White sage (Salvia apiana)', botanical: 'Salvia apiana', sizes: [S('4"', '4-inch pot', 6, 8), S('1 gal', '1-gallon', 15, 4)] },
  { name: 'Sugarbush', fullName: 'Sugarbush (Rhus ovata)', botanical: 'Rhus ovata', sizes: [S('4"', '4-inch pot', 6, 0), S('1 gal', '1-gallon', 15, 7)] },
  { name: 'Common yarrow', fullName: 'Common yarrow (Achillea millefolium)', botanical: 'Achillea millefolium', sizes: [S('4"', '4-inch pot', 6, 9), S('1 gal', '1-gallon', 15, 5)] }] };

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x'), f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/order.html' : u.pathname));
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
  // Expected Saturdays, computed independently in America/Los_Angeles (rolls forward after Sat 2 PM PT).
  function expectedSats(now) {
    const P = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now).forEach((p) => { P[p.type] = p.value; });
    const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(P.weekday); let add = (6 - dow + 7) % 7;
    if (dow === 6 && (+P.hour) * 60 + (+P.minute) >= 840) add = 7;
    const f = (n) => { const d = new Date(Date.UTC(+P.year, +P.month - 1, +P.day + n, 12)); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCDate(); };
    return { t: f(add), n: f(add + 7) };
  }
  const labelsOf = (page) => page.evaluate(() => [...document.getElementById('pickup-day').options].map((o) => o.value + '|' + o.textContent));
  const tag = ENGINE === 'webkit' ? ' [webkit/iPhone 13]' : ' [chromium]';

  async function open(opts) {
    opts = opts || {};
    const dev = ENGINE === 'webkit' ? pw.devices['iPhone 13'] : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
    const ctx = await browser.newContext({ ...dev, ...(opts.tz ? { timezoneId: opts.tz } : {}) });
    await require('./stub-analytics')(ctx);
    const live = opts.live !== false, posts = [], outbound = [];
    if (live) {   // serve the local checkout under the live host name; nothing leaves the machine
      await ctx.route(/^https:\/\/www\.inlandempirenativenursery\.com\//, async (route) => {
        const u = new URL(route.request().url());
        try { const r = await fetch('http://127.0.0.1:' + port + u.pathname + u.search); const body = Buffer.from(await r.arrayBuffer());
          await route.fulfill({ status: r.status, contentType: r.headers.get('content-type') || 'application/octet-stream', body }); } catch (e) { await route.fulfill({ status: 404, body: '' }); }
      });
    }
    await ctx.route(/script\.google\.com/, async (route) => {
      const req = route.request();
      if (req.method() === 'POST') { posts.push(req.postData()); return route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, orderId: 'TEST-0000', total: 6 }) }); }
      if (/view=inventory/.test(req.url())) return route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(feed) });
      return route.fulfill({ contentType: 'text/html', body: '<h1>x</h1>' });
    });
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    page.on('request', (r) => { if (r.method() === 'POST' && !/script\.google\.com/.test(r.url())) outbound.push(r.url()); if (/goatcounter\.com\/count/.test(r.url())) outbound.push(r.url()); });
    const base = live ? 'https://www.inlandempirenativenursery.com/' : 'http://127.0.0.1:' + port + '/';
    await page.goto(base + 'order.html' + (opts.q || ''), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#plant-list button.add', { timeout: 20000 });
    return { ctx, page, errs, posts, outbound };
  }
  async function toCheckout(page) {
    const c = page.locator('#plant-list .card[data-id="white-sage"]');
    await c.locator('.chip:not(.chip-request)').first().click(); await c.locator('button.add').click();
    await page.click('#cartbar-go'); await page.waitForSelector('#checkout:not([hidden])');
  }
  async function submit(page, notes) {
    await page.fill('#name', 'Test Only'); await page.fill('#email', 'test@example.com'); await page.fill('#notes', notes || '');
    await page.evaluate(() => document.getElementById('order-form').requestSubmit());
  }

  // 1. field markup + placement + styling
  {
    const { ctx, page, errs } = await open({ live: false });
    await toCheckout(page);
    const info = await page.evaluate(() => {
      const s = document.getElementById('pickup-day'), l = document.querySelector('label[for="pickup-day"]'), pay = document.getElementById('payment');
      if (!s) return null;
      const r = s.getBoundingClientRect();
      return { label: l && l.textContent, opts: [...s.options].map((o) => o.value + '|' + o.textContent), val: s.value, inForm: !!s.closest('#order-form'),
        beforeNotes: !!(s.compareDocumentPosition(document.getElementById('notes')) & Node.DOCUMENT_POSITION_FOLLOWING), afterPay: !!(pay.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING),
        h: r.height, fs: getComputedStyle(s).fontSize, w: r.width, payW: pay.getBoundingClientRect().width, pickup: document.querySelector('.co-pickup').textContent };
    });
    check(info && info.label === 'Preferred pickup day (optional)', 'label is exactly "Preferred pickup day (optional)"' + tag);
    const ex = expectedSats(new Date());
    check(info && JSON.stringify(info.opts) === JSON.stringify(['|No preference', 'this-saturday|This Saturday, ' + ex.t, 'next-saturday|Next Saturday, ' + ex.n, 'another-time|Another time (tell us in Notes)']), 'dated options: No preference / This Saturday, ' + ex.t + ' / Next Saturday, ' + ex.n + ' / Another time (tell us in Notes) ' + JSON.stringify(info && info.opts) + tag);
    check(info && info.val === '' && info.inForm && info.beforeNotes && info.afterPay, 'default empty, inside the form, between payment and Notes' + tag);
    check(info && info.h >= 44, 'select tap target >= 44px (' + (info && info.h) + ')' + tag);
    check(info && parseFloat(info.fs) >= 16, 'select font >= 16px so iPhone Safari does not zoom (' + (info && info.fs) + ')' + tag);
    check(info && Math.abs(info.w - info.payW) < 2, 'same width as the payment select' + tag);
    check(info && /Pickup Saturdays 10 a\.m\. – 2 p\.m\./.test(info.pickup), 'pickup wording untouched' + tag);
    check(errs.length === 0, 'no page errors ' + errs.join('|') + tag);
    await ctx.close();
  }

  // 2. notes prefix in the would-be payload (live-host simulation, POST intercepted)
  const cases = [
    ['', '', ''],
    ['', 'Please call when ready.', 'Please call when ready.'],
    ['this-saturday', '', 'T'],
    ['this-saturday', 'Leave by the gate.', 'T\nLeave by the gate.'],
    ['next-saturday', 'Two 1-gal, thanks', 'N\nTwo 1-gal, thanks'],
    ['another-time', 'Sunday afternoon?', 'Preferred pickup: Another time (see notes)\nSunday afternoon?'],
    ['next-saturday', 'x'.repeat(1200), null],
  ];
  for (const [choice, notes, want] of cases) {
    const { ctx, page, posts, errs, outbound } = await open({});
    check(await page.evaluate(() => !iennIsPreviewHost()), 'simulated live host: preview guard off for this test only' + tag);
    await toCheckout(page);
    if (choice) await page.selectOption('#pickup-day', choice);
    await submit(page, notes);
    await page.waitForFunction(() => true);
    for (let i = 0; i < 40 && !posts.length; i++) await page.waitForTimeout(100);
    let p = null; try { p = JSON.parse(posts[0]); } catch (e) {}
    const exd = expectedSats(new Date());
    const w = want === null || want === undefined ? want : want.replace(/^T/, 'Preferred pickup: Sat, ' + exd.t).replace(/^N/, 'Preferred pickup: Sat, ' + exd.n);
    const desc = 'choice=' + (choice || '(none)') + ' notes=' + (notes.length > 30 ? notes.length + ' chars' : JSON.stringify(notes));
    if (want === null) {
      check(p && p.notes.startsWith('Preferred pickup: Sat, ' + exd.n + '\n') && p.notes.length <= 1000, desc + ': pickup line kept, notes within 1000 (' + (p && p.notes.length) + ')' + tag);
    } else {
      check(p && p.notes === w, desc + ': payload notes = ' + JSON.stringify(p && p.notes) + ' (want ' + JSON.stringify(w) + ')' + tag);
    }
    check(p && !('pickup-day' in p) && !('pickupDay' in p) && Object.keys(p).sort().join(',') === 'email,items,name,notes,payment,phone,pickup', desc + ': payload keys unchanged ' + (p && Object.keys(p).sort().join(',')) + tag);
    check(outbound.length === 0, desc + ': no other outbound POST / GoatCounter count ' + outbound.join('|') + tag);
    check(errs.length === 0, desc + ': no page errors ' + errs.join('|') + tag);
    await ctx.close();
  }

  // 2b. fake clocks (page clock) incl. device timezone mismatch, and recompute when the form opens
  const clocks = [
    ['Tue Dec 15 9:46 AM PT', '2026-12-15T17:46:00Z', undefined, 'Dec 19', 'Dec 26'],
    ['Sat Dec 19 1:59 PM PT', '2026-12-19T21:59:00Z', undefined, 'Dec 19', 'Dec 26'],
    ['Sat Dec 19 2:00 PM PT', '2026-12-19T22:00:00Z', undefined, 'Dec 26', 'Jan 2'],
    ['Sun Dec 20 PT', '2026-12-20T20:00:00Z', undefined, 'Dec 26', 'Jan 2'],
    ['Sat Dec 26 2:00 PM PT -> Jan 2, 2027', '2026-12-26T22:00:00Z', undefined, 'Jan 2', 'Jan 9'],
    ['Sat Dec 19 1:59 PM PT, device in UTC', '2026-12-19T21:59:00Z', 'UTC', 'Dec 19', 'Dec 26'],
    ['Sat Dec 19 2:30 PM PT, device in Pacific/Kiritimati (already Sunday there)', '2026-12-19T22:30:00Z', 'Pacific/Kiritimati', 'Dec 26', 'Jan 2'],
    ['Tue Dec 15, device in Asia/Tokyo', '2026-12-15T17:46:00Z', 'Asia/Tokyo', 'Dec 19', 'Dec 26'],
  ];
  for (const [name, iso, tz, t, nx] of clocks) {
    const { ctx, page, posts, errs } = await open({ tz });
    await page.clock.install({ time: new Date(iso) });
    await page.reload(); await page.waitForSelector('#plant-list button.add', { timeout: 20000 });
    await toCheckout(page);
    const got = await labelsOf(page);
    check(JSON.stringify(got) === JSON.stringify(['|No preference', 'this-saturday|This Saturday, ' + t, 'next-saturday|Next Saturday, ' + nx, 'another-time|Another time (tell us in Notes)']), name + ': ' + JSON.stringify(got) + tag);
    await page.selectOption('#pickup-day', 'this-saturday');
    await submit(page, 'Clock test.');
    for (let i = 0; i < 40 && !posts.length; i++) await page.waitForTimeout(100);
    let p = null; try { p = JSON.parse(posts[0]); } catch (e) {}
    check(p && p.notes === 'Preferred pickup: Sat, ' + t + '\nClock test.', name + ': notes = ' + JSON.stringify(p && p.notes) + tag);
    check(errs.length === 0, name + ': no page errors ' + errs.join('|') + tag);
    await ctx.close();
  }
  {
    // page loaded Sat 1:00 PM PT, form opened after 2 PM PT: labels must roll forward on open
    const { ctx, page } = await open({});
    await page.clock.install({ time: new Date('2026-12-19T21:00:00Z') });
    await page.reload(); await page.waitForSelector('#plant-list button.add', { timeout: 20000 });
    const before = await labelsOf(page);
    check(before[1] === 'this-saturday|This Saturday, Dec 19', 'loaded Sat 1 PM PT: ' + before[1] + tag);
    await page.clock.setFixedTime(new Date('2026-12-19T22:05:00Z'));
    await toCheckout(page);
    const after = await labelsOf(page);
    check(after[1] === 'this-saturday|This Saturday, Dec 26' && after[2] === 'next-saturday|Next Saturday, Jan 2', 'opened after Sat 2 PM PT: recomputed ' + JSON.stringify(after) + tag);
    await ctx.close();
  }

  // 3. preview host (localhost): submit stays blocked, nothing posted, even with a day chosen
  {
    const { ctx, page, posts } = await open({ live: false });
    await toCheckout(page);
    await page.selectOption('#pickup-day', 'this-saturday');
    await submit(page, 'preview check');
    await page.waitForTimeout(600);
    check(posts.length === 0, 'preview/localhost: no order POST with a pickup day chosen' + tag);
    check(/Orders disabled \(preview\)/.test(await page.locator('.submit-btn').textContent()), 'preview/localhost: submit button still disabled' + tag);
    await ctx.close();
  }

  // 4. event: pickup-day-selected (+ -src), only the option, nothing when reset to No preference
  for (const src of ['', '?src=ig']) {
    const { ctx, page } = await open({ live: false, q: src });
    await toCheckout(page);
    await page.fill('#notes', 'secret note'); await page.fill('#name', 'Ada Lovelace');
    await page.selectOption('#pickup-day', 'this-saturday');
    await page.selectOption('#pickup-day', '');
    await page.selectOption('#pickup-day', 'another-time');
    const log = await page.evaluate(() => (window.__iennVisitLog || []).slice());
    const pd = log.filter((e) => /^pickup-day-selected/.test(e.name));
    const names = pd.map((e) => e.name + ':' + e.slug).join(', ');
    const want = src ? 'pickup-day-selected:this-saturday, pickup-day-selected-ig:this-saturday, pickup-day-selected:another-time, pickup-day-selected-ig:another-time'
                     : 'pickup-day-selected:this-saturday, pickup-day-selected:another-time';
    check(names === want, 'event ' + (src || '(no src)') + ': ' + names + tag);
    check(pd.every((e) => Object.keys(e).filter((k) => k !== 'src').sort().join(',') === 'name,slug'), 'event carries only name + option slug' + tag);
    const dump = JSON.stringify(log);
    check(!dump.includes('secret') && !dump.includes('Ada'), 'no notes or name in the visit log' + tag);
    await ctx.close();
  }

  await browser.close(); srv.close();
  console.log(fail ? 'pickup-day e2e' + tag + ': ' + fail + ' of ' + n + ' FAILED' : 'pickup-day e2e' + tag + ': ' + n + '/' + n + ' passed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
