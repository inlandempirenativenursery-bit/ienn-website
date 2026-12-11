/* Companion strip for plant links (?plant=<slug>): which in-stock plants to show under the linked card. Pure logic, no DOM.
   Matching uses only the traits already documented in data/plant-basics.js (iennBasics): sun exposure + water level.
   - "match": the plant's sun exposure AND water level are both the same as the linked plant's (both documented).
   - "also": any other plant that is in stock right now. Never claims a shared trait.
   Never includes the linked plant itself or anything that is not in stock; never exposes quantities. Fewer than 2 candidates in stock => still shows what exists; 0 => nothing. */
var IENNCompanions = (function () {
  var SUN = { full: "Full sun", part: "Part sun", shade: "Shade" }, WAT = ["", "Low water", "Moderate water", "Regular water"];
  function sunKey(x) { return x && Array.isArray(x.sun) && x.sun.length ? x.sun.slice().sort().join("+") : ""; }
  function waterRange(x) { if (!x || x.water == null) return null; var w = Array.isArray(x.water) ? x.water : [x.water, x.water];
    return typeof w[0] === "number" && typeof w[1] === "number" && w[0] >= 1 && w[1] <= 3 ? w : null; }
  function waterKey(x) { var w = waterRange(x); return w ? w[0] + "-" + w[1] : ""; }
  /* Same wording as the plant-basics panel on the card (Low water / Low–moderate water; Full sun / Sun / part sun). */
  function sunLabel(x) { var k = sunKey(x); if (!k) return ""; return x.sun.slice().map(function (s) { return SUN[s]; }).join(" / ").replace("Full sun / Part sun", "Sun / part sun"); }
  function waterLabel(x) { var w = waterRange(x); if (!w) return ""; return w[0] === w[1] ? WAT[w[0]] : WAT[w[0]].replace(/ water$/, "") + "\u2013" + WAT[w[1]].replace(/ water$/, "").toLowerCase() + " water"; }
  function traits(x) { return [sunLabel(x), waterLabel(x)].filter(Boolean).join(" \u00b7 "); }
  /* linked: a shop plant; plants: the shown list (hidden plants already removed); opts.basics(botanical) -> basics or null;
     opts.sellable(plant) -> true only when the plant has a size customers can add right now; opts.max default 3;
     opts.exclude = ids to skip (e.g. the cards already sitting beside the linked card). */
  function pick(linked, plants, opts) {
    opts = opts || {}; var max = opts.max || 3, basics = opts.basics || function () { return null; }, sellable = opts.sellable || function () { return false; };
    if (!linked || !plants) return [];
    var skip = {}; (opts.exclude || []).forEach(function (id) { skip[id] = 1; });
    var lb = basics(linked.botanical), ls = sunKey(lb), lw = waterKey(lb), match = [], also = [], seen = {};
    plants.forEach(function (p) {
      if (!p || p.id === linked.id || skip[p.id] || seen[p.id] || !sellable(p)) return; seen[p.id] = 1;
      var b = basics(p.botanical);
      if (ls && lw && b && sunKey(b) === ls && waterKey(b) === lw) match.push({ plant: p, kind: "match", traits: traits(b) });
      else also.push({ plant: p, kind: "also", traits: "" });
    });
    return match.concat(also).slice(0, max);
  }
  return { pick: pick, traits: traits, sunKey: sunKey, waterKey: waterKey };
})();
if (typeof module !== "undefined") module.exports = IENNCompanions;
