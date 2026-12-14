/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 面板导线元件：点击新增、拖拽放置、端点吸附成通路
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
let fails = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };
async function boardXY(page, vx, vy) {
  return page.evaluate(([x, y]) => {
    const r = document.querySelector('#board').getBoundingClientRect();
    return { x: r.left + x / 960 * r.width, y: r.top + y / 600 * r.height };
  }, [vx, vy]);
}
async function dragFromPalette(page, type, vx, vy) {
  const b = await page.locator('.pcell[data-type="'+type+'"]').boundingBox();
  const to = await boardXY(page, vx, vy);
  await page.mouse.move(b.x + b.width/2, b.y + b.height/2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(90);
}
async function dragHandle(page, idx, toVX, toVY) {
  const box = await page.locator('.wire-end').nth(idx).boundingBox();
  const to = await boardXY(page, toVX, toVY);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(100);
}
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.click('#btnClear');

  // 点击面板导线 -> 新增一根两端悬空的线
  await dragFromPalette(page, 'wire', 480, 300);
  await page.waitForTimeout(120);
  ok('点面板导线新增一根线', await page.locator('.wire-hit').count() === 1);
  ok('新增导线两端有手柄', await page.locator('.wire-end').count() === 2);
  ok('空导线不导电', parseFloat(await page.locator('#roI').innerText()) === 0);

  // 拖到画布指定位置新增
  const cellBox = await page.locator('.pcell[data-type="wire"]').boundingBox();
  const dest = await boardXY(page, 300, 450);
  await page.mouse.move(cellBox.x + cellBox.width / 2, cellBox.y + cellBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(dest.x, dest.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(120);
  ok('拖拽面板导线到画布新增第二根', await page.locator('.wire-hit').count() === 2);
  const pos = await page.evaluate(() => {
    const w = state.wires[1];
    return { x: Math.round((w.from.x + w.to.x) / 2), y: Math.round(w.from.y) };
  });
  ok('落点与拖放位置一致', Math.abs(pos.x - 300) < 8 && Math.abs(pos.y - 450) < 8, JSON.stringify(pos));

  // 用面板导线 + 电池 + 灯泡 + 开关搭一个回路，验证端点吸附后能导电
  await page.click('#btnClear');
  await dragFromPalette(page, 'battery', 200, 200);
  await dragFromPalette(page, 'lamp', 700, 200);
  // 电池正极 (viewBox 约 x=电池x+48, y=电池y)；读出实际坐标
  const pins = await page.evaluate(() => {
    const out = [];
    state.comps.forEach(c => TYPES[c.type].pins.forEach((p, i) => {
      out.push({ cid: c.id, pi: i, type: c.type, x: c.x + p.dx, y: c.y + p.dy });
    }));
    return out;
  });
  const bp = pins.find(p => p.type === 'battery' && p.pi === 0); // 正极
  const bn = pins.find(p => p.type === 'battery' && p.pi === 1); // 负极
  const lp = pins.find(p => p.type === 'lamp' && p.pi === 0);
  const ln = pins.find(p => p.type === 'lamp' && p.pi === 1);
  await dragFromPalette(page, 'wire', 480, 320);
  await dragFromPalette(page, 'wire', 480, 420);
  await page.waitForTimeout(100);
  ok('放入两根导线', await page.locator('.wire-hit').count() === 2);
  // 手柄顺序：第1根 from,to；第2根 from,to
  await dragHandle(page, 0, bp.x, bp.y);
  await dragHandle(page, 1, lp.x, lp.y);
  await dragHandle(page, 2, ln.x, ln.y);
  await dragHandle(page, 3, bn.x, bn.y);
  const I = parseFloat(await page.locator('#roI').innerText());
  ok('两根面板导线吸附成闭合回路后导电', I > 0.1, 'I=' + I);

  ok('无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
