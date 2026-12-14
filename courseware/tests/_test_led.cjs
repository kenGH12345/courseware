/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 发光二极管单向导通、反接不亮与功率比较专项
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
let fails = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };
async function selectComp(page, n) {
  await page.evaluate(i => {
    document.querySelectorAll('.comp')[i].dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }));
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  }, n);
  await page.waitForTimeout(60);
}
const flipLed = async page => {
  await page.evaluate(() => {
    const ld = state.comps.find(c => c.type === 'led');
    state.wires.forEach(w => {
      if (w.from.cid === ld.id) w.from.pi = 1 - w.from.pi;
      if (w.to.cid === ld.id) w.to.pi = 1 - w.to.pi;
    });
    recalc();
  });
  await page.waitForTimeout(100);
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('compareP'));
  await page.waitForTimeout(220);

  ok('元件库有发光二极管', await page.locator('.pcell[data-type="led"]').count() === 1);
  ok('功率比较预设 5 个元件', await page.locator('.comp').count() === 5,
    'count=' + await page.locator('.comp').count());
  ok('预设是通路', (await page.locator('#badgeCircuit').innerText()) === '通路');
  ok('预设不是短路', await page.evaluate(() => !lastStatus.short));
  const st0 = await page.locator('#status').innerText();
  ok('状态栏报告 LED 亮且不误报未形成通路', await page.evaluate(() =>
    !lastStatus.text.includes('未形成通路') && lastStatus.text.includes('LED')), st0);

  const data = await page.evaluate(() => {
    const ld = state.comps.find(c => c.type === 'led');
    const lamp = state.comps.find(c => c.type === 'lamp');
    const iL = solution.currents[ld.id] || 0, iP = Math.abs(solution.currents[lamp.id] || 0);
    return {
      iL, iP,
      pL: Math.max(0, iL) * (Number(ld.props.vf) || 2),
      pP: iP * iP * Number(lamp.props.res)
    };
  });
  ok('LED 正向导通有电流', data.iL > 0.001, 'iL=' + data.iL.toFixed(5));
  ok('灯泡同时发光', data.iP > 0.1, 'iP=' + data.iP.toFixed(3));
  ok('LED 功率明显小于灯泡', data.pL < data.pP && data.pP > 0.5,
    `LED=${data.pL.toFixed(3)}W 灯=${data.pP.toFixed(3)}W`);

  await selectComp(page, 4);
  const txt = await page.locator('#inspector').innerText();
  ok('LED 属性显示实际功率', txt.includes('实际功率'));
  ok('LED 属性显示同电路灯泡功率', txt.includes('同电路灯泡功率'));
  ok('LED 画出两个引脚和 K/A 标记', await page.evaluate(() => {
    const g = document.querySelectorAll('.comp')[4];
    return g.querySelectorAll('.pin').length === 2 && g.textContent.includes('A') && g.textContent.includes('K');
  }));
  ok('第 10 关自动完成', await page.evaluate(() => !!state.done.q10));
  ok('任务清单 10 关', await page.locator('.quest').count() === 10);

  // 反接：LED 应不亮，灯泡不受影响
  await flipLed(page);
  const off = await page.evaluate(() => {
    const ld = state.comps.find(c => c.type === 'led');
    const lamp = state.comps.find(c => c.type === 'lamp');
    const g = [...document.querySelectorAll('.comp')].find(x => x.dataset.id === ld.id);
    return {
      iL: solution.currents[ld.id] || 0,
      iP: Math.abs(solution.currents[lamp.id] || 0),
      label: g.textContent
    };
  });
  ok('反接后 LED 截止', Math.abs(off.iL) < 1e-4, 'iL=' + off.iL.toFixed(6));
  ok('反接后画布显示不亮', off.label.includes('不亮'));
  ok('反接不影响灯泡支路', off.iP > 0.1, 'iP=' + off.iP.toFixed(3));
  ok('反接未造成短路', await page.evaluate(() => !lastStatus.short));

  await flipLed(page);
  ok('接回来重新发光', await page.evaluate(() => {
    const ld = state.comps.find(c => c.type === 'led');
    return (solution.currents[ld.id] || 0) > 0.001;
  }));

  // 从元件库拖出一个 LED
  const before = await page.locator('.comp').count();
  const bb = await page.locator('.pcell[data-type="led"]').boundingBox();
  const to = await page.evaluate(() => {
    const r = document.querySelector('#board').getBoundingClientRect();
    return { x: r.left + r.width * 0.35, y: r.top + r.height * 0.75 };
  });
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(120);
  ok('从元件库拖出可新增 LED', await page.locator('.comp').count() === before + 1);

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('compareP'));
  await m.waitForTimeout(180);
  await selectComp(m, 4);
  ok('手机端 LED 也能导通', await m.evaluate(() => {
    const ld = state.comps.find(c => c.type === 'led');
    return (solution.currents[ld.id] || 0) > 0.001;
  }));
  ok('手机端属性面板显示功率比较', (await m.locator('#inspector').innerText()).includes('同电路灯泡功率'));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
