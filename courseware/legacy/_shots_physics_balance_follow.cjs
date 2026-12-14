/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十八节截图证据：6.1 天平物品跟随托盘 + 六步真的动，16 张 b88-*.png
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const single = pathToFileURL(path.join(__PROJECT_DIR__, '物理-质量与密度.html')).href;
const list = [];
let pageErrs = 0;
async function shot(p, name, sel) {
  const f = path.join(SHOTS, 'b88-' + name + '.png');
  if (sel) await (typeof sel === 'string' ? p.locator(sel) : sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
const go = async (p, k) => { await p.goto(file + '?exp=' + k); await p.waitForTimeout(320); };
const sel = async (p, k, v) => { await p.selectOption('#controls select[data-key="' + k + '"]', v); await p.waitForTimeout(170); };
const w = async (p, v) => {
  await p.locator('#controls input[data-key="weights"]').evaluate((n, x) => {
    n.value = x; n.dispatchEvent(new Event('input', { bubbles: true }));
  }, String(v));
  await p.waitForTimeout(170);
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });

  /* 六个教材步骤的静态画面 */
  await go(p, 'balanceMeasure');
  await shot(p, '01-place', '#board');
  await sel(p, 'step', 'zero');
  await shot(p, '02-zero-tweezers', '#board');
  await sel(p, 'step', 'adjust');
  await shot(p, '03-adjust-nuts', '#board');
  await sel(p, 'step', 'weigh');
  await shot(p, '04-weigh-flat', '#board');
  await w(p, 17.3);
  await shot(p, '05-weigh-tilt-follow', '#board');

  /* 四称动效中间帧：横梁摆动时物品跟着托盘 */
  await p.click('#motionBtn'); await p.waitForTimeout(700);
  await shot(p, '06-weigh-motion', '#board');
  await go(p, 'balanceMeasure'); await w(p, 17.3);
  await sel(p, 'step', 'read');
  await shot(p, '07-read-rider', '#board');
  await sel(p, 'step', 'tidy');
  await shot(p, '08-tidy-box', '#board');

  /* 三调、二拨的过程帧 */
  await go(p, 'balanceMeasure'); await sel(p, 'step', 'adjust');
  await p.click('#motionBtn'); await p.waitForTimeout(650);
  await shot(p, '09-adjust-motion', '#board');
  await go(p, 'balanceMeasure'); await sel(p, 'step', 'zero');
  await p.click('#motionBtn'); await p.waitForTimeout(620);
  await shot(p, '10-zero-motion', '#board');

  /* 控件、记录表、报告、目录、单文件、手机端 */
  await go(p, 'balanceMeasure'); await sel(p, 'step', 'read');
  await shot(p, '11-controls-read', '#controls');
  await p.locator('#inquirySteps .step-guess input').nth(0).check(); await p.waitForTimeout(120);
  await p.click('#labRec'); await p.waitForTimeout(120);
  await sel(p, 'object', 'pencil'); await w(p, 4.4);
  await p.click('#labRec'); await p.waitForTimeout(140);
  await shot(p, '12-records', '#dataPanel');
  await p.click('#labReport'); await p.waitForTimeout(220);
  await shot(p, '13-report', p.locator('#reportHost').first());
  await p.goto(toc); await p.waitForTimeout(300);
  await p.click('#bookTabs [data-b="8a"]'); await p.waitForTimeout(200);
  await p.click('[data-chapter="第六章"]'); await p.waitForTimeout(240);
  await shot(p, '14-toc-ch6', '#stage');
  await p.goto(single + '?exp=balanceMeasure'); await p.waitForTimeout(320);
  await sel(p, 'object', 'beakerWater'); await sel(p, 'step', 'read'); await w(p, 17.3);
  await shot(p, '15-single-massdensity', '#board');
  await p.setViewportSize({ width: 390, height: 844 });
  await go(p, 'balanceMeasure'); await sel(p, 'step', 'weigh'); await w(p, 60);
  await shot(p, '16-mobile-tilt', '#board');
  await p.setViewportSize({ width: 1440, height: 1000 });

  /* ken哥 这一轮反馈：主题单文件默认落在一放，拖砝码天平不动；联动后四张证据 */
  await p.goto(single); await p.waitForTimeout(320);
  await shot(p, '17-single-default-place', null);
  await w(p, 60);
  await shot(p, '18-single-default-drag-weights', '#board');
  await p.goto(single); await p.waitForTimeout(320);
  await p.locator('#controls input[data-key="rider"]').evaluate((n, x) => {
    n.value = x; n.dispatchEvent(new Event('input', { bubbles: true }));
  }, '4.2');
  await p.waitForTimeout(180);
  await shot(p, '19-single-default-drag-rider', '#board');
  await go(p, 'balanceMeasure'); await sel(p, 'step', 'tidy'); await w(p, 60);
  await shot(p, '20-tidy-drag-weights', '#board');

  /* 第九十节：砝码与游码共同凑平衡，四称／五读各显示自己的教材动作 */
  const rr = async (p, v) => {
    await p.locator('#controls input[data-key="rider"]').evaluate((n, x) => {
      n.value = x; n.dispatchEvent(new Event('input', { bubbles: true }));
    }, String(v));
    await p.waitForTimeout(180);
  };
  await go(p, 'balanceMeasure'); await w(p, 17.3);
  await shot(p, '21-weigh-rider-linked', '#board');
  await go(p, 'balanceMeasure'); await sel(p, 'step', 'read');
  await shot(p, '22-read-tool-card', '#board');
  for (const [k, wv, rv] of [['23-combo-12-04', 12, 0.4], ['24-combo-74-5', 7.4, 5]]) {
    await go(p, 'balanceMeasure'); await w(p, wv); await rr(p, rv);
    await shot(p, k, '#board');
  }

  await b.close();
  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  b88-' + x.name + '.png ' + x.md5.slice(0, 8)));
  if (uniq !== list.length || pageErrs) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
