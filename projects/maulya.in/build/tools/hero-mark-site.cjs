// MLP/ARK-1905 (Lane LW, 18 Dec 2026): Home's hero mark. Checks, in Chromium and WebKit, at 360 and 1280 px:
//  - the mark is there, sized, and named "Maulya" (one img), and the header keeps the still lockup;
//  - the approved Drop + Settle runs ONCE (every running animation has iterations 1), and after it ends nothing runs and the mark
//    looks exactly like the still mark (the same element with the approved "paused" class, screenshot compared pixel for pixel);
//  - with "reduce motion" on, nothing runs from the start (no drop, no breathe) and the mark is the still mark;
//  - no sideways scroll.
//   node hero-mark-site.cjs <outdir> [base, default http://127.0.0.1:8768]
// Playwright: PW=<path to playwright>. Nothing here sends anything anywhere: https://app.maulya.in/** is answered with 204 by the script.
const pw = require(process.env.PW || (process.env.HOME || process.env.USERPROFILE) + "/V3/node_modules/playwright");
const fs = require("fs");
const OUT = process.argv[2];
const BASE = process.argv[3] || "http://127.0.0.1:8768";
let bad = 0;
const ok = (what, cond, extra) => { if (!cond) bad++; console.log((cond ? "  ok   " : "  FAIL ") + what + (extra ? "  " + extra : "")); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const running = (page) => page.evaluate(() => document.querySelector(".hero-mark").getAnimations({ subtree: true }).filter((a) => a.playState === "running").map((a) => a.effect.getComputedTiming().iterations));
async function still(page) {
  // the same mark with the approved paused class: the exact still mark
  await page.evaluate(() => document.querySelector(".hero-mark").classList.add("maulya-loader--paused"));
  await sleep(100);
  const shot = await page.locator(".hero-mark").screenshot();
  await page.evaluate(() => document.querySelector(".hero-mark").classList.remove("maulya-loader--paused"));
  return shot;
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const name of ["chromium", "webkit"]) {
    let browser;
    try { browser = await pw[name].launch(); } catch (e) { console.log(`  skip ${name}: ${String(e).split("\n")[0]}`); continue; }
    for (const width of [360, 1280]) {
      for (const reduced of [false, true]) {
        const tag = `${name} ${width}px${reduced ? " reduced motion" : ""}`;
        const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: reduced ? "reduce" : "no-preference" });
        await ctx.route("https://app.maulya.in/**", (r) => r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*" } }));
        const page = await ctx.newPage();
        const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
        await page.goto(BASE + "/", { waitUntil: "load" });
        const box = await page.locator(".hero-mark svg").boundingBox();
        ok(`${tag}: the mark is in the hero, 120 x 75`, !!box && Math.round(box.width) === 120 && Math.round(box.height) === 75, JSON.stringify(box));
        ok(`${tag}: named "Maulya" as one image`, (await page.locator('.hero-mark[role="img"][aria-label="Maulya"]').count()) === 1);
        ok(`${tag}: the header keeps the still lockup`, (await page.locator(".brand img.brand-img").getAttribute("src")) === "/assets/brand/maulya-lockup-no-tagline.svg");
        const r0 = await running(page);
        if (reduced) ok(`${tag}: nothing runs from the start`, r0.length === 0, JSON.stringify(r0));
        else ok(`${tag}: Drop + Settle runs, once (every animation has 1 iteration)`, r0.length > 0 && r0.every((n) => n === 1), JSON.stringify(r0));
        if (!reduced) { await sleep(2600); await page.locator(".hero-mark").screenshot({ path: `${OUT}/mid__${name}_${width}.png` }); await sleep(2900); }
        else await sleep(300);
        const r1 = await running(page);
        ok(`${tag}: ${reduced ? "still nothing runs" : "after 5.5 s nothing runs any more"}`, r1.length === 0, JSON.stringify(r1));
        const now = await page.locator(".hero-mark").screenshot({ path: `${OUT}/rest__${name}_${width}${reduced ? "_reduced" : ""}.png` });
        const exact = await still(page);
        ok(`${tag}: it rests on the exact still mark (pixel for pixel)`, Buffer.compare(now, exact) === 0);
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        ok(`${tag}: no sideways scroll`, !sideways);
        ok(`${tag}: no page error`, errs.length === 0, errs.join("; "));
        if (!reduced) await page.screenshot({ path: `${OUT}/home-top__${name}_${width}.png` });
        await ctx.close();
      }
    }
    await browser.close();
  }
  console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  process.exit(bad ? 1 : 0);
})();
