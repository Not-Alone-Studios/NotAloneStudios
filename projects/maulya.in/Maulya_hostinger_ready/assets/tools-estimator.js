// maulya.in, Tools (MLP/ARK-1929): /tools/, the property value estimator's moves. The sums are tools-core.js's (loaded first); this file only
// keeps what is typed in the page's memory and shows it. Nothing typed is sent, kept or put in the address: no network call, no storage.
// A figure typed stays exactly as typed, in the unit it was typed in; the other box shows it converted (Shrinivas's ruling: 40 ft stays 40 ft).
(function () {
  "use strict";
  var T = window.MaulyaTools, root = document.querySelector("[data-estimator]");
  if (!T || !root) return;
  var $ = function (sel, r) { return (r || root).querySelector(sel); };
  var $$ = function (sel, r) { return Array.prototype.slice.call((r || root).querySelectorAll(sel)); };
  var floorsEl = $("[data-floors]"), amenEl = $("[data-amenities]");
  var floorTpl = document.querySelector("[data-floor-tpl]"), amenTpl = document.querySelector("[data-amenity-tpl]");
  var thisYear = new Date().getFullYear();
  var s = T.emptyState();

  function set(el, text) { if (el && el.textContent !== text) el.textContent = text; }
  // an input shows what its state says, unless the person is typing in it right now
  function setVal(el, v) { if (el && el.value !== v && document.activeElement !== el) el.value = v; }
  function sync(box, tpl, n, fn) {
    while (box.children.length < n) box.appendChild(tpl.content.firstElementChild.cloneNode(true));
    while (box.children.length > n) box.removeChild(box.lastElementChild);
    for (var i = 0; i < n; i++) fn(box.children[i], i);
  }
  function field(card, f) { return $('[data-f="' + f + '"]', card); }
  function label(card, which, i, id, text) {
    var l = $('[data-label="' + which + '"]', card);
    l.setAttribute("for", id); set(l, text);
  }

  function floorCard(card, f, i) {
    var a = field(card, "area-main"), b = field(card, "area-partner"), r = field(card, "rate");
    a.id = "fa" + i; b.id = "fb" + i; r.id = "fr" + i;
    label(card, "a", i, a.id, f.labelA); label(card, "b", i, b.id, f.labelB); label(card, "r", i, r.id, f.labelR);
    set($("[data-name]", card), f.name);
    $("[data-remove]", card).setAttribute("aria-label", f.removeLabel);
    setVal(a, f.areaMain); setVal(b, f.areaPartner); setVal(r, f.rate);
    set($("[data-cost]", card), f.costText);
  }
  function amenityRow(row, x, i) {
    var n = field(row, "amen-name"), v = field(row, "amen-value");
    n.id = "an" + i; v.id = "av" + i;
    label(row, "n", i, n.id, x.labelN); label(row, "v", i, v.id, "Value (\u20B9)");
    $("[data-remove]", row).setAttribute("aria-label", x.removeLabel);
    setVal(n, x.name); setVal(v, x.value);
  }

  function lines(box, rows) {
    while (box.children.length > rows.length) box.removeChild(box.lastElementChild);
    rows.forEach(function (r, i) {
      var row = box.children[i];
      if (!row) {
        row = document.createElement("div"); row.className = "tl-how-row";
        var left = document.createElement("div"), k = document.createElement("div"), h = document.createElement("div"), amount = document.createElement("div");
        k.className = "tl-how-k"; h.className = "tl-how-h"; amount.className = "tl-how-v";
        left.appendChild(k); left.appendChild(h); row.appendChild(left); row.appendChild(amount); box.appendChild(row);
      }
      set(row.firstChild.firstChild, r.label); set(row.firstChild.lastChild, r.how); set(row.lastChild, r.amount);
    });
  }

  var announceTimer = null;
  function announce(v, now) {
    clearTimeout(announceTimer);
    var go = function () { set($("[data-status]"), s.calculated ? "Value of the property " + v.totalText + (v.aboutText ? ". " + v.aboutText : "") : ""); };
    if (now) go(); else announceTimer = setTimeout(go, 700);
  }

  function render(now) {
    var v = T.estimate(s, thisYear);
    $$("[data-unit]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-unit") === s.unit)); });
    $$("[data-unit-label]").forEach(function (e) { set(e, v.unitLabel); });
    $$("[data-partner-label]").forEach(function (e) { set(e, v.partnerLabel); });
    setVal($('[data-f="land-main"]'), v.landMain); setVal($('[data-f="land-partner"]'), v.landPartner); setVal($('[data-f="land-rate"]'), v.landRate);
    set($("[data-land-value]"), v.landValueText);
    $("[data-bunit-box]").hidden = !v.landOnly;
    $$("button[data-bunit]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-bunit") === v.bUnit)); });
    sync(floorsEl, floorTpl, v.floors.length, function (card, i) { floorCard(card, v.floors[i], i); });
    setVal($('[data-f="year"]'), s.year);
    set($("[data-age]"), v.ageText);
    set($("[data-b-area]"), v.bAreaText); set($("[data-b-cost]"), v.bCostText);
    sync(amenEl, amenTpl, v.amenities.length, function (row, i) { amenityRow(row, v.amenities[i], i); });
    set($("[data-amen]"), v.amenText);
    $("[data-empty]").hidden = s.calculated; $("[data-result]").hidden = !s.calculated;
    if (s.calculated) {
      set($("[data-total]"), v.totalText); set($("[data-about]"), v.aboutText); set($("[data-words]"), v.wordsText);
      lines($("[data-lines]"), v.lines);
    }
    announce(v, now);
  }

  // --- what is typed goes into the state, in the unit it was typed in ---
  function place(el) { var c = el.closest("[data-floor], [data-amenity]"); return c ? Array.prototype.indexOf.call(c.parentNode.children, c) : -1; }
  function take(el) {
    var f = el.getAttribute("data-f"), v = T.estimate(s, thisYear), val = el.value, i = place(el);
    if (f === "land-main") s.land = { v: val, u: s.unit };
    else if (f === "land-partner") s.land = { v: val, u: v.partner };
    else if (f === "land-rate") s.rate = { v: val, u: s.unit };
    else if (f === "year") s.year = val;
    else if (f === "area-main" && s.floors[i]) s.floors[i].area = { v: val, u: v.bUnit };
    else if (f === "area-partner" && s.floors[i]) s.floors[i].area = { v: val, u: v.bPartner };
    else if (f === "rate" && s.floors[i]) s.floors[i].rate = { v: val, u: v.bUnit };
    else if (f === "amen-name" && s.amenities[i]) s.amenities[i].name = val;
    else if (f === "amen-value" && s.amenities[i]) s.amenities[i].value = val;
    else return false;
    return true;
  }
  var form = $(".tl-form");
  form.addEventListener("input", function (e) { if (e.target.getAttribute && e.target.getAttribute("data-f") && take(e.target)) render(false); });
  form.addEventListener("change", function (e) { if (e.target.getAttribute && e.target.getAttribute("data-f") && take(e.target)) render(false); });

  form.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !form.contains(b)) return;
    var v = T.estimate(s, thisYear), i;
    if (b.hasAttribute("data-unit")) { s.unit = b.getAttribute("data-unit"); render(false); }
    else if (b.hasAttribute("data-bunit")) { s.bUnit = b.getAttribute("data-bunit"); render(false); }
    else if (b.hasAttribute("data-add-floor")) {
      s.floors.push({ area: { v: "", u: v.bUnit }, rate: { v: "", u: v.bUnit } }); render(false);
      field(floorsEl.lastElementChild, "area-main").focus();
    } else if (b.hasAttribute("data-add-amenity")) {
      s.amenities.push({ name: "", value: "" }); render(false);
      field(amenEl.lastElementChild, "amen-name").focus();
    } else if (b.hasAttribute("data-remove")) {
      var card = b.closest("[data-floor], [data-amenity]"), isFloor = card.hasAttribute("data-floor");
      i = Array.prototype.indexOf.call(card.parentNode.children, card);
      (isFloor ? s.floors : s.amenities).splice(i, 1); render(false);
      // the card that took its place has the next Remove button; with none left, the "add" button is the next stop
      var box = isFloor ? floorsEl : amenEl, next = box.children[i] || box.children[i - 1];
      (next ? $("[data-remove]", next) : $(isFloor ? "[data-add-floor]" : "[data-add-amenity]")).focus();
    } else if (b.hasAttribute("data-clear")) {
      s = T.emptyState(); render(true); field(root, "land-main").focus();
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    s.calculated = true; render(true);
    // on a phone the value sits below the form: bring it into view when it is not
    var a = $(".tl-aside"), r = a.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.85 || r.bottom < 0) {
      var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      a.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    }
  });

  render(true);
})();
