#!/usr/bin/env python3
"""ECADEMY ECDIS: coastal, approach and harbour cells for the whole world.
A) coastal cells (76 NM tiles) on every coast that had none; and a better shoreline in every overview, general and coastal cell: GSHHG full resolution (NOAA / Univ. of Hawaii)
B) approach + harbour cells for more ports (positions: NGA World Port Index, Pub. 150), and the present OSM shoreline, rivers and docks in every port cell that did not have it
Depths: SRTM30_PLUS through real_depth.py.
usage: world_cells.py coast|ports <in dir> <out dir> <pack ...>     (work files in /tmp/li)"""
import sys, json, gzip, os, math, glob, pickle
mode, SRC, OUT = sys.argv[1:4]; PK = sys.argv[4:]; LI = "/tmp/li"
sys.argv = ["x", LI + "/srtm30p.npy", SRC]
import numpy as np, shapely
from PIL import Image, ImageDraw
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union, polygonize
from shapely.strtree import STRtree
import smooth_depth as SD, real_depth as RD
sys.argv = ["x", LI, SRC]; import coast_apply as CO
GEO = [a for t, a in pickle.load(open(LI + "/gm/gshhs.pkl", "rb")) if t in (1, 5)]; GB = np.array([(*r.min(0), *r.max(0)) for r in GEO])
WP = [(p["longitude"], p["latitude"], (p.get("wpi_port_name") or p.get("point_of_interest") or "").title(), {"Major":0, "Minor":1, "Small":2}.get(p.get("port_size"), 3)) for p in json.load(open(LI + "/wpi.json"))["ports"] if p.get("latitude") is not None]
NP = json.load(open(LI + "/newports.json")); CC = json.load(open(LI + "/coastcells.json"))
def geoland(d, bx):
    """land of the box from GSHHG, in chart miles"""
    C, L0, B0 = d["C"], d["lon0"], d["lat0"]; m = 1.; a = (L0 + (bx[0] - m) / 60 / C, B0 + (bx[1] - m) / 60, L0 + (bx[2] + m) / 60 / C, B0 + (bx[3] + m) / 60); out = []
    for i in np.nonzero((GB[:, 0] < a[2]) & (GB[:, 2] > a[0]) & (GB[:, 1] < a[3]) & (GB[:, 3] > a[1]))[0]:
        r = GEO[i]; q = np.c_[(r[:, 0] - L0) * 60 * C, (r[:, 1] - B0) * 60]
        g = shapely.clip_by_rect(Polygon(q), bx[0] - m, bx[1] - m, bx[2] + m, bx[3] + m)
        if not g.is_valid: g = g.buffer(0)
        out += CO.polys(g)
    return unary_union(out).intersection(box(*bx)) if out else Polygon()
def mask(g, c, K=4):
    nx, ny, res = c["nx"], c["ny"], c["res"]; im = Image.new("L", (nx * K, ny * K), 0); dr = ImageDraw.Draw(im); T = lambda R: [((x - c["x0"]) / res * K + K / 2, (y - c["y0"]) / res * K + K / 2) for x, y in R.coords]
    for p in CO.polys(g):
        dr.polygon(T(p.exterior), fill=1)
        for h in p.interiors: dr.polygon(T(h), fill=0)
    return np.asarray(im).reshape(ny, K, nx, K).mean((1, 3)) > .5
def cell(cid, band, name, bx, res):
    bx = [round(float(v), 3) for v in bx]; return dict(id=cid, band=band, name=name, box=bx, res=res, nx=int(math.ceil((bx[2] - bx[0]) / res)) + 1, ny=int(math.ceil((bx[3] - bx[1]) / res)) + 1, x0=bx[0], y0=bx[1], land=[], cont={}, lcont={})
def depths(pid, d, cells):   # cells: [(cell, land mask)] -> blobs with the real depths
    raw = b"".join(SD.encode(np.where(L, 0, 9.), L) for _, L in cells); off = np.cumsum([0] + [c["nx"] * c["ny"] * 2 for c, _ in cells])[:-1]
    return RD.cells(pid, dict(C=d["C"], lon0=d["lon0"], lat0=d["lat0"], cells=[c for c, _ in cells], offs=[int(v) for v in off]), raw)[0] if cells else []
def near_name(lo, la, r, d):
    s = [(k * 14 + math.hypot((x - lo) * math.cos(math.radians(la)), y - la) * 60, n) for x, y, n, k in WP if n and abs(y - la) * 60 < r and abs(x - lo) * math.cos(math.radians(la)) * 60 < r]; return min(s)[1] if s else ""
ll = lambda d, x, y: (d["lon0"] + x / 60 / d["C"], d["lat0"] + y / 60)
def geotxt(lo, la): return f"{abs(la):.0f}°{'N' if la >= 0 else 'S'} {abs(lo):03.0f}°{'E' if lo >= 0 else 'W'}"
def nid(d, b):
    m = max([int(c["id"][3:]) for c in d["cells"] if c["band"] == b and c["id"][3:].isdigit()] or [0]) + 1; return d["cells"][0]["id"][:2] + f"{b}{m:05d}"
def enc(d, c):
    a, b = ll(d, *c["box"][:2]), ll(d, *c["box"][2:]); h = sum(map(ord, c["id"])); u = 3 + h % 9; d["enc"].append([c["id"], c["band"], c["name"], [round(a[0], 3), round(a[1], 3), round(b[0], 3), round(b[1], 3)], 2 + h % 4, u, u, f"2026-{6 + h % 4:02d}-{1 + h % 28:02d}", "2027-06-30"])
def save(pid, d, blobs):
    off = 0; d["offs"] = []
    for b in blobs: d["offs"].append(off); off += len(b)
    a = gzip.compress(json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0); b = gzip.compress(b"".join(blobs), 9, mtime=0)
    open(f"{OUT}/ecdis_{pid}_chart.gz", "wb").write(a); open(f"{OUT}/ecdis_{pid}_depth.gz", "wb").write(b); return len(a) // 1024, len(b) // 1024
def osm(pid, d):
    xy = lambda g: ((g["lon"] - d["lon0"]) * 60 * d["C"], (g["lat"] - d["lat0"]) * 60); W, WA, seen, date = [], [], set(), ""
    for f in glob.glob(f"{LI}/c2/{pid}_*.json.gz"):
        js = json.load(gzip.open(f)); date = js["osm3s"]["timestamp_osm_base"][:10]
        for e in js["elements"]:
            k = (e["type"], e["id"]); t = e.get("tags", {})
            if e["type"] == "node" or k in seen or t.get("natural") not in ("coastline", "water"): continue
            seen.add(k)
            if e["type"] == "way":
                p = [xy(q) for q in e["geometry"] if q]
                if t["natural"] == "coastline": W.append(LineString(p)) if len(p) > 1 else None
                elif len(p) > 3 and p[0] == p[-1]: WA.append(Polygon(p).buffer(0))
            else:
                r = {"outer": [], "inner": []}
                for m in e["members"]:
                    g = [xy(q) for q in m.get("geometry", []) if q]
                    if m["type"] == "way" and len(g) > 1: r["inner" if m["role"] == "inner" else "outer"].append(LineString(g))
                if r["outer"]:
                    o = unary_union(list(polygonize(unary_union(r["outer"])))); i = unary_union(list(polygonize(unary_union(r["inner"])))) if r["inner"] else None; WA.append(o.difference(i).buffer(0) if i is not None else o)
    return W, [q for q in WA if not q.is_empty and q.area > 2e-4], date
if __name__ == "__main__":
  os.makedirs(OUT, exist_ok=True)
  for pid in PK:
    d = json.load(gzip.open(f"{SRC}/ecdis_{pid}_chart.gz")); raw = gzip.open(f"{SRC}/ecdis_{pid}_depth.gz").read(); old = []; blobs = [raw[o:o + c["nx"] * c["ny"] * 2] for c, o in zip(d["cells"], d["offs"])]; new = []
    if mode == "coast":
        used = {}; W1 = geoland(d, (0, 0, d["WX"], d["WY"])); d["general"] = CO.rings(W1.simplify(.4).buffer(0), 1.); T1 = CO.polys(W1); S1 = STRtree(T1) if T1 else None
        def geoc(bx):
            B = box(*bx); return unary_union([T1[i].intersection(B) for i in S1.query(B)]) if T1 else Polygon()
        for i, c in enumerate(d["cells"]):   # cells that are there already: overview, general and coastal get the better shoreline
            if c["band"] > 3: continue
            g = geoc(c["box"]); c["land"] = CO.rings(g, {1:.6, 2:.17, 3:.07}[c["band"]]); c["lcont"] = {}; c["coast"] = "gshhg"; old.append((i, c, mask(g, c, 4 if c["band"] == 3 else 2)))
        for x0, y0, x1, y1, s in CC[pid]:
            bx = (x0, y0, x1, y1); g = geoc(bx)
            if g.is_empty: continue
            lo, la = ll(d, *(np.array(g.representative_point().coords[0]) * .5 + np.array([(x0 + x1) / 2, (y0 + y1) / 2]) * .5)); n = near_name(lo, la, 45, d); t = f"{n} coast" if n else f"Coast {geotxt(lo, la)}"; used[t] = used.get(t, 0) + 1
            c = cell(nid(d, 3), 3, t if used[t] == 1 else f"{t} {used[t]}", bx, .3); L = mask(g, c)
            if L.all() or not L.any() and g.area < .05: continue
            c["land"] = CO.rings(g, .07); c["coast"] = "gshhg"; d["cells"].append(c); enc(d, c); new.append((c, L))
        R = depths(pid, d, [(c, L) for _, c, L in old] + new)
        for (i, _, _), b in zip(old, R): blobs[i] = b
        blobs += R[len(old):]; d["credit"] = d.get("credit", "").replace("Coastline: OpenStreetMap contributors (ODbL) via geo-maps;", "Coastline: GSHHG (Wessel and Smith, NOAA / University of Hawaii);"); print(pid, "coastal +", len(new), "KB", save(pid, d, blobs), flush=True); continue
    W, WA, date = osm(pid, d); WT = STRtree(W) if W else None; AT = STRtree(WA) if WA else None; todo = []; drop = []
    def land(bx, geo):
        B = box(*bx); ws = [list(W[i].coords) for i in WT.query(B)] if WT else []; wt = [q for i in AT.query(B) for q in CO.polys(shapely.clip_by_rect(WA[i], *B.bounds).buffer(0))] if AT else []
        g = CO.landpoly(ws, wt, B, lambda p: geo.contains(p)) if ws else None
        if g is not None and geo.area > .85 * B.area and g.area < .3 * B.area: g = None   # a cut-off piece of coastline in a river: keep the land, take only the river out
        if g is None: g = geo.difference(unary_union(wt)).buffer(0) if wt else geo
        return g
    for i, c in enumerate(d["cells"]):   # present shoreline in the port cells that had the old one
        if c["band"] < 4 or c.get("coast") == "osm": continue
        g = land(c["box"], geoland(d, c["box"])); c["land"] = CO.rings(g, c["res"] * .3); c["lcont"] = {}; c["coast"] = "osm"; todo.append((i, c, mask(g, c)))
    n4 = n5 = 0
    for p in (q for q in NP if q["pack"] == pid and not q["name"].startswith("Goatc") and not (q["name"] == "Pointe-Noire" and pid == "safr")):
        x, y = (p["lon"] - d["lon0"]) * 60 * d["C"], (p["lat"] - d["lat0"]) * 60; clip = lambda r, a=None: (max(0, (a or (x, y))[0] - r), max(0, (a or (x, y))[1] - r), min(d["WX"], (a or (x, y))[0] + r), min(d["WY"], (a or (x, y))[1] + r)); bx = clip(11); g = land(bx, geoland(d, bx)); sea = box(*bx).difference(g)
        # centre of the harbour chart: where the shore and the water are, near the position in the World Port Index (given to the minute)
        best = None
        for r in (0, 1, 2, 3.5, 5):
            for k in range(1 if r == 0 else 8):
                a = (x + r * math.cos(k * .785), y + r * math.sin(k * .785)); h = box(*clip(3.5, a)); f = sea.intersection(h).area / h.area; s = min(f, .5) * 2 - r * .13
                if f > .02 and (best is None or s > best[0]): best = (s, a, f)
        if best is None or best[2] < .03: drop.append(p["name"]); continue
        a = best[1]; hb = clip(3.5, a); new4 = not any(c["band"] == 4 and c["box"][0] + 2.5 <= a[0] <= c["box"][2] - 2.5 and c["box"][1] + 2.5 <= a[1] <= c["box"][3] - 2.5 for c in d["cells"])
        if new4: c = cell(nid(d, 4), 4, f"{p['name']} approaches", bx, .075); c["land"] = CO.rings(g, .075 * .3); c["coast"] = "osm"; d["cells"].append(c); blobs.append(b""); enc(d, c); todo.append((len(blobs) - 1, c, mask(g, c))); n4 += 1
        g5 = land(hb, geoland(d, hb)); c = cell(nid(d, 5), 5, f"{p['name']} harbour", hb, .02); c["land"] = CO.rings(g5, .006); c["coast"] = "osm"; d["cells"].append(c); blobs.append(b""); enc(d, c); todo.append((len(blobs) - 1, c, mask(g5, c))); n5 += 1
        if not any(abs(q["lat"] - p["lat"]) < .07 and abs(q["lon"] - p["lon"]) < .1 for q in d["feat"]["names"]): d["feat"]["names"].append(dict(lon=p["lon"], lat=p["lat"], t=p["name"].upper(), s=11, land=True, rot=0))
    for (i, c, L), b in zip(todo, depths(pid, d, [(c, L) for _, c, L in todo])): blobs[i] = b
    if date: d["coast"] = date
    if "World Port Index" not in d["credit"]: d["credit"] += " Positions of the added ports: NGA World Port Index (Pub. 150)."
    print(pid, "approach +", n4, "harbour +", n5, "shore renewed", len(todo) - n4 - n5, "KB", save(pid, d, blobs), "dropped", drop, flush=True)
