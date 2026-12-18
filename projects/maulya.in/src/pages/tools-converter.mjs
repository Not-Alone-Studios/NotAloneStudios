// MLP/ARK-1929 (Fri 18 Dec 2026): /tools/unit-converter/, the unit converter. Shrinivas's approved brief (20:19) section 3, and his approved
// mockup MAULYA_TOOLS_MOCKUP_CONVERTER_2026-12-18: its words, order and fields. The sums are in src/assets/tools-core.js, the page's moves in
// src/assets/tools-converter.js. Everything runs in the visitor's browser: nothing typed is sent, kept or put in the address.
import { createRequire } from "node:module";
import { CONVERTER_LEAD, toolsLinks, toolsHead, toolsBand, toolsHeadLink, toolsScripts } from "./tools-parts.mjs";

// The sums, from the same file the page runs (src/assets/tools-core.js), so the page opens already showing the mockup's own starting
// figures (2,400 Sq. Ft to Sq. M; Rs. 2,000 per Sq. Ft to per Sq. M) and nothing shifts when the script starts.
const T = createRequire(import.meta.url)("../assets/tools-core.js");
const START = { aV: "2,400", aF: "sqft", aT: "sqm", rV: "2,000", rF: "sqft", rT: "sqm" };
const SHOWN = T.converter(START);
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rows = (list) => list.map((r) => `<div class="tl-all-row"><span>${esc(r.label)}</span><b>${esc(r.value)}</b></div>`).join("");

const OPTIONS = [["sqft", "Sq. Ft"], ["sqm", "Sq. M"], ["sqyd", "Sq. Yd (gaj)"], ["acre", "Acre"], ["gunta", "Gunta"], ["cent", "Cent"], ["ha", "Hectare"]];
const select = (id, key, label, on) => `<div class="tl-field">
              <label for="${id}">${label}</label>
              <select id="${id}" data-f="${key}">${OPTIONS.map(([k, l]) => `<option value="${k}"${k === on ? " selected" : ""}>${l}</option>`).join("")}</select>
            </div>`;
const SWAP = (which) => `<button type="button" class="tl-swap" data-swap="${which}" aria-label="Swap the two units"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"></path><path d="M3 8h14"></path><path d="m17 20 4-4-4-4"></path><path d="M21 16H7"></path></svg></button>`;

// One half of the page: the area's, or the rate's. Their boxes, the green result and the "in every unit" list.
const half = (k, p) => `<section class="tl-card tl-half" aria-labelledby="${k}-h" data-half="${k}">
          <h2 id="${k}-h">${p.h2}</h2>
          <p class="tl-sub">${p.sub}</p>
          <div class="tl-conv-row">
            <div class="tl-field"><label for="${k}-v">${p.valueLabel}</label><input id="${k}-v" data-f="${k}-v" inputmode="decimal" autocomplete="off" value="${esc(p.value)}" placeholder="${p.hint}" /></div>
            ${select(`${k}-f`, `${k}-from`, p.fromLabel, p.from)}
            ${SWAP(k)}
            ${select(`${k}-t`, `${k}-to`, p.toLabel, p.to)}
          </div>
          <div class="tl-result" aria-live="polite">
            <div class="tl-result-k"><span data-from-text>${esc(p.fromText)}</span> is</div>
            <div class="tl-result-v"><span data-result>${esc(p.result)}</span> <span class="tl-nowrap" data-result-unit>${esc(p.resultUnit)}</span></div>
          </div>
          <h3 class="tl-all-h"><span data-from-text>${esc(p.fromText)}</span> in every unit</h3>
          <div class="tl-all" data-all>${rows(p.all)}</div>
        </section>`;

export default ({ cfg }) => {
  const L = toolsLinks(cfg);
  return {
    path: "/tools/unit-converter/",
    current: "/tools/",
    title: "Unit converter",
    description: CONVERTER_LEAD,
    applySrc: "tools",
    extraHead: toolsHeadLink(cfg),
    body: `${toolsHead("converter", "Unit converter", CONVERTER_LEAD)}
    <section class="tl-main">
      <div class="wrap tl-conv" data-converter>
        ${half("area", { h2: "Area", sub: "From one unit of area to another.", valueLabel: "Area", hint: "e.g. 2,400", fromLabel: "From", toLabel: "To", value: START.aV, from: START.aF, to: START.aT, fromText: SHOWN.areaFromText, result: SHOWN.areaResult, resultUnit: SHOWN.areaResultUnit, all: SHOWN.areaAll })}
        ${half("rate", { h2: "Rate", sub: "A rate per one unit, as a rate per another. For example ₹2,000 per Sq. Ft, per Sq. M.", valueLabel: "Rate (₹)", hint: "e.g. 2,000", fromLabel: "Per", toLabel: "As per", value: START.rV, from: START.rF, to: START.rT, fromText: SHOWN.rateFromText, result: SHOWN.rateResult, resultUnit: SHOWN.rateResultUnit, all: SHOWN.rateAll })}
      </div>
      <div class="wrap tl-figs-wrap">
        <section class="tl-figs" aria-labelledby="figs-h">
          <h2 id="figs-h">The figures used</h2>
          <ul class="tl-figs-list">
            <li>1 Sq. M = 10.7639 Sq. Ft</li>
            <li>1 Sq. Yd (gaj) = 9 Sq. Ft</li>
            <li>1 Acre = 43,560 Sq. Ft</li>
            <li>1 Acre = 40 Gunta = 100 Cent</li>
            <li>1 Gunta = 1,089 Sq. Ft</li>
            <li>1 Cent = 435.6 Sq. Ft</li>
            <li>1 Hectare = 10,000 Sq. M</li>
            <li>1 Hectare = 2.4711 Acre</li>
          </ul>
          <p class="tl-fine">The exact acre is used (4,046.8564224 Sq. M), the same as in Maulya's reports. Results are shown to 2 decimal places, or 4 for acres, guntas, cents and hectares.</p>
        </section>
      </div>
    </section>
${toolsBand(L)}
    ${toolsScripts(cfg, "converter")}
`,
  };
};
