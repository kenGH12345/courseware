/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 选课首页入口层的常驻截图（真人路径：把 navigator.webdriver 关掉） */
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
const out = path.join(__PROJECT_DIR__, 'shots');
const real = c => c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));

(async () => {
  const b = await chromium.launch();

  const c = await b.newContext({ viewport: { width: 1440, height: 1100 } });
  await real(c);
  const p = await c.newPage();
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(340);
  await p.screenshot({ path: path.join(out, 'mechanics-home-cards.png') });

  await p.click('[data-home="machine"]'); await p.waitForTimeout(320);
  await p.screenshot({ path: path.join(out, 'mechanics-home-after-machine.png') });

  await p.click('#homeBack'); await p.waitForTimeout(240);
  await p.screenshot({ path: path.join(out, 'mechanics-home-back.png') });
  await c.close();

  const mc = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await real(mc);
  const m = await mc.newPage();
  await m.goto(url('力学实验台.html')); await m.waitForTimeout(340);
  await m.screenshot({ path: path.join(out, 'mechanics-home-mobile.png'), fullPage: true });
  await mc.close();

  console.log('已生成 4 张首页截图到 shots/：home-cards / home-after-machine / home-back / home-mobile');
  await b.close();
})();
