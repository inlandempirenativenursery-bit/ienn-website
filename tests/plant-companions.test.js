// node tests/plant-companions.test.js : companion matching (plant-companions.js) against the REAL trait data in data/plant-basics.js
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'plant-basics.js'), 'utf8'), ctx);
const C = require('../plant-companions.js'), basics = (b) => ctx.iennBasics(b);
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); };

const mk = (id, botanical, sellable) => ({ id, name: id, botanical, sellable: sellable !== false });
const sellable = (p) => p.sellable;
const pl = [
  mk('sugarbush', 'Rhus ovata'), mk('white-sage', 'Salvia apiana'), mk('black-sage', 'Salvia mellifera'), mk('yarrow', 'Achillea millefolium'),
  mk('deergrass', 'Muhlenbergia rigens'), mk('bush-sunflower', 'Encelia californica'), mk('mystery', ''), mk('gone-sage', 'Salvia clevelandii', false),
  mk('datura', 'Datura wrightii'), mk('purple-needlegrass', 'Stipa pulchra') ];
const linked = pl[0];
const lb = basics('Rhus ovata');
ok(lb && lb.sun && lb.water != null, 'Sugarbush has documented sun + water in plant-basics.js');

// every returned "match" truly shares sun AND water per the repo data; "also" never claims a trait
const r = C.pick(linked, pl, { basics, sellable });
ok(r.length >= 1 && r.length <= 3, 'returns 1-3 companions (' + r.map((x) => x.plant.id + ':' + x.kind).join(',') + ')');
ok(r.every((x) => x.plant.id !== 'sugarbush'), 'never the linked plant');
ok(r.every((x) => x.plant.sellable), 'never a plant that is not sellable (gone-sage excluded)');
ok(!r.some((x) => x.plant.id === 'gone-sage'), 'sold-out plant never shown');
r.forEach((x) => {
  if (x.kind === 'match') {
    const b = basics(x.plant.botanical);
    ok(C.sunKey(b) === C.sunKey(lb) && C.waterKey(b) === C.waterKey(lb), x.plant.id + ' match really has the same sun + water');
    ok(x.traits && /sun|Shade/i.test(x.traits) && /water/i.test(x.traits), x.plant.id + ' match label names its traits (' + x.traits + ')');
  } else ok(x.traits === '', x.plant.id + ' "also" entry carries no trait claim');
});
const kinds = r.map((x) => x.kind), firstAlso = kinds.indexOf('also');
ok(firstAlso < 0 || kinds.slice(firstAlso).every((k) => k === 'also'), 'matches always come before "also" fillers');
// completeness: every sellable plant sharing sun+water is offered before any filler (up to 3)
const expectMatch = pl.filter((p) => p.id !== 'sugarbush' && p.sellable && basics(p.botanical) && C.sunKey(basics(p.botanical)) === C.sunKey(lb) && C.waterKey(basics(p.botanical)) === C.waterKey(lb)).map((p) => p.id);
ok(JSON.stringify(r.filter((x) => x.kind === 'match').map((x) => x.plant.id)) === JSON.stringify(expectMatch.slice(0, 3)), 'match set equals the plants with identical documented sun + water: ' + expectMatch.join(','));
// no quantities leak
ok(!/qty|stock count/i.test(JSON.stringify(r.map((x) => ({ k: x.kind, t: x.traits })))), 'result carries no quantities');

// exclude: ids already shown beside the linked card are skipped
const ex = C.pick(linked, pl, { basics, sellable, exclude: [r[0].plant.id] });
ok(ex.every((x) => x.plant.id !== r[0].plant.id) && ex.length === r.length, 'exclude skips given ids and the strip refills from other in-stock plants');

// max + custom
ok(C.pick(linked, pl, { basics, sellable, max: 2 }).length <= 2, 'max option respected');
ok(C.pick(linked, pl, { basics, sellable }).length <= 3, 'default max is 3');

// linked plant with no documented basics: only honest "also" fillers
const noB = C.pick(mk('mystery', ''), pl, { basics, sellable });
ok(noB.length === 3 && noB.every((x) => x.kind === 'also' && x.traits === ''), 'linked plant with no basics => only "Also in stock" fillers, no invented trait');
// other plant with no basics can only be a filler, never a match
const lone = C.pick(linked, [linked, mk('mystery', '')], { basics, sellable });
ok(lone.length === 1 && lone[0].kind === 'also', 'a plant with no basics is only ever "also"');

// fewer than 2 exact matches: filled up with "also"
const few = C.pick(linked, [linked, pl[1], pl[4], pl[5], pl[9]], { basics, sellable });
ok(few.length === 3, 'fills up to 3 from other in-stock plants');

// nothing else in stock: omit cleanly
ok(C.pick(linked, [linked], { basics, sellable }).length === 0, 'only the linked plant => no strip');
ok(C.pick(linked, [linked, mk('x', 'Salvia apiana', false)], { basics, sellable }).length === 0, 'only sold-out others => no strip');
ok(C.pick(null, pl, { basics, sellable }).length === 0 && C.pick(linked, null, { basics, sellable }).length === 0, 'null-safe');
ok(C.pick(linked, [linked, linked, pl[1], pl[1]], { basics, sellable }).length === 1, 'duplicates collapse');
// sold-out linked plant still gets companions (the card says Coming soon; the strip points to what is available)
ok(C.pick(mk('gone', 'Rhus ovata', false), pl, { basics, sellable }).length >= 1, 'sold-out linked plant still gets in-stock companions');

// labels use the same wording as the card's plant-basics panel
ok(C.traits({ sun: ['full'], water: 1 }) === 'Full sun \u00b7 Low water', 'label: Full sun · Low water');
ok(C.traits({ sun: ['full', 'part'], water: [1, 2] }) === 'Sun / part sun \u00b7 Low\u2013moderate water', 'label: range + sun/part sun');
ok(C.traits({}) === '', 'no data => empty label');
ok(C.waterKey({ water: 9 }) === '' && C.waterKey({ water: 'x' }) === '', 'invalid water ignored');
console.log('plant-companions unit: ' + n + '/' + n + ' passed');
