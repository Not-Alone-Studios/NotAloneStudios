#!/usr/bin/env python3
"""MLP/ARK-1929: the estimator's cases, run through Maulya's own calc engine (read only), to the rupee.

    python3 -I build/tools/tools-engine.py <path to services/api of an app checkout> [--write] [--sha <the checkout's commit>]

`<path>` is the `services/api` folder of the app repository (for example a `git archive <commit> services/api/app` unpacked
somewhere outside any repository): the script imports `app.services.repogen.calc_engine` from it and calls `compute()`. It never
changes that folder and never touches a database, a server or the network.

Each case in tools-cases.json is typed into the engine the way the report form carries it (the land's area and its unit, the rate
with the unit words typed beside it, one component per floor with its own rate, the age from the year of construction, the
amenities). Without --write it compares what the engine now says with what the file holds and exits 1 on any difference. With
--write it stores the engine's answers (and which checkout) in the file, under each case's "engine".

The engine answers kept per case, each whole rupees: land_value, replacement_value (the building before depreciation),
depreciation_value, net_building_value (after depreciation), amenities_total, and market_value_say_value (the value rounded up to
the next Rs. 500, the one Maulya's report prints), with market_value_words (the engine's words for it). A rate per Hectare is given to the engine as a rate per Sq. M (one Hectare is
10,000 Sq. M): the engine's rate boxes do not read "per hectare".

Known limits of this script (written in the handoff too): the age is worked from the year the page's way (this year less the year,
0 for none or a later one), and cases use years from 1900, where the engine's own age/year reader (age_or_year.py) agrees.
"""
import hashlib, json, os, re, sys

CASES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tools-cases.json")
WORD_AREA = {"sqft": "sqft", "sqm": "sqm", "acre": "acres", "gunta": "guntas", "ha": "hectare"}
WORD_RATE = {"sqft": "sq ft", "sqm": "sq m", "acre": "acre", "gunta": "gunta"}


def clean(text):
    return re.sub(r"[,\s\u20b9]", "", str(text))


def has(text):
    return clean(text) != ""


def age_of(year, this_year):
    t = str(year or "").strip()
    if not re.fullmatch(r"\d{4}", t):
        return 0
    y = int(t)
    return this_year - y if 1900 <= y <= this_year else 0


def form_for(case, this_year):
    land, rate = case["land"], case["rate"]
    fd = {"property_type": "residential", "guideline_rate_per_sqm": 1}
    if has(land["v"]):
        area = {"value": clean(land["v"]), "unit": WORD_AREA[land["u"]]}
        fd["site_extent_considered"] = area
        fd["land_area"] = dict(area)
    if has(rate["v"]):
        if rate["u"] == "ha":
            fd["adopted_market_rate_per_sqm"] = float(clean(rate["v"])) / 10000.0
        else:
            fd["adopted_rate"] = "%s per %s" % (clean(rate["v"]), WORD_RATE[rate["u"]])
    age = age_of(case["year"], this_year)
    comps = []
    for i, f in enumerate(case["floors"]):
        if not (has(f["area"]["v"]) and has(f["rate"]["v"])):
            continue
        c = {"component_name": "Floor %d" % (i + 1), "plinth_area": {"value": clean(f["area"]["v"]), "unit": WORD_AREA[f["area"]["u"]]},
             "age_years": age, "depreciation_factor": 0.6}
        c["replacement_rate_per_sqm" if f["rate"]["u"] == "sqm" else "replacement_rate_per_sqft"] = clean(f["rate"]["v"])
        comps.append(c)
    if comps:
        fd["building_components"] = comps
    fd["amenities"] = [{"label": a["name"], "value": clean(a["value"])} for a in case["amenities"] if has(a["value"])]
    return fd


def run(calc, case, this_year):
    try:
        out = calc.compute(form_for(case, this_year), {"method": "cost_approach"}).computed_values
        keys = ["land_value", "replacement_value", "depreciation_value", "net_building_value", "amenities_total", "market_value_say_value"]
        got = {k: int(out[k]) for k in keys}
        got["market_value_words"] = str(out["market_value_words"])  # the engine's words for the same value (capitals, no hyphens)
        return got
    except Exception as exc:  # the engine refusing is an answer too: kept, never hidden
        return {"refused": "%s: %s" % (type(exc).__name__, str(exc)[:160])}


def main(argv):
    if not argv or argv[0].startswith("-"):
        print(__doc__)
        return 2
    api = os.path.abspath(argv[0])
    write = "--write" in argv
    sha = argv[argv.index("--sha") + 1] if "--sha" in argv else None
    sys.path.insert(0, api)
    from app.services.repogen import calc_engine as calc

    engine_file = os.path.join(api, "app", "services", "repogen", "calc_engine.py")
    digest = hashlib.sha256(open(engine_file, "rb").read()).hexdigest()
    data = json.load(open(CASES, encoding="utf-8"))
    this_year = data["thisYear"]
    bad = 0
    for case in data["estimator"]:
        got = run(calc, case, this_year)
        if write:
            case["engine"] = got
        elif case.get("engine") != got:
            bad += 1
            print("DIFFERENT", case["id"], "file:", case.get("engine"), "engine now:", got)
    if write:
        data["engineSource"] = {"checkout": sha or "not named", "calc_engine_sha256": digest, "this_year": this_year}
        json.dump(data, open(CASES, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        open(CASES, "a").write("\n")
        print("wrote", len(data["estimator"]), "cases; calc_engine.py sha256", digest)
        return 0
    if data.get("engineSource", {}).get("calc_engine_sha256") != digest:
        print("NOTE: calc_engine.py is not the file the answers in tools-cases.json were taken from (%s)" % data.get("engineSource"))
    print("%d cases, %d different from the file" % (len(data["estimator"]), bad))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
