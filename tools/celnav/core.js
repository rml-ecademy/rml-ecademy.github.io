// Celestial navigation core: training almanac data and the working of a Sun sight, done the way a student does it
// (table values rounded to 0.1', then added). Pure functions, no page access.
var CN = (function () {
  var R = Math.PI / 180, r1 = function (x) { return Math.round(x * 10) / 10; };
  // SUN, 2027 March 14 (Sunday), hourly: [GHA, Dec] in arcminutes (Dec negative = South). Row 24 = 00h next day.
  var ALM = { date: '2027 MARCH 14 (SUN.)', sd: 16.1, d: 1.0,
    rows: [[10659.1,-162.4],[11559.3,-161.4],[12459.5,-160.4],[13359.7,-159.5],[14259.8,-158.5],[15160.0,-157.5],[16060.2,-156.5],[16960.3,-155.5],[17860.5,-154.5],[18760.7,-153.5],[19660.9,-152.6],[20561.0,-151.6],[21461.2,-150.6],[761.4,-149.6],[1661.5,-148.6],[2561.7,-147.6],[3461.9,-146.6],[4362.1,-145.6],[5262.2,-144.7],[6162.4,-143.7],[7062.6,-142.7],[7962.8,-141.7],[8862.9,-140.7],[9763.1,-139.7],[10663.3,-138.7]] };
  var SIGHTS = [
    { id: 1, name: 'Sight 1: morning Sun', ship: 'MV ECADEMY', body: "Sun, lower limb", zt: [8, 44, 2], zd: -8, dr: [15 + 12.0 / 60, 118 + 15.0 / 60], he: 20, ie: 2.4, hs: 34 + 29.4 / 60, label: '0844' },
    { id: 2, name: 'Sight 2: afternoon Sun', ship: 'MV ECADEMY', body: "Sun, lower limb", zt: [15, 21, 8], zd: -8, dr: [16 + 8.0 / 60, 117 + 8.0 / 60], he: 20, ie: 2.4, hs: 41 + 33.3 / 60, label: '1521' }
  ];
  function dip(he) { return r1(1.76 * Math.sqrt(he)); }
  function refr(h) { return 1 / Math.tan((h + 7.31 / (h + 4.4)) * R); }
  function mainLL(h) { return r1(16.15 - refr(h) + 0.147 * Math.cos(h * R)); }       // Sun, lower limb, Oct-Mar
  // critical table: [apparent altitude where the value starts (arcmin), LL correction]
  var CRIT = (function () { var out = [], last = null; for (var m = 600; m <= 5400; m++) { var c = mainLL(m / 60); if (c !== last) { out.push([m, c]); last = c; } } return out; })();
  function incr(m, s) { return r1((m * 60 + s) * 15 / 60); }                          // arcminutes
  function dcorr(d, m) { return r1(d * (m + 0.5) / 60); }
  function hcz(lat, dec, lha) {                                                        // degrees in, [Hc deg, Z deg 0-180 from the elevated pole]
    var sL = Math.sin(lat * R), cL = Math.cos(lat * R), sD = Math.sin(dec * R), cD = Math.cos(dec * R);
    var sh = sL * sD + cL * cD * Math.cos(lha * R), hc = Math.asin(sh) / R;
    var z = Math.acos(Math.max(-1, Math.min(1, (sD - sL * sh) / (cL * Math.cos(hc * R))))) / R;
    return [hc, z];
  }
  // sight reduction table entry (training table worked from the same formula): whole Lat, whole LHA, whole Dec -> Hc (0.1'), d (0.1'), Z (0.1 deg)
  function tab(lat, lha, decWhole, sgn) {            // sgn: -1 contrary name, +1 same name
    var a = hcz(lat, sgn * decWhole, lha), b = hcz(lat, sgn * (decWhole + 1), lha);
    var h0 = r1(a[0] * 60), h1 = r1(b[0] * 60);
    return { hc: h0, d: r1(h1 - h0), z: r1(a[1]) };
  }
  function solve(sc) {
    var o = {}, t = sc.zt;
    var secs = t[0] * 3600 + t[1] * 60 + t[2] + sc.zd * 3600; o.dayShift = secs < 0 ? -1 : secs >= 86400 ? 1 : 0; secs = (secs + 86400) % 86400;
    o.ut = [Math.floor(secs / 3600), Math.floor(secs % 3600 / 60), secs % 60];
    // altitude
    o.ieCorr = -sc.ie; o.dip = dip(sc.he); o.app = r1(sc.hs * 60 + o.ieCorr - o.dip);          // arcmin
    o.main = mainLL(o.app / 60); o.ho = r1(o.app + o.main);
    // almanac
    var row = ALM.rows[o.ut[0]], nxt = ALM.rows[o.ut[0] + 1];
    o.ghaH = row[0]; o.incr = incr(o.ut[1], o.ut[2]); o.gha = r1((o.ghaH + o.incr) % 21600);
    o.decH = row[1]; o.dSign = Math.abs(nxt[1]) > Math.abs(row[1]) ? 1 : -1; o.dCorr = dcorr(ALM.d, o.ut[1]);
    o.dec = r1(Math.abs(o.decH) + o.dSign * o.dCorr) * (o.decH < 0 ? -1 : 1);                  // arcmin, signed
    o.same = (o.dec >= 0) === (sc.dr[0] >= 0);
    // calculator method, from the DR
    o.lonM = r1(sc.dr[1] * 60); o.lha = r1(((o.gha + o.lonM) % 21600 + 21600) % 21600);
    var c = hcz(sc.dr[0], o.dec / 60, o.lha / 60);
    o.hc = r1(c[0] * 60); o.z = r1(c[1]); o.zn = r1(o.lha > 10800 ? o.z : 360 - o.z);
    o.a = r1(o.ho - o.hc); o.toward = o.a >= 0;
    // tables method, from an assumed position
    o.aLat = Math.round(sc.dr[0]);
    var want = Math.round((o.gha + sc.dr[1] * 60) / 60);                                       // whole LHA nearest
    o.aLonM = r1(want * 60 - o.gha); o.tLha = ((want % 360) + 360) % 360;
    var dw = Math.floor(Math.abs(o.dec) / 60), dm = r1(Math.abs(o.dec) - dw * 60), sg = o.same ? 1 : -1;
    o.decW = dw; o.decM = dm; o.t0 = tab(o.aLat, o.tLha, dw, sg); o.t1 = tab(o.aLat, o.tLha, dw + 1, sg);
    o.tCorr = r1(o.t0.d * dm / 60); o.tHc = r1(o.t0.hc + o.tCorr);
    o.tZ = r1(o.t0.z + (o.t1.z - o.t0.z) * dm / 60); o.tZn = r1(o.tLha > 180 ? o.tZ : 360 - o.tZ);
    o.tA = r1(o.ho - o.tHc); o.tToward = o.tA >= 0;
    return o;
  }
  return { ALM: ALM, SIGHTS: SIGHTS, CRIT: CRIT, dip: dip, mainLL: mainLL, incr: incr, dcorr: dcorr, hcz: hcz, tab: tab, solve: solve, r1: r1 };
})();
if (typeof module !== 'undefined') module.exports = CN;
