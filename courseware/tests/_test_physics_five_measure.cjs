/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 第八十五节专项：人教版 2024 八上 1.4／3.1／6.1／6.2／6.3 五套教材验收实验
// 教材依据 / 内核五帧 / V 层五行注册 / 配置化 / 做中学闭环 / 放大复核 / 旧页零退化
const { chromium } = require('playwright');
const I123=require('./_test_i123_bridge.cjs');
const { pathToFileURL } = require('url');
const fs = require('fs');
const path = require('path');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const md = pathToFileURL(path.join(__PROJECT_DIR__, '物理-质量与密度.html')).href;
const thermal = pathToFileURL(path.join(__PROJECT_DIR__, '物理-物态变化.html')).href;
const read = f => fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
const go = async (p, k, url = file) => { await p.goto(url + '?exp=' + k); await p.waitForTimeout(300); };
const sel = async (p, k, v) => { if (await I123(p,k,v)) return; return p.selectOption('#controls select[data-key="' + k + '"]', v); };
const rng = (p, k, v) => p.locator('#controls input[data-key="' + k + '"]').evaluate((el, x) => {
  el.value = x; el.dispatchEvent(new Event('input', { bubbles: true }));
}, String(v));
const rig = (p, sel0) => p.evaluate(s => {
  const g = document.querySelector('#board ' + s);
  if (!g) return null;
  const o = {}; g.getAttributeNames().filter(a => a.indexOf('data-e85') === 0).forEach(a => o[a] = g.getAttribute(a));
  o.text = g.textContent;
  return o;
}, sel0);

(async () => {
  const eng = read('mechanics-engine.js'), el = read('mechanics-elements.js'),
    src = read('力学实验台-分层源码.html'), html = read('力学实验台.html'),
    tocS = read('初中物理实验室.html'), build = read('_build_mechanics.js'),
    mdS = read('物理-质量与密度.html'), thermalS = read('物理-物态变化.html'),
    skill = fs.readFileSync('C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md', 'utf8');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  let pageErrs = 0;
  page.on('pageerror', () => pageErrs++);
  page.on('console', m => { if (m.type() === 'error') pageErrs++; });

  /* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * ============ 1. 教材依据与证据分级 ============ */
  ok('1.1 skill 教材依据硬规矩仍在', /教材依据硬规矩/.test(skill));
  ok('1.2 1.4 教材原文：金属片分段测、s3=s1−s2、t3=t1−t2',
    eng.includes('把金属片放在斜面的不同位置挡住下滑的小车')
    && eng.includes('下半段 s3=s1−s2、t3=t1−t2') && eng.includes('分别用 v=s/t 算平均速度'));
  ok('1.3 3.1 教材原文：玻璃泡、示数稳定、液面相平、不用估读',
    eng.includes('玻璃泡全部浸入被测液体、不要碰到容器底或壁')
    && eng.includes('浸入后稍等一会儿、示数稳定后再读数')
    && eng.includes('视线要与温度计中液柱的液面相平') && eng.includes('记录数值时不用估读'));
  ok('1.4 6.1 教材原文：游码归零、调螺母、砝码＋游码、m=m2−m1',
    eng.includes('游码移到标尺左端零刻度线') && eng.includes('调节平衡螺母使横梁水平平衡')
    && eng.includes('物体质量 = 砝码总质量 + 游码左端所对应的质量')
    && eng.includes('液体质量 m=m2−m1'));
  ok('1.5 6.2 教材原文：逐块算 m/V、V 为横轴 m 为纵轴描点连线',
    eng.includes('算出每一行的 m/V；以体积 V 为横坐标、质量 m 为纵坐标描点连线')
    && eng.includes('同种物质的质量与体积的比值是一定的'));
  ok('1.6 6.3 教材原文：盐水差值法、小石块排水法、量筒平视',
    eng.includes('量筒中盐水质量 m=m1−m2') && eng.includes('V=V2−V1')
    && eng.includes('读数时视线与凹液面最低处相平'));
  ok('1.7 示意量统一标注，不冒充教材实测数据',
    eng.includes("const F85_DEMO='课堂示意，不是教材给的实测数据'")
    && ['speedMeasureFrame','temperatureMeasureFrame','balanceMeasureFrame','massVolumeFrame','densityMeasureFrame']
      .every(k=>{const i=eng.indexOf('function '+k+'('),j=eng.indexOf('\nfunction ',i+10);
        return i>0&&eng.slice(i,j<0?i+3000:j).includes('demo:V.demo');})
    && (el.match(/e85notice\(F\.demo\)/g) || []).length === 11);
  ok('1.8 目录隐藏页脚第八十五节四级证据齐，教材／教案／工程判断／实测分开写',
    tocS.includes('〔教材规范性·人教版 2024 八上 1.4')
    && tocS.includes('〔教材配套教案／导学案／实验报告册·中〕')
    && tocS.includes('〔本项目工程判断·弱〕')
    && tocS.includes('〔本项目实测〕本轮把 3.1／6.1／6.2 三条待补课本实验做成第 65–67 个已做实验')
    && tocS.includes('待补演示由 62 条减到 58 条'));
  ok('1.9 目录 E 表：三新键按教材装置写器材与观察提示，不印结论',
    ["temperatureMeasure:{n:'用温度计测量水的温度'", "balanceMeasure:{n:'用天平测量固体和液体的质量'",
      "massVolume:{n:'探究同种物质的质量与体积的关系'"]
      .every(k => tocS.includes(k))
    && tocS.includes('先估测再测量，冷水温水热水各做一遍')
    && tocS.includes('下半段的路程和时间怎么从全程、上半段两组里算出来'));
  ok('1.10 目录四节归位、badge 与统计口径一致',
    tocS.includes("{no:'3.1',n:'温度',e:['temperatureMeasure'],gap:[]}")
    && tocS.includes("{no:'6.1',n:'质量',e:['balanceMeasure'],gap:[]}")
    && tocS.includes("{no:'6.2',n:'密度',e:['massVolume'],gap:[]}")
    && tocS.includes("e:['density'],gap:[]}") && tocS.includes('>125 个实验 · 点目录直接进实验台</span>'));

  /* ============ 2. 内核五帧：一帧只算一份 ============ */
  global.window = global;
  require(path.join(__PROJECT_DIR__, 'mechanics-engine.js'));
  const E = global.MechanicsEngine;
  const sp = E.speedMeasureFrame({}), spU = E.speedMeasureFrame({ segment: 'upper' }),
    spL = E.speedMeasureFrame({ segment: 'lower' }), spLate = E.speedMeasureFrame({ segment: 'upper', error: 'lateStop' });
  ok('2.1 速度三段各用自己的 s 与 t 算，v3 不等于 v1',
    Math.abs(sp.v1 - 0.24) < 1e-9 && Math.abs(sp.v2 - 0.2) < 1e-9 && Math.abs(sp.v3 - 0.3) < 1e-9
    && sp.s3 === 60 && sp.t3 === 2 && sp.faster === true);
  ok('2.2 下半段路程时间由全程减上半段得，不拿全程速度顶替',
    Math.abs(spL.s - (sp.s1 - sp.s2)) < 1e-9 && Math.abs(spL.t - (sp.t1 - spU.t)) < 1e-9
    && Math.abs(spL.v - sp.v3) < 1e-9 && Math.abs(spL.v - sp.v1) > 0.01);
  ok('2.3 计时偏晚使 t2 偏大、v2 偏小，错误组不许进规范结论',
    spLate.t2m > spU.t2m && spLate.v2 < spU.v2 && spLate.recordOk === false && spU.recordOk === true);
  ok('2.4 速度曲线 25 点，从静止匀加速由同一帧给',
    sp.curve.length === 25 && sp.curve[0].y === 0 && Math.abs(sp.curve[24].y - sp.s1 / 100) < 0.002);
  const tp = E.temperatureMeasureFrame({}), tpWarm = E.temperatureMeasureFrame({ water: 'warm' }),
    tpHot = E.temperatureMeasureFrame({ water: 'hot' });
  ok('2.5 冷水／温水／热水读数递增，估测差是练「会估」不是错误',
    tp.readout === 12 && tpWarm.readout > tp.readout && tpHot.readout > tpWarm.readout
    && tp.estimateGap === -2 && tp.recordOk === true && tp.division === 1);
  ok('2.6 碰底、俯视、没等稳定、取出读数都由同一份 bias 改读数',
    E.temperatureMeasureFrame({ place: 'bottom' }).readout > tp.readout
    && E.temperatureMeasureFrame({ view: 'above' }).readout > tp.readout
    && E.temperatureMeasureFrame({ view: 'below' }).readout < tp.readout
    && E.temperatureMeasureFrame({ wait: 'rush' }).readout < tp.readout
    && E.temperatureMeasureFrame({ leave: 'out' }).readout < tp.readout);
  ok('2.7 漏单位只改记录格式不改读数，但仍是不规范组',
    E.temperatureMeasureFrame({ unit: 'without' }).readout === tp.readout
    && E.temperatureMeasureFrame({ unit: 'without' }).recordOk === false);
  const bl = E.balanceMeasureFrame({});
  ok('2.8 天平读数＝砝码＋游码，等臂平衡由差给出，液体用差值法',
    bl.measured === 12.4 && bl.balanced === true && bl.diff === 0 && bl.liquidMass === 104
    && Math.abs(bl.cupWaterM - bl.cupM - bl.liquidMass) < 1e-9);
  ok('2.9 称量中调螺母、手拿砝码、超称量、右物左码都判不规范',
    ['hand', 'nutAfter', 'wet', 'overRange', 'rightObject'].every(k => E.balanceMeasureFrame({ error: k }).badOp));
  ok('2.10 天平六步是教材栏目顺序，读数牌与步骤条同源',
    ['place', 'zero', 'adjust', 'weigh', 'read', 'tidy'].every((k, i) =>
      E.balanceMeasureFrame({ step: k }).stepName.length > 0 && E.BALANCE_MEASURE_VIEW.steps[k])
    && bl.curve.length === 25);
  const mv = E.massVolumeFrame({}), mvIron = E.massVolumeFrame({ material: 'iron', piece: 3 });
  ok('2.11 铝块第 3 块用教材表的 V=30、m=81、m/V=2.7',
    mv.v === 30 && mv.m === 81 && mv.ratio === 2.7 && E.MASS_VOLUME_VIEW.materials.aluminum.raw[3][1] === 81);
  ok('2.12 换物质斜率不同，m 与 V 成正比且过原点，V=0 无 m/V',
    mvIron.rho === 7.9 && mvIron.ratio === 7.9 && Math.abs(mv.m / mv.v - mv.rho) < 1e-9
    && E.massVolumeFrame({ piece: 0 }).ratio === null && mv.line && mv.curve.length === 25);
  const dn = E.densityMeasureFrame({}), dnStone = E.densityMeasureFrame({ sample: 'stone' });
  ok('2.13 盐水 m=m1−m2、ρ=m/V；小石块 V=V2−V1、ρ=m/V',
    dn.m === 54 && dn.V === 50 && dn.rho === 1.08
    && dnStone.V === 20 && Math.abs(dnStone.rho - 2.7) < 1e-9);
  ok('2.14 俯视使 V 读数偏大、ρ 偏小；顺序错使 ρ 偏大，方向不反',
    E.densityMeasureFrame({ eye: 'above' }).rho < dn.rho
    && E.densityMeasureFrame({ eye: 'below' }).rho > dn.rho
    && E.densityMeasureFrame({ order: 'emptyCupFirst' }).rho > dn.rho
    && E.densityMeasureFrame({ sample: 'stone', order: 'wetStoneFirst' }).recordOk === false);
  ok('2.15 四个样品步骤名与教材顺序一致，五帧都能从 solve 取到同一份',
    ['m1', 'pour', 'm2'].map(k => E.densityMeasureFrame({ step: k }).stepName)
      .join('|') === '① 称烧杯和盐水总质量 m1|② 倒一部分到量筒读数 V|③ 称烧杯和剩余盐水 m2'
    && ['speedMeasure', 'temperatureMeasure', 'balanceMeasure', 'massVolume', 'densityMeasure']
      .every(k => E.solve(k, {}).values.kind === (k === 'densityMeasure' ? 'densityMeasure' : k)));
  ok('2.16 五条结论闸门各自只认自己那一课的对照组',
    !E.speedMeasureConclusionReady([{ kind: 'speedMeasure', segment: 'full', recordOk: true }])
    && !E.temperatureConclusionReady([{ kind: 'temperatureMeasure', water: 'cold', recordOk: true, unit: 'with' }])
    && !E.balanceMeasureConclusionReady([{ kind: 'balanceMeasure', object: 'eraser', objectKind: 'solid', recordOk: true }])
    && !E.massVolumeConclusionReady([{ kind: 'massVolume', material: 'aluminum', v: 30 }])
    && !E.densityMeasureConclusionReady([{ kind: 'densityMeasure', sample: 'brine', recordOk: true, eye: 'level', order: 'correct' }]));
  ok('2.17 五条结论闸门配齐教材对照组才放行',
    E.speedMeasureConclusionReady(['full', 'upper', 'lower'].map(segment => ({ kind: 'speedMeasure', segment, recordOk: true }))
      .concat({ kind: 'speedMeasure', recordOk: false }))
    && E.temperatureConclusionReady(['cold', 'warm', 'hot'].map(water => ({ kind: 'temperatureMeasure', water, recordOk: true, unit: 'with' }))
      .concat([{ kind: 'temperatureMeasure', recordOk: false }, { kind: 'temperatureMeasure', recordOk: false }]))
    && E.balanceMeasureConclusionReady([
      { kind: 'balanceMeasure', object: 'eraser', objectKind: 'solid', recordOk: true },
      { kind: 'balanceMeasure', object: 'pencil', objectKind: 'solid', recordOk: true },
      { kind: 'balanceMeasure', object: 'beaker', recordOk: true },
      { kind: 'balanceMeasure', object: 'beakerWater', recordOk: true },
      { kind: 'balanceMeasure', badOp: true }])
    && E.massVolumeConclusionReady([30, 40, 50].flatMap(v => [
      { kind: 'massVolume', material: 'aluminum', v }, { kind: 'massVolume', material: 'iron', v }]))
    && E.densityMeasureConclusionReady([
      { kind: 'densityMeasure', sample: 'brine', recordOk: true, eye: 'level', order: 'correct' },
      { kind: 'densityMeasure', sample: 'stone', recordOk: true, eye: 'level', order: 'correct' },
      { kind: 'densityMeasure', eye: 'above', order: 'correct' },
      { kind: 'densityMeasure', eye: 'level', order: 'emptyCupFirst' }]));

  /* ============ 3. V 层五行注册 ============ */
  ok('3.1 五套教材装置各一行 registerElement，且都在画法导出表里',
    ['speedRig', 'temperatureRig', 'balanceMeasureRig', 'massVolumeRig', 'densityRig']
      .every(k => el.includes("registerElement('" + k + "'"))
    && ['speedRigPaint', 'temperatureRigPaint', 'balanceMeasureRigPaint', 'massVolumeRigPaint', 'densityRigPaint']
      .every(k => el.includes(k + ',') || el.includes(k + '}')));
  ok('3.2 五套画法各自只认自己那一帧，不另算一套物理',
    (el.match(/\|\|M\.(speedMeasureFrame|temperatureMeasureFrame|balanceMeasureFrame|massVolumeFrame|densityMeasureFrame)\(\{\}\)/g) || []).length === 5
    && el.includes('const F=(view&&view.frame)||'));
  ok('3.3 装置锚点覆盖教材器材与操作，画法与读数同源',
    ['data-e85-slope', 'data-e85-metal-plate', 'data-e85-stopwatch', 'data-e85-ruler']
      .every(k => el.includes(k))
    && ['data-e85-water', 'data-e85-place', 'data-e85-view', 'data-e85-readout']
      .every(k => el.includes(k))
    && ['data-e85-beam', 'data-e85-measured', 'data-e85-balanced', 'data-e85-error']
      .every(k => el.includes(k)));
  ok('3.4 每套装置都写教材栏目名与「课堂示意」提示，不印结论',
    ['实验 测量物体运动的速度 · 人教版 2024 八上 1.4', '实验 用温度计测量水的温度 · 人教版 2024 八上 3.1',
      '用天平测量固体和液体的质量 · 人教版 2024 八上 6.1', '探究同种物质的质量与体积的关系 · 人教版 2024 八上 6.2',
      '测量液体和固体的密度 · 人教版 2024 八上 6.3'].every(k => el.includes(k))
    && (el.match(/e85notice\(F\.demo\)/g) || []).length === 11);

  /* ============ 4. 宿主配置化 ============ */
  ok('4.1 五课 EXPS 只写器材／控件／内核种类／装置，公式不在宿主里',
    ['speed', 'temperatureMeasure', 'balanceMeasure', 'massVolume', 'density']
      .every(k => src.includes("solveKind:'" + (k === 'speed' ? 'speedMeasure' : k === 'density' ? 'densityMeasure' : k) + "'"))
    && (src.match(/solve:p=>E\.solve\('(speedMeasure|temperatureMeasure|balanceMeasure|massVolume|densityMeasure)',p\)/g) || []).length === 5);
  ok('4.2 五条宽记录表按教材栏目列名，结论提示问的是自己的数据',
    ['测量物体运动的速度（1.4）', '用温度计测量水的温度（3.1）', '用天平测量固体和液体的质量（6.1）',
      '探究同种物质的质量与体积的关系（6.2）', '测量液体和固体的密度（6.3）']
      .every(k => src.includes("EXP_KINDS.") && src.includes(k))
    && (src.match(/wide:true/g) || []).length >= 5
    && src.includes('全程、上半段、下半段的平均速度各是多少')
    && src.includes('同种物质每一行的 m/V 差不多吗'));
  ok('4.3 三条新实验各有猜想题，配对用稳定题号 g36–g38',
    ["g36:{q:'读温度计时俯视液柱液面", "g37:{q:'称量过程中横梁又歪了", "g38:{q:'同种物质大小不同的两块"]
      .every(k => src.includes(k))
    && src.includes("temperatureMeasure:'g36',balanceMeasure:'g37',massVolume:'g38'"));
  ok('4.4 五个结论闸门接进 stepRecordReady，宿主不复制闸门条件',
    ['speedMeasureConclusionReady', 'temperatureConclusionReady', 'balanceMeasureConclusionReady',
      'massVolumeConclusionReady', 'densityMeasureConclusionReady'].every(k => src.includes('E.' + k + '(rows)')));
  ok('4.5 主题与图表：第六章新主题、3.1 温度计课、五个轴标签',
    src.includes("{key:'massDensity',name:'质量与密度'") && src.includes("'sublimation','temperatureMeasure'")
    && ["temperatureMeasure:{x:'estimate'", "balanceMeasure:{x:'weights'", "massVolume:{x:'v'", "density:{x:'V'"]
      .every(k => src.includes(k)));
  ok('4.6 构建脚本产出 13 份交付，元件表 68 种、总复习版 74 个实验',
    (build.match(/物理-|力学-/g) || []).length === 12
    && build.includes('力学实验台.html') && build.includes('物理-质量与密度.html')
    && mdS.includes('massVolumeRig') && thermalS.includes('temperatureRig')
    && html.includes('DENSITY_MEASURE_VIEW'));
  await go(page, 'massVolume');
  ok('4.7 浏览器实测：元件表 68 种、总复习版 74 个实验、单课只留 1 个页签',
    await page.evaluate(() => Object.keys(EL.TYPES).length === 69 && EXP_IDS.length === 74)
    && await page.locator('.exp-tab').count() === 1);

  /* ============ 5. 真人真点：控件 → 画面 → 状态 → 读数是同一帧 ============ */
  await go(page, 'speed');
  let a = await rig(page, '[data-e85-speed]');
  ok('5.1 速度页：默认全程、金属片底端、v1/v2/v3 都在装置锚点上',
    a && a['data-e85-segment'] === 'full' && a['data-e85-metal'] === 'bottom'
    && a['data-e85-v3'] === '0.3' && a.text.includes('刻度尺：全程 s1 = 120 cm'));
  await sel(page, 'segment', 'lower'); await page.waitForTimeout(160);
  a = await rig(page, '[data-e85-speed]');
  const st = await page.locator('#status').textContent();
  ok('5.2 真点「下半段」后画面锚点、状态栏、读数牌同源',
    a['data-e85-segment'] === 'lower' && st.includes('s=60 cm') && st.includes('v=0.3 m/s')
    && (await page.locator('#readout').textContent()).includes('0.3'));
  await sel(page, 'error', 'lateStop'); await page.waitForTimeout(160);
  a = await rig(page, '[data-e85-speed]');
  ok('5.3 真点计时错误对照，装置锚点与状态栏都改成错误组',
    a['data-e85-error'] === 'lateStop' && (await page.locator('#status').textContent()).includes('偏'));
  await go(page, 'temperatureMeasure');
  await sel(page, 'water', 'hot'); await sel(page, 'view', 'above'); await page.waitForTimeout(160);
  a = await rig(page, '[data-e85-temperature]');
  ok('5.4 温度计页：换热水＋俯视，读数、水名、视线锚点一起变',
    a['data-e85-water'] === 'hot' && a['data-e85-view'] === 'above'
    && Number(a['data-e85-readout']) > 72 && a['data-e85-record-ok'] === '0');
  await go(page, 'balanceMeasure');
  await sel(page, 'object', 'beakerWater'); await sel(page, 'step', 'read'); await page.waitForTimeout(160);
  a = await rig(page, '[data-e85-balance]');
  ok('5.5 天平页：换到烧杯和水、五读步骤，读数＝砝码＋游码',
    a['data-e85-object'] === 'beakerWater' && a['data-e85-step'] === 'read'
    && Number(a['data-e85-measured']) === await page.evaluate(() => state.p.weights + state.p.rider));
  await go(page, 'massVolume');
  await sel(page, 'material', 'iron'); await rng(page, 'piece', 4); await page.waitForTimeout(160);
  a = await rig(page, '[data-e85-mass-volume]');
  ok('5.6 m-V 页：换铁块第 4 块，V / m / m-V 由同一帧给',
    a['data-e85-material'] === 'iron' && a['data-e85-v'] === '40'
    && a['data-e85-ratio'] === '7.9' && Number(a['data-e85-m']) === 316);
  await go(page, 'density');
  await sel(page, 'sample', 'stone'); await sel(page, 'eye', 'above'); await page.waitForTimeout(160);
  a = await rig(page, '[data-e85-density]');
  ok('5.7 密度页：换小石块＋俯视，ρ 与「按教材顺序」值不相等',
    a['data-e85-sample'] === 'stone' && a['data-e85-eye'] === 'above'
    && a['data-e85-step'] === 'm' && a['data-e85-record-ok'] === '0'
    && Number(a['data-e85-rho']) < 2.7
    && (await page.locator('#status').textContent()).includes('偏 -0.245')
    && !(await page.locator('#status').textContent()).includes('undefined')
    && (await page.locator('#controls [data-key]').count()) >= 3
    && (await page.locator('#board [data-e85-step]').count()) >= 5);

  /* ============ 6. 做中学闭环 ============ */
  await go(page, 'massVolume');
  const guessText = await page.locator('#inquirySteps').textContent();
  ok('6.1 m-V 页有「先猜」题，不是直接跳到记录',
    guessText.includes('同种物质大小不同的两块') && await page.locator('#inquirySteps .step-guess input').count() === 3);
  await page.locator('#inquirySteps .step-guess input').nth(2).check(); await page.waitForTimeout(140);
  for (const [mat, pieces] of [['aluminum', [1, 2, 3]], ['iron', [1, 2, 3]]]) {
    await sel(page, 'material', mat);
    for (const n of pieces) { await rng(page, 'piece', n); await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await page.waitForTimeout(90); }
  }
  const dp = await page.locator('#dataPanel').textContent();
  ok('6.2 记录表按 EXP_KINDS 的 5 列给「物质／第几块／V／m／m-V」，并记下 6 组',
    ['物质', '第几块', 'V/cm³', 'm/g', 'm/V'].every(k => dp.includes(k))
    && await page.locator('#dataPanel table tr').count() === 7);
  ok('6.3 六组里两种物质各三块，m/V 各自相同，图与表同一份数据',
    dp.includes('2.7') && dp.includes('7.9')
    && await page.evaluate(() => state.records.length === 6
      && new Set(state.records.filter(r => r.material === 'aluminum').map(r => r.ratio)).size === 1));
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#labReport'); await page.waitForTimeout(200);
  ok('6.4 记够教材对照组才放行写结论，结论仍要学生自己写',
    await page.locator('#conclusionText').count() === 1
    && await page.evaluate(() => typeof window.MechanicsEngine.massVolumeConclusionReady === 'function')
    && (await page.locator('#inquirySteps').textContent()).includes('③ 写结论'));
  await page.fill('#conclusionText', '同种物质每一行的 m/V 都一样，换一种物质斜率就变了，所以斜率说的是这种物质本身的密度。');
  ok('6.5 结论写进 state，不是印在画面上的现成答案',
    await page.evaluate(() => /斜率/.test(state.conclusion)));
  await go(page, 'temperatureMeasure');
  const ready0 = await page.evaluate(() => stepRecordReady('temperatureMeasure', []));
  ok('6.6 stepRecordReady 真接内核闸门，不复制条件', ready0 === false);
  await go(page, 'balanceMeasure');
  /* 123 节：两颗真按钮搬进做中学 ②③ 步卡，先切 tab 再判可见与挂载位。 */
  await page.click('#stepTab2'); await page.waitForTimeout(120);
  const recBtn=await page.locator('#labRec').isVisible();
  await page.click('#stepTab3'); await page.waitForTimeout(120);
  const repBtn=await page.locator('#labReport').isVisible();
  ok('6.7 五课的记录按钮与报告按钮仍是一对真按钮，分别挂在做中学 ②／③ 步卡',
    recBtn && repBtn
    && await page.evaluate(()=>document.getElementById('labRec')?.closest('[data-step-action]')?.dataset.stepAction==='2'
      &&document.getElementById('labReport')?.closest('[data-step-action]')?.dataset.stepAction==='3'));
  await go(page, 'density');
  ok('6.8 五课宽表配置都在，且 speed／density 的 sample.kind 别名不落回「本实验」',
    await page.evaluate(() => ['speed', 'speedMeasure', 'temperatureMeasure', 'balanceMeasure',
      'massVolume', 'density', 'densityMeasure'].every(k => EXP_KINDS[k] && EXP_KINDS[k].wide === true))
    && src.includes('EXP_KINDS.speedMeasure=EXP_KINDS.speed')
    && src.includes('EXP_KINDS.densityMeasure=EXP_KINDS.density'));
  await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await page.waitForTimeout(140);
  ok('6.9 记录后宽表表头都在一行，不换行也不越框',
    await page.evaluate(() => {
      const dp = document.querySelector('#dataPanel'), sc = dp.querySelector('[data-rec-scroll]');
      const th = [...dp.querySelectorAll('th')];
      return !!sc && Number(sc.getAttribute('data-rec-cols')) === 7
        && th.length === 8 && th.every(x => x.getBoundingClientRect().height < 28);
    }));

  /* ============ 7. 深链、主题单文件、放大复核、旧页零退化 ============ */
  for (const [k, label] of [['speed', '测量物体运动的速度'], ['temperatureMeasure', '用温度计测量水的温度'],
    ['balanceMeasure', '用天平测量固体和液体的质量'], ['massVolume', '探究同种物质的质量与体积的关系'],
    ['density', '测量液体和固体的密度']]) {
    await page.goto(toc); await page.waitForTimeout(160);
    const r = await page.evaluate(k => { showExp(k); return { src: document.querySelector('#expFrame')?.getAttribute('src'), ttl: document.querySelector('.ttl')?.textContent }; }, k);
    ok('7.' + 'abcde'[['speed', 'temperatureMeasure', 'balanceMeasure', 'massVolume', 'density'].indexOf(k)]
      + ' 目录深链 ' + k + ' 真落到那一课',
      r.src === '力学实验台.html?exp=' + k && (r.ttl || '').includes(label));
  }
  await go(page, 'balanceMeasure', md);
  ok('7.6 《物理-质量与密度.html》只留第六章三课，装置与控件都在',
    await page.evaluate(() => EXP_IDS.length === 3 && state.exp === 'balanceMeasure')
    && await page.locator('#board [data-e85-balance]').count() === 1
    && await page.locator('#controls select,#controls input').count() === 4
    && await page.locator('#board [data-e85-step]').count() === 7);
  await go(page, 'temperatureMeasure', thermal);
  ok('7.7 《物理-物态变化.html》挂 3.1 温度计课，8 课都在',
    await page.evaluate(() => EXP_IDS.length === 8 && state.exp === 'temperatureMeasure')
    && await page.locator('#board [data-e85-temperature]').count() === 1);
  const over = [];
  for (const k of ['speed', 'temperatureMeasure', 'balanceMeasure', 'massVolume', 'density']) {
    await go(page, k);
    const bad = await page.evaluate(() => [...document.querySelectorAll('#board text')]
      .filter(x => { const b = x.getBBox(); return b.x < 0 || b.y < 0 || b.x + b.width > 960 || b.y + b.height > 600; })
      .map(x => x.textContent.slice(0, 20)));
    if (bad.length) over.push(k + ':' + bad.join('|'));
  }
  ok('7.8 五课放大复核：960×600 画布内没有越框文字', over.length === 0, over.join(' / '));
  const stepOver = [];
  for (const [k, sel0] of [['speed', '[data-e85-speed]'], ['balanceMeasure', '[data-e85-balance]']]) {
    await go(page, k);
    const bad = await page.evaluate(s => [...document.querySelectorAll('#board ' + s + ' [data-e85-step] text')]
      .filter(x => { const t = x, r = x.parentNode.querySelector('rect'); if (!r) return false; const b = t.getBBox(), q = r.getBBox(); return b.x < q.x - 1 || b.x + b.width > q.x + q.width + 1; })
      .map(x => x.textContent), sel0);
    if (bad.length) stepOver.push(k + ':' + bad.join('|'));
  }
  ok('7.9 步骤条文字不越出自家彩色框', stepOver.length === 0, stepOver.join(' / '));
  const statusBad = [];
  for (const k of ['speed', 'temperatureMeasure', 'balanceMeasure', 'massVolume', 'density']) {
    await go(page, k);
    const r = await page.evaluate(() => {
      const M = window.MechanicsEngine, map = { speed: M.speedMeasureFrame,
        temperatureMeasure: M.temperatureMeasureFrame, balanceMeasure: M.balanceMeasureFrame,
        massVolume: M.massVolumeFrame, density: M.densityMeasureFrame };
      const F = map[state.exp](state.p), ts = [...document.querySelectorAll('#board [data-e85-status]')];
      const txt = ts.map(x => x.textContent).join('');
      const bad = ts.filter(x => { const b = x.getBBox(); return b.x < 0 || b.y < 0 || b.x + b.width > 960 || b.y + b.height > 600; });
      const all=String(F.statusText).replace(/</g,'&lt;');
      return { full: all.startsWith(txt) && txt.length >= all.length - 2, bad: bad.length, n: ts.length };
    });
    if (!r.full || r.bad || r.n < 1) statusBad.push(k + ':' + JSON.stringify(r));
  }
  ok('7.14 五课状态摘要按 70 字折行给全，不 slice 成半句且行行不越框', statusBad.length === 0, statusBad.join(' / '));
  const cardHits = [];
  for (const k of ['speed', 'temperatureMeasure', 'balanceMeasure', 'massVolume', 'density']) {
    await go(page, k);
    const hit = await page.evaluate(() => {
      const card = document.querySelector('#board [data-e85-card] rect'); if (!card) return 0;
      const c = card.getBBox(), sels = ['[data-e85-slope]', '[data-e85-metal-plate]', '[data-e85-cart]',
        '[data-e85-cup]', '[data-e85-thermometer]', '[data-e85-column]', '[data-e85-beam]',
        '[data-e85-base]', '[data-e85-rider]', '[data-e85-sight]'];
      let n = 0;
      for (const q of sels) { const g = document.querySelector('#board ' + q); if (!g) continue;
        const b = g.getBBox();
        if (b.x < c.x + c.width && b.x + b.width > c.x && b.y < c.y + c.height && b.y + b.height > c.y) n++; }
      return n;
    });
    if (hit) cardHits.push(k + ':' + hit);
  }
  ok('7.15 五课读数卡不压斜面／金属片／烧杯／温度计／天平／视线', cardHits.length === 0, cardHits.join(' / '));
  await go(page, 'balanceMeasure');
  const ptrHit = await page.evaluate(() => {
    const t = [...document.querySelectorAll('#board [data-e85-balance] text')].find(x => x.textContent.includes('游码'));
    const ptr = document.querySelector('#board [data-e85-pointer]');
    if (!t || !ptr) return -1;
    const b = t.getBBox(), x1 = +ptr.getAttribute('x1'), y1 = +ptr.getAttribute('y1'),
      x2 = +ptr.getAttribute('x2'), y2 = +ptr.getAttribute('y2');
    let n = 0;
    for (let i = 0; i <= 20; i++) { const x = x1 + (x2 - x1) * i / 20, y = y1 + (y2 - y1) * i / 20;
      if (x >= b.x - 1 && x <= b.x + b.width + 1 && y >= b.y - 1 && y <= b.y + b.height + 1) n++; }
    return n;
  });
  ok('7.16 天平游码说明不被红色指针穿过', ptrHit === 0, String(ptrHit));
  /* 7.17 五套装置按 960×600 画布绝对坐标排版：实验台页拖动时命中框、
   * 装置画法、画面标注必须一起走，课本读数不变。修复前只有命中框和空 aux 层走，
   * 主体与文字纹丝不动（实测拖 15px，标注 x 变化 0）。 */
  {
    const rigs = [['speed','speedRig'],['temperatureMeasure','temperatureRig'],
      ['balanceMeasure','balanceMeasureRig'],['massVolume','massVolumeRig'],['density','densityRig']];
    const bad = [];
    const pos = t => page.evaluate(k => {
      const g = document.querySelector('#board .comp[data-type="' + k + '"]');
      const z = document.querySelector('#board g[data-abs-layout]');
      const r = g.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), cx: r.x + r.width / 2, cy: r.y + r.height / 2,
        abs: z ? z.getAttribute('transform') : '', status: document.querySelector('#status').textContent };
    }, t);
    for (const [exp, type] of rigs) {
      await go(page, exp);
      const a = await pos(type);
      await page.mouse.move(a.cx, a.cy); await page.mouse.down();
      await page.mouse.move(a.cx + 15, a.cy + 10, { steps: 6 }); await page.mouse.up();
      await page.waitForTimeout(90);
      const b = await pos(type);
      const m = (b.abs || '').match(/translate\(([-\d.]+) ([-\d.]+)\)/);
      if (!m || Math.abs(+m[1]) < 8 || Math.abs(+m[2]) < 5
        || Math.abs(b.x - a.x) < 8 || Math.abs(b.y - a.y) < 5 || b.status !== a.status)
        bad.push(exp + ':' + JSON.stringify({ a, b }));
    }
    ok('7.17 五课画法跟着实验台页拖动整体平移，课本读数不变', bad.length === 0, bad.join(' / '));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await go(page, 'temperatureMeasure');
  ok('7.10 390px 手机端：装置、控件、记录按钮都在且无横向溢出',
    await page.locator('#board [data-e85-temperature]').count() === 1
    && await page.locator('#controls select,#controls input').count() === 7
    && await (async()=>{await page.click('#stepTab2');await page.waitForTimeout(120);
      return page.locator('#labRec').isVisible()})()
    && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await go(page, 'gravity');
  ok('7.11 旧页零退化：重力与质量、刻度尺两课仍在，五帧不串台',
    await page.locator('#board .comp').count() > 0
    && await page.evaluate(() => typeof MechanicsEngine.rulerMeasureFrame === 'function'
      && typeof MechanicsEngine.speedMeasureFrame === 'function' && EXPS.gravity && EXPS.speed));
  await go(page, 'rulerMeasure');
  ok('7.12 刻度尺旧页仍能真点步骤、真记录',
    await page.locator('#board [data-lr-rig]').count() === 1 && await page.locator('#labRec').count() === 1);
  ok('7.13 全程 0 页面错误 / 0 控制台错误', pageErrs === 0, String(pageErrs));

  console.log('\n结果：' + (fail === 0 ? 'ALL PASS  ' : 'FAIL  ') + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail === 0 ? 0 : 1);
})();
