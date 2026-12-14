/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 测小灯泡电功率专项：先记低压组、再调到额定电压记第二组、记录 P=UI、第 8 关判定
/* 第一百三十五节：q8 猜想问的是「从低于 2.5V 升到 2.5V，功率会怎样」，
 * 只记一组额定电压的读数答不了这个问题；判据按两组真人路径等价迁移。 */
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
  await page.waitForTimeout(60);
}
async function volt(page) {
  return page.evaluate(() => Math.abs(meterValue(state.comps.find(c => c.type === 'voltmeter'))));
}
async function tune(page) {
  let lo = 0, hi = 100;
  for (let i = 0; i < 14; i++) {
    const mid = Math.round((lo + hi) / 2);
    await setPos(page, mid);
    if (await volt(page) > 2.5) lo = mid; else hi = mid;
  }
  const p = Math.round((lo + hi) / 2);
  await setPos(page, p);
  return p;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('measureP'));
  await page.waitForTimeout(220);

  ok('测功率预设 6 个元件', await page.locator('.comp').count() === 6);
  ok('预设是通路', (await page.locator('#badgeCircuit').innerText()) === '通路');
  const types = await page.evaluate(() => state.comps.map(c => c.type).join(','));
  ok('含电流表、滑变、灯泡、电压表', ['ammeter', 'rheostat', 'lamp', 'voltmeter'].every(t => types.includes(t)), types);

  await selectComp(page, 3);             // 滑动变阻器
  ok('滑片调节可用', await page.locator('#ppos').count() === 1);
  // 先记一组明显低于额定电压的读数（滑片满程时 U≈1.75V）
  await setPos(page, 100);
  const Ulow = await volt(page);
  ok('滑片能调到明显低于额定电压', Ulow < 2.1, 'Ulow=' + Ulow.toFixed(3) + 'V');
  await uiClick(page,'#recBtn');
  await page.waitForTimeout(100);
  const low = await page.evaluate(() => state.records[0]);
  ok('记下低电压那组读数', !!low && Math.abs(low.P - low.U * low.I) < 1e-9, JSON.stringify(low));
  ok('没写结论时第 8 关不算完成', await page.evaluate(() => !state.done.q8));
  ok('只有一组读数时，写了结论也不算用数据验证过猜想', await (async () => {
    await uiClick(page,'#reportBtn');
    await page.locator('#conclusionText').fill('电压接近 2.5 V 时功率最大，灯泡也最亮。');
    await page.waitForTimeout(120);
    return !await page.evaluate(() => !!state.done.q8);
  })());

  const pos = await tune(page);
  const U = await volt(page);
  ok('滑片调到额定电压附近', Math.abs(U - 2.5) < 0.3, `pos=${pos}% U=${U.toFixed(3)}V`);
  await uiClick(page,'#recBtn');
  await page.waitForTimeout(100);
  const rec = await page.evaluate(() => state.records[1]);
  ok('记下额定电压那组读数', !!rec, JSON.stringify(rec));
  ok('功率按 P=UI 计算', Math.abs(rec.P - rec.U * rec.I) < 1e-9, JSON.stringify(rec));
  ok('功率接近灯泡额定功率', Math.abs(rec.P - 0.75) < 0.3, 'P=' + rec.P.toFixed(3));
  ok('两组电压确实不同，才谈得上「升高电压」', Math.abs(rec.U - low.U) > 0.4,
     `low=${low.U.toFixed(2)} rated=${rec.U.toFixed(2)}`);
  const panel = await page.locator('#dataPanel').textContent();
  ok('记录表有 P/W 列', panel.includes('P/W'));
  ok('低压组 + 额定组都齐、结论写了，第 8 关才完成', await page.evaluate(() => !!state.done.q8));
  ok('记录表出现功率数值', panel.includes(rec.P.toFixed(2)), rec.P.toFixed(2));
  ok('猜完不提前判对错：q8 注记不印「符合规律」',
     !(await page.locator('#q-q8 .guess-note').innerText()).includes('符合规律'));

  // 换预设清空记录，但已完成关卡不倒退
  await page.evaluate(() => loadPreset('series'));
  await page.waitForTimeout(120);
  ok('切换预设清空记录', await page.evaluate(() => state.records.length === 0));
  ok('第 8 关完成状态保留', await page.evaluate(() => !!state.done.q8));

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('measureP'));
  await m.waitForTimeout(180);
  await selectComp(m, 3);
  await tune(m);
  await uiClick(m,'#recBtn');
  await m.waitForTimeout(100);
  ok('手机端能记录功率', await m.evaluate(() => state.records.length === 1 && state.records[0].P > 0));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
