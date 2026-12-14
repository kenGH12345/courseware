/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 浏览器验收：桌面 + 手机，验证交互、判分、无报错、无横向溢出
const { chromium, webkit } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const fs = require('fs');

const file = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
// 从元件库拖一个到画布中央（或指定 viewBox 坐标）
const dragFromPalette = async (pg, type, vx = 480, vy = 300) => {
  const b = await pg.locator(`.pcell[data-type="${type}"]`).boundingBox();
  const to = await pg.evaluate(([x, y]) => {
    const r = document.querySelector('#board').getBoundingClientRect();
    return { x: r.left + x / 960 * r.width, y: r.top + y / 600 * r.height };
  }, [vx, vy]);
  const from = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  // isMobile 下 mouse 事件不触发 pointer，必须用 CDP 触摸事件
  if (pg.isMobile?.()) {
    const cdp = await pg.context().newCDPSession(pg);
    const touch = (kind, x, y) => cdp.send('Input.dispatchTouchEvent', {
      type: kind, touchPoints: kind === 'touchEnd' ? [] : [{ x, y }]
    });
    await touch('touchStart', from.x, from.y);
    for (let i = 1; i <= 6; i++) {
      await touch('touchMove', from.x + (to.x - from.x) * i / 6, from.y + (to.y - from.y) * i / 6);
    }
    await touch('touchEnd', to.x, to.y);
  } else {
    await pg.mouse.move(from.x, from.y);
    await pg.mouse.down();
    await pg.mouse.move(to.x, to.y, { steps: 6 });
    await pg.mouse.up();
  }
  await pg.waitForTimeout(80);
};
const selectComp = async (pg, i) => {
  await pg.evaluate(n => {
    const g = document.querySelectorAll('.comp')[n];
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, clientY: 200 }));
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  }, i);
  await pg.waitForTimeout(120);
};
const shots = path.resolve('shots');
fs.mkdirSync(shots, { recursive: true });
let fails = 0;
function ok(name, cond, extra = '') {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' | ' + extra : ''));
  if (!cond) fails++;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(file);
  await page.waitForTimeout(300);

  ok('元件库 8 种 + 导线', await page.locator('.pcell').count() === 9);
  ok('初始无元件', await page.locator('.comp').count() === 0);

  // 串联预设
  await page.click('[data-preset="series"]');
  await page.waitForTimeout(200);
  ok('串联预设载入 4 个元件', await page.locator('.comp').count() === 4, 'count=' + await page.locator('.comp').count());
  ok('串联预设 4 根导线', await page.locator('.wire-hit').count() === 4);
  let badge = await page.locator('#badgeCircuit').innerText();
  ok('串联状态为通路', badge === '通路', badge);
  ok('串联识别正确', (await page.locator('#badgeType').innerText()).includes('串联'));
  let litText = await page.locator('.comp').nth(2).textContent();
  ok('串联灯泡发光', litText.includes('亮'), litText.replace(/\n/g, ' '));
  await page.screenshot({ path: path.join(shots, 'desktop-series.png'), fullPage: false });

  // 点开关断开
  await selectComp(page, 1);
  ok('选中开关出现状态按钮', await page.locator('#ps').count() === 1);
  await page.click('#ps');
  await page.waitForTimeout(200);
  status = await page.locator('#status').innerText();
  ok('开关断开后提示闭合开关', status.includes('闭合'), status.slice(0, 60));
  await selectComp(page, 1);
  await page.click('#ps');
  await page.waitForTimeout(150);

  // 并联预设 + 断开法
  await page.click('[data-preset="parallel"]');
  await page.waitForTimeout(200);
  ok('并联识别正确', (await page.locator('#badgeType').innerText()).includes('并联'));
  await selectComp(page, 2);
  await page.keyboard.press('Delete');
  await page.waitForTimeout(200);
  status = await page.locator('#status').innerText();
  const stillLit = await page.locator('.comp').nth(2).textContent();
  ok('断开法：取下一只另一只仍亮', status.includes('1 只灯泡发光'), status.slice(0, 70));

  // 短路示例
  await page.click('[data-preset="short"]');
  await page.waitForTimeout(200);
  ok('短路报警', (await page.locator('#badgeCircuit').innerText()) === '短路');
  ok('短路状态文案', (await page.locator('#status').innerText()).includes('短路'));
  // 拆掉绕过灯泡的导线（第 4 根），验证短路修复任务
  await page.evaluate(() => {
    const w = document.querySelectorAll('.wire-hit')[3];
    w.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
  });
  await page.waitForTimeout(200);
  ok('修复短路后恢复通路', (await page.locator('#badgeCircuit').innerText()) === '通路');
  await page.screenshot({ path: path.join(shots, 'desktop-short.png'), fullPage: false });

  // 闯关页
  await page.evaluate(() => switchView('quest'));
  await page.waitForTimeout(150);
  ok('任务清单 10 关', await page.locator('.quest').count() === 10);
  const done = await page.locator('.quest.done').count();
  ok('至少 4 关已完成', done >= 4, 'done=' + done);

  // 讲解页
  await page.evaluate(() => switchView('learn'));
  await page.waitForTimeout(150);
  ok('讲解页两张示意图', await page.locator('.mini').count() === 2);

  ok('桌面无脚本错误', errors.length === 0, errors.slice(0, 3).join(' / '));

  // 手机端
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const merr = [];
  m.on('pageerror', e => merr.push(String(e)));
  await m.goto(file);
  await m.waitForTimeout(300);
  await m.click('[data-preset="parallel"]');
  await m.waitForTimeout(200);
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok('手机端无横向溢出', overflow <= 1, 'overflow=' + overflow);
  ok('手机端元件可见', await m.locator('.comp').count() === 4, 'count=' + await m.locator('.comp').count());
  // 触屏拖出放置 + 连线：清空后放电池和灯泡，用两个接线柱连线
  await m.click('#btnClear');
  await m.evaluate(() => window.scrollTo(0, 0));
  await m.waitForTimeout(100);
  await dragFromPalette(m, 'battery', 300, 120);
  await dragFromPalette(m, 'lamp', 620, 120);
  ok('触屏点选添加元件', await m.locator('.comp').count() === 2);
  await m.evaluate(() => { state.sel = state.comps[0].id; recalc(); });
  ok('选中元件显示接线柱命中区', await m.locator('.pin-hit').count() === 2, 'hits=' + await m.locator('.pin-hit').count());
  const hitR = await m.evaluate(() => document.querySelector('.pin-hit')?.getAttribute('r'));
  ok('手机接线柱命中区放大', hitR === '28', 'r=' + hitR);
  await m.evaluate(() => document.querySelectorAll('.pin-hit')[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await m.evaluate(() => document.querySelectorAll('.pin-hit')[1].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  ok('触屏点接线柱连线成功', await m.locator('.wire-hit').count() === 1, 'wires=' + await m.locator('.wire-hit').count());
  await m.screenshot({ path: path.join(shots, 'mobile-parallel.png'), fullPage: true });
  ok('手机端无脚本错误', merr.length === 0, merr.slice(0, 3).join(' / '));

  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
