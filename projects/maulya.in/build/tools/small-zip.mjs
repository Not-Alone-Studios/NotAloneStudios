#!/usr/bin/env node
// MLP/ARK-2193 (Wed 30 Dec 2026): a small upload: only the files of dist/live that differ from the site that is live now.
//
//   MAULYA_BUILD_ID=<the live ?v= stamp> MAULYA_BUILD_YEAR=<the live footer year> node build/build.mjs
//   node build/tools/small-zip.mjs <folder of the live build> <out.zip> <expected files, comma separated>
//
// It refuses (exit 1) when the files that differ are not exactly the expected ones, or when a live file would be missing from the new build:
// an upload adds and replaces, it never deletes. The zip holds the files at its top, so it is extracted into public_html itself.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const NEW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "dist", "live");
const [live, out, expected = ""] = process.argv.slice(2);
if (!live || !out) { console.error("node build/tools/small-zip.mjs <folder of the live build> <out.zip> <expected files>"); process.exit(2); }
const files = (d, at = "") => fs.readdirSync(path.join(d, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(d, path.join(at, e.name)) : [path.join(at, e.name)])).sort();
const was = files(live), now = files(NEW);
const gone = was.filter((f) => !now.includes(f));
const differ = now.filter((f) => !was.includes(f) || !fs.readFileSync(path.join(live, f)).equals(fs.readFileSync(path.join(NEW, f))));
console.log(`Live build: ${was.length} files. New build: ${now.length}. The same to the byte: ${now.length - differ.length}. Different or new: ${differ.length}.`);
for (const f of differ) console.log(`  ${was.includes(f) ? "changed" : "new    "}  ${f}  ${fs.statSync(path.join(NEW, f)).size} bytes`);
const want = expected.split(",").filter(Boolean).sort();
if (gone.length) { console.error("STOPPED: live files missing from the new build: " + gone.join(", ")); process.exit(1); }
if (differ.join() !== want.join()) { console.error("STOPPED: expected exactly " + want.join(", ")); process.exit(1); }
if (fs.existsSync(out)) { console.error("STOPPED: " + out + " is there already"); process.exit(1); }
execFileSync("zip", ["-qX", path.resolve(out), ...differ], { cwd: NEW });
console.log("Zip: " + out);
