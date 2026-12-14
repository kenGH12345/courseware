/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 滑轮组绳长守恒动画的截图证据：静止 / 运行中 / 到顶 / 加减滑轮 / 奇动 / 主题单文件 */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shots = n => path.join(__PROJECT_DIR__, 'shots', n);
const setRange = (p, key, val) => p.evaluate(([k, v]) => {
  const i = document.querySelector('#controls input[data-key="' + k + '"]');
  i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true }));
}, [key, val]);
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (file, exp) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url(file));
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(200);
    await p.click('#expTabs [data-exp="' + exp + '"]'); await p.waitForTimeout(250);
    return p;
  };
  const board = async (p, name) => {
    const el = p.locator('#board'); await el.scrollIntoViewIfNeeded();
    await el.screenshot({ path: shots(name) });
  };
  const full = (p, name) => p.screenshot({ path: shots(name), fullPage: true });

  const p = await open('力学实验台.html', 'pulley');
  await board(p, 'pulley-motion-01-idle.png');
  await p.click('#motionBtn'); await p.waitForTimeout(1500);
  await board(p, 'pulley-motion-02-running.png');
  await full(p, 'pulley-motion-03-running-full.png');
  await p.waitForTimeout(3000);
  await board(p, 'pulley-motion-04-done.png');
  await setRange(p, 'pairs', 2); await p.waitForTimeout(400);
  await board(p, 'pulley-motion-05-2pairs.png');
  await setRange(p, 'n', 3); await p.waitForTimeout(400);
  await board(p, 'pulley-motion-06-odd.png');
  await setRange(p, 'pairs', 3); await p.waitForTimeout(400);
  await board(p, 'pulley-motion-07-3pairs.png');
  // 3 对偶定 n=6（向下拉）：自由端最靠右，方向文字最容易撞进公式卡
  await setRange(p, 'n', 2); await p.waitForTimeout(400);
  await board(p, 'pulley-motion-10-3pairs-even.png');
  await setRange(p, 'pairs', 1); await p.waitForTimeout(300);
  // 切到定滑轮装置：运动按钮应收起
  await p.evaluate(() => {
    const s = document.querySelector('#controls select[data-key="rig"]');
    s.value = 'fixed'; s.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await p.waitForTimeout(300);
  const hidden = await p.evaluate(() => document.querySelector('#motionBtn')?.style.display);
  await full(p, 'pulley-motion-08-fixed-no-button.png');
  await p.close();

  // 主题单文件里同样能动
  const q = await open('力学-简单机械.html', 'pulley');
  await q.click('#motionBtn'); await q.waitForTimeout(1400);
  await board(q, 'pulley-motion-09-topic-file.png');
  await q.close();

  console.log('固定装置时运动按钮 display =', JSON.stringify(hidden));
  console.log('脚本错误 =', JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
