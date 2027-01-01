(function () {
  "use strict";
  var nav = document.querySelector(".site-nav");
  if (!nav) return;
  var toggle = nav.querySelector(".site-nav-toggle");
  var list = nav.querySelector(".site-nav-list");
  if (!toggle || !list) return;
  var mobile = window.matchMedia("(max-width: 699px)");

  function setOpen(open, returnFocus) {
    list.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open && returnFocus) toggle.focus();
  }
  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true", false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false, true);
    }
  });
  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target)) setOpen(false, false);
  });
  nav.addEventListener("focusout", function (e) {
    if (e.relatedTarget && !nav.contains(e.relatedTarget)) setOpen(false, false);
  });
  list.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false, false);
  });
  function reset() { setOpen(false, false); }
  if (mobile.addEventListener) mobile.addEventListener("change", reset);
  else mobile.addListener(reset);
  window.addEventListener("pageshow", reset);
})();
