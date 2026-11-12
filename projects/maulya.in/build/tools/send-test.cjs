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
function open({ apiBase, onApplication }) {
  const dom = new JSDOM(html, { url: "https://maulya.in/early-access/apply/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const calls = [];
  w.scrollTo = () => {};
  w.fetch = (url, opts) => {
    const call = { url: String(url), method: (opts && opts.method) || "GET", body: opts && opts.body ? JSON.parse(opts.body) : null };
    calls.push(call);
    if (call.url.endsWith("/events")) return Promise.resolve(new Response(null, { status: 204 }));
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
  for (let n = 1; n <= 27; n++) {
    const wrap = doc.querySelector(`[data-qwrap="${n}"]`);
    const opt = wrap.querySelector(".opt");
    if (opt) opt.click();
    else if (n === 8) typed(wrap.querySelector("input"), "Test Person");
    else if (n === 9) typed(wrap.querySelector("input"), "test@example.com");
    else if (n === 10) typed(wrap.querySelector("input"), "98765 43210");
    else if (n === 11) typed(wrap.querySelector("input"), "Testville, Karnataka");
    else if (n === 13) typed(wrap.querySelector("input"), "Test Valuers");
    else if (n === 27) typed(wrap.querySelector("textarea"), "Nothing else.");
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
    && doc.getElementById("q27").value === "Nothing else." && doc.getElementById("consent").checked
    && !doc.getElementById("apply").hidden;
}
const buttonBack = (p) => btn(p).textContent === "Send my application" && btn(p).getAttribute("aria-disabled") === "false" && !p.doc.getElementById("apply").hasAttribute("aria-busy");
const onlyAppMaulya = (p) => p.calls.every((c) => /^https:\/\/app\.maulya\.in\/api\/v3\/public\/early-access\/(events|applications)$/.test(c.url));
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
    ok("the body has visit, 27 answers' keys (26 + the optional one written), consent true, website empty", /^[0-9a-f-]{36}$/.test(b.visit) && b.consent === true && b.website === "" && Object.keys(b.answers).length === 27, `${Object.keys(b.answers).length} keys`);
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
    ok("apply_view, apply_started and survey_done were counted, once each, to https://app.maulya.in", evs.join() === "apply_view,apply_started,survey_done", evs.join());
  }

  console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  process.exit(bad ? 1 : 0);
})();
