/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// U-I 图像与实验报告专项：画图、生成文本、换实验迁移、无数据反例、手机端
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
async function setPos(page, p) {
  await page.evaluate(v => {
    const s = document.querySelector('#ppos');
    s.value = v;
    s.dispatchEvent(new Event('input', { bubbles: true }));
  }, p);
  await page.waitForTimeout(70);
}
async function record(page) { await uiClick(page,'#recBtn'); await page.waitForTimeout(70); }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('measureR'));
  await page.waitForTimeout(220);

  ok('没选元件时记录区仍在', await page.locator('#recBtn').count() === 1 && await page.locator('#reportBtn').count() === 1);
  ok('没选元件时元件设置显示空态', (await page.locator('#inspector').textContent()).includes('在画布上点一个元件'));
  ok('数据记录与画布下方设置面板同时常驻', await page.evaluate(() => {
    const board = document.querySelector('#board').closest('.panel.col');
    const ib = document.querySelector('#inspectorBlock');
    const db = document.querySelector('#dataBlock');
    return board.contains(ib) && !board.contains(db)
      && getComputedStyle(db).display !== 'none' && getComputedStyle(ib).display !== 'none';
  }));
  ok('没选元件时也能记录', await page.evaluate(() => {
    document.querySelector('#recBtn').click();
    return state.records.length === 1;
  }));
  await page.evaluate(() => { state.records = []; recalc(); });
  await page.waitForTimeout(80);
  await selectComp(page, 3);
  ok('选中元件后设置面板在画布下方更新、数据记录仍在', await page.evaluate(() =>
    getComputedStyle(document.querySelector('#inspectorBlock')).display !== 'none'
    && getComputedStyle(document.querySelector('#dataBlock')).display !== 'none'));

  ok('记录区出现生成报告按钮', await page.locator('#reportBtn').count() === 1);
  ok('没记录时不画图', await page.locator('#curveSvg').count() === 0);

  for (const p of [50, 65, 80]) { await setPos(page, p); await record(page); }
  ok('三组数据画出 U-I 图', await page.locator('#curveSvg').count() === 1);
  ok('图上有三个数据点', await page.locator('#curveSvg .curve-pt').count() === 3,
    'pts=' + await page.locator('#curveSvg .curve-pt').count());
  const line = await page.locator('#curveLine').getAttribute('points');
  ok('三个点连成折线', !!line && line.trim().split(/\s+/).length === 3, line);
  ok('坐标轴标出 I/A 与 U/V', await page.evaluate(() => {
    const t = document.querySelector('#curveSvg').textContent;
    return t.includes('I / A') && t.includes('U / V');
  }));

  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(100);
  ok('生成报告文本框', await page.locator('#reportText').count() === 1);
  const rpt = await page.locator('#reportText').inputValue();
  ok('报告有标题和时间', rpt.includes('初中电路基础实验 · 实验报告') && rpt.includes('生成时间'), rpt.slice(0, 60));
  ok('报告列出电池和导线', rpt.includes('电池') && rpt.includes('导线 7 根'), '电池=' + rpt.includes('电池'));
  ok('报告列出滑变与电源电压', rpt.includes('滑变') && rpt.includes('6 V'), rpt.slice(0, 300));
  ok('报告含三行测量数据', rpt.includes('U/V') && rpt.includes('I/A') && rpt.split('\n').filter(x => /^\d\s/.test(x)).length === 3);
  ok('报告按实验目的给出结论引导问题', rpt.includes('三、结论（学生填写）') && rpt.includes('三组 U/I 算出的 R'), rpt.slice(-160));
  ok('没写结论时报告标明待填', rpt.includes('（请在这里写下你的结论）'));
  ok('有独立的结论输入框', await page.locator('#conclusionText').count() === 1);
  await page.locator('#conclusionText').fill('三组 R 分别是 9.8、10.1、10.0 Ω，接近 10 Ω。');
  await page.waitForTimeout(80);
  ok('学生结论实时回填报告', (await page.locator('#reportText').inputValue()).includes('三组 R 分别是 9.8'));
  ok('复制和下载按钮都在', await page.locator('#reportCopy').count() === 1 && await page.locator('#reportDl').count() === 1);

  // 换实验：报告结论应跟着变成测功率
  await page.evaluate(() => loadPreset('measureP'));
  await page.waitForTimeout(180);
  await selectComp(page, 5);
  await page.evaluate(() => {
    const rh = state.comps.find(c => c.type === 'rheostat');
    rh.props.pos = 0.58; recalc();
  });
  await page.waitForTimeout(70);
  await record(page);
  ok('测功率预设也能画图', await page.locator('#curveSvg .curve-pt').count() === 1);
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(90);
  const rpt2 = await page.locator('#reportText').inputValue();
  ok('换实验后引导问题跟着变', rpt2.includes('灯泡两端电压越接近额定 2.5 V') && !rpt2.includes('三组 U/I 算出的 R'), rpt2.slice(-140));
  ok('换实验清空旧结论', await page.evaluate(() => !state.conclusion));

  // 反例：清空记录后不该留图，报告明确说没数据
  await uiClick(page,'#recClear');
  await page.waitForTimeout(90);
  ok('清空记录后图消失', await page.locator('#curveSvg').count() === 0);
  ok('清空记录后报告仍可生成', await page.locator('#reportBtn').count() === 1);
  await uiClick(page,'#reportBtn');
  await page.waitForTimeout(90);
  ok('无数据时报告如实提示', (await page.locator('#reportText').inputValue()).includes('还没有记录'));

  // 取消选中后再记录一次：这是用户截图反馈的那个问题
  await page.evaluate(() => { state.sel = null; recalc(); });
  await page.waitForTimeout(90);
  ok('取消选中后记录区仍可用', await page.locator('#recBtn').count() === 1);
  ok('取消选中后两块仍同时可见', await page.evaluate(() =>
    getComputedStyle(document.querySelector('#dataBlock')).display !== 'none'
    && getComputedStyle(document.querySelector('#inspectorBlock')).display !== 'none'));
  await uiClick(page,'#recBtn');
  await page.waitForTimeout(80);
  ok('取消选中后仍能记录并画图', await page.evaluate(() =>
    state.records.length === 1 && !!document.querySelector('#curveSvg')));

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('measureR'));
  await m.waitForTimeout(180);
  await selectComp(m, 3);
  await setPos(m, 60);
  await record(m);
  ok('手机端能画出 U-I 图', await m.locator('#curveSvg .curve-pt').count() === 1);
  await uiClick(m,'#reportBtn');
  await m.waitForTimeout(90);
  ok('手机端能生成报告', (await m.locator('#reportText').inputValue()).includes('实验报告'));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
