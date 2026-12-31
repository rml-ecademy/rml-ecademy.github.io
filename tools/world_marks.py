#!/usr/bin/env python3
"""ECADEMY ECDIS: real aids to navigation for the port boxes fetched for world_cells.py (OpenStreetMap / OpenSeaMap, ODbL) and, in the far-ocean packs, the NGA List of Lights.
usage: world_marks.py <charts dir> <out dir> <pack ...>"""
import sys, json, gzip, os, glob, math
CH, OUT = sys.argv[1:3]; PK = sys.argv[3:]; LI = "/tmp/li"
import numpy as np
from scipy import ndimage
import osm_seamarks as S, smooth_depth as SD
src = open(os.path.join(S.HERE, "real_all.py")).read(); ns = {"re":__import__("re"), "json":json, "LJ":LI + "/lights.json"}; exec(src[src.index("def dms"):src.index("NG = nga()")], ns); NG = ns["nga"]()
A = os.path.join(S.HERE, "..", "assets")
for p in PK:
    d = json.load(gzip.open(f"{CH}/ecdis_{p}_chart.gz")); raw = gzip.open(f"{CH}/ecdis_{p}_depth.gz").read(); bb = (d["lon0"], d["lat0"], d["lon1"], d["lat1"]); f0 = f"{A}/ecdis_real_{p}.gz"; reg = os.path.exists(f0) and not p.startswith(("gn", "gs"))
    els, date = {}, ""
    for f in glob.glob(f"{LI}/c2/{p}_*.json.gz"):
        js = json.load(gzip.open(f)); date = js["osm3s"]["timestamp_osm_base"]
        for e in js["elements"]:
            if "seamark:type" in e.get("tags", {}): els[(e["type"], e["id"])] = e
    R = S.convert(dict(elements=list(els.values())), "B" if d["iala"] == "B" else "A", bb)
    for k in ("obj", "areas", "lines"):
        for o in R[k]: o.pop("osm", None)
    n = 0
    if not reg:
        lit = [(o["lon"], o["lat"]) for o in R["obj"] if o.get("chr")]
        for g in NG:
            lo, la = g["lo"], g["la"]
            if not (bb[0] <= lo <= bb[2] and bb[1] <= la <= bb[3]): continue
            cl = math.cos(math.radians(la))
            if any(math.hypot((a - lo) * cl, b - la) * 60 < .12 for a, b in lit): continue
            chs = " ".join(q for q in (g["body"], "".join(g["cols"]), g["per"] + "s" if g["per"] else "", (g["ht"] + "m") if g["ht"] else "", f"{g['rg']}M" if g["rg"] else "") if q); mj = g["rg"] >= 15
            o = dict(c="LIGHTS", lon=round(lo, 5), lat=round(la, 5), name=g["nm"], chr=chs, col=(g["cols"] or ["W"])[0], major=mj, att={"LITCHR": chs, "SORIND": f"NGA List of Lights, {g['vol'].title()}, No. {g['ref']}"}, why=("Major light: identify it by its character and check it against the List of Lights." if mj else "Light from the List of Lights: count the flashes and time the period."), src="nga")
            if g["st"]: o["att"]["INFORM"] = g["st"][:90]
            if not mj: o["scamin"] = 700000 if g["rg"] >= 8 else 160000
            R["obj"].append(o); n += 1
    G = []
    for c, o in sorted(zip(d["cells"], d["offs"]), key=lambda q: -q[0]["band"]):
        q = SD.decode(raw[o:o + c["nx"] * c["ny"] * 2], c["nx"] * c["ny"]).reshape(c["ny"], c["nx"]); G.append((c, ndimage.distance_transform_edt(q == SD.LAND_Q) * c["res"]))
    def keep(o):   # no marks far inland (canals, lakes)
        if o["c"] in ("LIGHTS", "PILBOP") and o.get("major", 1): return True
        x, y = (o["lon"] - d["lon0"]) * 60 * d["C"], (o["lat"] - d["lat0"]) * 60
        for c, D in G:
            b = c["box"]
            if b[0] <= x <= b[2] and b[1] <= y <= b[3]: return D[min(c["ny"] - 1, int(round((y - c["y0"]) / c["res"]))), min(c["nx"] - 1, int(round((x - c["x0"]) / c["res"])))] < max(.15, 1.5 * c["res"])
        return False
    R["obj"] = [o for o in R["obj"] if keep(o)]
    if reg:
        W = json.load(gzip.open(f0)); idx = {k: i for i, k in enumerate(W["why"])}; oid = lambda o: o.get("att", {}).get("SORIND", "").split(", ")[-1]; add = {}
        for k in ("obj", "areas", "lines"):
            have = {oid(o) for o in W[k]}; lits = [(o["lon"], o["lat"]) for o in W[k] if o["c"] == "LIGHTS"] if k == "obj" else []; m = 0
            for o in R[k]:
                if oid(o) in have: continue
                if k == "obj" and o["c"] == "LIGHTS" and any(abs(b - o["lat"]) < .001 and abs(a - o["lon"]) < .0015 for a, b in lits): continue
                o["w"] = idx.setdefault(o.pop("why", ""), len(idx)); W[k].append(o); m += 1
            add[k] = m
        W["why"] = [k for k, _ in sorted(idx.items(), key=lambda q: q[1])]
    else:
        idx = {}
        for k in ("obj", "areas", "lines"):
            for o in R[k]: o["w"] = idx.setdefault(o.pop("why", ""), len(idx))
        W = dict(date=date or "2026-12-31", lights="NGA List of Lights", why=[k for k, _ in sorted(idx.items(), key=lambda q: q[1])], **R); add = {k: len(R[k]) for k in ("obj", "areas", "lines")}
    b = gzip.compress(json.dumps(W, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0); open(f"{OUT}/ecdis_real_{p}.gz", "wb").write(b); print(p, "added", add, "NGA", n, len(b) // 1024, "KB", flush=True)
