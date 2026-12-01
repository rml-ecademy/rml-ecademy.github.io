import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const errs = []; const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); p.on('pageerror', e => errs.push(String(e)));
await p.goto('file://' + path.resolve('dist/index.html')); await p.waitForFunction(() => window.SX1); await p.waitForTimeout(500);
for (const [n, d, m] of [['t1_far', 20, 0], ['t2_tangent', 34, 27]]) { await p.evaluate(([d, m]) => { window.SX1.shade('index', 0, 1); window.SX1.reading(d, m); window.SX1.view('sky'); }, [d, m]); await p.waitForTimeout(1300); await p.screenshot({ path: `renders/${n}.png`, clip: { x: 0, y: 35, width: 1160, height: 805 } }); }
console.log(errs.length ? errs : 'no page errors'); await b.close();
