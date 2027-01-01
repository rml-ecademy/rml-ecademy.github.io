#!/usr/bin/env python3
"""The chart list of WORLD OCEAN: every cell of every pack with its limits. Writes assets/wo_catalogue.gz.
Row: [number, purpose 1-5, title, west, south, east, north, 1 if it is not on board at the start]. Run after tools/long_voyage.py"""
import json, gzip, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
P = json.load(open(f"{A}/ecdis_packs.json")); gen = {p["id"]: p.get("gen") for p in P}
base = lambda i: json.loads(gzip.open(f"{A}/enc/{i}/base.gz").read())
out, seen, boxes = [], set(), []
def add(e, na=0):
    b = [round(v, 3) for v in e[3]]; k = (e[1], *[round(v, 1) for v in b])
    if k in seen: return
    seen.add(k); out.append([e[0], e[1], e[2].replace(" (voyage)", ""), *b] + ([1] if na else []))
lv = base("lv1"); na = {c["id"] for c in lv["cells"] if c.get("na")}
for e in lv["enc"]: add(e, e[0] in na)
for i in ["ph"] + [p["id"] for p in P if not p.get("gen") and p["id"] not in ("lv1", "pe", "ph")] + [p["id"] for p in P if p.get("gen")]:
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
