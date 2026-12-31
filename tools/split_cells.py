#!/usr/bin/env python3
"""ECADEMY ECDIS: cut every chart pack into small files, so the ECDIS loads only the charts that are on the screen.
assets/enc/<pack>/base.gz   the list of cells (no geometry), names, areas, update list, region outline
assets/enc/<pack>/<cell>.gz 4 bytes length + json {land, cont, lcont} + depths (uint16, differences)
usage: split_cells.py <assets dir with ecdis_<pack>_chart.gz / _depth.gz>"""
import sys, json, gzip, os, shutil, struct
A = sys.argv[1]; OUT = os.path.join(A, "enc"); shutil.rmtree(OUT, ignore_errors=True); tot = n = 0
for p in ["ph"] + [q["id"] for q in json.load(open(A + "/ecdis_packs.json"))]:
    t = "" if p == "ph" else p + "_"; d = json.load(gzip.open(f"{A}/ecdis_{t}chart.gz")); raw = gzip.open(f"{A}/ecdis_{t}depth.gz").read(); os.makedirs(f"{OUT}/{p}")
    assert len({c["id"] for c in d["cells"]}) == len(d["cells"]), p
    for c, o in zip(d["cells"], d["offs"]):
        g = json.dumps({k: c.pop(k, {} if k != "land" else []) for k in ("land", "cont", "lcont")}, separators=(",", ":")).encode(); g += b" " * (-len(g) % 4); m = c["nx"] * c["ny"] * 2; assert len(raw) >= o + m
        b = gzip.compress(struct.pack("<I", len(g)) + g + raw[o:o + m], 9, mtime=0); open(f"{OUT}/{p}/{c['id']}.gz", "wb").write(b); tot += len(b); n += 1
    d.pop("offs"); b = gzip.compress(json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0); open(f"{OUT}/{p}/base.gz", "wb").write(b); tot += len(b)
print(n, "cells", tot // 10**6, "MB")
