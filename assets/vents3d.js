/* Mushroom ventilators of MV ECADEMY EXPLORER: the handwheel on top of every head, an indicator rod beside it, a ring marked OPEN and CLOSE on the flat top and the name of the space on the side
   Ship coordinates: x forward, y up, z to starboard */
import * as THREE from 'three';
import { mergeGeometries } from './three-0.160.0/addons/utils/BufferGeometryUtils.js';
import { ones, tex } from './explorer3d.js?v=46c0d8f1';
/* kinds of head: a wide flat drum over a pipe. R: radius of the drum, y0 and y1: lower edge and top of the drum above the foot, r: radius of the pipe, w: radius of the wheel, c: colour, lad: ladder */
const KIND = { m: { R: .66, y0: .84, y1: 1.32, r: .36, w: .18, c: 'white' }, f: { R: .82, y0: .72, y1: 1.26, r: .44, w: .20, c: 'vred', lad: 1, la: -.6 }, s: { R: .36, y0: .66, y1: .95, r: .17, w: .115, c: 'vred' }, w: { R: .33, y0: .90, y1: 1.18, r: .17, w: .11, c: 'vwhite' }, b: { R: .36, y0: .64, y1: .95, r: .17, w: .115, c: 'vwhite' } };
/* the round heads of the ship file go: is this point part of one? */
export const oldVent = (x, y, z) => VENTS.some(([, , k, [X, Y, Z]]) => k !== 's' && k !== 'b' && y > Y + .001 && y < Y + 1.56 && Math.hypot(x - X, z - Z) < .69);
/* group, number in the group, kind, place of the foot, name on the drum */
export const VENTS = [...[4, 3, 2, 1].flatMap((n, i) => { const x0 = [57.8, 87.4, 117.0, 146.6][i]; return [[0, -3.5], [2.7, -3.5], [0, 3.5], [2.7, 3.5]].map(([d, z], k) => ['m' + n, k, 'm', [x0 + d, 20.80, z], ['MAST HOUSE', 'No.' + n]]); }),
  ['fs', 0, 'f', [167.2, 20.35, -3.6], ['BOSUN', 'STORE']], ['fs', 1, 'f', [167.2, 20.35, 3.6], ['BOSUN', 'STORE']], ['fs', 2, 's', [165.4, 20.35, -12.9], ['BOSUN', 'STORE']],
  ['pr', 0, 's', [164.5, 20.35, 12.75], ['PAINT', 'ROOM']], ['pr', 1, 's', [166.0, 20.35, 14.75], ['PAINT', 'ROOM']],
  ['wh', 0, 'w', [23.0, 34.85, -4.2], ['WHEEL', 'HOUSE']], ['br', 0, 'b', [19.9, 34.86, 1.55], ['BATTERY ROOM', 'KEEP OPEN', 'CLOSE ONLY', 'IN FIRE']]];
/* place of the indicator rod on the top: behind the wheel, seen from the front */
const rod = (z, R) => { const a = z < -.1 ? -.95 : .95, e = a + 2.5; return [Math.cos(e) * R * .37, Math.sin(e) * R * .37]; };
export function ventWheels({ G, M, hi = true }) {
  const f = (a, b) => hi ? a : b, clean = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }, N = VENTS.length;
  const mat = (k, c, r, m = 0) => M[k] = M[k] || new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); mat('vwheel', 0xb3170f, .38); mat('vspin', 0x1c8a3c, .35, .2); mat('vred', 0x9c150c, .42); mat('vwhite', 0xf1f1ee, .4); mat('vboss', 0xc9ced0, .4, .5);
  /* the wheel is drawn 1 m in radius and made smaller for each head: rim, five spokes, hub, and a grip on the rim */
  const W = [new THREE.TorusGeometry(1, .075, f(10, 5), f(40, 18)).rotateX(Math.PI / 2), new THREE.CylinderGeometry(.21, .24, .24, f(20, 10))];
  for (let i = 0; i < 5; i++) W.push(new THREE.CylinderGeometry(.05, .065, .86, f(8, 5), 1, true).rotateZ(-Math.PI / 2).translate(.55, 0, 0).rotateY(i * 1.25664));
  W.push(new THREE.CylinderGeometry(.075, .06, .30, f(12, 6)).translate(1, .20, 0));
  const inst = (g, m, n) => { const o = new THREE.InstancedMesh(ones(mergeGeometries(g.map(clean))), m, N); o.name = n; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const wheel = inst(W, M.vwheel, 'vw_wheel'), spin = inst([new THREE.CylinderGeometry(.013, .013, .6, f(12, 7)).translate(0, -.3, 0)], M.vspin, 'vw_spin');
  /* what does not move: pipe with gussets, drum, stem, ladder, ring and names */
  const B = {}, put = (k, g) => (B[k] = B[k] || []).push(clean(g)), ring = [[], []], nam = [], A = z => z < -.1 ? -.95 : .95, V = (x, y) => new THREE.Vector2(x, y);
  VENTS.forEach(([, , k, [x, y, z]], i) => { const K = KIND[k], { R, y0, y1, r, w, c } = K, s = R / .82, e = .028 * s, n = f(56, 26), cy = (m, ra, h, X, Y, Z, n = f(18, 9), r2 = ra) => put(m, new THREE.CylinderGeometry(r2, ra, h, n).translate(X, Y, Z));
    put(c, new THREE.CylinderGeometry(r, r, y0 + .12, n, 1, true).translate(x, y + (y0 + .12) / 2, z)); put(c, new THREE.TorusGeometry(r + .002, .010, f(8, 4), n).rotateX(Math.PI / 2).translate(x, y + .006, z));
    put(c, new THREE.LatheGeometry([V(r, y0 + .12), V(R - .012, y0 + .12), V(R - .012, y0), V(R, y0), V(R, y1 - e), ...(hi ? [V(R - e * .076, y1 - e * .617), V(R - e * .293, y1 - e * .293), V(R - e * .617, y1 - e * .076)] : [V(R - e * .293, y1 - e * .293)]), V(R - e, y1)], n).translate(x, y, z)); put(c, new THREE.CircleGeometry(R - e, n).rotateX(-Math.PI / 2).translate(x, y + y1, z));
    /* four gussets at the foot */ { const a = .20 * s + .03, h = .30 * s + .04, S = new THREE.Shape([V(0, 0), V(a, 0), V(a, .05), V(a * .35, h), V(0, h)]); for (let q = 0; q < 4; q++) put(c, new THREE.ExtrudeGeometry(S, { depth: .014, bevelEnabled: false }).translate(r - .004, 0, -.007).rotateY(q * Math.PI / 2 + .4).translate(x, y, z)); }
    /* gland and stem of the wheel, guide of the indicator rod */ const t = y + y1, H = w * 1.25; cy(c, w * .26, .022, x, t + .011, z); cy(c, w * .16, .05, x, t + .035, z); cy('vboss', w * .095, H, x, t + H / 2, z); const [rx, rz] = rod(z, R); cy(c, .024, .03, x + rx, t + .015, z + rz);
    if (K.lad) { /* ladder to the wheel, on the forward side toward the middle, clear of the winch controls */ const g = [], bx = (a, b, c, X, Y, Z) => g.push(new THREE.BoxGeometry(a, b, c).translate(X, Y, Z)); for (const q of [-.19, .19]) { bx(.065, y1 + .02, .014, R + .20, (y1 + .02) / 2, q); bx(.22, .05, .014, R + .10, y1 - .08, q); bx(.11, .012, .06, R + .20, .006, q); } for (let q = 1; q < 5; q++) g.push(new THREE.CylinderGeometry(.013, .013, .38, f(12, 6)).rotateX(Math.PI / 2).translate(R + .20, q * .26, 0)); const G1 = mergeGeometries(g.map(clean)); put(c, G1.rotateY(z < 0 ? K.la : -K.la).translate(x, y, z)); }
    const a = R * .46, b = R * .92, W0 = c === 'vred' ? 1 : 0; ring[W0].push(new THREE.CylinderGeometry(a, b, .001, f(48, 24), 1, true, -Math.PI / 2 - A(z) /* CLOSE and OPEN side by side at the front */).translate(x, t + .003, z));
    const h = (y1 - y0) * .84, wd = Math.min(1.75, h * 1.55 / R); for (const q of [0, 1]) { const g = new THREE.CylinderGeometry(R + .003, R + .003, h, f(24, 14), 1, true, Math.PI / 2 - A(z) - wd / 2 + (q ? Math.PI : 0), wd), u = g.attributes.uv; for (let j = 0; j < u.count; j++) { u.setX(j, (i % 6 + u.getX(j)) / 6); u.setY(j, 1 - (Math.floor(i / 6) + 1 - u.getY(j)) / 4); } nam.push(g.translate(x, y + (y0 + y1 - e) / 2, z)); } });
  const add = (l, m, n) => { const o = new THREE.Mesh(ones(mergeGeometries(l)), m); o.name = n; o.receiveShadow = true; G.add(o); return o; }; for (const k in B) add(B[k], M[k], 'vw_' + k).castShadow = true;
  /* the ring, twice round. Seen from outside, the near side of the wheel goes to the right to open and to the left to close */
  const RT = red => tex(f(2048, 1024), f(192, 96), (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = red ? '#f4f4ee' : '#20262a'; c.fillRect(0, 0, w, h * .03); c.fillRect(0, h * .97, w, h * .03); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * .70}px "Arial Black", Arial, "Liberation Sans", sans-serif`;
    const S = w / 4, arrow = (x, d) => { const a = h * .30, l = S * .10; c.beginPath(); c.moveTo(x + d * l, h / 2); c.lineTo(x, h / 2 - a); c.lineTo(x, h / 2 - a * .38); c.lineTo(x - d * l, h / 2 - a * .38); c.lineTo(x - d * l, h / 2 + a * .38); c.lineTo(x, h / 2 + a * .38); c.lineTo(x, h / 2 + a); c.closePath(); c.fill(); };
    for (let i = 0; i < 4; i++) { const o = i % 2 === 0, x = S * i; c.fillStyle = red ? '#f4f4ee' : o ? '#0c7a33' : '#c01810'; c.fillText(o ? 'OPEN' : 'CLOSE', x + S * (o ? .42 : .60), h * .53, S * .62); arrow(x + S * (o ? .85 : .14), o ? 1 : -1); } });
  ring.forEach((l, i) => add(l, new THREE.MeshStandardMaterial({ map: RT(i), transparent: true, depthWrite: false, roughness: .45, polygonOffset: true, polygonOffsetFactor: -2 }), 'vw_ring' + i));
  const cw = f(256, 128), ch = f(224, 112), NT = tex(cw * 6, ch * 4, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; VENTS.forEach(([, n, k, , t], i) => { const X = (i % 6 + .5) * cw, Y = Math.floor(i / 6) * ch, L = t.length > 2 ? t : [...t, 'VENT ' + (n + 1)], H = ch / (L.length + .3); L.forEach((q, j) => { c.fillStyle = KIND[k].c === 'vred' ? '#f4f4ee' : t.length > 2 && j ? '#b01a16' : '#14181b'; c.font = `900 ${H * .86}px Arial, "Liberation Sans", sans-serif`; c.fillText(q, X, Y + H * (j + .68), cw * .94); }); }); });
  add(nam, new THREE.MeshStandardMaterial({ map: NT, transparent: true, depthWrite: false, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }), 'vw_name');
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), sc = new THREE.Vector3();
  /* a: 0 shut, 1 open. Four turns. The indicator rod stands on the disc inside: up is open */
  const list = VENTS.map(([g, n, k, [x, y, z]], i) => { const K = KIND[k], s = K.w, t = y + K.y1, H = t + s * 1.25, [rx, rz] = rod(z, K.R), k1 = K.R / .82; return { i, g, n, big: 2.6 + (K.R - .33) * 2, at: [x, t, z], foot: y, set(a) { q.setFromAxisAngle(Y, a * 8 * Math.PI + i * .5); wheel.setMatrixAt(i, m4.compose(p.set(x, H, z), q, sc.set(s, s, s))); spin.setMatrixAt(i, m4.compose(p.set(x + rx, t + .05 + a * .26 * (.4 + .6 * k1), z + rz), q, sc.set(1, 1, 1))); wheel.instanceMatrix.needsUpdate = spin.instanceMatrix.needsUpdate = true; } }; });
  list.forEach(o => o.set(1)); return list;
}
