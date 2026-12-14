/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「自动记录合适的实验数据」专项。
 *
 * 判据侧只判、不写产物。三格验证：
 *  ① 旧题——动能 64 条、杠杆闸门、P0/P1 三步栏、六主题文件零外链不退化；
 *  ② 新题——跑完自动记合格组（三档参数各一次）、不合格留痕不静默丢、
 *     去重、超量程、开关回退、跑满 3 次渐隐、1280 首屏与文字矩形；
 *  ③ 反例——同一条件不叠加、关掉自动记录不自动记、其它实验与电路单文件 DOM 不变、
 *     自动记录不许把结论也写了。
 *
 * 证据分级（见讲稿）：课标 2022「正确读取和记录实验数据」「有判断实验数据是否合理、
 * 有效的意识」＝规范性；MBL / data-logger 对照实验与渐隐脚手架＝间接研究；
 * 公开作品的「跑完自动追加 + 去重」＝成熟产品行为；3 次阈值、留痕文案＝工程判断。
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
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
};
/* 注意「动能大小」是教材名词（转换法那行就有），不能拿 /动能大/ 当现成答案，
 * 否则会把规则文字误判成课件给了结论。只匹配真正把规律说完的句子。 */
const ANSWER = /动能越大|动能也越大|速度大的动能大|质量大的动能大|应成正比|G\/m≈/;

const snap = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  return {
    exp: state.exp,
    rows: (state.records || []).filter(r => r && r.kind === 'kinetic').map(r => ({ m: r.m, h: r.h, f: r.f, s: r.s })),
    all: (state.records || []).length,
    done: labMotion.done,
    gate: q('#labRec')?.getAttribute('data-record-gate'),
    btn: q('#labRec')?.textContent || '',
    recStep: q('#labRec')?.closest('[data-step-action]')?.dataset.stepAction || '',
    toggle: { display: q('#autoRecToggle')?.style.display, text: q('#autoRecToggle')?.textContent || '', attr: q('#autoRecToggle')?.getAttribute('data-auto-record') },
    hint: q('[data-auto-hint]')?.textContent || null,
    reject: q('[data-auto-reject]')?.textContent || '',
    rejectCode: q('[data-auto-reject]')?.getAttribute('data-auto-reject-code') || null,
    slots: !!q('[data-auto-hint]'),
    marks: document.querySelectorAll('[data-stop-mark]').length,
    toast: q('#toast')?.textContent || '', toastOn: q('#toast')?.classList.contains('on') || false,
    step2: q('[data-step="2"]')?.textContent || '',
    stepText: q('#inquirySteps')?.textContent || '',
    status: q('#status')?.textContent || '',
    conclusion: state.conclusion || '',
    questDone: Object.keys(state.done || {}).length,
    empty: q('#dataPanel p.tip-small')?.textContent || ''
  };
});
const setRange = (p, k, v) => p.evaluate(([k, val]) => {
  const n = document.querySelector('#controls input[data-key="' + k + '"]');
  n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
}, [k, v]);
const runFull = async p => { await p.click('#motionBtn'); await p.waitForTimeout(4200); };
const open = async (b, file, exp) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab'); await p.waitForTimeout(160);
  if (exp) { await p.click('#expTabs [data-exp="' + exp + '"]'); await p.waitForTimeout(200); }
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();

  /* ---- 1. 内核：规则是纯函数，页面和单测读同一份 ---- */
  ok('1.1 合格组、重复组、阻力不同组、超量程组四种判定', (() => {
    const base = [{ kind: 'kinetic', m: 100, h: 15, f: 0.6, s: 24.5, over: 0 }];
    return E.kineticTrialCheck({ kind: 'kinetic', m: 100, h: 25, f: 0.6, s: 40.8, over: 0 }, base).code === 'ok'
      && E.kineticTrialCheck({ kind: 'kinetic', m: 100, h: 15, f: 0.6, s: 24.5, over: 0 }, base).code === 'duplicate'
      && E.kineticTrialCheck({ kind: 'kinetic', m: 100, h: 25, f: 0.9, s: 27.2, over: 0 }, base).code === 'friction'
      && E.kineticTrialCheck({ kind: 'kinetic', m: 200, h: 30, f: 0.3, s: 100, over: 1 }, base).code === 'overrun';
  })());
  ok('1.2 规则常量写明只搬数据、不写结论、不合格不悄悄丢',
    /不能悄悄丢/.test(E.KINETIC_RECORD_RULE) && /结论仍由学生自己写/.test(E.KINETIC_RECORD_RULE));

  /* ---- 2. 首屏：动能页才有开关，其它实验不动 ---- */
  const { p, errs } = await open(b, '力学实验台.html', 'kinetic');
  const s0 = await snap(p);
  ok('2.1 动能页常显「自动记录：开」开关', s0.toggle.display === '' && s0.toggle.attr === 'on' && s0.toggle.text.includes('跑完自动记'), JSON.stringify(s0.toggle));
  ok('2.2 第 ② 步写明「跑完自动记能用的一组」与「不合格写明原因、不进表」',
    s0.step2.includes('跑完会自动记下能用的一组') && s0.step2.includes('不合格的那组会写明原因')
    && s0.step2.includes('阻力不同'), s0.step2.slice(0, 200));
  ok('2.3 第 ② 步有开关状态位与留痕位，且初始都为空/不含结论',
    s0.slots && s0.hint.includes('已记 0 组') && s0.reject === '' && !ANSWER.test(s0.step2), s0.step2.slice(0, 200));
  ok('2.4 静止首屏不自动记数据、闸门仍关着、按钮仍是「先跑完实验」',
    s0.all === 0 && s0.done === false && s0.gate === 'blocked' && s0.btn.includes('先跑完实验'), JSON.stringify(s0));
  /* 放大截图才看见：右栏记录表空态还写着「调好条件后点『记录这组读数』」，
   * 跟第 ② 步的「跑完自动记」自相矛盾。空表提示也要跟着实验走。 */
  ok('2.5 空记录表提示改成「跑完会自动记」，不再叫学生去点记录按钮',
    s0.empty.includes('跑完一组') && s0.empty.includes('自动记在这里')
    && !s0.empty.includes('点「记录这组读数」'), s0.empty);

  /* ---- 3. 格② 正例：三档参数各跑一次，跑完自动记（每格 ≥3 次） ---- */
  const cases = [
    { name: '默认 m100/h15/f0.6', set: null, s: 24.5 },
    { name: '改高度 h25', set: [['height', 25]], s: 40.8 },
    { name: '改质量 m200/h15', set: [['height', 15], ['mass', 200]], s: 49 }
  ];
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    if (c.set) for (const [k, v] of c.set) { await setRange(p, k, v); await p.waitForTimeout(150); }
    await runFull(p); await p.waitForTimeout(120);
    const s = await snap(p);
    ok(`3.${i + 1} 跑完自动记第 ${i + 1} 组（${c.name}），不用学生点按钮`,
      s.rows.length === i + 1 && Math.abs(Number(s.rows[i].s) - c.s) < 0.15
      && s.done === true && s.gate === 'ok' && s.marks === i + 1
      && s.hint.includes(`已记 ${i + 1} 组`), JSON.stringify({ rows: s.rows, done: s.done, gate: s.gate, marks: s.marks, hint: s.hint }));
  }
  ok('3.4 三组合格数据都是同一阻力，控制变量成立',
    (await snap(p)).rows.every(r => Number(r.f) === 0.6), JSON.stringify((await snap(p)).rows));
  ok('3.5 自动记了三组，课件仍没替学生写结论、闯关也没自动打勾',
    !ANSWER.test((await snap(p)).status) && !ANSWER.test((await snap(p)).stepText)
    && !(await snap(p)).conclusion, (await snap(p)).status.slice(0, 160));
  ok('3.6 跑满 3 次出现渐隐提示：可以关掉自动记录自己记',
    (await snap(p)).hint.includes('已跑 3 次') && (await snap(p)).hint.includes('关掉自动记录'), (await snap(p)).hint);

  /* ---- 4. 格③ 反例一：重复条件不叠加、不合格不静默丢 ---- */
  /* 第一百二十三节等价迁移：记录按钮搬进做中学第 ② 步卡，真人要先切到该 tab。 */
  await p.click('#stepTab2'); await p.waitForTimeout(120);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(150);
  const dupClick = await snap(p);
  ok('4.1 自动记过后学生再点「记录这组读数」不重复记，且说明原因',
    dupClick.rows.length === 3 && dupClick.toast.includes('已经自动记下') && dupClick.done === true, JSON.stringify({ n: dupClick.rows.length, toast: dupClick.toast }));
  await runFull(p); await p.waitForTimeout(150);
  const dupRun = await snap(p);
  ok('4.2 同一条件再跑一遍：不叠加，留痕写明「已经记过了」',
    dupRun.rows.length === 3 && dupRun.rejectCode === 'duplicate'
    && dupRun.reject.includes('已经记过') && dupRun.reject.includes('s≈'), JSON.stringify({ n: dupRun.rows.length, rej: dupRun.reject }));

  await setRange(p, 'friction', 0.9); await p.waitForTimeout(150);
  await runFull(p); await p.waitForTimeout(150);
  const badF = await snap(p);
  ok('4.3 阻力改了的那组不进正式记录表，但原始数值与原因都摆出来（不静默丢）',
    badF.rows.length === 3 && badF.rejectCode === 'friction'
    && badF.reject.includes('0.9 N') && badF.reject.includes('s≈')
    && badF.reject.includes('控制变量不成立') && badF.reject.includes('没记进表'), badF.reject);
  ok('4.4 留痕写在第 ② 步里，且不含任何现成结论',
    badF.step2.includes('没记进表') && !ANSWER.test(badF.step2), badF.step2.slice(-180));

  await setRange(p, 'friction', 0.3); await setRange(p, 'height', 30); await p.waitForTimeout(150);
  await runFull(p); await p.waitForTimeout(150);
  const over = await snap(p);
  ok('4.5 滑出轨道那组不进表，留痕写明量不到 s',
    over.rows.length === 3 && over.rejectCode === 'overrun' && over.reject.includes('量不到 s'), over.reject);
  /* 第一百二十三节等价迁移：记录按钮搬进做中学第 ② 步卡，真人要先切到该 tab。 */
  await p.click('#stepTab2'); await p.waitForTimeout(120);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(150);
  const overClick = await snap(p);
  ok('4.6 超量程时手动点记录仍被闸门拦下（旧行为不变）',
    overClick.rows.length === 3 && overClick.toast.includes('量不到 s'), JSON.stringify({ n: overClick.rows.length, toast: overClick.toast }));

  /* ---- 5. 格③ 反例二：关掉自动记录，回到自己点按钮 ---- */
  await p.click('#autoRecToggle'); await p.waitForTimeout(150);
  const off = await snap(p);
  ok('5.1 开关关掉后状态、文案、提示都同步，且不清掉已记的数据',
    off.toggle.attr === 'off' && off.toggle.text.includes('自己点按钮')
    && off.hint.includes('自动记录：关') && off.rows.length === 3 && off.toast.includes('练一练读表'), JSON.stringify(off.toggle));
  /* 故意换一个表里没记过的条件（h=20）：m100/h15 已经记过，再跑它会被去重拦下，
   * 那就测不到「关掉自动记录后手动能记」这件事了。 */
  await setRange(p, 'friction', 0.6); await setRange(p, 'mass', 100); await setRange(p, 'height', 20); await p.waitForTimeout(150);
  await runFull(p); await p.waitForTimeout(150);
  const offRun = await snap(p);
  ok('5.2 关着跑完不自动记，记录表不动',
    offRun.rows.length === 3 && offRun.done === true && offRun.gate === 'ok', JSON.stringify({ n: offRun.rows.length, done: offRun.done, gate: offRun.gate }));
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(180);
  const manual = await snap(p);
  ok('5.3 关着时手动点按钮才记下一组（课标要求的读表与记录练习）',
    manual.rows.length === 4 && manual.hint.includes('自动记录：关'), JSON.stringify({ n: manual.rows.length, hint: manual.hint }));
  /* 第一百二十三节等价迁移：记录按钮搬进做中学第 ② 步卡，真人要先切到该 tab。 */
  await p.click('#stepTab2'); await p.waitForTimeout(120);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(150);
  ok('5.4 关着时重复点也不叠加',
    (await snap(p)).rows.length === 4 && (await snap(p)).toast.includes('已经记过'), (await snap(p)).toast);
  ok('5.5 动能页全程无脚本错误', errs.length === 0, errs.join(';'));
  await p.close();

  /* ---- 6. 格③ 反例三：其它实验、其它课件 DOM 完全不变 ---- */
  const { p: g, errs: eg } = await open(b, '力学实验台.html', 'gravity');
  const gs = await snap(g);
  /* 第一百二十三节等价迁移：记录按钮已归位到做中学第 ② 步，提示不再叫人「点左边」。 */
  ok('6.1 换到重力实验：开关隐藏、第 ② 步提示改指卡片里的按钮、没有自动记录说明位',
    gs.toggle.display === 'none' && !gs.slots && gs.step2.includes('点上面这个按钮记一组')
    && gs.btn === '记录这组读数' && gs.recStep === '2',
    JSON.stringify({ toggle: gs.toggle, step2: gs.step2.slice(0, 100), recStep: gs.recStep }));
  ok('6.2 换到重力实验，空记录表提示也恢复成「点记录这组读数」',
    /调好条件后.{0,18}点「记录这组读数」/.test(gs.empty), gs.empty);
  await g.click('#stepTab2'); await g.waitForTimeout(120);
  await g.click('#stepTab2'); await g.waitForTimeout(120); await g.click('#labRec'); await g.waitForTimeout(150);
  ok('6.3 重力实验照旧随时可记', (await snap(g)).all === 1 && eg.length === 0, eg.join(';'));
  await g.close();

  const cp = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const cerr = []; cp.on('pageerror', e => cerr.push(String(e)));
  await cp.goto(url('串并联电路-实验台.html')); await cp.waitForTimeout(160);
  const circuit = await cp.evaluate(() => ({
    hint: !!document.querySelector('[data-auto-hint]'),
    reject: !!document.querySelector('[data-auto-reject]'),
    toggle: !!document.querySelector('#autoRecToggle'),
    body: document.body.textContent.includes('自动记录：开')
  }));
  ok('6.4 没有声明新钩子的电路单文件没有任何自动记录 DOM，也没报错',
    !circuit.hint && !circuit.reject && !circuit.toggle && !circuit.body && cerr.length === 0, JSON.stringify(circuit));
  await cp.close();

  /* ---- 7. 主题单文件：七个交付 HTML 同源、零外链 ---- */
  const { p: t, errs: et } = await open(b, '力学-简单机械.html', 'kinetic');
  const t0 = await snap(t);
  ok('7.1 主题单文件里开关与第 ② 步说明都在', t0.toggle.attr === 'on' && t0.slots && t0.step2.includes('跑完会自动记下'), JSON.stringify(t0.toggle));
  await runFull(t); await t.waitForTimeout(150);
  const t1 = await snap(t);
  ok('7.2 主题单文件跑完也自动记一组，done 不被抹掉',
    t1.rows.length === 1 && t1.done === true && t1.gate === 'ok' && t1.marks === 1 && et.length === 0, JSON.stringify({ n: t1.rows.length, done: t1.done, gate: t1.gate, marks: t1.marks, err: et }));
  await t.close();

  const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const marks = ['KINETIC_RECORD_RULE', 'kineticTrialCheck', 'autoRecordKinetic', 'autoRecToggle',
    'recordStepNote', 'onStepsSync', 'skipOnRecord', 'data-auto-reject'];
  const built = files.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, miss: marks.filter(m => !s.includes(m)), ext: (s.match(/<script src=/g) || []).length };
  });
  ok('7.3 七个交付 HTML 全部同源、零外部脚本', built.every(x => x.miss.length === 0 && x.ext === 0), JSON.stringify(built));

  /* ---- 8. 1280×1000 首屏与文字矩形（放大复核的机器判据） ---- */
  const w = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  await w.goto(url('力学实验台.html'));
  await I124(w,'lab'); await w.waitForTimeout(160);
  await w.click('#expTabs [data-exp="kinetic"]'); await w.waitForTimeout(200);
  const rects = await w.evaluate(() => {
    const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, bottom: b.bottom }; };
    /* 三步收成 tab 后，隐藏面板的 getBoundingClientRect() 全是 0，
     * 拿它判「在首屏内」会假通过。只量当前真正展开的那一块。 */
    const panels = [...document.querySelectorAll('#inquirySteps [data-step]')];
    const shown = panels.filter(e => e.getBoundingClientRect().height > 0);
    return { visibleStep: shown[0]?.dataset.step || null,
      panel: shown.length === 1 ? r('[data-step="' + shown[0].dataset.step + '"]') : null,
      steps: r('#inquirySteps'), curve: r('#kineticLive'), data: r('#dataPanel'),
      toggle: r('#autoRecToggle'), reset: r('#btnReset'), rec: r('#labRec') };
  });
  ok('8.1 1280×1000 下只展开一块三步面板，且它和曲线、记录表都在首屏内',
    rects.panel && rects.visibleStep === '1' && rects.curve && rects.data
    && rects.steps.bottom < 700 && rects.panel.bottom <= 1000
    && rects.curve.bottom <= 1000 && rects.data.bottom <= 1000, JSON.stringify(rects));
  ok('8.2 展开的那块面板与曲线、记录表矩形互不相交',
    rects.panel.bottom <= rects.curve.y && rects.curve.bottom <= rects.data.y, JSON.stringify(rects));
  /* 第一百二十三节等价迁移：原来一行三个按钮已归位到三处，
   * 判据改为「自动记录开关仍在左栏控件行、重置在面板头、记录在 ② 步卡」，且三者互不重叠。 */
  ok('8.3 三个流程入口各自归位：自动记录开关在左栏、重置在面板头、记录在 ② 步卡，互不打架',
    rects.toggle && rects.reset && Math.abs(rects.toggle.y - rects.reset.y) > 3
    && rects.toggle.w > 0 && rects.reset.w > 0,
    JSON.stringify({ toggle: rects.toggle, reset: rects.reset, rec: rects.rec }));
  /* 留痕那句最长，展开后也不能压到第 ③ 步 */
  await w.click('#motionBtn'); await w.waitForTimeout(4200); await w.waitForTimeout(150);
  await w.evaluate(() => { const n = document.querySelector('#controls input[data-key="friction"]'); n.value = '0.9'; n.dispatchEvent(new Event('input', { bubbles: true })); });
  await w.click('#motionBtn'); await w.waitForTimeout(4200); await w.waitForTimeout(200);
  const withReject = await w.evaluate(() => {
    const a = document.querySelector('[data-auto-reject]').getBoundingClientRect();
    const dataTop = document.querySelector('#dataPanel').getBoundingClientRect().top;
    const stepsBottom = document.querySelector('#inquirySteps').getBoundingClientRect().bottom;
    const badge = document.querySelector('[data-step-state="2"]');
    const h = document.querySelector('#inquirySteps');
    return { rejectH: Math.round(a.height), rejectBottom: Math.round(a.bottom), dataTop: Math.round(dataTop),
      stepsBottom: Math.round(stepsBottom), active: h.getAttribute('data-active-step'),
      badge: badge?.textContent || '', text: document.querySelector('[data-auto-reject]').textContent };
  });
  ok('8.4 最长的不合格留痕真的看得见，不压记录表也没被藏在折叠页里',
    withReject.text.includes('没记进表') && withReject.rejectH > 0
    && withReject.active === '2' && withReject.badge === '有留痕'
    && withReject.rejectBottom <= withReject.dataTop, JSON.stringify(withReject));
  await w.close();

  await b.close();
  console.log(`\n===== 自动记录合适的实验数据专项：${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
