(function () {
  var $ = function (id) { return document.getElementById(id); }, R = Math.PI / 180, r1 = CN.r1, ALM = CN.ALM;
  var MIN = '−', P = '′', DG = '°';
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  function fdm(m) { m = Math.abs(r1(m)); var d = Math.floor(m / 60 + 1e-9), mm = r1(m - d * 60); if (mm >= 60) { d++; mm = 0; } return d + DG + ' ' + (mm < 10 ? '0' : '') + mm.toFixed(1) + P; }
  function fsm(m) { return (m < 0 ? MIN : '+') + Math.abs(m).toFixed(1) + P; }
  function fh(m, pos, neg) { return fdm(m) + ' ' + (m >= 0 ? pos : neg); }
  function fz(z) { var s = z.toFixed(1); return (z < 100 ? (z < 10 ? '00' : '0') : '') + s + DG; }
  function hms(a) { return p2(a[0]) + 'h ' + p2(a[1]) + 'm ' + p2(a[2]) + 's'; }
  var review = /[?&]review=1/.test(location.search);
  var store = { sight: 0, done: { 1: [], 2: [] } };
  try { var sv = JSON.parse(localStorage.getItem('ecademy.celnav.v1') || 'null'); if (sv && sv.done) store = sv; } catch (e) {}
  function save() { try { localStorage.setItem('ecademy.celnav.v1', JSON.stringify(store)); } catch (e) {} }
  var sc, o, cur = 0, demoT = [], fails = 0, plot = null;

  // ---------- reference tables ----------
  function tDip(he) { var h = '<table class="t"><caption>DIP (height of eye)</caption><tr><th>Ht. of eye</th><th>Corr.</th></tr>'; for (var m = he - 4; m <= he + 4; m += 1) h += '<tr data-h="dip' + m + '"><td>' + m.toFixed(1) + ' m</td><td>' + fsm(-CN.dip(m)) + '</td></tr>'; return h + '</table>'; }
  function tMain(app) { var C = CN.CRIT, i = 0; while (i < C.length - 1 && C[i + 1][0] <= app) i++; var h = '<table class="t"><caption>SUN, OCT. to MAR. (altitude correction)</caption><tr><th>App. Alt.</th><th>Lower Limb</th><th>Upper Limb</th></tr>';
    for (var k = Math.max(0, i - 3); k <= Math.min(C.length - 2, i + 3); k++) h += '<tr data-h="main' + (k === i ? 'X' : k) + '"><td>' + fdm(C[k][0]) + ' to ' + fdm(C[k + 1][0]) + '</td><td>' + fsm(C[k][1]) + '</td><td>' + fsm(r1(C[k][1] - 32.3)) + '</td></tr>'; return h + '</table>'; }
  function tDaily() { var h = '<table class="t"><caption>' + ALM.date + ' &nbsp; SUN</caption><tr><th>UT</th><th>GHA</th><th>Dec</th></tr>'; for (var i = 0; i < 24; i++) { var r = ALM.rows[i]; h += '<tr data-h="day' + i + '"><td>' + p2(i) + '</td><td>' + fdm(r[0]) + '</td><td>' + (r[1] < 0 ? 'S ' : 'N ') + fdm(r[1]) + '</td></tr>'; } return h + '<tr><td colspan="3" style="text-align:center">SD ' + ALM.sd.toFixed(1) + P + ' &nbsp;&nbsp; d ' + ALM.d.toFixed(1) + P + '</td></tr></table>'; }
  function tIncr(m, s) { var a = Math.max(0, Math.min(52, s - 4)), h = '<table class="t"><caption>INCREMENTS &nbsp; ' + p2(m) + ' m</caption><tr><th>' + p2(m) + 'm &nbsp; s</th><th>SUN</th></tr>'; for (var i = a; i <= a + 8; i++) h += '<tr data-h="inc' + i + '"><td>' + p2(i) + '</td><td>' + fdm(CN.incr(m, i)) + '</td></tr>'; return h + '</table>'; }
  function tDcorr(m) { var h = '<table class="t"><caption>d CORRECTION &nbsp; ' + p2(m) + ' m</caption><tr><th>d</th><th>Corr.</th></tr>'; for (var d = 0.8; d < 1.25; d += 0.1) h += '<tr data-h="d' + Math.round(d * 10) + '"><td>' + d.toFixed(1) + P + '</td><td>' + CN.dcorr(d, m).toFixed(1) + P + '</td></tr>'; return h + '</table>'; }
  function tSight() { var sg = o.same ? 1 : -1, L = o.aLat, h = '<table class="t"><caption>SIGHT REDUCTION TABLE &nbsp; LHA ' + o.tLha + DG + ' &nbsp; LATITUDE ' + (o.same ? 'SAME NAME AS' : 'CONTRARY NAME TO') + ' DECLINATION</caption><tr><th rowspan="2">Dec</th>';
    for (var l = L - 1; l <= L + 1; l++) h += '<th colspan="3">Lat ' + l + DG + '</th>'; h += '</tr><tr>'; for (l = 0; l < 3; l++) h += '<th>Hc</th><th>d</th><th>Z</th>'; h += '</tr>';
    for (var d = Math.max(0, o.decW - 2); d <= o.decW + 2; d++) { h += '<tr><td>' + d + DG + '</td>'; for (l = L - 1; l <= L + 1; l++) { var t = CN.tab(l, o.tLha, d, sg), k = l === L ? (d === o.decW ? 'X' : d === o.decW + 1 ? 'Y' : '') : ''; h += '<td data-h="sr' + k + '">' + fdm(t.hc) + '</td><td data-h="sr' + k + '">' + fsm(t.d) + '</td><td data-h="sr' + k + '">' + t.z.toFixed(1) + DG + '</td>'; } h += '</tr>'; }
    return h + '<tr><td colspan="10" style="text-align:left">N. Lat: LHA greater than 180' + DG + ', Zn = Z &nbsp;&nbsp; LHA less than 180' + DG + ', Zn = 360' + DG + ' ' + MIN + ' Z</td></tr></table>'; }
  function svgLHA() { var cx = 120, cy = 120, r = 82, pt = function (a, rr) { return [cx + rr * Math.sin(a * R), cy - rr * Math.cos(a * R)]; };
    var ship = (360 - sc.dr[1]) % 360, sun = o.gha / 60, lha = o.lha / 60, g = pt(0, r), s = pt(ship, r), u = pt(sun, r), a0 = pt(ship, 52), a1 = pt(sun, 52);
    var ln = function (q, c, w, d) { return '<line x1="' + cx + '" y1="' + cy + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '"' + (d ? ' stroke-dasharray="5 4"' : '') + '/>'; };
    var tx = function (q, t, c) { var k = pt(q, r + 17); return '<text x="' + k[0].toFixed(1) + '" y="' + (k[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + c + '">' + t + '</text>'; };
    return '<svg viewBox="0 0 240 240" width="240" height="240" role="img" aria-label="The Earth seen from above the North Pole, showing Greenwich, the ship and the Sun"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f4f7fa" stroke="#111820" stroke-width="1.5"/>' +
      ln(g, '#111820', 1.5, 1) + ln(s, '#1f5fb4', 2.5) + ln(u, '#b8860b', 2.5) +
      '<path d="M' + a0[0].toFixed(1) + ' ' + a0[1].toFixed(1) + ' A52 52 0 ' + (lha > 180 ? 1 : 0) + ' 1 ' + a1[0].toFixed(1) + ' ' + a1[1].toFixed(1) + '" fill="none" stroke="#a6321f" stroke-width="3"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="#111820"/><text x="' + (cx + 7) + '" y="' + (cy + 15) + '" font-size="11" fill="#566473">N Pole</text>' +
      tx(0, 'Greenwich', '#111820') + tx(ship, 'Ship', '#1f5fb4') + tx(sun, 'Sun', '#8a6508') +
      '<text x="' + cx + '" y="232" text-anchor="middle" font-size="11.5" fill="#a6321f" font-weight="700">Red arc: LHA, measured westward from the ship to the Sun</text></svg>'; }

  // ---------- steps ----------
  var lat = function () { return fh(sc.dr[0] * 60, 'N', 'S'); }, lon = function () { return fh(sc.dr[1] * 60, 'E', 'W'); };
  var STEPS = [
    { nav: 'The sight', title: 'The sight', body: function () { return '<p>The officer of the watch has just brought the Sun down to the horizon with the sextant. One sight gives one <b>line of position (LOP)</b>. The ship is somewhere on that line.</p>' +
        '<h3>What was written down at the moment of the sight</h3><dl class="given"><dt>Ship</dt><dd>' + sc.ship + ', 14 March 2027</dd><dt>Body</dt><dd>' + sc.body + '</dd><dt>Ship’s time (ZT)</dt><dd>' + hms(sc.zt) + ' &nbsp; ZD ' + (sc.zd < 0 ? MIN : '+') + Math.abs(sc.zd) + '</dd><dt>DR position</dt><dd>' + lat() + ' &nbsp; ' + lon() + '</dd><dt>Sextant altitude (Hs)</dt><dd>' + fdm(sc.hs * 60) + '</dd><dt>Index error</dt><dd>' + sc.ie.toFixed(1) + P + ' ON the arc</dd><dt>Height of eye</dt><dd>' + sc.he.toFixed(1) + ' m</dd></dl>' +
        (sc.id === 1 ? '<p class="note">This is the same Sun you bring down in the 3D Sextant trainer. The reading there is ' + fdm(sc.hs * 60) + '.</p>' : '<p><b>Sight 2 is yours.</b> There is no sample first. Work it the same way as Sight 1.</p>') +
        '<h3>The road from the sight to the line</h3><p>1. Change ship’s time to UT.<br>2. Correct the sextant altitude to get Ho, the true altitude.<br>3. Take the Sun’s GHA and Dec from the almanac.<br>4. Find the LHA.<br>5. Work out Hc and Zn, the altitude and bearing the Sun <i>should</i> have at the DR.<br>6. Compare Ho with Hc. The difference is the intercept.<br>7. Plot the line of position.<br>8. Do the same sight with the tables.</p>' +
        (sc.id === 1 ? '<div class="rule">In every step the guide shows a sample first. Then you copy it yourself. When every box is green, press Next.</div>' : ''); } },
    { nav: 'Time', title: 'Step 1: Ship’s time to UT', body: function () { return '<p><b>What it is.</b> The almanac lists the Sun for every hour of UT, the time at Greenwich. The ship’s clock keeps zone time (ZT).</p><p><b>What to do.</b> Add the zone description (ZD) to the ship’s time. In East longitude the ZD is minus, so you subtract.</p><div class="rule">UT = ZT + ZD &nbsp;&nbsp; Longitude East, Greenwich time least.</div><dl class="given"><dt>Ship’s time (ZT)</dt><dd>' + hms(sc.zt) + '</dd><dt>Zone description</dt><dd>' + (sc.zd < 0 ? MIN : '+') + Math.abs(sc.zd) + ' h</dd></dl>'; },
      fields: function () { return [{ label: 'UT (14 March)', t: 'hms', a: o.ut, msg: 'Take ' + Math.abs(sc.zd) + ' hours away from the ship’s time. Minutes and seconds stay the same.' }]; },
      worked: function () { return ['ZT &nbsp; ' + hms(sc.zt), 'ZD &nbsp; ' + MIN + ' ' + p2(Math.abs(sc.zd)) + 'h', '<b>UT &nbsp; ' + hms(o.ut) + '</b> on 14 March']; },
      form: function () { return [['UT', hms(o.ut)]]; } },
    { nav: 'Altitude', title: 'Step 2: Correct the sextant altitude', body: function () { return '<p><b>What it is.</b> The sextant reading (Hs) is not yet the true altitude. Three things must be corrected.</p><p><b>Index error.</b> The error of the sextant itself. ON the arc, take it off. OFF the arc, put it on.</p><p><b>Dip.</b> Your eye is high above the sea, so the horizon you see is a little too low. Dip is always subtracted. Find it in the dip table with your height of eye.</p><p><b>Main correction.</b> The air bends the light, and you measured the bottom edge of the Sun, not its centre. One table corrects both. Enter it with the apparent altitude.</p><div class="rule">Hs &rarr; index error &rarr; dip = apparent altitude &rarr; main correction = Ho</div><div class="tabs">' + tDip(sc.he) + tMain(o.app) + '</div><dl class="given"><dt>Hs</dt><dd>' + fdm(sc.hs * 60) + '</dd><dt>Index error</dt><dd>' + sc.ie.toFixed(1) + P + ' ON the arc</dd><dt>Height of eye</dt><dd>' + sc.he.toFixed(1) + ' m</dd></dl>'; },
      fields: function () { return [
        { label: 'Index error correction', t: 'sm', a: o.ieCorr, msg: 'The error is ON the arc, so take it off: minus ' + sc.ie.toFixed(1) + P + '.' },
        { label: 'Dip', t: 'sm', a: -o.dip, msg: 'Look in the dip table at ' + sc.he.toFixed(1) + ' m. Dip is always minus.' },
        { label: 'Apparent altitude', t: 'dm', a: o.app, tol: 0.15, msg: 'Hs, minus the index error, minus the dip.' },
        { label: 'Main correction (lower limb)', t: 'sm', a: o.main, msg: 'Find the line of the table that holds your apparent altitude. Read the Lower Limb column. It is plus.' },
        { label: 'True altitude Ho', t: 'dm', a: o.ho, tol: 0.15, msg: 'Apparent altitude plus the main correction.' }]; },
      hl: function () { return ['dip' + sc.he, 'mainX']; },
      worked: function () { return ['Hs &nbsp; ' + fdm(sc.hs * 60), 'Index error &nbsp; ' + fsm(o.ieCorr) + ' &nbsp; (on the arc, take it off)', 'Dip for ' + sc.he.toFixed(1) + ' m &nbsp; ' + fsm(-o.dip), '<b>Apparent altitude &nbsp; ' + fdm(o.app) + '</b>', 'Main correction, lower limb &nbsp; ' + fsm(o.main), '<b>Ho &nbsp; ' + fdm(o.ho) + '</b>']; },
      form: function () { return [['Hs', fdm(sc.hs * 60)], ['Index error', fsm(o.ieCorr)], ['Dip', fsm(-o.dip)], ['App. alt.', fdm(o.app)], ['Main corr.', fsm(o.main)], ['Ho', fdm(o.ho)]]; } },
    { nav: 'Almanac', title: 'Step 3: The Sun from the almanac', body: function () { return '<p><b>What it is.</b> At every moment the Sun is straight above one spot on the Earth. The almanac gives that spot as <b>GHA</b> (how far west of Greenwich) and <b>Dec</b> (how far north or south of the equator).</p><p><b>Where the values are found.</b> The daily page gives GHA and Dec for the whole hour. The increments table gives the extra GHA for the minutes and seconds. The small d correction adjusts the Dec for the minutes.</p><p><b>UT of the sight:</b> ' + hms(o.ut) + '</p><div class="tabs"><div class="scroll">' + tDaily() + '</div>' + tIncr(o.ut[1], o.ut[2]) + tDcorr(o.ut[1]) + '</div><p class="note">Look at the Dec in the hour after yours. If it is getting smaller, the d correction is minus. If it is getting bigger, it is plus.</p>'; },
      fields: function () { return [
        { label: 'GHA for ' + p2(o.ut[0]) + 'h', t: 'dm', a: o.ghaH, tol: 0.05, msg: 'Daily page, the line for ' + p2(o.ut[0]) + ' hours, GHA column.' },
        { label: 'Increment for ' + p2(o.ut[1]) + 'm ' + p2(o.ut[2]) + 's', t: 'dm', a: o.incr, tol: 0.05, msg: 'Increments table for ' + p2(o.ut[1]) + ' minutes, the line for ' + p2(o.ut[2]) + ' seconds.' },
        { label: 'GHA of the Sun', t: 'dm', a: o.gha, tol: 0.15, msg: 'Add the hour value and the increment. If it is more than 360' + DG + ', take 360' + DG + ' away.' },
        { label: 'Dec for ' + p2(o.ut[0]) + 'h', t: 'dmh', a: o.decH, tol: 0.05, hs: ['N', 'S'], msg: 'Daily page, the same line, Dec column. Do not forget N or S.' },
        { label: 'd correction', t: 'sm', a: o.dSign * o.dCorr, msg: 'd is ' + ALM.d.toFixed(1) + P + '. Read the d correction table. The Dec is getting ' + (o.dSign < 0 ? 'smaller, so minus.' : 'bigger, so plus.') },
        { label: 'Dec of the Sun', t: 'dmh', a: o.dec, tol: 0.15, hs: ['N', 'S'], msg: 'Dec for the hour, with the d correction applied.' }]; },
      hl: function () { return ['day' + o.ut[0], 'inc' + o.ut[2], 'd' + Math.round(ALM.d * 10)]; },
      worked: function () { return ['GHA ' + p2(o.ut[0]) + 'h &nbsp; ' + fdm(o.ghaH), 'Increment ' + p2(o.ut[1]) + 'm ' + p2(o.ut[2]) + 's &nbsp; + ' + fdm(o.incr), '<b>GHA &nbsp; ' + fdm(o.gha) + '</b>', 'Dec ' + p2(o.ut[0]) + 'h &nbsp; ' + fh(o.decH, 'N', 'S'), 'd ' + ALM.d.toFixed(1) + P + ', Dec getting ' + (o.dSign < 0 ? 'smaller' : 'bigger') + ' &nbsp; ' + fsm(o.dSign * o.dCorr), '<b>Dec &nbsp; ' + fh(o.dec, 'N', 'S') + '</b>']; },
      form: function () { return [['GHA hour', fdm(o.ghaH)], ['Increment', fdm(o.incr)], ['GHA', fdm(o.gha)], ['Dec', fh(o.dec, 'N', 'S')]]; } },
    { nav: 'LHA', title: 'Step 4: Local hour angle (LHA)', body: function () { return '<p><b>What it is.</b> GHA is measured from Greenwich. You need the angle measured from <i>your own</i> meridian. That is the LHA: how far west of the ship the Sun is.</p><div class="rule">LHA = GHA + East longitude &nbsp;&nbsp; (GHA ' + MIN + ' West longitude)</div><div class="tabs">' + svgLHA() + '<div><dl class="given"><dt>GHA</dt><dd>' + fdm(o.gha) + '</dd><dt>DR longitude</dt><dd>' + lon() + '</dd></dl><p class="note">If the answer is more than 360' + DG + ', take 360' + DG + ' away.<br>LHA more than 180' + DG + ': the Sun is east of you (morning).<br>LHA less than 180' + DG + ': the Sun is west of you (afternoon).</p></div></div>'; },
      fields: function () { return [{ label: 'LHA', t: 'dm', a: o.lha, tol: 0.15, msg: 'Add the DR longitude to the GHA because the longitude is East.' }]; },
      worked: function () { var raw = r1(o.gha + o.lonM); return ['GHA &nbsp; ' + fdm(o.gha), 'Longitude East &nbsp; + ' + fdm(o.lonM)].concat(raw >= 21600 ? ['Sum &nbsp; ' + fdm(raw) + ' &nbsp; (more than 360' + DG + ', take 360' + DG + ' away)'] : []).concat(['<b>LHA &nbsp; ' + fdm(o.lha) + '</b> &nbsp; (' + (o.lha > 10800 ? 'more than 180' + DG + ', Sun to the east' : 'less than 180' + DG + ', Sun to the west') + ')']); },
      form: function () { return [['LHA', fdm(o.lha)]]; } },
    { nav: 'Hc and Zn', title: 'Step 5: Hc and Zn by calculator', body: function () { var dn = o.same ? '' : ' The Dec is ' + (o.dec < 0 ? 'South' : 'North') + ' and the latitude is ' + (sc.dr[0] >= 0 ? 'North' : 'South') + '. They have contrary names, so enter the Dec as a <b>minus</b> number.'; return '<p><b>What it is.</b> Hc is the altitude the Sun <i>would</i> have if the ship were exactly at the DR. Zn is the true bearing of the Sun from there.</p><p><b>Before you start.</b> Change every angle to decimal degrees: degrees + minutes &divide; 60.' + dn + '</p><div class="rule">sin Hc = sin Lat &times; sin Dec + cos Lat &times; cos Dec &times; cos LHA<br>cos Z = (sin Dec ' + MIN + ' sin Lat &times; sin Hc) &divide; (cos Lat &times; cos Hc)</div><dl class="given"><dt>Lat (DR)</dt><dd>' + lat() + ' = ' + sc.dr[0].toFixed(4) + DG + '</dd><dt>Dec</dt><dd>' + fh(o.dec, 'N', 'S') + ' = ' + (o.dec / 60).toFixed(4).replace('-', MIN) + DG + '</dd><dt>LHA</dt><dd>' + fdm(o.lha) + ' = ' + (o.lha / 60).toFixed(4) + DG + '</dd></dl><p class="note">North latitude: if LHA is more than 180' + DG + ', Zn = Z. If LHA is less than 180' + DG + ', Zn = 360' + DG + ' ' + MIN + ' Z.</p>'; },
      fields: function () { return [
        { label: 'Hc', t: 'dm', a: o.hc, tol: 0.35, msg: 'Work the first formula, press sin⁻¹, then change the decimal part to minutes (&times; 60).' },
        { label: 'Z', t: 'num', a: o.z, tol: 0.25, unit: DG, msg: 'Work the second formula and press cos⁻¹.' },
        { label: 'Zn (true bearing)', t: 'num', a: o.zn, tol: 0.25, unit: DG, msg: 'LHA is ' + (o.lha > 10800 ? 'more than 180' + DG + ', so Zn = Z.' : 'less than 180' + DG + ', so Zn = 360' + DG + ' ' + MIN + ' Z.') }]; },
      worked: function () { var L = sc.dr[0] * R, D = o.dec / 60 * R, H = o.lha / 60 * R, a = Math.sin(L) * Math.sin(D), b = Math.cos(L) * Math.cos(D) * Math.cos(H), hc = o.hc / 60, cz = (Math.sin(D) - Math.sin(L) * Math.sin(hc * R)) / (Math.cos(L) * Math.cos(hc * R)), f = function (x) { return x.toFixed(5).replace('-', MIN); };
        return ['sin Lat &times; sin Dec = ' + f(a), 'cos Lat &times; cos Dec &times; cos LHA = ' + f(b), 'sin Hc = ' + f(a + b) + ' &nbsp; so Hc = ' + hc.toFixed(4) + DG, '<b>Hc &nbsp; ' + fdm(o.hc) + '</b>', 'cos Z = ' + f(cz) + ' &nbsp; so Z = ' + o.z.toFixed(1) + DG, '<b>Zn &nbsp; ' + fz(o.zn) + '</b> &nbsp; (' + (o.lha > 10800 ? 'LHA more than 180' + DG + ', Zn = Z' : 'LHA less than 180' + DG + ', Zn = 360' + DG + ' ' + MIN + ' Z') + ')']; },
      form: function () { return [['Hc', fdm(o.hc)], ['Zn', fz(o.zn)]]; } },
    { nav: 'Intercept', title: 'Step 6: The intercept', body: function () { return '<p><b>What it is.</b> Hc is what the sextant <i>should</i> read at the DR. Ho is what it really read. The difference tells you how far the ship is from the DR, along the bearing of the Sun.</p><p><b>One minute of altitude is one nautical mile.</b></p><div class="rule">Intercept = Ho ' + MIN + ' Hc &nbsp;&nbsp; Ho more: TOWARD the Sun. &nbsp; Ho less: AWAY from the Sun.</div><p>Why? The closer you go to the spot under the Sun, the higher the Sun climbs. If you measured it higher than the DR says, you are nearer to it than the DR.</p><dl class="given"><dt>Ho</dt><dd>' + fdm(o.ho) + '</dd><dt>Hc</dt><dd>' + fdm(o.hc) + '</dd></dl>'; },
      fields: function () { return [{ label: 'Intercept', t: 'num', a: Math.abs(o.a), tol: 0.15, unit: 'NM', msg: 'Take the smaller altitude from the bigger one. The minutes are nautical miles.' }, { label: 'Direction', t: 'ch', a: o.toward ? 'Toward' : 'Away', opts: ['Toward', 'Away'], msg: 'Ho is ' + (o.toward ? 'more than Hc: toward.' : 'less than Hc: away.') }]; },
      worked: function () { return ['Ho &nbsp; ' + fdm(o.ho), 'Hc &nbsp; ' + fdm(o.hc), '<b>Intercept &nbsp; ' + Math.abs(o.a).toFixed(1) + ' NM ' + (o.toward ? 'TOWARD' : 'AWAY') + '</b> &nbsp; (Ho is ' + (o.toward ? 'more' : 'less') + ')']; },
      form: function () { return [['Intercept', Math.abs(o.a).toFixed(1) + ' NM ' + (o.toward ? 'toward' : 'away')]]; } },
    { nav: 'Plot', title: 'Step 7: Plot the line of position', custom: 'plot', body: function () { return '<p><b>What to do.</b> Three pencil strokes on the plotting sheet:</p><p>1. From the DR, draw the bearing of the Sun (Zn ' + fz(o.zn) + ').<br>2. Along that line, mark the intercept: ' + Math.abs(o.a).toFixed(1) + ' NM ' + (o.toward ? 'toward the Sun.' : 'away from the Sun, on the back of the line.') + '<br>3. Through that mark, draw a line at 90' + DG + ' to the bearing. That is the line of position.</p><canvas class="plot" id="plot" aria-label="Plotting sheet"></canvas><div class="pc"><span class="k">1. Bearing</span><div class="row"><button data-p="b-1">' + MIN + '1' + DG + '</button><button data-p="b-.1">' + MIN + '0.1' + DG + '</button><output id="pB"></output><button data-p="b.1">+0.1' + DG + '</button><button data-p="b1">+1' + DG + '</button></div><span class="k">2. Intercept</span><div class="row"><button data-p="a-1">' + MIN + '1</button><button data-p="a-.1">' + MIN + '0.1</button><output id="pA"></output><button data-p="a.1">+0.1</button><button data-p="a1">+1</button></div><span class="k">3. Line</span><div class="row"><button data-p="lop" id="pL">Draw the line of position</button></div></div><p class="note">You can also drag on the sheet: drag the round handle to turn the bearing line, drag the mark to slide it along the line. Plus is toward the Sun, minus is away.</p>'; },
      form: function () { return [['LOP', sc.label + ' Sun']]; } },
    { nav: 'Tables', title: 'Step 8: The same sight with the tables', body: function () { return '<p><b>What it is.</b> Before calculators, Hc and Zn were lifted from sight reduction tables. Many ships and examiners still use them. The tables only have whole degrees, so you do not use the DR. You choose an <b>assumed position (AP)</b> close to it:</p><p>Assumed latitude: the whole degree nearest the DR latitude. Here ' + o.aLat + DG + ' N.<br>Assumed longitude: the longitude near the DR that makes the LHA a whole degree. In East longitude its minutes are 60 ' + MIN + ' the minutes of the GHA.</p><dl class="given"><dt>GHA</dt><dd>' + fdm(o.gha) + '</dd><dt>DR</dt><dd>' + lat() + ' &nbsp; ' + lon() + '</dd><dt>Dec</dt><dd>' + fh(o.dec, 'N', 'S') + '</dd><dt>Ho</dt><dd>' + fdm(o.ho) + '</dd></dl><div class="tabs"><div style="overflow:auto;max-width:100%">' + tSight() + '</div></div><p class="note">Enter the table with LHA ' + o.tLha + DG + ', Lat ' + o.aLat + DG + ' and Dec ' + o.decW + DG + '. The d is for a full degree of Dec. For the ' + o.decM.toFixed(1) + P + ' left over: correction = d &times; ' + o.decM.toFixed(1) + ' &divide; 60. Z changes slowly; take it between the two lines by eye.</p><div id="cmp"></div>'; },
      fields: function () { return [
        { label: 'Assumed longitude (E)', t: 'dm', a: o.aLonM, tol: 0.15, msg: 'Keep the degrees near the DR. Minutes = 60 ' + MIN + ' the minutes of the GHA.' },
        { label: 'LHA (whole degrees)', t: 'num', a: o.tLha, tol: 0.01, unit: DG, msg: 'GHA plus the assumed longitude. It must come out as a whole number.' },
        { label: 'Hc from the table (Dec ' + o.decW + DG + ')', t: 'dm', a: o.t0.hc, tol: 0.05, msg: 'Lat ' + o.aLat + DG + ' column, Dec ' + o.decW + DG + ' line.' },
        { label: 'Correction for ' + o.decM.toFixed(1) + P + ' of Dec', t: 'sm', a: o.tCorr, tol: 0.25, msg: 'd &times; ' + o.decM.toFixed(1) + ' &divide; 60. It takes the sign of d.' },
        { label: 'Hc', t: 'dm', a: o.tHc, tol: 0.3, msg: 'Table Hc with the correction applied.' },
        { label: 'Zn', t: 'num', a: o.tZn, tol: 0.35, unit: DG, msg: 'Z between the two Dec lines, then the rule under the table.' },
        { label: 'Intercept', t: 'num', a: Math.abs(o.tA), tol: 0.35, unit: 'NM', msg: 'Ho minus Hc.' },
        { label: 'Direction', t: 'ch', a: o.tToward ? 'Toward' : 'Away', opts: ['Toward', 'Away'], msg: 'Ho more, toward. Ho less, away.' }]; },
      hl: function () { return ['srX', 'srY']; },
      worked: function () { var gm = r1(o.gha % 60); return ['GHA minutes are ' + gm.toFixed(1) + P + ', so the longitude minutes are 60 ' + MIN + ' ' + gm.toFixed(1) + ' = ' + r1(o.aLonM % 60).toFixed(1) + P, '<b>AP &nbsp; ' + o.aLat + DG + ' 00.0' + P + ' N &nbsp; ' + fdm(o.aLonM) + ' E</b>', 'LHA = ' + fdm(o.gha) + ' + ' + fdm(o.aLonM) + ' = <b>' + o.tLha + DG + '</b>', 'Table: Hc ' + fdm(o.t0.hc) + ' &nbsp; d ' + fsm(o.t0.d) + ' &nbsp; Z ' + o.t0.z.toFixed(1) + DG, 'Correction = ' + fsm(o.t0.d) + ' &times; ' + o.decM.toFixed(1) + ' &divide; 60 = ' + fsm(o.tCorr), '<b>Hc &nbsp; ' + fdm(o.tHc) + '</b>', 'Z between ' + o.t0.z.toFixed(1) + DG + ' and ' + o.t1.z.toFixed(1) + DG + ' = ' + o.tZ.toFixed(1) + DG + ' &nbsp; so <b>Zn ' + fz(o.tZn) + '</b>', 'Ho ' + fdm(o.ho) + ' ' + MIN + ' Hc ' + fdm(o.tHc) + ' = <b>' + Math.abs(o.tA).toFixed(1) + ' NM ' + (o.tToward ? 'TOWARD' : 'AWAY') + '</b>']; },
      after: function () { $('cmp').innerHTML = '<h3>Both methods on the same sheet</h3><p>Black: calculator method from the DR. Blue: tables method from the AP. The starting points and the intercepts are different, but the two lines of position fall on top of each other. The ship is on that line.</p><canvas class="plot" id="plot2" aria-label="Both lines of position"></canvas>'; var c = $('plot2'); sizeCv(c); drawPlot(c, { brg: o.zn, a: o.a, phase: 3, cmp: true }); },
      form: function () { return [['AP', o.aLat + DG + ' N  ' + fdm(o.aLonM) + ' E'], ['Hc (tables)', fdm(o.tHc)], ['Zn (tables)', fz(o.tZn)], ['Intercept', Math.abs(o.tA).toFixed(1) + ' NM ' + (o.tToward ? 'toward' : 'away')]]; } },
    { nav: 'Finish', title: 'The line of position is on the chart', body: function () { return '<p>You took one sight of the Sun and turned it into one line of position, by calculator and by tables.</p><div class="rule">One line is not yet a position. The ship is somewhere on the line.</div><p><b>What comes next on board.</b> A few hours later the Sun has moved to a new bearing. A second sight gives a second line. The first line is carried forward along the course and distance run, and where the two lines cross is the fix. That is the running fix.</p><div class="btns">' + (sc.id === 1 ? '<button class="b p" data-a="s2">Do Sight 2 on your own</button>' : '<button class="b" data-a="s1">Back to Sight 1</button>') + '<a class="b" href="sextant3d.html">Open the 3D Sextant</a></div>'; } }
  ];
  var FORM = [['Time', 1], ['Altitude', 2], ['Almanac', 3], ['Hour angle', 4], ['Calculator', 5], ['Intercept', 6], ['Plot', 7], ['Tables', 8]];

  // ---------- fields ----------
  function fieldHtml(f, i) {
    var h = '<div class="f" id="f' + i + '"><label>' + f.label + '</label><div class="in">', n = function (c, ph, w) { return '<input class="' + (w || '') + '" data-c="' + c + '" inputmode="decimal" autocomplete="off" placeholder="' + ph + '">'; };
    if (f.t === 'hms') h += n('h', 'h', 'w2') + 'h' + n('m', 'm', 'w2') + 'm' + n('s', 's', 'w2') + 's';
    else if (f.t === 'dm' || f.t === 'dmh') h += (f.t === 'dmh' ? '<select data-c="hs"><option value="">N/S</option><option>' + f.hs[0] + '</option><option>' + f.hs[1] + '</option></select>' : '') + n('d', 'deg', 'w2') + DG + n('m', 'min') + P;
    else if (f.t === 'sm') h += '<select data-c="sg"><option value="">+/' + MIN + '</option><option value="1">+</option><option value="-1">' + MIN + '</option></select>' + n('m', 'min') + P;
    else if (f.t === 'num') h += n('v', '') + (f.unit || '');
    else if (f.t === 'ch') h += '<select data-c="v"><option value="">Choose</option>' + f.opts.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select>';
    return h + '</div><div class="msg">' + f.msg + '</div></div>';
  }
  function fieldEval(f, el) {
    var g = function (c) { var e = el.querySelector('[data-c="' + c + '"]'); return e ? e.value.trim().replace(',', '.') : ''; }, num = function (c) { var v = g(c); return v === '' || isNaN(+v) ? NaN : +v; }, tol = (f.tol || 0.05) + 1e-6;
    if (f.t === 'hms') return num('h') === f.a[0] && num('m') === f.a[1] && Math.abs(num('s') - f.a[2]) < 0.5;
    if (f.t === 'dm') return Math.abs(num('d') * 60 + num('m') - f.a) <= tol;
    if (f.t === 'dmh') return g('hs') === (f.a < 0 ? f.hs[1] : f.hs[0]) && Math.abs(num('d') * 60 + num('m') - Math.abs(f.a)) <= tol;
    if (f.t === 'sm') return Math.abs(+g('sg') * num('m') - f.a) <= tol && g('sg') !== '';
    if (f.t === 'num') return Math.abs(num('v') - f.a) <= tol;
    return g('v') === f.a;
  }
  function fieldFill(f, el, clear) {
    var s = function (c, v) { var e = el.querySelector('[data-c="' + c + '"]'); if (e) e.value = clear ? '' : v; }, m;
    if (f.t === 'hms') { s('h', f.a[0]); s('m', f.a[1]); s('s', f.a[2]); }
    else if (f.t === 'dm' || f.t === 'dmh') { m = Math.abs(f.a); s('d', Math.floor(m / 60 + 1e-9)); s('m', r1(m - Math.floor(m / 60 + 1e-9) * 60).toFixed(1)); s('hs', f.a < 0 ? f.hs && f.hs[1] : f.hs && f.hs[0]); }
    else if (f.t === 'sm') { s('sg', f.a < 0 ? '-1' : '1'); s('m', Math.abs(f.a).toFixed(1)); }
    else if (f.t === 'num') s('v', f.a % 1 ? f.a.toFixed(1) : f.a);
    else s('v', f.a);
    el.classList.remove('ok', 'bad');
  }

  // ---------- plotting sheet ----------
  function sizeCv(c) { var w = Math.round(c.clientWidth * Math.min(window.devicePixelRatio || 1, 2)); if (w && c.width !== w) c.width = c.height = w; }
  function drawPlot(c, st) {
    var g = c.getContext('2d'), W = c.width, k = W / (c.clientWidth || 640), span = st.cmp ? Math.max(9, Math.hypot((o.aLonM - sc.dr[1] * 60) * Math.cos(sc.dr[0] * R), (o.aLat - sc.dr[0]) * 60) + 5) : 9, s = W / (2 * span), cl = Math.cos(sc.dr[0] * R);
    var cx = W / 2, cy = W / 2; if (st.cmp) { cx -= (o.aLonM - sc.dr[1] * 60) * cl * s / 2; cy += (o.aLat - sc.dr[0]) * 60 * s / 2; }
    var X = function (e) { return cx + e * s; }, Y = function (n) { return cy - n * s; };
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, W); g.lineCap = 'round';
    // graticule
    var latM = sc.dr[0] * 60, lonM = sc.dr[1] * 60, stp = span > 14 ? 10 : 5, i, v;
    g.font = (11.5 * k) + 'px Arial, sans-serif'; g.fillStyle = '#566473';
    for (i = Math.ceil((latM - span) / 1); i <= latM + span; i++) { v = Y(i - latM); var maj = i % stp === 0; g.strokeStyle = maj ? '#b9c4d0' : '#e7ebf0'; g.lineWidth = k; if (maj || span < 14) { g.beginPath(); g.moveTo(0, v); g.lineTo(W, v); g.stroke(); } if (maj) { g.textAlign = 'left'; g.fillText(fdm(i) + ' N', 5 * k, v - 4 * k); } }
    for (i = Math.ceil(lonM - span / cl); i <= lonM + span / cl; i++) { v = X((i - lonM) * cl); maj = i % stp === 0; g.strokeStyle = maj ? '#b9c4d0' : '#e7ebf0'; if (maj || span < 14) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, W); g.stroke(); } if (maj) { g.textAlign = 'center'; g.fillText(fdm(i) + ' E', v, W - 6 * k); } }
    // north arrow and scale
    g.strokeStyle = g.fillStyle = '#111820'; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(W - 26 * k, 62 * k); g.lineTo(W - 26 * k, 22 * k); g.lineTo(W - 31 * k, 32 * k); g.moveTo(W - 26 * k, 22 * k); g.lineTo(W - 21 * k, 32 * k); g.stroke(); g.textAlign = 'center'; g.font = '700 ' + (12 * k) + 'px Arial, sans-serif'; g.fillText('N', W - 26 * k, 16 * k);
    g.beginPath(); g.moveTo(14 * k, 26 * k); g.lineTo(14 * k + 5 * s, 26 * k); g.moveTo(14 * k, 21 * k); g.lineTo(14 * k, 31 * k); g.moveTo(14 * k + 5 * s, 21 * k); g.lineTo(14 * k + 5 * s, 31 * k); g.stroke(); g.textAlign = 'left'; g.font = (11.5 * k) + 'px Arial, sans-serif'; g.fillText('5 NM', 14 * k, 16 * k);
    function sight(e0, n0, brg, a, col, name, phase, handle) {
      var sb = Math.sin(brg * R), cb = Math.cos(brg * R), far = span * 0.78, x0 = X(e0), y0 = Y(n0);
      g.strokeStyle = g.fillStyle = col;
      // bearing line: solid toward the Sun, dashed behind
      g.lineWidth = 1.6 * k; g.setLineDash([]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(X(e0 + far * sb), Y(n0 + far * cb)); g.stroke();
      g.setLineDash([6 * k, 5 * k]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(X(e0 - far * 0.75 * sb), Y(n0 - far * 0.75 * cb)); g.stroke(); g.setLineDash([]);
      var hx = X(e0 + far * sb), hy = Y(n0 + far * cb);
      if (handle) { g.fillStyle = '#fff'; g.lineWidth = 2.2 * k; g.beginPath(); g.arc(hx, hy, 11 * k, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e0a800'; g.beginPath(); g.arc(hx, hy, 6 * k, 0, 7); g.fill(); }
      g.fillStyle = col; g.font = '700 ' + (12.5 * k) + 'px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('To the Sun ' + fz(brg), Math.max(62 * k, Math.min(W - 62 * k, X(e0 + far * sb) - 20 * k * sb)), Math.max(40 * k, Math.min(W - 24 * k, Y(n0 + far * cb) + (cb >= 0 ? -18 : 26) * k)));
      if (phase >= 1) { var px = X(e0 + a * sb), py = Y(n0 + a * cb); g.lineWidth = 3.4 * k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(px, py); g.stroke();
        if (phase >= 3) { var L = span * 0.62; g.lineWidth = 2.6 * k; g.beginPath(); g.moveTo(px - L * s * cb, py - L * s * sb); g.lineTo(px + L * s * cb, py + L * s * sb); g.stroke();
          g.save(); g.translate(px + (L - 2.2) * s * cb, py + (L - 2.2) * s * sb); var ang = Math.atan2(sb, cb); if (Math.cos(ang) < 0) ang += Math.PI; g.rotate(ang); g.fillText(name, 0, -7 * k); g.restore();
 }
        g.fillStyle = '#fff'; g.lineWidth = 2 * k; g.beginPath(); g.arc(px, py, 6.5 * k, 0, 7); g.fill(); g.stroke(); }
      return [hx, hy];
    }
    if (st.cmp) { var e1 = (o.aLonM - sc.dr[1] * 60) * cl, n1 = (o.aLat - sc.dr[0]) * 60; sight(e1, n1, o.tZn, o.tA, '#1f5fb4', '', 3, false); g.fillStyle = '#1f5fb4'; g.beginPath(); g.moveTo(X(e1), Y(n1) - 8 * k); g.lineTo(X(e1) + 7 * k, Y(n1) + 6 * k); g.lineTo(X(e1) - 7 * k, Y(n1) + 6 * k); g.closePath(); g.fill(); g.textAlign = 'left'; g.font = '700 ' + (12.5 * k) + 'px Arial, sans-serif'; g.fillText('AP', X(e1) + 11 * k, Y(n1) + 16 * k); }
    var hp = sight(0, 0, st.brg, st.a, '#111820', sc.label + ' SUN', st.phase, !st.cmp);
    // DR symbol
    g.fillStyle = '#111820'; g.beginPath(); g.arc(X(0), Y(0), 3.2 * k, 0, 7); g.fill(); g.lineWidth = 1.5 * k; g.strokeStyle = '#111820'; g.beginPath(); g.arc(X(0), Y(0), 9 * k, Math.PI, 0); g.stroke();
    g.textAlign = 'left'; g.font = '700 ' + (12.5 * k) + 'px Arial, sans-serif'; var ds = Math.cos(st.brg * R) >= 0 ? 1 : -1, sbb = Math.sin(st.brg * R) >= 0 ? 1 : -1; g.textAlign = sbb > 0 ? 'right' : 'left'; g.fillText(sc.label + ' DR', X(0) - sbb * 12 * k, Y(0) + (ds > 0 ? 22 : -12) * k);
    return { hp: hp, s: s, cx: cx, cy: cy };
  }
  function initPlot(done) {
    var c = $('plot'); sizeCv(c);
    plot = { brg: done ? o.zn : 0, a: done ? o.a : 0, phase: done ? 3 : 0, geo: null, demo: false };
    var okB = function () { return Math.abs(((plot.brg - o.zn + 540) % 360) - 180) <= 1.0; }, okA = function () { return Math.abs(plot.a - o.a) <= 0.2; };
    function upd() {
      if (plot.phase < 3) plot.phase = okB() ? 1 : 0;
      plot.geo = drawPlot(c, plot);
      $('pB').textContent = fz(plot.brg); $('pA').textContent = plot.phase ? Math.abs(plot.a).toFixed(1) + ' NM ' + (plot.a > 0.04 ? 'toward' : plot.a < -0.04 ? 'away' : '') : 'Set the bearing first';
      $('pL').disabled = plot.phase === 3 || !(okB() && okA()) || plot.demo;
      if (plot.demo) return;
      var st = $('status');
      if (plot.phase === 3) { st.className = 'ok'; st.textContent = 'The line of position is drawn. The ship is somewhere on this line. Press Next.'; }
      else if (!okB()) { st.className = 'do'; st.textContent = 'Stroke 1: turn the bearing line until it reads ' + fz(o.zn) + '.'; }
      else if (!okA()) { st.className = 'do'; st.textContent = 'Bearing is right. Stroke 2: slide the mark ' + Math.abs(o.a).toFixed(1) + ' NM ' + (o.toward ? 'toward the Sun.' : 'away from the Sun.'); }
      else { st.className = 'do'; st.textContent = 'The mark is right. Stroke 3: draw the line of position.'; }
    }
    plot.upd = upd;
    var setB = function (b) { if (plot.phase === 3) return; plot.brg = r1(((b % 360) + 360) % 360); upd(); }, setA = function (a) { if (plot.phase !== 1 && !plot.demo) return; plot.a = Math.max(-8, Math.min(8, r1(a))); upd(); };
    plot.setB = setB; plot.setA = setA;
    $('main').querySelector('.pc').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b || plot.demo) return; var p = b.dataset.p;
      if (p === 'lop') { plot.phase = 3; upd(); stepDone(); } else if (p[0] === 'b') setB(plot.brg + +p.slice(1)); else setA(plot.a + +p.slice(1)); });
    var drag = null, pos = function (e) { var r = c.getBoundingClientRect(), f = c.width / r.width; return [(e.clientX - r.left) * f, (e.clientY - r.top) * f]; };
    c.addEventListener('pointerdown', function (e) { if (plot.phase === 3 || plot.demo) return; var p = pos(e), G = plot.geo, k = c.width / 640, sb = Math.sin(plot.brg * R), cb = Math.cos(plot.brg * R), mx = G.cx + plot.a * G.s * sb, my = G.cy - plot.a * G.s * cb;
      drag = plot.phase === 1 && Math.hypot(p[0] - mx, p[1] - my) < 26 * k && Math.hypot(p[0] - G.hp[0], p[1] - G.hp[1]) > 26 * k ? 'a' : 'b'; try { c.setPointerCapture(e.pointerId); } catch (x) {} mv(e); e.preventDefault(); });
    function mv(e) { if (!drag) return; var p = pos(e), G = plot.geo, dx = p[0] - G.cx, dy = G.cy - p[1];
      if (drag === 'b') { if (Math.hypot(dx, dy) > 14) setB(Math.atan2(dx, dy) / R); } else setA((dx * Math.sin(plot.brg * R) + dy * Math.cos(plot.brg * R)) / G.s); }
    c.addEventListener('pointermove', mv); ['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function () { drag = null; }); });
    upd();
  }
  function plotDemo(end) {
    plot.demo = true; plot.phase = 0; plot.brg = 0; plot.a = 0; var t0 = performance.now(), st = $('status'); st.className = 'do';
    (function fr(now) { if (!plot || !plot.demo) return; var t = (now - t0) / 1000, e = function (x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
      if (t < 3.2) { plot.brg = o.zn * e((t - .5) / 2.4); plot.phase = 0; st.textContent = 'Sample, stroke 1: the bearing of the Sun from the DR, ' + fz(o.zn) + '.'; }
      else if (t < 6.2) { plot.brg = o.zn; plot.phase = 1; plot.a = o.a * e((t - 3.6) / 2.2); st.textContent = 'Sample, stroke 2: ' + Math.abs(o.a).toFixed(1) + ' NM ' + (o.toward ? 'toward the Sun.' : 'away from the Sun.'); }
      else { plot.brg = o.zn; plot.a = o.a; plot.phase = 3; st.textContent = 'Sample, stroke 3: the line of position, at 90' + DG + ' to the bearing.'; }
      plot.geo = drawPlot($('plot'), plot); $('pB').textContent = fz(plot.brg); $('pA').textContent = Math.abs(plot.a).toFixed(1) + ' NM';
      if (t < 9) demoT.push(requestAnimationFrame(fr)); else { plot.demo = false; plot.phase = 0; plot.brg = 0; plot.a = 0; plot.upd(); end(); } })(t0);
  }

  // ---------- page ----------
  function isDone(i) { return store.done[sc.id].indexOf(i) >= 0; }
  function open(i) { return review || i === 0 || isDone(i) || isDone(i - 1) || i === 1 || (i === STEPS.length - 1 && isDone(i - 1)); }
  function nav() { $('steps').innerHTML = STEPS.map(function (s, i) { return '<button data-i="' + i + '" class="' + (i === cur ? 'on' : isDone(i) ? 'done' : '') + '"' + (open(i) ? '' : ' disabled') + '>' + (i && i < STEPS.length - 1 ? i + '. ' : '') + s.nav + '</button>'; }).join(''); var b = $('steps').querySelector('.on'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  function form() {
    var h = '<div id="sightSel">' + CN.SIGHTS.map(function (s, i) { return '<button data-s="' + i + '" class="' + (i === store.sight ? 'on' : '') + '">' + s.name + '</button>'; }).join('') + '</div><h2>Sight form</h2><div class="r"><span>Date</span><b>14 March 2027</b></div><div class="r"><span>DR</span><b>' + lat() + ' ' + lon() + '</b></div>';
    FORM.forEach(function (f) { var s = STEPS[f[1]], rows = s.form(), d = isDone(f[1]); h += '<div class="sec">' + f[0] + '</div>' + rows.map(function (r) { return '<div class="r"><span>' + r[0] + '</span>' + (d ? '<b>' + r[1] + '</b>' : '<b class="e">to do</b>') + '</div>'; }).join(''); });
    $('form').innerHTML = h;
  }
  function stopDemo() { demoT.forEach(function (t) { clearTimeout(t); cancelAnimationFrame(t); }); demoT = []; if (plot) plot.demo = false; }
  function stepDone() { if (!isDone(cur)) { store.done[sc.id].push(cur); save(); } var n = $('next'); if (n) n.disabled = false; nav(); form(); var s = STEPS[cur]; if (s.after) s.after(); }
  function go(i) {
    stopDemo(); cur = i; fails = 0; plot = null; var s = STEPS[i], fs = s.fields ? s.fields() : [], last = i === STEPS.length - 1, needs = !!(s.fields || s.custom), guided = sc.id === 1;
    var h = '<div class="kick">' + sc.name + '</div><h1>' + s.title + '</h1>' + s.body();
    if (needs) h += '<div id="worked"></div>';
    if (fs.length) h += '<h3>Your working</h3><div class="ws">' + fs.map(fieldHtml).join('') + '</div>';
    if (!last) { h += '<div class="btns">';
      if (needs) h += '<button class="b" id="show"' + (guided ? '' : ' style="display:none"') + '>' + (guided ? 'Show me how' : 'Show the answer') + '</button>' + (fs.length ? '<button class="b p" id="check">Check my working</button>' : '');
      h += (i ? '<button class="b" id="back">Back</button>' : '') + '<button class="b' + (needs ? '' : ' p') + '" id="next"' + (needs && !isDone(i) && !review ? ' disabled' : '') + '>' + (i ? 'Next' : 'Start') + '</button></div>'; }
    if (needs) h += '<div id="status" class="' + (isDone(i) ? 'ok' : '') + '">' + (isDone(i) ? 'Done. Press Next.' : guided ? 'First press "Show me how" and watch. Then copy it yourself.' : 'Work it out and press Check.') + '</div>';
    $('main').innerHTML = h; nav(); form();
    if (isDone(i) && fs.length) fs.forEach(function (f, k) { fieldFill(f, $('f' + k)); $('f' + k).classList.add('ok'); });
    if (s.custom === 'plot') initPlot(isDone(i));
    if (isDone(i) && s.after) s.after();
    window.scrollTo(0, 0);
  }
  function show() {
    var s = STEPS[cur], fs = s.fields ? s.fields() : [], b = $('show'), st = $('status'); stopDemo();
    if (s.custom === 'plot') { b.disabled = true; b.textContent = 'Watch…'; plotDemo(function () { b.disabled = false; b.textContent = 'Show me again'; st.className = 'do'; st.textContent = 'Now you do it. Copy what you just saw.'; plot.upd(); }); return; }
    var lines = s.worked(), w = $('worked'); w.style.display = 'block'; w.innerHTML = '<div class="wt">' + (sc.id === 1 ? 'Sample: the guide does it' : 'The answer') + '</div>' + lines.map(function (l) { return '<div class="l">' + l + '</div>'; }).join('');
    document.querySelectorAll('#main .hl').forEach(function (e) { e.classList.remove('hl'); });
    (s.hl ? s.hl() : []).forEach(function (k) { document.querySelectorAll('#main [data-h="' + k + '"]').forEach(function (e) { e.classList.add('hl'); if (e.tagName === 'TR' && e.closest('.scroll')) { var sc0 = e.closest('.scroll'); sc0.scrollTop = e.offsetTop - 60; } }); });
    b.disabled = true; b.textContent = 'Watch…'; st.className = 'do'; st.textContent = 'Watch the guide do it. The yellow lines in the tables are where the values come from.';
    var ls = w.querySelectorAll('.l'); ls.forEach(function (l, k) { demoT.push(setTimeout(function () { l.classList.add('in'); }, 400 + k * 1100)); });
    demoT.push(setTimeout(function () { b.disabled = false; b.textContent = 'Show me again'; if (!isDone(cur)) { st.textContent = 'Now you do it. Copy the working into the boxes, then press Check.'; fs.forEach(function (f, k) { fieldFill(f, $('f' + k), true); }); var f0 = $('f0'); if (f0) f0.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 400 + ls.length * 1100 + 300));
  }
  function check() {
    var s = STEPS[cur], fs = s.fields(), bad = 0, st = $('status');
    fs.forEach(function (f, k) { var el = $('f' + k), ok = fieldEval(f, el); el.classList.toggle('ok', ok); el.classList.toggle('bad', !ok); if (!ok) bad++; });
    if (!bad) { st.className = 'ok'; st.textContent = 'Well done. You did it yourself. Press Next.'; stepDone(); }
    else { fails++; st.className = 'bad'; st.textContent = bad + (bad === 1 ? ' line is' : ' lines are') + ' not right yet. Read the note under the red box and try again.'; if (sc.id !== 1 && fails >= 2) $('show').style.display = ''; }
  }
  function setSight(i) { store.sight = i; save(); sc = CN.SIGHTS[i]; o = CN.solve(sc); go(0); }
  $('main').addEventListener('click', function (e) { var t = e.target.closest('button'); if (!t) return;
    if (t.id === 'show') show(); else if (t.id === 'check') check(); else if (t.id === 'back') go(cur - 1); else if (t.id === 'next') go(cur + 1);
    else if (t.dataset.a === 's2') setSight(1); else if (t.dataset.a === 's1') setSight(0); });
  $('main').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && $('check')) check(); });
  $('steps').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b && !b.disabled) go(+b.dataset.i); });
  $('form').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b && +b.dataset.s !== store.sight) setSight(+b.dataset.s); });
  window.addEventListener('resize', function () { if (plot && $('plot')) { sizeCv($('plot')); plot.upd(); } if ($('plot2')) { sizeCv($('plot2')); drawPlot($('plot2'), { brg: o.zn, a: o.a, phase: 3, cmp: true }); } });
  sc = CN.SIGHTS[store.sight] || CN.SIGHTS[0]; o = CN.solve(sc); go(0);
  window.CELNAV = { go: go, show: show, sight: setSight, sol: function () { return o; }, fill: function () { var fs = STEPS[cur].fields ? STEPS[cur].fields() : []; fs.forEach(function (f, k) { fieldFill(f, $('f' + k)); }); } };
})();
