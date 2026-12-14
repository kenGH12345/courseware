/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「调整系数还是会停下来」专项 —— ken哥 2026-12-03 反馈。
 *
 * 用户判断：「这么简单问题 不是把状态重置了 用新的参数跑就行了嘛」。
 * 实证（_diag_kstop.cjs，每条路径 3 次）：旧版其实已经把状态重置并从头重跑了
 * （u=0.396→0、球 399→135），所以「重置」不是解法；真正让动画停的是
 * 「球撞到装置最短长度就把 v 清零、调度层 done=true 冻帧」。
 *
 * 本轮改的是生成侧：
 *  ① 改 k/m/h 一律「重置状态 + 用新参数重新释放」，并在运动条写明这件事；
 *  ② 撞限位按理想弹性挡板原速弹回（能量守恒），不再当动画终点；
 *  ③ 超量程只判「数据无效、不能拿来守恒比较」，并标〔拓展·理想化〕。
 * 三格验证：① 内核三档参数弹回与能量守恒；② 宿主五条真实路径每格 ≥3 次；
 * ③ 反例＝学生可见面不许再出现旧「停下」话术、能量条不许画假 Lost、0 页面错误。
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
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 500)); }
};

/* ============ 1. 内核：撞限位弹回、能量守恒、不再有终点 ============ */
{
  const cases = [
    { k: 80, height: 25, mass: 1 },
    { k: 80, height: 34, mass: 1.5 },
    { k: 120, height: 30, mass: 1.2 }
  ];
  for (let i = 0; i < cases.length; i++) {
    const p = cases[i];
    let st = E.springInit(p), hits = 0, maxErr = 0, backUp = false, minY = 1, maxY = -1;
    for (let n = 0; n < 3600; n++) {
      st = E.springStep(p, st, 1 / 600);
      if (st.atLimit) hits++;
      if (hits > 0 && st.y > -0.20) backUp = true;
      minY = Math.min(minY, st.y); maxY = Math.max(maxY, st.y);
      const F = E.springFrameFromState(p, st);
      maxErr = Math.max(maxErr, Math.abs(F.E - F.ETotal));
    }
    ok(`1.${i + 1} 超量程参数 ${JSON.stringify(p)}：6 s 内多次撞限位、弹回、能量守恒且不冻帧`,
      hits >= 5 && backUp && maxErr < 0.01 && minY >= -0.23 - 1e-9
      && maxY > 0.2 && E.springKeyPoints(p).bottomed === true,
      JSON.stringify({ hits, backUp, maxErr, minY, maxY }));
  }
  ok('1.4 弹性挡板规则只有一处来源，写明理想化与真实器材损耗',
    typeof E.SPRING_LIMIT_RULE === 'string'
    && E.SPRING_LIMIT_RULE.includes('〔拓展·理想化〕')
    && E.SPRING_LIMIT_RULE.includes('真实器材会损失能量')
    && E.SPRING_LIMIT_RULE.includes('不能拿来守恒比较'), E.SPRING_LIMIT_RULE);
  const good = { k: 200, height: 25, mass: 1 };
  let g = E.springInit(good), gh = 0;
  for (let n = 0; n < 1800; n++) { g = E.springStep(good, g, 1 / 600); if (g.atLimit) gh++; }
  ok('1.5 有效参数不会碰到限位：弹性挡板不干扰正常实验',
    gh === 0 && E.springKeyPoints(good).bottomed === false, JSON.stringify({ gh }));
}

const setR = (p, k, v) => p.locator(`#controls input[data-key="${k}"]`).evaluate((el, val) => {
  el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true }));
}, v);
const read = p => p.evaluate(() => {
  const ball = document.querySelector('[data-spring-ball]');
  return {
    u: +labMotion.u.toFixed(3), running: labMotion.running, done: labMotion.done,
    y: labMotion.st && typeof labMotion.st.y === 'number' ? +labMotion.st.y.toFixed(5) : null,
    v: labMotion.st && typeof labMotion.st.v === 'number' ? +labMotion.st.v.toFixed(4) : null,
    ballY: ball ? +ball.getAttribute('data-ball-y') : null,
    btn: document.querySelector('#motionBtn').textContent,
    hint: document.querySelector('#motionHint').textContent,
    status: document.querySelector('#status').textContent
  };
});
const resetAll = async p => {
  await p.evaluate(() => resetLabMotion());
  for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
  await p.evaluate(() => resetLabMotion());
};
/* 同一个 JS 任务里读前 → 改 → 读后，隔一次 evaluate 会插入 rAF 帧。 */
const changeInOneTask = (p, k, v) => p.evaluate(([k, v]) => {
  const el = document.querySelector('#controls [data-key="' + k + '"]');
  const ball = () => { const e = document.querySelector('[data-spring-ball]'); return e ? +e.getAttribute('data-ball-y') : null; };
  const take = () => ({ u: labMotion.u, y: labMotion.st ? labMotion.st.y : null,
    v: labMotion.st ? labMotion.st.v : null, ballY: ball(), running: labMotion.running });
  const before = take();
  el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true }));
  return { before, after: take() };
}, [k, v]);
const watch = async (p, ms, step = 120) => {
  const out = [];
  for (let t = 0; t <= ms; t += step) { out.push(await read(p)); await p.waitForTimeout(step); }
  return out;
};
const alive = rows => rows.every(r => r.running && !r.done && !r.btn.includes('再做一次'))
  && new Set(rows.map(r => r.ballY)).size >= 3;
const openLab = async (b, file, w = 1280) => {
  const p = await b.newPage({ viewport: { width: w, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab'); await p.waitForTimeout(150);
  await p.click('#expTabs [data-exp="springDrop"]'); await p.waitForTimeout(180);
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();
  /* ============ 2. 五条真实路径，每格 ≥3 次 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html');
    const paths = [
      { tag: 'A 量程内 200→260', setup: null, change: ['k', 260], hM: 25 },
      { tag: 'B 改软弹簧 k→80', setup: null, change: ['k', 80], hM: 25 },
      { tag: 'C 超量程跑 2s 再改回 200', setup: 'bad', change: ['k', 200], hM: 25 },
      { tag: 'D 暂停态改 k→80', setup: 'pause', change: ['k', 80], hM: 25 },
      { tag: 'E 连续拖 200→320', setup: 'drag', change: null, hM: 25 }
    ];
    for (const path of paths) {
      const rounds = [];
      for (let n = 0; n < 3; n++) {
        await resetAll(p);
        if (path.setup === 'bad') {
          await setR(p, 'k', 80);
          await p.click('#motionBtn'); await p.waitForTimeout(700);
        } else if (path.setup === 'pause') {
          await p.click('#motionBtn'); await p.waitForTimeout(380);
          await p.click('#motionBtn'); await p.waitForTimeout(80);
        } else if (path.setup === 'drag') {
          await p.click('#motionBtn'); await p.waitForTimeout(380);
          for (const v of [220, 240, 260, 280, 300, 320]) await setR(p, 'k', v);
        } else {
          await p.click('#motionBtn'); await p.waitForTimeout(400);
        }
        let r = null;
        if (path.change) r = await changeInOneTask(p, path.change[0], path.change[1]);
        const now = await read(p);
        /* 暂停态改参数按新规则不擅自开跑：点一下开始，再量「一直在动」。 */
        if (path.setup === 'pause') await p.click('#motionBtn');
        const rows = await watch(p, 1500, 150);
        rounds.push({
          reset: r ? { u: r.after.u, y: r.after.y, v: r.after.v, ball: r.after.ballY,
            beforeU: r.before.u, beforeBall: r.before.ballY } : null,
          now: { u: now.u, running: now.running, btn: now.btn },
          alive: alive(rows), maxU: Math.max(...rows.map(x => x.u)),
          hint: rows[0].hint.slice(0, 60), errs: errs.length
        });
        await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
      }
      ok(`2.${paths.indexOf(path) + 1} ${path.tag}：3 次都重新释放并一直动，没有一次被判收工`,
        rounds.length === 3 && rounds.every(r => r.alive && r.maxU > 1.0 && r.errs === 0),
        JSON.stringify(rounds.map(r => ({ alive: r.alive, maxU: r.maxU, now: r.now }))));
      if (path.change) {
        /* 「球位移 >100px」不是普适判据：C 路径改参数那一刻球本来就在释放点附近
         * （实测 145~152px），硬要求跳一大段会把正确行为判成失败。状态重置的硬证据是
         * u=0、y=释放高度、v=0、球屏幕坐标＝135，且改之前 u>0.2。 */
        ok(`2.${paths.indexOf(path) + 1}a ${path.tag}：改那一瞬间 u 归零、y 与 v 回释放状态（状态真的重置了）`,
          rounds.every(r => r.reset && r.reset.u === 0
            && Math.abs(r.reset.y - path.hM / 100) < 1e-6
            && Math.abs(r.reset.v) < 1e-6
            && Math.abs(r.reset.ball - 135) < 1
            && Math.abs(r.reset.beforeU) > 0.2),
          JSON.stringify(rounds.map(r => r.reset)));
      }
    }
    /* 切页回来不算重做实验 */
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(380);
    await p.click('#motionBtn'); await p.waitForTimeout(80);
    const before = await read(p);
    await p.evaluate(() => { switchView('build'); switchView('lab'); });
    await p.waitForTimeout(140);
    const back = await read(p);
    ok('2.6 切页回来保留状态，不按「改参数」重新释放',
      back.y !== null && Math.abs(back.y - before.y) < 1e-9 && !back.running
      && Math.abs(back.ballY - before.ballY) < 0.01,
      JSON.stringify({ before: [before.u, before.y, before.ballY], back: [back.u, back.y, back.ballY] }));
    ok('2.7 五条路径页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 3. 反例：学生可见面不许再出现「停下」话术 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html');
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(300);
    await setR(p, 'k', 80);
    await p.waitForTimeout(700);
    const visible = await p.evaluate(() => {
      const board = document.querySelector('#board').getBoundingClientRect();
      /* 不能按颜色或「压到底」字样抓：器材位置线「最低点（最大压缩）」也是红字，
       * 第二行警告又不含「压到底」。两行警告带稳定的 data-spring-warn，按它抓。 */
      const reds = [...document.querySelectorAll('#board [data-spring-warn]')]
        .map(t => { const r = t.getBoundingClientRect(); return { left: r.left, right: r.right,
          top: r.top, bottom: r.bottom, text: t.textContent }; });
      /* 源码里那行写的是「压缩 x=…」，不是「弹簧压缩 x=」；原来选择器从未命中，
       * footBottom 一直是 null，重叠判据等于没量。 */
      const foot = [...document.querySelectorAll('#board text')]
        .find(t => t.textContent.includes('压缩 x='));
      const fr = foot ? foot.getBoundingClientRect() : null;
      return {
        status: document.querySelector('#status').textContent,
        hint: document.querySelector('#motionHint').textContent,
        board: [...document.querySelectorAll('#board text')].map(t => t.textContent).join(' | '),
        lost: [...document.querySelectorAll('[data-energy-seg]')].map(e => e.getAttribute('data-energy-seg')),
        btn: document.querySelector('#motionBtn').textContent,
        running: labMotion.running, done: labMotion.done,
        boardRect: { left: board.left, right: board.right },
        reds, footBottom: fr ? fr.bottom : null
      };
    });
    const all = visible.status + visible.hint + visible.board;
    ok('3.1 撞过限位后仍在跑，按钮不写「再做一次」',
      visible.running && !visible.done && !visible.btn.includes('再做一次'),
      JSON.stringify({ running: visible.running, done: visible.done, btn: visible.btn }));
    ok('3.2 学生可见面不再出现旧「会撞限位停下／重跑多少次都一样／能量被吸收」话术',
      !/会撞限位停下/.test(all) && !/不改参数再跑多少次/.test(all)
      && !/能量被吸收/.test(all) && !/机械能不再守恒/.test(all),
      all.slice(-300));
    ok('3.3 学生可见面写明理想弹性挡板、真实器材损耗与「不能拿来守恒比较」',
      /按理想弹性挡板/.test(all) && /〔拓展·理想化〕/.test(all)
      && /真实器材会损失能量/.test(all) && /不能拿来守恒比较/.test(all),
      all.slice(-300));
    ok('3.4 能量条只有三段，不画假的灰色 Lost 段',
      visible.lost.length === 3 && !visible.lost.includes('Lost'), visible.lost.join(','));
    ok('3.5 数据无效仍按课标评估要求写明，并给改法',
      /数据无效/.test(visible.status) && /调大 k/.test(all), visible.status.slice(-160));
    /* 放大截图验出：红字补了「理想化／真实器材损耗」后一整句约 110 字会画到
     * 960 宽的画布外，末尾被裁。拆两行并量真实屏幕矩形，别只看字符串存在。 */
    ok('3.6 红字拆成两行，逐行都在画布内且不与「压缩 x=」说明重叠',
      visible.reds.length === 2 && visible.footBottom !== null
      && visible.reds.every(r => r.left >= visible.boardRect.left - 1
        && r.right <= visible.boardRect.right + 1
        && r.top > visible.footBottom)
      && visible.reds[0].bottom < visible.reds[1].top,
      JSON.stringify({ board: visible.boardRect, footBottom: visible.footBottom,
        reds: visible.reds.map(r => ({
        left: Math.round(r.left), right: Math.round(r.right), text: r.text.slice(0, 24) })) }));
    ok('3.7 反例专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 4. 七个交付 HTML 同源、零外链 ============ */
  {
    const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
      '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
    const keys = ['SPRING_LIMIT_RULE', 'paramRedo', "resumeTimedMotion(timed,'param')",
      "resumeTimedMotion(labMotionKeep.snap,'view')", '已按新参数重新释放',
      '按理想弹性挡板', 'data-energy-seg', 'data-spring-warn'];
    const miss = [];
    for (const f of files) {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      for (const k of keys) if (!h.includes(k)) miss.push(f + ' :: ' + k);
      if (h.includes('<script src=')) miss.push(f + ' :: 外链');
      if (/stopWhen:\(p,m,F\)=>F\.y<=-F\.maxComp/.test(h)) miss.push(f + ' :: 仍有撞限位收工');
    }
    ok('4.1 七个交付 HTML 全部内联新规则、零外链、无「撞限位收工」',
      miss.length === 0, JSON.stringify(miss));
  }

  await b.close();
  console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})();
