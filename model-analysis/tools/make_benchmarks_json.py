#!/usr/bin/env python3
"""Build model-analysis/data/benchmarks.json for the page. Standard library only.

Inputs : data/frontier_by_quarter.csv  (Benchmark, Quarter, Best to date, Leader)
         data/benchmark-status.json    (status and note per benchmark)
Output : data/benchmarks.json

Run from the portal repo root:  python3 model-analysis/tools/make_benchmarks_json.py
"""
import csv, json, os, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
LEADER = re.compile(r"^(.*) \(([^()]+)\)$")

def main():
    status = json.load(open(os.path.join(DATA, "benchmark-status.json")))["benchmarks"]
    rows = list(csv.DictReader(open(os.path.join(DATA, "frontier_by_quarter.csv"), newline="")))
    quarters = list(dict.fromkeys(r["Quarter"] for r in rows))
    series = {}
    for r in rows:
        if r["Benchmark"] not in status or r["Best to date"] == "":
            continue
        m = LEADER.match(r["Leader"])
        model, lab = (m.group(1), m.group(2)) if m else (r["Leader"], "")
        s = series.setdefault(r["Benchmark"], [])
        s.append({"q": r["Quarter"], "value": float(r["Best to date"]), "model": model, "lab": lab})
    out = []
    for name, pts in series.items():
        records = [p for i, p in enumerate(pts) if i == 0 or p["value"] > pts[i - 1]["value"]]
        out.append({
            "id": re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"),
            "name": name,
            "status": status[name]["status"],
            "note": status[name]["note"],
            "first_quarter": pts[0]["q"],
            "last_record_quarter": records[-1]["q"],
            "best": records[-1],
            "points": pts,
        })
    order = {"active": 0, "saturated": 1, "retired": 2}
    out.sort(key=lambda s: (order[s["status"]], s["first_quarter"]))
    doc = {"generated": datetime.date.today().isoformat(), "quarters": quarters,
           "units": "percent correct; best score released on or before each quarter end", "series": out}
    json.dump(doc, open(os.path.join(DATA, "benchmarks.json"), "w"), indent=1)
    print(f"benchmarks.json: {len(out)} series, {len(quarters)} quarters")

if __name__ == "__main__":
    main()
