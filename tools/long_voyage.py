#!/usr/bin/env python3
"""The chart folio of a long voyage: Santos - Qingdao in three legs.

The folio (pack "lv1") has no charts of its own. It is a list of the cells of the
regional packs that lie along the route; each entry names the pack where the cell
file is ("src") and how its x-axis is scaled to the folio. Run: tools/long_voyage.py"""
import json, gzip, math, os, sys
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
LON0, LAT0, LON1, LAT1, C = -56, -46, 128, 40, .88
def gc(a, b, step=3):
    la1, lo1, la2, lo2 = [math.radians(v) for v in (a[1], a[0], b[1], b[0])]
    d = 2 * math.asin(math.sqrt(math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2)); o = []
    n = max(1, round(math.degrees(d) / step))
    for i in range(n + 1):
        f = i / n; p = math.sin((1 - f) * d) / math.sin(d); q = math.sin(f * d) / math.sin(d)
        x = p * math.cos(la1) * math.cos(lo1) + q * math.cos(la2) * math.cos(lo2); y = p * math.cos(la1) * math.sin(lo1) + q * math.cos(la2) * math.sin(lo2); z = p * math.sin(la1) + q * math.sin(la2)
        o.append([round(math.degrees(math.atan2(y, x)), 3), round(math.degrees(math.atan2(z, math.hypot(x, y))), 3)])
    return o
def ocean(a, b, name, step, spd=13, xtd=2):
    return [[x, y, f"{name} {i:02d}", spd, xtd] for i, (x, y) in enumerate(gc(a, b, step)[1:-1], 1)]
S1, CGH = (-45.9, -24.75), (18.2, -35.25)
AG, ACE = (29.5, -35.6), (94.9, 6.25)
LEG1 = [[-46.3367, -24.022, "SANTOS BAR", 6, .03], [-46.335, -24.06, "SANTOS OFFING", 9, .1], [-46.28, -24.22, "SANTOS SE", 12, .3], [*S1, "GREAT CIRCLE START", 13, .8],
        *ocean(S1, CGH, "SOUTH ATLANTIC", 5.6), [*CGH, "CAPE POINT S 52NM", 13, 2]]
LEG2 = [[*CGH, "CAPE POINT S 52NM", 13, 2], [20.3, -36.8, "CAPE AGULHAS S 118NM", 13, 2], [24.5, -36.9, "AGULHAS BANK S", 13, 2], [*AG, "AGULHAS CURRENT CLEAR", 13, 2], *ocean(AG, ACE, "INDIAN OCEAN", 5.6),
        [*ACE, "PULAU RONDO N 10NM", 13, 1], [95.9, 6.15, "GREAT CHANNEL E", 13, 1], [97.9, 5.55, "DIAMOND POINT N", 13, 1], [99.7, 3.95, "MALACCA STRAIT N", 13, .8], [100.55, 3.15, "STRAITREP WEST", 12, .5],
        [100.75, 2.958, "ONE FATHOM LANE IN", 12, .2], [100.9385, 2.8172, "ONE FATHOM LANE 2", 12, .1], [101.155, 2.705, "ONE FATHOM LANE OUT", 12, .2], [101.215, 2.675, "KLANG LANE", 12, .2], [101.407, 2.577, "KLANG LANE SE", 12, .2], [101.60, 2.4255, "CAPE RACHADO NW", 12, .2],
        [101.668, 2.372, "CAPE RACHADO", 12, .2], [101.969, 2.134, "MELAKA LANE", 12, .2], [102.051, 2.062, "MELAKA S", 12, .2], [102.2326, 1.895, "MUAR LANE", 12, .2], [102.789, 1.6325, "BATU PAHAT", 12, .2], [103.015, 1.49, "PULAU PISANG W", 12, .2], [103.195, 1.3765, "PULAU PISANG S", 12, .2],
        [103.3844, 1.2054, "THE BROTHERS NW", 12, .15], [103.4508, 1.164, "THE BROTHERS", 12, .15], [103.543, 1.108, "SINGAPORE WEST LANE", 11, .15], [103.654, 1.042, "PULAU KARIMUN E", 10, .1], [103.715, 1.078, "TAKONG SW", 10, .08], [103.7335, 1.0945, "TAKONG SE", 10, .08], [103.774, 1.139, "RAFFLES LT", 10, .08], [103.8095, 1.1645, "SENTOSA S", 10, .08], [103.845, 1.1757, "ST JOHNS S", 10, .08], [103.8775, 1.1915, "BATU BERHANTI S", 10, .08], [103.903, 1.2055, "EASTERN LANE", 11, .1], [103.957, 1.231, "BEDOK S", 11, .1], [104.0566, 1.2455, "CHANGI S", 12, .15],
        [104.249, 1.27, "HORSBURGH W", 12, .15], [104.3285, 1.283, "HORSBURGH S", 12, .1], [104.456, 1.3957, "HORSBURGH E", 12, .15], [104.70, 1.65, "SINGAPORE STRAIT EAST END", 13, .5]]
LEG3 = [[104.70, 1.65, "SINGAPORE STRAIT EAST END", 13, .5], [105.05, 2.75, "ANAMBAS W", 13, 1], [105.7, 4.3, "ANAMBAS NW", 13, 1], [108.3, 7.0, "VANGUARD BANK W", 13, 2], [111.3, 11.3, "SOUTH CHINA SEA", 13, 2], [113.25, 15.9, "MACCLESFIELD BANK W", 13, 2], [115.3, 19.9, "PRATAS W", 13, 2], [116.95, 22.55, "TAIWAN BANKS W", 13, 1], [118.35, 23.75, "TAIWAN BANKS N", 13, 1], [119.75, 24.95, "TAIWAN STRAIT", 13, 1], [120.75, 25.9, "TAIWAN STRAIT N", 13, 1], [122.75, 28.6, "TAIZHOU E", 13, 1], [123.5, 30.6, "CHANGJIANG KOU E", 13, 1], [123.3, 32.6, "YELLOW SEA S", 13, 1], [121.9, 34.9, "YELLOW SEA", 13, 1], [121.05, 35.65, "CHAOLIAN DAO S", 12, .5], [120.66, 35.93, "QINGDAO APPROACH", 10, .2], [120.44, 35.98, "QINGDAO ENTRANCE", 8, .15]]
LEGS = [LEG1, LEG2, LEG3]
PACKS = ["bra", "safr", "ina", "sea", "ea", "gs30w60", "gs55w60", "gs55w30", "gs30w30", "gs55e0", "gs30e0", "gs55e30", "gs30e30", "gs30e60", "gs5e60", "gs5e90", "gn20e90", "gn20e120", "gs5e120", "ph"]
REGION = PACKS[:5]
REACH = {2: 240, 3: 80, 4: 40, 5: 40}
# charts that are not on board at the start: a few named cells, and every general chart of some parts of the ocean (so that any sensible track needs some of them)
NOT_ID = {"BR200032", "SA200009", "SE300003", "SE300001", "SE400001", "EA300016", "EA300040", "EA300006", "EA400006"}
NOT_BOX = [(-36, -46, -31.5, -25), (-21, -50, -14, -20), (-1, -50, 6, -20), (13, -42, 19, -30), (64, -35, 71, -5), (79, -20, 86, 10), (109, 14, 121, 19.9)]
def not_held(c, bb): return c["id"] in NOT_ID or c["band"] == 2 and any(q[0] < (bb[0] + bb[2]) / 2 < q[2] and q[1] < (bb[1] + bb[3]) / 2 < q[3] for q in NOT_BOX)
def nm(a, b):
    m = math.radians((a[1] + b[1]) / 2); return math.hypot((b[0] - a[0]) * 60 * math.cos(m), (b[1] - a[1]) * 60)
TR = []
for L in LEGS:
    for a, b in zip(L, L[1:]):
        n = max(1, int(nm(a, b) / 8)); TR += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
def far(bb, r):       # is any point of the track nearer than r miles to the box?
    for x, y in TR:
        if abs(y - min(max(y, bb[1]), bb[3])) * 60 < r and nm((x, y), (min(max(x, bb[0]), bb[2]), min(max(y, bb[1]), bb[3]))) < r: return False
    return True
def main():
    cells, enc, feat, real, ais = [], [], dict(obj=[], areas=[], lines=[], names=[], drg=[]), dict(obj=[], areas=[], lines=[], why=[], date="", lights=""), []
    boxes, seen, f4 = [], set(), lambda v: round(v, 4)
    for p in PACKS:
        f = f"{A}/enc/{p}/base.gz"
        if p == "ph" or not os.path.exists(f): continue
        b = json.loads(gzip.open(f).read()); c0, lo0, la0 = b["C"], b["lon0"], b["lat0"]; k = C / c0; dx = (lo0 - LON0) * 60 * C; dy = (la0 - LAT0) * 60; E = {e[0]: e for e in b["enc"]}
        mine = [lo0, la0, b.get("lon1", lo0 + b["WX"] / 60 / c0), b.get("lat1", la0 + b["WY"] / 60)]
        inold = lambda x, y: any(q[0] <= x <= q[2] and q[1] <= y <= q[3] for q in boxes)
        for c in b["cells"]:
            e = E.get(c["id"])
            if c["band"] == 1 or not e: continue
            bb = e[3]
            if any(q[0] <= bb[0] + .05 and q[1] <= bb[1] + .05 and q[2] >= bb[2] - .05 and q[3] >= bb[3] - .05 for q in boxes): continue
            if far(bb, REACH[c["band"]]): continue
            ID = c["id"] + ("A" if c["id"] in seen else ""); seen.add(ID); X = c["box"]   # two worldwide packs can use the same number
            cells.append(dict(id=ID, **(dict(f=c.get("f", c["id"])) if ID != c["id"] or c.get("f") else {}), band=c["band"], name=c["name"], src=p, kx=round(k, 8), dx=f4(dx), dy=f4(dy), box=[f4(X[0] * k + dx), f4(X[1] + dy), f4(X[2] * k + dx), f4(X[3] + dy)], res=c["res"], rx=round(c["res"] * k, 8), nx=c["nx"], ny=c["ny"], x0=f4(c["x0"] * k + dx), y0=f4(c["y0"] + dy), real=c["real"], coast=c.get("coast"), **(dict(na=1) if not_held(c, bb) else {})))
            enc.append([ID] + e[1:4] + [e[4], e[6], e[6]] + e[7:])
        near = lambda q, r=70: not far([q[0], q[1], q[0], q[1]], r)
        pts = lambda a: a.get("ring") or a.get("pts") or [a["circle"][:2]]
        def take(J, out, why):
            for o in J["obj"]:
                if not inold(o["lon"], o["lat"]) and near((o["lon"], o["lat"])): out["obj"].append(why(o))
            for t in ("areas", "lines"):
                for a in J.get(t, []):
                    q = pts(a)
                    if not inold(*q[0]) and any(near(z) for z in q[:: max(1, len(q) // 4)]): out[t].append(why(a))
        take(b["feat"], feat, lambda o: o)
        for n in b["feat"].get("names", []):
            if not inold(n["lon"], n["lat"]) and near((n["lon"], n["lat"]), 150): feat["names"].append(n)
        for d in b["feat"].get("drg", []):
            P = [[q[0] / 60 / c0 + lo0, q[1] / 60 + la0] for q in d["pts"]]
            if near(P[0]): feat["drg"].append(dict(d, pts=[[f4((x - LON0) * 60 * C), f4((y - LAT0) * 60)] for x, y in P]))
        rf = f"{A}/ecdis_real_{p}.gz"
        if os.path.exists(rf):
            r = json.loads(gzip.open(rf).read()); off = len(real["why"]); real["why"] += r["why"]; real["date"] = max(real["date"], r["date"]); real["lights"] = max(real["lights"], r.get("lights", ""))
            take(r, real, lambda o: dict(o, w=o["w"] + off) if isinstance(o.get("w"), int) else o)
        for a in b["ais"]:
            if p in REGION and any(near(q, 40) for q in a["path"]): ais.append(a)
        boxes.append(mine)
    cells.sort(key=lambda c: c["band"])
    used = sorted({o.get("w") for t in ("obj", "areas", "lines") for o in real[t] if isinstance(o.get("w"), int)}); m = {w: i for i, w in enumerate(used)}; real["why"] = [real["why"][w] for w in used]
    for t in ("obj", "areas", "lines"):
        for o in real[t]:
            if isinstance(o.get("w"), int): o["w"] = m[o["w"]]
    a0 = LEG1[0]
    base = dict(pack="lv1", name="Santos - Qingdao voyage folio", desc="", gen=False, folio=True, lon0=LON0, lat0=LAT0, lon1=LON1, lat1=LAT1, C=C, WX=(LON1 - LON0) * 60 * C, WY=(LAT1 - LAT0) * 60, iala="A", tz=0,
                start=dict(lon=a0[0], lat=a0[1], hdg=178, port="Santos"), dest="Qingdao", sample=LEG1, cells=cells, general=[], shoals=[], peaks=[], drg=[], feat=feat, ais=ais, aio=[], enc=enc, chan=True, bathy="SRTM30_PLUS",
                credit="The cells of the regional packs along the route; see each pack for its sources.")
    os.makedirs(f"{A}/enc/lv1", exist_ok=True); w = lambda f, o: open(f, "wb").write(gzip.compress(json.dumps(o, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0))
    print("not on board", [c["id"] for c in cells if c.get("na")]); print("base", w(f"{A}/enc/lv1/base.gz", base) // 1024, "KB · real", w(f"{A}/ecdis_real_lv1.gz", real) // 1024, "KB ·", len(cells), "cells", {b: sum(c["band"] == b for c in cells) for b in (2, 3, 4, 5)}, "· aids", len(real["obj"]), len(feat["obj"]), "· areas", len(real["areas"]), len(feat["areas"]))
    L = json.load(open(f"{A}/ecdis_packs.json")); L = [p for p in L if p["id"] != "lv1"]
    L.append(dict(id="lv1", gen=False, name="Santos - Qingdao · voyage folio", desc="The charts of the long voyage Santos - Qingdao: South Atlantic, Cape of Good Hope, Indian Ocean, Malacca and Singapore Straits, South China Sea, Taiwan Strait, Yellow Sea. Some charts are not on board: order them in WORLD OCEAN.", group="Long voyage", cells=len(cells), start="Santos", dest="Qingdao", mb=.4))
    json.dump(L, open(f"{A}/ecdis_packs.json", "w"), ensure_ascii=False, indent=None, separators=(",", ":"))
    for i, l in enumerate(LEGS, 1): print("leg", i, round(sum(nm(a, b) for a, b in zip(l, l[1:]))), "NM", len(l), "wpts")
if __name__ == "__main__": main()
