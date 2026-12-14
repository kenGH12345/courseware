/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「流体压强与流速 → 单杯侧壁开孔」截图证据（人教版八下 9.2）
 * 画面帧由同一份内核 E.jetFrame() 按指定时刻重画，不是贴片或 CSS 动画；
 * 整页截图先回页顶，md5 查重，页面错误必须 0。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const shots = [], errs = [];
const shot = async (p, name, full = true) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.screenshot({ path: f, fullPage: full });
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
  await p.goto(url(file)); await p.waitForTimeout(420);
  await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
  return { p, c };
};
const go = async (p, k) => { await p.evaluate(k => document.querySelector(`[data-exp="${k}"]`).click(), k); await p.waitForTimeout(200); };
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = 'fluidFlow';
  const T = E.JET_VIEW.duration;
  labMotion.running = false; labMotion.u = u; labMotion.done = u >= T;
  /* 与真实跑完的顺序一致：最后一帧由 paintStep 画，别再调 panelsStep
   * 把读数区覆盖回静止的条件量，拍出来跟学生看到的不一样。 */
  paintStep(); updateMotionBar();
}, u);
const setH = (p, v) => p.evaluate(v => {
  const n = document.querySelector('#controls input[data-key="H"]');
  n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true }));
  n.dispatchEvent(new Event('change', { bubbles: true }));
}, v);
const record = p => p.evaluate(() => document.querySelector('#recBtn').click());

(async () => {
  const b = await chromium.launch();
  const T = 1.6;
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'fluidFlow');
    /* 首屏按真人路径拍：不跳帧，让 recalc() 的 paintStep + panelsStep 都跑完，
     * 读数区才是学生真正看到的三项条件量。跳帧只用于后面的逐帧证据。 */
    await p.waitForTimeout(220);
    await shot(p, 'jet-01-first-full.png');
    await elShot(p, '#board', 'jet-02-first-board.png');
    await jump(p, 0.45); await elShot(p, '#board', 'jet-03-water-mid.png');
    await jump(p, 1.2); await elShot(p, '#board', 'jet-04-water-nearly.png');
    await jump(p, T); await elShot(p, '#board', 'jet-05-landed-board.png');
    await shot(p, 'jet-06-landed-full.png');

    await record(p); await p.waitForTimeout(180);
    await elShot(p, '#dataPanel', 'jet-07-record-table.png');
    /* 第 2 组：液面降到 18 cm，落点变近 */
    await setH(p, 0.18); await p.waitForTimeout(180);
    await jump(p, T); await elShot(p, '#board', 'jet-08-h3-low-landed.png');
    await record(p); await p.waitForTimeout(140);
    /* 第 3 组：液面升到 38 cm，落点变远 */
    await setH(p, 0.38); await p.waitForTimeout(180);
    await jump(p, T); await elShot(p, '#board', 'jet-09-h3-high-landed.png');
    await record(p); await p.waitForTimeout(200);
    await shot(p, 'jet-10-three-groups-full.png');
    /* 可重复性对照：把液面调回第一组的 28 cm 再放一次，落点该和第一组一样。
     * 这是学生自己设计的验证，不是控件里印好的答案。 */
    await setH(p, 0.28); await p.waitForTimeout(200);
    await jump(p, T); await elShot(p, '#board', 'jet-10b-same-level-board.png');

    /* 自由搭建：整套装置按预设摆好 */
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(180);
    await p.evaluate(() => document.querySelector('[data-preset="fluidFlow"]')?.click());
    await p.waitForTimeout(220);
    await elShot(p, '#buildBoard', 'jet-11-build-preset.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-压强.html');
    await go(p, 'fluidFlow'); await jump(p, T);
    await shot(p, 'jet-12-topic-file-full.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-压强.html', 1280);
    await go(p, 'fluidFlow'); await jump(p, T);
    await shot(p, 'jet-13-1280-full.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-压强.html', 390);
    await go(p, 'fluidFlow'); await jump(p, T);
    await shot(p, 'jet-14-390-narrow.png');
    await c.close();
  }
  /* 真人路径：选课首页 → 压强主题 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const p = await c.newPage();
    p.on('pageerror', e => errs.push('home:' + String(e)));
    await p.goto(url('力学实验台.html')); await p.waitForTimeout(420);
    await shot(p, 'jet-15-home-full.png');
    await c.close();
  }
  await b.close();
  const uniq = new Set(shots.map(s => s.md5));
  console.log('截图张数', shots.length, '唯一帧', uniq.size, '重复帧', shots.length - uniq.size);
  console.log('页面错误', errs.length, errs.slice(0, 6).join(' | '));
  console.log(shots.map(s => s.name).join('\n'));
  if (errs.length || uniq.size !== shots.length) process.exit(1);
})();
