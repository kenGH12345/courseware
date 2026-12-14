/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十三节截图证据：人教版 2024 八上 4.1 / 4.2 / 4.4 三条教材实验
// 全部用真人真点（情景按钮／下拉／滑条）拍出来，不靠注入状态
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
  const f = path.join(SHOTS, 'l3-' + name + '.png');
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
const go = async (p, k) => { await p.goto(file + '?exp=' + k); await p.waitForTimeout(260); };
const scene = async (p, k) => { await p.locator('[data-scene="' + k + '"]').click(); await p.waitForTimeout(160); };
const rng = (p, id, v) => p.locator(id).evaluate((el, x) => {
  el.value = x; el.dispatchEvent(new Event('input', { bubbles: true }));
}, String(v));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });

  await go(p, 'straightLine');
  await shot(p, '01-st-full');
  await shot(p, '02-st-board', '#board');
  for (const k of ['st-laser', 'st-glass', 'st-sugar', 'st-stir']) {
    await scene(p, k); await shot(p, '03-step-' + k.replace('st-', ''), '#board');
  }
  await p.locator('#stStep').selectOption('milk'); await p.waitForTimeout(140);
  await rng(p, '#stAngle', 30); await p.waitForTimeout(150);
  await shot(p, '04-st-angle30', '#board');
  await shot(p, '05-st-controls', '#controls');
  await p.click('#recBtn'); await p.waitForTimeout(160);
  await shot(p, '06-st-record', '#dataPanel');

  await go(p, 'diffuse');
  await shot(p, '07-df-full');
  await shot(p, '08-df-mirror', '#board');
  for (const k of ['df-mirror-side', 'df-paper-around', 'df-glass-around', 'df-blackboard']) {
    await scene(p, k); await shot(p, '09-scene-' + k.replace('df-', ''), '#board');
  }
  await p.locator('#dfSurface').selectOption('paper'); await p.waitForTimeout(140);
  await rng(p, '#dfAngle', 10); await p.waitForTimeout(150);
  await shot(p, '10-df-angle10', '#board');
  await shot(p, '11-df-readout', '#readout');
  await p.click('#recBtn'); await p.waitForTimeout(160);
  await shot(p, '12-df-record', '#dataPanel');

  await go(p, 'coinReappear');
  await shot(p, '13-cr-full');
  await shot(p, '14-cr-empty', '#board');
  await rng(p, '#crWater', 20); await p.waitForTimeout(150);
  await shot(p, '15-cr-water20', '#board');
  await rng(p, '#crWater', 45); await p.waitForTimeout(150);
  await shot(p, '16-cr-water45', '#board');
  await scene(p, 'cr-half'); await shot(p, '17-cr-water50', '#board');
  await scene(p, 'cr-full'); await shot(p, '18-cr-water100', '#board');
  await p.locator('#crVirtual').uncheck(); await p.waitForTimeout(150);
  await shot(p, '19-cr-no-virtual', '#board');
  await p.locator('#crVirtual').check(); await p.waitForTimeout(150);
  await scene(p, 'cr-stand'); await shot(p, '20-cr-standing', '#board');
  await shot(p, '21-cr-controls', '#controls');
  await p.click('#recBtn'); await p.waitForTimeout(160);
  await shot(p, '22-cr-record', '#dataPanel');
  await shot(p, '23-cr-readout', '#readout');

  await p.goto(toc); await p.waitForTimeout(280);
  await shot(p, '24-toc-chapter4');
  await p.setViewportSize({ width: 390, height: 844 });
  await go(p, 'coinReappear');
  await shot(p, '25-mobile', '#board');
  await p.setViewportSize({ width: 1440, height: 1000 });
  await go(p, 'eyeVision'); await shot(p, '26-old-eye', '#board');
  await go(p, 'projector'); await shot(p, '27-old-projector', '#board');

  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  l3-' + x.name + '.png ' + x.md5.slice(0, 8)));
  await b.close();
  if (uniq !== list.length || pageErrs) process.exit(1);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
