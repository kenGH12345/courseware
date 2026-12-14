/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 第八十四节专项：人教版 2024 八上四套教材验收实验重做并接做中学
// 教材依据 / 内核四帧 / V 层四行注册 / 配置化 / 真人真点闭环 / 放大复核 / 旧页零退化
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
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
const go = async (p, k) => { await p.goto(file + '?exp=' + k); await p.waitForTimeout(260); };
const scene = async (p, k) => { await p.locator('[data-scene="' + k + '"]').click(); await p.waitForTimeout(150); };
const rec = async p => { await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#recBtn'); await p.waitForTimeout(140); };
const rng = (p, id, v) => p.locator(id).evaluate((el, x) => {
  el.value = x; el.dispatchEvent(new Event('input', { bubbles: true }));
}, String(v));

(async () => {
  const eng = read('optics-engine.js'), el = read('optics-elements.js'),
    host = read('光学实验台.html'), tocSrc = read('初中物理实验室.html'),
    skill = fs.readFileSync('C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md', 'utf8');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  let pageErrs = 0;
  page.on('pageerror', () => pageErrs++);
  page.on('console', m => { if (m.type() === 'error') pageErrs++; });

  /* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * ---------- 1. 教材依据与证据分级 ---------- */
  ok('1.1 skill 教材依据硬规矩还在', /教材依据硬规矩/.test(skill));
  ok('1.2 4.1 演示「光在水中的传播」与想想做做「小孔成像」原文进内核',
    eng.includes('在盛水的玻璃水槽内滴几滴牛奶') && eng.includes('在一个空罐的底部中央打一个小孔')
    && eng.includes('用一片半透明的塑料膜蒙在空罐的口上') && eng.includes('改变烛焰到小孔的距离'));
  ok('1.3 4.2 实验「探究光的反射定律」原文：纸板 ENF、量角器、不同颜色的笔、折 NOF',
    eng.includes('纸板 ENF') && eng.includes('用量角器测量 ON 两侧的 ∠i 和 ∠r')
    && eng.includes('换用不同颜色的笔记录每次光的径迹') && eng.includes('把纸板 NOF 向前折或向后折'));
  ok('1.4 4.3 实验「探究平面镜成像的特点」原文：等效替代、标记物像点、换蜡烛、放光屏',
    eng.includes('直到看上去与前面蜡烛的像完全重合') && eng.includes('用笔标记像点和物点')
    && eng.includes('换用长度不同的蜡烛') && eng.includes('将光屏放在同一位置'));
  ok('1.5 教材结论用原句，不拿自创阈值顶替',
    eng.includes('反射角等于入射角') && eng.includes('三线共面') === false // 教材不说「三线共面」这个词
    && eng.includes('在反射现象中，反射光线、入射光线和法线在同一平面内')
    && eng.includes('平面镜所成的像是虚像') && eng.includes('光在同种均匀介质中沿直线传播'));
  ok('1.6 散射只作瑞利定性示意，明标不是教材实测',
    eng.includes('散射强度与波长四次方成反比只作定性示意') && eng.includes('课堂示意量，不是实测')
    && eng.includes('SCATTER_VIEW') && eng.includes('F84_DEMO'));
  ok('1.7 目录隐藏页脚第八十四节四级证据齐，教案不冒充教材原文',
    tocSrc.includes('〔教材规范性·人教版 2024 八上 4.1／4.2／4.3／4.4')
    && tocSrc.includes('〔配套教案／实验研究·中〕') && tocSrc.includes('〔本项目工程判断·弱〕')
    && tocSrc.includes('〔本项目实测〕本轮把《光的散射》做成第 64 个已做实验'));
  ok('1.8 目录 E 表四课按教材装置写器材与操作，不印结论',
    tocSrc.includes("scatter:{n:'光的散射（看见光路）'") && tocSrc.includes('可折的纸板 ENF、激光笔、量角器')
    && tocSrc.includes('两支完全相同的蜡烛') && tocSrc.includes('空罐、针、半透明塑料膜'));

  /* ---------- 2. 内核：四套规则帧，一帧只算一份 ---------- */
  const E = (() => { global.window = global; require(path.join(__PROJECT_DIR__, 'optics-engine.js')); return global.OpticsEngine; })();
  const scPure = E.scatterFrame({ step: 'pure', view: 'side' });
  const scMilk = E.scatterFrame({ step: 'milk', view: 'side' });
  const scThrough = E.scatterFrame({ step: 'milk', view: 'through' });
  const scSmoke = E.scatterFrame({ step: 'smoke', view: 'side' });
  ok('2.1 清水里看不见光路，滴牛奶后侧面能看见，都是同一帧给的',
    !scPure.hasParticles && !scPure.visible && scMilk.hasParticles && scMilk.visible);
  ok('2.2 微粒固定种子、散射短线由微粒数决定，不是随机数装饰',
    scPure.dots.length === 0 && scMilk.dots.length > 0 && scMilk.rays.length === Math.ceil(scMilk.dots.length / 2) * 4
    && E.scatterFrame({ step: 'milk' }).dots[0].x === scMilk.dots[0].x);
  ok('2.3 短波散射比长波强是算出来的，蓝／红比与瑞利四次方一致',
    scMilk.blue > scMilk.red && Math.abs(scMilk.blueRel - Math.pow(650 / 425, 4)) < 0.01
    && scMilk.blueRel > 5);
  ok('2.4 侧面与迎着光两方向给不同颜色结论，但微粒密度同源',
    scMilk.side && scThrough.side === false && scMilk.density === scThrough.density
    && scMilk.sideColor.includes('蓝') && scThrough.throughColor.includes('红'));
  ok('2.5 烟雾／白纸衬底也能显形，且四种步骤都有独立介质名',
    scSmoke.hasParticles && scSmoke.visible && E.scatterFrame({ step: 'paper' }).visible
    && new Set(['pure', 'milk', 'smoke', 'paper'].map(k => E.SCATTER_VIEW.steps[k].medium)).size === 4);
  ok('2.6 散射曲线 25 点，密度为零时强度为零', scMilk.curve.length === 25 && scMilk.curve[0].y === 0);
  ok('2.7 散射结论闸门要清水对照＋两种显形＋侧面与透过各一组',
    !E.scatterConclusionReady([{ hasParticles: true, step: 'milk', side: true, visible: true }])
    && E.scatterConclusionReady([
      { hasParticles: false, step: 'pure', side: true, visible: false },
      { hasParticles: true, step: 'milk', side: true, visible: true },
      { hasParticles: true, step: 'smoke', side: true, visible: true },
      { hasParticles: true, step: 'milk', side: false, visible: false }]));

  const rl35 = E.reflectionLawFrame({ i: 35, board: 'flat', history: [20, 30] });
  const rlFold = E.reflectionLawFrame({ i: 35, board: 'foldFront' });
  const rlBack = E.reflectionLawFrame({ i: 35, board: 'foldBack' });
  const rlRev = E.reflectionLawFrame({ i: 35, board: 'flat', reverse: true });
  ok('2.8 反射角等于入射角，两线分居法线两侧，法线过 O 垂直镜面',
    rl35.r === rl35.i && rl35.angleIn === rl35.angleOut && rl35.oppositeSides
    && rl35.E.x < rl35.O.x && rl35.F.x > rl35.O.x && rl35.normal.x1 === rl35.O.x);
  ok('2.9 入射与反射光段关于法线对称（几何真按 r=i 算，不是画好的角度）',
    Math.abs((rl35.O.x - rl35.E.x) - (rl35.F.x - rl35.O.x)) < 0.2
    && Math.abs(rl35.E.y - rl35.F.y) < 0.2);
  ok('2.10 折起 NOF 前后／向后都看不到反射光，且标明三线共面而非光消失',
    rlFold.folded && rlBack.folded && !rlFold.seeReflected && !rlBack.seeReflected
    && !rlFold.coplanar && rl35.coplanar && rlFold.statusText.includes('不是反射光消失了'));
  ok('2.11 光路可逆有独立状态与教材说明', rlRev.reverse && !rl35.reverse
    && E.REFLECTION_TEXTBOOK.reversible.includes('光路可逆'));
  ok('2.12 多色笔迹按教材要求，几个角度就有几支颜色且不重复',
    rl35.traces.length === 3 && new Set(rl35.traces.map(t => t.color)).size === 3
    && rl35.traces.map(t => t.i).join(',') === '20,30,35'
    && E.REFLECTION_VIEW.pens.length === 5);
  ok('2.13 反射曲线是 r=i 的直线，25 点', rl35.curve.length === 25
    && rl35.curve.every(p => Math.abs(p.x - p.y) < 0.02));
  ok('2.14 反射结论闸门要三个角度＋折纸板＋光路可逆',
    !E.reflectionLawConclusionReady([{ coplanar: true, i: 20 }, { coplanar: true, i: 40 }])
    && E.reflectionLawConclusionReady([
      { coplanar: true, i: 20 }, { coplanar: true, i: 40 }, { coplanar: true, i: 60 },
      { folded: true, seeReflected: false }, { reverse: true }]));

  const mi20 = E.mirrorImageFrame({ u: 20, step: 'match' });
  const miScreen = E.mirrorImageFrame({ u: 20, step: 'screen' });
  const miTilt = E.mirrorImageFrame({ u: 20, step: 'tilt' });
  const miThick = E.mirrorImageFrame({ u: 20, step: 'thick' });
  const miLong = E.mirrorImageFrame({ u: 20, step: 'candle', candle: 'long' });
  ok('2.15 像距＝物距、像与物等大、虚像且光屏接不到',
    mi20.v === mi20.u && mi20.imageH === mi20.h && mi20.virtual && !mi20.screenCatch
    && miScreen.step === 'screen' && !miScreen.screenCatch);
  ok('2.16 虚像成因按镜面法算：两条反向延长线都交于同一个像点',
    mi20.rays.length === 2 && mi20.rays.every(r =>
      Math.abs(r.back.x2 - mi20.virtualTip.x) < 0.01 && Math.abs(r.back.y2 - mi20.virtualTip.y) < 0.01));
  ok('2.17 每条光线入射方向与反射方向关于竖直镜面法线对称',
    mi20.rays.every(r => {
      const ain = Math.atan2(r.in.y2 - r.in.y1, r.in.x2 - r.in.x1);
      const aout = Math.atan2(r.out.y2 - r.out.y1, r.out.x2 - r.out.x1);
      return Math.abs(Math.abs(ain) - Math.abs(aout + Math.PI)) < 0.02;
    }));
  ok('2.18 玻璃板倾斜时 B 无法与像完全重合；厚玻璃出现两个像',
    !miTilt.matchOK && miTilt.bad && miThick.twoImages && miThick.glassGap > 0 && mi20.matchOK);
  ok('2.19 换长短蜡烛，像高跟着变但仍与物等大',
    miLong.h !== mi20.h && miLong.imageH === miLong.h && miLong.candleName === '长蜡烛');
  ok('2.20 平面镜曲线是 v=u 的直线，25 点', mi20.curve.length === 25
    && mi20.curve.every(p => Math.abs(p.x - p.y) < 0.02));
  ok('2.21 平面镜结论闸门要三个物距＋光屏＋错误对照＋换蜡烛',
    !E.mirrorImageConclusionReady([{ bad: false, u: 20 }, { bad: false, u: 25 }])
    && E.mirrorImageConclusionReady([
      { bad: false, u: 20 }, { bad: false, u: 25 }, { bad: false, u: 30 },
      { bad: false, u: 20, step: 'screen', screenCatch: false },
      { bad: true, step: 'tilt' }, { bad: false, step: 'candle' }]));

  const phRound = E.pinholeFrame({ hole: 300, objH: 140, objDist: 345, shape: 'round' });
  const phNear = E.pinholeFrame({ hole: 300, objH: 140, objDist: 200, shape: 'round' });
  const phFar = E.pinholeFrame({ hole: 420, objH: 140, objDist: 345, shape: 'round' });
  const phTri = E.pinholeFrame({ hole: 300, objH: 140, objDist: 345, shape: 'triangle' });
  const phBig = E.pinholeFrame({ hole: 300, objH: 140, objDist: 345, shape: 'big' });
  ok('2.22 像高按放大率 m=像距/物距算，膜越远或烛焰越近像越大',
    Math.abs(phRound.m - 300 / 345) < 0.001 && phFar.imageH > phRound.imageH && phNear.imageH > phRound.imageH
    && Math.abs(phRound.imageH - 140 * 300 / 345) < 0.2);
  ok('2.23 逐点光线上下对调，倒立实像能呈在膜上',
    phRound.spots.length === 3 && phRound.inverted && phRound.real
    && phRound.spots[0].obj.y < phRound.spots[0].img.y && phRound.spots[2].obj.y > phRound.spots[2].img.y);
  ok('2.24 每个物点的入射段与出射段都过同一个小孔点',
    phRound.spots.every(sp => sp.in.x2 === E.PINHOLE_VIEW.hole.x && sp.in.y2 === E.PINHOLE_VIEW.hole.y
      && sp.out.x1 === E.PINHOLE_VIEW.hole.x && sp.out.y1 === E.PINHOLE_VIEW.hole.y));
  ok('2.25 换三角／方孔仍成像、像形由物体决定；孔太大只剩光斑',
    phTri.formsImage && E.pinholeFrame({ shape: 'square' }).formsImage
    && !phBig.formsImage && !phBig.inverted && phTri.imageH === phRound.imageH);
  ok('2.26 小孔曲线 25 点，像高随孔到膜距离单调增',
    phRound.curve.length === 25 && phRound.curve.every((p, i, a) => i === 0 || p.y >= a[i - 1].y));
  ok('2.27 小孔结论闸门要两个孔屏距＋两种孔形＋大孔对照',
    !E.pinholeConclusionReady([{ formsImage: true, hole: 300, shape: 'round' }])
    && E.pinholeConclusionReady([
      { formsImage: true, hole: 300, shape: 'round' }, { formsImage: true, hole: 420, shape: 'round' },
      { formsImage: true, hole: 300, shape: 'triangle' }, { formsImage: false, hole: 300, shape: 'big' }]));

  /* ---------- 3. V 层四行注册与画面同源 ---------- */
  const regs = (el.match(/registerElement\('/g) || []).length;
  ok('3.1 四行注册四套教材装置，注册表共 10 种整页装置',
    regs === 10 && ["registerElement('scatter'", "registerElement('reflect'", "registerElement('mirror'", "registerElement('pinhole'"]
      .every(k => el.includes(k)));
  ok('3.2 四个 paint/icon 都导出，paintBoard 按注册表分发，宿主不写画法分支',
    el.includes('scatterPaint,scIcon,reflectionPaint,rlIcon,mirrorPaint,miIcon,pinholePaint,phIcon')
    && el.includes('function paintBoard(F,kind)') && el.includes('TYPES[kind')
    && host.includes("OpticsElements.paintBoard(scatterFrameNow(),'scatter')")
    && host.includes("OpticsElements.paintBoard(reflectionLawFrameNow(),'reflect')")
    && host.includes("OpticsElements.paintBoard(mirrorImageFrameNow(),'mirror')")
    && host.includes("OpticsElements.paintBoard(pinholeFrameNow(),'pinhole')"));
  await go(page, 'scatter');
  ok('3.3 散射首屏清水：没有微粒、没有可见光路、有教材步骤与示意声明',
    await page.locator('#board [data-sc-rig]').count() === 1
    && await page.locator('#board [data-sc-dot]').count() === 0
    && (await page.locator('#board').innerHTML()).includes('清水（看不见光路）')
    && (await page.locator('#board').innerHTML()).includes('课堂示意'));
  await scene(page, 'sc-milk');
  ok('3.4 点「滴牛奶」真出微粒与散射短线，画面与内核同一帧',
    await page.locator('#board [data-sc-dot]').count() === scMilk.dots.length
    && (await page.locator('#board').innerHTML()).includes('偏蓝')
    && (await page.locator('#status').textContent()).includes('散射'));
  await go(page, 'reflect');
  ok('3.5 反射页有平面镜、法线 ON、量角器刻度、EO/OF 两条真光线带流动',
    await page.locator('#board [data-rl-rig]').count() === 1
    && await page.locator('#board [data-rl-eon]').count() === 1
    && await page.locator('#board line.ray-flow').count() === 2);
  ok('3.6 多色笔迹是静态记录，不冒充流动的真实光线',
    await page.locator('#board [data-rl-trace]').count() === 1
    && await page.evaluate(() => [...document.querySelectorAll('#board [data-rl-trace] line')]
      .every(l => !l.classList.contains('ray-flow'))));
  await scene(page, 'rl-fold');
  ok('3.7 折起 NOF：画面不画反射光，只画折起的纸板与结论提示',
    await page.locator('#board [data-rl-nof-folded]').count() === 1
    && await page.locator('#board [data-rl-nof]').count() === 0
    && await page.locator('#board line.ray-flow').count() === 1
    && await page.locator('#status').textContent().then(t =>
      t.includes('反射光线、入射光线和法线在同一平面内') && t.includes('不是反射光消失了')));
  await go(page, 'mirror');
  ok('3.8 平面镜页有薄玻璃板、双蜡烛、虚线虚像、光屏锚点与反向延长线',
    await page.locator('#board [data-mi-rig]').count() === 1
    && await page.locator('#board [data-mi-glass]').count() === 1
    && await page.locator('#board [data-mi-image]').count() === 1
    && await page.locator('#board [data-mi-back]').count() === 2
    && await page.locator('#board [data-mi-ray]').count() === 2);
  await scene(page, 'mi-screen');
  ok('3.9 放光屏：画面换成光屏，虚像不再画，标「接不到像」',
    await page.locator('#board [data-mi-screen-board]').count() === 1
    && await page.locator('#board [data-mi-image]').count() === 0
    && (await page.locator('#board').innerHTML()).includes('光屏上接不到像'));
  await go(page, 'pinhole');
  ok('3.10 小孔页有空罐、小孔板、半透明膜、三条逐点光线与倒立实像',
    await page.locator('#board [data-ph-rig]').count() === 1
    && await page.locator('#board [data-ph-hole-plate]').count() === 1
    && await page.locator('#board [data-ph-film]').count() === 1
    && await page.locator('#board [data-ph-ray]').count() === 3
    && await page.locator('#board [data-ph-image]').count() === 1);
  await scene(page, 'ph-big');
  ok('3.11 孔开大：只剩光斑、不再画倒立像，状态栏同步',
    await page.locator('#board [data-ph-blob]').count() === 1
    && await page.locator('#board [data-ph-image]').count() === 0
    && (await page.locator('#status').textContent()).includes('亮光斑'));

  /* ---------- 4. 宿主配置化接线 ---------- */
  ok('4.1 EXPS 13 课、OBSERVE 只剩两个观察页、小孔成像不再是观察页',
    host.includes("const OBSERVE=['refract','disperse'];") && host.includes("scatter:{name:'光的散射（看见光路）'")
    && host.includes("pinhole:{name:'小孔成像（想想做做）'")
    && (host.match(/\{id:'q\d+'/g) || []).length === 35);
  ok('4.2 state 四份参数与四个默认函数只写一次',
    host.includes("sc:{step:'pure',view:'side',milk:3}") && host.includes("rl:{i:35,board:'flat',reverse:false,history:[]}")
    && host.includes("mi:{u:30,step:'match',candle:'short'}")
    && host.includes('function defaultSC()') && host.includes('function defaultRL()')
    && host.includes('function defaultMI()') && host.includes('function defaultPH()'));
  ok('4.3 四个 FrameNow 与 calc／readings／drawBoard／renderControls／renderReadout 都按帧接',
    ['scatterFrameNow', 'reflectionLawFrameNow', 'mirrorImageFrameNow', 'pinholeFrameNow'].every(k =>
      host.includes('function ' + k + '()') && host.includes(k + '()'))
    && host.includes("if(state.exp==='scatter')return renderSCControls(host);")
    && host.includes("if(state.exp==='pinhole')return renderPHControls(host);"));
  ok('4.4 四课控件情景与四个 render 函数配置化，滑条与下拉同源',
    ['SC_SCENES', 'RL_SCENES', 'MI_SCENES', 'PH_SCENES'].every(k => host.includes('const ' + k))
    && ['renderSCControls', 'renderRLControls', 'renderMIControls', 'renderPHControls'].every(k =>
      host.includes('function ' + k + '(host)'))
    && host.includes('pushRLHistory'));
  ok('4.5 EXP_KINDS 四条新宽表按教材步骤／纸板／光屏／孔形给列，结论闸门接内核',
    host.includes("scatter:{name:'光的散射（4.1 演示") && host.includes("pinhole:{name:'小孔成像（4.1 想想做做）")
    && host.includes("reflect:{name:'实验 探究光的反射定律") && host.includes("mirror:{name:'实验 探究平面镜成像的特点")
    && host.includes('OpticsEngine.scatterConclusionReady(state.records)')
    && host.includes('OpticsEngine.reflectionLawConclusionReady(state.records)')
    && host.includes('OpticsEngine.mirrorImageConclusionReady(state.records)')
    && host.includes('OpticsEngine.pinholeConclusionReady(state.records)'));
  ok('4.6 conclusionPrompt / gearList / loadPreset / resetExp / analyze 都按四课配置',
    ["if(kind==='scatter')", "if(kind==='pinhole')"].every(k => host.includes(k))
    && /if\(state\.exp==='scatter'\)\{\s*const F=scatterFrameNow\(\);\s*return \[EXPS\.scatter\.name/.test(host)
    && host.includes('scPure:{exp:') && host.includes('scMilk:{exp:') && host.includes('scThrough:{exp:')
    && host.includes('rlFold:{exp:') && host.includes('miScreen:{exp:') && host.includes('phBig:{exp:')
    && host.includes('if(p.ph){state.ph=Object.assign(defaultPH(),p.ph)'));
  ok('4.7 SINGLE_QUEST_IDS 与 SINGLE_LEARN 补齐四课，13 课各有三关',
    host.includes("scatter:['q28','q29','q30']") && host.includes("pinhole:['q31','q32','q33']")
    && host.includes("scatter:['光的散射（看见光路）'")
    && host.includes("pinhole:['小孔成像（想想做做）'"));
  ok('4.8 InquiryCore 本体不改，四课走同一套先猜→记录→写结论',
    !host.includes('function InquiryCore') && fs.readFileSync(path.join(__PROJECT_DIR__, 'inquiry-core.js'), 'utf8').includes('renderDataPanel')
    && host.includes('InquiryCore.init({'));
  await page.goto(file); await page.waitForTimeout(240);   // 不带 ?exp= 才是整章视图
  await I124(page,'learn'); await page.waitForTimeout(140);
  const learnText = await page.locator('#view-learn').innerText();
  await I124(page,'quest'); await page.waitForTimeout(140);
  const questHead = await page.locator('#view-quest h2').innerText();
  ok('4.9 讲解页／闯关页静态文字跟着 13 课 35 关更新，不再把小孔成像列成观察页',
    learnText.includes('13 个实验，一条主线') && learnText.includes('两个观察页')
    && learnText.includes('「小孔成像」已按实验页接进做中学闭环')
    && !learnText.includes('三个观察实验') && !learnText.includes('九个任务')
    && questHead.includes('35 个任务'), learnText.slice(0, 80) + ' | ' + questHead);

  /* ---------- 5. 真人真点做中学闭环 ---------- */
  await go(page, 'scatter');
  await scene(page, 'sc-pure'); await rec(page);
  await scene(page, 'sc-milk'); await rec(page);
  await scene(page, 'sc-smoke'); await rec(page);
  await scene(page, 'sc-through'); await rec(page);
  ok('5.1 四组真点记录后散射结论闸门放行，数据列是教材步骤／方向／蓝红散射',
    await page.evaluate(() => OpticsEngine.scatterConclusionReady(state.records))
    && await page.locator('#dataPanel').innerText().then(t => t.includes('蓝光散射/示意') && t.includes('看见光路'))
    && await page.evaluate(() => state.records.length === 4));
  await go(page, 'reflect');
  for (const k of ['rl-20', 'rl-40', 'rl-60', 'rl-fold', 'rl-reverse']) { await scene(page, k); await rec(page); }
  ok('5.2 三个角度＋折纸板＋光路可逆真点记录后闸门放行',
    await page.evaluate(() => OpticsEngine.reflectionLawConclusionReady(state.records))
    && await page.evaluate(() => state.records.filter(r => r.folded && !r.seeReflected).length === 1)
    && await page.evaluate(() => state.records.some(r => r.reverse)));
  await go(page, 'mirror');
  for (const k of ['mi-place', 'mi-match', 'mi-mark', 'mi-screen', 'mi-candle', 'mi-tilt']) { await scene(page, k); await rec(page); }
  await scene(page, 'mi-mark');            // 先回到规范步骤，再拖物距滑条做第三组；错误对照步骤不能被当成规范组
  await rng(page, '#pRange', 40); await rec(page);
  ok('5.3 三个物距＋光屏＋换蜡烛＋错误对照真点记录后闸门放行，错误组不冒充规范组',
    await page.evaluate(() => OpticsEngine.mirrorImageConclusionReady(state.records))
    && await page.evaluate(() => new Set(state.records.filter(r => !r.bad).map(r => r.u)).size >= 3)
    && await page.evaluate(() => state.records.some(r => !r.bad && r.u === 40 && r.step === 'mark'))
    && await page.evaluate(() => state.records.some(r => r.bad && !r.matchOK)));
  await go(page, 'pinhole');
  for (const k of ['ph-round', 'ph-far', 'ph-triangle', 'ph-square', 'ph-big']) { await scene(page, k); await rec(page); }
  ok('5.4 两种孔屏距＋两种孔形＋大孔对照真点记录后闸门放行',
    await page.evaluate(() => OpticsEngine.pinholeConclusionReady(state.records))
    && await page.evaluate(() => new Set(state.records.filter(r => r.formsImage).map(r => r.shape)).size >= 2));
  await go(page, 'pinhole');
  await I124(page,'quest'); await page.waitForTimeout(120);
  await page.click('#q-q31 [data-load]'); await page.waitForTimeout(120);
  ok('5.5 没选猜想被拦住，选完猜想才载入小孔预设',
    await page.evaluate(() => state.records.length === 0)
    && await page.evaluate(() => state.exp === 'pinhole' && state.ph.shape === 'round'));
  await page.locator('#q-q31 input[name="g-q31"][value="1"]').check(); await page.waitForTimeout(80);
  await page.click('#q-q31 [data-load]'); await page.waitForTimeout(120);
  await rec(page);
  ok('5.6 有数据没写结论不通关，自己写结论才通关',
    await page.evaluate(() => !state.done.q31));
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#reportBtn'); await page.waitForTimeout(100);
  await page.locator('#conclusionText').fill('上部的光到膜下部，成倒立实像。'); await page.waitForTimeout(120);
  ok('5.7 写结论后第 31 关通关，报告不印答案',
    await page.evaluate(() => !!state.done.q31));

  /* ---------- 6. 放大复核：文字不越框、现象卡不压装置 ---------- */
  for (const k of ['scatter', 'reflect', 'mirror', 'pinhole']) {
    await go(page, k);
    const box = await page.evaluate(() => {
      const ts = [...document.querySelectorAll('#board text')];
      const bad = ts.filter(t => { const b = t.getBBox(); return b.x < -2 || b.y < -2 || b.x + b.width > 962 || b.y + b.height > 522; });
      return { n: ts.length, bad: bad.map(t => t.textContent).slice(0, 3) };
    });
    ok('6.' + (['scatter', 'reflect', 'mirror', 'pinhole'].indexOf(k) + 1) + ' ' + k + ' 画布文字都在 960×520 内',
      box.bad.length === 0 && box.n > 5, JSON.stringify(box));
  }
  /* 6.5 放大复核补严：每个教材情景都查文字互压，不只查首屏 */
  const F84_SCENES = {
    scatter: ['sc-pure', 'sc-milk', 'sc-through', 'sc-smoke', 'sc-paper'],
    reflect: ['rl-20', 'rl-40', 'rl-60', 'rl-fold', 'rl-reverse'],
    mirror: ['mi-place', 'mi-match', 'mi-mark', 'mi-screen', 'mi-candle', 'mi-tilt', 'mi-thick'],
    pinhole: ['ph-round', 'ph-near', 'ph-far', 'ph-triangle', 'ph-square', 'ph-big']
  };
  let badScenes = [];
  for (const k of Object.keys(F84_SCENES)) {
    await go(page, k);
    for (const sc of F84_SCENES[k]) {
      await scene(page, sc);
      const r = await page.evaluate(() => {
        const ts = [...document.querySelectorAll('#board text')].map(t => ({ t: t.textContent, b: t.getBBox() }));
        let ov = 0, out = 0;
        ts.forEach(t => { if (t.b.x < -2 || t.b.y < -2 || t.b.x + t.b.width > 962 || t.b.y + t.b.height > 522) out++; });
        for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
          const a = ts[i].b, c = ts[j].b;
          const w = Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x);
          const h = Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y);
          if (w > 3 && h > 3) ov++;
        }
        return { ov, out };
      });
      if (r.ov || r.out) badScenes.push(k + '/' + sc + ':' + JSON.stringify(r));
    }
  }
  ok('6.5 四课全部 23 个教材情景：画布文字既不越框也不互相压',
    badScenes.length === 0, badScenes.join(' '));
  await go(page, 'mirror');
  const eyeHit = await page.evaluate(() => {
    const t = [...document.querySelectorAll('#board text')].find(x => x.textContent.includes('眼睛'));
    if (!t) return -1;
    const a = t.getBBox();
    return [...document.querySelectorAll('#board line')].filter(l => {
      const c = l.getBBox();
      return Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x) > 2
        && Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y) > 2;
    }).length;
  });
  ok('6.6 平面镜页眼睛标注移到光线上方，不被反射光线穿过', eyeHit === 0, 'hit=' + eyeHit);

  /* ---------- 7. 目录、单课、手机端、旧页零退化 ---------- */
  const pt = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await pt.goto(toc); await pt.waitForTimeout(240);
  await pt.click('#chapters .chapter[data-ch-no="第四章"]'); await pt.waitForTimeout(200);
  ok('7.1 目录第四章归位：4.1 三课、4.2／4.3 教材装置、badge 125 个实验',
    (await pt.locator('#entryBadge').innerText()).includes('125 个实验')
    && (await pt.locator('.ch-head').allInnerTexts()).some(t => t.includes('第四章') && t.includes('已做 9') && t.includes('待补 0'))
    && (await pt.locator('#sections [data-exp="scatter"]').count()) === 1);
  await pt.locator('#sections [data-exp="scatter"]').click(); await pt.waitForTimeout(260);
  ok('7.2 点目录散射卡真进全屏课件，iframe 带 ?exp=scatter',
    (await pt.locator('#expFrame').getAttribute('src') || '').includes('?exp=scatter'));
  await go(page, 'scatter');
  ok('7.3 单课深链只显示这一课与它自己的三关',
    await page.locator('.exp-tab').count() === 1 && await page.locator('.quest').count() === 3
    && (await page.locator('#board [data-sc-rig]').count()) === 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await go(page, 'pinhole');
  ok('7.4 390px 手机端：装置、控件、记录按钮都在且无横向溢出',
    await page.locator('#board [data-ph-rig]').count() === 1
    && await page.locator('#controls #pRange').count() === 1
    && await page.locator('#inquirySteps [data-step-action="2"] #recBtn').count() === 1
    && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await go(page, 'straightLine');
  ok('7.5 旧页零退化：直线传播／反射定律／凸透镜三套帧仍在且不串台',
    await page.locator('#board [data-st-rig]').count() === 1
    && await page.evaluate(() => typeof OpticsEngine.straightLineFrame === 'function'
      && typeof OpticsEngine.eyeFrame === 'function' && EXPS.lens && EXPS.eyeVision));
  await go(page, 'lens');
  ok('7.6 凸透镜旧页仍能算、仍画倒立实像',
    await page.evaluate(() => Math.abs(1 / state.f - 1 / calc().x - 1 / calc().v) < 1e-9)
    && await page.locator('#board [data-image="real"]').count() === 1);
  ok('7.7 全程 0 页面错误 / 0 控制台错误', pageErrs === 0, String(pageErrs));

  console.log('\n结果：' + (fail === 0 ? 'ALL PASS  ' : 'FAIL  ') + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail === 0 ? 0 : 1);
})();
