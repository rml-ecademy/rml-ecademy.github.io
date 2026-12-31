#!/usr/bin/env python3
"""ECADEMY ECDIS: real depths in the chart packs.
Source: SRTM30_PLUS (30 arc-second global topography and bathymetry; Scripps Institution of Oceanography, UCSD; Becker et al. 2009),
from the PNG tiles of github.com/jaanga (R + 256*G, int16 metres), put together as one global grid.
In waters that the grid does not resolve (rivers, docks, closed harbours) the depth stays SIMULATED (flag c.sim = share of such water).
usage: real_depth.py <global.npy> <dir with the packs before this step> <pack ...>"""
import sys, json, gzip, os, math
import numpy as np
from scipy import ndimage
from skimage import measure
from shapely.geometry import LineString
import smooth_depth as SD
G = np.load(sys.argv[1], mmap_mode="r"); SRC = sys.argv[2]; A = os.path.join(SD.HERE, "..", "assets")
def cells(pid, d, raw):
    C, L0, B0 = d["C"], d["lon0"], d["lat0"]; blobs = []; real_all = tot = 0
    for c, off in zip(d["cells"], d["offs"]):
        nx, ny, res = c["nx"], c["ny"], c["res"]; q0 = SD.decode(raw[off:off + nx * ny * 2], nx * ny).reshape(ny, nx); Ln = q0 == SD.LAND_Q
        lon = L0 + (c["x0"] + np.arange(nx) * res) / 60 / C; lat = B0 + (c["y0"] + np.arange(ny) * res) / 60
        # source window (0.5 NM grid) with a margin
        m = 40; i0 = int(math.floor((lon[0] + 180) * 120)) - m; i1 = int(math.ceil((lon[-1] + 180) * 120)) + m; j0 = max(0, int(math.floor((90 - lat[-1]) * 120)) - m); j1 = min(21600, int(math.ceil((90 - lat[0]) * 120)) + m)
        S = G[j0:j1][:, np.arange(i0, i1) % 43200].astype(np.float32); wet = S < -.5; Z = np.where(wet, -S, 0.)
        # light smoothing: whole metres on a flat shelf give stair-step contours
        k = lambda s: (ndimage.gaussian_filter(Z, s), ndimage.gaussian_filter(wet.astype(np.float32), s)); a, w = k(.8); Zs = a / np.maximum(w, 1e-3)
        a4, w4 = k(4); far = a4 / np.maximum(w4, 1e-3); a12, w12 = k(14); far = np.where(w4 > .04, far, a12 / np.maximum(w12, 1e-3)); conf = np.clip((w - .25) / .5, 0, 1); Zs = Zs * np.clip(w / .3, 0, 1) + far * (1 - np.clip(w / .3, 0, 1))
        yy = (90 - lat) * 120 - .5 - j0; xx = (lon + 180) * 120 - .5 - i0; YY, XX = np.meshgrid(yy, xx, indexing="ij"); s = max(1, 0)
        if res >= .9: Zq, Cq = ndimage.uniform_filter(Zs, 2), conf
        else: Zq, Cq = Zs, conf
        up = lambda q, o: ndimage.map_coordinates(q, [YY, XX], order=o, mode="nearest"); D = np.maximum(up(Zq, 3 if res < .4 else 1), .3); K = np.clip(up(Cq, 1), 0, 1); Wa = np.clip(up(np.clip(w12 / .05, 0, 1), 1), 0, 1)
        d1 = ndimage.distance_transform_edt(~Ln) * res if Ln.any() else np.full(Ln.shape, 99.)
        X, Y = np.meshgrid(c["x0"] + np.arange(nx) * res, c["y0"] + np.arange(ny) * res); wob = 1 + .16 * np.sin(X * 2.3 + 1.7 * np.sin(Y * 1.9)) * np.cos(Y * 2.7 + 1.3 * np.sin(X * 1.1)) + .07 * np.sin(X * 7.1 + 2 * np.sin(Y * 5.3)) * np.sin(Y * 6.1)
        # closed waters: simulated, a little shallower than the sea outside, deeper in the middle
        sh = np.minimum(np.clip(D, 6, 15) * wob, 1.5 + 80 * d1); D = D * K + sh * (1 - K)
        if res < .4:   # beach: the real grid stops half a mile from the shore
            t = np.clip(d1 / .3, 0, 1); D = np.where(d1 < .3, np.minimum(D, .8 + D * np.power(t, .8) * (.85 + .15 * wob)), D)
        if pid == "ph" and res < .3:   # the Mactan Channel is narrower than the grid: the training depths of the channel stay
            LO, LA = np.meshgrid(lon, lat); w_ = np.clip(np.minimum(np.minimum(LO - 123.885, 124.03 - LO), np.minimum(LA - 10.27, 10.365 - LA)) / .012, 0, 1); D = np.where(w_ > 0, np.maximum(D, (q0 / 10. - 10) * w_), D)
        D = np.where(Ln, 0, np.maximum(D, .7))
        blobs.append(SD.encode(D, Ln)); wt = ~Ln; tot += wt.sum() * res * res; real_all += (K * wt).sum() * res * res; c["real"] = round(float(K[wt].mean()), 2) if wt.any() else 1
        cont = {}; dd = np.where(Ln, -5. if res > .1 else 0., D); tol = res * (.35 if c["band"] >= 3 else .45); mn = {1: 14, 2: 12, 3: 12, 4: 16, 5: 16}[c["band"]]
        for L in SD.BAND_LEVELS[c["band"]]:
            if L == 0: continue
            ls = []
            for q in measure.find_contours(dd, L):
                if len(q) < mn: continue
                p = LineString([(c["x0"] + a_[1] * res, c["y0"] + a_[0] * res) for a_ in q]).simplify(tol); ls.append([round(v, 3 if res < .1 else 2) for t_ in p.coords for v in t_])
            if ls: cont[str(L)] = ls
        c["cont"] = cont
    return blobs, real_all / max(tot, 1)
if __name__ == "__main__":
    for pid in sys.argv[3:]:
        q = "" if pid == "ph" else pid + "_"; d = json.loads(gzip.open(f"{SRC}/ecdis_{q}chart.gz").read()); raw = gzip.open(f"{SRC}/ecdis_{q}depth.gz").read()
        if "offs" not in d: d["offs"] = [0] + [int(v) for v in np.cumsum([c["nx"] * c["ny"] * 2 for c in d["cells"]])[:-1]]
        blobs, sh = cells(pid, d, raw); off = 0; d["offs"] = []
        for b in blobs: d["offs"].append(off); off += len(b)
        d["shoals"] = []; d["bathy"] = "SRTM30_PLUS"; d["credit"] = d.get("credit", "") + " Depths: SRTM30_PLUS, Scripps Institution of Oceanography (30 arc-second grid); closed harbours and rivers simulated."
        a = gzip.compress(json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), 9, mtime=0); b = gzip.compress(b"".join(blobs), 9, mtime=0)
        open(f"{A}/ecdis_{q}chart.gz", "wb").write(a); open(f"{A}/ecdis_{q}depth.gz", "wb").write(b); print(pid, f"real {sh:.2f}", "chart KB", len(a) // 1024, "depth KB", len(b) // 1024, flush=True)
