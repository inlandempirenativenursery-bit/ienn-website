/* Folded info rows: one open at a time, smooth open/close (~220ms). Native <details> works without this. */
(function () {
  var rows = Array.prototype.slice.call(document.querySelectorAll("#pickup-info .fold-row"));
  if (!rows.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function bodyOf(d) { return d.querySelector(":scope > .fold-body"); }
  function animate(d, open) {
    var b = bodyOf(d);
    if (!b || reduce || !b.animate) { d.open = open; return; }
    if (open) {
      d.open = true;
      var h = b.scrollHeight;
      b.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 220, easing: "ease-out" });
    } else {
      var h2 = b.scrollHeight;
      var a = b.animate([{ height: h2 + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 200, easing: "ease-in" });
      d.classList.add("is-closing");
      a.onfinish = function () { d.open = false; d.classList.remove("is-closing"); };
    }
  }
  rows.forEach(function (d) {
    var sum = d.querySelector(":scope > summary");
    sum.addEventListener("click", function (e) {
      e.preventDefault();
      if (d.classList.contains("is-closing")) return;
      var willOpen = !d.open;
      if (willOpen) rows.forEach(function (o) { if (o !== d && o.open) animate(o, false); });
      animate(d, willOpen);
    });
  });
})();
