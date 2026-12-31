// maulya.in, Tools: one estimate as a PDF (Shrinivas, Thu 31 Dec 2026, 16:49: "after i have calcualted i shoudlbe able to download the data of
// what i just prepared ... summary reports which will look just like they see here in the site"). It is made in the visitor's own browser:
// nothing typed is sent anywhere, so the page's promise stands. The sums are tools-core.js's own lines; this file only draws them.
// The page loads this file and tools-summary-font.js when a value is first worked out. The checks run the same file under Node.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./tools-core.js"), require("./tools-summary-font.js"));
  else root.MaulyaSummary = factory(root.MaulyaTools, root.MaulyaSummaryFont);
})(typeof self !== "undefined" ? self : this, function (T, F) {
  "use strict";

  // --- a small PDF writer: pages, text in the site's typeface, boxes, rules, the logo, links ---
  var W = 595.28, H = 841.89; // A4, in points
  var FACES = {};
  ["regular", "bold"].forEach(function (k) {
    var map = {}, i;
    for (i = 0; i < F[k].chars.length; i++) map[F[k].chars.charAt(i)] = F[k].glyphs[i];
    FACES[k] = { f: F[k], map: map };
  });
  function n(v) { return String(Math.round(v * 100) / 100); }
  function ink(hex) {
    return [1, 3, 5].map(function (i) { return String(Math.round(parseInt(hex.substr(i, 2), 16) / 255 * 1000) / 1000); }).join(" ");
  }
  function hex4(v) { return ("000" + v.toString(16).toUpperCase()).slice(-4); }
  function utf16(s) { var o = "FEFF", i; for (i = 0; i < s.length; i++) o += hex4(s.charCodeAt(i)); return "<" + o + ">"; }
  function clean(s) {
    s = String(s == null ? "" : s).replace(/[\u00A0\u2000-\u200A\u202F]/g, " ").replace(/[\u0000-\u001F\u200B-\u200D\uFEFF]/g, "");
    return s.normalize ? s.normalize("NFC") : s;
  }

  function Doc(title, date) {
    this.title = title; this.date = date; this.pages = []; this.pics = []; this.used = { regular: {}, bold: {} };
  }
  Doc.prototype.page = function () { this.p = { ops: [], links: [] }; this.pages.push(this.p); };
  Doc.prototype.covers = function (s, bold) {
    var m = FACES[bold ? "bold" : "regular"].map, i;
    for (i = 0; i < s.length; i++) if (m[s.charAt(i)] === undefined) return false;
    return true;
  };
  Doc.prototype.glyphs = function (s, bold, tab) {
    var face = FACES[bold ? "bold" : "regular"], seen = this.used[bold ? "bold" : "regular"], out = [], i, c, g;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i); g = tab && c >= "0" && c <= "9" ? face.f.tab[+c] : face.map[c];
      if (g === undefined) { c = "?"; g = face.map[c]; }
      seen[g] = c.charCodeAt(0); out.push(g);
    }
    return out;
  };
  Doc.prototype.width = function (s, size, bold, tab) {
    s = clean(s);
    if (!this.covers(s, bold)) { var pic = this.picture(s, size, bold, "#1c2521", "#ffffff"); if (pic) return pic.pw; }
    var w = F[bold ? "bold" : "regular"].widths;
    return this.glyphs(s, bold, tab).reduce(function (a, g) { return a + w[g]; }, 0) * size / 1000;
  };
  // Words the typeface has no letters for (a floor named in Kannada or Hindi, say) are drawn by the browser and placed as a picture.
  Doc.prototype.picture = function (s, size, bold, color, back) {
    if (typeof document === "undefined") return null;
    var key = [s, size, bold, color, back].join("|"), i;
    for (i = 0; i < this.pics.length; i++) if (this.pics[i].key === key) return this.pics[i];
    var k = 4, c = document.createElement("canvas"), g = c.getContext("2d");
    var font = (bold ? "700 " : "400 ") + size * k + 'px "Atkinson Hyperlegible Next", "Nirmala UI", "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, sans-serif';
    if (!g) return null;
    g.font = font;
    var pw = Math.ceil(g.measureText(s).width) + k, ph = Math.ceil(size * k * 1.7);
    c.width = pw; c.height = ph; g = c.getContext("2d");
    g.fillStyle = back; g.fillRect(0, 0, pw, ph); g.fillStyle = color; g.font = font; g.textBaseline = "alphabetic"; g.fillText(s, 0, size * k * 1.2);
    var pic = { key: key, w: pw, h: ph, pw: pw / k, ph: ph / k, up: size * 1.2, data: atob(c.toDataURL("image/jpeg", 0.92).split(",")[1]) };
    this.pics.push(pic); pic.i = this.pics.length;
    return pic;
  };
  // y is measured down from the top of the page, to the line the letters stand on
  Doc.prototype.text = function (s, x, y, size, o) {
    o = o || {}; s = clean(s);
    var w = this.width(s, size, o.bold, o.tab), at = o.align === "right" ? x - w : x;
    if (!this.covers(s, o.bold)) {
      var pic = this.picture(s, size, o.bold, o.color || "#1c2521", o.back || "#ffffff");
      if (pic) { this.p.ops.push("q " + n(pic.pw) + " 0 0 " + n(pic.ph) + " " + n(at) + " " + n(H - y - (pic.ph - pic.up)) + " cm /P" + pic.i + " Do Q"); return w; }
    }
    this.p.ops.push("BT " + ink(o.color || "#1c2521") + " rg /" + (o.bold ? "B" : "R") + " " + n(size) + " Tf " + n(at) + " " + n(H - y) + " Td <" + this.glyphs(s, o.bold, o.tab).map(hex4).join("") + "> Tj ET");
    return w;
  };
  Doc.prototype.wrap = function (s, max, size, bold) {
    var self = this, lines = [], line = "";
    clean(s).split(/\s+/).forEach(function (word) {
      while (self.width(word, size, bold) > max && word.length > 1) { // one word longer than the line: cut it
        var k = word.length - 1;
        while (k > 1 && self.width(word.slice(0, k), size, bold) > max) k--;
        if (line) { lines.push(line); line = ""; }
        lines.push(word.slice(0, k)); word = word.slice(k);
      }
      var t = line ? line + " " + word : word;
      if (self.width(t, size, bold) <= max) line = t; else { lines.push(line); line = word; }
    });
    if (line) lines.push(line);
    return lines;
  };
  Doc.prototype.box = function (x, y, w, h, r, fill, edge) {
    var c = r * 0.5523, b = H - y - h, t = H - y, e = x + w;
    var path = n(x + r) + " " + n(b) + " m " + n(e - r) + " " + n(b) + " l " + [e - r + c, b, e, b + r - c, e, b + r].map(n).join(" ") + " c " +
      n(e) + " " + n(t - r) + " l " + [e, t - r + c, e - r + c, t, e - r, t].map(n).join(" ") + " c " +
      n(x + r) + " " + n(t) + " l " + [x + r - c, t, x, t - r + c, x, t - r].map(n).join(" ") + " c " +
      n(x) + " " + n(b + r) + " l " + [x, b + r - c, x + r - c, b, x + r, b].map(n).join(" ") + " c h";
    this.p.ops.push("q " + (fill ? ink(fill) + " rg " : "") + (edge ? ink(edge) + " RG 0.75 w " : "") + path + (fill && edge ? " B" : fill ? " f" : " S") + " Q");
  };
  Doc.prototype.rule = function (x, y, w, color, thick) {
    this.p.ops.push("q " + ink(color) + " RG " + n(thick || 0.6) + " w " + n(x) + " " + n(H - y) + " m " + n(x + w) + " " + n(H - y) + " l S Q");
  };
  // y is the logo's own top
  Doc.prototype.logo = function (x, y, h) { var k = h / F.logo.h; this.p.ops.push("q " + [k, 0, 0, -k, x, H - y].map(function (v) { return String(Math.round(v * 100000) / 100000); }).join(" ") + " cm /L Do Q"); };
  Doc.prototype.link = function (x, y, w, h, url) { this.p.links.push({ r: [x, H - y - h, x + w, H - y], url: url }); };
  // The QR code on the last page (Shrinivas, Thu 31 Dec 2026, 19:45: "a qr code which can take them to our maulya.in marketing page as well").
  // It says https://maulya.in/ and nothing else: 25 rows of 25 squares, each row a number (version 2, level Q; segno 1.6). The checks read it back.
  var CODE = "1fd5f7f 104ef41 175465d 175885d 1748f5d 1056f41 1fd557f 001c300 0af53ed 08bb1c1 045f053 0515580 1dc93cb 043396d 12d6075 0c1a612 19d91fc 0011b19 1fdbf5b 105091f 174e5fb 175883c 1748d35 10555c8 1fc6763".split(" ");
  Doc.prototype.code = function (x, topY, size, color) {
    var m = size / 25, ops = [];
    CODE.forEach(function (row, r) {
      var bits = ("000000000000" + parseInt(row, 16).toString(2)).slice(-25), c = 0, e;
      while (c < 25) {
        if (bits.charAt(c) === "0") { c++; continue; }
        for (e = c; e < 25 && bits.charAt(e) === "1"; e++);
        ops.push([x + c * m, H - topY - (r + 1) * m, (e - c) * m, m].map(n).join(" ") + " re"); c = e;
      }
    });
    this.p.ops.push(ink(color) + " rg " + ops.join(" ") + " f");
  };

  Doc.prototype.bytes = function () {
    var self = this, objs = [], out = "%PDF-1.5\n%\u00E2\u00E3\u00CF\u00D3\n", at = [];
    function add(body) { objs.push(body); return objs.length; }
    function stream(dict, data) { return "<< " + dict + " /Length " + data.length + " >>\nstream\n" + data + "\nendstream"; }
    var catalog = add(""), tree = add("");
    var fonts = {};
    ["regular", "bold"].forEach(function (k) {
      var f = F[k], name = "MAULYA+" + f.name, used = Object.keys(self.used[k]);
      var file = add(stream("/Length1 " + f.size + " /Filter /FlateDecode", atob(f.ttf)));
      var desc = add("<< /Type /FontDescriptor /FontName /" + name + " /Flags 4 /FontBBox [" + f.box.join(" ") + "] /ItalicAngle 0 /Ascent " + f.ascent + " /Descent " + f.descent + " /CapHeight " + f.cap + " /StemV " + f.stem + " /FontFile2 " + file + " 0 R >>");
      var cid = add("<< /Type /Font /Subtype /CIDFontType2 /BaseFont /" + name + " /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor " + desc + " 0 R /CIDToGIDMap /Identity /DW 500 /W [0 [" + f.widths.join(" ") + "]] >>");
      var rows = used.map(function (g) { return "<" + hex4(+g) + "> <" + hex4(self.used[k][g]) + ">"; }), parts = [];
      while (rows.length) { var some = rows.splice(0, 100); parts.push(some.length + " beginbfchar\n" + some.join("\n") + "\nendbfchar"); }
      var uni = add(stream("", "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n" + parts.join("\n") + "\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend"));
      fonts[k] = add("<< /Type /Font /Subtype /Type0 /BaseFont /" + name + " /Encoding /Identity-H /DescendantFonts [" + cid + " 0 R] /ToUnicode " + uni + " 0 R >>");
    });
    var bars = F.logo.bars.map(function (b) {
      var x = b[0], y = b[1], w = b[2], h = b[3], r = b[4], c = r * 0.5523;
      return [x + r, y].map(n).join(" ") + " m " + [x + w - r, y].map(n).join(" ") + " l " + [x + w - r + c, y, x + w, y + r - c, x + w, y + r].map(n).join(" ") + " c " + [x + w, y + h - r].map(n).join(" ") + " l " + [x + w, y + h - r + c, x + w - r + c, y + h, x + w - r, y + h].map(n).join(" ") + " c " + [x + r, y + h].map(n).join(" ") + " l " + [x + r - c, y + h, x, y + h - r + c, x, y + h - r].map(n).join(" ") + " c " + [x, y + r].map(n).join(" ") + " l " + [x, y + r - c, x + r - c, y, x + r, y].map(n).join(" ") + " c h";
    }).join(" ");
    var mark = add(stream("/Type /XObject /Subtype /Form /BBox [0 0 " + F.logo.w + " " + F.logo.h + "] /Resources << >>", ink("#094030") + " rg " + F.logo.path + " f " + ink("#da9f34") + " rg " + bars + " f"));
    var pics = this.pics.map(function (p) { return "/P" + p.i + " " + add(stream("/Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode", p.data)) + " 0 R"; });
    var res = "<< /Font << /R " + fonts.regular + " 0 R /B " + fonts.bold + " 0 R >> /XObject << /L " + mark + " 0 R " + pics.join(" ") + " >> >>";
    var kids = this.pages.map(function (p) {
      var body = add(stream("", p.ops.join("\n")));
      var notes = p.links.map(function (l) { return add("<< /Type /Annot /Subtype /Link /Rect [" + l.r.map(n).join(" ") + "] /Border [0 0 0] /A << /S /URI /URI (" + l.url + ") >> >>") + " 0 R"; });
      return add("<< /Type /Page /Parent " + tree + " 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources " + res + " /Contents " + body + " 0 R" + (notes.length ? " /Annots [" + notes.join(" ") + "]" : "") + " >>") + " 0 R";
    });
    objs[catalog - 1] = "<< /Type /Catalog /Pages " + tree + " 0 R /Lang (en-IN) /ViewerPreferences << /DisplayDocTitle true >> >>";
    objs[tree - 1] = "<< /Type /Pages /Count " + kids.length + " /Kids [" + kids.join(" ") + "] >>";
    var d = this.date, two = function (v) { return ("0" + v).slice(-2); };
    var info = add("<< /Title " + utf16(this.title) + " /Creator " + utf16("Maulya, maulya.in/tools") + " /CreationDate (D:" + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds()) + ") >>");
    objs.forEach(function (o, i) { at.push(out.length); out += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    var start = out.length;
    out += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n" + at.map(function (a) { return ("000000000" + a).slice(-10) + " 00000 n \n"; }).join("");
    out += "trailer\n<< /Size " + (objs.length + 1) + " /Root " + catalog + " 0 R /Info " + info + " 0 R >>\nstartxref\n" + start + "\n%%EOF\n";
    var b = new Uint8Array(out.length), i;
    for (i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255;
    return b;
  };

  // --- the summary: the site's own words, boxes and colours, on A4 ---
  var GREEN = "#094030", TEXT = "#1c2521", MUTED = "#55615b", LINE = "#dbe2de", ON = "#f3f0e7", ONQ = "#c5d3cb";
  var M = 42, CW = W - 2 * M, PAD = 12, GAP = 9, BOTTOM = H - 58, CODES = 38, IN = M + PAD, IW = CW - 2 * PAD, RIGHT = M + CW - PAD;
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function day(d) { return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); }

  // A box with a heading and rows. It goes on over the page when its rows do not fit, with the heading's column titles again.
  // `whole`: a box that is easier to read in one piece begins on a new page when it does not fit on this one. `room`: what must stay free under it
  // (the QR code's room on the last page), so the code never stands on a page alone.
  function card(doc, title, note, head, rows, whole, room) {
    var i = 0, first = true, all = rows.reduce(function (a, r) { return a + r.h; }, 2 * PAD + 17 + (head ? head.h : 0));
    if (whole && doc.y + all - 4 > BOTTOM - (room || 0) && doc.y !== doc.top) next(doc);
    while (first || i < rows.length) {
      var top = doc.y, used = PAD + (first ? 21 : 0) + (head ? head.h : 0), j = i, y;
      while (j < rows.length && top + used + rows[j].h + PAD - 4 <= BOTTOM) { used += rows[j].h; j++; }
      if (j === i || (first && j < rows.length && j - i < 3)) { next(doc); if (top === doc.top) j = i + 1; else continue; }
      var h = used + PAD - 4;
      doc.box(M, top, CW, h, 4.5, "#ffffff", LINE);
      y = top + PAD;
      if (first) {
        doc.text(title, IN, y + 10, 12.5, { bold: true });
        if (note) doc.text(note, RIGHT, y + 10, 10, { color: MUTED, align: "right" });
        y += 21;
      }
      if (head) { head.draw(y); y += head.h; }
      for (; i < j; i++) { rows[i].draw(y, i === j - 1); y += rows[i].h; }
      doc.y = top + h + GAP; first = false;
      if (i < rows.length) next(doc);
    }
  }
  function next(doc) { doc.page(); doc.logo(M, 42, 16); doc.text(doc.heading, RIGHT + PAD, 55, 10, { color: MUTED, align: "right" }); doc.rule(M, 68, CW, LINE); doc.y = doc.top = 84; }

  function summary(s, o) {
    o = o || {};
    var today = o.today || new Date(), v = T.estimate(s, today.getFullYear()), name = clean(o.name).trim().replace(/\s+/g, " ");
    var doc = new Doc((name ? name + ", " : "") + "property value estimate", today);
    doc.heading = name && doc.width(name, 10) < 300 ? name : "Property value estimate";
    doc.page();
    doc.logo(M, 30, 26); doc.text(day(today), M + CW, 50, 11, { color: MUTED, align: "right" });
    doc.rule(M, 66, CW, LINE);
    var y = 93;
    if (name) {
      doc.wrap(name, CW, 21, true).slice(0, 3).forEach(function (l, i) { if (i) y += 25; doc.text(l, M, y, 21, { bold: true, color: GREEN }); });
      doc.text("Property value estimate", M, y += 18, 11.5, { color: MUTED });
    } else doc.text("Property value estimate", M, y, 21, { bold: true, color: GREEN });

    // the green box
    var top = y + 13, words = doc.wrap(v.wordsText, IW - 6, 10.5), bh = 80 + words.length * 14 + (v.aboutText ? 6 : -12);
    doc.box(M, top, CW, bh, 4.5, GREEN);
    doc.text("Value of the property", IN + 2, top + 21, 10.5, { color: ONQ });
    doc.text(v.totalText, IN + 2, top + 50, 30, { bold: true, color: ON, tab: true });
    y = top + 50;
    if (v.aboutText) doc.text(v.aboutText, IN + 2, y += 20, 12.5, { color: ON });
    words.forEach(function (l, i) { doc.text(l, IN + 2, y + 18 + i * 14, 10.5, { color: ONQ }); });
    doc.top = -1; doc.y = top + bh + GAP;

    // the land
    if (T.num(s.land.v) || T.num(s.rate.v)) {
      card(doc, "Land", "", null, [{ h: v.landPartner ? 40 : 26, draw: function (y) {
        [["Land area", (v.landMain || "0") + " " + v.unitLabel, v.landPartner ? v.landPartner + " " + v.partnerLabel : ""],
          ["Adopted market rate", "\u20B9" + (v.landRate || "0") + " per " + v.unitLabel, ""]].forEach(function (c, i) {
          var x = IN + i * IW * 0.37;
          doc.text(c[0], x, y + 10, 9.5, { color: MUTED }); doc.text(c[1], x, y + 25, 11.5); if (c[2]) doc.text(c[2], x, y + 39, 9.5, { color: MUTED });
        });
        doc.text("Land value", RIGHT, y + 10, 9.5, { color: MUTED, align: "right" });
        doc.text(v.landValueText, RIGHT, y + 25, 11.5, { bold: true, color: GREEN, align: "right", tab: true });
      } }]);
    }

    // the building, floor by floor
    var built = v.floors.filter(function (f, i) { return T.num(s.floors[i].area.v) || T.num(s.floors[i].rate.v); });
    var E = [IN + IW * 0.47, IN + IW * 0.62, IN + IW * 0.80, RIGHT];
    if (built.length) {
      var yr = T.ageOf(s.year, today.getFullYear()), note = yr.yr ? "Built in " + yr.yr + (yr.age ? ", " + yr.age + (yr.age === 1 ? " year old" : " years old") : "") : "";
      var bu = T.U[v.bUnit].label, bp = T.U[v.bPartner].label;
      var head = { h: 19, draw: function (y) {
        doc.text("Floor", IN, y + 9, 9.5, { color: MUTED });
        ["Area (" + bu + ")", "Area (" + bp + ")", "Rate per " + bu, "Cost"].forEach(function (t, i) { doc.text(t, E[i], y + 9, 9.5, { color: MUTED, align: "right" }); });
        doc.rule(IN, y + 15, IW, "#6f7d76");
      } };
      var rows = built.map(function (f) {
        var lines = doc.wrap(f.name, IW * 0.31, 11);
        return { h: 6 + 14 * lines.length, draw: function (y, last) {
          lines.forEach(function (l, i) { doc.text(l, IN, y + 13 + i * 14, 11); });
          [f.areaMain, f.areaPartner, f.rate ? "\u20B9" + f.rate : "", f.costText].forEach(function (t, i) { if (t) doc.text(t, E[i], y + 13, 11, { align: "right", tab: true, color: i === 1 ? MUTED : TEXT }); });
          doc.rule(IN, y + 5 + 14 * lines.length, IW, LINE);
        } };
      });
      rows.push({ h: 21, draw: function (y) {
        doc.text("Total before depreciation", IN, y + 14, 11, { bold: true });
        doc.text(T.fmt(v.bArea, 2), E[0], y + 14, 11, { bold: true, align: "right", tab: true });
        doc.text(T.fmt(v.bArea * T.U[v.bUnit].m2 / T.U[v.bPartner].m2, 2), E[1], y + 14, 11, { color: MUTED, align: "right", tab: true });
        doc.text(v.bCostText, E[3], y + 14, 11, { bold: true, color: GREEN, align: "right", tab: true });
      } });
      card(doc, "Building", note, head, rows, rows.length < 8);
    }

    // the amenities
    var extra = v.amenities.map(function (a, i) { return { name: clean(a.name).trim() || "Amenity " + (i + 1), worth: T.num(a.value) }; }).filter(function (a) { return a.worth; });
    if (extra.length) {
      var list = extra.map(function (a) {
        var lines = doc.wrap(a.name, IW * 0.7, 11);
        return { h: 6 + 14 * lines.length, draw: function (y, last) {
          lines.forEach(function (l, i) { doc.text(l, IN, y + 11 + i * 14, 11); });
          doc.text(T.money(a.worth), RIGHT, y + 11, 11, { align: "right", tab: true, bold: extra.length === 1, color: extra.length === 1 ? GREEN : TEXT });
          if (extra.length > 1) doc.rule(IN, y + 3 + 14 * lines.length, IW, LINE);
        } };
      });
      if (extra.length > 1) list.push({ h: 19, draw: function (y) {
        doc.text("All amenities", IN, y + 12, 11, { bold: true }); doc.text(v.amenText, RIGHT, y + 12, 11, { bold: true, color: GREEN, align: "right", tab: true });
      } });
      card(doc, "Amenities", "", null, list, list.length < 12);
    }

    // how it was worked out: the page's own seven lines
    var how = v.shownLines.map(function (r, i) {
      var start = IW * 0.37, lines = doc.wrap(r.how, IW - start - doc.width(r.amount, 11, true, true) - 8, 9.5), end = i === v.shownLines.length - 1;
      return { h: 6.5 + 12.5 * lines.length, draw: function (y) {
        doc.text(r.label, IN, y + 12, 11, { bold: end });
        lines.forEach(function (l, k) { doc.text(l, IN + start, y + 12 + k * 12.5, 9.5, { color: MUTED }); });
        doc.text(r.amount, RIGHT, y + 12, 11, { bold: true, align: "right", tab: true, color: end ? GREEN : TEXT });
        doc.rule(IN, y + 5 + 12.5 * lines.length, IW, LINE);
      } };
    });
    how.push({ h: 20, draw: function (y) { doc.text("This is an estimate, not a valuation report.", IN, y + 15, 10.5, { bold: true, color: TEXT }); } });
    card(doc, "How it was worked out", "", null, how, true, CODES);

    // the foot of every page, and on the last one the way to maulya.in: its QR code, the same words beside it, both links
    doc.pages.forEach(function (p, i) {
      var last = i === doc.pages.length - 1, side = 0, y = H - 31;
      doc.p = p; doc.rule(M, last ? H - 88 : H - 46, CW, LINE);
      if (last) {
        side = 64; doc.code(M, H - 79, 52.5, GREEN); doc.link(M - 2, H - 81, 57, 57, "https://maulya.in/");
        doc.text("Every file, report and payment of your firm in one place.", M + side, H - 69, 11.5, { bold: true, color: GREEN });
        var w = doc.text("Point your phone\u2019s camera at the code, or open ", M + side, H - 51.5, 10);
        doc.link(M + side + w, H - 62, doc.text("maulya.in", M + side + w, H - 51.5, 10, { bold: true, color: GREEN }), 15, "https://maulya.in/");
        y = H - 34;
      }
      var a = doc.text("Made free at ", M + side, y, 9.5, { color: MUTED }), b = doc.text("maulya.in/tools", M + side + a, y, 9.5, { bold: true, color: GREEN });
      doc.link(M + side + a, y - 11, b, 15, "https://maulya.in/tools/");
      doc.text(". Maulya is office software for property valuers in India.", M + side + a + b, y, 9.5, { color: MUTED });
      doc.text("Page " + (i + 1) + " of " + doc.pages.length, M + CW, y, 9.5, { color: MUTED, align: "right" });
    });
    return doc;
  }

  // The file's name: plain letters only, so every phone and computer keeps it as it is.
  function fileName(name, d) {
    var t = clean(name).replace(/[^A-Za-z0-9 ._-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    return "Maulya estimate " + (t ? t + " " : "") + d.getDate() + " " + MONTHS[d.getMonth()].slice(0, 3) + " " + d.getFullYear() + ".pdf";
  }

  return { make: function (s, o) { var d = summary(s, o); return { bytes: d.bytes(), pages: d.pages.length }; }, fileName: fileName };
});
