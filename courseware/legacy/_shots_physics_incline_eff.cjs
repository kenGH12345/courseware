/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 《测量斜面的机械效率》截图：首屏／运动／三档倾角／忽快忽慢／记录表与曲线／
 * 结论／自由搭建／主题单文件／窄屏／放大特写。
 * 每帧都查重复（同一张图重复＝动画没真的走）与页面脚本错误。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
const shots = [];
const errs = [];
const shot = async (p, name, opts) => {
  const f = path.join(dir, name);
  /* 顶部导航是 position:sticky。页面被点过之后带着滚动位置去拍 fullPage，
   * 悬浮条会被拼到画面中段、盖住画布标题，看起来像 UI 缺陷其实是截图假象。
   * 每拍一张前先回页顶，让悬浮条只在它该在的地方出现一次。 */
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.screenshot(Object.assign({ path: f, fullPage: true }, opts || {}));
  const buf = fs.readFileSync(f);
  shots.push({ name, md5: crypto.createHash('md5').update(buf).digest('hex'), size: buf.length });
};
const panelShot = async (p, name, atRight) => {
  const f = path.join(dir, name);
  await p.evaluate((right) => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
    const box = document.querySelector('[data-rec-scroll]');
    if (box) box.scrollLeft = right ? box.scrollWidth : 0;
  }, !!atRight);
  await p.locator('#dataPanel').screenshot({ path: f });
  const buf = fs.readFileSync(f);
  shots.push({ name, md5: crypto.createHash('md5').update(buf).digest('hex'), size: buf.length });
};
const setSel = (p, k, v) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls select[data-key="${k}"]`);
  if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
}, [k, v]);
const runOnce = async (p, ms = 3300) => { await p.click('#motionBtn'); await p.waitForTimeout(ms); };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await p.goto(url('力学-简单机械.html'));
  await p.waitForTimeout(400);
  await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(180);
  await p.click('[data-exp="inclineEff"]'); await p.waitForTimeout(220);

  await shot(p, 'incline-01-idle.png');
  await p.click('#motionBtn'); await p.waitForTimeout(1200);
  await shot(p, 'incline-02-running.png');
  await p.waitForTimeout(2300);
  await shot(p, 'incline-03-done.png');
  await p.locator('#board').screenshot({ path: path.join(dir, 'incline-04-canvas-done.png') });
  shots.push({ name: 'incline-04-canvas-done.png', md5: crypto.createHash('md5')
    .update(fs.readFileSync(path.join(dir, 'incline-04-canvas-done.png'))).digest('hex'), size: 1 });

  await p.click('#labRec'); await p.waitForTimeout(200);
  await setSel(p, 'grade', 'gentle'); await runOnce(p); await p.click('#labRec'); await p.waitForTimeout(160);
  await shot(p, 'incline-05-gentle.png');
  await setSel(p, 'grade', 'steep'); await setSel(p, 'surface', 'towel'); await runOnce(p); await p.click('#labRec');
  await p.waitForTimeout(220);
  await shot(p, 'incline-06-steep-towel.png');
  await setSel(p, 'pull', 'jerky'); await p.waitForTimeout(220);
  await shot(p, 'incline-07-jerky.png');
  await setSel(p, 'pull', 'uniform'); await p.waitForTimeout(180);

  /* 记录表 9 列在 300px 右栏里靠横向滚动看全：拍滑动条两端各一张，
   * 两张合起来覆盖 θ／接触面／G／h／F／s／W有／W总／η，不靠改布局硬撑宽度。 */
  await panelShot(p, 'incline-08-table-curve.png', false);
  await panelShot(p, 'incline-08b-table-right.png', true);
  await p.evaluate(() => {
    const t = document.querySelector('#stepConclusion');
    if (t) { t.value = '同一接触面倾角越大效率越高但越费力；同一倾角接触面越粗糙效率越低，因为额外功变多、总功变大。'; t.dispatchEvent(new Event('input', { bubbles: true })); }
  });
  await p.waitForTimeout(220);
  await shot(p, 'incline-09-conclusion.png');

  /* 自由搭建：预设、改倾斜程度、拉到顶端。 */
  await p.click('.tab[data-view="build"]'); await p.waitForTimeout(180);
  await p.click('[data-preset="inclineEff"]'); await p.waitForTimeout(220);
  await shot(p, 'incline-10-build.png');
  await p.evaluate(() => { build.sel = build.comps[0].id; renderBuildInspector(); });
  await p.evaluate(() => {
    const n = document.querySelector('#buildInspector select[data-pk="grade"]');
    n.value = 'steep'; n.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await p.waitForTimeout(200);
  await shot(p, 'incline-11-build-steep.png');
  await p.evaluate(() => {
    const n = document.querySelector('#buildInspector input[data-pk="run"]');
    n.value = '1'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.waitForTimeout(200);
  await p.locator('#buildBoard').screenshot({ path: path.join(dir, 'incline-12-build-top.png') });
  shots.push({ name: 'incline-12-build-top.png', md5: crypto.createHash('md5')
    .update(fs.readFileSync(path.join(dir, 'incline-12-build-top.png'))).digest('hex'), size: 1 });

  /* 总复习版整页 + 800px 窄屏（不被右栏挤爆）。 */
  const p2 = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p2.on('pageerror', e => errs.push('all :: ' + String(e)));
  await p2.goto(url('力学实验台.html')); await p2.waitForTimeout(400);
  await p2.click('.tab[data-view="lab"]'); await p2.waitForTimeout(180);
  await p2.click('[data-exp="inclineEff"]'); await p2.waitForTimeout(220);
  await shot(p2, 'incline-13-all-topics.png');
  await p2.setViewportSize({ width: 800, height: 1000 }); await p2.waitForTimeout(250);
  await shot(p2, 'incline-14-800px.png');
  await p2.close();

  const dup = shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + dup.length + '；页面错误 ' + errs.length);
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  if (errs.length) console.log('ERRORS ' + JSON.stringify(errs));
  await b.close();
  process.exit(dup.length || errs.length || shots.length !== 15 ? 1 : 0);
})();
