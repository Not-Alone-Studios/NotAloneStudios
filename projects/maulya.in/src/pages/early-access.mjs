// MLP/ARK-683: /early-access/: the programme, in Shrinivas's words only (Sat 7 Nov ~21:00): firms chosen from the applications; in
// return for real use and feedback. Nothing more is promised: no start date (the internal "Deploy 14" is not published), no
// features beyond what the site already says.
// MLP/ARK-1847 (Thu 17 Dec 2026): "10 to 15" and "free for six weeks" are gone (ARK 11:14: the first few firms are colleagues; Shrinivas
// D42: six weeks is words only, founding firms are free until 31 March 2027). The free-period lines are words.mjs's, each with its source.
// This page replaces the old /start/ ("Start your firm", 7 Nov): /start/ and /pilot/ now 301 here (build.mjs, MOVED).
// #29's call, ARK may overrule.
// MLP/ARK-693: "what happens after applying, in three plain steps" (the same steps, the button above them), a real h2
// (the heading order went h1 to h3), and Ruling 20 in its own words (25 Sep; quoted in MAULYA_LAUNCH_V2_PLAN.md and A38_REFERENCE_DATA_CONSENT_DRAFT), with the privacy notice.

// MLP/ARK-1941, as revised by MLP/ARK-1943 (Sat 19 Dec 2026, the launch patch Stage 1 as Shrinivas revised it at 13:2x,
// MAULYA_SITE_LAUNCH_PATCH_FOR_LW_2026-12-19_REV1325.md points 1 and 3; its Stage 1 words OK'd by him): the top band says what Maulya is and
// what founding firms get, word for word; the offer in its own gold-edged box under the lead; Apply (gold) and "See how it works" (/product/);
// the trial line (TRIAL) small under the buttons; "What your office gets" with its four ticks in a panel on the right on a computer, below on
// a phone. Below the band only the reports note changed (the Terms 6.2 exception, the brief's own words); step 3 keeps its trial line.
import { FREE_LEAD, FOUNDING_FREE, TRIAL, IN_RETURN } from "./words.mjs";

export default ({ L, cfg }) => {
  const ea = cfg.earlyAccess;
  // MLP/ARK-719: the button opens the application page (/early-access/apply/), through the same L.apply as every gold button.
  const button = L.apply("btn btn-gold");
  return {
    path: "/early-access/",
    title: "Apply for early access",
    description: FREE_LEAD,
    body: `
    <section class="page-head on-body">
      <div class="wrap ea-top">
        <div class="ea-main">
          <span class="kicker">Early access · for valuation firms</span>
          <h1 class="ea-h1">Maulya: office software for valuers, built by a practising valuer.</h1>
          <p class="lead">One place for every bank valuation file: the site visit on your engineer's phone, the report in the bank's own format, your approval, the invoice and the payment.</p>
          <div class="ea-offer">
            <p><strong>Founding firms: free until 31 March 2027, then 30% off for 3 years.</strong></p>
            <p>No card and no payment to apply. Your firm's files stay your firm's.</p>
          </div>
          <div class="actions">${button}<a class="btn btn-line" href="/product/">See how it works</a></div>
          <p class="ea-trial small">${TRIAL}</p>
        </div>
        <aside class="ea-gets" aria-labelledby="ea-gets-h">
          <h2 id="ea-gets-h">What your office gets</h2>
          <ul class="ea-ticks">
            <li>Site visits filled on the engineer's phone, with photos and location</li>
            <li>Report figures worked out, and the bank's format filled in for you</li>
            <li>You check and approve, even on your phone</li>
            <li>Every file, fee and pending payment in one list</li>
          </ul>
        </aside>
      </div>
    </section>
    <section class="section">
      <div class="wrap" style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,0.8fr);gap:56px;align-items:start" data-stack>
        <div>
        <h2>${ea.open ? "What happens after you apply" : "Applications are closed"}</h2>
        <p class="muted">${ea.open ? "You fill in the application form with your firm's details. Then:" : "The firms have been chosen. This is how early access works:"}</p>
        <ol class="steps" style="margin-top:28px">
          <li>
            <h3>We choose the first firms</h3>
            <p>We read every application ourselves and choose from them. Not every firm that applies will be chosen as a founding firm.</p>
          </li>
          <li>
            <h3>We write to every firm that applies</h3>
            <p>We reply to everyone within a week, chosen or not. Each firm we choose hears from us before it starts.</p>
          </li>
          <li>
            <h3>Free to start</h3>
            <p>${FOUNDING_FREE} ${IN_RETURN} Use it on your firm's real work, and tell us what helps and what doesn't.</p>
            <p>${TRIAL}</p>
          </li>
        </ol>
        </div>
        <aside>
          <div class="note green">
            <h2 style="font-size:1.25rem">Your firm's reports stay your firm's</h2>
            <p>Nothing from one firm's reports ever reaches another firm. That includes market and guideline rates, values, comparables and suggestions, unless your firm's owner chooses to share something, such as the map of nearby valuations.</p>
            <p class="small">How this website handles what you send it: <a href="/privacy/">the privacy notice</a>.</p>
          </div>
          <div class="note green" style="margin-top:20px">
            <h2 style="font-size:1.25rem">Not sure yet?</h2>
            <p>See <a href="/product/">the product</a> and <a href="/for-whom/">who it's for</a>, or read <a href="/pricing/">the prices</a>.</p>
          </div>
          <div class="note" style="margin-top:20px">
            <h2 style="font-size:1.25rem">Already invited?</h2>
            <p>If your firm or a colleague has invited you, sign in with the same email the invitation came to.</p>
            <p><a class="btn btn-line" href="${L.signIn}">Sign in</a></p>
          </div>
          <p class="small muted" style="margin-top:20px">Questions? Write to <a href="${L.mail("Early access")}">${cfg.site.supportEmail}</a>.</p>
        </aside>
      </div>
    </section>
    ${L.visit("ea_view")}
`,
  };
};
