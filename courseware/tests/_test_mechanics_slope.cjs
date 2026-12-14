/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 斜面物理效果专项（三格验证）
 * 起因：用户截图「8° 斜板上放木块，还是没有物理效果」。
 * ① 旧题：默认关时，8° 静止也必须给出受力分解、原因和可试的倾角
 * ② 新题：调到 25° 真的下滑；换小车/钩码/换材质仍能触发
 * ③ 反例：水平板不塞无意义的斜面读数；无木板不报错
 * ④ 分层：开启真接触后课本受力读数不能消失
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}
const file = pathToFileURL(path.join(__PROJECT_DIR__, process.env.MECH_FILE||'力学实验台.html')).href;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file); await page.waitForTimeout(300);
  await I124(page,'build'); await page.waitForTimeout(100);

  const load = async comps => {
    await page.evaluate(cs => {
      window.__buildPresets.__slope = cs;
      const b = document.querySelector('[data-preset="incline"]');
      b.dataset.preset = '__slope'; b.click(); b.dataset.preset = 'incline';
    }, comps);
    await page.waitForTimeout(180);
  };
  const blockX = () => page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="block"]');
    const r = g && g.querySelector('rect');
    return r ? +r.getAttribute('x') : null;
  });
  const rotated = () => page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="block"]');
    return !!(g && /rotate\(/.test(g.innerHTML));
  });
  const br = () => page.locator('#buildReadout').textContent();
  const cr = () => page.locator('#contactReadout').textContent();
  const status = () => page.locator('#buildStatus').textContent();
  const slopeScene = (angle, type = 'block', surface = 'wood') => [
    { type: 'board', x: 480, y: 380, angle, surface },
    { type, x: 410, y: 330, mass: 0.5, surface: 'wood' }
  ];

  // ---- ① 旧题：8° 默认关，静止也要讲清物理 ----
  await load(slopeScene(8));
  ok('开关默认关', (await page.locator('#contactToggle').textContent()).includes('关'));
  ok('8° 木块读数区出现斜面受力', (await br()).includes('斜面受力 · 木块'), (await br()).slice(0, 160));
  ok('8° 给出重力沿斜面分量', (await br()).includes('重力沿斜面 0.6959N'));
  ok('8° 给出最大静摩擦与合力', (await br()).includes('最大静摩擦 1.4854N') && (await br()).includes('合力 -0.7895N'));
  ok('8° 说明是静摩擦拉住而非没做', (await br()).includes('静摩擦拉住，不会下滑'));
  ok('8° 给出能试出下滑的倾角', /调到 \d+° 以上再试/.test(await br()));
  ok('状态栏同步解释静止原因', (await status()).includes('静摩擦把器材拉住'));
  ok('木块跟着斜面转，不再水平悬着', await rotated());
  // 光转不落座会留一条 20 多像素的缝，看着比不转还假。用 SVG 几何算底边到板面的距离。
  const gap = await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="block"]');
    const r = g.querySelector('rect'), inner = g.querySelector('g[transform]');
    const cx = +r.getAttribute('x') + 36, cy = +r.getAttribute('y') + 24;
    const m = /rotate\(([-\d.]+)/.exec(inner.getAttribute('transform'));
    const a = +m[1] * Math.PI / 180;
    const bx = cx - 24 * Math.sin(a), by = cy + 24 * Math.cos(a);   // 旋转后底边中点
    const pts = document.querySelector('#buildBoard .comp[data-type="board"] polygon')
      .getAttribute('points').split(' ').map(s => s.split(',').map(Number));
    const boardY = pts[0][1] + (bx - pts[0][0]) * (pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]);
    return Math.abs(by - boardY);
  });
  ok('木块底边贴合板面（缝 < 5px）', gap < 5, '间距=' + gap.toFixed(2) + 'px');
  ok('给了「调到 25° 看下滑」一键按钮', await page.locator('#trySlide').count() === 1);
  const x0 = await blockX();
  await page.waitForTimeout(800);
  ok('8° 木块确实不动（物理正确）', Math.abs((await blockX()) - x0) < 1, x0 + ' -> ' + await blockX());
  ok('关闭时接触读数区隐藏', !(await page.locator('#contactReadout').isVisible()));

  // ---- ② 新题：一键调到 25°，真的下滑 ----
  await page.click('#trySlide'); await page.waitForTimeout(120);
  ok('一键后读数变成 θ=25°', (await br()).includes('θ=25°'), (await br()).slice(0, 160));
  ok('25° 判定为会下滑', (await br()).includes('会沿斜面下滑'));
  ok('25° 后不再显示「看下滑」按钮', await page.locator('#trySlide').count() === 0);
  const x1 = await blockX();
  await page.waitForTimeout(900);
  const x2 = await blockX();
  ok('25° 木块真的沿斜面移动（>20px）', x2 - x1 > 20, x1 + ' -> ' + x2);
  ok('25° 状态栏写明正在下滑', (await status()).includes('正在沿斜面下滑'));

  // 换器材迁移
  await load(slopeScene(25, 'cart'));
  ok('换小车：仍有斜面受力读数', (await br()).includes('斜面受力 · 小车'));
  await load(slopeScene(25, 'weight'));
  ok('换钩码：仍有斜面受力读数', (await br()).includes('斜面受力 · 钩码'));
  // 换材质
  await load(slopeScene(20, 'block', 'towel'));
  ok('毛巾面 20° 静止（摩擦大）', (await br()).includes('静摩擦拉住，不会下滑'), (await br()).slice(0, 200));
  await load(slopeScene(8, 'block', 'ice'));
  ok('冰面 8° 会滑（材质影响成立）', (await br()).includes('会沿斜面下滑'), (await br()).slice(0, 200));

  // ---- ③ 反例 ----
  await load([{ type: 'board', x: 480, y: 380, angle: 0, surface: 'wood' },
    { type: 'block', x: 430, y: 330, mass: 0.5 }]);
  ok('反例：水平板不塞 θ=0° 的斜面读数', !(await br()).includes('斜面受力'));
  ok('反例：水平板仍给出普通摩擦读数', (await br()).includes('滑动摩擦力 f=μN'));
  await load([{ type: 'block', x: 430, y: 300, mass: 0.5 }]);
  ok('反例：没有木板不报斜面受力', !(await br()).includes('斜面受力'));

  // ---- ④ 分层：开启真接触，课本受力读数不能跟着消失 ----
  await load(slopeScene(8));
  await page.click('#contactToggle'); await page.waitForTimeout(700);
  ok('开启后接触读数区出现真实碰撞证据', (await cr()).includes('压在木板上') && /法向冲量/.test(await cr()));
  ok('开启后课本受力分解仍然显示', (await br()).includes('斜面受力 · 木块'), (await br()).slice(0, 200));
  ok('开启后木块仍贴合斜面角度', await rotated());
  await page.click('#contactToggle'); await page.waitForTimeout(200);

  ok('桌面无脚本错误', errs.length === 0, errs.join(' | '));

  // ---- 手机端 ----
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobErr = [];
  mob.on('pageerror', e => mobErr.push(String(e)));
  await mob.goto(file); await mob.waitForTimeout(300);
  await I124(mob,'build'); await mob.waitForTimeout(150);
  ok('手机端无横向溢出', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  ok('手机端无脚本错误', mobErr.length === 0, mobErr.join(' | '));

  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
