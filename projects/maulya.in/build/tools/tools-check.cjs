// MLP/ARK-1929: the Tools' sums, checked with Node alone (no browser, no network, nothing written): node build/tools/tools-check.cjs
//
//  1. the estimator on every case in tools-cases.json, against the answers Maulya's calc engine gave (tools-engine.py, read only), to the
//     rupee: the land, the building before depreciation, the depreciation, the building after it, the amenities, and the value rounded
//     up to the next Rs. 500, and its words. A case marked "cross" mixes Sq. Ft and Sq. M (or Sq. Ft and Acre) in one sum: the brief's
//     unit sizes (0.09290304 Sq. M to the Sq. Ft; 43,560 Sq. Ft to the Acre) and the engine's (10.7639 Sq. Ft to the Sq. M) differ in
//     the sixth figure, so those are listed with their difference and are not counted as matches.
//  2. the brief's own two answers, written here from the brief (44,68,000 and 2,24,67,500), not from the file.
//  3. the converter on "The figures used" and the brief's listed conversions, and the rules of its two lists.
//  4. the formatter (Indian grouping) against the browser's own, the words, and the typed-number reader.
const fs = require("fs");
const path = require("path");
const T = require("../../src/assets/tools-core.js");
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "tools-cases.json"), "utf8"));
let ok = 0, bad = 0, part = 1; const okBy = {};
function check(name, got, want) {
  if (got === want) { ok++; okBy[part] = (okBy[part] || 0) + 1; return true; }
  bad++; console.log("FAIL " + name + "\n   got:  " + JSON.stringify(got) + "\n   want: " + JSON.stringify(want)); return false;
}

// --- 1. the estimator against the engine ---
const CROSS_LIMIT_PPM = 10; // the two factors differ by 4 parts in a million (Sq. Ft and Sq. M), 1 in a million (Sq. Ft and Acre)
let matched = 0; const crossRows = [];
for (const c of data.estimator) {
  const st = { unit: c.unit, bUnit: c.bUnit, land: c.land, rate: c.rate, floors: c.floors, year: c.year, amenities: c.amenities, calculated: true };
  const e = T.estimate(st, data.thisYear), g = c.engine;
  const mine = {
    land_value: Math.round(e.landValue), replacement_value: Math.round(e.bCost), depreciation_value: Math.round(e.depAmount),
    net_building_value: Math.round(e.bAfter), amenities_total: Math.round(e.amen), market_value_say_value: e.rounded,
  };
  if (c.cross) {
    // how far each of the five unrounded-to-500 figures is from the engine's, in parts per million, and the value's own difference
    const keys = ["land_value", "replacement_value", "depreciation_value", "net_building_value", "amenities_total"];
    const worst = Math.max(...keys.map((k) => (g[k] === 0 ? Math.abs(mine[k]) : Math.abs(mine[k] - g[k]) / g[k] * 1e6)));
    const diffs = keys.concat("market_value_say_value").filter((k) => mine[k] !== g[k]).map((k) => `${k} ${T.money(mine[k])} against ${T.money(g[k])}`);
    crossRows.push(`${c.id}: worst figure ${worst.toFixed(2)} parts in a million; ${diffs.length ? diffs.join("; ") : "every figure the same here"}`);
    check(c.id + " is within " + CROSS_LIMIT_PPM + " parts in a million of the engine", worst <= CROSS_LIMIT_PPM, true);
    continue;
  }
  let same = true;
  for (const k of Object.keys(mine)) same = check(`${c.id} ${k}`, mine[k], g[k]) && same;
  // the words: the engine writes capitals and no hyphens, in brackets
  const norm = (t) => t.toLowerCase().replace(/[()]/g, "").replace(/-/g, " ").replace(/\s+/g, " ").trim();
  same = check(c.id + " words", norm(e.wordsText), norm(g.market_value_words.replace(/^\(|\)$/g, "")).replace(/^rupees /, "rupees ").replace(/ only$/, " only")) && same;
  // the "Total worked out" line is the exact total to the rupee: the engine keeps no such figure, so it must sit within a rupee of the sum of its parts
  const totalLine = Number(e.lines[5].amount.replace(/[^\d]/g, ""));
  same = check(c.id + " total worked out is within Rs. 1 of the engine's parts", Math.abs(totalLine - (g.land_value + g.net_building_value + g.amenities_total)) <= 1, true) && same;
  if (same) matched++;
}
const normal = data.estimator.filter((c) => !c.cross).length;
check("at least 20 estimator cases match the engine", matched >= 20 && matched === normal, true);

part = 2;
// --- 2. the brief's own two answers ---
const byId = (id) => data.estimator.find((c) => c.id === id);
function total(id) { const c = byId(id); return T.estimate({ unit: c.unit, bUnit: c.bUnit, land: c.land, rate: c.rate, floors: c.floors, year: c.year, amenities: c.amenities, calculated: true }, data.thisYear); }
check("brief: his case, 1,200 sq ft at 2,500 and 1,000 sq ft built 2014 at 1,800", total("brief-his-case").totalText, "\u20B944,68,000");
check("brief: the mockup's example", total("brief-mockup-example").totalText, "\u20B92,24,67,500");
check("brief: the mockup's example, in words", total("brief-mockup-example").wordsText, "Rupees Two Crore Twenty-Four Lakh Sixty-Seven Thousand Five Hundred only");
check("brief: the mockup's example, About", total("brief-mockup-example").aboutText, "About \u20B92.25 crore");
for (const id of ["land-sqm", "land-acre-building-sqft", "no-year", "year-after-this-year", "older-than-62-years", "no-floor", "amenities-only", "decimals-and-commas"]) check("the brief names the case: " + id, !!byId(id), true);
// the year rules and the cap
check("no year: age 0", total("no-year").age, 0);
check("a year after this year: age 0", total("year-after-this-year").age, 0);
check("older than 62 years: depreciation 95%", total("older-than-62-years").dep, 0.95);
check("age 61 is under the cap", Math.abs(total("age-61").dep - 61 / 65) < 1e-12, true);

part = 3;
// --- 3. the converter ---
const A = (v, f, t) => T.convertArea(v, f, t), R = (v, f, t) => T.convertRate(v, f, t);
check("1 Sq. M = 10.7639 Sq. Ft", (T.U.sqm.m2 / T.U.sqft.m2).toFixed(4), "10.7639");
check("1 Sq. Yd (gaj) = 9 Sq. Ft", A("1", "sqyd", "sqft"), "9");
check("1 Acre = 43,560 Sq. Ft", A("1", "acre", "sqft"), "43,560");
check("1 Acre = 40 Gunta", A("1", "acre", "gunta"), "40");
check("1 Acre = 100 Cent", A("1", "acre", "cent"), "100");
check("1 Gunta = 1,089 Sq. Ft", A("1", "gunta", "sqft"), "1,089");
check("1 Cent = 435.6 Sq. Ft", A("1", "cent", "sqft"), "435.6");
check("1 Hectare = 10,000 Sq. M", A("1", "ha", "sqm"), "10,000");
check("1 Hectare = 2.4711 Acre", A("1", "ha", "acre"), "2.4711");
check("the exact acre, 4,046.8564224 Sq. M", T.U.acre.m2, 4046.8564224);
check("2,400 Sq. Ft in Sq. M", A("2,400", "sqft", "sqm"), "222.97");
check("2,400 Sq. Ft in Acre", A("2,400", "sqft", "acre"), "0.0551");
check("2,400 Sq. Ft in Gunta", A("2,400", "sqft", "gunta"), "2.2039");
check("2,400 Sq. Ft in Cent", A("2,400", "sqft", "cent"), "5.5096");
check("Rs. 2,000 per Sq. Ft, per Sq. M", R("2,000", "sqft", "sqm"), "\u20B921,527.82");
check("Rs. 2,000 per Sq. Ft, per Acre", R("2,000", "sqft", "acre"), "\u20B98,71,20,000");
check("Rs. 2,000 per Sq. Ft, per Gunta", R("2,000", "sqft", "gunta"), "\u20B921,78,000");
check("Rs. 2,000 per Sq. Ft, per Cent", R("2,000", "sqft", "cent"), "\u20B98,71,200");
check("nothing typed shows a dash (area)", A("", "sqft", "sqm"), "\u2014");
check("letters typed show a dash (area)", A("abc", "sqft", "sqm"), "\u2014");
check("nothing typed shows a dash (rate)", R("", "sqft", "sqm"), "\u2014");
check("a rate typed with the rupee sign", R("\u20B92,000", "sqft", "sqm"), "\u20B921,527.82");
for (const [v, f, t] of data.converterAreas) { const w = A(v, f, t); check(`area ${v} ${f} to ${t} is a figure or a dash`, /^(\u2014|[\d,]+(\.\d+)?)$/.test(w), true); check(`area ${v} ${f} to ${t} has no unit in it`, /[A-Za-z]/.test(w), false); }
for (const [v, f, t] of data.converterRates) { const w = R(v, f, t); check(`rate ${v} ${f} to ${t} is a figure or a dash`, /^(\u2014|\u20B9[\d,]+(\.\d+)?)$/.test(w), true); }
const cv = T.converter({ aV: "2,400", aF: "sqft", aT: "sqm", rV: "2,000", rF: "sqft", rT: "sqm" });
check("the area list has the six other units", cv.areaAll.map((r) => r.label).join("|"), "Sq. M|Sq. Yd (gaj)|Acre|Gunta|Cent|Hectare");
check("the rate list is labelled Per <unit>", cv.rateAll.map((r) => r.label).join("|"), "Per Sq. M|Per Sq. Yd (gaj)|Per Acre|Per Gunta|Per Cent|Per Hectare");
check("the area list repeats no unit in its values", cv.areaAll.every((r) => !/[A-Za-z]/.test(r.value)), true);
check("the result's unit is its own part", cv.rateResultUnit, "per Sq. M");
check("the area's heading", cv.areaFromText, "2,400 Sq. Ft");
check("the rate's heading", cv.rateFromText, "\u20B92,000 per Sq. Ft");

part = 4;
// --- 4. the formatter, the words, the reader ---
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
let fmtBad = 0;
for (let i = 0; i < 100000; i++) { const d = [0, 2, 4][i % 3], n = rnd() * Math.pow(10, Math.floor(rnd() * 13)); if (T.fmt(n, d) !== Number(n.toFixed(d)).toLocaleString("en-IN", { maximumFractionDigits: d })) fmtBad++; }
check("the formatter equals the browser's own en-IN on 100,000 numbers", fmtBad, 0);
check("words: zero", T.words(0), "Zero");
check("words: 500", T.words(500), "Five Hundred");
check("words: 1,00,000", T.words(100000), "One Lakh");
check("words: 1,000 crore", T.words(1e10), "One Thousand Crore");
check("words: 12,140,769,500", T.words(12140769500), "One Thousand Two Hundred Fourteen Crore Seven Lakh Sixty-Nine Thousand Five Hundred");
for (const [typed, want] of [["2,400", 2400], [" 2 400 ", 2400], ["\u20B95,900.50", 5900.5], ["1,20,000", 120000], [".5", 0.5], ["5.", 5], ["", null], ["abc", null], ["1e3", null], ["0x10", null], ["-5", null], ["12 34", 1234], ["1.2.3", null]]) check(`typed "${typed}"`, T.num(typed), want);
check("round up: 4,467,692.3 goes to 4,468,000", T.roundUp500(4467692.3), 4468000);
check("round up: 2,500,000 stays", T.roundUp500(2500000), 2500000);
check("round up: 2,500,000.4 rounds to the rupee first, so stays", T.roundUp500(2500000.4), 2500000);
check("round up: 2,500,000.5 rounds to 2,500,001, then up", T.roundUp500(2500000.5), 2500500);

part = 5;
// --- 5. MLP/SRK-408 (Shrinivas, Thu 31 Dec 2026, 16:49): commas while typing, the floors' names, the lines of a bare plot, and the PDF ---
for (const [a, w] of [["", ""], ["4", "4"], ["400", "400"], ["4000", "4,000"], ["400000", "4,00,000"], ["40000000", "4,00,00,000"], ["1,0000", "10,000"], ["Rs. 4000/-", "4,000"], ["\u20B9 2,71,08,500", "2,71,08,500"], [".5", ".5"], ["0.5", "0.5"], ["007", "7"], ["1200.", "1,200."], ["1200.75", "1,200.75"], ["1.2.3", "1.23"], ["1200 sq ft", "1,200"], ["abc", ""], ["-5", "5"], ["12345678.905", "1,23,45,678.905"]]) check(`typing "${a}" shows`, T.typed(a), w);
for (let i = 0; i < 20000; i++) { const t = String(Math.floor(rnd() * Math.pow(10, Math.floor(rnd() * 12)))) + (i % 3 ? "" : "." + Math.floor(rnd() * 1000)); if (T.num(T.typed(t)) !== Number(t) || T.typed(T.typed(t)) !== T.typed(t)) { check("the commas change no figure: " + t, T.typed(t), t); break; } }
const nm = (...names) => T.floorNames(names.map((name) => ({ name }))).map((x) => x.name).join("|");
check("floor names: standard", nm("", "", ""), "Ground floor|First floor|Second floor");
check("floor names: after a Basement comes the Ground floor", nm("Basement", "", ""), "Basement|Ground floor|First floor");
check("floor names: a renamed ground floor keeps its place", nm("Ground floor shed area", "", ""), "Ground floor shed area|First floor|Second floor");
check("floor names: past the tenth floor", nm(...Array(12).fill("")).split("|").pop(), "Floor 12");
const q = (v, u) => ({ v, u }), plot = { unit: "sqft", bUnit: "sqft", land: q("2,400", "sqft"), rate: q("5,900", "sqft"), floors: [{ area: q("", "sqft"), rate: q("", "sqft") }], year: "", amenities: [] };
check("a bare plot shows three lines", T.estimate(plot, 2026).shownLines.map((r) => r.label).join("|"), "Land value|Total worked out|Value of the property");
check("with a building all seven lines show", total("brief-mockup-example").shownLines.length, 7);
// the PDF: read back what it draws, through its own glyph numbers
const S = require("../../src/assets/tools-summary.js"), F = require("../../src/assets/tools-summary-font.js");
function read(bytes) {
  const s = Buffer.from(bytes).toString("latin1"), back = {};
  for (const [k, n] of [["regular", "R"], ["bold", "B"]]) { back[n] = {}; [...F[k].chars].forEach((c, i) => { back[n][F[k].glyphs[i]] = c; }); F[k].tab.forEach((g, i) => { back[n][g] = String(i); }); }
  const words = [...s.matchAll(/\/([RB]) [\d.]+ Tf [\d.-]+ [\d.-]+ Td <([0-9A-F]*)> Tj/g)].map((m) => m[2].match(/.{4}/g).map((h) => back[m[1]][parseInt(h, 16)]).join(""));
  const start = +/startxref\n(\d+)/.exec(s)[1], at = s.slice(start).match(/^\d{10} 00000 n /gm).map((r) => +r.slice(0, 10));
  return { words, pages: (s.match(/\/Type \/Page /g) || []).length, xref: s.startsWith("%PDF-1.") && s.slice(start, start + 4) === "xref" && at.every((o, i) => s.slice(o).startsWith(`${i + 1} 0 obj`)) };
}
const day = new Date(2026, 11, 31, 17, 0), his = { unit: "sqft", bUnit: "sqft", land: q("4,000", "sqft"), rate: q("3,200", "sqft"), floors: [["Basement", "2,915", "2,100"], ["", "1,595", "2,000"], ["", "2,915", "2,100"]].map(([name, a, r]) => ({ name, area: q(a, "sqft"), rate: q(r, "sqft") })), year: "2020", amenities: [{ name: "Compound wall", value: "3,00,000" }] };
let r = read(S.make(his, { name: "Plot 14, Vidyanagar", today: day }).bytes);
check("the PDF is well formed (every object where its table says)", r.xref, true); check("the PDF: one page for three floors", r.pages, 1);
for (const w of ["Plot 14, Vidyanagar", "Property value estimate", "31 December 2026", "\u20B92,71,08,500", "About \u20B92.71 crore", "Rupees Two Crore Seventy-One Lakh Eight Thousand Five Hundred only", "4,000 Sq. Ft", "371.61 Sq. M", "\u20B93,200 per Sq. Ft", "Basement", "Ground floor", "First floor", "Built in 2020, 6 years old", "Compound wall", "\u2212 \u20B914,24,585", "This is an estimate, not a valuation report.", "maulya.in/tools", "Page 1 of 1"]) check("the PDF says: " + w, r.words.includes(w), true);
for (const line of T.estimate(his, 2026).lines) check("the PDF has the page's line: " + line.label, r.words.includes(line.label) && r.words.includes(line.amount), true);
r = read(S.make(plot, { today: day }).bytes); check("the PDF of a bare plot: no building in it", r.words.some((w) => /Building|Depreciation|Floor/.test(w)), false);
const long = { ...his, floors: Array.from({ length: 40 }, () => ({ area: q("1,000", "sqft"), rate: q("2,000", "sqft") })), amenities: Array.from({ length: 30 }, (_, i) => ({ name: "Item " + (i + 1), value: "1,000" })) };
r = read(S.make(long, { name: "A long one", today: day }).bytes); check("the PDF of 40 floors and 30 amenities: every row is there", r.words.filter((w) => /^(Ground floor|\w+ floor|Floor \d+|Item \d+)$/.test(w)).length, 70); check("it goes over several pages, well formed", r.pages >= 3 && r.xref, true);
// the QR code: read back from the PDF's own squares, as a phone does (version 2, one block: 22 letters of data, then its repair letters)
function codes(bytes) {
  const s = Buffer.from(bytes).toString("latin1");
  return [...s.matchAll(/ rg ((?:[\d.]+ [\d.]+ [\d.]+ [\d.]+ re ){40,}f)/g)].map((m) => {
    const sq = m[1].match(/[\d.]+ [\d.]+ [\d.]+ [\d.]+(?= re)/g).map((r) => r.split(" ").map(Number)), size = sq[0][3], left = Math.min(...sq.map((r) => r[0])), top = Math.max(...sq.map((r) => r[1]));
    const g = Array.from({ length: 25 }, () => Array(25).fill(0));
    sq.forEach(([x, y, w]) => { const c = Math.round((x - left) / size), r = Math.round((top - y) / size); for (let i = 0; i < Math.round(w / size); i++) g[r][c + i] = 1; });
    const fixed = (r, c) => (r < 9 && (c < 9 || c > 16)) || (r > 16 && c < 9) || r === 6 || c === 6 || (r > 15 && r < 21 && c > 15 && c < 21);
    const masks = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => (r * c) % 2 + (r * c) % 3, (r, c) => ((r * c) % 2 + (r * c) % 3) % 2, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2];
    const kind = [2, 3, 4].reduce((a, i) => a * 2 + g[8][i], 0) ^ 5, bits = [];
    for (let c = 24, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < 25; i++) { const r = up ? 24 - i : i; for (const k of [c, c - 1]) if (!fixed(r, k)) bits.push(g[r][k] ^ (masks[kind](r, k) === 0 ? 1 : 0)); } }
    const num = (from, many) => bits.slice(from, from + many).reduce((a, b) => a * 2 + b, 0);
    return num(0, 4) === 4 ? Array.from({ length: num(4, 8) }, (_, i) => String.fromCharCode(num(12 + i * 8, 8))).join("") : "not read";
  });
}
const links = (bytes) => (Buffer.from(bytes).toString("latin1").match(/\/URI \([^)]*\)/g) || []).map((l) => l.slice(6, -1));
let made = S.make(his, { today: day }).bytes; check("the PDF's QR code says", codes(made).join(" "), "https://maulya.in/"); check("the PDF's links: the code, the words beside it, the tool", links(made).join(" "), "https://maulya.in/ https://maulya.in/ https://maulya.in/tools/");
made = S.make(long, { today: day }).bytes; r = read(made); check("a long PDF has the code once, on its last page", codes(made).join(" "), "https://maulya.in/"); check("the words beside the code are there once", r.words.filter((w) => w === "Every file, report and payment of your firm in one place.").length, 1);
for (const floors of [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 20]) for (const items of [0, 1, 3, 6]) {
  const one = S.make({ ...his, floors: Array.from({ length: floors }, () => his.floors[1]), amenities: Array.from({ length: items }, () => ({ name: "Item", value: "1,000" })) }, { today: day }), all = Buffer.from(one.bytes).toString("latin1").split("/Type /Page /Parent").length - 1;
  const body = read(one.bytes).words, code = codes(one.bytes); if (code.join() !== "https://maulya.in/" || all !== one.pages || body.lastIndexOf("How it was worked out") < body.lastIndexOf("Page " + (one.pages - 1) + " of " + one.pages)) check(`${floors} floors and ${items} amenities: the code is with the last box`, "no", "yes"); else ok++, okBy[5] = (okBy[5] || 0) + 1;
}
check("the file's name keeps to plain letters", S.fileName("Plot 14/A, \u0C97\u0CC3\u0CB9 (east)", day), "Maulya estimate Plot 14 A east 31 Dec 2026.pdf");

console.log(`\nestimator: ${matched} of ${normal} cases match the engine to the rupee, ${crossRows.length} more mix Sq. Ft with Sq. M or Acre and differ by the two factors:`);
crossRows.forEach((r) => console.log("  " + r));
console.log(`\nchecks ok by part: estimator against the engine ${okBy[1] || 0}, the brief's two answers and the year rules ${okBy[2] || 0}, converter ${okBy[3] || 0}, formatter, words and reader ${okBy[4] || 0}, commas, names and the PDF ${okBy[5] || 0}`);
console.log(`${ok} checks ok, ${bad} failed`);
process.exit(bad ? 1 : 0);
