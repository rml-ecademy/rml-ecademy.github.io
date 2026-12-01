// Pre-sight checks: texts and the small check pictures drawn into the telescope canvas.
export const STEPS = [
  { id: 'intro', title: 'Start here: checks before a sight',
    html: '<p>A sextant is only as good as its mirrors. Before every sight a navigator makes the same checks, always in this order.</p><p><b>The order</b>1. Index mirror upright (perpendicularity)<br>2. Horizon mirror upright (side error)<br>3. Index error, using the horizon<br>4. Choose the shades</p><p>For each check, the guide shows a sample first. Then you copy it. When the picture turns green, press Next.</p><div class="gbtns"><button data-g="auto">Play a sample of all checks</button></div>' },
  { id: 'perp', title: 'Check 1: Is the index mirror upright?', part: 'indexMirror', err: 'perp', screw: 'Turn the screw at the back of the index mirror',
    html: '<p><b>How to look</b>Set the arm to about 35&deg;. Hold the sextant flat with the arc away from you. Look into the index mirror from the side.</p><p><b>What you must see</b>The real arc and the arc in the mirror must make one unbroken line.</p><p><b>If it is broken</b>The mirror is leaning. Turn the screw at the back of the index mirror until the two pieces join.</p>' },
  { id: 'side', title: 'Check 2: Is the horizon mirror upright?', part: 'horizonMirror', err: 'side', screw: 'Turn the horizon mirror screw farthest from the frame',
    html: '<p><b>How to look</b>Set the arm to 0&deg; 00&prime;. Look at a star through the telescope. You see the real star and the star in the mirror.</p><p><b>What you must see</b>The two stars must sit on top of each other. If one is to the side, that is side error.</p><p><b>If it is to the side</b>Turn the horizon mirror screw that is farthest from the frame until the two stars become one.</p><p><b>By day</b>Look at the horizon and tilt the sextant. The horizon must stay one unbroken line.</p>' },
  { id: 'ie', title: 'Check 3: Index error, using the horizon', part: 'drum',
    html: '<p><b>How to look</b>Set the arm to 0&deg; 00&prime;. Look at the horizon. You see the real horizon and the horizon in the mirror.</p><p><b>What to do</b>If the horizon is broken into a step, turn the drum slowly (Turn + or Turn &minus;) until it is one straight line. Then read the drum.</p><p><b>The rule</b>Reading ON the arc (past 0, towards 10): SUBTRACT it from every sight.<br>Reading OFF the arc (before 0): ADD it to every sight.<br>Easy way to remember: on the arc, take it off. Off the arc, put it on.</p><p><b>Large error</b>A small error is written down and applied. If it is more than about 3&prime;, it is removed with the horizon mirror screw nearest the frame.</p><p><b>Sample</b>Sextant reads 34&deg; 29.4&prime;, index error 2.4&prime; ON the arc: 34&deg; 29.4&prime; &minus; 2.4&prime; = 34&deg; 27.0&prime;<br>Sextant reads 34&deg; 24.4&prime;, index error 2.6&prime; OFF the arc: 34&deg; 24.4&prime; + 2.6&prime; = 34&deg; 27.0&prime;</p>' },
  { id: 'shade', title: 'Check 4: Choose the shades',
    html: '<p><b>Sun</b>Never look at the Sun in the mirror without an index shade. Start with the darkest one.</p><p><b>Glaring sea</b>If the horizon is too bright to see clearly, swing in a horizon shade.</p><p><b>Stars</b>No shades. A star is too faint.</p><p><b>What to do now</b>The Sun is low and the sea is glaring. Use the two shade buttons under the telescope picture until you can see the Sun sitting on the horizon.</p>' },
  { id: 'done', title: 'Checks complete',
    html: '<p>The mirrors are upright, the index error is known and the shades are set.</p><p><b>Remember the order</b>Index mirror, horizon mirror, index error, shades. Then take the sight.</p><p>Press Finish and bring the Sun down to the horizon with Big move and Fine move.</p>' },
];

const clipCircle = (g, W) => { g.save(); g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.clip(); };
const ring = (g, W) => { g.restore(); g.lineWidth = Math.max(4, W * 0.035); g.strokeStyle = '#0c0f13'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - g.lineWidth / 2, 0, 7); g.stroke(); };
const label = (g, W, t, x, y) => { g.font = `600 ${Math.round(W * 0.052)}px Arial, sans-serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.55)'; const w = g.measureText(t).width + W * 0.05; g.fillRect(x - w / 2, y - W * 0.05, w, W * 0.075); g.fillStyle = '#fff'; g.fillText(t, x, y + W * 0.005); };

export function drawPerp(cv, v) {              // v: lean of the index mirror (0 = upright)
  const g = cv.getContext('2d'), W = cv.width, R = W / 2; g.clearRect(0, 0, W, W); clipCircle(g, W);
  g.fillStyle = '#2a2f36'; g.fillRect(0, 0, W, W);
  const band = (x0, x1, y) => { g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, W); g.clip(); g.translate(R, y); g.rotate(-0.12);
    g.fillStyle = '#17181b'; g.fillRect(-W, -W * 0.13, 2 * W, W * 0.26); g.fillStyle = '#e9e6dc'; g.fillRect(-W, -W * 0.085, 2 * W, W * 0.15);
    g.strokeStyle = '#111'; g.lineWidth = Math.max(1, W * 0.008); for (let i = -30; i <= 30; i++) { const x = i * W * 0.045, l = i % 5 === 0 ? W * 0.085 : W * 0.05; g.beginPath(); g.moveTo(x, W * 0.065); g.lineTo(x, W * 0.065 - l); g.stroke(); }
    g.restore(); };
  band(0, R, R + W * 0.06);
  g.fillStyle = '#9fb4c4'; g.fillRect(R, W * 0.16, R, W * 0.68);            // the mirror
  g.save(); g.beginPath(); g.rect(R, W * 0.16, R, W * 0.68); g.clip(); band(R, W, R + W * 0.06 - v * W * 0.022); g.restore();
  g.strokeStyle = '#a07a38'; g.lineWidth = W * 0.025; g.strokeRect(R, W * 0.16, R, W * 0.68);
  label(g, W, 'Real arc', R * 0.6, W * 0.3); label(g, W, 'In mirror', R * 1.42, W * 0.3);
  ring(g, W);
}
export function drawSide(cv, v) {              // v: sideways lean of the horizon mirror
  const g = cv.getContext('2d'), W = cv.width, R = W / 2; g.clearRect(0, 0, W, W); clipCircle(g, W);
  const gr = g.createLinearGradient(0, 0, 0, W); gr.addColorStop(0, '#0d1b33'); gr.addColorStop(1, '#22395c'); g.fillStyle = gr; g.fillRect(0, 0, W, W);
  const star = (x, y, col) => { const gl = g.createRadialGradient(x, y, 0, x, y, W * 0.09); gl.addColorStop(0, col); gl.addColorStop(0.18, col); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(x - W * 0.1, y - W * 0.1, W * 0.2, W * 0.2); };
  star(R, R, '#ffffff'); star(R + v * W * 0.035, R, '#ffe9a8');
  if (Math.abs(v) > 0.6) { label(g, W, 'Real star', R, R - W * 0.14); label(g, W, 'In mirror', R + v * W * 0.035, R + W * 0.17); }
  ring(g, W);
}
export function drawIE(cv, stepMin) {          // stepMin: how far the mirror horizon sits below (+) or above (-) the real one, arcminutes
  const g = cv.getContext('2d'), W = cv.width, R = W / 2; g.clearRect(0, 0, W, W); clipCircle(g, W);
  const half = (x0, x1, y) => { g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, W); g.clip();
    let gr = g.createLinearGradient(0, y - W, 0, y); gr.addColorStop(0, '#6aa3da'); gr.addColorStop(1, '#dcebf5'); g.fillStyle = gr; g.fillRect(0, 0, W, Math.max(0, y));
    gr = g.createLinearGradient(0, y, 0, y + W); gr.addColorStop(0, '#2c5f86'); gr.addColorStop(1, '#1b4466'); g.fillStyle = gr; g.fillRect(0, y, W, W); g.restore(); };
  const dy = Math.max(-R * 0.8, Math.min(R * 0.8, stepMin * W * 0.03));
  half(0, R, R); half(R, W, R + dy);
  g.fillStyle = 'rgba(20,60,110,.12)'; g.fillRect(R, 0, R, W);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(R, 0); g.lineTo(R, W); g.stroke();
  label(g, W, 'Real', R * 0.62, W * 0.3); label(g, W, 'In mirror', R * 1.4, W * 0.3);
  ring(g, W);
}
