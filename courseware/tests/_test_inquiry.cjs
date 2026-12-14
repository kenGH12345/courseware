/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 探究闭环专项：记录列随实验目的变化、结论学生写、写完结论才通关
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const uiClick=require('../legacy/_bridge_p0step.cjs');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}

const file = pathToFileURL(path.join(__PROJECT_DIR__, '串并联电路-实验台.html')).href;

async function setPos(page, p) {
  await page.evaluate(v => {
    const rh = state.comps.find(c => c.type === 'rheostat');
    rh.props.pos = v / 100; recalc();
  }, p);
  await page.waitForTimeout(50);
}
async function record(page) {
  await uiClick(page,'#recBtn');
  await page.waitForTimeout(50);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);

  // ---- 测电阻：列是 U/I/R，没有 P 列，结论要自己写 ----
  await page.evaluate(() => loadPreset('measureR'));
  await page.waitForTimeout(180);
  for (const p of [45, 60, 75]) { await setPos(page, p); await record(page); }
  const panelR = await page.locator('#dataPanel').textContent();
  ok('测电阻表头有 U/I/R', panelR.includes('U/V') && panelR.includes('I/A') && panelR.includes('R/Ω'));
  ok('测电阻表头没有 P/W', !panelR.includes('P/W'), panelR.slice(0, 200));
  ok('测电阻标注实验目的', panelR.includes('伏安法测电阻'));
  ok('测电阻摘要是平均值', panelR.includes('电阻平均值'));
  ok('没写结论时 q7 不通关', await page.evaluate(() => !state.done.q7));
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(80);
  const r1 = await page.locator('#reportText').inputValue();
  ok('报告结论区是空白待填', r1.includes('（请在这里写下你的结论）'));
  ok('报告引导问题是测电阻的', r1.includes('三组 U/I 算出的 R'), r1.slice(-140));
  await page.locator('#conclusionText').fill('三组 R 接近 10 Ω，平均值可减小读数误差。');
  await page.waitForTimeout(100);
  ok('结论写进报告', (await page.locator('#reportText').inputValue()).includes('三组 R 接近 10 Ω'));
  ok('写完结论 q7 通关', await page.evaluate(() => !!state.done.q7));
  ok('已完成关卡不因改结论倒退', await page.evaluate(() => {
    const ct = document.querySelector('#conclusionText');
    ct.value = ''; ct.dispatchEvent(new Event('input', { bubbles: true }));
    return !!state.done.q7;
  }));

  // ---- 测功率：列是 U/I/P，没有 R 列 ----
  await page.evaluate(() => loadPreset('measureP'));
  await page.waitForTimeout(180);
  await setPos(page, 58); await record(page);
  const panelP = await page.locator('#dataPanel').textContent();
  ok('测功率表头有 U/I/P', panelP.includes('U/V') && panelP.includes('I/A') && panelP.includes('P/W'));
  ok('测功率表头没有 R/Ω', !panelP.includes('R/Ω'), panelP.slice(0, 200));
  ok('测功率摘要是最大功率', panelP.includes('最大功率'));
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(80);
  const r2 = await page.locator('#reportText').inputValue();
  ok('报告引导问题是测功率的', r2.includes('额定 2.5 V'), r2.slice(-140));
  ok('换实验后旧结论不残留', !(await page.locator('#conclusionText').inputValue()));

  // ---- 探究三因素：列含材料/长/截面，且记下当组条件 ----
  await page.evaluate(() => loadPreset('measureR'));
  await page.waitForTimeout(180);
  await page.evaluate(() => {
    const r = state.comps.find(c => c.type === 'resistor');
    r.props.wireMode = true;
    r.props.material = 'nichrome'; r.props.length = 100; r.props.area = 0.11;
    recalc();
  });
  await setPos(page, 55); await record(page);
  await page.evaluate(() => {
    const r = state.comps.find(c => c.type === 'resistor');
    r.props.length = 180; recalc();
  });
  await setPos(page, 55); await record(page);
  await page.evaluate(() => {
    const r = state.comps.find(c => c.type === 'resistor');
    r.props.material = 'copper'; recalc();
  });
  await setPos(page, 55); await record(page);
  const panelF = await page.locator('#dataPanel').textContent();
  ok('三因素表头有材料/长/截面', panelF.includes('材料') && panelF.includes('长/cm') && panelF.includes('截面/mm²'));
  const rec = await page.evaluate(() => state.records.map(r => ({ m: r.material, l: r.length, R: r.R })));
  ok('第一组记住了当时的长度 100', String(rec[0].l) === '100', JSON.stringify(rec));
  ok('第二组记住了改后的长度 180', String(rec[1].l) === '180', JSON.stringify(rec));
  ok('两组电阻确实不同', Math.abs(rec[0].R - rec[1].R) > 0.5, JSON.stringify(rec));
  ok('三因素摘要不是平均值', !panelF.includes('电阻平均值'));
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(80);
  const r3 = await page.locator('#reportText').inputValue();
  ok('报告引导问题是三因素的', r3.includes('三次分别改变了材料'), r3.slice(-140));

  ok('桌面无脚本错误', errs.length === 0, errs.join(' | '));

  // ---- 手机端：结论框能用 ----
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('measureR'));
  await m.waitForTimeout(180);
  await setPos(m, 60); await record(m);
  await uiClick(m,'#reportBtn');
  await m.waitForTimeout(80);
  ok('手机端有结论输入框', await m.locator('#conclusionText').count() === 1);
  await m.locator('#conclusionText').fill('手机端写的结论：电阻约 10 欧姆。');
  await m.waitForTimeout(80);
  ok('手机端结论回填报告', (await m.locator('#reportText').inputValue()).includes('手机端写的结论'));
  ok('手机端无脚本错误', merrs.length === 0, merrs.join(' | '));

  await browser.close();
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
