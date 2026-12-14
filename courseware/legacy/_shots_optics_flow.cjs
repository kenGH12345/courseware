/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 光学光线流动截图：反射实验 / 自由搭建光路 / 虚像延长线
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('光学实验台.html')).href;
const shot = (p, n) => p.screenshot({ path: path.resolve('shots', n), fullPage: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto(file); await p.waitForTimeout(300);
  await p.addStyleTag({ content: '.top{position:static!important}' });
  await shot(p, 'optics-ray-flow-reflect.png');
  console.log('saved optics-ray-flow-reflect.png');

  await p.click('[data-exp="lens"]'); await p.waitForTimeout(150);
  await shot(p, 'optics-lab-apparatus.png');
  console.log('saved optics-lab-apparatus.png');

  await p.click('[data-view=build]'); await p.waitForTimeout(120);
  await p.evaluate(() => buildSample()); await p.waitForTimeout(150);
  await shot(p, 'optics-ray-flow-build.png');
  console.log('saved optics-ray-flow-build.png');

  await p.click('#buildMagnifierExample'); await p.waitForTimeout(150);
  await shot(p, 'optics-ray-flow-virtual.png');
  console.log('saved optics-ray-flow-virtual.png');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
