/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 导线挂点拆开 / 防止互相挂死 / 拖动稳定性 专项验收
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
async function dragHandle(page, idx, vx, vy) {
  const b = await page.locator('.wire-end').nth(idx).boundingBox();
  const from = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  const to = await boardXY(page, vx, vy);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}
async function selectWire(page, idx) {
  await page.evaluate(i => {
    document.querySelectorAll('.wire-hit')[i].dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }));
  }, idx);
  await page.waitForTimeout(60);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.click('[data-preset="series"]');
  await page.waitForTimeout(200);

  // 构造单向挂接：第 2 根线的起点挂到第 1 根线中点
  const ids = await page.evaluate(() => {
    const a = state.wires[0], b = state.wires[1];
    b.from = { wid: a.id, t: 0.5 };
    recalc();
    return { a: a.id, b: b.id };
  });
  ok('构造挂点成功', await page.evaluate(a => state.wires[1].from.wid === a, ids.a));

  // 拖动这个挂着的端点：应该能拔下来，放到空处成为自由点
  await dragHandle(page, 2, 300, 520);
  const freed = await page.evaluate(() => state.wires[1].from);
  ok('挂着的端点能拖下来拆开', freed.wid === undefined && typeof freed.x === 'number', JSON.stringify(freed));

  // 只是点一下不能误拆
  await page.evaluate(a => { state.wires[1].from = { wid: a, t: 0.5 }; recalc(); }, ids.a);
  const hb = await page.locator('.wire-end').nth(2).boundingBox();
  await page.mouse.click(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await page.waitForTimeout(120);
  ok('单击手柄不误拆挂点', await page.evaluate(a => state.wires[1].from.wid === a, ids.a));

  // 属性面板的显式断开按钮
  await selectWire(page, 1);
  ok('挂点导线出现断开按钮', await page.locator('#unhookBtn').count() === 1);
  await page.click('#unhookBtn');
  await page.waitForTimeout(120);
  ok('点断开按钮后挂点原地变自由点', await page.evaluate(() => {
    const ep = state.wires[1].from;
    return ep.wid === undefined && Math.abs(ep.x - 242) < 3 && Math.abs(ep.y - 160) < 3;
  }));

  // 禁止互相挂：nearestAttach 不能吸附到「依赖当前线」的线上
  const guard = await page.evaluate(() => {
    const a = state.wires[0], b = state.wires[1];
    b.from = { wid: a.id, t: 0.5 }; // b 挂在 a 上
    recalc();
    const hit = nearestAttach(300, 160, 26, a.id, a.id);
    return { depends: wireDependsOn(b.id, a.id), hit };
  });
  ok('识别出依赖当前线的导线', guard.depends === true);
  ok('拖动时不吸附到挂在自己身上的线', !(guard.hit && guard.hit.wid === ids.b), JSON.stringify(guard.hit));

  // 连线模式也不允许接成环
  const before = await page.evaluate(() => state.wires.length);
  await page.evaluate(() => { state.wireMode = true; recalc(); });
  const aXY = await boardXY(page, 240, 160), bXY = await boardXY(page, 430, 160);
  await page.mouse.click(bXY.x, bXY.y);
  await page.mouse.click(aXY.x, aXY.y);
  await page.waitForTimeout(120);
  ok('连线模式拒绝形成死结', await page.evaluate(() => state.wires.length) === before,
    'wires=' + await page.evaluate(() => state.wires.length));

  // 拖动挂着的端点，位置连续变化（不抖、不跳飞）
  await page.evaluate(() => { state.wireMode = false; state.wireStart = null; recalc(); });
  const hb2 = await page.locator('.wire-end').nth(2).boundingBox();
  const p0 = await boardXY(page, 242, 160), p1 = await boardXY(page, 300, 260);
  await page.mouse.move(hb2.x + hb2.width / 2, hb2.y + hb2.height / 2);
  await page.mouse.down();
  const samples = [];
  for (let i = 1; i <= 6; i++) {
    await page.mouse.move(p0.x + (p1.x - p0.x) * i / 6, p0.y + (p1.y - p0.y) * i / 6);
    await page.waitForTimeout(25);
    samples.push(await page.evaluate(() => endpointPos(state.wires[1].from)));
  }
  await page.mouse.up();
  let maxJump = 0;
  for (let i = 1; i < samples.length; i++) {
    maxJump = Math.max(maxJump, Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y));
  }
  ok('拖动过程位置连续不跳飞', maxJump < 60, 'maxJump=' + maxJump.toFixed(1));

  // 手机端也能拆
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.click('[data-preset="series"]');
  await m.waitForTimeout(180);
  await m.evaluate(() => {
    const a = state.wires[0], b = state.wires[1];
    b.from = { wid: a.id, t: 0.5 };
    recalc();
  });
  await selectWire(m, 1);
  await m.click('#unhookBtn');
  await m.waitForTimeout(100);
  ok('手机端可断开挂点', await m.evaluate(() => state.wires[1].from.wid === undefined));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
