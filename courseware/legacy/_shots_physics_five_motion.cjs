/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十六节截图证据：五课教材过程动效，10 张 m5-*.png（每课静止帧 + 运动中间帧）
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const list = [];
let pageErrs = 0;
async function shot(p, name, sel) {
  const f = path.join(SHOTS, 'm5-' + name + '.png');
  if (sel) await (typeof sel === 'string' ? p.locator(sel) : sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });
  const cases = [
    ['speed', 'speed'], ['temperatureMeasure', 'temperature'],
    ['balanceMeasure', 'balance'], ['massVolume', 'mass-volume'], ['density', 'density']
  ];
  let i = 1;
  for (const [exp, name] of cases) {
    await p.goto(file + '?exp=' + exp); await p.waitForTimeout(300);
    await shot(p, String(i++).padStart(2, '0') + '-' + name + '-still', '#board');
    await p.click('#motionBtn');
    await p.waitForTimeout(exp === 'speed' ? 2100 : 1300);
    await shot(p, String(i++).padStart(2, '0') + '-' + name + '-motion', '#board');
  }
  await b.close();
  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  m5-' + x.name + '.png ' + x.md5.slice(0, 8)));
  if (uniq !== list.length || pageErrs) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
