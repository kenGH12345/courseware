/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 「流体压强与流速（单杯开孔，八下 9.2）/ 物态变化（八上第三章）」专项
 *
 * 本轮把用户点名的《流体压强与流速的关系》整页换成教材 9.2 演示实验 1：
 * 一只杯子、侧壁下方一个孔、孔高不变、只调液面高度。旧四装置规则留在内核
 * 供教师版复用，不进学生界面。第二章据此重写，三～五章热学不动。
 *
 * 三格验证：① 旧题＝27 个实验、惯性快抽、默认实验台页、六份旧单文件都不退化；
 * ② 新题＝四个新实验真的按物理量动起来、按分钟描点、结论闸门要对照齐；
 * ③ 反例＝答案不印、状态栏不印终态现象、气泡方向不反、七文件零外链、0 页面错误。
 * 判据全部量真实 DOM / 内核返回值，不靠颜色、不靠字符串「存在」当行为验证。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');   // Node 侧量内核同一份公式；页面内的 E 是打包进去的同一份
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
  '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
const ANSWERS = ['流速越大压强越小', '流速大的地方压强较小', '液面越高落得越远',
  '越高越远', '孔处压强大，水喷得远', '熔化时温度不变',
  '沸腾时温度不变', '温度越高蒸发越快', '晶体有固定熔点', '气压越小沸点越低'];
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 320)); }
};
const errs = [];
const open = async (b, file, real, width = 1440) => {
  const c = await b.newContext({ viewport: { width, height: 1000 } });
  if (real) await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(360);
  return { p, c };
};
const switchExp = async (p, key) => {
  await p.evaluate(k => document.querySelector(`[data-exp="${k}"]`).click(), key);
  await p.waitForTimeout(220);
};
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = state.exp;
  const T = E.THERMAL_VIEW.duration;
  labMotion.running = u < T; labMotion.u = u; labMotion.done = u >= T;
  paintStep(); updateMotionBar(); panelsStep();
}, u);
const rig = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  const j = q('#board [data-jet-rig]'), cup = q('#board [data-jet-cup]'), t = q('#board [data-thermal-rig]');
  const num = (el, a) => el ? Number(el.getAttribute(a)) : null;
  return {
    jet: j ? {
      cups: j.getAttribute('data-jet-cups'), done: j.getAttribute('data-jet-done'),
      holeH: num(j, 'data-jet-hole-h'), u: num(j, 'data-jet-u'),
      H: num(cup, 'data-jet-level-h'), h: num(cup, 'data-jet-h'),
      R: num(cup, 'data-jet-r'), s: num(cup, 'data-jet-s'), drop: num(cup, 'data-jet-drop'),
      waterH: num(q('#board [data-jet-water]'), 'data-jet-water-h'),
      plugs: document.querySelectorAll('#board [data-jet-plug]').length,
      rulers: document.querySelectorAll('#board [data-jet-ruler]').length,
      streams: document.querySelectorAll('#board [data-jet-stream]').length,
      fronts: document.querySelectorAll('#board [data-jet-front]').length,
      lands: document.querySelectorAll('#board [data-jet-land]').length,
      cardDone: num(q('#board [data-jet-card-done]'), 'data-jet-card-done'),
      cardText: (q('#board [data-jet-card-done]') ? q('#board [data-jet-card-done]').textContent : '').trim(),
      oldFlow: document.querySelectorAll('#board [data-flow-rig]').length
        + document.querySelectorAll('#board [data-flow-paper]').length,
      ctrlInputs: document.querySelectorAll('#controls input').length,
      ctrlSelects: document.querySelectorAll('#controls select').length,
      controls: (q('#controls') ? q('#controls').textContent : '').trim(),
      nan: (q('#board') ? q('#board').innerHTML : '').match(/NaN|undefined/g) || [],
      text: j.textContent
    } : null,
    th: t ? {
      kind: t.getAttribute('data-thermal-kind'), t: num(t, 'data-thermal-t'),
      T: num(t, 'data-thermal-temp'), state: t.getAttribute('data-thermal-state'),
      plateau: t.getAttribute('data-thermal-plateau'),
      boiling: t.getAttribute('data-thermal-boiling'),
      col: num(q('#board [data-thermal-column]'), 'data-thermal-column-h'),
      curve: !!q('#board [data-thermal-curve]'),
      plateauPts: num(q('#board [data-thermal-plateau-count]'), 'data-thermal-plateau-count'),
      bubbles: [...document.querySelectorAll('#board circle[data-thermal-bubble]')]
        .map(x => Number(x.getAttribute('data-thermal-bubble-r'))),
      drops: [...document.querySelectorAll('#board [data-evap-drop]')]
        .map(x => Number(x.getAttribute('data-evap-drop-rx'))),
      fan: q('#board [data-evap-fan]')?.getAttribute('transform') || '',
      remain: t.getAttribute('data-thermal-remaining'),
      text: t.textContent
    } : null,
    status: (q('#status')?.textContent || '').trim(),
    readout: (q('#readout')?.textContent || '').trim(),
    rec: q('#recBtn')?.textContent,
    auto: q('#autoRecToggle') ? getComputedStyle(q('#autoRecToggle')).display : 'missing',
    rows: document.querySelectorAll('#dataPanel tr').length
  };
});
const answerScan = p => p.evaluate(a => {
  const zones = ['#controls', '#status', '#readout', '#board', '#dataPanel', '#inquirySide']
    .map(s => { const el = document.querySelector(s); return el ? el.textContent : ''; }).join(' ');
  return a.filter(w => zones.includes(w));
}, ANSWERS);

(async () => {
  const b = await chromium.launch();
  /* ---------- 一、文件层与入口层 ---------- */
  const built = FILES.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, ext: (s.match(/<script src=/g) || []).length,
      all: ['JET_RULE', 'JET_VIEW', 'jetFrame', 'jetConclusionReady', 'THERMAL_RULE',
        'flowRig', 'thermalRig', 'fluidFlow', 'cupCount', '拔塞放水',
        'melting', 'boiling', 'evaporation', 'autoThermalSample'].every(k => s.includes(k))
        && !s.includes("registerElement('jetRig'") && !s.includes('jetFlow:{') };
  });
  ok('1.1 七个交付 HTML 零外链，且都内联同一份新规则／器材／实验／自动描点',
    built.every(x => x.ext === 0 && x.all), JSON.stringify(built.filter(x => x.ext || !x.all)));

  const { p, c } = await open(b, FILES[0]);
  const base = await p.evaluate(() => ({
    exps: document.querySelectorAll('.exp-tab').length,
    quests: document.querySelectorAll('.quest').length,
    types: Object.keys(window.MechanicsElements.TYPES).length,
    title: document.title,
    topics: document.querySelectorAll('.topic-tab').length
  }));
  ok('1.2 总复习版 74 个实验 / 74 关 / 69 种器材 / 13 个两级主题按钮',
    base.exps === 74 && base.quests === 74 && base.types === 69 && base.topics === 13,
    JSON.stringify(base));
  ok('1.3 标题改为「初中物理实验台」，热学章节不再挂在力学名下',
    base.title.includes('初中物理实验台'), base.title);

  const { p: rp } = await open(b, FILES[0], true);
  const home = await rp.evaluate(() => {
    const cards = [...document.querySelectorAll('#homeCards [data-home]')];
    return { n: cards.length, on: document.querySelector('#view-home')?.classList.contains('on'),
      widths: cards.map(x => Math.round(x.getBoundingClientRect().width)),
      last: cards[cards.length - 1]?.dataset.home,
      text: cards[cards.length - 1]?.textContent || '' };
  });
  ok('1.4 真人首页 13 张卡片，最后一张是电磁波与通信且通栏不孤单',
    home.on && home.n === 13 && home.last === 'infoTransmission'
    && home.widths[12] > home.widths[1] * 2
    && home.text.includes('九年级全一册') && home.text.includes('第二十一章'),
    JSON.stringify(home));

  const { p: tp } = await open(b, FILES[6]);
  const thermalFile = await tp.evaluate(() => ({
    topic: window.__MECH_TOPIC__, exps: [...document.querySelectorAll('.exp-tab')].map(x => x.textContent),
    elems: document.querySelectorAll('#buildPalette .pcell').length,
    quests: document.querySelectorAll('.quest').length,
    matter: !!window.Matter, ext: document.querySelectorAll('script[src]').length
  }));
  ok('1.5 按课时发的《物态变化》只有 8 个实验 / 7 种器材 / 零外链 / 不背刚体引擎',
    thermalFile.topic === 'thermal' && thermalFile.exps.length === 8
    && thermalFile.elems === 7 && thermalFile.quests === 8
    && thermalFile.ext === 0 && !thermalFile.matter, JSON.stringify(thermalFile));
  const { p: pp } = await open(b, '力学-压强.html');
  const pressureFile = await pp.evaluate(() => ({
    exps: document.querySelectorAll('.exp-tab').length,
    elems: document.querySelectorAll('#buildPalette .pcell').length,
    flow: !!document.querySelector('[data-exp="fluidFlow"]')
  }));
  ok('1.6 压强主题新增课本演示后是 15 个实验 / 13 种器材',
    pressureFile.exps === 15 && pressureFile.elems === 13 && pressureFile.flow,
    JSON.stringify(pressureFile));
  ok('1.7 反例：惯性快抽配置没被新章改掉',
    await p.evaluate(() => E.inertiaDemoDuration('cloth') === 0.56
      && E.inertiaDemoDuration('start') === 1.4));
  await c.close();

  /* ---------- 二、流体压强与流速 → 单杯侧壁开孔 ---------- */
  const { p: f, c: fc } = await open(b, FILES[0]);
  await switchExp(f, 'fluidFlow');
  const setH = v => f.evaluate(v => {
    const n = document.querySelector('#controls input[data-key="H"]');
    if (!n) return false;
    n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true }));
    n.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, v);
  const runWater = async () => {
    await f.evaluate(() => document.querySelector('#motionBtn').click());
    await f.waitForTimeout(350);
    const mid = await rig(f);
    await f.waitForTimeout(1700);
    return { mid, end: await rig(f) };
  };
  const idle = await rig(f);
  ok('2.1 这一页只有一只杯子、一个孔、一个塞子、一把尺，孔离桌面 6 cm',
    idle.jet && idle.jet.cups === '1' && idle.jet.plugs === 1
    && idle.jet.rulers === 1 && idle.jet.holeH === 0.06,
    JSON.stringify(idle.jet && { cups: idle.jet.cups, plugs: idle.jet.plugs, holeH: idle.jet.holeH }));
  ok('2.2 控件只剩「液面高度 H」，旧四装置的装置／流体／速度下拉全撤',
    idle.jet.ctrlInputs === 1 && idle.jet.ctrlSelects === 0
    && idle.jet.controls.includes('液面高度 H')
    && !/吹气|流体|教材装置/.test(idle.jet.controls), idle.jet.controls);
  ok('2.3 首屏没放水：0 股水流 / 0 个落点，读数卡写「放水后量」',
    idle.jet.streams === 0 && idle.jet.fronts === 0 && idle.jet.lands === 0
    && idle.jet.cardDone === 0 && idle.jet.cardText.includes('放水后量'),
    idle.jet.cardText.slice(0, 160));
  ok('2.4 状态栏写明属 9.2、孔高不变，旧四装置 DOM 一件不留',
    idle.status.includes('人教版八下 9.2') && idle.status.includes('一只杯子')
    && idle.jet.oldFlow === 0, idle.status.slice(0, 160));
  const badFlow = await answerScan(f);
  ok('2.5 控件／状态栏／读数／画面／记录表都不印结论', badFlow.length === 0, badFlow.join('|'));
  ok('2.6 记录表换成单杯 6 列、图表横轴 h 纵轴 R、猜想题换成单杯问题',
    await f.evaluate(() => EXP_KINDS.fluidFlow.cols.length === 6
      && EXP_KINDS.fluidFlow.cols[0].t === '液面H/cm'
      && chartFor('fluidFlow').x === 'h' && chartFor('fluidFlow').y === 'R'
      && GUESSES.g21.q.includes('一只杯子') && !GUESSES.g25),
    await f.evaluate(() => JSON.stringify({ cols: EXP_KINDS.fluidFlow.cols.map(x => x.t), chart: chartFor('fluidFlow') })));
  const { mid, end } = await runWater();
  ok('2.7 点「拔塞放水」塞子真的拔掉、水流从孔口逐帧推进',
    mid.jet.plugs === 0 && mid.jet.streams === 1 && mid.jet.fronts === 1
    && mid.jet.s > 0 && mid.jet.drop > 0 && mid.jet.u > 0
    && mid.jet.nan.length === 0,
    JSON.stringify({ u: mid.jet.u, s: mid.jet.s, drop: mid.jet.drop }));
  ok('2.8 跑完水落在桌面，落点与内核同一个 R，读数卡这时才写落点',
    end.jet.done === '1' && end.jet.lands === 1 && end.jet.cardDone === 1
    && Math.abs(end.jet.R - E.jetParams({}).cups[0].R) < 1e-4
    && /23 cm/.test(end.jet.cardText), JSON.stringify({ R: end.jet.R, card: end.jet.cardText.slice(0, 120) }));
  const changed = await setH(0.38);
  await f.waitForTimeout(240);
  const after = await rig(f);
  ok('2.9 改液面高度＝换一组实验：水面变高、塞子塞回、落点收起、孔高不变',
    changed && after.jet.H === 0.38 && after.jet.waterH > idle.jet.waterH
    && after.jet.plugs === 1 && after.jet.lands === 0 && after.jet.cardDone === 0
    && after.jet.holeH === 0.06,
    JSON.stringify({ H: after.jet.H, waterH: after.jet.waterH, plugs: after.jet.plugs }));
  ok('2.10 换高度后落点按内核变远（不是画死的固定点）',
    after.jet.R > idle.jet.R
    && Math.abs(after.jet.R - E.jetParams({ H: 0.38 }).cups[0].R) < 1e-4,
    JSON.stringify([idle.jet.R, after.jet.R]));
  ok('2.11 结论闸门认交付页 fluidFlow：3 组不同水深／落点＋自己写的解释',
    await f.evaluate(() => {
      const r = [{ kind: 'fluidFlow', h: .12, R: .17 }, { kind: 'fluidFlow', h: .22, R: .23 },
        { kind: 'fluidFlow', h: .32, R: .28 }];
      return !E.jetConclusionReady(r.slice(0, 2), '水深和落点都变了').dataReady
        && E.jetConclusionReady(r, '只改液面高度，水深和落点都变了').ready
        && !E.jetConclusionReady(r, '不知道').ready;
    }));

  /* ---------- 三、熔化：逐帧、平台、自动描点 ---------- */
  await switchExp(f, 'melting');
  const m0 = await rig(f);
  ok('3.1 首屏没开始加热：t=0、T=30 ℃、状态固态、记录按钮写明「先开始加热」',
    m0.th.t === 0 && m0.th.T === 30 && m0.th.state === '固态'
    && m0.rec.includes('先开始加热') && Math.abs(m0.th.col - 30 / 130 * 120) < 0.1,
    JSON.stringify(m0.th));
  ok('3.2 自动描点开关只在加热实验出现，默认开', m0.auto !== 'none' && m0.auto !== 'missing', m0.auto);
  /* t=1.5 还在升温段、t=6 在 48 ℃ 平台、t=12 已熔化完继续升温：
   * 三个取样点必须落在三段不同物理过程上，不能让「平台里液柱不动」被误判成坏了。 */
  await jump(f, 1.5); const m3 = await rig(f);
  await jump(f, 6); const m6 = await rig(f);
  await jump(f, 12); const m12 = await rig(f);
  ok('3.3 温度按 Q=P·t 上升 → 48 ℃ 平台 → 熔化完继续升，液柱同源',
    m3.th.T > m0.th.T && m6.th.T > m3.th.T && m6.th.T === 48 && m6.th.plateau === '1'
    && m12.th.T > 48 && m12.th.state === '液态'
    && m6.th.col > m3.th.col && m12.th.col > m6.th.col,
    JSON.stringify([m0.th.T, m3.th.T, m6.th.T, m12.th.T, m6.th.state, m12.th.state]));
  ok('3.4 温度—时间曲线由同一份积分描出，海波有水平段点',
    m6.th.curve && m6.th.plateauPts > 0, JSON.stringify(m6.th.plateauPts));
  ok('3.5 读数区的温度与画面标记同源（不是两套数）',
    m6.readout.includes(String(m6.th.T)) || m6.readout.includes('48'), m6.readout);
  await f.evaluate(() => {
    const n = document.querySelector('#controls select[data-key="material"]');
    n.value = 'paraffin'; n.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await jump(f, 6); const w6 = await rig(f);
  ok('3.6 换石蜡＝换一套器材重做：计时回到 0、这条曲线一个水平段点都没有',
    w6.th.kind === 'melting' && w6.th.plateau === '0' && w6.th.plateauPts === 0
    && w6.th.T !== 48, JSON.stringify([w6.th.T, w6.th.plateau, w6.th.plateauPts]));
  const badMelt = await answerScan(f);
  ok('3.7 熔化页不印「熔化时温度不变」这类规律', badMelt.length === 0, badMelt.join('|'));

  /* 真人路径：点一次「开始实验」，跑满 12 s 按教材每分钟描一个点（12 组） */
  await f.evaluate(() => {
    const n = document.querySelector('#controls select[data-key="material"]');
    n.value = 'haibo'; n.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await f.evaluate(() => document.querySelector('#motionBtn').click());
  await f.waitForTimeout(12900);
  const mEnd = await rig(f);
  ok('3.8 真人点一次跑完：按教材每 1 min 描一点，12 组不同时刻全进表',
    mEnd.rows >= 13 && mEnd.th.T > 60, JSON.stringify({ rows: mEnd.rows, T: mEnd.th.T }));
  /* 查教材后回补：人教版八上第三章「每隔 1 min 读一次温度」。
   * 规则文字、内核常量、按钮文案、步骤提示、宿主采样必须都说 1 min，
   * 不许出现「规则写 1 min、产物仍每 2 min」这种说一套做一套。 */
  const srcTxt = fs.readFileSync(path.join(__PROJECT_DIR__, '力学实验台-分层源码.html'), 'utf8');
  const sampleFn = srcTxt.slice(srcTxt.indexOf('function autoThermalSample'),
    srcTxt.indexOf('function labTick'));
  const sameStep = await f.evaluate(() => ({
    step: E.THERMAL_VIEW.sampleStep,
    rule: E.THERMAL_RULE.includes('每隔 1 min'),
    btn: (document.querySelector('#autoRecToggle')?.textContent || ''),
    hint: typeof stepHint === 'function' ? stepHint('melting') : '',
    visible: document.body.innerText.includes('每 2 min')
  }));
  ok('3.9 规则／内核／按钮／步骤／宿主五处都读同一份 1 min，且不再有 2 min 文案',
    sameStep.step === 1 && sameStep.rule
    && sameStep.btn.includes('每 1 min') && sameStep.hint.includes('每 1 min')
    && !sameStep.visible
    && sampleFn.includes('E.THERMAL_VIEW.sampleStep') && !sampleFn.includes('step=2')
    && !srcTxt.includes('每 2 min'),
    JSON.stringify({ sameStep, fn: sampleFn.slice(0, 220) }));
  /* 放大复核发现：只有海波 12 个点时表格提示却写死「两种样品都按分钟描完」，
   * 这是拿没做过的对照冒充已完成。提示必须由表里的样品种类给。 */
  const sum = await f.evaluate(() => {
    const one = [...Array(12)].map((_, i) => ({ kind: 'melting', material: 'haibo', t: i + 1 }));
    const two = one.concat([...Array(3)].map((_, i) => ({ kind: 'melting', material: 'paraffin', t: i + 1 })));
    const S = EXP_KINDS.melting.summary;
    return { one: S(one), two: S(two), empty: S([]) };
  });
  ok('3.10 记录表提示由真实数据给：没换样品时不许说「两种样品都描完」',
    sum.one.includes('换另一种样品') && !sum.one.includes('都按分钟描过')
    && sum.two.includes('都按分钟描过') && sum.empty === ''
    && !/温度不变|熔点|晶体有/.test(sum.one + sum.two), JSON.stringify(sum));

  /* ---------- 四、沸腾：气泡方向、气压影响沸点 ---------- */
  await switchExp(f, 'boiling');
  await jump(f, 0); const b0 = await rig(f);
  await jump(f, 8); const b8 = await rig(f);
  ok('4.1 气泡方向按教材：沸腾前下大上小（上升变小），沸腾时下小上大（上升变大）',
    b0.th.bubbles.length === 3 && b0.th.bubbles[0] > b0.th.bubbles[2]
    && b8.th.bubbles[0] < b8.th.bubbles[2],
    JSON.stringify([b0.th.bubbles, b8.th.bubbles]));
  ok('4.2 到沸点后进入沸腾状态、温度停在这一组的沸点',
    b8.th.boiling === '1' && b8.th.T === 100 && b8.th.plateau === '1',
    JSON.stringify([b8.th.T, b8.th.boiling, b8.th.state]));
  const boils = [];
  for (const pr of ['low', 'normal', 'high']) {
    await f.evaluate(v => {
      const n = document.querySelector('#controls select[data-key="pressure"]');
      n.value = v; n.dispatchEvent(new Event('change', { bubbles: true }));
    }, pr);
    await jump(f, 12);
    boils.push((await rig(f)).th.T);
  }
  ok('4.3 气压档位真的改沸点：山上 90 ℃ < 标准 100 ℃ < 压力锅 120 ℃',
    boils[0] === 90 && boils[1] === 100 && boils[2] === 120, JSON.stringify(boils));
  ok('4.4 状态栏不拿终态解冒充「这一帧」，不印气泡现象结论',
    !(await rig(f)).status.includes('气泡上升时变大')
    && !(await rig(f)).status.includes('到水面破裂'), (await rig(f)).status.slice(-140));
  const badBoil = await answerScan(f);
  ok('4.5 沸腾页不印「沸腾时温度不变」这类规律', badBoil.length === 0, badBoil.join('|'));
  /* 放大复核发现两处几何缺陷：整句状态一行会顶到曲线卡被裁成半句；
   * 气泡提示压在酒精灯火焰上。用 SVG 真实包围盒量，不靠肉眼看图。 */
  const geo = await f.evaluate(() => {
    const rig = document.querySelector('#board [data-thermal-rig]');
    const card = [...rig.querySelectorAll('rect')]
      .find(r => Number(r.getAttribute('width')) === 380);
    const cardX = card ? card.getBBox().x : null;
    const lines = [...rig.querySelectorAll('[data-thermal-state-text]')];
    const lineBoxes = lines.map(t => {
      const b = t.getBBox();
      return { right: b.x + b.width, w: b.width, text: t.textContent };
    });
    const fb = rig.querySelector('[data-thermal-flame]')?.getBBox();
    const hb = rig.querySelector('[data-thermal-bubble-hint]')?.getBBox();
    const overlap = !!(fb && hb && !(hb.x + hb.width < fb.x || fb.x + fb.width < hb.x
      || hb.y + hb.height < fb.y || fb.y + fb.height < hb.y));
    return { cardX, lineBoxes, words: lines.map(x => x.textContent).join('|'),
      overlap, state: rig.getAttribute('data-thermal-state') };
  });
  ok('4.6 状态整句拆行后每行都不撞曲线卡，气泡提示与火焰包围盒不相交',
    geo.cardX !== null && geo.lineBoxes.length >= 2
    && geo.lineBoxes.every(b => b.right < geo.cardX)
    && geo.state.split('·').map(t => t.trim()).every(w => geo.words.includes(w))
    && !geo.overlap, JSON.stringify(geo));

  /* ---------- 五、蒸发三因素 ---------- */
  await switchExp(f, 'evaporation');
  await jump(f, 12); const e0 = await rig(f);
  ok('5.1 三块玻璃片／水滴／风扇都画出来，剩余水量与液温是算出来的',
    e0.th.drops.length === 3 && !!e0.th.fan && Number(e0.th.remain) > 0
    && Number(e0.th.remain) < 0.02 && e0.th.text.includes('液温'),
    JSON.stringify([e0.th.drops, e0.th.remain, e0.th.fan]));
  const setEvap = (key, val) => f.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls [data-key="${k}"]`);
    n.value = v; n.dispatchEvent(new Event('input', { bubbles: true }));
  }, [key, String(val)]);
  await setEvap('area', 3); await jump(f, 12); const eA = await rig(f);
  await setEvap('area', 1); await setEvap('wind', 3); await jump(f, 12); const eW = await rig(f);
  await setEvap('wind', 0); await setEvap('temp', 55); await jump(f, 12); const eT = await rig(f);
  ok('5.2 表面积、风速、液温三个量分别改，同样时间后剩的液体都真的变少',
    Number(eA.th.remain) < Number(e0.th.remain)
    && Number(eW.th.remain) < Number(e0.th.remain)
    && Number(eT.th.remain) < Number(e0.th.remain)
    && eA.th.drops[1] > e0.th.drops[1],
    JSON.stringify([e0.th.remain, eA.th.remain, eW.th.remain, eT.th.remain, e0.th.drops, eA.th.drops]));
  ok('5.3 风扇转角跟着表面空气流速变，不是一条死动画', eW.th.fan !== e0.th.fan,
    JSON.stringify([e0.th.fan, eW.th.fan]));
  ok('5.4 蒸发吸热让液温低于起始液温',
    e0.th.T < 25 && eT.th.T < 55, JSON.stringify([e0.th.T, eT.th.T]));
  const badEvap = await answerScan(f);
  ok('5.5 蒸发页不印「温度越高蒸发越快」这类规律', badEvap.length === 0, badEvap.join('|'));

  /* ---------- 六、反例与可读性 ---------- */
  ok('6.1 切回旧实验不受影响：重力仍是 0.2 kg → 2 N',
    await f.evaluate(() => { document.querySelector('[data-exp="gravity"]').click();
      return window.MechanicsEngine.gravity(0.2) === 2; }));
  const statusBox = async (page, w) => {
    const c2 = await b.newContext({ viewport: { width: w, height: 1000 } });
    const p2 = await c2.newPage();
    await p2.goto(url(FILES[0])); await p2.waitForTimeout(300);
    await p2.evaluate(() => document.querySelector('[data-exp="melting"]').click());
    const r = await p2.evaluate(() => { const s = document.querySelector('#status');
      return { over: s.scrollHeight - s.clientHeight, right: s.getBoundingClientRect().right }; });
    await c2.close(); return r;
  };
  const s1440 = await statusBox(f, 1440), s1280 = await statusBox(f, 1280);
  ok('6.2 加长后的状态栏在 1440 / 1280 两档都不裁字、不溢出',
    s1440.over <= 1 && s1280.over <= 1, JSON.stringify([s1440, s1280]));
  ok('6.3 全程 0 个页面错误', errs.length === 0, errs.slice(0, 4).join(' | '));

  await b.close();
  console.log(`\n合计 ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
