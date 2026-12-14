/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「惯性：车突然启动 / 急刹车要按车—物块两体相对运动实现」专项。
 *
 * ken哥反馈：「惯性应该车突然启动上面的木块相对车往后移动然后再跟车一起往前移动
 *            突然刹车反过来车先逐渐停木块还往前一小会再跟车一起停」
 * 旧版两场景用同一条 carrier=150*f、carried=0.5*a*U²，且把 a=2.94 m/s²
 * 当成 2.94 px/s² 用，1.4 s 物块只挪 2.88 px；物块还画在车外、箭头只会向右。
 *
 * 三格验证：① 旧题不退化（抽桌布/弹纸片、主探究、旧数量断言、记录闸门）；
 *          ② 新题（两场景方向相反、摩擦追上后同速、车先停物块后停、物块全程在车上）；
 *          ③ 反例（质量不改相对位移、演示不进记录表、非惯性页不串场、
 *             方向词只有一份来源、箭头负值不许被截成 0 长度）。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 800)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;

/* ============ 1. 内核：两体相对运动（唯一公式来源） ============ */
const E = require('../mechanics-engine.js');
const V = E.INERTIA_DEMOS.vehicle;
const DUR = E.INERTIA_DEMOS.duration;
const mu = E.frictionCoefficient ? E.frictionCoefficient('wood') : 0.3;
const aPx = E.inertiaVehicleFrame('start', 0).aBlock;

ok('1.1 车—物块参数满足教材方向：启动加速度与刹车减速度都大于车面摩擦能给物块的加速度',
  V.v1 / V.tLaunch > aPx && V.aBrake > aPx && V.carW > V.blockX0 + 30,
  JSON.stringify({ aCar: V.v1 / V.tLaunch, aBrake: V.aBrake, aBlock: aPx }));
ok('1.2 🔴 m/s² 先乘 pxPerM 换成 px/s²，不再把 2.94 m/s² 当 2.94 px/s²',
  near(aPx, mu * E.GRAVITY_VIEW.places.earth.g * V.pxPerM, 0.01) && aPx > 100,
  JSON.stringify({ aBlock: aPx, mu, g: E.GRAVITY_VIEW.places.earth.g, pxPerM: V.pxPerM }));

const s01 = E.inertiaVehicleFrame('start', 0.1);
const s02 = E.inertiaVehicleFrame('start', 0.2);
const s06 = E.inertiaVehicleFrame('start', 0.6);
const s10 = E.inertiaVehicleFrame('start', 1.0);
const s14 = E.inertiaVehicleFrame('start', 1.4);
ok('1.3 突然启动：物块相对小车向后（rel<0），车速大于物块速度，车面摩擦正在带动物块',
  s02.rel < 0 && s02.relDir === 'back' && s02.carV > s02.blockV
  && s01.stage.includes('向后') && s02.stage.includes('带动物块')
  && s02.together === false,
  JSON.stringify([s01, s02]));
ok('1.4 突然启动：摩擦让物块速度追上小车，之后两者同速、相对位移不再变',
  s06.rel < s02.rel && s10.together === true && s10.carV === s10.blockV
  && s10.stage.includes('一起向前') && s14.rel === s10.rel && s14.carV === s14.blockV,
  JSON.stringify([s06.rel, s10.rel, s14.rel, s10.carV, s10.blockV]));

const p02 = E.inertiaVehicleFrame('stop', 0.2);
const p04 = E.inertiaVehicleFrame('stop', 0.4);
const p08 = E.inertiaVehicleFrame('stop', 0.8);
const p14 = E.inertiaVehicleFrame('stop', 1.4);
ok('1.5 急刹车：物块相对小车向前（rel>0），车减得比物块快，车先停物块还在向前',
  p02.rel > 0 && p02.relDir === 'front' && p02.carV < p02.blockV
  && p04.carV === 0 && p04.blockV > 0 && p04.stage.includes('车已停'),
  JSON.stringify([p02, p04]));
ok('1.6 急刹车：物块也停下后和小车一起停住，相对位移收敛不再变',
  p08.together === true && p08.carV === 0 && p08.blockV === 0
  && p14.rel === p08.rel && p14.together === true,
  JSON.stringify([p08.rel, p14.rel, p08.carV, p08.blockV]));
ok('1.7 🔴 两个场景方向相反，不再共用同一条 carrier=150*f 的假动画',
  s06.rel < 0 && p08.rel > 0 && s06.carS !== p08.carS
  && E.inertiaDemoFrame({ scene: 'start' }, 0.6, DUR).rel < 0
  && E.inertiaDemoFrame({ scene: 'stop' }, 0.6, DUR).rel > 0,
  JSON.stringify({ start: s06.rel, stop: p08.rel }));

const W = E.inertiaRelWords;
ok('1.8 有符号相对位移只在内核翻译成人话：向后／向前／没有相对滑动',
  W('start', { rel: -12, together: false }).dir === 'back'
  && W('start', { rel: -12, together: false }).word === '向后'
  && W('start', { rel: -12, together: false }).relText === '向后 12.00 px'
  && W('stop', { rel: 8, together: false }).dir === 'front'
  && W('stop', { rel: 8, together: false }).word === '向前'
  && W('start', { rel: 0, together: false }).relText === '没有相对滑动',
  JSON.stringify([W('start', { rel: -12 }), W('stop', { rel: 8 })]));
ok('1.9 收敛提示按场景分：启动是同速一起向前，刹车是都停住，且都在内核里',
  W('start', { rel: -47, together: true }).togetherNote.includes('一起向前')
  && W('stop', { rel: 24, together: true }).togetherNote.includes('都停住')
  && W('start', { rel: -12, together: false }).togetherNote.includes('仍在变'),
  JSON.stringify([W('start', { rel: -47, together: true }).togetherNote,
    W('stop', { rel: 24, together: true }).togetherNote]));

const fStart = E.inertiaDemoFrame({ scene: 'start', mass: 0.5 }, 0.6, DUR);
const fStop = E.inertiaDemoFrame({ scene: 'stop', mass: 0.5 }, 0.5, DUR);
ok('1.10 一帧里方向／阶段／两体速度／收敛提示同源，画面与运动条都读这几个字段',
  fStart.vehicle === true && fStart.word === '向后' && fStart.relDir === 'back'
  && fStart.carV === fStart.carV && fStart.carrier === s06.carS
  && fStart.carried === s06.blockS && fStart.fall === 0
  && fStop.vehicle === true && fStop.word === '向前' && fStop.stage.length > 0
  && typeof fStart.togetherNote === 'string',
  JSON.stringify({ s: [fStart.word, fStart.carV, fStart.blockV], p: [fStop.word, fStop.stage] }));
ok('1.11 反例：改质量不改相对位移与两体速度，只改「改变状态需要的 F」',
  ['start', 'stop'].every(sc => {
    const a = E.inertiaDemoFrame({ scene: sc, mass: 0.5 }, 0.6, DUR);
    const b = E.inertiaDemoFrame({ scene: sc, mass: 5 }, 0.6, DUR);
    return a.rel === b.rel && a.carV === b.carV && a.blockV === b.blockV
      && b.forceToChange > a.forceToChange;
  }),
  JSON.stringify([E.inertiaDemoFrame({ scene: 'start', mass: 5 }, 0.6, DUR).rel,
    E.inertiaDemoFrame({ scene: 'start', mass: 5 }, 0.6, DUR).forceToChange]));
ok('1.12 反例：抽桌布／弹纸片仍是快速接触模型，不串成车—物块两体',
  ['cloth', 'egg'].every(sc => {
    const f = E.inertiaDemoFrame({ scene: sc }, 1.4, DUR);
    return f.vehicle === false && f.rel > 0 && f.carV === 0 && f.blockV === 0;
  })
  && E.inertiaDemoFrame({ scene: 'egg' }, 1.4, DUR).fall === 1
  && E.inertiaDemoFrame({ scene: 'egg' }, 0, DUR).fall === 0,
  JSON.stringify(E.inertiaDemoFrame({ scene: 'cloth' }, 1.4, DUR)));
ok('1.13 旧题不退化：三种表面主探究仍是同一高度静止滑下、a=μg、停稳才可记',
  E.inertiaParams({ surface: 'towel' }).sMax < E.inertiaParams({ surface: 'wood' }).sMax
  && E.inertiaFrame({ surface: 'wood' }, 99, 3).done === true
  && E.solve('inertiaLab', { surface: 'wood' }).ok === true
  && E.INERTIA_DEMOS.list.length === 4
  && E.inertiaDemoInfo('start').predict.includes('先向哪边滑')
  && E.inertiaDemoInfo('stop').predict.includes('会不会一起停住'),
  JSON.stringify([E.inertiaParams({ surface: 'towel' }).sMax,
    E.inertiaParams({ surface: 'wood' }).sMax]));

/* ============ 2. 画法：方向箭头、物块全程在车上、读数卡 ============ */
const EL = require('../mechanics-elements.js');
const demoView = f => ({ carrier: f.carrier, carried: f.carried, rel: f.rel, fall: f.fall,
  keep: f.keep, forceToChange: f.forceToChange, a: f.a, name: f.name, phase: f.phase,
  stage: f.stage, carV: f.carV, blockV: f.blockV, together: f.together, relDir: f.relDir,
  word: f.word, relText: f.relText, togetherNote: f.togetherNote, scene: f.scene,
  carrierName: f.carrierName, keptName: f.keptName });
const paintAt = (sc, t) => EL.paint(Object.assign({ id: 'ir', type: 'inertiaRig',
  x: E.INERTIA_VIEW.x0, y: E.INERTIA_VIEW.groundY, surface: 'wood', mass: 0.5,
  mode: 'demo', scene: sc, run: 0.4 }, {}), demoView(E.inertiaDemoFrame({ scene: sc, mass: 0.5 }, t, DUR)));
const attr = (s, k) => { const m = s.match(new RegExp(k + '="([^"]*)"')); return m ? m[1] : null; };
const arrowX = s => {
  const m = s.match(/data-inertia-demo-arrow="1"[^>]*x1="([-\d.]+)"[^>]*x2="([-\d.]+)"/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};
const onCar = s => {
  const car = s.match(/data-inertia-demo-carrier="1" transform="translate\(([-\d.]+)/);
  const kept = s.match(/data-inertia-demo-kept="1" transform="translate\(([-\d.]+)/);
  return car && kept ? Number(kept[1]) - Number(car[1]) : null;
};

const pk02 = paintAt('start', 0.2), pk10 = paintAt('start', 1.0);
const pkP02 = paintAt('stop', 0.2), pkP08 = paintAt('stop', 0.8);
ok('2.1 🔴 突然启动箭头真的向左：x2<x1，方向标 back，不再把负 rel 截成零长度',
  arrowX(pk02) && arrowX(pk02)[1] < arrowX(pk02)[0] - 5
  && attr(pk02, 'data-inertia-arrow-dir') === 'back'
  && pk02.includes('data-inertia-arrow-head="1"')
  && pk02.includes('物块相对小车向后'),
  JSON.stringify({ x: arrowX(pk02), dir: attr(pk02, 'data-inertia-arrow-dir') }));
ok('2.2 急刹车箭头真的向右：x2>x1，方向标 front，与启动相反',
  arrowX(pkP02) && arrowX(pkP02)[1] > arrowX(pkP02)[0] + 2
  && attr(pkP02, 'data-inertia-arrow-dir') === 'front'
  && pkP02.includes('物块相对小车向前'),
  JSON.stringify({ x: arrowX(pkP02), dir: attr(pkP02, 'data-inertia-arrow-dir') }));
ok('2.3 同速／同停以后画收敛说明，阶段与两边速度都进读数卡',
  attr(pk10, 'data-inertia-together') === '1'
  && pk10.includes('data-inertia-together="1"')
  && pk10.includes('两者已同速，一起向前')
  && pk10.includes('小车 v = 240 px/s') && pk10.includes('物块 v = 240 px/s')
  && pkP08.includes('车与物块都停住')
  && pkP08.includes('小车 v = 0 px/s') && pkP08.includes('物块 v = 0 px/s'),
  JSON.stringify([attr(pk10, 'data-inertia-together'), attr(pkP08, 'data-inertia-together')]));
ok('2.4 🔴 物块全程画在车面上：两场景各 8 帧，相对车坐标都在 [0, carW-30]',
  ['start', 'stop'].every(sc => [0, 0.1, 0.2, 0.3, 0.45, 0.6, 1.0, 1.4].every(t => {
    const d = onCar(paintAt(sc, t));
    return d !== null && d >= -0.01 && d <= V.carW - 30 + 0.01;
  })),
  JSON.stringify(['start', 'stop'].map(sc => [0, 0.2, 0.6, 1.4].map(t => [sc, t, onCar(paintAt(sc, t))]))));
ok('2.5 向左箭头时标签靠左端右对齐，小车开到画面右侧也不会压到读数卡',
  pk10.includes('text-anchor="end"') && pk10.includes('data-inertia-arrow-label="1"')
  && pkP08.includes('text-anchor="start"'),
  (pk10.match(/<text data-inertia-arrow-label[^>]*>/) || [''])[0]);
ok('2.6 读数卡给两体速度、阶段、方向、F、m、a；阶段／观察／收敛三行在左侧空白',
  ['data-inertia-stage-line', 'data-inertia-keep-line', 'data-inertia-together-line',
    'data-inertia-vcar', 'data-inertia-vblock', 'data-inertia-rel',
    'data-inertia-force', 'data-inertia-mass', 'data-inertia-a',
    'data-inertia-together', 'data-inertia-note'].every(k => pk10.includes(k))
  && pk10.includes('相对位移与质量无关')
  && !pk10.includes('相对小车没有 0.00 px'), pk10.slice(-500));
const cloth = EL.paint(Object.assign({ id: 'ir', type: 'inertiaRig', x: 130, y: 330,
  surface: 'wood', mass: 0.5, mode: 'demo', scene: 'cloth', run: 0.4 }, {}),
  { carrier: 80, carried: 2, rel: 78, fall: 0.5, keep: '桌布被快速抽走，杯子几乎留在原处',
    forceToChange: 1.5, a: 3 });
ok('2.7 反例：抽桌布仍是旧的正向箭头与旧文案，不被两体模型串场',
  cloth.includes('相对位移 78（与质量无关）')
  && arrowX(cloth) && arrowX(cloth)[1] > arrowX(cloth)[0]
  && !cloth.includes('data-inertia-vcar') && !cloth.includes('阶段：'),
  cloth.slice(-300));

/* ============ 3. 浏览器：真人点演示 + 确定性跳帧 ============ */
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console::' + m.text()); });
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(350);
  await I124(p,'lab');
  await p.click('[data-exp="inertia"]'); await p.waitForTimeout(150);

  const jump = u => p.evaluate(u => {
    if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
    /* 保留 running=true 才会走「正在演示」那一段文案；RAF 已取消，帧不会再自己跳 */
    labMotion.handle = null; labMotion.exp = 'inertia'; labMotion.running = true;
    labMotion.u = u; labMotion.done = u >= E.inertiaDemoDuration(state.p.scene);
    paintStep(); updateMotionBar(); panelsStep();
  }, u);
  const snap = () => p.evaluate(() => {
    const q = s => document.querySelector('#board ' + s);
    const d = q('[data-inertia-demo-rig]'), a = q('[data-inertia-demo-arrow]');
    const car = q('[data-inertia-demo-carrier]'), kept = q('[data-inertia-demo-kept]');
    const lab = q('[data-inertia-arrow-label]'), card = q('[data-inertia-card]');
    const n = v => Number(v || 0);
    const tx = s => n((s?.getAttribute('transform') || '').replace(/[^\d.\-]/g, ''));
    const R = e => e ? e.getBoundingClientRect() : null;
    const hit = (x, y) => { const r = R(x), c = R(y); return !!(r && c && r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top); };
    /* 只量顶部三行文字：整组的同名属性、卡片内部文字都不算「压到卡片」 */
    const topLines = [...document.querySelectorAll('#board text[data-inertia-stage-line],#board text[data-inertia-keep-line],#board text[data-inertia-together-line]')];
    return {
      scene: d?.getAttribute('data-inertia-demo-scene'),
      rel: n(d?.getAttribute('data-inertia-rel')),
      dir: d?.getAttribute('data-inertia-rel-dir'),
      word: d?.getAttribute('data-inertia-rel-word'),
      together: d?.getAttribute('data-inertia-together'),
      carV: n(d?.getAttribute('data-inertia-car-v')),
      blockV: n(d?.getAttribute('data-inertia-block-v')),
      stage: d?.getAttribute('data-inertia-stage'),
      arrowX: a ? [+a.getAttribute('x1'), +a.getAttribute('x2')] : null,
      onCar: tx(kept) - tx(car),
      stageText: (q('[data-inertia-stage]')?.textContent || ''),
      hint: (document.querySelector('#motionHint')?.textContent || '').trim(),
      readout: (document.querySelector('#readout')?.textContent || '').trim().replace(/\s+/g, ''),
      note: (document.querySelector('#inertiaDemoNote')?.textContent || '').trim(),
      gate: document.querySelector('#labRec')?.getAttribute('data-gate'),
      recBtn: document.querySelector('#labRec')?.textContent || '',
      labelHitsCard: hit(lab, card),
      topHitsCard: topLines.some(x => hit(x, card)),
      carHitsCard: hit(car, card),
      keptHitsCard: hit(kept, card),
      arrowHitsCard: hit(a, card),
      cardH: card?.getAttribute('height')
    };
  });

  await p.click('[data-inertia-demo="start"]'); await p.waitForTimeout(120);
  await jump(0.2); const a02 = await snap();
  await jump(1.0); const a10 = await snap();
  ok('3.1 真人点「突然启动」：前期物块相对车向后、车速大于物块速度、箭头向左',
    a02.scene === 'start' && a02.rel < 0 && a02.dir === 'back' && a02.word === '向后'
    && a02.carV > a02.blockV && a02.arrowX[1] < a02.arrowX[0]
    && a02.together === '0' && a02.hint.includes('向后'),
    JSON.stringify({ rel: a02.rel, dir: a02.dir, v: [a02.carV, a02.blockV], arrow: a02.arrowX }));
  ok('3.2 突然启动后期：物块与小车同速一起向前，相对位移不再变，收敛提示出现',
    a10.together === '1' && a10.carV === a10.blockV
    && a10.rel <= a02.rel && a10.stage.includes('一起向前')
    && a10.hint.includes('位置不再变'),
    JSON.stringify({ together: a10.together, v: [a10.carV, a10.blockV],
      rel: [a02.rel, a10.rel], stage: a10.stage, hint: a10.hint.slice(0, 120) }));
  ok('3.3 读数区把两边速度分开给，学生看得出「谁先动、谁被带着追上」',
    a02.readout.includes('小车速度') && a02.readout.includes('物块速度')
    && a02.readout.includes(String(a02.carV)) && a02.readout.includes(String(a02.blockV)),
    a02.readout);
  ok('3.4 先猜—再看提示给的是本场景的预测问题，演示不进记录表',
    a02.note.includes('先猜') && a02.note.includes('突然向前开')
    && a02.recBtn.includes('演示不进记录表'),
    JSON.stringify({ note: a02.note.slice(0, 120), btn: a02.recBtn }));

  await p.click('[data-inertia-demo="stop"]'); await p.waitForTimeout(120);
  await jump(0.38); const b04 = await snap();
  await jump(0.9); const b09 = await snap();
  ok('3.5 真人点「急刹车」：车已停、物块还在向前，箭头向右，与启动方向相反',
    b04.scene === 'stop' && b04.rel > 0 && b04.dir === 'front' && b04.word === '向前'
    && b04.carV === 0 && b04.blockV > 0 && b04.arrowX[1] > b04.arrowX[0]
    && b04.hint.includes('车已停'),
    JSON.stringify({ rel: b04.rel, v: [b04.carV, b04.blockV], arrow: b04.arrowX, hint: b04.hint.slice(0, 110) }));
  ok('3.6 急刹车最后两者都停住，相对位移收敛，阶段写「一起停住」',
    b09.together === '1' && b09.carV === 0 && b09.blockV === 0
    && b09.stage.includes('一起停住') && b09.hint.includes('一起停住'),
    JSON.stringify({ together: b09.together, v: [b09.carV, b09.blockV], stage: b09.stage }));
  ok('3.7 反例：两场景方向真的相反，不是同一帧换标题',
    a02.rel < 0 && b04.rel > 0 && a02.dir === 'back' && b04.dir === 'front'
    && a02.onCar < 70 && b04.onCar > 70,
    JSON.stringify({ start: [a02.rel, a02.onCar], stop: [b04.rel, b04.onCar] }));

  /* 改质量＝只换实验条件，演示停在当前帧，不回起点、相对位移不变 */
  const before = b09;
  await p.evaluate(() => {
    const r = document.querySelector('#controls input[data-key="mass"]');
    r.value = '5'; r.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.waitForTimeout(120);
  const after = await snap();
  ok('3.8 🔴 演示里改质量不回到起点：同一帧、相对位移与两体速度都不变',
    after.scene === 'stop' && after.rel === before.rel
    && after.carV === before.carV && after.blockV === before.blockV
    && after.together === before.together,
    JSON.stringify({ before: [before.rel, before.carV, before.blockV],
      after: [after.rel, after.carV, after.blockV] }));

  /* 放大复核同样的几何：文字不许压到读数卡 */
  ok('3.9 画面放大复核：箭头标签、阶段／观察／收敛三行都不与读数卡矩形相交',
    !a10.labelHitsCard && !b09.labelHitsCard && !a10.topHitsCard && !b09.topHitsCard
    && a10.cardH === '172' && b09.cardH === '172',
    JSON.stringify({ a: [a10.labelHitsCard, a10.topHitsCard, a10.cardH],
      b: [b09.labelHitsCard, b09.topHitsCard, b09.cardH] }));
  ok('3.9b 🔴 放大复核：启动／刹车各 5 帧，读数卡都不盖住小车、物块或方向箭头',
    (await (async () => {
      const bad = [];
      for (const sc of ['start', 'stop']) {
        await p.click(`[data-inertia-demo="${sc}"]`); await p.waitForTimeout(90);
        for (const t of [0.05, 0.2, 0.6, 1.0, 1.39]) {
          await jump(t); const s = await snap();
          if (s.carHitsCard || s.keptHitsCard || s.arrowHitsCard || s.labelHitsCard)
            bad.push([sc, t, s.carHitsCard, s.keptHitsCard, s.arrowHitsCard, s.labelHitsCard]);
        }
      }
      return bad.length === 0;
    })()), '卡片与器材／箭头相交');
  ok('3.10 物块在两场景全程都没画到车外（真人路径抽 6 帧）',
    (await (async () => {
      const out = [];
      for (const sc of ['start', 'stop']) {
        await p.click(`[data-inertia-demo="${sc}"]`); await p.waitForTimeout(90);
        for (const t of [0.1, 0.45, 1.2]) { await jump(t); out.push((await snap()).onCar); }
      }
      return out.every(x => x >= -0.01 && x <= V.carW - 30 + 0.01);
    })()), '车面范围外');

  /* 反例：主探究、别的实验页、交付文件都不串场 */
  await p.click('#inertiaDemoBack'); await p.waitForTimeout(150);
  const back = await snap();
  await p.click('[data-exp="friction"]'); await p.waitForTimeout(150);
  const other = await p.evaluate(() => ({
    rig: !!document.querySelector('#board [data-inertia-demo-rig]'),
    card: !!document.querySelector('#board [data-inertia-vcar]'),
    note: (document.querySelector('#inertiaDemoNote')?.style.display || '')
  }));
  ok('3.11 反例：回主探究后演示装置消失；摩擦力页不串出惯性演示或速度读数卡',
    !back.scene && other.rig === false && other.card === false
    && other.note === 'none',
    JSON.stringify({ backScene: back.scene, other }));
  const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const built = FILES.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, ext: (s.match(/<script src=/g) || []).length,
      words: s.includes('inertiaRelWords') && s.includes('inertiaVehicleFrame'),
      arrow: s.includes('data-inertia-arrow-dir') && s.includes('data-inertia-vcar') };
  });
  ok('3.12 七个交付文件都零外链且内联同一份两体模型／有符号箭头',
    built.every(x => x.ext === 0 && x.words && x.arrow), JSON.stringify(built));
  ok('3.13 浏览器全程 0 个页面错误', errs.length === 0, errs.slice(0, 4).join(' | '));

  await b.close();
  console.log(`\n合计 ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
