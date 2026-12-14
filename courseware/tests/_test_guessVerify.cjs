/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 猜想选择列表 + 讲解页验证按钮专项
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

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);

  // ---- 猜想列表出现 ----
  await I124(page,'quest');
  await page.waitForTimeout(100);
  ok('10 关都有猜想题', await page.locator('.guess-box').count() === 10,
    'boxes=' + await page.locator('.guess-box').count());
  ok('每题三个选项', await page.locator('#q-q1 .guess-opt').count() === 3);
  ok('没选时提示先选', (await page.locator('#q-q1 .guess-note').textContent()).includes('选一个再载入'));

  // ---- 没选猜想不让载入 ----
  await page.click('#q-q1 [data-load]');
  await page.waitForTimeout(80);
  ok('没选猜想时按钮被拦住', await page.evaluate(() => state.comps.length === 0));
  ok('拦截时给出提示', (await page.locator('#status').textContent()).includes('先选一个猜想'));

  // ---- 选了之后能载入，且猜想写进报告 ----
  await page.locator('#q-q1 input[name="g-q1"][value="1"]').check();
  await page.waitForTimeout(80);
  ok('选中后状态更新', await page.evaluate(() => state.guesses.q1 === 1));
  ok('选中后有验证提示', (await page.locator('#q-q1 .guess-note').textContent()).includes('符合规律'));
  await page.click('#q-q1 [data-load]');
  await page.waitForTimeout(120);
  ok('选完猜想能载入电路', await page.evaluate(() => state.comps.length >= 3));
  ok('自动切到实验台', await page.evaluate(() => document.querySelector('#view-lab').classList.contains('on')));
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(100);
  ok('报告写入实验前猜想', (await page.locator('#reportText').inputValue()).includes('实验前的猜想')
    && (await page.locator('#reportText').inputValue()).includes('电池、开关、灯泡首尾连成一圈'));

  // ---- 换任务再选一个，报告只列当前实验对应的猜想 ----
  await I124(page,'quest');
  await page.waitForTimeout(80);
  await page.locator('#q-q7 input[name="g-q7"][value="0"]').check();
  await page.waitForTimeout(80);
  await page.click('#q-q7 [data-load]');
  await page.waitForTimeout(120);
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(100);
  const rpt = await page.locator('#reportText').inputValue();
  const guessSection = rpt.slice(rpt.indexOf('实验前的猜想'), rpt.indexOf('二、测量数据'));
  ok('测电阻报告只列 q7 猜想', guessSection.includes('用伏安法测电阻') && !guessSection.includes('让灯泡亮起来'), guessSection);

  // ---- 讲解页验证按钮 ----
  await I124(page,'learn');
  await page.waitForTimeout(80);
  ok('讲解页有 13 个验证按钮', await page.locator('[data-verify]').count() === 13,
    'n=' + await page.locator('[data-verify]').count());
  await page.click('[data-verify="seriesI"]');
  await page.waitForTimeout(150);
  ok('点验证切到实验台', await page.evaluate(() => document.querySelector('#view-lab').classList.contains('on')));
  ok('点验证载入对应电路', await page.evaluate(() =>
    state.comps.filter(c => c.type === 'lamp').length === 2 && !!state.comps.find(c => c.type === 'battery')));
  ok('点验证给出具体操作提示', (await page.locator('#status').textContent()).includes('分别在电池旁和两只灯之间'));

  await I124(page,'learn');
  await page.waitForTimeout(80);
  await page.click('[data-verify="parallelU"]');
  await page.waitForTimeout(150);
  ok('并联电压验证载入带电压表的电路', await page.evaluate(() => !!state.comps.find(c => c.type === 'voltmeter')));
  ok('并联电压验证提示正确', (await page.locator('#status').textContent()).includes('两次读数应相同'));

  await I124(page,'learn');
  await page.waitForTimeout(80);
  await page.click('[data-verify="parallelBreak"]');
  await page.waitForTimeout(150);
  ok('断开法验证载入并联两灯', await page.evaluate(() =>
    state.comps.filter(c => c.type === 'lamp').length === 2 && lastStatus.type === '并联'));

  ok('桌面无脚本错误', errs.length === 0, errs.join(' | '));

  // ---- 手机端 ----
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await I124(m,'quest');
  await m.waitForTimeout(100);
  ok('手机端猜想题可见', await m.locator('.guess-box').count() === 10);
  await m.locator('#q-q3 input[name="g-q3"][value="0"]').check();
  await m.waitForTimeout(80);
  await m.click('#q-q3 [data-load]');
  await m.waitForTimeout(120);
  ok('手机端选完猜想能载入', await m.evaluate(() => state.comps.length >= 3));
  await I124(m,'learn');
  await m.waitForTimeout(80);
  await m.click('[data-verify="seriesBreak"]');
  await m.waitForTimeout(150);
  ok('手机端验证按钮可用', await m.evaluate(() => document.querySelector('#view-lab').classList.contains('on')));
  ok('手机端无脚本错误', merrs.length === 0, merrs.join(' | '));

  await browser.close();
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
