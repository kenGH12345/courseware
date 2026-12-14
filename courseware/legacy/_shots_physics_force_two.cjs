/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十七节截图证据：八下 7.1 两条教材演示，16 张 f87-*.png
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const force = pathToFileURL(path.join(__PROJECT_DIR__, '力学-力与测量.html')).href;
const list = [];
let pageErrs = 0;
async function shot(p, name, sel) {
  const f = path.join(SHOTS, 'f87-' + name + '.png');
  if (sel) await (typeof sel === 'string' ? p.locator(sel) : sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
const go = async (p, k) => { await p.goto(file + '?exp=' + k); await p.waitForTimeout(320); };
const sel = async (p, k, v) => { await p.selectOption('#controls select[data-key="' + k + '"]', v); await p.waitForTimeout(160); };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });

  /* 图 7.1-4：静止帧、动效中间帧、教材三景、无磁体对照、记录表、报告 */
  await go(p, 'magnetBall');
  await shot(p, '01-magnet-still', '#board');
  await p.click('#motionBtn'); await p.waitForTimeout(900);
  await shot(p, '02-magnet-motion', '#board');
  await go(p, 'magnetBall'); await sel(p, 'scene', 'rest');
  await shot(p, '03-magnet-rest', '#board');
  await sel(p, 'scene', 'side');
  await shot(p, '04-magnet-side', '#board');
  await sel(p, 'magnet', 'none');
  await shot(p, '05-magnet-none', '#board');
  await go(p, 'magnetBall');
  await p.locator('#inquirySteps .step-guess input').nth(1).check(); await p.waitForTimeout(120);
  for (const s of ['rest', 'front', 'side']) { await sel(p, 'scene', s); await p.click('#labRec'); await p.waitForTimeout(90); }
  await sel(p, 'magnet', 'none'); await p.click('#labRec'); await p.waitForTimeout(140);
  await shot(p, '06-magnet-records', '#dataPanel');
  await p.click('#labReport'); await p.waitForTimeout(200);
  await shot(p, '07-magnet-report', p.locator('#reportHost').first());

  /* 转换法：静止帧、动效中间帧、轻压、更细管、没塞严、记录表 */
  await go(p, 'bottleDeform');
  await shot(p, '08-bottle-still', '#board');
  await p.click('#motionBtn'); await p.waitForTimeout(900);
  await shot(p, '09-bottle-motion', '#board');
  await go(p, 'bottleDeform'); await sel(p, 'press', 'light');
  await shot(p, '10-bottle-light', '#board');
  await sel(p, 'press', 'hard'); await sel(p, 'tube', 'thinner');
  await shot(p, '11-bottle-thinner', '#board');
  await sel(p, 'seal', 'loose');
  await shot(p, '12-bottle-loose', '#board');
  await go(p, 'bottleDeform');
  await p.locator('#inquirySteps .step-guess input').nth(0).check(); await p.waitForTimeout(120);
  await p.click('#labRec'); await p.waitForTimeout(100);
  await sel(p, 'press', 'light'); await sel(p, 'tube', 'thinner'); await p.click('#labRec'); await p.waitForTimeout(100);
  await sel(p, 'seal', 'loose'); await p.click('#labRec'); await p.waitForTimeout(140);
  await shot(p, '13-bottle-records', '#dataPanel');

  /* 课本目录 7.1、主题单文件、手机端 */
  await p.goto(toc); await p.waitForTimeout(300);
  await p.click('#bookTabs [data-b="8b"]'); await p.waitForTimeout(200);
  await p.click('[data-chapter="第七章"]'); await p.waitForTimeout(240);
  await shot(p, '14-toc-71', '#stage');
  await p.goto(force); await p.waitForTimeout(320);
  await shot(p, '15-single-force', '#board');
  await p.setViewportSize({ width: 390, height: 844 });
  await go(p, 'bottleDeform'); await p.click('#motionBtn'); await p.waitForTimeout(600);
  await shot(p, '16-mobile-motion', '#board');

  await b.close();
  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  f87-' + x.name + '.png ' + x.md5.slice(0, 8)));
  if (uniq !== list.length || pageErrs) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
