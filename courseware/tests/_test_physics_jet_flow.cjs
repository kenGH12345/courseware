/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「流体压强与流速 → 单杯侧壁开孔」专项（人教版八下 9.2 液体压强）
 *
 * 本轮改动：用户点名的《流体压强与流速的关系》那一页整页换成「一只杯子、
 * 侧壁下方一个孔、孔高不变、只调液面高度」；上一轮另开的三杯页撤掉，
 * 避免两页讲同一件事。旧四装置规则留在内核供教师版复用，不进学生界面。
 *
 * 三格验证：
 * ① 旧题＝7 份交付物零外链、24 实验 / 33 器材 / 24 关 / 24 猜想题、
 *    压强主题 15 实验 13 器材、默认进实验台页、旧实验不退化；
 * ② 新题＝单杯单孔单塞单尺、孔高固定、改 H 落点变、真放水逐帧、
 *    落点真落在刻度尺上、暂停可续、跑完才让记、结论闸门；
 * ③ 反例＝答案不印、旧四装置 DOM 不再出现在这一页、不与 9.4 串场、
 *    没有 NaN 坐标、没有 CSS 假动画、0 页面错误。
 * 判据量真实 DOM / 内核返回值，不靠颜色，也不靠「字符串出现过」当行为验证。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const EL = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
  '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 340)); }
};
const near = (a, b, eps = 0.002) => Math.abs(Number(a) - Number(b)) <= eps;
const ANSWERS = ['液面越高落得越远', '越高越远', '越深越远', '水深越大喷得越远',
  '液面越高，射程越大', '孔处压强大，水喷得远', '流速越大压强越小',
  '流速大的地方压强小', '成正比'];

/* 从画布上量单杯装置的真实几何与这一帧状态 */
const rig = p => p.evaluate(() => {
  const q = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const N = (el, a) => el ? Number(el.getAttribute(a)) : null;
  const g = q('#board [data-jet-rig]'), cup = q('#board [data-jet-cup]');
  const hole = q('#board [data-jet-hole]'), front = q('#board [data-jet-front]');
  const land = q('#board [data-jet-land]'), water = q('#board [data-jet-water]');
  const stream = q('#board [data-jet-stream]'), card = q('#board [data-jet-card-done]');
  return {
    exp: state.exp,
    hasRig: !!g, cupsAttr: g ? g.getAttribute('data-jet-cups') : null,
    cups: all('#board [data-jet-cup]').length,
    U: g ? N(g, 'data-jet-u') : null, done: g ? g.getAttribute('data-jet-done') : null,
    holeH: g ? N(g, 'data-jet-hole-h') : null, fallT: g ? N(g, 'data-jet-fall-t') : null,
    H: cup ? N(cup, 'data-jet-level-h') : null, h: cup ? N(cup, 'data-jet-h') : null,
    R: cup ? N(cup, 'data-jet-r') : null, s: cup ? N(cup, 'data-jet-s') : null,
    drop: cup ? N(cup, 'data-jet-drop') : null,
    waterH: water ? N(water, 'data-jet-water-h') : null,
    holeX: hole ? Number(hole.getAttribute('cx')) : null,
    holeY: hole ? Number(hole.getAttribute('cy')) : null,
    frontX: front ? Number(front.getAttribute('cx')) : null,
    frontY: front ? Number(front.getAttribute('cy')) : null,
    land: land ? { x: N(land, 'data-jet-land-x'), y: N(land, 'data-jet-land-y'),
      R: N(land, 'data-jet-land-r') } : null,
    plugs: all('#board [data-jet-plug]').length,
    rulers: all('#board [data-jet-ruler]').length,
    streams: all('#board [data-jet-stream]').length,
    fronts: all('#board [data-jet-front]').length,
    lands: all('#board [data-jet-land]').length,
    streamPts: stream ? (stream.getAttribute('points') || '').trim().split(/\s+/).length : 0,
    cardDone: card ? N(card, 'data-jet-card-done') : null,
    cardText: card ? card.textContent.trim() : '',
    oldFlow: all('#board [data-flow-rig]').length + all('#board [data-flow-paper]').length
      + all('#board [data-flow-wing]').length + all('#board [data-flow-ball]').length,
    btn: q('#motionBtn') ? q('#motionBtn').textContent : '',
    hint: (q('#motionHint') ? q('#motionHint').textContent : '').trim(),
    status: (q('#status') ? q('#status').textContent : '').trim(),
    readout: (q('#readout') ? q('#readout').textContent : '').trim(),
    controls: (q('#controls') ? q('#controls').textContent : '').trim(),
    ctrlInputs: all('#controls input').length, ctrlSelects: all('#controls select').length,
    toast: (q('#toast') ? q('#toast').textContent : '').trim(),
    rec: q('#recBtn') ? q('#recBtn').textContent : '',
    rows: q('#dataPanel') ? q('#dataPanel').querySelectorAll('tr').length : -1,
    table: (q('#dataPanel') ? q('#dataPanel').textContent : '').trim().slice(0, 420),
    nan: (q('#board') ? q('#board').innerHTML : '').match(/NaN|undefined/g) || [],
    zones: ['#controls', '#status', '#readout', '#board', '#dataPanel', '#inquirySide']
      .map(s => q(s) ? q(s).textContent : '').join(' ')
  };
});
const go = async (p, k) => { await p.evaluate(k => document.querySelector(`[data-exp="${k}"]`).click(), k); await p.waitForTimeout(220); };
const setH = async (p, v) => p.evaluate(v => {
  const n = document.querySelector('#controls input[data-key="H"]');
  if (!n) return false;
  n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true }));
  n.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}, v);
const runWater = async p => {
  await p.evaluate(() => document.querySelector('#motionBtn').click());
  await p.waitForTimeout(350);
  const mid = await rig(p);
  await p.waitForTimeout(1700);
  return { mid, end: await rig(p) };
};
const record = async p => { await p.evaluate(() => document.querySelector('#recBtn').click()); await p.waitForTimeout(220); };
const scan = r => ANSWERS.filter(w => r.zones.includes(w));

(async () => {
  /* ============ ① 旧题：交付物与数量不退化 ============ */
  FILES.forEach(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    ok(`1.1 ${f} 零外链且内联单杯规则／器材／实验`,
      (s.match(/<script src=/g) || []).length === 0
      && ['JET_RULE', 'JET_VIEW', 'jetFrame', 'flowRig', 'fluidFlow', 'jetConclusionReady',
        'cupCount', '拔塞放水'].every(k => s.includes(k))
      && !s.includes("registerElement('jetRig'") && !s.includes('jetFlow:{'),
      (s.match(/<script src=/g) || []).length);
  });

  const types = Object.keys(EL.TYPES);
  ok('1.2 元件注册表 69 种：flowRig 一处登记，只暴露 H 与 cups，重复的 jetRig 已撤',
    types.length === 69 && !!EL.TYPES.flowRig && !EL.TYPES.jetRig
    && EL.TYPES.flowRig.solveKind === 'fluidFlow'
    && Object.keys(EL.TYPES.flowRig.props).join(',') === 'H,cups'
    && EL.TYPES.flowRig.def.H === 0.28 && EL.TYPES.flowRig.def.cups === 1
    && !!EL.TYPES.flowRig.desc && !!EL.TYPES.flowRig.paint
    && !!EL.TYPES.flowRig.icon && !!EL.TYPES.flowRig.hit, String(types.length));

  /* ============ ② 内核：同一份公式，默认一杯 ============ */
  const q0 = E.jetParams({}), g = E.JET_VIEW.g, x = E.JET_VIEW.holeH, ppm = E.JET_VIEW.pxPerM;
  ok('2.1 默认一只杯子，孔离桌面同高（控制变量），落地时间只由孔高决定',
    q0.cupCount === 1 && q0.cups.length === 1 && near(q0.level, 0.28, 1e-9)
    && near(q0.fallT, Math.sqrt(2 * x / g), 1e-5)
    && near(q0.cups[0].H - q0.cups[0].h, x, 1e-6), JSON.stringify({ n: q0.cupCount, fallT: q0.fallT }));
  ok('2.2 静压 p=ρgh、出口 v=√(2gh)、射程 R=v·t 都从同一份水深算出',
    q0.cups.every(c => near(c.press, q0.rho * g * c.h, 1)
      && near(c.v, Math.sqrt(2 * g * c.h), 0.0001) && near(c.R, c.v * q0.fallT, 0.0001)),
    JSON.stringify(q0.cups));
  const hLow = E.jetParams({ H: 0.18 }).cups[0], hHigh = E.jetParams({ H: 0.38 }).cups[0];
  ok('2.3 只调液面高度 18→28→38 cm：落点单调变远，孔高与落地时间都不变',
    hLow.R < q0.cups[0].R && q0.cups[0].R < hHigh.R
    && E.jetParams({ H: 0.18 }).holeH === E.jetParams({ H: 0.38 }).holeH
    && E.jetParams({ H: 0.18 }).fallT === E.jetParams({ H: 0.38 }).fallT,
    [hLow.R, q0.cups[0].R, hHigh.R].join(','));
  ok('2.4 逐帧起点在孔口，终帧 s=R、下落＝孔高，落点正好贴桌面',
    (() => {
      const f0 = E.jetFrame({}, 0), f1 = E.jetFrame({}, E.JET_VIEW.duration);
      return f0.jets[0].s === 0 && f0.jets[0].drop === 0 && f1.done
        && near(f1.jets[0].s, q0.cups[0].R, 1e-4)
        && near(f1.jets[0].drop, x, 1e-4) && f1.jets[0].landed;
    })(), JSON.stringify(E.jetFrame({}, E.JET_VIEW.duration).jets));
  ok('2.5 结论闸门：3 组不同水深／落点＋自己写的解释才算过',
    (() => {
      const r = [{ kind: 'fluidFlow', h: .12, R: .17 }, { kind: 'fluidFlow', h: .22, R: .23 },
        { kind: 'fluidFlow', h: .32, R: .28 }];
      return !!E.jetConclusionReady(r, '改液面高度后水深变了，落点也跟着变').ready
        && !E.jetConclusionReady(r, '').ready
        && !E.jetConclusionReady(r.slice(0, 2), '水深和落点都变了').ready
        && !E.jetConclusionReady([r[0], r[0], r[1]], '水深和落点都变了').dataReady;
    })());
  ok('2.6 solve(fluidFlow) 不把落点／规律印成答案，读数只有条件量',
    (() => {
      const s = E.solve('fluidFlow', { H: 0.32 });
      return s.ok && s.values.cups.length === 1 && near(s.values.level, 0.32, 1e-9)
        && ANSWERS.every(w => !s.text.includes(w) && !s.verdict.includes(w))
        && s.verdict.includes('自己写');
    })(), E.solve('fluidFlow', { H: 0.32 }).text.slice(0, 200));
  ok('2.7 JET_RULE 写清教材装置、控制变量、章节归属与〔拓展·理想化〕',
    E.JET_RULE.includes('人教版八下 9.2') && E.JET_RULE.includes('一只装水的杯子')
    && E.JET_RULE.includes('控制变量') && E.JET_RULE.includes('〔拓展·理想化〕')
    && E.JET_RULE.includes('9.2 液体压强') && !E.JET_RULE.includes('越高越远'),
    E.JET_RULE.slice(-140));
  ok('2.8 杯数配置化：传 cups:3 回到三杯教师版，共用同一份公式',
    E.jetParams({ cups: 3 }).cups.length === 3
    && E.jetParams({ cups: 3 }).cups[0].R === E.jetParams({ cups: 3, h1: 0.18 }).cups[0].R
    && E.solve('jetFlow', { cups: 3 }).values.cups.length === 3);
  ok('2.9 射程与液体密度无关，单杯页不该有「换液体」控件',
    near(q0.cups[0].v, Math.sqrt(2 * g * q0.cups[0].h), 1e-4)
    && q0.rho === 1000 && q0.fluidName === '水'
    && !('fluid' in E.JET_VIEW) && !('rho' in E.JET_VIEW)
    && !('fluid' in EL.TYPES.flowRig.props));

  /* ============ ③ 浏览器：整页真的换成单杯 ============ */
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('page:' + e));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(420);

  const base = await p.evaluate(() => ({
    exps: document.querySelectorAll('.exp-tab').length,
    elems: document.querySelectorAll('#buildPalette .pcell').length,
    quests: document.querySelectorAll('.quest').length,
    guesses: document.querySelectorAll('.guess-box').length,
    topics: document.querySelectorAll('.topic-tab').length,
    keys: [...document.querySelectorAll('[data-exp]')].map(x => x.dataset.exp),
    pressureKeys: topicExps('pressure'),
    defaultTab: (document.querySelector('.view.on')?.id || '').replace('view-', ''),
    hasJetTab: !!document.querySelector('[data-exp="jetFlow"]')
  }));
  ok('3.1 总复习版 74 实验 / 69 器材 / 74 关 / 74 猜想题 / 12 主题，默认进实验台页',
    base.exps === 74 && base.elems === 69 && base.quests === 74
    && base.guesses === 74 && base.topics === 13 && base.defaultTab === 'lab',
    JSON.stringify(base));
  ok('3.2 没有重复三杯页 jetFlow；压强主题按 9.1→9.2→9.3→9.4 的教材顺序排列',
    !base.hasJetTab && !base.keys.includes('jetFlow')
    /* 第一百二十七节补齐 9.2／9.3／9.4 后，fluidFlow 不再是全表固定倒数位置。
     * 直接核对压强主题完整顺序，比全局下标更严格，也不依赖其它章新增几课。 */
    && JSON.stringify(base.pressureKeys) === JSON.stringify([
      'pressure', 'plasticBagWater', 'liquidPressure', 'sideHoleJets', 'waterTricks',
      'fluidFlow', 'magdeburg', 'suctionCup', 'testTubeRise', 'bottleCollapse',
      'atmosPressure', 'paperBlow', 'funnelPingpong', 'wingLift', 'boatsSpray'
    ])
    && ['pressure', 'liquidPressure', 'atmosPressure', 'waterTricks', 'fluidFlow']
      .every(k => base.pressureKeys.includes(k)), JSON.stringify(base.pressureKeys));

  await go(p, 'fluidFlow');
  const idle = await rig(p);
  ok('3.3 首屏只有一只杯子、一个孔、一个塞子、一把刻度尺，孔高 6 cm',
    idle.hasRig && idle.cupsAttr === '1' && idle.cups === 1
    && idle.plugs === 1 && idle.rulers === 1 && idle.holeH === 0.06,
    JSON.stringify({ cups: idle.cups, plugs: idle.plugs, rulers: idle.rulers, holeH: idle.holeH }));
  ok('3.4 唯一的控件是「液面高度 H」，没有旧四装置的装置／流体／速度下拉',
    idle.ctrlInputs === 1 && idle.ctrlSelects === 0
    && idle.controls.includes('液面高度 H') && !idle.controls.includes('吹气')
    && !idle.controls.includes('装置') && !idle.controls.includes('流体'), idle.controls);
  ok('3.5 首屏没放水：0 股水流 / 0 个落点，读数卡写「放水后量」',
    idle.streams === 0 && idle.fronts === 0 && idle.lands === 0
    && idle.cardDone === 0 && idle.cardText.includes('放水后量')
    && !idle.cardText.includes('落点 23'), idle.cardText.slice(0, 160));
  ok('3.6 旧四装置的 DOM 一件都不在这一页，状态栏写明属 9.2',
    idle.oldFlow === 0 && idle.status.includes('人教版八下 9.2')
    && idle.status.includes('一只杯子') && idle.status.includes('控制变量'), idle.status.slice(0, 170));
  /* 外部回补：人教版八下 9.2 教案与中考辨析把「深度不是高度、深度要从
   * 自由液面竖直向下量」列为高频易错点。状态栏必须告诉学生哪个量进 p=ρgh，
   * 否则并列给 H 和 h 会让人把从桌面量的 H 抄进记录表。顺带治重复节号。 */
  ok('3.6b 教材易错点回补：状态栏说清深度 h 从液面竖直量到孔、不是高度 H，9.2 只提一次',
    idle.status.includes('深度 h') && idle.status.includes('从液面竖直量到孔')
    && idle.status.includes('不是从桌面量的高度 H')
    && (idle.status.match(/人教版八下 9\.2/g) || []).length === 1,
    idle.status.slice(0, 230));
  ok('3.7 记录表换成单杯 6 列、图表横轴 h 纵轴 R，不再是旧 v—Δp',
    await p.evaluate(() => EXP_KINDS.fluidFlow.cols.length === 6
      && EXP_KINDS.fluidFlow.cols[0].t === '液面H/cm'
      && EXP_KINDS.fluidFlow.cols[3].t === '落点R/cm'
      && chartFor('fluidFlow').x === 'h' && chartFor('fluidFlow').y === 'R'),
    await p.evaluate(() => JSON.stringify({ cols: EXP_KINDS.fluidFlow.cols.map(x => x.t), chart: chartFor('fluidFlow') })));
  ok('3.8 猜想题换成单杯问题，先猜不判对错',
    await p.evaluate(() => GUESSES.g21.q.includes('一只杯子')
      && GUESSES.g21.q.includes('水面调高') && !GUESSES.g25),
    await p.evaluate(() => GUESSES.g21.q));
  ok('3.9 控件／状态栏／读数／画面／记录表都不印规律答案',
    scan(idle).length === 0, scan(idle).join('|'));

  // 没放完水不许记录
  await record(p);
  const blocked = await rig(p);
  ok('3.10 没放完水点「记录这组读数」被拦下，记录表不进数据',
    blocked.rows <= idle.rows, JSON.stringify({ before: idle.rows, after: blocked.rows, toast: blocked.toast }));

  // 真放水：中途 → 终帧
  const { mid, end } = await runWater(p);
  ok('3.11 点了「拔塞放水」塞子真的拔掉、水从孔口出来，前端逐帧推进',
    mid.plugs === 0 && mid.streams === 1 && mid.fronts === 1
    && mid.U > 0 && mid.U < E.JET_VIEW.duration && mid.s > 0 && mid.drop > 0
    && mid.streamPts >= 10 && mid.btn.includes('停止'),
    JSON.stringify({ U: mid.U, s: mid.s, drop: mid.drop, pts: mid.streamPts }));
  ok('3.12 水流前端按抛物线走：x 从孔口往右、y 往下，且都有限',
    Number.isFinite(mid.frontX) && Number.isFinite(mid.frontY)
    && mid.frontX > idle.holeX && mid.frontY > idle.holeY
    && mid.nan.length === 0, JSON.stringify({ hx: idle.holeX, fx: mid.frontX, hy: idle.holeY, fy: mid.frontY }));
  ok('3.13 跑完：水落在桌面刻度尺上，落点 x = 孔口 x + R·pxPerM',
    end.done === '1' && end.lands === 1 && end.land
    && near(end.land.R, q0.cups[0].R, 1e-4)
    && near(end.land.x, idle.holeX + q0.cups[0].R * ppm, 0.2)
    && near(end.land.y, idle.holeY + x * ppm, 0.2),
    JSON.stringify({ land: end.land, holeX: idle.holeX, holeY: idle.holeY }));
  ok('3.14 落点只在跑完后才写进读数卡；读数区此刻给同一帧的水流前端',
    end.cardDone === 1 && /落点 R/.test(end.cardText) && /23 cm/.test(end.cardText)
    && end.readout.includes('水流前端到/cm') && end.readout.includes('23'),
    end.cardText.slice(0, 180));
  ok('3.15 跑完按钮改「再放一次」，提示报出量到的落点，仍不印规律答案',
    end.btn.includes('再放一次') && /落点 23 cm/.test(end.hint)
    && scan(end).length === 0, end.hint);

  // 跑完才能记
  await record(p);
  const rec = await rig(p);
  ok('3.16 跑完可以记：表里有落点与孔高，数值与内核一致、图表是 R—h',
    rec.rows > blocked.rows && /孔高\/cm/.test(rec.table)
    && /落点R\/cm/.test(rec.table) && rec.table.includes('23')
    && await p.evaluate(() => chartFor('fluidFlow').y === 'R'), rec.table.slice(0, 300));

  // 改液面高度＝换一组实验
  const changed = await setH(p, 0.38);
  await p.waitForTimeout(240);
  const afterChange = await rig(p);
  ok('3.17 改液面高度＝换一组实验：水面变高、塞子塞回、落点收起、必须重新放水',
    changed && afterChange.H === 0.38 && afterChange.waterH > idle.waterH
    && afterChange.plugs === 1 && afterChange.lands === 0
    && afterChange.cardDone === 0 && afterChange.done === '0'
    && afterChange.holeY === idle.holeY && afterChange.nan.length === 0,
    JSON.stringify({ H: afterChange.H, waterH: afterChange.waterH, plugs: afterChange.plugs }));
  ok('3.18 换了高度，落点跟着内核变远（孔的位置没动）',
    near(afterChange.R, hHigh.R, 1e-4) && afterChange.R > idle.R
    && afterChange.holeX === idle.holeX,
    JSON.stringify({ oldR: idle.R, newR: afterChange.R }));
  await runWater(p); await record(p);
  const gate2 = await p.evaluate(() => ({
    ready: stepRecordReady('fluidFlow', state.records), passed: questPassed('fluidFlow'),
    rows: state.records.filter(r => r.kind === 'fluidFlow').length
  }));
  ok('3.19 记 2 组还没到写结论那一步；结论空着不算过关',
    gate2.rows === 2 && !gate2.ready && !gate2.passed, JSON.stringify(gate2));

  await setH(p, 0.18); await p.waitForTimeout(200);
  await runWater(p); await record(p);
  const gate3 = await p.evaluate(() => {
    const before = { ready: stepRecordReady('fluidFlow', state.records), passed: questPassed('fluidFlow') };
    state.conclusion = '每次只改杯里的液面高度，孔上方水深变了，水流落点也跟着变；孔离桌面的高度一直没变。';
    return Object.assign(before, { passedWithText: questPassed('fluidFlow'),
      rows: state.records.filter(r => r.kind === 'fluidFlow').length });
  });
  ok('3.20 记满 3 组不同高度才开放写结论；结论自己写且说清改了哪个量才过关',
    gate3.rows === 3 && gate3.ready && !gate3.passed && gate3.passedWithText,
    JSON.stringify(gate3));

  // 暂停后「继续放水」真的从当前帧续播（不是假按钮）
  await go(p, 'gravityLab'); await go(p, 'fluidFlow');
  await p.evaluate(() => document.querySelector('#motionBtn').click());
  await p.waitForTimeout(320);
  await p.evaluate(() => document.querySelector('#motionBtn').click());
  await p.waitForTimeout(160);
  const paused = await rig(p);
  await p.evaluate(() => document.querySelector('#motionBtn').click());
  await p.waitForTimeout(240);
  const resumed = await rig(p);
  ok('3.21 暂停后按钮写「继续放水」，点了从离开那一帧接着走，不回起点',
    paused.btn.includes('继续放水') && paused.U > 0 && paused.U < E.JET_VIEW.duration
    && paused.hint.includes('暂停') && resumed.U > paused.U,
    JSON.stringify({ pausedU: paused.U, resumedU: resumed.U, btn: paused.btn }));

  // 自由搭建整套预设
  const buildPreset = await p.evaluate(() => ({
    keys: window.__buildPresetKeys || [], has: !!window.__buildPresets?.fluidFlow,
    one: (window.__buildPresets?.fluidFlow || []).length
  }));
  ok('3.22 自由搭建页有「流体压强与流速」单杯整套预设，器材只登记一件',
    buildPreset.keys.includes('fluidFlow') && buildPreset.has && buildPreset.one === 1,
    JSON.stringify(buildPreset));

  // 主题单文件
  const c2 = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p2 = await c2.newPage();
  p2.on('pageerror', e => errs.push('pressure-file:' + e));
  await p2.goto(url('力学-压强.html')); await p2.waitForTimeout(400);
  await I124(p2,'lab'); await p2.waitForTimeout(180);
  const pf = await p2.evaluate(() => ({
    exps: document.querySelectorAll('.exp-tab').length,
    elems: document.querySelectorAll('#buildPalette .pcell').length,
    keys: [...document.querySelectorAll('[data-exp]')].map(x => x.dataset.exp),
    flowRig: [...document.querySelectorAll('#buildPalette .pcell')].some(x => x.dataset.type === 'flowRig'),
    jetRig: [...document.querySelectorAll('#buildPalette .pcell')].some(x => x.dataset.type === 'jetRig')
  }));
  ok('3.23 《力学-压强》单文件 15 实验 / 13 器材，含 flowRig 不含 jetRig',
    pf.exps === 15 && pf.elems === 13 && pf.flowRig && !pf.jetRig
    && pf.keys.join(',') === 'pressure,plasticBagWater,liquidPressure,sideHoleJets,waterTricks,fluidFlow,magdeburg,suctionCup,testTubeRise,bottleCollapse,atmosPressure,paperBlow,funnelPingpong,wingLift,boatsSpray',
    JSON.stringify(pf));
  await go(p2, 'fluidFlow');
  const pIdle = await rig(p2);
  ok('3.24 单文件里单杯装置同样能画、只有一个孔、零 NaN、零页面错误',
    pIdle.hasRig && pIdle.cups === 1 && pIdle.plugs === 1
    && pIdle.nan.length === 0 && pIdle.holeH === 0.06,
    JSON.stringify({ cups: pIdle.cups, holeH: pIdle.holeH }));
  await c2.close();

  // 旧实验没被挤坏
  await go(p, 'liquidPressure');
  const oldExp = await p.evaluate(() => ({
    status: document.querySelector('#status') ? document.querySelector('#status').textContent : '',
    board: document.querySelector('#board') ? document.querySelector('#board').innerHTML.length : 0
  }));
  ok('3.25 切回旧的 U 形管液体压强实验，页面仍正常、状态栏没被单杯规则覆盖',
    oldExp.board > 500 && /气密性|U 形管|液体压强/.test(oldExp.status)
    && !oldExp.status.includes('拔塞放水'), oldExp.status.slice(0, 140));

  ok('3.26 两页全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.join(' | '));
  await b.close();

  console.log(`\n== 单杯开孔专项：${pass} PASS / ${fail} FAIL ==`);
  process.exit(fail ? 1 : 0);
})();
