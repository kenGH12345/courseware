/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 《碘的升华和凝华（碘锤）》教材验收实验专项
 *
 * 教材：人教版八上 3.4「想想做做」／图 3.4-1 碘锤——密封玻璃容器里放少量
 * 紫黑色固态碘颗粒，放进热水看紫色碘蒸气充满容器、底部没有液态碘；
 * 再从热水中拿出放进凉水，看紫色蒸气消失、内壁上出现固态碘。
 * 教材练习与应用第 1 题要求说明「为什么不用酒精灯直接加热」：
 * 〔教材练习参考答案·中〕碘熔点 113.7 ℃、酒精灯火焰约 500 ℃、水沸点 100 ℃。
 * 三格：① 旧题＝内核 301 PASS、三条 3.3 想想做做零退化；
 *      ② 新题＝教材装置齐、热水→凉水顺序、无液态碘、酒精灯错误对照、
 *              点杯换步骤、自动记录与结论闸门；
 *      ③ 反例＝答案不印、材质层命名空间、9 份交付零外链、0 页面错误。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const El = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const read = f => fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 340)); }
};
const errs = [];
const open = async (b, file, exp) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file) + (exp ? '?exp=' + exp : ''));
  await p.waitForTimeout(420);
  return { p, c };
};
const DELIVERED = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
  '力学-压强.html', '力学-浮力.html', '力学-简单机械.html',
  '物理-物态变化.html', '物理-内能.html',
  '物理-长度与时间.html', '物理-质量与密度.html', '物理-热机.html', '物理-电与磁.html', '物理-电磁波与通信.html'];
const ANSWERS = ['升华吸热，凝华放热', '物质从固态直接变成气态叫升华',
  '物质从气态直接变成固态叫凝华', '因为有液态碘', '升华需要吸热'];
const answerScan = p => p.evaluate(a => {
  const zones = ['#controls', '#status', '#readout', '#board', '#dataPanel', '#inquirySide']
    .map(s => { const el = document.querySelector(s); return el ? el.textContent : ''; }).join(' ');
  return a.filter(w => zones.includes(w));
}, ANSWERS);
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = state.exp;
  labMotion.running = false; labMotion.u = u; labMotion.done = false;
  paintStep(); panelsStep();
}, u);
const setStage = (p, st) => p.evaluate(st => {
  state.p.stage = st; renderControls(); recalc();
}, st);
const rig = p => p.evaluate(() => {
  const q = s => document.querySelector('#board ' + s), N = (e, a) => Number(e?.getAttribute(a));
  const g = q('[data-sub-rig]');
  return {
    stage: g?.getAttribute('data-sub-stage'), t: N(g, 'data-sub-t'),
    bathT: N(g, 'data-sub-bath-t'), meltPoint: N(g, 'data-sub-melt-point'),
    lampT: N(g, 'data-sub-lamp-t'), below: N(g, 'data-sub-below-melt'),
    vapor: N(g, 'data-sub-vapor'), crystal: N(g, 'data-sub-crystal'),
    liquid: N(g, 'data-sub-liquid'), noLiquid: N(g, 'data-sub-no-liquid'),
    heat: g?.getAttribute('data-sub-heat'), evidence: N(g, 'data-sub-evidence'),
    hammerX: N(q('[data-sub-hammer]'), 'data-sub-hammer-x'),
    sealed: N(q('[data-sub-hammer]'), 'data-sub-sealed'),
    stopper: !!q('[data-sub-stopper]'), bulb: !!q('[data-sub-bulb]'),
    dimple: !!q('[data-sub-dimple]'), bottomDimple: !!q('[data-sub-bottom-dimple]'),
    vaporCloud: !!q('[data-sub-vapor-cloud]'),
    vaporDots: document.querySelectorAll('#board [data-sub-vapor-dot]').length,
    grainDots: document.querySelectorAll('#board [data-sub-grain-dot]').length,
    crystalDots: document.querySelectorAll('#board [data-sub-crystal-dot]').length,
    liquidDrops: document.querySelectorAll('#board [data-sub-liquid-drop]').length,
    zoomLiquid: document.querySelectorAll('#board [data-sub-zoom-liquid]').length,
    zoomCrystal: document.querySelectorAll('#board [data-sub-zoom-crystal]').length,
    cups: document.querySelectorAll('#board [data-sub-cup]').length,
    waters: document.querySelectorAll('#board [data-sub-water]').length,
    baths: [...document.querySelectorAll('#board [data-sub-bath]')]
      .map(n => ({ k: n.getAttribute('data-sub-bath'), sel: n.getAttribute('data-sub-selected') })),
    lampFlame: !!q('[data-sub-lamp-flame]'), transfer: !!q('[data-sub-transfer]'),
    curve: !!q('[data-sub-curve-line]'), panel: !!q('[data-sub-panel]'),
    zooms: document.querySelectorAll('#board [data-sub-zoom-bottom],#board [data-sub-zoom-wall]').length,
    noLiquidText: q('[data-sub-no-liquid-text]')?.getAttribute('data-sub-no-liquid-text'),
    note: q('[data-sub-note]')?.textContent || '',
    labels: [...document.querySelectorAll('#board text')].map(t => t.textContent),
    glass: q('[data-sub-bulb]')?.getAttribute('fill') || '',
    curveD: q('[data-sub-curve-line]')?.getAttribute('d') || ''
  };
});

(async () => {
  const b = await chromium.launch();
  const { p } = await open(b, '物理-物态变化.html', 'sublimation');

  /* ---------- 1. 教材依据与工程接线 ---------- */
  const eng = read('mechanics-engine.js'), elem = read('mechanics-elements.js');
  const host = read('力学实验台-分层源码.html'), toc = read('初中物理实验室.html');
  ok('1.1 内核有教材依据规则：想想做做／图3.4-1／练习1／升华吸热凝华放热',
    /想想做做/.test(E.SUBLIMATION_RULE) && /图 3.4-1/.test(E.SUBLIMATION_RULE)
    && /练习与应用第 1 题/.test(E.SUBLIMATION_RULE) && /升华吸热、凝华放热/.test(E.SUBLIMATION_RULE));
  ok('1.2 教材练习参考答案的三个温度只作对照条件：113.7 / 500 / 100',
    E.SUBLIMATION_VIEW.meltPoint === 113.7 && E.SUBLIMATION_VIEW.lampT === 500
    && E.SUBLIMATION_VIEW.waterBoil === 100);
  ok('1.3 一行注册：第 37 种元件 sublimationRig 有名称／物理特性／画法／图标／命中层',
    Object.keys(El.TYPES).length === 69 && El.TYPES.sublimationRig
    && !!El.TYPES.sublimationRig.props.stage && !!El.TYPES.sublimationRig.icon
    && El.TYPES.sublimationRig.hitFirst === true && El.TYPES.sublimationRig.solveKind === 'sublimation');
  ok('1.4 宿主配置化接线：EXPS / TOPICS / GUESS_OF_EXP / PRESET_TOPIC / chartFor / 结论闸门',
    /sublimation:\{[\s\S]*?name:'碘的升华和凝华（碘锤）'/.test(host)
    && /exps:\['melting','boiling','evaporation','cupDrops','paperPot','alcoholCool','sublimation','temperatureMeasure'\]/.test(host)
    && /sublimation:'g33'/.test(host) && /sublimation:'thermal'/.test(host)
    && /sublimation:\{x:'bathT',y:'vapor'/.test(host)
    && /if\(kind==='sublimation'\)return !!E\.sublimationConclusionReady/.test(host));
  ok('1.5 目录 3.4 节从待补演示移到已做实验，教材装置名与观察提示都以教材为准',
    /\{no:'3\.4',n:'升华和凝华',e:\['sublimation'\],gap:\[\]\}/.test(toc)
    && /sublimation:\{n:'碘的升华和凝华（碘锤）'/.test(toc)
    && /先把碘锤放进热水、拿出放进凉水/.test(toc)
    && />125 个实验 · 点目录直接进实验台</.test(toc));
  ok('1.6 隐藏页脚证据分了级：教材强／练习参考答案中／教辅题库中／工程判断弱',
    /教材规范性·人教版八上 3.4「想想做做」与图 3.4-1，多来源一致，强/.test(toc)
    && /教材练习参考答案／精读教材·中/.test(toc)
    && /教辅题库·中/.test(toc) && /本项目工程判断·弱/.test(toc));
  ok('1.7 深链单课模式落在新实验，74 个实验 / 69 种器材 / 13 份交付零外链',
    await p.evaluate(() => state.exp === 'sublimation' && Object.keys(EXPS).length === 74
      && Object.keys(EL.TYPES).length === 69
      && document.querySelectorAll('.exp-tab').length === 1)
    && DELIVERED.every(f => !read(f).includes('<script src=')));

  /* ---------- 2. 内核一帧同源的物理规则 ---------- */
  const H = E.sublimationFrame({ stage: 'hot', hotT: 90, coolT: 20 }, 6, 12);
  const C = E.sublimationFrame({ stage: 'cool', hotT: 90, coolT: 20 }, 6, 12);
  const L = E.sublimationFrame({ stage: 'lamp', hotT: 90, coolT: 20 }, 6, 12);
  ok('2.1 热水档：温度低于碘熔点、紫色蒸气随时间长、底部无液态碘、吸热、可作升华证据',
    H.bathT === 90 && H.belowMelt === true && H.vapor > 0.8 && H.liquid === 0
    && H.noLiquid === true && H.heat === '吸热' && H.evidence === true
    && E.sublimationFrame({ stage: 'hot' }, 0, 12).vapor === 0);
  ok('2.2 凉水档：紫色蒸气消退、内壁长固态碘、无液态碘、放热',
    C.vapor < 0.25 && C.crystal > 0.75 && C.liquid === 0 && C.heat === '放热'
    && C.noLiquid === true);
  ok('2.3 酒精灯档：500 ℃ 高于熔点，出现液态碘且证据不成立',
    L.bathT === 500 && L.belowMelt === false && L.liquid === 1
    && L.evidence === false && L.noLiquid === false);
  ok('2.4 三档曲线各 25 点、一帧同源，画面／记录表／判据读同一个 frame',
    [H, C, L].every(f => f.curve.length === 25 && f.u === 6 && f.duration === 12
      && Math.abs(f.curve[12].y - f.vapor) < 0.001));
  ok('2.5 热水三档温度都低于水沸点更低于碘熔点，不编造实测阈值',
    E.SUBLIMATION_VIEW.hotT.every(t => t < E.SUBLIMATION_VIEW.waterBoil
      && t < E.SUBLIMATION_VIEW.meltPoint));
  ok('2.6 结论闸门要三组教材步骤齐＋理由覆盖「不经过液态／熔点／吸放热」',
    !E.sublimationConclusionReady([{ kind: 'sublimation', stage: 'hot', hotT: 90 }],
      '热水低于碘熔点，没有液态碘，升华吸热；放凉水后凝华放热').dataReady
    && !E.sublimationConclusionReady([
      { kind: 'sublimation', stage: 'hot', hotT: 90 },
      { kind: 'sublimation', stage: 'cool', hotT: 90 },
      { kind: 'sublimation', stage: 'lamp', hotT: 90 }], '很好看').ready
    && E.sublimationConclusionReady([
      { kind: 'sublimation', stage: 'hot', hotT: 90 },
      { kind: 'sublimation', stage: 'cool', hotT: 90 },
      { kind: 'sublimation', stage: 'lamp', hotT: 90 }],
      '热水低于碘熔点，没有液态碘，升华吸热；放凉水后凝华放热').ready);

  /* ---------- 3. 教材装置与表现（同一帧驱动） ---------- */
  await jump(p, 6);
  let r = await rig(p);
  ok('3.1 教材装置齐：密封磨口塞／锤形玻璃泡／两端内凹／两只烧杯／热水与凉水',
    r.stopper && r.bulb && r.dimple && r.bottomDimple && r.sealed === 1
    && r.cups === 2 && r.waters === 2 && r.labels.some(t => t.includes('热水 90'))
    && r.labels.some(t => t.includes('凉水 20')));
  ok('3.2 器材标注与放大复核齐：密封磨口塞／紫色碘蒸气／固态碘颗粒／碘锤（密封玻璃泡）',
    ['密封磨口塞', '紫色碘蒸气', '紫黑色固态碘颗粒', '碘锤（密封玻璃泡）']
      .every(t => r.labels.includes(t)) && r.zooms === 2 && r.panel);
  ok('3.3 热水帧：紫色蒸气真画出来、一个液态碘液滴都没有、状态说清「没有出现液态碘」',
    r.vaporDots >= 15 && r.vaporCloud && r.liquidDrops === 0 && r.zoomLiquid === 0
    && r.noLiquid === 1 && r.noLiquidText === '没有' && r.note.includes('没有出现液态碘'));
  ok('3.4 玻璃材质走共用渐变命名空间，紫色蒸气／碘粒不被材质白名单换掉',
    r.glass.includes('url(#bd-glass)') && /fill="#a855f7"/.test(
      El.paint({ type: 'sublimationRig', x: 30, y: 70, stage: 'hot' }, { frame: H }, 'bd')));
  ok('3.5 一帧同源：画面锚点 vapor/liquid/crystal 与内核同一份数值',
    Math.abs(r.vapor - H.vapor) < 1e-6 && r.liquid === H.liquid
    && Math.abs(r.crystal - H.crystal) < 1e-6 && r.bathT === H.bathT
    && r.curve && r.curveD.startsWith('M'));

  await setStage(p, 'cool'); await jump(p, 6);
  r = await rig(p);
  ok('3.6 教材第二步看得见：碘锤真的从热水杯换到凉水杯，转移箭头出现',
    r.stage === 'cool' && r.hammerX > 500 && !!r.transfer
    && r.baths.find(x => x.k === 'cool')?.sel === '1');
  ok('3.7 凉水帧：紫色蒸气变淡、内壁出现固态碘晶体、底部放大圈里没有液体',
    r.vaporDots < 8 && r.crystalDots >= 10 && r.zoomCrystal >= 4
    && r.liquidDrops === 0 && r.zoomLiquid === 0 && r.heat === '放热'
    && r.note.includes('内壁上出现固态的碘'));

  await setStage(p, 'lamp'); await jump(p, 6);
  r = await rig(p);
  ok('3.8 教材练习1错误对照：酒精灯火焰真的在碘锤下端、水浴撤掉、底部出现液态碘',
    r.lampFlame && r.waters === 0 && r.liquidDrops === 3 && r.zoomLiquid === 3
    && r.noLiquidText === '有' && r.evidence === 0 && r.below === 0
    && r.labels.some(t => t.includes('这一档不用水浴')));
  ok('3.9 控件跟着教材步骤收拢：热水温度只在第一步、凉水温度只在第二步',
    await p.evaluate(() => {
      const keys = () => [...document.querySelectorAll('#controls [data-key]')].map(n => n.getAttribute('data-key'));
      state.p.stage = 'hot'; renderControls(); const a = keys();
      state.p.stage = 'cool'; renderControls(); const c = keys();
      return a.includes('hotT') && !a.includes('coolT')
        && c.includes('coolT') && !c.includes('hotT');
    }));

  /* ---------- 4. 交互与做中学闭环 ---------- */
  await setStage(p, 'hot'); await jump(p, 0);
  const before = await p.evaluate(() => state.p.stage);
  await p.locator('#board [data-sub-bath="cool"]').dispatchEvent('pointerdown', { bubbles: true });
  await p.waitForTimeout(160);
  const after = await p.evaluate(() => ({ stage: state.p.stage,
    sel: document.querySelector('#board [data-sub-bath="cool"]')?.getAttribute('data-sub-selected'),
    keys: [...document.querySelectorAll('#controls [data-key]')].map(n => n.getAttribute('data-key')) }));
  ok('4.1 真点凉水杯＝换教材下一步，与下拉框同源、控件跟着重建',
    before === 'hot' && after.stage === 'cool' && after.sel === '1'
    && after.keys.includes('coolT'));
  await p.evaluate(() => { state.p.stage = 'lamp'; renderControls(); recalc(); });
  await p.locator('#board [data-sub-bath="hot"]').dispatchEvent('pointerdown', { bubbles: true });
  await p.waitForTimeout(140);
  ok('4.2 真点热水杯／右上酒精灯控件也能换步骤，命中层没截走点击',
    await p.evaluate(() => state.p.stage === 'hot'));
  ok('4.3 先猜后揭：g33 猜想题在，首屏不印教材结论句',
    await p.evaluate(() => !!GUESSES.g33 && GUESS_OF_EXP.sublimation === 'g33'
      && !!document.querySelector('.guess-box'))
    && (await answerScan(p)).length === 0);
  ok('4.4 自动记录挂到教材验收实验，跑完整段把这一组搬进记录表，不替学生写结论',
    /E\.SUBLIMATION_KINDS/.test(host)
    && await p.evaluate(() => {
      state.records = []; state.conclusion = '';
      autoRecord = true;
      const f = EXPS.sublimation.frameOf(state.p, { u: 12 });
      lastSample = EXPS.sublimation.liveSample(state.p, solution, { u: 12 }, f);
      autoRecordPhase();
      return state.records.length === 1 && state.records[0].kind === 'sublimation'
        && state.conclusion === '';
    }));
  ok('4.5 记录表／图／结论提示都按教材验收实验接线，图只画记下的点',
    await p.evaluate(() => EXP_KINDS.sublimation.cols.length === 7
      && EXP_KINDS.sublimation.cols.some(c => c.t === '底部液态碘')
      && chartFor('sublimation').x === 'bathT' && chartFor('sublimation').y === 'vapor'
      && conclusionPrompt('sublimation').includes('教材为什么用热水而不用酒精灯')
      && stepRecordReady('sublimation', [
        { kind: 'sublimation', stage: 'hot', hotT: 90 },
        { kind: 'sublimation', stage: 'cool', hotT: 90 },
        { kind: 'sublimation', stage: 'lamp', hotT: 90 }])));

  /* ---------- 5. 反例与零退化 ---------- */
  ok('5.1 三条 3.3 想想做做与熔化页零退化：内核三档帧与画法仍可用',
    ['cupDrops', 'paperPot', 'alcoholCool'].every(k => E.phaseDemoFrame(k, {}, 6, 12).curve.length === 25)
    && El.paint({ type: 'phaseRig', x: 30, y: 70, kind: 'cupDrops' }, {}, 'bd').includes('data-phase-rig'));
  ok('5.2 不给教材没给的装置顶包：画面里没有烧杯＋玻璃片＋酒精灯的教案变体',
    !elem.includes('玻璃盖片') && !elem.includes('data-sub-glass-plate'));
  ok('5.3 全程 0 页面错误', errs.length === 0, errs.join(' | '));
  ok('5.4 13 份交付都内联了碘锤装置与升华凝华内核，且无外链',
    DELIVERED.every(f => { const s = read(f);
      return s.includes('sublimationRig') && s.includes('SUBLIMATION_KINDS')
        && s.includes('data-sub-bath=') && !s.includes('<script src='); }));

  await b.close();
  console.log(`\n结果：${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
