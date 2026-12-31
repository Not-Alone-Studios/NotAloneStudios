// MLP/ARK-1929 (Fri 18 Dec 2026): /tools/, the property value estimator. Shrinivas's approved brief (20:19, "the tools look perfect.
// proceed") section 2, and his approved mockup MAULYA_TOOLS_MOCKUP_ESTIMATOR_2026-12-18: its words, order, fields and sums. The sums are in
// src/assets/tools-core.js, the page's moves in src/assets/tools-estimator.js. Everything runs in the visitor's browser: nothing typed is sent,
// kept or put in the address. The page starts empty, with the mockup's example figures as hint text.
// Shrinivas, Thu 31 Dec 2026, 16:49: Indian commas while typing, an Edit button beside each floor's name, and the value as a PDF (10 free on a
// phone or computer, then the sign-up; calculating stays free). The one thing kept is the number of PDFs taken: tools-estimator.js.
import { ESTIMATOR_LEAD, toolsLinks, toolsHead, toolsBand, toolsHeadLink, toolsScripts } from "./tools-parts.mjs";

const PEN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"></path></svg>`;
const REMOVE = `<button type="button" class="tl-remove" data-remove>Remove</button>`;

// One floor's card (the first one is in the page; "+ Add a floor" copies this one from the <template>). The script sets each id, label and
// name by the card's place: Ground floor, First floor, Second floor...
const FLOOR = `<div class="tl-floor" data-floor>
            <div class="tl-floor-head" data-name-row><span class="tl-name"><b data-name>Ground floor</b><button type="button" class="tl-edit" data-edit-name aria-label="Change the name of the ground floor">${PEN} Edit</button></span><button type="button" class="tl-remove" data-remove aria-label="Remove the ground floor">Remove</button></div>
            <div class="tl-name-box" data-name-box hidden><div class="tl-field"><label data-label="m" for="fm0">Name of this floor</label><input id="fm0" data-f="floor-name" autocomplete="off" maxlength="40" placeholder="e.g. Basement" /></div><button type="button" class="btn btn-line" data-save-name>Save the name</button></div>
            <div class="tl-grid">
              <div class="tl-field"><label data-label="a" for="fa0">Area (Sq. Ft)</label><input id="fa0" data-f="area-main" inputmode="decimal" autocomplete="off" placeholder="e.g. 1,800" /></div>
              <div class="tl-field"><label data-label="b" for="fb0">Area (Sq. M)</label><input id="fb0" data-f="area-partner" inputmode="decimal" autocomplete="off" /></div>
              <div class="tl-field"><label data-label="r" for="fr0">Rate per Sq. Ft (₹)</label><input id="fr0" data-f="rate" inputmode="decimal" autocomplete="off" placeholder="e.g. 2,200" /></div>
              <p class="tl-cost">Cost <b data-cost>₹0</b></p>
            </div>
          </div>`;

const AMENITY = `<div class="tl-amen" data-amenity>
            <div class="tl-field tl-amen-name"><label data-label="n" for="an0">Amenity 1</label><input id="an0" data-f="amen-name" autocomplete="off" placeholder="e.g. Compound wall" /></div>
            <div class="tl-field tl-amen-value"><label data-label="v" for="av0">Value (₹)</label><input id="av0" data-f="amen-value" inputmode="decimal" autocomplete="off" placeholder="e.g. 2,50,000" /></div>
            ${REMOVE}
          </div>`;

const chips = (group, units, on) => units.map(([k, label]) => `<button type="button" class="tl-chip" data-${group}="${k}" aria-pressed="${k === on}">${label}</button>`).join("");

export default ({ cfg }) => {
  const L = toolsLinks(cfg);
  const unitChips = chips("unit", [["sqft", "Sq. Ft"], ["sqm", "Sq. M"], ["acre", "Acre"], ["gunta", "Gunta"], ["ha", "Hectare"]], "sqft");
  const buildingChips = chips("bunit", [["sqft", "Sq. Ft"], ["sqm", "Sq. M"]], "sqft");
  return {
    path: "/tools/",
    title: "Property value estimator",
    description: ESTIMATOR_LEAD,
    extraHead: toolsHeadLink(cfg),
    body: `${toolsHead("estimator", "Property value estimator", ESTIMATOR_LEAD)}
    <section class="tl-main">
      <div class="wrap tl-layout" data-estimator data-summary="/assets/tools-summary-font.js?v=${cfg.__buildId} /assets/tools-summary.js?v=${cfg.__buildId}">
        <form class="tl-form" novalidate>
          <section class="tl-card" aria-labelledby="unit-h">
            <h2 id="unit-h">1 · Unit</h2>
            <p class="tl-sub">The land's area and rate follow this unit. Each area also shows in its partner unit.</p>
            <div class="tl-chips" role="group" aria-labelledby="unit-h">${unitChips}</div>
          </section>

          <section class="tl-card" aria-labelledby="land-h">
            <h2 id="land-h">2 · Land</h2>
            <div class="tl-grid tl-grid-2">
              <div class="tl-field">
                <label for="land-a">Land area</label>
                <div class="tl-input"><input id="land-a" data-f="land-main" inputmode="decimal" autocomplete="off" placeholder="e.g. 2,400" aria-describedby="land-a-unit" /><span class="tl-suffix" id="land-a-unit" data-unit-label>Sq. Ft</span></div>
              </div>
              <div class="tl-field">
                <label for="land-b">Same area in <span data-partner-label>Sq. M</span></label>
                <div class="tl-input"><input id="land-b" data-f="land-partner" inputmode="decimal" autocomplete="off" aria-describedby="land-b-unit" /><span class="tl-suffix" id="land-b-unit" data-partner-label>Sq. M</span></div>
              </div>
            </div>
            <p class="tl-sub tl-gap">Type in either box. A figure you type stays exactly as you typed it.</p>
            <div class="tl-field tl-rate">
              <label for="land-r">Adopted market rate</label>
              <div class="tl-input"><span class="tl-prefix" aria-hidden="true">₹</span><input id="land-r" data-f="land-rate" inputmode="decimal" autocomplete="off" placeholder="e.g. 5,900" aria-describedby="land-r-unit" /><span class="tl-suffix" id="land-r-unit"><span>per <span data-unit-label>Sq. Ft</span></span></span></div>
            </div>
            <p class="tl-line">Land value <b data-land-value>₹0</b></p>
          </section>

          <section class="tl-card" aria-labelledby="build-h">
            <h2 id="build-h">3 · Building</h2>
            <div class="tl-bunit" data-bunit-box hidden>
              <div class="tl-label" id="bu-h">The building's unit</div>
              <div class="tl-chips" role="group" aria-labelledby="bu-h">${buildingChips}</div>
            </div>
            <div data-floors>
          ${FLOOR}
            </div>
            <button type="button" class="tl-add" data-add-floor>+ Add a floor</button>
            <div class="tl-year">
              <div class="tl-field">
                <label for="yr">Year of construction</label>
                <input id="yr" data-f="year" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="e.g. 2016" aria-describedby="yr-note" />
              </div>
              <p class="tl-sub" id="yr-note">The whole building is depreciated from this year, over a 65-year life for an RCC building, as Maulya's reports do. <span data-age></span></p>
            </div>
            <p class="tl-line">Built-up area <b data-b-area>0 Sq. Ft</b> · Cost before depreciation <b data-b-cost>₹0</b></p>
          </section>

          <section class="tl-card" aria-labelledby="amen-h">
            <h2 id="amen-h">4 · Amenities</h2>
            <div data-amenities></div>
            <button type="button" class="tl-add" data-add-amenity>+ Add an amenity</button>
            <p class="tl-line">Amenities <b data-amen>₹0</b></p>
          </section>

          <div class="tl-buttons">
            <button type="submit" class="btn btn-gold">Calculate the value</button>
            <button type="button" class="btn btn-line" data-clear>Clear all</button>
          </div>
        </form>

        <aside class="tl-aside" aria-label="The value">
          <p class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-status></p>
          <div class="tl-empty" data-empty>Fill in the land, the building and any amenities, then press <b>Calculate the value</b>. The value and how it was worked out show here.</div>
          <div data-result hidden>
            <div class="tl-total">
              <div class="tl-total-k">Value of the property</div>
              <div class="tl-total-v" data-total>₹0</div>
              <div class="tl-total-a" data-about></div>
              <div class="tl-total-w" data-words></div>
            </div>
            <div class="tl-card tl-get" data-get hidden>
              <h2>Download this summary</h2>
              <div class="tl-field"><label for="sum-name">A name for it (optional)</label><input id="sum-name" data-sum-name autocomplete="off" maxlength="60" placeholder="e.g. Plot 14, Vidyanagar" /></div>
              <button type="button" class="btn btn-gold" data-download>Download the PDF</button>
              <p class="tl-note" data-left></p>
              <p class="tl-note tl-said" role="status" data-get-said></p>
            </div>
            <div class="tl-card tl-get" data-more hidden>
              <h2>You've used your 10 free downloads</h2>
              <p>Calculating stays free. Sign-up for more downloads opens soon. If you run a valuation office, apply for early access now.</p>
              ${L.apply("btn btn-gold", "Apply for early access")}
            </div>
            <div class="tl-card tl-how">
              <h2>How it was worked out</h2>
              <div data-lines></div>
              <p class="tl-fine">This is an estimate, not a valuation report.</p>
            </div>
            <div class="tl-cream">
              <p>In Maulya, these figures go straight into the bank's report format, with the site visit, photos and invoice on the same file.</p>
              <p class="tl-cream-go">${L.apply("tl-link", "Apply for early access →")}</p>
            </div>
          </div>
        </aside>
      </div>
      <template data-floor-tpl>${FLOOR}</template>
      <template data-amenity-tpl>${AMENITY}</template>
    </section>
${toolsBand(L)}
    ${toolsScripts(cfg, "estimator")}
`,
  };
};
