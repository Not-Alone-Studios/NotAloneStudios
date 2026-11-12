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
  },

  survey: {
    // The canonical survey's Google Apps Script web app (survey-apps-script/code.gs). On 7 Nov this address answered
    // "Page not found" (FUNNEL.md step 5): paste the redeployed /exec address here and rebuild.
    // MLP/SRK-122: while earlyAccess.sendTo is "server" the build writes this address into the Survey as '' (the Survey's own
    // "no address" path), so the built page never calls Google. Kept here for a later task to remove.
    appsScriptUrl:
      "https://script.google.com/macros/s/AKfycbysv3x76e57dsR_VQKo3d85tbH59SDm0OCnNicxLQvPosIvZRULL37bei35SpFm7l4A/exec",
  },

  blog: {
    // A post goes live when its front matter's `status` is one of these. Shrinivas's posts arrive as
    // "Draft for Review", "Content Bank Ready" or "Ready to Publish"; approving one = set its status to "Published".
    publishStatuses: ["Published"],
    perPageFeed: 30,
  },
};
