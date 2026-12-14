/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十节截图证据：5.1 两种透镜对光的作用＋想想做做、5.2 观察投影仪，20 张 lp-*.png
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
  const f = path.join(SHOTS, 'lp-' + name + '.png');
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
const scene = (p, k) => p.click('[data-scene="' + k + '"]');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });
  await p.goto(file); await p.waitForTimeout(220);
  await shot(p, '01-full-lab');

  // ---- 5.1 课本演示 ----
  await p.click('[data-exp="lensAction"]'); await p.waitForTimeout(180);
  await shot(p, '02-la-convex', '#board');
  await shot(p, '03-la-convex-page');
  const la = [['la-ccv', '04-la-concave'], ['la-thin', '05-la-thin-convex'],
    ['la-sun', '06-la-sun-focus'], ['la-center', '07-la-ray-center'], ['la-focus', '08-la-ray-focus']];
  for (const [k, name] of la) { await scene(p, k); await p.waitForTimeout(130); await shot(p, name, '#board'); }
  await shot(p, '09-la-controls', '#controls');
  await shot(p, '10-la-readout', '#readout');
  await shot(p, '11-la-analysis', '#analysis');
  // 光屏放在焦点前与焦点后，光斑大小真的不同
  await scene(p, 'la-cvx'); await p.selectOption('#laScreen', 'near'); await p.waitForTimeout(130);
  await shot(p, '12-la-screen-near', '#board');
  // 记录表与图
  await p.evaluate(() => { state.records = []; state.conclusion = ''; recalc(); });
  for (const k of ['la-cvx', 'la-ccv', 'la-thin', 'la-sun']) {
    await scene(p, k); await p.waitForTimeout(90); await p.click('#recBtn'); await p.waitForTimeout(70);
  }
  await shot(p, '13-la-record-table', '#dataPanel');

  // ---- 5.2 课本演示 ----
  await p.click('[data-exp="projector"]'); await p.waitForTimeout(180);
  await shot(p, '14-pj-mirror-on', '#board');
  const pj = [['pj-off', '15-pj-ceiling'], ['pj-invert', '16-pj-film-inverted'],
    ['pj-near', '17-pj-lens-near'], ['pj-far', '18-pj-lens-far']];
  for (const [k, name] of pj) { await scene(p, k); await p.waitForTimeout(130); await shot(p, name, '#board'); }
  await shot(p, '19-pj-controls', '#controls');
  await p.evaluate(() => { state.records = []; state.conclusion = ''; recalc(); });
  for (const k of ['pj-off', 'pj-on', 'pj-invert', 'pj-near']) {
    await scene(p, k); await p.waitForTimeout(90); await p.click('#recBtn'); await p.waitForTimeout(70);
  }
  await shot(p, '20-pj-record-table', '#dataPanel');

  // 目录第五章、单课、手机端
  const t = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  t.on('pageerror', () => pageErrs++);
  await t.goto(toc); await t.waitForTimeout(200);
  await t.click('[data-chapter="第五章"]'); await t.waitForTimeout(150);
  await shot(t, '21-toc-chapter5');
  await t.close();
  const d = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  d.on('pageerror', () => pageErrs++);
  await d.goto(file + '?exp=projector'); await d.waitForTimeout(200);
  await shot(d, '22-single-lesson');
  await d.close();
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  m.on('pageerror', () => pageErrs++);
  await m.goto(file + '?exp=lensAction'); await m.waitForTimeout(200);
  await shot(m, '23-mobile');
  await m.close();

  await b.close();
  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  lp-' + x.name + '.png ' + x.md5.slice(0, 8)));
  process.exit(uniq === list.length && pageErrs === 0 ? 0 : 1);
})();
