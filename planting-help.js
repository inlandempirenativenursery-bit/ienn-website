/* Planting Help intake (preview). Static page; posts to Lobo's Apps Script endpoint when configured. */
(function () {
  "use strict";

  /* ======================================================================
     COPY: the main place customer-facing text lives.
     Source: Yuki's copy draft v2, pasted exactly as written:
       /workspace/yuki/2026-12-31-planting-help/copy.md
     page.headline, page.subhead and page.cta are final: Yuki's option 3, picked by Eric Dec 31 at 11:02 AM PT.
     photo_hint_multi is stored but intentionally unused (the form takes one photo).
     nav.planting_help / footer.planting_help are intentionally NOT rendered:
     this page stays unlinked until Eric says yes.
     thanks.* is the automatic thank-you message (sent by Lobo's endpoint, not
     shown on this page); kept here so the key set stays 1:1.
     ====================================================================== */
  var COPY = {
    "nav.planting_help": "Planting Help",   // not rendered (unlinked)
    "footer.planting_help": "Planting Help",   // not rendered (unlinked)
    "page.eyebrow": "PLANTING HELP",
    "page.headline": "Reimagine your garden with California natives.",   // final: option 3, picked by Eric
    "page.headline.status": "final",   // internal note, not rendered
    "page.subhead": "Tell us about your spot, and we'll suggest plants that fit.",
    "page.how.eyebrow": "HOW IT WORKS",
    "page.how.1.title": "Share your spot",
    "page.how.1.body": "Drop a pin. A photo helps, if you have one.",
    "page.how.2.title": "We design",
    "page.how.2.body": "Native plants chosen to fit your spot.",
    "page.how.3.title": "Plant it yourself",
    "page.how.3.body": "Your concept comes with a simple planting guide.",
    "page.privacy": "We only use your address to design your spot.",
    "page.cta": "Begin",
    "form.progress": "Step {n} of 4",
    "form.back": "Back",
    "form.next": "Next",
    "form.submit": "Request",
    "form.optional": "Optional",
    "form.privacy": "We only use your address to design your spot.",
    "step1.title": "Where's the spot?",
    "step1.use_location": "Use my location",
    "step1.or": "or",
    "step1.address.label": "Address or cross streets",
    "step1.address.placeholder": "Address or cross streets",
    "step1.cross_streets_hint": "Cross streets work too",
    "step1.pin_hint": "Drag the pin to your spot",
    "step1.location_denied": "No problem. Type an address or cross streets instead.",
    "step1.error.missing": "Add a pin, an address, or cross streets so we can find the spot.",
    "step2.title": "Which part of the yard?",
    "step2.front": "Front",
    "step2.back": "Back",
    "step2.side": "Side",
    "step2.error.missing": "Choose front, back, or side.",
    "step3.title": "Anything else that helps?",
    "step3.photo.label": "A photo of the spot",
    "step3.photo.button": "Add a photo",
    "step3.photo.hint": "A photo helps, if you have one.",
    "photo_hint_multi": "Up to three photos help, if you have them.",   // UNUSED alternate; use only if Eric wants multi-photo
    "step3.water.label": "Water nearby",
    "step3.water.hose": "Hose",
    "step3.water.drip": "Drip",
    "step3.water.none": "None",
    "step3.water.unsure": "Not sure",
    "step3.budget.label": "Budget for plants",
    "step3.budget.under": "Under $500",
    "step3.budget.mid": "$500–1,500",
    "step3.budget.over": "$1,500+",
    "step3.notes.label": "Something you love, or anything that must stay or go",
    "step3.notes.placeholder": "A plant or color you love, a tree to keep, a patch to replace",
    "step3.share_photos": "OK to share photos of my yard (no address)",
    "step4.title": "Where should we send it?",
    "step4.name.label": "Your name",
    "step4.name.optional": "Optional",
    "step4.name.placeholder": "First name is fine",
    "step4.name.helper": "So we know who we're writing back to.",
    "step4.email.label": "Email",
    "step4.or": "or",
    "step4.phone.label": "Phone",
    "step4.hint": "Email or phone is enough.",
    "step4.error.missing": "Add an email or a phone number so we can send it.",
    "step4.error.email": "That email doesn't look quite right.",
    "step4.error.phone": "That phone number doesn't look quite right.",
    "form.error.send": "That didn't go through. Please try once more.",
    // Server error codes from the intake endpoint, mapped to gentle messages. Input is always kept.
    "form.error.missing_location": "Add a pin, an address, or cross streets so we can find the spot.",
    "form.error.missing_area": "Choose front, back, or side.",
    "form.error.invalid_area": "Choose front, back, or side.",
    "form.error.missing_contact": "Add an email or a phone number so we can send it.",
    "form.error.invalid_email": "That email doesn't look quite right.",
    "form.error.invalid_phone": "That phone number doesn't look quite right.",
    "form.error.invalid_photo": "We couldn't use that photo. Please try a different one, or remove it.",
    "form.error.photo_too_large": "That photo is too large. Please try a smaller one, or remove it.",
    "form.error.rate_limited": "That's a lot of requests in a short time. Please wait a little while and try again.",
    "form.error.busy": "We're a little busy right now. Please try again in a moment.",
    "form.error.server": "That didn't go through. Please try once more.",
    "confirm.reference": "Reference:",
    "form.honeypot": "",   // hidden field, no visible label, no captcha
    "confirm.a.title": "Thank you.",
    "confirm.a.body": "We'll get back to you within 3 business days.",
    "confirm.b.title": "Got it.",
    "confirm.b.body": "Your spot is with us, and we'll get back to you within 3 business days.",
    "waitlist.screen.title": "Thank you.",
    "waitlist.screen.body": "Our first round of Planting Help is full. You're on the list, and we'll reach out when the next opening comes up.",
    "scope.fineprint": "Planting Help is for home gardens. We suggest plants only, not grading, drainage, irrigation or construction. Site details are approximate. Call 811 before you dig.",
    "thanks.a.email_subject": "Thank you from Inland Empire Native Nursery",
    "thanks.a.body": "Thank you for sharing your spot. We'll get back to you within 3 business days. Winter is a good time to plant California natives, while the days are cool and the rains come.",
    "thanks.b.email_subject": "We have your planting request",
    "thanks.b.body": "Thank you. We have your request and will get back to you within 3 business days. These cool, rainy months are a good time to plant natives in the Inland Empire.",
  };
  // Which confirmation option the page shows: "a" (Yuki's recommended option) or "b".
  var CONFIRM_OPTION = "a";
  window.IENN_PLANTING_HELP_COPY = COPY;

  /* ===== Map + geocoder settings (see NOTES.md for terms) ===== */
  var TILE_URL = "https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}";
  var TILE_ATTR = 'Imagery: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map" target="_blank" rel="noopener">USGS The National Map</a>, USDA NAIP';
  var TILE_MAX_NATIVE_ZOOM = 16;   // USGS Imagery Only tops out at level 16; Leaflet upscales beyond that
  var PHOTON_URL = "https://photon.komoot.io/api/";
  var CENSUS_URL = "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress";
  var IE_CENTER = [34.06, -117.35];  // Inland Empire bias (between Riverside and San Bernardino)
  var IE_BBOX = "-117.95,33.40,-116.00,34.60"; // minLon,minLat,maxLon,maxLat: western Riverside + San Bernardino counties
  var PHOTO_MAX_PX = 1600;
  var PHOTO_QUALITY = 0.82;

  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  // Fill copy
  each(document.querySelectorAll("[data-copy]"), function (el) {
    var k = el.getAttribute("data-copy");
    if (COPY[k] != null) el.textContent = COPY[k];
    if (!String(COPY[k] || "").trim() && !el.matches("input, textarea")) el.hidden = true;
  });
  $("ph-address").placeholder = COPY["step1.address.placeholder"];
  $("ph-notes").placeholder = COPY["step3.notes.placeholder"];
  $("ph-name").placeholder = COPY["step4.name.placeholder"];
  document.querySelector("#ph-confirm-title").setAttribute("data-copy", "confirm." + CONFIRM_OPTION + ".title");
  document.querySelector("#ph-confirm p").setAttribute("data-copy", "confirm." + CONFIRM_OPTION + ".body");
  $("ph-confirm-title").textContent = COPY["confirm." + CONFIRM_OPTION + ".title"];
  document.querySelector("#ph-confirm p").textContent = COPY["confirm." + CONFIRM_OPTION + ".body"];
  // Hide the How it works block when all of its copy is empty.
  var howEmpty = ["page.how.eyebrow", "page.how.1.title", "page.how.1.body", "page.how.2.title", "page.how.2.body", "page.how.3.title", "page.how.3.body"].every(function (k) { return !COPY[k]; });
  if (howEmpty) { document.querySelector(".ph-how").hidden = true; document.querySelector(".ph-how-eyebrow").hidden = true; }

  // ?src= capture, kept for the whole flow (sessionStorage so a reload keeps it)
  var src = "";
  try {
    var q = new URLSearchParams(location.search).get("src");
    if (q != null && String(q).trim()) {
      src = String(q).trim().slice(0, 80);
      try { sessionStorage.setItem("ienn-planting-help-src", src); } catch (e1) {}
    } else {
      try { src = sessionStorage.getItem("ienn-planting-help-src") || ""; } catch (e2) {}
    }
  } catch (e3) {}

  var state = {
    lat: null, lng: null, pinSource: "none",
    addressText: "", crossStreets: "", pickedSuggestion: false,
    yardPart: "", water: "", budget: "",
    photo: null
  };

  var intro = $("ph-intro"), form = $("ph-form"), confirmBox = $("ph-confirm");
  var step = 0; // 0 = intro, 1..4 = screens
  var steps = document.querySelectorAll(".ph-step");
  var backBtn = $("ph-back"), nextBtn = $("ph-next"), progress = $("ph-progress"), dots = $("ph-dots").children;

  function showStep(n, focus) {
    step = n;
    intro.hidden = n !== 0;
    form.hidden = !(n >= 1 && n <= 4);
    confirmBox.hidden = n !== 5;
    each(steps, function (s) { s.hidden = Number(s.getAttribute("data-step")) !== n; });
    if (n >= 1 && n <= 4) {
      progress.textContent = COPY["form.progress"].replace("{n}", String(n));
      backBtn.hidden = false; // back from step 1 returns to the intro
      nextBtn.textContent = n === 4 ? COPY["form.submit"] : COPY["form.next"];
      for (var i = 0; i < dots.length; i++) dots[i].className = i < n ? "on" : "";
      if (n === 1 && map) setTimeout(function () { map.invalidateSize(); }, 50);
    }
    if (n === 5) { confirmBox.querySelector("h2").focus({ preventScroll: true }); }
    else if (focus && n >= 1) { var h = document.querySelector('.ph-step[data-step="' + n + '"] h2'); if (h) h.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  $("ph-start").addEventListener("click", function () { showStep(1, true); });

  /* ===== Map ===== */
  var map = null, marker = null;
  function pinIcon() {
    return L.divIcon({
      className: "ph-pin",
      html: '<svg width="36" height="48" viewBox="0 0 36 48" aria-hidden="true"><path d="M18 47C18 47 34 28.5 34 17.5A16 16 0 1 0 2 17.5C2 28.5 18 47 18 47Z" fill="#3F5143" stroke="#FAF7F0" stroke-width="2.5"/><circle cx="18" cy="17.5" r="6" fill="#A99BB8"/></svg>',
      iconSize: [36, 48], iconAnchor: [18, 47]
    });
  }
  function ensureMap(lat, lng, zoom) {
    $("ph-map-wrap").hidden = false;
    if (!map) {
      map = L.map("ph-map", { zoomControl: true, attributionControl: true }).setView([lat, lng], zoom);
      L.tileLayer(TILE_URL, { maxNativeZoom: TILE_MAX_NATIVE_ZOOM, maxZoom: 19, attribution: TILE_ATTR }).addTo(map);
    } else {
      map.invalidateSize();
      map.setView([lat, lng], zoom);
    }
    if (!marker) {
      marker = L.marker([lat, lng], { draggable: true, icon: pinIcon(), keyboard: true, title: COPY["step1.pin_hint"], alt: "Your spot" }).addTo(map);
      marker.on("dragend", function () {
        var p = marker.getLatLng();
        state.lat = round6(p.lat); state.lng = round6(p.lng);
        state.pinSource = "drag";
      });
    } else {
      marker.setLatLng([lat, lng]);
    }
  }
  function round6(x) { return Math.round(x * 1e6) / 1e6; }
  function setPin(lat, lng, source, zoom) {
    state.lat = round6(lat); state.lng = round6(lng); state.pinSource = source;
    ensureMap(lat, lng, zoom || 18);
    hideErr("ph-err1");
  }

  /* ===== Use my location ===== */
  $("ph-locate").addEventListener("click", function () {
    var st = $("ph-locate-status");
    if (!navigator.geolocation) { st.textContent = COPY["step1.location_denied"]; return; }
    st.textContent = "";
    $("ph-locate").disabled = true;
    navigator.geolocation.getCurrentPosition(function (pos) {
      $("ph-locate").disabled = false;
      setPin(pos.coords.latitude, pos.coords.longitude, "gps", 18);
    }, function () {
      $("ph-locate").disabled = false;
      st.textContent = COPY["step1.location_denied"];
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });

  /* ===== Address autocomplete (Photon) ===== */
  var addr = $("ph-address"), list = $("ph-suggest");
  var acTimer = null, acSeq = 0, acItems = [], acActive = -1;
  function closeList() { list.hidden = true; list.innerHTML = ""; addr.setAttribute("aria-expanded", "false"); acItems = []; acActive = -1; }
  function labelFor(f) {
    if (f.label) return f.label;
    var p = f.properties || {};
    var line1 = p.housenumber ? (p.housenumber + " " + (p.street || p.name || "")) : (p.name || p.street || "");
    var parts = [line1];
    if (p.street && p.name && p.name !== p.street && !p.housenumber) parts.push(p.street);
    if (p.city || p.district) parts.push(p.city || p.district);
    if (p.state) parts.push(p.state === "California" ? "CA" : p.state);
    if (p.postcode) parts[parts.length - 1] = parts[parts.length - 1] + " " + p.postcode;
    var seen = {};
    return parts.filter(function (x) { x = String(x || "").trim(); if (!x || seen[x]) return false; seen[x] = 1; return true; }).join(", ");
  }
  function renderList(features) {
    list.innerHTML = "";
    acItems = features;
    features.forEach(function (f, i) {
      var li = document.createElement("li");
      li.setAttribute("role", "option");
      li.id = "ph-opt-" + i;
      li.textContent = labelFor(f);
      li.addEventListener("mousedown", function (e) { e.preventDefault(); });
      li.addEventListener("click", function () { pick(i); });
      list.appendChild(li);
    });
    list.hidden = features.length === 0;
    addr.setAttribute("aria-expanded", features.length ? "true" : "false");
  }
  function pick(i) {
    var f = acItems[i];
    if (!f) return;
    var c = f.geometry.coordinates; // [lon, lat]
    addr.value = labelFor(f);
    state.addressText = addr.value;
    state.pickedSuggestion = true;
    state.crossStreets = "";
    closeList();
    var isArea = f.properties && (f.properties.type === "city" || f.properties.type === "district" || f.properties.type === "county");
    setPin(c[1], c[0], "search", isArea ? 14 : 18);
  }
  function photonSearch(q) {
    var params = new URLSearchParams({ q: q, limit: "6", lang: "en", lat: String(IE_CENTER[0]), lon: String(IE_CENTER[1]), bbox: IE_BBOX });
    return fetch(PHOTON_URL + "?" + params.toString())
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        var feats = (d.features || []).filter(function (f) { return f.geometry && f.geometry.coordinates; });
        feats.sort(function (a, b) {
          var ca = (a.properties.state === "California") ? 0 : 1, cb = (b.properties.state === "California") ? 0 : 1;
          return ca - cb;
        });
        return feats.slice(0, 5);
      });
  }
  /* Fallback geocoder: US Census Bureau (public domain, JSONP so no CORS needed, understands intersections).
     Used when Photon is unavailable. Photon returns 403 to browser requests whose Referer is a *.netlify.app
     preview host, so on draft previews the Census fallback answers instead. Not search-as-you-type on its own. */
  var censusSeq = 0;
  function censusSearch(q) {
    return new Promise(function (resolve) {
      var cb = "__iennCensus" + (++censusSeq);
      var script = document.createElement("script");
      var done = false;
      function finish(v) { if (done) return; done = true; try { delete window[cb]; } catch (e) { window[cb] = undefined; } if (script.parentNode) script.parentNode.removeChild(script); resolve(v); }
      window[cb] = function (d) {
        var ms = (d && d.result && d.result.addressMatches) || [];
        finish(ms.filter(function (m) { return m.coordinates; }).slice(0, 5).map(function (m) {
          return { label: m.matchedAddress, geometry: { coordinates: [m.coordinates.x, m.coordinates.y] }, properties: { type: "census" } };
        }));
      };
      script.onerror = function () { finish([]); };
      var query = q;
      if (!/(ca|california)/i.test(query)) query += ", Inland Empire, CA";
      script.src = CENSUS_URL + "?" + new URLSearchParams({ address: query, benchmark: "Public_AR_Current", format: "jsonp", callback: cb }).toString();
      setTimeout(function () { finish([]); }, 8000);
      document.head.appendChild(script);
    });
  }
  // Photon's demo server answers 403 to browser requests whose Referer is a *.netlify.app host (draft previews),
  // so on those hosts go straight to the Census fallback and avoid a failed request.
  var PHOTON_BLOCKED_HERE = /(^|\.)netlify\.app$/i.test(location.hostname);
  function search(q) {
    var seq = ++acSeq;
    (PHOTON_BLOCKED_HERE ? censusSearch(q) : photonSearch(q))
      .catch(function () { return censusSearch(q); })
      .then(function (feats) {
        if (seq !== acSeq) return;
        if (!feats.length) return censusSearch(q).then(function (f2) { if (seq === acSeq) renderList(f2); });
        renderList(feats);
      });
  }
  addr.addEventListener("input", function () {
    state.pickedSuggestion = false;
    state.addressText = addr.value.trim();
    clearTimeout(acTimer);
    var q = addr.value.trim();
    if (q.length < 3) { closeList(); return; }
    acTimer = setTimeout(function () { search(q); }, 350);
  });
  addr.addEventListener("keydown", function (e) {
    if (list.hidden) { if (e.key === "Enter") e.preventDefault(); return; }
    var opts = list.children;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      acActive = e.key === "ArrowDown" ? Math.min(acActive + 1, opts.length - 1) : Math.max(acActive - 1, 0);
      each(opts, function (o, i) { o.setAttribute("aria-selected", i === acActive ? "true" : "false"); });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (acItems.length) pick(acActive >= 0 ? acActive : 0);
    } else if (e.key === "Escape") { closeList(); }
  });
  addr.addEventListener("blur", function () { setTimeout(closeList, 150); });

  /* ===== Choices ===== */
  function bindChoices(attr, key) {
    var btns = document.querySelectorAll(".ph-choice[" + attr + "]");
    each(btns, function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute(attr);
        state[key] = state[key] === v ? "" : v; // tap again to clear (optional fields)
        each(btns, function (o) { o.setAttribute("aria-pressed", o.getAttribute(attr) === state[key] ? "true" : "false"); });
        if (key === "yardPart") hideErr("ph-err2");
      });
    });
  }
  bindChoices("data-yard", "yardPart");
  bindChoices("data-water", "water");
  bindChoices("data-budget", "budget");

  /* ===== Photo: resize client-side to <= 1600px JPEG ===== */
  var photoInput = $("ph-photo");
  photoInput.addEventListener("change", function () {
    var file = photoInput.files && photoInput.files[0];
    if (!file) return;
    var st = $("ph-photo-status");
    st.textContent = "";
    if (!/^image\//.test(file.type || "")) { st.textContent = "Please choose a photo."; photoInput.value = ""; return; }
    resizeImage(file).then(function (out) {
      state.photo = out;
      $("ph-photo-img").src = "data:image/jpeg;base64," + out.dataBase64;
      $("ph-photo-preview").hidden = false;
    }).catch(function () {
      st.textContent = "We couldn't read that photo. You can try another, or skip this.";
      state.photo = null;
    });
  });
  $("ph-photo-remove").addEventListener("click", function () {
    state.photo = null; photoInput.value = ""; $("ph-photo-preview").hidden = true; $("ph-photo-img").removeAttribute("src");
  });
  function resizeImage(file) {
    return loadBitmap(file).then(function (img) {
      var w = img.width, h = img.height;
      var scale = Math.min(1, PHOTO_MAX_PX / Math.max(w, h));
      var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
      var canvas = document.createElement("canvas");
      canvas.width = cw; canvas.height = ch;
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, 0, 0, cw, ch);
      if (img.close) img.close();
      var dataUrl = canvas.toDataURL("image/jpeg", PHOTO_QUALITY);
      var base = (file.name || "photo").replace(/\.[^.]+$/, "");
      return { name: base + ".jpg", type: "image/jpeg", dataBase64: dataUrl.split(",")[1], width: cw, height: ch };
    });
  }
  function loadBitmap(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: "from-image" }).catch(function () { return loadImgEl(file); });
    }
    return loadImgEl(file);
  }
  function loadImgEl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var im = new Image();
        im.onload = function () { resolve(im); };
        im.onerror = reject;
        im.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* ===== Validation + navigation ===== */
  function showErr(id, msg) { var e = $(id); e.textContent = msg; e.hidden = false; }
  function hideErr(id) { var e = $(id); e.hidden = true; e.textContent = ""; }
  function typedAddress() { return addr.value.trim(); }
  function validateStep(n) {
    if (n === 1) {
      if (state.lat == null && !typedAddress()) { showErr("ph-err1", COPY["step1.error.missing"]); addr.focus(); return false; }
      hideErr("ph-err1"); return true;
    }
    if (n === 2) {
      if (!state.yardPart) { showErr("ph-err2", COPY["step2.error.missing"]); return false; }
      hideErr("ph-err2"); return true;
    }
    if (n === 4) {
      var email = $("ph-email").value.trim(), phone = $("ph-phone").value.trim();
      $("ph-email").removeAttribute("aria-invalid"); $("ph-phone").removeAttribute("aria-invalid");
      if (!email && !phone) { showErr("ph-err4", COPY["step4.error.missing"]); $("ph-email").focus(); return false; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showErr("ph-err4", COPY["step4.error.email"]); $("ph-email").setAttribute("aria-invalid", "true"); $("ph-email").focus(); return false; }
      if (phone && phone.replace(/\D/g, "").length < 10) { showErr("ph-err4", COPY["step4.error.phone"]); $("ph-phone").setAttribute("aria-invalid", "true"); $("ph-phone").focus(); return false; }
      hideErr("ph-err4"); return true;
    }
    return true;
  }

  backBtn.addEventListener("click", function () { if (step > 0) showStep(step - 1, true); });
  nextBtn.addEventListener("click", function () {
    if (!validateStep(step)) return;
    if (step < 4) { showStep(step + 1, true); return; }
    submit();
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  ["ph-email", "ph-phone"].forEach(function (id) {
    $(id).addEventListener("input", function () {
      hideErr("ph-err4");
      $("ph-email").removeAttribute("aria-invalid"); $("ph-phone").removeAttribute("aria-invalid");
    });
  });

  /* ===== Payload + submit ===== */
  // UI choices -> exact strings the endpoint accepts.
  var WATER_VALUES = { hose: "hose", drip: "drip", none: "none", unsure: "not sure" };
  var BUDGET_VALUES = { under500: "<500", "500to1500": "500-1500", over1500: "1500+" };
  var PHOTO_MAX_BYTES = 5 * 1024 * 1024;

  function buildPayload() {
    var typed = typedAddress();
    var hasPin = state.lat != null;
    var addressText = state.pickedSuggestion ? state.addressText : (hasPin ? "" : typed);
    var crossStreets = (!state.pickedSuggestion && typed && (state.pickedSuggestion === false)) ? typed : "";
    if (state.pickedSuggestion) crossStreets = "";
    // If a pin exists and the person also typed free text that wasn't picked, keep that text as crossStreets.
    var photo = state.photo ? { name: state.photo.name, type: state.photo.type, dataBase64: state.photo.dataBase64 } : null;
    return {
      lat: hasPin ? state.lat : null,
      lng: hasPin ? state.lng : null,
      pinSource: hasPin ? state.pinSource : "none",
      addressText: addressText,
      crossStreets: crossStreets,
      yardPart: state.yardPart,
      water: WATER_VALUES[state.water] || "",
      budget: BUDGET_VALUES[state.budget] || "",
      notes: $("ph-notes").value.trim(),
      shareOk: $("ph-share").checked,
      name: $("ph-name").value.trim(),
      email: $("ph-email").value.trim(),
      phone: $("ph-phone").value.trim(),
      src: src,
      hp: $("ph-website").value || "",
      photo: photo,
      userAgent: navigator.userAgent,
      submittedAt: new Date().toISOString()
    };
  }
  window.IENN_PLANTING_HELP_BUILD_PAYLOAD = buildPayload;

  // Single place to change if the endpoint's waitlist field is renamed.
  function isWaitlistReply(res) {
    try {
      var value = res && typeof res === "object" ? res.status : null;
      return typeof value === "string" && value.toLowerCase() === "waitlist";
    } catch (e) { return false; }
  }

  function showConfirm(id, waitlisted) {
    var titleKey = waitlisted ? "waitlist.screen.title" : "confirm." + CONFIRM_OPTION + ".title";
    var bodyKey = waitlisted ? "waitlist.screen.body" : "confirm." + CONFIRM_OPTION + ".body";
    var titleEl = document.querySelector("#ph-confirm-title");
    var bodyEl = document.querySelector("#ph-confirm p");
    titleEl.setAttribute("data-copy", titleKey);
    bodyEl.setAttribute("data-copy", bodyKey);
    titleEl.textContent = COPY[titleKey];
    bodyEl.textContent = COPY[bodyKey];
    var ref = $("ph-confirm-ref");
    if (id) { ref.textContent = COPY["confirm.reference"] + " " + id; ref.hidden = false; }
    else { ref.hidden = true; ref.textContent = ""; }
    showStep(5);
    // The confirmation is already visible. The decoration must never delay or block it.
    try {
      if (typeof window.IENN_PLANTING_HELP_SUBMIT_MOMENT === "function") window.IENN_PLANTING_HELP_SUBMIT_MOMENT();
      else momentPending = true;
    } catch (e) {}
  }
  function handleServerError(code) {
    var key = "form.error." + code;
    var msg = COPY[key] || COPY["form.error.send"];
    if (code === "missing_location") { showStep(1, true); showErr("ph-err1", msg); return; }
    if (code === "missing_area" || code === "invalid_area") { showStep(2, true); showErr("ph-err2", msg); return; }
    if (code === "invalid_photo" || code === "photo_too_large") { showStep(3, true); showErr("ph-err3", msg); return; }
    showErr("ph-err4", msg);
  }

  function submit() {
    var payload = buildPayload();
    var honeypotFilled = !!String(payload.hp || "").trim();
    var endpoint = String(window.IENN_PLANTING_HELP_ENDPOINT || "").trim();
    if (payload.photo && Math.ceil(payload.photo.dataBase64.length * 3 / 4) > PHOTO_MAX_BYTES) {
      if (!honeypotFilled) handleServerError("photo_too_large");
      return;
    }
    if (!endpoint) {
      // Preview mode with no endpoint: nothing leaves the browser.
      console.log("[planting-help] preview mode: endpoint is empty, nothing sent. Payload:", JSON.stringify(payload));
      if (honeypotFilled) { console.log("[planting-help] honeypot filled; submit blocked"); return; }
      showConfirm("");
      return;
    }
    // Same pattern as the order form (shop.js): POST the JSON string with no custom headers, so the browser sends
    // Content-Type: text/plain;charset=UTF-8 and there is no CORS preflight to Apps Script.
    // Apps Script answers with a 302 to script.googleusercontent.com; fetch follows it and reads the JSON.
    nextBtn.disabled = true;
    hideErr("ph-err4");
    fetch(endpoint, { method: "POST", body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (text) {
        nextBtn.disabled = false;
        var res = null;
        try { res = JSON.parse(text); } catch (e) { res = null; }
        console.log("[planting-help] endpoint reply:", text.slice(0, 300));
        if (honeypotFilled) { console.log("[planting-help] honeypot filled; submit blocked"); return; }
        if (res && res.ok === true) { showConfirm(res.id || "", isWaitlistReply(res)); return; }
        handleServerError(res && res.error ? String(res.error) : "server");
      })
      .catch(function () {
        nextBtn.disabled = false;
        if (honeypotFilled) return;
        showErr("ph-err4", COPY["form.error.send"]);
      });
  }

  // Load the small decorative script after the page has loaded, so it does not hold up the first view.
  var momentPending = false;
  function loadMoment() {
    var sc = document.createElement("script");
    sc.src = "planting-help-moment.js?v=ph1231v9";
    sc.async = true;
    sc.onload = function () {
      if (momentPending) {
        momentPending = false;
        try { window.IENN_PLANTING_HELP_SUBMIT_MOMENT(); } catch (e) {}
      }
    };
    sc.onerror = function () { $("ph-moment").hidden = true; };
    document.body.appendChild(sc);
  }
  if (document.readyState === "complete") loadMoment();
  else window.addEventListener("load", loadMoment);

  showStep(0);
})();
