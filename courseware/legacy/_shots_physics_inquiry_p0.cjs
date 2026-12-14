/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「右侧做中学 P0+P1」截图证据：三步栏 / 先猜曲线 / 跑起来的曲线 /
 * 停稳后的解释提示 / 展开推导 / 留空自己算 / 报告提示 / 写完结论 /
 * 闯关页中性提示 / 换实验收起 / 主题单文件 / 1280 首屏。 */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shots = n => path.join(__PROJECT_DIR__, 'shots', n);

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (file, exp, w = 1440) => {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url(file)); await p.waitForTimeout(260);
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(180);
    if (exp) { await p.click('#expTabs [data-exp="' + exp + '"]'); await p.waitForTimeout(220); }
    return p;
  };
  // 顶部有悬浮导航条：先回页顶，再按元素矩形裁切，别把导航条拍进来盖住内容。
  const top = async p => { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(100); };
  const full = async (p, name) => { await top(p); await p.screenshot({ path: shots(name), fullPage: true }); };
  const el = async (p, sel, name) => {
    await top(p);
    const box = await p.locator(sel).boundingBox();
    if (!box) throw new Error('找不到元素 ' + sel);
    await p.screenshot({ path: shots(name), clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, 1400) } });
  };
  // 右栏三块连起来拍：三步 + 曲线 + 记录表
  const right = async (p, name) => {
    await top(p);
    const a = await p.locator('#inquirySteps').boundingBox();
    const z = await p.locator('#dataPanel').boundingBox();
    await p.screenshot({ path: shots(name), clip: { x: a.x - 10, y: a.y - 10, width: a.width + 20, height: z.y + z.height - a.y + 20 } });
  };

  const p = await open('力学实验台.html', 'kinetic');
  await full(p, 'inquiry-01-first-screen.png');
  await right(p, 'inquiry-02-three-steps.png');

  await p.locator('[data-curve-guess="1"]').click(); await p.waitForTimeout(140);
  await el(p, '#kineticLive', 'inquiry-03-curve-guess.png');

  await p.click('#motionBtn');
  await p.waitForTimeout(1050);
  await full(p, 'inquiry-04-curve-running.png');
  await el(p, '#kineticLive', 'inquiry-05-curve-growing.png');

  await p.waitForTimeout(3200);
  await full(p, 'inquiry-06-curve-done.png');
  await el(p, '#kineticLive', 'inquiry-07-explain-prompt.png');

  // 推导展开后整块超出首屏：用元素自身截图，别按折叠时的 36px 矩形裁切。
  await p.locator('[data-derive-summary]').click(); await p.waitForTimeout(160);
  await p.locator('#kineticDerive').screenshot({ path: shots('inquiry-08-derive-open.png') });
  await p.locator('[data-derive-toggle]').click(); await p.waitForTimeout(160);
  await p.locator('#kineticDerive').screenshot({ path: shots('inquiry-09-derive-blank.png') });
  await p.locator('[data-derive-toggle]').click();

  await p.click('#labReport'); await p.waitForTimeout(180);
  // 报告展开后整块超出首屏，用元素自身截图，别按旧矩形裁掉下半截。
  await p.locator('#dataPanel').screenshot({ path: shots('inquiry-10-report-prompt.png') });
  // 三步收成 tab：写结论要先展开第 ③ 步。
  await p.click('[data-step-tab="3"]'); await p.waitForTimeout(140);
  await p.locator('#stepConclusion').fill('同一钢球放得越高，木块被推得越远；同一高度换更重的钢球，木块也被推得更远。');
  await p.waitForTimeout(160);
  await right(p, 'inquiry-11-conclusion-written.png');

  await p.click('.tab[data-view="quest"]'); await p.waitForTimeout(200);
  await p.locator('.quest').last().locator('input[type=radio]').first().check(); await p.waitForTimeout(160);
  // 闯关页最后一关在首屏外，按矩形 clip 会落到可视区域之外；用元素自身截图。
  await p.locator('.quest').last().screenshot({ path: shots('inquiry-12-quest-neutral.png') });
  await p.close();

  const q = await open('力学实验台.html', 'gravity');
  await right(q, 'inquiry-13-gravity-no-panels.png');
  await q.close();

  const m = await open('力学-简单机械.html', 'kinetic');
  await full(m, 'inquiry-14-topic-file.png');
  await m.close();

  const w = await open('力学实验台.html', 'kinetic', 1280);
  await top(w);
  await w.screenshot({ path: shots('inquiry-15-1280-first-screen.png'), clip: { x: 0, y: 0, width: 1280, height: 1000 } });
  await w.close();

  await b.close();
  console.log('截图完成，脚本错误：', errs.length ? errs.join(';') : '无');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
