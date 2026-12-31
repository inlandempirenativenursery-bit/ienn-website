/* Planting Help submit moment. Inline pixel art from Yuki's seasonal drawings; the sprout is the site's existing sprout. */
(function () {
  "use strict";
  var SPROUT = "<svg class=\"px-sprout\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 11 10\" shape-rendering=\"crispEdges\"><rect x=\"1\" y=\"1\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"8\" y=\"1\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"0\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"2\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"8\" y=\"2\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"10\" y=\"2\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"1\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"6\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"9\" y=\"3\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"2\" y=\"4\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"3\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"4\" width=\"2\" height=\"1\" fill=\"#7d9470\"/><rect x=\"7\" y=\"4\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"9\" y=\"4\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"5\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#7d9470\"/><rect x=\"5\" y=\"6\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"7\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"5\" y=\"8\" width=\"2\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"9\" width=\"4\" height=\"1\" fill=\"#5f7556\"/></svg>";
  var BEE = "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 7 5\" shape-rendering=\"crispEdges\"><rect x=\"1\" y=\"0\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"4\" y=\"0\" width=\"2\" height=\"1\" fill=\"#c3b4d8\"/><rect x=\"0\" y=\"1\" width=\"3\" height=\"1\" fill=\"#A99BB8\"/><rect x=\"3\" y=\"1\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"4\" y=\"1\" width=\"3\" height=\"1\" fill=\"#A99BB8\"/><rect x=\"2\" y=\"2\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"2\" width=\"2\" height=\"1\" fill=\"#5F7161\"/><rect x=\"5\" y=\"2\" width=\"1\" height=\"1\" fill=\"#5f7556\"/><rect x=\"3\" y=\"3\" width=\"2\" height=\"1\" fill=\"#5f7556\"/></svg>";
  var PALETTE = {"l":"#bdc3ad","s":"#a6b29c","m":"#899b82","d":"#687c63","y":"#f0c93e","Y":"#dfa92a","c":"#b78220","o":"#e8731a","O":"#f5a623","k":"#7a3e0b","b":"#587f78","B":"#7b9f96","n":"#466b65","g":"#304b35","G":"#405e3e","h":"#526e45","a":"#fff9e9","p":"#f0d8cf","q":"#bd9f93","u":"#849681","U":"#9dab94","v":"#657a62","r":"#cd3b2b","R":"#df4931","x":"#a72f23"};
  // Turn a 24x24 pixel grid into inline SVG rects.
  function draw(rows) {
    var rects = "";
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; ) {
        var c = row.charAt(x), w = 1;
        while (x + w < row.length && row.charAt(x + w) === c) w++;
        if (c !== ".") rects += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + PALETTE[c] + '"/>';
        x += w;
      }
    });
    return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" shape-rendering="crispEdges">' + rects + "</svg>";
  }
  // All seasonal frames are Yuki's five-stage exports (pixel-src/seasonal/seasonal-frames.json).
  var STAGES = ["sprout", "small", "medium", "budding", "flowering"];
  var SEASONS = {
    winter: { bot: "Encelia farinosa", common: "Brittlebush",
      small: ["","","","","","","","","","","","","...........l","..........lsl...l","........l.lsm..ls","........sllsm.sm","........mmllmmll","......lssllssllssl","......ssmlssmlssml",".....msmllsmllsmlls",".....mmllssllssllss",".....mmlssmlssmlssm",".....mllsmllsmllsml","......lssllssllss"],
      medium: ["","","","","","","","","...........d","...........d","...........d",".....d.....d......d","......d....d.....d","......d....d.....d",".......d...d....d","......mllmmllmmllmm","....ssllssllssllsslls","...ssmlssmlssmlssmlssm","...smllsmllsmllsmllsml","..mmllssllssllssllsslls","..mmlssmlssmlssmlssmlss","..mllsmllsmllsmllsmllsm","..llssllssllssllssllssl","....smlssmlssmlssmlss"],
      budding: ["","","","","............y","...........yYy",".....y.....dYd.....y","....yYy.....d.....yYy","....dYd.....d.....dYd",".....d......d......d",".....d......d.....d","......d.....d.....d","......d.....d....d",".......d....d...d","......llmmllmmllmm","....sllssllssllsslls","...smlssmlssmlssmlssm","..smllsmllsmllsmllsmll",".mmllssllssllssllssllss",".mmlssmlssmlssmlssmlssm",".mllsmllsmllsmllsmllsml",".llssllssllssllssllssll",".lssmlssmlssmlssmlssmls","..smmmsmmmsmmmsmmmsmm"],
      flowering: ["..........y.y",".........yyyyy","........yyYcYyy","........yYcccYy","........yyYcYyy","..y.y....yyyyy.....y.y",".yyyyy....ydy.....yyyyy","yyYcYyy....d.....yyYcYyy","yYcccYy....d.....yYcccYy","yyYcYyy....d.....yyYcYyy",".yyyyy.....d......yyyyy","..ydy......d.......ydy",".....d.....d.....dd","......ddl..d...dd","........l..m..l",".....ssllssllsslls","...lssmlssmlssmlssml",".mllsmllsmllsmllsmllsm",".ssllssllssllssllsslls","mmsslmsslmsslmsslmsslms","llmsllmsllmsllmsllmsllm","lssllssllssllssllssllss",".smlssmlssmlssmlssmlss","....smmmsmmmsmmmsmm"]
    },
    spring: { bot: "Eschscholzia californica", common: "California poppy",
      small: ["","","","","","","","","","","","","............B","...........BBB","...........BB","......b....bb.....b",".......BB..BB...BB","........b...bBB.b",".......bbBBbB...bb",".........BBBB.BB",".....bBB..b.b.b..BBb","......bb.BBbbbBB.bb","......b.bbbbbbbbb.b",".........bbbbbbb"],
      medium: ["","","","","","","","",".........b","........BB",".........b","........bb......b",".........BB.....BB..b","....b.....b.b...b..BB","....BB...bbBB..nbb.b",".....b....b.b..BB.b.b","....b.b...bbb..b.BB",".......BB.nBB..bbb","..bBB...b..nb.nbb.b.BBb","...bb..bb..bb.nBB...bb","...b.bBB.BnBBn.b.BBb.b",".......bbBBnbnBBbb","......b..bbnb.bb..b",".........b.bnb.b"],
      budding: ["","","","","......o",".....oOo",".....oOo",".....ooo..........o","......n..........oOo","......n..........oOo","......n..........ooo","......n...b.......n..b","....b.n..BB...b...n.BB","..o.BB.n..b...BB..n.b",".oOo.b.n.bb...b...nb.b.b",".bn.b.bn.BB..b.b..BB.BB","..BB..BB..b.nBB...b.bb","...bb..b.b.bnb....bb..b","..b.nBbbn.BBnbb..BB",".bBB..bBB..bnBB.nb.bBBb","...bbBBbbBbbnb.BbBbbb","..b...bbBbBBn.BBbb...b",".....b..bbbbnbb.b.b","........b.bbnn.b"],
      flowering: ["...ooo.ooo","..oOOOoOOOo",".oOOOOoOOOOo",".oOOookkooOo",".ooOOkkkOOoo...ooo.ooo",".oOOOoOoOOOo..oOOOoOOOo",".oOOOoOoOOOo..oOOokOOOo","..oOOOoOOOo...ooOOkOOoo","...ooooooo....oOOoOoOOo","......n........oOOoOOo","......n.........ooooo","..o...n...........n",".oOo..n..b........n",".oOo...n.B....b...n","..n....nbb....B...n","b.B....n..b...bb..n..B.b",".bbn...n..B..b....n..bb","...bBB.n.bb..B....BBb","....bB..n.b..bb..nBb","...bbbbBB.B..b.BBbbbb","...B...bBbb.Bb.Bb...B",".bbb..Bbbnnbbb.bbB..bbb","....bbbb.bbbbbb.bbbb","........bbbbbbbb"]
    },
    summer: { bot: "Eriogonum fasciculatum", common: "California buckwheat",
      small: ["","","","","","","","","","","","...........G.h","............G",".......G.h..g","........G..Gg...g","........g...G...g",".........g..g..g",".....G.h.g.Ggh.g.h.G","......G..Gg.G.g...G",".......G.hG.ghgG.g","........G.gGg.G.G",".........G.hhgGG","..........GggGg","............g"],
      medium: ["","","","","","","","","...........Gg","......G.h...G",".......G....g....gG",".......g...Ggh...G","........g...G...gG","........g...g...G..h.G","....g...Gg.Gg..gG...G",".....g...G.hG..G...g","......g...G.g.gG..g","......g...gGghG...g",".......g..g.G.G..G","...gG.h.g.GghG..G..h.G","....gG...g.Ggg.g...GG","......Gg.GghhgGh.GG","........ggGggGggG","...........ggg"],
      budding: ["","","","","...........aaa","..........aaapa","..........qaaap","...........pqp","..aaa.......g......aaa",".aaapa......g.....aaapa",".qaaap......g.....qaaap","..pqp.......g......pqp","...gg.g.G...g...G.ggg","....gGG.h.g.gGg.h.Gg..G","..a..gh.gG.ggh.Gg.g..a",".aap..gG.G..G..G.G..paa","..q...gh.h.ggg.g.h...q","G.g..GG.G.G.gGG.G....g.g","h.ghggh.hgggghgghg.hggg",".G.gGg.G.G..GG.G..GggG.G",".h.gh.gh.hggggghgghg.g.h","..GG.GG.GGGgGGGGgGG.GGG","..gh.gh.ghggggghgghgghg","....G..G..GgGgG..G..G"],
      flowering: ["..........pppp",".........paapap","........qaaaaapq","........qapaaaaq","..pppp..qaaaapaq..pppp",".paapap..qaaaaqq.paapap","qaaaaapq..qqqq..qaaaaapq","qapaaaaq....g...qapaaaaq","qaaaapaq....g...qaaaapaq",".qaaaaqq....g....qaaaaqq","..qqqq......gG....qqqq","...gG......ggh......G","....h.g.G...G...G.g.h","..pppGG.h.g.gGg.h.GpppG",".paapqh.gG.ggh.Gg.qpaap","qaaaaqgG.G..G..G.Gqaaaaq","qpaapqgh.h.ggg.g.hqpaapq","GqqqqGG.G.G.gGG.G..qqqqg","h.ghggh.hgggghgghg.hggg",".G.gGg.G.G..GG.G..GggG.G",".h.gh.gh.hggggghgghg.g.h","..GG.GG.GGGgGGGGgGG.GGG","..gh.gh.ghggggghgghgghg","....G..G..GgGgG..G..G"]
    },
    fall: { bot: "Epilobium canum", common: "California fuchsia",
      small: ["","","","","","","","","","","","","............v",".........uUUvUUu","..........uuvuu","............v","............vUUu","......uUUuUUvuuUUUu",".......uuuuuv..uuu",".........vv.v.vv",".......UU.v.v.v.UU","......uuuUUUvUUUuuu",".........uuuvuuu","............v"],
      medium: ["","","","","","","","","............v",".........uUUvUUu","..........uuvuu","......u.....v.....u","....UUu.uU..v..Uu.uUU","...uuUu..uUUvUUu..uUuu",".....uUu..uuvuu..uUu",".......v....v....v","........vU..v..Uv","........uuUUvUUuu",".....U...vuuvuuv...U","....uuUUU.v.v.v.UUUuu","......uuuU.vvv.Uuuu","......UUUuv.v.vuUUU",".....uuuuUUUvUUUuuuu",".........uuuvuuu"],
      budding: ["","","","","............R","...........RRr","............rx","....R.......v.......R","....Rr...uU.v.Uu...rR","...U.x....uUvUu....x.U","..uuUvu....uvu....uvUuu","....uUu.....v.....uUu",".....Uu.....v.....uU","......Uu.uUUvUUu.uU",".....U.v..uuvuu..v.U","....uuUUv...v...vUUuu","......uuU...v...Uuu","...U....uv..v..vu....U","..uuUUU..UUUvUUU..UUUuu","....uuuUuuuuvuuuuUuuu",".....UUUv..vvv..vUUU","....uuuuUUUvvvUUUuuuu","........uuuuvuuuu","........u...v...u"],
      flowering: ["...........RR.R","............RRR","............RRr","R.R.........RRr......R.R","RRRR........Rr......RRRR",".rRRRR.....RRr....RRRRr","..rrRRRR.u.RRr.uRRRRrr",".....rrx.u..x..uxrr",".......vuUU.v.UUu",".......vuUuUvUuUu",".....uUUv..uvu..vUUu","......uuv...v...vuu","........v...v...v","........v.u.v.u.v","R.R......vUuvuUv.....R.R","RRRR.....vuuvuuv....RRRR",".rRRRR...Uu.vUu...RRRRr","..rrRRRR.Uu.vUu.RRRRrr","...uUrrxv.vvvvvvxrruUu","...UuvUU.UUUvUUU.UUvuU","..uu.UuuvuuuvuuuvuuU.uu","....uuv....vvv....vuu","........UUUUvUUUU",".......uuuuuvuuuuu"]
    }
  };
  var params = new URLSearchParams(location.search);
  var month = parseInt(params.get("month") || "", 10);
  if (!(month >= 1 && month <= 12)) month = new Date().getMonth() + 1;
  var key = (month === 12 || month <= 2) ? "winter" : month <= 5 ? "spring" : month <= 8 ? "summer" : "fall";
  var review = params.get("season");
  if (review && Object.prototype.hasOwnProperty.call(SEASONS, review)) key = review;
  var season = SEASONS[key];
  var started = false, visited = false;

  window.IENN_PLANTING_HELP_SUBMIT_MOMENT = function () {
    var scene = document.getElementById("ph-moment");
    if (!scene || started) return;
    started = true;
    var reducedMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var reduced = !!(reducedMq && reducedMq.matches);
    scene.setAttribute("data-season", key);
    var pin = document.getElementById("ph-moment-pin");
    var plant = document.getElementById("ph-moment-plant");
    var bee = document.getElementById("ph-moment-bee");
    var label = document.getElementById("ph-moment-label");
    plant.innerHTML = SPROUT + draw(season.small) + draw(season.medium) + draw(season.budding) + draw(season.flowering);
    var frames = plant.children;
    for (var fi = 0; fi < frames.length; fi++) {
      frames[fi].classList.add("ph-moment-frame");
      frames[fi].setAttribute("data-stage", STAGES[fi]);
    }
    bee.innerHTML = BEE;
    document.getElementById("ph-moment-bot").textContent = season.bot;
    document.getElementById("ph-moment-common").textContent = season.common;

    var timers = [], ready = false, taps = 0, lastTap = 0;
    function frame(i) {
      for (var n = 0; n < frames.length; n++) frames[n].classList.toggle("is-on", n === i);
    }
    function still() {
      timers.forEach(clearTimeout); timers = [];
      scene.classList.add("is-still");
      pin.classList.add("is-gone");
      frame(frames.length - 1);
      label.classList.add("is-on");
      scene.setAttribute("data-frame", "label");
      ready = true;
      plant.classList.add("is-ready");
    }
    function at(ms, name, fn) {
      timers.push(setTimeout(function () { scene.setAttribute("data-frame", name); fn(); }, ms));
    }

    plant.addEventListener("click", function () {
      if (!ready || visited) return;
      var now = Date.now();
      if (lastTap && now - lastTap > 2000) taps = 0;
      lastTap = now;
      taps += 1;
      if (taps < 3) return;
      visited = true;
      if (reducedMq && reducedMq.matches) {
        bee.classList.add("is-still");
        scene.setAttribute("data-pollinator", "still");
      } else {
        bee.classList.add("is-visiting");
        scene.setAttribute("data-pollinator", "visiting");
      }
    });
    bee.addEventListener("animationend", function () { scene.setAttribute("data-pollinator", "done"); });

    if (reduced) { still(); return; }
    scene.setAttribute("data-frame", "pin");
    at(180, "pin", function () { pin.classList.add("is-gone"); });
    // Five distinct stages. Each eases in quickly, then holds still so it reads clearly.
    var times = [300, 1100, 1900, 2700, 3700];
    times.forEach(function (ms, i) {
      at(ms, STAGES[i], function () {
        frame(i);
        if (i === frames.length - 1) { ready = true; plant.classList.add("is-ready"); }
      });
    });
    at(4800, "label", function () { label.classList.add("is-on"); });
    if (reducedMq) {
      var change = function () { if (reducedMq.matches) still(); };
      if (reducedMq.addEventListener) reducedMq.addEventListener("change", change);
    }
  };
})();
