/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十二节截图证据：人教版 2024 八上 1.1 两个教材实验，27 张 lt-*.png
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const single = pathToFileURL(path.join(__PROJECT_DIR__, '物理-长度与时间.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const list = [];
let pageErrs = 0;

async function shot(p, name, sel) {
  const f = path.join(SHOTS, 'lt-' + name + '.png');
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
const sel = (p, k, v) => p.selectOption('#controls select[data-key="' + k + '"]', v);
const rng = (p, k, v) => p.locator('#controls input[data-key="' + k + '"]').evaluate((el, x) => {
  el.value = x; el.dispatchEvent(new Event('input', { bubbles: true }));
}, String(v));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });
  await p.goto(file); await p.waitForTimeout(260);
  await shot(p, '01-full-lab');

  // ---- 实验 用刻度尺测量长度 ----
  await p.goto(file + '?exp=rulerMeasure'); await p.waitForTimeout(260);
  await shot(p, '02-ruler-full');
  await shot(p, '03-ruler-board', '#board');
  // 这四张是真点画面上的五步条拍的，不是用下拉改值：截图本身就是「按钮能点」的证据
  for (const k of ['place', 'look', 'read', 'record']) {
    await p.locator('#board [data-lr-step-click="' + k + '"]').click(); await p.waitForTimeout(130);
    await shot(p, '04-step-' + k, '#board');
  }
  await sel(p, 'step', 'choose'); await sel(p, 'division', 'cm'); await p.waitForTimeout(140);
  await shot(p, '08-division-cm', '#board');
  await sel(p, 'division', 'mm'); await sel(p, 'zero', 'worn'); await p.waitForTimeout(140);
  await shot(p, '09-zero-worn', '#board');
  await sel(p, 'zero', 'good'); await sel(p, 'place', 'tilt'); await p.waitForTimeout(140);
  await shot(p, '10-place-tilt', '#board');
  await sel(p, 'place', 'ok'); await sel(p, 'view', 'slant'); await p.waitForTimeout(140);
  await shot(p, '11-view-slant', '#board');
  await sel(p, 'view', 'straight'); await sel(p, 'unit', 'without'); await p.waitForTimeout(140);
  await shot(p, '12-no-unit', '#board');
  await sel(p, 'unit', 'with'); await rng(p, 'repeat', 4); await p.waitForTimeout(150);
  await shot(p, '13-repeat', '#board');
  await sel(p, 'object', 'bookL'); await p.waitForTimeout(140);
  await shot(p, '14-book-length', '#board');
  await shot(p, '15-controls-readout', '#readout');
  await p.locator('#inquirySteps .step-guess input').first().check(); await p.waitForTimeout(150);
  await rng(p, 'repeat', 3); await p.click('#labRec'); await p.waitForTimeout(140);
  await sel(p, 'place', 'tilt'); await p.click('#labRec'); await p.waitForTimeout(160);
  await shot(p, '16-record-table', '#dataPanel');

  // ---- 实验 用秒表测量时间 ----
  await p.goto(file + '?exp=stopwatchMeasure'); await p.waitForTimeout(260);
  await shot(p, '17-stop-full');
  await shot(p, '18-stop-board', '#board');
  // 第一张点表冠「启动／暂停」，后两张点画面上的四步条，都是真人真点
  await p.locator('#board rect[data-sw-crown="toggle"]').click(); await p.waitForTimeout(140);
  await shot(p, '19-action-stop', '#board');
  for (const k of ['read', 'reset']) {
    await p.locator('#board [data-sw-step-click="' + k + '"]').click(); await p.waitForTimeout(140);
    await shot(p, '19-action-' + k, '#board');
  }
  await sel(p, 'action', 'read'); await sel(p, 'task', 'walk20');
  await rng(p, 't', 78.8); await p.waitForTimeout(160);
  await shot(p, '22-walk20', '#board');
  await rng(p, 't', 48.8); await p.waitForTimeout(160);
  await shot(p, '23-half-minute', '#board');
  await sel(p, 'halfTrap', 'ignore'); await p.waitForTimeout(140);
  await shot(p, '24-half-trap', '#board');

  // ---- 目录、单课、手机端 ----
  await p.goto(toc); await p.waitForTimeout(220);
  await p.click('[data-chapter="第一章"]'); await p.waitForTimeout(220);
  await shot(p, '25-toc-chapter1');
  const d = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  d.on('pageerror', () => pageErrs++);
  // 按课时单文件：拍顶部标题栏，能看出「当前实验 / 换一课请回初中物理实验室」的单课态
  await d.goto(single + '?exp=stopwatchMeasure'); await d.waitForTimeout(260);
  await shot(d, '26-single-lesson', '.top');
  await d.close();
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  m.on('pageerror', () => pageErrs++);
  await m.goto(file + '?exp=rulerMeasure'); await m.waitForTimeout(220);
  await shot(m, '27-mobile');
  await m.close();

  await b.close();
  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  lt-' + x.name + '.png ' + x.md5.slice(0, 8)));
  process.exit(uniq === list.length && pageErrs === 0 ? 0 : 1);
})();
