// maulya.in, Tools (MLP/ARK-1929): /tools/, the property value estimator's moves. The sums are tools-core.js's (loaded first); this file only
// keeps what is typed in the page's memory and shows it. Nothing typed is sent, kept or put in the address: no network call.
// A figure typed stays exactly as typed, in the unit it was typed in; the other box shows it converted (Shrinivas's ruling: 40 ft stays 40 ft).
// Shrinivas, Thu 31 Dec 2026, 16:49: Indian commas while typing, an Edit button beside each floor's name, and the value as a PDF: 10 free on a
// phone or computer, then a sign-up; calculating stays free. The PDF is made here, in the browser (tools-summary.js). The one thing kept is the
// number of PDFs taken (localStorage "maulya-tools-pdfs"), and only once one is taken: never a figure, a name or an address.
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

  var FREE = 10, KEEP = "maulya-tools-pdfs", editing = -1, made = null;
  var FIGURES = { "land-main": 1, "land-partner": 1, "land-rate": 1, "area-main": 1, "area-partner": 1, "rate": 1, "amen-value": 1 };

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
    $("[data-edit-name]", card).setAttribute("aria-label", f.editLabel);
    var m = field(card, "floor-name"); m.id = "fm" + i; label(card, "m", i, m.id, "Name of this floor");
    $("[data-name-row]", card).hidden = i === editing; $("[data-name-box]", card).hidden = i !== editing;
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
      lines($("[data-lines]"), v.shownLines);
      count(v);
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
    else if (f === "floor-name") return false; // kept when it is saved
    else if (f === "amen-name" && s.amenities[i]) s.amenities[i].name = val;
    else if (f === "amen-value" && s.amenities[i]) s.amenities[i].value = val;
    else return false;
    return true;
  }
  var form = $(".tl-form");
  function heard(e) {
    var f = e.target.getAttribute && e.target.getAttribute("data-f");
    if (!f) return;
    if (FIGURES[f] && !e.isComposing) T.typeIn(e.target, e.inputType); // the commas
    if (e.type === "change" && FIGURES[f]) e.target.value = e.target.value.replace(/\.$/, "");
    if (take(e.target)) render(false);
  }
  form.addEventListener("input", heard);
  form.addEventListener("change", heard);

  // --- a floor's name: Edit opens a box with the name in it; Save, Enter or leaving the box keeps it; Escape leaves it as it was ---
  function openName(i) {
    editing = i; render(false);
    var m = field(floorsEl.children[i], "floor-name");
    m.value = T.estimate(s, thisYear).floors[i].name; m.focus(); m.select();
  }
  function closeName(keep, back) {
    var i = editing, card = floorsEl.children[i];
    if (i < 0 || !card) return;
    var typed = field(card, "floor-name").value.replace(/\s+/g, " ").trim(), was = s.floors[i].name || "";
    editing = -1;
    if (keep) {
      s.floors[i].name = "";
      // the standard name typed again, or an empty box, is the standard name
      if (typed && typed !== T.estimate(s, thisYear).floors[i].name) s.floors[i].name = typed;
    } else s.floors[i].name = was;
    render(false);
    if (back) $("[data-edit-name]", card).focus();
  }
  form.addEventListener("keydown", function (e) {
    if (!e.target.getAttribute || e.target.getAttribute("data-f") !== "floor-name") return;
    if (e.key === "Enter") { e.preventDefault(); closeName(true, true); }
    else if (e.key === "Escape") { e.preventDefault(); closeName(false, true); }
  });
  form.addEventListener("focusout", function (e) {
    if (!e.target.getAttribute || e.target.getAttribute("data-f") !== "floor-name") return;
    var box = e.target.closest("[data-name-box]");
    if (e.relatedTarget && box.contains(e.relatedTarget)) return; // on to the Save button
    if (editing >= 0) closeName(true, false);
  });

  form.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !form.contains(b)) return;
    var v = T.estimate(s, thisYear), i;
    if (b.hasAttribute("data-unit")) { s.unit = b.getAttribute("data-unit"); render(false); }
    else if (b.hasAttribute("data-bunit")) { s.bUnit = b.getAttribute("data-bunit"); render(false); }
    else if (b.hasAttribute("data-edit-name")) openName(place(b));
    else if (b.hasAttribute("data-save-name")) closeName(true, true);
    else if (b.hasAttribute("data-add-floor")) {
      s.floors.push({ area: { v: "", u: v.bUnit }, rate: { v: "", u: v.bUnit } }); render(false);
      field(floorsEl.lastElementChild, "area-main").focus();
    } else if (b.hasAttribute("data-add-amenity")) {
      s.amenities.push({ name: "", value: "" }); render(false);
      field(amenEl.lastElementChild, "amen-name").focus();
    } else if (b.hasAttribute("data-remove")) {
      var card = b.closest("[data-floor], [data-amenity]"), isFloor = card.hasAttribute("data-floor");
      i = Array.prototype.indexOf.call(card.parentNode.children, card); editing = -1;
      (isFloor ? s.floors : s.amenities).splice(i, 1); render(false);
      // the card that took its place has the next Remove button; with none left, the "add" button is the next stop
      var box = isFloor ? floorsEl : amenEl, next = box.children[i] || box.children[i - 1];
      (next ? $("[data-remove]", next) : $(isFloor ? "[data-add-floor]" : "[data-add-amenity]")).focus();
    } else if (b.hasAttribute("data-clear")) {
      s = T.emptyState(); editing = -1; sumName.value = ""; render(true); field(root, "land-main").focus();
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (editing >= 0) closeName(true, false);
    s.calculated = true; render(true); summaryReady();
    // on a phone the value sits below the form: bring it into view when it is not
    var a = $(".tl-aside"), r = a.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.85 || r.bottom < 0) {
      var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      a.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    }
  });

  // --- the value as a PDF ---
  var sumName = $("[data-sum-name]"), get = $("[data-get]"), more = $("[data-more]"), said = $("[data-get-said]"), button = $("[data-download]");
  function kept() { try { return JSON.parse(localStorage.getItem(KEEP)) || { n: 0 }; } catch (e) { return { n: 0 }; } }
  function left() { return Math.max(0, FREE - (kept().n || 0)); }
  // what is in the summary, as one short mark: the same summary taken again is not a second one
  function markOf() {
    var t = JSON.stringify([s.unit, s.bUnit, s.land, s.rate, s.floors, s.year, s.amenities, sumName.value]), h = 5381, i;
    for (i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function count(v) {
    var n = left(), again = kept().last === markOf();
    get.hidden = !v.rounded || (n === 0 && !again); more.hidden = !v.rounded || !get.hidden;
    set($("[data-left]"), n === FREE ? FREE + " free downloads, counted only on this phone or computer." : n + (n === 1 ? " free download" : " free downloads") + " left on this phone or computer.");
    if (made !== markOf()) set(said, "");
  }
  // the two files that draw the PDF come only when a value is worked out
  var ready = null;
  function summaryReady() {
    if (window.MaulyaSummary) return Promise.resolve();
    ready = ready || root.getAttribute("data-summary").split(" ").reduce(function (after, src) {
      return after.then(function () {
        return new Promise(function (ok, no) {
          var t = document.createElement("script"); t.src = src; t.onload = ok; t.onerror = no; document.head.appendChild(t);
        });
      });
    }, Promise.resolve());
    ready.catch(function () { ready = null; });
    return ready;
  }
  // how a made file reaches the person: the browser's own download
  function save(bytes, name) {
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return Promise.resolve();
  }
  button.addEventListener("click", function () {
    var mark = markOf();
    set(said, "Making the PDF\u2026");
    summaryReady().then(function () {
      var now = new Date(), pdf = window.MaulyaSummary.make(s, { name: sumName.value, today: now });
      return (window.MaulyaToolsSave || save)(pdf.bytes, window.MaulyaSummary.fileName(sumName.value, now));
    }).then(function () {
      var k = kept();
      if (k.last !== mark) { try { localStorage.setItem(KEEP, JSON.stringify({ n: (k.n || 0) + 1, last: mark })); } catch (e) { /* the browser keeps nothing: the downloads stay free */ } }
      made = mark; count(T.estimate(s, thisYear)); set(said, "Saved. Look in your downloads.");
    }, function () { set(said, "The PDF couldn't be made. Check your internet and press the button again."); });
  });
  sumName.addEventListener("input", function () { if (s.calculated) count(T.estimate(s, thisYear)); });

  render(true);
})();
