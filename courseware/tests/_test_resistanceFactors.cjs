/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 探究导体电阻大小的因素专项：材料/长度/横截面积改变阻值，第 9 关判定
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const uiClick=require('../legacy/_bridge_p0step.cjs');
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
async function setRange(page, sel, v) {
  await page.evaluate(([s, val]) => {
    const el = document.querySelector(s);
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [sel, v]);
  await page.waitForTimeout(70);
}
async function record(page) {
  await uiClick(page,'#recBtn');
  await page.waitForTimeout(70);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('measureR'));
  await page.waitForTimeout(220);

  // 元件顺序：电池、开关、电流表、滑变、待测电阻、电压表
  await selectComp(page, 4);
  ok('属性面板出现材料选择', await page.locator('#pm').count() === 1);
  ok('属性面板出现长度滑条', await page.locator('#pl').count() === 1);
  ok('属性面板出现横截面积滑条', await page.locator('#pa').count() === 1);
  ok('默认仍是定值电阻模式', await page.evaluate(() =>
    state.comps.find(c => c.type === 'resistor').props.wireMode === false));

  // 镍铬 100cm / 0.11mm² ≈ 10Ω
  await page.selectOption('#pm', 'nichrome');
  await page.waitForTimeout(80);
  const r0 = await page.evaluate(() => wireResistance(state.comps.find(c => c.type === 'resistor')));
  ok('切到电阻丝模式按 ρL/S 计算', Math.abs(r0 - 10) < 0.01, 'R=' + r0.toFixed(3));
  await record(page);

  // 长度加倍 -> 约 20Ω
  await setRange(page, '#pl', 200);
  const r1 = await page.evaluate(() => wireResistance(state.comps.find(c => c.type === 'resistor')));
  ok('长度加倍电阻约加倍', Math.abs(r1 - 20) < 0.01, 'R=' + r1.toFixed(3));
  await record(page);

  // 面积扩大 -> 电阻变小
  await setRange(page, '#pa', 50);
  const r2 = await page.evaluate(() => wireResistance(state.comps.find(c => c.type === 'resistor')));
  ok('横截面积变大电阻变小', r2 < r1 * 0.5, 'R=' + r2.toFixed(3));
  await record(page);

  const rec = await page.evaluate(() => state.records.map(r => ({ U: r.U, I: r.I, R: r.R, P: r.P })));
  ok('记录了三组数据', rec.length === 3, JSON.stringify(rec.map(x => x.R.toFixed(2))));
  const rs = rec.map(x => x.R);
  ok('三组电阻差异明显', Math.max(...rs) - Math.min(...rs) > 0.5,
    rs.map(x => x.toFixed(2)).join('/'));
  ok('每组功率列有值', rec.every(x => Math.abs(x.P - x.U * x.I) < 1e-9));
  const panelText = await page.locator('#dataPanel').textContent();
  ok('面板按实验目的显示三因素', panelText.includes('探究影响导体电阻大小的因素') && panelText.includes('截面/mm²'));
  ok('三因素记录显示三次电阻对比', panelText.includes('三次电阻'));
  ok('没写结论时第 9 关不算完成', await page.evaluate(() => !state.done.q9));
  await uiClick(page,'#reportBtn');
  await page.locator('#conclusionText').fill('导线越长电阻越大，横截面积越大电阻越小。');
  await page.waitForTimeout(120);
  ok('写完结论后第 9 关自动完成', await page.evaluate(() => !!state.done.q9));

  // 换材料也要能改变阻值：铜的电阻率小于镍铬
  await page.selectOption('#pm', 'copper');
  await page.waitForTimeout(80);
  const rc = await page.evaluate(() => wireResistance(state.comps.find(c => c.type === 'resistor')));
  ok('换成铜后电阻明显变小', rc < r2 / 10, 'R=' + rc.toFixed(4));

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('measureR'));
  await m.waitForTimeout(180);
  await selectComp(m, 4);
  await m.selectOption('#pm', 'nichrome');
  await m.waitForTimeout(70);
  await setRange(m, '#pl', 150);
  await record(m);
  ok('手机端能改三因素并记录', await m.evaluate(() =>
    state.records.length === 1 && state.comps.find(c => c.type === 'resistor').props.wireMode));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
