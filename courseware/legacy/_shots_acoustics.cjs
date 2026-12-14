/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 声学课件截图：自由搭建 / 真空罩 / 波形 / 报告 / 手机端
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('声学实验台.html')).href;
const shot = async (p, name) => {
  await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) { t.style.transition = 'none'; t.style.opacity = '0'; } });
  await p.screenshot({ path: path.resolve('shots', name), fullPage: true });
};
const input = (p, sel, v) => p.evaluate(([s, val]) => {
  const e = document.querySelector(s); e.value = val;
  e.dispatchEvent(new Event('input', { bubbles: true }));
}, [sel, v]);

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(file);
  await p.addStyleTag({ content: '.top{position:static!important}' });
  await p.waitForTimeout(400);
  await shot(p, 'acoustics-build-default.png');
  console.log('saved acoustics-build-default.png');

  await p.evaluate(() => loadBuildSample('bellEar'));
  await p.waitForTimeout(150);
  await shot(p, 'acoustics-glass-cover.png');
  console.log('saved acoustics-glass-cover.png');

  await p.evaluate(() => {
    loadBuildSample('scopeWave');
    build.comps.find(c => c.type === 'fork').frequency = 1390;
    recalc();
  });
  await p.waitForTimeout(150);
  await shot(p, 'acoustics-oscilloscope.png');
  console.log('saved acoustics-oscilloscope.png');

  await p.click('[data-view=lab]');
  await p.waitForTimeout(150);
  await p.evaluate(() => loadPreset('medium100'));
  await p.waitForTimeout(120);
  await input(p, '#cP', 0);
  await p.waitForTimeout(150);
  await shot(p, 'acoustics-vacuum.png');
  console.log('saved acoustics-vacuum.png');

  await p.evaluate(() => loadPreset('timbre'));
  await p.waitForTimeout(150);
  await shot(p, 'acoustics-waveforms.png');
  console.log('saved acoustics-waveforms.png');

  await p.evaluate(() => loadPreset('pitch20'));
  await p.waitForTimeout(120);
  for (const L of [20, 30, 35]) {
    await input(p, '#cL', L);
    await p.waitForTimeout(60);
    await p.click('#labRec');
    await p.waitForTimeout(60);
  }
  await p.click('#labReport');
  await p.waitForTimeout(180);
  await shot(p, 'acoustics-report.png');
  console.log('saved acoustics-report.png');

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await m.goto(file);
  await m.addStyleTag({ content: '.top{position:static!important}' });
  await m.waitForTimeout(350);
  await m.click('[data-view=lab]');
  await m.waitForTimeout(150);
  await shot(m, 'acoustics-mobile.png');
  console.log('saved acoustics-mobile.png');

  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
