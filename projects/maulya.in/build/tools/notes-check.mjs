// MLP/ARK-2145: node build/tools/notes-check.mjs · no browser, light. build/strip-notes.mjs on the cases that could go wrong: only comments
// may go, never a character of a string, a template, a regular expression, an address or a JSON block.
import { stripJs, stripCss, stripHtml } from "../strip-notes.mjs";

const JS = [
  ["var a = 1; // note\nvar b = 2;\n", "var a = 1;\nvar b = 2;\n"],
  ["// a line\n  // another\nvar a = 1;\n", "var a = 1;\n"],
  ["var u = 'https://maulya.in/'; // x", "var u = 'https://maulya.in/';"],
  ['var s = "/* not a note */ // nor this";', 'var s = "/* not a note */ // nor this";'],
  ["var s = 'it\\'s // fine';", "var s = 'it\\'s // fine';"],
  ["var r = /[/*]\\/\\//g; // x\n", "var r = /[/*]\\/\\//g;\n"],
  ["var r = s.replace(/'/g, '//').split(/\"/);", "var r = s.replace(/'/g, '//').split(/\"/);"],
  ["function f() { return /\\/\\*/.test(x); }", "function f() { return /\\/\\*/.test(x); }"],
  ["var q = a / b / c; // half", "var q = a / b / c;"],
  ["var q = (a + b) / 2, z = arr[0] / 2; /* x */ var y = 1;", "var q = (a + b) / 2, z = arr[0] / 2;   var y = 1;"],
  ["var t = `a // b ${c /* n */ + `d /* e */ ${{ x: 1 }.x}`} // f`; // g", "var t = `a // b ${c   + `d /* e */ ${{ x: 1 }.x}`} // f`;"],
  ["try { x(); } catch (e) { /* quiet */ }", "try { x(); } catch (e) {   }"],
  ["function f() { return/* a\nb */1; }", "function f() { return\n1; }"], // a line break in a note still ends the line, as it did
  ["/*! licence */\nvar a;", "/*! licence */\nvar a;"],
  ["var a = 1; // note\r\nvar b;\r\n", "var a = 1;\r\nvar b;\r\n"],
];
const CSS = [
  ["/* a\n b */\n.x { top: 1px; /* 15 */ left: 0; }\n", ".x { top: 1px;   left: 0; }\n"],
  [".x::before { content: \"/* kept */\"; } /* gone */\n", ".x::before { content: \"/* kept */\"; }\n"],
  [".x { background: url(//a.b/c.png); --v: 0.9375rem; /* 15 */\n}", ".x { background: url(//a.b/c.png); --v: 0.9375rem;\n}"],
];
const HTML = [
  ["<p>a</p>\n<!-- note -->\n<p>b</p>\n", "<p>a</p>\n<p>b</p>\n"],
  ["<p>a<!-- n -->b</p>", "<p>ab</p>"],
  ['<script type="application/json">{"u":"https://x/ /* y */"}</script>', '<script type="application/json">{"u":"https://x/ /* y */"}</script>'],
  ['<script>var a = "<!-- kept -->"; // n\n</script>', '<script>var a = "<!-- kept -->";\n</script>'],
  ["<style>.a{}/* n */\n</style><script src=\"/a.js\" defer></script>", "<style>.a{}\n</style><script src=\"/a.js\" defer></script>"],
];
let bad = 0, n = 0;
for (const [name, f, cases] of [["js", stripJs, JS], ["css", stripCss, CSS], ["html", stripHtml, HTML]]) for (const [src, want] of cases) {
  n++;
  const got = f(src);
  if (got !== want) { bad++; console.log(`FAIL ${name}\n  in   ${JSON.stringify(src)}\n  want ${JSON.stringify(want)}\n  got  ${JSON.stringify(got)}`); }
}
console.log(`${n - bad} ok, ${bad} failed`);
process.exit(bad ? 1 : 0);
