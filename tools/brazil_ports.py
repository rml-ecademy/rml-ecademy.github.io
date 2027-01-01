#!/usr/bin/env python3
"""ECADEMY ECDIS, pack "bra": approach channels with a published depth in every Brazilian port chart, and new port charts.
Shore, buoys, dredged areas, leading lines, berths: OpenStreetMap / OpenSeaMap contributors (ODbL).
Depths of the channels: port authorities, captaincies and NGA World Port Index (Pub. 150), see SRC below. Other depths: SRTM30_PLUS.
Where no dredged area is mapped, the channel line is ESTIMATED from the buoys, the leading lines and the berth. Training only.
usage: brazil_ports.py <work dir with fw*.json.gz, c_*.json.gz> <pristine enc/bra> <out enc/bra>"""
import sys, json, gzip, os, struct, math, glob
import numpy as np, contourpy, shapely
from scipy import ndimage
from skimage.graph import MCP_Geometric
from PIL import Image, ImageDraw
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union, polygonize
from shapely.strtree import STRtree
WK, SRCD, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
rd = lambda f: json.load(gzip.open(f)); d = rd(f"{SRCD}/base.gz"); L0, B0, C = d["lon0"], d["lat0"], d["C"]
xy = lambda lo, la: ((lo - L0) * 60 * C, (la - B0) * 60); ll = lambda x, y: [round(L0 + x / 60 / C, 5), round(B0 + y / 60, 5)]
R = rd(sys.argv[4]); E = {}
for i in range(4):
    for e in rd(f"{WK}/fw{i}.json.gz")["elements"]: E[e["id"]] = e
LV = [0, 2, 5, 10, 15, 20, 30, 50, 100, 200]
polys = lambda g: [p for p in (g.geoms if hasattr(g, "geoms") else [g]) if p.geom_type == "Polygon" and p.area > 0]
WPI = "NGA World Port Index (Pub. 150)"
# name in the cell list: berth(s), depth m, width NM, source, mapped dredged areas {osm id: depth}
P = {
 "Santos": dict(b=[(-46.303, -23.955), (-46.345, -23.925)], dv=15.0, w=.12, s="Autoridade Portuaria de Santos: berths designed for 15.0 m, maximum draught 13.5 m at low water (30 Apr 2026)", o={197043306: 15.0}),
 "Rio de Janeiro": dict(b=[(-43.200, -22.875)], dv=16.2, w=.12, s="PortosRio / Ministry of Ports: least depth 16.2 m, maximum draught 14.5 m without tide (2026)", o={186116740: 16.2, 186116741: 16.2}),
 "Paranagua": dict(b=[(-48.515, -25.498)], dv=14.6, w=.11, s="Paranagua Port Channel Company: maximum draught 13.3 m (Oct 2026). Depth for training = draught + 10%", o={199781720: 14.6, 199781721: 14.6, 199781722: 14.6, 199781725: 14.6, 199781724: 12.0}),
 "Itajai": dict(b=[(-48.655, -26.903)], dv=13.5, w=.07, s="Porto de Itajai: outer channel 13.5 m, inner 12.9 m (Dec 2026)"),
 "Rio Grande": dict(b=[(-52.095, -32.110), (-52.075, -32.045)], dv=16.0, w=.125, s="Capitania dos Portos RS, NPCP-RS: outer channel 18.0 m, inner channel 16.0 m, width 230 m (2025)"),
 "Vitoria (Tubarao)": dict(b=[(-40.330, -20.3235)], dv=13.5, w=.065, s="Vports / Capitania ES, NORMAP 1: design depth 13.5 m, width 120 m (2025)", x=[dict(b=(-40.2475, -20.2925), dv=21.6, w=.12, n="Tubarao", s=WPI + ": channel 71 to 75 ft")]),
 "Salvador": dict(b=[(-38.517, -12.962)], dv=16.0, w=.12, s="Capitania dos Portos BA, NPCP-BA: berths 610 and 611, 16 m (2024)"),
 "Suape (Recife)": dict(b=[(-34.9665, -8.3915)], dv=16.2, w=.11, s="Ministry of Ports: inner channel 16.25 m, outer channel 20 m (2026)"),
 "Pecem (Fortaleza)": dict(b=[(-38.800, -3.5325)], dv=15.4, w=.15, s="Capitania dos Portos CE, NPCP-CE: no dredged channel; berth draught up to 15.4 m (Dec 2025)"),
 "Itaqui (Sao Luis)": dict(b=[(-44.3735, -2.577), (-44.382, -2.556)], dv=23.0, w=.27, s="EMAP: access channel 23 m, width 500 m (2026)"),
 "Itaguai (Sepetiba)": dict(b=[(-43.837, -22.933)], dv=17.4, w=.11, s="OpenSeaMap: dredged 17.4 m (2004)", o={183750497: 13.4, 183793243: 11.4, 183793244: 17.4, 183793245: 22.5}),
 "Natal": dict(b=[(-35.205, -5.775)], dv=9.1, w=.06, s=WPI + ": channel 26 to 30 ft"),
 "Maceio": dict(b=[(-35.727, -9.6815)], dv=11.0, w=.065, s="Capitania dos Portos AL, NPCP-AL: 11 m, width 120 m"),
 "Ilheus": dict(b=[(-39.027, -14.7805)], dv=10.7, w=.09, s=WPI + ": channel 31 to 35 ft"),
 "Sao Sebastiao": dict(b=[(-45.3985, -23.811)], dv=24.0, w=.2, s="OpenSeaMap: dredged 24 m (2005)", o={196853053: 24.0}, bd=10.0),
 "Sao Francisco do Sul": dict(b=[(-48.637, -26.2335), (-48.602, -26.1825)], dv=14.0, w=.09, s="Porto de Sao Francisco do Sul: outer channel 14 m, width 160 m; works to 16 m under way"),
 "Cabedelo": dict(b=[(-34.839, -6.971)], dv=11.0, w=.08, s="Docas-PB: maximum draught 11.0 m with tide (2026)"),
 "Imbituba": dict(b=[(-48.655, -28.231)], dv=12.2, w=.09, s=WPI + ": channel 36 to 40 ft"),
 "Angra dos Reis": dict(b=[(-44.3165, -23.0125)], dv=10.7, w=.09, s=WPI + ": channel 31 to 35 ft", x=[dict(b=(-44.233, -23.058), dv=23.0, w=.16, n="Ilha Grande Terminal (TEBIG)", s=WPI + ": channel over 76 ft")]),
 "Fortaleza (Mucuripe)": dict(b=[(-38.478, -3.7105)], dv=10.7, w=.09, s=WPI + ": channel 31 to 35 ft"),
 "Aratu": dict(b=[(-38.503, -12.779)], dv=17.0, w=.1, s=WPI + ": channel 56 to 60 ft", x=[dict(b=(-38.627, -12.7525), dv=12.2, w=.1, n="Madre de Deus", s=WPI + ": channel 36 to 40 ft")]),
 "Guaiba Island Terminal": dict(b=[(-44.0335, -23.015)], dv=22.5, w=.13, s="OpenSeaMap: dredged 22.5 m (2006)", o={183793245: 22.5, 183793244: 17.4, 183793243: 11.4}),
 "Portocel": dict(b=[(-40.0595, -19.8415)], dv=12.2, w=.09, s=WPI + ": channel 36 to 40 ft"),
 "Belem": dict(b=[(-48.499, -1.443)], dv=4.6, w=.1, s=WPI + ": channel 11 to 15 ft"),
 "Porto Alegre": dict(b=[(-51.232, -30.020)], dv=6.1, w=.05, s=WPI + ": channel 16 to 20 ft"),
 "Recife": dict(n=(-34.868, -8.055), b=[(-34.8690, -8.0570)], dv=9.1, w=.07, s=WPI + ": channel 26 to 30 ft"),
 "Forno (Arraial do Cabo)": dict(n=(-42.012, -22.972), b=[(-42.0145, -22.9725)], dv=12.2, w=.1, s=WPI + ": channel 36 to 40 ft"),
 "Laguna": dict(n=(-48.765, -28.497), b=[(-48.7715, -28.4955)], dv=4.6, w=.05, s=WPI + ": channel 11 to 15 ft"),
 "Vila do Conde": dict(n=(-48.752, -1.542), b=[(-48.7515, -1.5385)], dv=12.2, w=.15, s=WPI + ": channel 36 to 40 ft; Capitania: draught 13.8 m through the Quiriri channel with tide"),
 "Santana": dict(n=(-51.175, -.058), b=[(-51.173, -.0625)], dv=10.7, w=.15, s=WPI + ": channel 31 to 35 ft"),
 "Santarem": dict(n=(-54.718, -2.415), b=[(-54.737, -2.413)], dv=10.7, w=.15, s=WPI + ": channel 31 to 35 ft"),
 "Pelotas": dict(n=(-52.32, -31.785), b=[(-52.335, -31.7825)], dv=6.1, w=.05, s=WPI + ": channel 16 to 20 ft"),
}
for n, p in {"Porto do Acu": (-40.985, -21.835), "Ponta do Ubu": (-40.573, -20.785), "Macae (Imbetiba)": (-41.768, -22.386), "Guamare": (-36.315, -5.06), "Areia Branca": (-37.10, -4.93), "Luis Correia": (-41.645, -2.855), "Porto Seguro": (-39.055, -16.448), "Caravelas": (-39.17, -17.745), "Cananeia": (-47.915, -25.02), "Macau": (-36.66, -5.09)}.items(): P[n] = dict(n=p)
# where the approach comes from the sea (lon, lat), for the ports where the nearest deep water is on the wrong side
SEA = {"Rio de Janeiro": (-43.146, -23.03), "Paranagua": (-48.322, -25.567), "Salvador": (-38.550, -12.983), "Itaguai (Sepetiba)": xy(0, 0), "Fortaleza (Mucuripe)": (-38.4925, -3.672), "Imbituba": (-48.645, -28.209), "Laguna": (-48.729, -28.4967), "Recife": (-34.835, -8.046), "Santarem": xy(0, 0), "Belem": xy(0, 0)}
for k, v in {"Itaguai (Sepetiba)": (810.8, 779.75), "Santarem": (190.6, 2021.5), "Belem": (550.75, 2076.)}.items(): SEA[k] = tuple(ll(*v))
def load(cid):
    b = gzip.open(f"{SRCD}/{cid}.gz").read(); n = struct.unpack("<I", b[:4])[0]; g = json.loads(b[4:4 + n]); q = np.cumsum(np.frombuffer(b[4 + n:], "<u2").astype(np.int64)) & 0xffff; return g, q
def zl(c, q): q = q.reshape(c["ny"], c["nx"]); L = q == 104; Z = q / 10. - 10; return Z, L
def fillz(Z, L):
    if L.all(): return np.zeros_like(Z)
    i = ndimage.distance_transform_edt(L, return_distances=False, return_indices=True); return Z[tuple(i)]
def resample(c, Z, x, y): return ndimage.map_coordinates(Z, [(y - c["y0"]) / c["res"], (x - c["x0"]) / c["res"]], order=1, mode="nearest")
def raster(rings, x0, y0, res, nx, ny, K=3):
    im = Image.new("L", (nx * K, ny * K), 0); dr = ImageDraw.Draw(im)
    for r in rings:
        if len(r) >= 6: dr.polygon([((r[i] - x0) / res * K + K / 2, (r[i + 1] - y0) / res * K + K / 2) for i in range(0, len(r), 2)], fill=1)
    return np.asarray(im).reshape(ny, K, nx, K).mean((1, 3)) > .5
def walls(rings, x0, y0, res, nx, ny):
    """land for the routing: thin breakwaters stay closed"""
    K = 3; im = Image.new("L", (nx * K, ny * K), 0); dr = ImageDraw.Draw(im)
    for r in rings:
        q = [((r[i] - x0) / res * K + K / 2, (r[i + 1] - y0) / res * K + K / 2) for i in range(0, len(r), 2)]; dr.polygon(q, fill=1)
        xs, ys = [a for a, _ in q], [b for _, b in q]
        if len(q) > 2: dr.line(q + q[:1], fill=1, width=2)
    return np.asarray(im).reshape(ny, K, nx, K).max((1, 3)) > 0
def rings(g, tol):
    out = []
    def go(p, k=0):
        h = [q for q in p.interiors if Polygon(q).area > tol * tol * 12]
        if not h or k > 60: out.append(p); return
        x = Polygon(max(h, key=lambda q: Polygon(q).area)).representative_point().x; b = p.bounds
        for a in (box(b[0] - 1, b[1] - 1, x, b[3] + 1), box(x, b[1] - 1, b[2] + 1, b[3] + 1)):
            for q in polys(p.intersection(a)): go(q, k + 1)
    for p in polys(g):
        if p.area > tol * tol * 2:
            for q in polys(p.simplify(tol).buffer(0)): go(q)
    return [[round(v, 4) for pt in list(p.exterior.coords)[:-1] for v in pt] for p in out if p.area > tol * tol]
def osmland(name, B):
    f = f"{WK}/c_{name.split()[0]}{name.split()[-1].strip(')')}.json.gz"; W, WA = [], []
    G = lambda g: [xy(q["lon"], q["lat"]) for q in g if q]
    rf = f.replace("/c_", "/r_")
    for e in [q for q in rd(f)["elements"] if q["type"] == "way"] + (rd(rf)["elements"] if os.path.exists(rf) else []):
        t = e.get("tags", {}).get("natural")
        if e["type"] == "way":
            p = G(e["geometry"])
            if t == "coastline" and len(p) > 1: W.append(LineString(p))
            elif len(p) > 3 and p[0] == p[-1]: WA.append(Polygon(p).buffer(0))
        else:
            r = {"outer": [], "inner": []}
            for m in e["members"]:
                g = G(m.get("geometry", []))
                if m["type"] == "way" and len(g) > 1: r["inner" if m["role"] == "inner" else "outer"].append(LineString(g))
            if r["outer"]:
                cut = [q for l in r["outer"] + r["inner"] for q in [l]]; o = unary_union(list(polygonize(unary_union(r["outer"] )))) ; i = unary_union(list(polygonize(unary_union(r["inner"])))) if r["inner"] else None
                WA.append(o.difference(i).buffer(0) if i is not None else o)
    W = [w for w in W if w.intersects(B)]; WA = [q for q in WA if not q.is_empty and q.area > 2e-4 and q.intersects(B)]
    if W:
        fs = list(polygonize(unary_union([w.intersection(B) for w in W] + [B.exterior]))); T = STRtree(fs); v = np.zeros(len(fs))
        for l in W:
            c = np.array(l.coords)
            for a, b in zip(c[:-1], c[1:]):
                L = np.hypot(*(b - a)); m = (a + b) / 2
                if L < 1e-6 or not B.contains(Point(m)): continue
                nn = np.array([-(b - a)[1], (b - a)[0]]) / L * min(2e-4, L / 4)
                for s in (1, -1):
                    for i in T.query(Point(m + s * nn), predicate="within"): v[i] += s * L
        g = unary_union([f for f, q in zip(fs, v) if q > 0])
    else: g = B
    return g.difference(unary_union(WA)).buffer(0) if WA else g
cells3 = {c["id"]: c for c in d["cells"] if c["band"] in (2, 3)}; cache = {}
def srcz(X, Y):
    """depths of the coastal (else general) cells at the points of a new chart"""
    Z = np.full(X.shape, np.nan)
    for b in (3, 2):
        for c in cells3.values():
            if c["band"] != b or c["box"][0] > X.max() or c["box"][2] < X.min() or c["box"][1] > Y.max() or c["box"][3] < Y.min(): continue
            if c["id"] not in cache: cache[c["id"]] = zl(c, load(c["id"])[1])
            z, l = cache[c["id"]]; m = np.isnan(Z) & (X >= c["box"][0]) & (X <= c["box"][2]) & (Y >= c["box"][1]) & (Y <= c["box"][3])
            if m.any() and not l.all(): Z[m] = resample(c, ndimage.gaussian_filter(fillz(z, l), 1), X[m], Y[m])
    return Z
S = [(o, *xy(o["lon"], o["lat"])) for o in R["obj"] if o["c"] in ("BOYLAT", "BOYSAW", "PILBOP")]
NAV = [(e, [xy(q["lon"], q["lat"]) for q in e["geometry"] if q]) for e in E.values() if e.get("tags", {}).get("seamark:type") == "navigation_line" and e.get("geometry")]
areas, lines, names, log = [], [], [], []
def route(Z, L, x0, y0, res, b, dv, w, pre, avoid, sea_=None):
    ny, nx = Z.shape; dl = ndimage.distance_transform_edt(~L) * res; lab, n = ndimage.label((Z >= dv) & ~L & (dl > .15)); edge = np.zeros_like(L); edge[2, :] = edge[-3, :] = edge[:, 2] = edge[:, -3] = True
    ids = set(np.unique(lab[edge])) - {0}; goal = np.isin(lab, list(ids)) if ids else np.zeros_like(L)
    if goal.sum() < 40: m = edge & ~L & (dl > .1); goal = m & (Z >= np.percentile(Z[m], 80)) if m.any() else m
    if sea_ is not None:
        a = np.argwhere(~L); k = a[np.argmin(((a - ((sea_[1] - y0) / res, (sea_[0] - x0) / res)) ** 2).sum(1))]; goal = np.zeros_like(L); goal[tuple(k)] = True
    cost = np.where(Z >= dv, 1., 1.8) + 3 * np.exp(-dl / max(.05, w * .7)); cost = np.where(pre, cost * .22, cost); cost = np.where(avoid, cost + 12, cost); cost[L] = 400.
    i, j = int(round((b[1] - y0) / res)), int(round((b[0] - x0) / res)); i, j = min(max(i, 0), ny - 1), min(max(j, 0), nx - 1)
    sea = np.argwhere(~L); q = sea[np.argmin(((sea - (i, j)) ** 2).sum(1))]; m = MCP_Geometric(cost); cum, _ = m.find_costs([tuple(q)]); g = np.argwhere(goal); e = g[np.argmin(cum[goal])]; p = np.array(m.traceback(tuple(e)))
    if len(p) < 12: g = np.argwhere(goal & (np.hypot(*(np.indices(Z.shape) - np.array(q)[:, None, None])) > .8 / res)); p = np.array(m.traceback(tuple(g[np.argmin(cum[g[:, 0], g[:, 1]])]))) if len(g) else np.array([q, (q[0] + 3, q[1]), (q[0] + 6, q[1])])
    ln = LineString(np.c_[x0 + p[:, 1] * res, y0 + p[:, 0] * res]).simplify(.02 if w < .06 else max(.035, w * .35)); c = np.array(ln.coords)
    for _ in range(2): c = np.vstack([c[:1]] + [np.array([.75 * a + .25 * b_, .25 * a + .75 * b_]) for a, b_ in zip(c[:-1], c[1:])] + [c[-1:]])
    return LineString(c), q
def put(cid, c, land, Z, L):
    Zs = np.where(L, np.minimum(-5., -5.), Z); X, Y = c["x0"] + np.arange(c["nx"]) * c["res"], c["y0"] + np.arange(c["ny"]) * c["res"]; sm = ndimage.gaussian_filter(np.where(L, np.minimum(fillz(Z, L) * .3, 0.), Z), .8); g = contourpy.contour_generator(X, Y, sm); cont = {}
    for v in LV:
        o = [[round(float(t), 3) for t in np.array(LineString(p).simplify(c["res"] * .35).coords).ravel()] for p in g.lines(v) if len(p) > 9]
        if o: cont[str(v)] = o
    dq = np.where(Z < 30, .1, np.where(Z < 100, .5, 2.)); q = np.clip(np.round((np.round(Z / dq) * dq + 10) * 10), 1, 65000).astype(np.int64); q[L] = 104; q[(q >= 102) & (q <= 106) & ~L] = 107
    j = json.dumps(dict(land=land, cont=cont, lcont={}), separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    open(f"{OUT}/{cid}.gz", "wb").write(gzip.compress(struct.pack("<I", len(j)) + j + (np.diff(q.ravel(), prepend=0) & 0xffff).astype("<u2").tobytes(), 9, mtime=0))
def nid(b): return f"BR{b}{max(int(c['id'][3:]) for c in d['cells'] if c['band'] == b) + 1:05d}"
def inside(poly, X, Y): return shapely.contains_xy(poly, X, Y)
CARVE = []   # (geometry, depth) for every cell of the pack
sim_ = set()
def one(name, p):
    new = "n" in p; c4 = None
    if new:
        x, y = xy(*p["n"]); made = []
        for b, r, res, t in ((4, 11, .03, "approaches"), (5, 3.5, .014, "harbour")):
            bx = [round(x - r, 3), round(y - r, 3)]; n = int(round(2 * r / res)) + 1; c = dict(id=nid(b), band=b, name=f"{name} {t}", box=[*bx, round(bx[0] + (n - 1) * res, 4), round(bx[1] + (n - 1) * res, 4)], res=res, nx=n, ny=n, x0=bx[0], y0=bx[1], coast="osm"); g = osmland(name, box(*c["box"])); land = rings(g, res * .3)
            X, Y = np.meshgrid(c["x0"] + np.arange(n) * res, c["y0"] + np.arange(n) * res); L = raster(land, c["x0"], c["y0"], res, n, n); Z = srcz(X, Y); dl = ndimage.distance_transform_edt(~L) * res if L.any() else np.full(L.shape, 9.); nd = np.isnan(Z)
            if nd.any():   # rivers without any depth data: a simulated river bed, deeper in the middle
                wob = 3.2 * np.sin(X * 1.7 + 1.3 * np.sin(Y * .9)) * np.sin(Y * 1.3 + X * .4) + 1.5 * np.sin(X * 4.1 - Y * 3.3) + .8 * np.sin(X * 9.3 + Y * 7.1); Z[nd] = (3 + 13 * (1 - np.exp(-dl / .8)) + wob * np.clip(dl / .8, 0, 1))[nd]; sim_.add(name)
            Z = np.maximum(.8, np.minimum(np.maximum(Z, 2.5), .8 + 14 * np.maximum(dl, 0) ** .8 + np.maximum(0, dl - .5) * 20))
            d["cells"].append(c); made.append((c, land, Z, L)); a, e = ll(*c["box"][:2]), ll(*c["box"][2:]); d["enc"].append([c["id"], b, c["name"], [*a, *e], 1, 0, 0, "2027-01-01", "2027-12-31"])
        lo, la = p["n"]
        if not any(abs(q["lat"] - la) < .07 and abs(q["lon"] - lo) < .1 for q in d["feat"]["names"]): d["feat"]["names"].append(dict(lon=lo, lat=la, t=name.upper(), s=11, land=True, rot=0))
    else:
        made = []
        for c in [c for c in d["cells"] if c["name"] in (f"{name} approaches", f"{name} harbour")]:
            g, q0 = load(c["id"]); z, l = zl(c, q0); res = .03 if c["band"] == 4 else .014; n, m = int((c["box"][2] - c["x0"]) / res) + 1, int((c["box"][3] - c["y0"]) / res) + 1; X, Y = np.meshgrid(c["x0"] + np.arange(n) * res, c["y0"] + np.arange(m) * res); Z = resample(c, fillz(z, l), X, Y); L = raster(g["land"], c["x0"], c["y0"], res, n, m)
            c.update(res=res, nx=n, ny=m, box=[c["x0"], c["y0"], round(c["x0"] + (n - 1) * res, 4), round(c["y0"] + (m - 1) * res, 4)]); made.append((c, g["land"], Z, L))
    c, land, Z, L = made[0]; LW = walls(land, c['x0'], c['y0'], c['res'], c['nx'], c['ny']); x0, y0, res = c["x0"], c["y0"], c["res"]; X, Y = np.meshgrid(x0 + np.arange(c["nx"]) * res, y0 + np.arange(c["ny"]) * res); pre = np.zeros_like(L); my = []
    loc = [(o, x, y) for o, x, y in S if x0 < x < c["box"][2] and y0 < y < c["box"][3]]; lat = [(o["shape"], x, y) for o, x, y in loc if o["c"] == "BOYLAT"]
    for i, dv in p.get("o", {}).items():
        pg = Polygon([xy(q["lon"], q["lat"]) for q in E[i]["geometry"]]).buffer(0); pre |= inside(pg.buffer(-.01), X, Y); my.append((pg, dv, "mapped")); 
    mid = []
    for s, x, y in lat:
        if s != "can": continue
        q = [(math.hypot(x - a, y - b), a, b) for t, a, b in lat if t == "cone"]
        if q and min(q)[0] < .5: _, a, b = min(q); mid.append(((x + a) / 2, (y + b) / 2))
    for i, a in enumerate(mid):
        for _, b in sorted((math.dist(a, b), b) for b in mid if b != a)[:3]:
            if math.dist(a, b) < 2.6: pre |= inside(LineString([a, b]).buffer(.045), X, Y)
    for e, g in NAV:
        if box(*c["box"]).intersects(LineString(g)):
            pre |= inside(LineString(g).buffer(.03), X, Y)
    avoid = np.zeros_like(L)
    for _, x, y in lat: avoid |= (X - x) ** 2 + (Y - y) ** 2 < .035 ** 2
    todo = [dict(b=b, dv=p["dv"], w=p["w"], n=name, s=p["s"]) for b in p.get("b", [])] + p.get("x", [])
    for t in todo:
        ln, q = route(Z, LW, x0, y0, res, xy(*t["b"]), t["dv"], t["w"], pre, avoid, xy(*SEA[t["n"]]) if t["n"] in SEA else None); pg = ln.buffer(max(t["w"], .078) / 2, cap_style=2); my.append((pg, t["dv"], "est")); by, bx_ = y0 + q[0] * res, x0 + q[1] * res; r = max(.09, t["w"] * .9); my.append((Point(ln.coords[0] if math.dist(ln.coords[0], (bx_, by)) < math.dist(ln.coords[-1], (bx_, by)) else ln.coords[-1]).buffer(r), p.get("bd", t["dv"]), "basin"))
        t["ln"] = ln; z0 = ndimage.map_coordinates(Z, [[(b - y0) / res for a, b in ln.coords], [(a - x0) / res for a, b in ln.coords]], order=1); log.append((t["n"], "%.1f NM" % ln.length, "dv", t["dv"], "natural min %.1f" % z0.min(), "on land %.0f%%" % (100 * np.mean([L[min(c['ny'] - 1, int((b - y0) / res)), min(c['nx'] - 1, int((a - x0) / res))] for a, b in ln.coords]))))
        # the part that is shallower than the published depth is shown as a dredged area
        D = Z < t["dv"]; m = (inside(pg, X, Y) & D & ~L).astype(float); cov = [a for a, _, k in my if k == "mapped"]
        nm = t["n"]; est = "Channel line estimated from the buoys, leading lines and berth" if not cov else "Channel line partly from OpenSeaMap"
        for h in polys(pg.intersection(unary_union([box(X[i, j] - res, Y[i, j] - res, X[i, j] + res, Y[i, j] + res) for i, j in np.argwhere(m > 0)]) if m.any() else Polygon()).difference(unary_union(cov) if cov else Polygon())):
            if h.area > .01: areas.append(dict(c="DRGARE", ring=[ll(*v) for v in h.simplify(.01).exterior.coords[:-1]], name=f"{nm} channel", att=dict(DRVAL1=f"{t['dv']} m", SORIND=t["s"], INFORM=est), why="Access channel with its published depth. For training: check the official chart and the latest notice before a real passage."))
    for pg, dv, k in my:
        if k == "mapped": areas.append(dict(c="DRGARE", ring=[ll(*v) for v in pg.exterior.coords[:-1]], name=f"{name} dredged area", att=dict(DRVAL1=f"{dv} m", SORIND=p["s"], INFORM="Limits: OpenStreetMap / OpenSeaMap (ODbL)"), why="Dredged area. For training: check the official chart and the latest notice before a real passage."))
    made_ = []
    for c, land, Z, L in made:
        X, Y = np.meshgrid(c["x0"] + np.arange(c["nx"]) * c["res"], c["y0"] + np.arange(c["ny"]) * c["res"])
        made_.append((c, land, Z, L, X, Y))
    CARVE.extend((pg, dv) for pg, dv, _ in my); return made_, todo, c4
if __name__ == "__main__":
    ALL = []; only = sys.argv[5].split("|") if len(sys.argv) > 5 else None
    for n, p in P.items():
        if only and n not in only: continue
        ALL.append((n, *one(n, p)))
        for l in log: print(*l, flush=True)
        log.clear()
    done = set()
    for n, made, todo, _ in ALL:   # neighbouring charts overlap: every chart gets every channel
        for c, land, Z, L, X, Y in made:
            b = box(*c["box"])
            for pg, dv in CARVE:
                if pg.intersects(b):
                    m = inside(pg, X, Y); Z = np.where(m, np.maximum(Z, dv + .1), Z); k = .06; r = inside(pg.buffer(k), X, Y) & ~m
                    if r.any(): dd = shapely.distance(pg, shapely.points(X[r], Y[r])); Z[r] = np.maximum(Z[r], dv * .55 * (1 - dd / k))
            put(c["id"], c, land, Z, L); done.add(c["id"])
    for e, g in NAV:
        o = e["tags"].get("seamark:navigation_line:orientation"); a, b = g[0], g[-1]; br = float(o) if o else (math.degrees(math.atan2(b[0] - a[0], b[1] - a[1])) + 360) % 360
        if any(box(*c["box"]).intersects(LineString([a, b])) for c in d["cells"] if c["band"] == 4) and math.dist(a, b) > .5: lines.append(dict(c="NAVLNE", pts=[ll(*a), ll(*b)], name="Leading line", brg=f"{o}°" if o else "", att=dict(CATNAV="leading line", ORIENT=o or "not stated", SORIND="OpenStreetMap / OpenSeaMap (ODbL), way %d" % e["id"]), why="Leading line: keep the two marks in line to stay in the channel."))
    for e in E.values():
        t = e.get("tags", {}); nm = t.get("name") or t.get("seamark:name") or t.get("seamark:berth:name")
        if t.get("seamark:type") == "berth" and nm and len(nm) < 16:
            g = [q for q in (e.get("geometry") or [e]) if q and "lon" in q]; lo, la = np.mean([q["lon"] for q in g]), np.mean([q["lat"] for q in g])
            if not any(q["t"] == nm and abs(q["lat"] - la) < .004 for q in names): names.append(dict(lon=round(float(lo), 5), lat=round(float(la), 5), t=nm, s=8, land=True, rot=0))
    d["feat"]["drg"] = []; d["feat"]["areas"] += areas; d["feat"]["lines"] += lines; d["feat"]["names"] += names; d["chan"] = True
    d["credit"] += " Channels: depths from the port authorities, captaincies and NGA World Port Index (Pub. 150); lines from OpenSeaMap (ODbL) or estimated from the buoys. River bed SIMULATED where no depth data exist: " + ", ".join(sorted(sim_)) + "."
    open(f"{OUT}/base.gz", "wb").write(gzip.compress(json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0)); json.dump([(n, [(t["n"], list(t["ln"].coords)) for t in td]) for n, _, td, _ in ALL], open(f"{WK}/routes.json", "w"))
    for c in d["cells"]:
        if c["id"] not in done:
            import shutil; shutil.copy(f"{SRCD}/{c['id']}.gz", f"{OUT}/{c['id']}.gz")
    print(len(d["cells"]), "cells", len(areas), "areas", len(lines), "lines", len(names), "berth names", sum(os.path.getsize(f) for f in glob.glob(f"{OUT}/*.gz")) // 1000, "KB")
