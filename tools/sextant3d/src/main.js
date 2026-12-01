// SX-1 — interactive viewer: camera, selection, learning mode, exploded view, motion controls.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildSextant, DIM } from './sextant.js';
import { PARTS, PART_BY_ID } from './parts.js';
import { createSky, BODIES, targetReading } from './sky.js';
import { STEPS, drawPerp, drawSide, drawIE } from './guide.js';
import { attachManual } from './manual.js';

const $ = id => document.getElementById(id);
const canvas = $('c'), stage = $('stage');

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.98;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-10, 12, 30); scene.add(key);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
Object.assign(key.shadow.camera, { left: -17, right: 17, top: 12, bottom: -24, near: 1, far: 90 }); key.target.position.set(0, -6, 0); scene.add(key.target);
const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(14, 6, -26); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8894a3, 0.55));

const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 1200);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.09;
controls.minDistance = 4; controls.maxDistance = 140;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

const sx = buildSextant(renderer);
scene.add(sx.root);
const CENTER = new THREE.Vector3(-0.2, -8.3, 0.3), RADIUS = 12.6;
const sky = createSky(scene, camera, sx);

// ---------- part bookkeeping ----------
function ownMeshes(group, includeChildParts, out = []) {
  for (const ch of group.children) {
    if (ch.userData.noPick) continue;
    if (ch.userData.partId && !includeChildParts) continue;
    if (ch.isMesh) out.push(ch);
    ownMeshes(ch, includeChildParts, out);
  }
  return out;
}
const partMeshes = {}, pickList = [];
for (const p of PARTS) {
  partMeshes[p.id] = ownMeshes(sx.parts[p.id], false);
  for (const m of partMeshes[p.id]) { m.userData.owner = p.id; m.userData.baseColor = m.material.color.clone(); m.userData.baseOpacity = m.material.opacity; m.userData.baseTransparent = m.material.transparent; m.castShadow = !m.material.transparent; m.receiveShadow = !m.material.transparent; pickList.push(m); }
}
function partBox(id) {
  const box = new THREE.Box3();
  for (const m of ownMeshes(sx.parts[id], true)) box.expandByObject(m);
  return box;
}

// ---------- camera moves ----------
let camTween = null;
function fitDistance(radius) {
  const v = camera.fov * Math.PI / 180, h = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
  return radius / Math.sin(Math.min(v, h) / 2);
}
function flyTo(target, dir, radius, ms = 750) {
  const d = new THREE.Vector3(...dir).normalize();
  const pos = target.clone().addScaledVector(d, fitDistance(radius));
  if (ms <= 0) { setEye(false); camera.position.copy(pos); controls.target.copy(target); controls.update(); camTween = null; return; }
  setEye(false);
  camTween = { t0: performance.now(), ms, p0: camera.position.clone(), p1: pos, q0: controls.target.clone(), q1: target.clone() };
}
const VIEWS = { front: [0, 0, 1], rear: [0, 0, -1], side: [1, 0.04, 0.04], quarter: [-0.5, 0.22, 1], sea: [0.62, -0.2, 1], sky: [0.9, -0.3, 0.36] };
const EYE = new THREE.Vector3(0.95, DIM.H[1], DIM.mirrorZ);
function setEye(on) {
  if (!sky || sky.eye === !!on) return;
  sky.setEye(on); stage.classList.toggle('eye', !!on);
  for (const m of partMeshes.horizonMirror) if (/silvered|backing|base|screw/.test(m.name)) m.visible = !on;
  for (const a of sx.arrowList) a.visible = learning && !on;
  for (const k of ['indexShades', 'horizonShades']) for (const m of partMeshes[k]) if (/_glass$/.test(m.name)) m.material.opacity = on ? 0.3 : 0.62;
  camera.fov = on ? 9 : (sky.body ? 46 : 32); camera.near = on ? 0.05 : 0.5; camera.updateProjectionMatrix();
  controls.enabled = !on;
}
function setView(name, ms) {
  if (name === 'eye') { if (!sky.body) setSky('sun', false); camTween = null; setEye(true); camera.position.copy(EYE); controls.target.set(-60, DIM.H[1], DIM.mirrorZ); camera.lookAt(controls.target); return; }
  setEye(false);
  flyTo(CENTER, VIEWS[name] || VIEWS.front, explodeTarget ? RADIUS * 1.45 : RADIUS, ms);
}

// ---------- selection ----------
let selected = null;
const HILITE = new THREE.Color(0x1f8fff);
function select(id, zoom = true) {
  if (selected) for (const m of partMeshes[selected]) m.material.emissive && m.material.emissive.setRGB(0, 0, 0);
  selected = id && PART_BY_ID[id] ? id : null;
  document.querySelectorAll('#parts button').forEach(b => b.classList.toggle('on', b.dataset.id === selected));
  renderInfo();
  if (selected && zoom) {
    const box = partBox(selected), sph = box.getBoundingSphere(new THREE.Sphere());
    flyTo(sph.center, PART_BY_ID[selected].view, Math.max(sph.radius * 1.45, 3.4));
  }
  $('tag').style.display = selected ? 'block' : 'none';
  if (selected) $('tag').textContent = PART_BY_ID[selected].name;
}
function renderInfo() {
  const el = $('info');
  if (guide !== null) { renderGuide(); return; }
  if (!selected) {
    el.innerHTML = '<h3>Meet the sextant</h3><p>A sextant measures the angle between the horizon and the sun, the moon or a star.</p><p><b>Try this</b>Tap any part of the sextant, or pick a name from the list. The part lights up and the view moves closer.</p><p><b>Coloured parts move</b>Use the two sliders to move them. Grey and black parts stay still.</p>';
    return;
  }
  const p = PART_BY_ID[selected];
  let h = `<h3>${p.name}</h3><div><span class="badge ${p.moves ? 'mv' : 'fx'}">${p.moves ? 'Moving part' : 'Fixed part'}</span></div>`;
  h += `<p><b>What it is</b>${p.what}</p><p><b>What it does</b>${p.does}</p>`;
  if (p.watch) h += `<p><b>Watch it move</b>${p.watch}</p>`;
  if (p.shades) h += `<div id="shadeBtns">${sx.shades[p.shades].map((g, i) => `<button data-sh="${p.shades}:${i}" class="${g.userData.target ? 'on' : ''}">Shade ${i + 1}: ${g.userData.target ? 'in' : 'out'}</button>`).join('')}</div>`;
  el.innerHTML = h;
}
$('info').addEventListener('click', e => {
  const b = e.target.closest('[data-sh]'); if (!b) return;
  const [k, i] = b.dataset.sh.split(':'); const g = sx.shades[k][+i];
  g.userData.target = g.userData.target ? 0 : 1; renderInfo();
});

// parts list
$('parts').innerHTML = PARTS.map(p => `<button data-id="${p.id}"><i style="${p.color ? 'background:#' + p.color.toString(16).padStart(6, '0') : ''}"></i>${p.name}</button>`).join('');
$('parts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(b.dataset.id === selected ? null : b.dataset.id); if (!selected) setView('quarter'); });

// tap to pick (ignore drags)
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; camTween = null; });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7 || performance.now() - down.t > 600) { down = null; return; }
  down = null;
  const r = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(pickList, false)[0];
  if (hit) select(hit.object.userData.owner); else select(null);
});

// ---------- modes ----------
let learning = true, xray = false, explodeTarget = 0, explodeT = 0;
function applyLook() {
  for (const p of PARTS) for (const m of partMeshes[p.id]) {
    const mat = m.material;
    const tinted = learning && p.color && !mat.transparent_glass;
    const isOptic = /glass|silvered|clear|lens|screw/.test(m.name) || m.userData.baseTransparent;
    if (!isOptic) {
      if (learning && p.color) mat.color.set(p.color).lerp(m.userData.baseColor, mat.map ? 0.0 : 0.12);
      else mat.color.copy(m.userData.baseColor);
      if (mat.map && learning && p.color) mat.color.set(p.color).lerp(new THREE.Color(0xffffff), 0.55);
      if (learning && p.color) { mat.metalness = Math.min(mat.metalness, 0.35); mat.roughness = Math.max(mat.roughness, 0.45); }
    }
    const ghost = xray && !p.moves && (p.id === 'frame' || p.id === 'arc' || p.id === 'handle');
    if (!m.userData.baseTransparent) { mat.transparent = ghost; mat.opacity = ghost ? 0.16 : 1; mat.depthWrite = !ghost; mat.needsUpdate = true; }
  }
  for (const a of sx.arrowList) a.visible = learning;
}
function setToggle(btn, on) { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); }
$('tLearn').onclick = () => { learning = !learning; setToggle($('tLearn'), learning); applyLook(); };
$('tXray').onclick = () => { xray = !xray; setToggle($('tXray'), xray); applyLook(); };
$('tExplode').onclick = () => setExplode(!explodeTarget);
function setExplode(on) { explodeTarget = on ? 1 : 0; setToggle($('tExplode'), !!on); if (!selected) setView('quarter'); }
document.querySelectorAll('#views [data-view]').forEach(b => b.onclick = () => { select(null, false); setView(b.dataset.view); });
$('reset').onclick = () => { ieOn = false; Object.assign(ERR0, { perp: 6, side: -5, ie: 2.4 }); Object.assign(err, ERR0); for (const k in gDone) delete gDone[k]; if (guide !== null) { guide = null; document.body.classList.remove('guiding'); setToggle($('startGuide'), false); } select(null, false); setExplode(false); setReading(0, 0); setView(sky.body ? 'sky' : 'quarter'); };

// ---------- sky: sea, horizon, body, rays, telescope view ----------
const scope = $('scope'), scopeBox = $('scopeBox'), scopeMsg = $('scopeMsg');
function setSky(k, fly = true) {
  sky.setBody(k);
  document.querySelectorAll('#sky [data-body]').forEach(b => b.classList.toggle('on', b.dataset.body === (sky.body || 'off')));
  scopeBox.style.display = (sky.body || guide !== null) ? '' : 'none'; $('tRays').style.display = sky.body ? '' : 'none';
  stage.classList.toggle('sea', !!sky.body);
  if (!sky.eye) { camera.fov = sky.body ? 46 : 32; camera.updateProjectionMatrix(); }
  if (!sky.body) setEye(false);
  if (fly && !sky.eye) { select(null, false); setView(sky.body ? 'sky' : 'quarter'); }
}
document.querySelectorAll('#sky [data-body]').forEach(b => b.onclick = () => setSky(b.dataset.body === 'off' ? null : b.dataset.body));
$('qIdx').onclick = () => { const g = sx.shades.index[0]; g.userData.target = g.userData.target ? 0 : 1; if (selected) renderInfo(); };
$('qHor').onclick = () => { const g = sx.shades.horizon[0]; g.userData.target = g.userData.target ? 0 : 1; if (selected) renderInfo(); };
$('tRays').onclick = () => { sky.setRays(!sky.rays); setToggle($('tRays'), sky.rays); };

// ---------- guided checks before a sight: the guide shows it, then the student copies it ----------
const ERR0 = { perp: 6, side: -5, ie: 2.4 };
const err = { ...ERR0 }; let ieOn = false, guide = null, gDemo = null; const gDone = {};
function guideOk(gs, ok) {
  if (ok && !gDemo && !gDone[gs.id]) { gDone[gs.id] = true; const n = $('gNext'); if (n) n.disabled = false; const st = $('gStatus'); if (st) { st.textContent = 'Well done. You did it yourself. Press Next.'; st.className = 'ok'; } }
}
function setMsg(msg, ok) { if (scopeMsg.textContent !== msg) scopeMsg.textContent = msg; scopeBox.classList.toggle('ok', !!ok); scopeBox.classList.remove('warn'); $('glare').className = ''; }
function guideTick(gs, s, sOpt, dt) {
  // demonstration first
  if (gDemo) {
    const t = (performance.now() - gDemo.t0) / 1000;
    if (gs.err) { const k = Math.min(1, Math.max(0, (t - 0.6) / 2.6)); err[gs.err] = ERR0[gs.err] * (1 - k); const sl = $('gSlider'); if (sl) sl.value = err[gs.err]; if (t > 4.8) { err[gs.err] = ERR0[gs.err]; if (sl) sl.value = err[gs.err]; endDemo(); } }
    else if (gs.id === 'ie') { if (t > 0.6 && Math.abs(deg * 60 + min - err.ie) > 0.04) { min += Math.sign(err.ie - (deg * 60 + min)) * Math.min(Math.max(dt, 0.03) * 1.1, Math.abs(err.ie - (deg * 60 + min))); normalise(); sync(); gDemo.hold = t; } else if (t > (gDemo.hold || 0.6) + 2.2) { setReading(0, 0); endDemo(); } }
    else if (gs.id === 'shade') { sx.shades.index[0].userData.target = t > 0.8 ? 1 : 0; sx.shades.horizon[0].userData.target = t > 2.4 ? 1 : 0; if (t > 5.2) { sx.shades.index[0].userData.target = 0; sx.shades.horizon[0].userData.target = 0; endDemo(); } }
  }
  if (gs.id === 'perp') { drawPerp(scope, err.perp); const ok = Math.abs(err.perp) < 0.5; setMsg(ok ? 'One unbroken line. The index mirror is upright.' : 'The arc in the mirror is ' + (err.perp > 0 ? 'higher' : 'lower') + ' than the real arc. The mirror is leaning.', ok); guideOk(gs, ok); }
  else if (gs.id === 'side') { drawSide(scope, err.side); const ok = Math.abs(err.side) < 0.5; setMsg(ok ? 'The two stars are one. No side error.' : 'The star in the mirror is to the ' + (err.side > 0 ? 'right' : 'left') + '. That is side error.', ok); guideOk(gs, ok); }
  else if (gs.id === 'ie') {
    const d = s * 60 - err.ie; drawIE(scope, d); const ok = Math.abs(d) < 0.12, v = Math.abs(err.ie).toFixed(1);
    setMsg(ok ? `One straight horizon. The reading is ${v}\u2032 ${err.ie >= 0 ? 'ON the arc, so SUBTRACT' : 'OFF the arc, so ADD'} ${v}\u2032 ${err.ie >= 0 ? 'from' : 'to'} every sight.` : 'The horizon is broken into a step. Turn the drum ' + (d < 0 ? '+' : '\u2212') + ' slowly until it is one straight line.', ok);
    guideOk(gs, ok);
  }
}
let auto = false, autoT = 0;
function startDemo() {
  const gs = STEPS[guide], b = $('gShow'); if (gs.err) err[gs.err] = ERR0[gs.err]; if (gs.id === 'ie') setReading(0, 0);
  gDemo = { t0: performance.now() }; if (b) { b.disabled = true; b.textContent = 'Watch\u2026'; }
  const st = $('gStatus'); if (st) { st.textContent = auto ? 'Sample: watch the guide do it. The next check follows by itself.' : 'Watch the guide do it.'; st.className = ''; }
}
function endDemo() { gDemo = null;
  if (auto) { autoT = setTimeout(() => { if (!auto || guide === null) return; if (STEPS[guide].id !== 'shade') { enterStep(guide + 1); startDemo(); } else { auto = false; enterStep(1); const st = $('gStatus'); if (st) { st.textContent = 'That was the sample of all four checks. Now it is your turn. Start with Check 1.'; st.className = 'do'; } } }, 900); } const b = $('gShow'); if (b) { b.disabled = false; b.textContent = 'Show me again'; } const st = $('gStatus'); if (st && !gDone[STEPS[guide].id]) { st.textContent = 'Now you do it. Copy what you just saw.'; st.className = 'do'; } }
function mirrorView(a, at, sg = 1) {      // a: world angle of the mirror normal; view from behind and along the mirror
  const L = [-Math.sin(a), Math.cos(a)], B = [-Math.cos(a), -Math.sin(a)];
  flyTo(new THREE.Vector3(at[0], at[1], 2.1), [sg * L[0] + B[0] * 0.5, sg * L[1] + B[1] * 0.5, 0.6], 3.6);
}
function renderGuide() {
  const gs = STEPS[guide], last = guide === STEPS.length - 1, needs = gs.id !== 'intro' && gs.id !== 'done';
  let h = `<div class="gstep">Step ${guide + 1} of ${STEPS.length}</div><h3>${gs.title}</h3>${gs.html}`;
  if (needs) h += `<div class="gbtns"><button id="gShow" data-g="show">Show me how</button>${gs.id === 'ie' ? `<button data-g="flip">Try ${err.ie >= 0 ? 'an OFF' : 'an ON'} the arc sextant</button>` : ''}</div>`;
  if (gs.err) h += `<label class="gsl">${gs.screw}<input id="gSlider" type="range" min="-10" max="10" step="0.1" value="${err[gs.err]}"></label>`;
  if (needs) h += `<div id="gStatus" class="${gDone[gs.id] ? 'ok' : ''}">${gDone[gs.id] ? 'Done. Press Next.' : 'First press "Show me how" and watch. Then copy it yourself.'}</div>`;
  h += `<div class="gnav"><button data-g="back" ${guide === 0 ? 'disabled' : ''}>Back</button><button id="gNext" data-g="next" class="on" ${needs && !gDone[gs.id] ? 'disabled' : ''}>${last ? 'Finish' : 'Next'}</button><button data-g="exit">Exit</button></div>`;
  $('info').innerHTML = h; $('info').scrollTop = 0;
}
function enterStep(i) {
  guide = i; gDemo = null; const gs = STEPS[i]; document.body.classList.add('guiding'); setToggle($('startGuide'), true);
  for (const k of ['index', 'horizon']) sx.shades[k].forEach(g => g.userData.target = 0);
  if (gs.id === 'intro') { setSky(null, false); setView('quarter'); select(null, false); }
  if (gs.id === 'perp') { err.perp = ERR0.perp; setSky(null, false); setReading(35, 0); select('indexMirror', false); mirrorView(sx.n0 - 17.5 * Math.PI / 180, [0, 0], -1); }
  if (gs.id === 'side') { err.side = ERR0.side; setSky('star', false); setReading(0, 0); select('horizonMirror', false); mirrorView(sx.n0 + Math.PI, DIM.H); }
  if (gs.id === 'ie') { ieOn = true; setSky('sun', false); setReading(0, 0); select('drum'); }
  if (gs.id === 'shade') { setSky('lowsun', false); const t = targetReading(BODIES.lowsun) * 60 + (ieOn ? err.ie : 0); setReading(Math.floor(t / 60), t - Math.floor(t / 60) * 60); select(null, false); setView('eye'); }
  if (gs.id === 'done') { setSky('sun', false); setReading(0, 0); select(null, false); setView('sky'); }
  scopeBox.style.display = (sky.body || gs.id !== 'intro') ? '' : 'none';
  scopeBox.querySelector('.cap').textContent = gs.id === 'perp' ? 'Looking into the index mirror' : 'Through the telescope';
  renderGuide();
}
function exitGuide() { scopeBox.querySelector('.cap').textContent = 'Through the telescope'; auto = false; clearTimeout(autoT); guide = null; gDemo = null; document.body.classList.remove('guiding'); setToggle($('startGuide'), false); scopeBox.style.display = sky.body ? '' : 'none'; select(null, false); renderInfo(); if (!sky.body) setSky('sun', true); else setView('sky'); }
$('startGuide').onclick = () => guide === null ? enterStep(0) : exitGuide();
$('info').addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b || guide === null) return; const a = b.dataset.g, gs = STEPS[guide];
  if (a !== 'auto') { auto = false; clearTimeout(autoT); }
  if (a === 'next') { if (guide === STEPS.length - 1) exitGuide(); else enterStep(guide + 1); }
  else if (a === 'back') enterStep(Math.max(0, guide - 1));
  else if (a === 'exit') exitGuide();
  else if (a === 'flip') { err.ie = err.ie >= 0 ? -2.6 : 2.4; ERR0.ie = err.ie; delete gDone.ie; setReading(0, 0); renderGuide(); }
  else if (a === 'show') startDemo();
  else if (a === 'auto') { auto = true; enterStep(1); startDemo(); }
});
$('info').addEventListener('input', e => { if (e.target.id === 'gSlider' && guide !== null && !gDemo) err[STEPS[guide].err] = +e.target.value; });

// ---------- instrument state ----------
// deg: whole degrees held by the rack tooth. min: minutes shown on the drum.
let deg = 0, min = 0, free = null, clampT = 0, jog = 0, demo = null, snap = null;
const MAXS = 120;
function setReading(d, m) { deg = d; min = m; normalise(); free = null; snap = null; sync(); sx.setAngle(deg + min / 60, min); }
function normalise() {
  while (min >= 60) { min -= 60; deg++; }
  while (min < 0) { min += 60; deg--; }
  if (deg + min / 60 > MAXS) { deg = MAXS; min = 0; }
  if (deg + min / 60 < -3) { deg = -3; min = 0; }
}
function sync() {
  const s = deg + min / 60;
  if (free === null) $('coarse').value = s;
  $('fine').value = min;
  const mm = (Math.round(min * 10) / 10).toFixed(1).padStart(4, '0');
  if (free !== null) { $('rBig').textContent = 'Arm is free'; $('rSub').textContent = 'Let go to lock it on the arc'; }
  else if (s < -1e-6) { const off = -s * 60, od = Math.floor(off / 60), om = (off - od * 60).toFixed(1).padStart(4, '0');
    $('rBig').innerHTML = `${od}&deg; ${om}&prime; <span style="font-size:.5em">OFF the arc</span>`; $('rSub').innerHTML = `Drum shows ${mm}&prime;, so 60 &minus; ${mm} = ${om}&prime; off the arc`; }
  else { $('rBig').innerHTML = `${deg}&deg; ${mm}&prime;`; $('rSub').innerHTML = `Arc ${deg}&deg; + Drum ${mm}&prime;` + (ieOn ? ` &middot; Index error ${Math.abs(err.ie).toFixed(1)}&prime; ${err.ie >= 0 ? 'ON (subtract)' : 'OFF (add)'}` : ''); }
}
function releaseCoarse() {
  if (free === null) return;
  let d = Math.round(free - min / 60); d = Math.max(0, Math.min(MAXS - 1, d));
  snap = { from: free, t0: performance.now() }; deg = d; normalise(); free = null; sync();
}
const coarse = $('coarse'), fine = $('fine');
coarse.addEventListener('input', () => { demo = null; free = +coarse.value; sync(); });
coarse.addEventListener('pointerdown', () => { demo = null; free = +coarse.value; sync(); });
for (const ev of ['change', 'pointerup', 'pointercancel', 'blur']) coarse.addEventListener(ev, () => { if (!handArm) releaseCoarse(); });
fine.addEventListener('input', () => { demo = null; min = +fine.value; normalise(); sync(); });
function hold(btn, dir) {
  const start = e => { e.preventDefault(); demo = null; jog = dir; }, stop = () => { jog = 0; };
  btn.addEventListener('pointerdown', start); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, stop);
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); min += dir; normalise(); sync(); } });
}
hold($('minus'), -1); hold($('plus'), 1);
$('demoBig').onclick = () => { const s = deg + min / 60; demo = { type: 'big', t: 0, from: s, to: s < 60 ? s + 40 : s - 40 }; };
$('demoFine').onclick = () => { demo = { type: 'fine', t: 0, left: 90 }; };

// ---------- hands-on: drag the index arm along the arc, drag the drum to turn it ----------
let handArm = false;
attachManual({ canvas, camera, root: sx.root, pickList,
  kindOf: m => /^arm_drum_index/.test(m.name) ? 'drum' : (m.userData.owner === 'indexArm' || m.userData.owner === 'clamp') ? 'arm' : (m.userData.owner === 'drum' || m.userData.owner === 'tangentScrew') ? 'drum' : null,
  enabled: () => !sky.eye && !gDemo && !demo,
  onArmStart: () => { camTween = null; handArm = true; free = deg + min / 60; handArm0 = free; sync(); return true; },
  onArmMove: d => { free = Math.max(0, Math.min(MAXS, handArm0 + d)); coarse.value = free; sync(); },
  onArmEnd: () => { handArm = false; releaseCoarse(); },
  onDrum: n => { camTween = null; min += n * 0.2; normalise(); sync(); },
  onTap: m => select(m.userData.owner) });
let handArm0 = 0;

// ---------- resize ----------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); resize();

// ---------- frame loop ----------
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const v3 = new THREE.Vector3(), sphT = new THREE.Sphere(), qInv = new THREE.Quaternion(); let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  // demos
  if (demo && demo.type === 'big') {
    demo.t += dt; const k = Math.min(1, Math.max(0, (demo.t - 0.5) / 2.4));
    free = demo.from + (demo.to - demo.from) * ease(k); coarse.value = free;
    if (demo.t > 3.3) { demo = null; releaseCoarse(); } else sync();
  } else if (demo && demo.type === 'fine') {
    const step = Math.min(demo.left, dt * 24); min += step; demo.left -= step; normalise(); sync(); if (demo.left <= 0) demo = null;
  }
  if (jog) { min += jog * dt * 14; normalise(); sync(); }
  // clamp levers follow the free state
  const ct = free !== null ? 1 : 0; clampT += (ct - clampT) * Math.min(1, dt * 14); sx.setClamp(clampT);
  // arm position
  let s = free !== null ? free : deg + min / 60;
  if (snap) { const k = Math.min(1, (now - snap.t0) / 160); s = snap.from + (s - snap.from) * k; if (k >= 1) snap = null; }
  sx.setAngle(s, min);
  sx.updateShades(dt);
  // exploded view
  if (explodeT !== explodeTarget) { explodeT += Math.sign(explodeTarget - explodeT) * Math.min(Math.abs(explodeTarget - explodeT), dt * 1.6); sx.setExplode(ease(explodeT)); }
  // camera tween
  if (camTween) {
    const k = Math.min(1, (now - camTween.t0) / camTween.ms), e = ease(k);
    camera.position.lerpVectors(camTween.p0, camTween.p1, e); controls.target.lerpVectors(camTween.q0, camTween.q1, e);
    if (k >= 1) camTween = null;
  }
  if (!sky.eye) controls.update();
  for (const [id, key] of [['tagReal', 'real'], ['tagImage', 'image']]) {
    const el = $(id); let show = !!sky.body && !sky.eye && (key === 'real' || sky.tagPos.imageVisible);
    if (show) { v3.copy(sky.tagPos[key]).project(camera); show = v3.z < 1 && Math.abs(v3.x) < 0.98 && Math.abs(v3.y) < 0.98; if (show) { el.style.left = ((v3.x + 1) / 2 * stage.clientWidth) + 'px'; el.style.top = ((1 - v3.y) / 2 * stage.clientHeight) + 'px'; } }
    el.style.display = show ? 'block' : 'none';
    if (show && sky.body) el.textContent = key === 'real' ? 'Real ' + BODIES[sky.body].name : BODIES[sky.body].name + ' in the sextant';
  }
  const sOpt = ieOn ? s - err.ie / 60 : s;            // what the mirrors really do once the index error is in play
  { const size = Math.round(scope.clientWidth * Math.min(window.devicePixelRatio || 1, 2)); if (size && scope.width !== size) { scope.width = scope.height = size; } }
  if (sky.body) sky.update(sOpt, now);
  const gs = guide !== null ? STEPS[guide] : null;
  { const pv = gs && gs.id === 'perp' ? err.perp : 0, sv = gs && gs.id === 'side' ? err.side : 0, A = sx.adj, pulse = 0.35 + 0.3 * Math.sin(now / 200);
    A.indexGroup.rotation.y = pv * 1.6 * Math.PI / 180; A.indexScrew.rotation.y = pv * 0.9; A.indexScrew.material.emissive.setRGB(pv || (gs && gs.id === 'perp') ? pulse : 0, pv || (gs && gs.id === 'perp') ? pulse * 0.45 : 0, 0);
    A.horizonGroup.rotation.y = sv * 1.6 * Math.PI / 180; A.horizonScrewFar.rotation.y = sv * 0.9; A.horizonScrewFar.material.emissive.setRGB(gs && gs.id === 'side' ? pulse : 0, gs && gs.id === 'side' ? pulse * 0.45 : 0, 0);
    A.horizonScrewNear.material.emissive.setRGB(gs && gs.id === 'ie' ? pulse * 0.5 : 0, gs && gs.id === 'ie' ? pulse * 0.22 : 0, 0); }
  if (gs) guideTick(gs, s, sOpt, dt);
  if (sky.body && !(gs && (gs.id === 'perp' || gs.id === 'side' || gs.id === 'ie'))) {
    const r = sky.drawScope(scope, sOpt);
    if (gs && gs.id === 'shade' && r) guideOk(gs, r.ok && !!sx.shades.index[0].userData.target && !!sx.shades.horizon[0].userData.target);
    if (r && scopeMsg.textContent !== r.msg) { scopeMsg.textContent = r.msg; scopeBox.classList.toggle('ok', r.ok); scopeBox.classList.toggle('warn', !!r.glare); }
    if (r) { const gl = $('glare'); gl.className = r.glare || ''; }
    const si = sx.shades.index[0].userData.target, sh = sx.shades.horizon[0].userData.target;
    $('qIdx').classList.toggle('on', !!si); $('qHor').classList.toggle('on', !!sh);
  }
  // highlight pulse + floating name tag
  if (selected) {
    const pulse = 0.28 + 0.2 * Math.sin(now / 260);
    for (const m of partMeshes[selected]) if (m.material.emissive && !/screw/.test(m.name)) m.material.emissive.copy(HILITE).multiplyScalar(pulse);
    partBox(selected).getBoundingSphere(sphT);
    v3.copy(camera.up).applyQuaternion(camera.quaternion.clone().multiply(qInv.copy(camera.quaternion).invert())).set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(sphT.radius * 0.8).add(sphT.center).project(camera);
    const tag = $('tag'); tag.style.left = Math.max(70, Math.min(stage.clientWidth - 70, (v3.x + 1) / 2 * stage.clientWidth)) + 'px'; tag.style.top = Math.max(64, (1 - v3.y) / 2 * stage.clientHeight) + 'px';
  }
  // arrows breathe gently
  if (learning) { const k = 1 + 0.05 * Math.sin(now / 300); sx.arrowList[2].scale.setScalar(k); }
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

applyLook(); renderInfo(); sync(); setSky('sun', false); setView('sky', 0);
requestAnimationFrame(tick);

// small scripting surface used for review renders and for SX-2 to build on
window.SX1 = {
  view: (n, ms = 0) => setView(n, ms), select: (id, zoom = true) => { select(id, zoom); if (camTween) { camTween.ms = 1; } },
  reading: setReading, explode: on => { explodeTarget = on ? 1 : 0; explodeT = explodeTarget; sx.setExplode(explodeT); setToggle($('tExplode'), !!on); },
  learning: on => { learning = !!on; setToggle($('tLearn'), learning); applyLook(); },
  xray: on => { xray = !!on; setToggle($('tXray'), xray); applyLook(); },
  shade: (k, i, on) => { const g = sx.shades[k][i]; g.userData.target = on ? 1 : 0; },
  look: (target, dir, radius) => flyTo(new THREE.Vector3(...target), dir, radius, 0),
  shot: on => document.body.classList.toggle('shot', !!on),
  screen: id => { sx.root.updateMatrixWorld(true); const c = partBox(id).getCenter(new THREE.Vector3()).project(camera), r = canvas.getBoundingClientRect(); return [r.left + (c.x + 1) / 2 * r.width, r.top + (1 - c.y) / 2 * r.height]; },
  sky: (k, fly = false) => setSky(k, fly), guide: i => i === null ? exitGuide() : enterStep(i), err, skyApi: sky, bodies: BODIES,
  center: id => { sx.root.updateMatrixWorld(true); const c = partBox(id).getCenter(new THREE.Vector3()); return [c.x, c.y, c.z]; },
  sextant: sx, three: THREE,
};
