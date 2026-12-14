/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 杠杆倾角 + 滑轮器材摆位 专项（三格验证）
 * 用户截图反馈：「杠杆的倾斜角度应该跟力矩相关」「新增一个滑轮绳子乱七八糟的」。
 * 两处修复都在生成侧（物理内核 + 画法），本文件是判据侧，不改产物。
 * ① 旧题前后对照：默认平衡 0°；改 3 组力矩看角度是否连续变化；标准滑轮摆位仍出绳。
 * ② 新题迁移：3 种错位路径（拖歪 / 多一件定滑轮 / 混入单件示意）都不画绳，
 *    一键摆正后能恢复；三种装置、切绕法、整架拖动都不误报警。
 * ③ 反例：缺件不画绳且不误报「没摆正」、正常装置反复改参数仍合法、手机端无错。
 * 每格至少 3 次观测，避免单样本波动伪造结论。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
};
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
const MACHINE = process.env.MECH_FILE || '力学-简单机械.html';

(async () => {
  const browser = await chromium.launch();
  const errs = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 1150 } });
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(url(MACHINE)); await page.waitForTimeout(300);

  /* ================= ① 旧题：杠杆倾角随力矩差连续变化 ================= */
  await I124(page,'lab'); await page.waitForTimeout(120);
  await page.click('[data-exp="lever"]'); await page.waitForTimeout(160);
  const leverState = () => page.evaluate(() => {
    const g = document.querySelector('#board .comp[data-type="lever"]');
    const rot = g.querySelector('g[transform]');
    const m = /rotate\(([-\d.]+)/.exec(rot ? rot.getAttribute('transform') : '');
    return {
      tilt: m ? Number(m[1]) : null,
      texts: [...g.querySelectorAll('text')].map(t => t.textContent).join('|')
    };
  });
  const setRange = async (key, v) => {
    await page.evaluate(([k, val]) => {
      const n = document.querySelector('#controls input[data-key="' + k + '"]');
      n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
    }, [key, v]);
    await page.waitForTimeout(140);
  };

  const L0 = await leverState();
  ok('默认 2×0.4 = 4×0.2：力矩相等，杆水平且写明「杠杆水平」',
    L0.tilt === 0 && L0.texts.includes('杠杆水平'), JSON.stringify(L0));
  ok('默认力矩说明写出 0.8 N·m，不是一句空话', L0.texts.includes('0.8 N·m'));

  await setRange('F1', 4);                    // t1=1.6, t2=0.8 → -7°
  const L1 = await leverState();
  await setRange('F1', 8);                    // t1=3.2, t2=0.8 → -10.5°
  const L2 = await leverState();
  ok('动力 2→4→8 N，倾角连续变大（不是固定 ±6°）',
    L1.tilt < 0 && L2.tilt < L1.tilt && Math.abs(L2.tilt - (-10.5)) < 0.1,
    JSON.stringify([L0.tilt, L1.tilt, L2.tilt]));
  ok('杆上写出「左边力矩大」和具体下沉角度',
    L1.texts.includes('左边力矩大 0.8 N·m') && L1.texts.includes('左端下沉 7°'), L1.texts);

  await setRange('F1', 2); await setRange('F2', 8);   // t1=0.8, t2=1.6 → +7°
  const L3 = await leverState();
  ok('换成阻力大：倾角翻向 +7°，文字改成「右端下沉」',
    L3.tilt > 0 && Math.abs(L3.tilt - 7) < 0.1 && L3.texts.includes('右端下沉'), JSON.stringify(L3));
  await setRange('F2', 4);
  const L4 = await leverState();
  ok('调回平衡：倾角回到 0°，不残留上一次的歪斜', L4.tilt === 0, String(L4.tilt));

  /* ================= ② 新题：滑轮摆歪 / 多一件，都不画假绳 ================= */
  await I124(page,'build'); await page.waitForTimeout(140);
  await page.evaluate(() => { document.querySelector('#rigDetails').open = true; });
  const loadBuild = async cs => {
    await page.evaluate(list => {
      window.__buildPresets.__rig = list;
      const b = document.querySelector('[data-preset="pulley"]');
      b.dataset.preset = '__rig'; b.click(); b.dataset.preset = 'pulley';
    }, cs);
    await page.waitForTimeout(200);
  };
  const rigState = () => page.evaluate(() => ({
    rope: document.querySelectorAll('#buildBoard .link[data-link="pulleyRig"]').length,
    issue: document.querySelectorAll('#buildBoard .link[data-link="pulleyRigIssue"]').length,
    redPaths: document.querySelectorAll('#buildBoard .link[data-link="pulleyRig"] path[stroke="#dc2626"]').length,
    comps: build.comps.length,
    types: build.comps.map(c => c.type),
    status: document.querySelector('#rigStatus').textContent,
    summary: document.querySelector('#rigSummary').textContent,
    statusbar: document.querySelector('#buildStatus').textContent,
    readout: document.querySelector('#buildReadout').textContent
  }));

  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(200);
  const std = await rigState();
  ok('对照：标准教材摆位照样画出完整绳子，不误报「没摆正」',
    std.rope === 1 && std.issue === 0 && std.redPaths === 1 && std.status.includes('已绕好'),
    JSON.stringify(std));

  // 用户截图式错位：动滑轮被拖到定滑轮右下方、钩码被拖到左下角
  const messy = [
    { type: 'stand', x: 360, y: 90 }, { type: 'fixedPulley', x: 470, y: 160 },
    { type: 'movingPulley', x: 610, y: 190, n: 2, movingWeight: 1 },
    { type: 'weight', x: 420, y: 430, mass: 1, h: 0.1 },
    { type: 'springScale', x: 470, y: 400, range: 10, division: 0.5, reading: 5.5 }];
  await loadBuild(messy);
  const M1 = await rigState();
  ok('错位路径①：动滑轮拖歪后不再画斜绳，界面明说「没绕好」',
    M1.rope === 0 && M1.issue === 1 && M1.redPaths === 0 && M1.status.includes('没绕好'),
    JSON.stringify(M1));
  ok('错位路径①：说清是「两轮之间的红绳会斜着穿过去」，不是笼统报错',
    M1.status.includes('红绳会斜着穿过去') && M1.status.includes('钩码没挂在'), M1.status);
  ok('错位路径①：折叠标题也改成「器材没摆正」，不再写「已绕好」',
    M1.summary.includes('器材没摆正'), M1.summary);
  ok('错位路径①：读数区不再谎报「真实绕线」',
    !M1.readout.includes('真实绕线') && M1.readout.includes('暂不绕绳'), M1.readout.slice(0, 160));
  ok('错位路径①：底部状态栏不再把问题清单算成「已连好 1 处」',
    M1.statusbar.includes('绳子暂不画') && !M1.statusbar.includes('已连好'), M1.statusbar);

  await page.click('#rigStraighten'); await page.waitForTimeout(220);
  const S1 = await rigState();
  ok('一键摆正后绳子重新绕好，5 件器材回到教材位置',
    S1.rope === 1 && S1.issue === 0 && S1.comps === 5 && S1.status.includes('已绕好'),
    JSON.stringify(S1));

  // 多摆一件定滑轮（用户说的「新增一个滑轮」）
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(180);
  await loadBuild(messy.slice(0, 5).concat([
    { type: 'fixedPulley', x: 600, y: 150 },
    { type: 'fixedPulley', x: 620, y: 150 }]));
  const M2 = await rigState();
  ok('错位路径②：多摆两个定滑轮 → 不画绳，提示「要成对」而不是要收走',
    M2.rope === 0 && M2.issue === 1 && M2.status.includes('一个动滑轮配一个定滑轮')
      && !M2.status.includes('多摆了'), M2.status);
  await page.click('#rigStraighten'); await page.waitForTimeout(220);
  const S2 = await rigState();
  ok('一键摆正保留全部滑轮并补成 3 对，绳子绕成 n=6 而不是删件',
    S2.rope === 1 && S2.comps === 9
      && S2.types.filter(t => t === 'fixedPulley').length === 3
      && S2.types.filter(t => t === 'movingPulley').length === 3
      && S2.status.includes('n=6'), JSON.stringify(S2));

  // 混入「滑轮（单件示意）」：它会另画一套绳叠上来
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(180);
  await loadBuild([
    { type: 'stand', x: 360, y: 90 }, { type: 'fixedPulley', x: 514, y: 160 },
    { type: 'movingPulley', x: 470, y: 360, n: 2, movingWeight: 1 },
    { type: 'weight', x: 470, y: 452, mass: 1, h: 0.1 },
    { type: 'springScale', x: 536, y: 353, range: 10, division: 0.5, reading: 5.5 },
    { type: 'pulley', x: 634, y: 192, n: 2 }]);
  const M3 = await rigState();
  ok('错位路径③：混入单件示意滑轮 → 不叠第二套绳，提示会叠在一起',
    M3.rope === 0 && M3.issue === 1 && M3.status.includes('单件示意'), M3.status);
  await page.click('#rigStraighten'); await page.waitForTimeout(220);
  const S3 = await rigState();
  ok('一键摆正收走单件示意，装置恢复 5 件真器材',
    S3.rope === 1 && S3.comps === 5 && !S3.types.includes('pulley'), JSON.stringify(S3));

  /* 正常操作不能误报警：三种装置、切绕法、整架拖动各测一次 */
  for (const key of ['pulleyFixed', 'pulleyMoving', 'pulley']) {
    await page.click('[data-preset="' + key + '"]'); await page.waitForTimeout(190);
    const r = await rigState();
    ok('正常装置 ' + key + ' 不误报「没摆正」', r.rope === 1 && r.issue === 0 && r.status.includes('已绕好'),
      JSON.stringify({ rope: r.rope, issue: r.issue, status: r.status.slice(0, 60) }));
  }
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(180);
  await page.click('[data-wind="3"]'); await page.waitForTimeout(200);
  const N3 = await rigState();
  ok('切成奇动 n=3 后摆位仍合法，绳子和读数都在',
    N3.rope === 1 && N3.issue === 0 && N3.status.includes('n=3'), N3.status);
  await page.click('[data-wind="2"]'); await page.waitForTimeout(180);
  const hit = await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="stand"] .comp-hit');
    const r = document.querySelector('#buildBoard').getBoundingClientRect();
    return {
      x: r.x + (+g.getAttribute('x') + (+g.getAttribute('width')) / 2) / 960 * r.width,
      y: r.y + (+g.getAttribute('y') + (+g.getAttribute('height')) / 2) / 600 * r.height,
      dx: 60 / 960 * r.width
    };
  });
  await page.mouse.move(hit.x, hit.y); await page.mouse.down();
  await page.mouse.move(hit.x + hit.dx, hit.y, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(220);
  const DR = await rigState();
  ok('整架拖动后仍判合法（校验只看相对摆位）',
    DR.rope === 1 && DR.issue === 0 && DR.comps === 5, JSON.stringify(DR));

  /* ================= ③ 反例：缺件、正常反复改参数、手机端 ================= */
  await loadBuild([
    { type: 'stand', x: 360, y: 90 },
    { type: 'movingPulley', x: 470, y: 360, n: 2, movingWeight: 1 }]);
  const MISS = await rigState();
  ok('缺钩码时不画绳，也不误报「没摆正」，只提示补件',
    MISS.rope === 0 && MISS.issue === 0 && MISS.status.includes('还差'), MISS.status);

  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(180);
  for (const v of [12, 20, 8]) {
    await page.evaluate(val => {
      const w = build.comps.find(c => c.type === 'weight');
      if (w) { w.mass = val / 10; recalcBuild(); }
    }, v);
    await page.waitForTimeout(120);
    const r = await rigState();
    ok('正常装置改物重 ' + v + ' N 后仍合法', r.rope === 1 && r.issue === 0, r.status.slice(0, 80));
  }

  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobErrs = [];
  mob.on('pageerror', e => mobErrs.push(String(e)));
  await mob.goto(url(MACHINE)); await mob.waitForTimeout(300);
  await I124(mob,'lab'); await mob.click('[data-exp="pulley"]'); await mob.waitForTimeout(220);
  const mobRope = await mob.locator('#board .link[data-link="pulleyRig"]').count();
  const mobIssue = await mob.locator('#board .link[data-link="pulleyRigIssue"]').count();
  ok('手机端实验台页照样出绳、不误报，无脚本错误',
    mobRope === 1 && mobIssue === 0 && mobErrs.length === 0,
    JSON.stringify({ mobRope, mobIssue, mobErrs }));
  ok('全程无脚本错误', errs.length === 0, errs.join(' | '));

  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
