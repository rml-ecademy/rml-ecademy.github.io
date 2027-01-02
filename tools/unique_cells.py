#!/usr/bin/env python3
"""Every chart gets its own cell number. The worldwide packs were numbered pack by pack, so the same number came back for other places.
A number that is already used for another place is replaced by the next free one (same letters, same purpose). "f" keeps the name of the cell file.
Run before tools/long_voyage.py and tools/wo_catalogue.py. Running it again changes nothing."""
import json, gzip, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
P = json.load(open(f"{A}/ecdis_packs.json")); path = lambda i: f"{A}/enc/{i}/base.gz"; load = lambda i: json.loads(gzip.open(path(i)).read())
order = ["ph"] + [p["id"] for p in P if not p.get("gen") and p["id"] not in ("lv1", "ph")]
lvsrc = list(dict.fromkeys(c["src"] for c in load("lv1")["cells"])) if os.path.exists(path("lv1")) else []
order += [i for i in lvsrc if i not in order]; order += [p["id"] for p in P if p["id"] not in order and p["id"] != "lv1"]
B = {i: b for i in order if os.path.exists(path(i)) for b in [load(i)] if b.get("enc")}; allid = {e[0] for b in B.values() for e in b["enc"]}; own, n, packs = {}, 0, 0   # the PH numbers are only in the ECDIS and are unique
box = lambda e: (e[1], *[round(v, 1) for v in e[3]])
for i, b in B.items():
    ren = {}
    for e in b["enc"]:
        k = box(e)
        if own.setdefault(e[0], k) != k:
            a, m = e[0][:3], 1
            while f"{a}{m:05d}" in allid: m += 1
            new = f"{a}{m:05d}"; allid.add(new); own[new] = k; ren[e[0]] = new; e[0] = new
    if ren:
        for c in b["cells"]:
            if c["id"] in ren: c.setdefault("f", c["id"]); c["id"] = ren[c["id"]]
        open(path(i), "wb").write(gzip.compress(json.dumps(b, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0)); n += len(ren); packs += 1
print(n, "cells got their own number in", packs, "packs")
