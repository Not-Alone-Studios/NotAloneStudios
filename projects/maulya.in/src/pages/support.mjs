// MLP/ARK-2193 (Wed 30 Dec 2026): /support/, how to reach us. Google Play and Apple ask for this page's address (the app's store pack, section 2).
// Every fact is already published: the email, the number and the hours are the Privacy Notice's section 12 and the Terms' section 11.4
// (Shrinivas, 6 Dec 2026). Nothing new is promised. build/tools/legal-same.mjs checks the three against the notice.
// The WORDING around them is Lane LW's and provisional (listed in LW_ACTIONS.md). No founder is named here: Shrinivas's check
// (build/tools/check-apply.mjs) lets only About, Privacy and Terms name him.
import { SUPPORT_WHATSAPP } from "./early-access-apply.mjs";

const HOURS = "Monday to Saturday, 9 am to 7 pm";
const DIAL = "91" + SUPPORT_WHATSAPP.replace(/\D/g, "");

export default ({ L, cfg }) => ({
  path: "/support/",
  title: "Support",
  description: `How to reach Maulya: ${cfg.site.supportEmail}, or phone and WhatsApp ${SUPPORT_WHATSAPP}, ${HOURS}.`,
  body: `
    <section class="page-head">
      <div class="wrap"><h1>Support</h1><p class="lead">How to reach us about Maulya.</p></div>
    </section>
    <section class="section"><div class="wrap prose">
      <h2 style="margin-top:0">Email</h2>
      <p>Write to <a href="${L.mail("Support")}">${cfg.site.supportEmail}</a>.</p>
      <h2>Phone and WhatsApp</h2>
      <p><strong class="num">${SUPPORT_WHATSAPP}</strong><br>${HOURS}</p>
      <div class="actions"><a class="btn btn-line" href="tel:+${DIAL}">Call us</a><a class="btn btn-line" href="https://wa.me/${DIAL}">Write on WhatsApp</a></div>
      <h2>Complaints and your personal data</h2>
      <p>See section 12 of the <a href="/privacy/">Privacy Notice</a> and section 11.4 of the <a href="/terms/">Terms of Use</a>.</p>
    </div></section>`,
});
