// MLP/ARK-1847 (Lane LW, 17 Dec 2026): 28 questions (D43), "None" stands alone, and section C, the launch switch (the stub answers the status).
// MLP/SRK-99 addendum 1 and 2, updated for MLP/SRK-122: drives /early-access/ and /early-access/apply/ against build/tools/stub-server.cjs (a local
// stand-in for Maulya's server) and records what the pages send. The built page sends only to https://app.maulya.in (sendTo "server");
// the Apps Script ("sheet") way of sending is gone from the application page.
//   node server-site.cjs <outdir> [base, default http://127.0.0.1:8768]
// Playwright: PW=<path to playwright or playwright-core>; CHROME=<path to chrome.exe or msedge.exe> to use an installed browser.
// The pages refuse any apiBase that is not https://, so the stub (http://127.0.0.1:8770) cannot be the apiBase: a Playwright route answers
// every https://app.maulya.in request by forwarding it to the stub (or aborts it, a network error, for "no server at all"). Because Playwright
// answers the request itself, the browser does no CORS preflight here: that is compared with the server by ARK's Lane LW, not tested here.
// Nothing here reaches the real server or Google. It writes the recorded requests to <outdir>/requests-*.json and prints one line per check.
const { chromium } = require(process.env.PW || (process.env.HOME || process.env.USERPROFILE) + "/V3/node_modules/playwright");
const fs = require("fs");
const C = require("./contract.cjs");
const { start } = require("./stub-server.cjs");
const BASE = process.argv[3] || "http://127.0.0.1:8768";
const OUT = process.argv[2];
const STUB = "http://127.0.0.1:8770";
const APPLY = "/early-access/apply/";
let bad = 0;
const ok = (what, cond, extra) => { if (!cond) bad++; console.log((cond ? "  ok   " : "  FAIL ") + what + (extra ? "  " + extra : "")); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ADDENDUM_FAIL = "Not sent. Your answers are still on this screen. Please try again, or WhatsApp 99801 40777.";
const SERVER_THANKS = "Thank you. You're on the waiting list. We read every application and reply to everyone within a week, chosen or not.";

// answer https://app.maulya.in/** from the stub (base = STUB), or with a network error (any other base: "no server at all")
async function pointAt(ctx, { base }) {
  if (!base) return;
  await ctx.route("https://app.maulya.in/**", async (route) => {
    if (base !== STUB) return route.abort();
    const rq = route.request(), u = new URL(rq.url());
    try {
      const r = await fetch(STUB + u.pathname, { method: rq.method(), headers: { "content-type": rq.headers()["content-type"] || "", origin: rq.headers().origin || "*" }, body: rq.postData() || undefined });
      await route.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: Buffer.from(await r.arrayBuffer()) });
    } catch (e) { await route.abort(); } // the stub dropped the connection
  });
}

// which options run r picks. A tick-all question with a "stands alone" choice ("None", D43 a) is ticked as a person can: run 3 picks the alone
// choice, an odd run picks every other choice, an even run picks one of the others.
const picksFor = (d, r) => {
  if (d.kind === "one") return [Math.min(r, d.options.length - 1)];
  const alone = d.options.findIndex((o) => o.alone);
  if (alone >= 0) { const rest = d.options.map((_, k) => k).filter((k) => k !== alone); return r === 3 ? [alone] : r % 2 ? rest : [rest[r % rest.length]]; }
  return r % 2 ? d.options.map((_, k) => k) : [r % d.options.length];
};
// fill the whole form; run r picks option r (or the last) of every pick-one question, and ticks one or all options of tick-all ones
async function fill(page, data, r) {
  for (let i = 1; i <= 28; i++) {
    const w = page.locator(`[data-qwrap="${i}"]`), d = data[i];
    if (d && d.kind === "one") await w.locator(".opt").nth(picksFor(d, r)[0]).click();
    else if (d) {
      for (const k of picksFor(d, r)) await w.locator(".opt").nth(k).click();
      if (d.keyOther && r % 3 === 1) { await w.locator(".opt[data-other]").click(); await w.locator("[data-other-text]").fill(`Other thing ${r}`); }
    } else if (i === 8) await w.locator("input").fill(`Test Person ${r}`);
    else if (i === 9) await w.locator("input").fill(`test${r}@example.com`);
    else if (i === 10) await w.locator("input").fill(r % 2 ? "+91 98765 43210" : "98765 43210");
    else if (i === 11) await w.locator("input").fill("Testville, Karnataka");
    else if (i === 14) await w.locator("input").fill("Test Valuers");
    else if (i === 28 && r % 2 === 0) await w.locator("textarea").fill("Nothing else. =1+1");
  }
  await page.locator("#consent").check();
}
const textOf = async (page) => (await page.locator("#apply-state").innerText()).replace(/\s+/g, " ").trim();
const apps = (stub) => stub.log.filter((e) => e.method === "POST" && e.path.endsWith("/applications"));
const evs = (stub) => stub.log.filter((e) => e.method === "POST" && e.path.endsWith("/events")).map((e) => e.body && e.body.event);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const stub = await start(8770);
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const newCtx = async (opts) => { const c = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true }); if (opts) await pointAt(c, opts); return c; };

  // =========================================================================================================
  console.log("\n== A · the counting events (https://app.maulya.in, here answered by the stub)");
  {
    // A1: the built defaults
    const ctx = await newCtx();
    const page = await ctx.newPage();
    await page.route("https://app.maulya.in/**", (route) => route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" } }));
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    ok("the build's defaults: apiBase https://app.maulya.in, sendTo server", await page.evaluate(() => { const t = document.getElementById("ea-visit"); return t.dataset.apiBase === "https://app.maulya.in" && t.dataset.sendTo === "server"; }));
    await ctx.close();
  }
  {
    // A2: the stub answers https://app.maulya.in; it validates every event
    stub.reset();
    const ctx = await newCtx({ base: STUB });
    const page = await ctx.newPage();
    await page.goto(BASE + "/early-access/", { waitUntil: "networkidle" });
    await sleep(400);
    ok("/early-access/ counts ea_view (a 204)", evs(stub).join() === "ea_view", `log: ${JSON.stringify(stub.log.map((e) => e.method + " " + e.path.split("/").pop()))}`);
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    const data = JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));
    await page.locator('[data-qwrap="1"] .opt').first().click();
    await page.locator('[data-qwrap="1"] .opt').nth(1).click();
    for (let i = 2; i <= 7; i++) await page.locator(`[data-qwrap="${i}"] .opt`).first().click();
    await sleep(500);
    ok("apply: the events so far are ea_view, apply_view, apply_started, survey_done, each once", evs(stub).join() === "ea_view,apply_view,apply_started,survey_done", evs(stub).join());
    const visits = new Set(stub.log.filter((e) => e.body && e.body.visit).map((e) => e.body.visit));
    ok("one visit id (a uuid v4) across both pages", visits.size === 1 && C.UUID4.test([...visits][0]), [...visits].join());
    ok("the stub found nothing wrong in any event", stub.log.every((e) => e.problems.length === 0), JSON.stringify(stub.log.filter((e) => e.problems.length).map((e) => e.problems)));
    ok("no cookie was set or sent; the visit id is in sessionStorage only, localStorage is empty", await page.evaluate(() => document.cookie === "" && !!sessionStorage.getItem("maulya_visit") && localStorage.length === 0) && stub.log.every((e) => !e.cookie));
    ok("the visit id is sessionStorage's value", await page.evaluate((v) => sessionStorage.getItem("maulya_visit") === v, [...visits][0]));
    fs.writeFileSync(OUT + "/requests-events-stub.json", JSON.stringify(stub.log, null, 1));
    await ctx.close();
  }
  {
    // A3: the gate. A server that is not live answers the first event badly: nothing more is sent for the visit.
    stub.reset(); stub.setMode("events", "500");
    const ctx = await newCtx({ base: STUB });
    const page = await ctx.newPage();
    await page.goto(BASE + "/early-access/", { waitUntil: "networkidle" });
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    for (let i = 1; i <= 7; i++) await page.locator(`[data-qwrap="${i}"] .opt`).first().click();
    await sleep(500);
    const posts = stub.log.filter((e) => e.method === "POST");
    ok("a server that is not up: only the first event is tried; no more are sent, nothing is shown", posts.length === 1 && posts[0].body.event === "ea_view" && (await page.locator("#apply-state").innerText()) === "", `${posts.length} events tried`);
    ok("the form still works for the visitor", (await page.locator('[data-qwrap="7"] .opt[aria-pressed=true]').count()) === 1);
    await ctx.close();
    stub.reset();
    // a server that does not exist at all: the same, and no error is shown
    const ctx2 = await newCtx({ base: "no-server" }); // every request to https://app.maulya.in fails (a network error)
    const p2 = await ctx2.newPage();
    const errs = []; p2.on("pageerror", (e) => errs.push(String(e)));
    await p2.goto(BASE + APPLY, { waitUntil: "networkidle" });
    await p2.locator('[data-qwrap="1"] .opt').first().click(); await sleep(300);
    ok("no server at all: no page error, nothing shown", errs.length === 0 && (await p2.locator("#apply-state").innerText()) === "");
    await ctx2.close();
  }

  // =========================================================================================================
  console.log("\n== B · the application: the contract");
  {
    stub.reset();
    const ctx = await newCtx({ base: STUB });
    const page = await ctx.newPage();
    const googleHits = []; await page.route(/script\.google\.com|googleusercontent\.com/, (r) => { googleHits.push(1); r.abort(); });
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    const data = JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));

    // the trap field is hidden from people and from screen readers
    const trap = await page.evaluate(() => { const i = document.getElementById("website"), w = i.parentElement, r = i.getBoundingClientRect(); return { tab: i.tabIndex, ariaHidden: w.getAttribute("aria-hidden"), off: r.right < 0 || r.left > innerWidth, labelled: !!document.querySelector('label[for="website"]'), value: i.value, placeholder: i.placeholder }; });
    ok("the trap field 'website': tabindex -1, aria-hidden, off screen, no label, empty", trap.tab === -1 && trap.ariaHidden === "true" && trap.off && !trap.labelled && trap.value === "" && !trap.placeholder, JSON.stringify(trap));
    let reached = false;
    await page.locator("h1").click(); // start from the top of the page
    for (let i = 0; i < 40; i++) { await page.keyboard.press("Tab"); if (await page.evaluate(() => document.activeElement && document.activeElement.id === "website")) reached = true; }
    ok("Tab never lands on the trap field", !reached);

    // incomplete: nothing is sent; the missing list
    await page.locator("#apply-btn").click({ force: true });
    ok("half-filled: nothing is sent to the server's /applications", apps(stub).length === 0);

    // every value, across six runs: run r picks option r of every pick-one question (the last if it has fewer), tick-all alternate
    const seenValues = {};
    for (let r = 0; r < 6; r++) {
      if (r > 0) { await page.goto(BASE + APPLY, { waitUntil: "networkidle" }); }
      await fill(page, data, r);
      await page.locator("#apply-btn").click();
      await page.waitForSelector("#apply-done:not([hidden])", { timeout: 8000 });
      const last = apps(stub)[apps(stub).length - 1];
      ok(`run ${r}: the stub accepted the body (keys, values and limits per the contract)`, last && last.problems.length === 0, last ? last.problems.join("; ") : "no request");
      if (last && last.body) {
        const b = last.body;
        // each answer is the contract's value at the chosen option's position
        let wrong = [];
        for (let n = 1; n <= 27; n++) {
          const d = data[n]; if (!d) continue;
          const rule = C.APPLICATION[d.key], vals = (rule.one || rule.many).filter((v) => v !== "other");
          const picks = picksFor(d, r);
          const want = picks.map((k) => vals[k]);
          if (d.keyOther && r % 3 === 1) want.push("other");
          const got = b.answers[d.key];
          if (JSON.stringify(d.kind === "one" ? [got] : got) !== JSON.stringify(want)) wrong.push(`${d.key}: sent ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
          for (const v of [].concat(got)) (seenValues[d.key] = seenValues[d.key] || new Set()).add(v);
        }
        ok(`run ${r}: every pick sent the contract's code for the option chosen`, wrong.length === 0, wrong.slice(0, 2).join(" | "));
        ok(`run ${r}: visit is the session's uuid, consent true, website ""`, C.UUID4.test(b.visit) && b.consent === true && b.website === "");
        ok(`run ${r}: WhatsApp is ten digits (+91 and spaces removed)`, b.answers.whatsapp === "9876543210", b.answers.whatsapp);
        if (r % 3 === 1) ok(`run ${r}: Other sends "other" and its text under the *_other keys`, b.answers.time_sinks.includes("other") && b.answers.time_sinks_other === `Other thing ${r}` && b.answers.worth_paying_other === `Other thing ${r}`);
        if (r % 2 === 1) ok(`run ${r}: the optional anything_else is left out when empty`, !("anything_else" in b.answers));
        else ok(`run ${r}: the optional anything_else is sent when written`, b.answers.anything_else === "Nothing else. =1+1");
      }
      ok(`run ${r}: the confirmation is the one approved line`, (await page.locator("#apply-done").innerText()).trim() === SERVER_THANKS);
    }
    const allValues = Object.entries(C.APPLICATION).filter(([, rule]) => rule.one || rule.many);
    const missed = allValues.flatMap(([k, rule]) => (rule.one || rule.many).filter((v) => !(seenValues[k] && seenValues[k].has(v))).map((v) => `${k}=${v}`));
    ok("across the six runs every value of every pick question in the contract was sent at least once and accepted", missed.length === 0, missed.slice(0, 8).join(", "));
    ok("nothing was sent to Google", googleHits.length === 0);
    await page.screenshot({ path: OUT + "/server-sent__360.png" });
    fs.writeFileSync(OUT + "/requests-server-applications.json", JSON.stringify(stub.log.filter((e) => !e.preflight), null, 1));
    await ctx.close();
  }
  {
    // the server's answers
    stub.reset();
    const ctx = await newCtx({ base: STUB });
    const page = await ctx.newPage();
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    const data = JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));
    await fill(page, data, 0);
    const kept = async () => (await page.locator("#q8").inputValue()) === "Test Person 0" && (await page.locator('[data-qwrap="2"] .opt[aria-pressed=true]').count()) === 1 && (await page.locator("#consent").isChecked());
    const buttonBack = async () => (await page.locator("#apply-btn").innerText()) === "Send my application" && (await page.locator("#apply-btn").getAttribute("aria-disabled")) === "false";

    stub.setMode("applications", "missing"); stub.setMissing(["whatsapp", "consent", "districts", "time_sinks_other", "other_lender_kinds"]);
    await page.locator("#apply-btn").click();
    await page.waitForSelector("#apply-state a[data-goto]", { timeout: 8000 });
    const links = await page.locator("#apply-state a[data-goto]").allInnerTexts();
    ok("422 early_access.missing: each missing question named, with a link (10, the box, 18, 23, 20)", links.length === 5 && links[0].startsWith("10. WhatsApp number") && links[1] === "The box to agree" && links[2].startsWith("18. How many districts") && links[3].startsWith("23. What takes the most time") && links[4].startsWith("20. Which other lenders"), JSON.stringify(links.map((t) => t.slice(0, 28))));
    ok("422: the head says what is still needed", (await page.locator("#apply-state .apply-need-head").innerText()) === "Still needed before you can send:");
    ok("422: every answer is still on the screen, the button is back", (await kept()) && (await buttonBack()));
    await page.locator('#apply-state a[data-goto="10"]').click();
    ok("422: the link goes to that question", await page.evaluate(() => document.activeElement.id === "q10"));
    await page.screenshot({ path: OUT + "/server-422__360.png" });

    stub.setMode("applications", "429");
    await page.locator("#apply-btn").click();
    await page.waitForFunction(() => /Too many applications/.test(document.getElementById("apply-state").textContent), null, { timeout: 8000 });
    ok("429: the server's own message is shown", (await textOf(page)) === "Too many applications from this connection. Please try again in an hour.", await textOf(page));
    ok("429: every answer is still on the screen, the button is back", (await kept()) && (await buttonBack()));

    stub.setMode("applications", "500");
    await page.locator("#apply-btn").click();
    await page.waitForFunction((m) => document.getElementById("apply-state").textContent === m, ADDENDUM_FAIL, { timeout: 8000 });
    ok('5xx: "Not sent. Your answers are still on this screen. Please try again, or WhatsApp 99801 40777."', (await textOf(page)) === ADDENDUM_FAIL);
    ok("5xx: every answer is still on the screen, the button is back", (await kept()) && (await buttonBack()));
    await page.screenshot({ path: OUT + "/server-5xx__360.png" });

    stub.setMode("applications", "drop");
    await page.locator("#apply-btn").click();
    await page.waitForFunction((m) => document.getElementById("apply-state").textContent === m, ADDENDUM_FAIL, { timeout: 8000 });
    ok("a dropped connection (network error): the same words, answers kept", (await textOf(page)) === ADDENDUM_FAIL && (await kept()) && (await buttonBack()));

    stub.setMode("applications", "ok");
    await page.locator("#apply-btn").click();
    await page.waitForSelector("#apply-done:not([hidden])", { timeout: 8000 });
    ok("then a good send: the confirmation, and the form is gone", (await page.locator("#apply-done").innerText()).trim() === SERVER_THANKS && (await page.locator("#apply").isHidden()));
    const sent = apps(stub);
    ok(`the application was posted ${sent.length} times (422, 429, 5xx, a dropped connection, then the good one; Chromium itself repeats a POST whose connection was reset), every body valid`, sent.length >= 5 && sent.length <= 6 && sent.every((e) => e.problems.length === 0));
    await ctx.close();
  }
  {
    // the trap: a robot fills "website": it is told "thanks" and nothing reaches the server
    stub.reset();
    const ctx = await newCtx({ base: STUB });
    const page = await ctx.newPage();
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    const data = JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));
    await fill(page, data, 0);
    await page.evaluate(() => { document.getElementById("website").value = "http://spam.example"; });
    await page.locator("#apply-btn").click();
    await page.waitForSelector("#apply-done:not([hidden])", { timeout: 8000 });
    ok("a filled trap field: a robot is thanked and no application is posted", apps(stub).length === 0);
    await ctx.close();
  }

  // =========================================================================================================
  console.log("\n== C · the launch switch (MLP/ARK-1847): the page asks the stub for the status when it opens");
  {
    const stateOf = (page) => page.evaluate(() => document.getElementById("apply-door").getAttribute("data-state"));
    const formVisible = (page) => page.locator("#apply").isVisible();
    const soonVisible = (page) => page.locator("#door-soon").isVisible();
    const statusEntries = () => stub.log.filter((e) => e.method === "GET" && e.path === C.STATUS_PATH);
    for (const [mode, wantState] of [["closed", "closed"], ["open", "open"], ["500", "open"], ["drop", "open"], ["junk", "open"]]) {
      stub.reset(); stub.setMode("status", mode);
      const ctx = await newCtx({ base: STUB });
      const page = await ctx.newPage();
      const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
      await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
      await page.waitForFunction(() => document.getElementById("apply-door").getAttribute("data-state") !== "checking", null, { timeout: 8000 });
      const state = await stateOf(page);
      ok(`status "${mode}": the door is ${wantState}`, state === wantState, state);
      if (wantState === "closed") {
        ok("closed: \"Early access opens soon.\" is on the page and no form or question is visible", (await soonVisible(page)) && !(await formVisible(page)) && (await page.locator("h1").innerText()) === "Early access opens soon." && (await page.locator(".opt:visible").count()) === 0);
        ok("closed: the intro and the 'why it is free' paragraph are hidden", (await page.locator(".page-head .apply-intro:visible").count()) === 0);
        await page.screenshot({ path: OUT + "/launch-closed__360.png" });
        await page.setViewportSize({ width: 1280, height: 800 }); await page.screenshot({ path: OUT + "/launch-closed__1280.png" });
      } else {
        ok(`${mode}: the form is on the page, the "soon" words are not`, (await formVisible(page)) && !(await soonVisible(page)));
        await page.screenshot({ path: OUT + `/launch-${mode}__360.png` });
      }
      ok(`status "${mode}": asked once, a GET with no cookie; the stub found nothing wrong; no page error`, statusEntries().length === 1 && statusEntries().every((e) => e.problems.length === 0) && errs.length === 0, `${statusEntries().length} asks; ${errs.join("; ")}`);
      await ctx.close();
    }
    {
      // the form waits for a slow status, and is shown at the latest after about 4 seconds
      stub.reset(); stub.setMode("status", "slow");
      const ctx = await newCtx({ base: STUB });
      const page = await ctx.newPage();
      const t0 = Date.now();
      await page.goto(BASE + APPLY, { waitUntil: "domcontentloaded" });
      ok("slow status: the form is held back for a moment (checking) ...", (await stateOf(page)) === "checking" && !(await formVisible(page)));
      await page.waitForFunction(() => document.getElementById("apply-door").getAttribute("data-state") === "open", null, { timeout: 8000 });
      const took = Date.now() - t0;
      ok("... then shown within about 4 seconds, never lost", (await formVisible(page)) && took < 6500, `${took} ms`);
      await ctx.close();
    }
    {
      // no JavaScript: as before (SRK-99), the form is not shown (it could not send) and the page's WhatsApp line is; the status is never asked
      stub.reset(); stub.setMode("status", "closed");
      const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(BASE + APPLY, { waitUntil: "domcontentloaded" });
      ok("no JavaScript: no form, the WhatsApp line is shown, no \"soon\" words, the status is never asked", !(await formVisible(page)) && !(await soonVisible(page)) && /WhatsApp: 99801 40777/.test(await page.locator("noscript").first().textContent()) && statusEntries().length === 0);
      await ctx.close();
    }
  }

  // =========================================================================================================
  console.log("\n== D · the founders' walk (MLP/ARK-1849): /early-access/apply/?walk=1 shows the form while the status says closed");
  {
    const stateOf = (page) => page.evaluate(() => document.getElementById("apply-door").getAttribute("data-state"));
    const statusEntries = () => stub.log.filter((e) => e.method === "GET" && e.path === C.STATUS_PATH);
    // D1: closed status, ?walk=1: the form, a note, the status never asked
    stub.reset(); stub.setMode("status", "closed");
    let ctx = await newCtx({ base: STUB });
    let page = await ctx.newPage();
    const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + APPLY + "?walk=1", { waitUntil: "networkidle" });
    ok("walk=1 while the stub says closed: the door is open, the form is visible, the \"soon\" words are not", (await stateOf(page)) === "open" && (await page.locator("#apply").isVisible()) && !(await page.locator("#door-soon").isVisible()) && !(await page.evaluate(() => document.body.classList.contains("door-closed"))));
    ok("walk=1: the heading is the form's heading, not \"Early access opens soon.\"", (await page.locator("h1").innerText()) !== "Early access opens soon.");
    ok("walk=1: a short note tells the founder this is the walk address", (await page.locator("#walk-note").isVisible()) && /Founders' walk/.test(await page.locator("#walk-note").innerText()));
    ok("walk=1: the status is never asked", statusEntries().length === 0);
    // D2: a whole application from the walk address goes to the same server address as the real form, with the same body rules
    const data = JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));
    await fill(page, data, 2);
    await page.locator("#apply-btn").click();
    await page.waitForSelector("#apply-done:not([hidden])", { timeout: 8000 });
    const a = apps(stub);
    ok("walk=1: the application is posted once to https://app.maulya.in/api/v3/public/early-access/applications and the stub accepts it", a.length === 1 && a[0].path === "/api/v3/public/early-access/applications" && a[0].problems.length === 0, a.length ? a[0].path + " " + a[0].problems.join("; ") : "no request");
    ok("walk=1: no page error", errs.length === 0, errs.join("; "));
    await page.screenshot({ path: OUT + "/walk-sent__360.png" });
    await ctx.close();
    // D3: the same stub, the plain address and look-alikes: still closed, the status is asked
    for (const q of ["", "?walk=0", "?walk=10", "?xwalk=1", "?walk=1x", "?walk"]) {
      stub.reset(); stub.setMode("status", "closed");
      ctx = await newCtx({ base: STUB }); page = await ctx.newPage();
      await page.goto(BASE + APPLY + q, { waitUntil: "networkidle" });
      await page.waitForFunction(() => document.getElementById("apply-door").getAttribute("data-state") !== "checking", null, { timeout: 8000 });
      ok(`"${APPLY}${q}" while the stub says closed: still closed, no form, no walk note, the status asked once`, (await stateOf(page)) === "closed" && !(await page.locator("#apply").isVisible()) && (await page.locator("#walk-note").count()) === 0 && statusEntries().length === 1);
      await ctx.close();
    }
    // D4: other parameters beside walk=1 still work
    stub.reset(); stub.setMode("status", "closed");
    ctx = await newCtx({ base: STUB }); page = await ctx.newPage();
    await page.goto(BASE + APPLY + "?src=x&walk=1&a=2", { waitUntil: "networkidle" });
    ok("?src=x&walk=1&a=2: the walk works with other parameters", (await stateOf(page)) === "open" && (await page.locator("#apply").isVisible()) && statusEntries().length === 0);
    await ctx.close();
    // D5: no JavaScript: as before, no form (it could not send)
    ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, javaScriptEnabled: false }); page = await ctx.newPage();
    await page.goto(BASE + APPLY + "?walk=1", { waitUntil: "domcontentloaded" });
    ok("walk=1 with no JavaScript: no form, the WhatsApp line (as for everyone)", !(await page.locator("#apply").isVisible()) && /WhatsApp: 99801 40777/.test(await page.locator("noscript").first().textContent()));
    await ctx.close();
  }

  // =========================================================================================================
  console.log("\n== E · Saturday on Deploy 19 (MLP/ARK-1905): the status door answers 404; the counts are sent without keepalive");
  {
    const statusEntries = () => stub.log.filter((e) => e.method === "GET" && e.path === C.STATUS_PATH);
    const stateOf = (page) => page.evaluate(() => document.getElementById("apply-door").getAttribute("data-state"));
    // record what each fetch to the server was asked for (keepalive), before any page script runs
    const spy = () => { window.__fetches = []; const f = window.fetch; window.fetch = function (u, o) { window.__fetches.push({ u: String(u), keepalive: !!(o && o.keepalive) }); return f.apply(this, arguments); }; };
    // E1: the plain address while the status is 404 (as Deploy 19 answers): the form, the status asked once
    stub.reset(); stub.setMode("status", "404");
    let ctx = await newCtx({ base: STUB }); let page = await ctx.newPage(); await page.addInitScript(spy);
    const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.getElementById("apply-door").getAttribute("data-state") !== "checking", null, { timeout: 8000 });
    ok("the plain address while the status answers 404: the form shows, no \"soon\" words, the status asked once", (await stateOf(page)) === "open" && (await page.locator("#apply").isVisible()) && !(await page.locator("#door-soon").isVisible()) && statusEntries().length === 1);
    await sleep(500);
    const fx = await page.evaluate(() => window.__fetches);
    const counts = fx.filter((f) => f.u.endsWith("/api/v3/public/early-access/events"));
    ok("the view is counted (apply_view reaches the stub)", evs(stub).includes("apply_view"), evs(stub).join());
    ok("no count asks for keepalive", counts.length >= 1 && counts.every((f) => !f.keepalive), JSON.stringify(counts));
    // E2: a whole application from the plain address, with the status 404, reaches the stub
    const data = JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));
    await fill(page, data, 2);
    await page.locator("#apply-btn").click();
    await page.waitForSelector("#apply-done:not([hidden])", { timeout: 8000 }).catch(() => {});
    const a = apps(stub);
    ok("404 status: a whole application is posted once and the stub accepts it", a.length === 1 && a[0].problems.length === 0, a.length ? a[0].problems.join("; ") : "no request");
    ok("404 status: the confirmation shows", await page.locator("#apply-done").isVisible());
    ok("404 status: no page error", errs.length === 0, errs.join("; "));
    await page.screenshot({ path: OUT + "/status404-sent__360.png" });
    await ctx.close();
    // E3: the walk address still works (the status never asked)
    stub.reset(); stub.setMode("status", "404");
    ctx = await newCtx({ base: STUB }); page = await ctx.newPage();
    await page.goto(BASE + APPLY + "?walk=1", { waitUntil: "networkidle" });
    ok("?walk=1 with the status 404: the form shows, the walk note, the status never asked", (await stateOf(page)) === "open" && (await page.locator("#apply").isVisible()) && (await page.locator("#walk-note").isVisible()) && statusEntries().length === 0);
    await ctx.close();
  }

  // =========================================================================================================
  console.log("\n== F · ?src= on the shared links (MLP/ARK-1924, Shrinivas's section 3: the links carry ?src=wa and ?src=dm): each page shows and counts exactly as without it; only walk=1 opens the walk");
  {
    const statusEntries = () => stub.log.filter((e) => e.method === "GET" && e.path === C.STATUS_PATH);
    // what a visitor sees and what the page counts: h1, the apply door's state, the form, the walk note, the counts (event and page), the status reads
    const look = async (url, statusMode) => {
      stub.reset(); stub.setMode("status", statusMode);
      const ctx = await newCtx({ base: STUB }); const page = await ctx.newPage();
      const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
      await page.goto(BASE + url, { waitUntil: "networkidle" });
      if (await page.locator("#apply-door").count()) await page.waitForFunction(() => document.getElementById("apply-door").getAttribute("data-state") !== "checking", null, { timeout: 8000 });
      await sleep(700);
      const r = {
        h1: (await page.locator("h1").first().textContent() || "").trim(),
        door: await page.evaluate(() => { const d = document.getElementById("apply-door"); return d ? d.getAttribute("data-state") : null; }),
        form: (await page.locator("#apply").count()) ? await page.locator("#apply").isVisible() : null,
        walk: await page.locator("#walk-note").count(),
        counts: stub.log.filter((e) => e.method === "POST" && e.path.endsWith("/events")).map((e) => e.body && (e.body.event + " " + e.body.page)),
        status: statusEntries().length,
        errs: errs.length,
      };
      await ctx.close();
      return r;
    };
    const PAIRS = [["/", "/?src=wa"], ["/early-access/", "/early-access/?src=wa"], [APPLY, APPLY + "?src=dm"], [APPLY, APPLY + "?src=wa&x=1"], ["/survey/", "/survey/?src=wa"]];
    for (const statusMode of ["404", "closed"]) {
      for (const [plain, withSrc] of PAIRS) {
        const a = await look(plain, statusMode), b = await look(withSrc, statusMode);
        ok(`status ${statusMode}: "${withSrc}" shows and counts as "${plain}"`, JSON.stringify(a) === JSON.stringify(b) && a.walk === 0 && a.errs === 0, JSON.stringify(b));
      }
    }
    // only walk=1 opens the walk, ?src= beside it too
    for (const q of ["?src=wa&walk=1", "?walk=1&src=dm"]) {
      const w = await look(APPLY + q, "closed");
      ok(`status closed: "${APPLY}${q}" opens the walk (form, note, the status never asked)`, w.door === "open" && w.form === true && w.walk === 1 && w.status === 0 && w.errs === 0, JSON.stringify(w));
    }
    const c = await look(APPLY + "?src=wa", "closed");
    ok(`status closed: "${APPLY}?src=wa" stays closed (no form, no walk note, the status asked once)`, c.door === "closed" && c.form === false && c.walk === 0 && c.status === 1, JSON.stringify(c));
    // a whole application from ?src=dm sends the same body (the keys) as the plain address
    const bodyFrom = async (url) => {
      stub.reset(); stub.setMode("status", "404");
      const ctx = await newCtx({ base: STUB }); const page = await ctx.newPage();
      await page.goto(BASE + url, { waitUntil: "networkidle" });
      await page.waitForFunction(() => document.getElementById("apply-door").getAttribute("data-state") !== "checking", null, { timeout: 8000 });
      const data = JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));
      await fill(page, data, 2);
      await page.locator("#apply-btn").click();
      await page.waitForSelector("#apply-done:not([hidden])", { timeout: 8000 }).catch(() => {});
      const a = apps(stub); await ctx.close();
      return a.length === 1 ? { problems: a[0].problems.length, top: Object.keys(a[0].body || {}).sort(), answers: Object.keys((a[0].body || {}).answers || {}).sort() } : { n: a.length };
    };
    const p0 = await bodyFrom(APPLY), p1 = await bodyFrom(APPLY + "?src=dm");
    // MLP/ARK-1917, this check brought up to date (three answers):
    //  1. What it protects: a shared link (?src=dm) changes nothing in the application the visitor sends: the same answers, consent,
    //     visit and trap field as from the plain address, and the server takes it.
    //  2. Where the code still protects it: apply.js serverBody() builds the body as before and adds only a top-level "src", never inside
    //     "answers" (the line marked MLP/ARK-1917); build/tools/tracker-site.cjs checks every key of every body against a stand-in that
    //     answers as the server after the combined deploy.
    //  3. Why it no longer asks for the very same keys: main chat #43's wire contract for Shrinivas's section 3, the form tracker (his
    //     answers doc of Fri 18 Dec 2026, 19:16 IST: "which link they came from"), has the page send the visit's link as a top-level "src".
    //     So the keys are the plain address's plus "src" ("dm"); the new server keeps it (L2's MLP/ARK-1915 clean_source).
    //     MLP/ARK-1952: with Shrinivas's answer 28 (a) (Sat 19 Dec 2026, 14:2x) his contract.cjs knows "src", so the stub names no problem.
    ok(`status 404: an application from "${APPLY}?src=dm" sends the plain address's keys plus a top-level src, and the stub takes both`,
      p0.problems === 0 && p1.problems === 0 && JSON.stringify(p1.answers) === JSON.stringify(p0.answers)
      && JSON.stringify(p1.top) === JSON.stringify([...p0.top, "src"].sort()), JSON.stringify(p1));
  }

  await browser.close();
  await stub.close();
  console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  process.exit(bad ? 1 : 0);
})();
