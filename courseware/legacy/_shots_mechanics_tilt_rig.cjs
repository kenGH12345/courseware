/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 本轮两项反馈的常驻截图：杠杆倾角随力矩变、滑轮器材摆歪后不画假绳 */
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
const out = path.join(__PROJECT_DIR__, 'shots');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1150 } });
  await p.goto(url('力学-简单机械.html')); await p.waitForTimeout(280);

  const setRange = async (key, v) => {
    await p.evaluate(([k, val]) => {
      const n = document.querySelector('#controls input[data-key="' + k + '"]');
      n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
    }, [key, v]);
    await p.waitForTimeout(150);
  };
  const shot = name => p.screenshot({ path: path.join(out, name) });

  // ① 默认 2×0.4 = 4×0.2：力矩相等，杆水平
  await p.click('[data-view="lab"]'); await p.click('[data-exp="lever"]'); await p.waitForTimeout(180);
  await shot('mechanics-tilt-balanced.png');
  // ② 动力加到 8 N：左边力矩大 2.4 N·m，左端明显下沉 10.5°
  await setRange('F1', 8);
  await shot('mechanics-tilt-left-down.png');
  // ③ 改回动力 2 N、阻力加到 8 N：右边力矩大，反向倾斜
  await setRange('F1', 2); await setRange('F2', 8);
  await shot('mechanics-tilt-right-down.png');

  // ④ 用户截图式错位：动滑轮拖到定滑轮右下、钩码拖到左下 → 绳子收起、写明哪里没摆正
  await p.click('[data-view="build"]'); await p.waitForTimeout(160);
  await p.evaluate(() => { document.querySelector('#rigDetails').open = true; });
  const loadBuild = async cs => {
    await p.evaluate(list => {
      window.__buildPresets.__rig = list;
      const btn = document.querySelector('[data-preset="pulley"]');
      btn.dataset.preset = '__rig'; btn.click(); btn.dataset.preset = 'pulley';
    }, cs);
    await p.waitForTimeout(220);
  };
  await loadBuild([
    { type: 'stand', x: 360, y: 90 }, { type: 'fixedPulley', x: 470, y: 160 },
    { type: 'movingPulley', x: 610, y: 190, n: 2, movingWeight: 1 },
    { type: 'weight', x: 420, y: 430, mass: 1, h: 0.1 },
    { type: 'springScale', x: 470, y: 400, range: 10, division: 0.5, reading: 5.5 }]);
  await shot('mechanics-rig-messy-no-rope.png');

  // ⑤ 点「把位置摆正（保留参数）」：5 件回到教材位置，绳子重新绕好
  await p.click('#rigStraighten'); await p.waitForTimeout(240);
  await shot('mechanics-rig-straightened.png');

  // ⑥ 多摆一件定滑轮：点名多余件，同样不叠绳
  await loadBuild([
    { type: 'stand', x: 360, y: 90 }, { type: 'fixedPulley', x: 514, y: 160 },
    { type: 'fixedPulley', x: 620, y: 150 },
    { type: 'movingPulley', x: 470, y: 360, n: 2, movingWeight: 1 },
    { type: 'weight', x: 470, y: 452, mass: 1, h: 0.1 },
    { type: 'springScale', x: 536, y: 353, range: 10, division: 0.5, reading: 5.5 }]);
  await shot('mechanics-rig-duplicate-no-rope.png');

  console.log('已生成 6 张截图到 shots/：tilt-balanced / tilt-left-down / tilt-right-down / rig-messy-no-rope / rig-straightened / rig-duplicate-no-rope');
  await b.close();
})();
