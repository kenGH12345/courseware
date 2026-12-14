/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「调整系数还是会停下来」交付截图。
 * 新口径：改器材参数＝重新释放；撞限位按理想弹性挡板弹回，动画不再停。
 * 证据按「改之前 → 改那一瞬间 → 改完继续跑 → 软弹簧撞限位后仍在动」连成一条。
 * 裁特写按文档坐标裁整页图；末尾自动 md5 查重，不允许任何重复帧。
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shot = n => path.join(__PROJECT_DIR__, 'shots', n);

(async () => {
  const b = await chromium.launch();
  const errs = [], names = [];
  const full = async (p, n) => {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(90);
    await p.screenshot({ path: shot(n), fullPage: true }); names.push(n);
  };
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
    names.push(n);
  };
  const newPage = async (w = 1440) => {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
    return p;
  };
  const open = async (p, file) => {
    await p.goto(url(file)); await p.waitForTimeout(260);
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
    await p.click('#expTabs [data-exp="springDrop"]'); await p.waitForTimeout(190);
  };
  const setR = (p, k, v) => p.locator(`#controls input[data-key="${k}"]`).evaluate((el, val) => {
    el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  const resetAll = async p => {
    await p.evaluate(() => resetLabMotion());
    for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
    await p.evaluate(() => resetLabMotion());
  };
  const state = p => p.evaluate(() => ({
    u: +labMotion.u.toFixed(3), running: labMotion.running, done: labMotion.done,
    y: labMotion.st ? +labMotion.st.y.toFixed(5) : null,
    ballY: +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y'),
    btn: document.querySelector('#motionBtn').textContent.trim(),
    hint: document.querySelector('#motionHint').textContent.slice(0, 52)
  }));
  const change = (p, k, v) => p.evaluate(([k, v]) => {
    const el = document.querySelector('#controls [data-key="' + k + '"]');
    const read = () => ({ u: labMotion.u, y: labMotion.st ? labMotion.st.y : null,
      ballY: +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y'),
      running: labMotion.running });
    const before = read();
    el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true }));
    return { before, after: read() };
  }, [k, v]);

  const p = await newPage();
  await open(p, '力学实验台.html');
  await resetAll(p);

  /* A 改系数：重新释放 → 继续跑 */
  await p.click('#motionBtn'); await p.waitForTimeout(420);
  await full(p, 'kstop-01-running-default.png');
  await clip(p, '#board', 'kstop-02-before-change.png');
  const r1 = await change(p, 'k', 260);
  console.log('改 k 200→260', JSON.stringify(r1));
  if (r1.after.u !== 0 || Math.abs(r1.after.y - 0.25) > 1e-6 || !r1.after.running) {
    throw new Error('改 k 没有重新释放：' + JSON.stringify(r1));
  }
  await full(p, 'kstop-03-after-change-reset.png');
  await p.waitForTimeout(420);
  const s4 = await state(p);
  console.log('改完 420ms', JSON.stringify(s4));
  if (!s4.running || s4.done) throw new Error('改完系数又停了：' + JSON.stringify(s4));
  await clip(p, '#board', 'kstop-04-after-change-420ms.png');
  await full(p, 'kstop-05-after-change-full.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });

  /* B 软弹簧 k=80：撞限位后仍弹回继续动 */
  await resetAll(p);
  await p.click('#motionBtn'); await p.waitForTimeout(360);
  const r2 = await change(p, 'k', 80);
  console.log('改 k 200→80', JSON.stringify(r2));
  await full(p, 'kstop-06-soft-k80-reset.png');
  await p.waitForTimeout(1250);
  const s6 = await state(p);
  console.log('软弹簧跑 1.25s', JSON.stringify(s6));
  if (!s6.running || s6.done) throw new Error('软弹簧撞限位后停了：' + JSON.stringify(s6));
  await clip(p, '#board', 'kstop-07-soft-k80-bounced.png');
  await clip(p, '#motionBar', 'kstop-08-soft-k80-bar.png', 8);

  /* C 改回有效参数：重新释放、红字消失 */
  const r3 = await change(p, 'k', 200);
  console.log('改回 200', JSON.stringify(r3));
  await p.waitForTimeout(300);
  await full(p, 'kstop-09-back-to-200.png');

  /* D 暂停态改系数：不擅自开跑，点开始才重新释放 */
  await resetAll(p);
  await p.click('#motionBtn'); await p.waitForTimeout(360);
  await p.click('#motionBtn'); await p.waitForTimeout(90);
  const r4 = await change(p, 'k', 80);
  console.log('暂停态改 k', JSON.stringify(r4));
  if (r4.after.running) throw new Error('暂停态擅自开跑了');
  await clip(p, '#motionBar', 'kstop-10-paused-change.png', 8);
  await p.click('#motionBtn'); await p.waitForTimeout(300);
  const s10 = await state(p);
  if (!s10.running) throw new Error('点开始没跑起来');
  await full(p, 'kstop-11-paused-started.png');
  await p.close();

  /* E 800px 窄窗：不裁字 */
  const p8 = await newPage(800);
  await open(p8, '力学实验台.html');
  await resetAll(p8);
  await setR(p8, 'k', 80);
  await p8.click('#motionBtn'); await p8.waitForTimeout(700);
  const clipped = await p8.evaluate(() => {
    const e = document.querySelector('#motionHint');
    return e.scrollHeight > e.clientHeight + 1;
  });
  if (clipped) throw new Error('800px 提示被裁');
  await full(p8, 'kstop-12-800px.png');
  await p8.close();

  /* F 主题单文件同源 */
  const pt = await newPage();
  await open(pt, '力学-简单机械.html');
  await resetAll(pt);
  await pt.click('#motionBtn'); await pt.waitForTimeout(360);
  const rt = await change(pt, 'k', 80);
  console.log('主题文件改 k', JSON.stringify(rt));
  await pt.waitForTimeout(700);
  const st = await state(pt);
  if (!st.running || st.done) throw new Error('主题文件不按新规则跑：' + JSON.stringify(st));
  await full(pt, 'kstop-13-topic-file.png');
  await clip(pt, '#board', 'kstop-14-redtext-closeup.png');
  await pt.close();

  /* 自动查重：不允许任何两张完全相同 */
  const groups = {};
  for (const n of names) {
    const buf = fs.readFileSync(shot(n));
    const md5 = crypto.createHash('md5').update(buf).digest('hex');
    (groups[md5] = groups[md5] || []).push(n);
  }
  const dup = Object.values(groups).filter(g => g.length > 1);
  console.log('重复帧分组', JSON.stringify(dup));
  console.log('页面错误', errs.length, errs.slice(0, 4));
  console.log('截图张数', names.length);
  await b.close();
  if (dup.length || errs.length) process.exit(1);
})();
