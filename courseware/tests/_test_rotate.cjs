/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 元件旋转专项验收：图形/接线柱同步旋转、导线跟随、电气性质不变、按钮/把手/快捷键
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
const rotOf = (page, i) => page.evaluate(n => state.comps[n].rot || 0, i);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.click('[data-preset="series"]');
  await page.waitForTimeout(180);
  const I0 = parseFloat(await page.locator('#roI').innerText());

  // 选中电池：属性面板出现四个方向按钮，画布出现旋转把手
  await selectComp(page, 0);
  ok('选中后出现旋转按钮', await page.locator('#rotCW').count() === 1 &&
    await page.locator('#rotCCW').count() === 1 &&
    await page.locator('#rot180').count() === 1 &&
    await page.locator('#rot0').count() === 1);
  ok('选中后出现画布旋转把手', await page.locator('.rot-handle').count() === 1);

  // 右转 90°
  await page.click('#rotCW');
  await page.waitForTimeout(80);
  ok('按钮右转90°写入 rot', await rotOf(page, 0) === 90, 'rot=' + await rotOf(page, 0));
  const artT = await page.evaluate(() =>
    document.querySelectorAll('.comp')[0].querySelector('g').getAttribute('transform'));
  ok('元件图形实际旋转', artT === 'rotate(90)', 'transform=' + artT);

  // 引脚坐标：电池正极原本在 (198,160)，顺时针转 90 后应到 (150,208)
  const pp = await page.evaluate(() => pinPos(state.comps[0], 0));
  ok('接线柱跟着旋转', Math.abs(pp.x - 150) < 0.5 && Math.abs(pp.y - 208) < 0.5,
    JSON.stringify(pp));

  // 导线端点手柄落在旋转后的接线柱上（不是原来的位置）
  const h0 = await page.locator('.wire-end').first().getAttribute('cx');
  const h1 = await page.locator('.wire-end').first().getAttribute('cy');
  ok('导线端点跟随旋转后的接线柱',
    Math.abs(Number(h0) - pp.x) < 0.5 && Math.abs(Number(h1) - pp.y) < 0.5,
    `handle=(${h0},${h1}) pin=(${pp.x},${pp.y})`);

  // 文字保持正向：带 rotate(-90 ...) 的反向变换
  const txtT = await page.evaluate(() =>
    [...document.querySelectorAll('.comp')[0].querySelectorAll('text')]
      .map(t => t.getAttribute('transform') || '').filter(s => s.includes('rotate(-90')).length);
  ok('元件文字反向旋转保持可读', txtT >= 3, 'count=' + txtT);

  // 旋转不改变电气连接：电流仍是同一个值
  const I1 = parseFloat(await page.locator('#roI').innerText());
  ok('旋转后电流不变', Math.abs(I1 - I0) < 0.01, `${I0} -> ${I1}`);

  // 旋转后的接线柱仍可吸附
  const snapped = await page.evaluate(p => {
    const s = nearestPin(p.x, p.y, 26);
    return s && s.cid === state.comps[0].id && s.pi === 0;
  }, pp);
  ok('旋转后的接线柱可吸附', snapped);

  // 画布把手：点一下再顺时针转 90°
  await page.locator('.rot-handle').click({ force: true });
  await page.waitForTimeout(80);
  ok('点画布把手再转90°', await rotOf(page, 0) === 180, 'rot=' + await rotOf(page, 0));

  await page.click('#rot180');
  await page.waitForTimeout(60);
  ok('翻转180°回到0°', await rotOf(page, 0) === 0, 'rot=' + await rotOf(page, 0));

  await page.click('#rotCCW');
  await page.waitForTimeout(60);
  ok('按钮左转90°', await rotOf(page, 0) === 270, 'rot=' + await rotOf(page, 0));

  await page.click('#rot0');
  await page.waitForTimeout(60);
  ok('归正回0°', await rotOf(page, 0) === 0, 'rot=' + await rotOf(page, 0));

  // 快捷键 R / Shift+R
  await page.keyboard.press('r');
  await page.waitForTimeout(60);
  ok('R 键顺时针转', await rotOf(page, 0) === 90, 'rot=' + await rotOf(page, 0));
  await page.keyboard.press('Shift+R');
  await page.waitForTimeout(60);
  ok('Shift+R 键逆时针转', await rotOf(page, 0) === 0, 'rot=' + await rotOf(page, 0));

  // 旋转灯泡：仍发光、电流不变
  await selectComp(page, 2);
  await page.click('#rotCW');
  await page.waitForTimeout(80);
  const lampTxt = await page.locator('.comp').nth(2).textContent();
  const I2 = parseFloat(await page.locator('#roI').innerText());
  ok('灯泡转90°后仍发光', lampTxt.includes('亮'), lampTxt.trim().slice(-12));
  ok('灯泡转90°后电流不变', Math.abs(I2 - I0) < 0.01, `${I0} -> ${I2}`);

  // 并联预设旋转灯泡：拐点跟着调整，走线仍然横平竖直（不出现斜线）
  await page.click('[data-preset="parallel"]');
  await page.waitForTimeout(150);
  await selectComp(page, 2);
  await page.click('#rotCW');
  await page.waitForTimeout(80);
  const axisAligned = await page.evaluate(() => {
    const pts = w => {
      const p = endpointPos(w.from), q = endpointPos(w.to);
      if (!w.via || !w.via.length) return [p, q];
      return [p, ...w.via.map(v => ({
        x: v.x !== undefined ? v.x : p.x + (q.x - p.x) * v.t + (v.ox || 0),
        y: v.y !== undefined ? v.y : p.y + (q.y - p.y) * v.t + (v.oy || 0)
      })), q];
    };
    return state.wires.every(w => {
      const P = pts(w);
      return P.slice(1).every((b, i) => Math.abs(b.x - P[i].x) < 0.5 || Math.abs(b.y - P[i].y) < 0.5);
    });
  });
  ok('旋转后走线仍横平竖直', axisAligned);

  // 手机端按钮同样可用
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.click('[data-preset="series"]');
  await m.waitForTimeout(180);
  await selectComp(m, 0);
  await m.click('#rotCW');
  await m.waitForTimeout(80);
  ok('手机端按钮旋转可用', await rotOf(m, 0) === 90, 'rot=' + await rotOf(m, 0));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
