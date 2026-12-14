/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 导线「拉直」专项验收：拐点导线出现按钮、点击变直线、电气不变、手机可用
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
let fails = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };

// 选中第 n 根导线的命中层
async function selectWire(page, n) {
  await page.evaluate(i => {
    document.querySelectorAll('.wire-hit')[i].dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }));
  }, n);
  await page.waitForTimeout(60);
}
const bentIndex = page => page.evaluate(() => state.wires.findIndex(w => w.via && w.via.length));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.click('[data-preset="parallel"]');
  await page.waitForTimeout(200);
  const idx = await bentIndex(page);
  ok('并联预设里存在带拐点的导线', idx >= 0, 'index=' + idx);
  const I0 = parseFloat(await page.locator('#roI').innerText());

  await selectWire(page, idx);
  ok('选中折线导线出现拉直按钮', await page.locator('#straightBtn').count() === 1);
  await page.click('#straightBtn');
  await page.waitForTimeout(120);

  const via = await page.evaluate(i => state.wires[i].via, idx);
  ok('点击后拐点被清除', via === null, 'via=' + JSON.stringify(via));
  const tag = await page.evaluate(i => document.querySelectorAll('.wire-hit')[i].tagName, idx);
  ok('导线从折线变成直线', tag === 'line', 'tag=' + tag);
  ok('拉直后按钮消失', await page.locator('#straightBtn').count() === 0);
  const I1 = parseFloat(await page.locator('#roI').innerText());
  ok('拉直后电流不变', Math.abs(I1 - I0) < 0.01, `${I0} -> ${I1}`);

  // 本来就是直线的导线不该出现拉直按钮
  await selectWire(page, 0);
  ok('直线导线不显示拉直按钮', await page.locator('#straightBtn').count() === 0);

  // 手机端同样可用
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.click('[data-preset="parallel"]');
  await m.waitForTimeout(200);
  const midx = await bentIndex(m);
  await selectWire(m, midx);
  await m.click('#straightBtn');
  await m.waitForTimeout(120);
  ok('手机端拉直可用', await m.evaluate(i => state.wires[i].via === null, midx));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
