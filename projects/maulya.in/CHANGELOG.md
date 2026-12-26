# Changelog - maulya.in

## [2026-12-27] - The picture for office staff, no notes of ours in the built files, and the 24 older articles (MLP/ARK-2145, package E15 part 1, Lane LW; not uploaded)
- Branch `mlp/ark/2145-lw-site`, from `6343f13` (the build of 25 Dec), with `mlp/ark/2145-lw-office-picture`, `mlp/ark/2145-lw-no-notes` and `mlp/ark/2145-lw-older-articles` (`git cherry-pick -x`). Its zip replaces both zips of 25 Dec.
- **Picture for office staff** (`desk-home-office-staff`, on Who it's for): the sample rows that asked office staff to approve a report are out, because the app gives office staff no such row. Its alt text names what is on it now.
- **Our notes** (task numbers, who decided what) are taken out of every built script, style and page by `build/strip-notes.mjs`, the last step of the build; the sources keep them. The build stops if one is left. New check: `build/tools/notes-check.mjs`.
- **The 24 older articles** say what Maulya does today; "being built", "under development" and "MVP" are out. All 24 stay "Draft for Review", so none is on the site. The new words are provisional, for Shrinivas's yes.
- No price, limit, form or sending code changed.

## [2026-12-25] - True sentences, the eight posts, stage pictures and "Book a demo" (MLP/ARK-2107, wave A package A12, Lane LW; not uploaded)
- Branch `maulya-site/2026-12-25-a12`, from `1bf2094` (the Blog link off), with the form tracker (`fbb08f8`, `f6cc08e`, `d027a5d`, `17109fb`; `git cherry-pick -x`) and the slideshow and the survey page's plain words of `e626f26`. This zip replaces the tracker's own zip of 19 Dec.
- **Sixteen sentences** on Home, Product and Who it's for that the app no longer matches, read against Deploy 23's block `80cc8d833` and compared with production `bad7de5c5`. The new words are provisional, for the founders. "Nobody approves their own report" is unchanged (question 48).
- **The eight posts** say what Maulya does today; "still under development" is out of them. They stay unpublished (question 7).
- `www.maulya.in` leads to `maulya.in` (one rule in the built `.htaccess`).
- **Pictures:** retaken with made-up names, towns and banks; stages 3 to 7 of "How a file moves" each have one of their own, and their words name today's steps. The picture shown when a link is shared (`og-maulya.png`) has today's app in its frame; its logo, words and green are untouched.
- **"Book a demo"** beside "Apply for early access" on Home (top and bottom) and Pricing: drawn only when `site.config.mjs` `demo.bookingUrl` holds a Google booking page. Empty today (question 63).
- No price or limit changed. Nothing in sign-up, onboarding or the application form changed by this package.

## [2026-12-22] - The Blog link off while no article is published (MLP/ARK-2040, Lane LW; for the founders' yes, not uploaded)
- Branch `maulya-site/2026-12-22-blog-link`, from the live build `4aa9185`. The Blog page is empty because none of the 32 posts has `status: "Published"`. While that is so, the header, the footer ("Blog" and "Blog feed"), the feed's head link, the 404 page and About's "the blog" carry no link; About keeps its words. `/blog/` still opens, is `noindex` and is left out of the sitemap. At the first build with a published post everything is back, with no code change.
- Left as it was: the Survey's "Read the blog" button (Shrinivas's line in `build/build.mjs`).
- `build/tools/tools-site.cjs` (header order) and `keys-site.cjs` (Tab count) follow the link's state.

## [2026-12-19] - The form tracker on today's launch build, with Shrinivas's answer 28 (MLP/ARK-1952, Lane LW)
- Branch `maulya-site/2026-12-19-tracker-on-launch`, from the live launch build `4aa9185` (Stage 1, live since 14:1x): the tracker's three commits `5c06252`, `75722af`, `82c388f` (`git cherry-pick -x`; `6728d79` left out, the Tools are already here through `1d22ed5`). Every conflict was in built pages and zips only: settled to `4aa9185`'s and then built again from the merged sources, so Stage 1 (the early-access top, About's names and IBBI number, the Tools, Home's Tools band, the hero phone's frame) stays as live. No page of ours adds `?src=`.
- Shrinivas's answer 28 (SRK ANSWER MC43 28, Sat 19 Dec 2026 14:2x, "yes to (a), (b) and (c)"): (a) his `build/tools/contract.cjs` knows `apply_step_2` to `apply_step_5` and the link tag `src` (wa, dm, mail, tools, other) on a count and at an application's top level; (b) a tag in capitals is the same tag (`?src=WA` is `wa`): one line in `visit.js` `srcOf()`, and the same in `site.js`'s copy of it; (c) his `build/tools/send-test.cjs:178` expects `apply_step_2` to `apply_step_5` after `survey_done`, in that order.
- My checks brought to it, with three answers in the files: `tracker-site.cjs` (`?src=WA` now `wa`), `server-site.cjs` section F (the stub now takes `src`).

## [2026-12-19] - The launch patch, Stage 1 as revised at 13:2x (MLP/ARK-1943, Lane LW)
- Branch `maulya-site/2026-12-19-launch-s1`, from the Tools build `1d22ed5`, with only the Stage 1 parts of `e626f26` (MLP/ARK-1941; `git cherry-pick -x -n`, then the slideshow and the survey's words taken out: they are Stage 2). Shrinivas's patch as revised at 13:2x (`MAULYA_SITE_LAUNCH_PATCH_FOR_LW_2026-12-19_REV1325.md`); its Stage 1 words OK'd by him.
- `/early-access/`: the top band says what Maulya is and what founding firms get (label, heading, lead, the offer in its own gold-edged box, "Apply for early access" (gold) and "See how it works" to `/product/`, the trial line small under the buttons), with the panel "What your office gets" (four ticks) on the right on a computer and below on a phone. Below the band only the reports note changed (the Terms 6.2 exception); step 3 keeps its trial line. All word for word from the patch.
- `/about/`: "Er. Shrinivas Kagadal", "Dr. Sriram Kagadal"; "MBBS, NMC 2018" removed; his IBBI number `IBBI/RV/05/2026/16081` after his qualifications (his words, 13:36).
- Home's hero phone: a thin dark bezel and rounded corners in step with its size (his words, 13:36); the screen picture unchanged; only the hero's phone.
- Home: "Free tools for valuers" after the hero, two cards (the line is the first sentence of each tool page's lead; the buttons "Use the value estimator" and "Use the converter", Shrinivas's words of 13:31).
- No link carries `?src=` (the Tools pages' Apply links are the plain `/early-access/apply/`). `visit.js` and `apply.js` are byte for byte the live `_2027` zip's: the site sends exactly what Deploy 19 accepts.
- New check `build/tools/launch-site.cjs` (Stage 1 only); `tools-site.cjs`'s Apply-link check brought to part 6 (three answers in the file).

## [2026-12-18] - The form tracker's zip gets the Tools, and the link tag from any first page (MLP/ARK-1939, Lane LW)
- On `maulya-site/2026-12-19-form-tracker`: the Tools (`git cherry-pick -x 1d22ed5`; the built pages and zips made again from the merged sources), so the zip for after the combined deploy keeps the header's Tools link and the Tools pages.
- `src/assets/site.js` (new lines only; loaded on every page): when a page's address carries a non-empty `?src=` and the visit has not begun in this tab (no visit id and no tag kept), the tag is kept in sessionStorage under visit.js's own key `maulya_visit_src`, mapped as visit.js maps it (`wa`, `dm`, `mail`, `tools`; any other value, capitals included, `other`). No count, no request, no cookie, no localStorage; nothing kept when there is no `?src=`. visit.js reads it, so a visitor who lands on Home, a Tools page or any other page with `?src=wa` and then applies carries `wa`. No visible change, no new word.
- `build/tools/tracker-site.cjs` section 7 (new): the tag from Home, the Tools pages and other pages, the first page deciding, a visit already begun, and the same words with and without `?src=`.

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
