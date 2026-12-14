/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 《探究乐器声音的波形图》专项（判据侧）
 * 教材：人教版八上 2.2「声音的特性」演示——将音叉、钢琴与长笛发出的声音
 * 分别输送到计算机（或示波器）中，观察声音的波形图，比较异同。
 * 教材分析：三者疏密程度相同（频率相同、音调相同）、振幅相同（响度相同）、
 * 波的形状不同（音色不同）；音色由发声体的材料、结构决定；乐音波形有规则。
 * 判据按产品规范／技术规范：MVC 分层、组件化、复用化、配置化、零伪造视觉、
 * 先猜 → 条件链 → 记录 → 图 → 自己写结论 → 闯关、首屏不印答案、深链与单课模式。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const http = require('http');
const fs = require('fs');
const path = require('path');
const TOC = '初中物理实验室.html', AC = '声学实验台.html';
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 400) : '')); }
};
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || TOC;
  try {
    const buf = fs.readFileSync(path.join(__PROJECT_DIR__, rel));
    const js = path.extname(rel).toLowerCase() === '.js';
    res.writeHead(200, { 'Content-Type': (js ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end('not found'); }
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const url = f => base + encodeURIComponent(f);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  const wait = ms => page.waitForTimeout(ms);
  const set = async (sel, v) => page.evaluate(([s, val]) => {
    const e = document.querySelector(s); e.value = val; e.dispatchEvent(new Event('input', { bubbles: true }));
  }, [sel, v]);

  /* ============ 0. 静态回读：教材依据、分层、配置化 ============ */
  const eng = fs.readFileSync(path.join(__PROJECT_DIR__, 'acoustics-engine.js'), 'utf8');
  const ac = fs.readFileSync(path.join(__PROJECT_DIR__, AC), 'utf8');
  const toc = fs.readFileSync(path.join(__PROJECT_DIR__, TOC), 'utf8');
  const skill = fs.readFileSync(path.join(process.env.HOME || process.env.USERPROFILE,
    '.workbuddy/skills/interactive-courseware-builder/SKILL.md'), 'utf8');
  ok('0.1 skill 主流程新增「教材依据硬规矩」：做教材里的演示实验、不许自创装置顶替、证据分级',
    /教材依据硬规矩：实验内容以教材为依据，做教材里的演示实验/.test(skill)
    && /不许拿「看起来差不多」的自创装置顶替教材演示/.test(skill)
    && /教材规范性文件／教案与实验研究／经验总结/.test(skill));
  ok('0.2 内核有 INSTRUMENT_WAVE_RULE 与 instrumentWaveFrame 且导出，物理不在页面里另算',
    /const INSTRUMENT_WAVE_RULE=/.test(eng) && /function instrumentWaveFrame\(/.test(eng)
    && /INSTRUMENT_WAVE_RULE,instrumentWaveFrame/.test(eng));
  ok('0.3 内核只列教材点名的三件发声体（音叉／钢琴／长笛），谐波表决定形状',
    /fork:\{name:'音叉',harmonics:/.test(eng) && /piano:\{name:'钢琴',harmonics:/.test(eng)
    && /flute:\{name:'长笛',harmonics:/.test(eng));
  ok('0.4 内核诚实标注是课堂示意波形、不是真实乐器采样，不伪造测量值',
    /不是真实乐器采样/.test(eng) && /屏幕慢放示意/.test(eng) && !/采样率|音频文件|\.mp3/.test(eng));
  ok('0.5 归一化后三种乐器峰值相同（教材：振幅相同、响度相同），只有形状指标不同',
    (() => {
      const A = require('../acoustics-engine.js');
      const fs_ = ['fork', 'piano', 'flute'].map(i => A.instrumentWaveFrame({ instrument: i }));
      return fs_.every(f => f.peak === 0.7 && f.frequency === 440 && f.cycles === 4)
        && new Set(fs_.map(f => f.timbreIndex)).size === 3
        && fs_.every(f => Math.max(...f.samples.map(Math.abs)) === 0.7);
    })());
  ok('0.6 频率翻倍只让周期数变多、形状指标不变；停止发声就是平线',
    (() => {
      const A = require('../acoustics-engine.js');
      const a = A.instrumentWaveFrame({ instrument: 'flute', frequency: 440 });
      const b = A.instrumentWaveFrame({ instrument: 'flute', frequency: 880 });
      const c = A.instrumentWaveFrame({ instrument: 'flute', playing: false });
      return b.cycles > a.cycles && b.timbreIndex === a.timbreIndex
        && b.peak === a.peak && c.samples.every(x => x === 0) && c.playing === false;
    })());
  ok('0.7 无效乐器／超范围频率回退，不抛错不编造',
    (() => {
      const A = require('../acoustics-engine.js');
      return A.instrumentWaveFrame({ instrument: 'drum' }).instrument === 'fork'
        && A.instrumentWaveFrame({ frequency: 99999 }).frequency === 1760;
    })());
  ok('0.8 宿主配置层齐：EXPS／EXP_ORDER／LESSON_CHAIN／CTRL／EXP_KINDS／CHART_XY／GUESSES／QUESTS',
    /instrumentWave:\{name:'探究乐器声音的波形图'/.test(ac) && /'timbre','instrumentWave','noiseWave','echo'/.test(ac)
    && /  instrumentWave:\[/.test(ac) && /  instrumentWave:\(\)=>/.test(ac)
    && /  instrumentWave:\{name:'乐器声音的波形图',wide:true/.test(ac)
    && /instrumentWave:\['n','idx'\]/.test(ac) && /q9:\{q:/.test(ac) && /id:'q9'/.test(ac));
  ok('0.9 单课／验证／示例／器材／预设／重置／报告钩子都按同一份配置接上',
    /instrumentWave:'q9'/.test(ac) && /instrumentWave:'v9'/.test(ac)
    && /instrumentWave:'instrumentScope'/.test(ac)
    && /instrumentWave:\['音叉','钢琴','长笛','示波器（或计算机）'\]/.test(ac)
    && /instrumentFork:\{exp:'instrumentWave'/.test(ac) && /v9:\{preset:'instrumentFork'/.test(ac)
    && /state\.instrument='fork';state\.instFreq=440/.test(ac)
    && /kind==='instrumentWave'\)/.test(ac));
  ok('0.10 元件按「一行注册」补钢琴、长笛，求解器认它们为声源，两页共用同一份 paint',
    /registerElement\('piano'/.test(ac) && /registerElement\('flute'/.test(ac)
    && /'fork','ruler','bell','speaker','piano','flute'/.test(ac)
    && /TYPES\[itype\]\.paint/.test(ac));
  ok('0.11 目录按教材把这一课归到 2.2「声音的特性」，待补清单里不再挂它',
    /\{no:'2\.2',n:'声音的特性',e:\['pitch','loudness','timbre','instrumentWave','hearing'\],gap:\[\]\}/.test(toc)
    && /instrumentWave:\{n:'探究乐器声音的波形图',f:'ac'/.test(toc)
    && !/gap:\['探究乐器声音的波形图'\]/.test(toc));
  /* 等价迁移：声学原本 2 个外链脚本已同位内联，尺子从「数量不变」收紧到「零外链 + 两块都在」。 */
  ok('0.12 单文件交付零外链：声学两块运行时脚本同位内联、目录仍零外链',
    !/<script src=/.test(ac) && /<script data-inline="acoustics-engine\.js">/.test(ac)
    && /<script data-inline="inquiry-core\.js">/.test(ac) && !/<script src=/.test(toc));
  ok('0.13 讲解页写清教材演示与「疏密相同／振幅相同／形状不同」，实验台首屏不写这句',
    /音叉、钢琴与长笛的声音分别送到示波器/.test(ac)
    && !/音色不同；波形疏密/.test((ac.match(/  instrumentWave:\{name:'探究乐器声音的波形图'[\s\S]{0,320}/) || [''])[0]));

  /* ============ 1. 首屏：教材装置、先猜、不印答案 ============ */
  await page.goto(url(AC) + '?exp=instrumentWave'); await wait(420);
  const first = await page.evaluate(() => ({
    exp: state.exp, inst: state.instrument, f: state.instFreq, amp: state.instAmp,
    wave: !!document.querySelector('[data-inst-wave]'),
    wire: !!document.querySelector('[data-inst-wire]'),
    inst: document.querySelector('[data-inst-wave]')?.getAttribute('data-inst'),
    cycles: +document.querySelector('[data-inst-wave]')?.getAttribute('data-cycles'),
    idx: +document.querySelector('[data-inst-wave]')?.getAttribute('data-idx'),
    dur: document.querySelector('[data-inst-wave]')?.style.animationDuration,
    status: document.querySelector('#status').textContent,
    board: document.querySelector('#board').textContent,
    controls: document.querySelector('#controls').textContent,
    quests: document.querySelector('#quests').textContent,
    report: (document.querySelector('#reportText') || {}).value || '',
    steps: document.querySelector('#inquirySteps').textContent,
    chain: [...document.querySelectorAll('[data-chain]')].map(x => x.textContent),
    tabs: [...document.querySelectorAll('#expTabs [data-exp]')].map(x => x.dataset.exp),
    gear: (() => { InquiryCore.openReport(); const t = (document.querySelector('#reportText') || {}).value || '';
      const b = document.querySelector('#reportClose'); if (b) b.click(); return t; })()
  }));
  ok('1.1 单课深链直接落在这一课，实验切换区只剩这一课的名字',
    first.exp === 'instrumentWave' && first.tabs.length === 1 && first.tabs[0] === 'instrumentWave');
  ok('1.2 首屏是教材装置：当前乐器 + 送到示波器的连线 + 一屏滚动波形',
    first.wave && first.wire && first.inst === 'fork' && first.cycles === 4 && first.dur === '2s');
  ok('1.3 首屏不印「形状不同／音色不同」这类答案，五处可见文字一起扫',
    !/形状不同，音色不同|音色就不同|波形形状不同/.test(first.status + first.board + first.controls + first.quests + first.report)
    && !/声波传递能量/.test(first.board));
  ok('1.4 首屏写清「课堂示意波形，不是真实乐器采样」与屏幕慢放，不伪装真实采样',
    /不是真实乐器采样/.test(first.board) && /慢放示意/.test(first.controls + first.board));
  ok('1.5 右栏「① 先猜」问三种乐器同一个音的波形，条件链四步按教材装置排',
    first.steps.includes('先猜') && first.steps.includes('示波器上的波形会怎样')
    && first.chain.length === 4 && first.chain[0].includes('音叉')
    && first.chain[1].includes('钢琴') && first.chain[2].includes('长笛')
    && first.chain[3].includes('频率'));
  ok('1.6 报告器材清单按教材：音叉、钢琴、长笛、示波器',
    ['音叉', '钢琴', '长笛', '示波器'].every(x => first.gear.includes(x)));
  ok('1.7 控件只有教材要的三件：发声体、频率、振幅，且写明控制变量与示意量',
    first.controls.includes('发声体') && first.controls.includes('频率')
    && first.controls.includes('振幅') && first.controls.includes('一次只换一个条件'));

  /* ============ 2. 真人路径：先猜 → 条件链逐格 → 记录（POE） ============ */
  await page.click('#inquirySteps input[name="step-g-q9"][value="1"]'); await wait(140);
  ok('2.1 选完猜想第 ① 步标「已选」并自动切到第 ② 步',
    await page.evaluate(() => (document.querySelector('[data-step-state="1"]') || {}).textContent === '已选'
      && document.querySelector('#inquirySteps').getAttribute('data-active-step') === '2'));
  const gate = await page.evaluate(() => {
    InquiryCore.recordReading();
    return { n: state.records.length, toast: (document.querySelector('#toast') || {}).textContent };
  });
  ok('2.2 没按条件链就点记录被闸门拦下，不记下跟过程对不上的数',
    gate.n === 0 && gate.toast.includes('先按上面的第 ① 步'));
  const rows = [];
  for (let i = 0; i < 4; i++) {
    await page.click('#lessonChain [data-chain="' + i + '"]'); await wait(110);
    const s = await page.evaluate(() => {
      const F = waveFrame(), w = document.querySelector('[data-inst-wave]');
      return {
        step: state.chainStep, stepLabel: (LESSON_CHAIN[state.exp] || [])[state.chainStep]?.t.replace(/^[①②③④]\s*/, '') || '',
        inst: state.instrument, f: state.instFreq, amp: state.instAmp,
        F, waveInst: w?.getAttribute('data-inst'), cycles: +w?.getAttribute('data-cycles'),
        idx: +w?.getAttribute('data-idx'), dur: w?.style.animationDuration,
        readout: document.querySelector('#readout').textContent,
        status: document.querySelector('#status').textContent,
        chainBox: document.querySelector('#lessonChain').textContent,
        board: document.querySelector('#board').textContent,
        ctrlF: document.querySelector('#cInstF')?.value,
        ctrlA: document.querySelector('#cInstA')?.value,
        ctrlInst: document.querySelector('#cInst')?.value
      };
    });
    if (i === 0) ok('2.3 点第 ① 步后进度条写明「保持 … 不变，只改 …」，控制变量法看得见',
      s.chainBox.includes('保持') && s.chainBox.includes('只改'));
    await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await wait(80);
    s.records = await page.evaluate(() => state.records.length);
    s.last = await page.evaluate(() => state.records[state.records.length - 1]);
    rows.push(s);
  }
  ok('2.4 四步逐格都只由内核一帧驱动：画布属性、读数、控件、记录读同一个数',
    rows.every(r => r.F.name === r.readout.match(/乐器(.+?)频率/)?.[1]
      && r.waveInst === r.inst && r.cycles === r.F.cycles && r.idx === r.F.timbreIndex
      && +r.ctrlF === r.f && +r.ctrlA === r.amp && r.ctrlInst === r.inst
      && r.last.idx === r.F.timbreIndex && r.last.peak === r.F.peak));
  ok('2.5 教材控制变量：前三步频率 440 Hz、振幅 0.70、峰值都不变，只换发声体',
    rows.slice(0, 3).every(r => r.f === 440 && r.amp === 0.7 && r.F.peak === 0.7 && r.F.cycles === 4)
    && new Set(rows.slice(0, 3).map(r => r.inst)).size === 3
    && new Set(rows.slice(0, 3).map(r => r.idx)).size === 3);
  ok('2.6 第 ④ 步只把频率调高一倍：周期数 4 → 9、滚动变快，形状指标与乐器都不变',
    rows[3].f === 880 && rows[3].cycles === 9 && rows[3].inst === rows[2].inst
    && rows[3].idx === rows[2].idx && parseFloat(rows[3].dur) < parseFloat(rows[2].dur));
  ok('2.7 状态栏四步各不相同，且每步只说「看什么」，不先印教材结论',
    new Set(rows.map(r => r.status)).size === 4 && rows.every(r => r.status.length > 6)
    && !rows.some(r => /音色不同|形状不同，音色/.test(r.status)));
  ok('2.8 四步每组各记一行，步骤名与条件链同源，四件器材名按教材写',
    rows.every((r, i) => r.records === i + 1 && r.last.step === r.stepLabel)
    && rows[3].records === 4 && rows.map(r => r.last.name).join(',') === '音叉,钢琴,长笛,长笛');
  ok('2.9 波形滚动速度由内核 cycles 算出，不是固定装饰动画',
    rows.every(r => Math.abs(parseFloat(r.dur) - r.F.scroll) < 0.01)
    && /animation-duration:\$\{F\.scroll\}/.test(ac));

  /* ============ 3. 做中学闭环：宽表 / 图 / 自己写结论 / 闯关 ============ */
  const table = await page.evaluate(() => ({
    text: document.querySelector('#dataPanel').textContent,
    scroll: !!document.querySelector('[data-rec-scroll]'),
    heads: [...document.querySelectorAll('#dataPanel th')].map(x => x.textContent.trim()),
    xy: CHART_XY[state.exp],
    labels: [...document.querySelectorAll('#curveSvg text')].map(x => x.textContent.trim()),
    points: (document.querySelector('#curveLine') || {}).getAttribute?.('points') || '',
    stepsActive: document.querySelector('#inquirySteps').getAttribute('data-active-step'),
    badge2: (document.querySelector('[data-step-state="2"]') || {}).textContent
  }));
  ok('3.1 记录表 5 列按本实验配置渲染，300px 右栏给横向滚动',
    ['步骤', '乐器', '频率 f/Hz', '波形峰值 A', '形状指标'].every(x => table.heads.includes(x)) && table.scroll);
  ok('3.2 图表按「第几组 → 形状指标」画折线，轴标签与 EXPS 同源，四点不重合',
    table.xy.join() === 'n,idx' && table.labels.includes('第几组（按条件链顺序）')
    && table.labels.includes('形状指标（二次以上谐波占比）')
    && table.points.trim().split(' ').length === 4
    && new Set(table.points.trim().split(' ')).size === 4);
  ok('3.3 记满四组后第 ② 步标「已记」并自动切到第 ③ 步',
    table.badge2 === '已记' && table.stepsActive === '3', JSON.stringify({ b: table.badge2, a: table.stepsActive }));
  await page.fill('#stepConclusion', '同频同幅只换乐器时波形形状变了；只改频率时是疏密变了。'); await wait(140);
  const done = await page.evaluate(() => ({
    badge: (document.querySelector('[data-step-state="3"]') || {}).textContent,
    conclusion: state.conclusion, q9: !!state.done.q9,
    questText: document.querySelector('#quests').textContent
  }));
  ok('3.4 自己写结论后第 ③ 步标「已写」，q9 按「4 组 + 自己写结论」通关',
    done.badge === '已写' && done.q9 && done.questText.includes('已完成'));
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#labReport'); await wait(160);
  const report = await page.evaluate(() => (document.querySelector('#reportText') || {}).value || '');
  ok('3.5 报告含「我猜」和四组数据行，不印标准答案、不逐字折行',
    report.includes('我猜') && /1\. .+：/.test(report) && !report.includes('次数    ')
    && report.includes('440 Hz，峰值 0.7，形状指标 0.02')
    && !/音色由发声体|形状不同，音色不同/.test(report));
  ok('3.6 报告器材清单是这一课的四件，且按一行一组写数据',
    ['音叉', '钢琴', '长笛', '示波器'].every(x => report.includes(x))
    && (report.match(/^\d+\. /gm) || []).length === 4);
  await page.evaluate(() => { const b = document.querySelector('#reportClose'); if (b) b.click(); }); await wait(80);

  /* ============ 4. 元件真实度：两页共用 paint、自由搭建真关联 ============ */
  /* 先真的切到自由搭建页：solution 必须由 solve(build.comps) 算出来，
   * 否则拿到的是实验台那份虚拟 src 元件，元件参数当然不会关联。 */
  await I124(page,'build'); await wait(220);
  const build = await page.evaluate(() => {
    loadBuildSample('instrumentScope');
    const svg = document.querySelector('#buildBoard');
    return {
      cells: document.querySelectorAll('#buildPalette .pcell').length,
      names: [...document.querySelectorAll('#buildPalette .pcell')].map(x => x.textContent),
      comps: build.comps.map(c => c.type),
      scopeText: svg.textContent,
      scopePath: (svg.querySelector('.scope-wave') || {}).getAttribute?.('d') || '',
      solution: { src: solution && solution.sourceId, f: solution && solution.frequency }
    };
  });
  ok('4.1 元件库 10 件，教材三件发声体与示波器都在',
    build.cells === 10 && ['音叉', '钢琴', '长笛', '示波器', '扬声器', '蜡烛'].every(x => build.names.includes(x)));
  ok('4.2 自由搭建「钢琴 + 示波器」用的是同一份 TYPES.paint，示波器真画钢琴波形',
    build.comps.includes('piano') && build.comps.includes('scope')
    && build.scopeText.includes('钢琴波形') && build.scopePath.length > 400);
  const ampLink = await page.evaluate(() => {
    const c = build.comps.find(x => x.type === 'piano');
    c.amplitude = 0.25; recalc();
    return { d: (document.querySelector('.scope-wave') || {}).getAttribute?.('d') || '',
      text: document.querySelector('#buildBoard').textContent,
      solution: { src: solution && solution.sourceId, amp: solution && solution.intensity },
      sig: (() => { const c = build.comps.find(x => x.type === 'scope');
        return c ? JSON.stringify({ id: c.id, type: c.type }) : ''; })() };
  });
  ok('4.3 改钢琴振幅，示波器波形的起伏真跟着变（元件物理特性不是摆设）',
    ampLink.d !== build.scopePath && /钢琴波形/.test(ampLink.text),
    JSON.stringify({ same: ampLink.d === build.scopePath, text: ampLink.text.slice(0, 140), s: ampLink.solution }));
  const fluteLink = await page.evaluate(() => {
    loadBuildSample('instrumentScope');
    const c = build.comps.find(x => x.type === 'piano');
    c.type = 'flute'; recalc();
    return { d: (document.querySelector('.scope-wave') || {}).getAttribute?.('d') || '',
      text: document.querySelector('#buildBoard').textContent };
  });
  ok('4.4 换成长笛，示波器画的是长笛的谐波波形，不是同一条曲线',
    fluteLink.d !== build.scopePath && /长笛波形/.test(fluteLink.text));
  const silence = await page.evaluate(() => {
    const c = build.comps.find(x => x.type === 'flute');
    c.amplitude = 0.0001; recalc();
    return document.querySelector('#buildBoard').textContent;
  });
  ok('4.5 听不到／声源太弱时示波器写「无信号」，不画假波形', silence.includes('无信号'));

  /* ============ 5. 目录归位、深链、统计 ============ */
  await page.goto(url(TOC)); await wait(320);
  const tocState = await page.evaluate(() => ({
    stats: document.querySelector('#stats')?.textContent || document.body.textContent.slice(0, 600),
    badge: (document.querySelector('#entryBadge') || {}).textContent || '',
    s22: C[1].s.find(x => x.no === '2.2').e,
    gap22: C[1].s.find(x => x.no === '2.2').gap,
    w: E.instrumentWave.w, g: E.instrumentWave.g, n: Object.keys(E).length
  }));
  ok('5.1 125 个已做实验、待补演示 0 条，标识同步',
    tocState.n === 125 && tocState.badge.includes('125') && /课本演示还没做\s*0\s*条/.test(tocState.stats.replace(/\s+/g, ' ')));
  ok('5.2 2.2 节里有这一课，待补清单不再挂「探究乐器声音的波形图」',
    tocState.s22.includes('instrumentWave') && tocState.gap22.length === 0);
  ok('5.3 目录详情只给「先猜 + 四步观察」，器材按教材写四件',
    tocState.w.includes('先猜') && tocState.w.includes('四步') && !/音色不同/.test(tocState.w)
    && ['音叉', '钢琴', '长笛', '示波器'].every(x => tocState.g.includes(x)));
  await page.click('#chapters .chapter[data-ch-no="第二章"]'); await wait(180);
  ok('5.4 左栏点到第二章后，右栏 2.2 节里出现这一课的实验卡',
    await page.locator('#sections [data-exp="instrumentWave"]').count() === 1);
  await page.click('#sections [data-exp="instrumentWave"]'); await wait(420);
  const deep = await page.evaluate(() => {
    const fr = document.querySelector('#expFrame') || document.querySelector('iframe');
    return { full: document.body.classList.contains('full-exp'), src: fr && (fr.src || fr.getAttribute('src')),
      chips: [...document.querySelectorAll('.chip')].map(x => x.textContent) };
  });
  ok('5.5 点这一课的实验卡直接全屏进实验，?exp= 落到 instrumentWave，同节 5 课切换键都在',
    deep.full && /声学实验台\.html\?exp=instrumentWave/.test(decodeURIComponent(deep.src || '')) && deep.chips.length === 5,
    JSON.stringify(deep));
  await page.goto(url(AC) + '?exp=instrumentWave'); await wait(300);
  const single = await page.evaluate(() => ({
    tabs: [...document.querySelectorAll('#expTabs [data-exp]')].map(x => x.dataset.exp),
    quests: document.querySelectorAll('#quests .quest').length,
    examples: document.querySelectorAll('#buildExamples [data-sample]').length,
    verify: document.querySelectorAll('[data-verify]').length
  }));
  ok('5.6 单课模式只留这一课：1 关、1 套示例、1 个讲解页验证按钮',
    single.tabs.length === 1 && single.tabs[0] === 'instrumentWave'
    && single.quests === 1 && single.examples === 1 && single.verify === 1);

  /* ============ 6. 反例与其它实验不受影响 ============ */
  await page.goto(url(AC) + '?exp=nonsense'); await wait(240);
  ok('6.1 无效参数不假装单课：11 个入口（10 实验 + 自由搭建）',
    await page.evaluate(() => document.querySelectorAll('#expTabs [data-exp]').length === 11));
  await page.goto(url(AC) + '?exp=instrumentWave'); await wait(240);
  const stop = await page.evaluate(() => {
    document.querySelector('#cInstPlay').click();
    const w = document.querySelector('[data-inst-wave]');
    return { playing: state.instPlaying, stateAnim: w?.style.animationPlayState,
      text: document.querySelector('#board').textContent, F: waveFrame() };
  });
  ok('6.2 点「停止发声」：波形是平线、动画暂停、画面写清已停止，不继续假装发声',
    !stop.playing && stop.F.samples.every(x => x === 0) && stop.stateAnim === 'paused'
    && stop.text.includes('已停止发声'));
  const illegal = await page.evaluate(() => {
    state.instrument = 'drum'; state.instFreq = 99999; recalc();
    const F = waveFrame();
    return { name: F.name, f: F.frequency, err: 0 };
  });
  ok('6.3 非法乐器与超范围频率在页面里也不崩，回退到音叉与上限',
    illegal.name === '音叉' && illegal.f === 1760);
  await page.evaluate(() => { loadPreset('pitch20'); }); await wait(150);
  ok('6.4 换到别的实验，条件链、乐器控件与波形画布一起收起',
    await page.evaluate(() => state.exp === 'pitch'
      && document.querySelectorAll('#lessonChain [data-chain]').length === 0
      && !document.querySelector('#cInst') && !document.querySelector('[data-inst-wave]')));
  await page.goto(url(AC) + '?exp=instrumentWave'); await wait(220);
  const reset = await page.evaluate(() => {
    document.querySelector('#lessonChain [data-chain="3"]').click();
    document.querySelector('#btnReset').click();
    return { step: state.chainStep, chain: state.chainNote, inst: state.instrument,
      f: state.instFreq, amp: state.instAmp, play: state.instPlaying };
  });
  ok('6.5 重置把条件链、乐器、频率、振幅、发声状态一起清回实验开始前',
    reset.step === -1 && reset.chain === '' && reset.inst === 'fork'
    && reset.f === 440 && reset.amp === 0.7 && reset.play === true);
  ok('6.6 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));

  console.log('\n== 《探究乐器声音的波形图》专项：' + pass + ' PASS / ' + fail + ' FAIL ==');
  await browser.close(); server.close();
  if (fail) process.exit(1);
})();
