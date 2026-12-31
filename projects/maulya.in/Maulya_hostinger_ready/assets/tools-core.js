// maulya.in, Tools (MLP/ARK-1929): the sums of the property value estimator and the unit converter, written once.
// The page's two scripts (tools-estimator.js, tools-converter.js) and the checks in build/tools/tools-check.cjs load this same file:
// what the page works out is what the checks work out.
//
// Source of every figure and every rule: Shrinivas's approved brief (Fri 18 Dec 2026, 20:19, "the tools look perfect. proceed")
// and his two approved mockups, MAULYA_TOOLS_MOCKUP_ESTIMATOR / _CONVERTER_2026-12-18 (section 2 and 3 of the brief).
// The estimator's sums follow calc_engine.py (read only): area x rate in the unit it was typed, through Sq. M across units;
// age = this year minus the year of construction (0 for none or a later one); depreciation = min(age / 65, 0.95) of the building's
// cost; total = land + building after depreciation + amenities; rounded to the rupee, then UP to the next Rs. 500
// (indian_currency.round_up_to_500). Everything runs in the visitor's browser: nothing here sends, stores or reads anything.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MaulyaTools = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Unit sizes in Sq. M (the brief, section 2 and 3). `d` is how many decimals an area shows in that unit.
  var U = {
    sqft: { label: "Sq. Ft", m2: 0.09290304, d: 2 },
    sqm: { label: "Sq. M", m2: 1, d: 2 },
    sqyd: { label: "Sq. Yd (gaj)", m2: 0.83612736, d: 2 },
    acre: { label: "Acre", m2: 4046.8564224, d: 4 },
    gunta: { label: "Gunta", m2: 101.17141056, d: 4 },
    cent: { label: "Cent", m2: 40.468564224, d: 4 },
    ha: { label: "Hectare", m2: 10000, d: 4 },
  };
  var ESTIMATOR_UNITS = ["sqft", "sqm", "acre", "gunta", "ha"]; // the estimator's five chips, in the brief's order
  var CONVERTER_UNITS = ["sqft", "sqm", "sqyd", "acre", "gunta", "cent", "ha"];
  var PARTNER = { sqft: "sqm", sqm: "sqft", acre: "gunta", gunta: "acre", ha: "acre" }; // brief, section 2, "1 · Unit"
  var FLOOR_NAMES = ["Ground floor", "First floor", "Second floor", "Third floor", "Fourth floor", "Fifth floor", "Sixth floor", "Seventh floor", "Eighth floor", "Ninth floor", "Tenth floor"];
  var LIFE = 65; // the engine's default life for an RCC building (ruled_total_life_years)
  var MAX_DEPRECIATION = 0.95;

  // A typed number may carry commas, spaces or the rupee sign. Anything else that is not a plain number (letters, a second dot,
  // a minus) is not a number here (my call, LW: the mockup's Number() also took "0x10" and "1e3").
  function num(s) {
    var t = String(s == null ? "" : s).replace(/[,\s\u20B9]/g, "");
    if (t === "" || !/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
    var n = Number(t);
    return isFinite(n) ? n : null;
  }

  // Indian grouping (2,24,67,500) without leaning on the browser's locale tables.
  function groupInt(digits) {
    if (digits.length <= 3) return digits;
    var last3 = digits.slice(-3), rest = digits.slice(0, -3);
    return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
  }
  // What a number box shows while a figure is typed in it: the same digits, with Indian commas (Shrinivas, Thu 31 Dec 2026, 16:49). Only
  // digits and one dot can stand in the box, so a pasted "Rs. 4000/-" reads 4,000. No digit typed is ever rounded or dropped.
  function typed(s) {
    var t = String(s == null ? "" : s).replace(/^\s*(rs\.?|inr)/i, "").replace(/[^\d.]/g, ""), dot = t.indexOf(".");
    var whole = dot < 0 ? t : t.slice(0, dot), rest = dot < 0 ? "" : "." + t.slice(dot + 1).replace(/\./g, "");
    return groupInt(whole.replace(/^0+(?=\d)/, "")) + rest;
  }
  // Puts the commas into a box as it is typed in. `how` is the input event's inputType. The caret stays beside the digit it was beside.
  function typeIn(el, how) {
    var was = el.value, now = typed(was), at = el.selectionStart;
    if (now === was) return;
    if (at == null) { el.value = now; return; }
    var kept = was.slice(at).replace(/[^\d.]/g, "").length, i = now.length; // as many digits stay after the caret as were after it
    while (kept > 0 && i > 0) { i--; if (now.charAt(i) !== ",") kept--; }
    if (how !== "deleteContentForward" && i > 0 && now.charAt(i - 1) === ",") i--;
    el.value = now;
    if (el.ownerDocument.activeElement === el) el.setSelectionRange(i, i);
  }
  // n to at most d decimals, trailing zeros dropped (the mockup's toLocaleString('en-IN', {maximumFractionDigits: d})).
  function fmt(n, d) {
    if (!isFinite(n)) return "";
    if (Math.abs(n) >= 1e15) return Number(n.toFixed(d)).toLocaleString("en-IN", { maximumFractionDigits: d });
    // toFixed cuts to d places; reading it back drops the binary noise a huge figure carries (the browser's own formatter does the same)
    var s = String(Number(Math.abs(n).toFixed(d))), neg = n < 0 && Number(s) !== 0;
    var parts = s.split("."), frac = (parts[1] || "").replace(/0+$/, "");
    return (neg ? "-" : "") + groupInt(parts[0]) + (frac ? "." + frac : "");
  }
  // Whole rupees, Indian grouping. A minus sign is written by the caller.
  function money(n) {
    return "\u20B9" + fmt(Math.round(n), 0);
  }
  // Rounded to the rupee (half up), then UP to the next Rs. 500, never down (round_up_to_500).
  function roundUp500(exact) {
    return Math.ceil(Math.round(exact) / 500) * 500;
  }

  // In Indian words (crore, lakh, thousand). The mockup's, with one change: a crore part of 1,000 or more is worded by the same rule.
  var ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  var TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function two(x) { return x < 20 ? ONES[x] : TENS[Math.floor(x / 10)] + (x % 10 ? "-" + ONES[x % 10] : ""); }
  function three(x) {
    var s = "";
    if (x >= 100) { s = ONES[Math.floor(x / 100)] + " Hundred"; x %= 100; if (x) s += " "; }
    return s + (x ? two(x) : "");
  }
  function words(n) {
    n = Math.round(n);
    if (n === 0) return "Zero";
    var parts = [];
    var cr = Math.floor(n / 1e7); n %= 1e7;
    var lk = Math.floor(n / 1e5); n %= 1e5;
    var th = Math.floor(n / 1e3); n %= 1e3;
    if (cr) parts.push((cr >= 1000 ? words(cr) : three(cr)) + " Crore");
    if (lk) parts.push(two(lk) + " Lakh");
    if (th) parts.push(two(th) + " Thousand");
    if (n) parts.push(three(n));
    return parts.join(" ");
  }

  // --- areas and rates ---
  // An area st = {v: "as typed", u: unit it was typed in}, shown in `unit`: as typed in its own unit, converted in any other.
  function show(st, unit) {
    if (st.u === unit) return st.v;
    var n = num(st.v);
    if (n == null) return "";
    return fmt(n * U[st.u].m2 / U[unit].m2, U[unit].d);
  }
  // A rate st = {v, u} (rupees per one `u`), shown per `unit`.
  function showRate(st, unit) {
    if (st.u === unit) return st.v;
    var n = num(st.v);
    if (n == null) return "";
    return fmt(n * U[unit].m2 / U[st.u].m2, 2);
  }
  // area x rate: as typed when both are in one unit; through Sq. M when they are not.
  function value(area, rate) {
    var a = num(area.v), r = num(rate.v);
    if (a == null || r == null) return 0;
    if (area.u === rate.u) return a * r;
    return a * U[area.u].m2 * (r / U[rate.u].m2);
  }
  function areaIn(st, unit) {
    var n = num(st.v);
    return n == null ? 0 : n * U[st.u].m2 / U[unit].m2;
  }

  // The year of construction: four digits. Age = this year minus it; 0 for none, an earlier-than-1801 year, or a later one.
  function ageOf(year, thisYear) {
    var t = String(year == null ? "" : year).trim();
    if (!/^\d{4}$/.test(t)) return { yr: null, age: 0 };
    var yr = Number(t);
    return { yr: yr, age: yr > 1800 && yr <= thisYear ? thisYear - yr : 0 };
  }

  // Each floor's name: the one the person gave it (Edit, beside the name), or the next standard one. A floor named Basement, Cellar or
  // Lower ground is under the ground floor and uses up no standard name, so the floor after it is the Ground floor.
  function floorNames(floors) {
    var k = 0;
    return floors.map(function (f) {
      var own = String(f.name || "").replace(/\s+/g, " ").trim(), std = FLOOR_NAMES[k] || "Floor " + (k + 1);
      if (!/\b(basement|cellar|lower ground)\b/i.test(own)) k++;
      return { name: own || std, own: !!own };
    });
  }

  function emptyState() {
    return {
      unit: "sqft", bUnit: "sqft",
      land: { v: "", u: "sqft" }, rate: { v: "", u: "sqft" },
      floors: [{ area: { v: "", u: "sqft" }, rate: { v: "", u: "sqft" } }],
      year: "", amenities: [], calculated: false,
    };
  }

  // Everything the estimator page shows, worked out from its state. `thisYear` is passed in so a check can fix it.
  function estimate(s, thisYear) {
    var unit = s.unit, partner = PARTNER[unit];
    var landOnly = unit === "acre" || unit === "gunta" || unit === "ha";
    var bUnit = landOnly ? s.bUnit : unit;
    var bPartner = bUnit === "sqft" ? "sqm" : "sqft";
    var landValue = value(s.land, s.rate);
    var bArea = 0, bCost = 0;
    var names = floorNames(s.floors);
    var floors = s.floors.map(function (f, i) {
      var cost = value(f.area, f.rate);
      bArea += areaIn(f.area, bUnit);
      bCost += cost;
      var name = names[i].name, spoken = names[i].own ? name : "the " + name.toLowerCase();
      return {
        name: name, removeLabel: "Remove " + spoken, editLabel: "Change the name of " + spoken,
        labelA: "Area (" + U[bUnit].label + ")", labelB: "Area (" + U[bPartner].label + ")", labelR: "Rate per " + U[bUnit].label + " (\u20B9)",
        areaMain: show(f.area, bUnit), areaPartner: show(f.area, bPartner), rate: showRate(f.rate, bUnit),
        cost: cost, costText: money(cost),
      };
    });
    var ay = ageOf(s.year, thisYear), age = ay.age, yr = ay.yr;
    var dep = Math.min(age / LIFE, MAX_DEPRECIATION);
    var depAmount = bCost * dep, bAfter = bCost - depAmount;
    var amen = 0;
    var amenities = s.amenities.map(function (x, i) {
      amen += num(x.value) || 0;
      return { name: x.name, value: x.value, labelN: "Amenity " + (i + 1), removeLabel: "Remove amenity " + (i + 1) };
    });
    var exact = landValue + bAfter + amen;
    var rounded = roundUp500(exact);
    var landShown = show(s.land, unit), rateShown = showRate(s.rate, unit);
    var nF = s.floors.length, nA = s.amenities.length;
    var lines = [
      { label: "Land value", how: (landShown || "0") + " " + U[unit].label + " \u00D7 \u20B9" + (rateShown || "0") + " per " + U[unit].label, amount: money(landValue) },
      { label: "Building value before depreciation", how: fmt(bArea, 2) + " " + U[bUnit].label + " over " + nF + (nF === 1 ? " floor" : " floors"), amount: money(bCost) },
      { label: "Depreciation", how: age ? "Built in " + yr + ": " + age + (age === 1 ? " year" : " years") + " of a 65-year life, " + (dep * 100).toFixed(2) + "%" : "No year of construction, so none", amount: "\u2212 " + money(depAmount) },
      { label: "Building value after depreciation", how: "Before depreciation, less depreciation", amount: money(bAfter) },
      { label: "Amenities", how: nA ? nA + (nA === 1 ? " item" : " items") : "None added", amount: money(amen) },
      { label: "Total worked out", how: "Land, building after depreciation and amenities", amount: money(exact) },
      { label: "Value of the property", how: "Rounded up to the next \u20B9500, as Maulya's reports do", amount: money(rounded) },
    ];
    // A plot or farm land with no building typed in: the page and the PDF leave the building's three lines out (and "Amenities", with none).
    var shown = bCost ? lines : [lines[0]].concat(amen ? [lines[4]] : [], [{ label: lines[5].label, how: amen ? "Land and amenities" : "The land", amount: lines[5].amount }, lines[6]]);
    var about = rounded >= 1e7 ? "About \u20B9" + (rounded / 1e7).toFixed(2) + " crore" : rounded >= 1e5 ? "About \u20B9" + (rounded / 1e5).toFixed(2) + " lakh" : "";
    return {
      unit: unit, partner: partner, landOnly: landOnly, bUnit: bUnit, bPartner: bPartner,
      unitLabel: U[unit].label, partnerLabel: U[partner].label,
      landMain: landShown, landPartner: show(s.land, partner), landRate: rateShown,
      landValue: landValue, landValueText: money(landValue),
      floors: floors, age: age, dep: dep, depAmount: depAmount, bArea: bArea, bCost: bCost, bAfter: bAfter, amen: amen, amenities: amenities,
      ageText: age ? "Age today: " + age + (age === 1 ? " year." : " years.") : "",
      bAreaText: fmt(bArea, 2) + " " + U[bUnit].label, bCostText: money(bCost), amenText: money(amen),
      exact: exact, rounded: rounded, totalText: money(rounded), aboutText: about, wordsText: "Rupees " + words(rounded) + " only",
      lines: lines, shownLines: shown,
    };
  }

  // --- the converter ---
  // An area of `v` (as typed) in `from`, shown in `to`; "\u2014" when nothing usable is typed.
  function convertArea(v, from, to) {
    var a = num(v);
    return a == null ? "\u2014" : fmt(a * U[from].m2 / U[to].m2, U[to].d);
  }
  // A rate of `v` rupees per one `from`, as a rate per one `to`.
  function convertRate(v, from, to) {
    var r = num(v);
    return r == null ? "\u2014" : "\u20B9" + fmt(r * U[to].m2 / U[from].m2, 2);
  }
  function converter(c) {
    return {
      areaFromText: (c.aV || "0") + " " + U[c.aF].label,
      areaResult: convertArea(c.aV, c.aF, c.aT), areaResultUnit: U[c.aT].label,
      areaAll: CONVERTER_UNITS.filter(function (k) { return k !== c.aF; }).map(function (k) { return { label: U[k].label, value: convertArea(c.aV, c.aF, k) }; }),
      rateFromText: "\u20B9" + (String(c.rV || "").replace(/^[\s\u20B9]+/, "") || "0") + " per " + U[c.rF].label,
      rateResult: convertRate(c.rV, c.rF, c.rT), rateResultUnit: "per " + U[c.rT].label,
      rateAll: CONVERTER_UNITS.filter(function (k) { return k !== c.rF; }).map(function (k) { return { label: "Per " + U[k].label, value: convertRate(c.rV, c.rF, k) }; }),
    };
  }

  return {
    U: U, ESTIMATOR_UNITS: ESTIMATOR_UNITS, CONVERTER_UNITS: CONVERTER_UNITS, PARTNER: PARTNER, FLOOR_NAMES: FLOOR_NAMES, LIFE: LIFE,
    num: num, fmt: fmt, typed: typed, typeIn: typeIn, floorNames: floorNames, money: money, words: words, roundUp500: roundUp500, ageOf: ageOf, show: show, showRate: showRate, value: value, areaIn: areaIn,
    emptyState: emptyState, estimate: estimate, convertArea: convertArea, convertRate: convertRate, converter: converter,
  };
});
