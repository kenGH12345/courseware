/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「各方向都要连线 / 管子没连接到液体」交付截图。
 * 证据链：四档方向软管接背面 → 虹吸管口插进液体 → 跑起来管口不动 →
 * 断流时管口真的露出 → 连通器/覆杯不串场景 → 主题文件与窄窗同源。
 * 裁特写按文档坐标裁整页图；末尾自动 md5 查重，不允许任何重复帧。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shot = n => path.join(__PROJECT_DIR__, 'shots', n);
const names = [];

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (f, width = 1440, height = 1000) => {
    const p = await b.newPage({ viewport: { width, height } });
    p.on('pageerror', e => errs.push(f + ' :: ' + String(e)));
    await p.goto(url(f)); await p.waitForTimeout(350);
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
    return p;
  };
  const full = async (p, name) => {
    await p.evaluate(() => scrollTo(0, 0));
    await p.screenshot({ path: shot(name), fullPage: true }); names.push(name);
  };
  const clip = async (p, name, sel) => {
    const r = await p.evaluate(s => {
      const e = document.querySelector(s).getBoundingClientRect();
      return { x: e.left + scrollX, y: e.top + scrollY, width: e.width, height: e.height };
    }, sel);
    await p.screenshot({ path: shot(name), fullPage: true, clip: r }); names.push(name);
  };
  /* 按画布局部比例裁一块：右杯管口插进液体的特写 */
  const region = async (p, name) => {
    const r = await p.evaluate(() => {
      const e = document.querySelector('#board').getBoundingClientRect();
      const l = e.left + scrollX, t = e.top + scrollY;
      return { x: l + e.width * 0.52, y: t + e.height * 0.22,
        width: e.width * 0.36, height: e.height * 0.62 };
    });
    await p.screenshot({ path: shot(name), fullPage: true, clip: r }); names.push(name);
  };
  const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(170));
  const setSel = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls select[data-key="${k}"]`);
    n.value = v; n.dispatchEvent(new Event('change', { bubbles: true }));
  }, [k, v]);

  const p = await open('力学实验台.html');
  await go(p, 'liquidPressure');
  for (const d of ['down', 'up', 'left', 'right']) {
    await setSel(p, 'direction', d); await p.waitForTimeout(120);
    await clip(p, `tube-0${['down', 'up', 'left', 'right'].indexOf(d) + 1}-probe-${d}.png`, '#board');
  }

  await go(p, 'waterTricks');
  await setSel(p, 'scene', 'siphon'); await p.waitForTimeout(200);
  await full(p, 'tube-05-siphon-full.png');
  await clip(p, 'tube-06-siphon-initial.png', '#board');
  await region(p, 'tube-07-siphon-mouth-closeup.png');

  await p.click('#motionBtn'); await p.waitForTimeout(1500);
  await clip(p, 'tube-08-siphon-running.png', '#board');

  /* 断流：直接把这一帧的水量改成「左杯见底」，用宿主自己的 paintStep 重画，
   * 不手工拼 SVG —— 拍到的必须是课件真实渲染出来的画面。 */
  const broke = await p.evaluate(() => {
    if (typeof labMotion === 'undefined' || typeof paintStep !== 'function') return false;
    labMotion.st = Object.assign({}, labMotion.st, { volL: 0.02, volR: 0.86, lift: 0 });
    paintStep(); return true;
  });
  if (broke) { await p.waitForTimeout(120); await clip(p, 'tube-09-siphon-broken.png', '#board'); }
  else console.log('!! 断流帧未拍到：宿主没有 labMotion/paintStep，请检查（不许静默跳过）');

  await setSel(p, 'scene', 'linked'); await p.waitForTimeout(200);
  await clip(p, 'tube-10-linked.png', '#board');
  await setSel(p, 'scene', 'paper'); await p.waitForTimeout(200);
  await clip(p, 'tube-11-paper.png', '#board');
  await p.close();

  const pt = await open('力学-压强.html');
  await go(pt, 'waterTricks'); await setSel(pt, 'scene', 'siphon'); await pt.waitForTimeout(200);
  await full(pt, 'tube-12-topic-file.png');
  await pt.close();

  const p8 = await open('力学实验台.html', 800, 1000);
  await go(p8, 'waterTricks'); await setSel(p8, 'scene', 'siphon'); await p8.waitForTimeout(200);
  await full(p8, 'tube-13-800px.png');
  await p8.close();

  const sums = new Map();
  for (const n of names) {
    const md5 = crypto.createHash('md5').update(fs.readFileSync(shot(n))).digest('hex');
    if (!sums.has(md5)) sums.set(md5, []);
    sums.get(md5).push(n);
  }
  const dup = [...sums.values()].filter(g => g.length > 1);
  console.log('截图张数', names.length);
  console.log('重复帧分组', JSON.stringify(dup));
  console.log('页面错误', errs.length, JSON.stringify(errs.slice(0, 3)));
  await b.close();
  if (dup.length || errs.length) process.exit(1);
})();
