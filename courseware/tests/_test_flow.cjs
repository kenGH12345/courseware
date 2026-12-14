/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 电流显示专项：橙色流动点可见、动画在跑、方向、断路提示、关闭恢复、手机端
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
let fails = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.evaluate(() => loadPreset('series'));
  await page.waitForTimeout(200);

  ok('默认不显示电流点', await page.locator('.wire-flow').count() === 0);
  await page.click('#btnFlow');
  await page.waitForTimeout(160);
  const n = await page.locator('.wire-flow').count();
  ok('点按钮后出现流动点', n === 4, 'flow=' + n + ' wires=' + await page.locator('.wire-hit').count());
  ok('按钮进入选中态', await page.evaluate(() => document.querySelector('#btnFlow').classList.contains('on')));

  const style = await page.evaluate(() => {
    const f = document.querySelector('.wire-flow'), s = getComputedStyle(f);
    const base = [...document.querySelectorAll('#board > line, #board > polyline')].find(e => !e.classList.contains('wire-flow'));
    return {
      anim: s.animationName, dur: s.animationDuration,
      dot: s.stroke, width: s.strokeWidth, dash: s.strokeDasharray,
      base: base ? getComputedStyle(base).stroke : null
    };
  });
  ok('流动点用橙色且足够粗', style.dot === 'rgb(249, 115, 22)' && parseFloat(style.width) >= 4, JSON.stringify(style));
  ok('底层导线变浅以让出对比', style.base === 'rgb(185, 212, 245)', 'base=' + style.base);
  ok('CSS 动画确实挂上', style.anim === 'flow' && style.dur === '0.9s', JSON.stringify(style));
  ok('虚线间隔是圆点串', style.dash === '2px, 16px', style.dash);

  // 两帧之间 dashoffset 必须真的变化，不能只是静态虚线
  const o0 = await page.evaluate(() => getComputedStyle(document.querySelector('.wire-flow')).strokeDashoffset);
  await page.waitForTimeout(380);
  const o1 = await page.evaluate(() => getComputedStyle(document.querySelector('.wire-flow')).strokeDashoffset);
  ok('小点真的在流动', o0 !== o1, `${o0} -> ${o1}`);

  // 串联电路电流方向一致：不应出现反向流
  const rev = await page.evaluate(() => [...document.querySelectorAll('.wire-flow')].filter(e => e.classList.contains('rev')).length);
  ok('串联电路流动方向一致', rev === 0, 'rev=' + rev);
  ok('状态栏说明橙点含义', (await page.locator('#status').innerText()).includes('橙色小点'));

  // 关闭后恢复
  await page.click('#btnFlow');
  await page.waitForTimeout(120);
  ok('关闭后流动点消失', await page.locator('.wire-flow').count() === 0);
  ok('关闭后导线恢复蓝色', await page.evaluate(() =>
    getComputedStyle(document.querySelector('#board > line')).stroke === 'rgb(37, 99, 235)'));

  // 断路时点按钮：不画点，提示先接通
  await page.evaluate(() => loadPreset('broken'));
  await page.waitForTimeout(180);
  await page.click('#btnFlow');
  await page.waitForTimeout(120);
  ok('断路时没有流动点', await page.locator('.wire-flow').count() === 0);
  ok('断路时提示先接通电路', (await page.locator('#status').innerText()).includes('先接通电路'));

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.evaluate(() => loadPreset('series'));
  await m.waitForTimeout(180);
  await m.click('#btnFlow');
  await m.waitForTimeout(140);
  ok('手机端也画出流动点', await m.locator('.wire-flow').count() === 4);
  ok('手机端动画在跑', await m.evaluate(() =>
    getComputedStyle(document.querySelector('.wire-flow')).animationName === 'flow'));
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  ok('手机无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
