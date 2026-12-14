/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 惯性「突然启动 / 急刹车」两体相对运动的截图证据。
 * 画面帧用同一份内核 E.inertiaDemoFrame() 按指定时刻重画（不是贴片、不是改 CSS），
 * 每帧查重复（重复＝没真的换状态）与页面脚本错误；整页截图先回页顶，
 * 免得 sticky 导航条在中段造成假 UI 缺陷。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
const shots = [], errs = [];
const shot = async (p, name, opts) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.screenshot(Object.assign({ path: f, fullPage: true }, opts || {}));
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
const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(220));
/* 跳到内核的某一秒：和逐帧动画走的是同一个 frameOf/scene/viewOf，只是不靠墙钟等 */
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = 'inertia';
  /* 跑满时停表：和真人点「开始演示」自然结束一样，运动条写「演示结束」。
   * 窗口按场景取（车—物块两体 1.4 s、两个快抽 0.56 s），不写死一个数。 */
  const T = E.inertiaDemoDuration(state.p.scene);
  labMotion.running = u < T;
  labMotion.u = u; labMotion.done = u >= T;
  paintStep(); updateMotionBar(); panelsStep();
}, u);

(async () => {
  const b = await chromium.launch();
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'inertia');
    await shot(p, 'iv-01-main-lab-first.png');

    await p.click('[data-inertia-demo="start"]'); await p.waitForTimeout(180);
    await elShot(p, '#inertiaDemoNote', 'iv-02-start-predict.png');
    await jump(p, 0.2);  await elShot(p, '#board', 'iv-03-start-back-early.png');
    await jump(p, 0.4);  await elShot(p, '#board', 'iv-04-start-back-mid.png');
    await jump(p, 1.0);  await elShot(p, '#board', 'iv-05-start-together.png');
    await jump(p, 1.4);  await shot(p, 'iv-06-start-done-full.png');

    await p.click('[data-inertia-demo="stop"]'); await p.waitForTimeout(140);
    await jump(p, 0.2);  await elShot(p, '#board', 'iv-07-stop-front-early.png');
    await jump(p, 0.4);  await elShot(p, '#board', 'iv-08-stop-car-halted.png');
    await jump(p, 0.9);  await elShot(p, '#board', 'iv-09-stop-both-halted.png');
    await jump(p, 1.4);  await shot(p, 'iv-10-stop-done-full.png');

    /* 改质量：同一帧、相对位移不变，只有 F 变 */
    await jump(p, 0.9);
    await p.evaluate(() => {
      const r = document.querySelector('#controls input[data-key="mass"]');
      r.value = '5'; r.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await p.waitForTimeout(140);
    await elShot(p, '#board', 'iv-11-mass5-same-frame.png');

    await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(1500);
    await elShot(p, '#board', 'iv-12-cloth-regression.png');
    await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(1500);
    await elShot(p, '#board', 'iv-13-egg-regression.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-运动与力.html');
    await go(p, 'inertia');
    await p.click('[data-inertia-demo="start"]'); await p.waitForTimeout(900);
    await shot(p, 'iv-14-motion-topic-file.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学实验台.html', 1280);
    await go(p, 'inertia');
    await p.click('[data-inertia-demo="stop"]'); await p.waitForTimeout(420);
    await shot(p, 'iv-15-narrow-1280.png');
    await c.close();
  }

  const md5s = shots.map(s => s.md5);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + (shots.length - new Set(md5s).size)
    + '；页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 6).join('\n'));
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  await b.close();
})();
