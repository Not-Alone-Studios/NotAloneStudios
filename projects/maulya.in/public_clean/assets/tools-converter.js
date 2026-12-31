// maulya.in, Tools (MLP/ARK-1929): /tools/unit-converter/. Reads the two halves' boxes, works them out with tools-core.js (loaded first) and
// shows the result. Nothing typed is sent, stored or put in the address: no fetch, no storage, no cookie, no counting.
// Shrinivas, Thu 31 Dec 2026, 16:49: Indian commas while a figure is typed.
(function () {
  "use strict";
  var T = window.MaulyaTools, root = document.querySelector("[data-converter]");
  if (!T || !root) return;
  var halves = {};
  ["area", "rate"].forEach(function (k) {
    var h = root.querySelector('[data-half="' + k + '"]');
    halves[k] = {
      box: h, v: h.querySelector('[data-f="' + k + '-v"]'), from: h.querySelector('[data-f="' + k + '-from"]'), to: h.querySelector('[data-f="' + k + '-to"]'),
      swap: h.querySelector("[data-swap]"), fromText: h.querySelectorAll("[data-from-text]"), result: h.querySelector("[data-result]"),
      unit: h.querySelector("[data-result-unit]"), all: h.querySelector("[data-all]"),
    };
  });

  function read() {
    return {
      aV: halves.area.v.value, aF: halves.area.from.value, aT: halves.area.to.value,
      rV: halves.rate.v.value, rF: halves.rate.from.value, rT: halves.rate.to.value,
    };
  }
  function list(el, rows) {
    // reuse the rows already there (the page opens with them), so a screen reader is not read the whole list again for one digit
    while (el.children.length > rows.length) el.removeChild(el.lastChild);
    rows.forEach(function (r, i) {
      var row = el.children[i];
      if (!row) {
        row = document.createElement("div"); row.className = "tl-all-row";
        row.appendChild(document.createElement("span")); row.appendChild(document.createElement("b"));
        el.appendChild(row);
      }
      if (row.firstChild.textContent !== r.label) row.firstChild.textContent = r.label;
      if (row.lastChild.textContent !== r.value) row.lastChild.textContent = r.value;
    });
  }
  function set(el, text) { if (el.textContent !== text) el.textContent = text; }
  function render() {
    var c = T.converter(read());
    [["area", c.areaFromText, c.areaResult, c.areaResultUnit, c.areaAll], ["rate", c.rateFromText, c.rateResult, c.rateResultUnit, c.rateAll]].forEach(function (x) {
      var h = halves[x[0]];
      Array.prototype.forEach.call(h.fromText, function (n) { set(n, x[1]); });
      set(h.result, x[2]); set(h.unit, x[3]); list(h.all, x[4]);
    });
  }

  // The results follow the typing, a moment after the last key (so a screen reader hears the answer, not every digit).
  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(render, 450); }
  Object.keys(halves).forEach(function (k) {
    var h = halves[k];
    h.v.addEventListener("input", function (e) { if (!e.isComposing) T.typeIn(h.v, e.inputType); later(); });
    h.v.addEventListener("change", function () { T.typeIn(h.v); h.v.value = h.v.value.replace(/\.$/, ""); clearTimeout(timer); render(); });
    h.from.addEventListener("change", render);
    h.to.addEventListener("change", render);
    h.swap.addEventListener("click", function () {
      var a = h.from.value; h.from.value = h.to.value; h.to.value = a;
      render();
    });
  });
  render();
})();
