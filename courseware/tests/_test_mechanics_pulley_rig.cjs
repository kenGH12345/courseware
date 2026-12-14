/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 滑轮实验装置专项（三格验证）
 * 起因：用户给两张教材装置图说「滑轮组实验应该是这样的」——以前是
 * 「一个轮子 + n 条从横梁垂下的短红绳 + 钩码吊在轮轴」，定动不分、端点悬空。
 * ① 旧题前后对照：默认滑轮组要有铁架台、上定下滑轮、钩码挂动滑轮轴下、
 *    绳子按固定端→动滑轮→定滑轮→自由端走、测力计在自由端且读数不超量程。
 * ② 新题迁移：定/动/组三种装置、奇动偶定、s=nh、参数联动、自由搭建整架跟动。
 * ③ 反例：缺件不画绳、只有单件示意不冒出装置、非滑轮实验无连线、手机端。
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
  const page = await browser.newPage({ viewport: { width: 1440, height: 1150 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file); await page.waitForTimeout(300);
  await I124(page,'lab'); await page.waitForTimeout(100);
  await page.click('[data-exp="pulley"]'); await page.waitForTimeout(150);

  const setRig = async v => {
    await page.evaluate(val => {
      const s = document.querySelector('#controls select[data-key="rig"]');
      s.value = val; s.dispatchEvent(new Event('change', { bubbles: true }));
    }, v);
    await page.waitForTimeout(140);
  };
  const setRange = async (key, val) => {
    await page.evaluate(([k, v]) => {
      const n = document.querySelector('#controls input[data-key="' + k + '"]');
      n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true }));
    }, [key, val]);
    await page.waitForTimeout(140);
  };
  const board = () => page.evaluate(() => {
    const svg = document.querySelector('#board');
    const rect = t => {
      const g = svg.querySelector('.comp[data-type="' + t + '"]');
      if (!g) return null;
      const r = g.getBoundingClientRect();
      return { x: r.x, y: r.y };
    };
    const link = svg.querySelector('.link[data-link="pulleyRig"]');
    // 运动帧里轮辐也是 #475569/2.5 的线，取「第一条」会选到轮辐而不是吊线；
    // 画法已给吊线单独打 data-hang 标记，按标记取才可复现。
    const hang = link && link.querySelector('line[data-hang="1"]');
    const ring = svg.querySelector('.comp[data-type="weight"] circle');
    return {
      comps: [...svg.querySelectorAll('.comp')].map(g => g.dataset.type),
      mode: link && link.dataset.mode, n: link && link.dataset.n,
      rope: link && link.querySelector('path[stroke="#dc2626"]') ? link.querySelector('path[stroke="#dc2626"]').getAttribute('d') : '',
      texts: link ? link.textContent : '',
      hang: hang ? { x: +hang.getAttribute('x2'), y: +hang.getAttribute('y2') } : null,
      ring: ring ? { x: +ring.getAttribute('cx'), y: +ring.getAttribute('cy') } : null,
      scaleTexts: [...svg.querySelectorAll('.comp[data-type="springScale"] text')].map(t => t.textContent).join('|'),
      fixedY: rect('fixedPulley') && rect('fixedPulley').y,
      movingY: rect('movingPulley') && rect('movingPulley').y,
      weightY: rect('weight') && rect('weight').y,
      status: document.querySelector('#status').textContent
    };
  });

  /* ========== ① 旧题前后对照：滑轮组得是教材里的那套装置 ========== */
  ok('页面加载无脚本错误', errs.length === 0, errs.join(' | '));
  const g = await board();
  ok('默认装齐 5 件器材', ['stand', 'fixedPulley', 'movingPulley', 'weight', 'springScale']
    .every(t => g.comps.includes(t)), JSON.stringify(g.comps));
  ok('画面里不再出现旧的单件示意滑轮', !g.comps.includes('pulley'));
  ok('定滑轮固定在上、动滑轮在下', g.fixedY !== null && g.movingY !== null && g.fixedY < g.movingY,
    `fixed=${g.fixedY} moving=${g.movingY}`);
  ok('钩码挂在动滑轮下方', g.weightY !== null && g.movingY !== null && g.weightY > g.movingY,
    `moving=${g.movingY} weight=${g.weightY}`);
  ok('装置连线标为滑轮组 n=2', g.mode === 'group' && g.n === '2', g.mode + '/' + g.n);
  ok('红绳绕过两个轮子（两段圆弧）', (g.rope.match(/Q/g) || []).length === 2, g.rope);
  ok('偶定：固定端标在横梁上', g.texts.includes('偶定（横梁）'));
  ok('自由端方向为向下拉', g.texts.includes('向下拉'));
  ok('画面写出 s=2h', g.texts.includes('2 段绳') && g.texts.includes('s=2h'));
  ok('测力计读数 5.5 N 且不再超量程', g.scaleTexts.includes('5.5 N') && !g.scaleTexts.includes('超量程'), g.scaleTexts);
  ok('钩码吊线端点精确落在钩码圆环', !!g.hang && !!g.ring
    && Math.abs(g.hang.x - g.ring.x) < 0.01 && Math.abs(g.hang.y - g.ring.y) < 0.01,
    JSON.stringify([g.hang, g.ring]));
  ok('状态栏保留课本拉力 5.5 N', g.status.includes('5.5 N'), g.status);

  /* ========== ② 新题迁移：三种装置 + 奇动偶定 + 参数联动 ========== */
  await setRig('fixed');
  const f = await board();
  ok('定滑轮装置：没有动滑轮', !f.comps.includes('movingPulley'), JSON.stringify(f.comps));
  ok('定滑轮装置：n=1，不省力', f.mode === 'fixed' && f.n === '1' && f.status.includes('不省力'), f.status);
  ok('定滑轮装置：拉力等于物重 10 N', f.status.includes('10 N'));
  ok('定滑轮装置：写出 s=h', f.status.includes('s=h'));
  ok('定滑轮装置：钩码与测力计各挂绳一端', f.comps.includes('weight') && f.comps.includes('springScale'));

  await setRig('moving');
  const m = await board();
  ok('动滑轮装置：没有定滑轮', !m.comps.includes('fixedPulley'), JSON.stringify(m.comps));
  ok('动滑轮装置：n=2、自由端向上拉', m.mode === 'moving' && m.n === '2' && m.texts.includes('向上拉'), m.texts);
  ok('动滑轮装置：写出 s=2h', m.status.includes('s=2h'), m.status);
  ok('动滑轮装置：钩码仍挂在轮轴下', m.weightY !== null && m.movingY !== null && m.weightY > m.movingY);

  await setRig('group'); await setRange('n', 3);
  const n3 = await board();
  ok('n=3 时装置连线改为 3 段绳', n3.mode === 'group' && n3.n === '3', n3.mode + '/' + n3.n);
  ok('奇动：固定端改系在动滑轮框', n3.texts.includes('奇动（动滑轮框）'), n3.texts);
  ok('n=3 自由端改为向上拉', n3.texts.includes('向上拉'));
  ok('n=3 画面写出 s=3h', n3.texts.includes('3 段绳') && n3.texts.includes('s=3h'));
  ok('n=3 拉力变小到 3.6667 N', n3.status.includes('3.6667 N'), n3.status);
  ok('n=3 固定端有横线连到动滑轮框，不悬空', n3.rope.startsWith('M492 322 L536 322'), n3.rope);

  await setRange('n', 2); await setRange('movingWeight', 5);
  const heavy = await board();
  ok('改自重：拉力跟着变（不是写死 5.5）', !heavy.status.includes('5.5 N'), heavy.status);
  await setRange('movingWeight', 1); await setRange('load', 20);
  const load = await board();
  ok('改物重：拉力跟着变', !load.status.includes('5.5 N'), load.status);
  await setRange('load', 10);

  // 自由搭建：教材装置能一键搭出来，拖动整架跟动
  await I124(page,'build'); await page.waitForTimeout(120);
  const palette = await page.evaluate(() => [...document.querySelectorAll('.pcell')].map(c => c.dataset.type));
  ok('元件库新增铁架台 / 定滑轮 / 动滑轮',
    ['stand', 'fixedPulley', 'movingPulley'].every(t => palette.includes(t)), JSON.stringify(palette));
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(220);
  const buildInfo = await page.evaluate(() => ({
    comps: [...document.querySelectorAll('#buildBoard .comp')].map(g => g.dataset.type),
    rig: !!document.querySelector('#buildBoard .link[data-link="pulleyRig"]'),
    readout: document.querySelector('#buildReadout').textContent,
    status: document.querySelector('#buildStatus').textContent
  }));
  ok('自由搭建预设搭出完整 5 件装置', buildInfo.comps.length === 5 && buildInfo.rig, JSON.stringify(buildInfo.comps));
  ok('读数区写明真实绕线与实验规范', buildInfo.readout.includes('真实绕线') && buildInfo.readout.includes('实验规范'));
  ok('读数区写出 s=2h 与效率', buildInfo.readout.includes('s=0.2 m') && buildInfo.readout.includes('s=2h') && buildInfo.readout.includes('效率'));
  ok('读数规范写明匀速、运动中读数、静止偏小、不求平均',
    ['匀速', '拉动过程中读数', '静止', '不是求平均值'].every(k => buildInfo.readout.includes(k)));
  ok('状态栏说明拖整架一起走', buildInfo.status.includes('整套装置一起走'), buildInfo.status);
  ok('装置内测力计显示自由端拉力，不再谎称挂着钩码',
    buildInfo.readout.includes('示数 5.5 N') && !buildInfo.readout.includes('挂着钩码'));

  const coords = () => page.evaluate(() => JSON.parse(JSON.stringify(build.comps)).map(c => ({ type: c.type, x: c.x, y: c.y })));
  const hit = await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="stand"] .comp-hit');
    const r = document.querySelector('#buildBoard').getBoundingClientRect();
    const x = +g.getAttribute('x') + (+g.getAttribute('width')) / 2;
    const y = +g.getAttribute('y') + (+g.getAttribute('height')) / 2;
    return { x: r.x + x / 960 * r.width, y: r.y + y / 600 * r.height, dx: 60 / 960 * r.width };
  });
  const before = await coords();
  await page.mouse.move(hit.x, hit.y); await page.mouse.down();
  await page.mouse.move(hit.x + hit.dx, hit.y, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(200);
  const after = await coords();
  ok('拖铁架台，整套装置 5 件一起跟动', before.length === 5 && after.length === 5
    && after.every((c, i) => Math.abs(c.x - before[i].x - 60) < 8),
    JSON.stringify([before.map(c => c.x), after.map(c => c.x)]));
  ok('整架拖动后装置连线还在', await page.locator('#buildBoard .link[data-link="pulleyRig"]').count() === 1);

  /* ========== ③ 反例：缺件不画绳、单件示意不冒装置、无关实验干净 ========== */
  const loadBuild = async cs => {
    await page.evaluate(list => {
      window.__buildPresets.__rig = list;
      const b = document.querySelector('[data-preset="incline"]');
      b.dataset.preset = '__rig'; b.click(); b.dataset.preset = 'incline';
    }, cs);
    await page.waitForTimeout(180);
  };
  await loadBuild([{ type: 'stand', x: 360, y: 90 }, { type: 'fixedPulley', x: 514, y: 160 },
    { type: 'movingPulley', x: 470, y: 360, n: 2 }]);
  ok('缺钩码时不画装置绳', await page.locator('#buildBoard .link[data-link="pulleyRig"]').count() === 0);
  await loadBuild([{ type: 'fixedPulley', x: 514, y: 160 },
    { type: 'movingPulley', x: 470, y: 360, n: 2 }, { type: 'weight', x: 470, y: 452, mass: 1 }]);
  ok('缺铁架台时不画装置绳', await page.locator('#buildBoard .link[data-link="pulleyRig"]').count() === 0);
  await loadBuild([{ type: 'pulley', x: 480, y: 220, n: 2 }, { type: 'weight', x: 480, y: 320, mass: 0.5 }]);
  const oldOnly = await page.evaluate(() => ({
    rig: document.querySelectorAll('#buildBoard .link[data-link="pulleyRig"]').length,
    old: document.querySelectorAll('#buildBoard .link[data-link="pulley"]').length
  }));
  ok('只有旧单件示意时走旧连接，不冒出装置', oldOnly.rig === 0 && oldOnly.old === 1, JSON.stringify(oldOnly));

  await I124(page,'lab'); await page.click('[data-exp="density"]'); await page.waitForTimeout(140);
  ok('密度实验不冒出装置连线', await page.locator('#board .link[data-link="pulleyRig"]').count() === 0);

  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobErrs = [];
  mob.on('pageerror', e => mobErrs.push(String(e)));
  await mob.goto(file); await mob.waitForTimeout(300);
  await I124(mob,'lab'); await mob.click('[data-exp="pulley"]'); await mob.waitForTimeout(200);
  ok('手机端也画得出完整装置', await mob.locator('#board .link[data-link="pulleyRig"]').count() === 1);
  ok('手机端无脚本错误', mobErrs.length === 0, mobErrs.join(' | '));

  ok('全程无脚本错误', errs.length === 0, errs.join(' | '));
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
