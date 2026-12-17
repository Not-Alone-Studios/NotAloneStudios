# Maulya · early-access form content · founder-approved · with the 10 Nov updates

## Updates of 17 Dec 2026 (Lane LW, MLP/ARK-1847). These win over everything below. Each line says whose words it carries.

Shrinivas's own page words are kept except where a founder's later dated words made a line untrue. The three kinds of change:
**D43** is Shrinivas's, Sat 14 Nov 10:45 ("as recommended"); **D42/D7** are his too (D42: founding firms free until 31 March 2027, "six weeks to start" is words only; D7, Thu 12 Nov 11:13:
"just drop that angle": no retention period stated anywhere); **ARK** is ARK's, Thu 17 Dec 11:14 and 11:29 (the first firms are colleague firms, free; any other firm: a 15-day trial and 15 more days when it sends the survey).
The sentences are written by Lane LW (my call, ARK and Shrinivas may overrule); the facts in them are the founders' words above. The checker (`build/tools/check-apply.mjs`) reads these lines.

- **17 Dec age group (D43 b):** Question 13, Part 2, right after "Years in practice as a valuer", "Your age group" (pick one; required): Under 30 / 30 to 39 / 40 to 44 / 45 and above. It has no reply message. The questions then number 1–28.
- **17 Dec other lenders (D43 a):** Question 20, Part 3, replaces "How many other banks and lenders are you empanelled with (co-operative banks, private banks, NBFCs)?": "Which other lenders do you do valuations for?" (tick all that apply; required): Co-operative banks / Private banks / NBFCs and housing finance companies / None. "None" cannot be ticked with another choice. The nationalised-banks count stays. It has no reply message.
- **17 Dec intro paragraph 2:** "We are choosing the first firms to use Maulya free until 31 March 2027, on real files, and to tell us honestly what works and what doesn't. Any other firm can apply for a free 15-day trial, with 15 more days when it sends us a short survey." (replaces "We are choosing 10–15 firms to use Maulya free for six weeks, ...": ARK 17 Dec, D42)
- **17 Dec start line:** "Founding firms use Maulya free until 31 March 2027." (replaces "The first firms start on 16 November and use Maulya free for six weeks.": D42; the date has passed)
- **17 Dec why it is free:** "Why is it free? We want honest feedback from real valuation offices. Founding firms use Maulya free until 31 March 2027. Any other firm can apply for a free 15-day trial, with 15 more days when it sends us a short survey. We do not ask for a card or any payment, and your firm's files and data stay your firm's own." (replaces the six-weeks paragraph: D42, ARK 17 Dec; "no card or payment" and "files and data stay your firm's" are his, as before)
- **17 Dec consent:** "I agree that Maulya may contact me about early access and later about Maulya. My answers are used to choose early-access firms." (D7: "and are kept for one year" is dropped)
- **17 Dec part 5 line:** "Free for founding firms until 31 March 2027. In return, we ask for real use and honest feedback." (replaces "Free for six weeks. ...")
- **17 Dec question 25:** "Will you use Maulya on your real bank files during early access?" (was "... for six weeks?"; the server key stays `real_files_six_weeks`)
- **17 Dec privacy line:** "An application for early access: your name, email, WhatsApp number, place, firm details and answers are used to choose early-access firms and to contact you about Maulya." (D7: "and are kept for one year" is dropped)
- **17 Dec launch switch (ARK 11:29, main chat #42's contract):** when the page opens it reads Maulya's launch status. Closed: it says "Early access opens soon." and shows no form. Open, or if the status can't be read: the form.

---

## Updates of 10 Nov 2026 (the founder's answers). These win over anything below.

1. **New question in Part 3, after "Bank files per month":** "How many districts do you work in?" (pick one; required): 1 / 2–3 / 4–6 / More than 6. It has no reply message. The questions then number 1–27.
2. **Under "Email"**, the hint is "The email you will sign in with".
3. **The consent box** reads: "I agree that Maulya may contact me about early access and later about Maulya. My answers are used to choose early-access firms and are kept for one year. *"
4. **A line after the intro:** "The first firms start on 16 November and use Maulya free for six weeks."
5. **The Privacy page's early-access line:** "An application for early access: your name, email, WhatsApp number, place, firm details and answers are used to choose early-access firms and to contact you about Maulya, and are kept for one year."
6. **The support WhatsApp** for any fallback message: 99801 40777.
7. **Answer A5 / A7 / A8:**
   - each application is emailed to both founders and written to one Google Sheet;
   - after choosing, the form stays open as "Join the waiting list";
   - the Sheet is in a shared Maulya account.

---

## The approved content (Project doc `claude/MAULYA_EARLY_ACCESS_FORM_FOR_THE_SITE_2026-11-10.md`, 10 Nov 2026)

**The approved mockup** (computer and phone views): https://claude.ai/artifact/17yUHHGwpqXV8p9c4yjp6y

### The page's words

**Heading:** Apply to use Maulya free, and help shape it

**Intro:**
> Maulya is a workspace for Land & Building valuers, built by a practising valuer. One bank file goes from the site visit to the signed report and the payment in one place: the site engineer records the visit on the phone, office staff fill the report form, and the valuer sets the rates and approves. The report comes out in the bank's own format, starting with SBI Format A and co-operative bank formats.
>
> We are choosing 10–15 firms to use Maulya free for six weeks, on real files, and to tell us honestly what works and what doesn't.
>
> About 6 minutes. Questions marked * are needed.

**Button:** Send my application

**After sending (the confirmation):** We read every application and reply to everyone within a week, chosen or not.

### The questions, and the reply under each answer

Every question is required unless it says optional. "Pick one" questions show their reply under the question as soon as an answer is picked. "Tick all" questions show one line per ticked option under a heading.

#### Part 1 of 5 · Your work today
*Seven quick questions about the things every valuation office runs into.*

**1. Have you ever lost a bank's next file because a report went out late after the site visit?** (pick one)
- Yes, more than once → **Maulya keeps that from happening again.** Every file shows its next step and who has it. A file waiting for its report stays on top of your Home until it moves.
- Once or twice → **Even once is one too many.** Maulya shows every file's next step and who has it, so a report never slips quietly after the site visit.
- No → **That's a well-run office.** Maulya keeps it that way as you grow: every file's next step and who has it, in one place for the whole team.

**2. How long does one report take, from the site visit to the signed report?** (pick one)

Several replies use this sentence, called VISIT: "In Maulya the site engineer's answers on the phone go straight into the report form, office staff fill the rest, and you only set the rates and approve."
- Same day → **Same day is impressive.** Maulya can make that day calmer still. + VISIT
- 1–2 days → **That's a good pace.** Maulya can make it quicker. + VISIT
- 3–5 days → **Most of that time is typing the same things again.** VISIT
- More than 5 days → **Maulya is built to bring this down.** VISIT + "Every file also shows who has it, so nothing waits unnoticed."

**3. When a land rate changes, how long does it take to update the whole report?** (pick one)

Several replies use this sentence, called RATE: "Change the rate once: the land and building values, fair market, realisable and distress values update at once, and the report is remade in about a minute."
- Under 10 minutes → **That's quick.** Maulya makes it quicker still. + RATE
- 10–30 minutes → **With Maulya, about a minute.** RATE
- 30–60 minutes → **With Maulya, about a minute.** RATE
- More than an hour → **That hour comes back to you.** RATE

**4. Has a calculation mistake ever reached a bank or a client, or nearly?** (pick one)

Several replies use this sentence, called CALC: "Every value is worked out once, on Maulya's servers, by the same rules every time, and the report is checked for anything missing before it can go for approval. The screen, the Word file and the PDF always match."
- Yes → **Maulya is built so this doesn't happen.** CALC
- Nearly, caught it in time → **Maulya catches it for you.** CALC
- No → **Careful work shows.** Maulya backs it up. + CALC

**5. Have you lost a payment because a client said "I'll pay in two days" and it slipped?** (pick one)
- Yes, more than once / Once or twice → **In Maulya, money owed stays in sight.** Every file shows what is still owed. Whoever hands over the report records the payment right there, and a file closes only when it is paid.
- Never → **Well kept.** Maulya makes it effortless: what is owed shows on every file, and anyone in your office can record a payment the moment it comes in.

**6. How do you make your invoices today?** (pick one)

Several replies use this sentence, called INVOICE: "Maulya makes the GST invoice from the file itself, numbered in your firm's own series with no gaps, and keeps every payment against it."
- Word or Excel → **No more retyping.** INVOICE
- Tally → **Maulya sits alongside your accounts.** INVOICE
- A paid billing app → **One less app to pay for.** INVOICE
- By hand → **No more writing it out.** INVOICE
- We usually don't make one → **No problem.** Maulya never forces a bill: payments are recorded on the file either way. When a bank or client does ask for one, it is made from the file itself.

**7. How do you track a file from the first call to the payment: visit, documents, report, hand-over, money?** (pick one)

Several replies use this sentence, called TRACK: "Each file moves through the same steps, from the site visit to the payment, and everyone in your office sees where it stands and who has it."
- A diary or register → **One place for every file.** TRACK
- An Excel sheet → **One place for every file, kept up to date by itself.** TRACK
- WhatsApp groups → **No more scrolling back through chats.** TRACK
- Software → **Good to hear.** Maulya brings the tracking and the report together, so each file, its report and its payment live in one place.
- Mostly in my head → **Let Maulya remember for you.** TRACK

#### Part 2 of 5 · About you
*So we can reach you.*

- Full name (text; no hint)
- Email (text; hint "The email you will sign in with")
- WhatsApp number (text; hint "10-digit mobile number")
- City or district, and state (text; hint "For example: Mudhol, Karnataka")
- Years in practice as a valuer (pick one): Under 3 / 3–10 / Over 10

No IBBI or registration number is asked.

#### Part 3 of 5 · Your firm
*Maulya works best when the whole office uses it on the same file.*

- Firm name (text)
- How many people work on valuation files? (pick one): Just me / 2–5 / 6–15 / More than 15
- Who is in your team? (tick all): Assistant valuers / Site engineers / Office staff / Associates
- Bank files per month (pick one): Under 10 / 10–30 / 30–60 / Over 60
- **How many districts do you work in? (pick one): 1 / 2–3 / 4–6 / More than 6** (new, 10 Nov)
- How many nationalised banks are you empanelled with? (pick one): None / 1–2 / 3–5 / 6 or more
- How many other banks and lenders are you empanelled with (co-operative banks, private banks, NBFCs)? (pick one): None / 1–2 / 3–5 / 6 or more
- Property types you value most (tick all): Houses / Flats / Plots / Commercial / Industrial / Agricultural land

#### Part 4 of 5 · How you make reports
*Pick what fits, or add your own under Other.*

**How do you make reports now?** (pick one)
- Word templates → **Keep the bank's format, lose the typing.** Maulya fills the bank's own format from what the file already knows, starting with SBI Format A and co-operative bank formats.
- Excel → **Your sheets, without the copying.** Maulya works out the values for you and puts them straight into the bank's format.
- Other software → **We'd love to hear what you miss in it.** Maulya handles the whole file, not just the report: the visit, the documents, the approval and the payment.
- Someone else types them → **Let them type less.** In Maulya the site visit and the file fill most of the form, so the person preparing the report checks instead of typing.

**What takes the most time in a file?** (tick all; "Other" opens a short text box). The reply's heading is **Here is how Maulya helps with these:**
- Typing the report → Typing: the site visit and the file fill most of the report form.
- Calculations → Calculations: worked out for you, the same way every time.
- Collecting documents → Documents: each bank's list on the file, with what is missing shown in red.
- Travel to the site → Site visits: the engineer records everything on the phone, even without signal, and it reaches the office by itself.
- Bank corrections → Corrections: change a figure once and the whole report follows.
- Following up for payment → Payments: what is owed shows on every file and is recorded at hand-over.
- Other → no line.

**What would make a tool worth paying for?** (tick all; "Other" opens a short text box). The reply's heading is **Maulya already does these:**
- Faster reports → Faster reports: the visit fills the form; you set the rates and approve.
- Fewer mistakes → Fewer mistakes: one calculation, and a check before approval.
- Seeing where every file is → Every file's step and who has it, on one screen.
- Tracking payments → What is owed on every file, and payments recorded on the spot.
- Bank formats ready → SBI Format A and co-operative bank formats are ready, with more coming.
- Site visits on the phone → A phone visit that works without signal and fills the report.
- Other → no line.

#### Part 5 of 5 · Early access
*Free for six weeks. In return, we ask for real use and honest feedback.*

**Will you use Maulya on your real bank files for six weeks?** (pick one)
- Yes → **Thank you.** Real files are how Maulya gets better for offices like yours.
- No → **Early access needs real files.** Real files are how we find what to fix. If now is not the right time, you can still use Maulya when it opens to everyone.

**Would you be comfortable with a quick call every 2–3 days, for an update or your feedback?** (pick one)
- Yes → **Thank you.** Those short calls are how your way of working gets built into Maulya.
- No → **These calls are the heart of early access.** Short, frequent calls are how your office's way of working gets built into Maulya. Firms who can give them will be chosen first.

**Site visits are done on** (pick one): Android phone / iPhone / Paper notes

**Anything else we should know?** (optional; a paragraph)

### Honesty rule for the replies

Every reply claims only what the app does since Deploy 14. If something stops being true, the reply changes with it.
