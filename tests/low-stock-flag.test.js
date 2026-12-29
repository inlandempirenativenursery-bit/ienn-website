// node tests/low-stock-flag.test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const S = require('../stock-view.js');
const { IENN } = require('../inventory.js');

const cases = [
  ['flag true with ready stock', { key: '1 gal', qty: 8, lowStock: true }, true],
  ['flag true with low quantity', { key: '4"', qty: 1, lowStock: true }, true],
  ['flag false overrides fallback', { key: '1 gal', qty: 3, lowStock: false }, false],
  ['zero stock never low', { key: '1 gal', qty: 0, lowStock: true }, false],
  ['negative stock never low', { key: '1 gal', qty: -1, lowStock: true }, false],
  ['unknown stock never low', { key: '1 gal', qty: null, lowStock: true }, false],
  ['missing quantity never low', { key: '1 gal', lowStock: true }, false],
  ['fallback at 5', { key: '1 gal', qty: 5 }, true],
  ['fallback at 6', { key: '1 gal', qty: 6 }, false],
  ['non-boolean flag falls back', { key: '1 gal', qty: 5, lowStock: 'false' }, true],
  ['ask size 2 inch', { key: '2"', qty: null, lowStock: true }, false],
  ['ask size 2 inch zero', { key: '2"', qty: 0, lowStock: true }, false],
  ['ask size tree pot', { key: 'Tree pot', qty: undefined, lowStock: true }, false],
  ['missing size', null, false],
  ['undefined size', undefined, false]
];
for (const [name, z, expected] of cases) assert.strictEqual(S.lowStock(z), expected, name);
for (const key of ['2"', 'Tree pot']) {
  const z = { key, qty: null, lowStock: true };
  assert.strictEqual(S.isAsk(z), true);
  assert.strictEqual(S.lowStock(z), false);
}

// The order page normalizes feed sizes in shop.js before passing them to IENNStock.lowStock.
const shop = fs.readFileSync(path.join(__dirname, '..', 'shop.js'), 'utf8');
const start = shop.indexOf('  function fromInventory(d)');
const end = shop.indexOf('\n  }', start);
assert.ok(start >= 0 && end > start, 'fromInventory found');
const ctx = {
  autoBadges: () => ({}), slug: s => String(s).toLowerCase(),
  SIZE_LABELS: {}, PRICES: { '4"': 6, '1 gal': 15 }
};
vm.runInNewContext(shop.slice(start, end + 4) + '\nthis.normalize = fromInventory;', ctx);
const feed = { plants: [{ name: 'Test plant', sizes: [
  { key: '4"', size: '4"', price: 6, qty: 8, lowStock: true },
  { key: '1 gal', size: '1 gal', price: 15, qty: 3, lowStock: false },
  { key: '2"', size: '2"', price: 3, qty: 2 },
  { key: 'Tree pot', size: 'Tree pot', price: 10, qty: 2, lowStock: 'yes' }
] }] };
let sizes = S.view(ctx.normalize(feed), true)[0].sizes;
assert.strictEqual(sizes[0].lowStock, true);
assert.strictEqual(sizes[1].lowStock, false);
assert.strictEqual('lowStock' in sizes[2], false);
assert.strictEqual('lowStock' in sizes[3], false);
assert.deepStrictEqual(Array.from(sizes, z => S.lowStock(z)), [true, false, true, true]);

const legacy = IENN.parse({ plants: [{ name: 'Test plant', sizes: [
  { size: '4"', qty: 8, lowStock: true },
  { size: '1 gal', qty: 3, lowStock: false }
] }] })[0].sizes;
assert.strictEqual(legacy.find(z => z.size === '4"').lowStock, true);
assert.strictEqual(legacy.find(z => z.size === '1 gal').lowStock, false);

for (const f of ['index.html', 'order.html']) {
  const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.ok(html.includes('stock-view.js?v=sv1229'), f + ' stock-view cache tag');
  assert.ok(html.includes('shop.js?v=sv1229'), f + ' shop cache tag');
}
console.log('low-stock-flag: all passed');
