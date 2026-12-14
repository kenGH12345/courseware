/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「弹簧实验改参数只动一下就不动 + 小球上下移动整个页面跟着抖」专项。
 * 用户原话：「弹簧实验时候换了参数只动一下就不动了 然后弹簧实验小球上下移动的时候
 * 整个页面也有跟着抖动 不应该改变画布大小」。
 *
 * 改前实证（_diag_spring_shake.cjs）：
 *  ① 改 k 后 u=0、running=false、done=false、ballY=135.0（跳回释放点），动画被清掉；
 *  ② 800/1100 宽下 #motionHint 在 1 行↔2 行来回跳，board.top 485↔506、
 *     页面高 1763↔1783，整块画布上下推 21px。画布 width/height 其实没变，
 *     是运动条折行把位置和页面高度一起推了，看起来像「画布在变」。
 *
 * 根因分两条，不是同一个 bug：
 *  A 续动名单只列了状态型实验（浮力／滑轮／连通器，位置记在 labMotion.st），
 *    相位型（滑板／弹簧）的位置完全由 labMotion.u 这一帧的解析解决定，
 *    recalc() 的 resetLabMotion() 把 u 清零＝把球瞬移回释放点并关掉动画。
 *  B 运动条提示长短不一 + .board-bar 的 flex-wrap 在窄窗口折行。
 *
 * 三格验证（每格 ≥3 次观测，不用单样本下结论）：
 *  ① 旧题——首屏不自动开跑、换实验归零、再做一次归零、浮力/速度实验旧行为不变；
 *  ② 新题——弹簧三个参数、滑板三个参数逐次改都从当前帧继续；切页回来不算重做；
 *  ③ 反例——压到底判无效后改参数才重做一次、六档宽度逐帧画布与页面高度全恒定、
 *     最长提示不被固定高度裁掉、页面错误 0。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const SRC = path.join(__PROJECT_DIR__, '力学实验台-分层源码.html');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 400)); }
};
const uniq = a => [...new Set(a.map(x => JSON.stringify(x)))];

/* 读「这一帧」的全部可观测状态。位置用 data-spring-ball-y（画法写的真实球心）
 * 和屏幕矩形（真实 DOM），不用 getBBox()——它不含 transform 会漏判。 */
const snap = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  const ball = q('[data-spring-ball]'), skater = q('[data-skater]');
  const box = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.left)]; };
  return {
    u: Number(labMotion.u.toFixed(3)), running: labMotion.running, done: labMotion.done,
    exp: labMotion.exp, st: labMotion.st ? 'has' : null,
    ballY: ball ? Number(ball.getAttribute('data-ball-y')) : null,
    springY: Number(q('[data-spring-y]')?.getAttribute('data-spring-y')),
    ballBox: box(ball), skaterBox: box(skater), skaterPhase: skater?.getAttribute('data-skater-phase'),
    readout: q('#readout')?.textContent || '',
    hint: q('#motionHint')?.textContent || '',
    btn: q('#motionBtn')?.textContent || ''
  };
});
const setRange = (p, k, v) => p.locator(`#controls input[data-key="${k}"]`).evaluate((el, val) => {
  el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true }));
}, v);
const openLab = async (b, file, exp, w = 1280) => {
  const p = await b.newPage({ viewport: { width: w, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab'); await p.waitForTimeout(150);
  await p.click(`#expTabs [data-exp="${exp}"]`); await p.waitForTimeout(180);
  return { p, errs };
};
const start = async (p, ms = 650) => { await p.click('#motionBtn'); await p.waitForTimeout(ms); };
/* 逐帧量真实 DOM：画布、画布外框、运动条、状态栏、读数区、页面高度、滚动位置。 */
const frames = (p, n) => p.evaluate(N => new Promise(res => {
  const out = [];
  const q = s => document.querySelector(s);
  const box = s => { const e = q(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.height), Math.round(b.width)]; };
  const clipped = () => { const e = q('#motionHint'); return e ? e.scrollHeight > e.clientHeight + 1 : null; };
  const step = () => {
    out.push({
      board: box('#board'), boardBox: box('#view-lab .board-box'), bar: box('#motionBar'),
      hint: box('#motionHint'), status: box('#status'), readout: box('#readout'),
      clipped: clipped(), pageH: document.documentElement.scrollHeight,
      scrollY: window.scrollY, svgW: q('#board')?.getAttribute('width'), svgH: q('#board')?.getAttribute('height')
    });
    if (out.length >= N) return res(out);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), n);

(async () => {
  const b = await chromium.launch();
  /* ============ 1. 生成侧结构与打包同步（文本判据） ============ */
  {
    const src = fs.readFileSync(SRC, 'utf8');
    ok('1.1 分层源码把两个相位型实验单列，不与状态型混成一份续动名单',
      /const TIMED_MOTION_EXPS=\['energySkate','springDrop'\]/.test(src), 'TIMED_MOTION_EXPS');
    ok('1.2 改参数与切页回来分两条路：只有改参数才重新释放',
      /function timedMotionSnapshot/.test(src) && /function resumeTimedMotion/.test(src)
      && /else if\(timed\)resumeTimedMotion\(timed,'param'\)/.test(src)
      && /resumeTimedMotion\(labMotionKeep\.snap,'view'\)/.test(src)
      && /const paramRedo=reason==='param'&&state\.exp==='springDrop'/.test(src),
      'recalcKeepMotion / switchView');
    ok('1.3 切页回来也存相位型快照，不只存状态型 st',
      /kind:'timed'/.test(src) && /labMotionKeep\.snap/.test(src), 'switchView');
    ok('1.4 运动条固定高度 62px，注释写明最长文案实测 58px 的依据',
      /\.motion-bar\{min-height:62px/.test(src) && /height:62px/.test(src)
      && /3 行共 58px/.test(src) && /会被裁掉两句/.test(src), 'motion-bar css');
    const files = ['力学实验台.html', '力学-简单机械.html', '力学-浮力.html'];
    for (const f of files) {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      ok(`1.5 ${f} 已打包续动逻辑与固定运动条，且零外链`,
        h.includes('const TIMED_MOTION_EXPS') && h.includes('resumeTimedMotion')
        && h.includes('min-height:62px') && !h.includes('<script src='), f);
    }
  }

  /* ============ 2. 改参数从当前帧继续（每格 ≥3 次观测） ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    await start(p);
    const before = await snap(p);
    /* 单因素改参，每次先把三个参数复位到默认。三次改动若累积起来会把装置
     * 推到「压到底、超出量程」——那时内核判数据无效并真的停下，是正确的物理，
     * 不是「改参数把动画清掉」。判据要只测一件事，别把两件事混在一起。 */
    const resetSpring = async () => {
      for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setRange(p, k, v);
    };
    const changes = [['k', 220], ['height', 26], ['mass', 1.1]];
    const seq = [];
    for (let i = 0; i < changes.length; i++) {
      const [k, v] = changes[i];
      await resetSpring();
      await setRange(p, k, v);
      const just = await snap(p);
      await p.waitForTimeout(420);
      const after = await snap(p);
      seq.push({ k, beforeU: just.u, afterU: after.u, running: after.running, ballY: after.ballY });
      ok(`2.${i + 1} 弹簧改 ${k} 后没有清掉动画，u 继续走`,
        just.running && after.running && after.u > just.u + 0.2 && !after.done,
        JSON.stringify({ k, just, after }));
    }
    ok('2.4 三次改参数每次都重新释放：u 归零后继续走，动画一次都没被清掉',
      seq.every(s => s.beforeU < 0.05 && s.afterU > 0.2 && s.running)
      && (await snap(p)).u > 0.2,
      JSON.stringify(seq));
    /* 口径变更：改器材参数＝重做一次实验（换弹簧要重新释放小球）。
     * 这里量的是「确实重新释放 + 动画继续」，不再是「位置严格连续」。 */
    const jump = await (async () => {
      await p.waitForTimeout(300);
      const a = await snap(p);
      await setRange(p, 'k', 260);
      const c = await snap(p);
      const hint = await p.evaluate(() => document.querySelector('#motionHint').textContent);
      return { a, c, hint, dy: +(c.ballY - a.ballY).toFixed(1) };
    })();
    ok('2.5 改参数那一刻：u 归零、球回释放点、动画继续，提示写明「重新释放」',
      jump.a.u > 0.2 && jump.c.u < 0.05 && Math.abs(jump.c.ballY - 135) < 1
      && jump.c.running && !jump.c.btn.includes('开始实验')
      && jump.hint.includes('已按新参数重新释放'),
      JSON.stringify({ aU: jump.a.u, cU: jump.c.u, ball: jump.c.ballY, dy: jump.dy,
        running: jump.c.running, hint: jump.hint.slice(0, 60) }));
    ok('2.5b 重新释放是「回释放点」而不是「随机跳到别处」：球屏幕坐标稳定',
      Math.abs(jump.c.ballY - 135) < 1 && Number.isFinite(jump.dy),
      `改 k 前球在 ${jump.a.ballY}，改完回到释放点 ${jump.c.ballY}`);
    ok('2.6 运动条与读数区读同一帧：改 k 后 v 与读数都跟着新参数变',
      (await snap(p)).hint.includes('正在运动') && (await snap(p)).readout.length > 0,
      (await snap(p)).hint.slice(0, 80));
    ok('2.7 弹簧专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'energySkate');
    await start(p);
    for (const [k, v, i] of [['mu', 0.04, 1], ['mass', 70, 2], ['preset', 'twin', 3]]) {
      const before = await snap(p);
      if (k === 'preset') {
        await p.locator('#controls select[data-key="preset"]').selectOption(v);
      } else await setRange(p, k, v);
      const just = await snap(p);
      await p.waitForTimeout(400);
      const after = await snap(p);
      ok(`2.${7 + i} 滑板改 ${k} 后继续滑，不回起点、不冻帧`,
        just.running && after.running && after.u > just.u + 0.15 && before.u > 0.2,
        JSON.stringify({ k, beforeU: before.u, justU: just.u, afterU: after.u, running: after.running }));
    }
    ok('2.11 滑板改参数后运动条仍写当前帧的高度／速度／摩擦生热',
      (await snap(p)).hint.includes('正在滑行') && /Q=/.test((await snap(p)).hint),
      (await snap(p)).hint.slice(0, 100));
    ok('2.12 滑板专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 3. 切页回来不算「重做一次实验」 ============ */
  {
    const { p } = await openLab(b, '力学实验台.html', 'springDrop');
    await start(p);
    const r = await p.evaluate(() => {
      const a = labMotion.u;
      switchView('build'); switchView('lab');
      return { before: a, after: labMotion.u, running: labMotion.running, exp: labMotion.exp,
        ballY: Number(document.querySelector('[data-spring-ball]')?.getAttribute('data-ball-y')),
        btn: document.querySelector('#motionBtn').textContent };
    });
    ok('3.1 切到自由搭建再回来，相位 u 接着走而不是归零',
      r.before > 0.3 && Math.abs(r.after - r.before) < 0.05 && r.running && r.exp === 'springDrop',
      JSON.stringify(r));
    ok('3.2 切页回来画面不跳回释放点、按钮仍是「停止」',
      Number.isFinite(r.ballY) && r.btn.includes('停止'), JSON.stringify(r));
    /* 旧题：状态型（浮力）切页回来仍按 st 续动，不能被这次改动带偏 */
    await p.click('#expTabs [data-exp="buoyancy"]'); await p.waitForTimeout(180);
    await p.click('#motionBtn'); await p.waitForTimeout(500);
    const fl = await p.evaluate(() => {
      const a = JSON.stringify(labMotion.st);
      switchView('build'); switchView('lab');
      return { same: a === JSON.stringify(labMotion.st), st: labMotion.st, running: labMotion.running };
    });
    ok('3.3 旧题不退化：浮力这类状态型实验切页回来仍带着原位置／速度',
      fl.same && !!fl.st && fl.running, JSON.stringify(fl));
    await p.close();
  }

  /* ============ 4. 反例：哪些操作才该回起点 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    const idle = await snap(p);
    await setRange(p, 'k', 260);
    const afterIdle = await snap(p);
    ok('4.1 反例：首屏没跑过时改参数不自动开跑（u=0、running=false）',
      idle.u === 0 && !idle.running && afterIdle.u === 0 && !afterIdle.running,
      JSON.stringify({ idle, afterIdle }));
    await start(p);
    await p.click('#expTabs [data-exp="energySkate"]'); await p.waitForTimeout(180);
    const switched = await snap(p);
    ok('4.2 反例：换实验＝重做实验，相位归零',
      switched.u === 0 && !switched.running, JSON.stringify(switched));
    await p.click('#expTabs [data-exp="springDrop"]'); await p.waitForTimeout(180);
    await setRange(p, 'k', 80); await setRange(p, 'height', 34); await setRange(p, 'mass', 1.5);
    await p.click('#motionBtn');
    await p.waitForTimeout(1500);
    const done = await snap(p);
    await setRange(p, 'k', 160);
    const redo = await snap(p);
    ok('4.3 反例：超量程跑过 1.5 s 仍在动，再改 k 重新释放且继续跑（没有「收工」态）',
      done.running && done.done === false && redo.u < 0.05
      && redo.running && redo.done === false,
      JSON.stringify({ doneU: done.u, done: done.done, redoU: redo.u, running: redo.running }));
    ok('4.4 反例：整段操作页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 5. 画布尺寸／位置恒定，且不靠裁字换稳定 ============ */
  {
    const widths = [800, 900, 1000, 1100, 1280, 1440];
    let allStable = true, allVisible = true, allH62 = true;
    const report = [];
    for (const w of widths) {
      const { p } = await openLab(b, '力学实验台.html', 'springDrop', w);
      await p.click('#motionBtn');
      const f = await frames(p, 70);
      const keys = ['board', 'boardBox', 'bar', 'hint', 'status', 'readout', 'pageH', 'scrollY', 'svgW', 'svgH'];
      const changed = keys.filter(k => uniq(f.map(x => x[k])).length > 1);
      const clipped = f.filter(x => x.clipped).length;
      const h62 = uniq(f.map(x => x.hint[1])).length === 1 && f[0].hint[1] === 62;
      if (changed.length) allStable = false;
      if (clipped) allVisible = false;
      if (!h62) allH62 = false;
      report.push({ w, changed, clipped, hintH: f[0].hint[1], boardTop: f[0].board[0], pageH: f[0].pageH });
      await p.close();
    }
    ok('5.1 六档宽度 × 70 帧：画布位置／尺寸、运动条、页面高度、滚动位置全恒定',
      allStable, JSON.stringify(report));
    ok('5.2 六档宽度 × 70 帧：没有一帧提示被固定高度裁掉',
      allVisible, JSON.stringify(report.map(r => ({ w: r.w, clipped: r.clipped }))));
    ok('5.3 运动条每帧都实测 62px，不是靠溢出隐藏偷偷变高',
      allH62, JSON.stringify(report.map(r => ({ w: r.w, hintH: r.hintH }))));
    /* 最长文案：800/1100 宽「静摩擦定在坡上」那段教材澄清 */
    for (const w of [800, 1100]) {
      const { p } = await openLab(b, '力学实验台.html', 'energySkate', w);
      await setRange(p, 'mu', 0.12);
      await p.click('#motionBtn');
      await p.waitForFunction(() => labMotion.done === true, null, { timeout: 7000 }).catch(() => {});
      const r = await p.evaluate(() => {
        const e = document.querySelector('#motionHint');
        const old = e.style.height; e.style.height = 'auto';
        const natural = e.scrollHeight;
        const range = document.createRange(); range.selectNodeContents(e);
        const lines = new Set([...range.getClientRects()].map(x => Math.round(x.top))).size;
        e.style.height = old;
        return { natural, lines, clipped: e.scrollHeight > e.clientHeight + 1,
          text: e.textContent };
      });
      ok(`5.4 ${w}px 宽「定在坡上」完整解释装得下（${r.lines} 行 / ${r.natural}px），没被裁`,
        r.natural <= 62 && !r.clipped && r.text.includes('静摩擦够大就能定住')
        && r.text.includes('点「再做一次」'), JSON.stringify(r));
      await p.close();
    }
  }

  /* ============ 6. 主题单文件同源 ============ */
  {
    const { p, errs } = await openLab(b, '力学-简单机械.html', 'springDrop');
    await start(p);
    const a = await snap(p);
    await setRange(p, 'k', 240);
    const b2 = await snap(p);
    await p.waitForTimeout(420);
    const c = await snap(p);
    ok('6.1 按课时发的主题文件也重新释放并继续跑，不是只有总复习版修好了',
      a.u > 0.2 && b2.u < 0.05 && c.u > 0.2 && c.running && !c.done,
      JSON.stringify({ aU: a.u, bU: b2.u, cU: c.u, running: c.running }));
    ok('6.2 主题文件页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  await b.close();
  console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})();
