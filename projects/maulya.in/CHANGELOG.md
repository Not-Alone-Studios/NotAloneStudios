# Changelog - maulya.in

## [2027-01-01] - Sunday's second upload: the Tools pages on top of the Privacy Notice (MLP/ARK-2289, Lane LW)
- Branch `maulya-site/2027-01-03-notice-and-tools`, from `a8d776a` (MLP/ARK-2266), with Shrinivas's two commits `ee27da3` and `abdadb9` (`git cherry-pick -x`). Not a line of his pages, scripts or words changed.
- The second zip holds only the two Tools pages and their own six files. It goes up after the first zip (Privacy, Terms, Support, `sitemap.xml`) and shares no file with it.
- New setting in `build/build.mjs`: `MAULYA_TOOLS_BUILD_ID`. Browsers keep a file for 7 days under its `?v=` address, and his scripts keep their names; the two Tools pages carry his own build's stamp (`mybospfj`), every other page keeps the live site's (`mxu4whsa`).

## [2026-12-31] - The Tools: a QR code to maulya.in on the PDF (MLP/SRK-410)
- Shrinivas's words (Thu 31 Dec 2026, 19:45): "i want those files to also carry a qr code which can take them to our maulya.in marketing page as well at the bottom of the page or if th epage is full than in the next page". Only `tools-summary.js` changes on the site.
- The foot of the PDF's last page: the code, the Tools page's own heading "Every file, report and payment of your firm in one place.", "Point your phone's camera at the code, or open maulya.in", and the line that was there. The code and the name are links too. It says `https://maulya.in/` and nothing else (no `?src=`).
- When the first page is full, the box "How it was worked out" goes to the next page with the code, so the code never stands on a page alone. The boxes are a little closer together, so three floors and one amenity still fit on one page.
- `tools-check.cjs` reads the code back from the PDF's own squares, for 44 sizes of estimate.

## [2026-12-31] - The Tools: commas while typing, a floor's name, the value as a PDF (MLP/SRK-408)
- Shrinivas's words (Thu 31 Dec 2026, 16:49). Only the two Tools pages and their files change: `tools.mjs`, `tools-core.js`, `tools-estimator.js`, `tools-converter.js`, `tools.css`, and two new files, `tools-summary.js` and `tools-summary-font.js`.
- Every figure box shows Indian commas while it is typed in and after (`typed`, `typeIn` in `tools-core.js`); the caret stays beside its digit; only digits and one dot go in. No sum changes: the engine's cases match as before.
- **Edit** beside each floor's name. A floor named Basement, Cellar or Lower ground sits under the Ground floor, so the next one is the Ground floor.
- **Download the PDF** under the value: made in the visitor's own browser (`tools-summary.js`, no library, nothing sent), 40 to 55 KB, with an optional name. Ten free on a phone or computer; the same summary again is not counted; then a box says sign-up opens soon. The only thing kept is the count (localStorage `maulya-tools-pdfs`), and only after the first download.
- A plot or farm land with no building leaves the building's three lines out, on the page and in the PDF.
- `tools-summary-font.js` is made by `build/tools/make_summary_font.py` from the site's own typeface (OFL 1.1), which also has the rupee sign the site's small font file lacks.

## [2026-12-31] - The Privacy Notice's section 4A: how long a day's route is kept (MLP/ARK-2266, Lane LW)
- Branch `mlp/ark/2266-lw-notice-for-sunday`, from `fe157b6f6` (MLP/ARK-2193). For Sunday 3 January 2027, uploaded by hand after Deploy 23 is live, never before. Its zip replaces the one of 30 December.
- `/privacy/`, one line: "No copy is kept in our records." is out; the line now reads "How long it is kept: each day's route is deleted after 30 days, and our locked backups forget it within 30 days more." (Shrinivas, Thu 31 Dec 2026, 16:00.) Nothing else on the site changes; both dates stay 3 January 2027. The app gets the same line in MLP/ARK-2261.

## [2026-12-30] - The Privacy Notice of Deploy 23, and a Support page (MLP/ARK-2193, Lane LW)
- Branch `mlp/ark/2193-lw-sunday`, from the live build `4aa9185`. For Sunday 3 January 2027, uploaded by hand after Deploy 23 is live, never before. The other waiting site changes (`mlp/ark/2145-lw-site`) are not in it.
- `/privacy/`: the app's own text, byte for byte (section 2's Location line, the new section 4A, Google's line in section 5). `/terms/`: only the date. Both say "Last updated: 3 January 2027".
- New `/support/`: the email, the number and the hours the Privacy Notice already gives. It is in the sitemap; no menu or footer links to it yet.
- New tools: `build/tools/legal-same.mjs` (the site's two texts against the app's, letter for letter) and `build/tools/small-zip.mjs` (a zip of only the files that differ from the live build). `build.mjs` takes `MAULYA_BUILD_ID` and `MAULYA_BUILD_YEAR`; without them it builds as before.

## [2026-12-19] - The launch patch, Stage 1 as revised at 13:2x (MLP/ARK-1943, Lane LW)
- Branch `maulya-site/2026-12-19-launch-s1`, from the Tools build `1d22ed5`, with only the Stage 1 parts of `e626f26` (MLP/ARK-1941; `git cherry-pick -x -n`, then the slideshow and the survey's words taken out: they are Stage 2). Shrinivas's patch as revised at 13:2x (`MAULYA_SITE_LAUNCH_PATCH_FOR_LW_2026-12-19_REV1325.md`); its Stage 1 words OK'd by him.
- `/early-access/`: the top band says what Maulya is and what founding firms get (label, heading, lead, the offer in its own gold-edged box, "Apply for early access" (gold) and "See how it works" to `/product/`, the trial line small under the buttons), with the panel "What your office gets" (four ticks) on the right on a computer and below on a phone. Below the band only the reports note changed (the Terms 6.2 exception); step 3 keeps its trial line. All word for word from the patch.
- `/about/`: "Er. Shrinivas Kagadal", "Dr. Sriram Kagadal"; "MBBS, NMC 2018" removed; his IBBI number `IBBI/RV/05/2026/16081` after his qualifications (his words, 13:36).
- Home's hero phone: a thin dark bezel and rounded corners in step with its size (his words, 13:36); the screen picture unchanged; only the hero's phone.
- Home: "Free tools for valuers" after the hero, two cards (the line is the first sentence of each tool page's lead; the buttons "Use the value estimator" and "Use the converter", Shrinivas's words of 13:31).
- No link carries `?src=` (the Tools pages' Apply links are the plain `/early-access/apply/`). `visit.js` and `apply.js` are byte for byte the live `_2027` zip's: the site sends exactly what Deploy 19 accepts.
- New check `build/tools/launch-site.cjs` (Stage 1 only); `tools-site.cjs`'s Apply-link check brought to part 6 (three answers in the file).

## [2026-12-18] - The Tools: a property value estimator and a unit converter (MLP/ARK-1929, Lane LW)
- Branch `maulya-site/2026-12-21-tools`, from `9e55c0a` (Saturday's rebuild), NOT on the form tracker's branch: the tools may go up before the combined deploy. Shrinivas's approved brief and two approved mockups (Fri 18 Dec 2026, 20:19, "the tools look perfect. proceed"): their words, order, fields and sums.
- New pages `/tools/` (the value estimator) and `/tools/unit-converter/` (the converter), each with the tab bar "Value estimator · Unit converter", the site's green band and footer; a **Tools** link in the header of every page (and the phone's menu). Every "Apply for early access" link on the two pages, header and footer included, goes to `/early-access/apply/?src=tools` (`links(cfg, "tools")` and the page option `applySrc` in `build/layout.mjs`; without them every link is as before).
- Everything runs in the visitor's browser (`src/assets/tools-core.js` the sums, `tools-estimator.js`, `tools-converter.js`, `tools.css`): no request, no storage, no cookie, no count, no third-party script. `visit.js` is not on these pages (no existing count fits them).
- The checks: `build/tools/tools-cases.json` (the one list of cases, for #42's in-app calculator too), `tools-engine.py` (the cases through the calc engine, read only), `tools-check.cjs` (Node alone), `tools-site.cjs` (Chrome).

## [2026-12-17] - maulya.in for early access, part 2: words, links, pictures, the launch switch (MLP/ARK-1847, Lane LW)
- Branch `maulya-site/2026-12-17-early-access`, started from Shrinivas's `srk/early-access-server-1112` (`2f0d21b`, SRK-122: his page words and the sending code), which is a direct descendant of the live build; his wording is kept except where a founder's later dated words made a line untrue. Not brought in: the 28 Nov "soon" build and the 20 Nov polish branch (ARK-992).
- Words (one place: `src/pages/words.mjs`): prices Tier 1/2/3 ₹3,999 / ₹5,999 / ₹7,999 a month plus GST, the founding price 30% less; founding firms free until 31 March 2027; any other firm a 15-day trial plus 15 days when it sends the survey; no more "six weeks", "10 to 15" or "16 November"; no "kept for one year" (D7); "in beta" lines gone.
- The seven file places and the screen names are the app's own. Footer Privacy and Terms go to the app's pages; `/privacy/` and `/terms/` stay as pointer pages.
- The application form has 28 questions in the server's order (D43: new Q13 age group; Q20 lenders is tick-all with "None" alone, key `other_lender_kinds`); before this the page would have been refused (422) by the current server.
- Pictures: 21 new app pictures (6 new places on the pages: file papers, report, finances, activity, Finance, the phone's file page). `desk-plan-owner` is NOT shipped (old prices on it).
- The launch switch: the apply page asks `GET {apiBase}/api/v3/public/early-access/status` when it opens (4 s limit). `{"open": false}` shows "Early access opens soon." and no form; anything else (open, an error, no answer, another shape) shows the form. `earlyAccess.launchSwitch` in `site.config.mjs` turns it off. `survey.appsScriptUrl` (a dead Google address) is emptied.
- Tests brought to 28 questions and extended: `contract.cjs`, `stub-server.cjs` (status door), `send-test.cjs`, `server-site.cjs`, `apply-site.cjs`, `check-apply.mjs`, `EARLY_ACCESS_FORM_CONTENT.md` ("Updates of 17 Dec 2026").

## [2026-11-12] - The early-access page and the Survey send to Maulya's server; the Apps Script parts are out (MLP/SRK-122)
- `earlyAccess.sendTo` is `"server"`; `apiBase` stays `https://app.maulya.in`. The application page sends only to `{apiBase}/api/v3/public/early-access/applications`; the built Survey sends only to `{apiBase}/api/v3/public/site-survey/responses`. Not uploaded: ARK uploads the zip after Deploy 14b is live.
- Out for the application page: `earlyAccess.appsScriptUrl`, the build's empty-address WARNING, the "sheet" way of sending in `src/assets/apply.js` (and `data-endpoint`, `SAYS.notOpen` "Applications open shortly", `SAYS.failed`: they only came from the Apps Script way), the `early-access-apps-script/` folder, and its checks (`check-appsscript.cjs`, the code.gs part of `check-apply.mjs`). Nothing the page shows people changed: its 27 questions, replies, "Not sent" and 429 lines are the same.
- Kept for a later task: `survey.appsScriptUrl` and the Survey's own Apps Script code. With `sendTo "server"` the build writes the Survey's address as `''`, so even if `visit.js` never loads the built Survey has nothing to call.
- https only: `window.MaulyaEA.post()` (in `src/assets/visit.js`, where every address to the server is built) refuses an `apiBase` that is not `https://`; the application page then shows its existing "Not sent" line and keeps the answers, and the visit counting sends nothing. The build warns if `apiBase` is not https.
- The build writes the zip with Windows' own `tar.exe` when there is no `zip` (a Windows machine).
- Tests: new `build/tools/send-test.cjs` (jsdom, mocked `fetch`) and `build/tools/survey-send-test.cjs` (Chrome: the Survey never calls Google); `apply-site.cjs`, `server-site.cjs` and `survey-site.cjs` brought to the https-only server way.

## [2026-11-10] - The new Maulya logo everywhere on the site (MLP/SRK-109)
- The founder's own vector files (from the app's `public/brand/`) are in `src/assets/brand/`: lockups, marks, app icons, `favicon.svg`, `favicon.ico`. Nothing redrawn. PNGs made from them: `maulya-icon-32.png`, `maulya-apple-touch-icon.png` (180), `maulya-icon-192.png`, `maulya-icon-512.png`.
- Header: the lockup without the tagline (alt "Maulya"). Footer: the reverse lockup on the dark green. Survey intro card: the same header lockup. Tab icon: `favicon.svg` and the 32 px PNG; `apple-touch-icon`; schema.org `logo` is the 512 px icon; `/favicon.ico` is also built at the site root.
- The social image `assets/media/app/og-maulya.png` had the old scales on a white card; it now shows the reverse lockup on the same green (the rest of the picture is unchanged).
- The old scales files (`maulya-logo.png`, `maulya-logo-sm.png`, `maulya-icon.png`) are still in `src/assets/brand/` but nothing points at them and the build skips them. `notalone-logo-cropped.png` (the studio's) is kept.

## [2026-11-10] - Three wording changes on the early-access page (MLP/SRK-107B)
- No "28 December" on the page: the start line is "The first firms start on 16 November and use Maulya free for six weeks."; "Why is it free?" says six weeks to start, extended until 31 March 2027 for firms that reply regularly with feedback; the consent box also allows contacting people later about Maulya.

## [2026-11-10] - The founder's answers on the early-access page (MLP/SRK-101)
- The "Why is it free?" paragraph and Home's "Who built it" text: approved by the founder, Tue 10 Nov 2026 15:06 (code comments only; the visible text does not change).
- One confirmation for both ways of sending: "Thank you. You're on the waiting list. We read every application and reply to everyone within a week, chosen or not." (one constant, `CONFIRMATION`; the second one is gone).
- `earlyAccess.phase "waitlist"`: the form's heading (and page title) is "Join Maulya's waiting list".
- Privacy: one more line directly after the early-access line, on counting visits to the early-access pages.

## [2026-11-10] - The form brought to the founder's 10 Nov content; sending to Maulya's server, switchable (MLP/SRK-99)
- Built on ARK's page (`551b66f`): `/early-access/` stays the intro page, the application stays at `/early-access/apply/`, and every gold button goes to `/early-access/apply/`.
- The founder's 10 Nov updates: a new Part 3 question "How many districts do you work in?" (27 questions now; old 17 to 26 are 18 to 27); the Email hint "The email you will sign in with"; the consent line "... My answers are kept for one year."; the line "The first firms start on 16 November and use Maulya free until 28 December."; WhatsApp 99801 40777 in the fallback lines; the Privacy line. A "Why is it free?" paragraph under the intro (DRAFT for the founder's yes).
- "Send my application", pressed half-done, lists what is missing, each item a link to its question. Hints are real text under the label, not placeholders.
- New settings in `site.config.mjs`: `earlyAccess.apiBase` (`https://app.maulya.in`), `earlyAccess.sendTo` (`"sheet"` default, or `"server"`), `earlyAccess.phase` (`"open"` default, or `"waitlist"`: every apply button reads "Join the waiting list" and the start line changes).
- `sendTo "server"`: the application goes to `{apiBase}/api/v3/public/early-access/applications` with the contract's keys, a hidden `website` trap field, and its 201 / 422 / 429 / 5xx answers handled; the Survey page sends to `.../site-survey/responses` the same way (version `2026-11-survey-1`; a part-way leave is sent once with `completed:false`). `sendTo "sheet"`: both send to their Google Apps Scripts as before.
- Visit counting (`src/assets/visit.js`, shared by the three pages): a uuid v4 in `sessionStorage` only (no cookie), fire-and-forget events to `.../early-access/events`, sent only once the server has answered. The Survey counts only while `sendTo` is `"server"`.
- `early-access-apps-script/code.gs`: 27 columns, and an email to the founders per application (addresses in the script's Script properties, none in the repo); a README with the deploy steps.
- The founder's name and photo only on About: removed from Home, the blog byline and lead, the blog feed and article data; the unused face crop is deleted.
- New tools: `contract.cjs`, `stub-server.cjs`, `server-site.cjs`, `survey-site.cjs`, `check-appsscript.cjs`; `check-apply.mjs` rewritten. Not uploaded.

## [2026-11-10] - The early-access application page, as Shrinivas approved it (MLP/ARK-719)
- New `/early-access/apply/`: Shrinivas's heading, intro, five parts, 26 questions, the reply under each answer, the consent line, "Send my application" and the confirmation, word for word (`build/tools/check-apply.mjs` compares them with his approved file: no differences). Source: `src/pages/early-access-apply.mjs`, behaviour `src/assets/apply.js`, styles at the end of `site.css`.
- Every gold "Apply for early access" button opens it (`earlyAccess.formUrl` is the site's own page; the build's old WARNING is gone). The `/early-access/` page's button goes there too, not to an email.
- Answers go to a Google Sheet through `early-access-apps-script/code.gs` (one row per application, a column per question, plus the time; write-only). New setting `earlyAccess.appsScriptUrl`, EMPTY until ARK deploys the script: the page then says sending opens soon and that nothing was sent, and the build prints a WARNING.
- Privacy: the early-access line now says "your name, email, WhatsApp number, place, firm details and answers are used only to choose early-access firms and to contact you" (Shrinivas's draft G1; waiting for his yes).
- Not uploaded. See `HANDOFF_ARK719.md`.

## [2026-11-09] - Alignment, "How a file moves" in motion, an honest pull to apply (MLP/ARK-693)
- 25 alignment and detail faults fixed (list and before/after pictures in `5_PLANS_AND_REFERENCE/SITE_2026-11-09/`): section spacing, the founders' faces, Pricing's ticks, heading order, 44 px tap targets, the footer, the phone menu, the hero, borders, the jobs grid, line lengths, the blog's chips.
- Home's "How a file moves" is one file's way through the office in the app's own words (Shrinivas's train, SRK-84 to SRK-90), with a file card that follows the step being read; still for reduced motion and without the script. Product's seven places and Who it's for use the same words.
- Home: the working day in Shrinivas's words, Ruling 20, "Built by a practising registered valuer", and three steps after applying (also on `/early-access/`).
- Upload only after Deploy 14 is live: the journey describes Deploy 14's app (`HANDOFF_ARK693.md`).

## [2026-11-07] - "Apply for early access" (MLP/ARK-683)
- The site's one gold button is now "Apply for early access" (header, hero, the end of Home, Product, Who it's for, Pricing, About and each article; also the footer and the survey's last screen). "Start your firm" is gone.
- One setting, `earlyAccess: { formUrl, open }` in `site.config.mjs`. Empty `formUrl`: buttons go to `/early-access/` and the build warns loudly. Set: buttons go straight to the Google Form, same tab. `open: false`: "Applications are closed".
- New `/early-access/` page (10 to 15 valuation firms chosen from the applications; free for six weeks; real use and feedback in return). `/start/` and `/pilot/` now 301 to it. Pricing has one line about it. Privacy has one sentence on what the application's details are used for.

## [2026-11-07] - The new maulya.in (MLP/ARK-668)
- New site in the app's own design language. Pages: Home, Product, Who it's for, Pricing, About, Start, Blog, Survey, Privacy, Terms, 404.
- Pictures are the current app (web and phone) in review mode.
- The blog is built from Markdown files (`content/blog/`) by `node build/build.mjs`. It has search and categories on the page, an Atom feed and the sitemap. A post goes live when its status is "Published".
- Every app address now comes from `site.config.mjs`. "Start your firm" goes to `/start/` until the app has a public sign-up (FUNNEL.md).
- Prices follow the app's plan list. Claims the app doesn't support are removed: the 50-firm waitlist, the address lock and `auth.maulya.in`.
- Old addresses redirect. The March zip is kept in `rollback/`.

## [2026-03-07] - Initial Marketing Site
- Initial release of the standalone `maulya.in` marketing site.
- Implemented core branding with a warm V2 palette.
- Created multi-page navigation: Home, Product, Demo, Associates, and Pilot.
- Integrated global CTA stack pointing to `app.maulya.in` and `demo.maulya.in`.
- Reused NAS design system (grid, spacing, button, and card components).
- Built static HTML/CSS/JS architecture for Hostinger compatibility.
