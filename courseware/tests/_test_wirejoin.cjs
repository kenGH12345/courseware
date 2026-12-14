/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 导线接导线专项验收：端点可吸附到另一根线上、接通、连线模式点导线、删除目标线后退回自由点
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
async function dragMouse(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}
async function dragHandle(page, index, vx, vy) {
  const b = await page.locator('.wire-end').nth(index).boundingBox();
  await dragMouse(page, { x: b.x + b.width / 2, y: b.y + b.height / 2 }, await boardXY(page, vx, vy));
}
const I = page => page.locator('#roI').innerText().then(t => parseFloat(t));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.click('[data-preset="series"]');
  await page.waitForTimeout(200);
  const I0 = await I(page);

  // 拆掉电池正极到开关那根线 -> 断路
  const ids = await page.evaluate(() => ({ bat: state.comps[0].id, target: state.wires[1].id }));
  await page.evaluate(() => {
    document.querySelectorAll('.wire-hit')[0].dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }));
  });
  await page.keyboard.press('Delete');
  await page.waitForTimeout(100);
  ok('拆线后断路', await I(page) === 0, 'I=' + await I(page));

  // 从面板拖一根新导线，落在电池正极附近
  const pb = await page.locator('.pcell[data-type="wire"]').boundingBox();
  await dragMouse(page, { x: pb.x + pb.width / 2, y: pb.y + pb.height / 2 }, await boardXY(page, 198, 160));
  const n = await page.locator('.wire-end').count();
  ok('面板导线已放入', n === 8, 'handles=' + n);

  // 一头吸到电池正极接线柱
  await dragHandle(page, n - 2, 198, 160);
  const fromOk = await page.evaluate(bat => {
    const w = state.wires[state.wires.length - 1];
    return w.from.cid === bat;
  }, ids.bat);
  ok('新导线一头接到电池正极', fromOk);

  // 另一头吸到「开关→第一只灯泡」那根导线的中间，而不是任何接线柱
  await dragHandle(page, n - 1, 440, 160);
  const join = await page.evaluate(() => {
    const w = state.wires[state.wires.length - 1];
    return { wid: w.to.wid, t: w.to.t, cid: w.to.cid, pos: endpointPos(w.to) };
  });
  ok('另一头吸附到导线而非接线柱', join.wid === ids.target && join.cid === undefined && join.t > 0.3 && join.t < 0.7,
    JSON.stringify(join));
  ok('挂点坐标准确落在目标导线上', Math.abs(join.pos.x - 440) < 2 && Math.abs(join.pos.y - 160) < 2,
    JSON.stringify(join.pos));
  const I2 = await I(page);
  ok('导线接导线后重新通电', I2 > 0.05, `${await I(page) === 0 ? 0 : 0} -> ${I2}（原 ${I0}）`);
  const lamp = await page.locator('.comp').nth(2).textContent();
  ok('灯泡重新发光', lamp.includes('亮'), lamp.trim().slice(-12));

  // 删掉被挂的那根导线：挂点退回自由点，不再悬空指向不存在的线
  await page.evaluate(tid => {
    const i = state.wires.findIndex(w => w.id === tid);
    document.querySelectorAll('.wire-hit')[i].dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }));
  }, ids.target);
  await page.keyboard.press('Delete');
  await page.waitForTimeout(120);
  const freed = await page.evaluate(() => {
    const w = state.wires[state.wires.length - 1];
    return { wid: w.to.wid, x: w.to.x, y: w.to.y };
  });
  ok('删除目标线后挂点退回自由点', freed.wid === undefined && typeof freed.x === 'number', JSON.stringify(freed));
  ok('退回自由点后不再导电', await I(page) === 0, 'I=' + await I(page));

  // 连线模式下直接点导线，也能把它当作连接点
  const p2 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const e2 = [];
  p2.on('pageerror', e => e2.push(String(e)));
  await p2.goto(file);
  await p2.click('[data-preset="series"]');
  await p2.waitForTimeout(200);
  await p2.evaluate(() => { state.wireMode = true; recalc(); });
  const a = await boardXY(p2, 240, 160), b = await boardXY(p2, 440, 160);
  await p2.mouse.click(a.x, a.y);
  const startWid = await p2.evaluate(() => state.wireStart?.wid);
  ok('连线模式点导线可作为起点', !!startWid, 'start=' + startWid);
  await p2.mouse.click(b.x, b.y);
  await p2.waitForTimeout(120);
  const made = await p2.evaluate(() => {
    const w = state.wires[state.wires.length - 1];
    return { n: state.wires.length, from: w.from.wid, to: w.to.wid };
  });
  ok('点击两根导线新增一条相连导线', made.n === 5 && !!made.from && !!made.to, JSON.stringify(made));

  // 手机端：同样的电气模型可用
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.click('[data-preset="series"]');
  await m.waitForTimeout(180);
  await m.evaluate(() => {
    state.wires[1].from = { wid: state.wires[0].id, t: 0.5 };
    recalc();
  });
  await m.waitForTimeout(100);
  ok('手机端导线挂导线也导电', await I(m) > 0.05, 'I=' + await I(m));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('连线模式页无脚本错误', e2.length === 0, e2.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
