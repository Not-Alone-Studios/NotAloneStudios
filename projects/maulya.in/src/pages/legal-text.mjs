// MLP/ARK-1905 (Fri 18 Dec 2026): maulya.in's own copy of the full Terms of Use and Privacy Notice, because production (Deploy 19) has no
// app /terms or /privacy this week (main chat #43, LW_ARK1905). The two texts are src/legal/termsOfUse.md and src/legal/privacyNotice.md,
// byte for byte the app's (`git -C ~/V3 show <commit>:apps/web/src/pages/legal/<file>`; Terms v2 and Privacy v1 as Shrinivas OK'd them on
// Sun 6 Dec 2026). MLP/ARK-2193: the Privacy Notice as Deploy 23 carries it (section 4A, his 21 Dec words; Google's line, his 30 Dec words), from
// eef7a2b29; the Terms' words did not change. MLP/ARK-2266: 4A's line on how long a route is kept, Shrinivas's of 31 Dec 2026 (in the app: MLP/ARK-2261). build/tools/legal-same.mjs compares the built pages with the app's texts, letter for letter. Only the date line changes when drawn: "[the date it goes live]" becomes LEGAL_DATE.
// The reader is the app's own (apps/web/src/pages/legal/readLegalText.ts, MLP/ARK-1424), rewritten in plain JavaScript; it knows only the
// marks the texts use: `##` the title, `###` a section's heading, `- ` a list, a `|` table, `**bold**`. Anything else is a paragraph.
// My call (LW, ARK may overrule): the title is drawn as an h2 and the sections as h3, because the page already has its own h1.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { esc } from "../../build/md.mjs";

export const LEGAL_DATE_TOKEN = "[the date it goes live]";
export const LEGAL_DATE = "3 January 2027"; // Deploy 23's day (ARK, Wed 30 Dec 2026 22:15): the same day as the app's legal_dates.json

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "legal");
export const readLegalSource = (name) => fs.readFileSync(path.join(DIR, name), "utf8");

function pieces(line) {
  return line.split("**").map((text, i) => (text === "" ? "" : i % 2 === 1 ? `<strong>${esc(text)}</strong>` : esc(text))).join("");
}
const words = (line) => pieces(line.split(LEGAL_DATE_TOKEN).join(LEGAL_DATE));
const cells = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isTableLine = (line) => line.trimStart().startsWith("|");
const isDivider = (line) => /^\|?[\s|:-]+\|?$/.test(line.trim()) && line.includes("-");

/** The text as HTML. `id` goes on the title, so a link can open the page at the full text. */
export function legalHtml(source, id) {
  const lines = source.split("\n");
  const out = [];
  let heading = "";
  let at = 0;
  while (at < lines.length) {
    const line = lines[at];
    if (line.trim() === "") {
      at += 1;
    } else if (line.startsWith("### ")) {
      heading = line.slice(4).split("**").join("");
      out.push(`<h3>${words(line.slice(4))}</h3>`);
      at += 1;
    } else if (line.startsWith("## ")) {
      heading = line.slice(3).split("**").join("");
      out.push(`<h2 id="${id}">${words(line.slice(3))}</h2>`);
      at += 1;
    } else if (line.startsWith("- ")) {
      const items = [];
      while (at < lines.length && lines[at].startsWith("- ")) { items.push(`<li>${words(lines[at].slice(2))}</li>`); at += 1; }
      out.push(`<ul>${items.join("")}</ul>`);
    } else if (isTableLine(line)) {
      const rows = [];
      while (at < lines.length && isTableLine(lines[at])) { rows.push(lines[at]); at += 1; }
      const body = rows.filter((r) => !isDivider(r));
      const head = cells(body[0]).map((c) => `<th scope="col">${words(c)}</th>`).join("");
      const trs = body.slice(1).map((r) => `<tr>${cells(r).map((c, i) => (i === 0 ? `<th scope="row">${words(c)}</th>` : `<td>${words(c)}</td>`)).join("")}</tr>`).join("");
      out.push(`<div class="table-wrap" role="region" aria-label="${esc(heading)}" tabindex="0"><table><thead><tr>${head}</tr></thead><tbody>${trs}</tbody></table></div>`);
    } else {
      out.push(`<p>${words(line)}</p>`);
      at += 1;
    }
  }
  return out.join("\n      ");
}
