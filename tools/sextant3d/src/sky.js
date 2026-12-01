// SX-2 — sea, horizon, celestial body, light rays and the view through the telescope.
// The body is at infinity in the -X direction at altitude h, so its light travels (cos h, -sin h).
// Law of reflection is applied at the index mirror (turns with the arm) and at the fixed horizon mirror.
import * as THREE from 'three';
import { DIM } from './sextant.js';

const D2R = Math.PI / 180;
export const BODIES = {
  sun:  { kind: 'sun', name: 'Sun',  alt: 34 + 43.0 / 60, sd: 16.0 / 60, limb: true,  sky: 'day',  color: '#fff3c4' },
  lowsun: { kind: 'sun', name: 'Sun', alt: 12 + 34.0 / 60, sd: 16.0 / 60, limb: true, sky: 'glare', glareSea: true, color: '#fff3c4' },
  moon: { kind: 'moon', name: 'Moon', alt: 22 + 30.5 / 60, sd: 15.5 / 60, limb: true,  sky: 'dusk', color: '#eef0f2' },
  star: { kind: 'star', name: 'Star', alt: 46 + 18.0 / 60, sd: 0,         limb: false, sky: 'dusk', color: '#ffffff' },
};
export const targetReading = b => b.alt - b.sd;       // lower limb (or the star itself) on the horizon
const FIELD = 3.5;                                    // telescope half field of view, degrees

function gradTex(stops) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 1024; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 1024); for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SKIES = {
  day:  [[0, '#2f6fb7'], [0.3, '#5f9bd6'], [0.47, '#b9d7ee'], [0.4995, '#e3eef6'], [0.5005, '#2c5f86'], [0.56, '#1f4d73'], [1, '#12324f']],
  glare: [[0, '#3f7dc0'], [0.3, '#86b4de'], [0.44, '#e6eef2'], [0.4995, '#fffbe6'], [0.5005, '#f4f1dc'], [0.53, '#9fc0cf'], [0.6, '#3f7697'], [1, '#17405f']],
  dusk: [[0, '#0d1b33'], [0.3, '#1d3557'], [0.44, '#56608a'], [0.485, '#c98f6b'], [0.4995, '#f0c08a'], [0.5005, '#1b3046'], [0.56, '#14263a'], [1, '#0a1622']],
};
function glowTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  if (kind === 'sun') { r.addColorStop(0, '#ffffff'); r.addColorStop(0.2, '#fffbe0'); r.addColorStop(0.24, 'rgba(255,236,150,.75)'); r.addColorStop(0.5, 'rgba(255,225,130,.22)'); r.addColorStop(1, 'rgba(255,225,130,0)'); }
  else if (kind === 'moon') { r.addColorStop(0, '#f4f5f6'); r.addColorStop(0.42, '#e3e6ea'); r.addColorStop(0.46, 'rgba(225,230,240,.35)'); r.addColorStop(1, 'rgba(225,230,240,0)'); }
  else { r.addColorStop(0, '#ffffff'); r.addColorStop(0.08, '#ffffff'); r.addColorStop(0.2, 'rgba(210,225,255,.5)'); r.addColorStop(1, 'rgba(210,225,255,0)'); }
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createSky(scene, camera, sx) {
  // ---- sky dome: follows the camera, so the horizon is always at eye level and the body is at infinity ----
  const texes = { day: gradTex(SKIES.day), dusk: gradTex(SKIES.dusk), glare: gradTex(SKIES.glare) };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.MeshBasicMaterial({ map: texes.day, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }));
  dome.renderOrder = -10; dome.visible = false; scene.add(dome);
  const sprites = {};
  for (const [k, size] of [['sun', 46], ['moon', 22], ['star', 12]]) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(k), transparent: true, depthWrite: false, toneMapped: false }));
    s.scale.setScalar(size); s.visible = false; s.renderOrder = -9; scene.add(s); sprites[k] = s;
  }

  // ---- the body as the two mirrors show it: a second, crisp image that comes DOWN to the horizon as the arm moves ----
  function discTex(fill, edge) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = fill; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = edge; g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const imgTex = { sun: discTex('#ffb52e', '#e07a10'), moon: discTex('#e9ecef', '#aab1b9'), star: glowTex('star') };
  const image = new THREE.Sprite(new THREE.SpriteMaterial({ map: imgTex.sun, transparent: true, depthWrite: false, toneMapped: false }));
  image.visible = false; image.renderOrder = -8; scene.add(image);
  const NP = 40, pathGeo = new THREE.BufferGeometry(); pathGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
  const path = new THREE.Line(pathGeo, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 6, gapSize: 5, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
  path.frustumCulled = false; path.visible = false; path.renderOrder = -8; scene.add(path);
  let eyeMode = false;
  const tagPos = { real: new THREE.Vector3(), image: new THREE.Vector3(), imageVisible: false };

  // ---- rays ----
  const rays = new THREE.Group(); rays.userData.noPick = true; rays.visible = false; scene.add(rays);
  const unit = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); unit.translate(0, 0.5, 0);      // from origin along +Y
  const matBody = new THREE.MeshBasicMaterial({ color: 0xffb300, toneMapped: false });
  const matHor = new THREE.MeshBasicMaterial({ color: 0x1fa2ff, toneMapped: false });
  const seg = m => { const s = new THREE.Mesh(unit, m); rays.add(s); return s; };
  const bodySegs = [seg(matBody), seg(matBody), seg(matBody)], horSeg = seg(matHor);
  const beadGeo = new THREE.SphereGeometry(0.17, 12, 10);
  const beads = Array.from({ length: 7 }, () => { const b = new THREE.Mesh(beadGeo, new THREE.MeshBasicMaterial({ color: 0xfff1a8, toneMapped: false })); rays.add(b); return b; });
  const hbeads = Array.from({ length: 4 }, () => { const b = new THREE.Mesh(beadGeo, new THREE.MeshBasicMaterial({ color: 0xbfe4ff, toneMapped: false })); rays.add(b); return b; });
  const Y = new THREE.Vector3(0, 1, 0), dv = new THREE.Vector3();
  function place(mesh, a, b, r = 0.07) {
    dv.subVectors(b, a); const len = dv.length(); mesh.visible = len > 1e-3; if (!mesh.visible) return;
    mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(Y, dv.multiplyScalar(1 / len)); mesh.scale.set(r, len, r);
  }
  function along(pts, t, out) {            // point at fraction t of a polyline
    let total = 0; const L = []; for (let i = 1; i < pts.length; i++) { L.push(pts[i].distanceTo(pts[i - 1])); total += L[i - 1]; }
    let d = t * total; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) return out.lerpVectors(pts[i], pts[i + 1], L[i] ? Math.min(1, d / L[i]) : 0); d -= L[i]; }
    return out.copy(pts[0]);
  }

  // mirror geometry (same construction as the model)
  const H = DIM.H, hl = Math.hypot(H[0], H[1]), d1 = [H[0] / hl, H[1] / hl];
  const n0 = Math.atan2(d1[1], d1[0] - 1);
  const ZB = DIM.mirrorZ - 0.75, ZH = DIM.mirrorZ + 0.75;       // body ray uses the silvered half, horizon ray the clear half
  const telX = 1.2, eyeX = 8.8;
  const reflect = (v, n) => { const k = 2 * (v[0] * n[0] + v[1] * n[1]); return [v[0] - k * n[0], v[1] - k * n[1]]; };

  let body = null, showRays = true;
  const P = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const HP = [new THREE.Vector3(-70, H[1], ZH), new THREE.Vector3(eyeX, H[1], ZH)];
  const state = { entersTelescope: false, hitsHorizonMirror: false, offset: 0 };

  function setBody(k) {
    body = BODIES[k] ? k : null;
    dome.visible = !!body; rays.visible = !!body && showRays;
    for (const n in sprites) sprites[n].visible = !!body && n === BODIES[body].kind;
    image.visible = path.visible = !!body; if (body) { image.material.map = imgTex[BODIES[body].kind]; image.material.needsUpdate = true; }
    if (body) { dome.material.map = texes[BODIES[body].sky]; dome.material.needsUpdate = true; }
  }
  function update(s, now) {
    if (!body) return;
    const b = BODIES[body], h = b.alt * D2R;
    dome.position.copy(camera.position);
    sprites[b.kind].position.set(camera.position.x - 380 * Math.cos(h), camera.position.y + 380 * Math.sin(h), camera.position.z);
    // --- body ray ---
    const inc = [Math.cos(h), -Math.sin(h)];
    const nI = [Math.cos(n0 - s / 2 * D2R), Math.sin(n0 - s / 2 * D2R)];
    const r1 = reflect(inc, nI);
    P[0].set(-inc[0] * 75, -inc[1] * 75, ZB); P[1].set(0, 0, ZB);
    // hit on the horizon mirror plane?
    const nH = [-Math.cos(n0), -Math.sin(n0)];
    const denom = r1[0] * nH[0] + r1[1] * nH[1];
    const t = denom < -1e-6 ? (H[0] * nH[0] + H[1] * nH[1]) / denom : -1;
    let npts = 3; state.hitsHorizonMirror = false; state.entersTelescope = false;
    if (t > 0) {
      const hx = r1[0] * t, hy = r1[1] * t, off = Math.hypot(hx - H[0], hy - H[1]);
      if (off <= 1.5) {
        state.hitsHorizonMirror = true; P[2].set(hx, hy, ZB);
        const r2 = reflect(r1, nH), ang = Math.atan2(r2[1], r2[0]);
        if (Math.abs(ang) < FIELD * D2R && r2[0] > 0) {
          state.entersTelescope = true; const k = (telX - hx) / r2[0]; P[3].set(telX, hy + r2[1] * k, ZB); P[4].set(eyeX, H[1], ZB); npts = 5;
        } else { P[3].set(hx + r2[0] * 9, hy + r2[1] * 9, ZB); npts = 4; }
      }
    }
    if (!state.hitsHorizonMirror) P[2].set(r1[0] * 13, r1[1] * 13, ZB);
    place(bodySegs[0], P[0], P[1]); place(bodySegs[1], P[1], P[2]);
    if (npts >= 4) place(bodySegs[2], P[2], P[3]); else bodySegs[2].visible = false;
    place(horSeg, HP[0], new THREE.Vector3(telX, H[1], ZH));
    const pts = P.slice(0, npts), ph = (now / 2600) % 1;
    // beads only on the near part of the path so their speed looks even
    const near = [P[0].clone().lerp(P[1], 0.72), ...pts.slice(1)];
    beads.forEach((bd, i) => along(near, (ph + i / beads.length) % 1, bd.position));
    const hn = [new THREE.Vector3(-20, H[1], ZH), new THREE.Vector3(telX, H[1], ZH)];
    hbeads.forEach((bd, i) => along(hn, (ph * 1.3 + i / hbeads.length) % 1, bd.position));
    state.offset = b.alt - s;
    // image of the body: its bottom edge (or the star) is exactly (target - reading) above the horizon
    const DIST = 380, gap = targetReading(b) - s;
    const rShow = eyeMode ? (b.limb ? b.sd : 0.22) : (b.limb ? 1.7 : 1.5);       // enlarged in the overview so it is easy to see
    const e = (gap + (b.limb ? rShow : 0)) * D2R;
    image.position.set(camera.position.x - DIST * Math.cos(e), camera.position.y + DIST * Math.sin(e), camera.position.z);
    image.scale.setScalar(2 * DIST * Math.tan(rShow * D2R));
    image.material.opacity = gap < -2 * rShow - 0.5 ? 0.25 : 1;
    image.material.depthTest = !eyeMode; image.renderOrder = eyeMode ? 20 : -8;
    tagPos.image.copy(image.position); tagPos.real.copy(sprites[b.kind].position); tagPos.imageVisible = s > 0.5 && Math.abs(gap) > 2.5;      // label steps aside near the horizon so the contact is clear
    image.visible = s > 0.2 || eyeMode;
    // dotted arc from the real body down to its image
    const pa = pathGeo.attributes.position; path.visible = !eyeMode && s > 0.5;
    for (let i = 0; i < NP; i++) { const a = h + (e - h) * (i / (NP - 1)); pa.setXYZ(i, camera.position.x - (DIST - 4) * Math.cos(a), camera.position.y + (DIST - 4) * Math.sin(a), camera.position.z); }
    pa.needsUpdate = true; path.computeLineDistances();
    rays.visible = showRays && !eyeMode;                // degrees the body's centre sits above the horizon in the mirror
  }

  // ---- 2D view through the telescope ----
  function drawScope(cv, s) {
    const g = cv.getContext('2d'), W = cv.width, R = W / 2, sc = R / FIELD;
    g.clearRect(0, 0, W, W); if (!body) return null;
    const b = BODIES[body], dusk = b.sky === 'dusk', kind = b.kind;
    const idxIn = sx.shades.index.filter(x => x.userData.t > 0.6).length, horIn = sx.shades.horizon.filter(x => x.userData.t > 0.6).length;
    g.save(); g.beginPath(); g.arc(R, R, R - 2, 0, 7); g.clip();
    const skyTop = dusk ? '#22395c' : '#6aa3da', skyLow = dusk ? '#f0c08a' : '#dcebf5', seaTop = dusk ? '#1b3046' : '#2c5f86', seaLow = dusk ? '#0f2030' : '#1b4466';
    const paint = (x0, x1, horizonY, alpha) => {
      g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, W); g.clip(); g.globalAlpha = alpha;
      let gr = g.createLinearGradient(0, horizonY - W, 0, horizonY); gr.addColorStop(0, skyTop); gr.addColorStop(1, skyLow); g.fillStyle = gr; g.fillRect(0, 0, W, Math.max(0, horizonY));
      gr = g.createLinearGradient(0, horizonY, 0, horizonY + W); gr.addColorStop(0, seaTop); gr.addColorStop(1, seaLow); g.fillStyle = gr; g.fillRect(0, horizonY, W, W);
      g.restore();
    };
    g.fillStyle = '#000'; g.fillRect(0, 0, W, W);
    // direct view (clear glass): horizon across the middle; the mirror half shows the sky the index mirror is looking at
    paint(0, R, R, horIn ? 0.45 : 1);
    const seaGlare = !!b.glareSea && !horIn;
    if (seaGlare) { const gl = g.createRadialGradient(R * 0.55, R * 1.02, 0, R * 0.55, R * 1.02, R * 1.1); gl.addColorStop(0, 'rgba(255,255,255,1)'); gl.addColorStop(0.5, 'rgba(255,252,225,.92)'); gl.addColorStop(1, 'rgba(255,250,215,.55)'); g.fillStyle = gl; g.fillRect(0, 0, R, W); }
    paint(R, W, R + s * sc, 1);
    g.fillStyle = dusk ? 'rgba(10,18,34,.35)' : 'rgba(20,60,110,.12)'; g.fillRect(R, 0, R, W);
    // the body, where the mirrors put it
    const by = R - (b.alt - s) * sc, bx = R + 0.55 * sc;
    let glare = false;
    const drawBody = alpha => {
      g.globalAlpha = alpha;
      if (kind === 'star') { if (idxIn) return; g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, Math.max(2.2, W * 0.012), 0, 7); g.fill(); const gl = g.createRadialGradient(bx, by, 0, bx, by, W * 0.05); gl.addColorStop(0, 'rgba(255,255,255,.7)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(bx - W * 0.05, by - W * 0.05, W * 0.1, W * 0.1); return; }
      const rad = b.sd * sc;
      if (kind === 'sun' && !idxIn) { if (Math.abs(b.alt - s) > FIELD + 1.5) return; glare = true; const gl = g.createRadialGradient(bx, by, 0, bx, by, R * 1.5); gl.addColorStop(0, '#fff'); gl.addColorStop(0.35, 'rgba(255,255,255,.95)'); gl.addColorStop(1, 'rgba(255,250,220,.25)'); g.fillStyle = gl; g.fillRect(0, 0, W, W); return; }
      const cols = kind === 'sun' ? ['#ffd24a', '#ffae2b', '#ff8a1f', '#e0601a'] : ['#f1f2f4', '#cfd3d8', '#a9afb6', '#80868d'];
      if (kind === 'moon' && idxIn > 2) return;
      g.fillStyle = cols[Math.min(cols.length - 1, kind === 'sun' ? idxIn - 1 : idxIn)]; g.beginPath(); g.arc(bx, by, rad, 0, 7); g.fill();
    };
    g.save(); g.beginPath(); g.rect(R - 0.35 * sc, 0, W, W); g.clip(); drawBody(1); g.restore();
    g.save(); g.beginPath(); g.rect(0, 0, R - 0.35 * sc, W); g.clip(); drawBody(0.3); g.restore();
    g.globalAlpha = 1;
    if (!glare) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(R, 0); g.lineTo(R, W); g.stroke(); }
    g.restore();
    g.lineWidth = Math.max(4, W * 0.035); g.strokeStyle = '#0c0f13'; g.beginPath(); g.arc(R, R, R - g.lineWidth / 2, 0, 7); g.stroke();
    // plain-language coaching
    const gapMin = (targetReading(b) - s) * 60, far = Math.abs(b.alt - s) > FIELD + b.sd;
    const what = b.limb ? `the bottom edge of the ${b.name}` : 'the star';
    if (glare) return { ok: false, glare: 'index', msg: 'The Sun is glaring in the mirror. Swing in an INDEX shade.' };
    if (seaGlare && !far) return { ok: false, glare: 'horizon', msg: 'The sea is glaring, so the horizon is hard to see. Swing in a HORIZON shade.' };
    if (kind === 'star' && idxIn) return { ok: false, msg: 'A star is too faint to see through a shade. Swing the index shade out.' };
    if (far) return { ok: false, msg: `The ${b.name} is not in the mirror yet. Use Big move and slide the arm until it comes down into view.` };
    if (Math.abs(gapMin) <= 0.25) return { ok: true, msg: `${b.limb ? 'The bottom edge is' : 'The star is'} sitting on the horizon. Now read the arc and the drum.` };
    if (gapMin > 0) return { ok: false, msg: `Still above the horizon. Turn the drum + to bring ${what} down.` };
    return { ok: false, msg: `Gone below the horizon. Turn the drum − to lift ${what} back up.` };
  }

  return { setBody, update, drawScope, state, tagPos, setEye(on) { eyeMode = !!on; }, get eye() { return eyeMode; }, get body() { return body; }, setRays(on) { showRays = !!on; rays.visible = !!body && showRays; }, get rays() { return showRays; } };
}
