#!/usr/bin/env python3
"""The Home map of WORLD OCEAN. Writes
assets/wo_sea.webp  : the sea floor in colours, Mercator 85 S to 85 N. Depths: SRTM30_PLUS 10 minute grid (assets/ecdis_worldgen.gz)
assets/wo_lands.gz  : country borders and names from Natural Earth 1:50m (public domain), through the npm package world-atlas.
Use: wo_world.py <folder of the package world-atlas>"""
import json, gzip, base64, sys, os, math
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
w = json.loads(gzip.open(f"{A}/ecdis_worldgen.gz").read()); nx, ny = w["nx"], w["ny"]
z = np.cumsum(np.frombuffer(base64.b64decode(w["d"]), dtype="<i2").astype(np.int64)).astype(np.int16).reshape(ny, nx).astype(np.float32)
N = 2048; M = math.degrees(math.log(math.tan(math.pi / 4 + math.radians(85) / 2))); H = round(N * 2 * M / 360)
my = M - (np.arange(H) + .5) / H * 2 * M; lat = np.degrees(2 * np.arctan(np.exp(np.radians(my))) - math.pi / 2); lon = -180 + (np.arange(N) + .5) / N * 360
def sample(g):
    y = np.clip((lat - w["lat0"]) / w["dlat"], 0, ny - 1.001); x = ((lon - w["lon0"]) / w["dlon"]) % nx; y0 = y.astype(int); x0 = np.floor(x).astype(int); fy = (y - y0)[:, None]; fx = (x - x0)[None, :]; x1 = (x0 + 1) % nx; x0 = x0 % nx
    return (g[y0][:, x0] * (1 - fx) + g[y0][:, x1] * fx) * (1 - fy) + (g[y0 + 1][:, x0] * (1 - fx) + g[y0 + 1][:, x1] * fx) * fy
d = -sample(z)  # the grid holds depths as positive numbers
D = [0, -50, -200, -1000, -2500, -4000, -5500, -8000]; C = [(214, 238, 252), (196, 230, 250), (164, 216, 247), (112, 190, 238), (78, 168, 228), (54, 148, 215), (38, 128, 198), (22, 92, 158)]
v = np.minimum(d, 0); img = np.stack([np.interp(-v, [-q for q in D], [c[i] for c in C]) for i in range(3)], -1)
gy, gx = np.gradient(np.where(d < 0, d, 0)); sh = np.clip((gx * .8 + gy * .8) / 900, -1, 1); img = np.clip(img * (1 + .16 * sh[..., None]), 0, 255).astype(np.uint8)
Image.fromarray(img).save(f"{A}/wo_sea.webp", quality=72, method=6)
# ---- borders and names
T = json.load(open(sys.argv[1] + "/countries-50m.json")); S, O = T["transform"]["scale"], T["transform"]["translate"]
arcs = []
for a in T["arcs"]:
    x = y = 0; L = []
    for p in a: x += p[0]; y += p[1]; L.append((x * S[0] + O[0], y * S[1] + O[1]))
    arcs.append(L)
use = {}
def walk(g, k):
    if isinstance(g, int): use.setdefault(g if g >= 0 else ~g, set()).add(k); return
    for q in g: walk(q, k)
G = T["objects"]["countries"]["geometries"]
for i, g in enumerate(G): walk(g.get("arcs", []), i)
def thin(L, e):
    if len(L) < 3: return L
    (ax, ay), (bx, by) = L[0], L[-1]; n = math.hypot(bx - ax, by - ay) or 1e-9; k, m = 0, 0
    for i in range(1, len(L) - 1):
        q = abs((bx - ax) * (ay - L[i][1]) - (ax - L[i][0]) * (by - ay)) / n if n > 1e-6 else math.hypot(L[i][0] - ax, L[i][1] - ay)
        if q > m: k, m = i, q
    return thin(L[:k + 1], e)[:-1] + thin(L[k:], e) if m > e else [L[0], L[-1]]
B = [[round(v * 100) for p in thin(arcs[i], .04) for v in p] for i, s in use.items() if len(s) > 1]
def ring(r):
    L = []
    for a in r: q = arcs[a] if a >= 0 else arcs[~a][::-1]; L += q[1:] if L else q
    return L
def area(L): return sum(L[i - 1][0] * L[i][1] - L[i][0] * L[i - 1][1] for i in range(len(L))) / 2
def inside(L, x, y):
    c = False; j = len(L) - 1
    for i in range(len(L)):
        if (L[i][1] > y) != (L[j][1] > y) and x < (L[j][0] - L[i][0]) * (y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]: c = not c
        j = i
    return c
FULL = {"W. Sahara": "Western Sahara", "Dem. Rep. Congo": "DR Congo", "United States of America": "United States", "Central African Rep.": "Central African Republic", "S. Sudan": "South Sudan", "Eq. Guinea": "Equatorial Guinea", "Dominican Rep.": "Dominican Republic", "Bosnia and Herz.": "Bosnia and Herzegovina", "Macedonia": "North Macedonia", "eSwatini": "Eswatini", "Fr. Polynesia": "French Polynesia", "Solomon Is.": "Solomon Islands", "Marshall Is.": "Marshall Islands", "Falkland Is.": "Falkland Islands", "Fr. S. Antarctic Lands": "French Southern Lands", "Br. Indian Ocean Ter.": "British Indian Ocean Territory", "N. Mariana Is.": "Northern Mariana Islands", "Cayman Is.": "Cayman Islands", "Faeroe Is.": "Faroe Islands", "Cook Is.": "Cook Islands", "Trinidad and Tobago": "Trinidad and Tobago", "Turkey": "Türkiye"}
SKIP = {"Siachen Glacier", "Indian Ocean Ter.", "Ashmore and Cartier Is.", "Vatican", "Somaliland", "N. Cyprus"}
OV = {"United States of America": (-98.5, 39.5), "Canada": (-105, 58), "Russia": (96, 62), "France": (2.4, 46.7), "Norway": (9, 61.3), "Antarctica": (30, -78), "Greenland": (-41, 73), "Malaysia": (102.3, 4), "Indonesia": (113.5, -.7), "Chile": (-71, -30), "New Zealand": (171, -43.8), "Philippines": (123, 12.2), "Mexico": (-102.5, 22.6), "Fiji": (178, -17.8), "Japan": (138.3, 36.3), "Vietnam": (106.8, 16.2)}
P = []
for g in G:
    n = g["properties"]["name"]
    if n in SKIP or not g.get("arcs"): continue
    R = [ring(p[0]) for p in (g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]])]; a = [abs(area(r)) for r in R]; L = R[a.index(max(a))]
    if max(q[0] for q in L) - min(q[0] for q in L) > 180: L = [(q[0] + 360 if q[0] < 0 else q[0], q[1]) for q in L]
    if n in OV: x, y = OV[n]
    else:
        X = [p[0] for p in L]; Y = [p[1] for p in L]; best = None
        for i in range(1, 24):
            for j in range(1, 24):
                x, y = min(X) + (max(X) - min(X)) * i / 24, min(Y) + (max(Y) - min(Y)) * j / 24
                if not inside(L, x, y): continue
                m = min(math.hypot((p[0] - x) * .45, p[1] - y) for p in L)
                if best is None or m > best[0]: best = (m, x, y)
        x, y = best[1:] if best else (sum(X) / len(X), sum(Y) / len(Y))
    P.append([FULL.get(n, n), round((x + 180) % 360 - 180, 2), round(y, 2), round(sum(a), 1)])
P.sort(key=lambda p: -p[3]); open(f"{A}/wo_lands.gz", "wb").write(gzip.compress(json.dumps({"b": B, "n": P}, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0))
print(len(B), "borders", len(P), "names", [os.path.getsize(f"{A}/{f}") // 1024 for f in ("wo_sea.webp", "wo_lands.gz")], "KB")
