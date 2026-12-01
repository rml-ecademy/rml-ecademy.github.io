// SX-1 — 3D marine micrometer sextant, built from named components.
// Units: 1 = 1 cm. Frame lies in the XY plane. +Z is the face that carries the
// mirrors, shades and telescope (the observer's left); the handle is on -Z.
// Seen from +Z: pivot at the top (origin), arc at the bottom, telescope on the
// right looking left (-X) at the horizon mirror.
import * as THREE from 'three';
import { arcScaleTexture, drumTexture, SMIN, SMAX } from './textures.js';

const D2R = Math.PI / 180;
const A0 = -60;                               // direction of the arm at 0 deg (math angle)
export const physAngle = s => (A0 - s / 2) * D2R;  // arm turns half the scale angle
const pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

// Key dimensions (cm)
export const DIM = {
  limbInner: 13.9, limbOuter: 16.3, toothTip: 16.5,
  scaleInner: 14.4, scaleOuter: 16.2,
  wormY: -17.4, wormR: 0.9,
  drumR: 1.1, drumX0: 2.3, drumLen: 1.3,
  mirrorZ: 2.2,                                // height of the optical axis above the frame plane
  H: pol(7.6, -140 * D2R),                     // horizon mirror position
  limbL: -122.5 * D2R, limbR: -57.5 * D2R,
};

export function buildSextant(renderer) {
  const root = new THREE.Group(); root.name = 'sextant';
  const parts = {};

  // ---------- materials (one set per part so each can be tinted / highlighted) ----------
  const std = o => new THREE.MeshStandardMaterial(o);
  const M = {
    enamel: () => std({ color: 0x1d1e22, metalness: 0.55, roughness: 0.42 }),
    brass: () => std({ color: 0xa07a38, metalness: 1, roughness: 0.36 }),
    steel: () => std({ color: 0xc8ccd2, metalness: 1, roughness: 0.24 }),
    mirror: () => std({ color: 0xe9f1f7, metalness: 1, roughness: 0.02 }),
    glass: () => std({ color: 0xd6ecf5, roughness: 0.05, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
    tint: c => std({ color: c, roughness: 0.08, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false }),
    wood: () => std({ color: 0x4a2a17, metalness: 0, roughness: 0.55 }),
    red: () => std({ color: 0xd62828, metalness: 0.2, roughness: 0.4 }),
    lens: () => std({ color: 0x27405a, metalness: 0.9, roughness: 0.05 }),
  };

  // ---------- helpers ----------
  function part(id, parent, explode = [0, 0, 0]) {
    const g = new THREE.Group(); g.name = id;
    g.userData.partId = id;
    g.userData.explode = new THREE.Vector3(...explode);
    parent.add(g); parts[id] = g; return g;
  }
  const add = (parent, mesh, name) => { if (name) mesh.name = name; parent.add(mesh); return mesh; };
  function box(mat, w, h, d, x, y, z, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.z = rz; return m;
  }
  function bar(mat, x1, y1, x2, y2, w, t, z = 0) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    return box(mat, len, w, t, (x1 + x2) / 2, (y1 + y2) / 2, z, Math.atan2(y2 - y1, x2 - x1));
  }
  function cyl(mat, r, h, x, y, z, axis = 'z', seg = 32) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    if (axis === 'x') m.rotation.z = -Math.PI / 2;
    m.position.set(x, y, z); return m;
  }
  function sector(mat, r1, r2, a1, a2, t, z = 0) {
    const sh = new THREE.Shape();
    sh.absarc(0, 0, r2, a1, a2, false);
    sh.absarc(0, 0, r1, a2, a1, true);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 72 });
    const m = new THREE.Mesh(geo, mat); m.position.z = z - t / 2; return m;
  }
  function extrude(mat, pts, t, z) {
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }), mat);
    m.position.z = z; return m;
  }

  const { H, limbL, limbR } = DIM;
  const T = 0.5;                 // frame thickness
  const ZF = T / 2;              // front face of frame

  // ================= FRAME =================
  const frame = part('frame', root, [0, 0, 0]);
  {
    const m = M.enamel();
    add(frame, cyl(m, 1.55, T, 0, 0, 0), 'frame_pivot_boss');
    const [lx, ly] = pol(DIM.limbInner + 0.2, limbL), [rx, ry] = pol(DIM.limbInner + 0.2, limbR);
    add(frame, bar(m, 0, 0, lx, ly, 0.9, T), 'frame_left_limb');
    add(frame, bar(m, 0, 0, rx, ry, 0.9, T), 'frame_right_limb');
    // cross bar: carries horizon mirror, horizon shades (left lug) and telescope (right)
    add(frame, bar(m, -9.5, H[1], 5.3, H[1], 0.95, T), 'frame_cross_bar');
    add(frame, box(m, 1.9, 1.2, T, H[0] - 2.42, H[1] - 0.8, 0), 'frame_horizon_shade_lug');
    // lattice bracing
    add(frame, sector(m, 10.2, 10.95, limbL, limbR, T), 'frame_brace_arc');
    for (const a of [-106, -74]) { const [x, y] = pol(10.4, a * D2R); add(frame, bar(m, 0, H[1], x, y, 0.6, T), 'frame_diagonal'); }
    for (const a of [-113, -90, -67]) {
      const [x1, y1] = pol(10.9, a * D2R), [x2, y2] = pol(DIM.limbInner + 0.1, a * D2R);
      add(frame, bar(m, x1, y1, x2, y2, 0.6, T), 'frame_strut');
    }
    // lug for index shade hinge
    { const d = [H[0] / 7.6, H[1] / 7.6], o = [d[1], -d[0]], c = [d[0] * 3.63 + o[0] * 0.9, d[1] * 3.63 + o[1] * 0.9], l = pol(3.63, limbL);
      add(frame, bar(m, l[0], l[1], c[0] + o[0] * 0.3, c[1] + o[1] * 0.3, 1.9, T), 'frame_index_shade_lug'); }
    // telescope rising piece
    add(frame, box(m, 0.7, 0.8, 1.1, 4.7, H[1], ZF + 0.55), 'frame_rising_piece');
    // three feet on the back
    const brass = M.brass();
    for (const [x, y] of [[0, -1.2], pol(15.0, -116 * D2R), pol(15.0, -64 * D2R)]) add(frame, cyl(brass, 0.28, 2.6, x, y, -ZF - 1.3), 'frame_foot');
  }

  // ================= GRADUATED ARC =================
  const arc = part('arc', root, [0, -3.2, 0]);
  {
    const a1 = physAngle(SMAX) - 0.012, a2 = physAngle(SMIN) + 0.012;
    add(arc, sector(M.enamel(), DIM.limbInner, DIM.limbOuter, a1, a2, T), 'arc_limb');
    // engraved scale strip
    const N = 130, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const s = SMAX - (i / N) * (SMAX - SMIN), a = physAngle(s);
      pos.push(DIM.scaleInner * Math.cos(a), DIM.scaleInner * Math.sin(a), 0, DIM.scaleOuter * Math.cos(a), DIM.scaleOuter * Math.sin(a), 0);
      uv.push(i / N, 1, i / N, 0);
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const strip = new THREE.Mesh(geo, std({ map: arcScaleTexture(renderer), metalness: 0.25, roughness: 0.55 }));
    strip.position.z = ZF + 0.012; add(arc, strip, 'arc_scale');
    // rack teeth: one tooth per degree of scale
    const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(DIM.toothTip - DIM.limbOuter + 0.04, 0.075, T), M.brass(), SMAX - SMIN);
    const d = new THREE.Object3D();
    for (let i = 0; i < SMAX - SMIN; i++) {
      const a = physAngle(SMIN + i + 0.5), r = (DIM.toothTip + DIM.limbOuter) / 2;
      d.position.set(r * Math.cos(a), r * Math.sin(a), 0); d.rotation.z = a; d.updateMatrix(); teeth.setMatrixAt(i, d.matrix);
    }
    add(arc, teeth, 'arc_rack_teeth');
  }

  // ================= HANDLE (back) =================
  const handle = part('handle', root, [0, 0, -6]);
  {
    const b = M.brass(), w = M.wood();
    add(handle, cyl(b, 0.38, 2.2, 0.2, H[1], -ZF - 1.1), 'handle_post_upper');
    add(handle, cyl(b, 0.38, 2.2, 0.2, -10.55, -ZF - 1.1), 'handle_post_lower');
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(1.05, 6.6, 8, 24), w);
    grip.position.set(0.2, -7.7, -ZF - 2.9); add(handle, grip, 'handle_grip');
  }

  // ================= TELESCOPE =================
  const telescope = part('telescope', root, [5, 0, 5]);
  {
    const prof = [[0, 0], [1.2, 0], [1.25, 0.1], [1.25, 0.7], [0.82, 2.2], [0.82, 5.3], [0.62, 5.6], [0.62, 6.5], [0.9, 6.7], [0.9, 7.5], [0.55, 7.6], [0, 7.6]]
      .map(p => new THREE.Vector2(p[0], p[1]));
    const tube = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), M.enamel());
    tube.rotation.z = -Math.PI / 2; tube.position.set(1.2, H[1], DIM.mirrorZ); add(telescope, tube, 'telescope_tube');
    const obj = cyl(M.lens(), 1.12, 0.06, 1.19, H[1], DIM.mirrorZ, 'x'); add(telescope, obj, 'telescope_objective_lens');
    const eye = cyl(M.lens(), 0.5, 0.06, 8.81, H[1], DIM.mirrorZ, 'x'); add(telescope, eye, 'telescope_eyepiece_lens');
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.16, 12, 36), M.brass());
    collar.rotation.y = Math.PI / 2; collar.position.set(4.7, H[1], DIM.mirrorZ); add(telescope, collar, 'telescope_collar');
    const focus = cyl(M.brass(), 0.68, 0.5, 7.3, H[1], DIM.mirrorZ, 'x'); add(telescope, focus, 'telescope_focus_ring');
  }

  // ================= MIRROR GEOMETRY =================
  // Zero position: both mirrors parallel. Ray: object -> index mirror (at pivot) -> horizon mirror -> telescope (+X).
  const hLen = Math.hypot(H[0], H[1]);
  const d1 = [H[0] / hLen, H[1] / hLen];                   // unit vector pivot -> horizon mirror
  const n0 = Math.atan2(d1[1], d1[0] - 1);                 // index mirror normal at 0 deg
  const MZ = DIM.mirrorZ;

  function adjScrew(parent, y, z, name) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 20), M.steel());
    m.rotation.order = 'ZYX'; m.rotation.z = -Math.PI / 2; m.position.set(-0.47, y, z); m.name = name;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.07), std({ color: 0x15171a, roughness: 0.6 })); slot.position.y = -0.275; slot.name = name + '_slot'; m.add(slot);
    parent.add(m); return m;
  }
  const adj = {};
  // ================= HORIZON MIRROR (fixed) =================
  const horizonMirror = part('horizonMirror', root, [-1.5, 0, 7]);
  {
    const g = new THREE.Group(); g.rotation.order = 'ZYX'; g.position.set(H[0], H[1], 0); g.rotation.z = n0 + Math.PI; horizonMirror.add(g); adj.horizonGroup = g;
    const b = M.brass(); const w = 3.0, zb = 0.7, zt = 3.7;
    add(g, box(M.mirror(), 0.1, w, MZ - zb, -0.05, 0, (MZ + zb) / 2), 'horizon_mirror_silvered_half');
    add(g, box(M.glass(), 0.1, w, zt - MZ, -0.05, 0, (zt + MZ) / 2), 'horizon_mirror_clear_half');
    add(g, box(b, 0.14, w + 0.3, MZ - zb + 0.1, -0.17, 0, (MZ + zb) / 2 - 0.05), 'horizon_mirror_backing');
    for (const y of [-w / 2 - 0.1, w / 2 + 0.1]) add(g, box(b, 0.3, 0.2, zt - zb + 0.3, -0.08, y, (zt + zb) / 2), 'horizon_mirror_frame_side');
    add(g, box(b, 0.3, w + 0.4, 0.2, -0.08, 0, zt + 0.1), 'horizon_mirror_frame_top');
    add(g, box(b, 0.9, 2.2, zb - ZF, -0.2, 0, (zb + ZF) / 2), 'horizon_mirror_base');
    adj.horizonScrewNear = adjScrew(g, 0, 0.98, 'horizon_mirror_screw_near_frame'); adj.horizonScrewFar = adjScrew(g, 0, 1.95, 'horizon_mirror_screw_far_from_frame');
  }

  // ================= SHADES =================
  // Each shade swings about a hinge axis that runs parallel to the light path.
  function shadeSet(id, parent, explode, origin, along, inward, dists, colors, prefix) {
    const set = part(id, parent, explode); const list = [];
    const X = new THREE.Vector3(inward[0], inward[1], 0), Y = new THREE.Vector3(0, 0, 1), Z = new THREE.Vector3().crossVectors(X, Y);
    const basis = new THREE.Matrix4().makeBasis(X, Y, Z);
    const b = M.brass();
    const first = dists[0], last = dists[dists.length - 1];
    // hinge pin + post (fixed)
    const pinG = new THREE.Group(); pinG.setRotationFromMatrix(basis);
    pinG.position.set(origin[0] + along[0] * (first + last) / 2 - inward[0] * 0.9, origin[1] + along[1] * (first + last) / 2 - inward[1] * 0.9, 0.9);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, last - first + 0.7, 16), b); pin.rotation.x = Math.PI / 2; add(pinG, pin, prefix + '_hinge_pin');
    add(pinG, box(b, 0.5, 0.9 - ZF, 0.5, 0, -(0.9 + ZF) / 2 + ZF, 0), prefix + '_hinge_post');
    set.add(pinG);
    dists.forEach((dist, i) => {
      const g = new THREE.Group(); g.name = `${prefix}_${i + 1}`;
      g.setRotationFromMatrix(basis);
      g.position.set(origin[0] + along[0] * dist - inward[0] * 0.9, origin[1] + along[1] * dist - inward[1] * 0.9, 0.9);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 10, 40), b); ring.position.set(0.9, MZ - 0.9, 0); add(g, ring, g.name + '_ring');
      const glass = new THREE.Mesh(new THREE.CircleGeometry(1.14, 40), M.tint(colors[i])); glass.position.copy(ring.position); add(g, glass, g.name + '_glass');
      add(g, bar(b, 0, 0, 0.3, 0.4, 0.3, 0.12), g.name + '_lug');
      g.userData.t = 0; g.userData.target = 0;        // 0 = swung out (stowed), 1 = in the light path
      set.add(g); list.push(g);
    });
    return list;
  }
  const SHADE_OUT = 100 * D2R;
  const qz = new THREE.Quaternion(), ZAX = new THREE.Vector3(0, 0, 1);
  function applyShade(g) {
    const a = SHADE_OUT * (1 - g.userData.t);
    g.quaternion.copy(g.userData.base0).multiply(qz.setFromAxisAngle(ZAX, a));
  }
  // index shades: on the path pivot -> horizon mirror, hinge on the outer (limb) side
  const qOut = [d1[1], -d1[0]];                           // perpendicular to path
  const outward = (qOut[0] < 0) ? qOut : [-qOut[0], -qOut[1]];   // toward -X (the left limb)
  const indexShadeList = shadeSet('indexShades', root, [-4.5, 2.5, 3], [0, 0], d1, [-outward[0], -outward[1]],
    [3.0, 3.42, 3.84, 4.26], [0x1f5a3c, 0x7a4a12, 0x3a3f47, 0x6b1420], 'index_shade');
  // horizon shades: on the telescope line beyond the horizon mirror, hinge below
  const horizonShadeList = shadeSet('horizonShades', root, [-4.5, -2.5, 3], [H[0], H[1]], [-1, 0], [0, 1],
    [2.0, 2.42, 2.84], [0x1f5a3c, 0x3a3f47, 0x7a4a12], 'horizon_shade');
  function resetShadeBases(list, inward) {
    const X = new THREE.Vector3(inward[0], inward[1], 0), Y = new THREE.Vector3(0, 0, 1), Z = new THREE.Vector3().crossVectors(X, Y);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    for (const g of list) { g.userData.base0 = q.clone(); applyShade(g); }
  }
  resetShadeBases(indexShadeList, [-outward[0], -outward[1]]);
  resetShadeBases(horizonShadeList, [0, 1]);

  // ================= INDEX ARM (moving assembly) =================
  // Arm-local frame: pivot at origin, arm extends along -Y. rotation.z = 30deg - s/2.
  const indexArm = part('indexArm', root, [0, 0, 5.5]);
  const ZA = ZF + 0.06, TA = 0.3;       // arm sits just in front of the frame
  {
    const m = M.brass();
    add(indexArm, extrude(m, [[-0.6, 0.6], [0.6, 0.6], [0.95, -13.2], [1.43, -14.0], [1.43, -14.3], [-1.43, -14.3], [-1.43, -14.0], [-0.95, -13.2]], TA, ZA), 'arm_bar');
    add(indexArm, cyl(m, 1.35, TA, 0, 0, ZA + TA / 2), 'arm_pivot_disc');
    
    for (const x of [-1.25, 1.25]) add(indexArm, box(m, 0.36, 2.2, TA, x, -15.35, ZA + TA / 2), 'arm_window_rail');
    add(indexArm, box(m, 2.86, 0.5, TA, 0, -16.5, ZA + TA / 2), 'arm_window_sill');
    // index mark (pointer onto the arc scale)
    add(indexArm, extrude(M.red(), [[0, -15.72], [0.3, -16.26], [-0.3, -16.26]], 0.1, ZA), 'arm_index_mark');
    // worm housing: back plate + two bearing blocks, left open so the worm is visible
    add(indexArm, box(m, 3.6, 1.9, 0.2, 0, -17.55, -1.15), 'arm_housing_back');
    for (const x of [-1.5, 1.5]) add(indexArm, box(m, 0.5, 1.5, 1.85, x, -17.4, -0.325), 'arm_bearing_block');
    // drum index mark
    add(indexArm, box(m, 0.3, 0.5, 0.75, 1.9, -17.4, 0.93), 'arm_drum_index_post');
    add(indexArm, box(M.red(), 0.55, 0.1, 0.1, 2.05, -17.4, 1.26), 'arm_drum_index_mark');
  }

  // ---- index mirror (rides on the arm, exactly over the pivot) ----
  const indexMirror = part('indexMirror', indexArm, [0, 0, 4]);
  {
    const g = new THREE.Group(); g.rotation.order = 'ZYX'; g.rotation.z = n0 - 30 * D2R; indexMirror.add(g); adj.indexGroup = g;
    const b = M.brass(); const w = 4.2, zb = 0.75, zt = 3.65;
    add(g, box(M.mirror(), 0.1, w, zt - zb, -0.05, 0, (zt + zb) / 2), 'index_mirror_glass');
    add(g, box(b, 0.14, w + 0.3, zt - zb + 0.2, -0.17, 0, (zt + zb) / 2), 'index_mirror_backing');
    add(g, box(b, 0.3, w + 0.4, 0.2, -0.08, 0, zt + 0.1), 'index_mirror_frame_top');
    for (const y of [-w / 2 - 0.1, w / 2 + 0.1]) add(g, box(b, 0.3, 0.2, zt - zb + 0.3, -0.08, y, (zt + zb) / 2), 'index_mirror_frame_side');
    add(g, box(b, 0.9, w + 0.4, zb - ZA - TA, -0.2, 0, (zb + ZA + TA) / 2), 'index_mirror_base');
    adj.indexScrew = adjScrew(g, 0, 2.2, 'index_mirror_adjusting_screw');
  }

  // ---- worm carrier: tangent screw + drum; drops slightly when the clamp is squeezed ----
  const wormCarrier = new THREE.Group(); wormCarrier.name = 'worm_carrier'; indexArm.add(wormCarrier);
  const tangentScrew = part('tangentScrew', wormCarrier, [0, -3, 0]);
  const wormSpin = new THREE.Group(); wormSpin.position.set(0, DIM.wormY, 0); tangentScrew.add(wormSpin);
  {
    const s = M.steel();
    add(wormSpin, cyl(s, DIM.wormR - 0.14, 2.4, 0, 0, 0, 'x'), 'tangent_screw_core');
    add(wormSpin, cyl(s, 0.22, 4.6, 0.6, 0, 0, 'x', 16), 'tangent_screw_shaft');
    // screw thread (helix)
    class Helix extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const turns = 8, a = t * turns * Math.PI * 2; return o.set(-1.15 + t * 2.3, (DIM.wormR - 0.07) * Math.cos(a), (DIM.wormR - 0.07) * Math.sin(a)); } }
    add(wormSpin, new THREE.Mesh(new THREE.TubeGeometry(new Helix(), 400, 0.075, 6, false), M.brass()), 'tangent_screw_thread');
  }
  const drum = part('drum', wormCarrier, [3.2, 0, 0]);
  const drumSpin = new THREE.Group(); drumSpin.position.set(0, DIM.wormY, 0); drum.add(drumSpin);
  {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(DIM.drumR, DIM.drumR, DIM.drumLen, 64, 1, true),
      std({ map: drumTexture(renderer), metalness: 0.25, roughness: 0.5 }));
    body.rotation.z = -Math.PI / 2; body.position.x = DIM.drumX0 + DIM.drumLen / 2; add(drumSpin, body, 'drum_scale');
    const e = M.enamel();
    add(drumSpin, cyl(e, DIM.drumR, 0.05, DIM.drumX0, 0, 0, 'x', 48), 'drum_end_cap');
    add(drumSpin, cyl(e, DIM.drumR, 0.05, DIM.drumX0 + DIM.drumLen, 0, 0, 'x', 48), 'drum_end_cap');
    // knurled knob
    const knob = cyl(e, 0.95, 0.8, DIM.drumX0 + DIM.drumLen + 0.42, 0, 0, 'x', 48); add(drumSpin, knob, 'drum_knob');
    const ribM = M.steel();
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const r = box(ribM, 0.8, 0.07, 0.07, DIM.drumX0 + DIM.drumLen + 0.42, 0.96 * Math.cos(a), 0.96 * Math.sin(a)); r.rotation.x = a; add(drumSpin, r, 'drum_knob_rib'); }
  }

  // ---- clamp / release levers ----
  const clamp = part('clamp', indexArm, [-3.2, 0, 0]);
  const leverA = new THREE.Group(), leverB = new THREE.Group();
  {
    const m = std({ color: 0x8b9199, metalness: 1, roughness: 0.34 });
    for (const [lv, sgn] of [[leverA, 1], [leverB, -1]]) {
      lv.position.set(-1.75, DIM.wormY, 0); clamp.add(lv);
      add(lv, box(m, 1.9, 0.22, 1.0, -0.95, 0, 0), sgn > 0 ? 'clamp_lever_upper' : 'clamp_lever_lower');
      const pad = box(m, 0.9, 0.34, 1.2, -1.6, 0, 0); add(lv, pad, 'clamp_finger_pad');
    }
    add(clamp, cyl(M.steel(), 0.2, 1.3, -1.75, DIM.wormY, 0), 'clamp_pivot_pin');
  }

  // ================= LEARNING-MODE MOTION INDICATORS (not pickable) =================
  const arrows = new THREE.Group(); arrows.name = 'motion_indicators'; arrows.userData.noPick = true;
  function arcArrow(radius, a1, a2, color, tube = 0.1, head = 0.34) {
    const g = new THREE.Group(); g.userData.noPick = true;
    const mat = new THREE.MeshBasicMaterial({ color });
    const t = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 64, a2 - a1), mat); t.rotation.z = a1; g.add(t);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(head, head * 2.4, 16), mat); c2.position.set(radius * Math.cos(a2), radius * Math.sin(a2), 0); c2.rotation.z = a2; g.add(c2);
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(head, head * 2.4, 16), mat); c1.position.set(radius * Math.cos(a1), radius * Math.sin(a1), 0); c1.rotation.z = a1 + Math.PI; g.add(c1);
    return g;
  }
  const armArrow = arcArrow(12.4, -99 * D2R, -81 * D2R, 0xf08a24, 0.13, 0.42); armArrow.position.z = 1.1; indexArm.add(armArrow);
  const mirrorArrow = arcArrow(3.1, 150 * D2R, 205 * D2R, 0xe0a800, 0.09, 0.3); mirrorArrow.position.z = 3.95; indexArm.add(mirrorArrow);
  const drumArrow = arcArrow(1.4, 115 * D2R, 245 * D2R, 0x2fb56a, 0.07, 0.22);
  drumArrow.rotation.y = Math.PI / 2; drumArrow.position.set(DIM.drumX0 + DIM.drumLen + 0.42, DIM.wormY, 0); wormCarrier.add(drumArrow);
  const clampArrows = new THREE.Group(); clampArrows.userData.noPick = true;
  {
    const mat = new THREE.MeshBasicMaterial({ color: 0xe24a4a });
    for (const sgn of [1, -1]) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.6, 14), mat); c.position.set(-3.3, DIM.wormY + sgn * 1.25, 0.2); c.rotation.z = sgn > 0 ? Math.PI : 0; clampArrows.add(c);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 8), mat); st.position.set(-3.3, DIM.wormY + sgn * 1.85, 0.2); clampArrows.add(st);
    }
  }
  indexArm.add(clampArrows);
  const arrowList = [armArrow, mirrorArrow, drumArrow, clampArrows];

  // ---------- remember base positions for the exploded view ----------
  for (const id in parts) parts[id].userData.base = parts[id].position.clone();

  // ---------- motion API ----------
  const state = { s: 0, clamp: 0 };
  function setAngle(armScaleDeg, drumMinutes) {
    // armScaleDeg: where the arm physically is (scale degrees, may be free-sliding)
    // drumMinutes: what the drum shows (0..60)
    state.s = armScaleDeg;
    indexArm.rotation.z = (30 - armScaleDeg / 2) * D2R;
    const phi = -(drumMinutes / 60) * Math.PI * 2;
    drumSpin.rotation.x = phi; wormSpin.rotation.x = phi;
  }
  function setClamp(t) {          // 0 = locked, 1 = squeezed (worm lifted clear of the teeth)
    state.clamp = t;
    leverA.rotation.z = (-17 + 13 * t) * D2R;
    leverB.rotation.z = (17 - 13 * t) * D2R;
    wormCarrier.position.y = -0.16 * t;
  }
  function setExplode(t) {
    for (const id in parts) { const p = parts[id]; p.position.copy(p.userData.base).addScaledVector(p.userData.explode, t); }
  }
  function updateShades(dt) {
    for (const g of [...indexShadeList, ...horizonShadeList]) {
      const d = g.userData.target - g.userData.t;
      if (Math.abs(d) > 1e-4) { g.userData.t += Math.sign(d) * Math.min(Math.abs(d), dt * 2.5); applyShade(g); }
    }
  }
  setAngle(0, 0); setClamp(0);

  return { root, parts, adj, n0, arrowList, shades: { index: indexShadeList, horizon: horizonShadeList }, setAngle, setClamp, setExplode, updateShades, state };
}
