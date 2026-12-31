# Makes src/assets/tools-summary-font.js: what the downloaded summary draws with. The site's own typeface (Atkinson Hyperlegible Next, OFL 1.1),
# cut to the characters a summary needs (English and Latin-1 letters, the rupee sign, x, minus, dashes, quotes), regular and bold, and the
# Maulya name as shapes. Run by hand only when the typeface or the logo changes:
#   python3 make_summary_font.py <AtkinsonHyperlegibleNext[wght].ttf> <maulya-lockup-no-tagline.svg> <out.js>
import base64, io, json, re, sys, zlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
from fontTools.svgLib.path import parse_path
from fontTools.pens.recordingPen import RecordingPen

src, logo, out = sys.argv[1:4]
CHARS = "".join(chr(c) for c in list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) if c != 0xAD) + "\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20B9\u2212"

def face(weight, name):
    f = instantiateVariableFont(TTFont(src), {"wght": weight}, inplace=False)
    cmap = f.getBestCmap()
    tnum = {}
    for rec in f["GSUB"].table.FeatureList.FeatureRecord:
        if rec.FeatureTag == "tnum":
            for li in rec.Feature.LookupListIndex:
                for st in f["GSUB"].table.LookupList.Lookup[li].SubTable:
                    st = getattr(st, "ExtSubTable", st)
                    tnum.update(getattr(st, "mapping", {}))
    chars = [c for c in CHARS if ord(c) in cmap]
    missing = [c for c in CHARS if ord(c) not in cmap]
    glyphs = [cmap[ord(c)] for c in chars]
    tab = {c: tnum.get(cmap[ord(c)], cmap[ord(c)]) for c in "0123456789"}
    opt = subset.Options(); opt.hinting = False; opt.layout_features = []; opt.notdef_outline = True; opt.name_IDs = [1, 2, 6]; opt.glyph_names = False
    opt.drop_tables += ["GSUB", "GPOS", "GDEF", "DSIG", "STAT", "gasp", "meta", "MVAR", "HVAR", "avar"]
    s = subset.Subsetter(opt); s.populate(glyphs=glyphs + list(tab.values())); s.subset(f)
    order = {g: i for i, g in enumerate(f.getGlyphOrder())}
    hmtx = f["hmtx"]; upem = f["head"].unitsPerEm
    assert upem == 1000
    buf = io.BytesIO(); f.save(buf); raw = buf.getvalue()
    os2, hhea, head = f["OS/2"], f["hhea"], f["head"]
    print(name, "glyphs", len(order), "bytes", len(raw), "not in the font:", missing)
    return {
        "name": name, "size": len(raw), "ttf": base64.b64encode(zlib.compress(raw, 9)).decode(),
        "chars": "".join(chars), "glyphs": [order[g] for g in glyphs], "tab": [order[tab[c]] for c in "0123456789"],
        "widths": [hmtx[g][0] for g in f.getGlyphOrder()],
        "ascent": hhea.ascent, "descent": hhea.descent, "cap": getattr(os2, "sCapHeight", 0) or 660,
        "box": [head.xMin, head.yMin, head.xMax, head.yMax], "stem": 80 if weight < 600 else 130,
    }

def shapes(svg):
    s = open(svg, encoding="utf-8").read()
    vb = [float(x) for x in re.search(r'viewBox="([^"]+)"', s)[1].split()]
    n = lambda v: ("%.1f" % v).rstrip("0").rstrip(".") if "." in "%.1f" % v else "%.1f" % v
    ops = []
    for d in re.findall(r'<path[^>]*? d="([^"]+)"', s):
        pen = RecordingPen(); parse_path(d, pen)
        at = (0, 0)
        for op, a in pen.value:
            if op == "moveTo": ops.append(f"{n(a[0][0])} {n(a[0][1])} m"); at = a[0]
            elif op == "lineTo": ops.append(f"{n(a[0][0])} {n(a[0][1])} l"); at = a[0]
            elif op == "curveTo": ops.append(" ".join(n(v) for p in a for v in p) + " c"); at = a[-1]
            elif op == "qCurveTo":
                (x0, y0), (x1, y1), (x2, y2) = at, a[0], a[1]
                c1 = (x0 + 2 / 3 * (x1 - x0), y0 + 2 / 3 * (y1 - y0)); c2 = (x2 + 2 / 3 * (x1 - x2), y2 + 2 / 3 * (y1 - y2))
                ops.append(" ".join(n(v) for p in (c1, c2, (x2, y2)) for v in p) + " c"); at = a[1]
            elif op in ("closePath", "endPath"): ops.append("h")
    bars = [[float(re.search(k + r'="([\d.]+)"', r)[1]) for k in (" x", " y", "width", "height", "rx")] for r in re.findall(r"<rect[^>]+>", s)]
    return {"w": vb[2], "h": vb[3], "path": " ".join(ops), "bars": bars}

data = {"regular": face(400, "AtkinsonHyperlegibleNext-Regular"), "bold": face(700, "AtkinsonHyperlegibleNext-Bold"), "logo": shapes(logo)}
js = ("// maulya.in, Tools: what the downloaded summary is drawn with (made by build/tools/make_summary_font.py, not by hand).\n"
      "// The typeface is Atkinson Hyperlegible Next, Copyright 2020-2024 The Atkinson Hyperlegible Next Project Authors, SIL Open Font License 1.1\n"
      "// (assets/fonts/OFL-atkinson-hyperlegible-next.txt), cut to the characters a summary needs. The logo is maulya-lockup-no-tagline.svg.\n"
      "(function (root, data) { if (typeof module === \"object\" && module.exports) module.exports = data; else root.MaulyaSummaryFont = data; })(typeof self !== \"undefined\" ? self : this, "
      + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ");\n")
open(out, "w", encoding="utf-8").write(js)
print("wrote", out, len(js.encode()), "bytes")
