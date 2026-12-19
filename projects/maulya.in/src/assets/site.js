// maulya.in (MLP/ARK-668): the menu on small screens, the file scale, the blog's search and categories, the article's
// contents. Everything works without this file; it only adds the moves. Motion only shows a change.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // MLP/ARK-1939 (LW's ARK-1917 note 1): the shared link's tag from any first page. Home, the Tools pages and the other pages do not
  // load visit.js, so a visitor who lands on one of them with ?src= would lose the tag by the time the form counts. When this page's
  // address carries a non-empty ?src= and the visit has not begun (no visit id and no tag kept in this tab), the tag is kept in
  // sessionStorage under visit.js's own key, mapped as visit.js's srcOf() maps it ("wa", "dm", "mail", "tools"; any other value,
  // capitals included, "other"). Nothing else: no count, no request, never a cookie, never localStorage, nothing kept when the address
  // has no ?src=. visit.js then reads the kept tag (its src()) and every later count and the application carry it.
  try {
    var tagM = /[?&]src=([^&#]*)/.exec(location.search), tagV = "";
    if (tagM) { try { tagV = decodeURIComponent(tagM[1].replace(/\+/g, " ")); } catch (x) { tagV = tagM[1]; } }
    tagV = tagV.toLowerCase(); // MLP/ARK-1952, answer 28 (b): as visit.js srcOf(), ?src=WA is wa
    if (tagV && sessionStorage.getItem("maulya_visit_src") === null && !sessionStorage.getItem("maulya_visit")) {
      sessionStorage.setItem("maulya_visit_src", tagV === "wa" || tagV === "dm" || tagV === "mail" || tagV === "tools" ? tagV : "other");
    }
  } catch (e) { /* no sessionStorage: the tag is not kept; nothing shows */ }

  // The menu
  var btn = $(".menu-btn"), panel = $("#site-nav");
  if (btn && panel) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.classList.toggle("open", !open);
      btn.textContent = open ? "Menu" : "Close";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { btn.click(); btn.focus(); }
    });
  }

  // The scale: one file's seven places (tabs, arrow keys move between them)
  $$("[data-scale]").forEach(function (scale) {
    var tabs = $$("[role=tab]", scale), panels = $$("[role=tabpanel]", scale), rule = $(".scale-rule", scale);
    function pick(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle("past", j < i);
        panels[j].hidden = !on;
      });
      if (rule) rule.style.setProperty("--at", String(i));
      var eq = $("[data-equals]", panels[i]);
      if (eq) requestAnimationFrame(function () { eq.classList.add("level"); });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(i, false); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length, to = null;
        if (k === "ArrowRight" || k === "ArrowDown") to = (i + 1) % n;
        if (k === "ArrowLeft" || k === "ArrowUp") to = (i - 1 + n) % n;
        if (k === "Home") to = 0;
        if (k === "End") to = n - 1;
        if (to !== null) { e.preventDefault(); pick(to, true); }
      });
    });
    pick(0, false);
    slideshow(scale, tabs, pick);
  });

  // MLP/ARK-1941 (Sat 19 Dec 2026, the launch patch part 3): the scale moves on by itself, one place every 7 seconds, from New to Handed
  // over, once (it stops at Handed over). It waits until it is on the screen, and pauses while it is off it, while the mouse is over it,
  // while a finger is on it, and while anything inside it has focus. A click or a swipe inside it, or an arrow key on its names, stops it
  // for good; so does Pause, shown only while it plays. With "reduce motion" on it never moves by itself; Previous, Next, swipe and the
  // names always work. While it plays the spoken line is quiet; once stopped, each move says "4 of 7, Reporting".
  function slideshow(scale, tabs, pick) {
    var ctrl = $("[data-scale-ctrl]", scale), say = $("[data-scale-say]", scale);
    var prev = $("[data-scale-prev]", scale), next = $("[data-scale-next]", scale), pause = $("[data-scale-pause]", scale);
    if (!ctrl || !prev || !next) return;
    var n = tabs.length, STEP = 7000, timer = null, done = false, seen = false, inView = false, held = {};
    var still = !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function at() { for (var k = 0; k < n; k++) if (tabs[k].getAttribute("aria-selected") === "true") return k; return 0; }
    function name(k) { var s = $(".scale-name", tabs[k]); return (k + 1) + " of " + n + ", " + (s ? s.textContent : ""); }
    function go(k, speak) { pick((k + n) % n, false); if (say && speak) say.textContent = name((k + n) % n); }
    function playing() { return !done && !still; }
    function wait() { clearTimeout(timer); timer = null; }
    function tick() {
      var free = playing() && seen && inView && !document.hidden;
      for (var h in held) if (held[h]) free = false;
      if (!free) { wait(); return; }
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        var k = at() + 1;
        go(k, false);
        if (k >= n - 1) stop(); else tick();
      }, STEP);
    }
    function stop() {
      if (done) return;
      done = true; wait();
      if (pause) pause.hidden = true;
      if (say) say.setAttribute("aria-live", "polite");
    }
    function hold(why, on) { held[why] = on; if (on) wait(); else tick(); }
    ctrl.hidden = false;
    if (playing() && pause) { pause.hidden = false; if (say) say.setAttribute("aria-live", "off"); }
    else stop();
    prev.addEventListener("click", function () { stop(); go(at() - 1, true); });
    next.addEventListener("click", function () { stop(); go(at() + 1, true); });
    if (pause) pause.addEventListener("click", function () { stop(); next.focus(); });
    scale.addEventListener("click", stop);
    tabs.forEach(function (t) { t.addEventListener("keydown", function (e) { if (/^(Arrow|Home$|End$)/.test(e.key)) stop(); }); });
    scale.addEventListener("mouseenter", function () { hold("mouse", true); });
    scale.addEventListener("mouseleave", function () { hold("mouse", false); });
    scale.addEventListener("focusin", function () { hold("focus", true); });
    scale.addEventListener("focusout", function (e) { if (!e.relatedTarget || !scale.contains(e.relatedTarget)) hold("focus", false); });
    var x0 = null, y0 = null, panels = $(".scale-panels", scale);
    scale.addEventListener("touchstart", function (e) {
      hold("touch", true);
      var t = e.touches[0];
      if (panels && panels.contains(e.target)) { x0 = t.clientX; y0 = t.clientY; } else x0 = null;
    }, { passive: true });
    scale.addEventListener("touchend", function (e) {
      var t = e.changedTouches[0];
      if (x0 !== null && t) {
        var dx = t.clientX - x0, dy = t.clientY - y0;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { stop(); go(at() + (dx < 0 ? 1 : -1), true); }
      }
      x0 = null;
      hold("touch", false);
    }, { passive: true });
    scale.addEventListener("touchcancel", function () { x0 = null; hold("touch", false); }, { passive: true });
    document.addEventListener("visibilitychange", function () { tick(); });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      var onMq = function () { if (mq.matches) { still = true; stop(); } };
      if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
    }
    if (!playing()) return;
    if (!("IntersectionObserver" in window)) { seen = inView = true; tick(); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { inView = e.isIntersecting && e.intersectionRatio >= 0.25; if (inView) seen = true; tick(); });
    }, { threshold: [0, 0.25, 0.5] }).observe(scale);
  }

  // MLP/ARK-693: how a file moves. The step being read (the one crossing the middle of the screen) moves the file card:
  // its place, its last line and its next step, and the line fills to that step's dot. Each step comes in once when it
  // is reached, unless the reader asks for less motion: then the list simply stands, and the card still follows.
  $$("[data-journey]").forEach(function (j) {
    var steps = $$(".journey-step", j), list = $(".journey-steps", j), card = $("[data-journey-card]", j);
    if (!steps.length || !card) return;
    var place = $("[data-jc-place]", card), ev = $("[data-jc-event]", card), next = $("[data-jc-next]", card),
      label = $("[data-jc-label]", card), bars = $$(".jc-bars i", card), at = -1;
    var still = !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(i) {
      if (i === at) return;
      at = i;
      var s = steps[i];
      place.textContent = s.getAttribute("data-place");
      ev.textContent = s.getAttribute("data-event");
      next.textContent = s.getAttribute("data-next");
      label.textContent = s.getAttribute("data-next-label");
      bars.forEach(function (b, k) { b.className = k < i ? "done" : k === i ? "here" : ""; });
      steps.forEach(function (t, k) { t.classList.toggle("past", k < i); t.classList.toggle("now", k === i); });
      list.style.setProperty("--p", String(Math.min(1, (s.offsetTop + 14) / Math.max(1, list.offsetHeight - 38))));
      if (!still) { card.classList.remove("changed"); void card.offsetWidth; card.classList.add("changed"); }
    }
    show(0);
    if (!("IntersectionObserver" in window)) return;
    if (!still) {
      j.classList.add("moving");
      var seen = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px" });
      steps.forEach(function (s) { seen.observe(s); });
    }
    var mid = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) show(+e.target.getAttribute("data-at")); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    steps.forEach(function (s) { mid.observe(s); });
  });

  // The equals mark: drawn tilted, it levels once when the finalising step is shown (the app's one bold moment)
  var style = document.createElement("style");
  style.textContent = "[data-equals] rect:first-child{transform:rotate(-8deg) translateY(-2px)}[data-equals] rect:last-child{transform:rotate(6deg) translateY(2px)}[data-equals].level rect{transform:none}";
  document.head.appendChild(style);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("level"); io.unobserve(e.target); } });
    }, { threshold: 0.8 });
    $$("[data-equals]:not([role=tabpanel] [data-equals])").forEach(function (el) { io.observe(el); });
  } else $$("[data-equals]").forEach(function (el) { el.classList.add("level"); });

  // The blog's index: search on the page and categories (no server)
  var list = $("[data-posts]");
  if (list) {
    var q = $("#post-search"), chips = $$(".chip[data-cat]"), cards = $$(".post-card", list), none = $(".blog-empty-search"), live = $("#post-count");
    var cat = "all";
    var params = new URLSearchParams(location.search);
    if (params.get("q") && q) q.value = params.get("q");
    if (params.get("category")) cat = params.get("category");
    function apply() {
      var words = (q && q.value || "").toLowerCase().trim().split(/\s+/).filter(Boolean), shown = 0;
      cards.forEach(function (c) {
        var hay = c.getAttribute("data-search"), okCat = cat === "all" || c.getAttribute("data-cat") === cat;
        var okQ = words.every(function (w) { return hay.indexOf(w) !== -1; });
        c.hidden = !(okCat && okQ);
        if (!c.hidden) shown++;
      });
      chips.forEach(function (ch) { ch.setAttribute("aria-pressed", String(ch.getAttribute("data-cat") === cat)); });
      if (none) none.style.display = shown ? "none" : "block";
      if (live) live.textContent = shown + (shown === 1 ? " article" : " articles");
    }
    chips.forEach(function (ch) { ch.addEventListener("click", function () { cat = ch.getAttribute("data-cat"); apply(); }); });
    if (q) q.addEventListener("input", apply);
    apply();
  }

  // The article: where you are in the contents; checklists count what is ticked (kept on this page only)
  var toc = $$(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var map = {};
    toc.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          toc.forEach(function (a) { a.classList.remove("here"); a.removeAttribute("aria-current"); });
          var a = map[e.target.id]; if (a) { a.classList.add("here"); a.setAttribute("aria-current", "location"); }
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) obs.observe(h); });
  }
  $$(".checklist").forEach(function (cl) {
    var boxes = $$("input[type=checkbox]", cl), out = cl.previousElementSibling && $(".checklist-count", cl.previousElementSibling);
    function count() { if (out) out.textContent = boxes.filter(function (b) { return b.checked; }).length + " of " + boxes.length + " ticked"; }
    boxes.forEach(function (b) { b.addEventListener("change", count); });
    count();
  });
})();
