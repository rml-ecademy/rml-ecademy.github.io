#!/usr/bin/env python3
"""ECADEMY ECDIS: real aids to navigation for every regional chart pack.
Lights: NGA List of Lights, Pub. 110-116 (US Government, public domain), as published in ngageoint/marlin-android.
Buoys, beacons, traffic schemes, anchorages, wrecks: OpenStreetMap / OpenSeaMap (ODbL), live from the Overpass API.
usage: real_all.py <lights.json> <cache dir> [pack ...]   ->  assets/ecdis_real_<pack>.gz"""
import json, gzip, os, re, sys, time, math, urllib.parse, urllib.request
import osm_seamarks as S
A = os.path.join(S.HERE, "..", "assets"); LJ, CA = sys.argv[1:3]; os.makedirs(CA, exist_ok=True)
PK = [p for p in json.load(open(os.path.join(A, "ecdis_packs.json"))) if not p["gen"]]
if len(sys.argv) > 3: PK = sorted((p for p in PK if p["id"] in sys.argv[3:]), key=lambda p: sys.argv.index(p["id"]))
URLS = ["https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"]
def ask(q, tag):
    fn = os.path.join(CA, tag + ".json.gz")
    if os.path.exists(fn): return json.load(gzip.open(fn))
    last = None
    for a in range(60):
        try:
            r = urllib.request.Request(URLS[a % 2], data=urllib.parse.urlencode({"data": q}).encode(), headers={"User-Agent": S.UA})
            js = json.loads(urllib.request.urlopen(r, timeout=120).read())
            if "error" in js.get("remark", "").lower(): raise ValueError(js["remark"][:100])
            gzip.open(fn, "wt").write(json.dumps(js, separators=(",", ":"))); print('  ok', tag, a, len(js['elements']), flush=True); time.sleep(2); return js
        except Exception as e:
            last = e; E = str(e)[:60]
            if a % 10 == 0: print('  ..', tag, a, E, flush=True)
            time.sleep(7)
    raise RuntimeError(f"{tag}: {last}")
def dms(s):
    m = re.findall(r"(\d+)°\s*(\d+)?'?\s*([\d.]+)?\"?\s*([NSEW])", s.replace("\n", " "))
    if len(m) != 2: return None
    v = [(int(d) + int(a or 0) / 60 + float(b or 0) / 3600) * (-1 if h in "SW" else 1) for d, a, b, h in m]; return v[1], v[0]
def nga():
    out = {}
    for x in json.load(open(LJ))["ngalol"]:
        if x["removeFromList"] == "Y" or not x["position"] or not x["characteristic"]: continue
        p = dms(x["position"]); ch = x["characteristic"].strip().split("\n"); nm = re.sub(r"\s+", " ", re.sub(r"^[-\s]+", "", x["name"] or "")).strip(" .")
        if not p or not nm or re.search(r"RACON|AVIATION|AERO|buoy", nm, re.I) or not re.match(r"(L\.?Fl|Fl|F|Oc|Q|V\.?Q|U\.?Q|I\.?Q|Iso|Al|Mo|Dir)", ch[0]): continue
        c = ch[0].strip().replace("L.Fl.", "LFl.").replace("V.Q.", "VQ."); cols = [q for q in re.findall(r"[WRGY](?=\.|$)", c)]; body = re.sub(r"(?:[WRGY]\.)+$", "", c + ("" if c.endswith(".") else ".")); body = body.replace(".(", "(").rstrip("."); body = body.replace(".", " ")
        per = next((re.search(r"period\s+([\d.]+)\s*s", q) for q in ch if "period" in q), None); rg = [int(float(q)) for q in re.findall(r"\d+(?:\.\d+)?", x["range"] or "")]; ht = re.findall(r"\d+", x["heightFeetMeters"] or ""); ht = ht[-1] if len(ht) > 1 else ""
        k = (x["featureNumber"], round(p[0], 4), round(p[1], 4)); o = out.setdefault(k, dict(lo=p[0], la=p[1], nm=nm, body=body, cols=[], per=per.group(1).rstrip("0").rstrip(".") if per and "." in per.group(1) else per.group(1) if per else "", rg=0, ht=ht, ref=(x["featureNumber"] or "").replace("\n", " / "), vol=x["volumeNumber"], st=re.sub(r"\s+", " ", x["structure"] or "").strip(), yr=x["noticeYear"]))
        o["rg"] = max([o["rg"]] + rg); o["ht"] = o["ht"] or ht
        for q in cols:
            if q not in o["cols"]: o["cols"].append(q)
    return list(out.values())
NG = nga(); print("NGA lights", len(NG), flush=True)
WIDE = "^(separation_.*|light_major|light_vessel|light_float|buoy_safe_water|buoy_cardinal|buoy_isolated_danger|beacon_cardinal|beacon_isolated_danger|pilot_boarding|anchorage)$"
for p in PK:
    i = p["id"]; d = json.loads(gzip.open(os.path.join(A, f"ecdis_{i}_chart.gz")).read()); C, L0, B0 = d["C"], d["lon0"], d["lat0"]; bb = (L0, B0, d["lon1"], d["lat1"])
    bx = [(L0 + c["box"][0] / 60 / C, B0 + c["box"][1] / 60, L0 + c["box"][2] / 60 / C, B0 + c["box"][3] / 60) for c in d["cells"] if c["band"] == 4]
    q = lambda s, b: f'nwr["seamark:type"{s}]({b[1]:.4f},{b[0]:.4f},{b[3]:.4f},{b[2]:.4f});'
    els = {}; base = ""
    js = ask(f'[out:json][timeout:90];{q(chr(126) + chr(34) + WIDE + chr(34), bb)}out body geom;', i + "_wide")
    for e in js["elements"]: els[(e["type"], e["id"])] = e
    base = js["osm3s"]["timestamp_osm_base"]
    for k in range(0, len(bx), 10):
        for e in ask("[out:json][timeout:90];(" + "".join(q("", b) for b in bx[k:k + 10]) + ");out body geom;", f"{i}_b{k}")["elements"]: els[(e["type"], e["id"])] = e
    R = S.convert(dict(elements=list(els.values())), "B" if d["iala"] == "B" else "A", bb)
    ap = lambda lo, la: any(b[0] <= lo <= b[2] and b[1] <= la <= b[3] for b in bx)
    lit = [(o["lon"], o["lat"]) for o in R["obj"] if o.get("chr")]; grid = {}
    for lo, la in lit: grid.setdefault((int(lo * 20), int(la * 20)), []).append((lo, la))
    n = 0
    for g in NG:
        lo, la = g["lo"], g["la"]
        if not (bb[0] <= lo <= bb[2] and bb[1] <= la <= bb[3]): continue
        cl = math.cos(math.radians(la)); gx, gy = int(lo * 20), int(la * 20)
        if any(math.hypot((a - lo) * cl, b - la) * 60 < .12 for u in (-1, 0, 1) for v in (-1, 0, 1) for a, b in grid.get((gx + u, gy + v), [])): continue
        chs = " ".join(q for q in (g["body"], "".join(g["cols"]), g["per"] + "s" if g["per"] else "", (g["ht"] + "m") if g["ht"] else "", f"{g['rg']}M" if g["rg"] else "") if q); mj = g["rg"] >= 15
        o = dict(c="LIGHTS", lon=round(lo, 5), lat=round(la, 5), name=g["nm"], chr=chs, col=(g["cols"] or ["W"])[0], major=mj, att={"LITCHR": chs, "SORIND": f"NGA List of Lights, {g['vol'].title()}, No. {g['ref']}"}, why=("Major light: identify it by its character and check it against the List of Lights." if mj else "Light from the List of Lights: count the flashes and time the period."), src="nga")
        if g["st"]: o["att"]["INFORM"] = g["st"][:90]
        if not mj: o["scamin"] = 700000 if g["rg"] >= 8 else 160000
        R["obj"].append(o); n += 1
    for o in R["obj"]:   # keep the file small: the notes are the same for each class, the program adds them
        o.pop("osm", None)
        if o.get("src") == "osm" and not ap(o["lon"], o["lat"]) and o["c"] != "LIGHTS": o["scamin"] = 260000
    from collections import Counter
    cs = Counter(o["c"] for o in R["obj"]); why = {}
    for k in ("obj", "areas", "lines"):
        for o in R[k]: o["w"] = why.setdefault(o.pop("why", ""), len(why))
    w = dict(date=base, lights="NGA List of Lights", why=[k for k, _ in sorted(why.items(), key=lambda q: q[1])], **R)
    b = gzip.compress(json.dumps(w, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0); open(os.path.join(A, f"ecdis_real_{i}.gz"), "wb").write(b)
    print(i, len(b) // 1024, "KB", dict(cs), "NGA", n, "areas", dict(Counter(a["c"] for a in R["areas"])), "lines", len(R["lines"]), base, flush=True)
print("ALLDONE", flush=True)
