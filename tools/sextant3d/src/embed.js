// Embeds the 3D sextant inside another ECADEMY trainer (the Sextant / Celestial Fix simulator).
// The host owns the state; this module only draws it and reports which part was tapped.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildSextant, DIM } from './sextant.js';
import { attachManual } from './manual.js';

const D2R = Math.PI / 180;
function mount(el) {
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none;border-radius:inherit';
  el.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(-10, 12, 30); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 12, bottom: -24, near: 1, far: 90 }); key.target.position.set(0, -6, 0); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(14, 6, -26); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7a8796, 0.5));
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 600);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.09; controls.minDistance = 5; controls.maxDistance = 110;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

  const sx = buildSextant(renderer);
  for (const a of sx.arrowList) a.visible = false;
  // holder turns the whole instrument about the line of sight (tilt / rocking)
  const holder = new THREE.Group(); holder.position.set(0, DIM.H[1], DIM.mirrorZ); sx.root.position.set(0, -DIM.H[1], -DIM.mirrorZ); holder.add(sx.root); scene.add(holder);

  // host part ids -> meshes
  const own = (g, out = []) => { for (const c of g.children) { if (c.userData.noPick || c.userData.partId) continue; if (c.isMesh) out.push(c); own(c, out); } return out; };
  const isScrew = m => /mirror_(adjusting_)?screw/.test(m.name);
  const P = sx.parts, A = sx.adj, withSlot = m => [m, ...m.children];
  const groups = {
    p_frame: own(P.frame), p_arc: own(P.arc), p_tel: own(P.telescope), p_handle: own(P.handle),
    p_hm: own(P.horizonMirror).filter(m => !isScrew(m)), p_im: own(P.indexMirror).filter(m => !isScrew(m)),
    p_hs: own(P.horizonShades), p_is: own(P.indexShades), p_arm: own(P.indexArm), p_clamp: own(P.clamp),
    p_drum: [...own(P.drum), ...own(P.tangentScrew)],
    p_scr_im: withSlot(A.indexScrew), p_scr_hs: withSlot(A.horizonScrewFar), p_scr_hi: withSlot(A.horizonScrewNear),
  };
  const pickList = [];
  for (const id in groups) for (const m of groups[id]) { m.userData.hostId = id; m.castShadow = m.receiveShadow = !m.material.transparent; pickList.push(m); }

  // camera
  const CENTER = new THREE.Vector3(-0.3, -8.3, 0.3); let tween = null, curView = '';
  const fit = r => { const v = camera.fov * D2R, h = 2 * Math.atan(Math.tan(v / 2) * camera.aspect); return r / Math.sin(Math.min(v, h) / 2); };
  function fly(target, dir, radius, ms = 800) {
    const p1 = target.clone().addScaledVector(new THREE.Vector3(...dir).normalize(), fit(radius));
    if (!ms) { camera.position.copy(p1); controls.target.copy(target); controls.update(); tween = null; return; }
    tween = { t0: performance.now(), ms, p0: camera.position.clone(), p1, q0: controls.target.clone(), q1: target.clone() };
  }
  function mirrorView(a, at, sg, ms) { const L = [-Math.sin(a), Math.cos(a)], B = [-Math.cos(a), -Math.sin(a)]; fly(new THREE.Vector3(at[0], at[1], 2.1), [sg * L[0] + B[0] * 0.55, sg * L[1] + B[1] * 0.55, 0.6], 4.4, ms); }
  let lastS = 0;
  function view(name, ms) {
    curView = name;
    if (name === 'indexScrew') mirrorView(sx.n0 - lastS / 2 * D2R, [0, 0], -1, ms);
    else if (name === 'horizonScrews') mirrorView(sx.n0 + Math.PI, DIM.H, 1, ms);
    else if (name === 'rear') fly(CENTER, [0.25, 0.1, -1], 12.4, ms);
    else fly(CENTER, [-0.22, 0.08, 1], 12.2, ms);
  }

  // picking (tap, not drag)
  let pickCb = null, down = null; const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; tween = null; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7 || performance.now() - down.t > 600) { down = null; return; } down = null;
    const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camera); const hit = ray.intersectObjects(pickList, false)[0];
    if (hit && pickCb) pickCb(hit.object.userData.hostId, e.shiftKey);
  });

  // hands-on: drag the arm / the drum (registered in the capture phase, so it wins over the orbit controls)
  let man = null;
  attachManual({ canvas, camera, root: sx.root, pickList,
    kindOf: m => /^arm_drum_index/.test(m.name) ? 'drum' : (m.userData.hostId === 'p_arm' || m.userData.hostId === 'p_clamp') ? 'arm' : m.userData.hostId === 'p_drum' ? 'drum' : null,
    enabled: () => !!man, onArmStart: () => { tween = null; return man.armStart(); }, onArmMove: d => man.armMove(d), onArmEnd: () => man.armEnd(), onDrum: n => man.drum(n),
    onTap: (m, e) => { if (pickCb) pickCb(m.userData.hostId, e.shiftKey); } });
  const tmp = new THREE.Vector3(), box = new THREE.Box3();
  function screenOf(id) { sx.root.updateMatrixWorld(true); box.makeEmpty(); for (const m of groups[id] || []) box.expandByObject(m); box.getCenter(tmp).project(camera); const r = canvas.getBoundingClientRect(); return [r.left + (tmp.x + 1) / 2 * r.width, r.top + (1 - tmp.y) / 2 * r.height]; }
  let w = 0, h = 0, clampT = 0, last = performance.now(), hlPrev = null, first = true;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function render(st) {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const cw = el.clientWidth, ch = el.clientHeight;
    if (cw && ch && (cw !== w || ch !== h)) { w = cw; h = ch; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (first) { view('front', 0); first = false; } }
    if (!w) return;
    lastS = st.s;
    sx.setAngle(st.s, st.min);
    clampT += ((st.clampOpen ? 1 : 0) - clampT) * Math.min(1, dt * 14); sx.setClamp(clampT);
    sx.shades.index.forEach((g, i) => g.userData.target = i < st.shI ? 1 : 0);
    sx.shades.horizon.forEach((g, i) => g.userData.target = st.shH && i === 0 ? 1 : 0);
    sx.updateShades(dt);
    holder.rotation.x = (st.tilt || 0) * D2R;
    A.indexGroup.rotation.y = (st.perp || 0) * 0.55 * D2R; A.horizonGroup.rotation.y = (st.side || 0) * 0.8 * D2R;
    A.indexScrew.rotation.y = (st.scr ? st.scr.perp : 0) * 0.6; A.horizonScrewFar.rotation.y = (st.scr ? st.scr.side : 0) * 0.6; A.horizonScrewNear.rotation.y = (st.scr ? st.scr.ie : 0) * 0.6;
    // highlight
    if (hlPrev && hlPrev !== st.hl) for (const m of groups[hlPrev] || []) m.material.emissive && m.material.emissive.setRGB(0, 0, 0);
    if (st.hl && groups[st.hl]) { const k = 0.3 + 0.25 * Math.sin(now / 220); for (const m of groups[st.hl]) m.material.emissive && m.material.emissive.setRGB(k, k * 0.7, k * 0.08); }
    hlPrev = st.hl || null;
    if (tween) { const k = Math.min(1, (now - tween.t0) / tween.ms), e = ease(k); camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.q0, tween.q1, e); if (k >= 1) tween = null; }
    controls.update(); renderer.render(scene, camera);
  }
  return { render, view, onPick: fn => { pickCb = fn; }, onManual: m => { man = m; }, screenOf, hitAt: (x, y) => { const r = canvas.getBoundingClientRect(); v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, camera); const hh = ray.intersectObjects(pickList, false)[0]; return hh ? hh.object.userData.hostId + ':' + hh.object.name : null; }, get currentView() { return curView; }, canvas };
}
window.SX3D = { mount };
