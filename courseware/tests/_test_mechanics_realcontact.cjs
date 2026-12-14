/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 真实接触层接入后的浏览器专项（三格验证）
 * ① 旧题前后对照：开关默认关，原有行为零变化
 * ② 新题迁移：换器材（斜面小车、堆叠）仍能触发真实接触
 * ③ 反例：不该接触时（悬空、无木板）不乱报接触
 * ④ 分层：公式层读数与引擎接触证据并排，且互不替代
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
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file);
  await page.waitForTimeout(300);
  await I124(page,'build'); await page.waitForTimeout(100);

  // 载入任意测试场景（借用预设按钮注入，跟原有专项同一手法）
  const loadScene = async comps => {
    await page.evaluate(cs => {
      window.__buildPresets.__ct = cs;
      const btn = document.querySelector('[data-preset="incline"]');
      btn.dataset.preset = '__ct'; btn.click(); btn.dataset.preset = 'incline';
    }, comps);
    await page.waitForTimeout(150);
  };
  const blockRect = () => page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="block"] rect');
    return g ? { x: +g.getAttribute('x'), y: +g.getAttribute('y') } : null;
  });
  const cr = () => page.locator('#contactReadout').textContent();
  const br = () => page.locator('#buildReadout').textContent();

  // ---- ① 旧题前后对照：默认关闭 ----
  ok('接触内核与 Matter 都已内联', await page.evaluate(() => !!window.MechanicsContact && !!window.Matter));
  ok('开关默认关', (await page.locator('#contactToggle').textContent()).includes('关'));
  ok('关闭时接触读数区不显示', !(await page.locator('#contactReadout').isVisible()));
  await loadScene([{ type: 'board', x: 480, y: 380, surface: 'wood' },
    { type: 'block', x: 430, y: 300, mass: 0.5, surface: 'wood' }]);
  const before = await blockRect();
  await page.waitForTimeout(600);
  ok('关闭时木块保持教学预设摆位（不自己落下）', Math.abs((await blockRect()).y - before.y) < 1);
  ok('关闭时仍由公式层给读数', (await br()).includes('1.5 N'), (await br()).slice(0, 120));
  ok('木板不再算出「0.3×0 N」的假摩擦读数', !(await br()).includes('0.3×0 N'));

  // ---- ② 新题迁移 A：水平板 + 悬空木块 ----
  await page.click('#contactToggle'); await page.waitForTimeout(600);
  ok('开关变开', (await page.locator('#contactToggle').textContent()).includes('开'));
  const after = await blockRect();
  ok('木块真的落到板上（下移 > 30px）', after.y - before.y > 30, before.y + ' -> ' + after.y);
  ok('接触读数区出现真实碰撞证据', (await cr()).includes('压在木板上') && /法向冲量/.test(await cr()));
  ok('公式层读数仍是牛顿值（没被引擎冲量替换）', (await br()).includes('1.5 N'));
  ok('公式层声明接触面由真实碰撞对决定', (await cr()).includes('由真实碰撞对决定'));
  ok('两层结果并排可见', (await cr()).includes('真实接触层') && (await br()).includes('滑动摩擦力'));

  // 点木板中心必须选中木板。旧实现给所有元件套 140×180 透明命中区，
  // 木板头顶的透明框盖住了木块，点板面却选中木块、改材质改错对象。
  // 真实接触开启后画布逐帧重建 DOM，跨帧用定位器取包围盒会取到 null。
  // 在一次同步 evaluate 里读坐标，再交给真实鼠标点击，既避开竞态又保住「真实点击」的验证价值。
  let bd2 = null;
  for (let k = 0; k < 3 && !bd2; k++) {
    bd2 = await page.evaluate(() => {
      const g = document.querySelector('#buildBoard .comp[data-type="board"]');
      if (!g) return null;
      const r = g.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    if (!bd2) await page.waitForTimeout(60);
  }
  ok('斜面/木板元素在画布上可取', !!bd2);
  if (bd2) await page.mouse.click(bd2.x, bd2.y);
  await page.waitForTimeout(80);
  ok('点木板中心选中的是长木板', (await page.locator('#buildInspector').textContent()).includes('元件长木板'),
    (await page.locator('#buildInspector').textContent()).slice(0, 60));

  // 材质改变：真实接触下公式层仍按板面材质变
  const woodRead = await br();
  // 用真实鼠标点选木板：按下/抬起必须配对。只发 pointerdown 是模拟不出来的「幽灵拖动」，
  // 会把木板也挂到 window 的 pointermove 上，后面拖木块时木板被一起拖走、木块穿板落地。
  await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="board"]');
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, clientY: 400 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));  // 按下/抬起必须配对
  });
  await page.waitForTimeout(80);
  await page.selectOption('#buildInspector select', 'towel'); await page.waitForTimeout(400);
  ok('换毛巾面后公式层摩擦读数跟着变', (await br()) !== woodRead);
  ok('换材质后真实接触仍成立', (await cr()).includes('压在木板上'));

  // 拖起木块：接触消失；松手：重新接触
  const gb = await page.locator('#buildBoard .comp[data-type="block"]').boundingBox();
  const bb = await page.locator('#buildBoard').boundingBox();
  await page.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2);
  await page.mouse.down();
  await page.mouse.move(gb.x + gb.width / 2, bb.y + bb.height * 0.2, { steps: 8 });
  await page.waitForTimeout(150);
  const lifted = await cr();
  ok('拖起木块时接触消失', lifted.includes('悬空') || !lifted.includes('压在木板上'), lifted.slice(0, 160));
  await page.mouse.up(); await page.waitForTimeout(900);
  ok('松手后重新接触', (await cr()).includes('压在木板上'), (await cr()).slice(0, 160));

  // 关闭还原
  await page.click('#contactToggle'); await page.waitForTimeout(250);
  ok('关闭后按钮变关', (await page.locator('#contactToggle').textContent()).includes('关'));
  ok('关闭后接触读数区隐藏', !(await page.locator('#contactReadout').isVisible()));

  // ---- ② 新题迁移 B：两个木块堆叠 ----
  await loadScene([{ type: 'board', x: 480, y: 420, surface: 'wood' },
    { type: 'block', x: 480, y: 300, mass: 0.5 }, { type: 'block', x: 480, y: 220, mass: 0.5 }]);
  await page.click('#contactToggle'); await page.waitForTimeout(900);
  ok('堆叠场景：碰撞对 ≥ 2', await page.evaluate(() => {
    const t = document.querySelector('#contactReadout').textContent;
    const m = t.match(/碰撞对总数(\d+)/); return m && Number(m[1]) >= 2;
  }), (await cr()).slice(-120));
  ok('堆叠场景：上层木块报出堆叠', (await cr()).includes('堆叠'));

  // ---- ③ 反例：没有木板，不该报「压在木板上」 ----
  await loadScene([{ type: 'block', x: 430, y: 260, mass: 0.5 }]);
  await page.waitForTimeout(600);
  ok('反例：无木板时不报压在木板上', !(await cr()).includes('压在木板上'));
  ok('反例：明确写出悬空无接触', (await cr()).includes('悬空') || (await cr()).includes('无接触'));
  ok('反例：公式层不套用木板材质', (await cr()).includes('无接触，不套用木板材质'));

  // ---- ③ 反例：关闭后斜面小车仍由原公式层动画驱动 ----
  await page.click('#contactToggle'); await page.waitForTimeout(150);
  await loadScene([{ type: 'board', x: 480, y: 300, surface: 'wood', angle: 20 },
    { type: 'cart', x: 430, y: 285, mass: 0.5 }]);
  await page.waitForTimeout(700);
  ok('关闭后原有斜面动画仍工作', (await br()).includes('重力沿斜面'), (await br()).slice(0, 120));
  ok('关闭后接触读数区仍隐藏', !(await page.locator('#contactReadout').isVisible()));

  // ---- ④ 健壮性：按下没抬起（触摸取消、切窗口），不能留下幽灵拖动 ----
  // 旧实现里 window 上的 pointermove 只靠 pointerup 收尾；孤立 pointerdown 会一直挂着，
  // 下一次拖别的元件时，两个元件被同一个指针一起拖走（实测木板被拖走、木块穿板落地）。
  await loadScene([{ type: 'board', x: 480, y: 380, surface: 'wood' },
    { type: 'block', x: 430, y: 300, mass: 0.5 }]);
  const boardBox = () => page.locator('#buildBoard .comp[data-type="board"]').boundingBox();
  const bx0 = (await boardBox()).x;
  await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="board"]');
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, clientY: 400 }));
    const b = document.querySelector('#buildBoard .comp[data-type="block"]');
    b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 430, clientY: 300 }));
  });
  await page.mouse.move(760, 250, { steps: 5 });
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await page.waitForTimeout(120);
  const bx1 = (await boardBox()).x;
  ok('按下未抬起不留幽灵拖动（木板没被跟着拖走）', Math.abs(bx1 - bx0) < 1, bx0 + ' -> ' + bx1);

  ok('桌面无脚本错误', errs.length === 0, errs.join(' | '));

  // ---- 手机端 ----
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobErr = [];
  mob.on('pageerror', e => mobErr.push(String(e)));
  await mob.goto(file); await mob.waitForTimeout(300);
  await I124(mob,'build'); await mob.waitForTimeout(100);
  await mob.click('#contactToggle'); await mob.waitForTimeout(500);
  ok('手机端开关可用', (await mob.locator('#contactToggle').textContent()).includes('开'));
  ok('手机端无横向溢出', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  ok('手机端无脚本错误', mobErr.length === 0, mobErr.join(' | '));

  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
