/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 「按 MVC／组件化／可复用／可配置实现《测量斜面的机械效率》」专项。
 *
 * 对标结论（分级自曝，见讲稿）：
 *  能借＝教材装置沿斜面匀速拉动、Gh/FL 读数链、η—θ 的图；
 *  不借＝把 μ 当输入滑杆、F=G(sinθ+μcosθ) 冒充测得的拉力、
 *        把「θ 越大效率越高」印在画面上、s+=dt*0.4 的纯几何循环、
 *        用理论公式采样画 η(θ) 曲线、1.67MB Canvas 单文件。
 *  教材依据＝人教版八下 12.4 第 2 课时（测 G → 匀速沿斜面拉、拉力与斜面平行
 *        → 量 s、h、读 F → η=Gh/(Fs)；改倾角／铺棉布毛巾做对照；控制变量）。
 *  外部成熟做法＝PhET《The Ramp》活动让学生打开 Measuring Tape 量斜面长、
 *        读平行力图的 F、自己填表算效率、重复不同高度；Nelson 探究单先写
 *        假设与预测、用弹簧测力计测「匀速拉动所需的平均力」。
 *
 * 三格验证：① 旧题不退化（其它实验记录闸门、六文件零外链）；
 *          ② 新题（教材四量、匀速闸门、两组对照、图只用记录点、两页同源）；
 *          ③ 反例（忽快忽慢／没跑完不许记、非本实验不受影响、文字不重叠）。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 600)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;

/* ============ 1. 内核：公式、几何、逐帧、结论判定 ============ */
const E = require('../mechanics-engine.js');
const grades = ['gentle', 'medium', 'steep'];
const angles = grades.map(g => E.inclineEffParams({ grade: g, surface: 'wood', G: 2 }).angle);
ok('1.1 教材规则写清「先测 G、匀速沿斜面拉、量 s 和 h、η=Gh/(Fs)」，没印结论',
  E.INCLINE_RULE.includes('匀速') && E.INCLINE_RULE.includes('Gh/(Fs)')
  && !/越高|越大/.test(E.INCLINE_RULE), E.INCLINE_RULE);
ok('1.2 同一块 0.50 m 木板只换木垫：15/25/35°，h=s·sinθ，G 不进 η',
  JSON.stringify(angles) === '[15,25,35]'
  && grades.every(g => {
    const a = E.inclineEffParams({ grade: g, surface: 'wood', G: 2 });
    const b = E.inclineEffParams({ grade: g, surface: 'wood', G: 5 });
    return near(a.h, 0.5 * Math.sin(a.angle * Math.PI / 180), 0.001)
      && near(a.eta, b.eta, 0.001) && near(a.Wh, b.Wh * 0.4, 0.001);
  }), JSON.stringify(grades.map(g => E.inclineEffParams({ grade: g, surface: 'wood', G: 2 }))));
const w = grades.map(g => E.inclineEffParams({ grade: g, surface: 'wood', G: 2 }));
const surf = ['wood', 'cotton', 'towel'].map(s => E.inclineEffParams({ grade: 'medium', surface: s, G: 2 }));
ok('1.3 教材方向：同一接触面越陡效率越高、越费力；同一倾角越粗糙效率越低',
  w[0].eta < w[1].eta && w[1].eta < w[2].eta
  && w[0].F < w[1].F && w[1].F < w[2].F
  && surf[0].eta > surf[1].eta && surf[1].eta > surf[2].eta,
  JSON.stringify({ w: w.map(x => [x.eta, x.F]), s: surf.map(x => [x.eta, x.F]) }));
ok('1.4 W额=W总−W有=f·s（克服摩擦做功），不是凭空算出来的数',
  w.every(q => near(q.We, q.f * q.s, 0.001) && near(q.Wh + q.We, q.Wt, 0.001)),
  JSON.stringify(w.map(q => [q.We, q.f * q.s])));
ok('1.5 理想匀速 F=G·sinθ+μG·cosθ，量程随 F 自动升到 5/10 N',
  w.every(q => near(q.F, 2 * Math.sin(q.angle * Math.PI / 180) + q.mu * 2 * Math.cos(q.angle * Math.PI / 180), 0.001))
  && E.inclineEffParams({ grade: 'steep', surface: 'towel', G: 5 }).range === 10,
  JSON.stringify(w.map(q => q.F)));
const g25 = E.inclineEffGeometry({ grade: 'medium', surface: 'wood', G: 2, x: 110, y: 450 });
ok('1.6 画面几何与物理同源：上端坐标由 s、θ 算，footX/footY 跟着元件走',
  near(g25.px, 440, 0.01) && near(g25.topY, 450 - 440 * Math.sin(25 * Math.PI / 180), 0.02)
  && E.inclineEffGeometry({ grade: 'gentle', x: 200, y: 400 }).footX === 200,
  JSON.stringify(g25));
const f0 = E.inclineEffFrame({ grade: 'medium', surface: 'wood', G: 2, pull: 'uniform' }, 0, 3);
const f1 = E.inclineEffFrame({ grade: 'medium', surface: 'wood', G: 2, pull: 'uniform' }, 1.5, 3);
const f2 = E.inclineEffFrame({ grade: 'medium', surface: 'wood', G: 2, pull: 'uniform' }, 3, 3);
const fj = E.inclineEffFrame({ grade: 'medium', surface: 'wood', G: 2, pull: 'jerky' }, 1.5, 3);
ok('1.7 逐帧真的推进：sNow=s·u/T、hNow=h·u/T，匀速时表盘读数恒等于 F',
  f0.frac === 0 && near(f1.frac, 0.5) && f2.frac === 1
  && near(f1.sNow, 0.25) && near(f1.hNow, f1.h / 2, 0.001)
  && f1.reading === f1.F && f2.stable === true && f2.phase.includes('顶端'),
  JSON.stringify([f0.frac, f1.frac, f2.frac, f1.sNow, f1.reading, f2.phase]));
ok('1.8 忽快忽慢只让示数晃、不改物理 F，且标记这一组不能记录',
  fj.stable === false && fj.F === f1.F && fj.reading !== f1.F
  && E.inclineEffFrame({ grade: 'medium', pull: 'jerky' }, 9, 3).frac === 1,
  JSON.stringify([fj.F, fj.reading, fj.stable]));
const sol = E.solve('inclineEff', { grade: 'medium', surface: 'wood', G: 2, pull: 'uniform' });
const solBad = E.solve('inclineEff', { grade: 'medium', surface: 'wood', G: 2, pull: 'jerky' });
ok('1.9 solve 返回教材四量与三个算出的量；非匀速 ok=false、verdict 讲清原因',
  ['G', 'h', 'F', 's', 'Wh', 'Wt', 'We', 'eta'].every(k => typeof sol.values[k] === 'number')
  && sol.ok === true && solBad.ok === false && solBad.verdict.includes('匀速')
  && !sol.verdict.includes('越高'), JSON.stringify(sol.values));
const rows = [
  { kind: 'inclineEff', angle: 15, surface: 'wood' },
  { kind: 'inclineEff', angle: 35, surface: 'wood' },
  { kind: 'inclineEff', angle: 35, surface: 'towel' }
];
ok('1.10 结论判定：要改倾角、改接触面两组对照都齐，结论自己写且说到两个量',
  !E.inclineEffConclusionReady(rows, '').ok
  && !E.inclineEffConclusionReady(rows, '效率变高了').ok
  && !E.inclineEffConclusionReady(rows.slice(0, 2), '倾角越大效率越高，接触面越粗糙效率越低').ok
  && E.inclineEffConclusionReady(rows, '同一接触面倾角越大效率越高，同一倾角接触面越粗糙效率越低，总功里额外功变多').ok,
  JSON.stringify(E.inclineEffConclusionReady(rows, '倾角越大效率越高，接触面越粗糙效率越低，额外功变多')));

/* ============ 2. 元件注册表：一次登记，两页复用 ============ */
const EL = require('../mechanics-elements.js');
const T = EL.TYPES.inclineRig;
const base = { id: 'ir', type: 'inclineRig', x: 110, y: 450, grade: 'medium', surface: 'wood', G: 2, pull: 'uniform', run: 0 };
const paint = (c, v) => EL.paint(Object.assign({}, base, c || {}), v || {});
ok('2.1 斜面装置登记了 5 个可配置物理特性，solveKind 指向同一个内核规则',
  !!T && T.solveKind === 'inclineEff'
  && ['grade', 'surface', 'G', 'pull', 'run'].every(k => !!T.props[k])
  && EL.hitOf(base).w === 620, JSON.stringify(Object.keys(T.props)));
const pBase = paint({}, { frac: 0.4, reading: 1.389, stable: true });
ok('2.2 画法把整套教材器材都画出来：木板/木垫/刻度尺/木块/细线/测力计/高度线/受力图/读数卡',
  ['data-incline-board', 'data-incline-wedge', 'data-incline-ruler', 'data-incline-block',
    'data-incline-string', 'data-incline-scale', 'data-incline-height',
    'data-incline-forces', 'data-incline-card', 'data-incline-eta'].every(k => pBase.includes(k)),
  pBase.slice(0, 200));
ok('2.3 画法读内核同一份数：η、h、F、量程都和 solve 对得上',
  pBase.includes('η = ' + sol.values.eta + '%')
  && pBase.includes('h = ' + sol.values.h + ' m')
  && pBase.includes('F = ' + sol.values.F + ' N')
  && pBase.includes('量程 ' + sol.values.range + ' N')
  && pBase.includes('data-angle="25"'), 'paint/solve 不同源');
ok('2.4 改倾斜程度、接触面、物重，画面属性与读数同步变，不是死参数',
  paint({ grade: 'steep' }).includes('data-angle="35"')
  && paint({ surface: 'towel' }).includes('data-surface="towel"')
  && paint({ G: 4 }).includes('data-g="4"')
  && paint({ G: 4 }).includes('G = 4 N'), 'props 没进画面');
ok('2.5 拉动进度真的改位置：进度条宽度、已走 s、升高 h 都按 frac 变',
  /data-incline-progress="1" data-s-now="0.2"/.test(pBase)
  && /data-incline-progress="1" data-s-now="0.5"/.test(paint({}, { frac: 1 }))
  && /data-incline-h-label/.test(paint({}, { frac: 1 })), 'frac 没进画面');
const pBad = paint({ pull: 'jerky' }, { frac: 0.2, stable: false, reading: 1.5 });
ok('2.6 非匀速：不画「合力为零」的受力箭头、写明不能记录，卡片标题也变',
  !pBad.includes('data-incline-force="F"')
  && pBad.includes('合力不为零') && pBad.includes('data-incline-unstable')
  && pBad.includes('忽快忽慢（不能记录）') && pBase.includes('data-incline-force="F"'),
  pBad.slice(0, 300));
ok('2.7 现成结论没有印在画面上（只有教材步骤、理想模型标注和本组读数）',
  !/越陡.*效率越高|越大.*效率越高/.test(pBase)
  && pBase.includes('〔拓展·理想化〕') && pBase.includes('真实实验要读测力计示数'),
  '画面印了答案');

/* ============ 3. 浏览器：两个交付文件走真人路径 ============ */
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async f => {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    p.on('pageerror', e => errs.push(f + ' :: ' + String(e)));
    await p.goto(url(f)); await p.waitForTimeout(350);
    await I124(p,'lab'); await p.waitForTimeout(160);
    return p;
  };
  const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(180));
  const setSel = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls select[data-key="${k}"]`);
    if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, [k, v]);
  const setRange = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls input[data-key="${k}"]`);
    if (!n) return false; n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); return true;
  }, [k, v]);
  const snap = p => p.evaluate(() => {
    const q = s => document.querySelector(s), t = s => (q(s)?.textContent || '').trim();
    const rig = q('[data-incline-rig]');
    return {
      exp: state.exp, angle: rig?.dataset.angle, surface: rig?.dataset.surface,
      stable: rig?.dataset.stable, phase: rig?.dataset.phase,
      eta: t('[data-incline-eta]'), g: t('[data-incline-g]'), f: t('[data-incline-f]'),
      wh: t('[data-incline-wh]'), wt: t('[data-incline-wt]'), we: t('[data-incline-we]'),
      hLabel: t('[data-incline-h-label]'), card: t('[data-incline-card]'),
      progress: q('[data-incline-progress]')?.getAttribute('width'),
      sNow: q('[data-incline-progress]')?.getAttribute('data-s-now'),
      reading: q('[data-incline-scale]')?.getAttribute('data-reading'),
      forces: document.querySelectorAll('[data-incline-force]').length,
      unstable: !!q('[data-incline-unstable]'),
      readout: t('#readout'), status: t('#status'),
      btn: t('#labRec'), gate: q('#labRec')?.getAttribute('data-record-gate'),
      hint: t('#motionHint'), recs: (state.records || []).length,
      guess: !!q('[data-guess-for="g17"]'),
      step2: q('[data-step-state="2"]')?.textContent,
      curvePts: q('#curveLine')?.getAttribute('points') || '',
      chartTitle: [...document.querySelectorAll('#dataPanel .tip-small')].map(x => x.textContent).join(' | '),
      toast: t('#toast'), done: labMotion.done
    };
  });
  const runOnce = async (p, ms = 3300) => {
    await p.click('#motionBtn'); await p.waitForTimeout(ms);
  };
  const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];

  for (const f of ['力学-简单机械.html', '力学实验台.html']) {
    const p = await open(f);
    const tag = f === '力学实验台.html' ? '总复习版' : '机械主题单文件';
    ok(`3.1 ${tag}：实验入口存在、带 4 个控件、先猜题 g17 出现`,
      await p.evaluate(() => !!document.querySelector('[data-exp="inclineEff"]'))
      && (await p.evaluate(() => [...document.querySelectorAll('#quests [data-guess-for]')].map(x => x.dataset.guessFor))).includes('g17'),
      tag);
    await go(p, 'inclineEff');
    const s0 = await snap(p);
    ok(`3.2 ${tag}：首屏四量齐全、η=60.8%、没跑完不许记`,
      s0.exp === 'inclineEff' && s0.angle === '25' && s0.eta === 'η = 60.8%'
      && s0.g.includes('G = 2 N') && s0.f.includes('1.389')
      && s0.hLabel.includes('h = 0.2113 m') && s0.gate === 'blocked'
      && s0.btn.includes('先匀速拉完一组') && s0.recs === 0,
      JSON.stringify(s0));
    ok(`3.3 ${tag}：读数区、状态栏、运动条都读同一份内核，且写明真实实验要读测力计`,
      s0.readout.includes('60.8') && s0.status.includes('Gh/(Fs)')
      && s0.status.includes('〔拓展·理想化〕') && s0.hint.includes('匀速'),
      JSON.stringify({ ro: s0.readout, st: s0.status.slice(0, 120) }));
    ok(`3.4 ${tag}：教材四件器材＋受力插框都在，现成结论没印在画面`,
      s0.forces === 4 && !s0.card.includes('越陡')
      && (await p.evaluate(() => document.querySelectorAll('[data-incline-force]').length)) === 4,
      JSON.stringify({ forces: s0.forces, card: s0.card.slice(0, 100) }));
    await p.click('#motionBtn'); await p.waitForTimeout(1100);
    const sMid = await snap(p);
    ok(`3.5 ${tag}：点运行后木块真的沿斜面走，读数稳定、进度与 s 同步`,
      Number(sMid.progress) > 0 && Number(sMid.progress) < 440
      && Number(sMid.sNow) > 0 && Number(sMid.sNow) < 0.5
      && sMid.reading === '1.389' && sMid.hint.includes('匀速拉动'),
      JSON.stringify({ pr: sMid.progress, sn: sMid.sNow, hint: sMid.hint }));
    await p.waitForTimeout(2400);
    const sDone = await snap(p);
    ok(`3.6 ${tag}：拉到顶端后闸门才放行、按钮写「已匀速拉完」`,
      sDone.done === true && sDone.gate === 'ok' && sDone.btn.includes('已匀速拉完')
      && sDone.progress === '440' && sDone.sNow === '0.5' && sDone.phase.includes('顶端'),
      JSON.stringify({ done: sDone.done, gate: sDone.gate, pr: sDone.progress }));
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(220);
    const sRec = await snap(p);
    ok(`3.7 ${tag}：记下的正是教材 9 列（G/h/F/s/W有/W总/η 都在）`,
      sRec.recs === 1 && await p.evaluate(() => {
        const th = [...document.querySelectorAll('#dataPanel th')].map(x => x.textContent.trim());
        return ['θ/°', '接触面', 'G/N', 'h/m', 'F/N', 's/m', 'W有/J', 'W总/J', 'η/%'].every(x => th.includes(x));
      }), await p.evaluate(() => document.querySelector('#dataPanel table')?.innerText));
    const wideTbl = await p.evaluate(() => {
      const box = document.querySelector('[data-rec-scroll]');
      if (!box) return { err: '没有横向滚动容器' };
      const tip = document.querySelector('[data-rec-scroll-tip]');
      const ths = [...document.querySelectorAll('#dataPanel th')];
      /* 竖排的标志是「又高又挤」，不是「窄」：「次」「s/m」本来就该窄。
       * 量两件事：表头只有一行（高 ≤30）、文字没被容器压到要溢出。 */
      const singleLine = ths.every(t => t.getBoundingClientRect().height <= 30);
      const notSqueezed = ths.every(t => t.scrollWidth <= t.clientWidth + 1);
      const scrollable = box.scrollWidth > box.clientWidth + 40;
      box.scrollLeft = box.scrollWidth;
      const last = ths[ths.length - 1].getBoundingClientRect();
      const view = box.getBoundingClientRect();
      const etaVisible = last.right <= view.right + 2 && last.left >= view.left - 2;
      box.scrollLeft = 0;
      return { cols: box.dataset.recCols, singleLine, notSqueezed, scrollable, etaVisible,
        tipOk: !!tip && tip.textContent.includes('9 列'), sw: box.scrollWidth, cw: box.clientWidth,
        th: ths.map(t => [Math.round(t.getBoundingClientRect().width), Math.round(t.getBoundingClientRect().height)]) };
    });
    ok(`3.7b ${tag}：9 列表格在 300px 右栏里不挤成竖排，横向滑动真能读到最右的 η`,
      wideTbl.cols === '9' && wideTbl.singleLine && wideTbl.notSqueezed
      && wideTbl.scrollable && wideTbl.etaVisible && wideTbl.tipOk,
      JSON.stringify(wideTbl));
    /* 忽快忽慢：闸门拦下，不进表，画面也不再谎称合力为零。 */
    await setSel(p, 'pull', 'jerky');
    const sJerky = await snap(p);
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(220);
    const sReject = await snap(p);
    ok(`3.8 ${tag}：忽快忽慢时示数在晃，不能记录、不画匀速受力图、提示讲清教材原因`,
      sJerky.gate === 'blocked' && sJerky.forces === 0 && sJerky.unstable === true
      && sReject.recs === 1 && sReject.toast.includes('匀速')
      && sJerky.btn.includes('先改回匀速拉动'),
      JSON.stringify({ gate: sJerky.gate, forces: sJerky.forces, toast: sReject.toast }));
    await setSel(p, 'pull', 'uniform');
    /* 三组对照：同面改倾角、同倾角铺棉布；每组都真的匀速跑完再记。 */
    await setSel(p, 'grade', 'gentle'); await runOnce(p);
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(160);
    await setSel(p, 'surface', 'towel'); await runOnce(p);
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(220);
    const sThree = await snap(p);
    ok(`3.9 ${tag}：三组数据两组对照齐了，图只用记下的 3 个点（不是理论曲线）`,
      sThree.recs === 3 && sThree.curvePts.split(' ').length === 3
      && sThree.chartTitle.includes('倾斜角 θ')
      && await p.evaluate(() => stepRecordReady('inclineEff', state.records) === true),
      JSON.stringify({ recs: sThree.recs, pts: sThree.curvePts, chart: sThree.chartTitle.slice(0, 160) }));
    ok(`3.10 ${tag}：数据真的随倾角／接触面变，η 不是同一个数`,
      await p.evaluate(() => {
        const r = state.records.map(x => x.eta);
        return r.length === 3 && new Set(r).size === 3
          && new Set(state.records.map(x => x.angle)).size === 2
          && new Set(state.records.map(x => x.surface)).size === 2;
      }), await p.evaluate(() => JSON.stringify(state.records)));
    /* 结论仍由学生写：没写不算过，写了且覆盖两组才算过。 */
    const before = await p.evaluate(() => !!state.done.g17);
    await p.evaluate(() => {
      const t = document.querySelector('#stepConclusion') || document.querySelector('#conclusionText');
      if (t) { t.value = '同一接触面倾角越大效率越高但越费力；同一倾角接触面越粗糙效率越低，因为额外功变多、总功变大。'; t.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    await p.waitForTimeout(200);
    ok(`3.11 ${tag}：结论不写不算过，写了且说清两组对照才过关`,
      before === false && await p.evaluate(() => !!state.done.g17),
      await p.evaluate(() => JSON.stringify({ done: state.done.g17, txt: state.conclusion })));
    await p.close();
  }

  /* ============ 4. 自由搭建：同一份元件注册表 ============ */
  {
    const p = await open('力学-简单机械.html');
    await I124(p,'build'); await p.waitForTimeout(180);
    ok('4.1 元件库按主题收拢后仍有斜面装置，预设按钮也在',
      await p.evaluate(() => [...document.querySelectorAll('#buildPalette [data-type]')].some(x => x.dataset.type === 'inclineRig')
        && !!document.querySelector('[data-preset="inclineEff"]')),
      'palette/preset');
    await p.click('[data-preset="inclineEff"]'); await p.waitForTimeout(220);
    ok('4.2 点预设只生成一件登记过的器材，画布与读数区同源',
      await p.evaluate(() => build.comps.length === 1 && build.comps[0].type === 'inclineRig'
        && !!document.querySelector('[data-incline-rig]')
        && document.querySelector('[data-incline-eta]')?.textContent.includes('60.8')),
      await p.evaluate(() => JSON.stringify(build.comps)));
    await p.evaluate(() => { build.sel = build.comps[0].id; renderBuildInspector(); });
    const before = await p.evaluate(() => document.querySelector('[data-incline-eta]')?.textContent);
    await p.evaluate(() => {
      const n = document.querySelector('#buildInspector select[data-pk="grade"]');
      n.value = 'steep'; n.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await p.waitForTimeout(180);
    ok('4.3 自由搭建改「倾斜程度」，画面角度、h、η 一起变（不是摆着好看的死参数）',
      await p.evaluate(() => document.querySelector('[data-incline-rig]')?.dataset.angle === '35')
      && await p.evaluate(() => document.querySelector('[data-incline-h-label]')?.textContent.includes('0.2868'))
      && before !== await p.evaluate(() => document.querySelector('[data-incline-eta]')?.textContent),
      await p.evaluate(() => document.querySelector('[data-incline-eta]')?.textContent));
    await p.evaluate(() => {
      const n = document.querySelector('#buildInspector input[data-pk="run"]');
      n.value = '1'; n.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await p.waitForTimeout(180);
    ok('4.4 自由搭建拖「拉动进度」木块走到顶端，s/h 与实验台同一份内核',
      await p.evaluate(() => document.querySelector('[data-incline-progress]')?.getAttribute('data-s-now') === '0.5'
        && document.querySelector('[data-incline-phase]')?.textContent.includes('已拉到顶端')),
      await p.evaluate(() => document.querySelector('[data-incline-phase]')?.textContent));
    await p.close();
  }

  /* ============ 5. 六文件同源与反例 ============ */
  {
    const rows = FILES.map(f => {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      return { f, src: (h.match(/<script src=/g) || []).length,
        rule: h.includes('INCLINE_RULE'), rig: h.includes('registerElement(\'inclineRig\''),
        exp: h.includes('inclineEff:'), card: h.includes('data-incline-card'),
        gate: h.includes('canRecord'), ready: h.includes('inclineEffConclusionReady'),
        chart: h.includes('机械效率 η — 倾斜角 θ') };
    });
    ok('5.1 七个交付 HTML 都内联同一套规则／元件／实验／闸门／图，且 0 个外链',
      rows.length === 7 && rows.every(r => r.src === 0 && r.rule && r.rig && r.exp && r.card && r.gate && r.ready && r.chart),
      JSON.stringify(rows));
    const p = await open('力学-浮力.html');
    ok('5.2 反例：浮力主题没有斜面实验入口，记录闸门也没被新规则串改',
      await p.evaluate(() => !document.querySelector('[data-exp="inclineEff"]')
        && typeof leverRecordGate === 'function' && leverRecordGate().ok === true),
      '浮力主题');
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(200);
    ok('5.2b 反例：浮力 4 列表格仍是原来那张 table，没被宽表分支包一层（旧课件 DOM 不变）',
      await p.evaluate(() => !!document.querySelector('#dataPanel table')
        && !document.querySelector('[data-rec-scroll]')
        && !document.querySelector('[data-rec-scroll-tip]')),
      await p.evaluate(() => document.querySelector('#dataPanel')?.innerText.slice(0, 140)));
    await p.close();
    const p2 = await open('力学实验台.html');
    ok('5.3 总复习版 74 个实验、机械主题文件 8 个实验，旧实验顺序没变',
      await p2.evaluate(() => document.querySelectorAll('[data-exp]').length === 74
        && document.querySelector('[data-exp]')?.dataset.exp === 'gravity'),
      await p2.evaluate(() => [...document.querySelectorAll('[data-exp]')].map(x => x.dataset.exp).join(',')));
    /* 宽表分支不只服务斜面效率：大气压测量(8 列)、能量滑板(9 列) 同样被修好。
     * 反例只断言「列数 <8 的旧实验确实不进这个分支」，不谎称只有一页受益。 */
    ok('5.3b 反例：列数 <8 的旧实验不进横向滚动分支；同样宽的两页顺带一起修好',
      await p2.evaluate(() => {
        if (typeof EXP_KINDS === 'undefined') return false;
        const all = Object.entries(EXP_KINDS).filter(([, d]) => d.cols);
        const wide = all.filter(([, d]) => d.cols.length >= 8).map(([k]) => k);
        const narrow = all.filter(([, d]) => d.cols.length < 8);
        return narrow.length > 0 && narrow.every(([, d]) => d.cols.length < 8)
          && wide.includes('inclineEff') && wide.includes('atmosPressure') && wide.includes('energySkate');
      }),
      await p2.evaluate(() => typeof EXP_KINDS === 'undefined' ? 'EXP_KINDS 不可见'
        : Object.entries(EXP_KINDS).map(([k, d]) => k + ':' + (d.cols ? d.cols.length : 0)).join(',')));
    await p2.close();
  }
  ok('5.4 全程 0 页面脚本错误', errs.length === 0, JSON.stringify(errs));
  console.log('\n==== 斜面效率实验专项：' + pass + ' PASS / ' + fail + ' FAIL ====');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
