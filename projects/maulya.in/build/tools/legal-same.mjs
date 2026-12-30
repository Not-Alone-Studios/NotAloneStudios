#!/usr/bin/env node
// MLP/ARK-2193 (Wed 30 Dec 2026): is maulya.in's Privacy Notice and Terms of Use the app's own text, letter for letter?
//
//   node build/tools/legal-same.mjs <app checkout> <app branch or commit> [<built site folder> or https://maulya.in]
//
// Read only (git show and, for an address, two plain page views). No packages. It does not use the site's own reader (src/pages/legal-text.mjs),
// so a fault there shows here. It checks, for each of the two texts:
//   1. the site's copy in src/legal/ is the app's file, byte for byte;
//   2. the page a person reads: every heading, paragraph, list line and table cell, in the app's order, with the same bold words;
//   3. the "Last updated" day on the page is the site's (LEGAL_DATE), and is the app's own day too (services/api/app/data/legal_dates.json).
// And the Support page's address, number and hours are the Privacy Notice's own (section 12).
// Exit 0: all the same. Exit 1: every difference is printed. Exit 2: something could not be read.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { LEGAL_DATE, LEGAL_DATE_TOKEN } from "../../src/pages/legal-text.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const [repo, ref, where = path.join(ROOT, "dist", "live")] = process.argv.slice(2);
if (!repo || !ref) { console.error("node build/tools/legal-same.mjs <app checkout> <app branch or commit> [<built site folder> or https://...]"); process.exit(2); }
const stop = (why) => { console.error("COULD NOT READ: " + why); process.exit(2); };
const git = (...a) => { try { return execFileSync("git", ["-C", repo, ...a], { maxBuffer: 1 << 26 }); } catch (e) { return stop(`git ${a.join(" ")}: ${String(e.stderr || e).trim()}`); } };
const page = async (p) => {
  if (!/^https?:/.test(where)) { const f = path.join(where, p, "index.html"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null; }
  const r = await fetch(where.replace(/\/$/, "") + p, { headers: { "cache-control": "no-cache" } });
  return r.ok ? r.text() : null;
};

// The app's text as [kind, words] lines; bold words keep their ** marks, so bold is compared too.
function fromApp(md, day) {
  const out = [];
  for (const raw of md.split(LEGAL_DATE_TOKEN).join(day).split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("### ")) out.push(["heading", line.slice(4)]);
    else if (line.startsWith("## ")) out.push(["title", line.slice(3)]);
    else if (line.startsWith("- ")) out.push(["list", line.slice(2)]);
    else if (line.startsWith("|")) { if (!/^[|\s:-]+$/.test(line)) for (const c of line.slice(1, -1).split("|")) out.push(["cell", c.trim()]); }
    else out.push(["paragraph", line]);
  }
  return out;
}
// The built page's text, from the full text's own title to the end of its section.
const KIND = { h2: "title", h3: "heading", p: "paragraph", li: "list", th: "cell", td: "cell" };
const plain = (s) => s.replace(/<\/?strong>/g, "**").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
function fromPage(html, id) {
  const from = html.indexOf(`<h2 id="${id}">`);
  if (from < 0) return null;
  const part = html.slice(from, html.indexOf("</section>", from));
  return [...part.matchAll(/<(h2|h3|p|li|th|td)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => [KIND[m[1]], plain(m[2])]);
}

const bad = []; let checked = 0;
const same = (what, is, want) => { checked += 1; if (is !== want) bad.push(`${what}\n      site: ${JSON.stringify(is)}\n      app:  ${JSON.stringify(want)}`); };

const commit = git("rev-parse", "--verify", ref + "^{commit}").toString().trim();
const appDay = JSON.parse(git("show", `${commit}:services/api/app/data/legal_dates.json`)).last_updated;
console.log(`App:  ${ref} ${commit.slice(0, 9)}, "Last updated" ${appDay}\nSite: ${where}, "Last updated" ${LEGAL_DATE}\n`);

for (const [file, p, id] of [["privacyNotice.md", "/privacy/", "privacy-notice"], ["termsOfUse.md", "/terms/", "terms-of-use"]]) {
  const app = git("show", `${commit}:apps/web/src/pages/legal/${file}`);
  const mine = fs.readFileSync(path.join(ROOT, "src", "legal", file));
  same(`src/legal/${file} is the app's file, byte for byte`, app.equals(mine), true);
  const html = await page(p);
  if (html === null) { bad.push(`${p} is not there`); continue; }
  const want = fromApp(app.toString("utf8"), LEGAL_DATE), got = fromPage(html, id);
  if (!got) { bad.push(`${p} has no full text (id ${id})`); continue; }
  const before = bad.length;
  same(`${p} number of lines and cells`, got.length, want.length);
  // the first place where the two part, then no more: one missing line would shift every line after it
  const at = want.findIndex((w, i) => !got[i] || got[i][0] !== w[0] || got[i][1] !== w[1]);
  checked += want.length;
  if (at >= 0) bad.push(`${p} differs first at line ${at + 1} of ${want.length}\n      site: ${JSON.stringify(got[at])}\n      app:  ${JSON.stringify(want[at])}`);
  if (html.includes(LEGAL_DATE_TOKEN)) bad.push(`${p} still shows ${LEGAL_DATE_TOKEN}`);
  console.log(`${bad.length === before ? "same " : "DIFF "} ${p}  ${want.length} lines and cells, ${want.reduce((n, w) => n + w[1].length, 0)} letters`);
}
same('"Last updated" is the same day on the site and in the app (legal_dates.json)', LEGAL_DATE, appDay);

const support = await page("/support/");
if (support === null) bad.push("/support/ is not there");
else {
  const words = plain(support.slice(support.indexOf("<main"), support.indexOf("</main>"))).replace(/\s+/g, " ");
  const notice = git("show", `${commit}:apps/web/src/pages/legal/privacyNotice.md`).toString("utf8");
  const [, number, hours] = notice.match(/^- Phone and WhatsApp: ([\d ]+), (.+)$/m) || stop("the notice's phone line");
  const [, mail] = notice.match(/^- Email: (\S+)$/m) || stop("the notice's email line");
  for (const [what, w] of [["email", mail], ["number", number], ["hours", hours]]) same(`/support/ has the notice's ${what} (${w})`, words.includes(w), true);
}
console.log(`\nCompared ${checked} things.`);
if (bad.length) { console.log(`${bad.length} DIFFERENCE(S):\n` + bad.map((b) => "  - " + b).join("\n")); process.exit(1); }
console.log("No differences.");
