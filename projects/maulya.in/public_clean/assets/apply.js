// maulya.in (MLP/ARK-719; MLP/SRK-99 addenda 1 and 2): the early-access application page (/early-access/apply/). The words are in
// src/pages/early-access-apply.mjs and arrive as JSON in #apply-data: this file holds the behaviour only.
//  - an answer button is a real <button aria-pressed>; the reply to it appears under the question in a role="status" box
//  - "Send my application" stays off (aria-disabled, so a keyboard can still reach it and ask what is missing) until every
//    question marked * is answered and the consent box is ticked, and the page says which are still needed. Pressed
//    half-done it sends nothing and lists what is missing, each item a link to its question
//  - WHERE THE ANSWERS GO (MLP/SRK-122): only to Maulya's server, POST {apiBase}/api/v3/public/early-access/applications, the contract's
//    keys and values: {"visit","answers":{...},"consent":true,"website":""}. 201 -> the confirmation; 422 early_access.missing -> the
//    missing questions as links; 429 -> the server's message; a network error or 5xx -> "Not sent...". The address is built in
//    src/assets/visit.js (post()), which refuses anything that is not https:// (the page then shows the same "Not sent..." line).
//    A failed send keeps every answer on the screen. No application is lost silently.
//  - counting (visit.js, fire and forget): apply_started on the first answer, survey_done when the seven Part 1 questions are answered
//  - "website" is a hidden trap field (aria-hidden, tabindex -1, off screen): a person never sees or reaches it
//  - MLP/ARK-1847, THE LAUNCH SWITCH (main chat #42's contract): when the page opens it reads GET {apiBase}/api/v3/public/early-access/status
//    -> {"open": bool, "opened_at": str|null}. open === false: the form is hidden and the page says early access opens soon. open === true,
//    or ANYTHING else (no answer, an error, a slow server, an answer that is not that shape, a blocked script): the form is shown. The
//    only thing that hides the form is the server saying, in plain JSON, that early access is closed. Never lose an applicant.
//  - MLP/ARK-1847, D43 (a): a choice marked alone ("None" under "Which other lenders ...") cannot be ticked with another choice: ticking it
//    clears the others, ticking another clears it. (The server refuses the two together as well: early_access.missing + not_alone.)
(function () {
  "use strict";
  var form = document.getElementById("apply");
  var dataEl = document.getElementById("apply-data");
  if (!form || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var EA = window.MaulyaEA || null; // visit.js; without it nothing can be sent, and the page says "Not sent..." with the answers kept
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var btn = $("#apply-btn"), consent = $("#consent"), missingEl = $("#apply-missing"), stateEl = $("#apply-state"), trap = $("#website");
  var sendLabel = btn.textContent, sending = false, attempted = false, startedSent = false, part1Sent = false;

  // answers: n -> { picked: [option indexes], other: bool } for the button questions
  var answers = {};
  var qs = $$("[data-qwrap]").map(function (w) {
    var n = +w.getAttribute("data-qwrap");
    return { n: n, wrap: w, choice: !!D[n], field: $("input.field:not([data-other-text]), textarea.field", w) };
  });
  qs.forEach(function (q) { if (q.choice) answers[q.n] = { picked: [], other: false }; });

  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function count(ev) { try { if (EA) EA.count(ev); } catch (e) {} }
  function started() { if (!startedSent) { startedSent = true; count("apply_started"); } }

  // MLP/ARK-1917 (Shrinivas's section 3, the form tracker; main chat #43's wire contract): apply_step_2 to apply_step_5, each sent once per
  // visit at the visitor's first answer in that part of the form ("Part 2 of 5" and on; Part 1's is apply_started, above). A question's
  // part is the <section class="apply-part" aria-labelledby="part-N"> it sits in. The parts already counted are kept with the visit id in
  // the tab's sessionStorage (never a cookie, never localStorage), so a reload does not count them again. A count never stops anyone.
  var STEPS = "maulya_apply_steps", stepsMem = {};
  function partOf(node) {
    var s = node && node.closest ? node.closest(".apply-part") : null;
    var m = s ? /^part-(\d+)$/.exec(s.getAttribute("aria-labelledby") || "") : null;
    return m ? +m[1] : 0;
  }
  function answeredIn(node) {
    try {
      var n = partOf(node);
      if (!EA || n < 2 || n > 5) return;
      var v = EA.visit(), done = null;
      try { done = JSON.parse(sessionStorage.getItem(STEPS) || "null"); } catch (e) { done = null; }
      if (!done || done.visit !== v) done = { visit: v };
      if (stepsMem.visit !== v) stepsMem = { visit: v };
      if (done["p" + n] || stepsMem["p" + n]) return;
      done["p" + n] = 1; stepsMem["p" + n] = 1;
      try { sessionStorage.setItem(STEPS, JSON.stringify(done)); } catch (e) {}
      count("apply_step_" + n);
    } catch (e) { /* never stops anyone */ }
  }

  function showReply(q) {
    var d = D[q.n], a = answers[q.n], box = $(".reply", q.wrap);
    while (box.firstChild) box.removeChild(box.firstChild);
    if (d.kind === "one") {
      var o = a.picked.length ? d.options[a.picked[0]] : null;
      if (o && o.reply) {
        var p = el("p");
        p.appendChild(el("strong", o.reply.bold));
        if (o.reply.rest) p.appendChild(document.createTextNode(" " + o.reply.rest));
        box.appendChild(p);
      }
    } else {
      var lines = a.picked.slice().sort(function (x, y) { return x - y; })
        .map(function (i) { return d.options[i].reply && d.options[i].reply.line; }).filter(Boolean);
      if (lines.length) {
        var h = el("p"); h.appendChild(el("strong", d.head)); box.appendChild(h);
        var ul = el("ul");
        lines.forEach(function (t) { ul.appendChild(el("li", t)); });
        box.appendChild(ul);
      }
    }
    box.classList.toggle("on", box.childNodes.length > 0);
  }

  // the answer buttons
  qs.filter(function (q) { return q.choice; }).forEach(function (q) {
    var d = D[q.n], a = answers[q.n], btns = $$(".opt", q.wrap), otherBox = $(".other", q.wrap);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        started();
        answeredIn(q.wrap); // MLP/ARK-1917
        if (b.hasAttribute("data-other")) {
          a.other = !a.other;
          b.setAttribute("aria-pressed", String(a.other));
          otherBox.hidden = !a.other;
        } else {
          var i = +b.getAttribute("data-i");
          if (d.kind === "one") {
            a.picked = [i];
            btns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          } else {
            var at = a.picked.indexOf(i);
            if (at === -1) a.picked.push(i); else a.picked.splice(at, 1);
            b.setAttribute("aria-pressed", String(at === -1));
            if (at === -1) { // D43 (a): "None" stands alone
              var mine = d.options[i].alone;
              a.picked = a.picked.filter(function (j) { return j === i || (!mine && !d.options[j].alone); });
              btns.forEach(function (x) { if (x.hasAttribute("data-i")) x.setAttribute("aria-pressed", String(a.picked.indexOf(+x.getAttribute("data-i")) !== -1)); });
              if (mine && a.other) { a.other = false; var ob = $("[data-other]", q.wrap); if (ob) ob.setAttribute("aria-pressed", "false"); if (otherBox) otherBox.hidden = true; }
            }
          }
        }
        showReply(q);
        changed();
      });
    });
  });

  // a WhatsApp number as its 10 digits ("98765 43210", "+91 98765 43210" and "098765 43210" give the same ten); "" if it is not one
  function phone10(v) {
    var d = String(v || "").replace(/\D/g, "");
    if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
    else if (d.length === 11 && d.charAt(0) === "0") d = d.slice(1);
    return d.length === 10 ? d : "";
  }

  function answered(q) {
    if (q.choice) { var a = answers[q.n]; return a.picked.length > 0 || a.other; }
    var t = D.text[q.n], v = (q.field.value || "").trim();
    if (t.optional) return true;
    if (!v) return false;
    if (t.input === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if (t.input === "tel") return phone10(v) !== "";
    return true;
  }

  function missing() {
    var m = qs.filter(function (q) { return !answered(q); });
    return { qs: m, consent: !consent.checked };
  }

  // "1, 2, 3, 4, 8" -> "1–4, 8"
  function ranges(ns) {
    var out = [], i = 0;
    while (i < ns.length) {
      var j = i;
      while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
      out.push(j - i >= 2 ? ns[i] + "–" + ns[j] : ns.slice(i, j + 1).join(", "));
      i = j + 1;
    }
    return out.join(", ");
  }
  function needText(m) {
    var parts = [];
    if (m.qs.length) parts.push((m.qs.length === 1 ? "question " : "questions ") + ranges(m.qs.map(function (q) { return q.n; })));
    if (m.consent) parts.push("the box to agree");
    return D.says.needed + " " + parts.join(" and ") + ".";
  }

  // what is missing, as a list: each item is a link that takes the person to that question (or the consent box).
  // items: [{ n: question number | "consent", note: optional words after the link } | { text: words only, no link }]
  function missingList(items) {
    var wrap = document.createDocumentFragment();
    wrap.appendChild(el("p", D.says.needed, "apply-need-head"));
    var ul = el("ul", "", "apply-need");
    items.forEach(function (it) {
      var li = el("li");
      if (it.text !== undefined) li.textContent = it.text;
      else {
        var label = it.n === "consent" ? "The box to agree" : it.n + ". " + (D[it.n] ? D[it.n].text : D.text[it.n].text);
        var a = el("a", label);
        a.href = it.n === "consent" ? "#consent" : "#qw" + it.n;
        a.setAttribute("data-goto", String(it.n));
        li.appendChild(a);
        if (it.note) li.appendChild(document.createTextNode(" " + it.note));
      }
      ul.appendChild(li);
    });
    wrap.appendChild(ul);
    return wrap;
  }
  function itemsFor(m) {
    var items = m.qs.map(function (q) {
      var it = { n: q.n }, tv = !q.choice && D.text[q.n];
      if (tv && (tv.input === "email" || tv.input === "tel") && (q.field.value || "").trim()) it.note = "(please check it)";
      return it;
    });
    if (m.consent) items.push({ n: "consent" });
    return items;
  }
  function setState(node) {
    while (stateEl.firstChild) stateEl.removeChild(stateEl.firstChild);
    if (node) stateEl.appendChild(typeof node === "string" ? document.createTextNode(node) : node);
  }
  stateEl.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-goto]") : null;
    if (!a) return;
    e.preventDefault();
    var g = a.getAttribute("data-goto"), target;
    if (g === "consent") target = consent;
    else {
      var q = qs.filter(function (x) { return String(x.n) === g; })[0];
      target = q ? (q.choice ? $(".opt", q.wrap) : q.field) : null;
    }
    if (target) { target.focus(); if (target.scrollIntoView) target.scrollIntoView({ block: "center" }); }
  });

  function changed() {
    var m = missing(), ok = !m.qs.length && !m.consent;
    btn.setAttribute("aria-disabled", String(!ok || sending));
    missingEl.textContent = ok ? "" : needText(m);
    if (attempted) qs.forEach(function (q) { q.wrap.classList.toggle("needs", m.qs.indexOf(q) !== -1); });
    // a message under the button belongs to the moment it was shown: any change to the form clears it
    if (stateEl.firstChild && !sending) setState(null);
    // the seven Part 1 questions are all answered: counted once
    if (!part1Sent && qs.filter(function (q) { return q.n <= 7; }).every(answered)) { part1Sent = true; count("survey_done"); }
  }

  form.addEventListener("input", function () { started(); changed(); });
  form.addEventListener("input", function (e) { answeredIn(e.target); }); // MLP/ARK-1917: after apply_started, as on a click
  consent.addEventListener("change", changed);
  // Enter inside a text box must not send the form half-written
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") e.preventDefault();
  });

  // ---- sending
  function begin() {
    sending = true;
    btn.textContent = D.says.sending;
    btn.setAttribute("aria-disabled", "true");
    form.setAttribute("aria-busy", "true");
    setState(null);
  }
  function finish() { // a send that did not succeed: the button is back, every answer is still there
    sending = false;
    btn.textContent = sendLabel;
    form.removeAttribute("aria-busy");
    changed();
  }
  function succeeded(text) {
    var done = document.getElementById("apply-done");
    done.querySelector("strong").textContent = text;
    form.hidden = true;
    done.hidden = false;
    done.focus();
    window.scrollTo(0, Math.max(0, done.getBoundingClientRect().top + window.pageYOffset - 100));
  }
  function withTimeout(ms) {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, ms);
    return { signal: ctl ? ctl.signal : undefined, clear: function () { clearTimeout(timer); } };
  }

  // the contract's body. bad: the questions the page itself still finds missing before sending.
  function serverBody() {
    var b = { visit: EA.visit(), answers: {}, consent: true, website: trap ? trap.value : "" };
    var bSrc = EA.src ? EA.src() : ""; if (bSrc) b.src = bSrc; // MLP/ARK-1917: top level only, never inside answers; left out with no source
    var bad = [];
    qs.forEach(function (q) {
      if (q.choice) {
        var d = D[q.n], a = answers[q.n];
        var vals = a.picked.slice().sort(function (x, y) { return x - y; }).map(function (i) { return d.options[i].v; });
        if (a.other) {
          vals.push("other");
          var t = ($("[data-other-text]", q.wrap).value || "").trim().slice(0, 300);
          if (t && d.keyOther) b.answers[d.keyOther] = t;
        }
        if (!vals.length) bad.push(q.n); else b.answers[d.key] = d.kind === "one" ? vals[0] : vals;
      } else {
        var m = D.text[q.n], v = (q.field.value || "").trim();
        if (m.input === "tel") v = phone10(v);
        if (m.max) v = v.slice(0, m.max);
        if (v) b.answers[m.key] = v; else if (!m.optional) bad.push(q.n);
      }
    });
    return { body: b, bad: bad, tooBig: typeof Blob !== "undefined" && new Blob([JSON.stringify(b)]).size > 32768 };
  }

  var keyToN = {};
  Object.keys(D).forEach(function (n) { if (/^\d+$/.test(n)) { keyToN[D[n].key] = +n; if (D[n].keyOther) keyToN[D[n].keyOther] = +n; } });
  Object.keys(D.text).forEach(function (n) { keyToN[D.text[n].key] = +n; });

  function sendServer() {
    var sb = serverBody();
    if (sb.bad.length || sb.tooBig) { // the page's own check should have caught this: say it, send nothing
      attempted = true; changed();
      setState(sb.bad.length ? missingList(sb.bad.map(function (n) { return { n: n }; })) : D.says.failedServer);
      return;
    }
    begin();
    var t = withTimeout(25000);
    function notSent() { t.clear(); finish(); setState(D.says.failedServer); }
    EA.post("/api/v3/public/early-access/applications", sb.body, { signal: t.signal })
      .then(function (r) {
        return r.text().then(function (txt) { var j = null; try { j = JSON.parse(txt); } catch (e) {} return { s: r.status, j: j }; });
      })
      .then(function (x) {
        t.clear();
        if (x.s === 201) return succeeded(D.says.confirm);
        if (x.s === 422 && x.j && x.j.error_code === "early_access.missing") {
          // the server names the missing questions by its keys: say each one plainly, with a link, and keep every answer
          finish(); attempted = true;
          var items = [], seen = {};
          (x.j.missing || []).forEach(function (k) {
            var n = k === "consent" ? "consent" : keyToN[k];
            if (n === undefined) { items.push({ text: String(k) }); return; }
            if (seen[n]) return; seen[n] = true; items.push({ n: n });
          });
          qs.forEach(function (q) { q.wrap.classList.toggle("needs", !!seen[q.n]); });
          setState(items.length ? missingList(items) : (x.j.message ? String(x.j.message) : D.says.failedServer));
          return;
        }
        if (x.s === 429) { finish(); setState((x.j && x.j.message) ? String(x.j.message) : D.says.failedServer); return; }
        notSent(); // any other answer, including a 5xx: not sent, and the answers are still here
      })
      .catch(notSent);
  }

  function submit(e) {
    if (e) e.preventDefault();
    if (sending) return;
    var m = missing();
    if (m.qs.length || m.consent) {
      attempted = true;
      changed();
      setState(missingList(itemsFor(m))); // changed() clears the old message first; the list then stands under the button, links in Tab order
      return;
    }
    if (trap && trap.value) { succeeded(D.says.confirm); return; } // the trap field was filled: a robot. Nothing is sent.
    if (!EA) { setState(D.says.failedServer); return; }
    sendServer();
  }
  form.addEventListener("submit", submit);
  btn.addEventListener("click", function (e) { e.preventDefault(); submit(); });

  changed();

  // ---- the launch switch (MLP/ARK-1847). The markup starts in data-state "checking" only when JavaScript runs (css: .js); a six-second timer
  // in the page itself opens it if this script never gets that far, so the form can never stay hidden by a stuck check.
  var door = document.getElementById("apply-door");
  function setDoor(state) {
    if (!door) return;
    door.setAttribute("data-state", state);
    var closed = state === "closed";
    var soon = document.getElementById("door-soon");
    if (soon) soon.hidden = !closed;
    document.body.classList.toggle("door-closed", closed);
    if (closed) {
      var h1 = document.getElementById("apply-h1");
      if (h1) h1.textContent = D.says.soonTitle;
      document.title = D.says.soonTitle + " | Maulya";
    }
  }
  // MLP/ARK-1849 (#43's call, ARK may overrule): the founders' walk. On the address /early-access/apply/?walk=1 the status is not read and
  // the form shows even while Studio's record says closed. Nothing links to that address. The form, its keys and its sending are the
  // same as for everyone: what is sent goes to the same server address. A short note says so, so the founder knows which page this is.
  var walk = false;
  try { walk = /^\?(.*&)?walk=1(&.*)?$/.test(window.location.search); } catch (e) {}
  if (door && walk) {
    setDoor("open");
    var wnote = document.createElement("div");
    wnote.className = "note";
    wnote.id = "walk-note";
    wnote.setAttribute("role", "note");
    var wp = document.createElement("p");
    wp.textContent = "Founders' walk: this address shows the form whatever the launch status says. What you send goes to the real server.";
    wnote.appendChild(wp);
    door.insertBefore(wnote, door.firstChild);
  } else if (door && door.getAttribute("data-state") === "checking") {
    var settled = false;
    var settle = function (state) { if (!settled) { settled = true; setDoor(state); } };
    setTimeout(function () { settle("open"); }, 4000); // whatever the browser does with the abort signal: the form is never kept back longer than this
    try {
      if (!EA || !EA.get) { settle("open"); }
      else {
        var tmo = withTimeout(4000);
        EA.get(door.getAttribute("data-status-path") || "/api/v3/public/early-access/status", { signal: tmo.signal })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) { tmo.clear(); settle(j && j.open === false ? "closed" : "open"); })
          .catch(function () { tmo.clear(); settle("open"); });
      }
    } catch (e) { settle("open"); }
  }
})();
