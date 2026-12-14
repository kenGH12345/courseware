/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 元件「连接」专项（三格验证）
 * 起因：用户说「元件之间的连接还要有连接，例如拉力计的勾要能挂住勾码，滑轮又是怎么连接的」。
 * ① 旧题前后对照：以前钩尖碰巧挨着圆环，拖测力计钩码原地不动、示数 2N→0N；
 *    现在拖动跟动、扣环高亮可见、示数不掉。
 * ② 新题迁移：滑轮绳子从固定端绕过轮子到自由端、钩码吊在轮轴上；实验台页也走同一套。
 * ③ 反例：钩码拖远必须能拆开；没有钩码/离太远不画绳；非连接实验不冒出连线。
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
  await I124(page,'build'); await page.waitForTimeout(120);

  // ---- 工具：读画布真实状态、把 SVG 坐标换算成鼠标坐标 ----
  const comps = () => page.evaluate(() => JSON.parse(JSON.stringify(build.comps)));
  const readout = () => page.locator('#buildReadout').textContent();
  const status = () => page.locator('#buildStatus').textContent();
  const load = async cs => {
    await page.evaluate(list => {
      window.__buildPresets.__links = list;
      const b = document.querySelector('[data-preset="incline"]');
      b.dataset.preset = '__links'; b.click(); b.dataset.preset = 'incline';
    }, cs);
    await page.waitForTimeout(180);
  };
  const hitCenter = type => page.evaluate(t => {
    const g = document.querySelector('#buildBoard .comp[data-type="' + t + '"] .comp-hit');
    if (!g) return null;
    return { x: +g.getAttribute('x') + (+g.getAttribute('width')) / 2,
             y: +g.getAttribute('y') + (+g.getAttribute('height')) / 2 };
  }, type);
  const toClient = (x, y) => page.evaluate(([sx, sy]) => {
    const r = document.querySelector('#buildBoard').getBoundingClientRect();
    return { x: r.x + sx / 960 * r.width, y: r.y + sy / 600 * r.height };
  }, [x, y]);
  const drag = async (type, dx, dy) => {
    const h = await hitCenter(type);
    if (!h) return false;
    const a = await toClient(h.x, h.y), b = await toClient(h.x + dx, h.y + dy);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(200);
    return true;
  };
  const moveTo = async (type, tx, ty) => {
    const cs = await comps(), c = cs.find(x => x.type === type);
    return drag(type, tx - c.x, ty - c.y);
  };
  const links = () => page.evaluate(() => [...document.querySelectorAll('#buildBoard .link')]
    .map(g => ({ kind: g.dataset.link, from: g.dataset.from, to: g.dataset.to })));
  const hookGap = () => page.evaluate(() => {
    const E = window.MechanicsEngine;
    const s = build.comps.find(c => c.type === 'springScale'), w = build.comps.find(c => c.type === 'weight');
    if (!s || !w) return null;
    const t = E.hookTipOf(s), r = E.ringOf(w);
    return Math.hypot(t.x - r.x, t.y - r.y);
  });
  const pulleyGeom = () => page.evaluate(() => {
    const g = document.querySelector('#buildBoard .link[data-link="pulley"]');
    if (!g) return null;
    const reds = [...g.querySelectorAll('line[stroke="#dc2626"]')];
    const hang = g.querySelector('line[stroke="#475569"][stroke-width="2.5"]');
    const main = g.querySelector('path[stroke="#dc2626"]');
    const beam = g.querySelector('line[stroke="#475569"][stroke-width="4"]');
    const w = document.querySelector('#buildBoard .comp[data-type="weight"] circle');
    return {
      ropes: reds.length, hasMain: !!main, mainD: main ? main.getAttribute('d') : '',
      hasBeam: !!beam,
      hang: hang ? { x2: +hang.getAttribute('x2'), y2: +hang.getAttribute('y2') } : null,
      ring: w ? { x: +w.getAttribute('cx'), y: +w.getAttribute('cy') } : null,
      inPulley: [...document.querySelectorAll('#buildBoard .comp[data-type="pulley"] line[stroke="#dc2626"]')].length
    };
  });

  /* ========== ① 旧题前后对照：测力计的钩要真的挂住钩码 ========== */
  ok('页面加载无脚本错误', errs.length === 0, errs.join(' | '));
  await page.click('[data-preset="gravity"]'); await page.waitForTimeout(200);
  const c0 = await comps();
  ok('重力预设摆好测力计和钩码', c0.length === 2 && c0.some(c => c.type === 'springScale') && c0.some(c => c.type === 'weight'));
  const L0 = await links();
  ok('出现一条看得见的挂接连线', L0.length === 1 && L0[0].kind === 'hook', JSON.stringify(L0));
  ok('扣环高亮圆心就是钩码圆环', await page.evaluate(() => {
    const hi = document.querySelector('#buildBoard .link[data-link="hook"] circle');
    const w = document.querySelector('#buildBoard .comp[data-type="weight"] circle');
    if (!hi || !w) return false;
    return Math.abs(+hi.getAttribute('cx') - +w.getAttribute('cx')) < 0.01
      && Math.abs(+hi.getAttribute('cy') - +w.getAttribute('cy')) < 0.01;
  }));
  const r0 = await readout();
  ok('读数区写明接口怎么接的', r0.includes('钩尖扣进钩码圆环') && (await page.locator('[data-link-note="hook"]').count()) === 1);
  ok('读数区写明拖谁带谁', r0.includes('拖动测力计，钩码跟着走'));
  ok('状态栏提示可以拖动', (await status()).includes('拖测力计或滑轮'));
  ok('初始示数不是 0 N', r0.includes('2 N') || r0.includes('2.0 N'), r0.slice(0, 180));

  const s0 = c0.find(c => c.type === 'springScale'), w0 = c0.find(c => c.type === 'weight');
  ok('拖测力计 80px', await drag('springScale', 80, 0));
  const c1 = await comps(), s1 = c1.find(c => c.type === 'springScale'), w1 = c1.find(c => c.type === 'weight');
  ok('钩码跟着测力计一起走（以前原地不动）', Math.abs((w1.x - w0.x) - 80) < 8,
    `钩码 ${w0.x}→${w1.x}，测力计 ${s0.x}→${s1.x}`);
  ok('拖动后连接没断', (await links()).length === 1);
  ok('拖动后示数不掉到 0 N', !(await readout()).includes('示数 0 N'));
  ok('松手后钩尖精确扣进圆环', (await hookGap()) !== null && (await hookGap()) < 0.01,
    'gap=' + (await hookGap()));

  // 分步来回拖，检验用的是「实际位移」而不是累计坐标
  await drag('springScale', -30, 20); await drag('springScale', 25, -10);
  const c2 = await comps(), s2 = c2.find(c => c.type === 'springScale'), w2 = c2.find(c => c.type === 'weight');
  ok('来回拖动后挂接位置不漂移', Math.abs((w2.x - s2.x) - (w1.x - s1.x)) < 0.01 && Math.abs((w2.y - s2.y) - (w1.y - s1.y)) < 0.01,
    `相对位置 ${w1.x - s1.x},${w1.y - s1.y} → ${w2.x - s2.x},${w2.y - s2.y}`);

  /* ========== ③ 反例：钩码必须拆得开，靠近又能扣回去 ========== */
  await drag('weight', 200, 0);
  ok('钩码拖远后连线消失', (await links()).length === 0);
  const rFar = await readout();
  ok('钩码拖远后挂接示数归零（不是假装还挂着）', rFar.includes('示数 0 N') && !rFar.includes('挂着钩码'), rFar.slice(0, 180));
  ok('拖远后状态栏不再说已连好', !(await status()).includes('已连好'));
  const seat = await page.evaluate(() => {
    const E = window.MechanicsEngine;
    return E.hookSeatOf(build.comps.find(c => c.type === 'springScale'), build.comps.find(c => c.type === 'weight'));
  });
  await moveTo('weight', seat.x + 25, seat.y);
  ok('接口差 25px 时松手自动扣住', (await links()).length === 1, JSON.stringify(await links()));
  ok('扣住后圆环落在钩尖上', (await hookGap()) < 0.01, 'gap=' + (await hookGap()));
  ok('扣住后示数恢复', !(await readout()).includes('示数 0 N'));

  /* ========== ② 新题迁移：滑轮的绳子怎么连 ========== */
  await load([{ type: 'pulley', x: 480, y: 220, n: 2, load: 5, movingWeight: 1 },
              { type: 'weight', x: 480, y: 340, mass: 0.5 }]);
  const Lp = await links();
  ok('滑轮场景出现一条绳子连接', Lp.length === 1 && Lp[0].kind === 'pulley', JSON.stringify(Lp));
  const pg = await pulleyGeom();
  ok('绳子有上方横梁（固定端有出处）', !!pg && pg.hasBeam);
  ok('主绳从固定端绕过轮子到自由端', !!pg && pg.hasMain && pg.mainD.includes('Q'), pg && pg.mainD.slice(0, 60));
  ok('承重绳段数 = 元件参数 n', !!pg && pg.ropes === 2, pg && ('ropes=' + pg.ropes));
  ok('挂线终点精确落在钩码圆环', !!pg && !!pg.hang && !!pg.ring
    && Math.abs(pg.hang.x2 - pg.ring.x) < 0.01 && Math.abs(pg.hang.y2 - pg.ring.y) < 0.01,
    pg && JSON.stringify([pg.hang, pg.ring]));
  ok('元件表里不再画端点悬空的短红线', !!pg && pg.inPulley === 0, pg && ('inPulley=' + pg.inPulley));
  const rp = await readout();
  ok('读数区讲清滑轮接法', rp.includes('2 段绳从固定端绕过轮子到自由端') && rp.includes('钩码吊在轮轴上'));
  const pw0 = (await comps()).find(c => c.type === 'weight');
  await drag('pulley', 60, 0);
  const pw1 = (await comps()).find(c => c.type === 'weight');
  ok('拖滑轮时钩码跟着走', Math.abs((pw1.x - pw0.x) - 60) < 8, `钩码 ${pw0.x}→${pw1.x}`);
  ok('拖滑轮后绳子连接还在', (await links()).length === 1);
  const pg2 = await pulleyGeom();
  ok('拖滑轮后挂线终点仍跟着钩码圆环', !!pg2 && !!pg2.hang && !!pg2.ring
    && Math.abs(pg2.hang.x2 - pg2.ring.x) < 0.01 && Math.abs(pg2.hang.y2 - pg2.ring.y) < 0.01,
    pg2 && JSON.stringify([pg2.hang, pg2.ring]));

  // n 变了，承重绳段数要跟着变（配置化，不是写死 2 条）
  await load([{ type: 'pulley', x: 480, y: 220, n: 4, load: 5, movingWeight: 1 },
              { type: 'weight', x: 480, y: 340, mass: 0.5 }]);
  ok('n=4 时画出 4 段承重绳', (await pulleyGeom()).ropes === 4);
  // 反例：没钩码 / 隔太远，都不该凭空画一根绳
  await load([{ type: 'pulley', x: 480, y: 220, n: 2, load: 5, movingWeight: 1 }]);
  ok('没有钩码时不画滑轮绳子', (await links()).length === 0);
  await load([{ type: 'pulley', x: 300, y: 220, n: 2, load: 5, movingWeight: 1 },
              { type: 'weight', x: 800, y: 500, mass: 0.5 }]);
  ok('钩码离轮轴太远时不画绳子', (await links()).length === 0);

  /* ========== ③ 迁移到实验台页 + 分层回归 ========== */
  await I124(page,'lab'); await page.waitForTimeout(120);
  await page.click('[data-exp="gravity"]'); await page.waitForTimeout(120);
  ok('实验台·重力实验也有挂接连线的扣环', await page.locator('#board .link[data-link="hook"]').count() === 1);
  await page.click('[data-exp="pulley"]'); await page.waitForTimeout(120);
  ok('实验台·滑轮实验也画完整绳子', await page.locator('#board .link[data-link="pulleyRig"] path[stroke="#dc2626"]').count() === 1);
  await page.click('[data-exp="density"]'); await page.waitForTimeout(120);
  ok('实验台·密度实验不冒出多余连线', await page.locator('#board .link').count() === 0);

  await I124(page,'build'); await page.waitForTimeout(120);
  await page.click('[data-preset="gravity"]'); await page.waitForTimeout(180);
  await page.click('#contactToggle'); await page.waitForTimeout(500);
  ok('开启真实接触后连接层没有被吞掉', await page.locator('#buildBoard .link[data-link="hook"]').count() >= 1);
  ok('开启真实接触后无脚本错误', errs.length === 0, errs.join(' | '));
  await page.click('#contactToggle'); await page.waitForTimeout(200);

  // 手机端：连线在小屏也要画得出来
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobErrs = [];
  mob.on('pageerror', e => mobErrs.push(String(e)));
  await mob.goto(file); await mob.waitForTimeout(300);
  await I124(mob,'build'); await mob.waitForTimeout(150);
  await mob.click('[data-preset="gravity"]'); await mob.waitForTimeout(200);
  ok('手机端也画得出挂接连线', await mob.locator('#buildBoard .link[data-link="hook"]').count() === 1);
  ok('手机端无脚本错误', mobErrs.length === 0, mobErrs.join(' | '));

  ok('全程无脚本错误', errs.length === 0, errs.join(' | '));
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
