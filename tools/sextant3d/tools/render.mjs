// Produces the SX-1 review renders from dist/index.html using headless Chrome.
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const only = process.argv[2];
const url = 'file://' + path.resolve('dist/index.html');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const errors = [];
async function page(w, h, scale = 1) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(url); await p.waitForFunction(() => window.SX1); await p.waitForTimeout(600);
  return p;
}
const shots = [
  ['01_front', s => { s.learning(false); s.view('front'); }],
  ['02_rear', s => { s.learning(false); s.view('rear'); }],
  ['03_side', s => { s.learning(false); s.view('side'); }],
  ['04_three_quarter_learning', s => { s.learning(true); s.reading(40, 0); s.view('quarter'); }],
  ['05_closeup_arc', s => { s.learning(false); s.reading(34, 27); s.look([3.3, -15.0, 0.3], [0.02, -0.1, 1], 3.4); }],
  ['06_closeup_drum', s => { s.learning(false); s.reading(34, 27); s.look(s.center('drum'), [0.12, -0.12, 1], 2.6); }],
  ['07_closeup_mirrors', s => { s.learning(false); s.reading(30, 0); s.shade('index', 0, 1); s.look([-2.8, -2.4, 2.0], [-0.55, -0.35, 0.9], 5.6); }],
  ['08_closeup_telescope', s => { s.learning(false); s.reading(30, 0); s.look(s.center('telescope'), [0.5, 0.45, 1], 5.6); }],
  ['09_exploded', s => { s.learning(true); s.reading(40, 0); s.explode(true); s.view('quarter'); }],
  ['10_see_through', s => { s.learning(true); s.reading(40, 0); s.xray(true); s.view('quarter'); }],
];
const p = await page(1600, 1100, 1);
for (const [name, fn] of shots) {
  if (only && !name.includes(only)) continue;
  await p.evaluate(() => { const s = window.SX1; s.shot(true); s.explode(false); s.xray(false); s.select(null, false); s.reading(0, 0); for (const k of ['index', 'horizon']) s.sextant.shades[k].forEach((g, i) => s.shade(k, i, 0)); });
  await p.evaluate(`(${fn})(window.SX1)`);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `renders/${name}.png` });
  console.log('render', name);
}
if (!only || only === 'ui') {
  await p.evaluate(() => { const s = window.SX1; s.shot(false); s.explode(false); s.xray(false); s.learning(true); s.reading(34, 27); s.select('drum'); });
  await p.waitForTimeout(1300); await p.screenshot({ path: 'renders/11_prototype_desktop.png' });
  const m = await page(390, 800, 2);
  await m.evaluate(() => { window.SX1.reading(34, 27); window.SX1.select('indexMirror'); });
  await m.waitForTimeout(1300); await m.screenshot({ path: 'renders/12_prototype_mobile.png' });
  console.log('render ui');
}
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
await browser.close();
