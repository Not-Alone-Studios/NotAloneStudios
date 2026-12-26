// MLP/ARK-2145: the files the site serves carry no comments. Our sources keep their notes (task numbers, who asked for what); anyone can
// open the built scripts, styles and pages, so the build takes the notes out of what it writes. Node only, no packages.
// Only comments go: strings, templates, regular expressions, JSON blocks and every other character stay as they are written.
// A comment that starts with "/*!" (a licence) is kept.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

// after one of these words a "/" starts a regular expression, not a division
const BEFORE_REGEX = /(?:^|[^\w$.])(?:return|typeof|case|in|of|delete|void|throw|new|else|do|instanceof|yield|await)$/;

/** The text without its comments. `js` also knows //, templates and regular expressions; CSS has only block comments and strings. */
function strip(src, js) {
  let out = "", i = 0;
  const braces = []; // the open "{" inside a template's ${ }: true for the one that closes back into the template
  const drop = (end) => {
    const note = src.slice(i, end), lineStart = out.lastIndexOf("\n") + 1;
    const alone = !out.slice(lineStart).trim(); // nothing but spaces before it on its line
    const after = /^[ \t]*(\r?\n|$)/.exec(src.slice(end));
    i = end;
    if (alone && after) { out = out.slice(0, lineStart); i += after[0].length; } // a line of its own goes whole
    else if (after) out = out.replace(/[ \t]+$/, ""); // at the end of a line
    else out += note.includes("\n") ? "\n" : " "; // between two words: never join them
  };
  const quoted = (q) => { // a string, or (js) the text of a template up to its end or its next ${
    for (i++; i < src.length; i++) {
      if (src[i] === "\\") i++;
      else if (src[i] === q) { i++; return; }
      else if (q === "`" && src.startsWith("${", i)) { i += 2; braces.push(true); return; }
    }
  };
  const regex = () => {
    for (let set = false, j = i + 1; j < src.length && src[j] !== "\n"; j++) {
      if (src[j] === "\\") j++;
      else if (src[j] === "[") set = true;
      else if (src[j] === "]") set = false;
      else if (src[j] === "/" && !set) return j + 1;
    }
    throw new Error(`strip-notes: a regular expression without an end: ${src.slice(i, i + 60)}`);
  };
  while (i < src.length) {
    const c = src[i], from = i;
    if (src.startsWith("/*", i)) {
      const end = src.indexOf("*/", i + 2);
      if (end < 0) throw new Error(`strip-notes: a comment without an end: ${src.slice(i, i + 60)}`);
      if (src[i + 2] === "!") { out += src.slice(i, end + 2); i = end + 2; } else drop(end + 2);
      continue;
    }
    if (js && src.startsWith("//", i)) { const end = src.indexOf("\n", i); drop(end < 0 ? src.length : src[end - 1] === "\r" ? end - 1 : end); continue; }
    if (c === '"' || c === "'" || (js && c === "`")) quoted(c);
    else if (js && c === "/") {
      const before = out.trimEnd();
      if (!before || /[(,=:[!&|?{};+\-*%~^<>]$/.test(before) || BEFORE_REGEX.test(before)) i = regex(); else i++;
    } else if (js && c === "{") { braces.push(false); i++; }
    else if (js && c === "}") { if (braces.pop()) quoted("`"); else i++; }
    else i++;
    out += src.slice(from, i);
  }
  return out;
}

export const stripCss = (src) => strip(src, false);
export function stripJs(src, name = "script") {
  const out = strip(src, true);
  new vm.Script(out, { filename: name }); // reads it, never runs it: a script that no longer parses stops the build
  return out;
}

/** A page or an SVG: its <!-- comments -->, and the comments of its own scripts and styles. JSON blocks are left alone. */
export function stripHtml(src, name = "page") {
  return src.replace(/(<(script|style)\b([^>]*)>)([\s\S]*?)(<\/\2>)|^[ \t]*<!--[\s\S]*?-->[ \t]*\r?\n|<!--[\s\S]*?-->/gim, (all, open, tag, attrs, body, close) => {
    if (!tag) return "";
    if (tag.toLowerCase() === "style") return open + stripCss(body) + close;
    const type = /\btype="([^"]*)"/.exec(attrs);
    return !body.trim() || (type && !/javascript|module/.test(type[1])) ? all : open + stripJs(body, name) + close;
  });
}

// What must never be served, whatever the lines above did: a task number or the name of a chat.
const OURS = /\b(?:MLP\/|ARK-\d|SRK-\d|WL-\d)|main chat/i;

/** Every script, style, page and SVG of a built site, in place. Stops the build if a note of ours is left. */
export function stripNotes(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    const kind = { ".js": stripJs, ".css": stripCss, ".html": stripHtml, ".svg": stripHtml }[path.extname(e.name)];
    if (!e.isFile() || !kind) continue;
    const file = path.join(e.parentPath ?? e.path, e.name), src = fs.readFileSync(file, "utf8"), out = kind(src, file);
    const left = OURS.exec(out);
    if (left) throw new Error(`strip-notes: "${left[0]}" is still in ${file}`);
    if (out !== src) fs.writeFileSync(file, out);
  }
}
