/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 单课模式专项（判据侧）：课本目录点哪一课，课件里就只显示哪一课
 * ken哥 截图反馈：「不要列这么多了，直接进入当前的实验，只显示当前的实验，
 * 其它实验在对应入口进入的时候再显示」。
 * 这里不数源码字符串，全部真打开、真点页签、数屏幕上真的有几个实验入口。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');
const f = n => pathToFileURL(path.join(__PROJECT_DIR__, n)).href;
const tocUrl = f('初中物理实验室.html');
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 320) : '')); }
};

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await p.goto(tocUrl); await p.waitForTimeout(220);
  const map = await p.evaluate(() => Object.keys(E).map(k => ({
    k, file: FILES[E[k].f].f, deep: E[k].d || E[k].k, name: E[k].n, group: E[k].f
  })));
  ok('1.1 目录还是 125 个已做实验、分到四套课件', map.length === 125
    && ['mech', 'ac', 'op', 'cir'].every(g => map.filter(x => x.group === g).length > 0));
  /* 第一百二十五节等价迁移：课本实验页的键从课件那份 EXPS94 配置读，不另抄名单。 */
  await p.goto(f('串并联电路-实验台.html')); await p.waitForTimeout(180);
  const TB94_EXP_KEYS = await p.evaluate(() => Object.keys(window.__TB94__.exps()));

  const stateOf = async (url) => {
    await p.goto(url); await p.waitForTimeout(170);
    return p.evaluate(() => ({
      expKeys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp')),
      expText: (document.querySelector('#expTabs') || {}).innerText || '',
      topicBtns: document.querySelectorAll('#expTabs [data-topic]').length,
      quests: document.querySelectorAll('.quest').length,
      docCards: document.querySelectorAll('#docHost .card').length,
      examples: document.querySelectorAll('#buildExamples [data-preset], #buildExamples [data-sample]').length,
      singleBar: !!document.querySelector('.single-lesson-bar'),
      back: !!document.querySelector('.toc-back-bar'),
      tbCards: document.querySelectorAll('[data-tb94-exp]').length,
      tbKey: (document.querySelector('[data-tb94-exp].on') || {}).dataset?.tb94Exp || '',
      views: [...document.querySelectorAll('.view.on')].map(x => x.id)
    }));
  };

  /* 125 条深链逐条：屏幕上不许再出现「别的实验」的入口 */
  const bad = [];
  for (const x of map) {
    const r = await stateOf(f(x.file) + '?exp=' + encodeURIComponent(x.deep));
    const isCir = x.group === 'cir';
    /* 第一百三十六节：电路 c1–c10 跟其它课件一样直接落实验台，单课模式仍由 quests===1 体现；
     * 十二个课本实验键落在课本实验页（tbCards===1）。两条路都不放宽「只留当前这一课」。 */
    const good = TB94_EXP_KEYS.includes(x.deep)
      ? (r.tbCards === 1 && r.tbKey === x.deep && r.back && r.views.includes('view-textbook'))
      : isCir
        ? (r.quests === 1 && r.back && r.views.includes('view-lab'))
        : (r.expKeys.length === 1 && r.expKeys[0] === x.deep && r.topicBtns === 0
        && r.singleBar && r.back && r.views.includes('view-lab')
        && !/全部 \d+ 个实验/.test(r.expText));
    if (!good) bad.push(x.deep + '(' + x.file + ') ' + JSON.stringify(r));
  }
  ok('1.2 125 条深链逐条真打开：每套课件只留当前这一课，不再铺开别的实验',
    bad.length === 0, bad.slice(0, 4).join(' | '));

  /* 力学：逐个页签真点一次，四个页都不能偷偷把 32 个实验摆回来 */
  await p.goto(f('力学实验台.html') + '?exp=speed'); await p.waitForTimeout(220);
  const views = {};
  for (const [tab, key] of [['lab', 'lab'], ['doc', 'doc'], ['quest', 'quest'], ['build', 'build']]) {
    await I124(p,tab); await p.waitForTimeout(130);
    views[key] = await p.evaluate(() => ({
      on: [...document.querySelectorAll('.view.on')].map(x => x.id),
      expKeys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp')),
      docTitles: [...document.querySelectorAll('#docHost .card h2')].map(x => x.textContent.trim()),
      questTitles: [...document.querySelectorAll('.quest h4')].map(x => x.textContent.trim()),
      examples: [...document.querySelectorAll('#buildExamples [data-preset]')].map(x => x.textContent.trim()),
      guideVisible: (document.querySelector('#rigGuide') || {}).style
        ? getComputedStyle(document.querySelector('#rigGuide')).display !== 'none' : false,
      note: (document.querySelector('#buildExamples .single-note') || {}).textContent || ''
    }));
  }
  ok('2.1 实验台页：只 1 个实验按钮，且没有「全部 N 个实验」',
    views.lab.expKeys.length === 1 && views.lab.expKeys[0] === 'speed', JSON.stringify(views.lab));
  ok('2.2 讲解页：只留这一课的 1 张卡，卡片标题就是「测量物体运动的速度」',
    views.doc.docTitles.length === 1 && views.doc.docTitles[0].includes('测量物体运动的速度'),
    JSON.stringify(views.doc.docTitles));
  ok('2.3 闯关页：只留这一课的 1 关，不是旧版 35 关',
    views.quest.questTitles.length === 1 && views.quest.questTitles[0].includes('测量物体运动的速度'),
    JSON.stringify(views.quest.questTitles));
  ok('2.4 自由搭建页：没有别的实验预设、没有滑轮组引导串场、给一句怎么换课的说明',
    views.build.examples.length === 0 && !views.build.guideVisible
    && views.build.note.includes('初中物理实验室'), JSON.stringify(views.build));

  /* 滑轮组那一课是例外：它自己的三套教材装置属于这一课，不能被收掉 */
  await p.goto(f('力学实验台.html') + '?exp=pulley'); await p.waitForTimeout(220);
  await I124(p,'build'); await p.waitForTimeout(130);
  const pulleyBuild = await p.evaluate(() => ({
    examples: [...document.querySelectorAll('#buildExamples [data-preset]')].map(x => x.textContent.trim()),
    guideVisible: getComputedStyle(document.querySelector('#rigGuide')).display !== 'none',
    expKeys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp'))
  }));
  ok('2.5 反例：滑轮组这一课自己的 3 套教材装置与绕绳引导仍在，没被当成「别的实验」收掉',
    pulleyBuild.examples.length === 3 && pulleyBuild.guideVisible
    && pulleyBuild.expKeys.length === 1, JSON.stringify(pulleyBuild));

  /* 光学「光路与规律」页原本是整章综述，单课时也必须只讲这一课 */
  await p.goto(f('光学实验台.html') + '?exp=lens'); await p.waitForTimeout(220);
  await I124(p,'learn'); await p.waitForTimeout(130);
  const lensLearn = await p.evaluate(() => ({
    on: [...document.querySelectorAll('.view.on')].map(x => x.id),
    text: (document.querySelector('#view-learn') || {}).innerText || ''
  }));
  ok('2.6 光学讲解页真点开后只讲「凸透镜成像」，不再列「三条必做／三个观察实验」',
    lensLearn.on.includes('view-learn') && lensLearn.text.includes('当前这一课：凸透镜成像')
    && !lensLearn.text.includes('三条必做实验') && !lensLearn.text.includes('三个观察实验'),
    JSON.stringify(lensLearn));

  /* 声学 2.2 一节课四个实验：点节默认第一个，切换键在目录页而不是课件内部 */
  await p.goto(tocUrl + '#exp=timbre'); await p.waitForTimeout(380);
  const acFrame = await p.frameLocator('#expFrame').locator('body').evaluate(() => ({
    expKeys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp')),
    quests: document.querySelectorAll('.quest').length,
    examples: document.querySelectorAll('#buildExamples [data-sample]').length
  }));
  ok('3.1 目录点「音色与波形」，iframe 里只有这一课、1 关、1 套示例',
    acFrame.expKeys.length === 1 && acFrame.expKeys[0] === 'timbre'
    && acFrame.quests === 1 && acFrame.examples === 1, JSON.stringify(acFrame));
  const chips = await p.locator('.chip').count();
  ok('3.2 同一节还有 4 个实验时，换课入口留在目录页的切换键上，课件里不给别的实验',
    chips === 5, JSON.stringify({ chips }));

  /* 反例：不带参数、无效参数、主题单文件、按课时发的单文件 */
  const plain = await stateOf(f('力学实验台.html'));
  ok('4.1 不带 ?exp= 直接双击：完整实验台一字不少（74 个实验 + 13 个主题 + 74 关 + 74 张讲解卡）',
    plain.expKeys.length === 74 && plain.topicBtns === 13 && plain.quests === 74
    && plain.docCards === 74 && !plain.singleBar && !plain.back, JSON.stringify(plain));
  const bogus = await stateOf(f('力学实验台.html') + '?exp=no_such_experiment');
  ok('4.2 无效参数不假装单课：不显示单课条、不显示回目录横条、实验清单照旧',
    bogus.expKeys.length === 74 && !bogus.singleBar && !bogus.back, JSON.stringify(bogus));
  const topicOne = await stateOf(f('力学-压强.html') + '?exp=liquidPressure');
  ok('4.3 按课时发的主题单文件带参数时也只显示那一课（lever 本来就不认）',
    topicOne.expKeys.length === 1 && topicOne.expKeys[0] === 'liquidPressure'
    && topicOne.singleBar && topicOne.back, JSON.stringify(topicOne));
  ok('4.4 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));

  console.log('\n== 单课模式专项：' + pass + ' PASS / ' + fail + ' FAIL ==');
  console.log('真打开深链', map.length, '条，页面错误', errs.length);
  await browser.close();
  if (fail) process.exit(1);
})();
