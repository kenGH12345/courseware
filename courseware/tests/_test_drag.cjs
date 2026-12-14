/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 端点拖动 / 吸附 / 断开 + 开关点选 的浏览器验收
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
let fails = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };

// 把 viewBox 坐标换算成屏幕坐标
async function boardXY(page, vx, vy) {
  return page.evaluate(([x, y]) => {
    const r = document.querySelector('#board').getBoundingClientRect();
    return { x: r.left + x / 960 * r.width, y: r.top + y / 600 * r.height };
  }, [vx, vy]);
}
async function dragHandle(page, idx, toVX, toVY) {
  const h = page.locator('.wire-end').nth(idx);
  const box = await h.boundingBox();
  const to = await boardXY(page, toVX, toVY);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.click('[data-preset="series"]');
  await page.waitForTimeout(200);

  // 手柄数量 = 导线数 × 2
  ok('每根导线两端各有手柄', await page.locator('.wire-end').count() === 8,
    'handles=' + await page.locator('.wire-end').count());

  // 开关点选：点开关中心的透明命中区，应能选中并出现开关按钮
  const swBox = await page.locator('.comp').nth(1).boundingBox();
  await page.mouse.click(swBox.x + swBox.width / 2, swBox.y + swBox.height / 2);
  await page.waitForTimeout(120);
  ok('点开关主体可选中', await page.locator('#ps').count() === 1);

  // 找一根导线，把它的一个端点拖到空处 -> 断开
  // 串联预设第 4 根线：l2 左端 -> 电池负极，手柄 index 7 是终点(电池负极)
  const beforeI = await page.locator('#roI').innerText();
  await dragHandle(page, 7, 300, 520); // 空处
  const afterI = await page.locator('#roI').innerText();
  ok('端点拖到空处后电路断开', parseFloat(afterI) === 0, beforeI + ' -> ' + afterI);
  ok('断开后导线仍在', await page.locator('.wire-hit').count() === 4);

  // 把这个悬空端点拖回电池负极 (viewBox 约 102,160) -> 吸附恢复
  await dragHandle(page, 7, 102, 160);
  const restoredI = await page.locator('#roI').innerText();
  ok('端点吸附回接线柱后恢复导电', parseFloat(restoredI) > 0.1, 'I=' + restoredI);

  // 吸附后端点应重新带 cid（不再是自由点）
  const attached = await page.evaluate(() => {
    const w = state.wires.find(x => x.id === state.wires[3].id);
    return w.to.cid !== undefined;
  });
  ok('吸附后端点写回接线柱编号', attached);

  ok('无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
