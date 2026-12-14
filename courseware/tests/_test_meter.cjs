/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 电表三接线柱、机械调零与反接提示专项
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
async function setSlider(page, sel, v) {
  await page.evaluate(([s, val]) => {
    const el = document.querySelector(s);
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [sel, v]);
  await page.waitForTimeout(70);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('measureI'));
  await page.waitForTimeout(200);

  // 元件顺序：电池、开关、电流表、灯1、灯2
  await selectComp(page, 2);
  ok('电流表画出三个接线柱', await page.evaluate(() =>
    document.querySelectorAll('.comp')[2].querySelectorAll('.pin').length) === 3);
  ok('属性面板出现接线柱选择', await page.locator('#pterm').count() === 1);
  ok('默认接 0.6 A 小量程柱', await page.evaluate(() =>
    state.comps.find(c => c.type === 'ammeter').props.terminal === 1));

  const before = await page.evaluate(() => Math.abs(meterRaw(state.comps.find(c => c.type === 'ammeter'))));
  await page.selectOption('#pterm', '2');
  await page.waitForTimeout(80);
  const after = await page.evaluate(() => {
    const a = state.comps.find(c => c.type === 'ammeter');
    return { terminal: a.props.terminal, range: meterRange(a), raw: Math.abs(meterRaw(a)) };
  });
  ok('切到 3 A 大量程柱', after.terminal === 2 && after.range === 3, JSON.stringify(after));
  ok('大量程柱内阻更小、干路电流略增', after.raw > before, `${before.toFixed(4)} -> ${after.raw.toFixed(4)}`);

  // 回到小量程，测机械调零
  await page.selectOption('#pterm', '1');
  await page.waitForTimeout(80);
  const raw0 = await page.evaluate(() => meterRaw(state.comps.find(c => c.type === 'ammeter')));
  await setSlider(page, '#pzero', 3);
  const zeroed = await page.evaluate(() => {
    const a = state.comps.find(c => c.type === 'ammeter');
    return { z: a.props.zero, v: meterValue(a), raw: meterRaw(a) };
  });
  ok('调零写入元件参数', Math.abs(zeroed.z - 0.03) < 1e-9, 'zero=' + zeroed.z);
  ok('调零只改表盘读数不改电路电流', Math.abs(zeroed.v - zeroed.raw - 0.018) < 1e-9
    && Math.abs(zeroed.raw - raw0) < 1e-9, JSON.stringify(zeroed));
  await page.click('#pzeroReset');
  await page.waitForTimeout(70);
  ok('指针归零按钮可用', await page.evaluate(() =>
    state.comps.find(c => c.type === 'ammeter').props.zero === 0));

  // 把电流表两根线对调，应报反接
  await page.evaluate(() => {
    const am = state.comps.find(c => c.type === 'ammeter');
    state.wires.forEach(w => {
      if (w.from.cid === am.id && w.from.pi < 2) w.from.pi = 1 - w.from.pi;
      if (w.to.cid === am.id && w.to.pi < 2) w.to.pi = 1 - w.to.pi;
    });
    recalc();
  });
  await page.waitForTimeout(100);
  const rev = await page.evaluate(() => meterRaw(state.comps.find(c => c.type === 'ammeter')));
  ok('对调后读数为负', rev < -0.01, 'raw=' + rev.toFixed(4));
  ok('表盘显示指针反偏', (await page.locator('#inspector').innerText()).includes('接反'));
  ok('状态栏提示接反', (await page.locator('#status').innerText()).includes('接反'));
  ok('电路仍是通路（没被误判成短路）', await page.evaluate(() => !lastStatus.short));

  // 电压表三柱同样生效
  await page.evaluate(() => loadPreset('measureU'));
  await page.waitForTimeout(180);
  await selectComp(page, 4);
  ok('电压表也有三个接线柱', await page.evaluate(() =>
    document.querySelectorAll('.comp')[4].querySelectorAll('.pin').length) === 3);
  await page.selectOption('#pterm', '2');
  await page.waitForTimeout(80);
  ok('电压表切到 15 V 档', await page.evaluate(() => {
    const v = state.comps.find(c => c.type === 'voltmeter');
    return v.props.terminal === 2 && meterRange(v) === 15;
  }));

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('measureI'));
  await m.waitForTimeout(160);
  await selectComp(m, 2);
  ok('手机端能操作三接线柱', await m.locator('#pterm').count() === 1);
  await m.selectOption('#pterm', '2');
  await m.waitForTimeout(80);
  ok('手机端切换量程生效', await m.evaluate(() =>
    state.comps.find(c => c.type === 'ammeter').props.terminal === 2));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  // 零伪造：真实表盘 = 扇形刻度窗 + 刻度线 + 0/量程数字 + 跟着读数摆的指针
  await page.evaluate(() => loadPreset('measureI'));
  await page.waitForTimeout(160);
  const dial = await page.evaluate(() => {
    const a = state.comps.find(c => c.type === 'ammeter');
    const g = [...document.querySelectorAll('.comp')].find(g => g.dataset.id === a.id);
    const face = [...g.querySelectorAll('path')].find(p => (p.getAttribute('d') || '').includes(' A'));
    const ticks = [...g.querySelectorAll('line')].filter(l => l.getAttribute('stroke') === '#475569');
    const nums = [...g.querySelectorAll('text')].map(t => t.textContent);
    return { face: !!face, ticks: ticks.length, zero: nums.includes('0'), range: nums.includes('0.6') };
  });
  ok('电流表有扇形刻度窗', dial.face, JSON.stringify(dial));
  ok('电流表有 11 条刻度线', dial.ticks === 11, 'ticks=' + dial.ticks);
  ok('刻度窗标出 0 和量程', dial.zero && dial.range, JSON.stringify(dial));

  // 指针跟着读数摆，且数值永远显示（反接也不该用「指针反偏」顶掉读数）
  const needleAngle = () => page.evaluate(() => {
    const a = state.comps.find(c => c.type === 'ammeter');
    const g = [...document.querySelectorAll('.comp')].find(g => g.dataset.id === a.id);
    const needle = [...g.querySelectorAll('line')].find(l => l.getAttribute('stroke') === '#1d4ed8' || l.getAttribute('stroke') === '#c62828');
    const text = [...g.querySelectorAll('text')].map(t => t.textContent).join('|');
    return { x: needle ? Number(needle.getAttribute('x2')) : null, text };
  });
  const normalNeedle = await needleAngle();
  ok('正常时底部显示电流数值', /\d+\.\d+\s*A/.test(normalNeedle.text), normalNeedle.text);
  await page.evaluate(() => {
    const a = state.comps.find(c => c.type === 'ammeter');
    state.wires.forEach(w => {
      if (w.from.cid === a.id && w.from.pi < 2) w.from.pi = 1 - w.from.pi;
      if (w.to.cid === a.id && w.to.pi < 2) w.to.pi = 1 - w.to.pi;
    });
    recalc();
  });
  await page.waitForTimeout(100);
  const revNeedle = await needleAngle();
  ok('反接时仍显示负的数值', /-\d+\.\d+\s*A/.test(revNeedle.text), revNeedle.text);
  ok('反接指针打到左端（x2 为负）', revNeedle.x !== null && revNeedle.x < -10, 'x2=' + revNeedle.x);
  ok('指针位置随读数改变', normalNeedle.x !== revNeedle.x, `${normalNeedle.x} -> ${revNeedle.x}`);

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
