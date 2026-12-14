/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十八节截图证据：真人从目录进第二十章，不该停在「今天做哪一课？」选课首页
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
const list = []; let pageErrs = 0;
async function shot(p, name) {
  const f = path.join(SHOTS, 'e98-' + name + '.png');
  await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await ctx.newPage();
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });

  await p.goto(url('力学实验台.html') + '?exp=solenoidField'); await p.waitForTimeout(420);
  await shot(p, '01-deep-solenoid-lab');
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(320);
  await shot(p, '02-no-param-still-home');
  if (await p.evaluate(() => document.body.classList.contains('full-exp'))) {
    await p.click('#fullBack'); await p.waitForTimeout(200);
  }
  await p.goto(url('初中物理实验室.html')); await p.waitForTimeout(280);
  if (await p.evaluate(() => document.body.classList.contains('full-exp'))) {
    await p.click('#fullBack'); await p.waitForTimeout(200);
  }
  await p.click('#bookTabs button[data-b="9"]'); await p.waitForTimeout(160);
  await p.click('[data-chapter="第二十章"]'); await p.waitForTimeout(180);
  await shot(p, '03-toc-ch20');
  await p.click('[data-sec-open="9|第二十章|20.2"] .sec-head'); await p.waitForTimeout(650);
  await shot(p, '04-toc-20.2-full-lab');

  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  if (uniq !== list.length) console.log('重复', list.filter((x, i) => list.findIndex(y => y.md5 === x.md5) !== i).map(x => x.name));
  await b.close();
})();
