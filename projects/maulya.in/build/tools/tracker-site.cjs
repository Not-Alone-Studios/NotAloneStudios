// MLP/ARK-1917 (Lane LW, Fri 18 Dec 2026): the form tracker, maulya.in's part. Drives the BUILT site against a stand-in that answers as the
// server does after the combined deploy (main chat #43's wire contract; L2's MLP/ARK-1915 door_input.py PAGE_EVENTS and SOURCES):
//   - events: {"visit","event","page"} plus an optional top-level "src" (wa, dm, mail, tools, other); the new names apply_step_2 to apply_step_5
//   - applications: {"visit","answers","consent","website"} plus the optional top-level "src", never inside "answers"
//   - the Survey's answers door: unchanged
// MLP/ARK-1952: ?src=WA now expects "wa", not "other" (three answers: 1. it protects that a shared link's tag is read as the server
// keeps it; 2. visit.js srcOf() and site.js map it, lines marked MLP/ARK-1952; 3. Shrinivas's answer 28 (b), SRK ANSWER MC43 28, Sat 19 Dec
// 2026 14:2x: "a tag in capitals is the same tag"). His contract.cjs now knows "src" and the step names (answer 28 (a)).
// Every other rule is Shrinivas's own contract (contract.cjs): this stand-in takes "src" off and checks the rest with it (a step
// name is checked as "apply_started", the same shape). Nothing reaches the real server: every https://app.maulya.in/** request is answered
// here, inside the browser's route.
// Usage: serve the build (python3 -m http.server 8768 --bind 127.0.0.1 in Maulya_hostinger_ready), then
//   PW=<path to playwright> node build/tools/tracker-site.cjs [base]
"use strict";
const { chromium } = require(process.env.PW || (process.env.HOME || process.env.USERPROFILE) + "/V3/node_modules/playwright");
const C = require("./contract.cjs");
const BASE = process.argv[2] || "http://127.0.0.1:8768";
const APPLY = "/early-access/apply/";
const SOURCES = ["wa", "dm", "mail", "tools", "other"]; // tools: main chat #43, Fri 20:3x (L2's MLP/ARK-1928 adds it on the server)
const STEPS = ["apply_step_2", "apply_step_3", "apply_step_4", "apply_step_5"];
let bad = 0, good = 0;
const ok = (what, cond, extra) => { if (!cond) bad++; else good++; console.log((cond ? "  ok   " : "  FAIL ") + what + (extra && !cond ? "  " + extra : "")); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// the stand-in: one log per browser context
function standIn(status) {
  const log = [];
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET, POST, OPTIONS" };
  async function handle(route) {
    const rq = route.request(), u = new URL(rq.url()), raw = rq.postData() || "";
    if (rq.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    let body = null; try { body = raw ? JSON.parse(raw) : null; } catch (e) {}
    const e = { method: rq.method(), path: u.pathname, body, problems: [] };
    log.push(e);
    if (u.pathname === C.STATUS_PATH) {
      if (status === "404") return route.fulfill({ status: 404, headers: cors, body: "" });
      return route.fulfill({ status: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ open: status !== "closed", opened_at: null }) });
    }
    const rest = body && typeof body === "object" ? { ...body } : body;
    if (rest && "src" in rest) { if (!SOURCES.includes(rest.src)) e.problems.push(`src: "${rest.src}" is not one of the five`); delete rest.src; }
    if (u.pathname.endsWith("/events")) {
      if (rest && STEPS.includes(rest.event)) rest.event = "apply_started";
      e.problems.push(...C.validateEvent(rest));
      return route.fulfill({ status: 204, headers: cors });
    }
    if (u.pathname.endsWith("/applications")) {
      if (body && body.answers && typeof body.answers === "object" && "src" in body.answers) e.problems.push("src is inside answers");
      e.problems.push(...C.validateApplication(rest, raw.length));
      return route.fulfill({ status: e.problems.length ? 422 : 201, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(e.problems.length ? { error_code: "early_access.missing", missing: [] } : { ok: true }) });
    }
    if (u.pathname.endsWith("/site-survey/responses")) {
      e.problems.push(...C.validateSurvey(body, raw.length));
      return route.fulfill({ status: 201, headers: { ...cors, "content-type": "application/json" }, body: "{}" });
    }
    return route.fulfill({ status: 404, headers: cors, body: "" });
  }
  return { log, handle };
}

const evs = (log) => log.filter((e) => e.method === "POST" && e.path.endsWith("/events")).map((e) => e.body);
const apps = (log) => log.filter((e) => e.method === "POST" && e.path.endsWith("/applications")).map((e) => e.body);
const statusAsks = (log) => log.filter((e) => e.path === C.STATUS_PATH).length;
const problems = (log) => log.filter((e) => e.problems.length).map((e) => e.path.split("/").pop() + ": " + e.problems.join("; "));

// fill the whole form as a person would (run r): the same picks as server-site.cjs
const picksFor = (d, r) => {
  if (d.kind === "one") return [Math.min(r, d.options.length - 1)];
  const alone = d.options.findIndex((o) => o.alone);
  if (alone >= 0) { const rest = d.options.map((_, k) => k).filter((k) => k !== alone); return r % 2 ? rest : [rest[r % rest.length]]; }
  return r % 2 ? d.options.map((_, k) => k) : [r % d.options.length];
};
async function fillTo(page, data, r, last) {
  for (let i = 1; i <= last; i++) {
    const w = page.locator(`[data-qwrap="${i}"]`), d = data[i];
    if (d) { for (const k of picksFor(d, r)) await w.locator(".opt").nth(k).click(); }
    else if (i === 8) await w.locator("input").fill(`Test Person ${r}`);
    else if (i === 9) await w.locator("input").fill(`test${r}@example.com`);
    else if (i === 10) await w.locator("input").fill("98765 43210");
    else if (i === 11) await w.locator("input").fill("Testville, Karnataka");
    else if (i === 14) await w.locator("input").fill("Test Valuers");
  }
}
async function send(page) {
  await page.locator("#consent").check();
  await page.locator("#apply-btn").click();
  await page.waitForSelector("#apply-done:not([hidden])", { timeout: 8000 }).catch(() => {});
  return page.locator("#apply-done").isVisible();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  async function visit(status = "open", init) {
    const s = standIn(status);
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
    await ctx.route("https://app.maulya.in/**", s.handle);
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage();
    const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    return { s, ctx, page, errs };
  }
  const dataOf = async (page) => JSON.parse(await page.evaluate(() => document.getElementById("apply-data").textContent));

  // ---- 1. a whole application from each shared link, and from no link: every step's body and the application's top-level keys
  for (const [q, want] of [["?src=wa", "wa"], ["?src=dm", "dm"], ["?src=mail", "mail"], ["?src=tools", "tools"], ["?src=somewhere", "other"], ["?src=WA", "wa"], ["?src=", ""], ["", ""]]) {
    console.log(`\n== 1 · ${APPLY}${q || " (no ?src=)"}: expect ${want ? `src "${want}"` : "no src key"}`);
    const { s, ctx, page, errs } = await visit("open");
    await page.goto(BASE + APPLY + q, { waitUntil: "networkidle" });
    const data = await dataOf(page);
    await fillTo(page, data, 1, 28);
    const sent = await send(page);
    await sleep(500);
    const ev = evs(s.log), names = ev.map((b) => b.event);
    ok("the application was accepted (201) and the thanks shown", sent);
    ok("events in order: apply_view, apply_started, survey_done, apply_step_2 to apply_step_5, each once",
      names.join() === "apply_view,apply_started,survey_done,apply_step_2,apply_step_3,apply_step_4,apply_step_5", names.join());
    ok("every event's keys are visit, event, page" + (want ? ", src" : " (no src)"),
      ev.every((b) => Object.keys(b).sort().join() === (want ? "event,page,src,visit" : "event,page,visit")), JSON.stringify(ev.map((b) => Object.keys(b))));
    ok(`every event's src is ${want ? `"${want}"` : "absent"}`, ev.every((b) => (want ? b.src === want : !("src" in b))));
    ok("every step's page is " + APPLY, ev.every((b) => b.page === APPLY));
    const a = apps(s.log);
    ok("one application, top-level keys " + (want ? "answers, consent, src, visit, website" : "answers, consent, visit, website"),
      a.length === 1 && Object.keys(a[0]).sort().join() === (want ? "answers,consent,src,visit,website" : "answers,consent,visit,website"), a.length ? Object.keys(a[0]).join() : "none");
    ok("src is never inside answers", a.length === 1 && !("src" in a[0].answers));
    ok("one visit id for the events and the application", new Set([...ev, ...a].map((b) => b.visit)).size === 1);
    ok("the stand-in found nothing wrong (Shrinivas's contract.cjs, plus the five sources)", problems(s.log).length === 0, problems(s.log).join(" | "));
    ok("no page error", errs.length === 0, errs.join(" | "));
    if (q === "?src=wa") {
      ok("no cookie; localStorage empty; sessionStorage keeps the visit, its source and the parts counted", await page.evaluate(() =>
        document.cookie === "" && localStorage.length === 0 && sessionStorage.getItem("maulya_visit_src") === "wa" && !!sessionStorage.getItem("maulya_visit")
        && /"p2":1/.test(sessionStorage.getItem("maulya_apply_steps") || "")));
    }
    await ctx.close();
  }

  // ---- 2. the source is the visit's first page's, kept as the visitor moves on
  console.log("\n== 2 · the visit's first page decides");
  {
    const { s, ctx, page } = await visit("open");
    await page.goto(BASE + "/early-access/?src=dm", { waitUntil: "networkidle" });
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    await fillTo(page, await dataOf(page), 2, 28);
    await send(page); await sleep(400);
    const ev = evs(s.log), a = apps(s.log);
    ok("/early-access/?src=dm, then the plain apply address: every event and the application carry \"dm\"",
      ev.length >= 2 && ev[0].event === "ea_view" && ev.every((b) => b.src === "dm") && a.length === 1 && a[0].src === "dm", JSON.stringify(ev.map((b) => [b.event, b.src])));
    await ctx.close();
  }
  {
    const { s, ctx, page } = await visit("open");
    await page.goto(BASE + "/early-access/", { waitUntil: "networkidle" });
    await page.goto(BASE + APPLY + "?src=wa", { waitUntil: "networkidle" });
    await fillTo(page, await dataOf(page), 3, 28);
    await send(page); await sleep(400);
    const ev = evs(s.log), a = apps(s.log);
    ok("/early-access/ first (no ?src=), then ?src=wa: no src anywhere (the first page had none)",
      ev.every((b) => !("src" in b)) && a.length === 1 && !("src" in a[0]), JSON.stringify(ev.map((b) => b.src)));
    await ctx.close();
  }
  {
    // a visit that began on the site as it was before (its id kept, no source kept): it keeps no source
    const { s, ctx, page } = await visit("open", () => { try { if (!sessionStorage.getItem("maulya_visit")) sessionStorage.setItem("maulya_visit", "0b4c6a2e-1f3d-4a5b-8c7d-9e0f1a2b3c4d"); } catch (e) {} });
    await page.goto(BASE + APPLY + "?src=wa", { waitUntil: "networkidle" });
    await page.locator('[data-qwrap="1"] .opt').first().click(); await sleep(300);
    ok("a visit already begun before (its id kept, no source): ?src=wa later is not taken", evs(s.log).every((b) => !("src" in b)) && evs(s.log).length >= 1);
    await ctx.close();
  }

  // ---- 3. once per visit: a reload does not count a part again; a part is counted only by an answer in it
  console.log("\n== 3 · each part once per visit");
  {
    const { s, ctx, page } = await visit("open");
    await page.goto(BASE + APPLY + "?src=mail", { waitUntil: "networkidle" });
    const data = await dataOf(page);
    await page.locator('[data-qwrap="8"] input').fill("Test Person"); // Part 2's first question, before any of Part 1
    await sleep(300);
    let names = evs(s.log).map((b) => b.event);
    ok("an answer in Part 2 first: apply_started then apply_step_2, nothing for Parts 3 to 5", names.join() === "apply_view,apply_started,apply_step_2", names.join());
    await page.locator('[data-qwrap="9"] input').fill("test@example.com");
    await page.locator('[data-qwrap="8"] input').fill("Test Person Two");
    await sleep(300);
    ok("more answers in Part 2: apply_step_2 still once", evs(s.log).filter((b) => b.event === "apply_step_2").length === 1);
    await page.reload({ waitUntil: "networkidle" });
    await page.locator('[data-qwrap="8"] input').fill("Test Person");
    await fillTo(page, data, 1, 28);
    await sleep(400);
    names = evs(s.log).map((b) => b.event);
    ok("after a reload: apply_step_2 is not sent again; 3, 4 and 5 once each", ["apply_step_2", "apply_step_3", "apply_step_4", "apply_step_5"].every((n) => names.filter((x) => x === n).length === 1), names.join());
    ok("every event still carries \"mail\"", evs(s.log).every((b) => b.src === "mail"));
    await ctx.close();
  }

  // ---- 4. the walk address still works, ?src= beside it
  console.log("\n== 4 · the founders' walk");
  for (const q of ["?src=wa&walk=1", "?walk=1&src=dm", "?walk=1"]) {
    const { s, ctx, page, errs } = await visit("closed");
    await page.goto(BASE + APPLY + q, { waitUntil: "networkidle" });
    const open = (await page.locator("#apply").isVisible()) && (await page.locator("#walk-note").count()) === 1;
    await fillTo(page, await dataOf(page), 1, 28);
    const sent = await send(page); await sleep(300);
    const want = /src=(\w+)/.exec(q); const a = apps(s.log);
    ok(`${q} with the status closed: the form and the walk note show, the status is never asked, the application is sent` + (want ? ` with src "${want[1]}"` : " with no src"),
      open && sent && statusAsks(s.log) === 0 && a.length === 1 && (want ? a[0].src === want[1] : !("src" in a[0])) && errs.length === 0 && problems(s.log).length === 0,
      JSON.stringify({ open, sent, status: statusAsks(s.log), src: a[0] && a[0].src, problems: problems(s.log) }));
    await ctx.close();
  }
  {
    const { s, ctx, page } = await visit("closed");
    await page.goto(BASE + APPLY + "?src=wa", { waitUntil: "networkidle" }); await sleep(300);
    ok("?src=wa alone with the status closed: stays closed (no form), the status asked once",
      (await page.locator("#apply").isVisible()) === false && statusAsks(s.log) === 1);
    await ctx.close();
  }
  {
    const { s, ctx, page } = await visit("404");
    await page.goto(BASE + APPLY + "?src=dm", { waitUntil: "networkidle" }); await sleep(300);
    ok("?src=dm with the status answering 404 (Deploy 19): the form shows", await page.locator("#apply").isVisible());
    await ctx.close();
  }

  // ---- 5. the Survey: its counts carry the source; its answers door is unchanged
  console.log("\n== 5 · the Survey");
  {
    const { s, ctx, page, errs } = await visit("open");
    await page.goto(BASE + "/survey/?src=mail", { waitUntil: "networkidle" }); await sleep(400);
    const ev = evs(s.log);
    ok("/survey/?src=mail: site_survey_view carries src \"mail\"", ev.length >= 1 && ev[0].event === "site_survey_view" && ev[0].src === "mail", JSON.stringify(ev));
    ok("no page error; the stand-in found nothing wrong", errs.length === 0 && problems(s.log).length === 0, problems(s.log).join(" | "));
    await ctx.close();
  }

  // ---- 6. a server that is not up: nothing shown, nothing stops the visitor
  console.log("\n== 6 · no server");
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await ctx.route("https://app.maulya.in/**", (r) => r.abort());
    const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + APPLY + "?src=wa", { waitUntil: "networkidle" });
    await fillTo(page, await dataOf(page), 1, 14); await sleep(300);
    ok("every request fails: no page error, nothing shown under the button", errs.length === 0 && (await page.locator("#apply-state").innerText()) === "");
    await ctx.close();
  }

  // ---- 7. MLP/ARK-1939: the tag from any first page (Home, the Tools pages, any other: site.js keeps it, visit.js reads it)
  console.log("\n== 7 · any first page (ARK-1939)");
  const kept = (page) => page.evaluate(() => ({ src: sessionStorage.getItem("maulya_visit_src"), visit: sessionStorage.getItem("maulya_visit"),
    n: sessionStorage.length, ls: localStorage.length, cookie: document.cookie }));
  for (const [first, then, want] of [
    ["/?src=wa", ["/about/"], "wa"], ["/tools/?src=dm", [], "dm"], ["/tools/unit-converter/?src=mail", ["/pricing/"], "mail"],
    ["/pricing/?src=tools", [], "tools"], ["/?src=WA", [], "wa"], ["/blog/?src=somewhere", [], "other"],
    ["/?src=wa", ["/early-access/?src=dm"], "wa"], ["/", [APPLY + "?src=wa"], "wa"], ["/?src=", [], ""]]) {
    const { s, ctx, page, errs } = await visit("open");
    await page.goto(BASE + first, { waitUntil: "networkidle" });
    const k = await kept(page);
    const onFirst = s.log.length;
    if (!first.startsWith("/early-access")) {
      ok(`${first}: nothing sent from this page; only the tag kept (${first.includes("src=") && want ? `"${want}"` : "nothing"}), no visit id, no cookie, no localStorage`,
        onFirst === 0 && k.src === (first.includes("src=") && want ? want : null) && k.visit === null && k.n === (k.src === null ? 0 : 1) && k.ls === 0 && k.cookie === "",
        JSON.stringify({ sent: onFirst, ...k }));
    }
    for (const p of then) await page.goto(BASE + p, { waitUntil: "networkidle" });
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    await fillTo(page, await dataOf(page), 1, 28);
    const sent = await send(page); await sleep(400);
    const ev = evs(s.log), a = apps(s.log);
    ok(`${[first, ...then, APPLY].join(" → ")}: every count and the application carry ${want ? `"${want}"` : "no src"}`,
      sent && ev.length >= 4 && a.length === 1 && [...ev, a[0]].every((b) => (want ? b.src === want : !("src" in b))),
      JSON.stringify([...ev.map((b) => [b.event, b.src]), a.length ? a[0].src : "no application"]));
    ok("the stand-in found nothing wrong; no page error", problems(s.log).length === 0 && errs.length === 0, problems(s.log).concat(errs).join(" | "));
    await ctx.close();
  }
  {
    // a visit already begun (its id kept): a later ?src= on any page is not taken
    const { s, ctx, page } = await visit("open", () => { try { if (!sessionStorage.getItem("maulya_visit")) sessionStorage.setItem("maulya_visit", "0b4c6a2e-1f3d-4a5b-8c7d-9e0f1a2b3c4d"); } catch (e) {} });
    await page.goto(BASE + "/?src=wa", { waitUntil: "networkidle" });
    ok("a visit already begun (id kept): /?src=wa keeps no tag", (await kept(page)).src === null);
    await page.goto(BASE + APPLY, { waitUntil: "networkidle" });
    await page.locator('[data-qwrap="1"] .opt').first().click(); await sleep(300);
    ok("… and its counts carry no src", evs(s.log).length >= 1 && evs(s.log).every((b) => !("src" in b)));
    await ctx.close();
  }
  {
    // the same page with and without ?src=: the same words on screen
    const { ctx, page } = await visit("open");
    for (const p of ["/", "/tools/", "/tools/unit-converter/", "/pricing/"]) {
      await page.goto(BASE + p, { waitUntil: "networkidle" }); const plain = await page.locator("body").innerText();
      await page.goto(BASE + p + "?src=wa", { waitUntil: "networkidle" }); const tagged = await page.locator("body").innerText();
      ok(`${p}?src=wa shows the same words as ${p}`, plain === tagged);
    }
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${good} ok, ${bad} FAIL`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
