"""real_trim.py <pack ...>: leave out marks far inland (canals, lakes) and small beacons outside the approach charts"""
import sys, json, gzip, os
import numpy as np
from scipy import ndimage
import smooth_depth as SD
A = os.path.join(SD.HERE, "..", "assets")
for p in sys.argv[1:]:
    d = json.loads(gzip.open(f"{A}/ecdis_{p}_chart.gz").read()); raw = gzip.open(f"{A}/ecdis_{p}_depth.gz").read(); f = f"{A}/ecdis_real_{p}.gz"; R = json.loads(gzip.open(f).read()); G = []
    for c, o in sorted(zip(d["cells"], d["offs"]), key=lambda q: -q[0]["band"]):
        q = SD.decode(raw[o:o + c["nx"] * c["ny"] * 2], c["nx"] * c["ny"]).reshape(c["ny"], c["nx"]); G.append((c, ndimage.distance_transform_edt(q == SD.LAND_Q) * c["res"]))
    def keep(o):
        if o["c"] in ("LIGHTS", "PILBOP") and o.get("major", 1): return True
        x, y = (o["lon"] - d["lon0"]) * 60 * d["C"], (o["lat"] - d["lat0"]) * 60
        for c, D in G:
            b = c["box"]
            if b[0] <= x <= b[2] and b[1] <= y <= b[3]:
                if c["band"] < 4 and (o.get("bn") or o["c"] == "BOYISD") and p == "nweu": return False
                return D[min(c["ny"] - 1, int(round((y - c["y0"]) / c["res"]))), min(c["nx"] - 1, int(round((x - c["x0"]) / c["res"])))] < max(.15, 1.5 * c["res"])
        return False
    n = len(R["obj"]); R["obj"] = [o for o in R["obj"] if keep(o)]; open(f, "wb").write(gzip.compress(json.dumps(R, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0)); print(p, n, "->", len(R["obj"]), os.path.getsize(f) // 1024, "KB")
