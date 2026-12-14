/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 两个新实验截图：重力与质量（逐次加挂／换月球／反例／三组记录）、
 * 牛顿第一定律（三种表面／跑完停稳）与四个惯性演示（抽桌布／弹纸片／
 * 突然启动／急刹车／同帧改质量／回主探究）、两个主题单文件、1280 宽按钮行。
 * 每帧查重复（同一张图重复＝没真的换状态）与页面脚本错误。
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
  /* 元素截图也会被 sticky 导航条拼进画面中段：先回页顶，别把「导航遮住
     运动条首行」当成 UI 缺陷。 */
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.locator(sel).screenshot({ path: f });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const open = async (b, file, w) => {
  const c = await b.newContext({ viewport: { width: w || 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(400);
  await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
  return { p, c };
};
const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(220));
const setSel = (p, k, v) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls select[data-key="${k}"]`);
  if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
}, [k, v]);
const setRange = (p, k, v) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls input[data-key="${k}"]`);
  if (!n) return false; n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); return true;
}, [k, v]);

(async () => {
  const b = await chromium.launch();
  /* ---- 总复习版：重力与质量 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'gravityLab');
    await shot(p, 'two-01-gravity-first.png');
    await elShot(p, '#view-lab .panel.col:first-child', 'two-02-gravity-panel.png');
    await setRange(p, 'count', 4);
    await shot(p, 'two-03-gravity-4hooks.png');
    await setSel(p, 'place', 'moon');
    await shot(p, 'two-04-gravity-moon.png');
    await setSel(p, 'place', 'earth');
    await setSel(p, 'zeroed', 'false');
    await shot(p, 'two-05-gravity-notzeroed.png');
    await setSel(p, 'zeroed', 'true');
    for (const n of [1, 3, 5]) {
      await setRange(p, 'count', n); await p.click('#labRec'); await p.waitForTimeout(140);
    }
    await shot(p, 'two-06-gravity-3rows.png');
    await elShot(p, '#dataPanel', 'two-07-gravity-table.png');

    /* ---- 总复习版：牛顿第一定律主探究 ---- */
    await go(p, 'inertia');
    await shot(p, 'two-08-inertia-first.png');
    await setSel(p, 'surface', 'towel');
    await shot(p, 'two-09-inertia-towel.png');
    await setSel(p, 'surface', 'wood');
    await p.click('#motionBtn'); await p.waitForTimeout(3350);
    await shot(p, 'two-10-inertia-stopped.png');

    /* ---- 四个惯性演示 ---- */
    await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(420);
    await shot(p, 'two-11-demo-cloth-mid.png');
    await p.waitForTimeout(1150);
    await shot(p, 'two-12-demo-cloth-end.png');
    await setRange(p, 'mass', 5); await p.waitForTimeout(160);
    await shot(p, 'two-13-demo-cloth-mass5.png');
    await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(1600);
    await shot(p, 'two-14-demo-egg.png');
    await p.click('[data-inertia-demo="start"]'); await p.waitForTimeout(1600);
    await shot(p, 'two-15-demo-start.png');
    await p.click('[data-inertia-demo="stop"]'); await p.waitForTimeout(1600);
    await shot(p, 'two-16-demo-stop.png');
    await p.click('#inertiaDemoBack'); await p.waitForTimeout(220);
    await shot(p, 'two-17-demo-back.png');
    await c.close();
  }
  /* ---- 两个按课时发的主题单文件 ---- */
  {
    const { p, c } = await open(b, '力学-力与测量.html');
    await go(p, 'gravityLab');
    await shot(p, 'two-18-force-file.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-运动与力.html');
    await go(p, 'inertia');
    await shot(p, 'two-19-motion-file.png');
    await elShot(p, '#inertiaDemoActions', 'two-20-demo-bar.png');
    await c.close();
  }
  /* ---- 1280 宽：演示按钮行不折行、不挤掉「回主探究」 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html', 1280);
    await go(p, 'inertia');
    await elShot(p, '#inertiaDemoActions', 'two-21-demo-bar-1280.png');
    await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(1600);
    await elShot(p, '#view-lab .panel.col:first-child', 'two-22-demo-panel-1280.png');
    await c.close();
  }

  const dup = shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + dup.length + '；页面错误 ' + errs.length);
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  if (dup.length) console.log('DUP ' + JSON.stringify(dup.map(x => x.name)));
  if (errs.length) console.log('ERRORS ' + JSON.stringify(errs));
  await b.close();
  process.exit(dup.length || errs.length || shots.length !== 22 ? 1 : 0);
})();
