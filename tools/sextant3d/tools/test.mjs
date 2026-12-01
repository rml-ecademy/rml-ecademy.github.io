// Interaction smoke test for the SX-1 prototype.
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto('file://' + path.resolve('dist/index.html')); await p.waitForFunction(() => window.SX1); await p.waitForTimeout(500);
const out = {};
// 1 tap-pick every part by projecting its centre
await p.evaluate(() => window.SX1.view('front'));
await p.waitForTimeout(300);
const r = await p.evaluate(() => document.getElementById('c').getBoundingClientRect().toJSON());
await p.mouse.click(r.x + r.width / 2, r.y + r.height * 0.77); await p.waitForTimeout(200);
out.pickArc = await p.evaluate(() => document.querySelector('#parts button.on')?.textContent);
await p.mouse.click(r.x + 5, r.y + r.height - 40); await p.waitForTimeout(200);
out.pickEmpty = await p.evaluate(() => document.querySelector('#parts button.on')?.textContent ?? null);
// 2 fine then coarse: minutes must survive the big move, degrees snap to a whole tooth
await p.evaluate(() => window.SX1.reading(10, 27));
await p.evaluate(() => { const c = document.getElementById('coarse'); c.dispatchEvent(new Event('pointerdown')); c.value = 47.83; c.dispatchEvent(new Event('input')); });
await p.waitForTimeout(300);
out.whileFree = await p.evaluate(() => ({ text: document.getElementById('rBig').textContent, clamp: window.SX1.sextant.state.clamp.toFixed(2), arm: window.SX1.sextant.state.s.toFixed(2) }));
await p.evaluate(() => document.getElementById('coarse').dispatchEvent(new Event('change'))); await p.waitForTimeout(500);
out.afterRelease = await p.evaluate(() => ({ text: document.getElementById('rBig').textContent, clamp: window.SX1.sextant.state.clamp.toFixed(2), arm: window.SX1.sextant.state.s.toFixed(3) }));
// 3 drum roll-over past 60'
await p.evaluate(() => window.SX1.reading(47, 55)); await p.click('#demoFine'); await p.waitForTimeout(4500);
out.afterFineDemo = await p.evaluate(() => document.getElementById('rBig').textContent);
// 4 arm turns half the scale angle; index mirror turns with it
out.geometry = await p.evaluate(() => { const s = window.SX1, T = s.three; s.reading(0, 0); const a0 = s.sextant.parts.indexArm.rotation.z; const m = s.sextant.parts.indexMirror; s.sextant.root.updateMatrixWorld(true); const q0 = m.getWorldQuaternion(new T.Quaternion()); s.reading(90, 0); s.sextant.root.updateMatrixWorld(true); const q1 = m.getWorldQuaternion(new T.Quaternion()); return { armDeg: ((a0 - s.sextant.parts.indexArm.rotation.z) * 180 / Math.PI).toFixed(3), mirrorDeg: (q0.angleTo(q1) * 180 / Math.PI).toFixed(3) }; });
// 5 exploded toggle + shades
await p.click('#tExplode'); await p.waitForTimeout(1200);
out.exploded = await p.evaluate(() => window.SX1.sextant.parts.handle.position.z);
await p.click('#parts button[data-id=indexShades]'); await p.click('[data-sh="index:1"]'); await p.waitForTimeout(800);
out.shade = await p.evaluate(() => window.SX1.sextant.shades.index[1].userData.t);
console.log(JSON.stringify(out, null, 1), errs.length ? errs : 'no page errors'); await b.close();
