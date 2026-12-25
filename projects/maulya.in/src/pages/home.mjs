// Home. Every product line here is seen on a review-mode screen of the app (main, 9a94cade8), is in Shrinivas's train
// (mlp/srk/srk-train-2026-11-08, see journey.mjs), or is said in Shrinivas's posts; the screens' words are quoted as the
// app says them. MLP/ARK-693: the working day in his words (the five places), the file's journey in motion, Ruling 20,
// who built it (as About has it), and what happens after applying (the early-access page's own steps).
import { fileJourney } from "./journey.mjs";
import { FREE_LEAD } from "./words.mjs";
// MLP/ARK-1941 (Sat 19 Dec 2026, the launch patch part 4): a band after the hero, "Free tools for valuers", one card for each Tools page.
// Each card's line is the first sentence of that page's own approved lead (tools-parts.mjs), so the two can't drift. The buttons' words are
// Shrinivas's (Sat 19 Dec 13:31, via main chat #43: "Use the value estimator" and "Use the converter"). Nothing is sent from the tools: the sums run in the visitor's browser, as built (MLP/ARK-1929).
import { ESTIMATOR_LEAD, CONVERTER_LEAD } from "./tools-parts.mjs";
const firstSentence = (s) => s.slice(0, s.indexOf(".") + 1);

// "Who built it" (the maker block below: "Built by a practising registered valuer." and the two-founders paragraph):
// Approved by the founder, Tue 10 Nov 2026 15:06. The visible text does not change.
export default ({ L, shot, latest, card, cfg }) => ({
  // MLP/ARK-1905: the M mark's approved motion in the hero (hero-mark.css says how it plays once).
  extraHead: `<link rel="stylesheet" href="/assets/journey.css?v=${cfg.__buildId}" />`
    + `<link rel="stylesheet" href="/assets/brand/maulya-loader.css?v=${cfg.__buildId}" />`
    + `<link rel="stylesheet" href="/assets/brand/maulya-loader.motion.css?v=${cfg.__buildId}" />`
    + `<link rel="stylesheet" href="/assets/hero-mark.css?v=${cfg.__buildId}" />`,
  path: "/",
  title: "Maulya: office software for property valuers",
  description:
    "Maulya keeps each bank valuation file in one place, from the day it comes in to the day the report goes out: site visits, photos, documents, reports, approvals and fees. The valuation stays the valuer's.",
  jsonLd: [{
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Maulya", applicationCategory: "BusinessApplication",
    operatingSystem: "Web browser, on a computer or a phone",
    description: "Workflow software for property valuation offices in India: files, site visits, evidence, reports, approvals and fees.",
    offers: { "@type": "Offer", price: "3999", priceCurrency: "INR", description: "Tier 1 plan, a month, before GST" },
  }],
  body: `
    <section class="hero on-body">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <div class="maulya-loader maulya-loader--lg maulya-loader--dark hero-mark" role="img" aria-label="Maulya"><svg class="maulya-loader__svg" viewBox="0 0 576 360.6" aria-hidden="true" focusable="false"><defs><clipPath id="mly-loader-slot"><rect x="129.9" y="0" width="312.5" height="376.6"/></clipPath></defs><g clip-path="url(#mly-loader-slot)"><g class="maulya-loader__coins"><g class="maulya-loader__coin maulya-loader__coin--top"><g class="maulya-loader__coin-body"><circle class="maulya-loader__coin-far" cx="286.15" cy="264.2" r="86.95" fill="var(--mly-gold, #DA9F34)"/><rect class="maulya-loader__coin-rim" x="199.2" y="238.6" width="173.9" height="51.2" rx="19.5" fill="var(--mly-gold, #DA9F34)"/><g class="maulya-loader__coin-face"><circle cx="286.15" cy="264.2" r="86.95" fill="var(--mly-gold-face, #EDB85A)"/><circle cx="286.15" cy="264.2" r="69.6" fill="none" stroke="var(--mly-gold-back, #B6802B)" stroke-width="7"/></g></g></g><g class="maulya-loader__coin maulya-loader__coin--bottom"><g class="maulya-loader__coin-body"><circle class="maulya-loader__coin-far" cx="286.15" cy="335" r="86.95" fill="var(--mly-gold, #DA9F34)"/><rect class="maulya-loader__coin-rim" x="199.2" y="309.4" width="173.9" height="51.2" rx="19.5" fill="var(--mly-gold, #DA9F34)"/><g class="maulya-loader__coin-face"><circle cx="286.15" cy="335" r="86.95" fill="var(--mly-gold-back, #B6802B)"/><circle cx="286.15" cy="335" r="69.6" fill="none" stroke="var(--mly-gold-face, #EDB85A)" stroke-width="7"/></g></g></g></g><g class="maulya-loader__bars"><rect class="maulya-loader__bar maulya-loader__bar--bottom" x="199.2" y="309.4" width="173.9" height="51.2" rx="19.5" fill="var(--mly-gold, #DA9F34)"/><rect class="maulya-loader__bar maulya-loader__bar--top" x="199.2" y="238.6" width="173.9" height="51.2" rx="19.5" fill="var(--mly-gold, #DA9F34)"/></g></g><path class="maulya-loader__m" fill="var(--mly-ink, #094030)" d="M442.4 322.4V123.6L343.9 219H224.5l-94.6-94v195.7c0 12.1 8.8 21.3 19.7 24.9 2.4.8 7.7 1.6 9.3 3.1 2.7 2.6 2.9 11.9-2.5 11.9H4.4c-5.5 0-5.3-9.8-2.4-12.5 1.7-1.6 8.8-3.1 11.5-4.2 10.2-4.2 19.9-17.5 19.9-28.6V50.4c0-15.7-5.5-27.3-21-32.3-2.7-.8-7.8-1.6-9.6-3.6C-.4 10.8.7 0 7 0h113a49 49 0 0 1 26.3 9.9l144.1 140.4L439.2 6.6A36 36 0 0 1 456.8 0h116.7c1.4 0 2.5 1.2 2.5 2.5v9.9c0 1.3-1 2.8-2 3.6-1.7 1.3-8.2 2.5-10.8 3.4a31.5 31.5 0 0 0-19.7 29.8v269c0 13.2 7.7 23.9 20.2 28 2.3.8 7.6 1.4 9.2 3 2.6 2.6 2.3 11.4-2.9 11.4H417.5c-5.1 0-5.1-8.4-2.5-10.8 1.6-1.6 6.8-2.3 9.2-3.1a26 26 0 0 0 18.2-24.3"/></svg></div>
          <span class="kicker">For property valuers and their offices</span>
          <h1>Know where every valuation file stands.</h1>
          <div class="hero-side">
            <p class="lead">Maulya keeps a bank valuation file in one place, from the day it comes in to the day the report goes out. Everyone working on it sees who has it and what is next.</p>
            <div class="actions">
              ${L.apply("btn btn-gold")}${L.demo()}
              <a class="btn btn-line" href="#how-a-file-moves">See how a file moves</a>
            </div>
            <p class="hero-note">Already invited by your firm? <a href="${L.signIn}">Sign in</a>.</p>
          </div>
        </div>
        <div class="hero-stage">
          <figure class="frame-desk">${shot("desk-home-owner", "Maulya's Home for the owner: readouts for files at Approval, Visit to check, Visits today, Approved and Payments late, then the files, longest waiting first, each with where it is and what to do next.", { eager: true })}</figure>
          <figure class="frame-phone">${shot("phone-home-owner", "Maulya on a phone: 2 reports are waiting for your approval, and tiles for files not given to anyone, late files, reports to fix and payments late.", { phone: true, eager: true })}</figure>
        </div>
      </div>
      <div class="hero-tail"></div>
    </section>

    <section class="section home-tools" aria-labelledby="home-tools-h">
      <div class="wrap">
        <h2 id="home-tools-h">Free tools for valuers</h2>
        <div class="home-tools-grid">
          <div class="home-tool">
            <h3>Property value estimator</h3>
            <p>${firstSentence(ESTIMATOR_LEAD)}</p>
            <a class="btn btn-line" href="/tools/">Use the value estimator</a>
          </div>
          <div class="home-tool">
            <h3>Unit converter</h3>
            <p>${firstSentence(CONVERTER_LEAD)}</p>
            <a class="btn btn-line" href="/tools/unit-converter/">Use the converter</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <h2>Today, one file lives in five places.</h2>
          <p>A bank assignment arrives as a forwarded message or a phone call. Then the file spreads out. Nobody is careless; the work simply moves through messages and memory.</p>
        </div>
        <ul class="scatter scatter-wrap">
          <li><strong>WhatsApp</strong><span>the site engineer's measurement, somewhere between a payment screenshot and another file's photo</span></li>
          <li><strong>A Word template</strong><span>the report, half-finished, waiting for that one measurement</span></li>
          <li><strong>A laptop folder</strong><span>Final, Final1 and Final_new, and nobody fully sure which one went to the bank</span></li>
          <li><strong>The phone</strong><span>repeated calls to the site engineer, the branch and the borrower</span></li>
          <li><strong>The valuer's memory</strong><span>which branch called, and what they wanted</span></li>
        </ul>
        <p class="small muted" style="margin:12px 0 0;max-width:80ch">From the blog: <a href="/blog/property-valuation-report-inputs/">What inputs are usually needed for a property valuation report?</a>, <a href="/blog/old-valuation-report-retrieval/">Why old valuation reports become hard to retrieve</a> and <a href="/blog/property-valuation-site-visit-checklist/">the site visit checklist</a>.</p>
        <div class="into-one">
          <svg class="equals" viewBox="0 0 44 30" aria-hidden="true" data-equals><rect x="2" y="6" width="40" height="6" rx="1"/><rect x="2" y="18" width="40" height="6" rx="1"/></svg>
          <p style="margin:0"><strong>In Maulya it is one file.</strong> The bank and branch, the borrower and property, the site visit, the photos and documents, the report, the approval and the fee, together, with the person who has it now.</p>
        </div>
      </div>
    </section>

    <section class="section face" id="how-a-file-moves">
      <div class="wrap">
        <div class="section-head">
          <span class="kicker">How a file moves</span>
          <h2>From the day it comes in to the day it is paid.</h2>
          <p>One file's way through a valuer's office, in the app's own words. Each step names who does it and what they see on the screen.</p>
        </div>
        ${fileJourney()}
        <p style="margin-top:20px"><a href="/product/#scale">See the screen for each step</a></p>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="feature">
          <div>
            <span class="kicker">On the computer</span>
            <h2>The desk sees what needs it first.</h2>
            <p>Home opens on "Needs your attention": files at Approval, files at Visit to check, visits today, files Approved and payments late. Below that, the files, longest waiting first, each with where it is and one thing to do.</p>
            <ul>
              <li>The Queue shows every file by where it is: Given to you, Approval, Visit to check, Reporting, Site visit, New, Approved and Handed over.</li>
              <li>A file's page shows where the work stands, which documents have come and which are missing, and the site visit, with tabs for the property, photos and documents, valuation, activity, report and finance.</li>
              <li>A new file asks only what the office knows, and shows the documents that bank will need.</li>
            </ul>
            <p style="margin-top:20px"><a href="/product/">The whole product</a></p>
          </div>
          <figure class="frame-desk">${shot("desk-queue-owner", "Maulya's Queue: 33 open files, with tabs for Open, Given to you, Approval, Visit to check, Reporting, Site visit, New, Approved and Handed over; each file with its reference, borrower, bank branch, where it is, its next step and its fee.")}</figure>
        </div>

        <div class="feature flip">
          <div>
            <span class="kicker">On the phone</span>
            <h2>The site engineer's visit, step by step.</h2>
            <p>The visit opens with when and where, who to meet, buttons for directions and to call, and a check of the site in steps, with the steps listed before you start.</p>
            <ul>
              <li>Each photo is kept on the phone first, then goes to the office by itself.</li>
              <li>The office sees what came, while the engineer can still be reached.</li>
              <li>"Done at the site" when the visit is finished.</li>
            </ul>
            <p class="small muted" style="margin-top:16px">Maulya works in the phone's browser, for everyone who works on files.</p>
          </div>
          <div class="phones">
            <figure class="frame-phone">${shot("phone-visit", "A site visit on the phone: today at 9:30 am, the address and survey number, who to meet, buttons for Directions, Call to meet and Call office, a button to start the site visit, and the six steps ahead.", { phone: true })}</figure>
            <figure class="frame-phone">${shot("phone-visit-photos", "Photos for the report on the phone: 1 of 2 needed photos taken, each kept on this phone first then sent to the office by itself, with the first one marked taken and sent.", { phone: true })}</figure>
          </div>
        </div>
      </div>
    </section>

    <section class="section face">
      <div class="wrap">
        <div class="section-head">
          <span class="kicker">Who uses it</span>
          <h2>Six jobs, each with its own view.</h2>
          <p>Everyone in the firm signs in as themselves and sees the work that is theirs. These follow the app's own line for each job.</p>
        </div>
        <div class="jobs">
          <div class="job"><h3>Owner</h3><p class="line">Sees every file, the money and the team, and looks after the firm's Maulya plan.</p></div>
          <div class="job"><h3>Associate valuer</h3><p class="line">Sees every file, the money and the team. Everything except the subscription.</p></div>
          <div class="job"><h3>Assistant valuer</h3><p class="line">Sees every file at every stage. Makes files, gives them out, visits, enters figures and prepares reports.</p></div>
          <div class="job"><h3>Office staff</h3><p class="line">Makes files, gives site visits, prepares the report and hands it over.</p></div>
          <div class="job"><h3>Site engineer</h3><p class="line">Sees the files given to them, for the site visit.</p></div>
          <div class="job"><h3>Admin</h3><p class="line">Looks after the firm's settings. Sees no files and no money.</p></div>
        </div>
        <p style="margin-top:24px"><a href="/for-whom/">What each job does in Maulya</a></p>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <span class="kicker">What Maulya is not</span>
          <h2>Maulya organises the work around the valuer's judgment. It does not decide a property's value.</h2>
        </div>
        <div class="boundary">
          <div><h3>Not a value calculator</h3><p>It does not produce a figure on its own, and it is not "AI valuation".</p></div>
          <div><h3>Not a replacement for the valuer</h3><p>Inspection, method, rates, adjustments and the final opinion stay the valuer's professional responsibility.</p></div>
          <div><h3>Not a legal guarantee</h3><p>It makes no claim about title, ownership or approvals.</p></div>
          <div><h3>Not for borrowers or buyers</h3><p>It is for valuation offices: valuers, firms, site engineers and office staff.</p></div>
        </div>
        <p class="small muted" style="margin-top:16px">From <a href="/blog/does-maulya-decide-property-value/">Does Maulya automatically decide property value?</a> and <a href="/blog/what-is-maulya-valuation-workflow-platform/">What is Maulya?</a></p>
        <div class="note green" style="margin-top:32px">
          <p><strong>Your firm's reports stay your firm's.</strong> Nothing from one firm's reports ever reaches another firm. That includes market and guideline rates, values, comparables and suggestions.</p>
          <p class="small">How this website handles what you send it: <a href="/privacy/">the privacy notice</a>.</p>
        </div>
      </div>
    </section>

    ${latest.length ? `
    <section class="section face">
      <div class="wrap">
        <div class="section-head">
          <span class="kicker">From the blog</span>
          <h2>Practical notes for valuation offices.</h2>
          <p>Written by a practising registered valuer, about the work itself: intake, site visits, evidence, reports and records.</p>
        </div>
        <div class="posts">${latest.slice(0, 3).map((p) => card(p, 3)).join("")}</div>
        <p style="margin-top:24px"><a href="/blog/">All articles</a></p>
      </div>
    </section>` : ""}

    <section class="section">
      <div class="wrap">
        <div class="maker">
          <div>
            <span class="kicker">Who built it</span>
            <h2>Built by a practising registered valuer.</h2>
            <p>One of Maulya's two founders is a practising property valuer, who knows where assignments slow down, where evidence goes missing, and why approvals turn into friction. That shaped Maulya's files, documents, site visits and report process. The other founder builds the product.</p>
            <p><a href="/about/">About the people behind Maulya</a></p>
          </div>
        </div>
      </div>
    </section>

    <section class="closing on-body">
      <div class="wrap">
        <h2>Bring your firm's files into one place.</h2>
        <p class="lead">${FREE_LEAD}</p>
        <ol class="after-apply" aria-label="What happens after you apply">
          <li><b>You apply</b><span>with your firm's details.</span></li>
          <li><b>We reply within a week</b><span>to every firm, chosen or not.</span></li>
          <li><b>Free to start</b><span>on your firm's real work. Tell us what helps and what doesn't.</span></li>
        </ol>
        <div class="actions">
          ${L.apply("btn btn-gold")}${L.demo()}
          <a class="btn btn-line" href="/early-access/">How early access works</a>
        </div>
      </div>
    </section>
`,
});
