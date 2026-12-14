/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 《声的利用·发声扬声器旁的蜡烛》专项（判据侧）
 * 教材：人教版八上 2.3「声的利用」演示——在发声的扬声器前放一支点燃的蜡烛，
 * 调大音量观察火焰摇动（转换法）；教案要求音量足够大、距离适当。
 * 判据按产品规范／技术规范：MVC 分层、组件化、复用化、配置化、零伪造视觉、
 * 先猜 → 记录 → 图 → 自己写结论 → 闯关、首屏不印答案、深链与单课模式。
 */
const { chromium } = require('playwright');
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

  /* ============ 0. 静态回读：分层、配置化、只加一行注册 ============ */
  const eng = fs.readFileSync(path.join(__PROJECT_DIR__, 'acoustics-engine.js'), 'utf8');
  const ac = fs.readFileSync(path.join(__PROJECT_DIR__, AC), 'utf8');
  const toc = fs.readFileSync(path.join(__PROJECT_DIR__, TOC), 'utf8');
  ok('0.1 内核有 SOUND_ENERGY_RULE 与 soundEnergyFrame 且导出，物理不在页面里另算',
    /const SOUND_ENERGY_RULE=/.test(eng) && /function soundEnergyFrame\(/.test(eng)
    && /SOUND_ENERGY_RULE,soundEnergyFrame/.test(eng));
  ok('0.2 内核诚实标注摆幅是课堂示意、不是测量值，且没有熄灭阈值',
    /不是烛焰流体力学的测量值/.test(eng) && !/extinguished/.test(eng));
  ok('0.3 宿主配置层齐：EXPS／EXP_ORDER／LESSON_CHAIN／CTRL／EXP_KINDS／CHART_XY／GUESSES／QUESTS',
    /soundEnergy:\{name:'扬声器旁的烛焰'/.test(ac) && /'soundEnergy','build'/.test(ac)
    && /  soundEnergy:\[/.test(ac) && /  soundEnergy:\(\)=>/.test(ac)
    && /  soundEnergy:\{name:'声的利用/.test(ac) && /soundEnergy:\['I','swing'\]/.test(ac)
    && /q8:\{q:/.test(ac) && /id:'q8'/.test(ac));
  ok('0.4 单课／验证／示例／器材／预设／重置／报告钩子都按同一份配置接上',
    /soundEnergy:'q8'/.test(ac) && /soundEnergy:'v8'/.test(ac) && /soundEnergy:'speakerCandle'/.test(ac)
    && /soundEnergy:\['扬声器','蜡烛','火柴'\]/.test(ac) && /energySmall:\{exp:'soundEnergy'/.test(ac)
    && /v8:\{preset:'energySmall'/.test(ac) && /state\.volume=0\.3;state\.candleDist=1;state\.playing=false/.test(ac)
    && /kind==='soundEnergy'\)/.test(ac));
  ok('0.5 元件按「一行注册」加两件，画法与图标都在，求解器认扬声器为声源',
    /registerElement\('speaker'/.test(ac) && /registerElement\('candle'/.test(ac)
    && /'fork','ruler','bell','speaker'/.test(ac));
  ok('0.6 目录按教材把这一课归到 2.3「声的利用」，2.1 待补清单不再挂它',
    /\{no:'2\.3',n:'声的利用',e:\['echo','soundEnergy'\],gap:\[\]\}/.test(toc)
    && /\{no:'2\.1',n:'声音的产生与传播',e:\['generate','medium'\],gap:\[\]\}/.test(toc)
    && /soundEnergy:\{n:'扬声器旁的烛焰',f:'ac'/.test(toc));
  /* 等价迁移：声学原本 2 个外链脚本已同位内联，尺子从「数量不变」收紧到「零外链 + 两块都在」。 */
  ok('0.7 单文件交付零外链：声学两块运行时脚本同位内联、目录仍零外链',
    AC && !/<script src=/.test(ac) && /<script data-inline="acoustics-engine\.js">/.test(ac)
    && /<script data-inline="inquiry-core\.js">/.test(ac) && !/<script src=/.test(toc));

  /* ============ 1. 内核一帧：物理量同源 ============ */
  await page.goto(url(AC) + '?exp=soundEnergy'); await wait(380);
  const k = await page.evaluate(() => {
    const R = AcousticsEngine.SOUND_ENERGY_RULE;
    const F = q => AcousticsEngine.soundEnergyFrame(q);
    return {
      R, off: F({ volume: 0.3, distance: 1, playing: false }),
      small: F({ volume: 0.3, distance: 1, playing: true }),
      loud: F({ volume: 0.9, distance: 1, playing: true }),
      far: F({ volume: 0.9, distance: 2.5, playing: true }),
      frameFn: typeof energyFrame
    };
  });
  ok('1.1 宿主只留一个「算一帧」入口，物理由内核给', k.frameFn === 'function');
  ok('1.2 声源停：I=0、摆幅=0、波纹=0、锥盆不振动',
    k.off.I === 0 && k.off.swing === 0 && k.off.waves === 0 && k.off.period === 0);
  ok('1.3 音量 0.30→0.90 声强按 A² 变 9 倍、摆幅单调变大',
    Math.abs(k.loud.I / k.small.I - 9) < 1e-6 && k.small.swing < k.loud.swing);
  ok('1.4 距离 1→2.5 m 按 1/r² 衰减，摆幅跟着变小但不归零',
    Math.abs(k.loud.I / k.far.I - 6.25) < 1e-6 && k.far.swing > 0 && k.far.swing < k.loud.swing);
  ok('1.5 能量越大晃得越快、波纹越多，且摆幅没在中途撞上限',
    k.small.period > k.loud.period && k.small.waves < k.loud.waves && k.loud.swing < k.R.swingMax);

  /* ============ 2. 首屏：教材装置 + 不印答案 ============ */
  const first = await page.evaluate(() => ({
    exp: state.exp,
    board: document.querySelector('#board').innerHTML,
    text: document.querySelector('#board').textContent,
    status: document.querySelector('#status').textContent,
    ctrl: document.querySelector('#controls').textContent,
    quest: document.querySelector('#quests').textContent,
    steps: [...document.querySelectorAll('#inquirySteps [data-step-tab]')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
    chain: [...document.querySelectorAll('#lessonChain [data-chain]')].map(x => x.textContent),
    chainBox: (document.querySelector('#lessonChain') || {}).textContent || '',
    tabs: document.querySelectorAll('#expTabs [data-exp]').length,
    quests: document.querySelectorAll('#quests .quest').length,
    readout: document.querySelector('#readout').textContent
  }));
  ok('2.1 深链直接落到这一课、单课模式只留 1 实验 + 1 关',
    first.exp === 'soundEnergy' && first.tabs === 1 && first.quests === 1);
  ok('2.2 器材是教材那套：扬声器（带锥盆）在左、点燃的蜡烛（带火焰）在右',
    first.board.includes('data-speaker-cone') && first.board.includes('data-candle-flame')
    && first.board.includes('扬声器') && first.board.includes('烛焰'));
  ok('2.3 声源没开时不画声波、火焰不带动画类、锥盆 paused',
    !first.board.includes('data-energy-wave') && !/class="candle-flame"/.test(first.board)
    && /animation-play-state:paused/.test(first.board));
  ok('2.3b 静止对照态不画摆幅尺（不留一根假的橙色竖针）',
    !first.board.includes('data-swing-bar') && !first.board.includes('摆幅示意'));
  ok('2.4 首屏状态栏／画布／控件／猜想都不先印「声波传递能量／转换法说明」这类结论',
    !/声波传递能量|声能传递能量|说明声|能量传递/.test(first.status + first.text + first.ctrl + first.quest));
  ok('2.5 控件只有音量、距离、播放开关三样，且小字说清「一次只改一个条件」',
    first.ctrl.includes('扬声器音量') && first.ctrl.includes('到烛焰距离')
    && first.ctrl.includes('暂停音乐') === false && first.ctrl.includes('播放音乐')
    && first.ctrl.includes('一次只改一个条件'));
  ok('2.5b 控件小字按教材补上两条操作注意：距离要适当、音量要足够大，且不借机印结论',
    first.ctrl.includes('距离要适当') && first.ctrl.includes('音量要足够大')
    && !/声波传递能量|说明声能/.test(first.ctrl));
  ok('2.6 读数区写的是物理量与诚实标注，不把示意量当测量值',
    first.readout.includes('相对声强') && first.readout.includes('烛焰摆幅（示意）')
    && first.text.includes('不是测量值'));
  ok('2.7 条件链四步、标题写明「每步只改一个条件」（保持/只改在点第 ① 步后由 3.6 验）',
    first.chain.length === 4 && first.chainBox.includes('每步只改一个条件')
    && first.chainBox.includes('控制变量法'));
  ok('2.8 三步栏与猜想题是这一课的（① 先猜 / ② 记录 / ③ 写结论）',
    first.steps.length === 3 && first.steps.join('').includes('先猜')
    && first.quest.includes('把扬声器音量调大'));
  ok('2.9 没按任何一步就想记录会被拦下，并说清该先做什么', await (async () => {
    await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await wait(100);
    return page.evaluate(() => state.records.length === 0
      && (document.querySelector('#toast') || {}).textContent.includes('先按上面的第 ① 步'));
  })());

  /* 真人路径：先猜 → 再按条件链做 → 再记录 → 最后写结论（POE） */
  await page.click('#stepTab1'); await wait(100);
  await page.click('#inquirySteps input[name="step-g-q8"][value="0"]'); await wait(150);
  ok('2.10 选完猜想第 ① 步标「已选」并自动切到第 ② 步',
    await page.evaluate(() => (document.querySelector('[data-step-state="1"]') || {}).textContent === '已选'
      && document.querySelector('#inquirySteps').getAttribute('data-active-step') === '2'));

  /* ============ 3. 条件链逐格：一帧驱动画面／读数／记录 ============ */
  const rows = [];
  for (let i = 0; i < 4; i++) {
    await page.click('#lessonChain [data-chain="' + i + '"]'); await wait(90);
    const s = await page.evaluate(() => {
      const F = energyFrame(), b = document.querySelector('#board');
      return {
        step: state.chainStep, volume: state.volume, d: state.candleDist, playing: state.playing,
        F, swingBar: +(document.querySelector('[data-swing-bar]')?.getAttribute('data-swing') ?? 0),
        flame: +(document.querySelector('#board [data-candle-flame]')?.getAttribute('data-swing') || -1),
        sway: +(document.querySelector('#board [data-candle-flame]')?.getAttribute('data-sway') ?? 0),
        vibe: +(document.querySelector('#board [data-speaker-cone]')?.getAttribute('data-vibe') ?? 0),
        flameAnim: !!document.querySelector('#board .candle-flame'),
        cone: document.querySelector('#board [data-speaker-cone]')?.style.animationPlayState,
        waves: b.querySelectorAll('[data-energy-wave]').length,
        readout: document.querySelector('#readout').textContent,
        status: document.querySelector('#status').textContent,
        chainBox: document.querySelector('#lessonChain').textContent
      };
    });
    if (i === 0) ok('3.6 点第 ① 步后进度条写明「保持 … 不变，只改 …」，控制变量法看得见',
      s.chainBox.includes('保持') && s.chainBox.includes('只改'));
    await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await wait(70);
    s.records = await page.evaluate(() => state.records.length);
    s.last = await page.evaluate(() => state.records[state.records.length - 1]);
    rows.push(s);
  }
  ok('3.1 四步各自只改一个条件（关音乐 → 开音乐 → 调音量 → 拉距离）',
    rows[0].playing === false && rows[1].playing === true
    && rows[1].volume === rows[0].volume && rows[1].d === rows[0].d
    && rows[2].volume !== rows[1].volume && rows[2].d === rows[1].d
    && rows[3].volume === rows[2].volume && rows[3].d !== rows[2].d);
  ok('3.2 摆幅尺、火焰、波纹条数、锥盆状态全读同一帧，不各算一套',
    rows.every(r => r.swingBar === r.F.swing && r.flame === r.F.swing
      && r.waves === r.F.waves && r.cone === (r.F.playing ? 'running' : 'paused')
      && r.flameAnim === r.F.playing));
  ok('3.3 音量那一步声强与摆幅都变大，距离那一步都变小（I 与画面同向）',
    rows[2].F.I > rows[1].F.I && rows[2].F.swing > rows[1].F.swing
    && rows[3].F.I < rows[2].F.I && rows[3].F.swing < rows[2].F.swing);
  ok('3.4 四组记录的步骤／音量／距离／声强／摆幅与当前帧逐一对应',
    rows.every((r, i) => r.records === i + 1 && r.last
      && Math.abs(r.last.I - r.F.I) < 1e-9 && r.last.swing === r.F.swing
      && r.last.volume === +r.volume.toFixed(2) && r.last.d === +r.d.toFixed(1)
      && r.last.step && r.last.step !== '（还没调条件）'));
  ok('3.5 每步状态栏说的是这一步的条件说明，不是通用结论',
    rows.every(r => r.status.length > 6) && rows[0].status.includes('对照组')
    && rows[2].status.includes('控制变量法'));
  ok('3.7 火焰摆角与锥盆振幅都由同一帧驱动，不是固定装饰动画',
    rows[0].sway === 0 && rows[0].vibe === 0
    && rows[1].sway < rows[2].sway && rows[1].vibe < rows[2].vibe
    && rows[3].sway < rows[2].sway,
    JSON.stringify(rows.map(r => [r.sway, r.vibe])));
  const geo = await page.evaluate(() => {
    const svg = document.querySelector('#board');
    const rects = [...svg.querySelectorAll('rect')];
    const box = rects.find(r => r.getAttribute('width') === '116' && r.getAttribute('height') === '140');
    const body = rects.find(r => r.getAttribute('width') === '26' && r.getAttribute('height') === '62');
    const desk = [...svg.querySelectorAll('line')].find(l => l.getAttribute('y1') === '430' && l.getAttribute('y2') === '430');
    const waves = [...svg.querySelectorAll('[data-energy-wave]')].map(x => +/M([\d.]+)/.exec(x.getAttribute('d'))[1]);
    const cx = +(body.getAttribute('x')) + 13;
    return {
      boxBottom: +box.getAttribute('y') + 140, bodyBottom: +body.getAttribute('y') + 62,
      deskY: +desk.getAttribute('y1'), lastWave: waves[waves.length - 1], candleX: cx
    };
  });
  ok('3.8 扬声器箱底与蜡烛底都贴桌面（y=430），声波最后一条画到烛焰跟前',
    geo.boxBottom === geo.deskY && geo.bodyBottom === geo.deskY
    && Math.abs(geo.lastWave - geo.candleX) < 20, JSON.stringify(geo));

  /* ============ 4. 做中学闭环：记录表 / 图 / 报告 / 闯关 ============ */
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
  ok('4.1 记录表 5 列按本实验配置渲染，300px 右栏给横向滚动',
    table.text.includes('相对声强 I') && table.text.includes('烛焰摆幅（示意）')
    && table.text.includes('距离 d/m') && table.scroll);
  ok('4.2 图表按 I → 摆幅两列画折线，轴标签与 EXPS 同源',
    table.xy && table.xy.join() === 'I,swing' && table.labels.includes('到达烛焰的相对声强 I')
    && table.labels.includes('烛焰摆幅（示意）') && table.points.trim().split(' ').length === 4);
  ok('4.3 记满四组后第 ② 步标「已记」并自动切到第 ③ 步',
    table.badge2 === '已记' && table.stepsActive === '3', JSON.stringify({ b: table.badge2, a: table.stepsActive }));
  await page.fill('#stepConclusion', '只改音量或距离，烛焰摆幅就跟着到达的声能变；声音能把能量送过去。');
  await wait(130);
  const done = await page.evaluate(() => ({
    badge: (document.querySelector('[data-step-state="3"]') || {}).textContent,
    conclusion: state.conclusion, q8: !!state.done.q8,
    questText: document.querySelector('#quests').textContent
  }));
  ok('4.4 自己写结论后第 ③ 步标「已写」，q8 按「4 组 + 自己写结论」通关',
    done.badge === '已写' && done.q8 && done.questText.includes('已完成'));
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#labReport'); await wait(160);
  const report = await page.evaluate(() => (document.querySelector('#reportText') || {}).value || '');
  ok('4.5 报告含「我猜」和四组数据行，不印标准答案、不逐字折行',
    report.includes('我猜') && /1\. .+：/.test(report) && !report.includes('次数    ')
    && report.includes('音量 0.3，距离 1 m') && !/声波传递能量|声能传递能量/.test(report));
  ok('4.6 报告器材清单是这一课的（扬声器、蜡烛、火柴）',
    report.includes('扬声器') && report.includes('蜡烛'));
  await page.evaluate(() => { const b = document.querySelector('#reportClose'); if (b) b.click(); });
  await wait(80);

  /* ============ 5. 组件化／复用化：两页共用一份 paint ============ */
  await page.evaluate(() => { switchView('build'); });
  await wait(220);
  const build = await page.evaluate(() => ({
    sample: [...document.querySelectorAll('#buildExamples [data-sample]')].map(x => x.dataset.sample),
    comps: build.comps.map(c => c.type),
    flame: +(document.querySelector('#buildBoard [data-candle-flame]')?.getAttribute('data-swing') || -1),
    cone: !!document.querySelector('#buildBoard [data-speaker-cone]'),
    cells: document.querySelectorAll('#buildPalette .pcell').length,
    names: [...document.querySelectorAll('#buildPalette .pcell')].map(x => x.textContent.trim())
  }));
  ok('5.1 单课模式自由搭建只给本课的「扬声器 + 蜡烛」示例',
    build.sample.length === 1 && build.sample[0] === 'speakerCandle'
    && build.comps.join() === 'speaker,candle');
  ok('5.2 元件库 10 件、新增四件按中文名注册，两页共用同一份画法',
    build.cells === 10 && build.names.includes('扬声器') && build.names.includes('蜡烛')
    && build.flame >= 0 && build.cone);
  const swing1 = build.flame;
  await page.evaluate(() => { build.comps[0].amplitude = 0.2; recalc(); }); await wait(120);
  const swing2 = await page.evaluate(() => +(document.querySelector('#buildBoard [data-candle-flame]')?.getAttribute('data-swing') || -1));
  ok('5.3 自由搭建里改扬声器振幅，烛焰摆幅跟着内核帧变（元件物理特性真关联）',
    swing2 < swing1 && swing2 >= 0, swing1 + ' -> ' + swing2);

  /* ============ 6. 目录归位与深链 ============ */
  await page.goto(url(TOC)); await wait(360);
  const tocState = await page.evaluate(() => {
    const c = C.find(x => x.b === '8a' && x.name === '声现象');
    return {
      stats: document.querySelector('#stats').textContent,
      badge: document.querySelector('#entryBadge').textContent,
      s21: c.s.find(x => x.no === '2.1').gap, s23: c.s.find(x => x.no === '2.3').e,
      w: E.soundEnergy.w, g: E.soundEnergy.g
    };
  });
  ok('6.1 统计 125 个已做实验、待补演示 0 条，标识同步',
    tocState.stats.includes('125') && tocState.badge.includes('125')
    && /课本演示还没做\s*0\s*条/.test(tocState.stats.replace(/\s+/g, ' ')));
  ok('6.2 2.1 待补里不再有「发声扬声器旁的蜡烛」，2.3 有这一课',
    !tocState.s21.includes('发声扬声器旁的蜡烛') && tocState.s23.includes('soundEnergy'));
  ok('6.3 目录详情只给「先猜 + 分步观察」，器材按教材写',
    tocState.w.includes('先猜') && tocState.w.includes('四步') && !/声波传递能量|声能传递能量/.test(tocState.w)
    && tocState.g.includes('扬声器') && tocState.g.includes('蜡烛'));
  await page.click('#chapters .chapter[data-ch-no="第二章"]'); await wait(180);
  ok('6.3b 左栏点到第二章后，右栏 2.3 节里出现这一课的实验卡',
    await page.locator('#sections [data-exp="soundEnergy"]').count() === 1);
  await page.click('#sections [data-exp="soundEnergy"]'); await wait(460);
  const deep = await page.evaluate(() => ({
    full: document.body.classList.contains('full-exp'),
    src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '',
    frame: !!document.querySelector('#expFrame'),
    badge: document.querySelector('#detail') ? document.querySelector('#detail').textContent.slice(0, 120) : ''
  }));
  ok('6.4 点目录实验卡真进全屏课件，iframe 带 ?exp=soundEnergy',
    deep.full && deep.frame && deep.src.includes('exp=soundEnergy'));

  /* ============ 7. 反例与其它实验不受影响 ============ */
  await page.goto(url(AC) + '?exp=nonsense'); await wait(260);
  ok('7.1 无效参数不假装单课：11 个入口（10 实验 + 自由搭建）、10 关',
    await page.evaluate(() => document.querySelectorAll('#expTabs [data-exp]').length === 11
      && document.querySelectorAll('#quests .quest').length === 10));
  await page.goto(url(AC) + '?exp=soundEnergy'); await wait(260);
  await page.evaluate(() => { loadPreset('pitch20'); }); await wait(160);
  ok('7.2 换到别的实验，条件链与能量控件一起收起，旧实验行为不变',
    await page.evaluate(() => state.exp === 'pitch'
      && document.querySelectorAll('#lessonChain [data-chain]').length === 0
      && !document.querySelector('#cVol') && document.querySelector('#cL')));
  await page.goto(url(AC) + '?exp=soundEnergy'); await wait(260);
  await page.click('#lessonChain [data-chain="2"]'); await wait(90);
  await page.click('#btnReset'); await wait(120);
  const reset = await page.evaluate(() => ({ step: state.chainStep, chain: state.chainNote, v: state.volume, d: state.candleDist, play: state.playing }));
  ok('7.3 重置把条件链、音量、距离、播放状态一起清回实验开始前',
    reset.step === -1 && reset.chain === '' && reset.v === 0.3 && reset.d === 1 && reset.play === false);
  ok('7.4 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));

  console.log('\n== 声的利用·扬声器旁的烛焰专项：' + pass + ' PASS / ' + fail + ' FAIL ==');
  await browser.close();
  server.close();
  if (fail) process.exit(1);
})();
