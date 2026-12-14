/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 伏安法测电阻专项：四接线柱滑变、滑片调节、三组数据记录与平均值、第 7 关判定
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

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('measureR'));
  await page.waitForTimeout(220);

  ok('伏安法预设载入 6 个元件', await page.locator('.comp').count() === 6,
    'count=' + await page.locator('.comp').count());
  const wiring = await page.evaluate(() => {
    const rh = state.comps.find(c => c.type === 'rheostat');
    return rh ? state.wires.filter(w => w.from.cid === rh.id || w.to.cid === rh.id)
      .map(w => w.from.cid === rh.id ? w.from.pi : w.to.pi) : [];
  });
  ok('滑变按一上一下接入（A 和 C）', wiring.includes(0) && wiring.includes(2), JSON.stringify(wiring));

  await selectComp(page, 3);
  const pins = await page.evaluate(() => document.querySelectorAll('.comp')[3].querySelectorAll('.pin').length);
  ok('滑动变阻器画出四个接线柱', pins === 4, 'pins=' + pins);
  ok('属性面板出现滑片调节', await page.locator('#ppos').count() === 1);
  ok('初始电路为通路', (await page.locator('#badgeCircuit').innerText()) === '通路');

  // 调滑片，接入电阻变大，电流变小
  const i0 = parseFloat(await page.locator('#roI').innerText());
  await setPos(page, 80);
  const i1 = parseFloat(await page.locator('#roI').innerText());
  ok('滑片调节改变电流', i1 < i0 - 0.02, `${i0} -> ${i1}`);
  const pos = await page.evaluate(() => state.comps.find(c => c.type === 'rheostat').props.pos);
  ok('滑片位置写入元件', Math.abs(pos - 0.8) < 1e-6, 'pos=' + pos);

  // 三组数据
  for (const p of [50, 65, 80]) {
    await setPos(page, p);
    await uiClick(page,'#recBtn');
    await page.waitForTimeout(60);
  }
  const rec = await page.evaluate(() => state.records.map(r => ({ U: r.U, I: r.I, R: r.R })));
  ok('记录了三组读数', rec.length === 3, JSON.stringify(rec));
  ok('三组电压随滑片变化而不同', new Set(rec.map(r => r.U.toFixed(2))).size === 3,
    rec.map(r => r.U.toFixed(2)).join('/'));
  const avg = rec.reduce((s, r) => s + r.R, 0) / rec.length;
  ok('三组算出的电阻接近待测电阻 10Ω', Math.abs(avg - 10) < 0.5, 'avg=' + avg.toFixed(3));
  ok('面板显示平均值', (await page.locator('#dataPanel').textContent()).includes(avg.toFixed(2)));
  ok('没写结论时第 7 关不算完成', await page.evaluate(() => !state.done.q7));
  // 打开报告、写结论（模拟学生真实动作，顺带验证输入框接线）
  await uiClick(page,'#reportBtn');
  await page.locator('#conclusionText').fill('三组电阻接近 10 Ω，取平均值可减小读数误差。');
  await page.waitForTimeout(120);
  ok('报告里有学生写的结论', (await page.locator('#reportText').inputValue()).includes('三组电阻接近 10 Ω'));
  ok('写完结论后第 7 关自动完成', await page.evaluate(() => !!state.done.q7));
  ok('任务清单显示 10 关', await page.locator('.quest').count() === 10);

  // 清空记录不影响已完成状态
  await uiClick(page,'#recClear');
  await page.waitForTimeout(80);
  ok('清空记录后表格空了', await page.evaluate(() => state.records.length === 0));
  ok('已完成关卡不会倒退', await page.evaluate(() => !!state.done.q7));

  // 换预设时记录清空
  await page.evaluate(() => loadPreset('series'));
  await page.waitForTimeout(100);
  ok('切换预设清空记录', await page.evaluate(() => state.records.length === 0));

  // 手机端可调滑片并记录
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('measureR'));
  await m.waitForTimeout(180);
  await selectComp(m, 3);
  await setPos(m, 60);
  await uiClick(m,'#recBtn');
  await m.waitForTimeout(100);
  ok('手机端可调滑片并记录', await m.evaluate(() => state.records.length === 1));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  // 零伪造：定值电阻要画真实四色环，而不是单色矩形块
  await page.evaluate(() => loadPreset('measureR'));
  await page.waitForTimeout(160);
  const bands = await page.evaluate(() => {
    const r = state.comps.find(c => c.type === 'resistor');
    const g = [...document.querySelectorAll('.comp')].find(g => g.dataset.id === r.id);
    const rings = [...g.querySelectorAll('rect')].filter(x =>
      Number(x.getAttribute('height')) === 24 && Number(x.getAttribute('y')) === -12);
    return { n: rings.length, colors: rings.map(x => x.getAttribute('fill')) };
  });
  ok('定值电阻画出四道色环', bands.n === 4, 'n=' + bands.n);
  ok('色环最后一道是金色误差环', bands.colors[3] === '#d4af37', JSON.stringify(bands.colors));
  ok('四道色环至少两种颜色（有效位≠倍率）', new Set(bands.colors).size >= 2, JSON.stringify(bands.colors));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
