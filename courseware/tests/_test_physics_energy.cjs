/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「按我们的框架实现两个机械能实验」专项（人教版八下 11.4／课标 3.2.1）
 *
 * 对标结论（分级自曝，见讲稿）：
 *  规范性（教材／课标）：动能、势能、机械能只作定性认识；守恒条件是「只有动能和势能
 *    相互转化」；有摩擦时机械能转化为内能。½mv²、mgh、½kx² 一律标〔拓展·理想化〕。
 *  能借（真迁移）：轨道参数化 y(x)＋由机械能反解速度＋μmgcosθ·ds 摩擦生热；
 *    分段自由下落／压缩／反弹＋解析关键位置＋三段能量条＋「记录这一点」＋关键位置跳转。
 *  不照搬：把拓展公式当初中主结论、把理论效率/高中推导写进正文、65~84KB 无分层
 *    Canvas 单文件、把球粘在弹簧顶端（等于没画自由下落）、悄悄截断超出量程的压缩。
 *  同义反复／零增量：拖放、滑杆、自动记录、猜想题——我们本来就有，不再算「借鉴」。
 *
 * 三格验证：
 *  ① 旧题——全量回归里 16 实验／27 器材／6 个主题文件／零外链不退化；
 *  ② 新题——内核公式与逐帧守恒、实验台页真动、读数与画面同源、四个跳点、
 *     自由搭建页两件器材合起来才有完整参数、主题单文件也能用；
 *  ③ 反例——μ=0 不生热、k 太小会压到底并明确判数据无效、学生可见面不印现成结论。
 * 关键格每组 ≥3 次观测，不用单样本下结论。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 400)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;
const mono = (a, dir = 1) => a.every((v, i) => i === 0 || (dir > 0 ? v >= a[i - 1] : v <= a[i - 1]));

/* ================= 1. 内核纯函数 ================= */
{
  ok('1.1 教材规则写全守恒条件与「不作定量要求」',
    ['只有动能和势能相互转化', '机械能总量不变', '转化为内能', '不作定量要求', '拓展·理想化']
      .every(k => E.ENERGY_RULE.includes(k)), E.ENERGY_RULE);
  ok('1.2 三条参数化轨道都在注册表里',
    Object.keys(E.SKATE_TRACKS).length === 3 && ['bowl', 'long', 'twin'].every(k => !!E.SKATE_TRACKS[k]),
    Object.keys(E.SKATE_TRACKS).join(','));
  ok('1.3 势能零点跟着轨道形状走（碗形谷最低点两边高）',
    E.skateTrackH('bowl', 0.5) === 0 && E.skateTrackH('bowl', 0) > E.skateTrackH('bowl', 0.25),
    JSON.stringify([E.skateTrackH('bowl', 0), E.skateTrackH('bowl', 0.25)]));
  ok('1.4 坡度用真实 12 m 轨长算，不是画面放大后的假坡度',
    Math.abs(E.skateTrackSlope('bowl', 0.06)) < 0.2, E.skateTrackSlope('bowl', 0.06));

  const T = E.SKATE_VIEW.duration;
  const p0 = { preset: 'bowl', mass: 60, mu: 0 };
  const us = [0, 0.5, 1, 1.5, 2, 3, 4, 6, 7.9];
  const fs = us.map(u => E.skateFrame(p0, u, T));
  ok('1.5 μ=0 时九帧总能量守恒（逐帧积分漂移 < 0.5%）',
    fs.every(f => Math.abs(f.Etotal - fs[0].Etotal) / fs[0].Etotal < 0.005),
    fs.map(f => f.Etotal).join(','));
  ok('1.6 每帧 Ek+Ep+Q 与总能量同源，不出现两个对不上的数',
    fs.every(f => near(f.Ek + f.Ep + f.Q, f.Etotal, 0.002)),
    fs.map(f => (f.Ek + f.Ep + f.Q - f.Etotal).toFixed(3)).join(','));
  ok('1.7 下坡动能涨、上坡动能落，速度由能量反解不是匀速动画',
    fs[1].Ek > fs[0].Ek && fs[3].Ek > fs[1].Ek && fs[8].Ek < fs[4].Ek,
    fs.map(f => f.Ek).join(','));
  ok('1.8 起点由静止给一个小初速，不是静止不动',
    fs[0].v === E.SKATE_VIEW.v0 && fs[0].Q === 0, JSON.stringify(fs[0]));

  const pf = { preset: 'bowl', mass: 60, mu: 0.3 };
  const ff = [0, 0.5, 1, 2, 3, 4, 6, 8].map(u => E.skateFrame(pf, u, T));
  ok('1.9 有摩擦时热量单调增加、机械能单调减少',
    mono(ff.map(f => f.Q)) && mono(ff.map(f => f.E), -1),
    JSON.stringify({ Q: ff.map(f => f.Q), E: ff.map(f => f.E) }));
  ok('1.10 摩擦够大时真的停住，并给出「摩擦让它停下」',
    ff[ff.length - 1].stopped === true && ff[ff.length - 1].phase.includes('停下'),
    JSON.stringify(ff[ff.length - 1]));
  ok('1.11 同一位置只改质量：速度不变、能量按质量放大（控制变量）',
    near(E.skateFrame({ ...p0, mass: 90 }, 2, T).v, E.skateFrame(p0, 2, T).v, 0.02)
    && E.skateFrame({ ...p0, mass: 90 }, 2, T).E0 > E.skateFrame(p0, 2, T).E0 * 1.4,
    JSON.stringify([E.skateFrame(p0, 2, T).E0, E.skateFrame({ ...p0, mass: 90 }, 2, T).E0]));

  const sp = { k: 200, m: 1, height: 25 };
  const K = E.springKeyPoints(sp);
  ok('1.12 平衡位置 x₀=mg/k=0.05 m（解析解，不是猜的）', near(K.xEq, 0.05, 1e-6), K.xEq);
  const mg = 1 * E.G, h = 0.25, k = 200;
  ok('1.13 最大压缩由 mgh+mgΔx=½kΔx² 解出',
    near(K.xMax, (mg + Math.sqrt(mg * mg + 2 * k * mg * h)) / k, 0.001), K.xMax);
  ok('1.14 四个关键位置与三个时刻顺序正确',
    K.releaseY > K.contactY && K.contactY > K.eqY && K.eqY > K.lowestY
    && K.tContact < K.tEq && K.tEq < K.tLowest,
    JSON.stringify(K));
  ok('1.15 接触点速度 v=√(2gh)≈2.236 m/s', near(K.vContact, Math.sqrt(2 * E.G * h), 0.002), K.vContact);
  const su = [0, 0.15, K.tContact, K.tEq, K.tLowest, 1.0, 2.0];
  const sf = su.map(u => E.springFrame(sp, u, E.SPRING_VIEW.duration));
  ok('1.16 释放首帧：球在弹簧上方 h 处、速度为 0、能量全是重力势能',
    sf[0].y === 0.25 && sf[0].v === 0 && sf[0].EpE === 0 && sf[0].Ek === 0,
    JSON.stringify(sf[0]));
  ok('1.17 分段相位齐全：自由下落／压缩／推回都出现',
    new Set(sf.map(f => f.phase)).size >= 2, sf.map(f => f.phase).join(','));
  ok('1.18 七帧三段能量之和恒等于 mg(h+Δx)（误差 < 0.01 J）',
    sf.every(f => Math.abs(f.E - f.ETotal) < 0.01), sf.map(f => f.E).join(','));
  ok('1.19 最低点弹性势能占绝大部分、动能≈0',
    sf[4].EpE > sf[4].ETotal * 0.98 && Math.abs(sf[4].v) < 0.1,
    JSON.stringify(sf[4]));
  ok('1.20 反弹不超过释放高度，且至少有一帧回到释放点（不是穿模飞走）',
    sf.every(f => f.y <= 0.2501) && Math.max(...sf.map(f => f.y)) > 0.249,
    sf.map(f => f.y).join(','));
  const P = E.springKeyPoints(sp).period;
  const loop = [0, 1, 2].map(n => E.springFrame(sp, 0.2 + n * P, E.SPRING_VIEW.duration));
  ok('1.20b 解析周期真的让运动循环：三次同相位位置一致（不是冻在释放点）',
    P > 0.5 && near(loop[0].y, loop[1].y, 0.003) && near(loop[1].y, loop[2].y, 0.003)
    && loop[0].y < 0.25 && Math.abs(loop[0].v) > 0.5,
    JSON.stringify({ P, ys: loop.map(f => f.y), vs: loop.map(f => f.v) }));

  const bad = { k: 80, m: 1.5, height: 34 };
  const KB = E.springKeyPoints(bad), FB = E.springFrame(bad, 1.0, E.SPRING_VIEW.duration);
  ok('1.21 k 太小／h 太高时明确标「压到底」，不悄悄截断',
    KB.bottomed === true && FB.bottomed === true && KB.xMax > KB.maxComp,
    JSON.stringify({ xMax: KB.xMax, maxComp: KB.maxComp }));
  ok('1.22 压到底按理想弹性挡板弹回：能量仍守恒，且规则标明是理想化（不是假装还算对）',
    Math.abs(FB.E - FB.ETotal) < 0.01 && E.SPRING_LIMIT_RULE.includes('〔拓展·理想化〕')
    && E.SPRING_LIMIT_RULE.includes('真实器材会损失能量'),
    JSON.stringify({ E: FB.E, ETotal: FB.ETotal, rule: E.SPRING_LIMIT_RULE }));
  const solveB = E.solve('springDrop', bad);
  ok('1.23 求解器把无效数据讲清原因并给改法',
    solveB.verdict.includes('无效') && solveB.text.includes('理想弹性挡板') && solveB.text.includes('调大 k'),
    solveB.text.slice(-120));

  const sSkate = E.solve('energySkate', { preset: 'bowl', mass: 60, mu: 0.02 });
  const sSpring = E.solve('springDrop', sp);
  ok('1.24 两个实验都标〔拓展·理想化〕且不代学生写结论',
    ['拓展·理想化', '不代你写答案'].every(k => sSkate.text.includes(k) || sSkate.verdict.includes(k))
    && sSpring.verdict.includes('不代你写答案')
    && !/质量越大、速度越大/.test(sSkate.text + sSpring.text),
    JSON.stringify({ a: sSkate.verdict, b: sSpring.verdict }));
  ok('1.26 弹簧质量控件用 mass 键：改质量真的改 x₀／Δx／总能量',(()=>{
    const a=E.springKeyPoints({k:200,mass:0.5,height:25});
    const b=E.springKeyPoints({k:200,mass:1.5,height:25});
    return b.xEq>a.xEq&&b.xMax>a.xMax&&b.ETotal>a.ETotal
      &&near(E.springFrame({k:200,mass:1.5,height:25},0,3.2).m,1.5,1e-6);
  })());
  ok('1.25 内核导出新函数（宿主不自己抄公式）',
    ['ENERGY_RULE', 'SKATE_VIEW', 'SKATE_TRACKS', 'skateTrackY', 'skateTrackH', 'skateTrackSlope',
      'skateParams', 'skateFrame', 'SPRING_VIEW', 'springParams', 'springPeriod',
      'springKeyPoints', 'springFrame']
      .every(k => E[k] !== undefined), Object.keys(E).length);
}

/* ================= 2. 浏览器：实验台页 ================= */
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(260);
  await I124(p,'lab'); await p.waitForTimeout(150);
  const go = async k => { await p.locator('[data-exp="' + k + '"]').click(); await p.waitForTimeout(180); };
  const setRange = async (key, v) => p.evaluate(([key, v]) => {
    const el = document.querySelector('#controls [data-key="' + key + '"]');
    el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [key, v]);
  const readout = () => p.evaluate(() => document.querySelector('#readout').innerText.replace(/\s+/g, ' ').trim());
  const board = () => p.evaluate(() => ({
    track: !!document.querySelector('#board [data-skate-track]'),
    skater: !!document.querySelector('#board [data-skater]'),
    rig: !!document.querySelector('#board [data-spring-rig]'),
    ballY: (document.querySelector('#board [data-spring-ball]') || {}).getAttribute
      ? Number(document.querySelector('#board [data-spring-ball]').getAttribute('data-ball-y')) : null,
    rigY: (document.querySelector('#board [data-spring-rig]') || {}).getAttribute
      ? Number(document.querySelector('#board [data-spring-rig]').getAttribute('data-spring-y')) : null,
    tilt: (document.querySelector('#board [data-skater]') || {}).getAttribute
      ? document.querySelector('#board [data-skater]').getAttribute('transform') : null,
    segs: [...document.querySelectorAll('#board [data-energy-seg]')].map(x => x.dataset.energySeg + ':' + x.getAttribute('width')),
    keys: [...document.querySelectorAll('#board [data-key-line]')].map(x => x.dataset.keyLine),
    jumps: document.querySelector('#energyJumps') ? getComputedStyle(document.querySelector('#energyJumps')).display : null,
    status: document.querySelector('#status').textContent
  }));

  ok('2.1 实验台页 74 个实验、两个机械能实验都在', (await p.locator('.exp-tab').count()) === 74
    && (await p.locator('[data-exp="energySkate"]').count()) === 1
    && (await p.locator('[data-exp="springDrop"]').count()) === 1);

  await go('energySkate');
  let B = await board();
  ok('2.2 滑板页画的是注册元件：轨道＋人形滑板者', B.track && B.skater, JSON.stringify(B));
  ok('2.3 能量条三段齐全且总宽度 = 520', B.segs.length === 3
    && near(B.segs.reduce((a, s) => a + Number(s.split(':')[1]), 0), 520, 1), B.segs.join(','));
  ok('2.4 滑板者随坡度倾斜，不是竖直站着', /rotate\(-?\d/.test(B.tilt || ''), B.tilt);
  ok('2.5 状态栏写课标规则且不印现成答案', B.status.includes('3.2.1') && B.status.includes('不代你写答案'), B.status.slice(0, 100));
  /* 零伪造视觉：同一屏不许出现两个总能量。旧文案状态栏写「起点 E=153.485 J」，
   * 读数区同一屏写当前帧 E=153.151，差 0.2% 是逐帧近似，看着却像不守恒。 */
  const statusOneE = st => st.includes('起点高度') && st.includes('当前这一帧')
    && !/E\s*=\s*\d/.test(st) && !/\d+(?:\.\d+)?\s*J/.test(st);
  const r0 = await readout();
  ok('2.5b 静止帧：状态栏不印起点总能量，读数区才是当前帧的 E',
    statusOneE(B.status) && /\bE\b/.test(r0), JSON.stringify({ status: B.status.slice(-110), readout: r0.slice(0, 90) }));
  await p.click('#motionBtn'); await p.waitForTimeout(900);
  const r1 = await readout(), B1 = await board();
  ok('2.5c 运行帧：状态栏仍不印第二个能量值，读数区跟着帧变',
    statusOneE(B1.status) && r1 !== r0, JSON.stringify({ status: B1.status.slice(-110), readout: r1.slice(0, 90) }));
  ok('2.6 点「开始实验」后读数区跟着当前帧变（不是钉在起点）', r0 !== r1, JSON.stringify({ r0, r1 }));
  ok('2.7 运动条写实时高度／速度／摩擦生热',
    (await p.locator('#motionHint').innerText()).includes('正在滑行'), await p.locator('#motionHint').innerText());
  ok('2.8 动能条与势能条此消彼长', Number(B1.segs[0].split(':')[1]) > Number(B.segs[0].split(':')[1])
    && Number(B1.segs[1].split(':')[1]) < Number(B.segs[1].split(':')[1]), JSON.stringify({ a: B.segs, b: B1.segs }));
  await p.click('#motionBtn'); await p.waitForTimeout(120);

  // 三组观测：μ=0 不生热；μ=0.06 热量随时间涨；μ=0.12 很快被静摩擦锁住。
  // 不能拿「同一时刻 Q 谁大」当判据 —— μ 大到立刻停住时总热量反而更小，
  // 那是正确的物理，不是 bug；要比的是「有没有生热／有没有随时间累积／会不会停」。
  const runFor = async (mu, ms) => {
    await setRange('mu', mu); await p.waitForTimeout(100);
    /* 相位型实验「暂停后点运行」现在是从当前帧继续，不再归零重放。
     * 这里量的是单因素对照，显式清成干净一轮，别把上一组的 Q 带进来。 */
    await p.evaluate(() => resetLabMotion());
    await p.click('#motionBtn'); await p.waitForTimeout(ms);
    const q = Number((await board()).segs[2].split(':')[1]);
    const hint = await p.locator('#motionHint').innerText();
    await p.click('#motionBtn'); await p.waitForTimeout(90);
    return { q, hint };
  };
  const z0 = await runFor(0, 600), z6 = await runFor(0.06, 600), z6b = await runFor(0.06, 1500),
    z12 = await runFor(0.12, 2200);
  ok('2.9 μ=0 不生热、μ=0.06 热量随时间涨、μ=0.12 很快停下',
    z0.q === 0 && z6.q > 0 && z6b.q > z6.q
    && /摩擦(让它停在谷底|把它定在坡上)/.test(z12.hint),
    JSON.stringify({ z0, z6, z6b, z12 }));
  /* 用户反馈「为什么会停在斜坡上」「弹了几下就不动了」：
   * 旧版把演示时长当物理终点，u≥T 就 done=true 冻帧。现在只有内核说停才收工。 */
  ok('2.9b 内核不再被演示时长钳住：u=10 s 与 u=8 s 不是同一帧',
    E.skateFrame({ preset:'bowl',mass:60,mu:0.02 }, 10, 8).x
      !== E.skateFrame({ preset:'bowl',mass:60,mu:0.02 }, 8, 8).x,
    JSON.stringify({ a:E.skateFrame({preset:'bowl',mass:60,mu:0.02},8,8).x,
      b:E.skateFrame({preset:'bowl',mass:60,mu:0.02},10,8).x }));
  ok('2.9c μ=0.02 一直滑到真的停，且停在谷底附近（不是 8 s 冻在半坡）',
    (() => { const F=E.skateFrame({preset:'bowl',mass:60,mu:0.02},20,20);
      return F.stopped===true && F.h<0.02; })(),
    JSON.stringify(E.skateFrame({preset:'bowl',mass:60,mu:0.02},20,20)));
  ok('2.9d μ=0 理想模型不会自己停；μ=0.12 会自然停',
    E.skateFrame({preset:'bowl',mass:60,mu:0},60,60).stopped===false
    && E.skateFrame({preset:'bowl',mass:60,mu:0.12},60,60).stopped===true);
  ok('2.9e 弹簧越过 3.2 s 仍按周期循环，不冻在 x=14.0 cm',
    (() => { const p={k:200,mass:0.9,height:25},P=E.springPeriod(p);
      return near(E.springFrame(p,0.35,3.2).y,E.springFrame(p,0.35+5*P,3.2).y,0.004)
        && 0.35+5*P>3.2
        && E.springFrame(p,3.55,3.2).y!==E.springFrame(p,3.2,3.2).y; })(),
    JSON.stringify({ P:E.springPeriod({k:200,mass:0.9,height:25}),
      a:E.springFrame({k:200,mass:0.9,height:25},0.35,3.2).y,
      b:E.springFrame({k:200,mass:0.9,height:25},3.55,3.2).y }));
  /* 本轮新增「相位型改参数续动」之后，上一轮已停下（done）时改参数会自动
   * 重做一次：u 回释放点且 running=true、按钮变「停止」。旧断言随后又点了一次
   * 按钮，等于把刚重跑的动画按成暂停，设 u=8.2 时 labTick 直接 return，
   * 于是误判成「冻帧」。这是判据按旧行为写，不是产物退化（实测见讲稿）。
   * 下面先把残留状态收成干净的一轮，并把新行为单独补成一条判据。 */
  ok('2.9f-2 自然停下后改参数＝重做一次：u 回起点、自动继续跑、不写「到达终点」',
    await (async () => {
      await setRange('mu', 0.12); await p.waitForTimeout(100);
      await p.evaluate(() => resetLabMotion());
      await p.click('#motionBtn');
      await p.waitForFunction(() => labMotion.done === true, null, { timeout: 7000 }).catch(() => {});
      await setRange('mu', 0.02); await p.waitForTimeout(140);
      const r = await p.evaluate(() => ({ u: labMotion.u, running: labMotion.running,
        done: labMotion.done, btn: document.querySelector('#motionBtn').textContent,
        hint: document.querySelector('#motionHint').textContent }));
      await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); resetLabMotion(); });
      return r.u < 1 && r.running && !r.done && r.btn.includes('停止')
        && !r.hint.includes('到达终点');
    })(), '滑板 done → 改 mu');
  ok('2.9f 实验台页跑过旧终点仍 running、按钮仍是「停止」、不写「到达终点」',
    await (async () => {
      await setRange('mu', 0.02); await p.waitForTimeout(100);
      await p.evaluate(() => resetLabMotion());   // 与上一组「自动重做一次」隔开
      await p.click('#motionBtn'); await p.waitForTimeout(140);
      const skate = await p.evaluate(() => {
        labMotion.u = 8.2; labTick(performance.now(), motionCfg());
        return { running:labMotion.running, done:labMotion.done,
          btn:document.querySelector('#motionBtn').textContent,
          hint:document.querySelector('#motionHint').textContent };
      });
      await p.click('#motionBtn'); await p.waitForTimeout(90);
      return skate.running && !skate.done && skate.btn.includes('停止')
        && !skate.hint.includes('到达终点');
    })(), '滑板 u=8.2 s');
  ok('2.9g 弹簧页跑过 3.2 s 仍 running、按钮仍是「停止」、不写「到达终点」',
    await (async () => {
      await go('springDrop');
      await p.click('#motionBtn'); await p.waitForTimeout(140);
      const spring = await p.evaluate(() => {
        labMotion.u = 3.3; labTick(performance.now(), motionCfg());
        return { running:labMotion.running, done:labMotion.done,
          btn:document.querySelector('#motionBtn').textContent,
          hint:document.querySelector('#motionHint').textContent };
      });
      await p.click('#motionBtn'); await p.waitForTimeout(90);
      return spring.running && !spring.done && spring.btn.includes('停止')
        && !spring.hint.includes('到达终点');
    })(), '弹簧 u=3.3 s');
  ok('2.9h 压到底不会把动画判成收工：撞限位后球弹回，逐帧链继续走',
    (() => { const bad={k:80,height:34,mass:1.5};
      let st=E.springInit(bad),hits=0,backUp=false;
      for(let i=0;i<1800;i++){
        st=E.springStep(bad,st,1/600);
        if(st.atLimit)hits++;
        if(hits>0&&st.y>-0.20)backUp=true;
      }
      return hits>=2&&backUp&&E.springFrame(bad,0.05,3.2).y>-0.23+1e-6; })(),
    '撞限位次数与弹回位置，见内核 1.1b');
  ok('2.9i μ=0 跑满演示窗口接着再来一遍，不冻帧也不写「到达终点」',
    await (async () => {
      await go('energySkate'); await setRange('mu', 0); await p.waitForTimeout(100);
      await p.click('#motionBtn'); await p.waitForTimeout(120);
      const rep = await p.evaluate(() => {
        labMotion.u = 60.1; labTick(performance.now(), motionCfg());
        return { u:labMotion.u, n:labMotion.replays, running:labMotion.running, done:labMotion.done };
      });
      await p.click('#motionBtn'); await p.waitForTimeout(90);
      return rep.u < 0.2 && rep.n === 1 && rep.running && !rep.done;
    })(), '滑板 u=60.1 s 回绕');
  await go('energySkate');
  await setRange('mu', 0); await setRange('mass', 100); await p.waitForTimeout(120);
  const massStatus = (await board()).status, massRead = await readout();
  ok('2.10 只改质量：总能量按质量放大，守恒条件仍是规则文字（不印答案）',
    Number(massRead.split(' ')[5]) > 200 && massStatus.includes('只有动能和势能相互转化'),
    JSON.stringify({ r: massRead, s: massStatus.slice(-90) }));
  ok('2.11 换轨道形状后轨道标记跟着变', await (async () => {
    await p.evaluate(() => { const el = document.querySelector('#controls [data-key="preset"]'); el.value = 'twin'; el.dispatchEvent(new Event('change', { bubbles: true })); });
    await p.waitForTimeout(140);
    return p.evaluate(() => document.querySelector('#board [data-skate-track]').dataset.trackPreset === 'twin');
  })());

  await go('springDrop');
  B = await board();
  ok('2.12 弹簧页画的是完整装置＋四条关键位置线', B.rig && B.keys.length === 4, JSON.stringify(B.keys));
  ok('2.13 释放点小球真的悬在弹簧上方（没有粘在弹簧顶）',
    B.rigY === 0.25 && B.ballY < 300 - 100, JSON.stringify({ y: B.rigY, ball: B.ballY }));
  ok('2.14 四个跳转按钮只在弹簧页出现', B.jumps !== 'none'
    && (await p.locator('[data-energy-jump]').count()) === 4, B.jumps);
  const jumpY = {};
  for (const key of ['release', 'contact', 'eq', 'lowest']) {
    await p.locator('[data-energy-jump="' + key + '"]').click(); await p.waitForTimeout(120);
    const q = await board(); jumpY[key] = q.rigY;
  }
  ok('2.15 四个跳点位置依次下降且互不相同',
    jumpY.release > jumpY.contact && jumpY.contact > jumpY.eq && jumpY.eq > jumpY.lowest,
    JSON.stringify(jumpY));
  const lowestSegs = (await board()).segs;
  ok('2.16 最低点能量几乎全在绿色弹性势能段',
    Number(lowestSegs[2].split(':')[1]) > 500, lowestSegs.join(','));
  await p.locator('[data-energy-jump="release"]').click(); await p.waitForTimeout(100);
  const relRead = await readout();
  await p.click('#motionBtn');
  // 理想周期约 0.71 s，单看 0.7 s 那一帧刚好弹回释放点、读数会与起点相同。
  // 取三帧（每组 ≥3 次观测），确认至少有压缩帧而不是撞上周期边界就误判。
  const reads = [];
  for (const ms of [260, 180, 180]) { await p.waitForTimeout(ms); reads.push(await readout()); }
  ok('2.17 弹簧页读数区跟着帧变（三帧里出现压缩帧）',
    reads.some(r => r !== relRead), JSON.stringify({ a: relRead, b: reads }));
  await p.click('#motionBtn'); await p.waitForTimeout(100);

  await p.evaluate(() => { state.p = { k: 200, height: 25, mass: 1.5 }; renderControls(); recalc(); });
  await p.waitForTimeout(140);
  const massSpring = (await board()).status;
  ok('2.17b 页面改小球质量，平衡位置与总能量跟着变（不是死滑杆）',
    massSpring.includes('0.075') && massSpring.includes('7.99'), massSpring.slice(-150));
  // 反例：压到底必须明确判无效
  await p.evaluate(() => { state.p = { k: 80, height: 34, mass: 1.5 }; renderControls(); recalc(); });
  await p.waitForTimeout(160);
  const badStatus = (await board()).status;
  await p.locator('[data-energy-jump="lowest"]').click(); await p.waitForTimeout(140);
  const badBoard = await board();
  ok('2.18 压到底时状态栏写明数据无效与改法',
    badStatus.includes('无效') && badStatus.includes('调大 k') && badStatus.includes('〔拓展·理想化〕'), badStatus.slice(-160));
  ok('2.19 弹性挡板不吸收能量：能量条只有三段，不画假的灰色 Lost 段',
    badBoard.segs.length === 3 && !badBoard.segs.some(s=>s.startsWith('Lost')), badBoard.segs.join(','));
  ok('2.20 压到底时画布出现红字警告',
    await p.evaluate(() => [...document.querySelectorAll('#board text')].some(t => t.textContent.includes('压到底') && t.getAttribute('fill') === '#dc2626')));
  /* 画面漏档回归：「1.5 kg 小球」曾被紫色「平衡位置」虚线穿过、还和右侧线标签挤成一行。
   * 用真实 bbox 在 4 个跳点上各量一次，别拿单一样本下结论。 */
  const labelClashes = [];
  for (const key of ['release', 'contact', 'eq', 'lowest']) {
    await p.locator('[data-energy-jump="' + key + '"]').click(); await p.waitForTimeout(120);
    labelClashes.push(await p.evaluate(k => {
      const lab = document.querySelector('#board [data-ball-label="1"]');
      if (!lab) return { key: k, missing: true };
      const r = lab.getBoundingClientRect();
      const cy = (r.top + r.bottom) / 2;
      let min = 999, overlapLine = 0;
      for (const l of document.querySelectorAll('#board [data-key-line] line')) {
        const lr = l.getBoundingClientRect();
        if (r.right < lr.left || r.left > lr.right) continue; // 水平上不相交
        min = Math.min(min, Math.abs(cy - (lr.top + lr.bottom) / 2));
        if (!(r.bottom < lr.top || r.top > lr.bottom)) overlapLine++;
      }
      const overlapText = [...document.querySelectorAll('#board [data-key-line] text')]
        .filter(t => { const tr = t.getBoundingClientRect();
          return !(r.right < tr.left || r.left > tr.right || r.bottom < tr.top || r.top > tr.bottom); }).length;
      const post = document.querySelector('#board [data-spring-post="1"]');
      const pr = post ? post.getBoundingClientRect() : null;
      const overlapPost = pr && !(r.right < pr.left || r.left > pr.right) ? 1 : 0;
      const ball = document.querySelector('#board [data-spring-ball="1"] circle');
      const br = ball ? ball.getBoundingClientRect() : null;
      const nearBall = br ? Math.abs(cy - (br.top + br.bottom) / 2) : 999;
      return { key: k, min: +min.toFixed(1), overlapLine, near: +nearBall.toFixed(1),
        text: lab.textContent.trim(), right: lab.getAttribute('text-anchor') !== 'end',
        stroke: lab.getAttribute('paint-order'), overlapText, overlapPost };
    }, key));
  }
  ok('2.20b 四个跳点上「kg 小球」标签与四条关键位置线矩形都不相交（真实 bbox）',
    labelClashes.length === 4 && labelClashes.every(x => !x.missing && x.overlapLine === 0
      && x.min >= 8 && x.text.includes('kg 小球') && x.near <= 26),
    JSON.stringify(labelClashes));
  ok('2.20c 质量标签在球右侧、带白色描边，与右侧线标签及铁架台立柱都不相交',
    labelClashes.every(x => x.right && x.stroke === 'stroke' && x.overlapText === 0 && x.overlapPost === 0),
    JSON.stringify(labelClashes));

  /* ---- 自由搭建：两页同源 ---- */
  await I124(p,'build'); await p.waitForTimeout(150);
  ok('2.21 自由搭建预设里两个新实验都在', (await p.locator('#buildExamples [data-preset="energySkate"]').count()) === 1
    && (await p.locator('#buildExamples [data-preset="springDrop"]').count()) === 1);
  await p.locator('#buildExamples [data-preset="energySkate"]').click(); await p.waitForTimeout(160);
  const buildSkate = await p.evaluate(() => ({
    comps: [...document.querySelectorAll('#buildBoard .comp')].map(x => x.dataset.type),
    tilt: document.querySelector('#buildBoard [data-skater]').getAttribute('transform'),
    read: document.querySelector('#buildReadout').textContent
  }));
  ok('2.22 自由搭建画轨道＋滑板者两件，人也随坡倾斜',
    buildSkate.comps.join(',') === 'skateTrack,skater' && /rotate\(-?\d/.test(buildSkate.tilt),
    JSON.stringify(buildSkate.comps));
  ok('2.23 轨道读数用「轨道＋人」合并后的质量，不是各自默认值',
    buildSkate.read.includes('60') || buildSkate.read.includes('153'), buildSkate.read.slice(0, 160));
  await p.evaluate(() => {
    const sk = build.comps.find(c => c.type === 'skater'); sk.mass = 100;
    const tr = build.comps.find(c => c.type === 'skateTrack'); tr.mu = 0.3;
    recalcBuild();
  });
  await p.waitForTimeout(120);
  const read2 = await p.evaluate(() => document.querySelector('#buildReadout').textContent);
  ok('2.24 改滑板者质量／轨道摩擦，关联读数跟着变', read2 !== buildSkate.read, read2.slice(0, 160));
  await p.locator('#buildExamples [data-preset="springDrop"]').click(); await p.waitForTimeout(160);
  const by0 = await p.evaluate(() => Number(document.querySelector('#buildBoard [data-spring-ball]').getAttribute('data-ball-y')));
  await p.evaluate(() => { const r = build.comps.find(c => c.type === 'springRig'); r.height = 10; recalcBuild(); });
  await p.waitForTimeout(120);
  const by1 = await p.evaluate(() => Number(document.querySelector('#buildBoard [data-spring-ball]').getAttribute('data-ball-y')));
  ok('2.25 自由搭建页改释放高度，小球真的换位置（不是只改数字）', by1 > by0, JSON.stringify({ by0, by1 }));

  /* ---- 主题单文件与零外链 ---- */
  const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const marks = ['ENERGY_RULE', 'skateFrame', 'springKeyPoints', "id=\"energyJumps\"", 'data-energy-seg'];
  for (const f of FILES) {
    const html = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    ok('2.26 ' + f + '：内核/画法/跳转都内联且零外链',
      marks.every(m => html.includes(m)) && !/<script[^>]+src=/.test(html),
      marks.filter(m => !html.includes(m)).join(','));
  }
  const tp = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const terrs = [];
  tp.on('pageerror', e => terrs.push(String(e)));
  await tp.goto(url('力学-简单机械.html')); await tp.waitForTimeout(220);
  await I124(tp,'lab'); await tp.waitForTimeout(140);
  ok('2.27 机械能主题单文件 8 个实验、16 种器材、两个新页可用',
    (await tp.locator('.exp-tab').count()) === 8 && (await tp.locator('#buildPalette .pcell').count()) === 16
    && (await tp.locator('[data-exp="energySkate"]').count()) === 1
    && (await tp.locator('[data-exp="springDrop"]').count()) === 1,
    JSON.stringify({ exps: await tp.locator('.exp-tab').count(), elems: await tp.locator('#buildPalette .pcell').count() }));
  ok('2.28 主题单文件加载与切页无脚本错误', terrs.length === 0, terrs.join(' | '));
  await tp.close();
  ok('2.29 全量版全程无脚本错误', errs.length === 0, errs.join(' | '));

  await b.close();
  console.log('\n==== _test_physics_energy: ' + pass + ' PASS / ' + fail + ' FAIL ====');
  process.exit(fail ? 1 : 0);
})();
