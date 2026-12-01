import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const errs = []; const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); p.on('pageerror', e => errs.push(String(e)));
await p.goto('file://' + path.resolve('dist/index.html')); await p.waitForFunction(() => window.SX1); await p.waitForTimeout(500);
await p.evaluate(() => window.SX1.guide(1)); await p.waitForTimeout(1800); await p.screenshot({ path: 'renders/a1_perp_leaning.png' });
await p.evaluate(() => window.SX1.guide(2)); await p.waitForTimeout(1800); await p.screenshot({ path: 'renders/a2_side_leaning.png' });
console.log(errs.length ? errs : 'no page errors'); await b.close();
