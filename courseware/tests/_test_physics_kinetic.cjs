/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 「参考懂了鸭动能作品，新增人教版八下 11.3 动能实验」专项。
 *
 * 对标结论（分级自曝，见讲稿）：
 *  规范性（教材／中考题）：转换法用木块被推距离 s 显示动能；同一钢球不同高度
 *    由静止滚下探究速度；不同钢球同一高度探究质量；每次木块阻力相同；
 *    水平面绝对光滑（f=0）木块不停、转换法失效；木块滑出木板的改进措施。
 *  能借（真迁移）：教材装置形态＋双刻度尺、前几次停止标记、分段真运动、
 *    钢球按材料弧长自转、记满两组后自动按控制变量出结论。
 *  不照搬：v=√(2gh)/Ek=½mv²/s=Ek/f 当初中主结论（统一标「拓展·理想化」）、
 *    a2=f/m钢球（改为 aBlock=f/m木块）、钢球粘着木块一起滑、1.67MB 无分层 Canvas 单文件。
 *
 * 三格验证：
 *  ① 旧题——杠杆记录闸门、其它实验记录、六个主题文件、零外链不退化；
 *  ② 新题——内核公式/逐帧三段运动、实验台页真跑、三组控制变量、阻力不同反例、
 *     滑出 100 cm 反例、自由搭建页三件器材的关联读数；
 *  ③ 反例与迁移——没跑完不让记、f 不同的组不进结论、超量程不让记、
 *     主题单文件也能跑、五行教材规则文字不与高度尺相交、无脚本错误。
 * 关键格每组 ≥3 次观测，不用单样本下结论。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 400)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;
const mono = (arr, dir = 1) => arr.every((v, i) => i === 0 || (dir > 0 ? v >= arr[i - 1] : v <= arr[i - 1]));

/* ================= 1. 内核纯函数（无浏览器） ================= */
{
  const d = E.kineticParams({ mass: 100, height: 15, friction: 0.6 });
  ok('1.1 默认参数：m=100g h=15cm f=0.6N', d.mg === 100 && d.hcm === 15 && d.f === 0.6, JSON.stringify(d));
  ok('1.2 拓展估算 v=√(2gh)≈1.715 m/s、Ek≈0.147 J', near(d.v, 1.715, 0.002) && near(d.Ek, 0.147, 0.002), `${d.v}/${d.Ek}`);
  ok('1.3 转换法读数 s=24.5 cm（m·g·h/f）', near(d.sCm, 24.5, 0.05), d.sCm);
  const h25 = E.kineticParams({ mass: 100, height: 25, friction: 0.6 });
  const m200 = E.kineticParams({ mass: 200, height: 15, friction: 0.6 });
  ok('1.4 同一钢球加高：s 24.5→40.8 cm（速度组）', h25.sCm > d.sCm && near(h25.sCm, 40.8, 0.1), h25.sCm);
  ok('1.5 同一高度加重：s 24.5→49.0 cm（质量组）', m200.sCm > d.sCm && near(m200.sCm, 49, 0.1), m200.sCm);
  ok('1.6 只改质量不改高度时到达速度相同（控制变量）', near(m200.v, d.v, 1e-6), `${m200.v}/${d.v}`);
  ok('1.7 木块减速度用木块质量 a=f/0.5=1.2，不是钢球质量 f/0.1=6',
    near(d.aBlock, 1.2, 1e-6) && near(d.aBlock, d.f / d.mb, 1e-6) && d.aBlock < d.f / d.m, d.aBlock);
  ok('1.8 教材规则写了「由静止／不能用手推／f=0 转换法失效」',
    ['由静止', '不能用手推', '绝对光滑', '转换法就失效'].every(k => E.KINETIC_RULE.includes(k)), E.KINETIC_RULE);

  const T = E.KINETIC_VIEW.duration;
  const frames = [0, 0.6, 1.3, 2.0, 2.8, T].map(u => E.kineticFrame({ mass: 100, height: 15, friction: 0.6 }, u, T));
  ok('1.9 三段运动真的分段：斜槽／水平／撞木块／停稳都出现',
    new Set(frames.map(f => f.phase)).size >= 3, frames.map(f => f.phase).join(','));
  ok('1.10 静止释放：首帧 v=0、木块 s=0、球还没自转',
    frames[0].ballV === 0 && frames[0].sNowCm === 0 && frames[0].roll === 0, JSON.stringify(frames[0]));
  ok('1.11 斜面段球位置单调右移、自转弧长单调增加',
    mono(frames.slice(0, 2).map(f => f.ballX)) && mono(frames.slice(0, 2).map(f => f.roll)),
    frames.slice(0, 2).map(f => [f.ballX, f.roll]).join('|'));
  ok('1.12 撞后钢球停在碰撞点，不粘着木块一起滑',
    frames.slice(3).every(f => near(f.ballX, frames[3].ballX, 0.01)), frames.slice(3).map(f => f.ballX).join(','));
  ok('1.13 木块被推距离逐帧单调增、末帧等于读数 s',
    mono(frames.map(f => f.sNowCm)) && near(frames[5].sNowCm, d.sCm, 0.15),
    `${frames.map(f => f.sNowCm).join(',')} / 读数 ${d.sCm}`);
  ok('1.14 逐帧同一份数据：s/sCm/overrun 与内核参数同源',
    frames.every(f => near(f.sCm, d.sCm, 1e-6) && f.overrun === d.overrun), JSON.stringify(frames[5]));

  const over = E.kineticParams({ mass: 200, height: 30, friction: 0.3 });
  ok('1.15 超量程：理论 196 cm 限幅到 100 cm 且报 overrun',
    over.overrun && near(over.sCm, 100, 1e-6) && over.sRawCm > 100, `${over.sRawCm}/${over.sCm}`);
  const solOver = E.solve('kinetic', { mass: 200, height: 30, friction: 0.3 });
  ok('1.16 超量程结论给教材改进办法，也写明课件边界',
    solOver.verdict.includes('换更长的木板') && solOver.verdict.includes('轨道固定 100 cm'), solOver.verdict);
  ok('1.17 拓展公式标「理想化」，且内核不再留现成结论给学生抄',
    E.solve('kinetic', { mass: 100, height: 15 }).text.includes('〔拓展·理想化〕')
    && !E.solve('kinetic', { mass: 100, height: 15 }).verdict.includes('动能越大')
    && E.solve('kinetic', { mass: 100, height: 15 }).verdict.includes('自己写结论'), 'verdict');

  const rows = [
    { kind: 'kinetic', m: 100, h: 15, f: 0.6, s: 24.5, over: 0 },
    { kind: 'kinetic', m: 100, h: 25, f: 0.6, s: 40.8, over: 0 },
    { kind: 'kinetic', m: 200, h: 15, f: 0.6, s: 49, over: 0 }
  ];
  const ct = E.kineticContrast(rows);
  ok('1.18 三组同阻力只摆出可比的两组数据，不替学生写结论',
    ct.ready && ct.speed.includes('15→25') && ct.mass.includes('100→200')
    && !/动能大|动能越大/.test(ct.speed + ct.mass), JSON.stringify(ct));
  const ctF = E.kineticContrast(rows.concat([{ kind: 'kinetic', m: 100, h: 15, f: 0.9, s: 16.3, over: 0 }]));
  ok('1.19 阻力不同的一组：报「不能比较」但不伪造新结论（它仍算记过的一组）',
    ctF.blocked && ctF.speed === ct.speed && ctF.mass === ct.mass && ctF.rows === 4, JSON.stringify(ctF));
  const ctOver = E.kineticContrast(rows.concat([{ kind: 'kinetic', m: 200, h: 30, f: 0.3, s: 100, over: 1 }]));
  ok('1.20 滑出轨道的一组被排除出记录表结论',
    ctOver.blocked && ctOver.rows === 3, JSON.stringify(ctOver));
  // 末帧 s 必须与读数区完全同一个数：三档参数各测一次，不只测默认值。
  const finals = [
    { mass: 100, height: 15, friction: 0.6 },
    { mass: 100, height: 25, friction: 0.6 },
    { mass: 200, height: 30, friction: 0.3 }
  ].map(p => {
    const P = E.kineticParams(p), F = E.kineticFrame(p, T, T);
    return { s: P.sCm, now: F.sNowCm, phase: F.phase };
  });
  ok('1.21 三档参数末帧 s 与读数区逐位相同（曾出现 99.9 vs 100）',
    finals.every(f => f.now === f.s && f.phase === 'done'), JSON.stringify(finals));
}

/* ================= 2. 浏览器辅助 ================= */
const snap = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  const t = s => (q(s)?.textContent || '').trim();
  const ball = q('#board [data-steel-ball]');
  const blk = q('#board .comp[data-type="block"] rect');
  const dim = q('[data-s-dim]');
  const arrow = q('[data-speed-arrow]');
  const roll = q('#board [data-ball-roll]');
  const rot = /rotate\(([-\d.]+)/.exec(roll?.getAttribute('transform') || '');
  return {
    ballX: ball ? Number(ball.querySelector('circle')?.getAttribute('cx')) : null,
    ballY: ball ? Number(ball.querySelector('circle')?.getAttribute('cy')) : null,
    roll: rot ? Number(rot[1]) : null,
    blockX: blk ? Number(blk.getAttribute('x')) : null,
    sDim: dim ? Number(dim.getAttribute('x2')) : null,
    sDimText: [...document.querySelectorAll('#board text')].map(x => x.textContent).find(x => /^s = /.test(x.trim())) || '',
    speedArrow: !!arrow,
    u: Number(labMotion.u.toFixed(2)), done: labMotion.done, running: labMotion.running,
    gate: q('#labRec')?.getAttribute('data-record-gate'),
    recText: t('#labRec'), toast: t('#toast'), toastOn: q('#toast')?.classList.contains('on'),
    records: (state.records || []).length,
    marks: document.querySelectorAll('[data-stop-mark]').length,
    contrastSpeed: t('[data-contrast-speed]'), contrastMass: t('[data-contrast-mass]'),
    warn: !!q('[data-contrast-warn]'),
    ruleLines: [...document.querySelectorAll('[data-kinetic-rule]')].map(x => x.textContent.trim()),
    status: t('#status'), hint: t('#motionHint'),
    readout: t('#readout'), exp: state.exp,
    sRulerTicks: document.querySelectorAll('[data-s-ruler] line').length,
    hRulerTicks: document.querySelectorAll('[data-h-ruler] line').length
  };
});
const setRange = (p, k, v) => p.evaluate(([k, val]) => {
  const n = document.querySelector('#controls input[data-key="' + k + '"]');
  n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
}, [k, v]);
const record = p => p.evaluate(() => document.querySelector('#labRec').click());
const runFull = async p => {
  await p.click('#motionBtn');
  await p.waitForTimeout(4100);
};
const open = async (b, file, view, exp, preset) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,view);
  await p.waitForTimeout(160);
  if (exp) { await p.click('#expTabs [data-exp="' + exp + '"]'); await p.waitForTimeout(200); }
  if (preset) { await p.click('#buildExamples [data-preset="' + preset + '"]'); await p.waitForTimeout(220); }
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();

  /* ---- 2. 静止首屏：三档参数都该停各自的释放点，不能一上来就跑 ---- */
  const { p, errs } = await open(b, '力学实验台.html', 'lab', 'kinetic');
  const ctrls = await p.evaluate(() => [...document.querySelectorAll('#controls input[data-key]')]
    .map(i => ({ key: i.dataset.key, min: Number(i.min), max: Number(i.max), step: Number(i.step), value: Number(i.value) })));
  ok('2.1 三根滑杆量程跟内核常量同源（m 50–200g / h 5–30cm / f 0.3–1.2N）',
    ctrls.length === 3 && ctrls.find(c => c.key === 'mass')?.min === E.KINETIC_VIEW.massMinG
    && ctrls.find(c => c.key === 'height')?.max === E.KINETIC_VIEW.hMaxCm
    && ctrls.find(c => c.key === 'friction')?.min === E.KINETIC_VIEW.fMinN, JSON.stringify(ctrls));
  ok('2.2 画面有高度尺与距离尺（每 2 cm 一格的教材刻度）',
    (await snap(p)).ruleLines.length >= 4, 'rule lines');
  const home = [];
  for (const h of [10, 15, 25]) {
    await setRange(p, 'height', h);
    await p.waitForTimeout(120);
    const s = await snap(p);
    home.push({ h, ballX: s.ballX, ballY: s.ballY, done: s.done, arrow: s.speedArrow, dim: s.sDim, gate: s.gate });
  }
  ok('2.3 三档高度：静止首屏都不画速度箭头、不画 s 尺寸线、记录闸门关闭',
    home.every(x => !x.arrow && x.dim === null && !x.done && x.gate === 'blocked'), JSON.stringify(home));
  ok('2.4 三档高度：释放点随 h 上移、往斜槽高处走（不是同一个死坐标）',
    home[0].ballY > home[1].ballY && home[1].ballY > home[2].ballY
    && home[0].ballX > home[1].ballX && home[1].ballX > home[2].ballX, JSON.stringify(home));
  ok('2.5 五行教材规则：转换法／控制变量／静止释放／f 相同＋f=0 失效／拓展标注',
    home.length === 3 && (await snap(p)).ruleLines.length === 5
    && (await snap(p)).ruleLines.join('').includes('不能用手推')
    && (await snap(p)).ruleLines.join('').includes('f=0'), (await snap(p)).ruleLines.join('|'));

  /* ---- 3. 真运动：一次完整播放采 6 帧 ---- */
  await setRange(p, 'height', 15);
  await p.waitForTimeout(140);
  const before = await snap(p);
  await record(p); await p.waitForTimeout(90);
  const gate = await snap(p);
  ok('3.1 没跑完点记录：明确告知要等木块停稳，且不产生一组假数据',
    gate.records === 0 && gate.toastOn && gate.toast.includes('先点「开始实验」'), JSON.stringify({ toast: gate.toast, records: gate.records }));
  await p.evaluate(() => document.querySelector('#toast').classList.remove('on'));

  await p.click('#motionBtn');
  const frames = [];
  for (let i = 0; i < 6; i++) { await p.waitForTimeout(620); frames.push(await snap(p)); }
  await p.waitForTimeout(500);
  const done = await snap(p);
  // 球撞完就该停在碰撞点，所以后四帧坐标相同是正常的；只要求开跑阶段逐帧移动。
  ok('3.2 开跑阶段球逐帧移动，撞上后停在碰撞点（不是一张静止图）',
    new Set(frames.map(f => f.ballX)).size >= 3
    && frames[0].ballX < frames[1].ballX && frames[1].ballX < frames[2].ballX
    && frames.slice(3).every(f => near(f.ballX, frames[2].ballX, 0.1)),
    frames.map(f => f.ballX).join(','));
  ok('3.3 球按滚过的弧长自转（条纹真的转，不是 CSS 假动画）',
    frames.some(f => f.roll > 0) && frames[4].roll > frames[1].roll, frames.map(f => f.roll).join(','));
  ok('3.4 斜槽／水平段画速度箭头，撞上木块后收起',
    frames.slice(0, 3).some(f => f.speedArrow) && !done.speedArrow, frames.map(f => f.speedArrow).join(','));
  ok('3.5 木块被推的距离逐帧变大，s 尺寸线跟着走',
    mono(frames.map(f => f.sDim === null ? 0 : f.sDim)) && frames[4].sDim > frames[2].sDim,
    frames.map(f => f.sDim).join(','));
  ok('3.6 撞后钢球停在碰撞点，木块继续往前滑（不粘着一起走）',
    near(frames[4].ballX, frames[3].ballX, 0.1) && frames[4].blockX > frames[3].blockX,
    `${frames[3].ballX}/${frames[4].ballX}/${frames[3].blockX}/${frames[4].blockX}`);
  ok('3.7 停稳：done=true、闸门打开、按钮换成「记下这一组」',
    done.done && !done.running && done.gate === 'ok' && done.recText.includes('记下这一组'), JSON.stringify(done));
  ok('3.8 末帧停在 s=24.5 cm，与读数区／尺寸线同源',
    near((done.blockX - 382) / 500 * 100, 24.5, 0.6) && done.sDimText.includes('24.5'),
    `${done.blockX} / ${done.sDimText} / ${done.readout}`);
  ok('3.9 运动条提示写清「改参数会回到释放点重新做」',
    before.hint.includes('改参数会回到释放点') && done.hint.includes('木块停在 24.5 cm'), `${before.hint} / ${done.hint}`);

  /* ---- 4. 三组控制变量：先记录，再改高度，再改质量 ---- */
  await record(p); await p.waitForTimeout(160);
  const g1 = await snap(p);
  ok('4.1 第 1 组：记录表新增 1 行，尺上留下 #1 停止标记',
    g1.records === 1 && g1.marks === 1, JSON.stringify({ records: g1.records, marks: g1.marks }));

  await setRange(p, 'height', 25); await p.waitForTimeout(140);
  await runFull(p); await record(p); await p.waitForTimeout(160);
  const g2 = await snap(p);
  ok('4.2 第 2 组（同一钢球 h 15→25）：只摆出两组数字，不写结论',
    g2.records === 2 && g2.contrastSpeed.includes('15→25')
    && !/动能大|动能越大/.test(g2.contrastSpeed), g2.contrastSpeed);

  await setRange(p, 'height', 15); await setRange(p, 'mass', 200); await p.waitForTimeout(140);
  await runFull(p); await record(p); await p.waitForTimeout(160);
  const g3 = await snap(p);
  ok('4.3 第 3 组（同一高度 m 100→200 g）：只摆出两组数字，不写结论',
    g3.records === 3 && g3.contrastMass.includes('100→200')
    && !/动能大|动能越大/.test(g3.contrastMass), g3.contrastMass);
  ok('4.4 三组同阻力都留下停止标记；状态栏写教材规则但不给现成结论',
    g3.marks === 3 && !g3.status.includes('动能越大')
    && g3.status.includes('转换法') && g3.status.includes('控制变量')
    && g3.status.includes('自己') , g3.status.slice(0, 260));
  ok('4.5 记录没把「高度」说成动能的影响因素，状态栏明确是为改速度',
    g3.status.includes('不是「高度影响动能」'), g3.status.slice(0, 220));

  /* ---- 5. 两个反例：阻力不同、木块滑出轨道 ---- */
  await setRange(p, 'mass', 100); await setRange(p, 'friction', 0.9); await p.waitForTimeout(140);
  await runFull(p); await record(p); await p.waitForTimeout(160);
  const g4 = await snap(p);
  ok('5.1 阻力换成 0.9 N：画面与状态栏明确「不能比较」，不拿它出结论',
    g4.warn && g4.status.includes('不能比较') && !g4.contrastSpeed.includes('0.9'),
    `${g4.warn} / ${g4.status.slice(-120)}`);

  await setRange(p, 'mass', 200); await setRange(p, 'height', 30); await setRange(p, 'friction', 0.3);
  await p.waitForTimeout(180);
  const overStatic = await snap(p);
  ok('5.2 超量程静止页：状态栏给教材的多种改进办法和课件边界',
    overStatic.status.includes('量不到 s') && overStatic.status.includes('换更长的木板')
    && overStatic.status.includes('轨道固定 100 cm'), overStatic.status.slice(0, 260));
  await runFull(p);
  const overDone = await snap(p);
  ok('5.3 超量程跑完：s 限幅 100 cm、画面写「滑出 100 cm 轨道」、记录闸门仍关着',
    overDone.done && overDone.gate === 'blocked' && overDone.sDimText.includes('100')
    && overDone.ruleLines.length === 5, `${overDone.gate} / ${overDone.sDimText}`);
  await record(p); await p.waitForTimeout(100);
  const overRec = await snap(p);
  ok('5.4 超量程点记录：拦下并说明量不到 s，记录表不新增坏数据',
    overRec.records === g4.records && overRec.toastOn && overRec.toast.includes('量不到 s'),
    `${overRec.records}/${g4.records} / ${overRec.toast}`);
  ok('5.5 实验台页无脚本错误', errs.length === 0, errs.join(';'));
  await p.close();

  /* ---- 6. 自由搭建页：三件器材的关联读数真的会跟着参数变 ---- */
  const { p: pb, errs: eb } = await open(b, '力学实验台.html', 'build', null, 'kinetic');
  const note = () => pb.evaluate(() => (document.querySelector('#buildReadout [data-link-note="kinetic"]') || {}).textContent || '');
  const pick = t => pb.evaluate(t => {
    const g = document.querySelector('#buildBoard .comp[data-type="' + t + '"]');
    if (!g) return 'NO_COMP';
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, clientY: 400 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 500, clientY: 400 }));
    return 'OK';
  }, t);
  const setProp = (k, v) => pb.evaluate(([k, v]) => {
    const el = document.querySelector('#buildInspector [data-pk="' + k + '"]');
    if (!el) return 'NO_INPUT:' + k;
    el.value = String(v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    return 'OK';
  }, [k, v]);
  const n0 = await note();
  ok('6.1 教材示例（斜槽＋钢球＋木块）立刻给出转换法读数 s=24.5 cm',
    n0.includes('钢球 100 g') && n0.includes('s=24.5 cm') && n0.includes('f=0.6'), n0);

  await pick('steelBall'); await setProp('mass', 200); await pb.waitForTimeout(180);
  const n1 = await note();
  await pick('steelBall'); await setProp('height', 25); await pb.waitForTimeout(180);
  const n2 = await note();
  await pick('kineticTrack'); await setProp('friction', 1.2); await pb.waitForTimeout(180);
  const n3 = await note();
  ok('6.2 改钢球质量 100→200 g：关联读数 s 跟着变大（24.5→49）',
    n1.includes('钢球 200 g') && n1.includes('s=49 cm'), n1);
  ok('6.3 改释放高度 15→25 cm：关联读数 s 跟着变大',
    n2.includes('25 cm') && !n2.includes('s=49 cm'), n2);
  ok('6.4 改轨道阻力 0.6→1.2 N：关联读数 s 跟着变小',
    n3.includes('f=1.2') && Number((/s=([\d.]+) cm/.exec(n3) || [])[1]) < Number((/s=([\d.]+) cm/.exec(n2) || [])[1]), `${n2} / ${n3}`);
  const buildUI = await pb.evaluate(() => {
    const cards = [...document.querySelectorAll('#buildReadout .kv')].map(e => e.textContent);
    const sNums = cards.map(t => {
      const m = /s=([\d.]+) cm/.exec(t) || /木块被推动 ([\d.]+) cm/.exec(t);
      return m ? Number(m[1]) : null;
    }).filter(v => v !== null);
    return {
      blockLabel: (document.querySelector('#buildBoard .comp[data-type="block"] text') || {}).textContent || '',
      kineticBlock: (document.querySelector('#buildReadout [data-link-note="kineticBlock"]') || {}).textContent || '',
      readout: document.querySelector('#buildReadout').textContent, sNums
    };
  });
  ok('6.5 自由搭建页木块写「木块」，不写会误导的 0.5 kg',
    buildUI.blockLabel.trim() === '木块', buildUI.blockLabel);
  ok('6.6 读数区不再让学生「先摆一块木板」，改说阻力由斜槽轨道给定',
    /水平阻力由斜槽轨道设为 f=[\d.]+ N/.test(buildUI.kineticBlock)
    && !buildUI.readout.includes('先摆一块木板'),
    buildUI.kineticBlock + ' | ' + buildUI.readout.slice(0, 160));
  ok('6.7 改完三件器材参数后，读数区每张卡的 s 都是同一个数（不再互相打架）',
    buildUI.sNums.length >= 3 && new Set(buildUI.sNums).size === 1 && buildUI.sNums[0] === 40.8,
    JSON.stringify(buildUI.sNums));
  await pb.click('#buildExamples [data-preset="buoyancy"]'); await pb.waitForTimeout(220);
  const other = await pb.evaluate(() => ({
    kinetic: !!document.querySelector('#buildReadout [data-link-note="kinetic"]'),
    kblock: !!document.querySelector('#buildReadout [data-link-note="kineticBlock"]'),
    note: document.querySelector('#buildReadout').textContent.slice(0, 200)
  }));
  ok('6.8 换到浮力示例，动能专属说明立刻消失（不串到别的实验）',
    !other.kinetic && !other.kblock, JSON.stringify(other));
  ok('6.9 自由搭建页无脚本错误', eb.length === 0, eb.join(';'));
  await pb.close();

  /* ---- 7. 旧题不退化、主题单文件、零外链、文字矩形 ---- */
  const { p: pg, errs: eg } = await open(b, '力学实验台.html', 'lab', 'gravity');
  await pg.click('#stepTab2'); await pg.waitForTimeout(120); await pg.click('#labRec'); await pg.waitForTimeout(140);
  const gRec = await pg.evaluate(() => ({ n: (state.records || []).length, text: document.querySelector('#labRec').textContent }));
  ok('7.1 其它实验（重力与质量）照旧随时可记，没被动能闸门误伤',
    gRec.n === 1 && !gRec.text.includes('先跑完实验'), JSON.stringify(gRec));
  ok('7.2 重力实验页无脚本错误', eg.length === 0, eg.join(';'));
  await pg.close();

  const { p: pt, errs: et } = await open(b, '力学-简单机械.html', 'lab', 'kinetic');
  const topic = await pt.evaluate(() => ({
    exps: [...document.querySelectorAll('#expTabs [data-exp]')].map(e => e.dataset.exp),
    rule: document.querySelectorAll('[data-kinetic-rule]').length,
    status: document.querySelector('#status').textContent
  }));
  // 11.4 补了能量滑板／弹簧小球，12.4 又补了斜面效率，同一主题从 3→5→6 个实验；
  // 判据锁「动能还在、五行规则、教材状态栏」，总数按当前 6 个同步。
  ok('7.3 主题单文件《机械能·简单机械》里动能实验可用（8 个实验、五行规则、教材状态栏）',
    topic.exps.length === 8 && topic.exps.includes('kinetic') && topic.rule === 5
    && topic.status.includes('转换法'), JSON.stringify(topic));
  await pt.click('#motionBtn'); await pt.waitForTimeout(4100);
  const tDone = await pt.evaluate(() => ({
    done: labMotion.done, gate: document.querySelector('#labRec').getAttribute('data-record-gate'),
    s: document.querySelector('#readout').textContent.replace(/\s+/g, '')
  }));
  ok('7.4 主题单文件也能真跑完并放开记录闸门',
    tDone.done && tDone.gate === 'ok' && tDone.s.includes('24.5'), JSON.stringify(tDone));
  ok('7.5 主题单文件无脚本错误', et.length === 0, et.join(';'));
  await pt.close();

  const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const marks = ['KINETIC_RULE', 'kineticFrame', 'kineticContrast', 'data-kinetic-rule',
    'data-stop-mark', 'data-steel-ball', 'kineticTrack', 'steelBall'];
  const built = files.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, miss: marks.filter(m => !s.includes(m)), ext: (s.match(/<script src=/g) || []).length };
  });
  ok('7.6 七个交付 HTML 全部同源、零外部脚本', built.every(x => x.miss.length === 0 && x.ext === 0), JSON.stringify(built));

  const { p: pr } = await open(b, '力学实验台.html', 'lab', 'kinetic');
  const rects = await pr.evaluate(() => {
    const box = e => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, x: e.textContent.trim().slice(0, 14) }; };
    const rules = [...document.querySelectorAll('[data-kinetic-rule]')].map(box);
    const hruler = [...document.querySelectorAll('[data-h-ruler] text')].map(box);
    const sruler = [...document.querySelectorAll('[data-s-ruler] text')].map(box);
    const contrast = [...document.querySelectorAll('[data-contrast-speed],[data-contrast-mass]')].map(box);
    const cross = (a, c) => a.t < c.b - 1 && c.t < a.b - 1 && a.l < c.r - 1 && c.l < a.r - 1;
    return { rules, hruler, sruler, contrast,
      ruleOverlap: rules.some((a, i) => rules.slice(i + 1).some(c => cross(a, c))),
      rulerOverlap: rules.some(a => hruler.concat(sruler).some(c => cross(a, c))),
      contrastOverlap: rules.some(a => contrast.some(c => cross(a, c))) };
  });
  ok('7.7 五行教材规则彼此不重叠、不压高度尺/距离尺、不压对照结论',
    !rects.ruleOverlap && !rects.rulerOverlap && !rects.contrastOverlap && rects.rules.length === 5,
    JSON.stringify(rects));

  /* 放大截图抓到的两处视觉漏档：100 刻度数字与「s / cm」挤在一起、
   * 木块中心落在轨道顶线上导致半个块陷进板子。三档状态各量一次。 */
  const geom = () => pr.evaluate(() => {
    // 取带标记的可见轨道，别取透明命中层（命中层 dy=-155，y=265 不是轨道顶）。
    const tr = document.querySelector('#board [data-track-top]');
    const bk = document.querySelector('#board .comp[data-type="block"] rect');
    const unit = document.querySelector('[data-s-unit]');
    const last = [...document.querySelectorAll('[data-s-ruler] text')]
      .find(t => t.textContent.trim() === '100');
    const dim = document.querySelector('[data-s-dim]');
    const box = e => e ? e.getBoundingClientRect() : null;
    const cross = (a, b) => !!a && !!b && a.left < b.right - 1 && b.left < a.right - 1
      && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    return {
      trackTop: Number(tr?.getAttribute('y')),
      blockTop: Number(bk?.getAttribute('y')),
      blockBottom: Number(bk?.getAttribute('y')) + Number(bk?.getAttribute('height')),
      unitOverlap: cross(box(unit), box(last)),
      dimY: dim ? Number(dim.getAttribute('y1')) : null
    };
  });
  const states = [];
  states.push({ name: '静止', ...(await geom()) });
  await runFull(pr);
  states.push({ name: '默认跑完', ...(await geom()) });
  await setRange(pr, 'mass', 200); await setRange(pr, 'height', 30);
  await setRange(pr, 'friction', 0.3); await pr.waitForTimeout(140);
  await runFull(pr);
  states.push({ name: '滑出轨道跑完', ...(await geom()) });
  ok('7.8 三档状态木块底边都贴在轨道顶面，不半个块陷进板子',
    states.every(s => s.blockBottom === s.trackTop), JSON.stringify(states));
  ok('7.9 三档状态「100」刻度与「s / cm」单位标签不重叠',
    states.every(s => !s.unitOverlap), JSON.stringify(states));
  ok('7.10 有尺寸线时它在木块上方留足空隙，不压块顶／停止标记',
    states.filter(s => s.dimY !== null).every(s => s.dimY < s.blockTop - 10)
    && states.filter(s => s.dimY !== null).length === 2, JSON.stringify(states));
  await pr.close();

  await b.close();
  console.log(`\n===== 动能实验专项：${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
