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
- Terms and Privacy (MLP/ARK-1905, 18 Dec 2026): `/terms/` and `/privacy/` are this site's own pages: the site's own part, then the **full** Terms of Use and Privacy Notice, drawn from `src/legal/termsOfUse.md` and `src/legal/privacyNotice.md` (byte for byte the app's; since 30 Dec 2026 the Privacy Notice is Deploy 23's, with section 4A, MLP/ARK-2193; its line on how long a route is kept is Shrinivas's of 31 Dec, MLP/ARK-2266, in the app with MLP/ARK-2261) by `src/pages/legal-text.mjs`; only "[the date it goes live]" is drawn as "3 January 2027" (`LEGAL_DATE`, the same day as the app's `legal_dates.json`). Every link on the site (footer, Pricing) goes to them, none to `app.maulya.in/terms` or `/privacy` (production, Deploy 19, has neither). If either text changes in the app, copy the file again, byte for byte, and run `node build/tools/legal-same.mjs <app checkout> <app commit>`: it compares the built pages with the app's texts, letter for letter.
- Support (MLP/ARK-2193): `/support/` gives the email, the number and the hours of the Privacy Notice's section 12, nothing more. Google Play and Apple ask for its address. No menu or footer links to it yet.
- The line from the blogs stands everywhere: Maulya organises the work around the valuer's judgment; it does not decide a property's value.

## A small upload (MLP/ARK-2193)
When only a few pages change, build with the live site's own stamp and footer year, then pack only what differs:
`MAULYA_BUILD_ID=<the live ?v=> MAULYA_BUILD_YEAR=<the live footer year> node build/build.mjs`, then `node build/tools/small-zip.mjs <folder of the live build> <out.zip> <the files you expect>`. It stops if any other file differs.

When the small upload changes the Tools pages' own files, add `MAULYA_TOOLS_BUILD_ID=<a new stamp>` (MLP/ARK-2289): browsers keep a file for 7 days under its `?v=` address, so with the old stamp a returning visitor would get the new page with an old script.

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

## The M mark in Home's hero (MLP/ARK-1905, 18 Dec 2026)
Home's hero shows the M mark playing the approved "Drop + Settle" motion once (4.7 s), then the exact still mark; with reduce motion on, only the still mark. The two CSS files are the approved ones byte for byte (`src/assets/brand/maulya-loader.css` and `maulya-loader.motion.css`, from `~/Downloads/maulya-brand-2026-09-24/animation/`, checked against `APPROVED.sha256`); the markup's `<svg>` is the approved one, in the cream `--dark` tone (the hero is green). `src/assets/hero-mark.css` only limits it to one run and stops it under reduce motion. Check: `build/tools/hero-mark-site.cjs`. The header keeps the still lockup.

## Visit counts (MLP/ARK-1905)
`src/assets/visit.js` sends counts without `keepalive` (a keepalive request with a JSON body needs a preflight, and some browsers refuse that pair). Counts go on a page's view and first answer, never as a page closes. `server-site.cjs` section E checks it, and the apply page with the status door answering 404 (Deploy 19).

## The Tools (MLP/ARK-1929, 18 Dec 2026)
`/tools/` (the property value estimator) and `/tools/unit-converter/` (the unit converter): Shrinivas's approved brief and mockups, built from `src/pages/tools.mjs`, `tools-converter.mjs` and `tools-parts.mjs` (the shared head and band). The sums are `src/assets/tools-core.js` (the pages and the checks load this one file); the pages' moves are `tools-estimator.js` and `tools-converter.js`; the look is `tools.css` (loaded by these two pages only).
- **Privacy:** every sum runs in the browser. Nothing typed is sent, kept or put in the address; no cookie; no third-party script. These pages do not load `visit.js`: none of the existing counts (`ea_view`, `apply_view`, `site_survey_view`) is theirs, and a new event name needs the combined deploy's server first.
- **Links:** the header's **Tools** link stands last in the nav (the live header has no "How it works" or "Early access" link, so "between" them is read as just before the Sign in and Apply buttons). Every Apply link on the two pages is the plain `/early-access/apply/` (MLP/ARK-1941, the launch patch part 6: no link a visitor can see or copy carries `?src=`; the tags come only with the tracker build). `links(cfg, src)` still takes a tag, unused.
- **Words:** only the brief's and the mockups'. The estimator starts empty; the mockup's example figures are its hint text. The converter opens at the mockup's own start (2,400 Sq. Ft to Sq. M, Rs. 2,000 per Sq. Ft to per Sq. M).
- **The unit sizes** (the brief): 0.09290304 Sq. M to the Sq. Ft, the exact acre 4,046.8564224 Sq. M, a gunta a fortieth of it. The calc engine (`calc_engine.py`) turns Sq. Ft and Sq. M with 10.7639, so a sum that mixes the two units differs by about 4 parts in a million (and Sq. Ft with Acre by 1): see `tools-check.cjs`.
- **Cases:** `build/tools/tools-cases.json` holds the estimator's cases with the engine's answers (`tools-engine.py --write`, against a checkout's `services/api`, read only) and the converter's lists. Change a sum only with the engine's answers in hand.
- **The value as a PDF, Indian commas, floor names (MLP/SRK-408, 31 Dec 2026):** numbers get Indian commas while typed and after (`tools-core.js`); each floor has an Edit button to rename it. The PDF is made in the browser by `src/assets/tools-summary.js` (nothing is sent anywhere), with the typeface in `src/assets/tools-summary-font.js`. Only a count is kept in the browser: `localStorage` key `maulya-tools-pdfs` (the number of PDFs made, never the figures or names); up to 10 are free, then the page shows a short sign-up form. That form waits for ARK's address (where it should send), so it is not live yet. The font file is made by `build/tools/make_summary_font.py` from the typeface's own file (Atkinson Hyperlegible Next, at github.com/google/fonts, folder `ofl/atkinsonhyperlegiblenext`).

## The launch patch, Stage 1 as revised (MLP/ARK-1941, cut down by MLP/ARK-1943, 19 Dec 2026)
- `/early-access/`'s band (the offer in a gold-edged box, the trial line under the buttons, "What your office gets" in a panel on the right, below on a phone), About's names, the reports note's Terms 6.2 words and Home's "Free tools for valuers" band: Shrinivas's patch as he revised it at 13:2x (`MAULYA_SITE_LAUNCH_PATCH_FOR_LW_2026-12-19_REV1325.md`); words not in it are listed in `7_STATUS/LW_ACTIONS.md` for his word. Check: `build/tools/launch-site.cjs` (Chrome, its own local server; with a third argument it writes the six pictures for him).
- The Product slideshow and the survey's plain words are Stage 2 (branch `maulya-site/2026-12-19-launch`, `e626f26`), not on this branch.
