// MLP/SRK-122: the BUILT Survey (/survey/) with earlyAccess.sendTo "server" never calls Google. A real browser, no real network:
//   node build/tools/survey-send-test.cjs [dist/live folder, default dist/live]
// Playwright: PW=<path to playwright or playwright-core> (default: node's lookup, then ~/Projects/maulya-srk/node_modules/playwright);
// CHROME=<path to chrome.exe or msedge.exe> (default: the installed Chrome or Edge).
// The built folder is served from a local http server (127.0.0.1). Every other address is answered by this script itself and recorded:
// https://app.maulya.in/** gets a 204/201 with CORS; anything else is recorded and refused. It walks the Survey to its last screen
// and checks every address it tried:
//   run 1: as built (visit.js loads): the answers go to https://app.maulya.in/api/v3/public/site-survey/responses and nowhere else
//   run 2: visit.js is blocked (window.MaulyaEA never exists): the Survey sends NOTHING, in particular not to Google
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
function load(names) { for (const n of names.filter(Boolean)) { try { return require(n); } catch (e) { /* next */ } } throw new Error("Playwright not found: set PW=<path>"); }
const { chromium } = load([process.env.PW, "playwright", "playwright-core", path.join(os.homedir(), "Projects/maulya-srk/node_modules/playwright")]);
const DIST = path.resolve(process.argv[2] || path.join(__dirname, "..", "..", "dist", "live"));
const CHROME = process.env.CHROME || ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => fs.existsSync(p));
let bad = 0;
const ok = (what, cond, extra) => { if (!cond) bad++; console.log((cond ? "  ok   " : "  FAIL ") + what + (extra ? "  " + extra : "")); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".ico": "image/x-icon", ".xml": "application/xml" };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      let f = path.join(DIST, p); if (p.endsWith("/")) f = path.join(f, "index.html");
      if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("no"); }
      res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
    }).listen(0, "127.0.0.1", () => resolve(srv));
  });
}

const kindOf = (page) => page.evaluate(() => {
  if (document.querySelector("#sv-submit-status")) return "done";
  if (document.querySelector(".sv-review-list")) return "review";
  if (document.querySelector(".sv-textarea")) return "text";
  if (document.querySelector(".sv-option[data-qid]")) return "q";
  if (document.querySelector("#sv-start")) return "intro";
  return "chapter";
});
const sig = (page) => page.evaluate(() => (document.querySelector(".sv-card") ? document.querySelector(".sv-card").innerText.slice(0, 120) : "") + "|" + (document.getElementById("sv-q-lbl") || {}).textContent);
async function waitChange(page, before) { await page.waitForFunction((b) => { const c = document.querySelector(".sv-card"); return ((c ? c.innerText.slice(0, 120) : "") + "|" + (document.getElementById("sv-q-lbl") || {}).textContent) !== b; }, before, { timeout: 8000 }); await sleep(120); }
async function toReview(page) {
  for (let guard = 0; guard < 120; guard++) {
    const kind = await kindOf(page);
    if (kind === "review" || kind === "done") return kind;
    const before = await sig(page);
    if (kind === "intro") await page.locator("#sv-start").click();
    else if (kind === "chapter") await page.keyboard.press("Enter");
    else if (kind === "text") { await page.locator(".sv-textarea").fill("Typed answer."); await page.locator("#sv-next").click(); }
    else await page.keyboard.press("1");
    await waitChange(page, before);
  }
  throw new Error("the Survey did not reach its review screen");
}

async function run(base, browser, { blockVisit }) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await ctx.newPage();
  const seen = []; // every request that is not to the local test server
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => {
    const rq = route.request(), u = new URL(rq.url());
    seen.push({ method: rq.method(), url: rq.url() });
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS" };
    if (u.origin === "https://app.maulya.in") {
      if (rq.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      if (u.pathname.endsWith("/events")) return route.fulfill({ status: 204, headers: cors });
      if (u.pathname.endsWith("/site-survey/responses")) return route.fulfill({ status: 201, headers: { ...cors, "content-type": "application/json" }, body: '{"ok":true}' });
    }
    return route.abort(); // anything else is refused
  });
  if (blockVisit) await page.route("**/assets/visit.js*", (route) => route.abort());
  await page.goto(base + "/survey/", { waitUntil: "load" });
  await sleep(300);
  const hasEA = await page.evaluate(() => !!window.MaulyaEA);
  const kind = await toReview(page);
  // state "attached": with no address the Survey hides its status line (display none), so it is never "visible"
  if (kind === "review") { await page.locator("#sv-next").click(); await page.waitForSelector("#sv-submit-status", { state: "attached", timeout: 8000 }); }
  await sleep(1800); // the old path retries once after 1.2 s: wait for it
  const status = await page.locator("#sv-submit-status").innerText().catch(() => "");
  await ctx.close();
  return { seen, hasEA, status };
}

(async () => {
  const html = fs.readFileSync(path.join(DIST, "survey/index.html"), "utf8");
  console.log("\n== what the built Survey has");
  ok("APPS_SCRIPT_URL is empty in the built page (sendTo server)", /const APPS_SCRIPT_URL = '';/.test(html));
  ok("no script.google.com address anywhere in the built Survey", !/script\.google\.com/.test(html));
  ok('the shared visit.js tag says data-send-to="server" and data-api-base="https://app.maulya.in"', /id="ea-visit"[^>]*data-api-base="https:\/\/app\.maulya\.in"[^>]*data-send-to="server"/.test(html));

  const srv = await serve();
  const base = "http://127.0.0.1:" + srv.address().port;
  const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
  try {
    console.log("\n== run 1 · as built: visit.js loads");
    const a = await run(base, browser, { blockVisit: false });
    ok("window.MaulyaEA exists", a.hasEA);
    // a SEND is any request that is not a plain GET (a POST, or the CORS preflight); a GET is the page loading something (here: its fonts)
    const sends = a.seen.filter((x) => x.method !== "GET"), loads = a.seen.filter((x) => x.method === "GET");
    ok("every send (POST or preflight) is to https://app.maulya.in/api/v3/public/", sends.length > 0 && sends.every((x) => /^https:\/\/app\.maulya\.in\/api\/v3\/public\//.test(x.url)), sends.map((x) => x.method + " " + x.url).join(" | "));
    ok("the answers went to /site-survey/responses", sends.some((x) => x.method === "POST" && x.url === "https://app.maulya.in/api/v3/public/site-survey/responses"));
    ok("nothing went to script.google.com (no request of any kind)", !a.seen.some((x) => /script\.google\.com|googleusercontent\.com/.test(x.url)));
    console.log("  note  the Survey also LOADS (GET): " + (loads.map((x) => new URL(x.url).host).filter((h, i, all) => all.indexOf(h) === i).join(", ") || "nothing external"));
    ok("the Survey ends on 'Submitted ✅'", /Submitted/.test(a.status), JSON.stringify(a.status));

    console.log("\n== run 2 · visit.js is blocked (the shared script never loads)");
    const b = await run(base, browser, { blockVisit: true });
    ok("window.MaulyaEA does not exist (the block worked)", !b.hasEA);
    const bSends = b.seen.filter((x) => x.method !== "GET");
    ok("the Survey sent NOTHING (no POST, no preflight): not to Google, not to app.maulya.in", bSends.length === 0, bSends.map((x) => x.method + " " + x.url).join(" | "));
    ok("and no request of any kind to script.google.com", !b.seen.some((x) => /script\.google\.com|googleusercontent\.com/.test(x.url)));
  } finally { await browser.close(); srv.close(); }
  console.log(bad ? `\n${bad} FAILED` : "\nall passed");
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
