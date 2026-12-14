/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「流体压强与流速 / 物态变化」四实验截图证据。
 *
 * 覆盖：真人首页 7 张卡、四种流体教材装置、熔化三段物理过程与 1 min 自动描点表、
 * 沸腾前后气泡方向与三个气压档、蒸发三个因素、两个主题单文件、1280 窄屏。
 * 每帧先回页顶（避开 sticky 导航假象），md5 查重，页面脚本错误必须为 0。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
const shots = [], errs = [];
const shot = async (p, name, opts) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.screenshot(Object.assign({ path: f, fullPage: true }, opts || {}));
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const elShot = async (p, sel, name) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.locator(sel).screenshot({ path: f });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const open = async (b, file, w, h) => {
  const c = await b.newContext({ viewport: { width: w || 1440, height: h || 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(400);
  await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
  return { p, c };
};
const openReal = async (b, file) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':real:' + String(e)));
  await p.goto(url(file)); await p.waitForTimeout(420);
  return { p, c };
};
const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(220));
const setCtl = (p, k, v) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls [data-key="${k}"]`);
  if (!n) return false;
  n.value = String(v);
  n.dispatchEvent(new Event(n.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  return true;
}, [k, v]);
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = state.exp;
  const T = E.THERMAL_VIEW.duration;
  labMotion.running = u < T; labMotion.u = u; labMotion.done = u >= T;
  paintStep(); updateMotionBar(); panelsStep();
}, u);

(async () => {
  const b = await chromium.launch();
  /* ---- 一、真人首页：7 张卡，物态变化通栏 ---- */
  {
    const { p, c } = await openReal(b, '力学实验台.html');
    await shot(p, 'nc-01-home-7cards.png');
    await elShot(p, '#homeCards', 'nc-02-home-cards.png');
    await c.close();
  }
  /* ---- 二、流体压强与流速：四种教材装置 + 速度 / 密度 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'fluidFlow');
    await setCtl(p, 'v', 0);
    await shot(p, 'nc-03-flow-v0.png');
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-04-flow-v0-panel.png');
    await setCtl(p, 'v', 8);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-05-flow-papers-v8.png');
    await setCtl(p, 'v', 16);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-06-flow-papers-v16.png');
    for (const [s, name] of [['funnel', 'nc-07-flow-funnel.png'],
      ['wing', 'nc-08-flow-wing.png'], ['boats', 'nc-09-flow-boats.png']]) {
      await setCtl(p, 'scene', s);
      await elShot(p, '#view-lab .panel.col:first-child', name);
    }
    await setCtl(p, 'scene', 'papers'); await setCtl(p, 'fluid', 'water');
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-10-flow-water.png');
    await c.close();
  }
  /* ---- 三、熔化：三段过程、石蜡对照、教材每分钟描点 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'melting');
    await shot(p, 'nc-11-melting-first.png');
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-12-melting-t0.png');
    await jump(p, 1.5);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-13-melting-heating.png');
    await jump(p, 6);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-14-melting-plateau48.png');
    await jump(p, 12);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-15-melting-liquid.png');
    await setCtl(p, 'material', 'paraffin'); await jump(p, 6);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-16-melting-paraffin.png');
    /* 真人点一次跑满 12 s：每分钟自动描一点，记录表 12 组 */
    await setCtl(p, 'material', 'haibo');
    await p.click('#motionBtn'); await p.waitForTimeout(12900);
    await shot(p, 'nc-17-melting-auto-12rows.png');
    await c.close();
  }
  /* ---- 四、沸腾：气泡方向、三个气压档 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'boiling');
    await jump(p, 0);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-18-boiling-before.png');
    await jump(p, 8);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-19-boiling-at100.png');
    await setCtl(p, 'pressure', 'low'); await jump(p, 8);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-20-boiling-low90.png');
    await setCtl(p, 'pressure', 'high'); await jump(p, 8);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-21-boiling-high120.png');
    await c.close();
  }
  /* ---- 五、蒸发：三个因素分别改 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'evaporation');
    await shot(p, 'nc-22-evap-first.png');
    await jump(p, 8);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-23-evap-baseline.png');
    await setCtl(p, 'area', 3);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-24-evap-area3.png');
    await setCtl(p, 'wind', 3);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-25-evap-wind3.png');
    await setCtl(p, 'temp', 70);
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-26-evap-temp70.png');
    await c.close();
  }
  /* ---- 六、两份按课时发的单文件 ---- */
  {
    const { p, c } = await open(b, '物理-物态变化.html');
    await shot(p, 'nc-27-thermal-topic-file.png');
    await elShot(p, '#view-lab .panel.col:first-child', 'nc-28-thermal-topic-panel.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-压强.html');
    await go(p, 'fluidFlow');
    await shot(p, 'nc-29-pressure-topic-flow.png');
    await c.close();
  }
  /* ---- 七、1280 窄屏：状态栏与记录表不裁字 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html', 1280);
    await go(p, 'boiling'); await jump(p, 8);
    await shot(p, 'nc-30-narrow-1280-boiling.png');
    await elShot(p, '#status', 'nc-31-narrow-status.png');
    await c.close();
  }

  /* ---- 八、390px 手机窄屏：页签限高滚动，画布必须还在视口内 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html', 390, 844);
    await go(p, 'pulley');
    const g = await p.evaluate(() => {
      const r = document.querySelector('#board').getBoundingClientRect();
      return { y: Math.round(r.y), vh: innerHeight,
        expTabs: Math.round(document.querySelector('#expTabs').getBoundingClientRect().height) };
    });
    console.log('390px：画布 y=' + g.y + ' / 视口高 ' + g.vh + ' / 实验页签高 ' + g.expTabs);
    await shot(p, 'nc-32-narrow-390.png');
    await c.close();
  }

  const dup = shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + dup.length + '；页面错误 ' + errs.length);
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  if (dup.length) console.log('DUP ' + JSON.stringify(dup.map(x => x.name)));
  if (errs.length) console.log('ERRORS ' + JSON.stringify(errs));
  await b.close();
  process.exit(dup.length || errs.length || shots.length !== 32 ? 1 : 0);
})();
