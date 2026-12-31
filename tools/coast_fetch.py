"""real coastline (OpenStreetMap, ODbL) for every approach-chart box: coast_fetch.py <cache> <pack ...>"""
import sys, json, gzip, os, time, urllib.parse, urllib.request
import osm_seamarks as S
from shapely.geometry import box
from shapely.ops import unary_union
CA = sys.argv[1]; A = os.path.join(S.HERE, "..", "assets"); URLS = ["https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"]
for p in sys.argv[2:]:
    d = json.loads(gzip.open(os.path.join(A, f"ecdis_{p}_chart.gz")).read()); bx = [c for c in d["cells"] if c["band"] == 4]; cov = unary_union([box(*c["box"]) for c in bx]); ex = [c for c in d["cells"] if c["band"] == 5 and not cov.buffer(.05).contains(box(*c["box"]))]
    jobs = [(str(k), bx[k:k + 6]) for k in range(0, len(bx), 6)] + [("x", ex)] * bool(ex)
    for k, group in jobs:
        fn = os.path.join(CA, f"coast_{p}_{k}.json.gz")
        if os.path.exists(fn): continue
        q = ""
        for c in group:
            b = [d["lon0"] + c["box"][0] / 60 / d["C"], d["lat0"] + c["box"][1] / 60, d["lon0"] + c["box"][2] / 60 / d["C"], d["lat0"] + c["box"][3] / 60]; s = f"({b[1]-.01:.4f},{b[0]-.01:.4f},{b[3]+.01:.4f},{b[2]+.01:.4f});"
            q += f'way["natural"="coastline"]{s}way["natural"="water"]["water"~"^(river|harbour|lagoon|canal|bay|dock|basin|oxbow)$"]{s}rel["natural"="water"]["water"~"^(river|harbour|lagoon|canal|bay|dock|basin)$"]{s}'
        for a in range(200):
            try:
                r = urllib.request.Request(URLS[a % 2], data=urllib.parse.urlencode({"data": f"[out:json][timeout:120];({q});out body geom;"}).encode(), headers={"User-Agent": S.UA})
                b = urllib.request.urlopen(r, timeout=200).read(); js = json.loads(b)
                if "error" in js.get("remark", "").lower(): raise ValueError(js["remark"][:90])
                gzip.open(fn, "wb").write(b); print("ok", p, k, a, len(b) // 1024, "KB", flush=True); break
            except Exception as e:
                if a % 5 == 0: print("..", p, k, a, str(e)[:80], flush=True)
                time.sleep(6)
print("COASTDONE", flush=True)
