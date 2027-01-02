#!/usr/bin/env python3
"""The chart list of WORLD OCEAN: every cell of every pack with its limits. Writes assets/wo_catalogue.gz.
Row: [number, purpose 1-5, title, west, south, east, north, 1 if it is not on board at the start]. Run after tools/long_voyage.py"""
import json, gzip, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
P = json.load(open(f"{A}/ecdis_packs.json")); gen = {p["id"]: p.get("gen") for p in P}
base = lambda i: json.loads(gzip.open(f"{A}/enc/{i}/base.gz").read())
out, seen, boxes = [], set(), []
def add(e, na=0):
    b = [round(v, 3) for v in e[3]]; k = e[0]
    if k in seen: return
    seen.add(k); out.append([e[0], e[1], e[2].replace(" (voyage)", ""), *b] + ([1] if na else []))
PH = [  # the 16 cells of the Philippine chart folio (the list is in the ECDIS)
    ["PH100001", 1, "Philippines and approaches", [106.5, 3.5, 132.5, 22]],
    ["PH200001", 2, "Luzon and Visayas", [116.8, 9.0, 126.8, 21.2]],
    ["PH200002", 2, "Mindanao and Sulu Sea", [116.8, 4.5, 126.8, 9.0]],
    ["PH300001", 3, "Manila Bay to Verde Island Passage", [119.8, 13.2, 121.6, 15.0]],
    ["PH300002", 3, "Tablas Strait and Romblon", [121.3, 12.3, 122.4, 13.6]],
    ["PH300003", 3, "Sibuyan Sea", [122.0, 11.6, 123.5, 12.9]],
    ["PH300004", 3, "Visayan Sea and Jintotolo Channel", [122.6, 10.9, 124.1, 12.1]],
    ["PH300005", 3, "Camotes Sea and Cebu north", [123.6, 9.9, 124.8, 11.6]],
    ["PH400001", 4, "Manila Bay approaches", [120.45, 14.2, 121.05, 14.75]],
    ["PH400002", 4, "Verde Island Passage", [120.45, 13.3, 121.35, 13.95]],
    ["PH400003", 4, "Batangas Bay", [120.85, 13.6, 121.15, 13.85]],
    ["PH400004", 4, "Cebu approaches", [123.75, 10.0, 124.4, 10.8]],
    ["PH400005", 4, "Cebu Strait and Bohol Strait", [123.4, 9.5, 124.2, 10.25]],
    ["PH500001", 5, "Manila South Harbour", [120.9, 14.54, 121.0, 14.65]],
    ["PH500002", 5, "Cebu Harbour and Mactan Channel", [123.84, 10.12, 124.14, 10.40]],
    ["PH500003", 5, "Batangas Port", [121.0, 13.72, 121.08, 13.79]],
]
lv = base("lv1"); na = {c["id"] for c in lv["cells"] if c.get("na")}
for e in lv["enc"]: add(e, e[0] in na)
for e in PH: add(e)
for i in [p["id"] for p in P if not p.get("gen") and p["id"] not in ("lv1", "pe", "ph")] + [p["id"] for p in P if p.get("gen")]:
    f = f"{A}/enc/{i}/base.gz"
    if not os.path.exists(f): continue
    b = base(i); E = b.get("enc") or []
    for e in E:
        if e[1] == 1 and gen.get(i): continue
        if gen.get(i) and any(q[0] <= e[3][0] + .05 and q[1] <= e[3][1] + .05 and q[2] >= e[3][2] - .05 and q[3] >= e[3][3] - .05 for q in boxes): continue
        add(e)
    if not gen.get(i) and "lon1" in b: boxes.append([b["lon0"], b["lat0"], b["lon1"], b["lat1"]])
n = open(f"{A}/wo_catalogue.gz", "wb").write(gzip.compress(json.dumps(out, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0))
print(len(out), "charts", n // 1024, "KB", {b: sum(c[1] == b for c in out) for b in range(1, 6)}, "not on board", sum(len(c) > 7 for c in out))
