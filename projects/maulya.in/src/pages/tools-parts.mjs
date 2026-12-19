// MLP/ARK-1929: what the two Tools pages share: the tab bar, the head, the green band, the files they load.
// Words: only Shrinivas's approved brief (Fri 18 Dec 2026, 20:19) and his two approved mockups (MAULYA_TOOLS_MOCKUP_ESTIMATOR /
// _CONVERTER_2026-12-18). MLP/ARK-1941 (the launch patch part 6, Sat 19 Dec 2026): no link a visitor can see or copy carries ?src=, so every
// "Apply for early access" link here is the plain /early-access/apply/ (the tags come only with the tracker build, after the combined deploy).
// Before: links(cfg, "tools"), /early-access/apply/?src=tools (MLP/ARK-1929).
import { links } from "../../build/layout.mjs";

export const ESTIMATOR_LEAD = "Land and building, worked out the way a bank valuation report does it. Free to use, and nothing you type leaves this page.";
export const CONVERTER_LEAD = "Areas and rates, between any two units. Free to use, and nothing you type leaves this page.";

/** The links for a Tools page: the site's own (MLP/ARK-1941: no ?src= tag). */
export function toolsLinks(cfg) {
  return links(cfg);
}

/** The tab bar, the title and the lead. `on` is "estimator" or "converter". */
export function toolsHead(on, title, lead) {
  const tab = (key, href, label) => `<a href="${href}"${on === key ? ' aria-current="page"' : ""}>${label}</a>`;
  return `
    <section class="tl-head">
      <div class="wrap">
        <nav class="tl-tabs" aria-label="Tools">${tab("estimator", "/tools/", "Value estimator")}${tab("converter", "/tools/unit-converter/", "Unit converter")}</nav>
        <h1>${title}</h1>
        <p class="lead">${lead}</p>
      </div>
    </section>`;
}

/** The site's green band, with the mockups' own two lines, and its Apply button. */
export function toolsBand(L) {
  return `
    <section class="closing on-body tl-band">
      <div class="wrap tl-band-row">
        <div>
          <h2>Every file, report and payment of your firm in one place.</h2>
          <p class="lead">Free until 31 March 2027 for founding firms.</p>
        </div>
        ${L.apply("btn btn-gold")}
      </div>
    </section>`;
}

/** The stylesheet, and (at the end of the body) the sums and the page's own script. Deferred, in this order. */
export function toolsHeadLink(cfg) {
  return `<link rel="stylesheet" href="/assets/tools.css?v=${cfg.__buildId}" />`;
}
export function toolsScripts(cfg, page) {
  return `<script src="/assets/tools-core.js?v=${cfg.__buildId}" defer></script>\n    <script src="/assets/tools-${page}.js?v=${cfg.__buildId}" defer></script>`;
}
