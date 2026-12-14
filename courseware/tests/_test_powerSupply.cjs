/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 可调电源专项：连续滑条、常用档位、电压影响电流、0V 提示、手机端
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
let fails = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };
async function selectBattery(page) {
  await page.evaluate(() => {
    document.querySelectorAll('.comp')[0].dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }));
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  });
  await page.waitForTimeout(60);
}
async function setV(page, v) {
  await page.evaluate(val => {
    const s = document.querySelector('#pvRange');
    s.value = val;
    s.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  await page.waitForTimeout(70);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('series'));
  await page.waitForTimeout(220);
  await selectBattery(page);

  const def = await page.evaluate(() => ({ ...TYPES.battery.def }));
  ok('电池定义带可调范围字段', def.minV === 0 && def.maxV === 12 && def.stepV === 0.1, JSON.stringify(def));

  ok('属性面板出现电压滑条', await page.locator('#pvRange').count() === 1);
  const attrs = await page.evaluate(() => {
    const s = document.querySelector('#pvRange');
    return { min: s.min, max: s.max, step: s.step, v: s.value };
  });
  ok('滑条范围读取定义里的 0~12V/0.1V', attrs.min === '0' && attrs.max === '12' && attrs.step === '0.1' && attrs.v === '3', JSON.stringify(attrs));
  ok('保留五个常用电压按钮', await page.locator('#inspector [data-v]').count() === 5);

  // 滑条拖动过程中不能重建面板，否则鼠标一松就断
  await page.evaluate(() => { window.__range = document.querySelector('#pvRange'); });
  await setV(page, 7.3);
  ok('拖滑条时面板不被重建', await page.evaluate(() => window.__range === document.querySelector('#pvRange')));
  const st = await page.evaluate(() => ({
    v: state.comps.find(c => c.type === 'battery').props.voltage,
    label: document.querySelector('#pvLabel').textContent,
    now: document.querySelector('#pvNow').textContent,
    u: document.querySelector('#roU').textContent,
    lit: document.querySelector('#badgeCircuit').textContent,
    drawn: [...document.querySelectorAll('.comp')][0].textContent
  }));
  ok('小数电压写入元件', Math.abs(st.v - 7.3) < 1e-9, 'v=' + st.v);
  ok('面板与画布显示 7.3 V', st.label.includes('7.3') && st.now.includes('7.3') && st.drawn.includes('7.3'), JSON.stringify(st));
  ok('顶部电压读数跟随', st.u === '7.3 V', st.u);

  // 常用电压按钮
  const i73 = parseFloat(await page.locator('#roI').innerText());
  await page.click('#inspector [data-v="6"]');
  await page.waitForTimeout(100);
  const i6 = parseFloat(await page.locator('#roI').innerText());
  ok('点 6 V 按钮设定电压', await page.evaluate(() =>
    state.comps.find(c => c.type === 'battery').props.voltage === 6));
  ok('电压升高电流按比例增大', Math.abs(i6 / i73 - 6 / 7.3) < 0.03, `${i73} -> ${i6}`);
  ok('6 V 按钮进入选中态', await page.evaluate(() =>
    document.querySelector('#inspector [data-v="6"]').classList.contains('on')));

  // 0V 提示
  await setV(page, 0);
  await page.waitForTimeout(100);
  const zero = await page.locator('#status').innerText();
  ok('0 V 时提示把电压调高', zero.includes('电压为 0 V'), zero);
  ok('0 V 不算短路', await page.evaluate(() => !lastStatus.short));

  // 回到 3V
  await page.click('#inspector [data-v="3"]');
  await page.waitForTimeout(100);
  ok('调回 3 V 恢复通路', (await page.locator('#badgeCircuit').innerText()) === '通路');

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('series'));
  await m.waitForTimeout(180);
  await selectBattery(m);
  ok('手机端出现电压滑条', await m.locator('#pvRange').count() === 1);
  await setV(m, 9);
  ok('手机端能调到 9 V', await m.evaluate(() =>
    state.comps.find(c => c.type === 'battery').props.voltage === 9));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
