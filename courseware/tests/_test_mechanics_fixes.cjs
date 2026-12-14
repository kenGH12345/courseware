/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 简单机械四项反馈专项（三格验证）
 * 用户截图反馈：元件库超框 / 杠杆力臂比例反了 / 滑轮组测力计看不到力 /
 * 自己搭滑轮组不知道怎么绕绳子。对应修复都在生成侧，本文件是判据侧。
 * ① 旧题：四个问题各自的前后对照。
 * ② 新题：换绕法、三种装置、一键补件、主题切换、三种预设都能触发。
 * ③ 反例：缺件不出绳、无滑轮主题不显示引导、手机端不报错。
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
const MACHINE = '力学-简单机械.html';
const ALL = '力学实验台.html';

(async () => {
  const browser = await chromium.launch();
  const errs = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 1150 } });
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(url(MACHINE)); await page.waitForTimeout(300);
  /* 判据同步（2026-12-03）：默认首屏已改成「力学实验台」，自由搭建挪到最后一个页签。
   * 下面量的是自由搭建页里的引导／画布／元件库几何，必须显式切过去再量：
   * 隐藏容器里 top=0、gridTemplateColumns 返回未解析的 "repeat(auto-fit,...)" 字符串，
   * 会让「展开详情推画布」「1440px 两列」变成假失败、「引导不超框」变成假通过。
   * 点滑轮预设让引导真的显示，才是这组判据原本要卡的场景。 */
  await I124(page,'build'); await page.waitForTimeout(150);
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(200);

  /* 判据修订（2026-12-02）：原来只准「引导折成一行、guideH<60」。
   * 后来引导常显四行（快捷按钮 / 先猜后揭 / 自动成套清单 / 详情开关），
   * 为的是保留「学生自己数 n」和「课件替我做了什么可核对」两个教学目标，
   * 高度从 ~40px 涨到 127px。旧阈值已不适用，但原有的真实风险
   * 「别把画布顶出首屏、展开详情会顶走画布」必须继续卡死，而且量得更严：
   * 直接检查画布整块（顶＋高）都在视口内、三行不互相压。
   * 同时把示例按钮从竖排 401px 改成横排 68px，画布顶端 725→392。 */
  const layout = await page.evaluate(() => {
    const q = s => document.querySelector(s), r = s => q(s).getBoundingClientRect();
    const rows = [...document.querySelectorAll('.rig-quick,.rig-predict,.rig-note')].map(e => e.getBoundingClientRect());
    const ov = [];
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i], c = rows[j];
      if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1
        && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) ov.push(i + '⟷' + j);
    }
    return {
      guideH: Math.round(r('#rigGuide').height),
      examplesH: Math.round(r('#buildExamples').height),
      boardTop: Math.round(r('#buildBoard').top),
      boardBottom: Math.round(r('#buildBoard').bottom),
      viewportH: innerHeight,
      open: q('#rigDetails').open, overlap: ov
    };
  });
  ok('引导详情默认折叠、常显三行不重叠、画布整块留在首屏里',
    !layout.open && layout.guideH < 150 && layout.overlap.length === 0
    && layout.boardTop < 650 && layout.boardBottom < layout.viewportH,
    JSON.stringify(layout));
  ok('示例按钮不再竖排吃掉 400px，画布上方留出空间',
    layout.examplesH < 100, JSON.stringify({ examplesH: layout.examplesH }));
  const expanded = await page.evaluate(() => {
    const d = document.querySelector('#rigDetails'); d.open = true;
    const top = Math.round(document.querySelector('#buildBoard').getBoundingClientRect().top);
    d.open = false; return top;
  });
  ok('反例：展开详情确实会把画布往下推，所以默认必须保持折叠',
    expanded - layout.boardTop > 120,
    JSON.stringify({ collapsed: layout.boardTop, expanded }));

  /* ================= ① 旧题：元件库超框 ================= */
  for (const w of [390, 425, 768, 900, 1080, 1440]) {
    await page.setViewportSize({ width: w, height: 1000 });
    await page.waitForTimeout(110);
    const r = await page.evaluate(() => {
      const host = document.querySelector('#buildPalette');
      const hr = host.getBoundingClientRect();
      const cells = [...host.querySelectorAll('.pcell')];
      return {
        scroll: host.scrollWidth, client: host.clientWidth,
        cols: getComputedStyle(host).gridTemplateColumns.split(' ').length,
        overflow: cells.filter(c => c.getBoundingClientRect().right > hr.right + 1).length,
        total: cells.length
      };
    });
    ok(`${w}px 宽：元件库不横向溢出（仍 ${r.total} 种器材）`,
      r.scroll <= r.client + 1 && r.overflow === 0, JSON.stringify(r));
    if (w === 1440) ok('1440px 仍保持两列，不是靠堆成一长条躲开超框', r.cols === 2, String(r.cols));
  }
  await page.setViewportSize({ width: 1440, height: 1150 });
  await page.waitForTimeout(120);

  /* ================= ① 旧题：杠杆力臂比例 ================= */
  await I124(page,'lab'); await page.waitForTimeout(120);
  await page.click('[data-exp="lever"]'); await page.waitForTimeout(140);
  /* 判据侧同步：杠杆已按人教版八下 12.1 改成教材装置——支点固定在杆中点，
   * 杆长固定 0.8 m（左右各 8 格 ×5 cm），靠「移动钩码」改变力臂。
   * 旧断言量的是「杆左右半长之比」，在教材装置里恒为 1，已经不适用；
   * 现在量钩码挂点到支点的距离，这才是学生真正读出的力臂。 */
  const lever = () => page.evaluate(() => {
    const g = document.querySelector('#board .comp[data-type="lever"]');
    const rot = g.querySelector('g[data-pivot]');
    const pivot = Number(rot.getAttribute('data-pivot'));
    const beam = [...g.querySelectorAll('rect')].find(r => r.getAttribute('fill') === '#d6b37a');
    const left = Number(beam.getAttribute('x')), L = Number(beam.getAttribute('width'));
    const weights = [...g.querySelectorAll('[data-lever-weight]')].map(e => ({
      side: e.dataset.leverWeight, cx: Number(e.dataset.cx), text: e.textContent.trim()
    }));
    const L1 = weights.find(w => w.side === 'left'), R1 = weights.find(w => w.side === 'right');
    return {
      pivot, beamLeft: left, beamRight: left + L,
      lArm: +(pivot - L1.cx).toFixed(2), rArm: +(R1.cx - pivot).toFixed(2),
      inBeam: L1.cx >= left && R1.cx <= left + L,
      ticks: g.querySelectorAll('.lever-tick').length,
      armLines: g.querySelectorAll('[data-arm-line]').length,
      weights,
      texts: [...g.querySelectorAll('text')].map(t => t.textContent).join('|')
    };
  });
  const lv = await lever();
  ok('默认 l1=0.4 / l2=0.2：左钩码离支点是右钩码的 2 倍（教材装置靠挂点读力臂）',
    Math.abs(lv.lArm / lv.rArm - 2) < 0.02 && lv.inBeam, JSON.stringify(lv));
  ok('杠杆按 5 cm 一格画刻度，支点两侧各 8 格共 17 条格线', lv.ticks === 17, String(lv.ticks));
  ok('两条力臂都写出数值与格数、两侧钩码块都标力与克数、画出 2 条力臂标尺',
    lv.texts.includes('动力臂 l1=0.40 m（8 格）') && lv.texts.includes('阻力臂 l2=0.20 m（4 格）')
    && lv.weights.some(w => w.side === 'left' && w.text.includes('2 N') && w.text.includes('200 g'))
    && lv.weights.some(w => w.side === 'right' && w.text.includes('4 N') && w.text.includes('400 g'))
    && lv.armLines === 2,
    lv.texts + ' / armLines=' + lv.armLines);
  await page.evaluate(() => {
    const n = document.querySelector('#controls input[data-key="l2"]');
    n.value = '0.1'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(140);
  const lv2 = await lever();
  ok('把阻力臂调到 0.1 m（2 格）：左钩码离支点变成 4 倍，且挂点仍在杆上',
    Math.abs(lv2.lArm / lv2.rArm - 4) < 0.02 && lv2.inBeam, JSON.stringify(lv2));

  /* ================= ① 旧题：滑轮组测力计读数 ================= */
  await page.click('[data-exp="pulley"]'); await page.waitForTimeout(150);
  const labScale = await page.evaluate(() => {
    const g = document.querySelector('#board .comp[data-type="springScale"]');
    return {
      texts: [...g.querySelectorAll('text')].map(t => t.textContent),
      status: document.querySelector('#status').textContent
    };
  });
  ok('实验台页滑轮组表盘写出 5.5 N', labScale.texts.some(t => t.includes('5.5 N')), JSON.stringify(labScale.texts));

  await I124(page,'build'); await page.waitForTimeout(140);
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(200);
  const built = await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="springScale"]');
    const needle = g && g.querySelector('polygon');
    return {
      texts: g ? [...g.querySelectorAll('text')].map(t => t.textContent) : [],
      needleY: needle ? Number(needle.getAttribute('points').split(' ')[0].split(',')[1]) : null,
      scaleY: (typeof build !== 'undefined') ? build.comps.find(c => c.type === 'springScale').y : null,
      range: (typeof build !== 'undefined') ? build.comps.find(c => c.type === 'springScale').range : null,
      readout: document.querySelector('#buildReadout').textContent
    };
  });
  ok('自由搭建预设：表盘不再显示 0.0 N，而是 5.5 N',
    built.texts.some(t => t.includes('5.5 N')) && !built.texts.some(t => t.includes('0.0 N')),
    JSON.stringify(built.texts));
  const expectPy = built.scaleY - 75 + 26 + 102 * (5.5 / built.range);
  ok('指针真的指到刻度 5.5 那一格（不是数字对了针还在 3.5）',
    built.needleY !== null && Math.abs(built.needleY - expectPy) < 0.6,
    `needle=${built.needleY} expect=${expectPy}`);
  ok('读数区同样写「示数 5.5 N」，表盘与读数区一致',
    built.readout.includes('示数 5.5 N'), built.readout.slice(0, 160));

  /* ================= ① 旧题：怎么绕绳子的引导 ================= */
  // 展开折叠面板后才点得到「补上 / 绕法」按钮；默认折起是给画布留出空间
  await page.evaluate(() => { document.querySelector('#rigDetails').open = true; });
  await page.waitForTimeout(80);
  const guide = await page.evaluate(() => {
    const h = document.querySelector('#rigGuide');
    return {
      shown: getComputedStyle(h).display !== 'none',
      steps: [...h.querySelectorAll('.rig-step')].map(x => x.dataset.rigStep),
      winds: [...h.querySelectorAll('[data-wind]')].map(x => x.dataset.wind),
      tip: h.querySelector('#rigTip').textContent,
      status: h.querySelector('#rigStatus').textContent
    };
  });
  ok('自由搭建页出现「怎么绕绳子」引导，列出 5 件必需器材',
    guide.shown && guide.steps.length === 5
    && ['stand', 'fixedPulley', 'movingPulley', 'weight', 'springScale'].every(t => guide.steps.includes(t)),
    JSON.stringify(guide));
  ok('能切换偶定 n=2 / 奇动 n=3，并写清「奇动偶定」怎么数绳段',
    guide.winds.join(',') === '2,3' && guide.tip.includes('奇动偶定')
    && guide.tip.includes('跟着动滑轮一起升降'), guide.tip);
  ok('摆齐后状态栏写明绕线方式与拉力，不是留一句空话',
    guide.status.includes('已绕好') && guide.status.includes('5.5 N'), guide.status);

  /* ================= ② 新题：换绕法真的改绳子、改读数、挪表 ================= */
  const rigState = () => page.evaluate(() => {
    const link = document.querySelector('#buildBoard .link[data-link="pulleyRig"]');
    const g = document.querySelector('#buildBoard .comp[data-type="springScale"]');
    return {
      n: link && link.dataset.n,
      rope: link && link.querySelector('path[stroke="#dc2626"]').getAttribute('d'),
      texts: link ? link.textContent : '',
      scaleTexts: g ? [...g.querySelectorAll('text')].map(t => t.textContent) : [],
      scaleX: (typeof build !== 'undefined') ? build.comps.find(c => c.type === 'springScale').x : null,
      scaleY: (typeof build !== 'undefined') ? build.comps.find(c => c.type === 'springScale').y : null,
      readout: document.querySelector('#buildReadout').textContent
    };
  });
  const even = await rigState();
  ok('偶定 n=2：固定端在横梁、自由端向下拉',
    even.n === '2' && even.texts.includes('偶定（横梁）') && even.texts.includes('向下拉'), even.texts);
  await page.click('[data-wind="3"]'); await page.waitForTimeout(200);
  const odd = await rigState();
  ok('点「奇动 n=3」后绳子真换成 3 段，固定端改系动滑轮框、自由端向上拉',
    odd.n === '3' && odd.texts.includes('奇动（动滑轮框）') && odd.texts.includes('向上拉')
    && odd.rope.startsWith('M492 322 L536 322'), JSON.stringify({ n: odd.n, rope: odd.rope }));
  // 表盘按分度值显示一位小数（3.7 N），读数区给课本精确值（3.6667 N）
  ok('n=3 拉力变成 3.6667 N，表盘（3.7 N）和读数区一起变',
    odd.scaleTexts.some(t => t.includes('3.7 N')) && odd.readout.includes('F=3.6667 N'),
    JSON.stringify(odd.scaleTexts) + ' | ' + odd.readout.slice(0, 120));
  ok('n=3 测力计挪到绳端上方接住向上拉的自由端',
    odd.scaleY < even.scaleY - 100, `evenY=${even.scaleY} oddY=${odd.scaleY}`);
  await page.click('[data-wind="2"]'); await page.waitForTimeout(200);
  const back = await rigState();
  ok('切回偶定 n=2：绳子、读数、测力计位置都还原',
    back.n === '2' && back.scaleTexts.some(t => t.includes('5.5 N'))
    && Math.abs(back.scaleY - even.scaleY) < 0.01, JSON.stringify({ n: back.n, y: back.scaleY }));

  /* ================= ② 新题：三种教材装置在实验台页都有真表 ================= */
  await I124(page,'lab'); await page.waitForTimeout(130);
  const setRig = async v => {
    await page.evaluate(val => {
      const s = document.querySelector('#controls select[data-key="rig"]');
      s.value = val; s.dispatchEvent(new Event('change', { bubbles: true }));
    }, v);
    await page.waitForTimeout(150);
  };
  const setN = async v => {
    await page.evaluate(val => {
      const n = document.querySelector('#controls input[data-key="n"]');
      n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
    }, v);
    await page.waitForTimeout(150);
  };
  const labRig = () => page.evaluate(() => {
    const svg = document.querySelector('#board');
    const link = svg.querySelector('.link[data-link="pulleyRig"]');
    const g = svg.querySelector('.comp[data-type="springScale"]');
    return {
      scales: svg.querySelectorAll('.comp[data-type="springScale"]').length,
      texts: g ? [...g.querySelectorAll('text')].map(t => t.textContent).join('|') : '',
      linkText: link ? link.textContent : '',
      status: document.querySelector('#status').textContent,
      n: link && link.dataset.n
    };
  });
  await setRig('fixed');
  const f = await labRig();
  ok('定滑轮装置：摆出 1 只真测力计，表盘写 10.0 N',
    f.scales === 1 && f.texts.includes('10.0 N'), JSON.stringify(f));
  await setRig('moving');
  const m = await labRig();
  ok('动滑轮装置（向上拉）：也摆出真测力计，不再只有一块读数牌',
    m.scales === 1 && m.linkText.includes('向上拉') && m.texts.includes('5.5 N'), JSON.stringify(m));
  await setRig('group'); await setN(3);
  const g3 = await labRig();
  ok('n=3 滑轮组：也摆出真测力计，表盘写 3.7 N 且不超量程',
    g3.scales === 1 && g3.texts.includes('3.7 N') && !g3.texts.includes('超量程'), JSON.stringify(g3));
  await setN(2);

  /* ================= ② 新题：一键补件 + 三种预设 ================= */
  await I124(page,'build'); await page.waitForTimeout(130);
  await page.click('#buildClear'); await page.waitForTimeout(140);
  const emptyGuide = await page.evaluate(() => document.querySelector('#rigStatus').textContent);
  ok('清空画布后引导写出「还差 5 件」', emptyGuide.includes('还差 5 件'), emptyGuide);
  for (let i = 0; i < 5; i++) {
    const b = await page.$('[data-add-rig]');
    if (b) { await b.click(); await page.waitForTimeout(120); }
  }
  const manual = await page.evaluate(() => ({
    comps: [...document.querySelectorAll('#buildBoard .comp')].map(g => g.dataset.type),
    rope: !!document.querySelector('#buildBoard .link[data-link="pulleyRig"]'),
    steps: document.querySelectorAll('#rigSteps .rig-step.done').length,
    status: document.querySelector('#rigStatus').textContent
  }));
  ok('逐件「补上」5 次后自己搭出完整装置，绳子自动绕出来',
    manual.comps.length === 5 && manual.rope && manual.steps === 5, JSON.stringify(manual));
  for (const [key, mode] of [['pulley', 'group'], ['pulleyFixed', 'fixed'], ['pulleyMoving', 'moving']]) {
    await page.click(`[data-preset="${key}"]`); await page.waitForTimeout(160);
    const info = await page.evaluate(() => {
      const link = document.querySelector('#buildBoard .link[data-link="pulleyRig"]');
      return { mode: link && link.dataset.mode,
        scales: document.querySelectorAll('#buildBoard .comp[data-type="springScale"]').length };
    });
    ok(`一键预设 ${key} 摆出 ${mode} 装置且带测力计`,
      info.mode === mode && info.scales === 1, JSON.stringify(info));
  }

  /* ================= ③ 反例：缺件不出绳、非滑轮主题不显示引导 ================= */
  await page.click('#buildClear'); await page.waitForTimeout(120);
  await page.click('[data-add-rig="0"]'); await page.waitForTimeout(120);
  await page.click('[data-add-rig="2"]'); await page.waitForTimeout(120);
  const partial = await page.evaluate(() => ({
    rope: document.querySelectorAll('#buildBoard .link[data-link="pulleyRig"]').length,
    status: document.querySelector('#rigStatus').textContent
  }));
  ok('只摆铁架台+动滑轮（缺钩码）不会凭空画绳，状态栏继续提示补件',
    partial.rope === 0 && partial.status.includes('还差'), JSON.stringify(partial));

  const buoy = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const bErrs = [];
  buoy.on('pageerror', e => bErrs.push(String(e)));
  await buoy.goto(url('力学-浮力.html')); await buoy.waitForTimeout(240);
  const bInfo = await buoy.evaluate(() => ({
    hidden: getComputedStyle(document.querySelector('#rigGuide')).display === 'none',
    palette: document.querySelectorAll('#buildPalette .pcell').length
  }));
  ok('浮力主题不发滑轮器材，绕绳引导也跟着藏起来',
    bInfo.hidden && bInfo.palette === 8, JSON.stringify(bInfo));
  await buoy.close();

  const all = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  all.on('pageerror', e => errs.push('all:' + String(e)));
  await all.goto(url(ALL)); await all.waitForTimeout(260);
  await I124(all,'lab'); await all.waitForTimeout(120);
  await all.click('#expTabs .topic-tab[data-topic="buoyancy"]'); await all.waitForTimeout(160);
  const hidden = await all.evaluate(() => getComputedStyle(document.querySelector('#rigGuide')).display === 'none');
  await all.click('#expTabs .topic-tab[data-topic="all"]'); await all.waitForTimeout(160);
  /* 判据修订（2026-12-03）：旧断言写「点全部恢复引导」。但「全部」主题默认摆的
   * 第一套是「测重力」（弹簧测力计+钩码），本来就不该挂滑轮绕绳引导——这正是本轮
   * 修掉的「串场」。引导只在真的搭滑轮时出现，所以新判据更严：浮力隐藏、全部默认
   * 也不串场，只有切进自由搭建点滑轮预设后才出现。 */
  const allDefault = await all.evaluate(() => ({
    guide: getComputedStyle(document.querySelector('#rigGuide')).display !== 'none',
    preset: build.preset,
    comps: build.comps.map(c => c.type)
  }));
  await I124(all,'build'); await all.waitForTimeout(150);
  await all.click('#buildExamples [data-preset="pulley"]'); await all.waitForTimeout(200);
  const shown = await all.evaluate(() => getComputedStyle(document.querySelector('#rigGuide')).display !== 'none');
  ok('总复习版：浮力收起引导、全部默认不串场、点滑轮预设才恢复',
    hidden && !allDefault.guide && shown && !allDefault.comps.includes('fixedPulley'),
    `hidden=${hidden} allDefault=${JSON.stringify(allDefault)} shown=${shown}`);
  await all.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mErrs = [];
  mobile.on('pageerror', e => mErrs.push(String(e)));
  await mobile.goto(url(MACHINE)); await mobile.waitForTimeout(260);
  /* 判据修订（2026-12-03）：默认进实验台页，滑轮引导按器材隐藏（手机端首屏不该
   * 挂着别的课的绕绳步骤）。旧断言直接量隐藏的 build 容器，既拿不到真实几何也
   * 会把「串场」当成正确行为。新判据：默认页不串场；切到自由搭建点滑轮预设后，
   * 引导出现、5 步齐全、元件库仍不横向溢出、全程 0 页面错误。 */
  const mobDefault = await mobile.evaluate(() => ({
    onView: [...document.querySelectorAll('.view')].filter(v => v.classList.contains('on')).map(v => v.id),
    guide: getComputedStyle(document.querySelector('#rigGuide')).display !== 'none'
  }));
  await I124(mobile,'build'); await mobile.waitForTimeout(150);
  await mobile.click('#buildExamples [data-preset="pulley"]'); await mobile.waitForTimeout(220);
  const mob = await mobile.evaluate(() => {
    const host = document.querySelector('#buildPalette');
    return { overflow: host.scrollWidth > host.clientWidth + 1,
      guide: getComputedStyle(document.querySelector('#rigGuide')).display !== 'none',
      steps: document.querySelectorAll('#rigSteps .rig-step').length,
      onView: [...document.querySelectorAll('.view')].filter(v => v.classList.contains('on')).map(v => v.id) };
  });
  ok('手机端：默认进实验台不串场，切到滑轮预设后引导 5 步齐全、元件库不超框、无脚本错误',
    mobDefault.onView.join() === 'view-lab' && !mobDefault.guide
    && !mob.overflow && mob.guide && mob.steps === 5 && mob.onView.join() === 'view-build'
    && mErrs.length === 0,
    JSON.stringify({ mobDefault, mob }) + ' | ' + mErrs.join(';'));
  await mobile.close();

  ok('全程无脚本错误', errs.length === 0, errs.join(' | '));
  console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
