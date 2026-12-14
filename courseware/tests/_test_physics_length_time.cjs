/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 第八十二节专项：人教版 2024 八上 1.1 两个教材实验
// 「用刻度尺测量长度」「用秒表测量时间」—— 教材依据 / 内核 / V 层 / 配置化 / 做中学 / 旧页零退化
const { chromium } = require('playwright');
const I123=require('./_test_i123_bridge.cjs');
const { pathToFileURL } = require('url');
const fs = require('fs');
const path = require('path');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}
const file = pathToFileURL(path.join(__PROJECT_DIR__, '力学实验台.html')).href;
const single = pathToFileURL(path.join(__PROJECT_DIR__, '物理-长度与时间.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const read = f => fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
const sel = async (p, k, v) => { if (await I123(p,k,v)) return; return p.selectOption('#controls select[data-key="' + k + '"]', v); };
const rng = (p, k, v) => p.locator('#controls input[data-key="' + k + '"]').evaluate((el, x) => {
  el.value = x; el.dispatchEvent(new Event('input', { bubbles: true }));
}, String(v));
const lr = p => p.evaluate(() => {
  const q = s => document.querySelector('#board ' + s);
  return {
    rig: !!q('[data-lr-rig]'), step: q('[data-lr-rig]')?.getAttribute('data-lr-step'),
    active: [...document.querySelectorAll('#board [data-lr-step-active="1"]')].map(x => x.getAttribute('data-lr-step')),
    reading: q('[data-lr-rig]')?.getAttribute('data-lr-reading'),
    start: +q('[data-lr-rig]')?.getAttribute('data-lr-start'),
    end: +q('[data-lr-rig]')?.getAttribute('data-lr-end'),
    div: q('[data-lr-rig]')?.getAttribute('data-lr-div'),
    estDec: +q('[data-lr-rig]')?.getAttribute('data-lr-est-dec'),
    place: q('[data-lr-rig]')?.getAttribute('data-lr-place'),
    view: q('[data-lr-rig]')?.getAttribute('data-lr-view'),
    zero: q('[data-lr-rig]')?.getAttribute('data-lr-zero'),
    error: q('[data-lr-rig]')?.getAttribute('data-lr-error'),
    ok: q('[data-lr-rig]')?.getAttribute('data-lr-record-ok'),
    repeat: +q('[data-lr-rig]')?.getAttribute('data-lr-repeat'),
    mean: +q('[data-lr-rig]')?.getAttribute('data-lr-mean'),
    objX: +q('[data-lr-object]')?.getAttribute('data-lr-object-x'),
    objW: +q('[data-lr-object]')?.getAttribute('data-lr-object-w'),
    worn: !!q('[data-lr-worn]'),
    eyeX: +q('[data-lr-eye]')?.getAttribute('data-lr-eye-x'),
    minorTicks: document.querySelectorAll('#board [data-lr-minor-tick]').length,
    trials: +q('[data-lr-trials]')?.getAttribute('data-lr-trials-n'),
    notice: q('[data-lr-notice]')?.textContent,
    status: (document.querySelector('#status')?.textContent || '').trim()
  };
});
const sw = p => p.evaluate(() => {
  const q = s => document.querySelector('#board ' + s);
  return {
    rig: !!q('[data-sw-rig]'), action: q('[data-sw-rig]')?.getAttribute('data-sw-action'),
    active: [...document.querySelectorAll('#board [data-sw-step-active="1"]')].map(x => x.getAttribute('data-sw-step')),
    display: q('[data-sw-rig]')?.getAttribute('data-sw-display'),
    min: +q('[data-sw-rig]')?.getAttribute('data-sw-min'),
    sec: +q('[data-sw-rig]')?.getAttribute('data-sw-sec'),
    half: q('[data-sw-rig]')?.getAttribute('data-sw-half'),
    bigDiv: +q('[data-sw-rig]')?.getAttribute('data-sw-big-div'),
    smallDiv: +q('[data-sw-rig]')?.getAttribute('data-sw-small-div'),
    noEst: q('[data-sw-rig]')?.getAttribute('data-sw-no-est'),
    error: q('[data-sw-rig]')?.getAttribute('data-sw-error'),
    secAngle: +q('[data-sw-rig]')?.getAttribute('data-sw-sec-angle'),
    canRead: q('[data-sw-rig]')?.getAttribute('data-sw-can-read'),
    showReading: q('[data-sw-rig]')?.getAttribute('data-sw-show-reading'),
    per: q('[data-sw-reading-card] [data-sw-per]')?.textContent,
    bigTicks: document.querySelectorAll('#board [data-sw-major-tick]').length,
    smallTicks: document.querySelectorAll('#board [data-sw-small-tick]').length,
    notice: q('[data-sw-notice]')?.textContent,
    status: (document.querySelector('#status')?.textContent || '').trim()
  };
});

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  const eng = read('mechanics-engine.js'), el = read('mechanics-elements.js'),
    src = read('力学实验台-分层源码.html'), html = read('力学实验台.html'),
    tocS = read('初中物理实验室.html'), build = read('_build_mechanics.js'),
    singleS = read('物理-长度与时间.html');
  await page.goto(file + '?exp=rulerMeasure');
  await page.waitForTimeout(320);

  // ============ 1. 教材依据与证据分级 ============
  ok('1.1 内核写明教材版本、章节与两个「实验」栏目名称',
    eng.includes('人教版 2024 八上 1.1《长度和时间的测量》实验 用刻度尺测量长度')
    && eng.includes('人教版 2024 八上 1.1《长度和时间的测量》实验 用秒表测量时间'));
  ok('1.2 刻度尺教材原文四段：正确放置、视线正对、数值和单位、作业本课本长宽厚度',
    ['零刻度线对准被测物体的一端，有刻度线的一边要紧靠被测物体且与被测边保持平行，不能歪斜',
      '读数时，视线要正对刻度线',
      '记录时，不但要记录数值，还必须注明测量单位，没有单位的记录是没有意义的',
      '测量作业本和课本的长度、宽度及厚度，将测量结果填入下表',
      '仔细观察你的刻度尺：零刻度线在哪里、它能测量的范围是多少、分度值是多少'].every(k => eng.includes(k)));
  ok('1.3 停表教材原文：练习按按钮、测脉搏10次与每迈一步、半分钟判断、盘面分度值、四步',
    ['练习使用秒表。按动秒表上的按钮，观察指针（或数字）的变化，了解秒表的使用方法',
      '使用秒表测量：你脉搏跳动10次所用的时间是多少；正常行走时，你每迈一步所用的时间是多少',
      '分针没超过半分钟，秒针读 0～30 s，超过了半分钟，秒针读 30～60 s，不需要估读',
      '大圈1整圈是30s，1大格是1s，每一小格是0.1s；小圈1整圈是15min，每一小格是0.5min',
      '一按、二停、三读、四归零'].every(k => eng.includes(k)));
  ok('1.4 误差不是错误、多次测量求平均值只能减小误差都进内核',
    eng.includes('误差不是错误') && eng.includes('多次测量求平均值可以减小误差，但不能消除误差'));
  ok('1.5 教材给的数与课堂示意量分开，画面如实写「不是教材数据、不是实测」',
    eng.includes('不是教材数据、不是实测') && src.includes('rulerMeasure:{') && src.includes('stopwatchMeasure:{')
    && el.includes('data-lr-notice') && el.includes('data-sw-notice'));
  ok('1.6 目录隐藏页脚按教材规范性／教案·报告册／本项目工程判断／实测四级写证据',
    tocS.includes('两个「实验」栏目，教材批注逐字转录与多来源一致，强')
    && tocS.includes('〔教材配套课件／教案·中〕')
    && tocS.includes('〔人教社《探究实践 报告册》活动 1·中〕')
    && tocS.includes('〔本项目工程判断·弱〕') && tocS.includes('〔本项目实测〕')
    && tocS.includes('待补演示由 67 条减到 65 条'));
  ok('1.7 报告册活动 1 的 20 步累积法接进内核任务与控件，不冒充教材原句',
    eng.includes('测正常行走 20 步的时间再除以 20')
    && src.includes("['walk20','正常行走 20 步（报告册活动 1）']")
    && eng.includes('walk20:{name:') && await page.evaluate(() =>
      window.MechanicsEngine.STOPWATCH_VIEW.tasks.walk20.divisor === 20));

  // ============ 2. 物理内核：纯函数、一帧只算一份 ============
  const K = await page.evaluate(() => {
    const E = window.MechanicsEngine;
    const R = q => { const x = E.rulerMeasureFrame(q); return {
      object: x.object, division: x.division, divCm: x.divCm, dec: x.dec, estDec: x.geom.estDec,
      start: x.start, endMark: x.endMark, base: x.base, accurate: x.accurate, estimate: x.estimate,
      reading: x.readingText, bias: x.bias, error: x.errorKind, ok: x.recordOk,
      repeat: x.repeat, trials: x.trials.length, mean: x.mean, spread: x.spread,
      diff: x.diffMethod, curve: x.curve.length, geom: !!x.geom, demo: x.demo }; };
    const S = q => { const x = E.stopwatchMeasureFrame(q); return {
      t: x.t, action: x.action, task: x.task, min: x.minute, half: x.half,
      secRead: x.secRead, secShown: x.secShown, display: x.display, per: x.per,
      pulseRate: x.pulseRate, bigCircle: x.bigCircle, bigDiv: x.bigDivision,
      smallCircle: x.smallCircle, smallDiv: x.smallDivision, noEst: x.noEstimate,
      error: x.errorKind, ok: x.recordOk, canRead: x.canRead, showReading: x.showReading,
      curve: x.curve.length, geom: !!x.geom, demo: x.demo }; };
    return {
      r0: R({}), rCm: R({ division: 'cm' }), rWorn: R({ zero: 'worn' }),
      rTilt: R({ place: 'tilt' }), rGap: R({ place: 'gap' }),
      rSlant: R({ view: 'slant' }), rNoUnit: R({ unit: 'without' }),
      rBook: R({ object: 'bookL' }), rRep: R({ repeat: 4 }),
      s0: S({}), sRead: S({ action: 'read', task: 'walk20', t: 78.8 }),
      sHalf: S({ action: 'read', t: 48.8 }), sTrap: S({ action: 'read', t: 48.8, halfTrap: 'ignore' }),
      sReset: S({ action: 'reset', t: 78.8 }), sStop: S({ action: 'stop', t: 78.8 }),
      sPulse: S({ action: 'read', task: 'pulse10', t: 8 }),
      readyEmpty: E.measureConclusionReady('rulerMeasure', []),
      readyR: E.measureConclusionReady('rulerMeasure', [
        { recordOk: true, division: 'mm', repeat: 1 }, { recordOk: false, division: 'cm', repeat: 3 }]),
      readyRBad: E.measureConclusionReady('rulerMeasure', [{ recordOk: true, division: 'mm', repeat: 1 }]),
      readyS: E.measureConclusionReady('stopwatchMeasure', [
        { action: 'start', recordOk: true }, { action: 'stop', recordOk: true },
        { action: 'read', recordOk: true, task: 'walk20' }]),
      readySBad: E.measureConclusionReady('stopwatchMeasure', [
        { action: 'read', recordOk: true, task: 'pulse10' }]),
      solveR: E.solve('rulerMeasure', { object: 'pencil' }),
      solveS: E.solve('stopwatchMeasure', { action: 'read', t: 78.8 })
    };
  });
  ok('2.1 分度值决定估读位数：1 mm 读到 0.01 cm，1 cm 读到 0.1 cm，末尾 0 不省',
    K.r0.estDec === 2 && K.r0.reading === '8.80 cm' && K.r0.estimate === 0
    && K.r0.divCm === 0.1 && K.rCm.estDec === 1 && K.rCm.reading === '8.8 cm'
    && K.rCm.divCm === 1, JSON.stringify({ a: K.r0.reading, b: K.rCm.reading }));
  ok('2.2 结果由准确值＋估读值组成：课本 25.94 cm 拆得出 25.9 与 0.04',
    K.rBook.accurate === 25.9 && K.rBook.estimate === 0.04
    && Math.abs(K.rBook.base - 25.94) < 0.005, JSON.stringify(K.rBook));
  ok('2.3 零刻度线磨损用差值法：起始 2 cm、末端 10.80 cm、长度仍是 8.80 cm',
    K.rWorn.diff && K.rWorn.start === 2 && K.rWorn.endMark === 10.8
    && K.rWorn.base === 8.8 && K.rWorn.reading === '8.80 cm');
  ok('2.4 尺歪斜、没紧贴、斜视、漏单位都属于「错误」，不是误差；偏差是示意量',
    ['错误：刻度尺歪斜', '错误：有刻度线的一边没有紧靠被测物体',
      '错误：视线没有正对刻度线', '错误：记录没有注明测量单位']
      .every((k, i) => [K.rTilt, K.rGap, K.rSlant, K.rNoUnit][i].error.startsWith(k))
    && [K.rTilt, K.rGap, K.rSlant, K.rNoUnit].every(x => !x.ok)
    && K.rNoUnit.reading === '8.80' && K.rNoUnit.bias === 0
    && K.r0.ok && K.r0.error.startsWith('没有错误'));
  ok('2.5 多次测量求平均值减小误差：重复 4 次有 4 个读数、平均值贴近示意真值',
    K.rRep.repeat === 4 && K.rRep.trials === 4 && K.rRep.spread > 0
    && Math.abs(K.rRep.mean - K.r0.base) < 0.03);
  ok('2.6 两课各有一份 25 点曲线与 geom，画面／读数／判据同源',
    K.r0.curve === 25 && K.s0.curve === 25 && K.r0.geom && K.s0.geom);
  ok('2.7 机械停表教材给的盘面：30 s / 0.1 s、15 min / 0.5 min、不需要估读',
    K.s0.bigCircle === 30 && K.s0.bigDiv === 0.1
    && K.s0.smallCircle === 15 && K.s0.smallDiv === 0.5 && K.s0.noEst);
  ok('2.8 教材示例 1 min 18.8 s：小盘 1 min、没过半分钟、大盘 18.8 s',
    K.sRead.min === 1 && !K.sRead.half && K.sRead.secRead === 18.8
    && K.sRead.display === '1 min 18.8 s', JSON.stringify(K.sRead));
  ok('2.9 分针过了半分钟秒针读 30～60 s；忽略半分钟是错误对照',
    K.sHalf.half && K.sHalf.secRead === 48.8 && K.sHalf.ok
    && K.sTrap.secShown === 18.8 && !K.sTrap.ok
    && K.sTrap.error.includes('应读 30～60 s'), JSON.stringify({ a: K.sHalf.secRead, b: K.sTrap.secShown }));
  ok('2.10 一按、二停、三读、四归零：只有到第三步才亮出完整读数',
    !K.s0.canRead && !K.s0.showReading && K.sStop.canRead && !K.sStop.showReading
    && K.sRead.showReading && K.sReset.showReading === false);
  ok('2.11 报告册累积法：20 步 78.8 s 每步 3.94 s；脉搏 10 次 8 s 约 75 次/min',
    K.sRead.per === 3.94 && Math.abs(K.sPulse.pulseRate - 75) < 0.01);
  ok('2.12 solve 的两课只搬同一份帧，不另算公式；示意声明都在',
    K.solveR.ok && K.solveS.ok && K.solveR.values.readingText === '8.80 cm'
    && K.solveS.values.display === '1 min 18.8 s'
    && K.r0.demo.includes('不是教材数据、不是实测') && K.s0.demo.includes('不是实测'));
  ok('2.13 结论闸门只认教材要求的对照组，不认只记一组／只测一种任务',
    K.readyR && K.readyS && !K.readyEmpty && !K.readyRBad && !K.readySBad);

  // ============ 3. V 层：一行注册、渐变命名空间、几何锚点 ============
  ok('3.1 两套教材装置是元件表的一行注册，注册表 37→68 种',
    el.includes("registerElement('lengthRig'") && el.includes("registerElement('timeRig'")
    && await page.evaluate(() => Object.keys(window.MechanicsElements.TYPES).length === 69));
  ok('3.2 paint 只读 view.frame：宿主按元件 id 分发，不写画法分支',
    src.includes("viewOf:(p,sol)=>({lr:{frame:sol.values}})")
    && src.includes("viewOf:(p,sol)=>({sw:{frame:sol.values}})")
    && el.includes('(view&&view.frame)||M.rulerMeasureFrame({})')
    && el.includes('(view&&view.frame)||M.stopwatchMeasureFrame({})'));
  ok('3.3 元件图标与整页画法同源，命中层带 hitFirst',
    el.includes('hitFirst:true,hit:{w:940,h:560') && el.includes("icon:'<rect x=\"-24\"")
    && el.includes("icon:'<circle cx=\"0\" cy=\"4\""));
  ok('3.4 不把两套整页装置塞进别的主题元件库',
    src.includes("elements:['ruler','stopwatch','lengthRig','timeRig'],contact:false")
    && !src.includes("'gravityStand','lengthRig'"));

  // ============ 4. 配置化接线、主题与交付 ============
  ok('4.1 EXPS 两条、TOPICS 新主题、GUESS_OF_EXP 与 PRESET_TOPIC 各两键',
    src.includes("name:'用刻度尺测量长度'") && src.includes("name:'用秒表测量时间'")
    && src.includes("{key:'measurement',name:'长度和时间的测量',chapter:'第一章 · 机械运动'")
    && src.includes("rulerMeasure:'g34',stopwatchMeasure:'g35'")
    && src.includes("rulerMeasure:'measurement',stopwatchMeasure:'measurement'"));
  ok('4.2 先猜 g34/g35、关卡、记录表列、图表轴、结论提示都按表接线',
    ["g34:{q:", "g35:{q:", "EXP_KINDS.rulerMeasure=", "EXP_KINDS.stopwatchMeasure=",
      "rulerMeasure:{x:'repeat',y:'absErr'", "stopwatchMeasure:{x:'t',y:'secShown'",
      "rulerMeasure:'把规范组", "stopwatchMeasure:'一按、二停"].every(k => src.includes(k)));
  ok('4.3 做中学三道闸门接内核：记录步、关卡、canRecord 都认教材顺序',
    src.includes("return E.measureConclusionReady(kind,rows)")
    && src.includes("return E.measureConclusionReady(kind,rec)&&txt.length>=8")
    && src.includes("state.exp==='stopwatchMeasure'&&state.p.action==='start'"));
  ok('4.4 第 10 份按课时交付真的生成，零外链，只认本主题两个实验',
    build.includes('物理-长度与时间.html') && build.includes('默认全部 74 个实验、全部 69 种器材')
    && singleS.includes('window.__MECH_TOPIC__="measurement"')
    && !/<script src=/.test(singleS));
  ok('4.5 总复习版内联了新内核与元件表，13 份交付全部零外链',
    html.includes('function rulerMeasureFrame(') && html.includes("registerElement('lengthRig'")
    && ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html', '力学-压强.html',
      '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html', '物理-内能.html',
      '物理-长度与时间.html',
      '物理-质量与密度.html', '物理-热机.html', '物理-电与磁.html', '物理-电磁波与通信.html'].every(f => !/<script src=/.test(read(f))));
  ok('4.6 目录 E 表两条、1.1 归位、标识与待补计数同步',
    tocS.includes("rulerMeasure:{n:'用刻度尺测量长度',f:'mech',k:'rulerMeasure'")
    && tocS.includes("stopwatchMeasure:{n:'用秒表测量时间',f:'mech',k:'stopwatchMeasure'")
    && tocS.includes("{no:'1.1',n:'长度和时间的测量',e:['rulerMeasure','stopwatchMeasure'],gap:[]}")
    && tocS.includes('125 个实验 · 点目录直接进实验台'));

  // ============ 5. 刻度尺真交互 ============
  ok('5.1 七个控件（教材步骤条在画面里）、五步指示条、装置都在，首屏读数 8.80 cm',
    await page.locator('#controls select,#controls input').count() === 7
    && (await lr(page)).rig && (await lr(page)).reading === '8.80 cm'
    && await page.locator('#board [data-lr-step-active]').count() === 5);
  ok('5.1b 放大复核：五步条写完整短标签，不用 slice 截掉半个句子，文字都在框内',
    el.includes('RULER_VIEW.stepsBrief[k]') && !el.includes('steps[k].slice(2,10)')
    && eng.includes('stepsBrief:{')
    && await page.evaluate(() => {
      const gs = [...document.querySelectorAll('#board g[data-lr-step][data-lr-step-active]')];
      return gs.length === 5 && gs.every(g => {
        const t = g.querySelector('text'), r = g.querySelector('rect');
        if (!t || !r) return false;
        const b = t.getBBox(), w = r.getBBox();
        return t.textContent.length >= 8 && b.x >= w.x - 1 && b.x + b.width <= w.x + w.width + 1;
      });
    }));
  ok('5.1c 放大复核：被测物短名放左侧空白，不压在物体框上（课本厚度也能读全）',
    el.includes('被测物：${F.objectShort}') && eng.includes("replace(/（[^）]*）/g,'')")
    && await page.evaluate(() => {
      const g = document.querySelector('#board [data-lr-object]');
      const t = g?.querySelector('text'); if (!t) return false;
      const b = t.getBBox(), r = g.querySelector('rect').getBBox();
      return t.textContent.startsWith('被测物：') && b.x + b.width < r.x - 4;
    }));
  ok('5.1d 真点画面上的五步条：点「放」就切到那一步，高亮／下拉／状态栏一起变，改回下拉也同步',
    src.includes('[data-lr-step-click]') && el.includes('data-lr-step-click')
    && await (async () => {
      await page.locator('#board [data-lr-step-click="place"]').click(); await page.waitForTimeout(160);
      const a = await lr(page);
      const active = await page.evaluate(() => [...document.querySelectorAll('#board [data-lr-step-active="1"]')].map(x => x.getAttribute('data-lr-step')));
      const first = a.step === 'place' && active.length === 1 && active[0] === 'place'
        && a.status.includes('放：') && a.reading === '8.80 cm';
      await sel(page, 'step', 'choose'); await page.waitForTimeout(140);
      const back = await page.evaluate(() => [...document.querySelectorAll('#board [data-lr-step-active="1"]')].map(x => x.getAttribute('data-lr-step')));
      return first && back.length === 1 && back[0] === 'choose' && (await lr(page)).step === 'choose';
    })());
  ok('5.1e 画面写明步骤条可点，提示不越界不压眼睛，步骤条带手型指针',
    el.includes('data-lr-click-tip') && el.includes('data-lr-step-click="${k}" style="cursor:pointer"')
    && await page.evaluate(() => {
      const t = document.querySelector('#board [data-lr-click-tip]');
      const eye = document.querySelector('#board [data-lr-eye] circle');
      if (!t || !eye) return false;
      const b = t.getBBox(), e = eye.getBBox();
      return t.textContent.includes('点上面的彩色框可切换步骤')
        && b.x >= 20 && b.x + b.width < 240 && b.y >= 104 && b.y + b.height < 124
        && b.x + b.width < e.x - 20;
    }));
  const g0 = await lr(page);
  ok('5.2 读数牌与物体宽度同源：末端 8.80 cm、物体宽 193.6 px、视线正对',
    g0.end === 8.8 && Math.abs(g0.objW - 8.8 * 22) < 0.2
    && g0.eyeX === 120 + 8.8 * 22 && g0.view === 'straight'
    && g0.minorTicks === 270 && g0.notice.includes('不是教材数据、不是实测'));
  await sel(page, 'step', 'record'); await page.waitForTimeout(120);
  const gStep = await lr(page);
  ok('5.3 教材五步做成真操作：换步骤只高亮当前那一步，读数与装置不变',
    gStep.step === 'record' && gStep.active.length === 1 && gStep.active[0] === 'record'
    && gStep.reading === '8.80 cm' && gStep.status.includes('记：数值和单位'));
  await sel(page, 'division', 'cm'); await page.waitForTimeout(120);
  const gCm = await lr(page);
  ok('5.4 换 1 cm 分度值：估读位数、刻度密度、读数牌一起变',
    gCm.div === 'cm' && gCm.estDec === 1 && gCm.reading === '8.8 cm'
    && gCm.minorTicks === 30 && gCm.status.includes('1 cm（较粗）'));
  await sel(page, 'division', 'mm'); await sel(page, 'zero', 'worn'); await page.waitForTimeout(120);
  const gWorn = await lr(page);
  ok('5.5 零刻度线磨损：画缺口、起始端移到 2 cm、读数仍是 8.80 cm（差值法）',
    gWorn.worn && gWorn.start === 2 && gWorn.end === 10.8 && gWorn.reading === '8.80 cm'
    && Math.abs(gWorn.objX - (120 + 2 * 22)) < 0.2 && gWorn.status.includes('减去起始端'));
  await sel(page, 'zero', 'good'); await sel(page, 'place', 'tilt'); await page.waitForTimeout(120);
  const gTilt = await lr(page);
  ok('5.6 尺放歪斜：画面标歪斜、判作错误、读数偏大，仍标课堂示意',
    gTilt.place === 'tilt' && gTilt.ok === '0' && gTilt.error.includes('歪斜')
    && gTilt.reading === '8.95 cm' && gTilt.notice.includes('不是实测'));
  await sel(page, 'place', 'ok'); await sel(page, 'view', 'slant'); await page.waitForTimeout(120);
  const gSlant = await lr(page);
  ok('5.7 斜视：眼睛偏右、视线斜落、读数偏大，判作错误不是误差',
    gSlant.view === 'slant' && Math.abs(gSlant.eyeX - (120 + 8.8 * 22 + 62)) < 0.2
    && gSlant.ok === '0' && gSlant.error.includes('视线没有正对')
    && gSlant.reading === '8.92 cm');
  await sel(page, 'view', 'straight'); await sel(page, 'unit', 'without'); await page.waitForTimeout(120);
  const gUnit = await lr(page);
  ok('5.8 漏写单位：读数牌只剩数字，判作「没有单位的记录没有意义」',
    gUnit.reading === '8.80' && gUnit.error.includes('注明测量单位') && gUnit.ok === '0');
  await sel(page, 'unit', 'with'); await rng(page, 'repeat', 4); await page.waitForTimeout(140);
  const gRep = await lr(page);
  ok('5.9 重复测量滑条：读数牌列出 4 次数值与平均值，画面与帧同源',
    gRep.repeat === 4 && gRep.trials === 4 && gRep.mean > 0
    && gRep.status.includes('多次测量求平均值可以减小误差'));
  await sel(page, 'object', 'bookL'); await page.waitForTimeout(120);
  const gBook = await lr(page);
  ok('5.10 换测量对象：课本长度 25.94 cm、物体变宽、末端读数跟着动',
    Math.abs(gBook.end - 25.94) < 0.005 && Math.abs(gBook.objW - 25.94 * 22) < 0.2
    && gBook.reading === '25.94 cm' && gBook.status.includes('课本长度'));
  ok('5.11 状态栏按教材写「估读到分度值下一位、结果由准确值／估读值／单位组成」',
    gBook.status.includes('估读到分度值下一位') && gBook.status.includes('准确值、估读值和单位组成'));

  // ============ 6. 停表真交互 ============
  await page.goto(file + '?exp=stopwatchMeasure'); await page.waitForTimeout(300);
  ok('6.1 四个控件、四步指示条、大小两圈刻度都在',
    await page.locator('#controls select,#controls input').count() === 4
    && (await sw(page)).rig && await page.locator('#board [data-sw-step]').count() === 4
    && (await sw(page)).bigTicks === 30 && (await sw(page)).smallTicks === 30);
  ok('6.1b 放大复核：表冠按钮不压四步动作条，小盘说明不压大圈刻度与小盘',
    await page.evaluate(() => {
      const bars = [...document.querySelectorAll('#board [data-sw-step] rect')].map(r => r.getBBox());
      const crown = [...document.querySelectorAll('#board [data-sw-rig] > rect')].map(r => r.getBBox());
      const texts = [...document.querySelectorAll('#board [data-sw-rig] text')];
      const label = texts.find(t => t.textContent.includes('启动／暂停'));
      const small = texts.find(t => t.textContent.includes('小盘 min'));
      if (!label || !small || crown.length !== 3) return false;
      const lb = label.getBBox(), sb = small.getBBox();
      const noBarOverlap = crown.every(c => bars.every(b => c.y + c.height <= b.y || c.y >= b.y + b.height));
      return noBarOverlap && lb.y >= 102
        && sb.y >= 110 && sb.y + sb.height < 150 && sb.x >= 20 && sb.x + sb.width < 280;
    }));
  ok('6.1c 真点画面上的四步条与表冠按钮：一按→二停、三读、四归零都能点，且与下拉同源',
    src.includes('[data-sw-step-click]') && src.includes('[data-sw-crown]') && el.includes('data-sw-crown="toggle"')
    && await (async () => {
      await page.locator('#board rect[data-sw-crown="toggle"]').click(); await page.waitForTimeout(160);
      const b = await sw(page);
      const t2 = b.action === 'stop' && b.active[0] === 'stop';
      await page.locator('#board [data-sw-step-click="read"]').click(); await page.waitForTimeout(160);
      const a = await sw(page);
      const t1 = a.action === 'read' && a.showReading === '1' && a.active[0] === 'read';
      await page.locator('#board rect[data-sw-crown="reset"]').click(); await page.waitForTimeout(160);
      const c = await sw(page);
      const t3 = c.action === 'reset' && c.showReading === '0' && c.active[0] === 'reset';
      await sel(page, 'action', 'start'); await page.waitForTimeout(140);
      const d = await sw(page);
      return t1 && t2 && t3 && d.action === 'start' && d.active[0] === 'start';
    })());
  ok('6.1d 停表画面写明四步条与表冠都能点，提示不越界不压表冠',
    el.includes('data-sw-click-tip') && el.includes('data-sw-crown="toggle"')
    && await page.evaluate(() => {
      const t = document.querySelector('#board [data-sw-click-tip]');
      const crown = document.querySelector('#board rect[data-sw-crown="toggle"]');
      if (!t || !crown) return false;
      const b = t.getBBox(), c = crown.getBBox();
      return t.textContent.includes('点上面的彩色框或表冠按钮可操作')
        && b.x >= 20 && b.x + b.width < 240 && b.y >= 104 && b.y + b.height < 124
        && b.x + b.width < c.x - 20
        && crown.getAttribute('style').includes('cursor:pointer');
    }));
  ok('6.1e 放大复核：表冠按钮上的「启动／暂停」「归零」文字都落在按钮框里，不左右顶出框',
    await page.evaluate(() => {
      const crown = [...document.querySelectorAll('#board [data-sw-crown]')];
      if (crown.length !== 2) return false;
      return crown.every(c => {
        const r = c.getBBox();
        /* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 按钮文字只认紧跟在 rect 后面的那一个 text，别误抓四步条里的「四归零」 */
        const label = c.nextElementSibling;
        if (!label || label.tagName !== 'text') return false;
        if (!(c.getAttribute('data-sw-crown') === 'toggle'
          ? label.textContent.includes('启动／暂停') : label.textContent.includes('归零'))) return false;
        const b = label.getBBox();
        return b.x >= r.x + 2 && b.x + b.width <= r.x + r.width - 2
          && b.y >= r.y && b.y + b.height <= r.y + r.height + 1;
      });
    }));
  const w0 = await sw(page);
  ok('6.2 首屏停在「一按 启动」：不提前亮出读数，盘面分度值按教材给',
    w0.action === 'start' && w0.active.length === 1 && w0.active[0] === 'start'
    && w0.canRead === '0' && w0.showReading === '0'
    && w0.bigDiv === 0.1 && w0.smallDiv === 0.5 && w0.noEst === '1'
    && w0.notice.includes('不是实测'));
  await sel(page, 'action', 'stop'); await page.waitForTimeout(120);
  const wStop = await sw(page);
  ok('6.3 二停：指针停住但读数牌仍不提前公布答案',
    wStop.action === 'stop' && wStop.canRead === '1' && wStop.showReading === '0');
  await sel(page, 'action', 'read'); await page.waitForTimeout(120);
  const wRead = await sw(page);
  ok('6.4 三读：亮出 18.8 s，状态栏写先小盘后大盘与半分钟判断',
    wRead.action === 'read' && wRead.showReading === '1' && wRead.display === '18.8 s'
    && wRead.status.includes('先读小盘再读大盘') && wRead.status.includes('不需要估读'));
  await sel(page, 'task', 'walk20'); await rng(page, 't', 78.8); await page.waitForTimeout(160);
  const w20 = await sw(page);
  ok('6.5 报告册 20 步累积法：小盘 1 min、大盘 18.8 s、每迈一步 3.94 s',
    w20.min === 1 && w20.sec === 18.8 && w20.half === '0'
    && w20.display === '1 min 18.8 s' && w20.per.includes('3.94'));
  await rng(page, 't', 48.8); await page.waitForTimeout(160);
  const wHalf = await sw(page);
  ok('6.6 分针过半分钟：大盘改读 48.8 s，秒针角度跟着换',
    wHalf.half === '1' && wHalf.sec === 48.8 && wHalf.display === '48.8 s'
    && Math.abs(wHalf.secAngle - (18.8 / 30 * 360 - 90)) < 0.2);
  await sel(page, 'halfTrap', 'ignore'); await page.waitForTimeout(120);
  const wTrap = await sw(page);
  ok('6.7 故意忽略半分钟：读数错回 18.8 s，画面写明应读 30～60 s',
    wTrap.sec === 18.8 && wTrap.error.includes('应读 30～60 s'));
  await sel(page, 'halfTrap', 'ok'); await sel(page, 'action', 'reset'); await page.waitForTimeout(120);
  const wReset = await sw(page);
  ok('6.8 四归零：秒针回零、读数牌收起、四步高亮回到归零',
    wReset.action === 'reset' && wReset.active.length === 1 && wReset.active[0] === 'reset'
    && Math.abs(wReset.secAngle + 90) < 0.2 && wReset.showReading === '0');
  ok('6.9 还没按停不许记录：猜完自动切到记录步，真点记录被闸门拦下并写明原因',
    src.includes("state.exp==='stopwatchMeasure'&&state.p.action==='start'")
    && await page.goto(file + '?exp=stopwatchMeasure').then(async () => {
      await page.waitForTimeout(260);
      const step1 = await page.locator('#stepTab1').getAttribute('aria-selected') === 'true';
      await page.locator('#inquirySteps .step-guess input').first().check();
      await page.waitForTimeout(160);
      const step2 = await page.locator('#stepTab2').getAttribute('aria-selected') === 'true';
      await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await page.waitForTimeout(160);
      const toast = await page.evaluate(() => document.querySelector('.toast,#toast')?.textContent || '');
      const dp = await page.locator('#dataPanel').textContent();
      return step1 && step2 && toast.includes('先按教材第二步「按停」') && dp.includes('还没有记录');
    }));

  // ============ 7. 目录深链、单课、按课时交付 ============
  await page.goto(single + '?exp=rulerMeasure'); await page.waitForTimeout(280);
  ok('7.1 按课时单文件深链：只 1 个实验页签、7 控件、装置在、元件库按主题收拢',
    await page.locator('#expTabs .exp-tab').count() === 1
    && await page.locator('#controls select,#controls input').count() === 7
    && (await lr(page)).rig
    && await page.locator('#buildPalette .pcell').count() === 4);
  await page.goto(single + '?exp=stopwatchMeasure'); await page.waitForTimeout(280);
  ok('7.2 同一份单文件换深链落到停表，按钮与读数同源',
    (await sw(page)).rig && await page.locator('#controls select,#controls input').count() === 4);
  await page.goto(toc); await page.waitForTimeout(260);
  const tocInfo = await page.evaluate(() => ({
    badge: document.querySelector('#entryBadge').textContent,
    footer: document.querySelector('.footer').textContent,
    first: (() => { const b = document.querySelector('[data-chapter="第一章"]'); return !!b; })()
  }));
  ok('7.3 目录标识 125 个实验、隐藏页脚仍藏、证据文字在',
    tocInfo.badge.includes('125 个实验') && tocInfo.footer.includes('实验 用刻度尺测量长度')
    && tocInfo.footer.includes('〔人教社《探究实践 报告册》活动 1·中〕') && tocInfo.first);
  await page.click('[data-chapter="第一章"]'); await page.waitForTimeout(240);
  const sec11 = await page.evaluate(() => {
    const t = document.body.innerText;
    return { hasR: t.includes('用刻度尺测量长度'), hasS: t.includes('用秒表测量时间'),
      hasDone: t.includes('2 个已做'), hasGap: /用刻度尺测量长度\s*还没做/.test(t) };
  });
  ok('7.4 1.1 节真点开：两课都标已做、2 个已做、不再是「还没做」卡',
    sec11.hasR && sec11.hasS && sec11.hasDone && !sec11.hasGap, JSON.stringify(sec11));

  // ============ 8. 做中学闭环、旧页零退化、手机端 ============
  await page.goto(file + '?exp=rulerMeasure'); await page.waitForTimeout(280);
  await page.locator('#inquirySteps .step-guess input').first().check(); await page.waitForTimeout(140);
  await sel(page, 'division', 'cm'); await rng(page, 'repeat', 3);
  await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await page.waitForTimeout(140);
  await sel(page, 'place', 'tilt'); await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await page.waitForTimeout(140);
  const dp = await page.locator('#dataPanel').textContent();
  ok('8.1 记录表按 EXP_KINDS 配置列教材步骤／测量对象／分度值／放尺／视线／记录／重复平均／错在哪',
    ['教材步骤', '测量对象', '分度值', '放尺', '视线', '这一组记录', '重复/平均', '错在哪']
      .every(k => dp.includes(k)));
  ok('8.2 记下规范组与错误对照两组后，记录表真出现两组数据',
    dp.includes('8.8 cm') && dp.includes('歪斜') && await page.locator('#dataPanel table tr').count() >= 2);
  ok('8.2b 放大复核：八列记录表走宽表横滑分支，表头与读数都是一行，不挤成竖排字',
    await page.evaluate(() => {
      const dp = document.querySelector('#dataPanel'), sc = dp.querySelector('[data-rec-scroll]');
      const th = [...dp.querySelectorAll('th')], td = [...dp.querySelectorAll('td')];
      const kv = dp.querySelector('.kv');
      return !!sc && Number(sc.getAttribute('data-rec-cols')) === 8
        && sc.scrollWidth > sc.clientWidth && th.length === 9
        && th.every(x => x.getBoundingClientRect().height < 28)
        && td.every(x => x.getBoundingClientRect().height < 28)
        && (kv?.getAttribute('style') || '').includes('display:block')
        && !!dp.querySelector('[data-rec-scroll-tip]');
    }));
  ok('8.3 结论闸门接内核：只记一组不提示写结论，仍需学生自己写',
    await page.evaluate(() => {
      const E = window.MechanicsEngine;
      return E.measureConclusionReady('rulerMeasure', [{ recordOk: true, division: 'mm', repeat: 1 }]) === false;
    }) && (await page.locator('#reportBtn').count()) === 1);
  await page.goto(file + '?exp=gravity'); await page.waitForTimeout(220);
  ok('8.4 旧页零退化：换回重力与质量、速度页仍无页面错误',
    await page.locator('#board .comp').count() > 0
    && await page.goto(file + '?exp=speed').then(async () => {
      await page.waitForTimeout(200);
      return await page.locator('#board .comp').count() > 0;
    }));
  ok('8.5 全过程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 4).join(' | '));
  const m = await browser.newPage({ viewport: { width: 390, height: 780 } });
  await m.goto(file + '?exp=rulerMeasure'); await m.waitForTimeout(260);
  ok('8.6 390px 手机端：装置、控件、记录按钮都在且无横向溢出',
    await m.locator('#board [data-lr-rig]').count() === 1
    && await m.locator('#controls select,#controls input').count() === 7
    && await m.locator('#recBtn').count() === 1
    && await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  await m.close();

  console.log('\n结果：' + (fail ? 'FAIL' : 'ALL PASS') + '  ' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
