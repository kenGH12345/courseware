/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 第八十节专项：人教版 2024 八上 5.1《透镜》演示「两种透镜对光的作用」＋想想做做、
//                5.2《生活中的透镜》演示「观察投影仪」——教材依据 / 内核 / 画法 / 配置化 / 做中学 / 旧页零退化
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
const scene = (p, k) => p.click('[data-scene="' + k + '"]');
const rec = async p => { await p.click('#stepTab2'); await p.waitForTimeout(120); return p.click('#recBtn'); };
const sel = (p, s, v) => p.selectOption(s, v);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file);
  await page.waitForTimeout(240);
  const eng = read('optics-engine.js'), el = read('optics-elements.js'),
        html = read('光学实验台.html'), tocS = read('初中物理实验室.html');

  // ============ 1. 教材依据与证据分级 ============
  ok('1.1 内核写明两课的教材版本、章节与演示名称',
    eng.includes('人教版 2024 八上 5.1《透镜》') && eng.includes('演示 两种透镜对光的作用')
    && eng.includes('人教版 2024 八上 5.2《生活中的透镜》') && eng.includes('演示「观察投影仪」'));
  ok('1.2 5.1 教材原文四段：两步演示／会聚发散／焦点焦距／想想做做太阳光',
    ['让平行于透镜主光轴的几束光射向凸透镜','凸透镜对光有会聚作用，凹透镜对光有发散作用',
     '凸透镜两侧各有一个焦点，两侧的两个焦距相等','凸透镜的焦距越小，对光的会聚作用越强',
     '纸上出现一个很小、很亮的光斑','用刻度尺测量纸到凸透镜的距离即为焦距'].every(k => eng.includes(k)));
  ok('1.3 5.1 的三条特殊光线、虚焦点与「反向延长线画虚线」都写进内核',
    eng.includes('三条特殊光线') && eng.includes('虚焦点') && eng.includes('反向延长线必须画虚线')
    && eng.includes('会聚不等于「一定交于一点」'));
  ok('1.4 5.2 教材原文三步：取下平面镜天花板成像／平面镜改光路／投影片倒放',
    ['把投影仪上的平面镜（反光镜）取下','在天花板上就能得到投影片上图案清晰的像',
     '通过平面镜改变光的传播方向','倒立放置投影片，可以在屏幕上看到正立的像',
     '投影片离镜头越近，像到镜头的距离越远'].every(k => eng.includes(k)));
  ok('1.5 5.2 镜头＝凸透镜、屏幕＝光屏、倒立放大实像、f＜u＜2f 都进内核',
    eng.includes('镜头相当于一个凸透镜') && eng.includes('屏幕相当于光屏')
    && eng.includes('倒立、放大的实像') && eng.includes('物距大于一倍焦距小于二倍焦距')
    && eng.includes('平面镜的作用是改变光的传播方向，不是成像'));
  ok('1.6 两课的示意像素与教材数据分开标注，画面如实写「不是教材数据、不是实测」',
    eng.includes('不是教材数据、不是实测') && el.includes('data-la-notice') && el.includes('data-pj-notice')
    && html.includes('OpticsEngine.LENS_ACTION_VIEW.demo') && html.includes('OpticsEngine.PROJECTOR_VIEW.demo'));
  ok('1.7 目录隐藏页脚按规范性教材／教案／本项目工程判断／实测四级写证据',
    tocS.includes('人教版 2024 八上 5.1《透镜》「演示 两种透镜对光的作用」')
    && tocS.includes('人教版 2024 八上 5.2《生活中的透镜》「观察投影仪」')
    && tocS.includes('〔教材配套教案／导学案·中〕') && tocS.includes('〔本项目工程判断·弱〕')
    && tocS.includes('待补演示由 69 条减到 67 条'));

  // ============ 2. 物理内核：纯函数、一帧只算一份 ============
  const K = await page.evaluate(() => {
    const O = OpticsEngine;
    const L = q => { const x = O.lensActionFrame(q); return {
      f: x.f, focusX: x.focusX, focusKind: x.focusKind, bend: x.bend, alias: x.alias,
      rays: x.rays.length, ext: x.rays.filter(r => r.kind === 'extension').length,
      flow: x.rays.filter(r => r.flow).length, minBright: x.minBright, spotR: x.spotR,
      screenX: x.screenX, curve: x.curve.length, hasExtension: x.hasExtension,
      needOtherFocus: x.needOtherFocus, otherFocusX: x.otherFocusX, demo: x.demo }; };
    const P = q => { const x = O.projectorFrame(q); return {
      u: x.u, v: x.v, m: x.m, lensY: x.lensY, screenX: x.screenX, imageH: x.imageH,
      rays: x.rays.length, betweenFU: x.betweenFU, imageKind: x.imageKind,
      screenUpright: x.screenUpright, screenMount: x.screenMount, filmName: x.filmName,
      mirrorRole: x.mirrorRole, curve: x.curve.length, demo: x.demo,
      imageY: x.imageY, mirrorRays: x.mirrorRays, ceilingRays: x.ceilingRays,
      reflectionC: x.reflectionC, imagePoints: x.imagePoints,
      toMirror: x.rays.filter(r => r.stage === 'mirror').map(r => r.to),
      outRays: x.rays.filter(r => r.stage === 'out'),
      ceilingSegs: x.rays.filter(r => r.stage === 'ceiling'),
      bands: [...new Set(x.rays.map(r => r.band))].length,
      lastRayY: x.rays[x.rays.length - 1].to[1] }; };
    return {
      cvx: L({ lens: 'convex', spec: 'thick' }), thin: L({ lens: 'convex', spec: 'thin' }),
      ccv: L({ lens: 'concave' }), center: L({ lens: 'convex', ray: 'center' }),
      focus: L({ lens: 'convex', ray: 'focus' }), ccvFocus: L({ lens: 'concave', ray: 'focus' }),
      sun: L({ lens: 'convex', screen: 'focus', sun: true }),
      nearScreen: L({ lens: 'convex', screen: 'near' }), ccvScreen: L({ lens: 'concave', screen: 'focus' }),
      pjNear: P({ lensDist: 'near' }), pjMid: P({ lensDist: 'mid' }), pjFar: P({ lensDist: 'far' }),
      pjOff: P({ mirror: 'off' }), pjInvert: P({ film: 'inverted' }),
      laReadyEmpty: O.lensActionConclusionReady([]),
      laReadyFull: O.lensActionConclusionReady([
        { lens: 'convex', ray: 'parallel', minBright: false }, { lens: 'concave', ray: 'parallel', minBright: false },
        { lens: 'convex', ray: 'parallel', minBright: true }]),
      pjReadyEmpty: O.projectorConclusionReady([]),
      pjReadyFull: O.projectorConclusionReady([
        { lensDist: 'near', mirror: 'on', film: 'upright' }, { lensDist: 'far', mirror: 'off', film: 'inverted' }])
    };
  });
  ok('2.1 凸透镜会聚／凹透镜发散，别名与偏折方向由同一帧给出',
    K.cvx.bend.includes('会聚') && K.cvx.alias === '会聚透镜' && K.cvx.focusKind === 'real'
    && K.ccv.bend.includes('发散') && K.ccv.alias === '发散透镜' && K.ccv.focusKind === 'virtual');
  ok('2.2 实焦点在像侧、虚焦点在物侧，凹透镜虚焦点靠反向延长虚线',
    K.cvx.focusX > 430 && K.ccv.focusX < 430 && K.ccv.ext === 2 && K.ccv.hasExtension
    && K.cvx.ext === 0 && !K.cvx.hasExtension);
  ok('2.3 焦距越小会聚越强：鼓一些 f 更小、焦点更近，偏折示意量更大',
    K.cvx.f < K.thin.f && K.cvx.focusX < K.thin.focusX
    && 62 / K.cvx.f > 62 / K.thin.f);
  ok('2.4 焦点后继续发散，落实教材「会聚不等于一定交于一点」',
    K.cvx.rays === 8 && K.cvx.flow === 8);
  ok('2.5 三条特殊光线：过光心方向不变、过焦点出射平行主轴、反向延长只给凹透镜',
    K.center.rays === 3 && K.focus.rays === 6 && K.focus.ext === 0
    && K.focus.needOtherFocus && K.focus.otherFocusX < 430 && K.ccvFocus.ext === 3);
  ok('2.6 想想做做：太阳光＋白纸移到焦点才有很小很亮的光斑；凹透镜永远接不到',
    K.sun.minBright && K.sun.spotR === 3 && K.sun.screenX === K.sun.focusX
    && !K.nearScreen.minBright && K.nearScreen.spotR > 3 && !K.ccvScreen.minBright);
  ok('2.7 两课各有一份 25 点曲线，画面／读数／判据同源',
    K.cvx.curve === 25 && K.pjMid.curve === 25 && html.includes('lensActionFrameNow()')
    && html.includes('projectorFrameNow()'));
  ok('2.8 5.2 三档都满足 f＜u＜2f、成倒立放大实像',
    [K.pjNear, K.pjMid, K.pjFar].every(x => x.betweenFU && x.imageKind === '倒立、放大的实像'));
  ok('2.9 镜头离投影片越近，像距越远、放大倍数越大、屏幕越远、像越高',
    K.pjNear.u < K.pjMid.u && K.pjMid.u < K.pjFar.u
    && K.pjNear.v > K.pjMid.v && K.pjMid.v > K.pjFar.v
    && K.pjNear.m > K.pjMid.m && K.pjMid.m > K.pjFar.m
    && K.pjNear.screenX > K.pjMid.screenX && K.pjMid.screenX > K.pjFar.screenX
    && K.pjNear.imageH > K.pjMid.imageH && K.pjNear.lensY > K.pjMid.lensY);
  ok('2.10 取下平面镜时光真的射向天花板，装回时平面镜只改变光的传播方向',
    K.pjOff.screenMount === '天花板' && K.pjOff.ceilingRays === 6 && K.pjOff.lastRayY === 88
    && K.pjMid.mirrorRays === 6 && K.pjMid.ceilingRays === 0
    && K.pjMid.screenMount === '屏幕（墙壁）' && K.pjMid.mirrorRole === '改变光的传播方向');
  ok('2.13 装回平面镜后有六条折向屏幕的光线，反射点都在 45° 镜面 x+y=C 上',
    K.pjMid.mirrorRays === 6 && K.pjMid.rays === 19 && K.pjMid.bands === 3
    && K.pjMid.toMirror.length === 6
    && K.pjMid.toMirror.every(p => Math.abs(p[0] + p[1] - K.pjMid.reflectionC) < 0.2)
    && K.pjMid.outRays.every(r => Math.abs(r.to[0] - K.pjMid.screenX) < 0.2),
    JSON.stringify({ rays: K.pjMid.rays, out: K.pjMid.mirrorRays, R: K.pjMid.toMirror.slice(0, 2) }));
  ok('2.14 三组光线各自会聚到屏幕上一个像点，像高与会聚点分布同源',
    K.pjMid.imagePoints.length === 3
    && K.pjMid.imagePoints.every(p => Math.abs(p.x - K.pjMid.screenX) < 0.2)
    && Math.min(...K.pjMid.imagePoints.map(p => p.y)) === K.pjMid.imageY - K.pjMid.imageH / 2
    && Math.max(...K.pjMid.imagePoints.map(p => p.y)) === K.pjMid.imageY + K.pjMid.imageH / 2
    && K.pjNear.imageH > K.pjMid.imageH
    && Math.max(...K.pjNear.imagePoints.map(p => p.y)) - Math.min(...K.pjNear.imagePoints.map(p => p.y)) === K.pjNear.imageH);
  ok('2.15 投影片倒放时像点上下互换，但不改物距／像距／放大倍数',
    K.pjInvert.imagePoints.map(p => p.y).join() === K.pjMid.imagePoints.map(p => p.y).reverse().join()
    && K.pjInvert.mirrorRays === 6);
  ok('2.16 取下平面镜也有六条多路光线，会聚到天花板上三个像点（不是只剩一条）',
    K.pjOff.ceilingRays === 6 && K.pjOff.imagePoints.length === 3
    && K.pjOff.imagePoints.every(p => p.y === 88)
    && K.pjOff.ceilingSegs.every(r => r.to[1] === 88)
    && K.pjOff.imageH === Math.max(...K.pjOff.imagePoints.map(p => p.x)) - Math.min(...K.pjOff.imagePoints.map(p => p.x)));
  ok('2.11 投影片倒放屏幕上的像才正立，且不改物距／像距／放大倍数',
    K.pjInvert.screenUpright && K.pjInvert.filmName === '投影片倒放'
    && !K.pjMid.screenUpright && K.pjInvert.m === K.pjMid.m && K.pjInvert.v === K.pjMid.v);
  ok('2.12 结论闸门只认教材要求的对照组，不认只记一组／只换一档',
    !K.laReadyEmpty && K.laReadyFull && !K.pjReadyEmpty && K.pjReadyFull
    && !await page.evaluate(() => OpticsEngine.lensActionConclusionReady([{ lens: 'convex', ray: 'parallel', minBright: true }]))
    && !await page.evaluate(() => OpticsEngine.projectorConclusionReady([{ lensDist: 'near', mirror: 'on', film: 'inverted' }])));

  // ============ 3. 元件画法层：配置化注册、复用、几何一致 ============
  ok('3.1 十套整页装置是元件注册表的一行注册，键与实验键一致',
    ["registerElement('lensAction'", "registerElement('projector'", "registerElement('eyeVision'",
      "registerElement('straightLine'", "registerElement('diffuse'", "registerElement('coinReappear'",
      "registerElement('scatter'", "registerElement('reflect'", "registerElement('mirror'", "registerElement('pinhole'"]
      .every(k => el.includes(k)) && await page.evaluate(() => Object.keys(OpticsElements.TYPES).length === 10));
  ok('3.2 paintBoard 按注册表分发，宿主不写画法分支',
    el.includes('function paintBoard(F,kind)') && el.includes('TYPES[kind')
    && html.includes("OpticsElements.paintBoard(lensActionFrameNow(),'lensAction')")
    && html.includes("OpticsElements.paintBoard(projectorFrameNow(),'projector')"));
  ok('3.3 元件库图标与整页画法同源，渐变 id 各用自己的命名空间',
    el.includes('function icon(key,ns)') && el.includes('id="la-glass"') && el.includes('id="pj-lens"')
    && el.includes('url(#la-glass)') && el.includes('url(#pj-lens)'));
  ok('3.4 不把整页装置塞进自由搭建的光路追踪（原有七种元件一个不少）',
    !html.includes('BUILD_TYPES.lensAction') && !html.includes('BUILD_TYPES.projector')
    && await page.locator('#buildPalette .pcell').count() === 7);
  ok('3.5 真实光线带方向箭头与流动 class，辅助虚线不带流动',
    await page.evaluate(() => {
      const O = OpticsEngine;
      const marks = [O.lensActionFrame({ lens: 'concave' }), O.projectorFrame({})];
      return marks.every(F => F.rays.filter(r => r.kind === 'primary').every(r => r.flow))
        && marks.every(F => F.rays.filter(r => r.kind === 'extension').every(r => !r.flow));
    }));

  // ============ 4. 目录归位与深链 ============
  const tp = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const terrs = [];
  tp.on('pageerror', e => terrs.push(String(e)));
  await tp.goto(toc);
  await tp.waitForTimeout(220);
  const tocInfo = await tp.evaluate(() => ({
    badge: document.querySelector('#entryBadge').textContent.trim(),
    la: !!E.lensAction && E.lensAction.f === 'op' && E.lensAction.k === 'lensAction',
    pj: !!E.projector && E.projector.f === 'op' && E.projector.k === 'projector',
    sec51: JSON.stringify(C.find(c => c.no === '第五章').s.find(x => x.no === '5.1')),
    sec52: JSON.stringify(C.find(c => c.no === '第五章').s.find(x => x.no === '5.2')),
    count: Object.keys(E).length,
    gap: (() => { let n = 0; C.forEach(c => c.s.forEach(x => n += (x.gap || []).length)); return n; })()
  }));
  ok('4.1 目录 E 表、5.1／5.2 归位与标识同步：125 个已做、待补 0 条',
    tocInfo.la && tocInfo.pj && tocInfo.count === 125 && tocInfo.badge.includes('125 个实验')
    && tocInfo.sec51.includes('lensAction') && tocInfo.sec52.includes('projector')
    && tocInfo.gap === 0, JSON.stringify(tocInfo));
  ok('4.2 两条待补卡名从 gap 里清掉，不再显示「还没做」',
    !tocInfo.sec51.includes('平行光射向凸透镜和凹透镜') && !tocInfo.sec52.includes('投影仪成像原理')
    && tocInfo.sec51.includes('"gap":[]') && tocInfo.sec52.includes('"gap":[]'));
  ok('4.3 E 表 w 只给「按哪几步看什么」，不先印结论',
    tocS.includes('先让平行于主光轴的几束光射向凸透镜')
    && tocS.includes('先取下平面镜、把投影片放载物台上')
    && !/lensAction:\{[^}]*w:'[^']*会聚透镜/.test(tocS));
  await tp.close();
  for (const [k, name] of [['lensAction', '平行光射向凸透镜和凹透镜'], ['projector', '投影仪成像原理']]) {
    const deep = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const derrs = [];
    deep.on('pageerror', e => derrs.push(String(e)));
    await deep.goto(file + '?exp=' + k);
    await deep.waitForTimeout(220);
    ok('4.' + (k === 'lensAction' ? '4' : '5') + ' 目录深链落单课：只 1 个实验标签、3 关、讲解页只讲这一课',
      await deep.locator('.exp-tab').count() === 1 && await deep.locator('.quest').count() === 3
      && (await deep.locator('#view-learn .card h2').first().textContent()).includes(name)
      && await deep.evaluate(exp => state.exp === exp, k)
      && await deep.locator('#tocHomeLink').count() === 1 && derrs.length === 0);
    await deep.close();
  }

  // ============ 5. 宿主配置化接线 ============
  ok('5.1 十三课 35 关（33 关 + 两个观察任务），每个新实验正好三关且都要求自己写结论',
    await page.locator('.exp-tab').count() === 13 && await page.locator('.quest').count() === 35
    && ['q13','q14','q15','q16','q17','q18'].every(q => html.includes("{id:'" + q + "'"))
    && html.includes('q18:{q:'));
  ok('5.2 单课关卡与讲解页按配置表分发到两课',
    html.includes("lensAction:['q13','q14','q15'],projector:['q16','q17','q18']")
    && html.includes("lensAction:['平行光射向凸透镜和凹透镜'")
    && html.includes("projector:['投影仪成像原理'"));
  ok('5.3 两课状态与默认参数只写一次，重置／预设／单课都读它',
    html.includes('function defaultLA()') && html.includes('function defaultPJ()')
    && html.includes('if(state.exp===\'lensAction\')state.la=defaultLA()')
    && html.includes('if(state.exp===\'projector\')state.pj=defaultPJ()')
    && html.includes('laConvex:{exp:\'lensAction\',la:defaultLA()}')
    && html.includes('pjNear:{exp:\'projector\',pj:Object.assign(defaultPJ()'));
  ok('5.4 两套控件按配置转发，六个预设与六个新关卡一一对应',
    html.includes("if(state.exp==='lensAction')return renderLAControls(host)")
    && html.includes("if(state.exp==='projector')return renderPJControls(host)")
    && ['laConvex','laThin','laSunPreset','pjOn','pjOff','pjNear'].every(k => html.includes(k + ':{')));
  ok('5.5 记录表用配置表的 wide 五列，不把答案印进表头',
    html.includes("lensAction:{name:'两种透镜对光的作用（课本演示）',wide:true")
    && html.includes("projector:{name:'观察投影仪（课本演示）',wide:true")
    && html.includes('不是实测') && html.includes('都是课堂示意'));
  ok('5.6 结论引导接内核闸门，器材清单与状态栏都从同一帧读',
    html.includes('OpticsEngine.lensActionConclusionReady(rec)')
    && html.includes('OpticsEngine.projectorConclusionReady(rec)')
    && html.includes('function laStatusText(F)') && html.includes('function pjStatusText(F)')
    && html.includes('function gearList(){') && html.includes("if(state.exp==='lensAction'){"));

  // ============ 6. 5.1 真交互 ============
  await page.click('[data-exp="lensAction"]'); await page.waitForTimeout(160);
  ok('6.1 六个可点情景、四个下拉、一个太阳光开关，控件不多写死一遍',
    await page.locator('[data-scene]').count() === 6
    && await page.locator('#controls select').count() === 4
    && await page.locator('#laSun').count() === 1);
  const laGeo = () => page.evaluate(() => {
    const q = s => document.querySelector('#board ' + s);
    return { rig: q('[data-la-rig]')?.getAttribute('data-la-lens'),
      focus: q('[data-la-rig]')?.getAttribute('data-la-focus'),
      focusX: +q('[data-la-focus-mark]')?.getAttribute('data-la-focus-x'),
      shape: q('[data-la-lens-body]')?.getAttribute('data-la-shape'),
      rayMode: q('[data-la-rays]')?.getAttribute('data-la-ray-mode'),
      screen: q('[data-la-screen]')?.getAttribute('data-la-screen'),
      screenX: +q('[data-la-screen]')?.getAttribute('data-la-screen-x'),
      minBright: q('[data-la-screen]')?.getAttribute('data-la-min-bright'),
      arrows: document.querySelectorAll('#board [data-ray-arrow]').length,
      flow: document.querySelectorAll('#board line.ray-flow').length,
      dashed: [...document.querySelectorAll('#board line')].filter(l => l.getAttribute('stroke-dasharray') === '5 5').length,
      otherFocus: q('[data-la-focus-other]')?.getAttribute('data-la-focus-other-x'),
      notice: q('[data-la-notice]')?.textContent };
  });
  const gCvx = await laGeo();
  ok('6.2 凸透镜像：中间厚、实焦点、八条真光线带箭头与流动、无辅助虚线',
    gCvx.rig === 'convex' && gCvx.focus === 'real' && gCvx.shape === 'convex'
    && gCvx.arrows === 8 && gCvx.flow === 8 && gCvx.dashed === 0, JSON.stringify(gCvx));
  await scene(page, 'la-ccv'); await page.waitForTimeout(140);
  const gCcv = await laGeo();
  ok('6.3 凹透镜像：中间薄、焦点在物侧、反向延长虚线两条且不带流动',
    gCcv.rig === 'concave' && gCcv.focus === 'virtual' && gCcv.shape === 'concave'
    && gCcv.focusX < 430 && gCcv.dashed === 2 && gCcv.flow === 6
    && gCcv.arrows === 6, JSON.stringify(gCcv));
  await scene(page, 'la-thin'); await page.waitForTimeout(140);
  ok('6.4 换扁一些的凸透镜，焦点真的往远处移（焦距变大）',
    await page.evaluate(() => state.la.spec === 'thin') && (await laGeo()).focusX > gCvx.focusX);
  await scene(page, 'la-sun'); await page.waitForTimeout(140);
  const gSun = await laGeo();
  ok('6.5 想想做做：白纸移到焦点、光斑很小很亮、太阳光可看作平行光',
    await page.evaluate(() => state.la.sun === true)
    && gSun.screenX === gSun.focusX && gSun.minBright === '1'
    && (await page.locator('#status').textContent()).includes('很小、很亮'));
  await scene(page, 'la-focus'); await page.waitForTimeout(140);
  const gFocus = await laGeo();
  ok('6.6 过焦点那组：物侧焦点标出来、没有多余的灰色虚线叠在实光线上',
    gFocus.rayMode === 'focus' && +gFocus.otherFocus < 430 && gFocus.dashed === 0);
  await sel(page, '#laRay', 'center'); await page.waitForTimeout(140);
  ok('6.7 下拉切特殊光线与点情景同源，一帧只算一份',
    await page.evaluate(() => state.la.ray === 'center')
    && (await laGeo()).rayMode === 'center'
    && await page.evaluate(() => readings().ray === 'center'));
  ok('6.8 底部示意说明完整显示，没被裸 < 号截断且不是实测口径',
    (await page.locator('#board [data-la-notice]').textContent()).includes('不是教材数据、不是实测'));
  const stCenter = await page.locator('#status').textContent();
  ok('6.9 过光心那组不说「向主光轴靠拢」，如实写传播方向不变，焦点另作标注',
    stCenter.includes('传播方向不变') && stCenter.includes('本组光线不经过它')
    && !stCenter.includes('过光心的光射向凸透镜后向主光轴靠拢'), stCenter);
  await scene(page, 'la-focus'); await page.waitForTimeout(130);
  const stFocus = await page.locator('#status').textContent();
  ok('6.10 过焦点那组写「折射后平行于主光轴」，不把透镜的整体作用套到单束光上',
    stFocus.includes('折射后平行于主光轴') && stFocus.includes('凸透镜对光有会聚作用')
    && !stFocus.includes('过物侧焦点的光射向凸透镜后'), stFocus);

  // ============ 7. 5.2 真交互 ============
  await page.click('[data-exp="projector"]'); await page.waitForTimeout(160);
  ok('7.1 五个可点情景、三个下拉，课本演示顺序就是按钮顺序',
    await page.locator('[data-scene]').count() === 5
    && await page.locator('#controls select').count() === 3
    && (await page.locator('[data-scene]').allTextContents()).join('|').includes('取下平面镜'));
  const pjGeo = () => page.evaluate(() => {
    const q = s => document.querySelector('#board ' + s);
    return { mirror: q('[data-pj-rig]')?.getAttribute('data-pj-mirror'),
      film: q('[data-pj-rig]')?.getAttribute('data-pj-film'),
      dist: q('[data-pj-rig]')?.getAttribute('data-pj-lens-dist'),
      filmDir: +q('[data-pj-film-mark]')?.getAttribute('data-pj-film-dir'),
      lensY: +q('[data-pj-lens]')?.getAttribute('data-pj-lens-y'),
      screenX: +q('[data-pj-screen]')?.getAttribute('data-pj-screen-x'),
      imageH: +q('[data-pj-image]')?.getAttribute('data-pj-image-h'),
      imageY: +q('[data-pj-image]')?.getAttribute('data-pj-image-y'),
      upright: q('[data-pj-image]')?.getAttribute('data-pj-image-upright'),
      outRays: +q('[data-pj-rays]')?.getAttribute('data-pj-out-rays'),
      ceilingRays: +q('[data-pj-rays]')?.getAttribute('data-pj-ceiling-rays'),
      screenRays: +q('[data-pj-screen]')?.getAttribute('data-pj-screen-rays'),
      lines: document.querySelectorAll('#board [data-pj-rays] line').length,
      flow: document.querySelectorAll('#board [data-pj-rays] line.ray-flow').length,
      tones: [...new Set([...document.querySelectorAll('#board [data-pj-rays] line')].map(l => l.getAttribute('stroke')))].length,
      focusPts: [...document.querySelectorAll('#board [data-pj-focus-point]')].map(c => ({
        x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), band: +c.getAttribute('data-pj-focus-point') })),
      ceilingRectW: +(q('[data-pj-ceiling] rect')?.getAttribute('width') || 0),
      frameImageH: OpticsEngine.projectorFrame(state.pj).imageH,
      ceiling: !!q('[data-pj-ceiling]'), mirrorEl: !!q('g[data-pj-mirror="1"]'),
      arrows: document.querySelectorAll('#board [data-ray-arrow]').length,
      step: q('[data-pj-phenomenon]')?.getAttribute('data-pj-step'),
      phenomenon: q('[data-pj-phenomenon]')?.textContent,
      notice: q('[data-pj-notice]')?.textContent };
  });
  const gOn = await pjGeo();
  ok('7.2 装回平面镜：剖面六件器材、屏幕、倒立放大实像、六路折向屏幕的真光线都在',
    gOn.mirror === 'on' && gOn.mirrorEl && !gOn.ceiling && gOn.screenX > 560
    && gOn.upright === '0' && gOn.outRays === 6 && gOn.screenRays === 6
    && gOn.lines === 19 && gOn.flow === 19 && gOn.arrows === 6
    && await page.locator('#board [data-pj-device]').count() === 1,
    JSON.stringify({ out: gOn.outRays, lines: gOn.lines, arrows: gOn.arrows }));
  ok('7.9 现象标题按教材步骤切换：取下平面镜时不写「平面镜改变光的传播方向」',
    gOn.step === 'mirror' && gOn.phenomenon.includes('平面镜改变光的传播方向')
    && await page.evaluate(() => {
      const s = OpticsElements.paintBoard(OpticsEngine.projectorFrame({ mirror: 'off' }), 'projector');
      return s.includes('data-pj-step="ceiling"') && s.includes('在天花板上成倒立、放大的实像')
        && !s.includes('平面镜改变光的传播方向');
    }));
  ok('7.8 屏幕上三个三色会聚点都在光屏白边上，分布与橙色像箭头同源',
    gOn.tones === 3 && gOn.focusPts.length === 3
    && gOn.focusPts.every(p => p.x === gOn.screenX)
    && Math.min(...gOn.focusPts.map(p => p.y)) === gOn.imageY - gOn.imageH / 2
    && Math.max(...gOn.focusPts.map(p => p.y)) === gOn.imageY + gOn.imageH / 2,
    JSON.stringify(gOn.focusPts));
  await scene(page, 'pj-off'); await page.waitForTimeout(140);
  const gOff = await pjGeo();
  ok('7.3 取下平面镜：镜面消失、天花板出现、六路光真的会聚到天花板上三个像点',
    gOff.mirror === 'off' && !gOff.mirrorEl && gOff.ceiling && gOff.ceilingRays === 6
    && gOff.lines === 13 && gOff.arrows === 6 && gOff.focusPts.length === 3
    && gOff.focusPts.every(p => p.y === 88)
    && gOff.ceilingRectW === gOff.frameImageH
    && await page.evaluate(() => OpticsEngine.projectorFrame(state.pj).rays.at(-1).to[1]
      === OpticsEngine.PROJECTOR_VIEW.ceilingY));
  await scene(page, 'pj-invert'); await page.waitForTimeout(140);
  const gInv = await pjGeo();
  ok('7.4 投影片倒放：箭头朝下、屏幕上的像正立、三色像点上下互换，且仍在载物台上方',
    gInv.film === 'inverted' && gInv.filmDir === -1 && gInv.upright === '1'
    && gInv.focusPts.map(p => p.y).join() === gOn.focusPts.map(p => p.y).reverse().join()
    && await page.evaluate(() => {
      const d = document.querySelector('#board [data-pj-film-mark] path').getAttribute('d');
      const ys = d.match(/-?\d+(\.\d+)?/g).map(Number).filter((_, i) => i % 2 === 1);
      return Math.min(...ys) >= 400 && Math.max(...ys) <= 430;
    }));
  await scene(page, 'pj-near'); await page.waitForTimeout(140);
  const gNear = await pjGeo();
  await scene(page, 'pj-far'); await page.waitForTimeout(140);
  const gFar = await pjGeo();
  ok('7.5 上下伸缩镜头：镜头下移、屏幕右移、像变高，三色会聚点跟着一起张开',
    gNear.lensY > gFar.lensY && gNear.screenX > gFar.screenX && gNear.imageH > gFar.imageH
    && gNear.dist === 'near' && gFar.dist === 'far'
    && Math.abs(Math.max(...gNear.focusPts.map(p => p.y)) - Math.min(...gNear.focusPts.map(p => p.y)) - gNear.imageH) < 0.2
    && Math.abs(Math.max(...gFar.focusPts.map(p => p.y)) - Math.min(...gFar.focusPts.map(p => p.y)) - gFar.imageH) < 0.2
    && gNear.outRays === 6 && gFar.outRays === 6);
  await sel(page, '#pjMirror', 'off'); await page.waitForTimeout(140);
  ok('7.6 下拉与情景同源：装回／取下都能改光路，读数区跟着变',
    await page.evaluate(() => state.pj.mirror === 'off' && readings().mirror === 'off')
    && (await page.locator('#status').textContent()).includes('天花板'));
  ok('7.7 底部示意说明两行完整，含 f＜u＜2f 且不冒充教材数据',
    (gOn.notice || '').includes('不是教材数据、不是实测') && (gOn.notice || '').includes('f＜u＜2f'));

  // ============ 8. 做中学闭环、旧页零退化、手机端 ============
  await page.click('[data-exp="lensAction"]'); await page.waitForTimeout(120);
  await page.evaluate(() => { state.records = []; state.conclusion = ''; recalc(); });
  for (const k of ['la-cvx', 'la-ccv', 'la-sun']) { await scene(page, k); await page.waitForTimeout(90); await rec(page); }
  const dp1 = await page.locator('#dataPanel').textContent();
  ok('8.1 5.1 记录表按配置列透镜／规格／特殊光线／焦点／最小最亮',
    ['透镜', '规格', '特殊光线', '焦点', '最小最亮'].every(k => dp1.includes(k))
    && await page.evaluate(() => state.records.length === 3)
    && await page.evaluate(() => OpticsEngine.lensActionConclusionReady(state.records)));
  ok('8.2 结论闸门放开后引导追问「量的是哪一段距离」，仍不替学生写结论',
    (await page.evaluate(() => conclusionPrompt('lensAction', state.records))).includes('量的是哪一段距离')
    && await page.evaluate(() => state.conclusion === ''));
  await page.click('[data-exp="projector"]'); await page.waitForTimeout(120);
  await page.evaluate(() => { state.records = []; state.conclusion = ''; recalc(); });
  for (const k of ['pj-off', 'pj-on', 'pj-invert', 'pj-near']) { await scene(page, k); await page.waitForTimeout(90); await rec(page); }
  const dp2 = await page.locator('#dataPanel').textContent();
  ok('8.3 5.2 记录表按配置列投影片／镜头／平面镜／像放大／屏幕像',
    ['投影片', '镜头', '平面镜', '像（示意放大）', '屏幕像'].every(k => dp2.includes(k))
    && await page.evaluate(() => OpticsEngine.projectorConclusionReady(state.records)));
  ok('8.4 图表轴标签接 EXPS 配置，先猜 → 记录 → 自己写结论不变',
    html.includes('猜想—测量—结论') && html.includes('q18:{q:')
    && dp2.includes('镜头到投影片（示意像素）')
    && await page.evaluate(() => InquiryCore && typeof InquiryCore.checkQuests === 'function'));
  ok('8.5 旧七课零退化：换回眼睛与眼镜、凸透镜成像、自由搭建仍无页面错误',
    await page.evaluate(() => { state.exp = 'eyeVision'; resetExp(); recalc(); return !!document.querySelector('#board [data-eye-rig]'); })
    && await page.evaluate(() => { state.exp = 'lens'; resetExp(); recalc(); return calc().status.text.includes('倒立'); })
    && await page.evaluate(() => { state.exp = 'build'; recalc(); return document.querySelectorAll('#buildPalette .pcell').length === 7; }));
  /* 等价迁移：光学课件已单文件化，不再保留 3 个外链；三块运行时脚本同位内联。 */
  ok('8.6 光学课件已单文件化，与力学打包交付同为「零外链 + 运行时脚本内联」口径',
    !/<script src=/.test(html)
    && html.includes('<script data-inline="optics-elements.js">')
    && html.includes('<script data-inline="optics-engine.js">')
    && html.includes('<script data-inline="inquiry-core.js">'));
  ok('8.7 全过程 0 页面错误', errs.length === 0 && terrs.length === 0, JSON.stringify([errs, terrs]));

  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  mob.on('pageerror', e => merrs.push(String(e)));
  await mob.goto(file + '?exp=lensAction');
  await mob.waitForTimeout(260);
  ok('8.8 手机端单课可操作：装置、控件、记录按钮都在且无横向溢出',
    await mob.locator('#board [data-la-rig]').count() === 1
    && await mob.locator('#controls select').count() === 4
    && await mob.locator('#recBtn').count() === 1
    && await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2)
    && merrs.length === 0);
  await mob.close();

  console.log('\n结果：' + (fail === 0 ? 'ALL PASS' : 'FAIL') + '  ' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
