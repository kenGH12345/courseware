/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「自由搭建挪后 + 默认进实验台页」截图：真人首屏前后、入口按钮、串场修复、
 * 滑轮场景引导、清空画布仍留开关、浮沉动画、1280 按钮特写、800px 窄屏。
 * 每帧查重复（同一张图重复＝没真的切页）与页面脚本错误。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
const shots = [];
const errs = [];
const shot = async (p, name, opts) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.screenshot(Object.assign({ path: f, fullPage: true }, opts || {}));
  const buf = fs.readFileSync(f);
  shots.push({ name, md5: crypto.createHash('md5').update(buf).digest('hex') });
};
const elShot = async (p, sel, name) => {
  const f = path.join(dir, name);
  await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.style.display = 'none'; });
  await p.locator(sel).screenshot({ path: f });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const open = async (b, file, w) => {
  const c = await b.newContext({ viewport: { width: w || 1440, height: 1000 } });
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(380);
  return { p, c };
};

(async () => {
  const b = await chromium.launch();

  /* 改后首屏：机械与浮力都直接落在实验台页 */
  {
    const { p, c } = await open(b, '力学-简单机械.html');
    await shot(p, 'entry-01-machine-lab.png');
    await elShot(p, '#view-lab .panel.col:first-child', 'entry-02-lab-panel.png');
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(280);
    await shot(p, 'entry-03-lever-no-pulley-guide.png');
    await p.click('#buildExamples [data-preset="pulley"]'); await p.waitForTimeout(280);
    await shot(p, 'entry-04-pulley-guide-back.png');
    await p.click('#buildClear'); await p.waitForTimeout(220);
    await elShot(p, '#rigGuide', 'entry-05-cleared-guide-kept.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-浮力.html');
    await shot(p, 'entry-06-buoyancy-lab.png');
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(520);
    await shot(p, 'entry-07-buoyancy-build-moving.png');
    await c.close();
  }
  /* 「自己搭一套 →」按钮：1280 宽特写 + 点击结果 */
  {
    const { p, c } = await open(b, '力学-简单机械.html', 1280);
    await elShot(p, '#view-lab .panel.col:first-child', 'entry-08-toBuild-1280.png');
    await p.click('#labToBuild'); await p.waitForTimeout(260);
    await shot(p, 'entry-09-toBuild-clicked.png');
    await p.setViewportSize({ width: 800, height: 1000 }); await p.waitForTimeout(260);
    await shot(p, 'entry-10-800px.png');
    await c.close();
  }
  /* 总复习版真人首屏仍是选课首页，选完进实验台页 */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await shot(p, 'entry-11-home-unchanged.png');
    await p.click('[data-home="machine"]'); await p.waitForTimeout(380);
    await shot(p, 'entry-12-home-picked-lab.png');
    await c.close();
  }

  const dup = shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + dup.length + '；页面错误 ' + errs.length);
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  if (errs.length) console.log('ERRORS ' + JSON.stringify(errs));
  await b.close();
  process.exit(dup.length || errs.length || shots.length !== 12 ? 1 : 0);
})();
