#!/usr/bin/env python3
"""ECADEMY ECDIS: chart pack "pe" = Porto Esperanca, a FICTIONAL Brazilian-style port (IALA B) for approach training.
Everything is invented (seabed, coast, buoys, lights). No official chart was used. It is NOT in ecdis_world.gz on purpose,
so it opens only from CHARTS > Chart region and never appears while someone browses the real coast of Brazil.
usage: porto_esperanca.py <field.npz with D, 0.025 NM grid, 20 x 14 NM> <assets dir>"""
import sys, json, gzip, os, struct, math, shutil
import numpy as np, contourpy
from matplotlib.path import Path
from scipy.ndimage import map_coordinates
D0 = np.load(sys.argv[1])["D"]; A = sys.argv[2]; OUT = f"{A}/enc/pe"; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
LON0, LAT0, C = -(46 + 20 / 60), -(27 + 10 / 60), math.cos(math.radians(27.05)); WX, WY, R0 = 20.0, 14.0, .025
d = lambda b: np.array([math.sin(math.radians(b)), math.cos(math.radians(b))])
mv = lambda p, b, r: np.array(p, float) + d(b) * r
ll = lambda p: [round(LON0 + p[0] / 60 / C, 5), round(LAT0 + p[1] / 60, 5)]
B = np.array([7.6, 7.95]); SEA = mv(B, 124, 6.15); CC = mv(B, 278, 3.9); T = mv(CC, 262, .9); HW = .0594; FW = mv(B, 124, 7.3)
mit = lambda p, b1, b2, o: mv(p, (b1 + b2) / 2 + 90, o / math.cos(math.radians((b2 - b1) / 2)))
CH = [mv(SEA, 34, HW), mit(B, 304, 278, HW), mit(CC, 278, 262, HW), mv(T, 352, HW), mv(T, 172, HW), mit(CC, 278, 262, -HW), mit(B, 304, 278, -HW), mv(SEA, 214, HW)]
q = lambda t, o: mv(mv(CC, 262, t), 172, o)
POCKET = [q(-.08, HW), q(.98, HW), q(.98, .21), q(-.08, .21)]; QUAY = [q(-.12, .2), q(1.02, .2), q(1.05, .95), q(-.15, .95)]
def grid(x0, y0, x1, y1, res):
    nx, ny = round((x1 - x0) / res) + 1, round((y1 - y0) / res) + 1; X, Y = np.meshgrid(x0 + np.arange(nx) * res, y0 + np.arange(ny) * res)
    Z = map_coordinates(D0, [Y / R0, X / R0], order=1, mode="nearest"); P = np.c_[X.ravel(), Y.ravel()]; ins = lambda poly, r=0: Path(np.array(poly)).contains_points(P, radius=r).reshape(X.shape)
    dr = ins(CH) | ins(POCKET) | (np.hypot(X - T[0], Y - T[1]) < .17); Z = np.where(dr, np.maximum(Z, 15.1), Z); land = (Z < -1.2) | ins(QUAY); return X, Y, Z, land, nx, ny
def simp(p, tol):
    keep = np.zeros(len(p), bool); keep[0] = keep[-1] = True; st = [(0, len(p) - 1)]
    while st:
        a, b = st.pop()
        if b <= a + 1: continue
        m = p[a + 1:b]; v = p[b] - p[a]; l = np.hypot(*v); e = np.hypot(*(m - p[a]).T) if l < 1e-9 else abs(v[0] * (m[:, 1] - p[a, 1]) - v[1] * (m[:, 0] - p[a, 0])) / l; i = int(e.argmax())
        if e[i] > tol: keep[a + 1 + i] = True; st += [(a, a + 1 + i), (a + 1 + i, b)]
    return p[keep]
fl = lambda p: [round(float(v), 4) for v in np.asarray(p).ravel()]
LV = {1: [0, 20], 2: [0, 5, 10, 20], 3: [0, 2, 5, 10, 15, 20], 4: [0, 2, 5, 10, 15, 20], 5: [0, 2, 5, 10, 15, 20]}
cells, enc = [], []
def cell(cid, band, name, x0, y0, x1, y1, res):
    X, Y, Z, land, nx, ny = grid(x0, y0, x1, y1, res); Zs = np.where(land & (Z > -1.2), -1.5, Z)
    land_r = []; pts, off = contourpy.contour_generator(X, Y, Z, fill_type="OuterOffset").filled(-99, -1.2)
    for p, o in zip(pts, off):
        r = simp(p[o[0]:o[1]], res * .25)
        if len(r) > 4: land_r.append(fl(r[:-1]))
    if x0 < 4: land_r.append(fl(QUAY))
    g = contourpy.contour_generator(X, Y, Zs); cont = {str(L): [fl(simp(p, res * .2)) for p in g.lines(L) if len(p) > 8] for L in LV[band]}
    v = np.clip(np.round((np.round(Z * 10) / 10 + 10) * 10), 1, 65000).astype(np.int64); v[land] = 104; v[(v >= 102) & (v <= 106) & ~land] = 107
    raw = (np.diff(v.ravel(), prepend=0) & 0xffff).astype("<u2").tobytes(); j = json.dumps(dict(land=land_r, cont=cont, lcont={}), separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    open(f"{OUT}/{cid}.gz", "wb").write(gzip.compress(struct.pack("<I", len(j)) + j + raw, 9, mtime=0))
    cells.append(dict(id=cid, band=band, name=name, box=[x0, y0, round(x0 + (nx - 1) * res, 4), round(y0 + (ny - 1) * res, 4)], res=res, nx=nx, ny=ny, x0=x0, y0=y0))
    a, b = ll([x0, y0]), ll([x1, y1]); enc.append([cid, band, name, [*a, *b], 1, 0, 0, "2027-01-01", "2027-12-31"]); return land_r
gen = cell("PE100001", 1, "Porto Esperanca overview (fictional)", 0, 0, WX, WY, .1)
cell("PE200001", 2, "Porto Esperanca general (fictional)", 0, 0, WX, WY, .1)
cell("PE300001", 3, "Porto Esperanca coastal (fictional)", 0, 0, WX, WY, .05)
cell("PE400001", 4, "Approaches to Porto Esperanca (fictional)", 0, 0, WX, WY, .025)
cell("PE500001", 5, "Porto Esperanca entrance and harbour (fictional)", 1.5, 7.0, 9.0, 9.7, .0125)
O = []
def add(c, p, name, **k): lo, la = ll(p); O.append(dict(c=c, lon=lo, lat=la, name=name, **k))
SRC = "Invented for training"
def lat(p, n, stb, chr_): add("BOYLAT", p, f"Porto Esperanca No.{n}", shape="cone" if stb else "can", chr=chr_, scamin=120000, att=dict(CATLAM=("starboard" if stb else "port") + "-hand", BOYSHP="conical" if stb else "can", COLOUR="red" if stb else "green", MARSYS="IALA B", SORIND=SRC), why=("Starboard-hand buoy (inbound), red in IALA Region B: keep it to starboard." if stb else "Port-hand buoy (inbound), green in IALA Region B: keep it to port."))
n = 1
for r, k in zip([6, 4.8, 3.55, 2.3, 1.1], ["Fl {} 3s", "Q {}", "Fl {} 5s", "Fl {} 3s", "Q {}"]):
    c = mv(B, 124, r); lat(mv(c, 214, .082), n, 0, k.format("G")); lat(mv(c, 34, .082), n + 1, 1, k.format("R")); n += 2
for r, s in zip([.95, 2.1, 3.2], [3, 5, 3]):
    c = mv(B, 278, r); lat(mv(c, 188, .082), n, 0, f"Fl G {s}s"); lat(mv(c, 8, .082), n + 1, 1, f"Fl R {s}s"); n += 2
add("BOYSAW", FW, "Porto Esperanca Fairway", shape="sph", chr="Iso 10s", att=dict(CATSPM="safe water", COLOUR="red/white", SORIND=SRC), why="Safe-water (fairway) buoy: the start of the buoyed channel. The leading line is 304 degrees.")
for p, k, nm, ch, side in [([10.55, 7.72], "S", "Baixio Norte", "Q(6)+LFl 15s", "north"), ([12.35, 2.9], "E", "Banco da Pedra", "Q(3) 10s", "west")]:
    add("BOYCAR", p, nm + f" {k} Cardinal", card=k, shape="pillar", chr=ch, att=dict(CATCAM={"S": "south", "E": "east"}[k] + " cardinal", COLOUR="black/yellow", SORIND=SRC), why=f"{k} cardinal mark: pass on its {k} side; the danger lies to the {side}.")
add("BOYISD", [14.3, 7.32], "Wreck Isolated Danger", shape="pillar", chr="Fl(2) 5s", att=dict(CATSPM="isolated danger", COLOUR="black/red/black", SORIND=SRC), why="Isolated danger mark over the wreck: navigable water all round, but do not pass close.")
add("WRECKS", [14.2, 7.25], "Dangerous wreck", depth=12.4, cat="base", att=dict(CATWRK="dangerous wreck", VALSOU="12.4 m", SORIND=SRC), why="Wreck, least depth 12.4 m. Compare it with your safety depth.")
add("UWTROC", [11.15, 3.03], "Banco da Pedra", depth=.4, cat="base", scamin=900000, att=dict(VALSOU="0.4 m", WATLEV="always under water", NATSUR="rock", SORIND=SRC), why="Isolated danger: less water than your safety contour. Keep well clear.")
add("UWTROC", [9.95, 12.05], "Rock", depth=1.5, cat="base", scamin=260000, att=dict(VALSOU="1.5 m", WATLEV="always under water", NATSUR="rock", SORIND=SRC), why="Rock north-east of Ilha do Farol. Keep well clear.")
def lt(p, nm, ch, col, why, major=False, **a): add("LIGHTS", p, nm, chr=ch, col=col, major=major, att=dict(LITCHR=ch.split(" ")[0], CHARACTER=ch, COLOUR=dict(W="white", R="red", G="green")[col], SORIND=SRC, **a), why=why)
lt([9.2, 11.7], "Ilha do Farol Light", "Fl(3) 15s 62m 24M", "W", "Major light: use it for the landfall. Identify it by its character before using it.", True)
lt(mv(B, 304, 1.55), "Front leading light", "Q 14m 9M", "W", "Keep it in line with the rear light: you are on the 304 degree leading line.", ORIENT="304")
lt(mv(B, 304, 2.5), "Rear leading light", "Iso 4s 31m 12M", "W", "Keep it in line with the front light: you are on the 304 degree leading line.", ORIENT="304")
lt([7.42, 8.72], "Molhe Norte Light", "Fl R 4s 9m 6M", "R", "Head of the north breakwater."); lt([7.5, 7.25], "Molhe Sul Light", "Fl G 4s 9m 6M", "G", "Head of the south breakwater.")
add("PILBOP", [15.5, 2.95], "Porto Esperanca Pilot", att=dict(CATPIL="boarding by pilot launch", COMCHA="VHF 12", SORIND=SRC), why="Pilot boarding place: arrive at the time agreed, make a lee, rig the ladder correctly. Pilotage is compulsory in this exercise.")
for p, b, v in [([8.15, 7.32], 290, "1.9 kn"), ([13.35, 4.95], 220, "0.7 kn")]: add("CURENT", p, "Flood stream, springs", dir=b, cat="all", scamin=180000, att=dict(CURVEL=v, ORIENT=f"{b} deg", SORIND=SRC), why="Tidal stream (flood, springs): allow for the set. The ebb is stronger at the entrance, about 2.4 kn.")
sq = lambda x0, y0, x1, y1: [ll(p) for p in ([x0, y0], [x1, y0], [x1, y1], [x0, y1])]
AR = [dict(c="ACHARE", ring=sq(15.3, 5.2, 17.5, 7), name="No 1 Anchorage (bulk carriers)", att=dict(CATACH="general anchorage"), why="Designated anchorage: wait here for the berth."),
      dict(c="ACHARE", ring=sq(15.5, .9, 17.9, 2.5), name="No 2 Anchorage (waiting, quarantine)", att=dict(CATACH="quarantine anchorage"), why="Designated anchorage: wait here for the pilot or free pratique."),
      dict(c="BUAARE", ring=sq(3.05, 6.3, 4.5, 7.3), name="Porto Esperanca", att={}, why="Built-up area.")]
AR.append(dict(c="DRGARE", ring=[ll(p) for p in CH], name="Porto Esperanca channel (dredged)", att=dict(DRVAL1="15.0 m", SORDAT="2026"), why="Dredged channel, 15.0 m, about 220 m wide. Keep inside it: outside is shallow."))
LN = [dict(c="NAVLNE", pts=[ll(mv(B, 124, 8)), ll(mv(B, 304, 2.5))], name="Leading line", brg="304°", att=dict(CATNAV="leading line", ORIENT="304 deg"), why="Leading line 304 degrees: follow it inbound as far as the bend, then alter course to 278 degrees."),
      dict(c="NAVLNE", pts=[ll(B), ll(CC)], name="Channel axis", brg="278°", att=dict(ORIENT="278 deg"), why="Axis of the inner channel."),
      dict(c="CBLSUB", pts=[ll(p) for p in ([6.25, 1.15], [8, .95], [10.2, 1.0], [13, .55], [15.1, .3], [20, .25])], name="Submarine cable", att=dict(CATCBL="telecom cable"), why="Submarine cable: do NOT anchor or trawl near it."),
      dict(c="SLCONS", pts=[ll(p) for p in ([6.05, 9.05], [6.75, 8.86], [7.42, 8.72])], name="Molhe Norte", att=dict(CATSLC="breakwater"), why="Breakwater."), dict(c="SLCONS", pts=[ll(p) for p in ([6.1, 7.1], [6.8, 7.16], [7.5, 7.25])], name="Molhe Sul", att=dict(CATSLC="breakwater"), why="Breakwater.")]
NM = [dict(zip(("lon", "lat", "t", "s", "land"), (*ll(p), t, s, l)), rot=0) for p, t, s, l in [([2.9, 5.6], "PORTO ESPERANÇA", 12, True), ([9.0, 9.75], "Baixio Norte", 10, False), ([11, 2.1], "Banco da Pedra", 10, False), ([1.6, 7.6], "Rio Esperança", 10, False), ([8.9, 11.3], "Ilha do Farol", 10, True), (q(.25, .3), "Berth 1 Grain", 9, True), (q(.75, .3), "Berth 2 Ore", 9, True), (mv(T, 300, .25), "Turning basin", 9, False)]]
AIS = [dict(name="ATLANTIC HARVEST", mmsi="000000101", type="Bulk carrier", sog=0, len=225, path=[ll([16.2, 6.2])], t=0, anch=True), dict(name="SERRA AZUL", mmsi="000000102", type="Bulk carrier", sog=0, len=190, path=[ll([17.1, 1.6])], t=0, anch=True),
       dict(name="PILOTO ESPERANCA", mmsi="000000103", type="Pilot vessel", sog=12, len=16, path=[ll(mv(B, 124, .3) + d(34) * .15), ll(mv(FW, 34, .2)), ll([15.3, 3.15])], t=.3), dict(name="REBOCADOR NORTE", mmsi="000000104", type="Tug", sog=5, len=32, path=[ll(mv(CC, 98, .2)), ll(mv(B, 278, .5))], t=.1)]
S0 = [19.0, 3.4]; SM = [[*ll(S0), "WAITING POSITION", 8, .1, .5], [*ll([15.5, 2.95]), "PILOT BOARDING", 6, .1, .5], [*ll(FW), "FAIRWAY BUOY", 8, .05, .5], [*ll(B), "CHANNEL BEND", 8, .05, .5], [*ll(CC), "INNER CHANNEL", 5, .05, .5], [*ll(T), "TURNING BASIN", 3, .05, .15]]
base = dict(pack="pe", fict=True, name="Porto Esperança · Training port (fictional)", desc="", gen=False, lon0=LON0, lat0=LAT0, lon1=ll([WX, 0])[0], lat1=ll([0, WY])[1], C=C, WX=WX, WY=WY, iala="B", tz=-3, start=dict(lon=ll(S0)[0], lat=ll(S0)[1], hdg=263, port="Sea"), dest="Porto Esperança", sample=SM, cells=cells, general=gen, shoals=[], peaks=[], drg=[], feat=dict(obj=O, areas=AR, lines=LN, names=NM, drg=[]), ais=AIS, aio=[], enc=enc,
            credit="Fictional port. Coastline, depths, buoys, lights and traffic were invented by ECADEMY for training. No official chart was used.")
open(f"{OUT}/base.gz", "wb").write(gzip.compress(json.dumps(base, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0))
mb = sum(os.path.getsize(f"{OUT}/{f}") for f in os.listdir(OUT)) / 1e6; J = [p for p in json.load(open(f"{A}/ecdis_packs.json")) if p["id"] != "pe"]
J.insert(0, dict(id="pe", gen=False, name="Porto Esperança · Training port (fictional)", desc="Brazilian-style approach made for practice, IALA Region B: dredged channel 15.0 m, leading line 304°, bend to 278°, cardinal marks, wreck, pilot station. Every depth, buoy and light is invented.", group="Training port (fictional)", cells=len(cells), start="Sea", dest="Porto Esperança", mb=round(mb, 1)))
json.dump(J, open(f"{A}/ecdis_packs.json", "w"), separators=(",", ":"), ensure_ascii=False); print(len(O), "objects", round(mb, 2), "MB", [(c["id"], c["nx"], c["ny"]) for c in cells])
