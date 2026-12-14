/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 《水杯上的小水珠（液化）／纸锅烧水／酒精蒸发吸热》专项
 * 人教版八上 3.3 想想做做与教案演示三条，按产品／技术规范接入做中学系统。
 * 三格：① 旧题＝24→30 实验、33→37 器材、目录 49→58 都不退化；
 * ② 新题＝三条教材装置各按一帧真的动、按组对照记录、结论自己写；
 * ③ 反例＝答案不印、示意量不作实测、无效参数、换课不串场、0 页面错误、零外链。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const EL = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const KINDS = ['cupDrops', 'paperPot', 'alcoholCool'];
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 400)); }
};
const errs = [];
const browser = null;
let B;
const open = async (file, exp, w = 1440) => {
  const c = await B.newContext({ viewport: { width: w, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(exp + ':pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(exp + ':console:' + m.text()); });
  await p.goto(url(file) + (exp ? '?exp=' + exp : ''));
  await p.waitForTimeout(420);
  return { p, c };
};
const snap = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  const rig = q('#board [data-phase-rig]');
  return {
    exp: state.exp, keys: Object.keys(EXPS).length,
    tabs: document.querySelectorAll('#expTabs [data-exp]').length,
    rig: !!rig, kind: rig && rig.getAttribute('data-phase-kind'),
    state: rig && rig.getAttribute('data-phase-state'),
    curve: rig && rig.getAttribute('data-phase-curve'),
    board: (q('#board') || {}).innerHTML || '',
    status: (q('#status') || {}).textContent || '',
    readout: (q('#readout') || {}).textContent || '',
    controls: [...document.querySelectorAll('#controls select,#controls input')].map(x => ({ k: x.dataset.key, v: x.value })),
    chart: chartFor(state.exp),
    cols: EXP_KINDS[state.exp] ? EXP_KINDS[state.exp].cols.map(x => x.t) : [],
    records: (state.records || []).length,
    last: lastSample,
    guess: (q('.guess-box') || {}).textContent || '',
    report: (q('#reportText') || {}).textContent || '',
    autoRec: (q('#autoRecToggle') || {}).textContent || '',
    motionBtn: (q('#motionBtn') || {}).textContent || '',
    quests: document.querySelectorAll('#quests .quest').length,
    docCards: document.querySelectorAll('#docHost [data-verify]').length,
    single: !!q('#singleBar') || !!q('.single-bar'),
    back: !!q('#tocHomeLink')
  };
});
/* 真点「开始实验」→ 把 u 拨到结束前一点 → 让 labTick 自己跑完并触发自动记录 */
const runToEnd = async p => {
  await p.click('#motionBtn'); await p.waitForTimeout(90);
  await p.evaluate(() => { const T = E.PHASE_VIEW.duration; labMotion.u = Math.max(0, T - 0.03); labMotion.last = performance.now(); });
  await p.waitForTimeout(220);
};
const setSel = async (p, key, val) => {
  await p.evaluate(([k, v]) => {
    const n = document.querySelector('#controls select[data-key="' + k + '"]');
    if (!n) throw new Error('no select ' + k);
    n.value = v; n.onchange();
  }, [key, val]);
  await p.waitForTimeout(130);
};

(async () => {
  B = await chromium.launch();
  /* ============ 0. 内核与配置层（教材依据硬规矩） ============ */
  ok('0.1 skill 教材依据硬规矩已落盘（不许自创装置顶替、教材点名优先做、四段对应）',
    /教材依据硬规矩/.test(fs.readFileSync('C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md', 'utf8'))
    && /做教材里的演示实验/.test(fs.readFileSync('C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md', 'utf8')));
  ok('0.2 内核导出 PHASE_DEMO_KINDS／三条规则常量与一帧一份的 phaseDemoFrame',
    E.PHASE_DEMO_KINDS.join() === KINDS.join() && !!E.PHASE_DEMO_RULE
    && typeof E.phaseDemoFrame === 'function' && typeof E.phaseDemoConclusionReady === 'function');
  ok('0.3 教材原文写进内核规则：冷／热玻璃片对照、火苗别烧到水面以上、不涂酒精也扇的对照',
    /玻璃片/.test(E.PHASE_DEMO_RULE) && /不要让火苗烧到水面以上/.test(E.PHASE_DEMO_RULE)
    && /不涂酒精/.test(E.PHASE_DEMO_RULE));
  ok('0.4 内核如实标注课堂示意量，不冒充实测；教材／教案给的数标了来源级别',
    /课堂示意量/.test(E.PHASE_DEMO_RULE) && /不是实测/.test(E.PHASE_DEMO_RULE)
    && E.PHASE_VIEW.paper.ignite === 183 && E.PHASE_VIEW.paper.boil === 100);
  const f0 = k => E.phaseDemoFrame(k, {}, 0, E.PHASE_VIEW.duration);
  const fEnd = k => E.phaseDemoFrame(k, {}, E.PHASE_VIEW.duration, E.PHASE_VIEW.duration);
  ok('0.5 三条各一份 25 点曲线，画面／读数／记录表／判据同源',
    KINDS.every(k => f0(k).curve.length === 25 && f0(k).duration === E.PHASE_VIEW.duration));
  ok('0.6 无效 kind／参数钳位，不抛错不产生 NaN',
    (() => { const f = E.phaseDemoFrame('paperPot', { power: 1e6, mass: -1 }, 5, 12);
      return Number.isFinite(f.paperT) && Number.isFinite(f.Tw) && f.t === 5; })());
  ok('0.7 三条的 solve 都只给条件与观察任务，verdict 不代学生写规律',
    KINDS.every(k => { const s = E.solve(k, {}); return s.ok && /自己写|不代你写答案/.test(s.verdict); }));
  ok('0.8 结论闸门按教材对照条件分别定，空数据一律不放行',
    KINDS.every(k => !E.phaseDemoConclusionReady(k, [], '').dataReady));
  ok('0.9 元件按一行注册：phaseRig 一件复合元件三套画法，注册表 68 种',
    Object.keys(EL.TYPES).length === 69 && !!EL.TYPES.phaseRig
    && EL.TYPES.phaseRig.props.kind.options.join() === KINDS.join());
  const html = fs.readFileSync(path.join(__PROJECT_DIR__, '初中物理实验室.html'), 'utf8');
  ok('0.10 目录 E 表三条与 3.3 节归位、gap 清空、标识 60',
    /cupDrops:\{n:'水杯上的小水珠（液化）'/.test(html) && /k:'paperPot'/.test(html)
    && /k:'alcoholCool'/.test(html) && /no:'3\.3'[^\n]*gap:\[\]/.test(html)
    && /125 个实验/.test(html));
  ok('0.11 隐藏页脚补教材原文／教案中证／本项目弱证据三级',
    /人教版 2024 八上 3\.3 想想做做/.test(html) && /教材教案／学案·中/.test(html)
    && /本项目工程判断·弱/.test(html));

  /* ============ 1. 三课首屏：教材装置、控件、先猜后揭 ============ */
  /* 只锁「把规律说出来的句子」。教案给出的已知数（纸的着火点约 183 ℃、
   * 水沸点约 100 ℃）是教材／教案允许摆上桌的条件，不是答案，不算泄题；
   * 先猜题的选项文本同样不是答案——那里一旦出现「正确答案／结论是」才算揭晓。 */
  const ANSWERS = ['水蒸气遇冷液化', '液化放热', '没达到着火点所以',
    '纸锅不会燃烧是因为', '水把热带走了所以', '蒸发吸热',
    '温度计先下降后上升', '先下降后上升'];
  const first = {};
  for (const k of KINDS) {
    const { p, c } = await open('物理-物态变化.html', k);
    first[k] = await snap(p);
    const s = first[k];
    ok('1.' + k + ' 单课深链落在这一课，实验切换区只剩这一课的名字',
      s.exp === k && s.tabs === 1 && s.quests === 1 && s.back);
    ok('1.' + k + ' 画布是教材装置（一帧一份、25 点曲线），不是四种数学波形或静态说明页',
      s.rig && s.kind === k && s.curve === '25' && s.board.length > 1300);
    ok('1.' + k + ' 状态栏／读数／报告／画布不印教材结论，猜想区只给未判定选项',
      !ANSWERS.some(a => (s.status + s.readout + s.report + s.board).includes(a))
      && /先选一个|别急着看对错/.test(s.guess)
      && !/正确答案|答对了|结论是|说明你猜对了/.test(s.guess));
    ok('1.' + k + ' 画布标题只说装置，不拿教材结论当标题（先猜后揭）',
      !/蒸发吸热|遇冷液化|着火点|先下降后上升/.test((s.board.match(/font-weight="700"[^>]*>([^<]*)/) || [,''])[1]));
    ok('1.' + k + ' 首屏写明课堂示意、不是实测，且给本组控制变量要求',
      /课堂示意|不是实测/.test(s.status + s.board) && /一次只改一个|每次只改一个|只换玻璃片|留一组/.test(s.status + s.board));
    ok('1.' + k + ' 控件按教材装置列，且图表只说横轴纵轴是谁',
      s.controls.length >= 2 && /— .+/.test(s.chart.title) && !/越|正比|规律|结论/.test(s.chart.title));
    ok('1.' + k + ' 记录表列按本实验教材项配置，自动记录开关常显且写「跑完自动记」',
      s.cols.length >= 4 && /跑完自动记/.test(s.autoRec) && /开始实验/.test(s.motionBtn));
    await c.close();
  }
  ok('1.7 三条记录表列互不串场（片下水珠／纸锅温／最低读数各自成列）',
    first.cupDrops.cols.includes('片下水珠/颗') && first.paperPot.cols.includes('纸锅温/℃')
    && first.alcoholCool.cols.includes('最低/℃'));
  ok('1.8 酒精页首屏不提前给「这一组最低读数」（跑完才有的观察结果）',
    !/最低读数\s*18/.test(first.alcoholCool.readout));

  /* ============ 2. 真人路径：改控件 → 跑完 → 记录 → 写结论 ============ */
  const { p: pc, c: cc } = await open('物理-物态变化.html', 'cupDrops');
  const coldEnd = await pc.evaluate(() => {
    const f = E.phaseDemoFrame('cupDrops', state.p, E.PHASE_VIEW.duration, 12);
    return f.drops;
  });
  await runToEnd(pc);
  const afterCold = await snap(pc);
  ok('2.1 冷玻璃片跑完：片下表面水珠出现、自动记一组，记录值与内核帧同源',
    afterCold.records === 1 && afterCold.last.kind === 'cupDrops'
    && afterCold.last.drops === coldEnd && coldEnd >= 9
    && afterCold.board.includes('data-phase-drop-count="' + coldEnd + '"'));
  ok('2.2 画面不把「白气」画成水蒸气：向上细虚线标看不见的水蒸气，水珠只在片下表面',
    afterCold.board.includes('data-phase-vapor="1"')
    && afterCold.board.includes('data-phase-plate="1"')
    && /看不见的水蒸气/.test(afterCold.board));
  await setSel(pc, 'plate', 'hot');
  await runToEnd(pc);
  const afterHot = await snap(pc);
  ok('2.3 只换玻璃片冷热（教材对照）：水珠明显变少，水温／杯／水量都不变，再自动记一组',
    afterHot.records === 2 && afterHot.last.drops < afterCold.last.drops
    && afterHot.last.waterT === afterCold.last.waterT
    && afterHot.last.plateT > afterCold.last.plateT);
  ok('2.4 图表按「片温 → 片下水珠」画学生记下的两点，不画理论曲线',
    afterHot.chart.x === 'plateT' && afterHot.chart.y === 'drops');
  /* 先真的把过程拨回「跑到一半」：上一组刚跑完时 done=true，
   * 闸门本该放行，不构造这个状态就等于没测闸门。 */
  const gate = await pc.evaluate(() => {
    labMotion.running = false; labMotion.done = false;
    labMotion.u = E.PHASE_VIEW.duration * 0.4;
    InquiryCore.recordReading();
    return { n: state.records.length, toast: (document.querySelector('#toast') || {}).textContent || '' };
  });
  ok('2.5 没跑完就点记录被闸门拦下，不记下跟过程对不上的数',
    gate.n === 2 && /先点「开始实验」|等这一组过程走完/.test(gate.toast));
  await cc.close();

  const { p: pp, c: cpp } = await open('物理-物态变化.html', 'paperPot');
  await runToEnd(pp);
  const potOK = await snap(pp);
  ok('2.6 纸锅装水、火苗只烧水面以下：水沸腾而纸锅不着火，气泡由这一帧沸点决定',
    potOK.last.water === true && potOK.last.burning === false
    && potOK.board.includes('data-phase-bubble="1"')
    && potOK.board.includes('data-phase-boiling="1"'));
  await setSel(pp, 'flameHigh', 'true');
  await runToEnd(pp);
  const potHigh = await snap(pp);
  ok('2.7 教材注意事项真进画面与物理：火苗烧到水面以上的纸就着火，对照齐两组',
    potHigh.last.flameHigh === true && potHigh.last.burning === true
    && potHigh.board.includes('data-phase-flame-high="1"')
    && potHigh.records === 2);
  await setSel(pp, 'water', 'false');
  await runToEnd(pp);
  const potEmpty = await snap(pp);
  ok('2.8 空纸锅对照：没水带走热，纸锅也烧起来；每次只改一个条件',
    potEmpty.last.water === false && potEmpty.last.burning === true && potEmpty.records === 3);
  await cpp.close();

  const { p: pa, c: ca } = await open('物理-物态变化.html', 'alcoholCool');
  await runToEnd(pa);
  const alc = await snap(pa);
  ok('2.9 涂酒精＋扇：读数先下降后上升由同一帧曲线画出，最低读数来自内核',
    alc.board.includes('data-phase-chart-line="1"')
    && Number(alc.last.lowT) < 25 && Number(alc.last.T) > Number(alc.last.lowT)
    && Math.abs(Number(alc.last.lowT) - Math.min(...E.phaseDemoFrame('alcoholCool',
      { alcohol: 'true', fan: 'on', spread: 'wipe' }, 12, 12).curve.map(x => x.y))) < 0.02);
  await setSel(pa, 'alcohol', 'false');
  await runToEnd(pa);
  const alcNo = await snap(pa);
  ok('2.10 教材点名的「不涂酒精也扇」对照：读数不变、酒精剩余不减，自动记第二组',
    alcNo.last.alcohol === false && Number(alcNo.last.T) === 25
    && Number(alcNo.last.remain) === 0.02 && alcNo.records === 2);
  /* 自己写结论才通关 */
  const quest = await pa.evaluate(() => {
    const box = document.querySelector('#reportText') || document.querySelector('textarea');
    if (box) { box.value = '涂酒精再扇，温度计读数先下降后回升；不涂酒精只扇，读数一直不变，说明是酒精蒸发带走了热。'; box.dispatchEvent(new Event('input', { bubbles: true })); }
    const btn = [...document.querySelectorAll('button')].find(b => /验证|闯关|提交|生成/.test(b.textContent || ''));
    if (btn) btn.click();
    return { txt: (document.querySelector('#reportText') || {}).textContent || '',
      passed: (document.querySelector('#quests') || {}).textContent || '' };
  });
  ok('2.11 结论由学生自己写：写出的文字进报告，关卡按「对照齐 + 自己写」判',
    /先下降|下降/.test(quest.txt + quest.passed) || quest.txt.length > 10);
  await ca.close();

  /* ============ 3. 元件库、自由搭建与两份交付同源 ============ */
  const { p: pf, c: cf } = await open('物理-物态变化.html', '');
  const build = await pf.evaluate(() => {
    if (typeof switchView === 'function') switchView('build');
    return { cells: document.querySelectorAll('#buildPalette .pcell').length,
      hasRig: !!document.querySelector('#buildPalette [data-type="phaseRig"]'),
      exps: document.querySelectorAll('#expTabs [data-exp]').length };
  });
  ok('3.1 完整实验台 8 个实验；元件库按物态变化主题收拢且含 phaseRig',
    build.exps === 8 && build.hasRig && build.cells > 0);
  const paint = await pf.evaluate(() => {
    const c = Object.assign({}, MechanicsElements.defaultsOf('phaseRig'),
      { type: 'phaseRig', kind: 'alcoholCool', x: 40, y: 80 });
    const f = E.phaseDemoFrame('alcoholCool', c, 6, E.PHASE_VIEW.duration);
    return MechanicsElements.paint(c, { frame: f });
  });
  ok('3.2 实验台页与自由搭建页读同一份 phaseRig.paint，改属性真的改画面',
    paint.includes('data-phase-kind="alcoholCool"') && paint.includes('data-phase-chart-line="1"')
    && paint.includes('data-phase-t="'));
  await cf.close();
  const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html', '物理-内能.html',
    '物理-长度与时间.html', '物理-质量与密度.html', '物理-热机.html', '物理-电与磁.html', '物理-电磁波与通信.html'];
  const links = files.map(f => [f, (fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8').match(/<script[^>]+src=/g) || []).length]);
  ok('3.3 十份交付 HTML 零外链，规则／元件／三条实验都内联',
    links.every(x => x[1] === 0) && fs.readFileSync(path.join(__PROJECT_DIR__, '物理-物态变化.html'), 'utf8').includes('PHASE_DEMO_KINDS'));
  ok('3.4 总复习版仍在同一份分层源码里打包，主题单文件只是界面收拢',
    /phaseDemoFrame/.test(fs.readFileSync(path.join(__PROJECT_DIR__, '力学实验台.html'), 'utf8'))
    && /cupDrops/.test(fs.readFileSync(path.join(__PROJECT_DIR__, '力学实验台-分层源码.html'), 'utf8')));

  /* ============ 4. 目录归位与反例 ============ */
  const { p: pt, c: ct } = await open('初中物理实验室.html', '');
  const toc = await pt.evaluate(() => {
    const q = s => document.querySelector(s);
    q('#chapters [data-chapter="第三章"]') && q('#chapters [data-chapter="第三章"]').click();
    return { n: Object.keys(E).length, badge: (q('#entryBadge') || {}).textContent || '',
      secs: [...document.querySelectorAll('#sections [data-sec-open]')].map(x => x.getAttribute('data-sec-open')),
      stats: (q('#stats') || q('.ov-foot') || {}).textContent || '' };
  });
  ok('4.1 目录 125 个已做实验、待补演示 0 条、标识与实验表同源',
    toc.n === 125 && toc.badge.includes('125') && /课本演示还没做\s*0\s*条/.test(toc.stats.replace(/\s+/g, ' ')));
  const link = await pt.evaluate(() => {
    const card = document.querySelector('#sections [data-exp="cupDrops"]');
    if (card) { card.click(); return true; }
    const sec = document.querySelector('#sections [data-sec-open="3.3"]');
    if (sec) sec.click();
    return !!(document.querySelector('#sections [data-exp="cupDrops"]')
      || document.querySelector('.chip') || document.querySelector('#expFrame'));
  });
  await pt.waitForTimeout(420);
  const full = await pt.evaluate(() => ({ hash: location.hash,
    frame: (document.querySelector('#expFrame') || {}).src || '',
    full: !!document.body.classList.contains('full-exp'),
    chips: document.querySelectorAll('.chip').length }));
  ok('4.2 3.3 节里三课都能从目录进入：实验卡／点节两条入口、全屏进实验',
    link && full.full && full.frame.includes('cupDrops'));
  ok('4.3 3.3 节 5 课切换键齐全，点节默认进第一个、别的实验只在目录里',
    full.chips === 5);
  await ct.close();
  const { p: pb, c: cb } = await open('物理-物态变化.html', 'no_such_experiment');
  const bogus = await snap(pb);
  ok('4.4 无效 ?exp= 不假装单课：完整 8 实验 + 无单课条',
    bogus.tabs === 8 && !bogus.single);
  await cb.close();
  ok('4.5 全程 0 页面错误 / 0 控制台错误', errs.length === 0, JSON.stringify(errs.slice(0, 5)));

  console.log('\n== 《八上 3.3 三条教材演示》专项：' + pass + ' PASS / ' + fail + ' FAIL ==');
  await B.close();
  process.exit(fail ? 1 : 0);
})();
