import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const errs = []; const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); p.on('pageerror', e => errs.push(String(e)));
await p.goto('file://' + path.resolve('dist/index.html')); await p.waitForFunction(() => window.SX1); await p.waitForTimeout(600);
await p.evaluate(() => { window.SX1.sky(null); window.SX1.reading(10, 27); window.SX1.view('front'); }); await p.waitForTimeout(500);
const rd = () => p.evaluate(() => document.getElementById('rBig').textContent);
const cam = () => p.evaluate(() => window.SX1.three && JSON.stringify(window.SX1.sextant.root.parent.children.length));
let [x, y] = await p.evaluate(() => window.SX1.screen('clamp'));
console.log('start', await rd());
await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(x - i * 14, y - i * 1.5); await p.waitForTimeout(30); }
console.log('while dragging arm:', await rd(), '| clamp squeezed:', await p.evaluate(() => window.SX1.sextant.state.clamp.toFixed(2)));
await p.mouse.up(); await p.waitForTimeout(500); console.log('after arm drag:', await rd());
[x, y] = await p.evaluate(() => window.SX1.screen('drum'));
await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(x, y - i * 8); await p.waitForTimeout(30); } await p.mouse.up(); await p.waitForTimeout(300);
console.log('after drum drag up 80px:', await rd());
// background drag must still rotate the view
const c0 = await p.evaluate(() => window.SX1.screen('handle').join());
await p.mouse.move(200, 500); await p.mouse.down(); await p.mouse.move(320, 520, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300);
console.log('orbit still works:', c0 !== await p.evaluate(() => window.SX1.screen('handle').join()), '| reading unchanged:', await rd());
console.log(errs.length ? errs : 'no page errors'); await b.close();
