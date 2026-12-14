/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 光学实验台专项：教材验收实验探究闭环 + 两观察页 + 图表配置 + 手机端
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}
const file = pathToFileURL(path.join(__PROJECT_DIR__, '光学实验台.html')).href;

async function setP(page, sel, val) {
  await page.evaluate(([s, v]) => {
    const el = document.querySelector(s);
    el.value = v; el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [sel, val]);
  await page.waitForTimeout(50);
}
async function rec(page) { await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#recBtn'); await page.waitForTimeout(60); }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file);
  await page.waitForTimeout(200);

  // ---- 七个实验标签、12 个任务 ----
  ok('13 个实验标签', await page.locator('.exp-tab').count() === 13);
  // P0 等价迁移：两个观察页各补一个本课任务（q34/q35），33 -> 35，不放宽为「>=」。
  ok('35 个任务（原 33 关 + 折射、色散两个观察任务）', await page.locator('.quest').count() === 35);
  ok('每关有猜想题', await page.locator('.guess-box').count() === 35);

  // ---- 反射定律 ----
  ok('默认反射实验', await page.evaluate(() => state.exp === 'reflect'));
  ok('反射 r=i', await page.evaluate(() => Math.abs(calc().y - state.i) < 1e-9));
  ok('反射光线有方向箭头', await page.locator('#board [data-ray-arrow]').count() >= 2);
  ok('两条真实光线带流动 class', await page.locator('#board line.ray-flow').count() === 2);
  ok('法线和镜面没有流动 class', await page.evaluate(() => {
    const ls = [...document.querySelectorAll('#board line')];
    return ls.filter(l => l.getAttribute('stroke-dasharray') === '5 5').every(l => !l.classList.contains('ray-flow'))
      && ls.filter(l => l.getAttribute('stroke-width') === '6').every(l => !l.classList.contains('ray-flow'));
  }));
  const rayO1 = await page.evaluate(() => getComputedStyle(document.querySelector('#board line.ray-flow')).strokeDashoffset);
  await page.waitForTimeout(350);
  const rayO2 = await page.evaluate(() => getComputedStyle(document.querySelector('#board line.ray-flow')).strokeDashoffset);
  ok('光线真的在流动', rayO1 !== rayO2, `${rayO1} -> ${rayO2}`);
  await setP(page, '#pRange', 40);
  ok('滑条改入射角', await page.evaluate(() => state.i === 40));
  await rec(page);
  await rec(page);
  ok('反射记录两组', await page.evaluate(() => state.records.length === 2));
  const rPanel = await page.locator('#dataPanel').textContent();
  ok('反射列是 i/r', rPanel.includes('i/°') && rPanel.includes('r/°') && rPanel.includes('i−r'));
  ok('反射摘要是差值', rPanel.includes('反射角与入射角差'));
  ok('图表轴标签是入射角/反射角', rPanel.includes('入射角') && rPanel.includes('反射角'));
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#reportBtn');
  await page.waitForTimeout(80);
  ok('反射报告标题', (await page.locator('#reportText').inputValue()).includes('初中光学实验 · 实验报告'));
  ok('反射引导问题', (await page.locator('#reportText').inputValue()).includes('反射角'));
  await page.locator('#conclusionText').fill('反射角等于入射角。');
  await page.waitForTimeout(80);
  ok('反射结论回填报告', (await page.locator('#reportText').inputValue()).includes('反射角等于入射角'));

  // ---- 平面镜成像 ----
  await page.click('[data-exp="mirror"]');
  await page.waitForTimeout(120);
  ok('切到平面镜', await page.evaluate(() => state.exp === 'mirror'));
  ok('平面镜页蜡烛有火焰而非色块', await page.evaluate(() =>
    /<path[^>]*fill="#fbbf24"/.test(document.querySelector('#board').innerHTML)));
  ok('像距=物距', await page.evaluate(() => Math.abs(calc().y - state.u) < 1e-9));
  await setP(page, '#pRange', 25);
  await rec(page);
  const mPanel = await page.locator('#dataPanel').textContent();
  ok('平面镜列是 u/v', mPanel.includes('u/cm') && mPanel.includes('v/cm'));
  ok('平面镜图表轴标签', mPanel.includes('物距') && mPanel.includes('像距'));
  ok('换实验清空记录', await page.evaluate(() => state.records.length === 1));

  // ---- 凸透镜成像 ----
  await page.click('[data-exp="lens"]');
  await page.waitForTimeout(120);
  ok('切到凸透镜', await page.evaluate(() => state.exp === 'lens'));
  ok('凸透镜页用器材画法：火焰／饱满镜身／光屏底座', await page.evaluate(() => {
    const s = document.querySelector('#board').innerHTML;
    return /<path[^>]*fill="#fbbf24"/.test(s)
      && /<path[^>]*fill="#bfdbfe"/.test(s)
      && /<polygon[^>]*fill="#94a3b8"/.test(s);
  }));
  const lensOk = await page.evaluate(() => {
    const c = calc();
    return Math.abs(1 / state.f - 1 / c.x - 1 / c.v) < 1e-9;
  });
  ok('凸透镜满足 1/f=1/u+1/v', lensOk);
  ok('凸透镜成像光线有方向箭头', await page.locator('#board [data-ray-arrow]').count() >= 4);
  ok('光屏上画出倒立实像', await page.evaluate(() => {
    const im = document.querySelector('#board [data-image="real"]');
    return !!im && /scale\(1,-1\)/.test(im.getAttribute('transform') || '')
      && im.querySelectorAll('path').length >= 2;
  }));
  const imgD1 = await page.evaluate(() => document.querySelector('#board [data-image="real"] path').getAttribute('d'));
  await setP(page, '#pRange', 25);
  const imgD2 = await page.evaluate(() => document.querySelector('#board [data-image="real"] path').getAttribute('d'));
  ok('物距变化时实像跟着变', imgD1 !== imgD2);
  await setP(page, '#pRange', 30);
  await setP(page, '#pRange', 25);
  await rec(page);
  const lPanel = await page.locator('#dataPanel').textContent();
  ok('凸透镜列含 u/v/m', lPanel.includes('u/cm') && lPanel.includes('v/cm') && lPanel.includes('m'));
  await setP(page, '#fRange', 15);
  ok('焦距可调', await page.evaluate(() => state.f === 15));
  await setP(page, '#pRange', 8);
  ok('物距<焦距提示虚像', (await page.locator('#status').textContent()).includes('虚像'));

  // ---- 观察页 ----
  for (const [key, word, arrows] of [['refract', '折射角', 2], ['disperse', '白光', 7]]) {
    await page.click('[data-exp="' + key + '"]');
    await page.waitForTimeout(100);
    ok('观察页 ' + key + ' 光线有方向箭头', await page.locator('#board [data-ray-arrow]').count() === arrows);
    ok('观察页 ' + key + ' 有光路提示', (await page.locator('#status').textContent()).includes(word)
      || (await page.locator('#board').innerHTML()).includes(word));
    ok('观察页 ' + key + ' 顶部标签高亮', (await page.locator('[data-exp="' + key + '"]').getAttribute('class') || '').includes('on'));
    ok('观察页 ' + key + ' 有参数滑条', await page.locator('#pRange').count() === 1);
    // P0 等价迁移：观察页不再「不用记录和写结论」，记录按钮回到做中学第②步。
    const obsUI = await page.evaluate(() => ({
      display: getComputedStyle(document.querySelector('#recBtn')).display,
      dock: document.querySelector('#recBtn')?.closest('[data-step-action]')?.dataset.stepAction || '',
      steps: document.querySelectorAll('#inquirySteps').length,
      stepsVisible: !!document.getElementById('inquirySteps')?.getClientRects().length
    }));
    ok('观察页 ' + key + ' 接做中学：记录按钮挂在第②步、三步栏唯一且可见',
      obsUI.display !== 'none' && obsUI.dock === '2' && obsUI.steps === 1 && obsUI.stepsVisible,
      JSON.stringify(obsUI));
  }

  // 小孔成像按想想做做重做成真实验页，不再是「只观察不记录」
  await page.click('[data-exp="pinhole"]');
  await page.waitForTimeout(100);
  ok('小孔成像接做中学：记录按钮可见、装置与逐点光线都在', await page.evaluate(() =>
    getComputedStyle(document.querySelector('#recBtn')).display !== 'none')
    && await page.locator('#board [data-ph-rig]').count() === 1
    && await page.locator('#board [data-ph-ray]').count() === 3);

  // ---- 观察页真的可以操作 ----
  await page.click('[data-exp="refract"]');
  await page.waitForTimeout(80);
  const refractBefore = await page.locator('#board').innerHTML();
  await page.evaluate(() => { const s = document.querySelector('#pRange'); s.value = 60; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(80);
  ok('折射入射角可调', await page.evaluate(() => state.ri === 60));
  ok('折射画布跟着变', (await page.locator('#board').innerHTML()) !== refractBefore);
  ok('折射读数跟着变', (await page.locator('#readout').textContent()).includes('60°'));
  await page.selectOption('#mediumSel', 'glass');
  await page.waitForTimeout(80);
  ok('折射介质可切换', await page.evaluate(() => state.medium === 'glass') &&
    (await page.locator('#readout').textContent()).includes('玻璃'));

  await page.click('[data-exp="disperse"]');
  await page.waitForTimeout(80);
  const disperseBefore = await page.locator('#board').innerHTML();
  await page.evaluate(() => { const s = document.querySelector('#pRange'); s.value = 65; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(80);
  ok('色散顶角可调', await page.evaluate(() => state.prism === 65));
  ok('色散画布跟着变', (await page.locator('#board').innerHTML()) !== disperseBefore);

  await page.click('[data-exp="pinhole"]');
  await page.waitForTimeout(80);
  const pinholeBefore = await page.locator('#board').innerHTML();
  await page.evaluate(() => { const s = document.querySelector('#pRange'); s.value = 450; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(80);
  ok('小孔到屏距离可调', await page.evaluate(() => state.hole === 450));
  ok('小孔画布跟着变', (await page.locator('#board').innerHTML()) !== pinholeBefore);
  await page.evaluate(() => { const s = document.querySelector('#pRange2'); s.value = 180; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(80);
  ok('小孔物体高度可调', await page.evaluate(() => state.objH === 180));

  // ---- 闯关：不写结论不通关 ----
  // 前面在实验台写过结论，这里先清空，模拟学生做新任务的状态
  await page.evaluate(() => { state.conclusion = ''; state.records = []; state.done = {}; });
  await I124(page,'quest');
  await page.waitForTimeout(80);
  await page.click('#q-q1 [data-load]');
  await page.waitForTimeout(80);
  ok('没选猜想被拦住', await page.evaluate(() => state.records.length === 0));
  await page.locator('#q-q1 input[name="g-q1"][value="1"]').check();
  await page.waitForTimeout(60);
  await page.click('#q-q1 [data-load]');
  await page.waitForTimeout(120);
  ok('选完猜想载入反射预设', await page.evaluate(() => state.exp === 'reflect' && state.i === 35));
  await rec(page);
  ok('有数据没写结论不通关', await page.evaluate(() => !state.done.q1));
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#reportBtn');
  await page.waitForTimeout(80);
  await page.locator('#conclusionText').fill('反射角等于入射角，测出来都是35度。');
  await page.waitForTimeout(100);
  ok('写结论后通关', await page.evaluate(() => !!state.done.q1));

  ok('桌面无脚本错误', errs.length === 0, errs.join(' | '));

  // ---- 手机端 ----
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.waitForTimeout(180);
  ok('手机端 13 个标签', await m.locator('.exp-tab').count() === 13);
  await m.click('[data-exp="lens"]');
  await m.waitForTimeout(100);
  await m.click('#stepTab2'); await m.waitForTimeout(120); await m.click('#recBtn');
  await m.waitForTimeout(60);
  ok('手机端能记录', await m.evaluate(() => state.records.length === 1));
  ok('手机端无脚本错误', merrs.length === 0, merrs.join(' | '));

  await browser.close();
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
