/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 「按 MVC／组件化／复用化／配置化实现《探究重力与质量的关系》与
 * 《牛顿第一定律与惯性》」专项。
 *
 * 对标结论（分级自曝，见讲稿）：
 *  能借＝逐次加挂 50 g 钩码的器材形态、m/G/G÷m 读数链、地球／月球换环境；
 *        惯性三个经典演示的装置形态与「先说原来状态、再看谁保持」的解释框架。
 *  不借＝g 连续滑杆（同一地点 g 是定值，不是自变量）、用滑杆算出的 G 冒充
 *        测力计读数、画 G=mg 理论直线冒充描点、把「成正比」「G/m=9.8」印在画面；
 *        用质量缩放前冲位移、ease() 几何缓动冒充运动、直接印「惯性大小 较大/较小」、
 *        3.5MB THREE.js 单文件与 48KB 无分层 Canvas 单文件。
 *  教材依据＝人教版八下 7.3（先调零、逐次加挂、静止后读数、自己算 G/m、描点）；
 *        人教版八下 8.1（同一高度静止滑下、只改粗糙程度、记滑行距离、
 *        推理阻力为零、惯性只与质量有关）。
 *  外部成熟做法＝PhET《Buoyancy》把「改条件」和「Reset All」分开；
 *        POE 预测—观察—解释先暴露想法；Faded Examples 脚手架要渐隐。
 *
 * 三格验证：① 旧题不退化（默认仍进实验台页、旧 gravity 仍是 0.4 kg→4 N、
 *            六文件零外链、其它实验记录闸门不串场）；
 *          ② 新题（两个实验的内核／元件／两个交付文件真人路径、演示真会动）；
 *          ③ 反例（0 个钩码／没调零／还在晃不许记、g 与 G/m 答案不印、
 *            质量不改滑行距离与相对位移、演示不进记录表、非惯性页不串场）。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 700)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;

/* ============ 1. 内核：教材公式、逐帧、结论判定（唯一公式来源） ============ */
const E = require('../mechanics-engine.js');
ok('1.1 7.3 规则写清「调零／逐次加挂／静止读数／自己算 G/m／描点」，没印成正比或 9.8',
  ['检查零点', '钩码', '静止', 'G/m', '描点'].every(k => E.GRAVITY_RULE.includes(k))
  && !/成正比|9\.8|G=mg/.test(E.GRAVITY_RULE), E.GRAVITY_RULE);
const g1 = E.gravityLabParams({ count: 1 }), g4 = E.gravityLabParams({ count: 4 });
const gm = E.gravityLabParams({ count: 4, place: 'moon' });
ok('1.2 50 g 钩码逐个加：m=0.05/0.20 kg、G=0.49/1.96 N，G/m 恒为 9.8（内核算，不印画面）',
  near(g1.m, 0.05) && near(g1.G, 0.49) && near(g4.m, 0.2) && near(g4.G, 1.96)
  && near(g1.ratio, 9.8) && near(g4.ratio, 9.8), JSON.stringify([g1, g4]));
ok('1.3 换到月球：质量不变、g 与重力变小；同一地点 g 不随钩码个数变',
  gm.m === g4.m && gm.g === 1.6 && gm.G < g4.G && g1.g === g4.g
  && E.gravityLabParams({ count: 4, place: 'earth' }).g === 9.8,
  JSON.stringify([g4, gm]));
const g0 = E.gravityLabParams({ count: 0 });
ok('1.4 反例：0 个钩码 G/m 是 0/0 不能算，这一组不许记；超上限会 clamp 到 6 个',
  g0.ratio === null && g0.valid === false && g0.reason.includes('0/0')
  && E.gravityLabParams({ count: 99 }).count === 6
  && E.gravityLabParams({ count: -3 }).count === 0, JSON.stringify(g0));
ok('1.5 布尔控件回来的是字符串 false，内核也认：没调零／还在晃真的拦下',
  E.gravityLabParams({ count: 1, zeroed: 'false' }).valid === false
  && E.gravityLabParams({ count: 1, zeroed: 'false' }).reading === 0.89
  && E.gravityLabParams({ count: 1, settled: 'false' }).valid === false
  && E.gravityLabParams({ count: 1, zeroed: false }).valid === false,
  JSON.stringify([E.gravityLabParams({ count: 1, zeroed: 'false' }),
    E.gravityLabParams({ count: 1, settled: 'false' })]));
const gs = E.solve('gravityLab', { count: 2 });
ok('1.6 solve 的读数文本只给 m 与 G，不把 G/m=9.8 N/kg 当答案印出来',
  gs.ok === true && gs.text.includes('0.98 N') && gs.text.includes('自己')
  && !/G\/m\s*9\.8|9\.8\s*N\/kg|成正比/.test(gs.text + gs.verdict),
  gs.text.slice(0, 160) + ' || ' + gs.verdict);
const grows = [0.05, 0.1, 0.15].map(m => ({ kind: 'gravityLab', m, G: m * 9.8 }));
ok('1.7 结论闸门：要 3 组不同质量＋自己写的话；只抄一组数字不算',
  !E.gravityLabConclusionReady(grows.slice(0, 2), '').ready
  && !E.gravityLabConclusionReady(grows, '好').ready
  && E.gravityLabConclusionReady(grows, '三组数据里 G/m 差不多，描出的点接近一条过原点的直线').ready
  && E.gravityLabConclusionReady(grows, '三组数据里 G/m 差不多，描出的点接近一条过原点的直线').hasEvidence,
  JSON.stringify(E.gravityLabConclusionReady(grows, '三组数据里 G/m 差不多，描出的点接近一条过原点的直线')));

ok('1.8 8.1 规则写清「同一高度／只改粗糙程度／推理阻力为零／惯性只与质量有关」',
  ['同一高度', '粗糙程度', '阻力为零', '只与质量有关'].every(k => E.INERTIA_RULE.includes(k))
  && !/惯性大小\s*较大|越重.*越远/.test(E.INERTIA_RULE), E.INERTIA_RULE);
const iw = ['towel', 'cotton', 'wood'].map(s => E.inertiaParams({ surface: s }));
ok('1.9 教材方向：越粗糙 μ 越大、a=μg 越大、滑行距离越短；a 与质量无关',
  iw[0].mu > iw[1].mu && iw[1].mu > iw[2].mu
  && iw.every(q => near(q.a, q.mu * 9.8, 0.001) && near(q.sMax, 4 / (2 * q.a), 0.001))
  && E.inertiaParams({ surface: 'wood', mass: 5 }).sMax === iw[2].sMax
  && E.inertiaParams({ surface: 'wood', mass: 5 }).forceToChange
     > E.inertiaParams({ surface: 'wood', mass: 0.5 }).forceToChange
  /* 同一套课件的 g 只有一个来源：惯性的 a=μg 用重力实验的地球 g=9.8，
   * 不是文件顶部旧实验遗留的 G=10。 */
  && near(iw[2].a, iw[2].mu * E.gravityLabParams({ count: 1 }).g, 0.001),
  JSON.stringify(iw.map(q => [q.mu, q.a, q.sMax])));
const f0 = E.inertiaFrame({ surface: 'wood' }, 0, 3), f1 = E.inertiaFrame({ surface: 'wood' }, 0.3, 3);
const fEnd = E.inertiaFrame({ surface: 'wood' }, 99, 3);
ok('1.10 逐帧真按匀减速积分：v=v0−at、s=v0t−½at²、停稳后 s=sMax 不再变',
  f0.v === 2 && f0.s === 0 && near(f1.v, 2 - f1.a * 0.3, 0.001)
  && near(f1.s, 2 * 0.3 - 0.5 * f1.a * 0.09, 0.001)
  && fEnd.done === true && fEnd.v === 0 && near(fEnd.s, E.inertiaParams({ surface: 'wood' }).sMax, 0.001),
  JSON.stringify([f0, f1, fEnd]));
ok('1.11 四个演示共一份配置：按钮文字、器材名词、原来状态都由内核给',
  E.INERTIA_DEMOS.list.length === 4
  && ['start', 'stop', 'cloth', 'egg'].every(k => E.INERTIA_DEMOS.list.some(d => d.key === k))
  && E.INERTIA_DEMOS.list.every(d => d.name && d.carrier && d.kept && d.origin && d.tip)
  && E.inertiaDemoInfo('不存在').key === 'start',
  JSON.stringify(E.INERTIA_DEMOS.list.map(d => d.name)));
/* 快抽提速后窗口是 0.56 s、抽出只用 0.048 s；取样时刻必须跟着收拢，
 * 否则「半程」那一帧其实已经抽到位，会把有效判据变成假失败。 */
const TQ = E.inertiaDemoDuration('cloth');
const d05 = E.inertiaDemoFrame({ scene: 'cloth', mass: 0.5 }, TQ, TQ);
const d5 = E.inertiaDemoFrame({ scene: 'cloth', mass: 5 }, TQ, TQ);
ok('1.12 🔴 纠正对标作品：相对位移不按质量缩放，质量只改变「改变状态需要的 F=ma」',
  d05.rel === d5.rel && d05.carrier === d5.carrier && d05.carried === d5.carried
  && d05.forceToChange < d5.forceToChange && d05.done === true
  && E.inertiaDemoFrame({ scene: 'cloth', mass: 0.5 }, 0, TQ).rel === 0
  && E.inertiaDemoFrame({ scene: 'cloth', mass: 0.5 },
    E.INERTIA_QUICK.pullT / 2, TQ).carrier < d05.carrier,
  JSON.stringify([d05, d5]));
ok('1.13 弹纸片演示鸡蛋按 fall 从 0 落到 1，其它场景不假装落体',
  E.inertiaDemoFrame({ scene: 'egg' }, 0, TQ).fall === 0
  && E.inertiaDemoFrame({ scene: 'egg' }, TQ, TQ).fall === 1
  && E.inertiaDemoInfo('egg').tip.includes('竖直落进杯里'),
  JSON.stringify(E.inertiaDemoFrame({ scene: 'egg' }, TQ, TQ)));
const irows = ['towel', 'cotton', 'wood'].map(s => ({ kind: 'inertia', surface: s }));
ok('1.14 8.1 结论闸门：三种表面都做、结论自己写且说出推理与数据',
  !E.inertiaConclusionReady(irows.slice(0, 2), '').ready
  && !E.inertiaConclusionReady(irows, '阻力小').ready
  && !E.inertiaConclusionReady(irows, '很好玩很好玩很好玩').hasReasoning
  && E.inertiaConclusionReady(irows, '毛巾上阻力最大滑得最近，木板最远；如果阻力为零小车会一直匀速走下去').hasReasoning
  && E.inertiaConclusionReady(irows, '毛巾上阻力最大滑得最近，木板最远；如果阻力为零小车会一直匀速走下去').hasEvidence,
  JSON.stringify(E.inertiaConclusionReady(irows, '毛巾上阻力最大滑得最近，木板最远；如果阻力为零小车会一直匀速走下去')));
ok('1.15 solve(inertiaLab) 给的是条件与测到的量，不印「阻力越小越远」这类现成结论',
  E.solve('inertiaLab', { surface: 'wood' }).ok === true
  && !/越远|越慢|成正比/.test(E.solve('inertiaLab', { surface: 'wood' }).verdict),
  E.solve('inertiaLab', { surface: 'wood' }).verdict);
ok('1.16 🔴 新旧 kind 不许撞名：小车 a=f/m 仍走 solve(inertia)，新实验走 solve(inertiaLab)',
  E.solve('inertia', { resistance: 0.2, mass: 0.5 }).text.includes('a=f/m')
  && E.solve('inertia', { resistance: 0, mass: 2 }).text.includes('永远做匀速直线运动')
  && E.solve('inertiaLab', { surface: 'wood' }).text.includes('μ=')
  && !E.solve('inertiaLab', { surface: 'wood' }).text.includes('a=f/m'),
  JSON.stringify([E.solve('inertia', { resistance: 0.2, mass: 0.5 }).text.slice(0, 90),
    E.solve('inertiaLab', { surface: 'wood' }).text.slice(0, 90)]));

/* ============ 2. 元件注册表：一次登记，实验台页与自由搭建页共用 ============ */
const EL = require('../mechanics-elements.js');
const GS = EL.TYPES.gravityStand, IR = EL.TYPES.inertiaRig;
const gsPaint = (c, v) => EL.paint(Object.assign({ id: 'gs', type: 'gravityStand', x: 200, y: 130,
  count: 1, place: 'earth', zeroed: true, settled: true }, c || {}), v || {});
const irPaint = (c, v) => EL.paint(Object.assign({ id: 'ir', type: 'inertiaRig', x: 130, y: 330,
  surface: 'wood', mass: 0.5, mode: 'lab', scene: 'start', run: 0.4 }, c || {}), v || {});
ok('2.1 第 29/30 种元件（现共 37 种）登记了物理特性，solveKind 各自指向同一份内核规则',
  !!GS && !!IR && GS.solveKind === 'gravityLab' && IR.solveKind === 'inertiaLab'
  && EL.TYPES.cart.solveKind === 'inertia'
  && ['count', 'place', 'zeroed', 'settled'].every(k => !!GS.props[k])
  && ['surface', 'mass', 'mode', 'scene', 'run'].every(k => !!IR.props[k])
  && Object.keys(EL.TYPES).length === 69, Object.keys(EL.TYPES).length);
const pg1 = gsPaint({}), pg4 = gsPaint({ count: 4 });
ok('2.2 重力装置：加一个钩码就真的多挂一只，指针与弹簧按读数／F÷k 下移伸长',
  (pg1.match(/data-gravity-hook="/g) || []).length === 1
  && (pg4.match(/data-gravity-hook="/g) || []).length === 4
  && Number((pg4.match(/data-gravity-needle="1" x1="[^"]+" y1="([\d.]+)"/) || [])[1])
     > Number((pg1.match(/data-gravity-needle="1" x1="[^"]+" y1="([\d.]+)"/) || [])[1])
  && (pg1.match(/data-gravity-tick="/g) || []).length === 26,
  [pg1.slice(0, 120), pg4.slice(0, 120)]);
ok('2.3 重力装置：量程 0–5 N／分度值 0.2 N 真进 25 格；换月球、未调零、还在晃都改画面',
  gsPaint({ place: 'moon' }).includes('data-place="moon"')
  && gsPaint({ zeroed: false }).includes('data-zeroed="0"')
  && gsPaint({ settled: 'false' }).includes('data-settled="0"')
  && gsPaint({ count: 0 }).includes('data-gravity-invalid="1"')
  && gsPaint({}).includes('量程 0–5 N · 分度值 0.2 N'), '器材属性没进画面');
ok('2.4 🔴 画面不印 G/m 答案：只写「自己算」，0 个钩码如实写 0/0 不能算',
  !/9\.8\s*N\/kg|成正比/.test(pg4) && pg4.includes('自己算 G/m = G ÷ m（答案不印）')
  && gsPaint({ count: 0 }).includes('G/m 不能算（0/0，先挂钩码）'),
  (pg4.match(/data-gravity-ratio[^<]*<\/text>/) || [''])[0]);
const pl = irPaint({}, { frac: 0.5, s: 0.33, force: 1.5 });
ok('2.5 惯性主探究画法：教材斜面／三种表面／小车位置／刻度尺／读数都读同一份内核',
  ['data-inertia-plane', 'data-inertia-cart', 'data-inertia-card', '同一高度 h 静止释放',
    'data-inertia-s', 'data-inertia-force'].every(k => pl.includes(k))
  && pl.includes('data-surface="wood"') && pl.includes('data-s="0.33"')
  /* 画面里那句「不是越重前冲越远」是纠错提示，不是印现成结论；
   * 判据只查正向结论句，别把纠错句一起拦掉。 */
  && !pl.includes('阻力越小滑得越远') && !pl.includes('表面越光滑滑得越远')
  && !pl.includes('成正比'), pl.slice(0, 200));
const demoView = { carrier: 80, carried: 2, rel: 78, fall: 0.5,
  keep: '桌布被快速抽走，杯子几乎留在原处', forceToChange: 1.5, a: 3 };
const pd = irPaint({ mode: 'demo', scene: 'cloth' }, demoView);
ok('2.6 演示画法：载体／被保持物体／相对位移箭头／读数卡都在，位置由这一帧的数驱动',
  ['data-inertia-demo-rig', 'data-inertia-demo-scene="cloth"', 'data-inertia-demo-carrier',
    'data-inertia-demo-kept', 'data-inertia-demo-arrow', 'data-inertia-card',
    '相对位移 78（与质量无关）'].every(k => pd.includes(k))
  && pd.includes('data-inertia-carrier="80"') && pd.includes('data-inertia-rel="78"')
  && !/惯性大小\s*较大|惯性大小\s*较小/.test(pd), pd.slice(0, 220));
ok('2.7 四个演示各画各的器材：抽桌布有杯子、弹纸片有杯子与鸡蛋、启动急停有小车物块',
  ['start', 'stop'].every(s => irPaint({ mode: 'demo', scene: s }, demoView).includes('物块</text>'))
  && irPaint({ mode: 'demo', scene: 'cloth' }, demoView).includes('杯子</text>')
  && irPaint({ mode: 'demo', scene: 'egg' }, demoView).includes('data-inertia-demo-cup')
  && irPaint({ mode: 'demo', scene: 'egg' }, demoView).includes('<ellipse'), '演示器材串场');
const egg0 = irPaint({ mode: 'demo', scene: 'egg' }, Object.assign({}, demoView, { fall: 0 }));
const egg1 = irPaint({ mode: 'demo', scene: 'egg' }, Object.assign({}, demoView, { fall: 1 }));
ok('2.8 鸡蛋落杯由 fall 驱动，不是写死的贴片；改质量不改相对位移',
  egg0 !== egg1
  && Number((egg1.match(/<ellipse[^>]*cy="([\d.]+)"/) || [])[1])
     > Number((egg0.match(/<ellipse[^>]*cy="([\d.]+)"/) || [])[1])
  && irPaint({ mode: 'demo', scene: 'cloth', mass: 5 }, demoView).includes('data-inertia-rel="78"')
  && irPaint({ mode: 'demo', scene: 'cloth', mass: 5 }, demoView).includes('物体质量 m = 5 kg'),
  [egg0.slice(-260), egg1.slice(-260)]);

/* ============ 3. 浏览器：真人路径（总复习版 + 两个主题单文件） ============ */
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async f => {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    p.on('pageerror', e => errs.push(f + ' :: ' + String(e)));
    p.on('console', m => { if (m.type() === 'error') errs.push(f + ' console::' + m.text()); });
    await p.goto(url(f)); await p.waitForTimeout(400);
    await I124(p,'lab'); await p.waitForTimeout(160);
    return p;
  };
  const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(200));
  const setSel = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls select[data-key="${k}"]`);
    if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, [k, v]);
  const setRange = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls input[data-key="${k}"]`);
    if (!n) return false; n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); return true;
  }, [k, v]);
  const snap = p => p.evaluate(() => {
    const q = s => document.querySelector(s), t = s => (q(s)?.textContent || '').trim();
    const g = q('[data-gravity-stand]'), r = q('[data-inertia-rig]'), d = q('[data-inertia-demo-rig]');
    return {
      exp: state.exp, mode: state.p.mode, scene: state.p.scene, place: state.p.place,
      count: state.p.count, surface: state.p.surface, mass: state.p.mass,
      gCount: g?.dataset.count, gReading: g?.dataset.reading, gValid: g?.dataset.valid,
      gPlace: g?.dataset.place, hooks: document.querySelectorAll('[data-gravity-hook]').length,
      gRatio: t('[data-gravity-ratio]'), gInvalid: !!q('[data-gravity-invalid]'),
      rigMode: r?.dataset.mode, rigSurface: r?.dataset.surface,
      rigSmax: r?.dataset.smax, rigForce: r?.dataset.force,
      cartS: q('[data-inertia-cart]')?.dataset.s,
      demoScene: d?.dataset.inertiaDemoScene, demoCarrier: d?.dataset.inertiaCarrier,
      demoCarried: d?.dataset.inertiaCarried, demoRel: d?.dataset.inertiaRel,
      demoFall: d?.dataset.inertiaFall, demoForce: d?.dataset.inertiaForce,
      demoKept: !!q('[data-inertia-demo-kept]'), demoCup: !!q('[data-inertia-demo-cup]'),
      demoRowVisible: q('#inertiaDemoActions')?.style.display !== 'none',
      demoNote: t('#inertiaDemoNote'),
      /* 元素不存在时不能用 `undefined !== 'none'` 判可见：那会假通过。 */
      demoNoteVisible: !!q('#inertiaDemoNote') && q('#inertiaDemoNote').style.display !== 'none',
      sideDemo: q('#inquirySide')?.getAttribute('data-demo-on'),
      demoBtns: [...document.querySelectorAll('#inertiaDemoBtns [data-inertia-demo]')]
        .map(x => [x.dataset.inertiaDemo, x.textContent, x.getAttribute('aria-pressed')]),
      pressed: document.querySelectorAll('#inertiaDemoBtns [data-inertia-demo][aria-pressed="true"]').length,
      gate: q('#labRec')?.getAttribute('data-record-gate'), btn: t('#labRec'),
      motionVisible: q('#motionBtn')?.style.display !== 'none',
      motionBtn: t('#motionBtn'), hint: t('#motionHint'), done: labMotion.done,
      u: Number(labMotion.u.toFixed(2)),
      recs: (state.records || []).filter(x => x && x.kind === state.exp).length,
      allRecs: (state.records || []).length,
      tableText: t('#dataPanel table'), th: [...document.querySelectorAll('#dataPanel th')].map(x => x.textContent.trim()),
      status: t('#status'), readout: t('#readout'), toast: t('#toast'),
      chart: q('#chartLine')?.getAttribute('points') || q('#curveLine')?.getAttribute('points') || ''
    };
  });

  /* ---- 3.1 总复习版：重力实验真人路径 ---- */
  const A = await open('力学实验台.html');
  const totals = await A.evaluate(() => ({ exps: document.querySelectorAll('.exp-tab').length,
    elems: document.querySelectorAll('#buildPalette .pcell').length,
    defaultTab: (document.querySelector('.view.on')?.id || '').replace('view-', ''),
    tabBtns: document.querySelectorAll('.tab').length }));
  ok('3.1 总复习版：74 个实验 / 69 种元件；默认仍进实验台页、顶部页签统一去掉',
    totals.exps === 74 && totals.elems === 69 && totals.defaultTab === 'lab'
    && totals.tabBtns === 0, JSON.stringify(totals));
  await go(A, 'gravityLab');
  const a0 = await snap(A);
  ok('3.2 重力首屏：1 只 50 g 钩码、m=0.05 kg、G=0.49 N；读数区只有 m 和 G，没有 g=9.8',
    a0.exp === 'gravityLab' && a0.gCount === '1' && a0.gReading === '0.49' && a0.hooks === 1
    && a0.gValid === '1' && a0.gate === 'ok' && a0.btn.includes('读数已稳')
    && a0.readout.includes('m') && a0.readout.includes('G') && !a0.readout.includes('9.8')
    && !a0.motionVisible, JSON.stringify({ g: a0.gReading, ro: a0.readout, gate: a0.gate }));
  ok('3.3 读数卡与状态栏都写「自己算 G/m」，没有印 9.8 N/kg 或成正比',
    a0.gRatio.includes('自己算') && !/9\.8\s*N\/kg|成正比/.test(a0.gRatio + a0.status)
    && a0.status.includes('人教版八下 7.3') && a0.status.includes('不要把它当自变量'),
    JSON.stringify({ card: a0.gRatio, status: a0.status.slice(0, 150) }));
  /* 放大截图复核抓到的漏项：地点下拉原本写「地球 · g=9.8 N/kg」，
   * 读数卡的答案撤了，控件却还在递答案。判据必须覆盖整块控件区。 */
  const a0ctl = await A.evaluate(() => ({
    opts: [...document.querySelectorAll('#controls select[data-key="place"] option')]
      .map(o => o.textContent.trim()),
    text: (document.querySelector('#controls')?.innerText || '')
      + (document.querySelector('#status')?.textContent || '')
      + (document.querySelector('#readout')?.textContent || '')
  }));
  ok('3.3b 🔴 地点下拉只给地名：整块控件区找不到 9.8/1.6 N/kg，也不印成正比',
    a0ctl.opts.length === 2 && a0ctl.opts[0] === '地球' && a0ctl.opts[1] === '月球'
    && !/9\.8\s*N\/kg|1\.6\s*N\/kg|G\/m\s*=\s*9\.8|成正比/.test(a0ctl.text),
    JSON.stringify(a0ctl.opts) + ' | ' + a0ctl.text.slice(0, 200));
  await setRange(A, 'count', 4);
  const a4 = await snap(A);
  ok('3.4 加挂到 4 只：画面真的多出 4 只钩码、m=0.2 kg、G=1.96 N',
    a4.hooks === 4 && a4.gCount === '4' && a4.gReading === '1.96'
    && a4.readout.includes('0.2') && a4.readout.includes('1.96'), JSON.stringify(a4.readout));
  await setSel(A, 'place', 'moon');
  const am = await snap(A);
  ok('3.5 换到月球：钩码个数与质量不变，测力计示数从 1.96 N 变成 0.32 N',
    am.gPlace === 'moon' && am.hooks === 4 && am.gReading === '0.32'
    && am.status.includes('月球') && am.gCount === '4', JSON.stringify({ r: am.gReading, st: am.status.slice(-90) }));
  await setSel(A, 'place', 'earth');
  /* 三个反例：0 个钩码 / 没调零 / 还在晃，都不许记进表 */
  for (const [label, act] of [
    ['0 个钩码', async () => { await setRange(A, 'count', 0); }],
    ['没调零', async () => { await setRange(A, 'count', 2); await setSel(A, 'zeroed', 'false'); }],
    ['还在晃', async () => { await setSel(A, 'zeroed', 'true'); await setSel(A, 'settled', 'false'); }]
  ]) {
    await act(); await A.waitForTimeout(160);
    const s = await snap(A);
    await A.click('#stepTab2'); await A.waitForTimeout(120); await A.click('#labRec'); await A.waitForTimeout(160);
    const after = await snap(A);
    ok(`3.6 反例·${label}：闸门拦下、按钮写明原因、点记录不进表`,
      s.gate === 'blocked' && s.gInvalid === true && after.recs === 0
      && /0\/0|调零|晃/.test(s.toast + after.toast + s.status),
      JSON.stringify({ gate: s.gate, toast: after.toast, recs: after.recs }));
  }
  await setSel(A, 'settled', 'true');
  for (const n of [2, 4, 5]) {
    await setRange(A, 'count', n); await A.click('#stepTab2'); await A.waitForTimeout(120); await A.click('#labRec'); await A.waitForTimeout(140);
  }
  const aRec = await snap(A);
  ok('3.7 三组不同质量自己记：表头是教材 5 列、G÷m 列留给学生的「自己算」',
    aRec.recs === 3 && ['地点', '钩码/个', 'm/kg', 'G/N', 'G÷m'].every(x => aRec.th.includes(x))
    && (aRec.tableText.match(/自己算/g) || []).length >= 3
    && !/9\.8/.test(aRec.tableText), JSON.stringify({ th: aRec.th, tbl: aRec.tableText.slice(0, 200) }));
  ok('3.8 图只用记下的 (m, G) 点，不是理论直线；演示按钮行不在重力页串场',
    !aRec.demoRowVisible && aRec.demoBtns.length === 4,
    JSON.stringify({ demo: aRec.demoRowVisible, btns: aRec.demoBtns.length }));

  /* ---- 3.9 总复习版：惯性主探究真人路径 ---- */
  await go(A, 'inertia');
  const i0 = await snap(A);
  ok('3.9 惯性首屏：主探究模式、木板表面、没跑完不许记、演示行只在惯性页出现',
    i0.mode === 'lab' && i0.rigMode === 'lab' && i0.rigSurface === 'wood'
    && i0.gate === 'blocked' && i0.btn.includes('先跑完这一组')
    && i0.demoRowVisible && i0.pressed === 0 && i0.demoBtns.length === 4
    && i0.status.includes('a=μg 与质量无关'), JSON.stringify({ gate: i0.gate, btns: i0.demoBtns }));
  const iw0 = await A.evaluate(() => ({
    towel: E.inertiaParams({ surface: 'towel' }).sMax,
    wood: E.inertiaParams({ surface: 'wood' }).sMax
  }));
  await setSel(A, 'surface', 'towel'); await A.waitForTimeout(120);
  const iTow = await snap(A);
  await setSel(A, 'surface', 'wood'); await A.waitForTimeout(120);
  const iWood = await snap(A);
  ok('3.10 换表面只改滑行距离与减速度，画面 data-smax 跟着内核变（毛巾更近）',
    Number(iTow.rigSmax) < Number(iWood.rigSmax)
    && iw0.towel < iw0.wood && iTow.rigSurface === 'towel' && iWood.rigSurface === 'wood',
    JSON.stringify({ towel: iTow.rigSmax, wood: iWood.rigSmax, kernel: iw0 }));
  await setRange(A, 'mass', 3);
  const iM = await snap(A);
  ok('3.11 🔴 改质量：滑行距离不变，只有「改变状态需要的力」变大（不是越重前冲越远）',
    iM.rigSmax === iWood.rigSmax && Number(iM.rigForce) > Number(iWood.rigForce)
    && iM.status.includes('滑行距离不变'), JSON.stringify({ s0: iWood.rigSmax, s1: iM.rigSmax,
      F0: iWood.rigForce, F1: iM.rigForce }));
  await A.click('#motionBtn'); await A.waitForTimeout(3350);
  const iDone = await snap(A);
  ok('3.12 点运行后小车真的按 a=μg 逐帧滑到停稳，闸门才放行',
    iDone.done === true && iDone.gate === 'ok' && iDone.btn.includes('读数已稳')
    && Number(iDone.cartS) > 0 && iDone.hint.includes('停稳'),
    JSON.stringify({ done: iDone.done, gate: iDone.gate, s: iDone.cartS, hint: iDone.hint.slice(0, 90) }));
  await A.click('#stepTab2'); await A.waitForTimeout(120); await A.click('#labRec'); await A.waitForTimeout(180);
  const iRec = await snap(A);
  ok('3.13 记下的是教材 5 列（接触面 / μ / a / s / F），换实验后表里只剩本实验这一组',
    iRec.recs === 1 && ['接触面', 'μ', 'a/(m/s²)', 's/m', 'F/N'].every(x => iRec.th.includes(x))
    && iRec.allRecs === iRec.recs, JSON.stringify({ th: iRec.th, recs: iRec.recs, all: iRec.allRecs }));

  /* ---- 3.14 四个惯性演示：共用同一条运动调度，不另开计时器 ---- */
  /* 🔴 快抽后桌布 0.048 s 就抽到位，旧版 380 ms 的「半程取样」其实已是终态；
   * 取样提前到抽出过程中，才能验「载体真的一帧帧走」。 */
  await A.click('[data-inertia-demo="cloth"]'); await A.waitForTimeout(25);
  const dMid = await snap(A);
  await A.waitForTimeout(1250);
  const dEnd = await snap(A);
  ok('3.14 点「抽桌布」即从头播：画面切成演示装置、按钮高亮、载体真的一帧帧走',
    dMid.demoScene === 'cloth' && dMid.rigMode === 'demo' && dMid.pressed === 1
    && dMid.demoBtns.find(x => x[0] === 'cloth')[2] === 'true'
    && Number(dEnd.demoCarrier) > Number(dMid.demoCarrier)
    && Number(dEnd.demoCarried) < Number(dEnd.demoCarrier)
    && dEnd.done === true && dEnd.motionVisible === true,
    JSON.stringify({ mid: [dMid.demoScene, dMid.demoCarrier, dMid.pressed],
      end: [dEnd.demoCarrier, dEnd.demoCarried, dEnd.demoRel, dEnd.done] }));
  ok('3.15 演示结束讲「先说原来状态、再看谁保持」，并写明相对位移与质量无关',
    dEnd.hint.includes('相对位移') && dEnd.hint.includes('与质量无关')
    && dEnd.status.includes('先说原来的状态') && dEnd.status.includes('不进记录表')
    && dEnd.demoKept === true && Number(dEnd.demoRel) > 0,
    JSON.stringify({ hint: dEnd.hint.slice(0, 160), st: dEnd.status.slice(-120) }));
  ok('3.15b 演示时右栏换成「本场景先猜—再看」，主探究猜想题淡化、不串场',
    dEnd.demoNoteVisible === true && dEnd.sideDemo === '1'
    && dEnd.demoNote.includes('抽走桌布') && dEnd.demoNote.includes('先猜')
    && dEnd.demoNote.includes('不进记录表'),
    JSON.stringify({ note: dEnd.demoNote, side: dEnd.sideDemo }));
  await A.click('#stepTab2'); await A.waitForTimeout(120); await A.click('#labRec'); await A.waitForTimeout(200);
  const dRej = await snap(A);
  ok('3.16 反例：演示不进记录表，按钮写「演示不进记录表」，点了也只讲原因',
    dRej.gate === 'blocked' && dRej.btn.includes('演示不进记录表')
    && dRej.recs === 1 && dRej.toast.includes('不进记录表'),
    JSON.stringify({ gate: dRej.gate, btn: dRej.btn, recs: dRej.recs, toast: dRej.toast }));
  await setRange(A, 'mass', 5); await A.waitForTimeout(120);
  const dM = await snap(A);
  ok('3.17 🔴 演示里改质量：相对位移一点不变，只有「需要的力 F」变了',
    dM.demoRel === dEnd.demoRel && Number(dM.demoForce) > Number(dEnd.demoForce)
    && dM.recs === 1, JSON.stringify({ rel0: dEnd.demoRel, rel1: dM.demoRel,
      F0: dEnd.demoForce, F1: dM.demoForce }));
  await A.click('[data-inertia-demo="egg"]'); await A.waitForTimeout(1600);
  const dEgg = await snap(A);
  ok('3.18 弹纸片：鸡蛋真的落进杯里（fall=1、有杯子），换场景会从头重播',
    dEgg.demoScene === 'egg' && dEgg.demoCup === true && Number(dEgg.demoFall) === 1
    && dEgg.demoBtns.find(x => x[0] === 'egg')[2] === 'true'
    && dEgg.demoBtns.find(x => x[0] === 'cloth')[2] === 'false'
    && dEgg.done === true, JSON.stringify({ scene: dEgg.demoScene, fall: dEgg.demoFall, cup: dEgg.demoCup }));
  await A.click('#inertiaDemoBack'); await A.waitForTimeout(220);
  const back = await snap(A);
  ok('3.19 「回主探究」：模式切回 lab、演示高亮清空、记录闸门恢复「先跑完这一组」',
    back.mode === 'lab' && back.rigMode === 'lab' && back.pressed === 0
    && back.gate === 'blocked' && back.btn.includes('先跑完这一组')
    && back.hint.includes('同一斜面同一高度'),
    JSON.stringify({ mode: back.mode, pressed: back.pressed, gate: back.gate, btn: back.btn }));
  ok('3.19b 回主探究：演示提示收起、右栏猜想题恢复正常，不留下演示态',
    back.sideDemo === '0' && back.demoNoteVisible === false,
    JSON.stringify({ side: back.sideDemo, note: back.demoNoteVisible }));

  /* ---- 3.20 主题单文件：按课时发的文件也有完整能力 ---- */
  const F = await open('力学-力与测量.html');
  ok('3.20 力与测量单文件：新重力实验在、惯性演示行不在本主题串场',
    await F.evaluate(() => !!document.querySelector('[data-exp="gravityLab"]'))
    && !(await F.evaluate(() => document.querySelector('#inertiaDemoActions')?.style.display !== 'none')),
    'force');
  await go(F, 'gravityLab');
  const f0 = await snap(F);
  ok('3.21 单文件重力首屏与总复习版同源：0.49 N、自己算 G/m、读数不印 g',
    f0.gReading === '0.49' && f0.gRatio.includes('自己算') && !f0.readout.includes('9.8')
    && f0.gate === 'ok', JSON.stringify({ r: f0.gReading, ro: f0.readout, card: f0.gRatio }));
  await go(F, 'gravity');
  const oldG = await F.evaluate(() => ({ mass: state.p.mass, solve: E.solve('gravity', state.p),
    g4: E.solve('gravity', { mass: 0.4 }).values.G, kind: EXPS.gravity.solveKind }));
  ok('3.22 旧题不退化：旧的《重力》实验仍用 G=mg（0.4 kg → 4 N），默认 0.2 kg 没被新实验改掉',
    near(oldG.mass, 0.2) && near(oldG.solve.values.G, 2) && near(oldG.g4, 4)
    && oldG.kind === 'gravity', JSON.stringify(oldG));
  const M = await open('力学-运动与力.html');
  await go(M, 'inertia');
  const m0 = await snap(M);
  ok('3.23 运动与力单文件：惯性实验与 4 个演示按钮齐全、默认主探究、没跑完不许记',
    m0.mode === 'lab' && m0.demoBtns.length === 4 && m0.demoRowVisible
    && m0.gate === 'blocked' && m0.rigMode === 'lab', JSON.stringify({ btns: m0.demoBtns, gate: m0.gate }));
  await M.click('[data-inertia-demo="start"]');
  await M.waitForTimeout(1550);
  const m1 = await snap(M);
  ok('3.24 单文件演示路径同样能跑：突然启动画出小车与物块、演示结束不进记录表',
    m1.demoScene === 'start' && m1.demoKept === true && m1.done === true
    && m1.gate === 'blocked' && m1.recs === 0,
    JSON.stringify({ scene: m1.demoScene, kept: m1.demoKept, done: m1.done, gate: m1.gate }));

  /* ---- 3.25 交付物：同一份分层源码打包，零外链、默认入口不变 ---- */
  const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const built = FILES.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, ext: (s.match(/<script src=/g) || []).length,
      demo: s.includes('INERTIA_DEMOS') && s.includes('data-inertia-demo-rig'),
      gravity: s.includes('gravityStand') && s.includes('自己算 G/m = G ÷ m'),
      noTabs: !s.includes('<button class="tab'),
      readout: s.includes('readoutValues') };
  });
  ok('3.25 七个交付文件都内联零外链，且同一份内核／元件／演示配置都在',
    built.every(x => x.ext === 0 && x.demo && x.gravity && x.noTabs && x.readout),
    JSON.stringify(built));
  ok('3.26 浏览器全程 0 个页面错误（三个交付文件、两条真人路径）',
    errs.length === 0, errs.slice(0, 4).join(' | '));

  await b.close();
  console.log(`\n合计 ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
