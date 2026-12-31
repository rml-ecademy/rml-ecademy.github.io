#!/usr/bin/env python3
"""ECADEMY ECDIS: real coastline (OpenStreetMap, ODbL) in the Approach and Harbour cells of a chart pack.
Depths stay SIMULATED; only the shore is real. usage: coast_apply.py <cache> <orig assets dir> <pack ...>"""
import sys, json, gzip, os, math, glob
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely.geometry import LineString, Polygon, Point, box, MultiPolygon
from shapely.ops import unary_union, polygonize
from shapely.strtree import STRtree
import smooth_depth as SD
from skimage import measure
CA, SRC = sys.argv[1:3]; A = os.path.join(SD.HERE, "..", "assets")
def polys(g): return [p for p in (g.geoms if hasattr(g, "geoms") else [g]) if p.geom_type == "Polygon" and p.area > 0]
def landpoly(ways, water, B, old):
    """ways: coastline (land on the left) in NM; returns the land polygon of box B"""
    ls = [LineString(w) for w in ways if len(w) > 1]; ls = [l for l in ls if l.intersects(B)]
    if not ls: g = None
    else:
        clip = [q for l in ls for q in [l.intersection(B)] if not q.is_empty]; faces = list(polygonize(unary_union(clip + [B.exterior])))
        T = STRtree(faces); v = np.zeros(len(faces))
        for l in ls:
            c = list(l.coords)
            for a, b in zip(c[:-1], c[1:]):
                L = math.hypot(b[0] - a[0], b[1] - a[1]); mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
                if L < 1e-6 or not (B.bounds[0] < mx < B.bounds[2] and B.bounds[1] < my < B.bounds[3]): continue
                e = min(2e-4, L / 4); nx, ny = -(b[1] - a[1]) / L * e, (b[0] - a[0]) / L * e
                for s in (1, -1):
                    for i in T.query(Point(mx + s * nx, my + s * ny), predicate="within"): v[i] += s * L
        g = unary_union([f for f, q in zip(faces, v) if q > 0 or (q == 0 and old(f.representative_point()))])
    if g is None: return None
    w = [p for p in water if p.intersects(B)]
    return g.difference(unary_union(w)).buffer(0) if w else g
def rings(g, tol):
    out = []
    def go(p, dep=0):
        hs = [h for h in p.interiors if Polygon(h).area > tol * tol * 12]
        if not hs or dep > 60: out.append(p); return
        x = Polygon(max(hs, key=lambda h: Polygon(h).area)).representative_point().x; b = p.bounds
        for a in (box(b[0] - 1, b[1] - 1, x, b[3] + 1), box(x, b[1] - 1, b[2] + 1, b[3] + 1)):
            for q in polys(p.intersection(a)): go(q, dep + 1)
    for p in polys(g):
        if p.area < tol * tol * 2: continue
        for q in polys(p.simplify(tol).buffer(0)): go(q)
    return [[round(v, 4) for pt in list(p.exterior.coords)[:-1] for v in pt] for p in out if p.area > tol * tol]
for pid in sys.argv[3:]:
    d = json.loads(gzip.open(f"{SRC}/ecdis_{pid}_chart.gz").read()); raw = gzip.open(f"{SRC}/ecdis_{pid}_depth.gz").read(); C, L0, B0 = d["C"], d["lon0"], d["lat0"]
    xy = lambda g: ((g["lon"] - L0) * 60 * C, (g["lat"] - B0) * 60)
    W, WA, seen = [], [], set(); date = ""
    for f in glob.glob(f"{CA}/coast_{pid}_*.json.gz"):
        js = json.load(gzip.open(f)); date = js["osm3s"]["timestamp_osm_base"][:10]
        for e in js["elements"]:
            k = (e["type"], e["id"])
            if k in seen: continue
            seen.add(k)
            if e["type"] == "way":
                p = [xy(q) for q in e["geometry"] if q]
                if e["tags"].get("natural") == "coastline": W.append(p)
                elif len(p) > 3 and p[0] == p[-1]: WA.append(Polygon(p).buffer(0))
            else:
                r = {"outer": [], "inner": []}
                for m in e["members"]:
                    g = [xy(q) for q in m.get("geometry", []) if q]
                    if m["type"] == "way" and len(g) > 1: r["inner" if m["role"] == "inner" else "outer"].append(LineString(g))
                if r["outer"]:
                    o = unary_union(list(polygonize(unary_union(r["outer"])))); i = unary_union(list(polygonize(unary_union(r["inner"])))) if r["inner"] else None
                    WA.append(o.difference(i).buffer(0) if i is not None else o)
    WA = [q for q in WA if q.area > 2e-4]; WT = STRtree(W2) if (W2 := [LineString(w) for w in W if len(w) > 1]) else None; AT = STRtree(WA) if WA else None
    blobs, n = [], 0; cov = unary_union([box(*c["box"]) for c in d["cells"] if c["band"] == 4]).buffer(.05); hasx = os.path.exists(f"{CA}/coast_{pid}_x.json.gz")
    for c, off in zip(d["cells"], d["offs"]):
        nx, ny, res = c["nx"], c["ny"], c["res"]; blob = raw[off:off + nx * ny * 2]
        if c["band"] < 4 or WT is None: blobs.append(blob); continue
        q = SD.decode(blob, nx * ny).reshape(ny, nx); Lo = q == SD.LAND_Q; D0 = q / 10. - 10; bx = c["box"]; B = box(*bx)
        if not hasx and not cov.contains(B): print("NOT COVERED", c["name"]); blobs.append(blob); continue
        ways = [list(W2[i].coords) for i in WT.query(B)]
        if not ways: blobs.append(blob); continue
        o = lambda p: bool(Lo[min(ny - 1, max(0, int(round((p.y - c["y0"]) / res)))), min(nx - 1, max(0, int(round((p.x - c["x0"]) / res))))])
        g = landpoly(ways, [WA[i] for i in AT.query(B)] if AT else [], B, o)
        if g is None: blobs.append(blob); continue
        K = 4; im = Image.new("L", (nx * K, ny * K), 0); dr = ImageDraw.Draw(im); T = lambda R: [((x - c["x0"]) / res * K + K / 2, (y - c["y0"]) / res * K + K / 2) for x, y in R.coords]
        for p in polys(g):
            dr.polygon(T(p.exterior), fill=1)
            for h in p.interiors: dr.polygon(T(h), fill=0)
        Ln = np.asarray(im).reshape(ny, K, nx, K).mean((1, 3)) > .5
        dt = lambda m: ndimage.distance_transform_edt(~m) * res if m.any() else np.full(m.shape, 99.)
        d1, d0 = dt(Ln), dt(Lo); X, Y = np.meshgrid(np.arange(nx) * res + bx[0], np.arange(ny) * res + bx[1]); wob = 1 + .12 * np.sin(X * 2.3 + 1.7 * np.sin(Y * 1.9)) * np.cos(Y * 2.7)
        inner = np.minimum(17 * wob, 1.2 + 85 * d1); opened = Lo | (d0 < np.minimum(d1, .6)); fix = np.minimum(np.where(Lo, 99, np.maximum(D0, np.where(d0 < 1.5, .75 * inner, -9))), 1.2 + 85 * d1)
        D = np.where(opened, np.maximum(inner, np.where(Lo, 0, D0)), fix); w = (~Ln).astype(float); s = max(1., .06 / res); sm = ndimage.gaussian_filter(np.where(Ln, 0, D), s) / np.maximum(ndimage.gaussian_filter(w, s), 1e-6)
        near = np.clip((1.2 - np.minimum(d0, d1)) / .6, 0, 1); D = np.where(Ln, 0, D * (1 - near) + np.minimum(sm, 1.2 + 85 * d1) * near); D = np.where(~Ln, np.maximum(D, .6), D)
        blobs.append(SD.encode(D, Ln)); tol = res * .3; c["land"] = rings(g, tol); cont = {}
        dd = np.where(Ln, -5., D)
        for L in SD.BAND_LEVELS[c["band"]]:
            if L == 0: continue
            ls = []
            for k in measure.find_contours(dd, L):
                if len(k) < 5: continue
                p = LineString([(c["x0"] + a[1] * res, c["y0"] + a[0] * res) for a in k]).simplify(res * .5); ls.append([round(v, 3) for t in p.coords for v in t])
            if ls: cont[str(L)] = ls
        c["cont"] = cont; di = dt(~Ln); el = np.where(Ln, 90 * np.power(np.maximum(di, 0), .85) * wob * 1.05, -1); lc = {}
        for L in (100, 300, 500, 1000):
            ls = [[round(v, 3) for t in LineString([(c["x0"] + a[1] * res, c["y0"] + a[0] * res) for a in k]).simplify(res).coords for v in t] for k in measure.find_contours(el, L) if len(k) > 5]
            if ls: lc[str(L)] = ls
        c["lcont"] = lc; c["coast"] = "osm"; n += 1; print(c["id"], c["name"], "rings", len(c["land"]), "pts", sum(len(r) for r in c["land"]) // 2, f"land {Lo.mean():.2f}->{Ln.mean():.2f}", flush=True)
    off = 0; d["offs"] = []
    for b in blobs: d["offs"].append(off); off += len(b)
    d["coast"] = date; d["credit"] = d.get("credit", "") + f" Shoreline of the approach and harbour cells: OpenStreetMap contributors (ODbL), {date}."
    if n:
        a = gzip.compress(json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0); b = gzip.compress(b"".join(blobs), 9, mtime=0)
        open(f"{A}/ecdis_{pid}_chart.gz", "wb").write(a); open(f"{A}/ecdis_{pid}_depth.gz", "wb").write(b); print(pid, "cells", n, "chart KB", len(a) // 1024, "depth KB", len(b) // 1024)
