/* Mushroom ventilators of MV ECADEMY EXPLORER: the handwheel on top of every head, with a rising spindle, a ring marked OPEN and CLOSE and the name of the space on the pipe. The heads themselves are in the ship file and in boats3d.js.
   Ship coordinates: x forward, y up, z to starboard */
import * as THREE from 'three';
import { mergeGeometries } from './three-0.160.0/addons/utils/BufferGeometryUtils.js';
import { ones, tex } from './explorer3d.js?v=46c0d8f1';
/* kinds of head. top: height of the crown, ring: the marked cone [r inside, y, r outside, y], w: radius of the wheel, pipe: [radius, middle of the name], all above the foot */
const KIND = { m: { top: 1.55, ring: [.29, 1.4746, .49, 1.4226], w: .22, pipe: [.34, .47], nh: .44 }, f: { top: 1.30, ring: [.29, 1.1682, .52, 1.0636], w: .22, pipe: [.30, .46], nh: .40 }, s: { top: 1.066, ring: [.165, 1.005, .315, .855], w: .14, pipe: [.16, .52], nh: .34 }, b: { top: .98, ring: [.165, 1.005 - .08, .335, .845 - .08], w: .14, pipe: [.17, .42], nh: .34 }, w: { top: 1.37, ring: [.13, 1.2617, .285, 1.1325], w: .13, pipe: [.18, .52], nh: .34 } };
/* group, number in the group, kind, place of the foot, name on the pipe */
export const VENTS = [...[4, 3, 2, 1].flatMap((n, i) => { const x0 = [57.8, 87.4, 117.0, 146.6][i]; return [[0, -3.5], [2.7, -3.5], [0, 3.5], [2.7, 3.5]].map(([d, z], k) => ['m' + n, k, 'm', [x0 + d, 20.80, z], ['MAST HOUSE', 'No.' + n]]); }),
  ['fs', 0, 'f', [167.2, 20.35, -3.6], ['BOSUN', 'STORE']], ['fs', 1, 'f', [167.2, 20.35, 3.6], ['BOSUN', 'STORE']], ['fs', 2, 's', [165.4, 20.35, -12.9], ['BOSUN', 'STORE']],
  ['pr', 0, 's', [164.5, 20.35, 12.75], ['PAINT', 'ROOM']], ['pr', 1, 's', [166.0, 20.35, 14.75], ['PAINT', 'ROOM']],
  ['wh', 0, 'w', [25.4, 34.85, 0], ['WHEEL', 'HOUSE']], ['br', 0, 'b', [19.9, 34.86, 1.55], ['BATTERY ROOM', 'KEEP OPEN', 'CLOSE ONLY', 'IN FIRE']]];
export function ventWheels({ G, M, hi = true }) {
  const f = (a, b) => hi ? a : b, clean = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }, N = VENTS.length;
  const mat = (k, c, r, m = 0) => M[k] = M[k] || new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); mat('vwheel', 0xb3170f, .38); mat('vspin', 0x1c8a3c, .35, .2); mat('vboss', 0xc9ced0, .4, .5);
  /* the wheel is drawn 1 m in radius and made smaller for each head: rim, five spokes, hub, and a grip on the rim */
  const W = [new THREE.TorusGeometry(1, .075, f(10, 5), f(40, 18)).rotateX(Math.PI / 2), new THREE.CylinderGeometry(.21, .24, .24, f(20, 10))];
  for (let i = 0; i < 5; i++) W.push(new THREE.CylinderGeometry(.05, .065, .86, f(8, 5), 1, true).rotateZ(-Math.PI / 2).translate(.55, 0, 0).rotateY(i * 1.25664));
  W.push(new THREE.CylinderGeometry(.075, .06, .30, f(12, 6)).translate(1, .20, 0));
  const inst = (g, m, n) => { const o = new THREE.InstancedMesh(ones(mergeGeometries(g.map(clean))), m, N); o.name = n; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const wheel = inst(W, M.vwheel, 'vw_wheel'), spin = inst([new THREE.CylinderGeometry(.085, .085, 1, f(12, 7)).translate(0, -.5, 0)], M.vspin, 'vw_spin');
  /* what does not move: gland and boss, ring and names */
  const boss = [], ring = [], nam = [], cy = (r, h, x, y, z, r2 = r) => boss.push(clean(new THREE.CylinderGeometry(r2, r, h, f(18, 9)).translate(x, y, z)));
  VENTS.forEach(([, , k, [x, y, z], ], i) => { const K = KIND[k], t = y + K.top, s = K.w / .22; cy(.075 * s, .035, x, t + .005, z); cy(.048 * s, .10 * s, x, t + .05 * s, z, .040 * s); for (let j = 0; j < 4; j++) cy(.009, .02, x + .058 * s * Math.cos(j * 1.5708 + .78), t + .03, z + .058 * s * Math.sin(j * 1.5708 + .78));
    const [a, ya, b, yb] = K.ring, h = ya - yb, L = Math.hypot(h, b - a), n = .006; ring.push(new THREE.CylinderGeometry(a + n * h / L, b + n * h / L, h, f(48, 24), 1, true, -Math.PI / 2 - (z < -.1 ? -.95 : .95) /* CLOSE and OPEN side by side at the front */).translate(x, y + (ya + yb) / 2 + n * (b - a) / L, z));
    const [r, ym] = K.pipe; for (const q of [0, 1]) { const w = Math.min(1.7, .62 / r), g = new THREE.CylinderGeometry(r + .003, r + .003, K.nh, 14, 1, true, Math.PI / 2 - (z < -.1 ? -.95 : .95) - w / 2 + (q ? Math.PI : 0), w), u = g.attributes.uv; for (let j = 0; j < u.count; j++) { u.setX(j, (i % 6 + u.getX(j)) / 6); u.setY(j, 1 - (Math.floor(i / 6) + 1 - u.getY(j)) / 4); } nam.push(g.translate(x, y + ym, z)); } });
  const add = (l, m, n) => { const o = new THREE.Mesh(ones(mergeGeometries(l)), m); o.name = n; o.receiveShadow = true; G.add(o); return o; }; add(boss, M.vboss, 'vw_boss').castShadow = true;
  /* the ring, twice round. Seen from outside, the near side of the wheel goes to the right to open and to the left to close */
  const RT = tex(f(2048, 1024), f(192, 96), (c, w, h) => { c.fillStyle = '#f3f3ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#20262a'; c.fillRect(0, 0, w, h * .035); c.fillRect(0, h * .965, w, h * .035); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * .70}px "Arial Black", Arial, "Liberation Sans", sans-serif`;
    const S = w / 4, arrow = (x, d) => { const a = h * .30, l = S * .10; c.beginPath(); c.moveTo(x + d * l, h / 2); c.lineTo(x, h / 2 - a); c.lineTo(x, h / 2 - a * .38); c.lineTo(x - d * l, h / 2 - a * .38); c.lineTo(x - d * l, h / 2 + a * .38); c.lineTo(x, h / 2 + a * .38); c.lineTo(x, h / 2 + a); c.closePath(); c.fill(); };
    for (let i = 0; i < 4; i++) { const o = i % 2 === 0, x = S * i; c.fillStyle = o ? '#0c7a33' : '#c01810'; c.fillText(o ? 'OPEN' : 'CLOSE', x + S * (o ? .42 : .60), h * .53, S * .62); arrow(x + S * (o ? .85 : .14), o ? 1 : -1); } });
  const rm = new THREE.MeshStandardMaterial({ map: RT, roughness: .45, polygonOffset: true, polygonOffsetFactor: -1 }); add(ring, rm, 'vw_ring');
  const cw = f(256, 128), ch = f(224, 112), NT = tex(cw * 6, ch * 4, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; VENTS.forEach(([, n, k, , t], i) => { const X = (i % 6 + .5) * cw, Y = Math.floor(i / 6) * ch, L = t.length > 2 ? t : [...t, 'VENT ' + (n + 1)], H = ch / (L.length + .3); L.forEach((q, j) => { c.fillStyle = t.length > 2 && j ? '#b01a16' : '#14181b'; c.font = `900 ${H * .86}px Arial, "Liberation Sans", sans-serif`; c.fillText(q, X, Y + H * (j + .68), cw * .94); }); }); });
  add(nam, new THREE.MeshStandardMaterial({ map: NT, transparent: true, depthWrite: false, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }), 'vw_name');
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), sc = new THREE.Vector3();
  /* a: 0 shut, 1 open. Four turns. The spindle comes up through the hub when the disc under the head is lifted */
  const list = VENTS.map(([g, n, k, [x, y, z]], i) => { const K = KIND[k], s = K.w, t = y + K.top + .10 * s / .22 + .02; return { i, g, n, big: s > .2 ? 3.2 : 2.6, at: [x, y + K.top, z], foot: y, set(a) { q.setFromAxisAngle(Y, a * 8 * Math.PI + i * .5); wheel.setMatrixAt(i, m4.compose(p.set(x, t, z), q, sc.set(s, s, s))); spin.setMatrixAt(i, m4.compose(p.set(x, t + s * (.16 + .62 * a), z), q, sc.set(s, s * .8, s))); wheel.instanceMatrix.needsUpdate = spin.instanceMatrix.needsUpdate = true; } }; });
  list.forEach(o => o.set(1)); return list;
}
