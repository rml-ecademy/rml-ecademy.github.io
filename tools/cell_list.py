#!/usr/bin/env python3
"""Every chart cell of the ECDIS in one list, for the status report. Writes assets/ecdis_cells.gz and completes assets/wo_catalogue.gz, so that the two
apps show the same charts. Run after tools/wo_catalogue.py.
ecdis_cells: {p: [[pack id, name]], c: [[number, purpose, title, w, s, e, n, edition, update, latest update, issue date, pack index, 1 if not on board at the start]]}
wo_catalogue row: [number, purpose, title, w, s, e, n, 1 if not on board at the start, 1 if a more detailed chart set covers the same place, latest update]"""
import json, gzip, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
P = json.load(open(f"{A}/ecdis_packs.json"))
load = lambda f: json.loads(gzip.open(f).read())
save = lambda f, d: open(f, "wb").write(gzip.compress(json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0))
na = {c["id"] for c in load(f"{A}/enc/lv1/base.gz")["cells"] if c.get("na")}
packs, rows, seen = [], [], {}
for p in [q for q in P if q["id"] != "lv1"] + [q for q in P if q["id"] == "lv1"]:
    f = f"{A}/enc/{p['id']}/base.gz"
    E = (load(f).get("enc") or []) if os.path.exists(f) else []
    if not E: continue
    packs.append([p["id"], p["name"]])
    for e in E:
        if e[0] in seen:
            if p["id"] != "lv1": raise SystemExit("repeated number " + e[0])
            continue
        r = [e[0], e[1], e[2].replace(" (voyage)", ""), *[round(v, 3) for v in e[3]], *e[4:8], len(packs) - 1] + ([1] if e[0] in na else [])
        seen[e[0]] = r; rows.append(r)
n = save(f"{A}/ecdis_cells.gz", {"p": packs, "c": rows})
W = [r[:7] + [r[7] if len(r) > 7 else 0] for r in load(f"{A}/wo_catalogue.gz") if not (len(r) > 8 and r[8])]
have = {r[0] for r in W}
out = [r + [0, seen[r[0]][9] if r[0] in seen else 0] for r in W]
out += [r[:7] + [0, 1, r[9]] for r in rows if r[0] not in have]
m = save(f"{A}/wo_catalogue.gz", out)
print(len(rows), "cells in", len(packs), "regions", n // 1024, "KB;", len(out), "charts in World Ocean", m // 1024, "KB")
