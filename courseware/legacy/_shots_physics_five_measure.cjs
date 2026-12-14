/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十五节截图证据：人教版 2024 八上 1.4／3.1／6.1／6.2／6.3 五套教材验收实验，40 张 f5-*.png
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const md = pathToFileURL(path.join(__PROJECT_DIR__, '物理-质量与密度.html')).href;
const thermal = pathToFileURL(path.join(__PROJECT_DIR__, '物理-物态变化.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const list = [];
let pageErrs = 0;
async function shot(p, name, sel) {
  const f = path.join(SHOTS, 'f5-' + name + '.png');
  if (sel) await (typeof sel === 'string' ? p.locator(sel) : sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
const sel = (p, k, v) => p.selectOption('#controls select[data-key="' + k + '"]', v);
const rng = (p, k, v) => p.locator('#controls input[data-key="' + k + '"]').evaluate((el, x) => {
  el.value = x; el.dispatchEvent(new Event('input', { bubbles: true }));
}, String(v));
const go = async (p, k, url = file) => { await p.goto(url + '?exp=' + k); await p.waitForTimeout(280); };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });

  await p.goto(file); await p.waitForTimeout(260);
  await shot(p, '01-full-lab');

  // ---- 1.4 测量物体运动的速度 ----
  await go(p, 'speed');
  await shot(p, '02-speed-full');
  await shot(p, '03-speed-board', '#board');
  await sel(p, 'metal', 'middle'); await sel(p, 'segment', 'upper'); await p.waitForTimeout(150);
  await shot(p, '04-speed-upper', '#board');
  await sel(p, 'segment', 'lower'); await p.waitForTimeout(150);
  await shot(p, '05-speed-lower', '#board');
  await sel(p, 'error', 'lateStop'); await p.waitForTimeout(150);
  await shot(p, '06-speed-late-stop', '#board');
  await sel(p, 'error', 'none'); await rng(p, 's1', 160); await p.waitForTimeout(150);
  await shot(p, '07-speed-s1', '#board');
  await shot(p, '08-speed-readout', '#readout');
  await p.locator('#inquirySteps .step-guess input').first().check();
  for (const s of ['full', 'upper', 'lower']) { await sel(p, 'segment', s); await p.click('#labRec'); await p.waitForTimeout(100); }
  await shot(p, '09-speed-record', '#dataPanel');

  // ---- 3.1 用温度计测量水的温度 ----
  await go(p, 'temperatureMeasure');
  await shot(p, '10-temp-cold');
  await shot(p, '11-temp-board', '#board');
  await sel(p, 'water', 'warm'); await p.waitForTimeout(140);
  await shot(p, '12-temp-warm', '#board');
  await sel(p, 'water', 'hot'); await p.waitForTimeout(140);
  await shot(p, '13-temp-hot', '#board');
  await sel(p, 'place', 'bottom'); await sel(p, 'view', 'above'); await p.waitForTimeout(140);
  await shot(p, '14-temp-bottom-above', '#board');
  await sel(p, 'place', 'ok'); await sel(p, 'view', 'level'); await sel(p, 'unit', 'without'); await p.waitForTimeout(140);
  await shot(p, '15-temp-no-unit', '#board');
  await shot(p, '16-temp-readout', '#readout');
  await sel(p, 'unit', 'with'); await p.locator('#inquirySteps .step-guess input').first().check();
  for (const w of ['cold', 'warm', 'hot']) { await sel(p, 'water', w); await p.click('#labRec'); await p.waitForTimeout(100); }
  await sel(p, 'wait', 'rush'); await p.click('#labRec'); await p.waitForTimeout(100);
  await shot(p, '17-temp-record', '#dataPanel');

  // ---- 6.1 用天平测量固体和液体的质量 ----
  await go(p, 'balanceMeasure');
  await shot(p, '18-balance-place');
  await shot(p, '19-balance-board', '#board');
  await sel(p, 'step', 'read'); await p.waitForTimeout(140);
  await shot(p, '20-balance-read', '#board');
  await sel(p, 'object', 'beakerWater'); await p.waitForTimeout(140);
  await shot(p, '21-balance-liquid', '#board');
  await sel(p, 'error', 'nutAfter'); await p.waitForTimeout(140);
  await shot(p, '22-balance-bad-op', '#board');
  await shot(p, '23-balance-readout', '#readout');

  // ---- 6.2 探究同种物质的质量与体积的关系 ----
  await go(p, 'massVolume');
  await shot(p, '24-mv-aluminum');
  await shot(p, '25-mv-board', '#board');
  await sel(p, 'material', 'iron'); await rng(p, 'piece', 4); await p.waitForTimeout(150);
  await shot(p, '26-mv-iron', '#board');
  await sel(p, 'material', 'aluminum'); await rng(p, 'piece', 3);
  await p.locator('#inquirySteps .step-guess input').nth(2).check();
  for (const [mat, pieces] of [['aluminum', [1, 2, 3]], ['iron', [1, 2, 3]]]) {
    await sel(p, 'material', mat);
    for (const n of pieces) { await rng(p, 'piece', n); await p.click('#labRec'); await p.waitForTimeout(90); }
  }
  await shot(p, '27-mv-record', '#dataPanel');
  await p.click('#labReport'); await p.waitForTimeout(200);
  await p.fill('#conclusionText', '同种物质每一行的 m/V 都一样，换一种物质斜率就变了，所以斜率说的是这种物质本身的密度。');
  await shot(p, '28-mv-conclusion', p.locator('#reportHost').first());

  // ---- 6.3 测量液体和固体的密度 ----
  await go(p, 'density');
  await shot(p, '29-density-brine');
  await shot(p, '30-density-board', '#board');
  await sel(p, 'sample', 'stone'); await p.waitForTimeout(150);
  await shot(p, '31-density-stone', '#board');
  await sel(p, 'eye', 'above'); await p.waitForTimeout(150);
  await shot(p, '32-density-above', '#board');
  await sel(p, 'eye', 'level'); await sel(p, 'order', 'wetStoneFirst'); await p.waitForTimeout(150);
  await shot(p, '33-density-wrong-order', '#board');
  await p.click('#labRec'); await p.waitForTimeout(160);
  await shot(p, '34-density-record', '#dataPanel');

  // ---- 目录、主题单文件、手机端、旧页 ----
  const d = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  d.on('pageerror', () => pageErrs++);
  await d.goto(toc); await d.waitForTimeout(220);
  await shot(d, '35-toc-overview');
  await d.click('[data-chapter="第六章"]'); await d.waitForTimeout(220);
  await shot(d, '36-toc-chapter6');
  await d.close();
  const m1 = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  m1.on('pageerror', () => pageErrs++);
  await go(m1, 'balanceMeasure', md);
  await shot(m1, '37-single-mass-density', '.top');
  await go(m1, 'temperatureMeasure', thermal);
  await shot(m1, '38-single-thermal', '.top');
  await m1.close();
  const mob = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  mob.on('pageerror', () => pageErrs++);
  await go(mob, 'temperatureMeasure');
  await shot(mob, '39-mobile');
  await mob.close();
  await go(p, 'gravity');
  await shot(p, '40-old-gravity', '#board');

  await b.close();
  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  f5-' + x.name + '.png ' + x.md5.slice(0, 8)));
  process.exit(uniq === list.length && pageErrs === 0 ? 0 : 1);
})();
