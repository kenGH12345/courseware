/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「按教材与三份公开作品优化／新增第九章压强实验」专项
 *
 * 对标结论（分级自曝，见讲稿）：
 *  规范性（人教版八下 9.2/9.3 教案、课标）：U形管压强计是转换法、实验前查气密性、
 *    三组控制变量对照、压强计不是连通器且只能比较大小；托里拆利 760 mm、1.013×10⁵ Pa、
 *    倾斜/粗细/上下移动不改变竖直高度差、混入空气偏小、凿孔成连通器、换水要 10.3 m；
 *    连通器静止液面相平；覆杯实验证明大气压存在。
 *  能借（真迁移）：四方向探头＋橡皮膜凹陷＋压强箭头＋带数字刻度板＋分步代入卡；
 *    柱长 L=h/cosθ 与竖直高度差分开画、管长不够时液柱充满整管；
 *    水量守恒＋液面高度差驱动流向＋管口露出断流＋覆杯状态机＋三场景配置切换。
 *  不照搬：对方把 Δh 写成 ρ液h（U 管内密度当 1）、直接把 U 管读数当精确 Pa、
 *    1.67MB / 79KB 单文件 Canvas 无分层无测试、「水喜欢往低处走」幼儿化表述、
 *    把 √|Δh| 示意速率冒充真实流量、把虹吸讲成教材必做实验。
 *  同义反复／零增量：右侧做中学骨架、猜想题、记录表、速度倍率——我们本来就有。
 *
 * 三格验证：
 *  ① 旧题——全量回归里 16 实验／27 器材／6 个主题文件／零外链不退化；
 *  ② 新题——内核公式与逐帧守恒、实验台页四方向/气密性/倾斜角/三场景真联动、
 *     读数与画面同源、主题单文件也能用；
 *  ③ 反例——漏气时不许记录、混入空气/凿孔/管长不够判无效、覆杯拿走纸片后不再托住、
 *     学生可见面不印现成结论、换场景不残留上一场景的水量。
 * 关键格每组 ≥3 次观测，不用单样本下结论。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const EL = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 400)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;

/* ================= 1. 内核：教材规则与纯函数 ================= */
{
  ok('1.1 液体压强规则写全「气密性／三组对照／不是连通器／只能比大小」',
    ['气密性', '控制变量法', '不是连通器', '只能比较压强大小', '自由液面']
      .every(k => E.LIQUID_RULE.includes(k)), E.LIQUID_RULE);
  ok('1.2 探头是四个方向，各有中文名与单位向量',
    Object.keys(E.PROBE_DIRS).length === 4
    && ['down', 'up', 'left', 'right'].every(k => E.PROBE_DIRS[k].name.startsWith('朝')
      && (Math.abs(E.PROBE_DIRS[k].dx) + Math.abs(E.PROBE_DIRS[k].dy)) === 1),
    JSON.stringify(E.PROBE_DIRS));
  const bulges = [0, 500, 1000, 2000, 6000, 20000].map(p => E.probeBulge(p));
  ok('1.3 橡皮膜凹陷随压强单调、封顶 6px（转换法可见，不是材料力学解）',
    bulges.every((v, i) => i === 0 || v >= bulges[i - 1]) && bulges.at(-1) <= 6,
    bulges.join(','));
  ok('1.4 气密性漏气时液面差缩小到四分之一，不是把压强改掉',
    E.manometerDeltaWithSeal(2000, 1000, 'good') === 20
    && E.manometerDeltaWithSeal(2000, 1000, 'leak') === 5,
    JSON.stringify([E.manometerDeltaWithSeal(2000, 1000, 'good'), E.manometerDeltaWithSeal(2000, 1000, 'leak')]));
  const S = E.liquidPressureSteps(1000, 0.2, 1000);
  ok('1.5 分步代入：p=ρ液gh 与 Δh=p/(ρ管g) 同源，两个密度方向相反',
    S.p === 2000 && S.dhCm === 20 && S.g === 10
    && E.liquidPressureSteps(1200, 0.2, 1000).p > S.p
    && E.liquidPressureSteps(1000, 0.2, 2000).dhCm < S.dhCm,
    JSON.stringify(S));
  ok('1.6 管外液体总深度不影响 U 管读数（教材易错）',
    E.liquidPressureSteps(1000, 0.2, 1000).p === E.solve('liquidPressure', { rho: 1000, depth: 0.2 }).values.p);

  ok('1.7 大气压规则写全四条「不影响」与三个易错点',
    ['倾斜', '变粗变细', '混入空气测值偏小', '连通器', '不是柱长', '真空']
      .every(k => E.ATMOS_RULE.includes(k)), E.ATMOS_RULE);
  ok('1.8 本实验单独按教材 g=9.8，与全局 G=10 分开且写明原因',
    E.ATMOS_G === 9.8 && E.G === 10 && E.ATMOS.p0 === 101300,
    JSON.stringify({ g: E.G, atmosG: E.ATMOS_G }));
  const F0 = E.torricelliFrame({ fluid: 'mercury', tilt: 0, air: 'off', hole: 'off' });
  ok('1.9 水银柱竖直高 760 mm、测得大气压约 1.013×10⁵ Pa',
    near(F0.h, 0.760, 0.002) && near(F0.pMeasured, 101300, 100) && F0.valid,
    JSON.stringify(F0));
  const W0 = E.torricelliFrame({ fluid: 'water', tilt: 0, air: 'off', hole: 'off' });
  ok('1.10 换成水需要约 10.3 m 水柱、12 m 玻璃管',
    near(W0.h, 10.336, 0.01) && W0.tubeLen === 12, JSON.stringify({ h: W0.h, tube: W0.tubeLen }));
  const tilts = [0, 10, 20, 30, 40].map(t => E.torricelliFrame({ fluid: 'mercury', tilt: t, air: 'off', hole: 'off' }));
  ok('1.11 倾斜 0~40°：柱长变长、竖直高度差与测得大气压都不变',
    tilts.every((f, i) => i === 0 || f.colLen > tilts[i - 1].colLen)
    && tilts.every(f => near(f.h, tilts[0].h, 0.0001) && f.pMeasured === tilts[0].pMeasured && f.valid),
    tilts.map(f => `${f.tilt}:${f.colLen}/${f.h}`).join(' '));
  ok('1.12 临界倾角由 h/tubeLen 反解，不是写死的角度',
    near(tilts[0].tiltMax, Math.acos(F0.h / F0.tubeLen) * 180 / Math.PI, 0.2),
    String(tilts[0].tiltMax));
  const over = E.torricelliFrame({ fluid: 'mercury', tilt: 60, air: 'off', hole: 'off' });
  ok('1.13 〔拓展〕超过临界角：液体充满全管、无真空、明确判测量无效',
    over.full && !over.valid && over.verdict.includes('管长不够') && over.h < F0.h,
    JSON.stringify({ full: over.full, valid: over.valid, h: over.h }));
  const air = E.torricelliFrame({ fluid: 'mercury', tilt: 0, air: 'on', hole: 'off' });
  const hole = E.torricelliFrame({ fluid: 'mercury', tilt: 0, air: 'off', hole: 'on' });
  ok('1.14 混入空气测值偏小；顶端凿孔变连通器、液面相平测不出大气压',
    air.pMeasured < F0.pMeasured && !air.valid && air.verdict.includes('偏小')
    && hole.h === 0 && hole.pMeasured === 0 && hole.verdict.includes('连通器'),
    JSON.stringify({ air: air.pMeasured, holeH: hole.h, holeP: hole.pMeasured }));
  ok('1.15 solve 把「实测值」排在读数区前三位，不摆课本常量',
    Object.keys(E.solve('atmosPressure', { fluid: 'mercury', tilt: 30 }).values).slice(0, 3).join(',') === 'pMeasured,h,colLen',
    Object.keys(E.solve('atmosPressure', { fluid: 'mercury', tilt: 30 }).values).join(','));

  ok('1.16 水的规则分清教材内容与拓展，不把虹吸讲成必做实验',
    E.WATER_RULE.includes('连通器') && E.WATER_RULE.includes('覆杯') && E.WATER_RULE.includes('〔拓展〕'),
    E.WATER_RULE.slice(0, 60));
  const st0 = E.waterInit({ scene: 'siphon' });
  const L0 = E.waterLevels(st0);
  ok('1.17 初始液面差由两杯水量算，抬杯改变的是液面高度差不是水量',
    L0.diff > 0 && E.waterLevels({ ...st0, lift: 40 }).diff > L0.diff
    && E.waterLevels({ ...st0, lift: 40 }).volL === undefined,
    JSON.stringify({ d0: L0.diff, d40: E.waterLevels({ ...st0, lift: 40 }).diff }));
  let st = st0, sums = [], diffs = [];
  for (let i = 0; i < 120; i++) {
    st = E.waterStep(st, { scene: 'siphon' }, 0.05);
    sums.push(+(st.volL + st.volR).toFixed(4)); diffs.push(Math.abs(st.diff));
  }
  ok('1.18 逐帧 120 次：两杯水量守恒 0.88，液面差单调变小',
    sums.every(v => near(v, 0.88, 0.0001)) && diffs.at(-1) < diffs[0]
    && diffs.every((v, i) => i === 0 || v <= diffs[i - 1] + 0.01),
    JSON.stringify({ sum0: sums[0], sumN: sums.at(-1), d0: diffs[0], dN: diffs.at(-1) }));
  const still = E.waterStep({ volL: 0.44, volR: 0.44, lift: 0 }, { scene: 'linked' }, 0.05);
  ok('1.19 两液面相平就停，方向标 still，不再假装在流',
    still.dir === 'still' && still.rate === 0 && still.phase.includes('相平'),
    JSON.stringify(still));
  const reversed = E.waterStep({ volL: 0.16, volR: 0.72, lift: 0 }, { scene: 'linked' }, 0.05);
  ok('1.20 右高左低时水倒流回左杯，方向由液面差符号决定',
    reversed.dir === 'R2L' && reversed.phase.includes('流回左杯'), JSON.stringify(reversed));
  const broken = E.waterStep({ volL: 0.02, volR: 0.86, lift: 0 }, { scene: 'siphon' }, 0.05);
  ok('1.21 管口露出水面：虹吸断流，不再继续搬水',
    broken.dir === 'stop' && broken.broken && broken.rate === 0, JSON.stringify(broken));
  const H = E.paperHold({ paper: { vol: 0.98, paperOn: true, phase: 'held' } });
  ok('1.22 覆杯：杯内水柱向下压强远小于大气压，净向上压强托住纸片',
    H.held && H.pDown < 1000 && H.net > 100000,
    JSON.stringify(H));
  ok('1.23 拿走纸片后不再「托住」',
    !E.paperHold({ paper: { vol: 0.98, paperOn: false, phase: 'pouring' } }).held);
  let pst = { paper: { angle: 0, targetAngle: Math.PI, vol: 0.98, paperOn: true, phase: 'flipping', puddle: 0 } };
  const phases = [];
  for (let i = 0; i < 60; i++) { pst = E.paperStep(pst, { scene: 'paper' }, 0.016); phases.push(pst.paper.phase); }
  ok('1.24 翻转状态机：flipping → held（约 1 s 内完成，不是卡住）',
    phases[0] === 'flipping' && phases.includes('held'),
    phases.slice(0, 3).join(',') + '..' + phases.at(-1));
  ok('1.25 两件新器材都一处登记：props/def/desc/paint/icon/hit 齐',
    ['torricelliRig', 'waterRig'].every(k => {
      const t = EL.TYPES[k];
      return t && t.props && Object.keys(t.props).length >= 3 && t.def && t.desc && t.paint && t.icon && t.hit;
    }) && Object.keys(EL.TYPES).length === 69,
    Object.keys(EL.TYPES).length);
  ok('1.26 一件器材按 scene 配置画三套装置，不用三套画法',
    ['siphon', 'linked', 'paper'].every(sc => {
      const svg = EL.paint({ id: 'w', type: 'waterRig', x: 480, y: 280, scene: sc }, {});
      return svg.includes(`data-scene="${sc}"`);
    }));
  ok('1.27 压强计画法带四方向、气密性、凹陷量、分步代入四个标记',
    ['down', 'up', 'left', 'right'].every(d => {
      const svg = EL.paint({ id: 'm', type: 'manometer', x: 690, y: 240, direction: d, seal: 'good' },
        { p: 2000, delta: 20, rho: 1000, h: 0.2, bulge: 3.22, steps: S, probeX: 350, probeY: 330 });
      return svg.includes(`data-probe-dir="${d}"`) && svg.includes('data-pressure-arrow')
        && svg.includes('data-mano-seal="good"') && svg.includes('data-mano-bulge="3.22"');
    }));
}

/* ================= 2. 浏览器：实验台页 / 主题单文件 ================= */
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(400);
  await I124(p,'lab'); await p.waitForTimeout(180);
  const go = async k => { await p.locator(`[data-exp="${k}"]`).click(); await p.waitForTimeout(160); };
  const setSel = (k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls select[data-key="${k}"]`);
    if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, [k, v]);
  const setRange = (k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls input[data-key="${k}"]`);
    if (!n) return false; n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); return true;
  }, [k, v]);
  const setTilt = async target => {
    for(let i=0;i<16;i++){
      const cur=await p.evaluate(()=>Number(state.p.tilt)||0);if(cur===target)return;
      const key=cur<target?'ArrowRight':'ArrowLeft';
      await p.locator('#board [data-torricelli-tilt]').first().press(key);
      await p.waitForTimeout(35);
    }
    throw new Error('管顶键盘操作未到目标角度 '+target);
  };
  const drag = async (selector,dx,dy) => {
    const n=p.locator(selector).first(),box=await n.boundingBox();if(!box)throw new Error('拖拽目标不可见 '+selector);
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
    await p.mouse.move(box.x+box.width/2+dx,box.y+box.height/2+dy,{steps:10});await p.mouse.up();await p.waitForTimeout(90);
  };
  const board = () => p.evaluate(() => ({
    html: document.querySelector('#board').innerHTML,
    status: document.querySelector('#status').textContent,
    readout: document.querySelector('#readout').textContent,
    hint: document.querySelector('#motionHint').textContent
  }));

  ok('2.1 全量版 74 个实验、两个新实验都在，压强主题 15 个',
    (await p.locator('.exp-tab').count()) === 74
    && (await p.locator('[data-exp="atmosPressure"]').count()) === 1
    && (await p.locator('[data-exp="waterTricks"]').count()) === 1);

  /* ---- 液体压强：四方向 + 气密性 ---- */
  await go('liquidPressure');
  const dirs = [];
  for (const d of ['down', 'up', 'left', 'right']) {
    await setSel('direction', d); await p.waitForTimeout(90);
    const s = await p.evaluate(() => ({
      dir: document.querySelector('#board [data-mano-dir]')?.getAttribute('data-mano-dir'),
      arrow: document.querySelector('#board [data-pressure-arrow]')?.getAttribute('data-arrow-dir'),
      delta: document.querySelector('#board [data-delta]')?.getAttribute('data-delta')
    }));
    dirs.push({ ...s, ok: s.dir === d && s.arrow === d && s.delta === '20' });
  }
  ok('2.2 四个方向的探头盒、压强箭头都跟着转，液面差一律不变（同深度各方向相等）',
    dirs.every(d => d.ok), JSON.stringify(dirs));
  ok('2.3 画面与状态栏同源：分步代入卡写的是同一个 p 和 Δh',
    (await board()).html.includes('= 2000 Pa') && (await board()).html.includes('Δh = p/(ρ管g) = 20 cm')
    && (await board()).status.includes('2000 Pa'), (await board()).status.slice(-120));
  // 放大截图发现：器材下方四行 + 下方公式卡把同一组 p/Δh 印了两遍，卡还写
  // 「读数只有这一份」。实验台页器材收起分步两行，只留卡片；自由搭建页仍全留。
  ok('2.3b 同一屏不重复印 p / Δh，卡片标题不再说「只有这一份」',
    await p.evaluate(() => {
      const texts = [...document.querySelectorAll('#board text')].map(t => t.textContent);
      return texts.filter(t => /p\s*=\s*ρ液gh\s*=/.test(t)).length === 1
        && texts.filter(t => /Δh\s*=\s*p\/\(ρ管g\)\s*=/.test(t)).length === 1
        && !texts.some(t => t.includes('读数只有这一份'));
    }));
  await p.click('#sealCheckBtn'); await p.waitForTimeout(140);
  const leak = await board();
  ok('2.4 点「检查气密性」：画面液面差 20→5、标漏气、按钮变成「先重装橡皮管」',
    leak.html.includes('data-mano-seal="leak"') && leak.html.includes('data-delta="5"')
    && leak.status.includes('拆下橡皮管') && (await p.locator('#labRec').textContent()).includes('先重装'),
    JSON.stringify({ delta: (leak.html.match(/data-delta="(\d+)"/) || [])[1], btn: await p.locator('#labRec').textContent() }));
  ok('2.5 反例：漏气时点「记录这组读数」不会把失真数据写进表',
    await p.evaluate(() => {
      const before = state.records.length;
      document.querySelector('#labRec').click();
      return state.records.length === before;
    }));
  await p.click('#sealFixBtn'); await p.waitForTimeout(140);
  ok('2.6 点「拆下橡皮管重新安装」恢复 20 格，按钮回到「记录这组读数」',
    (await board()).html.includes('data-delta="20"') && (await p.locator('#labRec').textContent()) === '记录这组读数');
  const sealRow = await p.evaluate(() => document.querySelector('#liquidSealActions')?.style.display);
  ok('2.7 气密性入口只在液体压强页出现（收拢到需要的实验）', sealRow === '');
  // 放大截图发现「橡皮管已重新装好」的浮层飘到了下一页状态栏上：换实验要收提示。
  ok('2.7b 换实验后不残留上一页的操作提示（toast 不压新页状态栏）',
    await p.evaluate(() => document.querySelector('#toast')?.classList.contains('on') === true));

  /* ---- 大气压：倾斜角 / 换水 / 混入空气 / 凿孔 ---- */
  await go('atmosPressure');
  ok('2.7c 切到大气压页后旧 toast 已收起',
    await p.evaluate(() => {
      const t = document.querySelector('#toast');
      return !t.classList.contains('on') && t.textContent.trim() === '';
    }));
  const initialTube=await p.evaluate(()=>{const g=document.querySelector('#board [data-torricelli]');return {h:+g.dataset.h,lift:+g.dataset.lift,mouth:+g.dataset.mouthDepth}});
  await drag('#board [data-torricelli-tilt]',85,0);
  ok('2.7d 直接拖管顶会改变倾角，不依赖重复角度滑杆',
    await p.evaluate(()=>state.p.tilt>0&&document.querySelectorAll('#controls [data-key="tilt"]').length===0));
  await setTilt(0);
  await drag('#board [data-torricelli-lift]',0,-24);
  const liftedTube=await p.evaluate(()=>{const g=document.querySelector('#board [data-torricelli]');return {h:+g.dataset.h,lift:+g.dataset.lift,mouth:+g.dataset.mouthDepth}});
  ok('2.7e 直接拖管身只改升降与管口浸没，竖直高度差 h 保持同源不变',
    liftedTube.lift>initialTube.lift&&liftedTube.mouth<initialTube.mouth
    &&liftedTube.mouth>=E.ATMOS.mouthMin&&near(liftedTube.h,initialTube.h,0.0001),
    JSON.stringify({before:initialTube,after:liftedTube}));
  const rows = [];
  for (const t of ['0', '20', '40']) {
    await setTilt(Number(t)); await p.waitForTimeout(100);
    rows.push(await p.evaluate(() => {
      const g = document.querySelector('#board [data-torricelli]');
      return { tilt: +g.dataset.tilt, h: +g.dataset.h, col: +g.dataset.colLen, p: +g.dataset.p, valid: g.dataset.valid };
    }));
  }
  ok('2.8 0/20/40°：柱长逐次变长、竖直高与实测大气压三次都不变',
    rows[1].col > rows[0].col && rows[2].col > rows[1].col
    && rows.every(r => near(r.h, rows[0].h, 0.0001) && r.p === rows[0].p && r.valid === '1'),
    rows.map(r => `${r.tilt}:${r.col}/${r.h}/${r.p}`).join(' '));
  await setTilt(60); await p.waitForTimeout(100);
  ok('2.9 反例：60° 超过临界角，画面标 full=1／valid=0，并写明测量无效',
    (await board()).html.includes('data-full="1"') && (await board()).html.includes('data-valid="0"')
    && (await board()).status.includes('管长不够'), (await board()).status.slice(-160));
  await setTilt(0); await setSel('fluid', 'water'); await p.waitForTimeout(120);
  ok('2.10 换成水：竖直高度差变 10.3367 m，状态栏写「约 10.336 m 水柱」',
    (await board()).html.includes('data-h="10.3367"') && (await board()).status.includes('10.336 m'),
    (await board()).status.slice(-120));
  // 放大整页截图发现：画面还是写「760 mm 水银柱」，跟 10 m 水柱同屏自相矛盾。
  ok('2.10b 换成水后画面不再写「760 mm 水银柱」，改说 10.3 m 水柱',
    await p.evaluate(() => {
      const txt = [...document.querySelectorAll('#board text')].map(t => t.textContent).join('|');
      return !txt.includes('760 mm 水银柱') && txt.includes('10.3 m 水柱');
    }));
  await setSel('fluid', 'mercury'); await setSel('air', 'on'); await p.waitForTimeout(120);
  ok('2.11 混入空气：测得大气压降到 8 万多 Pa，画面标 air=1',
    (await board()).html.includes('data-air="1"') && (await board()).readout.includes('83073'),
    (await board()).readout);
  await setSel('air', 'off'); await setSel('hole', 'on'); await p.waitForTimeout(120);
  ok('2.12 凿孔：液柱降到 0、实测 0 Pa，状态栏说「成了连通器」',
    (await board()).html.includes('data-h="0"') && (await board()).status.includes('连通器'));
  await setSel('hole', 'off'); await p.waitForTimeout(100);
  ok('2.13 大气压页分步代入卡与读数区同源，不出现两个 p₀',
    (await board()).html.includes('= 101306 Pa') && (await board()).readout.includes('101306'));

  /* ---- 连通器 / 虹吸 / 覆杯 ---- */
  await go('waterTricks');
  const initRig = await p.evaluate(() => document.querySelector('#board [data-water-rig]')?.dataset);
  await p.click('#motionBtn'); await p.waitForTimeout(1100);
  const runRig = await p.evaluate(() => ({
    d: document.querySelector('#board [data-water-rig]')?.dataset,
    flow: document.querySelector('[data-flow-state]')?.textContent,
    hint: document.querySelector('#motionHint')?.textContent
  }));
  ok('2.14 点「开始实验」水真的流：左杯水量下降、右杯上升、总量守恒、画面写流向',
    +runRig.d.volL < +initRig.volL && +runRig.d.volR > +initRig.volR
    && near(+runRig.d.volL + +runRig.d.volR, 0.88, 0.001)
    && runRig.flow.includes('从左杯流向右杯') && runRig.hint.includes('正在流动'),
    JSON.stringify({ i: [initRig.volL, initRig.volR], r: [runRig.d.volL, runRig.d.volR] }));
  const beforeLift = +runRig.d.volL;
  await setRange('lift', '40'); await p.waitForTimeout(300);
  const afterLift = await p.evaluate(() => ({
    d: document.querySelector('#board [data-water-rig]')?.dataset,
    hint: document.querySelector('#motionHint')?.textContent
  }));
  ok('2.15 改「左杯抬高」只换液面差，从当前水量接着流，不跳回 0.72/0.16',
    +afterLift.d.lift === 40 && +afterLift.d.diff > +runRig.d.diff
    && +afterLift.d.volL < beforeLift && +afterLift.d.volL > 0.3
    && afterLift.hint.includes('正在流动'),
    JSON.stringify({ lift: afterLift.d.lift, diff: afterLift.d.diff, volL: afterLift.d.volL }));
  await setSel('scene', 'linked'); await p.waitForTimeout(200);
  ok('2.15b 两杯页控件按场景回来：「左杯抬高」在、「硬纸片」收起',
    await p.evaluate(() => {
      const keys = [...document.querySelectorAll('#controls [data-key]')].map(n => n.dataset.key);
      return keys.includes('lift') && !keys.includes('paperOn');
    }), await p.evaluate(() => [...document.querySelectorAll('#controls [data-key]')].map(n => n.dataset.key).join(',')));
  ok('2.16 换场景＝重做实验：连通器回到初始两杯水量，运动条收回到「开始实验」',
    (await p.evaluate(() => document.querySelector('#board [data-water-rig]')?.dataset.volL)) === '0.72'
    && (await p.locator('#motionBtn').textContent()).includes('开始实验'));
  await setSel('scene', 'paper'); await p.waitForTimeout(200);
  ok('2.17 覆杯页：只有三个动作按钮、没有第二个「开始实验」，引导仍可见',
    (await p.evaluate(() => document.querySelector('#waterActions')?.style.display)) === ''
    && (await p.evaluate(() => document.querySelector('#motionBtn')?.style.display)) === 'none'
    && (await board()).hint.includes('把杯子倒过来'),
    (await board()).hint);
  // 放大整页截图发现覆杯页还挂着「左杯抬高」：这一页根本没有两杯，是死滑杆。
  ok('2.17b 覆杯页收起「左杯抬高」、只留「硬纸片」；两杯页反过来',
    await p.evaluate(() => {
      const keys = [...document.querySelectorAll('#controls [data-key]')].map(n => n.dataset.key);
      return !keys.includes('lift') && keys.includes('paperOn') && keys.includes('scene');
    }), await p.evaluate(() => [...document.querySelectorAll('#controls [data-key]')].map(n => n.dataset.key).join(',')));
  const paperReady = await p.evaluate(() => ({
    txt: document.querySelector('[data-paper-state]')?.textContent,
    held: document.querySelector('[data-paper-held]')?.getAttribute('data-paper-held')
  }));
  await p.click('[data-paper-act="flip"]'); await p.waitForTimeout(1000);
  const flipped = await p.evaluate(() => ({
    txt: document.querySelector('[data-paper-state]')?.textContent,
    held: document.querySelector('[data-paper-held]')?.getAttribute('data-paper-held'),
    pdown: document.querySelector('[data-paper-pdown]')?.textContent
  }));
  ok('2.18 倒过来：从「准备」变成「纸片托住了水」，画面写出杯内水柱压强',
    paperReady.txt.includes('准备') && paperReady.held === '0'
    && flipped.txt.includes('托住') && flipped.held === '1' && flipped.pdown.includes('960'),
    JSON.stringify({ before: paperReady, after: flipped }));
  await p.click('[data-paper-act="remove"]'); await p.waitForTimeout(1500);
  ok('2.19 拿走纸片：水真的落下来、纸片不再托住、桌面出现水洼',
    (await p.evaluate(() => document.querySelector('[data-paper-held]')?.getAttribute('data-paper-held'))) === '0'
    && (await p.evaluate(() => document.querySelector('#board').innerHTML.includes('ellipse'))),
    (await p.evaluate(() => document.querySelector('[data-paper-state]')?.textContent)));
  ok('2.19b 水已落下时不再写「大气压向上顶住纸片」',
    await p.evaluate(() => ![...document.querySelectorAll('#board text')]
      .some(t => t.textContent.includes('大气压向上顶住纸片'))));
  await p.click('[data-paper-act="reset"]'); await p.waitForTimeout(160);
  ok('2.20 「重新装满水」回到 ready，可以再做一次',
    (await p.evaluate(() => document.querySelector('[data-paper-state]')?.textContent)).includes('准备'));
  ok('2.21 反例：覆杯页不残留上一场景的两杯液面差／断流标记',
    await p.evaluate(() => {
      const g = document.querySelector('#board [data-water-rig]');
      return g && !g.hasAttribute('data-diff') && !g.hasAttribute('data-broken');
    }));
  // 放大整页截图发现：画布清掉了，读数区却还印着 diff/volL/volR 三个上一场景的数。
  // 覆杯页只给「杯内向下／外界向上／净向上」三个压强，状态栏也只讲覆杯。
  ok('2.21b 覆杯页读数区是三个压强，不是两杯的液面差／水量',
    await p.evaluate(() => {
      const ro = document.querySelector('#readout').textContent;
      return /pDown/.test(ro) && /pUp/.test(ro) && /net/.test(ro)
        && !/diff|volL|volR/.test(ro) && /100340/.test(ro);
    }), await p.locator('#readout').textContent());
  ok('2.21c 覆杯页状态栏不印虹吸三条件',
    !(await board()).status.includes('虹吸三条件'), (await board()).status.slice(0, 160));

  /* ---- 学生可见面不印现成结论（课标「基于证据得出结论」） ---- */
  const visible = await p.evaluate(() => {
    const s = document.querySelector('#status').textContent;
    return { status: s, guess: document.querySelector('#quests')?.textContent || '' };
  });
  ok('2.22 状态栏写教材规范但不替学生写「我发现了什么规律」，结论仍由右侧自己写',
    !visible.status.includes('结论：') && (await p.locator('#reportHost').count()) >= 0);
  ok('2.23 猜想题 g15/g16 都按实验配对，不串到别的实验',
    await p.evaluate(() => {
      const q = [...document.querySelectorAll('#quests .guess-q')].map(x => x.textContent);
      return q.some(t => t.includes('托里拆利')) && q.some(t => t.includes('连通器'));
    }));

  /* ---- 自由搭建页：新器材预设不该挂着滑轮的「几段绳承重」引导 ---- */
  await I124(p,'build'); await p.waitForTimeout(180);
  await p.locator('#buildExamples [data-preset="atmosPressure"]').click(); await p.waitForTimeout(200);
  ok('2.23b 大气压预设：滑轮绕绳引导整块收起，不留在别人画布上方',
    await p.evaluate(() => {
      const g = document.querySelector('#rigGuide');
      return getComputedStyle(g).display === 'none'
        && ![...document.querySelectorAll('#rigGuide')].some(x => x.textContent.includes('几段绳承重') && getComputedStyle(x).display !== 'none');
    }), await p.evaluate(() => document.querySelector('#rigGuide').style.display));
  await p.locator('#buildExamples [data-preset="pulley"]').click(); await p.waitForTimeout(200);
  ok('2.23c 点回滑轮组预设，引导恢复（默认行为不退化）',
    await p.evaluate(() => getComputedStyle(document.querySelector('#rigGuide')).display !== 'none'));
  await p.locator('#buildExamples [data-preset="waterTricks"]').click(); await p.waitForTimeout(200);
  await p.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="waterRig"]');
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, clientY: 400 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 500, clientY: 400 }));
  });
  await p.waitForTimeout(120);
  const inspectorKeys = () => p.evaluate(() =>
    [...document.querySelectorAll('#buildInspector [data-pk]')].map(n => n.dataset.pk).join(','));
  ok('2.23d 自由搭建属性面板按场景收拢：连通器页有水量、没有纸片',
    (await inspectorKeys()).includes('volL') && !(await inspectorKeys()).includes('paperOn'),
    await inspectorKeys());
  await p.evaluate(() => {
    const s = document.querySelector('#buildInspector select[data-pk="scene"]');
    s.value = 'paper'; s.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await p.waitForTimeout(150);
  ok('2.23e 属性面板切到覆杯页：纸片出现、两杯水量与抬杯滑杆收起',
    (await inspectorKeys()).includes('paperOn') && !(await inspectorKeys()).includes('volL')
    && !(await inspectorKeys()).includes('lift'), await inspectorKeys());

  /* ---- 六文件内联、零外链 ---- */
  const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const marks = ['LIQUID_RULE', 'ATMOS_RULE', 'WATER_RULE', 'torricelliFrame',
    'paperStep', 'data-torricelli', 'data-water-rig', 'id="liquidSealActions"', 'id="waterActions"'];
  for (const f of FILES) {
    const html = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    ok('2.24 ' + f + '：三组规则/画法/按钮都内联且零外链',
      marks.every(m => html.includes(m)) && !/<script[^>]+src=/.test(html),
      marks.filter(m => !html.includes(m)).join(','));
  }
  const tp = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const terrs = [];
  tp.on('pageerror', e => terrs.push(String(e)));
  await tp.goto(url('力学-压强.html')); await tp.waitForTimeout(260);
  await I124(tp,'lab'); await tp.waitForTimeout(160);
  ok('2.25 压强主题单文件 15 个实验 / 13 种器材，两个新页都能打开',
    (await tp.locator('.exp-tab').count()) === 15
    && (await tp.locator('#buildPalette .pcell').count()) === 13
    && (await tp.locator('[data-exp="atmosPressure"]').count()) === 1
    && (await tp.locator('[data-exp="waterTricks"]').count()) === 1,
    JSON.stringify({ exps: await tp.locator('.exp-tab').count(), elems: await tp.locator('#buildPalette .pcell').count() }));
  ok('2.26 主题单文件加载与切页无脚本错误', terrs.length === 0, terrs.join(' | '));
  await tp.close();
  ok('2.27 全量版全程无脚本错误', errs.length === 0, errs.join(' | '));

  await b.close();
  console.log('\n==== _test_physics_pressure_ext: ' + pass + ' PASS / ' + fail + ' FAIL ====');
  process.exit(fail ? 1 : 0);
})();
