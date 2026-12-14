/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 力学课件截图：实验台器材、自由搭建三栏、手机端
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const out = path.join(__PROJECT_DIR__, 'shots');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto(file); await p.waitForTimeout(250);
  await p.click('[data-view="build"]'); await p.waitForTimeout(150);
  await p.screenshot({ path: path.join(out, 'mechanics-build.png') });
  // 真实接触开启后的画面：木块落到板上，公式层牛顿读数与引擎接触证据并排
  await p.evaluate(() => {
    window.__buildPresets.__rc = [
      { type: 'board', x: 480, y: 380, surface: 'wood' },
      { type: 'block', x: 430, y: 300, mass: 0.5, surface: 'wood' }
    ];
    const b = document.querySelector('[data-preset="incline"]');
    b.dataset.preset = '__rc'; b.click(); b.dataset.preset = 'incline';
  });
  await p.click('#contactToggle'); await p.waitForTimeout(900);
  await p.setViewportSize({ width: 1440, height: 1200 });   // 把两层读数区完整收进画面
  await p.waitForTimeout(150);
  await p.screenshot({ path: path.join(out, 'mechanics-realcontact.png') });
  await p.setViewportSize({ width: 1440, height: 1000 });
  await p.click('#contactToggle'); await p.waitForTimeout(200);
  // 斜面物理效果：8° 静止但讲清受力，一键调到 25° 真的下滑
  await p.evaluate(() => {
    window.__buildPresets.__slope8 = [
      { type: 'board', x: 480, y: 380, angle: 8, surface: 'wood' },
      { type: 'block', x: 410, y: 330, mass: 0.5, surface: 'wood' }
    ];
    const b = document.querySelector('[data-preset="incline"]');
    b.dataset.preset = '__slope8'; b.click(); b.dataset.preset = 'incline';
  });
  await p.setViewportSize({ width: 1440, height: 1200 });
  await p.waitForTimeout(250);
  await p.screenshot({ path: path.join(out, 'mechanics-slope-8deg.png') });
  await p.click('#trySlide'); await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(out, 'mechanics-slope-25deg.png') });
  await p.setViewportSize({ width: 1440, height: 1000 });
  // 元件之间的连接：① 钩尖挂住钩码 ② 拖动测力计钩码跟着走 ③ 滑轮绳子的完整走线
  await p.click('[data-preset="gravity"]'); await p.waitForTimeout(180);
  await p.setViewportSize({ width: 1440, height: 1200 });
  await p.screenshot({ path: path.join(out, 'mechanics-link-hook.png') });
  const grip = await p.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="springScale"] .comp-hit');
    const r = document.querySelector('#buildBoard').getBoundingClientRect();
    const x = +g.getAttribute('x') + (+g.getAttribute('width')) / 2;
    const y = +g.getAttribute('y') + (+g.getAttribute('height')) / 2;
    return { x: r.x + x / 960 * r.width, y: r.y + y / 600 * r.height, dx: 100 / 960 * r.width };
  });
  await p.mouse.move(grip.x, grip.y); await p.mouse.down();
  await p.mouse.move(grip.x + grip.dx, grip.y, { steps: 10 }); await p.mouse.up();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, 'mechanics-link-dragged.png') });
  await p.evaluate(() => {
    window.__buildPresets.__pulley = [
      { type: 'pulley', x: 480, y: 220, n: 3, load: 10, movingWeight: 1 },
      { type: 'weight', x: 480, y: 340, mass: 1 }
    ];
    const b = document.querySelector('[data-preset="incline"]');
    b.dataset.preset = '__pulley'; b.click(); b.dataset.preset = 'incline';
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, 'mechanics-link-pulley.png') });
  await p.setViewportSize({ width: 1440, height: 1000 });
  await p.click('[data-view="lab"]'); await p.click('[data-exp="lever"]'); await p.waitForTimeout(150);
  await p.screenshot({ path: path.join(out, 'mechanics-lever.png') });
  await p.click('[data-exp="gravity"]'); await p.waitForTimeout(150);
  await p.screenshot({ path: path.join(out, 'mechanics-gravity.png') });
  // 滑轮实验的教材装置：铁架台 + 上定下滑轮 + 钩码挂动滑轮轴下 + 自由端测力计
  await p.click('[data-exp="pulley"]'); await p.waitForTimeout(160);
  await p.setViewportSize({ width: 1440, height: 1150 });
  await p.screenshot({ path: path.join(out, 'mechanics-pulley-rig.png') });
  const setRig = async v => {
    await p.evaluate(val => {
      const s = document.querySelector('#controls select[data-key="rig"]');
      s.value = val; s.dispatchEvent(new Event('change', { bubbles: true }));
    }, v);
    await p.waitForTimeout(160);
  };
  await setRig('fixed');
  await p.screenshot({ path: path.join(out, 'mechanics-pulley-fixed.png') });
  await setRig('moving');
  await p.screenshot({ path: path.join(out, 'mechanics-pulley-moving.png') });
  await setRig('group');
  await p.evaluate(() => {
    const n = document.querySelector('#controls input[data-key="n"]');
    n.value = '3'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.waitForTimeout(160);
  await p.screenshot({ path: path.join(out, 'mechanics-pulley-n3.png') });
  // 实验台页整架拖动：拖定滑轮，绳子与其余四件器材一起走，读数不变
  await p.evaluate(() => {
    const n = document.querySelector('#controls input[data-key="n"]');
    n.value = '2'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.waitForTimeout(160);
  const pg = await p.evaluate(() => {
    const r = document.querySelector('#board .comp[data-type="fixedPulley"]').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await p.mouse.move(pg.x, pg.y); await p.mouse.down();
  await p.mouse.move(pg.x + 90, pg.y + 30, { steps: 12 }); await p.mouse.up();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, 'mechanics-pulley-dragged.png') });
  await p.setViewportSize({ width: 1440, height: 1000 });
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.goto(file); await m.waitForTimeout(200);
  await m.screenshot({ path: path.join(out, 'mechanics-mobile.png') });
  await b.close();
  console.log('screenshots done');
})().catch(e => { console.error(e); process.exit(1); });
