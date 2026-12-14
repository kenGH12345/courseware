/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第七十九节截图证据：眼睛和眼镜（教材 5.4），16 张 ev-*.png
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '光学实验台.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const list = [];
let pageErrs = 0;

async function shot(p, name, sel) {
  const f = path.join(SHOTS, 'ev-' + name + '.png');
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  const md5 = crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
  list.push({ name, md5 });
}
const setRange = (p, sel, v) => p.evaluate(([s, x]) => {
  const n = document.querySelector(s); n.value = x; n.dispatchEvent(new Event('input', { bubbles: true }));
}, [sel, v]);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });
  await p.goto(file); await p.waitForTimeout(220);
  await shot(p, '01-full-lab');

  await p.click('[data-exp="eyeVision"]'); await p.waitForTimeout(180);
  await shot(p, '02-normal-far', '#board');
  await shot(p, '03-normal-far-page');

  const scenes = [['n-near', '04-normal-near'], ['m-far', '05-myopia-far'],
    ['m-fix', '06-myopia-concave'], ['h-near', '07-hyperopia-near'], ['h-fix', '08-hyperopia-convex']];
  for (const [k, name] of scenes) {
    await p.click('[data-eye-scene="' + k + '"]'); await p.waitForTimeout(130);
    await shot(p, name, '#board');
  }
  await shot(p, '09-controls', '#controls');
  await shot(p, '10-readout-status', '#readout');
  await shot(p, '11-analysis', '#analysis');

  // 故意戴错镜片与手动调节
  await p.click('[data-eye-scene="m-far"]'); await p.waitForTimeout(100);
  await p.selectOption('#eyeGlass', 'convex'); await p.waitForTimeout(120);
  await setRange(p, '#eyeGdeg', 300); await p.waitForTimeout(120);
  await shot(p, '12-wrong-glass', '#board');
  await p.locator('#eyeAuto').uncheck(); await p.waitForTimeout(120);
  await shot(p, '13-manual-accommodation', '#controls');
  await p.click('#eyeRx'); await p.waitForTimeout(100);
  await shot(p, '14-prescribe-check', '#controls');

  // 记录表与图
  await p.evaluate(() => { state.records = []; state.conclusion = ''; recalc(); });
  for (const k of ['m-far', 'm-fix', 'h-near', 'h-fix']) {
    await p.click('[data-eye-scene="' + k + '"]'); await p.waitForTimeout(90);
    await p.click('#recBtn'); await p.waitForTimeout(70);
  }
  await shot(p, '15-record-table', '#dataPanel');

  // 目录 5.4
  const t = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  t.on('pageerror', () => pageErrs++);
  await t.goto(toc); await t.waitForTimeout(200);
  await t.click('[data-chapter="第五章"]'); await t.waitForTimeout(150);
  await shot(t, '16-toc-chapter');
  await t.close();

  // 单课深链与手机端（附加页，不占 16 张主序列命名）
  const d = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  d.on('pageerror', () => pageErrs++);
  await d.goto(file + '?exp=eyeVision'); await d.waitForTimeout(200);
  await shot(d, '17-single-lesson');
  await d.close();
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  m.on('pageerror', () => pageErrs++);
  await m.goto(file + '?exp=eyeVision'); await m.waitForTimeout(200);
  await shot(m, '18-mobile');
  await m.close();

  await b.close();
  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  ev-' + x.name + '.png ' + x.md5.slice(0, 8)));
  process.exit(uniq === list.length && pageErrs === 0 ? 0 : 1);
})();
