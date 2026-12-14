/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「抽台布跟弹纸片的速度要加快到现在的两倍至少」专项。
 * ken哥反馈：两个演示点一次要等 1.4 s，桌布整段慢慢滑，鸡蛋慢放要 0.55 s 才落完。
 * 本轮按一份内核快抽配置统一提速 2.5 倍；车—物块两体演示与主探究一点不动。
 *
 * 三格验证：① 旧题不退化（车两体 1.4 s、主探究记录闸门、抽桌布／弹纸片装置）；
 *          ② 新题（真人点击耗时 ≤0.7 s、抽出／落体各 ≥2 倍、状态栏讲清实验条件）；
 *          ③ 反例（车场景不串快抽文案、主探究不串快抽窗口、六文件零外链、0 页面错误）。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 900)); }
};
const near = (a, b, eps = 3) => Math.abs(Number(a) - Number(b)) <= eps;
const E = require('../mechanics-engine.js');
const Q = E.INERTIA_QUICK, B = E.INERTIA_QUICK_BASE, G = E.inertiaEggGeometry();
const TQ = E.inertiaDemoDuration('cloth'), TV = E.inertiaDemoDuration('start');

/* ============ 1. 内核：倍率、同源、时间缩放律 ============ */
ok('1.1 倍率至少 2 倍，且只由一份配置派生（不许多处各写一个数）',
  Q.speed >= 2 && near(B.duration / Q.duration, Q.speed, 1e-6)
  && near(B.pullT / Q.pullT, Q.speed, 1e-6)
  && near(Q.contact, Q.pullT, 1e-6)
  && near(Q.slowFactor, B.slowFactor * Q.speed * Q.speed, 1e-6),
  JSON.stringify(Q));
ok('1.2 两个快抽场景共用同一个短窗口，车—物块两体仍是 1.4 s',
  E.inertiaDemoDuration('cloth') === Q.duration
  && E.inertiaDemoDuration('egg') === Q.duration
  && E.inertiaDemoDuration('start') === E.INERTIA_DEMOS.duration
  && E.inertiaDemoDuration('stop') === E.INERTIA_DEMOS.duration
  && near(TV / TQ, Q.speed, 1e-6),
  JSON.stringify({ quick: TQ, vehicle: TV, speed: Q.speed }));
ok('1.3 抽桌布不再按整段进度慢滑：pullT 内到位、前半程只走一半',
  near(E.inertiaDemoFrame({ scene: 'cloth' }, Q.pullT / 2, TQ).carrier, Q.flickPx / 2, 0.01)
  && near(E.inertiaDemoFrame({ scene: 'cloth' }, Q.pullT, TQ).carrier, Q.flickPx, 0.01)
  && near(E.inertiaDemoFrame({ scene: 'cloth' }, TQ, TQ).carrier, Q.flickPx, 0.01),
  JSON.stringify([Q.pullT / 2, Q.pullT, TQ].map(u =>
    [u, E.inertiaDemoFrame({ scene: 'cloth' }, u, TQ).carrier])));
ok('1.4 抽出速度至少是旧纸片的两倍，旧的 1.4 s 慢滑速度只作对照',
  Q.flickPx / Q.pullT >= 2 * B.flickPx / B.pullT
  && Q.flickPx / Q.pullT > 10 * B.flickPx / B.duration,
  JSON.stringify({ now: Q.flickPx / Q.pullT, oldPaper: B.flickPx / B.pullT,
    oldSlowSlide: B.flickPx / B.duration }));
ok('1.5 鸡蛋落完时刻按 ½gt² 收到旧版的 1/speed，慢放系数按 speed² 放大',
  (() => {
    const gOld = E.GRAVITY_VIEW.places.earth.g * E.INERTIA_VIEW.pxPerM * B.slowFactor;
    const A = G.releaseT * G.flickPx / G.flickT;
    const tOld = A * B.pullT / B.flickPx + Math.sqrt(2 * G.dropPx / gOld);
    const tNew = G.releaseT + Math.sqrt(2 * G.dropPx / G.gPx);
    return near(tOld / tNew, Q.speed, 0.02) && tNew < tOld / 2;
  })(), JSON.stringify({ releaseT: G.releaseT, gPx: G.gPx,
    tNew: G.releaseT + Math.sqrt(2 * G.dropPx / G.gPx) }));
ok('1.6 接触时间缩短 → 被带走的距离按 t² 变小（教材「迅速抽出」的定性机制）',
  (() => {
    const f = E.inertiaDemoFrame({ scene: 'cloth' }, TQ, TQ);
    const old = 0.5 * f.aBlock * B.pullT * B.pullT;
    return f.carried < old / 2 && near(f.carried, 0.5 * f.aBlock * Q.contact * Q.contact, 0.02);
  })(), JSON.stringify({ old: 0.5 * 441 * B.pullT * B.pullT,
    now: E.inertiaDemoFrame({ scene: 'cloth' }, TQ, TQ).carried }));
ok('1.7 两个快抽帧都带同源的 pullT/speed，撤掉旧 cloth 的 fall 假进度曲线',
  ['cloth', 'egg'].every(sc => {
    const f = E.inertiaDemoFrame({ scene: sc }, 0.02, TQ);
    return near(f.pullT, Q.pullT, 1e-6) && f.speed === Q.speed;
  }) && [0, 0.02, Q.pullT, 0.3, TQ].every(u =>
    E.inertiaDemoFrame({ scene: 'cloth' }, u, TQ).fall === 0));
ok('1.8 车—物块两体逐帧数值没被加速（本轮用户只点名两个快抽演示）',
  (() => {
    const a = E.inertiaDemoFrame({ scene: 'start' }, 0.6, TV);
    const b = E.inertiaDemoFrame({ scene: 'stop' }, 0.5, TV);
    return near(a.rel, -47.31, 0.01) && a.carV === 240 && a.blockV === 240
      && b.rel > 0 && b.carV < b.blockV && a.fall === 0;
  })());

/* ============ 2. 浏览器：真人路径 + 确定性跳帧 ============ */
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console::' + m.text()); });
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(350);
  await I124(p,'lab');
  await p.click('[data-exp="inertia"]'); await p.waitForTimeout(150);

  /* 真人点一个演示，量到 labMotion.done 的墙钟耗时 */
  const timeDemo = sc => p.evaluate(async sc => {
    const btn = document.querySelector(`[data-inertia-demo="${sc}"]`);
    const t0 = performance.now(); btn.click();
    await new Promise(res => {
      const it = setInterval(() => { if (labMotion.done) { clearInterval(it); res(); } }, 8);
      setTimeout(() => { clearInterval(it); res(); }, 4000);
    });
    return { ms: Math.round(performance.now() - t0), u: labMotion.u, done: labMotion.done };
  }, sc);
  const jump = u => p.evaluate(u => {
    if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
    labMotion.handle = null; labMotion.exp = 'inertia';
    const T = E.inertiaDemoDuration(state.p.scene);
    labMotion.running = u < T; labMotion.u = u; labMotion.done = u >= T;
    paintStep(); updateMotionBar(); panelsStep();
  }, u);
  const rig = () => p.evaluate(() => {
    const d = document.querySelector('#board [data-inertia-demo-rig]');
    return { scene: d?.getAttribute('data-inertia-demo-scene'),
      carrier: +(d?.getAttribute('data-inertia-carrier') || 0),
      fall: +(d?.getAttribute('data-inertia-fall') || 0),
      rel: +(d?.getAttribute('data-inertia-rel') || 0),
      status: (document.querySelector('#status')?.textContent || '').trim(),
      hint: (document.querySelector('#motionHint')?.textContent || '').trim() };
  });

  const tCloth = await timeDemo('cloth');
  const tEgg = await timeDemo('egg');
  const tStart = await timeDemo('start');
  ok('2.1 🔴 真人点「抽桌布」到停稳 ≤0.7 s（旧版实测 1405 ms，至少快 2 倍）',
    tCloth.done && tCloth.ms <= 700 && tCloth.ms > 0 && near(tCloth.u, TQ, 0.01),
    JSON.stringify(tCloth));
  ok('2.2 🔴 真人点「弹纸片」到停稳 ≤0.7 s（旧版实测 1411 ms）',
    tEgg.done && tEgg.ms <= 700 && tEgg.ms > 0 && near(tEgg.u, TQ, 0.01),
    JSON.stringify(tEgg));
  ok('2.3 反例：车—物块两体演示没被一起加速，仍然约 1.4 s 才停',
    tStart.done && tStart.ms >= 1200 && near(tStart.u, TV, 0.01),
    JSON.stringify(tStart));
  ok('2.4 加速倍率实测 ≥2 倍（旧 1.4 s / 新窗口）',
    (E.INERTIA_DEMOS.duration / TQ) >= 2 && (1400 / tCloth.ms) >= 2
    && (1400 / tEgg.ms) >= 2,
    JSON.stringify({ cloth: tCloth.ms, egg: tEgg.ms, ratio: 1400 / tCloth.ms }));

  await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(120);
  await jump(Q.pullT / 2); const cHalf = await rig();
  await jump(Q.pullT); const cDone = await rig();
  await jump(TQ); const cEnd = await rig();
  ok('2.5 浏览器里抽桌布也是「一帧帧快抽」：半程 75 px → 到位 150 px → 结束仍 150 px',
    cHalf.scene === 'cloth' && near(cHalf.carrier, Q.flickPx / 2, 1)
    && near(cDone.carrier, Q.flickPx, 1) && near(cEnd.carrier, Q.flickPx, 1)
    && cEnd.rel > cHalf.rel,
    JSON.stringify([cHalf.carrier, cDone.carrier, cEnd.carrier]));
  /* 只截取本轮新加的那一句来判「不递趋势」：前面的 INERTIA_RULE 本来就有
   * 「阻力越小滑得越远」这类教材表述，整块 status 查「越小」会误报。 */
  const seg = cEnd.status.slice(cEnd.status.indexOf('本组快速抽离用时'),
    cEnd.status.indexOf('演示只是观察'));
  ok('2.6 状态栏只给实验条件与观察任务，不印「越短越小」这类趋势结论',
    seg.includes('快速抽离用时') && seg.includes(`${Q.pullT} s`)
    && seg.includes('注意看抽走的那一下')
    && !seg.includes('接触时间越短') && !seg.includes('越小') && !seg.includes('越大')
    && !seg.includes('惯性大小'), seg);
  ok('2.6b 加长的状态栏在 1440 与 1280 宽都不裁字、不溢出右栏',
    await (async () => {
      const wide = await p.evaluate(() => {
        const s = document.querySelector('#status');
        return { clip: s.scrollHeight > s.clientHeight + 1,
          right: s.getBoundingClientRect().right,
          host: document.querySelector('#board').getBoundingClientRect().right };
      });
      await p.setViewportSize({ width: 1280, height: 1000 });
      await p.waitForTimeout(120);
      const narrow = await p.evaluate(() => {
        const s = document.querySelector('#status');
        return { clip: s.scrollHeight > s.clientHeight + 1,
          right: s.getBoundingClientRect().right,
          host: document.querySelector('#board').getBoundingClientRect().right };
      });
      await p.setViewportSize({ width: 1440, height: 1000 });
      await p.waitForTimeout(120);
      return !wide.clip && !narrow.clip && narrow.right <= narrow.host + 1;
    })(), '状态栏裁字／溢出');

  await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(120);
  await jump(0.012); const e0 = await rig();
  await jump(0.048); const e1 = await rig();
  await jump(0.3); const e2 = await rig();
  ok('2.7 浏览器里弹纸片落体也按新时间：先没落 → 刚失去支撑 → 0.3 s 已落进杯里',
    e0.scene === 'egg' && e0.fall === 0 && e1.fall > 0 && e1.fall < 1
    && e2.fall === 1 && e1.hint.includes('失去支撑'),
    JSON.stringify([e0.fall, e1.fall, e2.fall, e1.hint.slice(0, 60)]));

  await p.click('[data-inertia-demo="start"]'); await p.waitForTimeout(120);
  const vStatus = await rig();
  ok('2.8 反例：车—物块两体演示不串出快抽实验条件那句话',
    vStatus.scene === 'start' && !vStatus.status.includes('快速抽离用时')
    && !vStatus.status.includes('接触时间越短'), vStatus.status.slice(-160));
  await p.click('#inertiaDemoBack'); await p.waitForTimeout(160);
  const labStatus = await rig();
  ok('2.9 反例：回主探究后不串快抽装置，也不串快抽文案',
    !labStatus.scene && !labStatus.status.includes('快速抽离用时')
    && labStatus.status.includes('三种表面'), labStatus.status.slice(-160));

  const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const built = FILES.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, ext: (s.match(/<script src=/g) || []).length,
      quick: s.includes('INERTIA_QUICK') && s.includes('inertiaDemoDuration'),
      status: s.includes('快速抽离用时') };
  });
  ok('2.10 七个交付文件零外链，且都内联同一份快抽时间配置与状态栏说明',
    built.every(x => x.ext === 0 && x.quick && x.status), JSON.stringify(built));
  ok('2.11 浏览器全程 0 个页面错误', errs.length === 0, errs.slice(0, 4).join(' | '));

  await b.close();
  console.log(`\n合计 ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
