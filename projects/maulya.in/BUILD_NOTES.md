# maulya.in build notes (Nov 2026 rebuild, MLP/ARK-668)

## One command
`node build/build.mjs` (Node 18+, no packages). Sources:
- `site.config.mjs`: **every app and survey address**, the early-access button address, the server address the application and the Survey are sent to (`earlyAccess.apiBase`, `sendTo "server"`; https only) and the open/closed switch (`earlyAccess`, MLP/ARK-683, ARK-719, SRK-122), and the blog's publish rule. The host change is one line.
- `src/pages/*.mjs`: the pages (Home, Product, Who it's for, Pricing, About, Start, Privacy, Terms, 404). `src/assets/`: css, js, fonts (Atkinson Hyperlegible Next, OFL), brand, the app's pictures.
- `src/survey/index.html`: the canonical survey, kept as it was. Its old Apps Script address comes from the config (`survey.appsScriptUrl`) and is built in only if `earlyAccess.sendTo` is not `"server"`.
- `content/blog/*.md`: the blog (see `content/blog/README.md`).

It writes `public_clean/`, `public_hostinger/`, `Maulya_hostinger_ready/` and `Maulya_hostinger_ready.zip` (the live site), plus `Maulya_preview_all_posts.zip` (every post, never upload). The mirrors are generated: never edit them by hand.

## What the site may say
- Product lines trace to the app's review-mode screens (`~/V3` `main` 9a94cade8) or to Shrinivas's posts.
- Prices (from 17 Dec 2026, MLP/ARK-1847): Tier 1 ₹3,999, Tier 2 ₹5,999, Tier 3 ₹7,999 a month plus GST; the founding price is 30% less (the shared lines are in `src/pages/words.mjs`, each with its source: ARK's brief of 17 Dec and the Terms v2 §4.5). The old ₹2,000 / ₹3,500 / ₹6,000 list is gone. Extra place ₹500, 7 places, 100 GB as before; the founding extra-place price is NOT printed (STILL UNKNOWN).
- Free period (founders' words, 17 Dec 2026, ARK 11:14 and 11:29; Shrinivas D42): founding firms use Maulya free until 31 March 2027; any other firm gets a 15-day free trial, plus 15 more days when it sends the survey. The shared lines `FOUNDING_FREE`, `TRIAL`, `FREE_LEAD` in `src/pages/words.mjs` carry them: change them there only. Still kept off the site until the founders say so: the 50-firm cap and the address lock (not in code).
- The file's seven places are named as the app names them (New, Site visit, Visit to check, Reporting, Approval, Approved, Handed over; `apps/web/src/pages/assignments/queue/copy.ts`). The "in beta" line for the phone is gone (17 Dec): the phone works in the browser, for every job.
- Terms and Privacy: the footer links go to the app's own pages (`https://app.maulya.in/terms`, `/privacy`); `/terms/` and `/privacy/` stay on this site as short pointer pages because the app's emails link to them.
- The line from the blogs stands everywhere: Maulya organises the work around the valuer's judgment; it does not decide a property's value.

## Pictures
- Only from the app's review mode: invented names, branches and places.
- Phone numbers were replaced with "+91 90000 00000" before each picture was taken.
- Screens showing real-looking borrower names (My Office, Reports, the phone's notifications) were left out.
- To retake them, see the shooter notes in `~/Downloads/Maulya/7_STATUS/LW.md`.

## Old addresses
`/solutions/` and `/associates/` go to `/for-whom/`, `/pilot/` and `/start/` to `/early-access/`, `/demo/` to `/product/`, and `/updates/` to `/blog/`. Each is a 301 in `.htaccess`, plus a small page for hosts that ignore it.

## How a file moves (MLP/ARK-693)
- Home's journey is `src/pages/journey.mjs` (the words, each step's source in its header), `src/assets/journey.css` (Home only) and the "how a file moves" block in `src/assets/site.js`.
- The words follow the app as of Deploy 14 (Shrinivas's train). When the app's steps or buttons change, change `JOURNEY` there and Product's `STAGES` in `src/pages/parts.mjs` together.
- Motion: transforms and opacity only; `prefers-reduced-motion` and no-script show the same list still. Check with `build/tools/journey-site.cjs`.

## The founders' walk (MLP/ARK-1849, 17 Dec 2026; #43's call, ARK may overrule)
`/early-access/apply/?walk=1` (exactly `walk=1`) shows the application form even while the server's launch status says closed. It never asks for the status, shows a short note ("Founders' walk: ..."), and sends to the same server address as the real form. Nothing on the site links to it; the code is in `src/assets/apply.js` (the "launch switch" part), the checks in `build/tools/server-site.cjs` section D. The Survey never read the status, so it needs no walk address.
