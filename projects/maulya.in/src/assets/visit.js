// maulya.in (MLP/SRK-99, addenda 1 and 2): the one shared visit-id and counting helper, written once. It is loaded by /early-access/,
// /early-access/apply/ and the Survey page (a <script id="ea-visit" data-api-base data-send-to data-event> tag, from build/layout.mjs).
//
//  - The visit id is a random uuid v4 kept in sessionStorage only. Never a cookie, never localStorage. If sessionStorage is not
//    available the id lives in memory for the page.
//  - Counting is "fire and forget": POST {apiBase}/api/v3/public/early-access/events, JSON {"visit","event","page"}, answered 204,
//    sent with fetch, credentials omitted (MLP/ARK-1905: no keepalive; a keepalive request with a JSON body needs a preflight, and
//    some browsers refuse that pair, so counts were lost; the counts go on a page's view and first answer, never as a page closes). A failed count never shows anything and never stops anyone.
//  - It sends events only once the server has answered: the first event is the probe. If it fails (no network, not a 2xx), nothing
//    more is sent for the rest of the visit (a flag in sessionStorage), so a server that is not live yet is not hit by every page.
//  - Each event is sent at most once per page load. No tracker of any other kind: no analytics, no pixel.
//  - window.MaulyaEA offers: visit(), apiBase(), sendTo() (read live from the tag, so a page can follow the setting), count(event),
//    post(path, body, options) for the pages' own sends to the server, and get(path, options) (MLP/ARK-1847) for the launch status.
(function () {
  "use strict";
  var tag = document.getElementById("ea-visit");
  if (!tag || window.MaulyaEA) return;
  var KEY = "maulya_visit", DOWN = "maulya_count_down";
  var memVisit = null, memDown = false;

  function uuid() {
    var c = window.crypto;
    if (c && c.randomUUID) return c.randomUUID();
    var b = new Uint8Array(16);
    if (c && c.getRandomValues) c.getRandomValues(b); else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  function visit() {
    try {
      var v = sessionStorage.getItem(KEY);
      if (v && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v)) return v;
      v = uuid(); sessionStorage.setItem(KEY, v); return v;
    } catch (e) { if (!memVisit) memVisit = uuid(); return memVisit; }
  }
  function apiBase() { return (tag.getAttribute("data-api-base") || "").replace(/\/$/, ""); }
  function sendTo() { return tag.getAttribute("data-send-to") === "server" ? "server" : "sheet"; }
  function isDown() { try { return sessionStorage.getItem(DOWN) === "1"; } catch (e) { return memDown; } }
  function setDown() { memDown = true; try { sessionStorage.setItem(DOWN, "1"); } catch (e) {} }

  // MLP/ARK-1917 (Shrinivas's section 3, the form tracker; main chat #43's wire contract): which shared link the visit came from. It is
  // read once, from ?src= on the visit's first page (the first page in this tab that loads this script), and kept beside the visit id in
  // sessionStorage (never a cookie, never localStorage): "wa", "dm", "mail" and "tools" as they are (the Tools pages' Apply links carry
  // ?src=tools: main chat #43, Fri 20:3x, on Shrinivas's Tools job approved 20:19), any other non-empty value as "other", and
  // nothing when that first page had no ?src=. Each count then carries it as "src"; apply.js puts it at the application's top level,
  // never inside "answers". A visit that began before this script knew of ?src= (its id already kept, no source) keeps no source.
  var SRC = "maulya_visit_src", memSrc = null;
  function srcOf(search) {
    var v = null, s = String(search || "");
    try { v = new URLSearchParams(s).get("src"); } catch (e) {
      var m = /[?&]src=([^&#]*)/.exec(s);
      if (m) { try { v = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (x) { v = m[1]; } }
    }
    if (!v) return "";
    v = v.toLowerCase(); // MLP/ARK-1952, Shrinivas's answer 28 (b) (Sat 19 Dec 2026, 14:2x): a tag in capitals is the same tag (?src=WA is wa)
    return v === "wa" || v === "dm" || v === "mail" || v === "tools" ? v : "other";
  }
  function src() {
    try {
      var s = sessionStorage.getItem(SRC);
      if (s !== null) return s === "wa" || s === "dm" || s === "mail" || s === "tools" || s === "other" ? s : "";
      s = sessionStorage.getItem(KEY) ? "" : srcOf(location.search);
      sessionStorage.setItem(SRC, s);
      return s;
    } catch (e) { if (memSrc === null) memSrc = srcOf(location.search); return memSrc; }
  }
  try { src(); } catch (e) {} // fixed here, on this page, before its first count makes the visit id

  // https only (MLP/SRK-122): this is where every address to the server is built (events, applications, the Survey). If apiBase is
  // not an https:// address nothing is sent: the promise is rejected, so a page treats it like a network error (apply.js shows its
  // "Not sent..." line with the answers kept; a count fails quietly).
  function isHttps(u) { return /^https:\/\/[^\/\s]/i.test(u); }

  function post(path, body, options) {
    if (!isHttps(apiBase())) return Promise.reject(new Error("apiBase is not an https:// address"));
    var o ={ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit", mode: "cors" };
    if (options) for (var k in options) o[k] = options[k];
    return fetch(apiBase() + path, o);
  }

  // MLP/ARK-1847: a read, for the launch status (the application page asks whether early access is open). Same rules as post(): https only,
  // no cookies, the answer is the caller's to read; a failure is the caller's to treat as "open" (never lose an applicant).
  function get(path, options) {
    if (!isHttps(apiBase())) return Promise.reject(new Error("apiBase is not an https:// address"));
    var o = { method: "GET", credentials: "omit", mode: "cors", headers: { "Accept": "application/json" } };
    if (options) for (var k in options) o[k] = options[k];
    return fetch(apiBase() + path, o);
  }

  var queue = [], busy = false, seen = {};
  function fail() { busy = false; queue = []; setDown(); }
  function pump() {
    if (busy || !queue.length) return;
    busy = true;
    var e = queue.shift(), p;
    try { p = post("/api/v3/public/early-access/events", e); } catch (x) { fail(); return; }
    // (post() may return a rejected promise: the .catch(fail) below handles it)
    p.then(function (r) { busy = false; if (r && r.ok) pump(); else fail(); }).catch(fail);
  }
  function count(event) {
    try {
      if (!event || seen[event] || !isHttps(apiBase()) || !window.fetch || isDown()) return;
      seen[event] = true;
      queue.push({ visit: visit(), event: event, page: location.pathname });
      var tagSrc = src(); if (tagSrc) queue[queue.length - 1].src = tagSrc; // MLP/ARK-1917: left out when the visit has no source
      pump();
    } catch (e) { /* a count never shows anything and never stops anyone */ }
  }

  window.MaulyaEA = { visit: visit, apiBase: apiBase, sendTo: sendTo, count: count, post: post, get: get };
  window.MaulyaEA.src = src; // MLP/ARK-1917: "wa", "dm", "mail", "tools", "other" or "" (no source)
  var first = tag.getAttribute("data-event");
  // The Survey counts only when it sends to the server (addendum 2); the early-access pages count whichever sendTo is set.
  if (first && (first.indexOf("site_survey") !== 0 || sendTo() === "server")) count(first);
})();
