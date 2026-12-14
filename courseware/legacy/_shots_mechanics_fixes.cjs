/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 四项反馈修复后的常驻截图：元件库、杠杆力臂、绕绳引导、三种装置真测力计 */
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
const out = path.join(__PROJECT_DIR__, 'shots');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1150 } });
  await p.goto(url('力学-简单机械.html')); await p.waitForTimeout(280);

  // ① 元件库不超框 + 绕绳引导（默认停在杠杆预设，清单全空）
  await p.click('[data-view="build"]'); await p.waitForTimeout(160);
  await p.evaluate(() => { document.querySelector('#rigDetails').open = true; });
  await p.waitForTimeout(120);
  await p.screenshot({ path: path.join(out, 'mechanics-fix-guide-empty.png') });

  // ② 杠杆力臂按真实比例
  await p.click('[data-view="lab"]'); await p.click('[data-exp="lever"]'); await p.waitForTimeout(160);
  await p.screenshot({ path: path.join(out, 'mechanics-fix-lever.png') });

  // ③ 一键摆齐滑轮组：引导清单全打勾、表盘 5.5 N
  await p.click('[data-view="build"]'); await p.click('[data-preset="pulley"]'); await p.waitForTimeout(220);
  await p.screenshot({ path: path.join(out, 'mechanics-fix-guide-n2.png') });
  // ④ 切到奇动 n=3：绳子改绕、表挪到自由端上方
  await p.click('[data-wind="3"]'); await p.waitForTimeout(220);
  await p.screenshot({ path: path.join(out, 'mechanics-fix-guide-n3.png') });

  // ⑤⑥ 实验台页三种教材装置都摆真测力计
  await p.click('[data-view="lab"]'); await p.click('[data-exp="pulley"]'); await p.waitForTimeout(160);
  const setRig = async v => {
    await p.evaluate(val => {
      const s = document.querySelector('#controls select[data-key="rig"]');
      s.value = val; s.dispatchEvent(new Event('change', { bubbles: true }));
    }, v);
    await p.waitForTimeout(160);
  };
  await setRig('moving');
  await p.screenshot({ path: path.join(out, 'mechanics-fix-pulley-moving.png') });
  await setRig('group');
  await p.evaluate(() => {
    const n = document.querySelector('#controls input[data-key="n"]');
    n.value = '3'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.waitForTimeout(160);
  await p.screenshot({ path: path.join(out, 'mechanics-fix-pulley-n3.png') });

  await b.close();
  console.log('fix screenshots done');
})().catch(e => { console.error(e); process.exit(1); });
