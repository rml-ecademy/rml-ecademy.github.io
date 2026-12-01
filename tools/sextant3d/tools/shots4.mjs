import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const errs = []; const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); p.on('pageerror', e => errs.push(String(e)));
await p.goto('file://' + path.resolve('dist/index.html')); await p.waitForFunction(() => window.SX1); await p.waitForTimeout(600);
const st = () => p.evaluate(() => ({ step: document.querySelector('.gstep')?.textContent, status: document.getElementById('gStatus')?.textContent }));
await p.click('#startGuide'); await p.click('[data-g=auto]'); await p.waitForTimeout(1500); await p.screenshot({ path: 'renders/a1_perp_leaning.png' }); console.log(JSON.stringify(await st()));
await p.waitForTimeout(2600); await p.screenshot({ path: 'renders/a1_perp_upright.png' });
await p.waitForTimeout(3200); await p.screenshot({ path: 'renders/a2_side_leaning.png' }); console.log(JSON.stringify(await st()));
for (let i = 0; i < 12; i++) { await p.waitForTimeout(3000); const s = await st(); if (/your turn/.test(s.status || '')) { console.log('auto finished after', 7.3 + (i + 1) * 3, 's', JSON.stringify(s)); break; } if (i === 11) console.log('auto NOT finished', JSON.stringify(s)); }
console.log(errs.length ? errs : 'no page errors'); await b.close();
