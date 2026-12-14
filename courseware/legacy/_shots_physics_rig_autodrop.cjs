/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「拖 1 个滑轮自动成套」截图证据：默认引导 / 先猜 / 成套清单 / 加减滑轮 /
 * 渐隐提示 / 关掉帮助自己搭 / 主题单文件 */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shots = n => path.join(__PROJECT_DIR__, 'shots', n);
const drop = (p, type, fx, fy) => p.evaluate(([type, fx, fy]) => {
  const cell = document.querySelector('#buildPalette .pcell[data-type="' + type + '"]');
  const r = document.querySelector('#buildBoard').getBoundingClientRect();
  const x = r.left + r.width * fx, y = r.top + r.height * fy;
  cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
  window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
  window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y }));
}, [type, fx, fy]);
const guess = (p, v) => p.evaluate(v => {
  const b = [...document.querySelectorAll('[data-guess-slot]')].find(x => x.dataset.guess === String(v));
  if (b) b.click();
}, v);
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (file) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url(file)); await p.waitForTimeout(300);
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(220);
    return p;
  };
  // 页面顶部有悬浮导航条：滚动后截元素会把悬浮条一起拍进来、盖住引导前两行。
  // 先回到页顶，再按元素矩形裁切；新布局下引导和画布整块都在首屏，不会被截断。
  const top = async p => { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(120); };
  const full = async (p, name) => { await top(p); await p.screenshot({ path: shots(name), fullPage: true }); };
  const el = async (p, sel, name) => {
    await top(p);
    const box = await p.locator(sel).boundingBox();
    await p.screenshot({ path: shots(name), clip: { x: box.x, y: box.y, width: box.width, height: box.height } });
  };

  const p = await open('力学实验台.html');
  await full(p, 'rig-auto-01-idle.png');
  await el(p, '#rigGuide', 'rig-auto-02-guide.png');

  await p.click('#buildClear'); await p.waitForTimeout(150);
  await guess(p, 3);
  await el(p, '#rigGuide', 'rig-auto-03-guess-wrong.png');
  await drop(p, 'fixedPulley', 0.5, 0.4); await p.waitForTimeout(250);
  await full(p, 'rig-auto-04-assembled.png');
  await el(p, '#rigGuide', 'rig-auto-05-audit-note.png');
  await el(p, '#buildBoard', 'rig-auto-06-one-pair.png');

  await drop(p, 'movingPulley', 0.5, 0.4); await p.waitForTimeout(220);
  await el(p, '#buildBoard', 'rig-auto-07-two-pairs.png');
  await drop(p, 'fixedPulley', 0.5, 0.4); await p.waitForTimeout(220);
  await el(p, '#buildBoard', 'rig-auto-08-three-pairs.png');
  await el(p, '#rigGuide', 'rig-auto-09-fade-hint.png');

  // 关掉自动成套：先只落 1 件，再自己补齐 5 件、点摆正绕绳
  await p.click('#rigAutoMode'); await p.waitForTimeout(150);
  await p.click('#buildClear'); await p.waitForTimeout(150);
  await drop(p, 'fixedPulley', 0.5, 0.4); await p.waitForTimeout(200);
  await full(p, 'rig-auto-10-self-single.png');
  for (const t of ['stand', 'movingPulley', 'weight', 'springScale']) {
    await drop(p, t, 0.5, 0.4); await p.waitForTimeout(120);
  }
  await p.evaluate(() => document.querySelector('#rigStraighten').click());
  await p.waitForTimeout(250);
  await el(p, '#buildBoard', 'rig-auto-11-self-built.png');
  await p.close();

  const q = await open('力学-简单机械.html');
  await q.click('#buildClear'); await q.waitForTimeout(150);
  await guess(q, 2);
  await drop(q, 'fixedPulley', 0.5, 0.4); await q.waitForTimeout(250);
  await full(q, 'rig-auto-12-topic-file.png');
  await q.close();
  console.log('截图完成，脚本错误：' + JSON.stringify(errs));
  await b.close();
})();
