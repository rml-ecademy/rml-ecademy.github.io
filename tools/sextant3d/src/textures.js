// SX-1 — engraved-style scale textures (drawn in code, no image files)
import * as THREE from 'three';

export const SMIN = -5;   // scale degrees shown at the right end of the arc
export const SMAX = 125;  // scale degrees shown at the left end of the arc

function finish(canvas, renderer) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

// Arc scale: canvas left = 125 deg, canvas right = -5 deg.
// Ticks sit on the outer (bottom) edge, numerals above them.
export function arcScaleTexture(renderer) {
  const W = 4096, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#f1eee4'); grad.addColorStop(0.5, '#e6e2d6'); grad.addColorStop(1, '#f1eee4');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // fine brushed look
  g.globalAlpha = 0.05; g.strokeStyle = '#000';
  for (let y = 0; y < H; y += 3) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
  g.globalAlpha = 1;
  const X = s => (SMAX - s) / (SMAX - SMIN) * W;
  g.strokeStyle = '#111'; g.fillStyle = '#111'; g.lineCap = 'butt';
  for (let s = SMIN; s <= SMAX; s++) {
    const ten = s % 10 === 0, five = s % 5 === 0;
    g.lineWidth = ten ? 7 : five ? 6 : 4;
    const len = ten ? 120 : five ? 92 : 62;
    g.beginPath(); g.moveTo(X(s), H); g.lineTo(X(s), H - len); g.stroke();
  }
  g.font = '700 104px "Helvetica Neue", Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let s = 0; s <= 120; s += 10) g.fillText(String(s), X(s), 70);
  return finish(c, renderer);
}

// Micrometer drum: 60 minutes round the drum, numbered every 5.
// u runs round the drum, v runs along its axis (v=0 is the end beside the index mark).
export function drumTexture(renderer) {
  const W = 2048, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#f0ede3'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#111'; g.fillStyle = '#111';
  for (let m = 0; m < 60; m++) {
    const x = (m / 60) * W;
    const five = m % 5 === 0;
    g.lineWidth = five ? 7 : 4;
    const len = five ? 96 : 60;
    // draw twice so the 0 line is complete across the wrap seam
    for (const xx of [x, x + W]) { g.beginPath(); g.moveTo(xx, H); g.lineTo(xx, H - len); g.stroke(); }
    if (m === 0) { g.beginPath(); g.moveTo(0, H); g.lineTo(0, H - len); g.stroke(); }
  }
  g.font = '700 84px "Helvetica Neue", Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let m = 0; m < 60; m += 5) {
    for (const off of [0, W]) {
      g.save();
      g.translate((m / 60) * W + off, 86);
      g.rotate(-Math.PI / 2);
      g.fillText(String(m), 0, 0);
      g.restore();
    }
  }
  const tex = finish(c, renderer);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}
