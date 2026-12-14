/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「弹簧改成保存位置/速度的状态积分」专项 + 量程单一来源回归。
 *
 * 背景：旧 springFrame(p,u,T) 每帧从释放点重算到 u。改 k/m/h 后同一个 u
 * 会落到新参数下的另一条积分路径，球当场挪动（实测 0.0719 m），旧专项只能把
 * 判据放宽成「位移 <40px」。本轮把 y/v 存进 labMotion.st，逐帧只推进上一帧，
 * 静态参考解、跳点、逐帧运动共用同一个 springStep。
 *
 * 三格验证：① 旧题＝换实验／重置／压到底仍从释放点开始、跳点接着跑不跳；
 * ② 新题＝三档参数单因素改参那一刻 y/v 与画面球位置一米一秒都不变；
 * ③ 反例＝状态型旧行为不退化、主题单文件同源、量程三处文字同源、0 页面错误。
 *
 * 顺带锁住上一轮误判的 P2：23 cm 本来就由 SPRING_VIEW.L0-minLen 派生，
 * 不是写死的常量；状态栏、画面辅助线、内核提示三处必须同数。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const SRC = path.join(__PROJECT_DIR__, '力学实验台-分层源码.html');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 600)); }
};
const near = (a, b, t) => Math.abs(a - b) <= t;

/* ============ 1. 内核：只有一套运动学，改参数不跳 ============ */
{
  const cases = [
    { p: { k: 200, height: 25, mass: 1 } },
    { p: { k: 260, height: 18, mass: 0.9 } },
    { p: { k: 160, height: 20, mass: 0.9 } }
  ];
  let maxDy = 0, maxDv = 0, samples = 0;
  for (const c of cases) {
    const P = E.springPeriod(c.p);
    for (const frac of [0.15, 0.35, 0.55, 0.75]) {
      const n = Math.floor(frac * P * 600), u = n / 600;
      let st = E.springInit(c.p);
      for (let i = 0; i < n; i++) st = E.springStep(c.p, st, 1 / 600);
      const ref = E.springFrame(c.p, u, E.SPRING_VIEW.duration);
      maxDy = Math.max(maxDy, Math.abs(st.y - ref.y));
      maxDv = Math.max(maxDv, Math.abs(st.v - ref.v));
      samples++;
    }
  }
  /* 参考解对外 round(y,4)/round(v,3)，逐帧状态保留全精度：
   * y 的量化上限 5e-5、v 的量化上限 5e-4，不是两条积分路径不同。 */
  ok('1.1 三档可循环参数 × 四个时刻共 12 次：增量解与参考解只差对外取整精度',
    samples === 12 && maxDy < 1e-4 && maxDv < 6e-4,
    'dy=' + maxDy + ' dv=' + maxDv + '（参考解 v 取整到 3 位，半位 5e-4）');
  /* 超量程那一类：撞到装置最短长度后按理想弹性挡板弹回，两条路都不许停。 */
  const badP = { k: 120, height: 30, mass: 1.2 };
  let bs = E.springInit(badP), hits = 0, maxErr = 0, backUp = false;
  for (let i = 0; i < 1800; i++) {
    bs = E.springStep(badP, bs, 1 / 600);
    if (bs.atLimit) hits++;
    if (hits > 0 && bs.y > -0.20) backUp = true;
    const bf = E.springFrameFromState(badP, bs);
    maxErr = Math.max(maxErr, Math.abs(bf.E - bf.ETotal));
  }
  const badRef = E.springFrame(badP, 1.0, E.SPRING_VIEW.duration);
  ok('1.1b 超量程压到底：逐帧链与参考解都按同一限位弹回、能量守恒、不冻帧',
    hits >= 2 && backUp && maxErr < 0.01 && Math.abs(badRef.E - badRef.ETotal) < 0.01,
    JSON.stringify({ hits, backUp, maxErr, refE: badRef.E, refETotal: badRef.ETotal }));

  const p = { k: 200, height: 25, mass: 1 };
  let st = E.springInit(p);
  for (let i = 0; i < 180; i++) st = E.springStep(p, st, 1 / 600);
  const q = { k: 280, height: 25, mass: 1 };
  const keep = E.springFrameFromState(q, st), old = E.springFrame(q, st.t, E.SPRING_VIEW.duration);
  ok('1.2 改 k 后保留状态：y/v 原样不动，而旧路径从释放点重算会跳 >1 cm',
    Math.abs(keep.y - st.y) < 1e-4 && Math.abs(keep.v - st.v) < 1e-3
    && Math.abs(old.y - st.y) > 0.01,
    JSON.stringify({ keepY: keep.y, stY: st.y, oldY: old.y, jump: +(old.y - st.y).toFixed(4) }));

  const at = E.springStateAt(p, 0.3, E.SPRING_VIEW.duration);
  const fr = E.springFrame(p, 0.3, E.SPRING_VIEW.duration);
  ok('1.3 跳点用的 springStateAt 与 springFrame 是同一份状态',
    near(at.y, fr.y, 1e-4) && near(at.v, fr.v, 1e-3), JSON.stringify({ atY: at.y, frY: fr.y }));

  const K = E.springKeyPoints(p), F = E.springFrame(p, 0.3, E.SPRING_VIEW.duration);
  const bad = E.solve('springDrop', { k: 80, height: 34, mass: 1.5 });
  ok('1.4 装置量程只有一个来源：L0-minLen = 关键点 = 帧 = 内核提示 0.23 m',
    near(E.SPRING_VIEW.L0 - E.SPRING_VIEW.minLen, 0.23, 1e-9)
    && near(K.maxComp, 0.23, 1e-9) && near(F.maxComp, 0.23, 1e-9)
    && /0\.23/.test(bad.text || ''), JSON.stringify({ k: K.maxComp, f: F.maxComp, solve: (bad.text || '').slice(-80) }));
  const src = fs.readFileSync(SRC, 'utf8');
  const eng = fs.readFileSync(path.join(__PROJECT_DIR__, 'mechanics-engine.js'), 'utf8');
  ok('1.5 状态栏 23 cm 由同一表达式生成、不是硬编码；minLen 只在内核定义一次',
    src.includes("装置最多只能压 '+((E.SPRING_VIEW.L0-E.SPRING_VIEW.minLen)*100).toFixed(0)+' cm")
    && (eng.match(/minLen:/g) || []).length === 1 && !/装置最多只能压 23/.test(src),
    '表达式 / minLen 定义数');
  ok('1.6 逐帧、参考解、跳点都调同一个 springStep，宿主没有第二套积分',
    /step:\(p,st,dt\)=>E\.springStep\(p,st,dt\)/.test(src)
    && /springFrame\(p,u,T\)\{return springFrameFromState\(p,springStateAt\(p,u,T\)\)\}/.test(eng)
    && /labMotion\.st=E\.springStateAt\(state\.p,t/.test(src), '三个入口');
}

const snap = p => p.evaluate(() => {
  const ball = document.querySelector('[data-spring-ball]');
  return {
    u: +labMotion.u.toFixed(3), running: labMotion.running, done: labMotion.done,
    st: labMotion.st ? (typeof labMotion.st.y === 'number'
      ? { y: +labMotion.st.y.toFixed(5), v: +labMotion.st.v.toFixed(4) }
      : { keys: Object.keys(labMotion.st) }) : null,
    ballY: ball ? +ball.getAttribute('data-ball-y') : null,
    btn: document.querySelector('#motionBtn').textContent,
    hint: document.querySelector('#motionHint').textContent
  };
});
const setR = (p, k, v) => p.locator(`#controls input[data-key="${k}"]`).evaluate((el, val) => {
  el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true }));
}, v);
const resetAll = async p => {
  await p.evaluate(() => resetLabMotion());
  for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
  await p.evaluate(() => resetLabMotion());
};
const badParams = async p => {
  for (const [k, v] of [['k', 80], ['height', 34], ['mass', 1.5]]) await setR(p, k, v);
};
/* 必须在同一个 JS 任务里读前 → 改 → 读后：隔一次 evaluate 会插入 rAF 帧，
 * 那点推进会被误当成「改参数把球挪了」。 */
const changeInOneTask = (p, k, v) => p.evaluate(([k, v]) => {
  const el = document.querySelector('#controls [data-key="' + k + '"]');
  const ball = () => { const e = document.querySelector('[data-spring-ball]'); return e ? +e.getAttribute('data-ball-y') : null; };
  const read = () => ({ y: labMotion.st ? labMotion.st.y : null,
    v: labMotion.st ? labMotion.st.v : null, u: labMotion.u, ballY: ball() });
  const before = read();
  el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true }));
  return { before, after: read(), running: labMotion.running };
}, [k, v]);
const openLab = async (b, file, exp) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab'); await p.waitForTimeout(150);
  await p.click(`#expTabs [data-exp="${exp}"]`); await p.waitForTimeout(180);
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();

  /* ============ 2. 新题：改器材参数＝重新释放，且不再因撞限位冻帧 ============
   * 口径变更（ken哥 2026-12-03 拍板）：弹簧小球是「从固定释放点由静止释放」的实验，
   * 改 k/m/h 就是换一套器材、重做一次实验，不是「改一次实验条件」硬接上一帧 y/v。
   * 上一轮 P1「位置速度严格连续」在本实验撤回；内核仍只保留一套 springStep 运动学。 */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    const changes = [['k', 260], ['mass', 1.05], ['height', 28]];
    for (let i = 0; i < changes.length; i++) {
      const [k, v] = changes[i];
      await resetAll(p);
      await p.click('#motionBtn'); await p.waitForTimeout(400);
      const r = await changeInOneTask(p, k, v);
      const hM = k === 'height' ? 28 : 25;
      ok(`2.${i + 1} 改 ${k} 那一瞬间：u 归零、球回释放点、用新参数自动重新跑`,
        r.before.y !== null && r.before.y < 0.1
        && r.after.u === 0 && Math.abs(r.after.y - hM / 100) < 1e-6
        && Math.abs(r.after.v) < 1e-6 && r.running,
        JSON.stringify(r));
      const note = await p.evaluate(() => document.querySelector('#motionHint').textContent);
      ok(`2.${i + 1}a 运动条写出「已按新参数重新释放」，不把回起点伪装成抽帧`,
        note.includes('已按新参数重新释放'), note.slice(0, 70));
      await p.waitForTimeout(300);
      const later = await snap(p);
      ok(`2.${i + 1}b 改完 ${k} 再走 300ms：球继续动、没冻帧、按钮没变「再做一次」`,
        later.running && !later.done && later.st
        && Math.abs(later.ballY - r.after.ballY) > 5
        && !later.btn.includes('再做一次'),
        JSON.stringify({ after: r.after.ballY, later: later.ballY, u: later.u, btn: later.btn }));
      await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
    }
    /* 手动暂停时改参数：重置到释放点，但不擅自开跑 */
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(380);
    await p.click('#motionBtn'); await p.waitForTimeout(90);
    const rp = await changeInOneTask(p, 'k', 240);
    const sp = await snap(p);
    ok('2.4 暂停态改参数：重置到释放点、按钮写「开始实验」、不自动开跑',
      Math.abs(rp.after.y - 0.25) < 1e-6 && rp.after.u === 0 && !rp.running
      && sp.btn.includes('开始实验'), JSON.stringify({ r: rp, btn: sp.btn }));
    /* 切页回来不算重做实验：先跑起来，再量状态有没有被接回 */
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(400);
    await p.click('#motionBtn'); await p.waitForTimeout(80);   // 先暂停，避免切页期间逐帧推进污染「状态原样接回」
    const beforeSwitch = await snap(p);
    await p.evaluate(() => { switchView('build'); switchView('lab'); });
    await p.waitForTimeout(160);
    const back = await snap(p);
    ok('2.5 切到自由搭建再回来：弹簧状态原样接回，球位置不回释放点',
      back.st && !back.running && Math.abs(back.st.y - beforeSwitch.st.y) < 1e-9
      && Math.abs(back.ballY - beforeSwitch.ballY) < 0.01,
      JSON.stringify({ before: beforeSwitch.st, back: back.st }));
    await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
    /* 超量程也不再是「动画终点」：重新释放后照常弹，只是数据判无效 */
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(400);
    const rBad = await changeInOneTask(p, 'k', 80);
    const sBad = await snap(p);
    ok('2.6 改到超量程：同样重新释放并继续跑，提示写弹性挡板与「不能拿来守恒比较」',
      rBad.after.y > 0.2 && rBad.after.u === 0 && rBad.running
      && /按理想弹性挡板/.test(sBad.hint) && /不能拿来守恒比较/.test(sBad.hint)
      && !/会撞限位停下/.test(sBad.hint),
      JSON.stringify({ r: rBad, hint: sBad.hint.slice(0, 110) }));
    await p.waitForTimeout(1400);
    const sLater = await snap(p);
    ok('2.6b 超量程跑过 1.4 s（已撞过限位）仍在动：done 恒 false、按钮不写再做一次',
      sLater.running && !sLater.done && !sLater.btn.includes('再做一次'),
      JSON.stringify({ u: sLater.u, done: sLater.done, btn: sLater.btn }));
    await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
    ok('2.7 新题专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 3. 反例：该归零的仍归零，跳点接着跑不跳 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(420);
    await p.click('#expTabs [data-exp="energySkate"]'); await p.waitForTimeout(150);
    await p.click('#expTabs [data-exp="springDrop"]'); await p.waitForTimeout(150);
    const switched = await snap(p);
    ok('3.1 换实验＝重做实验：状态清空、球回释放点',
      switched.st === null && switched.u === 0 && switched.ballY !== null && switched.ballY < 160,
      JSON.stringify(switched));
    await p.click('#motionBtn'); await p.waitForTimeout(300);
    await p.click('#btnReset'); await p.waitForTimeout(120);
    const reset = await snap(p);
    ok('3.2 点「重置实验」回到起点且不自动开跑',
      reset.st === null && reset.u === 0 && !reset.running, JSON.stringify(reset));
    await badParams(p);
    await p.evaluate(() => resetLabMotion());
    await p.click('#motionBtn');
    await p.waitForTimeout(1200);
    const duringBad = await snap(p);
    ok('3.3 超量程跑过 1.2 s 仍在动：不再有「压到底＝收工」这条终点',
      duringBad.running && !duringBad.done, JSON.stringify({ u: duringBad.u, done: duringBad.done }));
    for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
    const afterBad = await snap(p);
    /* 改回有效参数＝用新参数重新释放并立刻起跑（paramRedo）。采样前 rAF 可能已
     * 推进 1~3 帧，实测 y=0.24999、u≈0.016~0.05；写成「严格等于 0.25 且 u===0」
     * 会在全量回归高负载时偶发挂科。要给「刚释放后跑了几帧」的容差，但仍能抓到
     * 「没重新释放」那种 u 很大、球在 -0.2 附近的退化。 */
    ok('3.3b 超量程下改回有效参数：重新释放、球回起点附近、动画继续',
      afterBad.u < 0.1 && afterBad.st && Math.abs(afterBad.st.y - 0.25) < 0.005
      && afterBad.running && !afterBad.done,
      JSON.stringify({ u: afterBad.u, st: afterBad.st, running: afterBad.running }));
    await p.evaluate(() => resetLabMotion());
    /* 四个跳点后接着跑：从那一刻的状态继续，不回释放点 */
    const jumps = [];
    for (const key of ['release', 'contact', 'eq', 'lowest']) {
      await p.locator(`[data-energy-jump="${key}"]`).click(); await p.waitForTimeout(100);
      const j0 = await snap(p);
      await p.click('#motionBtn'); await p.waitForTimeout(140);
      const j1 = await snap(p);
      jumps.push({ key, y0: j0.ballY, y1: j1.ballY, st0: j0.st, running: j1.running });
      await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
    }
    ok('3.4 四个跳点各自有状态，点开始都接着动而不是回释放点',
      jumps.length === 4 && jumps.every(j => j.st0 && j.running)
      && jumps.filter(j => j.key !== 'release').every(j => Math.abs(j.y1 - j.y0) > 2),
      JSON.stringify(jumps));
    /* 状态型旧行为不退化 */
    await p.click('#expTabs [data-exp="buoyancy"]'); await p.waitForTimeout(160);
    await p.click('#motionBtn'); await p.waitForTimeout(300);
    const f = await snap(p);
    ok('3.5 旧题不退化：浮力这类状态型实验仍在跑，画布上没有弹簧小球',
      f.running && f.st && f.ballY === null,
      JSON.stringify({ running: f.running, st: f.st, ballY: f.ballY }));
    ok('3.6 反例专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 4. 一帧同源 + P2 量程三处文字 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(420);
    const same = await p.evaluate(() => {
      const f = springFrameOf(state.p, labMotion);
      const h = document.querySelector('#motionHint').textContent;
      const mx = h.match(/x=([\d.]+) cm/), mv = h.match(/v=(-?[\d.]+) m\/s/);
      const ballY = +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y');
      return { hintX: mx ? +mx[1] : null, frameX: f.xCm,
        hintV: mv ? +mv[1] : null, frameV: f.v, frameY: f.y, ballY };
    });
    ok('4.1 运动条读数与画面/读数区读的是同一帧状态（不许再改回按 u 重算）',
      same.hintX !== null && near(same.hintX, same.frameX, 0.15)
      && same.hintV !== null && near(same.hintV, same.frameV, 0.05),
      JSON.stringify(same));
    await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
    await badParams(p);
    await p.waitForTimeout(160);
    const texts = await p.evaluate(() => ({
      status: document.querySelector('#status').textContent,
      board: [...document.querySelectorAll('#board text')].map(t => t.textContent)
        .filter(t => t.includes('装置最多')).join(' | ')
    }));
    ok('4.2 量程三处文字同源：状态栏 23 cm ／ 画面 0.23 m ／ 内核 0.23 m',
      /装置最多只能压 23 cm/.test(texts.status) && /0\.23 m/.test(texts.board),
      JSON.stringify(texts).slice(0, 400));
    /* 放大截图验出的漏档：球还在释放点附近，红字旧文案却写「弹簧已压到底」。
     * 参数级预警只能说「理论上会」，真撞上后的 phase 由帧状态判定。 */
    const warn = await p.evaluate(() => ({
      red: [...document.querySelectorAll('#board text')]
        .filter(t => t.getAttribute('fill') === '#dc2626').map(t => t.textContent).join(' | '),
      ballY: +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y'),
      stY: labMotion.st ? labMotion.st.y : null
    }));
    ok('4.4 球还在空中时红字只说「理论上会压到底」，并标明理想化与真实器材损耗',
      /理论上会压到底/.test(warn.red) && !/已压到底/.test(warn.red)
      && /〔拓展·理想化〕/.test(warn.red) && /真实器材会损失能量/.test(warn.red)
      && !/能量被吸收/.test(warn.red)
      && warn.stY !== null && warn.stY > 0,
      JSON.stringify(warn).slice(0, 400));
    /* 放大画布特写时看到左上角说明文字很长，顺手用真实矩形量一次，
     * 别凭缩略图下「看起来挤」的结论。 */
    const clash = await p.evaluate(() => {
      const lab = document.querySelector('#board [data-ball-label="1"]');
      const note = [...document.querySelectorAll('#board text')]
        .find(t => t.textContent.includes('先自由下落'));
      if (!lab || !note) return { missing: true };
      const a = lab.getBoundingClientRect(), b = note.getBoundingClientRect();
      return { overlap: !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom),
        lab: [a.left, a.top, a.right, a.bottom].map(Math.round),
        note: [b.left, b.top, b.right, b.bottom].map(Math.round) };
    });
    ok('4.5 画布左上角说明文字与球标签矩形不相交（真实 bbox）',
      !clash.missing && !clash.overlap, JSON.stringify(clash));
    ok('4.3 同源专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 5. 七个交付 HTML 与主题单文件同源 ============ */
  {
    const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
      '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
    const keys = ['springInit,springStep,springStateAt,springFrameFromState',
      "step:(p,st,dt)=>E.springStep(p,st,dt)",
      "labMotion.st=redo?(cfg.init?cfg.init(state.p):null):(snap.st||null)",
      'labMotion.st=E.springStateAt(', 'springFrameFromState(p,m.st)'];
    let all = true; const miss = [];
    for (const f of files) {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      for (const k of keys) if (!h.includes(k)) { all = false; miss.push(f + ' :: ' + k); }
      if (h.includes('<script src=')) { all = false; miss.push(f + ' :: 外链'); }
    }
    ok('5.1 七个交付 HTML 全部内联新内核、零外链', all, JSON.stringify(miss));
    const { p, errs } = await openLab(b, '力学-简单机械.html', 'springDrop');
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(380);
    const r = await changeInOneTask(p, 'k', 260);
    ok('5.2 按课时发的主题文件改 k 也重新释放，不是只有总复习版修好了',
      r.after.u === 0 && Math.abs(r.after.y - 0.25) < 1e-6 && r.running,
      JSON.stringify(r));
    ok('5.3 主题文件页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  await b.close();
  console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})();
