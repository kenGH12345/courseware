/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「自动记录合适的实验数据」截图证据：开关首屏 / 跑完自动记 1 组与 3 组 /
 * 阻力不同与超量程的留痕 / 关掉后手动记 / 其它实验不变 / 1280 首屏 / 主题单文件。 */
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
  const right = async (p, name) => {
    await top(p);
    const a = await p.locator('#inquirySteps').boundingBox();
    const z = await p.locator('#dataPanel').boundingBox();
    await p.screenshot({ path: shots(name), clip: { x: a.x - 10, y: a.y - 10, width: a.width + 20, height: z.y + z.height - a.y + 20 } });
  };
  const setRange = (p, k, v) => p.evaluate(([k, val]) => {
    const n = document.querySelector('#controls input[data-key="' + k + '"]');
    n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
  }, [k, v]);
  const runFull = async p => { await p.click('#motionBtn'); await p.waitForTimeout(4200); };

  const p = await open('力学实验台.html', 'kinetic');
  await full(p, 'autorec-01-first-screen.png');
  await right(p, 'autorec-02-right-initial.png');

  await runFull(p); await p.waitForTimeout(200);
  await full(p, 'autorec-03-auto-one.png');
  await right(p, 'autorec-04-right-one.png');

  await setRange(p, 'height', 25); await p.waitForTimeout(150);
  await runFull(p);
  await setRange(p, 'height', 15); await setRange(p, 'mass', 200); await p.waitForTimeout(150);
  await runFull(p); await p.waitForTimeout(200);
  await full(p, 'autorec-05-three-groups.png');
  await right(p, 'autorec-06-right-three.png');

  await setRange(p, 'friction', 0.9); await p.waitForTimeout(150);
  await runFull(p); await p.waitForTimeout(3000); // 等上一步 toast 自然消散，别盖住留痕
  await full(p, 'autorec-07-reject-friction.png');
  await right(p, 'autorec-08-right-reject.png');

  await setRange(p, 'friction', 0.3); await setRange(p, 'height', 30); await p.waitForTimeout(150);
  await runFull(p); await p.waitForTimeout(3000);
  await full(p, 'autorec-09-reject-overrun.png');

  await p.click('#autoRecToggle'); await p.waitForTimeout(160);
  await setRange(p, 'friction', 0.6); await setRange(p, 'mass', 100); await setRange(p, 'height', 20); await p.waitForTimeout(150);
  await runFull(p); await p.click('#labRec'); await p.waitForTimeout(3000);
  await full(p, 'autorec-10-manual-off.png');
  await right(p, 'autorec-11-right-manual.png');
  await p.close();

  const g = await open('力学实验台.html', 'gravity');
  await full(g, 'autorec-12-gravity-unchanged.png');
  await right(g, 'autorec-13-right-gravity.png');
  await g.close();

  const m = await open('力学-简单机械.html', 'kinetic');
  await runFull(m); await m.waitForTimeout(200);
  await full(m, 'autorec-14-topic-file.png');
  await m.close();

  const w = await open('力学实验台.html', 'kinetic', 1280);
  await top(w);
  await w.screenshot({ path: shots('autorec-15-1280-first-screen.png'), clip: { x: 0, y: 0, width: 1280, height: 1000 } });
  await w.close();

  await b.close();
  console.log('截图完成，脚本错误：', errs.length ? errs.join(';') : '无');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
