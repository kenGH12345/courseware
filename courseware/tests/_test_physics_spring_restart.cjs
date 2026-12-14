/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「弹簧实验停止后再运行还是会停止」专项 —— 2026-12-03 按新口径重写。
 * 用户原话先是两个：「弹簧实验停止后再运行还是会停止」，随后
 * 「调整系数还是会停下来啊 这么简单问题 不是把状态重置了 用新的参数跑就行了嘛」。
 *
 * 实证（_diag_kstop.cjs，每条路径各跑 3 次）：
 *  ① 旧版改 k→80 时其实已经把状态重置并从头重跑了（u=0.396→0、ball 399→135），
 *     所以「重置状态用新参数跑」不是解法；真正让动画停的是「撞限位就 done=true 冻帧」。
 *  ② 默认参数与调回有效参数的路径本来就不停，学生只在软弹簧那一段看到「停」。
 *  ③ 暂停态改参数旧版会擅自开跑、再点按钮又变成「球卡底部 + 写继续」。
 *
 * 改的是生成侧：改器材参数一律「重置状态 + 用新参数重新释放」；撞到装置最短长度
 * 改成理想弹性挡板原速弹回、不再当动画终点；超量程只判「数据无效、不能比较」。
 * 教材上「数据无效要归因」的要求保留，理想化处理标〔拓展·理想化〕。
 * 旧专项里按「压到底＝收工／四态提示／不改参数重跑多少次都一样」写的断言全部
 * 按新规则重写，没有删掉测试，也没有放宽阈值。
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

const snap = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  const ball = q('[data-spring-ball]');
  return { u: +labMotion.u.toFixed(3), running: labMotion.running, done: labMotion.done,
    exp: labMotion.exp, ballY: ball ? +ball.getAttribute('data-ball-y') : null,
    btn: q('#motionBtn')?.textContent || '', hint: q('#motionHint')?.textContent || '',
    status: q('#status')?.textContent || '' };
});
const setR = (p, k, v) => p.locator(`#controls input[data-key="${k}"]`).evaluate((el, val) => {
  el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true }));
}, v);
const hintBox = p => p.evaluate(() => {
  const e = document.querySelector('#motionHint');
  const old = e.style.height; e.style.height = 'auto';
  const natural = e.scrollHeight; e.style.height = old;
  return { natural, client: e.clientHeight, clipped: e.scrollHeight > e.clientHeight + 1,
    text: e.textContent };
});
const openLab = async (b, file, exp, w = 1280) => {
  const p = await b.newPage({ viewport: { width: w, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab'); await p.waitForTimeout(150);
  await p.click(`#expTabs [data-exp="${exp}"]`); await p.waitForTimeout(180);
  return { p, errs };
};
const resetAll = async p => {
  await p.evaluate(() => resetLabMotion());
  for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
  await p.evaluate(() => resetLabMotion());
};
const badParams = async p => {
  for (const [k, v] of [['k', 80], ['height', 34], ['mass', 1.5]]) await setR(p, k, v);
};

(async () => {
  const b = await chromium.launch();
  /* ============ 1. 结构与打包同步 ============ */
  {
    const s = fs.readFileSync(SRC, 'utf8');
    /* 按钮文案配置化后不再是硬编码的 canResume?'▶ 继续'：语义仍是
     * 「canResume 与 resumed 读同一份 TIMED_MOTION_EXPS，缺省文案仍是 ▶ 继续」，
     * 判据跟着换成等价形态，不把这条断言删掉。 */
    ok('1.1 暂停→继续由同一份 TIMED_MOTION_EXPS 判定，按钮与开跑逻辑读同一条件',
      /const canResume=TIMED_MOTION_EXPS/.test(s) && /const resumed=TIMED_MOTION_EXPS/.test(s)
      && /canResume\?resume:label/.test(s)
      && /resume=cfg\.resume\|\|'▶ 继续'/.test(s), 'canResume / resumed');
    ok('1.2 改器材参数＝重新释放：宿主只在 reason=param 且是弹簧时 redo',
      /const paramRedo=reason==='param'&&state\.exp==='springDrop'/.test(s)
      && /const redo=paramRedo\|\|!!snap\.done/.test(s)
      && /else if\(timed\)resumeTimedMotion\(timed,'param'\)/.test(s)
      && /resumeTimedMotion\(labMotionKeep\.snap,'view'\)/.test(s),
      'paramRedo / view');
    ok('1.3 撞限位不再是动画终点：springDrop 没有 stopWhen，参数级预警仍单独写',
      /const invalid=isSpring&&!!F\.bottomed/.test(s)
      && !/stopWhen:\(p,m,F\)=>F\.y<=-F\.maxComp/.test(s)
      && /按理想弹性挡板/.test(s)
      && /SPRING_LIMIT_RULE/.test(s), 'invalid / no stopWhen');
    const appendLine = s.split('\n').find(l =>
      l.includes('装置最多只能压') && l.includes('r.values.bottomed')) || '';
    ok('1.4 状态栏给出装置量程、数据无效与理想化说明，且不重复印理论压缩',
      /装置最多只能压/.test(appendLine) && /数据无效/.test(appendLine)
      && /SPRING_LIMIT_RULE/.test(appendLine) && !/不改参数再跑多少次/.test(appendLine)
      && !/xMax|理论需压/.test(appendLine), appendLine.slice(0, 240));
    for (const f of ['力学实验台.html', '力学-简单机械.html']) {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      ok(`1.5 ${f} 已同步且零外链`,
        h.includes('canResume?resume:label') && h.includes("resume=cfg.resume||'▶ 继续'")
        && h.includes('paramRedo')
        && h.includes('装置最多只能压') && h.includes('SPRING_LIMIT_RULE')
        && !h.includes('<script src='), f);
    }
  }

  /* ============ 2. 默认参数：三轮「停止 → 继续」 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    const rows = [];
    for (let i = 0; i < 3; i++) {
      await p.click('#motionBtn'); await p.waitForTimeout(360);
      const run = await snap(p);
      await p.click('#motionBtn'); await p.waitForTimeout(90);
      const pause = await snap(p);
      await p.click('#motionBtn'); await p.waitForTimeout(360);
      const resume = await snap(p);
      rows.push({ i: i + 1, run: run.u, pause: pause.u, resume: resume.u,
        running: resume.running, btn: pause.btn, hint: pause.hint });
      ok(`2.${i + 1} 第 ${i + 1} 轮：停止时按钮写「继续」，点完时间不回退、动画继续跑`,
        pause.u > 0.2 && pause.btn.includes('继续') && !pause.running
        && resume.u > pause.u + 0.2 && resume.running,
        JSON.stringify(rows[i]));
      await p.click('#motionBtn'); await p.waitForTimeout(80);
    }
    ok('2.4 三轮观测里没有一次把 u 清零，也没有一次变回「开始实验」',
      rows.every(r => r.resume > r.pause && r.running)
      && rows.every(r => r.btn.includes('继续')), JSON.stringify(rows));
    /* 旧判据把教学引导「想从头重放，点重置实验」也当成旧说法，一并禁掉了。
     * 真正要禁的是「点继续＝从头重放」这种自相矛盾的写法，不是禁止教学生
     * 用哪个按钮从头重放。 */
    ok('2.5 暂停提示把「继续」说成从这一帧接着看，不再把「继续」说成从头重放',
      rows.every(r => r.hint.includes('点「继续」从这一帧接着看')
        && !/点「继续」[^；。]{0,12}从头重放/.test(r.hint)), rows[0].hint);
    /* 同一个 JS 任务里点继续：不归零，画面不该闪回释放点 */
    const jump = await p.evaluate(() => {
      const y0 = +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y');
      const u0 = labMotion.u;
      document.querySelector('#motionBtn').click();
      return { y0, y1: +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y'),
        u0, u1: labMotion.u, running: labMotion.running };
    });
    ok('2.6 点「继续」那一瞬间球位置与相位都没跳（同一个 JS 任务里量）',
      jump.running && Math.abs(jump.u1 - jump.u0) < 0.001 && Math.abs(jump.y1 - jump.y0) < 1,
      JSON.stringify(jump));
    if (jump.running) await p.click('#motionBtn');
    ok('2.7 默认参数专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 3. 反例：哪些操作才该归零 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(260);
    const fresh = await snap(p);
    ok('3.1 首屏 u=0 点开始仍从释放点跑起',
      fresh.u > 0.1 && fresh.u < 0.6 && fresh.running, JSON.stringify(fresh));
    await p.click('#motionBtn'); await p.waitForTimeout(80);
    await p.click('#expTabs [data-exp="energySkate"]'); await p.waitForTimeout(150);
    await p.click('#expTabs [data-exp="springDrop"]'); await p.waitForTimeout(150);
    await p.click('#motionBtn'); await p.waitForTimeout(260);
    const switched = await snap(p);
    ok('3.2 换实验＝重做实验，回来点开始仍归零',
      switched.u < 0.6 && switched.running, JSON.stringify(switched));
    await p.click('#motionBtn'); await p.waitForTimeout(80);
    await badParams(p);
    await p.evaluate(() => resetLabMotion());
    await p.click('#motionBtn');
    await p.waitForTimeout(1200);
    const done = await snap(p);
    ok('3.3 超量程跑过 1.2 s（已撞过限位）仍在动：没有「再做一次」的收工态',
      done.running && !done.done && !done.btn.includes('再做一次'),
      JSON.stringify({ u: done.u, done: done.done, btn: done.btn }));
    await p.click('#btnReset'); await p.waitForTimeout(120);
    const reset = await snap(p);
    ok('3.4 点「重置实验」回到起点且不自动开跑',
      reset.u === 0 && !reset.running && !reset.done, JSON.stringify(reset));
    /* 旧题：状态型实验（浮力）暂停后点开始仍按旧约定归零 */
    await p.click('#expTabs [data-exp="buoyancy"]'); await p.waitForTimeout(160);
    await p.click('#motionBtn'); await p.waitForTimeout(300);
    await p.click('#motionBtn'); await p.waitForTimeout(80);
    const fPause = await snap(p);
    await p.click('#motionBtn'); await p.waitForTimeout(120);
    const fResume = await snap(p);
    ok('3.5 旧题不退化：浮力这类状态型实验暂停后点开始仍从头走',
      fPause.u > 0 && fResume.u < fPause.u + 0.15 && fResume.running,
      JSON.stringify({ pause: fPause.u, resume: fResume.u }));
    ok('3.6 反例专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 4. 超量程：动画不再停，提示只判数据无效 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop');
    await resetAll(p);
    /* 用户场景「停止 → 改参数 → 再运行」：先真的跑起来再暂停。 */
    await p.click('#motionBtn'); await p.waitForTimeout(300);
    await p.click('#motionBtn'); await p.waitForTimeout(90);
    await badParams(p);
    const auto = await snap(p);
    ok('4.1 暂停态改到超量程：重置到释放点、不擅自开跑、按钮写「开始实验」',
      auto.u === 0 && !auto.running && auto.ballY < 160
      && auto.btn.includes('开始实验') && !auto.btn.includes('继续'),
      JSON.stringify(auto));
    await p.click('#motionBtn'); await p.waitForTimeout(200);
    const running = await snap(p);
    ok('4.2 运行中提示写明弹性挡板、动画不会停与该改哪个参数',
      running.running && running.hint.includes('按理想弹性挡板')
      && running.hint.includes('动画不会停') && running.hint.includes('调大 k')
      && !running.hint.includes('会撞限位停下'), running.hint);
    await p.waitForTimeout(1500);
    const later = await snap(p);
    ok('4.3 跑过 1.7 s 仍在动：不再出现「停下提示／不改参数重跑多少次都一样」',
      later.running && !later.done && !later.hint.includes('不改参数再跑多少次')
      && later.hint.includes('不能拿来守恒比较'),
      JSON.stringify({ u: later.u, done: later.done, hint: later.hint.slice(0, 100) }));
    ok('4.4 状态栏给出 23 cm、数据无效与理想化说明，且理论压缩只印一次',
      later.status.includes('装置最多只能压 23 cm') && later.status.includes('数据无效')
      && later.status.includes('〔拓展·理想化〕') && later.status.includes('0.5908 m')
      && (later.status.match(/0\.5908/g) || []).length === 1, later.status.slice(-200));
    /* 不改参数连做 3 次「停止→继续」：每次都接着动，不是每次都停在 0.35 s */
    const repeats = [];
    for (let i = 0; i < 3; i++) {
      await p.click('#motionBtn'); await p.waitForTimeout(80);
      const off = await snap(p);
      await p.click('#motionBtn'); await p.waitForTimeout(260);
      const on = await snap(p);
      repeats.push({ offU: off.u, onU: on.u, running: on.running, done: on.done });
    }
    ok('4.5 不改参数连做 3 次停止→继续：每次都接着动，没有一次被判收工',
      repeats.length === 3 && repeats.every(r => r.onU > r.offU && r.running && !r.done),
      JSON.stringify(repeats));
    await p.evaluate(() => resetLabMotion());
    await badParams(p);
    await p.click('#motionBtn'); await p.waitForTimeout(90);
    await p.click('#motionBtn'); await p.waitForTimeout(80);
    const paused = await snap(p);
    ok('4.6 超量程下手动暂停：提示写明压到底后弹回，不再写「继续也会停下」',
      !paused.running && paused.hint.includes('压到底后弹回')
      && !paused.hint.includes('继续也会在撞限位时停下'), paused.hint);
    /* 改回有效参数：重新释放、状态栏红字消失、动画继续 */
    for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
    const fixed = await snap(p);
    /* 手动暂停态改参数按新规则不擅自开跑，要点「开始实验」才用新参数重新释放。 */
    await p.click('#motionBtn');
    await p.waitForTimeout(260);
    const fixedLater = await snap(p);
    ok('4.7 改回有效参数后点开始：状态栏量程红字消失、提示回到「不会自己停」、动画重新跑',
      !fixed.status.includes('装置最多只能压') && fixed.u === 0 && !fixed.running
      && fixedLater.hint.includes('不会自己停')
      && fixedLater.u > 0.1 && fixedLater.running,
      JSON.stringify({ fixed: fixed.u, later: fixedLater.u, hint: fixedLater.hint.slice(0, 60) }));
    ok('4.8 超量程专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 5. 新文案不许被 62px 固定高度裁掉 ============ */
  {
    let allVisible = true; const report = [];
    for (const w of [800, 1100, 1280, 1440]) {
      const { p } = await openLab(b, '力学实验台.html', 'springDrop', w);
      await resetAll(p);
      const idle = await hintBox(p);
      await p.click('#motionBtn'); await p.waitForTimeout(300);
      const run = await hintBox(p);
      await p.click('#motionBtn'); await p.waitForTimeout(90);
      const pause = await hintBox(p);
      await p.evaluate(() => resetLabMotion());
      /* 超量程两态必须真跑起来、真撞限位。旧脚本改完参数没点「开始实验」，
       * 「超量程运行」「超量程停下」量的其实都是同一句首屏静止提示，
       * 四态里两态是假通过。 */
      await badParams(p);
      await p.click('#motionBtn'); await p.waitForTimeout(120);
      const badRun = await hintBox(p);
      await p.click('#motionBtn'); await p.waitForTimeout(90);
      const badPause = await hintBox(p);
      for (const [tag, m] of [['静止', idle], ['运行', run], ['暂停', pause],
        ['超量程运行', badRun], ['超量程暂停', badPause]]) {
        if (m.clipped || m.natural > m.client || m.client !== 62) allVisible = false;
        report.push({ w, tag, natural: m.natural, client: m.client, clipped: m.clipped,
          sig: m.text.slice(0, 12) + '|' + m.text.length });
      }
      await p.close();
    }
    ok('5.1 四档宽度 × 五种状态：运动条恒 62px，提示一句都没被裁',
      allVisible, JSON.stringify(report));
    const sigs = report.filter(r => r.w === 800).map(r => r.sig);
    ok('5.2 五种状态量到的不是同一句文案（防「没点开始」的假通过）',
      sigs.length === 5 && new Set(sigs).size >= 4, JSON.stringify(report.filter(r => r.w === 800)));
  }

  /* ============ 5.3 最坏帧：新文案逐帧也不许撑高运动条、不许推画布 ============ */
  {
    const { p, errs } = await openLab(b, '力学实验台.html', 'springDrop', 800);
    await resetAll(p);
    await badParams(p);
    await p.click('#motionBtn');
    const frames = [];
    for (let i = 0; i < 8; i++) {
      await p.waitForTimeout(45);
      frames.push(await p.evaluate(() => {
        const q = s => document.querySelector(s);
        const h = q('#motionHint'), old = h.style.height;
        h.style.height = 'auto'; const natural = h.scrollHeight; h.style.height = old;
        const board = q('#board').getBoundingClientRect();
        return { natural, client: h.clientHeight, clipped: h.scrollHeight > h.clientHeight + 1,
          top: Math.round(board.top), height: Math.round(board.height),
          pageH: document.documentElement.scrollHeight, sig: h.textContent.slice(0, 10),
          text: h.textContent, running: labMotion.running };
      }));
    }
    const bad = frames.filter(f => f.client !== 62 || f.clipped || f.natural > 62);
    ok('5.3 800px 最窄窗口逐帧 8 帧：新文案最长那一帧也没撑破 62px 运动条',
      bad.length === 0, JSON.stringify({ bad, maxNatural: Math.max(...frames.map(f => f.natural)) }));
    ok('5.4 同一组帧里画布位置／高度／页面总高恒定（上一轮「整页跟着抖」不复发）',
      new Set(frames.map(f => f.top)).size === 1 && new Set(frames.map(f => f.height)).size === 1
      && new Set(frames.map(f => f.pageH)).size === 1,
      JSON.stringify(frames.map(f => [f.top, f.height, f.pageH])));
    ok('5.5 逐帧确实在跑且读数逐帧变化，不是只量了静止态',
      frames.every(f => f.running) && new Set(frames.map(f => f.text)).size >= 2,
      JSON.stringify(frames.map(f => f.sig)));
    ok('5.6 最坏帧专项页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ============ 6. 主题单文件同源 ============ */
  {
    const { p, errs } = await openLab(b, '力学-简单机械.html', 'springDrop');
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(300);
    await p.click('#motionBtn'); await p.waitForTimeout(90);
    const s = await snap(p);
    ok('6.1 按课时发的主题文件也有「继续」，不是只有总复习版修好了',
      s.u > 0.2 && s.btn.includes('继续') && s.hint.includes('接着看'), JSON.stringify(s));
    ok('6.2 主题文件页面错误 0', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  await b.close();
  console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})();
