// MLP/ARK-668: every address the site sends people to, in one file. Change a line here, run `node build/build.mjs`,
// upload the zip. Nothing else in the site writes an app or survey address by hand.

export default {
  site: {
    origin: "https://maulya.in", // canonical links, Open Graph, the sitemap and the feed
    name: "Maulya",
    supportEmail: "support@maulya.in",
  },

  app: {
    // ARK, Sat 7 Nov 14:5x: the host strangers go to stays app.maulya.in (FUNNEL.md, step 2).
    origin: "https://app.maulya.in",
    signInPath: "/auth/sign-in",
    signUpPath: "/auth/sign-up",
  },

  earlyAccess: {
    // MLP/ARK-683: the site's one gold button, "Apply for early access" (header, hero, the end of each page).
    // MLP/ARK-719: it opens the site's own application page, /early-access/apply/ (the form the founder approved on 10 Nov);
    // /early-access/ stays the intro page that leads to it. MLP/SRK-99 (addenda 1 and 2) added apiBase, sendTo and phase.
    //   formUrl:        where every gold button goes: /early-access/apply/. If it is emptied the buttons still go there.
    //   open:           false turns every button into the words "Applications are closed" (when the 10 to 15 are chosen).
    //   phase:          "open" (default) or "waitlist" (the founder's A7). "waitlist": every "Apply for early access" button and link reads
    //                   "Join the waiting list", and the start line on the form becomes "The first group is full. Join the waiting list
    //                   and we'll write when places open." The form, its keys and its sending are the same in both phases.
    //   apiBase:        Maulya's server, for the visit counting, the application and (sendTo "server") the Survey. It must be an
    //                   https:// address: the pages refuse to send to any other (the application page then says "Not sent...").
    //   sendTo:         MLP/SRK-122: "server". The application page sends only to apiBase (the Apps Script way is gone from it), and so does the
    //                   Survey, which is then built without its Google address and never calls it. "sheet" is left only for the Survey's
    //                   old Apps Script path (a later task removes it); it does nothing for the application page.
    formUrl: "/early-access/apply/",
    open: true,
    phase: "open", // "open" | "waitlist"
    apiBase: "https://app.maulya.in",
    sendTo: "server", // "server" (the Survey alone can still be set back to "sheet")
    //   launchSwitch:   MLP/ARK-1847 (main chat #42's contract). true (default): when /early-access/apply/ opens it asks Maulya's server
    //                   GET {apiBase}/api/v3/public/early-access/status -> {"open": bool, "opened_at": str|null}. open === false: the page says
    //                   early access opens soon and shows no form. open === true, or any failure to read it: the form is shown (never lose
    //                   an applicant). The record is Studio's ("Launch day"); opening it needs no restart, no deploy and no new upload.
    //                   false: the page always shows the form and never asks.
    launchSwitch: true,
  },

  demo: {
    // MLP/ARK-2107 (WV-129): "Book a demo", beside "Apply for early access" on Home (top and bottom) and Pricing.
    //   bookingUrl:     the founder's Google booking page (30-minute places), https://calendar.app.google/... or https://calendar.google.com/...
    //                   Empty (today): no button is drawn anywhere. It waits for Shrinivas's answer to question 63 (whose page). Not to be
    //                   filled with the app's own booking page (early_access/words.py): that one is for 15-minute welcome calls of chosen firms.
    bookingUrl: "",
  },

  survey: {
    // The canonical survey's old Google Apps Script web app (survey-apps-script/code.gs). It answered 404 "Page not found" on 7 Nov and
    // again on 17 Dec (FUNNEL.md step 5; LW's ARK-1844 check). MLP/ARK-1847: emptied. While earlyAccess.sendTo is "server" the build writes
    // the Survey's address as '' anyway (MLP/SRK-122), so the built Survey sends only to apiBase, to {apiBase}/api/v3/public/site-survey/responses.
    appsScriptUrl: "",
  },

  blog: {
    // A post goes live when its front matter's `status` is one of these. Shrinivas's posts arrive as
    // "Draft for Review", "Content Bank Ready" or "Ready to Publish"; approving one = set its status to "Published".
    publishStatuses: ["Published"],
    perPageFeed: 30,
  },
};
