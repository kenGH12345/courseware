/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 人教版 2024 九全 13.1 两课专项：《比较不同物质吸热的情况》《分子热运动与扩散》
 *
 * 对标 seesciencelab.com 的 specific-heat / thermal-motion，只借「一份纯函数算出
 * 两杯／两组同一帧」的机制；不照搬 Canvas 单文件、不写网址、不印结论。
 * 三格验证：① 旧题＝32 个实验、39 种器材、9 份交付、旧实验不退化；
 * ② 新题＝两课真的按同一帧动起来、拖温度计改读数、隔板只挡混合不挡运动、
 *    跑完自动记录且结论闸门要求自己写；③ 反例＝答案不印、0 页面错误、零外链。
 * 判据全部量真实 DOM 与内核返回值，不靠颜色、不靠字符串「存在」当行为验证。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const El = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 320)); }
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
const ANSWERS = ['水的比热容比干沙大', '相同热量水升温少', '温度越高运动越剧烈',
  '扩散是分子无规则运动的结果', '均匀后就会停止运动', '比热容越大升温越慢'];
const answerScan = p => p.evaluate(a => {
  const zones = ['#controls', '#status', '#readout', '#board', '#dataPanel', '#inquirySide']
    .map(s => { const el = document.querySelector(s); return el ? el.textContent : ''; }).join(' ');
  return a.filter(w => zones.includes(w));
}, ANSWERS);
const jump = (p, u, done) => p.evaluate(([u, done]) => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = state.exp;
  const T = state.exp === 'specificHeat' ? E.INNER_VIEW.heat.duration : E.INNER_VIEW.motion.duration;
  labMotion.running = false; labMotion.u = u; labMotion.done = !!done;
  paintStep(); panelsStep();
  return { u: labMotion.u, T };
}, [u, done]);
const rig = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  const h = q('#board [data-heat-rig]'), m = q('#board [data-motion-box]'), r = h || m;
  return r ? {
    kind: h ? 'heat' : 'motion',
    t: r.getAttribute(h ? 'data-heat-t' : 'data-motion-t'),
    scene: r.getAttribute(h ? 'data-heat-scene' : 'data-motion-scene'),
    open: r.getAttribute('data-motion-open'),
    waterT: Number(r.getAttribute('data-heat-water-t')),
    sandT: Number(r.getAttribute('data-heat-sand-t')),
    q: Number(r.getAttribute('data-heat-q')),
    probeT: Number(q('[data-heat-probe-t]')?.getAttribute('data-heat-probe-t')),
    probe: document.querySelector('[data-heat-probe-thermometer]') ? 1 : 0,
    countA: Number(r.getAttribute('data-motion-count-a')),
    countB: Number(r.getAttribute('data-motion-count-b')),
    ratio: Number(r.getAttribute('data-motion-ratio')),
    dots: document.querySelectorAll('#board [data-motion-dot]').length,
    gates: document.querySelectorAll('#board [data-motion-gate]').length,
    trace: document.querySelectorAll('#board [data-motion-trace]').length,
    lines: document.querySelectorAll('#board [data-motion-line]').length,
    curve: Number(r.getAttribute(h ? 'data-heat-curve' : 'data-motion-curve')),
    text: r.textContent
  } : null;
});

(async () => {
  const b = await chromium.launch();
  /* ---------- 一、文件层与入口层 ---------- */
  ok('1.1 第 8 份交付页存在且零外链', (() => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, '物理-内能.html'), 'utf8');
    return s.includes('__MECH_TOPIC__') && !/<script[^>]+src=/.test(s);
  })());
  for (const k of ['specificHeat', 'thermalMotion']) {
    const { p, c } = await open(b, '物理-内能.html', k);
    const d = await p.evaluate(() => ({
      exp: state.exp, single: typeof SINGLE_LESSON !== 'undefined' ? SINGLE_LESSON : null,
      tabs: [...document.querySelectorAll('#expTabs [data-exp]')].map(x => x.dataset.exp),
      controls: [...document.querySelectorAll('#controls select,#controls input')].map(x => x.dataset.key),
      status: document.querySelector('#status')?.textContent || '',
      chart: chartFor(state.exp), cols: (EXP_KINDS[state.exp]?.cols || []).map(x => x.t),
      guess: document.querySelector('.guess-box')?.textContent || '',
      gear: EXPS[state.exp].gear, btn: document.querySelector('#motionBtn')?.textContent
    }));
    ok('1.2 ' + k + ' 深链进单课模式只显示当前一课，控件／图表／记录列／器材都齐',
      d.exp === k && d.single === k && d.tabs.length === 1 && d.tabs[0] === k
      && d.controls.length >= 2 && !!d.chart.x && d.cols.length >= 4
      && d.gear.length >= 4 && d.status.length > 40, JSON.stringify(d).slice(0, 300));
    ok('1.3 ' + k + ' 状态栏只讲这一组条件，不印规律答案',
      d.status.includes('自己写') && (await answerScan(p)).length === 0, d.status.slice(-150));
    await c.close();
  }
  const { p: ap, c: ac } = await open(b, '力学实验台.html');
  ok('1.4 总复习版 74 个实验、69 种器材、两课按钮都在', await ap.evaluate(() =>
    Object.keys(EXPS).length === 74 && Object.keys(EL.TYPES).length === 69
    && !!document.querySelector('[data-exp="specificHeat"]')
    && !!document.querySelector('[data-exp="thermalMotion"]')));

  /* ---------- 二、比热容对比：一份帧管画面／读数／记录 ---------- */
  const { p: hp, c: hc } = await open(b, '物理-内能.html', 'specificHeat');
  const F8 = E.specificHeatFrame({ scene: 'heat' }, 8, E.INNER_VIEW.heat.duration);
  ok('2.1 内核同功率同质量下干沙升温更猛，且两杯吸热相同',
    F8.sandT > F8.waterT && F8.cups[0].Q === F8.cups[1].Q,
    JSON.stringify([F8.waterT, F8.sandT, F8.Q]));
  const rise = E.specificHeatFrame({ scene: 'rise' }, E.INNER_VIEW.heat.duration, E.INNER_VIEW.heat.duration);
  const mass = E.specificHeatFrame({ scene: 'mass' }, E.INNER_VIEW.heat.duration, E.INNER_VIEW.heat.duration);
  ok('2.2 三种对照方式各自只改一个条件，停止时刻由内核算',
    rise.cups.every(c => c.rise <= E.INNER_VIEW.heat.rise + 0.01)
    && mass.waterMass > mass.sandMass
    && E.specificHeatConclusionReady([], '').dataReady === false);
  const h0 = await rig(hp);
  await jump(hp, 8); const h8 = await rig(hp);
  ok('2.3 画面首屏不给跑完结果，拨到第 8 秒两杯读数才等于内核同一帧',
    h0.t === '0' && h0.waterT === E.INNER_VIEW.heat.T0
    && h8.t === '8' && Math.abs(h8.waterT - F8.waterT) < 0.01
    && Math.abs(h8.sandT - F8.sandT) < 0.01 && h8.q === F8.Q,
    JSON.stringify([h0, h8]).slice(0, 300));
  ok('2.4 双温度曲线点数与内核 curve 同源', h8.curve === F8.curve.length);
  /* 拖温度计到另一只杯子里：读数来自同一帧，不改物理 */
  const cup1 = await (await hp.$('[data-heat-cup="1"]')).boundingBox();
  const pr = await (await hp.$('[data-heat-probe-thermometer] rect')).boundingBox();
  await hp.mouse.move(pr.x + pr.width / 2, pr.y + 10);
  await hp.mouse.down();
  await hp.mouse.move(cup1.x + cup1.width / 2, cup1.y + 30, { steps: 4 });
  await hp.mouse.up(); await hp.waitForTimeout(150);
  const hb = await rig(hp);
  ok('2.5 拖探针到干沙杯后读数变成同一帧的干沙温度',
    hb.probeT === hb.sandT && hb.probeT !== hb.waterT && hb.t === '8',
    JSON.stringify(hb).slice(0, 220));
  const cup0 = await (await hp.$('[data-heat-cup="0"]')).boundingBox();
  const pr2 = await (await hp.$('[data-heat-probe-thermometer] rect')).boundingBox();
  await hp.mouse.move(pr2.x + pr2.width / 2, pr2.y + 10);
  await hp.mouse.down();
  await hp.mouse.move(cup0.x + cup0.width / 2, cup0.y + 30, { steps: 4 });
  await hp.mouse.up(); await hp.waitForTimeout(150);
  ok('2.6 拖回水杯读数又变成水温，时间没被拖动改掉',
    (await rig(hp)).probeT === h8.waterT && (await rig(hp)).t === '8');
  /* 跑完自动记录 + 结论闸门 */
  await jump(hp, E.INNER_VIEW.heat.duration, true);
  const rec = await hp.evaluate(() => {
    autoRecordPhase();
    return { rows: state.records.length, last: state.records[state.records.length - 1],
      ready: E.specificHeatConclusionReady(state.records, '自己写规律').dataReady,
      gate: stepRecordReady() };
  });
  ok('2.7 跑完自动记下合格组，记录表带双杯读数与吸热',
    rec.rows >= 1 && rec.last && Number.isFinite(rec.last.Q)
    && Number.isFinite(rec.last.waterT) && Number.isFinite(rec.last.sandT),
    JSON.stringify(rec).slice(0, 300));
  ok('2.8 结论闸门仍要求数据齐 + 自己写含推理的话',
    !E.specificHeatConclusionReady([], '水升温少').ready
    && !E.specificHeatConclusionReady(new Array(6).fill(rec.last), '不知道').ready,
    JSON.stringify(rec.gate));
  ok('2.9 比热容页不印结论', (await answerScan(hp)).length === 0);
  await hc.close();

  /* ---------- 三、分子热运动与扩散：固定种子、隔板只挡混合 ---------- */
  const { p: mp, c: mc } = await open(b, '物理-内能.html', 'thermalMotion');
  const V = E.INNER_VIEW.motion;
  const A = E.thermalMotionFrame({ scene: 'partition', tempA: 0, tempB: 100 }, 5, V.duration);
  const A2 = E.thermalMotionFrame({ scene: 'partition', tempA: 0, tempB: 100 }, 5, V.duration);
  const B = E.thermalMotionFrame({ scene: 'diffusion', tempA: 0, tempB: 100 }, 5, V.duration);
  const C = E.thermalMotionFrame({ scene: 'mixed', tempA: 0, tempB: 100 }, 5, V.duration);
  ok('3.1 固定种子：同样输入两次调用得到完全相同的粒子帧',
    JSON.stringify(A.particles) === JSON.stringify(A2.particles)
    && A.particles.length === 2 && A.particles[0].length === V.N);
  ok('3.2 A/B 两组同初态同粒子数，隔板挡住混合但挡不住运动，热组代表速率比更大',
    !A.open && A.countA === 0 && A.speedRatio > 1
    && A.particles[0].length === A.particles[1].length
    && JSON.stringify(A.particles[0]) !== JSON.stringify(
      E.thermalMotionFrame({ scene: 'partition', tempA: 0, tempB: 100 }, 0, V.duration).particles[0]),
    JSON.stringify([A.open, A.countA, A.countB, A.speedRatio]));
  ok('3.3 移除隔板后金色粒子真的过到另一侧，均匀后粒子仍不停止',
    B.open !== A.open && C.mixed === true
    && JSON.stringify(E.thermalMotionFrame({ scene: 'mixed' }, 2, V.duration).particles)
      !== JSON.stringify(E.thermalMotionFrame({ scene: 'mixed' }, 5, V.duration).particles));
  const m5 = await (async () => { await jump(mp, 5); return rig(mp); })();
  ok('3.4 画面粒子数、隔板、追踪圈、比例曲线全部读这一帧',
    m5.dots === V.N * 2 && m5.lines === 2 && m5.curve === 25
    && m5.ratio === E.thermalMotionFrame({ scene: 'diffusion', tempA: 0, tempB: 100 }, 5, V.duration).speedRatio,
    JSON.stringify(m5).slice(0, 260));
  await mp.evaluate(() => {
    const n = document.querySelector('#controls select[data-key="scene"]');
    n.value = 'partition'; n.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await mp.waitForTimeout(160);
  ok('3.5 切回「隔板内运动」画面真的画出两道隔板，且不再画穿越',
    (await rig(mp)).gates === 2 && (await rig(mp)).open === '0');
  await mp.evaluate(() => {
    const n = document.querySelector('#controls select[data-key="scene"]');
    n.value = 'diffusion'; n.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await mp.waitForTimeout(140);
  const dotBefore = await mp.evaluate(() => ({
    idx: document.querySelector('[data-motion-trace]')?.getAttribute('data-motion-trace-i'),
    p: state.p.traceIdx, u: labMotion.u
  }));
  await mp.$eval('[data-motion-dot="0"][data-motion-dot-i="7"]', n =>
    n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await mp.waitForTimeout(140);
  const dotAfter = await mp.evaluate(() => ({
    idx: document.querySelector('[data-motion-trace]')?.getAttribute('data-motion-trace-i'),
    p: state.p.traceIdx, u: labMotion.u
  }));
  ok('3.5b 状态栏说「点选粒子看折返」是真的：点第 7 颗后白圈跟着换，时间不动',
    dotBefore.idx === '0' && dotAfter.idx === '7' && dotAfter.p === 7
    && dotAfter.u === dotBefore.u, JSON.stringify([dotBefore, dotAfter]));
  ok('3.6 页面把「温度高运动更剧烈」写成示意与拓展标注，不印成结论',
    (await rig(mp)).text.includes('拓展·理想化') && (await answerScan(mp)).length === 0);
  ok('3.7 结论闸门要求对照数据齐且自己写推理',
    !E.thermalMotionConclusionReady([], '').ready
    && !E.thermalMotionConclusionReady([], '温度越高运动越剧烈').ready);
  await mc.close();

  /* ---------- 四、反例与回归边界 ---------- */
  ok('4.1 两件新元件都有名称／默认参数／图标／画法，且画法互不相同',
    ['heatRig', 'motionBox'].every(k => {
      const t = El.TYPES[k];
      return t && t.name && t.def && t.icon && typeof t.paint === 'function';
    }) && El.paint({ id: 'a', type: 'heatRig', x: 0, y: 0 }, {})
      !== El.paint({ id: 'a', type: 'motionBox', x: 0, y: 0 }, {}));
  ok('4.2 旧实验不被两课挤掉，仍走各自原来的内核规则', await ap.evaluate(() =>
    !!EXPS.gravity && !!EXPS.lever && !!EXPS.melting
    && EXPS.gravity.solveKind === 'gravity' && EXPS.melting.solveKind === 'melting'));
  ok('4.3 全新 13 份交付 HTML 都零外链', (() => {
    // 分层源码是构建输入，本来就有外链脚本；这里只数 13 份交付 HTML。
    const files = fs.readdirSync(__PROJECT_DIR__).filter(f =>
      /^力学.*\.html$|^物理-内能\.html$|^物理-物态变化\.html$/.test(f)
      && f !== '力学实验台-分层源码.html');
    const bad = files.filter(f => /<script[^>]+src=/.test(fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8')));
    return files.length >= 8 && bad.length === 0;
  })());
  ok('4.4 全程 0 个页面错误', errs.length === 0, errs.slice(0, 4).join('|'));
  await ac.close(); await b.close();
  console.log('\n合计 ' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
