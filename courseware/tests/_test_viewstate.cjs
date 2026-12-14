/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 视图状态传参专项：确认画图函数只读传进来的状态，不偷看全局变量
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const circuit = pathToFileURL(path.resolve('串并联电路-实验台.html')).href;
const optics = pathToFileURL(path.resolve('光学实验台.html')).href;
let fails = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));

  // 电路：全局选中设成别的元件，画出来的选中态由参数决定
  await page.goto(circuit);
  await page.evaluate(() => loadPreset('series'));
  await page.waitForTimeout(200);
  const c = await page.evaluate(() => {
    const comp = state.comps[0], sol = solution;
    state.sel = state.comps[1].id; state.wireMode = false; state.wireStart = null;
    const withSel = compSVG(comp, sol, { sel: comp.id, wireMode: false, wireStart: null });
    const noSel = compSVG(comp, sol, { sel: null, wireMode: false, wireStart: null });
    const wire = compSVG(comp, sol, { sel: null, wireMode: true, wireStart: null });
    return {
      globalOther: state.sel === state.comps[1].id,
      withSel: withSel.classList.contains('selected'),
      noSel: noSel.classList.contains('selected'),
      normalHits: noSel.querySelectorAll('.pin-hit').length,
      wireHits: wire.querySelectorAll('.pin-hit').length
    };
  });
  ok('全局选中是另一个元件', c.globalOther, JSON.stringify(c));
  ok('传 sel=自己时画出选中态（不看全局）', c.withSel);
  ok('传 sel=null 时不画选中态（不看全局）', !c.noSel);
  ok('传 wireMode=false 时不加接线柱命中区', c.normalHits === 0, 'hits=' + c.normalHits);
  ok('传 wireMode=true 时加接线柱命中区', c.wireHits > 0, 'hits=' + c.wireHits);

  // 光学：同理，选中把手由参数决定
  await page.goto(optics);
  await page.waitForTimeout(150);
  await page.evaluate(() => { buildCandleLensSample(); });
  await page.waitForTimeout(150);
  const o = await page.evaluate(() => {
    const comp = build.comps[0];
    build.sel = null;
    const withSel = buildSVG(comp, comp.id);
    const noSel = buildSVG(comp, null);
    return {
      globalNull: build.sel === null,
      withHandle: withSel.includes('data-rotate='),
      noHandle: !noSel.includes('data-rotate=')
    };
  });
  ok('光学全局选中为空', o.globalNull, JSON.stringify(o));
  ok('传选中 id 时画出旋转把手', o.withHandle);
  ok('传 null 时不画旋转把手', o.noHandle);

  // 调度三步都在，且 recalc 按「算→画→刷面板」编排
  const steps = await page.evaluate(() => ({
    compute: typeof computeStep === 'function',
    paint: typeof paintStep === 'function',
    panels: typeof panelsStep === 'function',
    recalc: recalc.toString()
  }));
  ok('光学调度拆成三个具名函数', steps.compute && steps.paint && steps.panels);
  ok('recalc 只做三步编排', /computeStep\(\);paintStep\(\);panelsStep\(\)/.test(steps.recalc), steps.recalc);

  await page.goto(circuit);
  await page.waitForTimeout(120);
  const csteps = await page.evaluate(() => ({
    compute: typeof computeStep === 'function',
    paint: typeof paintStep === 'function',
    panels: typeof panelsStep === 'function',
    recalc: recalc.toString()
  }));
  ok('电路调度拆成三个具名函数', csteps.compute && csteps.paint && csteps.panels);
  ok('电路 recalc 只做三步编排', /computeStep\(\);paintStep\(\);panelsStep\(\)/.test(csteps.recalc), csteps.recalc);

  // 数据不可变：求解器只拿冻结快照，且不能改动真实 state
  const imm = await page.evaluate(() => {
    loadPreset('series');
    const before = JSON.stringify({ comps: state.comps, wires: state.wires });
    for (let i = 0; i < 3; i++) solve(state);
    const after = JSON.stringify({ comps: state.comps, wires: state.wires });
    // 探一下 solve 入口构造的快照是否真的冻结
    const snap = freezeInput(JSON.parse(JSON.stringify({ comps: state.comps, wires: state.wires })));
    const compFrozen = Object.isFrozen(snap.comps[0]);
    const propsFrozen = Object.isFrozen(snap.comps[0].props);
    const arrFrozen = Object.isFrozen(snap.comps);
    // copyWith 产生新对象、不改原对象
    const orig = { a: 1, b: 2 };
    const copy = copyWith(orig, { b: 9 });
    return {
      unchanged: before === after,
      compFrozen, propsFrozen, arrFrozen,
      copyNew: copy !== orig && orig.b === 2 && copy.b === 9
    };
  });
  ok('求解前后真实状态逐字节不变', imm.unchanged);
  ok('求解快照的元件被冻结', imm.compFrozen);
  ok('求解快照的 props 被冻结', imm.propsFrozen);
  ok('求解快照的数组被冻结', imm.arrFrozen);
  ok('copyWith 返回新对象且不改原对象', imm.copyNew);

  // 一行新增元件：电路与光学各自只调一次注册函数，就要出现在库里、能放置、画法生效
  const regC = await page.evaluate(() => {
    const before = document.querySelectorAll('#palette .pcell').length;
    registerElement('testcell', {
      name: '测试元件', pins: [{ dx: -40, dy: 0 }, { dx: 40, dy: 0 }], def: { res: 5 },
      desc: '一行注册',
      paint: (c, { ink }) => '<rect x="-20" y="-10" width="40" height="20" fill="#fef3c7" stroke="' + ink + '"/><circle data-marker="testcell" r="6" fill="#f59e0b"/>',
      icon: '<rect x="-14" y="-8" width="28" height="16" fill="#fef3c7"/>'
    });
    const inPalette = !!document.querySelector('#palette [data-type="testcell"]');
    addComp('testcell', 400, 300);
    const c = state.comps[state.comps.length - 1];
    const g = [...document.querySelectorAll('.comp')].find(g => g.dataset.id === c.id);
    return {
      before, after: document.querySelectorAll('#palette .pcell').length,
      inPalette, marker: !!g.querySelector('[data-marker="testcell"]'),
      def: JSON.stringify(c.props)
    };
  });
  ok('电路注册后元件库多一格', regC.after === regC.before + 1 && regC.inPalette, JSON.stringify(regC));
  ok('电路注册元件能放置且画法生效', regC.marker);
  ok('电路注册元件带入默认参数', regC.def === '{"res":5}', regC.def);

  await page.goto(optics);
  await page.waitForTimeout(150);
  const regO = await page.evaluate(() => {
    const before = document.querySelectorAll('#buildPalette .pcell').length;
    registerBuildElement('testmirror', {
      name: '测试镜', color: '#94a3b8', len: 120,
      paint: (c, { x, y }) => '<rect x="' + (x - 20) + '" y="' + (y - 5) + '" width="40" height="10" data-test-mirror="1"/>',
      icon: '<rect x="-14" y="-5" width="28" height="10" fill="#fef3c7"/>'
    });
    const inPalette = !!document.querySelector('#buildPalette [data-btype="testmirror"]');
    build.comps.push({ id: 'tm1', type: 'testmirror', x: 300, y: 300, angle: 0, ...BUILD_TYPES.testmirror });
    drawBuild();
    const g = document.querySelector('[data-comp="tm1"]');
    return {
      before, after: document.querySelectorAll('#buildPalette .pcell').length,
      inPalette, marker: !!g && !!g.querySelector('[data-test-mirror]')
    };
  });
  ok('光学注册后元件库多一格', regO.after === regO.before + 1 && regO.inPalette, JSON.stringify(regO));
  ok('光学注册元件画法生效', regO.marker);

  ok('无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
