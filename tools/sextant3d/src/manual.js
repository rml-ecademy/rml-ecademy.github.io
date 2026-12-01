// Hands-on control in 3D: drag the index arm along the arc, drag the micrometer drum to turn it.
// Dragging anywhere else is left to the orbit controls.
import * as THREE from 'three';

export function attachManual({ canvas, camera, root, pickList, kindOf, enabled, onArmStart, onArmMove, onArmEnd, onDrum, onTap }) {
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(), n = new THREE.Vector3(), o = new THREE.Vector3(), hit = new THREE.Vector3();
  let drag = null, hoverT = 0;
  const cast = e => { const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, camera); };
  const kindAt = e => { cast(e); const h = ray.intersectObjects(pickList, false)[0]; return h ? { kind: kindOf(h.object), mesh: h.object } : { kind: null, mesh: null }; };
  // scale reading (degrees) under the pointer, measured about the pivot in the plane of the frame
  function scaleAt(e) {
    cast(e); root.updateMatrixWorld(true);
    n.set(0, 0, 1).transformDirection(root.matrixWorld); o.setFromMatrixPosition(root.matrixWorld); plane.setFromNormalAndCoplanarPoint(n, o);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    root.worldToLocal(hit); if (Math.hypot(hit.x, hit.y) < 2) return null;
    return 2 * (-60 - Math.atan2(hit.y, hit.x) * 180 / Math.PI);
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button > 0 || (enabled && !enabled())) return;
    const k = kindAt(e); if (!k.kind) return;
    e.stopImmediatePropagation(); e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    drag = { kind: k.kind, mesh: k.mesh, x: e.clientX, y: e.clientY, t: performance.now(), s0: k.kind === 'arm' ? scaleAt(e) : 0, started: false, acc: 0, lastY: e.clientY, id: e.pointerId };
    canvas.style.cursor = 'grabbing';
  }, true);
  canvas.addEventListener('pointermove', e => {
    if (!drag) { const now = performance.now(); if (e.pointerType === 'mouse' && now - hoverT > 80) { hoverT = now; canvas.style.cursor = (!enabled || enabled()) && kindAt(e).kind ? 'grab' : ''; } return; }
    if (e.pointerId !== drag.id) return;
    e.stopImmediatePropagation();
    if (!drag.started) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; drag.started = true; if (drag.kind === 'arm' && onArmStart() === false) { drag = null; canvas.style.cursor = ''; return; } }
    if (drag.kind === 'arm') { const s = scaleAt(e); if (s !== null && drag.s0 !== null) onArmMove(s - drag.s0); }
    else { drag.acc += (drag.lastY - e.clientY) / 4; drag.lastY = e.clientY; const steps = Math.trunc(drag.acc); if (steps) { drag.acc -= steps; onDrum(steps); } }
  }, true);
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return; e.stopImmediatePropagation();
    const d = drag; drag = null; canvas.style.cursor = '';
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    if (!d.started) { if (onTap && performance.now() - d.t < 600) onTap(d.mesh, e); return; }
    if (d.kind === 'arm') onArmEnd();
  };
  canvas.addEventListener('pointerup', end, true); canvas.addEventListener('pointercancel', end, true);
  return { get dragging() { return !!drag; } };
}
