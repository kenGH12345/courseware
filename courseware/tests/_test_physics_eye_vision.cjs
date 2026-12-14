/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 第七十九节专项：人教版八上 5.4《眼睛和眼镜》——教材依据 / 内核 / 元件画法 / 配置化 / 做中学 / 旧页零退化
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const path = require('path');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}
const file = pathToFileURL(path.join(__PROJECT_DIR__, '光学实验台.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const read = f => fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
const setRange = (p, sel, v) => p.evaluate(([s, x]) => {
  const n = document.querySelector(s); n.value = x; n.dispatchEvent(new Event('input', { bubbles: true }));
}, [sel, v]);
const setSel = (p, sel, v) => p.selectOption(sel, v);
const scene = (p, k) => p.click('[data-eye-scene="' + k + '"]');
const rec = async p => { await p.click('#stepTab2'); await p.waitForTimeout(120); return p.click('#recBtn'); };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file);
  await page.waitForTimeout(220);

  // ============ 1. 教材依据与证据分级 ============
  const eng = read('optics-engine.js'), el = read('optics-elements.js'), html = read('光学实验台.html'), tocS = read('初中物理实验室.html');
  ok('1.1 内核写明人教版 2024 八上 5.4 教材依据',
    eng.includes('EYE_RULE') && eng.includes('人教版 2024 八上 5.4《眼睛和眼镜》'));
  ok('1.2 教材原文四段：照相机模型／睫状体调节／近视凹透镜／远视凸透镜',
    ['晶状体和角膜的共同作用相当于凸透镜','睫状体放松时晶状体比较薄','近视眼只能看清近处、看不清远处','远视眼只能看清远处、看不清近处','用凹透镜能使光线发散来矫正','用凸透镜能使光会聚来矫正']
      .every(k => eng.includes(k)));
  ok('1.3 教材「科学世界」的焦度公式与度数换算进内核',
    eng.includes('度数 = Φ × 100') && eng.includes('凸透镜正度数、凹透镜负度数') && eng.includes('nearPointCm:10') && eng.includes('comfortCm:25'));
  ok('1.4 示意值与教材数据分开标注，画面底部如实写「不是教材数据、不是实测」',
    eng.includes('不是教材数据、不是实测') && el.includes('data-eye-notice') && html.includes('OpticsEngine.EYE_VIEW.demo'));
  ok('1.5 目录隐藏页脚按规范性教材／教案／外部经验／工程判断四级写证据',
    tocS.includes('人教版 2024 八上 5.4《眼睛和眼镜》，多来源一致，强')
    && tocS.includes('〔外部经验总结·SeeScienceLab《眼睛与视力矫正》，非规范性文件〕')
    && tocS.includes('〔本项目工程判断·弱〕简化眼'));
  ok('1.6 不照搬外部作品的老花眼独立类型与自动配镜替学生下结论',
    eng.includes("eye:{normal:'正常眼',myopia:'近视眼',hyperopia:'远视眼'}")
    && !eng.includes('presbyopia:{') && html.includes('验算：这只眼需要多少度')
    && html.includes('OpticsEngine.EYE_TEXTBOOK.presbyopia'));

  // ============ 2. 物理内核（纯函数、一帧只算一份） ============
  const K = await page.evaluate(() => {
    const O = OpticsEngine;
    const F = q => { const x = O.eyeFrame(q); return { type: x.type, u: x.u, glass: x.glass, Pg: x.glassPower, A: x.A,
      dV: x.dV, where: x.where, clear: x.clear, lensThick: x.lensThick, curve: x.curve.length, prescribe: x.prescribe,
      rangeFar: x.range.far, rangeNear: x.range.near }; };
    return {
      normalFar: F({ type: 'normal', u: 'inf', glass: 'none' }),
      normalNear: F({ type: 'normal', u: 0.25, glass: 'none' }),
      myopia: F({ type: 'myopia', deg: 300, u: 'inf', glass: 'none' }),
      myopiaFix: F({ type: 'myopia', deg: 300, u: 'inf', glass: 'concave', gdeg: 300 }),
      myopiaWrong: F({ type: 'myopia', deg: 300, u: 'inf', glass: 'convex', gdeg: 300 }),
      hyperopia: F({ type: 'hyperopia', deg: 300, u: 0.25, glass: 'none' }),
      hyperopiaFix: F({ type: 'hyperopia', deg: 300, u: 0.25, glass: 'convex', gdeg: 300 }),
      myopiaLens: F({ type: 'myopia', deg: 300, cause: 'lens', u: 'inf', glass: 'none' }),
      manual: F({ type: 'myopia', deg: 300, u: 'inf', glass: 'none', autoAcc: false, A: 0 }),
      readyEmpty: O.eyeConclusionReady([]),
      readyFull: O.eyeConclusionReady([
        { type: 'myopia', glass: 'none', clear: false }, { type: 'myopia', glass: 'concave', clear: true },
        { type: 'hyperopia', glass: 'none', clear: false }, { type: 'hyperopia', glass: 'convex', clear: true }]),
      degFormula: O.eyeGlassPower({ glass: 'concave', gdeg: 300 }) === -3
    };
  });
  ok('2.1 正常眼看远放松 A=0、看近睫状体收缩 A=4 且晶状体变厚',
    K.normalFar.A === 0 && K.normalNear.A === 4 && K.normalNear.lensThick > K.normalFar.lensThick
    && K.normalFar.clear && K.normalNear.clear, JSON.stringify([K.normalFar, K.normalNear]));
  ok('2.2 300 度近视看远像在视网膜前，戴 −300 度凹透镜回到视网膜上',
    K.myopia.where === 'front' && K.myopia.dV === 3 && !K.myopia.clear
    && K.myopiaFix.where === 'on' && K.myopiaFix.clear && K.myopiaFix.Pg === -3);
  ok('2.3 故意戴错凸透镜，像更靠前（不是随便换个镜片都能矫正）',
    K.myopiaWrong.where === 'front' && K.myopiaWrong.dV > K.myopia.dV);
  ok('2.4 300 度远视看近像在视网膜后，戴 +300 度凸透镜回到视网膜上',
    K.hyperopia.where === 'behind' && K.hyperopia.dV === -2 && !K.hyperopia.clear
    && K.hyperopiaFix.where === 'on' && K.hyperopiaFix.clear && K.hyperopiaFix.Pg === 3);
  ok('2.5 教材两种成因都算得出：晶状体过凸与眼轴过长都落在视网膜前',
    K.myopiaLens.where === 'front' && K.myopiaLens.dV === K.myopia.dV);
  ok('2.6 关掉自动调节自己拖曲度，A 不再被内核偷偷改回目标值',
    K.manual.A === 0 && K.manual.where === 'front');
  ok('2.7 度数换算：−300 度 = −3 D（Φ = 1/f，凹透镜负度数）', K.degFormula);
  ok('2.8 一帧给 25 点「眼镜度数 → 离焦量」曲线，画面/读数/判据同源',
    K.myopia.curve === 25 && html.includes('eyeFrameNow()') && el.includes('data-eye-focus-where'));
  ok('2.9 结论闸门只认「不戴镜模糊 + 戴对镜清晰 + 两种眼型」',
    !K.readyEmpty && K.readyFull && !await page.evaluate(() => OpticsEngine.eyeConclusionReady([{ type: 'myopia', glass: 'none', clear: false }])));
  ok('2.10 验算配镜算得出 −3 D，但不做通关条件', K.myopia.prescribe === -3);

  // ============ 3. 元件画法层：配置化注册、复用、几何一致 ============
  ok('3.1 眼球剖面是元件画法层的一行注册，实验台页用同一份 paint',
    el.includes("registerElement('eyeVision'") && el.includes('function paintBoard(F,kind)')
    && html.includes("OpticsElements.paintBoard(eyeFrameNow(),'eyeVision')"));
  ok('3.2 元件库图标与整页画法同源，带命名空间隔离渐变 id',
    el.includes('function icon(key,ns)') && el.includes("id=\"ev-") && el.includes("url(#ev-"));
  ok('3.3 不把整页装置塞进自由搭建的光路追踪（不破坏已有七种元件）',
    !html.includes("BUILD_TYPES.eyeVision") && await page.locator('#buildPalette .pcell').count() === 7);

  // ============ 4. 目录归位与深链 ============
  const tp = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const terrs = [];
  tp.on('pageerror', e => terrs.push(String(e)));
  await tp.goto(toc);
  await tp.waitForTimeout(200);
  const tocInfo = await tp.evaluate(() => ({
    badge: document.querySelector('#entryBadge').textContent.trim(),
    e: !!E.eyeVision && E.eyeVision.f === 'op' && E.eyeVision.k === 'eyeVision',
    sec: JSON.stringify(C.find(c => c.no === '第五章').s.find(x => x.no === '5.4')),
    count: Object.keys(E).length,
    gap: (() => { let n = 0; C.forEach(c => c.s.forEach(x => n += (x.gap || []).length)); return n; })()
  }));
  ok('4.1 目录 E 表、5.4 节与标识同步：125 个已做、待补 0 条',
    tocInfo.e && tocInfo.count === 125 && tocInfo.badge.includes('125 个实验')
    && tocInfo.sec.includes('eyeVision') && tocInfo.gap === 0, JSON.stringify(tocInfo));
  ok('4.2 E 表 w 只给「先按哪几步看什么」，不先印近凹远凸的结论',
    tocS.includes('正常眼看远看近 → 近视眼看远 → 眼前加凹透镜') && !/eyeVision:\{[^}]*w:'[^']*近凹远凸/.test(tocS));
  await tp.close();

  const deep = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const derrs = [];
  deep.on('pageerror', e => derrs.push(String(e)));
  await deep.goto(file + '?exp=eyeVision');
  await deep.waitForTimeout(220);
  ok('4.3 目录深链落单课：只 1 个实验标签、3 关、讲解页只讲这一课',
    await deep.locator('.exp-tab').count() === 1 && await deep.locator('.quest').count() === 3
    && (await deep.locator('#view-learn .card h2').first().textContent()).includes('眼睛和眼镜'));
  ok('4.4 单课页仍落在实验台且回目录横条只有一颗链接',
    await deep.evaluate(() => state.exp === 'eyeVision')
    && await deep.locator('#tocHomeLink').count() === 1);
  await deep.close();

  // ============ 5. 实验台画面：教材构造、光路、几何一致 ============
  await page.click('[data-exp="eyeVision"]');
  await page.waitForTimeout(160);
  ok('5.1 十三课标签、35 关、教材四步六个情景按钮',
    await page.locator('.exp-tab').count() === 13 && await page.locator('.quest').count() === 35
    && await page.locator('[data-eye-scene]').count() === 6);
  const anchors = await page.evaluate(() => {
    const q = s => document.querySelectorAll('#board ' + s).length;
    return { rig: q('[data-eye-rig]'), lens: q('[data-eye-lens]'), retina: q('[data-eye-retina]'),
      cornea: q('[data-eye-cornea]'), ciliary: q('[data-eye-ciliary]'), iris: q('[data-eye-iris]'),
      vitreous: q('[data-eye-vitreous]'), nerve: q('[data-eye-nerve]'), chart: q('[data-eye-chart]'),
      rays: q('[data-eye-rays]'), focus: q('[data-eye-focus]'), spot: q('[data-eye-blur-spot]'),
      view: q('[data-eye-view]'), labels: q('[data-eye-labels]'), notice: q('[data-eye-notice]'),
      phenom: q('[data-eye-phenomenon]'), arrows: q('[data-ray-arrow]'), flow: q('line.ray-flow') };
  });
  ok('5.2 教材眼睛构造六件器材 + 视力表 + 眼镜 + 结构名称标注全部真画出来',
    Object.entries(anchors).every(([k, v]) => v >= 1) && anchors.labels === 1);
  ok('5.3 真实光线带方向箭头与流动 class，辅助虚线不带流动',
    anchors.arrows >= 6 && anchors.flow >= 6 && await page.evaluate(() =>
      [...document.querySelectorAll('#board line')].filter(l => l.getAttribute('stroke-dasharray') === '4 5')
        .every(l => !l.classList.contains('ray-flow'))));
  const geo = async () => page.evaluate(() => ({
    retina: +document.querySelector('#board [data-eye-retina]').getAttribute('data-eye-retina-x'),
    retinaRight: +(document.querySelector('#board [data-eye-retina]').getBBox().x + document.querySelector('#board [data-eye-retina]').getBBox().width).toFixed(1),
    focus: +document.querySelector('#board [data-eye-focus]').getAttribute('data-eye-focus-x'),
    where: document.querySelector('#board [data-eye-rays]').getAttribute('data-eye-focus-where'),
    dots: +document.querySelector('#board [data-eye-blur-spot]').getAttribute('data-eye-blur-dots'),
    lensW: +document.querySelector('#board [data-eye-lens]').getBBox().width.toFixed(1),
    thick: +document.querySelector('#board [data-eye-lens]').getAttribute('data-eye-lens-thick'),
    glass: document.querySelector('#board [data-eye-glass]').getAttribute('data-eye-glass-kind'),
    ext: document.querySelectorAll('#board [data-eye-extension]').length,
    blur: +document.querySelector('#board [data-eye-view-blur]').getAttribute('data-eye-view-blur')
  }));
  await scene(page, 'm-far'); await page.waitForTimeout(120);
  const gm = await geo();
  ok('5.4 近视不戴镜：焦点真在视网膜前、视网膜上五个模糊光斑点、眼中所见变糊',
    gm.where === 'front' && gm.focus < gm.retina && gm.dots === 5 && gm.blur > 0
    && gm.glass === 'none', JSON.stringify(gm));
  ok('5.5 视网膜弧顶点与内核用的 retinaX 是同一坐标（像不会画到眼球外）',
    Math.abs(gm.retina - gm.retinaRight) < 0.6);
  await scene(page, 'm-fix'); await page.waitForTimeout(120);
  const gf = await geo();
  ok('5.6 戴凹透镜：焦点回到视网膜、光斑消失、镜片画成中间薄、只在凹透镜画反向延长辅助线',
    gf.where === 'on' && gf.focus === gf.retina && gf.dots === 0 && gf.glass === 'concave'
    && gf.ext === 1 && gf.blur === 0);
  await scene(page, 'h-near'); await page.waitForTimeout(120);
  const gh = await geo();
  ok('5.7 远视看近：焦点在视网膜后、光斑五个、晶状体因睫状体收缩明显变厚',
    gh.where === 'behind' && gh.focus > gh.retina && gh.dots === 5
    && gh.lensW > gf.lensW && gh.thick > gf.thick, JSON.stringify([gh, gf]));
  await scene(page, 'h-fix'); await page.waitForTimeout(120);
  const ghf = await geo();
  ok('5.8 戴凸透镜：焦点回到视网膜、中间厚镜片、不画凹透镜那套反向延长线',
    ghf.where === 'on' && ghf.focus === ghf.retina && ghf.glass === 'convex' && ghf.ext === 0);
  ok('5.9 现象文字用教材原句，不用自造术语',
    await page.locator('#board [data-eye-phenomenon]').textContent().then(t =>
      t.includes('像正好成在视网膜上') || t.includes('像成在视网膜前') || t.includes('光还没有会聚成一点')));

  // ============ 6. 控件与真交互 ============
  ok('6.1 控件按配置接线：4 个下拉、2 个滑条、6 个情景、1 个自动调节、1 个验算',
    await page.locator('#controls select').count() === 4
    && await page.locator('#controls input[type=range]').count() === 2
    && await page.locator('#eyeAuto').count() === 1 && await page.locator('#eyeRx').count() === 1);
  await scene(page, 'm-far'); await page.waitForTimeout(100);
  await setRange(page, '#eyeGdeg', 100);
  await setSel(page, '#eyeGlass', 'concave');
  await page.waitForTimeout(120);
  ok('6.2 眼镜从 0 度慢慢加大，画面与读数跟着变（不是一次性给答案）',
    await page.evaluate(() => state.eye.gdeg === 100 && eyeFrameNow().dV === 2)
    && (await geo()).glass === 'concave');
  await setRange(page, '#eyeGdeg', 300); await page.waitForTimeout(120);
  ok('6.3 调到正确度数才看得清', await page.evaluate(() => eyeFrameNow().clear === true));
  await setSel(page, '#eyeU', '0.25'); await page.waitForTimeout(120);
  ok('6.4 物距选教材给的 25 cm 明视距离，画面与状态栏同步',
    await page.evaluate(() => state.eye.u === 0.25)
    && (await page.locator('#status').textContent()).includes('25 cm'));
  await setSel(page, '#eyeCause', 'lens'); await page.waitForTimeout(120);
  ok('6.5 教材两种成因可切换（晶状体太厚 / 眼轴太长）',
    await page.evaluate(() => state.eye.cause === 'lens' && eyeFrameNow().eye.P0 > eyeFrameNow().eye.R));
  await page.locator('#eyeAuto').uncheck(); await page.waitForTimeout(140);
  ok('6.6 关掉自动调节后能自己拖晶状体曲度，A 由学生给',
    await page.locator('#eyeAcc').count() === 1 && await page.evaluate(() => state.eye.autoAcc === false));
  await setRange(page, '#eyeAcc', 3); await page.waitForTimeout(120);
  ok('6.7 手动曲度真的进内核帧，晶状体跟着变厚',
    await page.evaluate(() => state.eye.A === 3 && eyeFrameNow().A === 3)
    && (await geo()).thick > 0);
  await page.click('#eyeRx'); await page.waitForTimeout(100);
  ok('6.8 验算只给度数并要求自己验证，不把结论写进输入框',
    (await page.locator('#eyeRxNote').textContent()).includes('自己调一调验证，别直接抄')
    && await page.evaluate(() => state.conclusion === ''));

  // ============ 7. 做中学闭环 ============
  await page.evaluate(() => { state.records = []; state.conclusion = ''; state.done = {}; recalc(); });
  await scene(page, 'm-far'); await page.waitForTimeout(100); await rec(page); await page.waitForTimeout(80);
  await scene(page, 'm-fix'); await page.waitForTimeout(100); await rec(page); await page.waitForTimeout(80);
  await scene(page, 'h-near'); await page.waitForTimeout(100); await rec(page); await page.waitForTimeout(80);
  await scene(page, 'h-fix'); await page.waitForTimeout(100); await rec(page); await page.waitForTimeout(100);
  const dp = await page.locator('#dataPanel').textContent();
  ok('7.1 记录表按配置列眼睛／物距／眼镜／度数／像在哪／看得清',
    ['眼睛','物距','眼镜','度数','像在哪','看得清'].every(k => dp.includes(k))
    && await page.evaluate(() => state.records.length === 4));
  ok('7.2 图表轴标签是眼镜度数与离焦量，且标注为示意量',
    dp.includes('眼镜度数 / 度') && dp.includes('离焦量 dV / D（示意）'));
  ok('7.3 四组对照齐了结论引导才换成「用发散／会聚解释」',
    await page.evaluate(() => conclusionPrompt('eyeVision', state.records).includes('使光线发散'))
    && await page.evaluate(() => OpticsEngine.eyeConclusionReady(state.records)));
  ok('7.4 没齐对照时引导先要数据，不提前放行',
    await page.evaluate(() => conclusionPrompt('eyeVision', []).includes('还缺对照')));
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#reportBtn'); await page.waitForTimeout(100);
  ok('7.5 报告标题、器材清单与课本给的公式同源',
    (await page.locator('#reportText').inputValue()).includes('初中光学实验 · 实验报告')
    && (await page.locator('#reportText').inputValue()).includes('眼睛和眼镜'));
  ok('7.6 数据齐了但没写结论，三关都不放行',
    await page.evaluate(() => !state.done.q10 && !state.done.q11 && !state.done.q12));
  await page.locator('#conclusionText').fill('近视像在视网膜前用凹透镜发散，远视像在视网膜后用凸透镜会聚。');
  await page.waitForTimeout(140);
  ok('7.7 自己写结论后三关一起放行（结论闸门真的接在内核上）',
    await page.evaluate(() => !!state.done.q10 && !!state.done.q11 && !!state.done.q12));
  ok('7.8 教材答案不印在控件与画面上（近凹远凸由学生写）',
    !(await page.locator('#controls').textContent()).includes('近视用凹透镜、远视用凸透镜'));

  // ============ 8. 旧页零退化 & 页面错误 ============
  await page.click('[data-exp="reflect"]'); await page.waitForTimeout(120);
  ok('8.1 旧反射页仍能算、仍能画流动光线', await page.evaluate(() => calc().y === state.i)
    && await page.locator('#board line.ray-flow').count() === 2);
  await page.click('[data-exp="lens"]'); await page.waitForTimeout(120);
  ok('8.2 旧凸透镜页仍满足 1/f=1/u+1/v 且画倒立实像',
    await page.evaluate(() => Math.abs(1 / state.f - 1 / calc().x - 1 / calc().v) < 1e-9)
    && await page.locator('#board [data-image="real"]').count() === 1);
  /* 等价迁移：单文件化后两个运行时脚本不再外链，改为同位内联；分层仍是一份源码两块。 */
  ok('8.3 光学课件零外链，元件画法层与内核各自一块内联、分层不变',
    !/<script src=/.test(html)
    && html.includes('<script data-inline="optics-engine.js">')
    && html.includes('<script data-inline="optics-elements.js">')
    && html.includes('<script data-inline="inquiry-core.js">'));
  ok('8.4 全过程 0 页面错误', errs.length === 0 && terrs.length === 0 && derrs.length === 0,
    [...errs, ...terrs, ...derrs].join(' | '));

  // ---- 手机端 ----
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file + '?exp=eyeVision');
  await m.waitForTimeout(200);
  ok('8.5 手机端单课可见眼球剖面、能记录、无脚本错误',
    await m.locator('#board [data-eye-rig]').count() === 1
    && (await m.click('#stepTab2'), await m.waitForTimeout(120), await m.click('#recBtn'), await m.evaluate(() => state.records.length === 1))
    && merrs.length === 0, merrs.join(' | '));
  await m.close();

  await browser.close();
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
