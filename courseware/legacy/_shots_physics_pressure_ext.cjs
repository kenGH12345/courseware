/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 压强三页的交付截图：初始／对照／反例／运动／覆杯／自由搭建／主题单文件／特写。
 * 每张都按真实交互路径产生，不靠改 DOM 拼画面。 */
const { chromium } = require('playwright');
const I124=require('../tests/_test_i124_bridge.cjs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shot = n => path.join(__PROJECT_DIR__, 'shots', n);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  const full = async n => p.screenshot({ path: shot(n), fullPage: true });
  const clipBoard = async (n, h = 300) => {
    const box = await p.locator('#board').boundingBox();
    await p.screenshot({ path: shot(n), clip: { x: box.x, y: box.y, width: box.width, height: h } });
  };
  const go = async k => { await p.locator('[data-exp="' + k + '"]').click(); await p.waitForTimeout(200); };
  const setR = (k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector('#controls [data-key="' + k + '"]');
    if (!n) return false;
    n.value = String(v);
    n.dispatchEvent(new Event(n.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    return true;
  }, [k, v]);
  const setTilt=async target=>{for(let i=0;i<16;i++){const cur=await p.evaluate(()=>Number(state.p.tilt)||0);if(cur===target)return;
    await p.locator('#board [data-torricelli-tilt]').first().press(cur<target?'ArrowRight':'ArrowLeft');await p.waitForTimeout(35)}
    throw new Error('管顶未到目标角度 '+target)};
  const drag=async(selector,dx,dy)=>{const n=p.locator(selector).first(),box=await n.boundingBox();if(!box)throw new Error('拖拽目标不可 '+selector);
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
    await p.mouse.move(box.x+box.width/2+dx,box.y+box.height/2+dy,{steps:10});await p.mouse.up();await p.waitForTimeout(100)};

  await p.goto(url('力学实验台.html')); await p.waitForTimeout(300);
  await I124(p,'lab'); await p.waitForTimeout(180);

  /* ---- 1. 探究液体压强（按公开作品标准优化过的旧实验） ---- */
  await go('liquidPressure');
  await full('pressure-01-liquid-idle.png');
  await clipBoard('pressure-02-liquid-closeup.png', 470);
  await setR('direction', 'up'); await p.waitForTimeout(140);
  await full('pressure-03-liquid-direction-up.png');
  await setR('rho', 1200); await setR('depth', 0.35); await p.waitForTimeout(140);
  await full('pressure-04-liquid-denser-deeper.png');
  await setR('rho', 1000); await setR('depth', 0.2); await setR('direction', 'down');
  await p.waitForTimeout(140);
  await p.click('#sealCheckBtn'); await p.waitForTimeout(180);
  await full('pressure-05-liquid-leak.png');
  await clipBoard('pressure-06-liquid-leak-closeup.png', 470);
  await p.click('#sealFixBtn'); await p.waitForTimeout(160);
  await full('pressure-07-liquid-refixed.png');

  /* ---- 2. 大气压的测量（新实验） ---- */
  await go('atmosPressure');
  await full('pressure-08-atmos-0deg.png');
  await clipBoard('pressure-09-atmos-closeup.png', 480);
  await drag('#board [data-torricelli-lift]',0,-24);await full('pressure-08b-atmos-lifted.png');
  await go('atmosPressure');
  await setTilt(40); await p.waitForTimeout(140);
  await full('pressure-10-atmos-40deg.png');
  await setTilt(60); await p.waitForTimeout(140);
  await full('pressure-11-atmos-over-critical.png');
  await setTilt(0); await setR('fluid', 'water'); await p.waitForTimeout(140);
  await full('pressure-12-atmos-water.png');
  await setR('fluid', 'mercury'); await setR('air', 'on'); await p.waitForTimeout(140);
  await full('pressure-13-atmos-air.png');
  await setR('air', 'off'); await setR('hole', 'on'); await p.waitForTimeout(140);
  await full('pressure-14-atmos-hole.png');

  /* ---- 3. 连通器 / 虹吸 / 覆杯（新实验，一器材三场景） ---- */
  await go('waterTricks');
  // 默认 siphon；先拍静止，再点开始让水真的流。
  await full('pressure-15-siphon-idle.png');
  await p.click('#motionBtn'); await p.waitForTimeout(1100);
  await full('pressure-16-siphon-flowing.png');
  await clipBoard('pressure-17-siphon-flow-closeup.png', 500);
  await p.click('#motionBtn'); await p.waitForTimeout(120);
  await setR('scene', 'linked'); await setR('lift', 40); await p.waitForTimeout(160);
  await full('pressure-18-linked-lifted.png');
  await setR('scene', 'paper'); await p.waitForTimeout(160);
  await full('pressure-19-paper-ready.png');
  // 等浮层自然消散（2.6 s）再拍，免得瞬态提示压在画面文字上被当成排版缺陷。
  await p.click('[data-paper-act="flip"]'); await p.waitForTimeout(2800);
  await full('pressure-20-paper-held.png');
  await clipBoard('pressure-21-paper-held-closeup.png', 500);
  await p.click('[data-paper-act="remove"]'); await p.waitForTimeout(2800);
  await full('pressure-22-paper-pouring.png');
  await p.click('[data-paper-act="reset"]'); await p.waitForTimeout(2800);
  await full('pressure-23-paper-reset.png');

  /* ---- 4. 自由搭建页：新器材按配置表一处登记 ---- */
  await I124(p,'build'); await p.waitForTimeout(200);
  for (const [key, n] of [['atmosPressure', '24'], ['waterTricks', '25']]) {
    const btn = p.locator('#buildExamples [data-preset="' + key + '"]');
    if (await btn.count()) { await btn.click(); await p.waitForTimeout(200); }
    await full('pressure-' + n + '-build-' + key + '.png');
  }
  await p.close();

  /* ---- 5. 压强主题单文件（4 个实验 / 11 种器材） ---- */
  const t = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  t.on('pageerror', e => errs.push('topic:' + String(e)));
  await t.goto(url('力学-压强.html')); await t.waitForTimeout(260);
  await I124(t,'lab'); await t.waitForTimeout(160);
  await t.locator('[data-exp="atmosPressure"]').click(); await t.waitForTimeout(180);
  await t.screenshot({ path: shot('pressure-26-topic-file.png'), fullPage: true });
  await t.close();

  console.log('pressure shots done; page errors =', errs.length, errs.slice(0, 3).join(' | '));
  await b.close();process.exitCode=errs.length?1:0;
})();
