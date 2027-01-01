const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const D = require('../site-delight.js');
const key = n => { const t = D.tierFor(n); return t ? t.key : null; };
for (const [total, expected] of [
  [0,null],[44.99,null],[45,'poppy'],[89,'poppy'],[90,'brittlebush'],
  [134,'brittlebush'],[135,'mariposa'],[179,'mariposa'],[180,'manzanita'],
  [224,'manzanita'],[225,'oak'],[300,'oak']
]) assert.strictEqual(key(total), expected, String(total));

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root,'order-tier-plants.js'),'utf8'),ctx);
const { art, plants } = ctx.window.IENNOrderTierArt;
const sizes = {poppy:[24,24],brittlebush:[34,30],mariposa:[28,38],manzanita:[46,48],oak:[68,62]};
for (const [k,p] of Object.entries(plants)) {
  const t=D.tierFor(p.threshold);
  assert.strictEqual(p.stages.length,t.times.length);
  assert.deepStrictEqual([p.width,p.height],sizes[k]);
  for(const s of p.stages) {
    assert(art[s].includes('aria-hidden="true"'),s);
    assert(art[s].includes('viewBox="0 0 '+p.width+' '+p.height+'"'),s);
  }
}
for(const s of ['sisterOpen','sisterMid','sisterShut']) assert(art[s],s);
assert.deepStrictEqual(D.BLOOMS.map(b=>b.key),['poppy','whiteSage','buckwheat','penstemon']);
console.log('order-tiers: all passed');
