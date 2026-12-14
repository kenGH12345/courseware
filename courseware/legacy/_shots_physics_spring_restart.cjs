/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「弹簧实验停止后再运行还是会停止」交付截图。
 *
 * 拍的是四组肉眼可辨的差别：
 *  ① 暂停时按钮从「开始实验」变「继续」，提示说「从这一帧接着看」；
 *  ② 点「继续」后 u 接着涨、球不跳回释放点（两帧位置不同）；
 *  ③ 参数超量程时状态栏写量程、运动条写「会撞限位停下」，
 *     真停下后写「不改参数再跑多少次都一样」，不改参数连做 3 次都一样；
 *  ④ 改回有效参数自动复原；800px 窄窗最长文案不裁；主题单文件同源。
 *
 * 整页截图先回页顶，特写按元素矩形裁，避免顶部悬浮导航盖住前两行。
 */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shot = n => path.join(__PROJECT_DIR__, 'shots', n);

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const full = async (p, n) => {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(90);
    await p.screenshot({ path: shot(n), fullPage: true });
  };
  /* 按「文档坐标」裁整页图，两个坑一起避开：
   *  ① 只按 boundingBox() 的视口坐标裁，800px 窄窗把运动条推到视口外就报
   *     "Clipped area is either empty or outside"；
   *  ② 改用 locator.screenshot() 拍元素自身后，三张不同状态的运动条 md5
   *     竟然完全相同（没抓到逐帧改写的提示文字），是更危险的假证据。
   * fullPage + 文档坐标（rect.top + scrollY）既不受滚动位置影响，也真读当前帧。 */
  const clip = async (p, sel, n, pad = 14) => {
    const box = await p.evaluate(s => {
      const e = document.querySelector(s);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.left + window.scrollX, y: r.top + window.scrollY,
        width: r.width, height: r.height };
    }, sel);
    if (!box || box.width < 1 || box.height < 1) throw new Error('截图矩形拿不到：' + sel);
    await p.screenshot({ path: shot(n), fullPage: true, clip: {
      x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad),
      width: box.width + pad * 2, height: box.height + pad * 2 } });
  };
  const newPage = async (w = 1440) => {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
    return p;
  };
  const open = async (p, file, exp) => {
    await p.goto(url(file)); await p.waitForTimeout(260);
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
    await p.click(`#expTabs [data-exp="${exp}"]`); await p.waitForTimeout(190);
  };
  const setR = (p, k, v) => p.locator(`#controls input[data-key="${k}"]`).evaluate((el, val) => {
    el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  const resetAll = async p => {
    await p.evaluate(() => resetLabMotion());
    for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
    await p.evaluate(() => resetLabMotion());
  };
  const badParams = async p => {
    for (const [k, v] of [['k', 80], ['height', 34], ['mass', 1.5]]) await setR(p, k, v);
  };
  const st = p => p.evaluate(() => ({
    u: +labMotion.u.toFixed(3), running: labMotion.running, done: labMotion.done,
    ballY: +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y'),
    btn: document.querySelector('#motionBtn').textContent,
    hint: document.querySelector('#motionHint').textContent.slice(0, 46)
  }));

  /* ============ A 默认参数：暂停 → 继续 ============ */
  const p = await newPage();
  await open(p, '力学实验台.html', 'springDrop');
  await full(p, 'restart-01-idle.png');
  await clip(p, '#motionBar', 'restart-02-idle-bar.png');

  await p.click('#motionBtn'); await p.waitForTimeout(420);
  await full(p, 'restart-03-running.png');
  await p.click('#motionBtn'); await p.waitForTimeout(90);
  console.log('暂停', JSON.stringify(await st(p)));
  await full(p, 'restart-04-paused.png');
  await clip(p, '#motionBar', 'restart-05-paused-bar.png');

  await p.click('#motionBtn'); await p.waitForTimeout(260);
  console.log('继续', JSON.stringify(await st(p)));
  await full(p, 'restart-06-resumed.png');
  await clip(p, '#motionBar', 'restart-07-resumed-bar.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });

  /* ============ B 参数超量程：预警 → 撞限位 → 重跑还是停 ============ */
  await resetAll(p);
  await badParams(p);
  await full(p, 'restart-08-bad-params-idle.png');
  await clip(p, '#motionBar', 'restart-09-bad-params-bar.png');
  await p.click('#motionBtn'); await p.waitForTimeout(150);
  await clip(p, '#motionBar', 'restart-10-bad-running-bar.png');
  await p.waitForFunction(() => labMotion.done === true, null, { timeout: 5000 }).catch(() => {});
  console.log('撞限位', JSON.stringify(await st(p)));
  await full(p, 'restart-11-bottomed.png');
  await clip(p, '#motionBar', 'restart-12-bottomed-bar.png');
  await clip(p, '#status', 'restart-13-bottomed-status.png');

  /* 过程链：先拍「真的又跑起来了」，再拍「又停在 0.347 s」。
   * 只拍后一张会和第一次停下像素级相同，看不出中间有没有真重跑。 */
  await p.click('#motionBtn');
  await p.waitForFunction(() => labMotion.running === true && labMotion.u > 0.05,
    null, { timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(130);
  console.log('再做一次·运行中', JSON.stringify(await st(p)));
  await clip(p, '#motionBar', 'restart-14-replay-running-bar.png');
  await p.waitForFunction(() => labMotion.done === true, null, { timeout: 5000 }).catch(() => {});
  console.log('再做一次·又停下', JSON.stringify(await st(p)));
  await full(p, 'restart-15-replay-stops-again.png');

  /* ============ C 改回有效参数自动复原 ============ */
  for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
  await p.waitForTimeout(320);
  console.log('自动复原', JSON.stringify(await st(p)));
  await full(p, 'restart-16-restored.png');
  await clip(p, '#motionBar', 'restart-17-restored-bar.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
  await p.close();

  /* ============ D 800px 最窄窗口：最长文案不裁字 ============ */
  const q = await newPage(800);
  await open(q, '力学实验台.html', 'springDrop');
  await resetAll(q);
  await badParams(q);
  await q.click('#motionBtn');
  await q.waitForFunction(() => labMotion.done === true, null, { timeout: 5000 }).catch(() => {});
  const qDone = await st(q);
  await clip(q, '#motionBar', 'restart-18-800px-bottomed-bar.png');
  await q.click('#motionBtn');
  await q.waitForFunction(() => labMotion.running === true && labMotion.u > 0.05,
    null, { timeout: 3000 }).catch(() => {});
  const qRun = await st(q);
  console.log('800px 停下 / 再运行', JSON.stringify([qDone, qRun]));
  /* 第一版在这里只等 190ms，拍到的仍是停下帧，两张图 md5 完全相同＝假证据。
   * 现在明确断言「真的换成了运行中帧」，否则脚本报错而不是静默出图。 */
  if (qDone.hint === qRun.hint || qRun.done || !qRun.running) {
    throw new Error('800px 第二张没拍到运行中帧：' + JSON.stringify([qDone, qRun]));
  }
  await clip(q, '#motionBar', 'restart-19-800px-running-bar.png');
  await q.close();

  /* ============ E 按课时发的主题单文件同源 ============ */
  const t = await newPage();
  await open(t, '力学-简单机械.html', 'springDrop');
  await t.click('#motionBtn'); await t.waitForTimeout(400);
  await t.click('#motionBtn'); await t.waitForTimeout(90);
  console.log('主题文件·暂停', JSON.stringify(await st(t)));
  await full(t, 'restart-20-topic-paused.png');
  await t.click('#motionBtn'); await t.waitForTimeout(260);
  console.log('主题文件·继续', JSON.stringify(await st(t)));
  await clip(t, '#motionBar', 'restart-21-topic-resumed-bar.png');
  await t.close();

  await b.close();
  /* 截图证据不许静默跳过：除「不改参数重跑仍停在 0.347 s」这一对本来就
   * 该像素相同的图外，任何两张同 md5 都说明某一帧没真跑到，要明确报错。 */
  const fs = require('fs'), crypto = require('crypto');
  const sums = {};
  for (const n of fs.readdirSync(path.join(__PROJECT_DIR__, 'shots'))
    .filter(n => /^restart-.*\.png$/.test(n))) {
    const h = crypto.createHash('md5')
      .update(fs.readFileSync(path.join(__PROJECT_DIR__, 'shots', n))).digest('hex');
    (sums[h] = sums[h] || []).push(n);
  }
  const dup = Object.values(sums).filter(v => v.length > 1);
  console.log('重复帧分组', JSON.stringify(dup));
  const allowed = v => v.length === 2 && v.some(n => n.includes('bottomed'))
    && v.some(n => n.includes('replay-stops-again'));
  const unexpected = dup.filter(v => !allowed(v));
  if (unexpected.length) throw new Error('出现非预期重复帧：' + JSON.stringify(unexpected));
  console.log('页面错误', errs.length, errs.slice(0, 3).join(' | '));
})();
