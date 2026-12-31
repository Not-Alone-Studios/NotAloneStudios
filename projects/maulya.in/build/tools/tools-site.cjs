// MLP/ARK-1929: the two Tools pages in a real browser: node build/tools/tools-site.cjs <outdir> [dist/live]
// Playwright and Chrome as the other tools here (PW=<path to playwright>, CHROME=<path to chrome>); run it through heavy.sh.
// It serves the built site itself on 127.0.0.1 (a port the system picks) and answers nothing else: any request that leaves that address
// is recorded and fails the run, so a tool that sent anything anywhere would show. WebKit/Safari cannot run on this Mac: Chrome only.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require(process.env.PW || (process.env.HOME || process.env.USERPROFILE) + "/V3-ark45/node_modules/playwright");
const T = require("../../src/assets/tools-core.js");
const OUT = process.argv[2] || "/tmp/tools-site", ROOT = path.resolve(process.argv[3] || path.join(__dirname, "..", "..", "dist", "live"));
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain" };
let ok = 0, bad = 0;
const check = (name, cond, extra) => { if (cond) ok++; else { bad++; console.log("FAIL " + name + (extra ? "  " + extra : "")); } };
const eq = (name, got, want) => check(name, got === want, `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  let f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const outside = [], outsideOther = [];
  async function open(width, url, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 800 ? 844 : 900 }, isMobile: width < 800, hasTouch: width < 800, reducedMotion: opts.reduced ? "reduce" : "no-preference", javaScriptEnabled: opts.noscript ? false : true });
    await ctx.clock.setFixedTime(new Date("2026-12-18T10:00:00+05:30"));
    await ctx.route("**/*", (r) => { const u = r.request().url(); if (u.startsWith(base)) return r.continue(); (/\/tools\//.test(r.request().frame().url()) ? outside : outsideOther).push(u); return r.abort(); });
    const page = await ctx.newPage(); const errs = [];
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
    page.on("pageerror", (e) => errs.push("pageerror " + String(e).slice(0, 160)));
    await page.goto(base + url, { waitUntil: "networkidle" });
    return { ctx, page, errs };
  }
  const txt = (page, sel) => page.locator(sel).first().innerText();
  const val = (page, sel) => page.locator(sel).first().inputValue();
  const type = async (page, sel, v) => { await page.locator(sel).first().fill(v); await page.locator(sel).first().blur(); };

  // ===== the estimator, at 1280 =====
  {
    const { ctx, page, errs } = await open(1280, "/tools/");
    eq("estimator: h1", await txt(page, "h1"), "Property value estimator");
    eq("estimator: title", await page.title(), "Property value estimator | Maulya");
    eq("estimator: the tab bar, current", await txt(page, '.tl-tabs a[aria-current="page"]'), "Value estimator");
    eq("estimator: the header's Tools link is current", await txt(page, '.nav a[aria-current="page"]'), "Tools");
    eq("estimator: the header order", (await page.locator(".nav a").allInnerTexts()).join("|"), "Product|Who it's for|Pricing|Blog|About|Tools");
    eq("estimator: lead", await txt(page, ".tl-head .lead"), "Land and building, worked out the way a bank valuation report does it. Free to use, and nothing you type leaves this page.");
    eq("estimator: starts empty (land)", await val(page, "#land-a"), ""); eq("estimator: starts empty (rate)", await val(page, "#land-r"), ""); eq("estimator: starts empty (year)", await val(page, "#yr"), "");
    eq("estimator: hint text on the land", await page.locator("#land-a").getAttribute("placeholder"), "e.g. 2,400");
    eq("estimator: hint text on the rate", await page.locator("#land-r").getAttribute("placeholder"), "e.g. 5,900");
    eq("estimator: one empty floor to start", await page.locator("[data-floor]").count(), 1);
    check("estimator: the empty note shows, the value does not", await page.locator("[data-empty]").isVisible() && !(await page.locator("[data-result]").isVisible()));
    eq("estimator: the building's unit is hidden for Sq. Ft", await page.locator("[data-bunit-box]").isVisible(), false);
    eq("estimator: the unit chips", (await page.locator("[data-unit]").allInnerTexts()).join("|"), "Sq. Ft|Sq. M|Acre|Gunta|Hectare");
    eq("estimator: Sq. Ft chosen", await page.locator('[data-unit="sqft"]').getAttribute("aria-pressed"), "true");
    eq("estimator: partner of Sq. Ft", await txt(page, 'label[for="land-b"]'), "Same area in Sq. M");

    // the mockup's example, typed in
    await type(page, "#land-a", "2,400"); await type(page, "#land-r", "5,900");
    eq("land value follows", await txt(page, "[data-land-value]"), "\u20B91,41,60,000");
    eq("partner shows the converted area", await val(page, "#land-b"), "222.97");
    await type(page, "#fa0", "1,800"); await type(page, "#fr0", "2,200");
    for (const [a, r] of [["1,600", "2,200"], ["900", "2,000"]]) { await page.click("[data-add-floor]"); const i = (await page.locator("[data-floor]").count()) - 1; await type(page, "#fa" + i, a); await type(page, "#fr" + i, r); }
    eq("three floors", await page.locator("[data-floor]").count(), 3);
    eq("floor names", (await page.locator("[data-floor] [data-name]").allInnerTexts()).join("|"), "Ground floor|First floor|Second floor");
    eq("a floor's partner area", await val(page, "#fb0"), "167.23");
    eq("a floor's cost", await txt(page, "[data-floor] [data-cost]"), "\u20B939,60,000");
    await type(page, "#yr", "2016");
    eq("age text", await txt(page, "[data-age]"), "Age today: 10 years.");
    eq("built-up area", await txt(page, "[data-b-area]"), "4,300 Sq. Ft"); eq("cost before depreciation", await txt(page, "[data-b-cost]"), "\u20B992,80,000");
    for (const [i, [n, v]] of [["Compound wall", "2,50,000"], ["Borewell", "1,20,000"], ["Sump and overhead tank", "85,000"]].entries()) { await page.click("[data-add-amenity]"); await type(page, "#an" + i, n); await type(page, "#av" + i, v); }
    eq("amenities total", await txt(page, "[data-amen]"), "\u20B94,55,000");
    eq("amenity labels", (await page.locator("[data-amenity] [data-label=n]").allInnerTexts()).join("|"), "Amenity 1|Amenity 2|Amenity 3");
    check("no value before Calculate", !(await page.locator("[data-result]").isVisible()));
    await page.click("text=Calculate the value");
    eq("the value", await txt(page, "[data-total]"), "\u20B92,24,67,500");
    eq("about", await txt(page, "[data-about]"), "About \u20B92.25 crore");
    eq("words", await txt(page, "[data-words]"), "Rupees Two Crore Twenty-Four Lakh Sixty-Seven Thousand Five Hundred only");
    const rows = await page.locator(".tl-how-row").evaluateAll((els) => els.map((e) => e.innerText.replace(/\n+/g, " | ")));
    eq("how it was worked out: seven lines", rows.length, 7);
    eq("line 1", rows[0], "Land value | 2,400 Sq. Ft \u00D7 \u20B95,900 per Sq. Ft | \u20B91,41,60,000");
    eq("line 2", rows[1], "Building value before depreciation | 4,300 Sq. Ft over 3 floors | \u20B992,80,000");
    eq("line 3", rows[2], "Depreciation | Built in 2016: 10 years of a 65-year life, 15.38% | \u2212 \u20B914,27,692");
    eq("line 4", rows[3], "Building value after depreciation | Before depreciation, less depreciation | \u20B978,52,308");
    eq("line 5", rows[4], "Amenities | 3 items | \u20B94,55,000");
    eq("line 6", rows[5], "Total worked out | Land, building after depreciation and amenities | \u20B92,24,67,308");
    eq("line 7", rows[6], "Value of the property | Rounded up to the next \u20B9500, as Maulya's reports do | \u20B92,24,67,500");
    eq("the disclaimer", await txt(page, ".tl-fine"), "This is an estimate, not a valuation report.");
    eq("the cream box", await txt(page, ".tl-cream"), "In Maulya, these figures go straight into the bank's report format, with the site visit, photos and invoice on the same file.\n\nApply for early access \u2192");
    check("the value box is announced", (await page.locator("[data-status]").getAttribute("aria-live")) === "polite" && /Value of the property \u20B92,24,67,500/.test(await txt(page, "[data-status]").catch(() => "") || await page.locator("[data-status]").textContent()));
    await page.screenshot({ path: OUT + "/estimator_1280_example.png", fullPage: true });
    // it follows every change
    await type(page, "#yr", "1950");
    eq("follows a change: 1950 (95% cap)", await txt(page, "[data-total]"), T.money(T.estimate({ unit: "sqft", bUnit: "sqft", land: { v: "2,400", u: "sqft" }, rate: { v: "5,900", u: "sqft" }, floors: [["1,800", "2,200"], ["1,600", "2,200"], ["900", "2,000"]].map(([a, r]) => ({ area: { v: a, u: "sqft" }, rate: { v: r, u: "sqft" } })), year: "1950", amenities: [{ value: "2,50,000" }, { value: "1,20,000" }, { value: "85,000" }] }, 2026).rounded));
    await type(page, "#yr", "2016");
    // a typed figure stays as typed, in its own unit
    await type(page, "#land-a", "40"); await page.click('[data-unit="sqm"]');
    eq("40 Sq. Ft shows as 3.72 Sq. M", await val(page, "#land-a"), "3.72"); eq("and stays 40 in Sq. Ft", await val(page, "#land-b"), "40");
    await page.click('[data-unit="sqft"]'); eq("back in Sq. Ft it is still 40", await val(page, "#land-a"), "40");
    await type(page, "#land-b", "222.97"); eq("typed in the partner box it stays as typed", await val(page, "#land-b"), "222.97");
    eq("and the main box shows it converted", await val(page, "#land-a"), T.fmt(222.97 / 0.09290304, 2));
    // acre: the building's own unit
    await page.click('[data-unit="acre"]');
    check("Acre: the building's unit shows", await page.locator("[data-bunit-box]").isVisible());
    eq("Acre: partner is Gunta", await txt(page, 'label[for="land-b"]'), "Same area in Gunta");
    eq("Acre: the rate's unit", (await txt(page, "#land-r-unit")).replace(/\s+/g, " "), "per Acre");
    await page.click('[data-bunit="sqm"]'); eq("Acre with Sq. M: a floor's rate label", await txt(page, 'label[for="fr0"]'), "Rate per Sq. M (\u20B9)");
    await page.click('[data-unit="sqm"]'); check("Sq. M: the building follows the land (no choice)", !(await page.locator("[data-bunit-box]").isVisible()));
    eq("Sq. M: a floor's rate label", await txt(page, 'label[for="fr0"]'), "Rate per Sq. M (\u20B9)");
    // remove, focus, clear
    await page.click('[data-floor]:nth-of-type(1) [data-remove]'); eq("a floor removed", await page.locator("[data-floor]").count(), 2);
    eq("focus stays in the list after Remove", await page.evaluate(() => document.activeElement.hasAttribute("data-remove")), true);
    await page.click("[data-clear]");
    eq("Clear all: no value", await page.locator("[data-result]").isVisible(), false); eq("Clear all: land empty", await val(page, "#land-a"), ""); eq("Clear all: one floor", await page.locator("[data-floor]").count(), 1);
    eq("Clear all: no amenities", await page.locator("[data-amenity]").count(), 0); eq("Clear all: Sq. Ft again", await page.locator('[data-unit="sqft"]').getAttribute("aria-pressed"), "true"); eq("Clear all: year empty", await val(page, "#yr"), "");
    // his case, by keyboard: Enter in a box calculates
    await type(page, "#land-a", "1,200"); await type(page, "#land-r", "2,500"); await type(page, "#fa0", "1,000"); await type(page, "#fr0", "1,800"); await type(page, "#yr", "2014");
    await page.locator("#yr").focus(); await page.keyboard.press("Enter");
    eq("his case: 1,200 sq ft at 2,500; 1,000 sq ft built 2014 at 1,800", await txt(page, "[data-total]"), "\u20B944,68,000");
    // nothing typed went anywhere
    eq("no address change (no ? or #)", new URL(page.url()).search + new URL(page.url()).hash, "");
    eq("no cookie", (await ctx.cookies()).length, 0);
    eq("nothing kept in the browser", await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length), 0);
    eq("no console error", errs.join(" | "), "");
    await ctx.close();
  }

  // ===== MLP/SRK-408 (Shrinivas, Thu 31 Dec 2026, 16:49): commas while typing, a floor's name, the PDF and its ten free downloads =====
  for (const width of [1280, 390]) {
    const { ctx, page, errs } = await open(width, "/tools/"), t = `new parts ${width}: `;
    const caret = () => page.evaluate(() => document.activeElement.selectionStart), put = (a) => page.evaluate((x) => document.activeElement.setSelectionRange(x, x), a);
    const shown = async () => (await page.locator("[data-floors] [data-name-row]:visible [data-name]").allInnerTexts()).join("|");
    await page.click("#land-a"); const seen = [];
    for (const k of "4000000") { await page.keyboard.press(k); seen.push(await val(page, "#land-a")); }
    eq(t + "the commas come while typing", seen.join(" "), "4 40 400 4,000 40,000 4,00,000 40,00,000");
    for (let i = 0; i < 3; i++) await page.keyboard.press("Backspace"); eq(t + "and go while deleting", await val(page, "#land-a"), "4,000");
    await put(1); await page.keyboard.press("5"); eq(t + "a digit typed in the middle, the caret beside it", [await val(page, "#land-a"), await caret()].join(" "), "45,000 2");
    await put(3); await page.keyboard.press("Backspace"); eq(t + "Backspace on a comma steps over it", [await val(page, "#land-a"), await caret()].join(" "), "45,000 2");
    await page.keyboard.press("Backspace"); eq(t + "then takes the digit", await val(page, "#land-a"), "4,000");
    await put(1); await page.keyboard.press("Delete"); eq(t + "Delete on a comma steps over it", [await val(page, "#land-a"), await caret()].join(" "), "4,000 2");
    await page.fill("#land-a", "Rs. 4000/-"); eq(t + "a pasted figure", await val(page, "#land-a"), "4,000");
    await page.fill("#land-r", "3200"); await page.fill("#fa0", "2915"); await page.fill("#fr0", "2100");
    await page.click("[data-add-floor]"); await page.fill("#fa1", "1595"); await page.fill("#fr1", "2000"); await page.click("[data-add-floor]"); await page.fill("#fa2", "2915"); await page.fill("#fr2", "2100");
    eq(t + "commas in the floors too", [await val(page, "#fa1"), await val(page, "#fr1")].join(" "), "1,595 2,000");
    const edit = async (n, name, key) => { await page.click(`[data-floor]:nth-of-type(${n}) [data-edit-name]`); if (name) await page.keyboard.type(name); else await page.keyboard.press("Delete"); if (key) await page.keyboard.press(key); };
    await edit(1, "Basement", "Enter"); eq(t + "Edit: a Basement, then the Ground floor", await shown(), "Basement|Ground floor|First floor");
    eq(t + "Enter in the name box does not calculate", await page.locator("[data-result]").isVisible(), false);
    eq(t + "the focus is back on Edit", await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Change the name of Basement");
    await edit(3, "Shed"); await page.click("[data-floor]:nth-of-type(3) [data-save-name]"); eq(t + "Save the name", await shown(), "Basement|Ground floor|Shed");
    await edit(3, "Other", "Escape"); eq(t + "Escape keeps the old name", await shown(), "Basement|Ground floor|Shed");
    await edit(3, "", ""); await page.click("#yr"); eq(t + "an empty box gives the standard name back", await shown(), "Basement|Ground floor|First floor");
    await page.fill("#yr", "2020"); await page.click("[data-add-amenity]"); await page.fill("#an0", "Compound wall"); await page.fill("#av0", "300000");
    await page.click("text=Calculate the value"); eq(t + "the value", await txt(page, "[data-total]"), "\u20B92,71,08,500");
    eq(t + "the lines carry the commas", await txt(page, ".tl-how-row .tl-how-h"), "4,000 Sq. Ft \u00D7 \u20B93,200 per Sq. Ft");
    eq(t + "ten free to begin with", await txt(page, "[data-left]"), "10 free downloads, counted only on this phone or computer."); eq(t + "nothing kept before the first", await page.evaluate(() => localStorage.length), 0);
    const get = async () => { const [d] = await Promise.all([page.waitForEvent("download"), page.click("[data-download]")]); await page.waitForFunction(() => /^Saved/.test(document.querySelector("[data-get-said]").textContent)); return d; };
    await page.fill("#sum-name", "Plot 14, Vidyanagar"); const d = await get(), file = `${OUT}/summary_${width}.pdf`; await d.saveAs(file);
    eq(t + "the PDF's name", d.suggestedFilename(), "Maulya estimate Plot 14 Vidyanagar 18 Dec 2026.pdf"); check(t + "it is a PDF", fs.readFileSync(file).slice(0, 5).toString() === "%PDF-");
    eq(t + "nine left", await txt(page, "[data-left]"), "9 free downloads left on this phone or computer.");
    await get(); eq(t + "the same one again is not counted", await txt(page, "[data-left]"), "9 free downloads left on this phone or computer.");
    // Chrome stops a tab that takes more than ten files in a moment, so the count is set to nine here and the tenth is a real one
    await page.evaluate(() => { const k = JSON.parse(localStorage.getItem("maulya-tools-pdfs")); localStorage.setItem("maulya-tools-pdfs", JSON.stringify({ n: 9, last: k.last })); });
    await page.fill("#land-r", "3300"); eq(t + "one left", await txt(page, "[data-left]"), "1 free download left on this phone or computer."); await get();
    check(t + "the tenth can be taken again", await page.locator("[data-get]").isVisible());
    await page.fill("#land-r", "5000"); check(t + "after ten, a new one shows the sign-up box, not the button", !(await page.locator("[data-get]").isVisible()) && await page.locator("[data-more]").isVisible());
    eq(t + "calculating stays free", await txt(page, "[data-total]"), "\u20B93,43,08,500");
    eq(t + "only the count is kept", await page.evaluate(() => Object.keys(localStorage).join()), "maulya-tools-pdfs"); check(t + "and no figure in it", !(await page.evaluate(() => localStorage.getItem("maulya-tools-pdfs"))).match(/4,?000|Plot/));
    await page.screenshot({ path: `${OUT}/estimator_${width}_after_ten.png`, fullPage: true });
    eq(t + "no console error", errs.join(" | "), ""); await ctx.close();
  }
  {
    // a name in Kannada: the browser draws it, and the PDF carries it as a picture
    const { ctx, page, errs } = await open(1280, "/tools/");
    await page.fill("#land-a", "1000"); await page.fill("#land-r", "1000"); await page.click("text=Calculate the value"); await page.fill("#sum-name", "\u0CAE\u0CA8\u0CC6"); // the word for house
    const [d] = await Promise.all([page.waitForEvent("download"), page.click("[data-download]")]); await d.saveAs(`${OUT}/summary_kannada.pdf`);
    check("a Kannada name is in the PDF as a picture", fs.readFileSync(`${OUT}/summary_kannada.pdf`).includes("/DCTDecode")); eq("Kannada: no console error", errs.join(" | "), ""); await ctx.close();
  }

  // ===== the estimator at the widths, and the converter =====
  for (const width of [320, 360, 390, 768, 1024, 1280]) {
    for (const url of ["/tools/", "/tools/unit-converter/"]) {
      const { ctx, page, errs } = await open(width, url);
      if (url === "/tools/") {
        await type(page, "#land-a", "2,400"); await type(page, "#land-r", "5,900"); await type(page, "#fa0", "1,800"); await type(page, "#fr0", "2,200"); await type(page, "#yr", "2016");
        await page.click("[data-add-amenity]"); await type(page, "#an0", "Sump and overhead tank"); await type(page, "#av0", "85,000");
        await page.click('[data-unit="acre"]'); await page.click('[data-unit="sqft"]'); await page.click("text=Calculate the value");
      } else { await type(page, "#area-v", "2,400"); await page.selectOption("#area-t", "acre"); await type(page, "#rate-v", "2,000"); await page.selectOption("#rate-t", "ha"); }
      await page.waitForTimeout(300);
      const m = await page.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
        const inText = (a) => !!a.closest("p, li") && !a.closest(".tl-cream-go, .foot-nav, .nav, .btn, .tl-tabs");
        const small = [...document.querySelectorAll("main button, main input, main select, main a, .top a, .top button, .foot a")].filter((e) => vis(e) && !inText(e) && !e.classList.contains("skip") && !(e.closest(".nav-panel") && getComputedStyle(e.closest(".nav-panel")).display === "none") && e.getBoundingClientRect().height < 43.5).map((e) => e.tagName + "." + e.className + " " + Math.round(e.getBoundingClientRect().height) + " " + (e.innerText || e.id).slice(0, 20));
        const noLabel = [...document.querySelectorAll("main input, main select")].filter((e) => !(e.id && document.querySelector('label[for="' + e.id + '"]')) && !e.getAttribute("aria-label")).map((e) => e.id || e.name);
        const smallFont = [...document.querySelectorAll("main input, main select")].filter((e) => vis(e) && parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id);
        const out = [...document.querySelectorAll("body *")].filter((e) => vis(e) && e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== "fixed" && !e.closest(".skip")).slice(0, 4).map((e) => e.tagName + "." + e.className);
        const clipped = [...document.querySelectorAll(".tl-total-v, .tl-result-v, .tl-how-v, .tl-all-row b, .tl-how-row, .tl-all-row, .tl-total, .tl-result, .tl-input, .tl-card")].filter((e) => vis(e) && e.scrollWidth > e.clientWidth + 1).map((e) => e.className);
        const unitBreaks = [...document.querySelectorAll(".tl-nowrap")].filter((e) => e.getClientRects().length !== 1).length;
        const heads = [...document.querySelectorAll("h1,h2,h3")].map((h) => +h.tagName[1]); let order = true; for (let i = 1; i < heads.length; i++) if (heads[i] - heads[i - 1] > 1) order = false;
        return { sw: document.documentElement.scrollWidth, iw: innerWidth, small, noLabel, smallFont, out, clipped, unitBreaks, order, h1: document.querySelectorAll("h1").length, live: document.querySelectorAll("[aria-live]").length };
      });
      const tag = `${width} ${url}`;
      check(tag + ": nothing scrolls sideways", m.sw <= m.iw && m.out.length === 0, JSON.stringify({ sw: m.sw, iw: m.iw, out: m.out }));
      check(tag + ": every touch target is at least 44 px tall", m.small.length === 0, m.small.join(" ; "));
      check(tag + ": a label on every box", m.noLabel.length === 0, m.noLabel.join(","));
      check(tag + ": inputs at 16 px or more", m.smallFont.length === 0, m.smallFont.join(","));
      check(tag + ": no figure runs out of its box", m.clipped.length === 0, m.clipped.join(","));
      check(tag + ": a unit never breaks across lines", m.unitBreaks === 0);
      check(tag + ": heading order, one h1, a live region", m.order && m.h1 === 1 && m.live >= 1);
      eq(tag + ": no console error", errs.join(" | "), "");
      await page.screenshot({ path: `${OUT}/${url.includes("converter") ? "converter" : "estimator"}_${width}.png`, fullPage: true });
      if (width === 390 && url === "/tools/") {
        const a = await page.locator(".tl-aside").boundingBox(), f = await page.locator(".tl-form").boundingBox();
        check("390: the value is below the form", a.y >= f.y + f.height - 1, JSON.stringify({ a, f }));
      }
      if (width === 1280 && url === "/tools/") {
        const a = await page.locator(".tl-aside").boundingBox(), f = await page.locator(".tl-form").boundingBox();
        check("1280: the value is a column beside the form", a.x >= f.x + f.width - 1 && Math.abs(a.y - f.y) < 400, JSON.stringify({ a, f }));
      }
      await ctx.close();
    }
  }

  // ===== the converter's figures, typed into the page =====
  {
    const { ctx, page, errs } = await open(1280, "/tools/unit-converter/");
    eq("converter: h1", await txt(page, "h1"), "Unit converter"); eq("converter: tab current", await txt(page, '.tl-tabs a[aria-current="page"]'), "Unit converter");
    eq("converter: the header's Tools link is current", await txt(page, '.nav a[aria-current="page"]'), "Tools");
    eq("converter: lead", await txt(page, ".tl-head .lead"), "Areas and rates, between any two units. Free to use, and nothing you type leaves this page.");
    eq("converter: the swap button's name", await page.locator('[data-swap="area"]').getAttribute("aria-label"), "Swap the two units");
    eq("converter: the units in the From box", (await page.locator("#area-f option").allInnerTexts()).join("|"), "Sq. Ft|Sq. M|Sq. Yd (gaj)|Acre|Gunta|Cent|Hectare");
    eq("converter: opens at 2,400 Sq. Ft", await val(page, "#area-v"), "2,400");
    eq("converter: area result", await txt(page, '[data-half="area"] .tl-result'), "2,400 Sq. Ft is\n222.97 Sq. M");
    eq("converter: area list heading", await txt(page, '[data-half="area"] .tl-all-h'), "2,400 Sq. Ft in every unit");
    const list = async (k) => (await page.locator(`[data-half="${k}"] .tl-all-row`).evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\n+/g, " ")))).join(" | ");
    eq("converter: area in every unit", await list("area"), "Sq. M 222.97 | Sq. Yd (gaj) 266.67 | Acre 0.0551 | Gunta 2.2039 | Cent 5.5096 | Hectare 0.0223");
    eq("converter: rate result", await txt(page, '[data-half="rate"] .tl-result'), "\u20B92,000 per Sq. Ft is\n\u20B921,527.82 per Sq. M");
    eq("converter: rate in every unit", await list("rate"), "Per Sq. M \u20B921,527.82 | Per Sq. Yd (gaj) \u20B918,000 | Per Acre \u20B98,71,20,000 | Per Gunta \u20B921,78,000 | Per Cent \u20B98,71,200 | Per Hectare \u20B921,52,78,208.33");
    eq("converter: the note on rates", await txt(page, '[data-half="rate"] .tl-sub'), "A rate per one unit, as a rate per another. For example \u20B92,000 per Sq. Ft, per Sq. M.");
    // typing and swapping
    await page.fill("#area-v", ""); await page.click("#area-v"); await page.keyboard.type("250000"); eq("converter: the commas come while typing", await val(page, "#area-v"), "2,50,000");
    await page.locator("#area-v").fill("1,00,000"); await page.waitForTimeout(700);
    eq("converter: follows the typing", await txt(page, '[data-half="area"] .tl-result'), "1,00,000 Sq. Ft is\n9,290.3 Sq. M");
    await page.click('[data-swap="area"]');
    eq("converter: swap", [await page.locator("#area-f").inputValue(), await page.locator("#area-t").inputValue()].join("|"), "sqm|sqft");
    eq("converter: swapped result", await txt(page, '[data-half="area"] .tl-result'), "1,00,000 Sq. M is\n10,76,391.04 Sq. Ft");
    await page.locator("#area-v").fill(""); await page.waitForTimeout(700);
    eq("converter: nothing typed shows a dash", await txt(page, '[data-half="area"] .tl-result-v'), "\u2014 Sq. Ft");
    await page.locator("#rate-v").fill("\u20B92,000"); await page.selectOption("#rate-t", "acre"); await page.waitForTimeout(700);
    eq("converter: a rate typed with the rupee sign", await txt(page, '[data-half="rate"] .tl-result'), "\u20B92,000 per Sq. Ft is\n\u20B98,71,20,000 per Acre");
    check("converter: the unit stays whole", await page.locator(".tl-nowrap").first().evaluate((e) => getComputedStyle(e).whiteSpace === "nowrap"));
    eq("converter: the figures used", (await page.locator(".tl-figs-list li").allInnerTexts()).join(" | "), "1 Sq. M = 10.7639 Sq. Ft | 1 Sq. Yd (gaj) = 9 Sq. Ft | 1 Acre = 43,560 Sq. Ft | 1 Acre = 40 Gunta = 100 Cent | 1 Gunta = 1,089 Sq. Ft | 1 Cent = 435.6 Sq. Ft | 1 Hectare = 10,000 Sq. M | 1 Hectare = 2.4711 Acre");
    eq("converter: the exact-acre note", await txt(page, ".tl-figs .tl-fine"), "The exact acre is used (4,046.8564224 Sq. M), the same as in Maulya's reports. Results are shown to 2 decimal places, or 4 for acres, guntas, cents and hectares.");
    // the keyboard: Tab reaches every control, in order
    await page.goto(base + "/tools/unit-converter/"); const order = [];
    await page.locator("#area-v").focus();
    for (let i = 0; i < 6; i++) { await page.keyboard.press("Tab"); order.push(await page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute("data-swap") || document.activeElement.tagName)); }
    eq("converter: Tab order", order.join(","), "area-f,area,area-t,rate-v,rate-f,rate");
    eq("no console error", errs.join(" | "), "");
    await ctx.close();
  }

  // ===== every page: the Tools link; every Apply link on the two tools pages =====
  {
    const { ctx, page } = await open(1280, "/");
    const pages = ["/", "/product/", "/for-whom/", "/pricing/", "/about/", "/early-access/", "/early-access/apply/", "/blog/", "/survey/", "/privacy/", "/terms/", "/404.html", "/tools/", "/tools/unit-converter/"];
    for (const p of pages) {
      await page.goto(base + p, { waitUntil: "load" });
      if (p === "/survey/") { check(p + ": (the Survey is its own full-screen page)", true); continue; }
      eq(p + ": Tools link in the header", await page.locator('.top .nav a[href="/tools/"]').count(), 1);
    }
    for (const p of ["/tools/", "/tools/unit-converter/"]) {
      await page.goto(base + p, { waitUntil: "load" });
      const links = await page.locator("a").evaluateAll((as) => as.filter((a) => /Apply for early access|Join the waiting list/.test(a.textContent)).map((a) => a.getAttribute("href")));
      check(p + ": at least 3 Apply links", links.length >= 3, links.length);
      // MLP/ARK-1941 (Sat 19 Dec 2026), the three answers for this changed check (it was "?src=tools", MLP/ARK-1929):
      //  1. What it protects: every Apply link on the Tools pages goes to the application page, and to nothing else.
      //  2. Where the code still protects it: src/pages/tools-parts.mjs toolsLinks() -> links(cfg) (build/layout.mjs apply(), no tag); this
      //     check still asks every link to be exactly that address.
      //  3. Why "?src=tools" is no longer what the product means: the launch patch part 6, Shrinivas's brief of Sat 19 Dec 2026 12:38
      //     (MAULYA_SITE_LAUNCH_PATCH_FOR_LW_2026-12-19.md, "Nothing on the site adds ?src=... to a link that a visitor can see or copy. (The
      //     tracker's tags come only with the tracker build, after the deploy.)"), OK'd by him in main chat #43 at 12:5x.
      check(p + ": every Apply link goes to /early-access/apply/ (no ?src=)", links.every((h) => h === "/early-access/apply/"), JSON.stringify(links));
      eq(p + ": the closing band's words", await page.locator(".tl-band").innerText().then((t) => t.replace(/\s+/g, " ").replace(/ Apply for early access$/, "")), "Every file, report and payment of your firm in one place. Free until 31 March 2027 for founding firms.");
      eq(p + ": the site's footer is there", await page.locator("footer.foot").count(), 1);
    }
    // the Apply link opens the form (MLP/ARK-1941: with no ?src=; the three answers are above)
    await page.goto(base + "/tools/"); await page.locator(".tl-band a.btn-gold").click(); await page.waitForLoadState("load");
    eq("the Apply link opens the application page, with no ?src=", new URL(page.url()).pathname + new URL(page.url()).search, "/early-access/apply/");
    await ctx.close();
    // a phone's menu carries the Tools link
    const m = await open(390, "/about/");
    await m.page.click(".menu-btn");
    check("phone: the Tools link is in the menu", await m.page.locator('#site-nav a[href="/tools/"]').isVisible());
    const h = await m.page.locator('#site-nav a[href="/tools/"]').boundingBox(); check("phone: its target is 44 px tall", h.height >= 43.5, h.height);
    await m.ctx.close();
    // no script: the page is the title and the tabs only
    const n = await open(1280, "/tools/", { noscript: true });
    eq("no script: the form is not shown", await n.page.locator(".tl-layout").isVisible(), false);
    await n.ctx.close();
  }

  eq("nothing left the Tools pages: no request but to the site itself", outside.join(" "), "");
  console.log("(the other pages, not part of this task, asked outside the site for: " + [...new Set(outsideOther)].join(" ") + ")");
  await browser.close(); server.close();
  console.log(`\n${ok} checks ok, ${bad} failed. Pictures in ${OUT}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
