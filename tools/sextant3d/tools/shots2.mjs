import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const errs = [];
const mk = async (w, h, sc = 1) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: sc }); p.on('pageerror', e => errs.push(String(e))); await p.goto('file://' + path.resolve('dist/index.html')); await p.waitForFunction(() => window.SX1); await p.waitForTimeout(700); return p; };
const p = await mk(1500, 950);
const steps = [
  ['s2_a_start', s => { s.reading(0, 0); }],
  ['s2_b_halfway', s => { s.reading(20, 0); s.shade('index', 0, 1); s.view('sky'); }],
  ['s2_b2_near_noshade', s => { s.shade('index', 0, 0); s.reading(33, 0); s.view('sea'); }],
  ['s2_c_on_horizon', s => { s.reading(34, 27); s.shade('index', 0, 1); }],
  ['s2_d_star', s => { s.shade('index', 0, 0); s.sky('star', true); s.reading(46, 18); }],
  ['s2_e_moon_above', s => { s.sky('moon', true); s.reading(21, 40); }],
];
for (const [n, fn] of steps) { await p.evaluate(`(${fn})(window.SX1)`); await p.waitForTimeout(1600); await p.screenshot({ path: `renders/${n}.png` }); console.log(n, await p.evaluate(() => document.getElementById('scopeMsg').textContent), JSON.stringify(await p.evaluate(() => window.SX1.skyApi.state))); }
const m = await mk(390, 800, 2); await m.evaluate(() => { window.SX1.reading(34, 27); window.SX1.shade('index', 0, 1); }); await m.waitForTimeout(1500); await m.screenshot({ path: 'renders/s2_f_mobile.png' });
console.log(errs.length ? errs : 'no page errors'); await b.close();
