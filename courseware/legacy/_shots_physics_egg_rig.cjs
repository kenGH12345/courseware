/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「弹纸片：纸片盖杯口承着鸡蛋」截图证据。
 * 画面帧由同一份内核 E.inertiaEggFrame() 按指定时刻重画，不是贴片或 CSS 动画；
 * 整页截图先回页顶，md5 查重，页面错误必须 0。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
const shots = [], errs = [];
const shot = async (p, name) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.screenshot({ path: f, fullPage: true });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const elShot = async (p, sel, name) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.locator(sel).screenshot({ path: f });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const open = async (b, file, w) => {
  const c = await b.newContext({ viewport: { width: w || 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(400);
  await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
  return { p, c };
};
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = 'inertia';
  /* 快抽演示窗口比车—物块两体短，done 一律按当前场景取。 */
  const T = E.inertiaDemoDuration(state.p.scene);
  labMotion.running = u < T;
  labMotion.u = u; labMotion.done = u >= T;
  paintStep(); updateMotionBar(); panelsStep();
}, u);

(async () => {
  const b = await chromium.launch();
  {
    const { p, c } = await open(b, '力学实验台.html');
    await p.click('[data-exp="inertia"]'); await p.waitForTimeout(200);
    await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(120);

    await jump(p, 0);
    await shot(p, 'egg-01-first-full.png');
    await elShot(p, '#board', 'egg-02-first-board.png');
    /* 提速 2.5 倍后整个演示只有 0.56 s，取样时刻按同一倍率收拢，
     * 顺序仍是「纸片离开中 → 鸡蛋刚失去支撑 → 下落中 → 落进杯里 → 结束」。 */
    await jump(p, 0.024); await elShot(p, '#board', 'egg-03-paper-leaving.png');
    await jump(p, 0.048); await elShot(p, '#board', 'egg-04-egg-released.png');
    await jump(p, 0.12);  await elShot(p, '#board', 'egg-05-egg-falling.png');
    await jump(p, 0.3);   await elShot(p, '#board', 'egg-06-egg-landed-board.png');
    await jump(p, 0.56);  await shot(p, 'egg-07-done-full.png');

    await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(800);
    await elShot(p, '#board', 'egg-08-cloth-regression.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-运动与力.html');
    await p.click('[data-exp="inertia"]'); await p.waitForTimeout(200);
    await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(900);
    await shot(p, 'egg-09-motion-topic-file.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学实验台.html', 1280);
    await p.click('[data-exp="inertia"]'); await p.waitForTimeout(200);
    await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(120);
    await jump(p, 0);
    await shot(p, 'egg-10-narrow-1280.png');
    await c.close();
  }

  const md5s = shots.map(s => s.md5);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + (shots.length - new Set(md5s).size)
    + '；页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 6).join('\n'));
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  await b.close();
})();
