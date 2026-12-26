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

  var SRC = "maulya_visit_src", memSrc = null;
  function srcOf(search) {
    var v = null, s = String(search || "");
    try { v = new URLSearchParams(s).get("src"); } catch (e) {
      var m = /[?&]src=([^&#]*)/.exec(s);
      if (m) { try { v = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (x) { v = m[1]; } }
    }
    if (!v) return "";
    v = v.toLowerCase();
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
  try { src(); } catch (e) {}

  function isHttps(u) { return /^https:\/\/[^\/\s]/i.test(u); }

  function post(path, body, options) {
    if (!isHttps(apiBase())) return Promise.reject(new Error("apiBase is not an https:// address"));
    var o ={ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit", mode: "cors" };
    if (options) for (var k in options) o[k] = options[k];
    return fetch(apiBase() + path, o);
  }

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
    p.then(function (r) { busy = false; if (r && r.ok) pump(); else fail(); }).catch(fail);
  }
  function count(event) {
    try {
      if (!event || seen[event] || !isHttps(apiBase()) || !window.fetch || isDown()) return;
      seen[event] = true;
      queue.push({ visit: visit(), event: event, page: location.pathname });
      var tagSrc = src(); if (tagSrc) queue[queue.length - 1].src = tagSrc;
      pump();
    } catch (e) {   }
  }

  window.MaulyaEA = { visit: visit, apiBase: apiBase, sendTo: sendTo, count: count, post: post, get: get };
  window.MaulyaEA.src = src;
  var first = tag.getAttribute("data-event");
  if (first && (first.indexOf("site_survey") !== 0 || sendTo() === "server")) count(first);
})();
