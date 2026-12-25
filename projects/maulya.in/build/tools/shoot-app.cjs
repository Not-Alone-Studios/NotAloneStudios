// Usage: node shoot.cjs <outdir> <listfile.json>
// list: [{name, path, w, h, mobile, fullPage, waitMs, scale, webp, click, scrollY}] and, since MLP/ARK-2107:
//   click may be a list, each a selector or {role, name, nth}; scrollTo + at: this selector's top at `at` px, also inside a scrolling panel;
//   clip [x, y, w, h]: only that part of the screen, or of the whole page with fullPage (keep it 16:10: layout.mjs's shot() draws every desk picture at 1440 x 900);
//   now: the browser's clock ("2026-11-02T10:40:00+05:30"), so "In this step for 5 days" fits the sample's own dates.
// The Studio link (Maulya's own team only: v3/shell/copy.ts) is hidden: no firm ever sees it.
// Playwright from the app repo's checkout (PW=<path> to use another one; ~/V3-lanes/site-shots is gone, 8 Nov)
const { chromium } = require(process.env.PW || process.env.HOME + "/V3/node_modules/playwright");
const fs = require("fs");
const BASE = process.env.BASE || "http://127.0.0.1:5189";
(async () => {
  const [out, listFile] = process.argv.slice(2);
  const list = JSON.parse(fs.readFileSync(listFile, "utf8"));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  for (const s of list) {
    const ctx = await browser.newContext({
      viewport: { width: s.w || 1440, height: s.h || 900 },
      deviceScaleFactor: s.scale || 2, isMobile: !!s.mobile, hasTouch: !!s.mobile,
      timezoneId: "Asia/Kolkata", locale: "en-IN", reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    if (s.now) await page.clock.setFixedTime(new Date(s.now));
    // "Later" and, since the arrival window can hold several files, "Later for all" (MLP/ARK-2107)
    const later = async () => { for (let i = 0; i < 3; i++) {
      const b = page.getByRole("button", { name: /^Later( for all)?$/ });
      if (await b.count() && await b.first().isVisible()) { await b.first().click(); await page.waitForTimeout(400); } else break;
    } };
    const errs = [];
    page.on("pageerror", e => errs.push(String(e).slice(0, 200)));
    try {
      await page.goto(BASE + s.path, { waitUntil: "networkidle", timeout: 45000 });
      await page.waitForTimeout(s.waitMs || 1200);
      await page.addStyleTag({ content: 'a[href="/studio"],a[href^="/studio?"],a[href^="/studio/"]{display:none!important}' });
      await later();
      for (const c of [].concat(s.click || [])) {
        const el = typeof c === "string" ? page.locator(c) : page.getByRole(c.role, { name: new RegExp(c.name) });
        await el.nth(c.nth || 0).click(); await page.waitForLoadState("networkidle"); await page.waitForTimeout(s.waitMs || 1200); await later();
      }
      if (s.scrollTo) { await page.locator(s.scrollTo).first().evaluate((e, at) => {
        const top = e.getBoundingClientRect().top; let b = e.parentElement;
        while (b && !(b.scrollHeight > b.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(b).overflowY))) b = b.parentElement;
        (b || document.scrollingElement).scrollBy(0, top - at);
      }, s.at === undefined ? 90 : s.at); await page.waitForTimeout(400); }
      if (s.scrollY) { await page.evaluate(y => window.scrollTo(0, y), s.scrollY); await page.waitForTimeout(400); }
      // Privacy scrub: any phone number that is not the obvious placeholder becomes "+91 90000 00000".
      const scrubbed = await page.evaluate(() => { let n = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const re = /\+91[\s-]?(?!90000)\d{5}[\s-]?\d{5}/g; let t; while ((t = w.nextNode())) { if (re.test(t.nodeValue)) { t.nodeValue = t.nodeValue.replace(re, "+91 90000 00000"); n++; } re.lastIndex = 0; } return n; });
      const text = await page.evaluate(() => document.body.innerText);
      fs.writeFileSync(`${out}/${s.name}.txt`, text);
      const buf = await page.screenshot({ fullPage: !!s.fullPage, ...(s.clip ? { clip: { x: s.clip[0], y: s.clip[1], width: s.clip[2], height: s.clip[3] } } : {}) });
      if (s.webp) {
        const enc = await browser.newPage();
        for (const wdt of s.webp) {
          const data = await enc.evaluate(async ({ b64, wdt }) => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
            const c = document.createElement("canvas"); c.width = wdt; c.height = Math.round(img.height * wdt / img.width);
            const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/webp", 0.82).split(",")[1]; }, { b64: buf.toString("base64"), wdt });
          fs.writeFileSync(`${out}/${s.name}-${wdt}.webp`, Buffer.from(data, "base64"));
        }
        await enc.close();
      } else fs.writeFileSync(`${out}/${s.name}.png`, buf);
      if (scrubbed) console.log("  scrubbed phone numbers:", scrubbed);
      console.log("ok", s.name, page.url().replace(BASE, ""), errs.length ? "ERR " + errs.join(" | ") : "");
    } catch (e) { console.log("FAIL", s.name, String(e).slice(0, 200)); }
    await ctx.close();
  }
  await browser.close();
})();
