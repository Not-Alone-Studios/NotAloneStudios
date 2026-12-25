// Pricing: only the app's own plan list. MLP/ARK-1847 (Thu 17 Dec 2026): the prices are Shrinivas's of Sun 6 Dec 19:20 (INBOX 6561;
// Terms of Use v2 section 5.1): Tier 1, Tier 2, Tier 3 at 3,999 / 5,999 / 7,999 a month plus GST. The founding price (30% less) and
// the free periods are the lines in words.mjs, each with its source. Places and storage are the app's own (catalogue.py:70-75:
// 7 places, 500 rupees an extra place, 100 GB). Nothing here is a new promise: the founding price says how it is earned.
import { PLANS, FOUNDING_FREE, TRIAL, TERMS_PATH } from "./words.mjs";

export default ({ L }) => ({
  path: "/pricing/",
  title: "Pricing",
  description:
    "Maulya's plans: Tier 1 at ₹3,999 a month with 5 reports, Tier 2 at ₹5,999 a month with 100 reports, Tier 3 at ₹7,999 a month (coming soon) and Enterprise. Up to 7 people and 100 GB on every plan. Prices before GST.",
  jsonLd: [{
    "@context": "https://schema.org", "@type": "Product", name: "Maulya",
    offers: PLANS.filter((p) => !p.soon).map((p) => ({ "@type": "Offer", name: p.name, price: p.amount, priceCurrency: "INR" })),
  }],
  body: `
    <section class="page-head on-body">
      <div class="wrap">
        <span class="kicker">Pricing</span>
        <h1>Plain prices, the same ones the app shows.</h1>
        <p class="lead">Every plan has room for 7 people and 100 GB for your files. Prices are a month, before GST.</p>
        <p class="lead">${FOUNDING_FREE} ${TRIAL} <a href="/early-access/">About early access</a>.</p>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <h2 class="sr-only">The plans</h2>
        <div class="plans">
          ${PLANS.map((p) => `<div class="plan">
            <h3>${p.name}${p.soon ? ' <span class="tag">Coming soon</span>' : ""}</h3>
            <p class="price">₹${p.price} <small>a month + GST</small></p>
            <p>${p.line}</p>
            <p class="small muted">Founding price: ₹${p.kept} a month + GST.</p>
          </div>`).join("\n          ")}
          <div class="plan">
            <h3>Enterprise <span class="tag tag-green">Talk to us</span></h3>
            <p class="price">Agreed with you</p>
            <p>For larger firms: reports, places and price agreed with you, billed by invoice.</p>
          </div>
        </div>

        <div class="feature" style="margin-top:56px;align-items:start">
          <div>
            <h2>What every plan includes</h2>
            <ul class="facts">
              <li><span>People in your office</span><b>7 places</b></li>
              <li><span>Each extra place</span><b>₹500 a month + GST</b></li>
              <li><span>Space for your files</span><b>100 GB</b></li>
              <li><span>GST</span><b>18%, added to each bill</b></li>
            </ul>
            <p class="small muted" style="margin-top:12px">Maulya never stops you for space.</p>
          </div>
          <div>
            <h2>How reports are counted</h2>
            <ul class="facts">
              <li><span>A report is counted</span><b>the first time it is made</b></li>
              <li><span>Making it again in a new version</span><b>costs nothing</b></li>
              <li><span>Borrower and bank</span><b>fixed after the first report</b></li>
              <li><span>Unused reports</span><b>don't carry over</b></li>
            </ul>
          </div>
        </div>

        <div class="note green" style="margin-top:48px" id="founding">
          <h2 style="font-size:1.25rem">The founding price</h2>
          <p>${FOUNDING_FREE} From 1 April 2027 to 31 March 2030 a founding firm pays 30% less than the listed price of its plan, if it earns the founding price in its first 3 months on Maulya: 50 real files completed, 25 pieces of feedback sent through "Send feedback", and 12 feedback calls with us. Maulya counts all three, and your firm can see its own count in the app. The full terms are in <a href="${TERMS_PATH}#terms-of-use">the Terms of Use</a>, section 4.</p>
        </div>

        <div class="note" style="margin-top:24px">
          <p><strong>Payments aren't open in the app yet.</strong> Talk to us and we'll set up your plan with you. The app shows your plan, what it includes, and Maulya's bills to you, in Settings.</p>
        </div>
      </div>
    </section>
    <section class="section face">
      <div class="wrap narrow">
        <h2>Questions</h2>
        <div class="faq">
          <details><summary>Which plan do I need if my firm makes reports in Maulya?</summary><div><p>Tier 1 has 5 reports a month, and Tier 2 has 100. Every plan has the files, the people and the office tools.</p></div></details>
          <details><summary>What if we are more than 7 people?</summary><div><p>Each extra place is ₹500 a month + GST, on any plan. Larger firms can agree places, reports and price with us on Enterprise.</p></div></details>
          <details><summary>What is Tier 3?</summary><div><p>A plan with 100 reports a month where we help fill in the report's details from what you send. It is coming soon and can't be chosen yet. The valuer reviews everything, and the report stays the valuer's.</p></div></details>
          <details><summary>Is there a free trial?</summary><div><p>${TRIAL} Write to us or <a href="/early-access/apply/">apply for early access</a>.</p></div></details>
          <details><summary>Can I see the product first?</summary><div><p>Yes. <a href="/product/">The product page</a> shows the app's screens.</p></div></details>
        </div>
      </div>
    </section>
    <section class="closing on-body">
      <div class="wrap">
        <h2>${FOUNDING_FREE}</h2>
        <div class="actions">${L.apply("btn btn-gold")}${L.demo()}<a class="btn btn-line" href="${L.mail("Maulya plan")}">Write to us</a></div>
      </div>
    </section>
`,
});
