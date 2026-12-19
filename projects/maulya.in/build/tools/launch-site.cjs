// MLP/ARK-1941 (Lane LW, Sat 19 Dec 2026), cut to Stage 1 as Shrinivas revised it at 13:2x by MLP/ARK-1943: the launch patch checked in Chrome.
// `node build/tools/launch-site.cjs <outdir> [site folder] [shots folder]` (default dist/live; PW=<path to playwright>; run it through heavy.sh).
// It serves the built site itself on 127.0.0.1 and answers https://app.maulya.in/** itself (the counts), so nothing reaches the real server;
// any other request outside is listed and fails the run. What it checks: the early-access band (word for word), the offer box, the trial line
// under the buttons, "What your office gets" on the right at 1280 px and below the buttons at 390 px, the reports note, About's names, Home's
// Tools band, no ?src= on any link, nothing sideways at 320/390/768/1280/1440. With a shots folder it writes the eight pictures for Shrinivas
// (13:36: his IBBI number on About and Home's hero phone with a thin bezel added).
// The slideshow and the survey's words are Stage 2 (branch maulya-site/2026-12-19-launch), so they are not checked here.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require(process.env.PW || (process.env.HOME || "") + "/V3-lanes/laneI-inspect/node_modules/playwright");
const OUT = process.argv[2] || "/tmp/launch-site", ROOT = path.resolve(process.argv[3] || path.join(__dirname, "..", "..", "dist", "live"));
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpeg": "image/jpeg", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".xml": "application/xml", ".ico": "image/x-icon" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("no"); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass++; else fail++; console.log((cond ? "  ok   " : "  FAIL ") + name + (cond || extra === undefined ? "" : "  " + (typeof extra === "string" ? extra : JSON.stringify(extra)))); };
const eq = (name, got, want) => ok(name, got === want, { got, want });
const norm = (t) => String(t).replace(/\s+/g, " ").trim();

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const outside = [];
  async function open(width, url, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: opts.height || (width < 600 ? 844 : 900) }, hasTouch: !!opts.touch, isMobile: !!opts.touch, reducedMotion: opts.reduce ? "reduce" : "no-preference", javaScriptEnabled: opts.js !== false });
    await ctx.route("**/*", (r) => {
      const u = r.request().url();
      if (u.startsWith(base)) return r.continue();
      if (u.startsWith("https://app.maulya.in/")) return r.fulfill({ status: 201, contentType: "application/json", body: "{}", headers: { "access-control-allow-origin": "*" } });
      outside.push(u); return r.abort();
    });
    const page = await ctx.newPage();
    if (opts.clock) await page.clock.install();
    await page.goto(base + url, { waitUntil: "load" });
    return { ctx, page };
  }

  console.log("\n== 1 · The early-access page (the brief's part 1 and part 5a, word for word)");
  {
    const { ctx, page } = await open(1280, "/early-access/");
    const head = page.locator(".page-head");
    eq("small label", norm(await head.locator(".kicker").innerText()), "Early access · for valuation firms");
    eq("heading", norm(await page.locator("h1").innerText()), "Maulya: office software for valuers, built by a practising valuer.");
    eq("one h1", await page.locator("h1").count(), 1);
    eq("lead", norm(await head.locator(".lead").innerText()), "One place for every bank valuation file: the site visit on your engineer's phone, the report in the bank's own format, your approval, the invoice and the payment.");
    eq("the offer box, line 1 (bold)", norm(await head.locator(".ea-offer p strong").innerText()), "Founding firms: free until 31 March 2027, then 30% off for 3 years.");
    eq("the offer box, line 2", norm(await head.locator(".ea-offer p").nth(1).innerText()), "No card and no payment to apply. Your firm's files stay your firm's.");
    const btns = await head.locator(".actions a").evaluateAll((as) => as.map((a) => [a.textContent.trim(), a.getAttribute("href"), a.className]));
    eq("buttons", JSON.stringify(btns), JSON.stringify([["Apply for early access", "/early-access/apply/", "btn btn-gold"], ["See how it works", "/product/", "btn btn-line"]]));
    eq("the panel's heading, inside the band", norm(await head.locator(".ea-gets h2").innerText()), "What your office gets");
    eq("the small line under the buttons", norm(await head.locator(".actions + .ea-trial").innerText()), "Any other firm can apply for a free 15-day trial, with 15 more days when it sends us a short survey.");
    const box = await head.locator(".ea-offer").evaluate((e) => getComputedStyle(e).borderTopColor);
    eq("the offer box has a gold edge", box, "rgb(218, 159, 52)");
    const side = await page.evaluate(() => { const m = document.querySelector(".ea-main").getBoundingClientRect(), g = document.querySelector(".ea-gets").getBoundingClientRect(); return g.left >= m.right && g.top < m.bottom; });
    ok("1280 px: the panel is on the right of the words", side);
    eq("the four ticks", JSON.stringify(await page.locator(".ea-ticks li").evaluateAll((ls) => ls.map((l) => l.textContent.trim()))), JSON.stringify([
      "Site visits filled on the engineer's phone, with photos and location", "Report figures worked out, and the bank's format filled in for you",
      "You check and approve, even on your phone", "Every file, fee and pending payment in one list"]));
    const body = norm(await page.locator("main").innerText());
    ok("the trial line is still in step 3 (\"Free to start\")", norm(await page.locator(".steps li").nth(2).innerText()).endsWith("Any other firm can apply for a free 15-day trial, with 15 more days when it sends us a short survey."));
    ok("the reports note carries the Terms 6.2 exception", body.includes("Nothing from one firm's reports ever reaches another firm. That includes market and guideline rates, values, comparables and suggestions, unless your firm's owner chooses to share something, such as the map of nearby valuations."));
    ok("\"Apply for early access to Maulya.\" is gone", !body.includes("Apply for early access to Maulya."));
    await page.screenshot({ path: path.join(OUT, "early-access-1280.png"), fullPage: true });
    await ctx.close();
    const ph = await open(390, "/early-access/", { touch: true });
    const below = await ph.page.evaluate(() => { const a = document.querySelector(".page-head .ea-trial").getBoundingClientRect(), g = document.querySelector(".ea-gets").getBoundingClientRect(); return g.top >= a.bottom; });
    ok("390 px: the panel is below the buttons and the trial line", below);
    await ph.ctx.close();
  }

  console.log("\n== 2 · About (part 2)");
  {
    const { ctx, page } = await open(1280, "/about/");
    eq("the founders' headings", JSON.stringify(await page.locator(".founder h2").evaluateAll((hs) => hs.map((h) => h.textContent.trim()))), JSON.stringify(["Er. Shrinivas Kagadal", "Dr. Sriram Kagadal"]));
    const t = await page.locator("main").innerText();
    ok("no \"MBBS\" and no \"NMC 2018\"", !/MBBS|NMC 2018/.test(t));
    eq("his second line", norm(await page.locator(".founder .creds").nth(1).innerText()), "Founder and Lead Engineer, Not Alone Studios");
    eq("Shrinivas's lines stay, his IBBI number after them (13:36)", norm(await page.locator(".founder .creds").nth(0).innerText()), "B.E. (Civil), M.Tech (CTM), A.M.I.E., C.Engg (I) Registered Valuer, ICMAI RVO/L&B/00075 IBBI/RV/05/2026/16081");
    await ctx.close();
  }

  console.log("\n== 3 · Home's Tools band (part 4)");
  {
    const { ctx, page } = await open(1280, "/");
    const band = page.locator(".home-tools");
    eq("heading", norm(await band.locator("h2").innerText()), "Free tools for valuers");
    ok("it comes right after the hero", await page.evaluate(() => { const h = document.querySelector("main > .hero"); return !!h && h.nextElementSibling === document.querySelector(".home-tools"); }));
    const cards = await band.locator(".home-tool").evaluateAll((cs) => cs.map((c) => [c.querySelector("h3").textContent.trim(), c.querySelector("p").textContent.trim(), c.querySelector("a").textContent.trim(), c.querySelector("a").getAttribute("href")]));
    eq("the two cards", JSON.stringify(cards), JSON.stringify([
      ["Property value estimator", "Land and building, worked out the way a bank valuation report does it.", "Use the value estimator", "/tools/"],
      ["Unit converter", "Areas and rates, between any two units.", "Use the converter", "/tools/unit-converter/"]]));
    for (const w of [1280, 390]) {
      await page.setViewportSize({ width: w, height: w < 600 ? 844 : 900 });
      const f = await page.locator(".hero-stage .frame-phone").evaluate((e) => { const c = getComputedStyle(e), i = e.querySelector("img"); return { pad: parseFloat(c.paddingTop), rad: parseFloat(c.borderTopLeftRadius), w: e.getBoundingClientRect().width, src: i.currentSrc.split("/").pop() }; });
      ok(w + " px: the hero phone's bezel is thin (padding at most 5 px, under 3% of its width)", f.pad <= 5 && f.pad / f.w < 0.03, f);
      ok(w + " px: its corners are rounded in step with its size (radius 12% to 18% of its width)", f.rad / f.w >= 0.12 && f.rad / f.w <= 0.18, f);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.click(".home-tool a[href='/tools/']"); await page.waitForLoadState("load");
    eq("the estimator's button opens /tools/", new URL(page.url()).pathname, "/tools/");
    await ctx.close();
  }

  console.log("\n== 5 · No ?src= on any link, every page (part 6)");
  {
    const { ctx, page } = await open(1280, "/");
    for (const p of ["/", "/product/", "/for-whom/", "/pricing/", "/about/", "/early-access/", "/early-access/apply/", "/blog/", "/survey/", "/privacy/", "/terms/", "/404.html", "/tools/", "/tools/unit-converter/"]) {
      await page.goto(base + p, { waitUntil: "load" });
      const bad = await page.evaluate(() => Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href")).filter((h) => /[?&]src=/.test(h)));
      ok(p + ": no link carries ?src=", bad.length === 0, bad);
    }
    await ctx.close();
  }

  console.log("\n== 6 · Nothing scrolls sideways (320, 390, 768, 1280, 1440)");
  for (const w of [320, 390, 768, 1280, 1440]) {
    const { ctx, page } = await open(w, "/", { touch: w < 600 });
    const wide = [];
    for (const p of ["/", "/product/", "/early-access/", "/about/", "/survey/", "/tools/", "/tools/unit-converter/", "/early-access/apply/", "/pricing/", "/for-whom/"]) {
      await page.goto(base + p, { waitUntil: "load" });
      const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (d > 0) wide.push(p + " +" + d + "px");
    }
    ok(w + " px: no page wider than the screen", wide.length === 0, wide);
    if (w === 390 || w === 1280) for (const p of ["/", "/early-access/", "/about/"]) { await page.goto(base + p, { waitUntil: "load" }); await page.screenshot({ path: path.join(OUT, (p.replace(/\//g, "_") || "_") + w + ".png"), fullPage: true }); }
    await ctx.close();
  }

  const SHOTS = process.argv[4];
  if (SHOTS) {
    console.log("\n== 7 · The pictures for Shrinivas (" + SHOTS + ")");
    fs.mkdirSync(SHOTS, { recursive: true });
    const sets = [["early-access", "/early-access/", ".page-head"], ["about-names", "/about/", ".founders, main"], ["home-tools", "/", ".home-tools"], ["home-hero", "/", ".hero"]];
    for (const [name, url, sel] of sets) for (const [w, kind] of [[1280, "computer"], [390, "phone"]]) {
      const { ctx, page } = await open(w, url, { touch: w < 600 });
      await page.evaluate(async () => { document.querySelectorAll("img[loading=lazy]").forEach((i) => { i.loading = "eager"; }); await Promise.all(Array.from(document.images).map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))); if (document.fonts) await document.fonts.ready; });
      let el = page.locator(name === "about-names" ? ".founder" : sel).first();
      if (name === "about-names") {
        const r = await page.evaluate(() => { const fs = document.querySelectorAll(".founder"); const a = fs[0].getBoundingClientRect(), b = fs[fs.length - 1].getBoundingClientRect(); return { y: a.top + scrollY - 16, h: b.bottom - a.top + 32 }; });
        await page.setViewportSize({ width: w, height: Math.max(r.y + r.h + 40, w < 600 ? 844 : 900) | 0 });
        await page.evaluate(() => document.querySelectorAll(".founder img").forEach((i) => i.scrollIntoView()));
        await page.waitForFunction(() => Array.from(document.querySelectorAll(".founder img")).every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15000 });
        await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
        ok(kind + ": both founders' photos loaded", await page.evaluate(() => Array.from(document.querySelectorAll(".founder img")).every((i) => i.naturalWidth > 0)));
        await page.screenshot({ path: path.join(SHOTS, name + "-" + kind + ".png"), clip: { x: 0, y: Math.max(0, r.y), width: w, height: r.h } });
      } else {
        // the band with the site header above it, as a visitor first sees it
        const r = await el.evaluate((e) => { const b = e.getBoundingClientRect(); return { y: b.top + scrollY, h: b.height }; });
        const top = name === "early-access" || name === "home-hero" ? 0 : r.y;
        await page.setViewportSize({ width: w, height: Math.ceil(r.y + r.h + 40) });
        await page.screenshot({ path: path.join(SHOTS, name + "-" + kind + ".png"), clip: { x: 0, y: top, width: w, height: Math.ceil(r.y + r.h - top) } });
      }
      ok(name + "-" + kind + ".png written", fs.existsSync(path.join(SHOTS, name + "-" + kind + ".png")));
      await ctx.close();
    }
  }

  ok("no request left the local site (app.maulya.in answered here)", outside.filter((u) => !/fonts\.(googleapis|gstatic)\.com/.test(u)).length === 0, outside);
  if (outside.length) console.log("  (loaded from elsewhere and refused: " + [...new Set(outside.map((u) => new URL(u).host))].join(", ") + ")");
  await browser.close(); server.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); server.close(); process.exit(2); });
