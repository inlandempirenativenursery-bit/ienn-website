/* Companion strip + mobile plant-link landing (?plant=<slug>[&src=ig]): mock feed with real botanical names; nothing is sent anywhere.
   Run: NODE_PATH=<playwright node_modules> node tests/companion-strip.e2e.js   (CHROME=/usr/bin/google-chrome) */
const { chromium } = require(process.env.PW || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
const S = (k, l, p, q) => ({ key: k, size: l, price: p, qty: q });
const sz = (a, b) => [S('4"', '4-inch pot', 6, a), S('1 gal', '1-gallon', 15, b)];
// [feed name, botanical, qty 4", qty 1 gal]
const rows = [['White sage', 'Salvia apiana', 8, 4], ['Black sage', 'Salvia mellifera', 6, 3], ['Common yarrow', 'Achillea millefolium', 9, 5], ['Sugarbush', 'Rhus ovata', 0, 7],
  ['Deergrass', 'Muhlenbergia rigens', 0, 6], ['California brittlebush', 'Encelia californica', 7, 0], ['Sacred datura', 'Datura wrightii', 5, 5],
  ['California buckwheat', 'Eriogonum fasciculatum', 0, 0], ['Showy penstemon', 'Penstemon spectabilis', 0, 0], ['Matilija poppy', 'Romneya coulteri', 0, 0],
  ['Chaparral yucca', 'Hesperoyucca whipplei', 0, 0], ['Brittlebush two', 'Encelia actoni', 0, 0], ['California fuchsia', 'Epilobium canum', 0, 0], ['Conejo buckwheat', 'Eriogonum crocatum', 0, 0]];
const mkFeed = (list) => ({ version: 3, taxIncluded: true, countDate: '2026-12-01', plants: list.map(([n, b, a, g]) => ({ name: n, fullName: n + ' (' + b + ')', botanical: b, sizes: sz(a, g) })) });
const feedMain = mkFeed(rows);
const feedOnly = mkFeed(rows.map((r) => r[0] === 'Sugarbush' ? r : [r[0], r[1], 0, 0]));            // only Sugarbush in stock
const feedOne = mkFeed(rows.map((r) => ['Sugarbush', 'White sage', 'Black sage', 'Common yarrow'].includes(r[0]) ? [r[0], r[1], 0, 1] : [r[0], r[1], 0, 0]));   // 4 plants in stock, 1 each
const feedTwo = mkFeed(rows.map((r) => ['Sugarbush', 'White sage'].includes(r[0]) ? [r[0], r[1], 0, 3] : [r[0], r[1], 0, 0]));   // Sugarbush + one neighbour
const feedGoneLinked = mkFeed(rows.map((r) => r[0] === 'Sugarbush' ? [r[0], r[1], 0, 0] : r));      // Sugarbush sold out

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
    const ctx = await browser.newContext({ viewport: opts.vp || { width: 390, height: 844 }, hasTouch: !opts.desktop, isMobile: !opts.desktop });
    if (fs.existsSync(path.join(__dirname, 'stub-analytics.js'))) await require('./stub-analytics')(ctx);
    const page = await ctx.newPage(), errs = [], bad = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    page.on('request', (r) => { const u = r.url(); if (/goatcounter|gc\.zgo\.at/.test(u) || r.method() === 'POST') bad.push(r.method() + ' ' + u); });
    await page.route(/script\.google\.com/, async (route) => { if (opts.delay) await new Promise((r) => setTimeout(r, opts.delay));
      /view=inventory/.test(route.request().url()) ? route.fulfill({ contentType: 'application/json', body: JSON.stringify(opts.feed || feedMain) }) : route.fulfill({ contentType: 'text/html', body: '<h1>x</h1>' }); });
    await page.goto(url + rel, { waitUntil: 'domcontentloaded' });
    if (!opts.noWait) await page.waitForSelector('#plant-list button.add', { timeout: 15000 });
    return { ctx, page, errs, bad };
  }
  const strip = (page) => page.evaluate(() => {
    const s = document.querySelector('#plant-list .companions'); if (!s) return null;
    const rect = s.getBoundingClientRect(), prev = s.previousElementSibling, vh = window.innerHeight;
    return { h: s.querySelector('h3').textContent, rows: [...s.querySelectorAll('.comp')].map((li) => ({ id: li.querySelector('.comp-add').dataset.id, name: li.querySelector('.comp-name').textContent, size: li.querySelector('.comp-size').textContent, tag: li.querySelector('.comp-tag').textContent, tagCls: li.querySelector('.comp-tag').className, btn: li.querySelector('.comp-add').textContent, btnH: li.querySelector('.comp-add').getBoundingClientRect().height })),
      prevId: prev && prev.dataset && prev.dataset.id, top: rect.top, bottom: rect.bottom, vh, text: s.innerText, fullWidth: Math.round(rect.width) >= document.getElementById('plant-list').clientWidth - 2, y: scrollY };
  });
  const card = (page, id) => page.evaluate((id) => { const c = document.querySelector('#plant-list .card[data-id="' + id + '"]'); if (!c) return null; const r = c.getBoundingClientRect(), h = document.querySelector('header'), hs = h && getComputedStyle(h).position;
    return { top: r.top, bottom: r.bottom, left: r.left, hdrBottom: hs === 'sticky' || hs === 'fixed' ? h.getBoundingClientRect().bottom : 0, add: (() => { const b = c.querySelector('button.add'); return b ? b.getBoundingClientRect().bottom : null; })(), cls: c.className }; }, id);
  const tray = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('ienn-cart-v2') || '{}'));

  try {
    // ---- mobile IG landing, real-trait matching
    let t = await open('order.html?plant=sugarbush&src=ig'); await t.page.waitForTimeout(2200);
    let s = await strip(t.page), c = await card(t.page, 'sugarbush');
    check(!!s, 'strip renders on order.html?plant=sugarbush&src=ig');
    check(s && s.rows.length >= 2 && s.rows.length <= 3, 'strip has 2-3 companions (' + (s && s.rows.map((r) => r.id).join(',')) + ')');
    check(s && s.rows.every((r) => r.id !== 'sugarbush'), 'linked plant is not in its own strip');
    const rowIds = await t.page.evaluate(() => { const l = document.querySelector('#plant-list .card[data-id="sugarbush"]'); return [...document.querySelectorAll('#plant-list > .card')].filter((c) => c.offsetTop === l.offsetTop).map((c) => c.dataset.id); });
    check(s && s.rows.every((r) => rowIds.indexOf(r.id) < 0), 'strip never repeats a card already beside the linked card (row: ' + rowIds.join(',') + ')');
    const tags = s ? s.rows.map((r) => (/^Same sun & water: /.test(r.tag) ? 'm' : r.tag === 'Also in stock now' ? 'a' : '?')) : [];
    check(tags.length && tags.indexOf('?') < 0 && tags.join('').indexOf('am') < 0, 'only the two honest tag kinds, matches before fillers (' + tags.join('') + ')');
    check(s && s.rows.every((r) => ['white-sage', 'black-sage', 'yarrow', 'deergrass', 'california-brittlebush', 'sacred-datura'].includes(r.id)), 'only in-stock plants appear (no sold-out plant)');
    check(s && s.rows.every((r) => /^\S.*\$\d+$/.test(r.size)), 'each row shows size and price (' + (s && s.rows[0].size) + ')');
    check(s && s.fullWidth, 'strip spans the full grid width');
    check(s && s.prevId !== undefined && s.prevId !== '', 'strip sits directly after the linked card\'s row (prev card ' + (s && s.prevId) + ')');
    const real = await t.page.evaluate((rows) => rows.map((r) => { const p = window.iennSearchPlants().find((x) => x.id === r.id), b = iennBasics(p.botanical), lb = iennBasics('Rhus ovata');
      return { id: r.id, tag: r.tag, same: !!b && JSON.stringify(b.sun.slice().sort()) === JSON.stringify(lb.sun.slice().sort()) && JSON.stringify(b.water) === JSON.stringify(lb.water) }; }), s ? s.rows : []);
    check(real.every((r) => /^Same sun & water: /.test(r.tag) ? r.same : (r.tag === 'Also in stock now' && !r.same)), 'tags are honest vs data/plant-basics.js: ' + real.map((r) => r.id + '=' + (r.same ? 'match' : 'also')).join(', '));
    check(s && /^(Also available now|Available now)$/.test(s.h), 'heading is neutral: ' + (s && s.h));
    check(s && !/\b(left|only \d|remaining|in stock: ?\d)/i.test(s.text) && s.rows.every((r) => !/\d+ (left|in stock)/i.test(r.tag + r.size)), 'no stock counts in the strip');
    check(c && c.top >= c.hdrBottom && c.top < 120, 'linked card lands at the top, clear of any header (top=' + (c && Math.round(c.top)) + ')');
    check(c && c.add < 844, 'linked card Add to tray is on screen (' + (c && Math.round(c.add)) + 'px)');
    check(s && s.top > 0 && s.top < 700, 'strip starts on the first screen after landing (top=' + (s && Math.round(s.top)) + ')');
    check(s && s.rows.every((r) => r.btnH >= 44), 'companion Add buttons are >= 44px tall');
    check(await t.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow at 390px');
    check(await t.page.evaluate(() => sessionStorage.getItem('ienn-visit-src')) === 'ig', '?src=ig still remembered for visit counting');
    check((await tray(t.page)) && Object.keys(await tray(t.page)).length === 0, 'tray stays empty on landing');

    // ---- add a companion
    const first = s.rows[0];
    await t.page.click('#plant-list .companions .comp-add[data-id="' + first.id + '"]'); await t.page.waitForTimeout(250);
    let tr = await tray(t.page); const keys = Object.keys(tr);
    check(keys.length === 1 && keys[0].indexOf(first.id + '|') === 0 && tr[keys[0]] === 1, 'Add on a companion puts 1 in the tray (' + JSON.stringify(tr) + ')');
    check(/^1 item/.test((await t.page.textContent('#cartbar-count')).trim()), 'tray count shows 1 item');
    await t.page.waitForTimeout(1900); s = await strip(t.page);
    check(s.rows[0].btn === 'Add more', 'button then reads "Add more" (' + s.rows[0].btn + ')');
    check(await t.page.evaluate((id) => /In your tray|Added|In tray/i.test(document.querySelector('#plant-list .card[data-id="' + id + '"]').innerText) || document.querySelector('#plant-list .card[data-id="' + id + '"]').classList.contains('in-cart'), first.id), 'the companion\'s own card shows it is in the tray');
    // add the linked plant itself from its card
    await t.page.click('#plant-list .card[data-id="sugarbush"] button.add'); await t.page.waitForTimeout(250);
    tr = await tray(t.page); check(Object.keys(tr).length === 2, 'linked plant adds from its card too (' + JSON.stringify(tr) + ')');
    check((await strip(t.page)) !== null && (await strip(t.page)).prevId !== undefined, 'strip survives adds');
    check(t.errs.length === 0, 'no console/page errors: ' + t.errs.join('|'));
    check(t.bad.length === 0, 'no GoatCounter or POST requests on localhost: ' + t.bad.join('|'));
    await t.ctx.close();

    // ---- capped companion (qty 1): one Add then "In tray"
    t = await open('order.html?plant=sugarbush', { feed: feedOne }); await t.page.waitForTimeout(1800);
    s = await strip(t.page); check(s && s.rows.length >= 1 && s.rows.length <= 2, 'qty-1 feed: strip lists only plants not already beside the linked card (' + (s && s.rows.map((r) => r.id)) + ')');
    const cid = s.rows[0].id;
    await t.page.click('.comp-add[data-id="' + cid + '"]'); await t.page.waitForTimeout(1900);
    s = await strip(t.page); check(s.rows[0].btn === 'In tray' && await t.page.isDisabled('.comp-add[data-id="' + cid + '"]'), 'qty-1 companion: Add -> "In tray", disabled (cannot oversell)');
    check(t.errs.length === 0, 'no errors (capped)'); await t.ctx.close();

    // ---- the only other in-stock plant is already beside the linked card: nothing to add, no strip
    t = await open('order.html?plant=sugarbush', { feed: feedTwo }); await t.page.waitForTimeout(1500);
    check((await strip(t.page)) === null && await t.page.evaluate(() => { const l = document.querySelector('.card[data-id="sugarbush"]'), w = document.querySelector('.card[data-id="white-sage"]'); return !!w && w.offsetTop === l.offsetTop; }), 'the only other in-stock plant is already beside the linked card => no duplicate strip');
    await t.ctx.close();

    // ---- nothing else in stock: no strip, no empty box
    t = await open('order.html?plant=sugarbush', { feed: feedOnly }); await t.page.waitForTimeout(1500);
    check((await strip(t.page)) === null && await t.page.evaluate(() => !document.querySelector('.companions')), 'only the linked plant in stock => no strip');
    await t.ctx.close();

    // ---- sold-out linked plant: Coming soon card + strip of what is available
    t = await open('order.html?plant=sugarbush', { feed: feedGoneLinked }); await t.page.waitForTimeout(2000);
    s = await strip(t.page); c = await card(t.page, 'sugarbush');
    check(s && s.h === 'Available now' && s.rows.length >= 2, 'sold-out linked plant: strip headed "Available now" (' + (s && s.h) + ')');
    check(c && /coming-soon/.test(c.cls), 'the linked card says Coming soon, no Add');
    check(s && s.rows.every((r) => r.id !== 'sugarbush'), 'sold-out linked plant not offered in its own strip');
    await t.ctx.close();

    // ---- no strip without ?plant, unknown plant, hidden plant, plain src
    for (const rel of ['order.html', 'order.html?src=ig', 'order.html?plant=no-such-plant', 'order.html?plant=coyote-brush', 'order.html?white-sage=1']) {
      t = await open(rel); await t.page.waitForTimeout(1200);
      check((await strip(t.page)) === null && t.errs.length === 0, rel + ' => no strip, no errors');
      await t.ctx.close();
    }

    // ---- index.html?plant=<slug> works the same
    t = await open('index.html?plant=sugarbush&src=fb'); await t.page.waitForTimeout(2200); s = await strip(t.page);
    check(s && s.rows.length >= 2, 'index.html?plant=sugarbush also shows the strip'); check(t.errs.length === 0 && t.bad.length === 0, 'index: no errors, nothing sent'); await t.ctx.close();

    // ---- first screen while the feed is still loading is the linked plant, not another one
    t = await open('order.html?plant=sugarbush&src=ig', { delay: 2500, noWait: true }); await t.page.waitForSelector('#plant-list .card.is-pending', { timeout: 8000 });
    const firstShell = await t.page.evaluate(() => { const c = document.querySelector('#plant-list .card'); return c && (c.dataset.id || '') + '|' + c.querySelector('h3').textContent; });
    check(/^sugarbush\|/.test(firstShell), 'photo shells: the first card is the linked plant (' + firstShell + ')');
    await t.page.waitForSelector('#plant-list button.add', { timeout: 15000 }); await t.page.waitForTimeout(1800);
    check((await strip(t.page)) !== null, 'strip appears once live stock arrives'); await t.ctx.close();

    // ---- desktop 1280: strip right under the linked card's row
    t = await open('order.html?plant=sugarbush', { desktop: true, vp: { width: 1280, height: 800 } }); await t.page.waitForTimeout(2200); s = await strip(t.page);
    check(s && s.fullWidth && s.rows.length >= 2, 'desktop: full-width strip with 2-3 rows');
    const sameRow = await t.page.evaluate(() => { const st = document.querySelector('.companions'), p = st.previousElementSibling, ln = document.querySelector('.card[data-id="sugarbush"]'), nx = st.nextElementSibling;
      return { prevTop: p.offsetTop, lnTop: ln.offsetTop, nextBelow: !nx || !nx.classList.contains('card') || nx.offsetTop > st.offsetTop }; });
    check(sameRow.prevTop === sameRow.lnTop && sameRow.nextBelow, 'desktop: strip placed after the last card of the linked card\'s row'); await t.ctx.close();

    // ---- rotate/resize keeps one strip in the right place
    t = await open('order.html?plant=sugarbush'); await t.page.waitForTimeout(1800);
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.page.waitForTimeout(600);
    check((await t.page.evaluate(() => document.querySelectorAll('.companions').length)) === 1, 'after rotating there is still exactly one strip');
    await t.ctx.close();
  } finally { await browser.close(); srv.close(); }
  console.log(fail ? fail + ' of ' + n + ' FAILED' : 'companion-strip e2e: ' + n + '/' + n + ' passed');
  process.exit(fail ? 1 : 0);
})();
