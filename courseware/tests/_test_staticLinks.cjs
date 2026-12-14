/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 静态环节打通专项：报告猜想筛选 + 讲解页 7 个新验证按钮
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');
const uiClick=require('../legacy/_bridge_p0step.cjs');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}
const file = pathToFileURL(path.join(__PROJECT_DIR__, '串并联电路-实验台.html')).href;

async function clickVerify(page, key) {
  await I124(page,'learn');
  await page.waitForTimeout(60);
  await page.click('[data-verify="' + key + '"]');
  await page.waitForTimeout(140);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);

  // ---- 猜想筛选：先选 q1 和 q7 两条，再分别在不同实验里生成报告 ----
  await page.evaluate(() => {
    state.guesses = { q1: 1, q7: 0 };
    loadPreset('series');
  });
  await page.waitForTimeout(100);
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(80);
  let rpt = await page.locator('#reportText').inputValue();
  let sec = rpt.slice(rpt.indexOf('实验前的猜想'), rpt.indexOf('二、测量数据'));
  ok('通用实验列最后选的猜想 q7', sec.includes('伏安法测电阻') && !sec.includes('让灯泡亮起来'), sec);

  await page.evaluate(() => loadPreset('measureR'));
  await page.waitForTimeout(120);
  await page.evaluate(() => {
    const rh = state.comps.find(c => c.type === 'rheostat');
    rh.props.pos = 0.6; recalc();
  });
  await uiClick(page,'#recBtn');
  await page.waitForTimeout(60);
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(80);
  rpt = await page.locator('#reportText').inputValue();
  sec = rpt.slice(rpt.indexOf('实验前的猜想'), rpt.indexOf('二、测量数据'));
  ok('测电阻报告只列 q7，不列 q1', sec.includes('伏安法测电阻') && !sec.includes('让灯泡亮起来'), sec);

  await page.evaluate(() => loadPreset('measureP'));
  await page.waitForTimeout(120);
  await page.evaluate(() => {
    const rh = state.comps.find(c => c.type === 'rheostat');
    rh.props.pos = 0.58; recalc();
  });
  await uiClick(page,'#recBtn');
  await page.waitForTimeout(60);
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(80);
  rpt = await page.locator('#reportText').inputValue();
  sec = rpt.slice(rpt.indexOf('实验前的猜想'), rpt.indexOf('二、测量数据'));
  ok('测功率报告不列测电阻的猜想', !sec.includes('伏安法测电阻'), sec);

  // ---- 开头两图按钮 ----
  await clickVerify(page, 'introSeries');
  ok('开头串联图按钮载入串联电路', await page.evaluate(() =>
    state.comps.filter(c => c.type === 'lamp').length === 2 && lastStatus.type === '串联'));
  ok('开头串联提示含断开法', (await page.locator('#status').textContent()).includes('按 Delete 取下'));

  await clickVerify(page, 'introParallel');
  ok('开头并联图按钮载入并联电路', await page.evaluate(() => lastStatus.type === '并联'));
  ok('开头并联提示含断开法', (await page.locator('#status').textContent()).includes('下面那只仍亮'));

  // ---- 电表接法按钮 ----
  await clickVerify(page, 'meterHook');
  ok('电表接法按钮载入带电流表的电路', await page.evaluate(() => !!state.comps.find(c => c.type === 'ammeter')));
  ok('电表接法按钮给出提示', (await page.locator('#status').textContent()).includes('电压表要跨接'));

  // ---- "怎么验证"整节 4 条 ----
  await clickVerify(page, 'howBreak');
  ok('断开法按钮载入电路', await page.evaluate(() => state.comps.filter(c => c.type === 'lamp').length === 2));
  ok('断开法提示正确', (await page.locator('#status').textContent()).includes('对比结果'));

  await clickVerify(page, 'howCurrent');
  ok('测电流按钮载入带电流表的并联电路', await page.evaluate(() =>
    !!state.comps.find(c => c.type === 'ammeter') && lastStatus.type === '并联'));
  ok('测电流提示含 I₁+I₂', (await page.locator('#status').textContent()).includes('I₁+I₂'));

  await clickVerify(page, 'howVoltage');
  ok('测电压按钮载入带电压表的电路', await page.evaluate(() => !!state.comps.find(c => c.type === 'voltmeter')));
  ok('测电压提示含电源电压', (await page.locator('#status').textContent()).includes('电源电压'));

  await clickVerify(page, 'howShort');
  ok('查短路按钮载入短路电路', await page.evaluate(() => lastStatus.short === true));
  ok('查短路提示找那根导线', (await page.locator('#status').textContent()).includes('找到并删除那根导线'));

  ok('桌面无脚本错误', errs.length === 0, errs.join(' | '));

  // ---- 手机端 ----
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await I124(m,'learn');
  await m.waitForTimeout(80);
  ok('手机端 13 个按钮都在', await m.locator('[data-verify]').count() === 13);
  await m.click('[data-verify="howShort"]');
  await m.waitForTimeout(150);
  ok('手机端新按钮可用', await m.evaluate(() => lastStatus.short === true));
  ok('手机端无脚本错误', merrs.length === 0, merrs.join(' | '));

  await browser.close();
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
