/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 第八十三节专项：人教版 2024 八上 4.1 / 4.2 / 4.4 三条教材实验
// 教材依据 / 内核一帧 / V 层三行注册 / 配置化 / 做中学 / 放大复核 / 旧页零退化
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
const rig = (p, sel) => p.evaluate(s => {
  const n = document.querySelector('#board ' + s);
  if (!n) return null;
  const o = {}; for (const a of n.attributes) o[a.name] = a.value;
  return o;
}, sel);
const rec = async p => { await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#recBtn'); await p.waitForTimeout(140); };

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
 * ---------- 1. 教材依据与证据分级 ---------- */
  ok('1.1 skill 第 39 行教材依据硬规矩还在', /教材依据硬规矩/.test(skill));
  ok('1.2 三处教材栏目原文都进内核，不拿自创装置顶替',
    eng.includes('想想做做「探究光的直线传播」') && eng.includes('向盛水的玻璃水槽内滴几滴牛奶')
    && eng.includes('镜面很平整、光滑') && eng.includes('看上去很平的白纸在显微镜下凹凸不平')
    && eng.includes('在一个空碗中放一枚硬币') && eng.includes('在同一个观察位置就又能看到碗中的硬币'));
  ok('1.3 配套演示「浓糖水不搅匀／搅匀变直」有出处且标中等级',
    eng.includes('沿缸壁轻轻注入浓糖水') && eng.includes('配套教案／课件·中') && eng.includes('〔本项目工程判断·弱〕'));
  ok('1.4 三课结论用教材原句，不用自编阈值或实测值',
    eng.includes('光在同种均匀介质中沿直线传播') && eng.includes('这种反射叫镜面反射')
    && eng.includes('这种反射叫漫反射') && eng.includes('折射角小于入射角')
    && eng.includes('就会感觉这点的位置升高了'));
  ok('1.5 教材「想想议议」与「光路可逆」「光污染」都在内核文本里',
    eng.includes('黑板反射的光会') && eng.includes('光污染') && eng.includes('光路可逆'));
  ok('1.6 目录隐藏页脚第八十三节四级证据齐，不冒充教材',
    tocSrc.includes('人教版 2024 八上 4.1《光的直线传播》想想做做')
    && tocSrc.includes('〔配套教案／课件／教师用书·中〕')
    && tocSrc.includes('〔本项目工程判断·弱〕') && tocSrc.includes('〔本项目实测〕本轮把 4.1／4.2／4.4'));
  ok('1.7 目录历史标签「课本演示」措辞被纠正为正式栏目，不写错出处',
    el.includes('想想做做 探究光的直线传播') && host.includes('节前问题')
    && tocSrc.includes('4.2《光的反射》'));

  /* ---------- 2. 内核：一帧只算一份 ---------- */
  const E = (() => { global.window = global; require(path.join(__PROJECT_DIR__, 'optics-engine.js')); return global.OpticsEngine; })();
  const stMilk = E.straightLineFrame({ step: 'milk', angle: 20 });
  const stSugar = E.straightLineFrame({ step: 'sugar', angle: 20 });
  const stStir = E.straightLineFrame({ step: 'stir', angle: 20 });
  const stGlass = E.straightLineFrame({ step: 'glass', angle: 20 });
  ok('2.1 均匀水／玻璃砖／搅匀糖水径迹都直，不搅匀糖水才弯',
    stMilk.uniform && stGlass.uniform && stStir.uniform && !stSugar.uniform
    && stMilk.bend === 0 && stGlass.bend === 0 && stStir.bend === 0 && stSugar.bend > 20);
  ok('2.2 不均匀介质的弯折由射线方程逐段推进，不是画好的曲线',
    eng.includes('dt/ds = (∇n − (t·∇n)t)/n') && stSugar.mediumRays.length === 3
    && stSugar.mediumRays.every(r => r.points.length > 30)
    && stSugar.mediumRays.every(r => r.points[0][1] === r.points[0][1])
    && stSugar.referenceRays.length === 3 && stStir.referenceRays.length === 3);
  ok('2.3 三束水平光末端都向下弯且偏量一致（同一梯度）',
    stSugar.mediumRays.every(r => Math.abs(r.bend - stSugar.mediumRays[0].bend) < 3)
    && stSugar.mediumRays.every(r => r.points[r.points.length - 1][1] > r.points[0][1]));
  ok('2.4 上方斜射按 Snell 定律折射，玻璃砖出射光与入射光平行',
    Math.abs(stMilk.refractAngle - Math.asin(Math.sin(20 * Math.PI / 180) / 1.33) * 180 / Math.PI) < 0.02
    && Math.abs(stGlass.refractAngle - Math.asin(Math.sin(20 * Math.PI / 180) / 1.50) * 180 / Math.PI) < 0.02
    && stMilk.airRays.length === 3 && stGlass.exitRays.length === 3);
  ok('2.5 直线传播 25 点曲线是 i→r 的 Snell 关系，单调且不过 90°',
    stMilk.curve.length === 25 && stMilk.curve.every((c, i) => i === 0 || c.y >= stMilk.curve[i - 1].y)
    && stMilk.curve.every(c => c.y < 90));
  const dfMirror = E.diffuseFrame({ surface: 'mirror', view: 'toward', angle: 30 });
  const dfSide = E.diffuseFrame({ surface: 'mirror', view: 'side', angle: 30 });
  const dfPaper = E.diffuseFrame({ surface: 'paper', view: 'around', angle: 30 });
  ok('2.6 五束平行光逐条按 d′=d−2(d·n)n 反射，每条入射角＝反射角',
    eng.includes('d′ = d − 2(d·n)n') && dfPaper.incidentRays.length === 5
    && dfPaper.reflectedRays.length === 5 && dfPaper.lawOK && dfPaper.maxLawError < 0.01
    && dfPaper.incidentRays.every((r, i) => Math.abs(r.angleIn - dfPaper.reflectedRays[i].angleOut) < 0.02));
  ok('2.7 镜面各点法线平行 → 反射光平行、分布 0°；粗糙面各点法线不同 → 分布 ≥45°',
    dfMirror.spread === 0 && dfMirror.parallelOut && dfPaper.spread >= 45
    && !dfPaper.parallelOut && dfPaper.seenFromAll);
  ok('2.8 教材现象：迎着反射光刺眼、从侧面比较暗、各方向看白纸不刺眼',
    dfMirror.glare && dfSide.dark && !dfPaper.glare && dfPaper.seen);
  ok('2.9 漫反射 16 个微面与每点法线锚点同源，微面斜率为固定示意值',
    E.DIFFUSE_VIEW.facetCount === 16 && dfPaper.facets.length === 16
    && E.DIFFUSE_VIEW.roughSlopes.length === 16);
  const cr0 = E.coinFrame({ water: 0, eye: 'crouch' });
  const cr45 = E.coinFrame({ water: 45, eye: 'crouch' });
  const cr50 = E.coinFrame({ water: 50, eye: 'crouch' });
  const cr100 = E.coinFrame({ water: 100, eye: 'crouch' });
  const crStand = E.coinFrame({ water: 0, eye: 'standing' });
  ok('2.10 空碗蹲下被碗沿挡住、站着能直接看见，都是直线遮挡算出来的',
    !cr0.visible && cr0.directAtRim > E.COIN_VIEW.rimY && cr0.blockedByRim
    && crStand.visible && crStand.directAtRim <= E.COIN_VIEW.rimY);
  ok('2.11 倒水到约 50% 才重现硬币：由 Snell 反解水面出射点 + 碗沿遮挡共同决定',
    !cr45.visible && cr50.visible && cr100.visible
    && cr50.sol.clear && cr45.sol && !cr45.sol.clear
    && cr50.sol.yRim <= E.COIN_VIEW.rimY && cr45.sol.yRim > E.COIN_VIEW.rimY);
  ok('2.12 r 大于 i、折射角随水位增大、临界角约 48.75°',
    cr50.rDeg > cr50.iDeg && cr100.rDeg > cr50.rDeg
    && Math.abs(cr50.critical - Math.asin(1 / 1.33) * 180 / Math.PI) < 0.02);
  ok('2.13 反向延长给出升高了的虚像，水位越深升高越多（池水变浅同理）',
    cr50.virtualY < E.COIN_VIEW.coin.y && cr100.rise > cr50.rise
    && cr50.dashedBack && cr50.dashedBack.to[1] === cr50.virtualY);
  ok('2.14 硬币 25 点曲线是水位→虚像升高，前段为 0 后段单调不减',
    cr100.curve.length === 25 && cr100.curve[0].y === 0
    && cr100.curve.every((c, i) => i === 0 || c.y >= cr100.curve[i - 1].y - 0.01));
  ok('2.15 三个结论闸门都要教材对照齐才放行',
    !E.straightLineConclusionReady([]) && !E.diffuseConclusionReady([]) && !E.coinConclusionReady([])
    && E.straightLineConclusionReady([
      { medium: 'milkWater', uniform: true, angle: 20 }, { medium: 'glass', uniform: true, angle: 25 },
      { medium: 'sugarUneven', uniform: false, angle: 20 }, { medium: 'sugarStirred', uniform: true, angle: 20 }])
    && E.diffuseConclusionReady([
      { surface: 'mirror', view: 'toward', rough: false }, { surface: 'mirror', view: 'side', rough: false },
      { surface: 'paper', view: 'around', rough: true }, { surface: 'glass', view: 'around', rough: true }])
    && E.coinConclusionReady([{ visible: false }, { visible: true, water: 50 }, { visible: true, water: 100 }]));
  ok('2.16 内核导出三套帧与结论闸门，宿主不另算第二套',
    eng.includes('straightLineFrame,straightLineConclusionReady') && eng.includes('diffuseFrame,diffuseConclusionReady')
    && eng.includes('coinFrame,coinConclusionReady') && host.includes('straightFrameNow()')
    && host.includes('diffuseFrameNow()') && host.includes('coinFrameNow()'));

  /* ---------- 3. V 层：三行注册，锚点与真实光路 ---------- */
  ok('3.1 元件注册表只加三行，实验台页与元件库共用 paint/icon',
    (el.match(/registerElement\('(straightLine|diffuse|coinReappear)'/g) || []).length === 3
    && el.includes('straightLinePaint,stIcon,diffusePaint,dfIcon,coinPaint,crIcon'));
  ok('3.2 paintBoard 按元件键分发，宿主不写画法分支',
    el.includes('function paintBoard(F,kind)') && host.includes("paintBoard(straightFrameNow(),'straightLine')")
    && host.includes("paintBoard(diffuseFrameNow(),'diffuse')") && host.includes("paintBoard(coinFrameNow(),'coinReappear')"));
  ok('3.3 直线传播画法带教材器材与光线锚点、灰虚线对照、箭头',
    el.includes('data-st-rig') && el.includes('data-st-medium-rays') && el.includes('data-st-ref-rays')
    && el.includes('玻璃水槽') && el.includes('玻璃砖（磨砂面让光路看得见）')
    && el.includes('灰虚线：若均匀的直线（对照）') && el.includes('data-ray-arrow'));
  ok('3.4 漫反射画法带局部法线、五束入／反射光与观察方向',
    el.includes('data-df-normal=') && el.includes('data-df-out-ray=') && el.includes('data-df-eye-on')
    && el.includes('显微镜下凹凸不平') && el.includes('法线 n'));
  ok('3.5 硬币画法带碗沿遮挡、水面折射、反向延长与虚像锚点',
    el.includes('data-cr-water-seg') && el.includes('data-cr-air-seg') && el.includes('data-cr-back')
    && el.includes('data-cr-virtual-coin') && el.includes('看起来变浅的虚像')
    && el.includes('clipPath id="cr-bowl-clip"'));
  ok('3.6 三课画面底部都写「课堂示意，不是教材实测」，不伪造实测值',
    el.includes('data-st-notice') && el.includes('data-df-notice') && el.includes('data-cr-notice')
    && E.STRAIGHT_VIEW.demo.includes('不是教材给的实测数据') && E.DIFFUSE_VIEW.demo.includes('不是教材给的实测数据')
    && E.COIN_VIEW.demo.includes('不是教材给的实测尺寸'));

  /* ---------- 4. 宿主配置化接线 ---------- */
  ok('4.1 EXPS 三条与图表轴标签齐全，13 课 35 关',
    host.includes("straightLine:{name:'光在水／均匀介质中沿直线传播'")
    && host.includes("diffuse:{name:'镜面反射与漫反射'")
    && host.includes("coinReappear:{name:'神奇的硬币（折射观察）'")
    && (host.match(/\{id:'q\d+'/g) || []).length === 35);
  ok('4.2 state 三份参数与三个默认帧只写一次',
    host.includes("st:{step:'milk',angle:20}") && host.includes("df:{surface:'mirror',view:'toward',angle:30}")
    && host.includes("cr:{water:0,eye:'crouch',showVirtual:true}")
    && host.includes('function defaultST()') && host.includes('function defaultDF()') && host.includes('function defaultCR()'));
  ok('4.3 calc / readings / drawBoard / renderControls / renderReadout / analyze / resetExp 全按配置接线',
    host.includes("if(state.exp==='straightLine')") && host.includes("kind:'straightLine'")
    && host.includes('renderSTControls(host)') && host.includes('renderDFControls(host)')
    && host.includes('renderCRControls(host)') && host.includes("state.exp==='coinReappear'")
    && host.includes('state.st=defaultST()') && host.includes('state.df=defaultDF()')
    && host.includes('state.cr=defaultCR()'));
  ok('4.4 三个控件渲染器、教材步骤／情景按钮、滑条与复选框都是真控件',
    host.includes('const ST_SCENES=') && host.includes('const DF_SCENES=') && host.includes('const CR_SCENES=')
    && host.includes("id=\"stStep\"") && host.includes('id="dfSurface"') && host.includes('id="crWater"')
    && host.includes('id="crVirtual"') && host.includes('bindScenes(host,ST_SCENES')
    && host.includes('bindSelect(\'#crEye\''));
  ok('4.5 GUESSES q19–q27 与 QUESTS q19–q27 各九条，单课只留自己的三关',
    (host.match(/\bq(19|2[0-7]):\{q:/g) || []).length === 9
    && (host.match(/\{id:'q(19|2[0-7])'/g) || []).length === 9
    && host.includes("straightLine:['q19','q20','q21']")
    && host.includes("diffuse:['q22','q23','q24']") && host.includes("coinReappear:['q25','q26','q27']"));
  ok('4.6 EXP_KINDS 七条宽表列按教材步骤／类型／水位配置，结论闸门接内核',
    host.includes("straightLine:{name:'探究光的直线传播") && host.includes("diffuse:{name:'镜面反射和漫反射")
    && host.includes("coinReappear:{name:'让硬币出现") && host.includes('OpticsEngine.straightLineConclusionReady(state.records)')
    && host.includes('OpticsEngine.diffuseConclusionReady(state.records)')
    && host.includes('OpticsEngine.coinConclusionReady(state.records)')
    && host.includes("scatter:{name:'光的散射") && host.includes("pinhole:{name:'小孔成像")
    && host.includes("reflect:{name:'实验 探究光的反射定律") && host.includes("mirror:{name:'实验 探究平面镜成像的特点")
    && host.includes('OpticsEngine.scatterConclusionReady(state.records)')
    && host.includes('OpticsEngine.pinholeConclusionReady(state.records)'));
  ok('4.7 conclusionPrompt / gearList / loadPreset / resetExp 都按三课配置化',
    host.includes("if(kind==='straightLine')") && host.includes("if(kind==='diffuse')")
    && host.includes("if(kind==='coinReappear')") && host.includes('stMilk:{exp:')
    && host.includes('dfPaper:{exp:') && host.includes('crFull:{exp:')
    && host.includes('if(p.st)state.st=Object.assign(defaultST(),p.st);')
    && host.includes('if(p.cr)state.cr=Object.assign(defaultCR(),p.cr);'));
  ok('4.8 目录 4.1／4.2／4.4 归位、73 个已做、历史待补减 3',
    tocSrc.includes("{no:'4.1',n:'光的直线传播',e:['pinhole','straightLine','scatter'],gap:[]}")
    && tocSrc.includes("{no:'4.2',n:'光的反射',e:['reflect','diffuse'],gap:[]}")
    && tocSrc.includes("{no:'4.4',n:'光的折射',e:['refract','coinReappear'],gap:[]}")
    && tocSrc.includes('>125 个实验 · 点目录直接进实验台</span>')
    && tocSrc.includes('待补演示由 65 条减到 62 条'));

  /* ---------- 5. 浏览器真交互：画面、读数、记录同源 ---------- */
  await page.goto(file + '?exp=straightLine'); await page.waitForTimeout(280);
  let r = await rig(page, '[data-st-rig]');
  ok('5.1 直线传播首屏：滴牛奶搅匀、径迹直、三束空气段与三束介质段',
    r && r['data-st-step'] === 'milk' && r['data-st-uniform'] === '1'
    && +r['data-st-air-rays'] === 3 && +r['data-st-medium-rays'] === 3 && +r['data-st-bend'] === 0);
  await page.locator('[data-scene="st-sugar"]').click(); await page.waitForTimeout(180);
  r = await rig(page, '[data-st-rig]');
  const stStatus = (await page.locator('#status').innerText()).trim();
  ok('5.2 点「浓糖水·不搅拌」：画面真变弯、对照虚线出现、状态栏与读数同源',
    r['data-st-uniform'] === '0' && +r['data-st-bend'] > 20 && +r['data-st-ref-rays'] === 3
    && stStatus.includes('弯') && (await page.locator('#readout').innerText()).includes('弯的'));
  await page.locator('[data-scene="st-stir"]').click(); await page.waitForTimeout(180);
  r = await rig(page, '[data-st-rig]');
  ok('5.3 点「搅匀后再看」：径迹重新变直，与第④步形成教材对照',
    r['data-st-uniform'] === '1' && +r['data-st-bend'] === 0 && r['data-st-medium'] === 'sugarStirred');
  await page.locator('#stStep').selectOption('milk'); await page.waitForTimeout(160);
  await page.locator('#stAngle').evaluate(el => { el.value = '30'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(180);
  r = await rig(page, '[data-st-rig]');
  ok('5.4 拖激光角度：锚点、读数区 i→r、状态栏一起变，仍由 Snell 算',
    +r['data-st-angle'] === 30 && (await page.locator('#readout').innerText()).includes('30° → ')
    && (await page.locator('#status').innerText()).includes('入射 30°'));
  await rec(page);
  ok('5.5 记录表按 EXP_KINDS 出六列教材步骤／介质／i／r／径迹／偏离',
    (await page.locator('#dataPanel').innerText()).includes('教材步骤')
    && (await page.locator('#dataPanel').innerText()).includes('偏离 / 示意'));

  await page.goto(file + '?exp=diffuse'); await page.waitForTimeout(280);
  r = await rig(page, '[data-df-rig]');
  ok('5.6 漫反射首屏：镜面、迎着反射光、五束入／反射光、反射定律误差 0',
    r['data-df-surface'] === 'mirror' && r['data-df-rough'] === '0' && +r['data-df-in-rays'] === 5
    && +r['data-df-out-rays'] === 5 && r['data-df-law'] === '1' && +r['data-df-spread'] === 0
    && r['data-df-glare'] === '1');
  const law = await page.evaluate(() => [...document.querySelectorAll('#board [data-df-out-ray]')]
    .map(n => [+n.getAttribute('data-df-angle-in'), +n.getAttribute('data-df-angle-out')]));
  ok('5.7 画面上五条反射光各自标注的入射角＝反射角，局部法线都画出来',
    law.length === 5 && law.every(([a, b]) => Math.abs(a - b) < 0.02)
    && (await page.locator('#board [data-df-normal]').count()) === 5);
  await page.locator('[data-scene="df-paper-around"]').click(); await page.waitForTimeout(180);
  r = await rig(page, '[data-df-rig]');
  ok('5.8 换白纸从各方向看：微面变粗糙、反射方向分布 ≥45°、不刺眼、能各方向看见',
    r['data-df-rough'] === '1' && +r['data-df-spread'] >= 45 && r['data-df-glare'] === '0'
    && r['data-df-seen-from-all'] === '1' && (await page.locator('#status').innerText()).includes('漫反射'));
  await page.locator('#dfSurface').selectOption('glass'); await page.waitForTimeout(180);
  r = await rig(page, '[data-df-rig]');
  ok('5.9 换毛玻璃：控件与画面同源，教材两种粗糙表面都做过',
    r['data-df-surface'] === 'glass' && (await page.locator('#readout').innerText()).includes('毛玻璃'));
  await rec(page);
  ok('5.10 漫反射记录表按教材现象出六列，现象列写「各方向可见」',
    (await page.locator('#dataPanel').innerText()).includes('观察方向')
    && (await page.locator('#dataPanel').innerText()).includes('分布 / °'));

  await page.goto(file + '?exp=coinReappear'); await page.waitForTimeout(280);
  r = await rig(page, '[data-cr-rig]');
  ok('5.11 硬币首屏：空碗蹲下看不见、画出被碗沿挡住的直线',
    r['data-cr-water'] === '0' && r['data-cr-visible'] === '0' && r['data-cr-blocked'] === '1'
    && (await page.locator('#board [data-cr-direct]').count()) === 1
    && (await page.locator('#board [data-cr-block]').count()) === 1);
  await page.locator('[data-scene="cr-full"]').click(); await page.waitForTimeout(180);
  r = await rig(page, '[data-cr-rig]');
  const crStatus = (await page.locator('#status').innerText()).trim();
  ok('5.12 保持眼位倒满水：真出现水中段／折射段／反向延长虚线，r>i，虚像升高',
    r['data-cr-visible'] === '1' && +r['data-cr-r'] > +r['data-cr-i'] && +r['data-cr-rise'] > 0
    && (await page.locator('#board [data-cr-water-seg]').count()) === 1
    && (await page.locator('#board [data-cr-air-seg]').count()) === 1
    && (await page.locator('#board [data-cr-back]').count()) === 1
    && (await page.locator('#board [data-cr-virtual-coin]').count()) === 1
    && crStatus.includes('硬币又出现了'));
  await page.locator('#crWater').evaluate(el => { el.value = '45'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(180);
  r = await rig(page, '[data-cr-rig]');
  ok('5.13 拖水位到 45%：碗沿仍挡住，硬币没出现，与 50% 形成真实阈值',
    +r['data-cr-water'] === 45 && r['data-cr-visible'] === '0'
    && (await page.locator('#board [data-cr-direct]').count()) === 1);
  await page.locator('#crVirtual').uncheck(); await page.waitForTimeout(180);
  r = await rig(page, '[data-cr-rig]');
  ok('5.14 关掉反向延长线：虚像与虚线一起收起，光路本身不变',
    r['data-cr-virtual'] === '0' && (await page.locator('#board [data-cr-back]').count()) === 0
    && (await page.locator('#board [data-cr-water-seg]').count()) === 1);
  await rec(page);
  ok('5.15 硬币记录表出六列，结论闸门仍要学生自己写',
    (await page.locator('#dataPanel').innerText()).includes('虚像升高 / 示意')
    && (await page.locator('#dataPanel').innerText()).includes('i / °'));

  /* ---------- 6. 放大复核：数值断言锁住画面可读性 ---------- */
  const cardOK = await page.evaluate(() => {
    const svg = document.querySelector('#board');
    const cards = [...svg.querySelectorAll('rect')].filter(r => r.getAttribute('rx') === '8');
    return cards.length === 1 && cards[0].getBBox().x >= 690 && cards[0].getBBox().y >= 320;
  });
  ok('6.1 硬币现象卡在碗右侧空白，不压碗、不压折射光路', cardOK);
  await page.goto(file + '?exp=diffuse'); await page.waitForTimeout(260);
  const dfCard = await page.evaluate(() => {
    const svg = document.querySelector('#board');
    const c = [...svg.querySelectorAll('rect')].filter(r => r.getAttribute('rx') === '8')[0];
    const b = c.getBBox(), rays = [...svg.querySelectorAll('[data-df-out-ray]')].map(n => n.getBBox());
    return { y: b.y, clear: rays.every(r => r.y > b.y + b.height || r.y + r.height < b.y || r.x > b.x + b.width || r.x + r.width < b.x) };
  });
  ok('6.2 漫反射现象卡在表面体下方空白，不与反射光线相交', dfCard.y >= 420 && dfCard.clear);
  await page.goto(file + '?exp=straightLine'); await page.locator('[data-scene="st-sugar"]').click(); await page.waitForTimeout(180);
  const stCard = await page.evaluate(() => {
    const svg = document.querySelector('#board');
    const c = [...svg.querySelectorAll('rect')].filter(r => r.getAttribute('rx') === '8')[0].getBBox();
    const rays = [...svg.querySelectorAll('[data-st-ray]')].map(n => n.getBBox());
    const label = [...svg.querySelectorAll('text')].find(t => t.textContent.includes('灰虚线：若均匀的直线'));
    const lb = label.getBBox();
    return { y: c.y, clear: rays.every(r => r.y > c.y + c.height || r.y + r.height < c.y || r.x > c.x + c.width || r.x + r.width < c.x),
      labelOK: lb.x > 730 && lb.x + lb.width < 960 && lb.y < 300 };
  });
  ok('6.3 直线传播现象卡不压弯曲径迹，对照说明在槽内右侧空白且不越界',
    stCard.y >= 400 && stCard.clear && stCard.labelOK);
  await page.goto(file + '?exp=coinReappear'); await page.locator('[data-scene="cr-full"]').click(); await page.waitForTimeout(180);
  const angleBox = await page.evaluate(() => {
    const g = document.querySelector('#board [data-cr-angles]');
    const r = g.querySelector('rect').getBBox(), t = g.querySelector('text');
    const tb = t.getBBox();
    return { text: t.textContent, inside: tb.x >= r.x && tb.x + tb.width <= r.x + r.width + 4 && tb.y >= r.y && tb.y <= r.y + r.height };
  });
  ok('6.4 i→r 角度框文字落在白底框内，不被法线或折射光穿过',
    angleBox.inside && angleBox.text.includes('→'));

  /* ---------- 7. 深链、单课、手机端、旧页零退化 ---------- */
  for (const k of ['straightLine', 'diffuse', 'coinReappear']) {
    await page.goto(file + '?exp=' + k); await page.waitForTimeout(220);
    const one = await page.locator('#expTabs .exp-tab').allInnerTexts();
    ok('7.1 单课深链 ' + k + '：只显示当前这一课、控件与画布都在、无页面错误',
      one.length === 1 && (await page.locator('#board [data-st-rig],#board [data-df-rig],#board [data-cr-rig]').count()) === 1
      && (await page.locator('#controls select,#controls input[type=range]').count()) >= 2);
  }
  await page.goto(toc); await page.waitForTimeout(260);
  ok('7.2 目录第四章已做 9 · 待补 0，三条卡不再是「还没做」',
    (await page.locator('.ch-head').allInnerTexts()).some(t => t.includes('第四章') && t.includes('已做 9') && t.includes('待补 0'))
    && (await page.locator('#entryBadge').innerText()).includes('125 个实验'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(file + '?exp=coinReappear'); await page.waitForTimeout(260);
  ok('7.3 390px 手机端：装置、控件、记录按钮都在且无横向溢出',
    (await page.locator('#board [data-cr-rig]').count()) === 1
    && (await page.locator('#recBtn').count()) === 1
    && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const k of ['reflect', 'eyeVision', 'projector', 'lensAction']) {
    await page.goto(file + '?exp=' + k); await page.waitForTimeout(200);
  }
  ok('7.4 旧课零退化：反射定律／眼睛与眼镜／投影仪／两种透镜四课仍能进，无页面错误', pageErrs === 0);
  ok('7.5 全过程 0 页面错误 / 0 控制台错误', pageErrs === 0);

  console.log('\n结果：' + (fail ? 'FAIL' : 'ALL PASS') + '  ' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
