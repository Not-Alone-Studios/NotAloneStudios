// MLP/ARK-1847 (Lane LW, 17 Dec 2026): 28 questions (D43), "None" stands alone (D43 a), and the launch switch: the page asks
// GET https://app.maulya.in/api/v3/public/early-access/status when it opens (sections 9 and 10).
// MLP/SRK-122: the built /early-access/apply/ page against a MOCKED fetch (no browser, no network, no server).
//   node build/tools/send-test.cjs [dist/live folder, default dist/live]
// jsdom: JSDOM=<path to the jsdom package> (default: node's own lookup, then ~/Projects/maulya-srk/node_modules/jsdom).
// It loads the page that `node build/build.mjs` wrote, runs its real visit.js and apply.js, and replaces window.fetch. It checks:
//   a success (the waiting-list line shows, the form is gone), a "too many tries" 429 (the server's own line shows), a 500 and a network
//   error (the "Not sent" line shows, the typed answers and picks stay in the form, the button is back, a second try then works),
//   a 422 (the missing questions as links), the https-only rule (apiBase "http://..." or empty: nothing is sent, "Not sent" shows,
//   answers stay), and that no request ever goes anywhere but https://app.maulya.in/api/v3/public/early-access/...
const fs = require("fs");
const path = require("path");
const os = require("os");
function loadJsdom() {
  const tries = [process.env.JSDOM, "jsdom", path.join(os.homedir(), "Projects/maulya-srk/node_modules/jsdom")].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (e) { /* next */ } }
  throw new Error("jsdom not found: set JSDOM=<path to the jsdom package>");
}
const { JSDOM } = loadJsdom();
const DIST = path.resolve(process.argv[2] || path.join(__dirname, "..", "..", "dist", "live"));
const html = fs.readFileSync(path.join(DIST, "early-access/apply/index.html"), "utf8");
const visitJs = fs.readFileSync(path.join(DIST, "assets/visit.js"), "utf8");
const applyJs = fs.readFileSync(path.join(DIST, "assets/apply.js"), "utf8");

let bad = 0;
const ok = (what, cond, extra) => { if (!cond) bad++; console.log((cond ? "  ok   " : "  FAIL ") + what + (extra ? "  " + extra : "")); };
const tick = (ms) => new Promise((r) => setTimeout(r, ms));
const THANKS = "Thank you. You're on the waiting list. We read every application and reply to everyone within a week, chosen or not.";
const NOT_SENT = "Not sent. Your answers are still on this screen. Please try again, or WhatsApp 99801 40777.";
const TOO_MANY = "Too many applications from this connection. Please try again in an hour.";
const APPS = "https://app.maulya.in/api/v3/public/early-access/applications";
const EVENTS = "https://app.maulya.in/api/v3/public/early-access/events";

// a page with a mocked fetch. onApplication(call) -> a Response, or throws for a network error. Every call is recorded in `calls`.
function open({ apiBase, onApplication, onStatus }) {
  const dom = new JSDOM(html, { url: "https://maulya.in/early-access/apply/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const calls = [];
  w.scrollTo = () => {};
  w.fetch = (url, opts) => {
    const call = { url: String(url), method: (opts && opts.method) || "GET", body: opts && opts.body ? JSON.parse(opts.body) : null };
    calls.push(call);
    call.credentials = opts && opts.credentials; call.mode = opts && opts.mode;
    if (call.url.endsWith("/events")) return Promise.resolve(new Response(null, { status: 204 }));
    if (call.url.endsWith("/status")) { try { return Promise.resolve(onStatus ? onStatus(call) : new Response(JSON.stringify({ open: true, opened_at: "2026-12-19T04:30:00+00:00" }), { status: 200, headers: { "content-type": "application/json" } })); } catch (e) { return Promise.reject(e); } }
    try { return Promise.resolve(onApplication(call)); } catch (e) { return Promise.reject(e); }
  };
  if (apiBase !== undefined) w.document.getElementById("ea-visit").setAttribute("data-api-base", apiBase);
  w.eval(visitJs);
  w.eval(applyJs);
  return { w, calls, doc: w.document, apps: () => calls.filter((c) => c.url.endsWith("/applications")) };
}

// fill the form the way a person does: click the first answer of every button question, type the text ones, tick the consent box
function fill(p) {
  const { doc, w } = p;
  const typed = (el, v) => { el.value = v; el.dispatchEvent(new w.Event("input", { bubbles: true })); };
  for (let n = 1; n <= 28; n++) {
    const wrap = doc.querySelector(`[data-qwrap="${n}"]`);
    const opt = wrap.querySelector(".opt");
    if (opt) opt.click();
    else if (n === 8) typed(wrap.querySelector("input"), "Test Person");
    else if (n === 9) typed(wrap.querySelector("input"), "test@example.com");
    else if (n === 10) typed(wrap.querySelector("input"), "98765 43210");
    else if (n === 11) typed(wrap.querySelector("input"), "Testville, Karnataka");
    else if (n === 14) typed(wrap.querySelector("input"), "Test Valuers");
    else if (n === 28) typed(wrap.querySelector("textarea"), "Nothing else.");
  }
  const c = doc.getElementById("consent"); c.checked = true; c.dispatchEvent(new w.Event("change", { bubbles: true }));
}
const state = (p) => p.doc.getElementById("apply-state").textContent.replace(/\s+/g, " ").trim();
const btn = (p) => p.doc.getElementById("apply-btn");
const press = async (p) => { btn(p).click(); await tick(60); };
// the answers are still in the form: the picks are pressed, the typed text is there, the box is ticked, the button is back
function kept(p) {
  const { doc } = p;
  return doc.querySelector('[data-qwrap="1"] .opt[aria-pressed="true"]') !== null
    && doc.getElementById("q8").value === "Test Person" && doc.getElementById("q9").value === "test@example.com"
    && doc.getElementById("q28").value === "Nothing else." && doc.getElementById("consent").checked
    && !doc.getElementById("apply").hidden;
}
const buttonBack = (p) => btn(p).textContent === "Send my application" && btn(p).getAttribute("aria-disabled") === "false" && !p.doc.getElementById("apply").hasAttribute("aria-busy");
const onlyAppMaulya = (p) => p.calls.every((c) => /^https:\/\/app\.maulya\.in\/api\/v3\/public\/early-access\/(events|applications|status)$/.test(c.url));
const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

(async () => {
  console.log("\n== 0 · what the built page has");
  ok("the built page says sendTo server and apiBase https://app.maulya.in", /id="ea-visit"[^>]*data-api-base="https:\/\/app\.maulya\.in"[^>]*data-send-to="server"/.test(html));
  ok("the built page has no data-endpoint (no Apps Script address)", !/data-endpoint/.test(html));
  ok("the built pages and scripts name no Google address", !/script\.google\.com|\/macros\//.test(html + visitJs + applyJs));

  console.log("\n== 1 · a send that works");
  {
    const p = open({ onApplication: () => json(201, { ok: true }) });
    fill(p);
    ok("the button is ready once every question and the box are done", btn(p).getAttribute("aria-disabled") === "false");
    await press(p);
    const done = p.doc.getElementById("apply-done");
    ok("the waiting-list line shows", !done.hidden && done.textContent.trim() === THANKS, done.textContent.trim());
    ok("the form is gone", p.doc.getElementById("apply").hidden);
    ok("one application was posted, to https://app.maulya.in/.../applications", p.apps().length === 1 && p.apps()[0].url === APPS && p.apps()[0].method === "POST");
    const b = p.apps()[0].body;
    ok("the body has visit, 28 answers' keys (27 + the optional one written), consent true, website empty", /^[0-9a-f-]{36}$/.test(b.visit) && b.consent === true && b.website === "" && Object.keys(b.answers).length === 28, `${Object.keys(b.answers).length} keys`);
    ok("D43: the age group and the lenders are sent with the server's new keys (and the old other_lenders is not)", b.answers.age_group === "under_30" && JSON.stringify(b.answers.other_lender_kinds) === '["cooperative"]' && !("other_lenders" in b.answers), JSON.stringify([b.answers.age_group, b.answers.other_lender_kinds, "other_lenders" in b.answers]));
    ok("the answers are the server's codes, not the words people read", b.answers.lost_next_file === "yes_more_than_once" && b.answers.whatsapp === "9876543210");
    ok("nothing went anywhere but https://app.maulya.in/api/v3/public/early-access/", onlyAppMaulya(p), p.calls.map((c) => c.url).join(" "));
  }

  console.log("\n== 2 · \"too many tries\" (429): the server's own line");
  {
    const p = open({ onApplication: () => json(429, { error_code: "early_access.rate_limited", message: TOO_MANY }) });
    fill(p); await press(p);
    ok("the server's own line shows", state(p) === TOO_MANY, state(p));
    ok("the form and every answer are still there, the button is back", kept(p) && buttonBack(p));
    ok("the confirmation is not shown", p.doc.getElementById("apply-done").hidden);
  }

  console.log("\n== 3 · a 500: \"Not sent\", nothing lost, and a second try works");
  {
    let fail = true;
    const p = open({ onApplication: () => (fail ? json(500, { error_code: "internal" }) : json(201, { ok: true })) });
    fill(p); await press(p);
    ok('the "Not sent" line shows, word for word', state(p) === NOT_SENT, state(p));
    ok("the form and every answer are still there, the button is back", kept(p) && buttonBack(p));
    fail = false; await press(p);
    ok("a second try, with the server back, shows the waiting-list line", !p.doc.getElementById("apply-done").hidden && p.doc.getElementById("apply-done").textContent.trim() === THANKS);
    ok("the second try posted the same answers", p.apps().length === 2 && JSON.stringify(p.apps()[0].body.answers) === JSON.stringify(p.apps()[1].body.answers));
  }

  console.log("\n== 4 · a network error (fetch rejects)");
  {
    const p = open({ onApplication: () => { throw new TypeError("Failed to fetch"); } });
    fill(p); await press(p);
    ok('the "Not sent" line shows, word for word', state(p) === NOT_SENT, state(p));
    ok("the form and every answer are still there, the button is back", kept(p) && buttonBack(p));
  }

  console.log("\n== 5 · a reply that is not JSON, or a 502 page (proxy error): \"Not sent\"");
  {
    const p = open({ onApplication: () => new Response("<html>Bad gateway</html>", { status: 502 }) });
    fill(p); await press(p);
    ok('the "Not sent" line shows', state(p) === NOT_SENT && kept(p) && buttonBack(p), state(p));
  }

  console.log("\n== 6 · a 422 (the server says what is missing): each one as a link, answers kept");
  {
    const p = open({ onApplication: () => json(422, { error_code: "early_access.missing", missing: ["whatsapp", "consent"] }) });
    fill(p); await press(p);
    const links = [...p.doc.querySelectorAll("#apply-state a[data-goto]")].map((a) => a.textContent);
    ok("two links: the WhatsApp question and the box to agree", links.length === 2 && links[0].startsWith("10. WhatsApp number") && links[1] === "The box to agree", JSON.stringify(links));
    ok("every answer is still there, the button is back", kept(p) && buttonBack(p));
  }

  console.log("\n== 7 · https only: apiBase that is not an https:// address");
  for (const base of ["http://app.maulya.in", "HTTP://app.maulya.in", "//app.maulya.in", "app.maulya.in", "http://127.0.0.1:8770", "ftp://app.maulya.in", ""]) {
    const p = open({ apiBase: base, onApplication: () => json(201, { ok: true }) });
    fill(p); await press(p);
    ok(`apiBase ${JSON.stringify(base)}: nothing was sent at all (no application, no count)`, p.calls.length === 0, p.calls.map((c) => c.url).join(" "));
    ok(`apiBase ${JSON.stringify(base)}: the "Not sent" line shows, the answers stay, the button is back`, state(p) === NOT_SENT && kept(p) && buttonBack(p), state(p));
  }
  {
    const p = open({ apiBase: "https://app.maulya.in/", onApplication: () => json(201, { ok: true }) });
    fill(p); await press(p);
    ok('apiBase "https://app.maulya.in/" (a trailing slash) still works and posts to the same address', p.apps().length === 1 && p.apps()[0].url === APPS);
  }
  {
    // the trap field: a robot is thanked and nothing is sent
    const p = open({ onApplication: () => json(201, { ok: true }) });
    fill(p); p.doc.getElementById("website").value = "http://spam.example"; await press(p);
    ok("a filled trap field: thanked, and no application is posted", p.apps().length === 0 && !p.doc.getElementById("apply-done").hidden);
  }

  console.log("\n== 8 · counting is also https only, and only to app.maulya.in");
  {
    const p = open({ onApplication: () => json(201, { ok: true }) });
    fill(p); await tick(100);
    const evs = p.calls.filter((c) => c.url === EVENTS).map((c) => c.body.event);
    ok("apply_view, apply_started, survey_done and apply_step_2 to apply_step_5 were counted, once each, to https://app.maulya.in", evs.join() === "apply_view,apply_started,survey_done,apply_step_2,apply_step_3,apply_step_4,apply_step_5", evs.join());
  }

  console.log("\n== 9 · the launch switch (MLP/ARK-1847): the page asks Maulya's server whether early access is open");
  {
    ok("the built page starts in data-state checking, names the status path, and has the six-second fallback", /id="apply-door" data-state="checking" data-status-path="\/api\/v3\/public\/early-access\/status"/.test(html) && /setTimeout\(function\(\)\{var d=document\.getElementById\("apply-door"\)/.test(html) && /,6000\)/.test(html));
    const css = fs.readFileSync(path.join(DIST, "assets/site.css"), "utf8");
    ok("the stylesheet hides the form while checking (with JavaScript) and when closed", /\.js \.apply-door\[data-state="checking"\] > form/.test(css) && /\.apply-door\[data-state="closed"\] > form/.test(css));
    const door = (p) => p.doc.getElementById("apply-door").getAttribute("data-state");
    const soonShown = (p) => !p.doc.getElementById("door-soon").hidden;
    const statusCalls = (p) => p.calls.filter((c) => c.url.endsWith("/status"));
    const answer = (status, body, raw) => () => new Response(raw !== undefined ? raw : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
    {
      const p = open({ onStatus: answer(200, { open: false, opened_at: null }) });
      await tick(80);
      ok('closed ({"open": false}): the state is closed, "Early access opens soon." shows, the heading and title say it, no form is offered', door(p) === "closed" && soonShown(p) && p.doc.getElementById("apply-h1").textContent === "Early access opens soon." && p.doc.title.startsWith("Early access opens soon.") && p.doc.body.classList.contains("door-closed"), door(p));
      ok("closed: the status was asked once, with GET, no cookies, to https://app.maulya.in/api/v3/public/early-access/status", statusCalls(p).length === 1 && statusCalls(p)[0].url === "https://app.maulya.in/api/v3/public/early-access/status" && statusCalls(p)[0].method === "GET" && statusCalls(p)[0].credentials === "omit", JSON.stringify(statusCalls(p).map((c) => [c.method, c.url, c.credentials])));
      ok("closed: no application is posted by merely opening the page", p.apps().length === 0 && onlyAppMaulya(p));
    }
    {
      const p = open({ onStatus: answer(200, { open: true, opened_at: "2026-12-19T04:30:00+00:00" }) });
      await tick(80);
      ok('open ({"open": true}): the form is shown, the "soon" words are not', door(p) === "open" && !soonShown(p) && !p.doc.body.classList.contains("door-closed") && p.doc.getElementById("apply-h1").textContent === "Apply to use Maulya free, and help shape it", door(p));
    }
    for (const [name, onStatus] of [
      ["a 500", answer(500, { error_code: "server_error" })],
      ["a 404", answer(404, { detail: "Not Found" })],
      ["a network error", () => { throw new TypeError("Failed to fetch"); }],
      ["a 200 that is not JSON", answer(200, null, "<html>maintenance</html>")],
      ["a 200 with the wrong shape", answer(200, { status: "maybe" })],
      ['"open" as the word false (not a boolean)', answer(200, { open: "false", opened_at: null })],
      ['"open": null', answer(200, { open: null, opened_at: null })],
      ["an empty object", answer(200, {})],
    ]) {
      const p = open({ onStatus });
      await tick(80);
      ok(`${name}: the form is shown (never lose an applicant)`, door(p) === "open" && !soonShown(p), door(p));
    }
    {
      const p = open({ onStatus: () => new Promise(() => {}) }); // never answers
      await tick(300);
      ok("a status that never answers: the page is still waiting after 300 ms (the form waits)", door(p) === "checking");
      await tick(4300);
      ok("a status that never answers: after 4 seconds the form is shown", door(p) === "open" && !soonShown(p), door(p));
    }
    for (const base of ["http://app.maulya.in", ""]) {
      const p = open({ apiBase: base, onStatus: answer(200, { open: false, opened_at: null }) });
      await tick(80);
      ok(`apiBase ${JSON.stringify(base)} (not https): no status request, the form is shown`, statusCalls(p).length === 0 && door(p) === "open");
    }
    {
      // closed, then the form still works if the page is later told the door is open (a reload): a fresh page reads the new answer
      const p = open({ onStatus: answer(200, { open: true, opened_at: "2026-12-19T04:30:00+00:00" }), onApplication: () => json(201, { ok: true }) });
      await tick(80); fill(p); await press(p);
      ok("open: a full application is sent and thanked", p.apps().length === 1 && !p.doc.getElementById("apply-done").hidden);
    }
  }

  console.log("\n== 10 · D43 (a): \"None\" under \"Which other lenders do you do valuations for?\" stands alone");
  {
    const p = open({ onApplication: () => json(201, { ok: true }) });
    const wrap = p.doc.querySelector('[data-qwrap="20"]');
    const btns = [...wrap.querySelectorAll(".opt")];
    const pressed = () => btns.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent);
    ok("the question is Question 20 and its four choices are the approved words", btns.map((b) => b.textContent).join(" | ") === "Co-operative banks | Private banks | NBFCs and housing finance companies | None", btns.map((b) => b.textContent).join(" | "));
    btns[0].click(); btns[2].click();
    ok("two kinds can be ticked together", pressed().join() === "Co-operative banks,NBFCs and housing finance companies", pressed().join());
    btns[3].click();
    ok('ticking "None" clears the others', pressed().join() === "None", pressed().join());
    btns[1].click();
    ok('ticking another kind clears "None"', pressed().join() === "Private banks", pressed().join());
    btns[3].click(); btns[3].click();
    ok('"None" can be ticked off again, leaving the question unanswered', pressed().length === 0 && p.doc.querySelector('[data-qwrap="20"] .opt[aria-pressed="true"]') === null);
    btns[3].click(); fill(p); // fill() clicks the first choice, which clears None
    await press(p);
    const b = p.apps()[0] && p.apps()[0].body;
    ok("what is sent is never None together with another kind", b && JSON.stringify(b.answers.other_lender_kinds) === '["cooperative"]', b && JSON.stringify(b.answers.other_lender_kinds));
  }

  console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  process.exit(bad ? 1 : 0);
})();
