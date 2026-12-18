// MLP/ARK-1847 (Lane LW, Thu 17 Dec 2026): the lines about the free period and the prices, written once, so no page can drift
// from another. Every FACT in a sentence below is one of these (nothing else is promised anywhere on the site):
//   - founding firms are free until 31 March 2027: Shrinivas D42 (Sat 14 Nov 10:45, "set 31 March 2027 for every founding firm"),
//     Terms of Use v2 section 4.1, and the app's welcome email ("free for your firm until 31 March 2027").
//   - any other firm: a free 15-day trial, and 15 more days when it sends the survey, once per firm: ARK, Thu 17 Dec 11:14
//     ("15 day trial and plus 15 by filling the survey") and 11:29 (answer 2, "as recommended").
//   - the prices: Shrinivas, Sun 6 Dec 19:20 (INBOX 6561) and Terms of Use v2 section 5.1: Tier 1 ₹3,999, Tier 2 ₹5,999, Tier 3
//     ₹7,999 a month plus GST; 5, 100 and 100 reports a month.
//   - the founding price: Shrinivas, Sun 6 Dec 22:12 (INBOX 6620) and Terms of Use v2 section 4.5: 30% less, from 1 April 2027 to
//     31 March 2030, for a founding firm that earns it in its first 3 months (50 real files, 25 pieces of feedback, 12 feedback calls).
// The WORDING of these sentences is Lane LW's (my call; ARK and Shrinivas may overrule: each is listed, before and after, in
// LW_ACTIONS.md). "Six weeks" is gone everywhere: Shrinivas D42 made it words only, and the dates above replaced it.

export const FOUNDING_FREE = "Founding firms use Maulya free until 31 March 2027.";
export const TRIAL = "Any other firm can apply for a free 15-day trial, with 15 more days when it sends us a short survey.";
export const IN_RETURN = "In return we ask for real use and feedback.";

// The lead under the heading on the pages that open early access.
export const FREE_LEAD =
  "We are choosing the first firms to use Maulya free until 31 March 2027, in return for real use and feedback. "
  + "Any other firm can apply for a free 15-day trial, with 15 more days when it sends us a short survey.";

// Where Terms of Use and the Privacy Notice live: this site's own pages, which carry the full texts (MLP/ARK-1905; Shrinivas OK'd both
// texts on Sun 6 Dec 19:20, INBOX 6560, "to be published on maulya.in and in the app"; production, Deploy 19, has no app pages for them).
export const TERMS_PATH = "/terms/";
export const PRIVACY_PATH = "/privacy/";

// The three plans, as Terms of Use v2 section 5.1 lists them. `kept` is the founding price (30% less).
export const PLANS = [
  { name: "Tier 1", price: "3,999", kept: "2,799", amount: "3999", line: "5 reports a month, for up to 7 people, with 100 GB for your files." },
  { name: "Tier 2", price: "5,999", kept: "4,199", amount: "5999", line: "100 reports a month, for up to 7 people, with 100 GB for your files." },
  { name: "Tier 3", price: "7,999", kept: "5,599", amount: "7999", line: "100 reports a month with assistance, for up to 7 people, with 100 GB for your files.", soon: true },
];
