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
  var SEASONS = {
    winter: { bot: "Encelia farinosa", common: "Brittlebush",
      young: ["","","","","","","","","","","............y","...........yYy","...........yYy","............d",".........l..d",".........l..l..l",".......llssllsslls","......mlssmlssmlssm",".....mllsmllsmllsmll","....mssllssllssllssll","....mmsslmsslmsslmssl","....mmmsmmmsmmmsmmmsm","....mmmmmmmmmmmmmmmmm",".......mmmmmmmmmmm"],
      grown: ["..........y.y",".........yyyyy","........yyYcYyy","........yYcccYy","........yyYcYyy","..y.y....yyyyy.....y.y",".yyyyy....ydy.....yyyyy","yyYcYyy....d.....yyYcYyy","yYcccYy....d.....yYcccYy","yyYcYyy....d.....yyYcYyy",".yyyyy.....d......yyyyy","..ydy......d.......ydy",".....d.....d.....dd","......ddl..d...dd","........l..m..l",".....ssllssllsslls","...lssmlssmlssmlssml",".mllsmllsmllsmllsmllsm",".ssllssllssllssllsslls","mmsslmsslmsslmsslmsslms","llmsllmsllmsllmsllmsllm","lssllssllssllssllssllss",".smlssmlssmlssmlssmlss","....smmmsmmmsmmmsmm"]
    },
    spring: { bot: "Eschscholzia californica", common: "California poppy",
      young: ["","","","","","","","","","","............o","...........oOo","...........oOo",".......b....n",".......bB...n....b","...b...bb...n...B....b","....bB..b...n...bb.Bb","....bb.BBB..n..bBB.bb","......b.bb..n.B.B.b","......bbb.b.n.bbbbb",".........bb.nb.b","......B...bbnbb...B","....bbbb.B.bbb.B.bbbb","........bbbbbbbbb"],
      grown: ["...ooo.ooo","..oOOOoOOOo",".oOOOOoOOOOo",".oOOookkooOo",".ooOOkkkOOoo...ooo.ooo",".oOOOoOoOOOo..oOOOoOOOo",".oOOOoOoOOOo..oOOokOOOo","..oOOOoOOOo...ooOOkOOoo","...ooooooo....oOOoOoOOo","......n........oOOoOOo","......n.........ooooo","..o...n...........n",".oOo..n..b........n",".oOo...n.B....b...n","..n....nbb....B...n","b.B....n..b...bb..n..B.b",".bbn...n..B..b....n..bb","...bBB.n.bb..B....BBb","....bB..n.b..bb..nBb","...bbbbBB.B..b.BBbbbb","...B...bBbb.Bb.Bb...B",".bbb..Bbbnnbbb.bbB..bbb","....bbbb.bbbbbb.bbbb","........bbbbbbbb"]
    },
    summer: { bot: "Eriogonum fasciculatum", common: "California buckwheat",
      young: ["","","","","","","","","...........pppp","..........paapap",".........qaaaaapq",".........qapaaaaq",".........qaaaapaq","..........qaaaaqq","...........qqqqG",".....G...G..gg.h...G",".....hgg.h.gg.G..ggh","......Gh.gG.gGgg.hG","......g.G.gggh..G.g","....G..GggG.G..Gg.G.G","....h.gh.gh.ggghg.g.h",".....GG.GGgGg.GG.GGG",".....ghgghggggghgghg",".......G..GgggG..G"],
      grown: ["..........pppp",".........paapap","........qaaaaapq","........qapaaaaq","..pppp..qaaaapaq..pppp",".paapap..qaaaaqq.paapap","qaaaaapq..qqqq..qaaaaapq","qapaaaaq....g...qapaaaaq","qaaaapaq....g...qaaaapaq",".qaaaaqq....g....qaaaaqq","..qqqq......gG....qqqq","...gG......ggh......G","....h.g.G...G...G.g.h","..pppGG.h.g.gGg.h.GpppG",".paapqh.gG.ggh.Gg.qpaap","qaaaaqgG.G..G..G.Gqaaaaq","qpaapqgh.h.ggg.g.hqpaapq","GqqqqGG.G.G.gGG.G..qqqqg","h.ghggh.hgggghgghg.hggg",".G.gGg.G.G..GG.G..GggG.G",".h.gh.gh.hggggghgghg.g.h","..GG.GG.GGGgGGGGgGG.GGG","..gh.gh.ghggggghgghgghg","....G..G..GgGgG..G..G"]
    },
    fall: { bot: "Epilobium canum", common: "California fuchsia",
      young: ["","","","","","","","","","............R","...........RRr","............Rr","............Rr",".........uU.x.Uu","......u...uUvUu...u","......Uu...uvu...uU",".....uUu....v....uUu",".......uv...v...vu","........uv..v..vu",".........UUUvUUU","........uuuuvuuuu",".......UUUUUvUUUUU","......uuuuuuvuuuuuu","............v"],
      grown: ["...........RR.R","............RRR","............RRr","R.R.........RRr......R.R","RRRR........Rr......RRRR",".rRRRR.....RRr....RRRRr","..rrRRRR.u.RRr.uRRRRrr",".....rrx.u..x..uxrr",".......vuUU.v.UUu",".......vuUuUvUuUu",".....uUUv..uvu..vUUu","......uuv...v...vuu","........v...v...v","........v.u.v.u.v","R.R......vUuvuUv.....R.R","RRRR.....vuuvuuv....RRRR",".rRRRR...Uu.vUu...RRRRr","..rrRRRR.Uu.vUu.RRRRrr","...uUrrxv.vvvvvvxrruUu","...UuvUU.UUUvUUU.UUvuU","..uu.UuuvuuuvuuuvuuU.uu","....uuv....vvv....vuu","........UUUUvUUUU",".......uuuuuvuuuuu"]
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
    plant.innerHTML = SPROUT + draw(season.young) + draw(season.grown);
    var frames = plant.children;
    frames[0].classList.add("ph-moment-frame");
    frames[1].classList.add("ph-moment-frame");
    frames[2].classList.add("ph-moment-frame");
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
      frame(2);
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
    at(420, "sprout", function () { frame(0); });
    at(1100, "young", function () { frame(1); });
    at(1850, "grown", function () { frame(2); ready = true; plant.classList.add("is-ready"); });
    at(2200, "label", function () { label.classList.add("is-on"); });
    if (reducedMq) {
      var change = function () { if (reducedMq.matches) still(); };
      if (reducedMq.addEventListener) reducedMq.addEventListener("change", change);
    }
  };
})();
