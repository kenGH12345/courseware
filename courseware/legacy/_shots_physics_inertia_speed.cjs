/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「抽桌布／弹纸片提速 2.5 倍」截图证据。
 * 画面帧由同一份内核 E.inertiaDemoFrame() 按指定时刻重画，不是贴片或 CSS 动画；
 * 整页截图先回页顶，md5 查重，页面错误必须 0。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
const shots = [], errs = [];
const E = require('../mechanics-engine.js');
const Q = E.INERTIA_QUICK, TQ = E.inertiaDemoDuration('cloth');
const shot = async (p, name, sel) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: true });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const open = async (b, file, w) => {
  const c = await b.newContext({ viewport: { width: w || 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(400);
  await p.click('.tab[data-view="lab"]');
  await p.click('[data-exp="inertia"]'); await p.waitForTimeout(200);
  return { p, c };
};
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = 'inertia';
  const T = E.inertiaDemoDuration(state.p.scene);
  labMotion.running = u < T; labMotion.u = u; labMotion.done = u >= T;
  paintStep(); updateMotionBar(); panelsStep();
}, u);

(async () => {
  const b = await chromium.launch();
  {
    const { p, c } = await open(b, '力学实验台.html');
    await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(120);
    await jump(p, 0); await shot(p, 'sp-01-cloth-first-full.png');
    await jump(p, Q.pullT / 2); await shot(p, 'sp-02-cloth-half-pull.png', '#board');
    await jump(p, Q.pullT); await shot(p, 'sp-03-cloth-pulled-out.png', '#board');
    await jump(p, TQ); await shot(p, 'sp-04-cloth-done-full.png');

    await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(120);
    await jump(p, 0); await shot(p, 'sp-05-egg-first-board.png', '#board');
    await jump(p, Q.pullT); await shot(p, 'sp-06-egg-released.png', '#board');
    await jump(p, 0.3); await shot(p, 'sp-07-egg-landed.png', '#board');

    await p.click('[data-inertia-demo="start"]'); await p.waitForTimeout(120);
    await jump(p, 1.4); await shot(p, 'sp-08-vehicle-unchanged.png', '#board');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学实验台.html', 1280);
    await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(120);
    await jump(p, TQ); await shot(p, 'sp-09-narrow-1280.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-运动与力.html');
    await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(120);
    await jump(p, 0.3); await shot(p, 'sp-10-topic-file-egg.png', '#board');
    await c.close();
  }

  const md5s = shots.map(s => s.md5);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + (shots.length - new Set(md5s).size)
    + '；页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 6).join('\n'));
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  await b.close();
})();
