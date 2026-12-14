/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「右侧做中学收成 tab」截图证据：初始 / 自动切 / 回看 / 写结论 /
 * 只记一组不跳 / 记满两组自动跳 / 不合格留痕 / 换实验 / 1280 首屏 / 主题单文件。
 *
 * 记录用真实控件（重力实验随时可记，见 _test_physics_auto_record.cjs 6.3），
 * 不往 state.records 里硬塞数据，免得截图里的记录表和真实读数不一致。 */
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
  const top = async p => { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(100); };
  const full = async (p, name) => { await top(p); await p.screenshot({ path: shots(name), fullPage: true }); };
  // 右栏连拍：三步 tab + 曲线 + 记录表 + 推导，量真实矩形
  const right = async (p, name) => {
    await top(p);
    const a = await p.locator('#inquirySteps').boundingBox();
    const z = await p.locator('#kineticDerive').boundingBox();
    if (!a || !z) throw new Error('右栏元素找不到 ' + name);
    await p.screenshot({ path: shots(name), clip: { x: a.x - 10, y: a.y - 10, width: a.width + 20, height: z.y + z.height - a.y + 20 } });
  };
  const el = async (p, sel, name) => {
    await top(p);
    const box = await p.locator(sel).boundingBox();
    if (!box || box.height < 1) throw new Error('元素不可见 ' + sel + ' → ' + name);
    await p.screenshot({ path: shots(name), clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, 1400) } });
  };

  const p = await open('力学实验台.html', 'kinetic');
  await full(p, 'tabs-01-first-screen.png');
  await right(p, 'tabs-02-right-column.png');
  await el(p, '#inquirySteps', 'tabs-03-tab-strip.png');

  // ① 选猜想 → 自动切到 ②，提示写清切到第几步
  await p.locator('#inquirySteps [name^="step-g-"]').first().check(); await p.waitForTimeout(180);
  await right(p, 'tabs-04-auto-to-step2.png');
  await el(p, '#inquirySteps', 'tabs-05-auto-note.png');

  // ② 手动点 ③ 写结论；切回 ① 再切回 ③，验证填过的还在
  await p.click('[data-step-tab="3"]'); await p.waitForTimeout(120);
  await p.locator('#stepConclusion').fill('同一钢球越高、木块被推得越远；同高度时更重的钢球推得更远。');
  await p.waitForTimeout(150);
  await right(p, 'tabs-06-conclusion-written.png');
  await p.click('[data-step-tab="1"]'); await p.waitForTimeout(120);
  await el(p, '#inquirySteps', 'tabs-07-back-to-step1.png');
  await p.click('[data-step-tab="3"]'); await p.waitForTimeout(120);
  const kept = await p.locator('#stepConclusion').inputValue();
  if (!kept.includes('同一钢球')) throw new Error('切标签后结论丢了：' + kept);
  await el(p, '#inquirySteps', 'tabs-08-back-to-step3-data-kept.png');

  // ③ 换到重力实验（回到第 ① 步），用真实按钮记两组：
  //    只记 1 组不跳，记满 2 组才自动切到 ③
  await p.click('#expTabs [data-exp="gravity"]'); await p.waitForTimeout(220);
  await right(p, 'tabs-09-change-exp-back-to-step1.png');
  await p.click('[data-step-tab="2"]'); await p.waitForTimeout(100);
  await p.click('#labRec'); await p.waitForTimeout(160);
  await el(p, '#inquirySteps', 'tabs-10-one-record-no-jump.png');
  await p.click('#labRec'); await p.waitForTimeout(180);
  await right(p, 'tabs-11-two-records-auto-to-step3.png');
  await p.close();

  // ④ 不合格留痕：阻力改了的那组不进表，② 徽章标「有留痕」
  const rej = await open('力学实验台.html', 'kinetic');
  await rej.click('#motionBtn'); await rej.waitForTimeout(4200);
  await rej.evaluate(() => {
    const n = document.querySelector('#controls input[data-key="friction"]');
    n.value = '0.9'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await rej.click('#motionBtn'); await rej.waitForTimeout(4200);
  await rej.waitForTimeout(3200); // 等上一步 toast 自然消散，别盖住留痕
  await el(rej, '#inquirySteps', 'tabs-12-reject-leave-trace.png');
  await rej.close();

  // ⑤ 1280×1000 首屏：推导也落在屏幕内
  const w = await open('力学实验台.html', 'kinetic', 1280);
  await top(w);
  await w.screenshot({ path: shots('tabs-13-1280-first-screen.png'), clip: { x: 0, y: 0, width: 1280, height: 1000 } });
  await right(w, 'tabs-14-1280-right-column.png');
  await w.close();

  // ⑥ 主题单文件
  const m = await open('力学-简单机械.html', 'kinetic');
  await full(m, 'tabs-15-topic-file.png');
  await m.close();

  await b.close();
  console.log('截图完成，共 15 张；脚本错误：', errs.length ? errs.join(';') : '无');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
