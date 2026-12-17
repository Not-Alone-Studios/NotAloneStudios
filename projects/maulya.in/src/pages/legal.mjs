// MLP/ARK-1847 (Thu 17 Dec 2026): Terms of Use v2 and Privacy Notice v1 are Shrinivas's final texts (his OK, Sun 6 Dec 19:20, INBOX 6560),
// published in the app at /terms and /privacy (Deploy 20, #811). These two pages stay at their addresses (the app's emails and menus link to
// maulya.in/privacy/) and now point there first. Out: the "Beta" section (the app has no beta words any more) and "kept for one year"
// (Shrinivas D7, Thu 12 Nov 11:13: no retention period is stated anywhere). The rest is the 10 Nov text, which is about this site only.
// Privacy and Terms: the March 2026 text kept, with only the lines that are no longer true changed (each listed in
// LW.md for ARK): no updates reader on the app host, no auth.maulya.in host in the app's routing, no 50-firm waitlist in
// force, and the property address is not locked after the first report (only borrower and bank are, in the code).

import { TERMS_PATH, PRIVACY_PATH } from "./words.mjs";

const head = (title, lead) => `
    <section class="page-head">
      <div class="wrap"><h1>${title}</h1><p class="lead">${lead}</p></div>
    </section>`;

export const privacy = ({ L }) => ({
  path: "/privacy/",
  title: "Privacy notice",
  description: "The privacy notice for the public Maulya website, maulya.in.",
  body: `${head("Privacy notice", "How the public site at maulya.in handles information. It is not a substitute for the Privacy Notice for the Maulya app.")}
    <section class="section"><div class="wrap prose">
      <div class="note green"><p><strong>The Privacy Notice for Maulya</strong>, the app and your firm's files, is at <a href="${L.app}${PRIVACY_PATH}">${L.app.replace("https://", "")}${PRIVACY_PATH}</a>. This page is only about this website.</p></div>
      <h2>What this notice covers</h2>
      <p>The public marketing and information site served from <strong>maulya.in</strong> and <strong>www.maulya.in</strong>: the product pages, pricing, the blog, the workflow survey, and the links into the app.</p>
      <h2>What it does not cover</h2>
      <p>Using Maulya itself, signing in and working in your firm happen in the app at <strong>${L.app.replace("https://", "")}</strong>. The app has its own policy, which you accept inside the product.</p>
      <h2>Information this site handles</h2>
      <ul>
        <li>Basic visit and hosting information needed to serve the site.</li>
        <li>Survey answers you choose to send through the workflow survey. They are about how your office works; the survey does not ask for your name or phone number.</li>
        <li>Emails you choose to send us from the site's links.</li>
        <li>An application for early access: your name, email, WhatsApp number, place, firm details and answers are used to choose early-access firms and to contact you about Maulya.</li>
        <li>Visits to the early-access pages are counted with a random number kept only in your browser tab, with no cookie, and sent only to Maulya's own server. We use no analytics or advertising tracker.</li>
        <li>Your move into the app when you choose to sign in.</li>
      </ul>
      <p>The site sets no advertising cookies. The blog's checklists and search work only in your browser and are not sent anywhere.</p>
      <h2>Questions</h2>
      <p>Write to <a href="${L.mail("Privacy")}">support@maulya.in</a>.</p>
      <div class="note"><p><strong>The app's Privacy Notice is the one that counts for your work.</strong> If you use Maulya, it is at <a href="${L.app}${PRIVACY_PATH}">${L.app.replace("https://", "")}${PRIVACY_PATH}</a>.</p></div>
    </div></section>`,
});

export const terms = ({ L }) => ({
  path: "/terms/",
  title: "Terms",
  description: "The public terms for the Maulya website and the product rules that matter before you start: reports, assisted reports and informational content.",
  body: `${head("Terms", "The public terms for the Maulya site, and the product rules that matter before you start.")}
    <section class="section"><div class="wrap prose">
      <div class="note green"><p><strong>The Terms of Use for Maulya</strong>, for firms that use the app, are at <a href="${L.app}${TERMS_PATH}">${L.app.replace("https://", "")}${TERMS_PATH}</a>. This page is about this website and the rules that matter before you start.</p></div>
      <h2>Using this site</h2>
      <p>maulya.in is an informational site: the product, pricing, the blog, the survey and the way in. Reading it does not create an account or give access to the Maulya app.</p>
      <h2>The app</h2>
      <p>Working in Maulya happens in the app at <strong>${L.app.replace("https://", "")}</strong>: signing in, your firm's files, reports, billing and settings. The app's own terms apply there.</p>
      <h2>Informational material</h2>
      <p>Articles, pricing explanations and product notes are informational. They do not replace the professional judgment of a registered valuer and are not legal, financial or regulatory advice.</p>
      <h2>Assisted report generation</h2>
      <p>When you use assisted report generation (coming soon), Not Alone Studios or Maulya helps fill in the property details form from the data you provide. The completed form is presented to you for review and approval before any report is generated.</p>
      <p>Once you approve and submit the form, the resulting valuation report and all details in it are your responsibility. Not Alone Studios does not verify the accuracy of property data, valuation calculations or any professional judgment. The valuer's signature on the report is the valuer's professional opinion, not the opinion of Not Alone Studios.</p>
      <h2>Reports and new versions</h2>
      <p>A report is counted the first time it is made. Making the same report again in a new version does not count again.</p>
      <p>The borrower's name and the bank can't be changed on a file after its first report. A report with a different borrower or bank needs a new file.</p>
      <h2>Changes</h2>
      <p>These terms can be updated as the product, pricing and onboarding evolve. The latest public version of this page is published here, and the Terms of Use for Maulya are at <a href="${L.app}${TERMS_PATH}">${L.app.replace("https://", "")}${TERMS_PATH}</a>.</p>
    </div></section>`,
});

export const notFound = ({ L }) => ({
  path: "/404.html",
  title: "Page not found",
  description: "This page is not on maulya.in.",
  noindex: true,
  body: `
    <section class="section lost">
      <div class="wrap narrow">
        <h1>This page isn't here.</h1>
        <p class="lead">It may have moved when the site was rebuilt in November 2026. These are the places most people look for:</p>
        <ul class="facts" style="max-width:520px">
          <li><a href="/product/">The product</a><span></span></li>
          <li><a href="/pricing/">Pricing</a><span></span></li>
          <li><a href="/blog/">The blog</a><span></span></li>
          <li><a href="/early-access/">Early access</a><span></span></li>
          <li><a href="${L.signIn}">Sign in to Maulya</a><span></span></li>
        </ul>
      </div>
    </section>`,
});
