/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 《声音的产生》《声音的传播》做中学闭环 + 「回初中物理实验室」真点击专项（判据侧）
 * ken哥 截图三件事：① 回实验室按钮点了没反应；② 两课参考《探究声音的产生与传播》
 * 的「调节 → 观察 → 记录 → 路线」；③ 右栏只有一张空表提示，没有先猜/记录/写结论。
 * 外部作品只借「一步只改一个条件 + 分步路线 + 记录」，不借 3D Canvas 单文件和
 * 直接印结论。本课按 MVC 接 InquiryCore：container.steps 是根因，LESSON_CHAIN 接线是主体。
 */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const TOC = '初中物理实验室.html';
const AC = '声学实验台.html';
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 340) : '')); }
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
  const browser = await chromium.launch();
  const errs = [];
  const watch = p => {
    p.on('pageerror', e => errs.push('pageerror:' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text().slice(0, 160)); });
  };

  /* ============ 1. 两个单课首屏：三步栏真的有内容，且不印答案 ============ */
  for (const [exp, qid, guess, n] of [
    ['generate', 'q4', '发声的音叉靠近乒乓球，球被弹开说明什么？', 3],
    ['medium', 'q3', '把玻璃罩里的空气抽走，铃声会怎样？', 4]
  ]) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    watch(p);
    await p.goto(base + AC + '?exp=' + exp);
    await p.waitForTimeout(350);
    const s = await p.evaluate(() => ({
      stepTabs: [...document.querySelectorAll('#inquirySteps [data-step-tab]')].map(b => b.textContent.replace(/\s+/g, ' ').trim()),
      stepCards: document.querySelectorAll('#inquirySteps [data-step]').length,
      guessText: (document.querySelector('#inquirySteps .step-guess') || {}).textContent || '',
      chainBtns: [...document.querySelectorAll('#lessonChain [data-chain]')].map(b => b.textContent.trim()),
      progress: (document.querySelector('[data-chain-progress]') || {}).textContent || '',
      status: (document.querySelector('#status') || {}).textContent || '',
      emptyNote: (document.querySelector('#dataPanel') || {}).textContent || '',
      conclusion: (document.querySelector('#stepConclusion') || {}).placeholder || '',
      boardText: (document.querySelector('#board') || {}).textContent || '',
      ctrlText: (document.querySelector('#controls') || {}).textContent || '',
      hammer: document.querySelectorAll('#board [data-rubber-hammer]').length,
      pump: document.querySelectorAll('#board [data-air-pump]').length
    }));
    ok('1.' + exp + ' 右侧三步栏不再是空 div：三张卡 + 三个标签',
      s.stepCards === 3 && s.stepTabs.length === 3 && s.stepTabs[0].includes('先猜') && s.stepTabs[2].includes('写结论'),
      JSON.stringify(s.stepTabs));
    ok('1.' + exp + ' 三步栏显示的是本课自己的猜想题，不是别的实验的 q1',
      s.guessText.includes(guess), s.guessText.slice(0, 120));
    ok('1.' + exp + ' 条件链按钮数 = ' + n + '，首屏进度 0/' + n,
      s.chainBtns.length === n && s.progress.includes('0/' + n), JSON.stringify(s.chainBtns) + ' | ' + s.progress.slice(0, 100));
    ok('1.' + exp + ' 首屏状态栏不印结论，只提示先按第 ① 步',
      s.status.includes('还没调条件') && !/发声体在振动|真空不能传声/.test(s.status), s.status);
    ok('1.' + exp + ' 空表提示改成「先调条件再记」，结论占位符不递答案',
      /条件链的第 ① 步/.test(s.emptyNote) && !s.conclusion.includes('频率越低'),
      s.emptyNote.slice(-120) + ' | ' + s.conclusion);
    ok('1.' + exp + ' 首屏画面与控件小字都不先印结论（放大复核后回补）',
      !/转换法|发声体在振动|真空不能传声|力度越大|声音变小/.test(s.boardText + s.ctrlText)
      && s.ctrlText.includes('控制变量法'),
      (s.boardText + ' | ' + s.ctrlText).slice(0, 240));
    if (exp === 'generate') {
      ok('1.generate 画面里有教材那把橡胶锤（器材化画法，不是只有一个球）',
        s.hammer === 1, JSON.stringify({ hammer: s.hammer }));
    } else {
      ok('1.medium 画面里有抽气机与接在罩底接口上的软管',
        s.pump === 1, JSON.stringify({ pump: s.pump }));
    }

    /* ============ 2. 条件链每一步只改一个条件，读数与画面跟着变 ============ */
    const frames = [];
    for (let i = 0; i < n; i++) {
      await p.click('#lessonChain [data-chain="' + i + '"]');
      await p.waitForTimeout(90);
      frames.push(await p.evaluate(() => ({
        readout: (document.querySelector('#readout') || {}).textContent.replace(/\s+/g, ' ').trim(),
        status: (document.querySelector('#status') || {}).textContent || '',
        progress: (document.querySelector('[data-chain-progress]') || {}).textContent || '',
        onBtn: (document.querySelector('#lessonChain [data-chain].on') || {}).textContent || '',
        onIdx: (document.querySelector('#lessonChain [data-chain].on') || {}).dataset ? document.querySelector('#lessonChain [data-chain].on').dataset.chain : '',
        board: (document.querySelector('#board') || {}).innerHTML.length,
        boardText: (document.querySelector('#board') || {}).textContent.replace(/\s+/g, ' ').trim().slice(0, 180),
        waves: document.querySelectorAll('#board .sound-waves path').length,
        pumpP: (document.querySelector('[data-air-pump]') || {}).dataset ? document.querySelector('[data-air-pump]').dataset.pumpP : null,
        needle: (() => { const g = document.querySelector('[data-air-pump] line'); return g ? g.getAttribute('x2') + ',' + g.getAttribute('y2') : null; })(),
        keep: (document.querySelector('[data-chain-progress]') || {}).textContent || ''
      })));
    }
    ok('2.' + exp + ' 每一步高亮跟着点走（进度 1/' + n + ' → ' + n + '/' + n + '）',
      frames.every((f, i) => f.onIdx === String(i) && f.progress.includes((i + 1) + '/' + n)),
      JSON.stringify(frames.map(f => f.onIdx + ':' + f.progress.slice(0, 30))));
    ok('2.' + exp + ' 每一步的「保持什么不变 / 只改什么」写在进度条里（控制变量法）',
      frames.every(f => f.keep.includes('保持') && f.keep.includes('只改')),
      frames[1].keep.slice(0, 160));
    ok('2.' + exp + ' 读数区随步骤变化（不是只换一行说明文字）',
      new Set(frames.map(f => f.readout)).size >= 3, JSON.stringify(frames.map(f => f.readout.slice(0, 60))));
    ok('2.' + exp + ' 画面随步骤变化（SVG 内容真的重画）',
      new Set(frames.map(f => f.boardText)).size >= 3, JSON.stringify(frames.map(f => f.boardText.slice(0, 70))));
    if (exp === 'medium') {
      ok('2.medium 抽气那一步气压降到 10%、放回空气回到 100%（前后对照）',
        frames[1].readout.includes('10%') && frames[2].readout.includes('100%'),
        JSON.stringify(frames.map(f => f.readout.slice(0, 40))));
      ok('2.medium 最后一步只停声源、罩内空气不变，把两件事分开',
        frames[3].status.includes('把「声源停了」和「介质少了」分开'), frames[3].status);
      ok('2.medium 抽气机表盘跟着同一份气压转（不是画个不动的假表）',
        frames[1].pumpP === '0.1' && frames[2].pumpP === '1' && frames[1].needle !== frames[2].needle,
        JSON.stringify(frames.map(f => f.pumpP + ':' + f.needle)));
      ok('2.medium 抽气后波纹变少但没消失、停声源才归零（教材：变小≠真空）',
        frames[0].waves > frames[1].waves && frames[1].waves >= 2
        && frames[2].waves === frames[0].waves && frames[3].waves === 0,
        JSON.stringify(frames.map(f => f.waves)));
    } else {
      ok('2.generate 轻敲 0.30 → 重敲 0.80 → 按住后力度归零，声源状态跟着变',
        frames[0].readout.includes('0.30') && frames[1].readout.includes('0.80')
        && frames[2].status.includes('振动停止'),
        JSON.stringify(frames.map(f => f.readout.slice(0, 45))));
      ok('2.generate 按住音叉时控件写清「设定还在、实际振幅 0」，不跟读数区打架',
        await p.evaluate(() => ((document.querySelector('#controls label') || {}).textContent || '').includes('实际振幅 0')),
        await p.evaluate(() => (document.querySelector('#controls label') || {}).textContent || ''));
    }

    /* ============ 3. 先调条件再记录的闸门 ============ */
    await p.click('#btnReset');
    await p.waitForTimeout(100);
    const gateBefore = await p.evaluate(() => state.records.length);
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');
    await p.waitForTimeout(100);
    const gateAfter = await p.evaluate(() => ({ n: state.records.length, toast: (document.querySelector('#toast') || {}).textContent || '' }));
    ok('3.' + exp + ' 一步没按就点「记录这组读数」会被拦下，并说清该先做什么',
      gateBefore === 0 && gateAfter.n === 0 && gateAfter.toast.includes('先按上面的第 ① 步'), JSON.stringify(gateAfter));
    ok('3.' + exp + ' 重置把条件链清回「还没调条件」',
      await p.evaluate(() => state.chainStep === -1 && state.chainNote === '' && state.sourceOn === true));

    /* ============ 4. 先猜 → 记录 → 写结论 三步闭环 ============ */
    await p.evaluate(() => { state.records = []; state.conclusion = ''; state.guesses = {}; state.done = {}; recalc(); });
    await p.click('#stepTab1'); await p.waitForTimeout(100);
    await p.click('#inquirySteps input[name="step-g-' + qid + '"][value="0"]');
    await p.waitForTimeout(140);
    const afterGuess = await p.evaluate(() => ({
      active: document.querySelector('#inquirySteps').getAttribute('data-active-step'),
      badge: (document.querySelector('[data-step-state="1"]') || {}).textContent,
      picked: state.guesses['' + document.querySelector('#inquirySteps input[name^="step-g-"]').name.slice(7)]
    }));
    ok('4.' + exp + ' 选完猜想第 ① 步标「已选」并自动切到第 ② 步',
      afterGuess.badge === '已选' && afterGuess.active === '2', JSON.stringify(afterGuess));
    for (let i = 0; i < 3; i++) {
      await p.click('#lessonChain [data-chain="' + (i % n) + '"]');
      await p.waitForTimeout(60);
      await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');
      await p.waitForTimeout(80);
    }
    const rec = await p.evaluate(() => ({
      n: state.records.length,
      steps: state.records.map(r => r.step),
      table: (document.querySelector('#dataPanel') || {}).textContent || '',
      active: document.querySelector('#inquirySteps').getAttribute('data-active-step'),
      badge2: (document.querySelector('[data-step-state="2"]') || {}).textContent
    }));
    ok('4.' + exp + ' 记满 3 组后记录表每一行都对得上条件链那一步',
      rec.n === 3 && rec.table.includes('步骤') && rec.steps.every(x => x && x !== '（还没调条件）'),
      JSON.stringify(rec.steps) + ' | ' + rec.table.slice(0, 180));
    ok('4.' + exp + ' 三组后第 ② 步标「已记」并自动切到第 ③ 步',
      rec.badge2 === '已记' && rec.active === '3', JSON.stringify(rec));
    const curve = await p.evaluate(() => {
      const poly = document.querySelector('#curveLine');
      const svg = document.querySelector('#curveSvg');
      return {
        points: poly ? poly.getAttribute('points') : null,
        labels: svg ? [...svg.querySelectorAll('text')].map(t => t.textContent.trim()) : [],
        xy: (typeof CHART_XY !== 'undefined') ? CHART_XY[state.exp] : null,
        xLabel: EXPS[state.exp].xLabel, yLabel: EXPS[state.exp].yLabel
      };
    });
    ok('4.' + exp + ' 关系图真的按本实验的两列画出折线，不是只剩一个贴原点的点',
      !!curve.points && curve.points.trim().split(' ').length === 3
      && new Set(curve.points.trim().split(' ')).size >= 2,
      JSON.stringify(curve.points));
    ok('4.' + exp + ' 图表横纵轴标签与本课记录表一致（放大复核后回补）',
      !!curve.xy && curve.labels.includes(curve.xLabel) && curve.labels.includes(curve.yLabel),
      JSON.stringify({ xy: curve.xy, labels: curve.labels.slice(0, 8), want: [curve.xLabel, curve.yLabel] }));
    await p.fill('#stepConclusion', '只改一个条件时，读数跟着这个条件变；声音的变化能用记下的几组数据解释。');
    await p.waitForTimeout(120);
    const done3 = await p.evaluate(() => ({
      badge: (document.querySelector('[data-step-state="3"]') || {}).textContent,
      conclusion: state.conclusion
    }));
    ok('4.' + exp + ' 自己写结论后第 ③ 步标「已写」，结论存在 state 里',
      done3.badge === '已写' && done3.conclusion.includes('只改一个条件'), JSON.stringify(done3));
    await p.click('#stepTab3'); await p.waitForTimeout(120); await p.click('#labReport');
    await p.waitForTimeout(150);
    const report = await p.evaluate(() => ({
      text: (document.querySelector('#reportText') || {}).value || '',
      conclusion: (document.querySelector('#conclusionText') || {}).value || ''
    }));
    ok('4.' + exp + ' 报告含「我猜」与记下的数据，且没有直接印标准答案',
      report.text.includes('我猜')
      && !/真空不能传声|发声体在振动|验证声音由振动产生|声音传播需要介质/.test(report.text),
      report.text.slice(0, 260));
    ok('4.' + exp + ' 报告数据行改成「一行一组」，300px 右栏不逐字折行',
      /1\. .+：/.test(report.text) && !report.text.includes('次数    ')
      && report.text.includes(exp === 'medium' ? '气压 100%' : '力度 0.3'),
      report.text.slice(0, 300));
    const wide = await p.evaluate(() => ({
      scroll: !!document.querySelector('[data-rec-scroll]'),
      heads: [...document.querySelectorAll('#dataPanel th')].map(t => t.textContent.trim())
    }));
    if (exp === 'medium') {
      ok('4.medium 多一列后表格显式标宽表、可横向滑动看全，不挤成竖排字',
        wide.scroll && wide.heads.includes('步骤') && wide.heads.includes('能否听到'), JSON.stringify(wide));
    } else {
      ok('4.generate 三列表格不走宽表，别的课件形态不变',
        !wide.scroll && wide.heads.includes('步骤'), JSON.stringify(wide));
    }
    await p.close();
  }

  /* ============ 5. 完整实验台（不带 ?exp=）旧行为不被破坏 ============ */
  {
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    watch(p);
    await p.goto(base + AC);
    await p.waitForTimeout(350);
    const full = await p.evaluate(() => ({
      tabs: document.querySelectorAll('#expTabs [data-exp]').length,
      quests: document.querySelectorAll('#quests .quest').length,
      chainBtns: document.querySelectorAll('#lessonChain [data-chain]').length,
      defaultExp: state.exp
    }));
    ok('5.1 不带参数打开仍是完整声学实验台：10 实验 + 自由搭建、9 关都在',
      full.tabs === 11 && full.quests === 10 && full.defaultExp === 'build', JSON.stringify(full));
    await p.evaluate(() => { switchView('lab'); loadPreset('pitch20'); });
    await p.waitForTimeout(120);
    ok('5.2 别的实验（音调）没有条件链，也不受「先调条件」闸门影响',
      await p.evaluate(() => document.querySelectorAll('#lessonChain [data-chain]').length === 0
        && (typeof soundRecordGate === 'function') && soundRecordGate() === null));
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(80);
    await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(80);
    ok('5.3 旧路径「点记录这组读数」照旧能记（旧断言等价迁移）',
      await p.evaluate(() => state.records.length === 2));
    await p.evaluate(() => { loadPreset('medium10'); });
    await p.waitForTimeout(100);
    ok('5.4 预设 medium10 与条件链第 ② 步共用 10% 这一份数值，不会另造一套',
      await p.evaluate(() => state.pressure === 0.1 && state.chainStep === 1
        && document.querySelectorAll('#lessonChain [data-chain]').length === 4));
    await p.evaluate(() => { loadPreset('generate'); });
    await p.waitForTimeout(100);
    ok('5.5 换实验时条件链不串场，重置到该课对应的那一步',
      await p.evaluate(() => state.exp === 'generate' && state.chainStep === 1 && state.chainNote === ''));
    await p.close();
  }

  /* ============ 6. 预览面板里真点「← 回初中物理实验室」 ============ */
  {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    watch(p);
    await p.goto(base + TOC);
    await p.setContent('<iframe id="outer" sandbox="allow-scripts" style="width:1280px;height:800px;border:0" src="'
      + base + TOC + '#exp=generate"></iframe>');
    await p.waitForTimeout(1200);
    const snap = () => p.frameLocator('#outer').locator('body').evaluate(() => ({
      hash: location.hash,
      full: document.body.classList.contains('full-exp'),
      frames: document.querySelectorAll('iframe').length,
      secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length,
      fullBack: (() => { const b = document.querySelector('#fullBack'); return b ? !b.hidden : null; })()
    }));
    const before = await snap();
    ok('6.1 进实验是全屏：目录页只剩课件 iframe，左栏章目录和节都不显示',
      before.full && before.frames === 1 && before.secs === 0 && before.fullBack === true, JSON.stringify(before));
    let clicked = 'ok';
    try {
      await p.frameLocator('#outer').frameLocator('#expFrame').locator('#tocHomeLink').click({ timeout: 5000 });
    } catch (e) { clicked = 'FAIL ' + e.message.slice(0, 160); }
    await p.waitForTimeout(1400);
    const after = await snap();
    const expFrames = p.frames().filter(f => /声学实验台/.test(f.url())).length;
    ok('6.2 课件里那颗「← 回初中物理实验室」在 sandbox 里真的点得动',
      clicked === 'ok', clicked);
    /* 第七十节等价迁移：旧断言要求「#exp= 被清掉」，那是靠 setHash('#') 写网址做到的；
     * 现在写网址整体撤掉，改成查「网址一个字没变、但目录形态照样回来」，
     * 判的仍是「回目录成功」，只是不再靠改地址来达成。 */
    ok('6.3 点完真的回目录：全屏收起、课件 iframe 消失、节列表回来、网址一个字没变（不再清 #exp=）',
      !after.full && after.frames === 0 && after.secs > 0 && after.hash === before.hash
      && after.fullBack === false && expFrames === 0,
      JSON.stringify({ before, after, expFrames }));
    ok('6.4 回目录不会再被重新全屏拽回课件（900ms 兜底真换文件已撤，外层没得可触发）',
      await p.waitForTimeout(300).then(() => snap()).then(s => !s.full && s.frames === 0));
    await p.close();
  }

  ok('7.1 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));
  console.log('\n== 声音两课做中学 + 回实验室专项：' + pass + ' PASS / ' + fail + ' FAIL ==');
  await browser.close();
  server.close();
  if (fail) process.exit(1);
})();
