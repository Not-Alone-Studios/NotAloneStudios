// Product. MLP/ARK-1847 (Thu 17 Dec 2026): the pictures are the app as it is on production's Deploy 19 (e14366872), shot in review mode on
// 17 Dec; the words beside them name what those pictures show (the step names are Shrinivas's of 10 Nov, SRK-98: queue/copy.ts).
// Sources: the app's review-mode screens, services/api/app/services/billing (report counting),
// services/api/app/services/assignment_update_flow.py:279-389 (borrower and bank fixed after the first report).
import { fileScale } from "./parts.mjs";
import { FREE_LEAD } from "./words.mjs";

export default ({ L, shot }) => ({
  path: "/product/",
  title: "The product: the web app and the phone",
  description:
    "How Maulya works: a file made once, the site visit on the phone, photos and documents on the file, reports in the bank's format, the valuer's approval, and the fees, on a computer and on a phone.",
  body: `
    <section class="page-head on-body">
      <div class="wrap">
        <span class="kicker">The product</span>
        <h1>One file, from intake to hand-over.</h1>
        <p class="lead">Maulya is a web app for the whole office, on a computer at the desk and on a phone at the site. Here is what is on each screen today, in the app's own words.</p>
        <div class="actions">${L.apply("btn btn-gold")}<a class="btn btn-line" href="#scale">How a file moves</a></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="feature">
          <div>
            <h2>Home: what needs you, first.</h2>
            <p>For the valuers and the office staff, Home opens on "Needs your attention", with readouts for their own work and the files longest waiting first. Each row says where the file is, for how long, and the one thing to do: approve the report, give the file to someone, start the valuation.</p>
            <ul>
              <li>Approval, Visit to check, Visits today and Approved.</li>
              <li>Payments late, for those who see the money.</li>
              <li>"Visit to check", with why each file is there.</li>
            </ul>
          </div>
          <figure class="frame-desk">${shot("desk-home-owner", "The owner's Home: five readouts, Approval, Visit to check, Visits today, Approved and Payments late, and the files longest waiting first, each with where it is and what to do.")}</figure>
        </div>

        <div class="feature flip">
          <div>
            <h2>The Queue: every file, by where it is.</h2>
            <p>Tabs across the top count the files in each place: Given to you, Approval, Visit to check, Reporting, Site visit, New, Approved and Handed over. Each row has the file's reference, the borrower, the bank branch and the kind of property, how long it has been there, its next step and, for those who see the money, its fee.</p>
          </div>
          <figure class="frame-desk">${shot("desk-queue-owner", "The Queue: 33 open files, with tabs and counts for each place a file can be, and the files that are yours to work on, grouped by what to do next.")}</figure>
        </div>

        <div class="feature">
          <div>
            <h2>A file's page: the whole story in one place.</h2>
            <p>The top of the file is a scale of where the work stands, with the date of each step. Beside it: who has the file now, since when, and what is next.</p>
            <ul>
              <li>Overview, Property, Photos and documents, Valuation, Activity, Report and Finance.</li>
              <li>Documents: which have come, which are missing, with an Upload button on each missing one.</li>
              <li>The site visit: who to meet, the photos that have come.</li>
            </ul>
          </div>
          <figure class="frame-desk">${shot("desk-file-overview", "A file's overview: the seven-step scale from New to Handed over, the documents with 3 that have come and 2 still to come, the site visit, and where the file is now.")}</figure>
        </div>

        <div class="feature flip">
          <div>
            <h2>A new file asks only what you know.</h2>
            <p>Who sent it, the property and the borrower, where it is, who does the work. The form counts what is filled, lets you save a draft, and shows the documents that bank will need once you choose the bank and the kind of property.</p>
          </div>
          <figure class="frame-desk">${shot("desk-new-file", "The New file form with details filled 1 of 7, the sections Who sent it, The property and the borrower, Where it is and Who does the work, and a box for the documents this bank will need.")}</figure>
        </div>
      </div>
    </section>

    <section class="section face" id="scale">
      <div class="wrap">
        <div class="section-head"><h2>How a file moves</h2><p>The seven places a file can be: New, Site visit, Visit to check, Reporting, Approval, Approved and Handed over, with who works there.</p></div>
        ${fileScale(shot)}
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="feature">
          <div>
            <span class="kicker">The phone</span>
            <h2>Built for the site, and for poor signal.</h2>
            <p>Maulya runs in the phone's browser, for everyone who works on files: Home, Files and the site visit, and Finance for the valuers who see the money. The site engineer's day starts with the visits waiting for a yes, each with Accept and Decline.</p>
            <ul>
              <li>Each photo is kept on the phone first, then goes to the office by itself.</li>
              <li>"As it was at 7:52 am. Pull down to get the newest." The phone says how fresh its page is.</li>
              <li>A new file can be started from the phone.</li>
            </ul>
          </div>
          <div class="phones">
            <figure class="frame-phone">${shot("phone-home-site-engineer", "The site engineer's Home on a phone: two visits waiting for a yes, one for today and one with no day yet, each with the place, who to meet, Accept, Decline and Open the file.", { phone: true })}</figure>
            <figure class="frame-phone">${shot("phone-files-owner", "Files on a phone: 5 files given to you, with choices for still open or closed, in groups or one list, and the first group, Reports to make, with each file's bank branch, next step and how long it has been in this step.", { phone: true })}</figure>
            <figure class="frame-phone">${shot("phone-file-owner", "A file on a phone: Anand Sample, where the work stands, Reporting, with the next step and who has the file, then the overview: the total fee, what was received and what is still owed, the file number, the bank and branch and the kind of property.", { phone: true })}</figure>
          </div>
        </div>

        <div class="feature">
          <div>
            <span class="kicker">Money</span>
            <h2>Finance: what is owed to you.</h2>
            <p>For the people allowed to see the money, Finance opens on "Owed to you": what is still owed, what is late, what falls due in the next 7 days and what has been received, with the invoices waiting for payment.</p>
            <ul>
              <li>Each invoice has a Record a payment link.</li>
              <li>Invoices, and the files not billed yet, are their own tabs.</li>
              <li>On a file's Finance tab: the fee, what has been received and what is still owed.</li>
            </ul>
          </div>
          <figure class="frame-desk">${shot("desk-finance", "Finance, Owed to you: still owed ₹37,000, late ₹15,500, one invoice due in the next 7 days, ₹14,000 received and 3 files not billed yet, with the invoices waiting for payment and a Record a payment link on each.")}</figure>
        </div>
      </div>
    </section>

    <section class="section face">
      <div class="wrap">
        <div class="section-head">
          <span class="kicker">Reports and fees</span>
          <h2>Reports in the bank's format. Fees beside the work.</h2>
        </div>
        <div class="boundary">
          <div><h3>A report is counted once</h3><p>"A report is counted the first time it is made. Making it again in a new version costs nothing."</p></div>
          <div><h3>Borrower and bank stay fixed</h3><p>After the first report, the borrower's name and the bank can't be changed on that file, so a version can't drift.</p></div>
          <div><h3>Finance, for those allowed</h3><p>Invoices, payments and what is late, on the file and in Finance. A person without the Finance switch sees only the fee and payments of a file they are working on: no Finance pages and no firm totals.</p></div>
          <div><h3>The office's own records</h3><p>Who did what and when, kept in each file's activity and the firm's audit history.</p></div>
        </div>
      </div>
    </section>

    <section class="closing on-body">
      <div class="wrap">
        <h2>See it with your own files.</h2>
        <p class="lead">${FREE_LEAD}</p>
        <div class="actions">${L.apply("btn btn-gold")}<a class="btn btn-line" href="/for-whom/">Who it's for</a></div>
      </div>
    </section>
`,
});
