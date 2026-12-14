/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 课本目录 → 正式课件深链专项（判据侧）
 * 逐条打开目录里全部已做实验的 ?exp= 网址，检查课件真的选中那一课；
 * 再验「不带参数时行为完全不变」「真人路径跳过选课首页」「无效参数不假装定位」
 * 「按课时主题单文件只认本主题实验」「电路 cN 跟其它课件一样直接进实验台」。
 * 第三段：目录页正式化后，四套正式课件 + 8 份力学交付单文件都要常驻
 * 「← 初中物理实验室」；带 ?exp= 时这颗链接移进横条并带 #toc=1&exp=键，全页始终只有一颗。
 * 反例：四套交付 HTML 仍零外链、全程 0 页面错误。
 */
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');

const TOC = '初中物理实验室.html';
const tocUrl = pathToFileURL(path.join(__PROJECT_DIR__, TOC)).href;
const fileUrl = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 400) : '')); }
};

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await p.goto(tocUrl); await p.waitForTimeout(220);

  /* 映射表只从原型那份 E 配置读，不在测试里另抄一份名单 */
  const map = await p.evaluate(() => Object.keys(E).map(k => ({
    k, group: E[k].f, f: FILES[E[k].f].f, deep: E[k].d || E[k].k, n: E[k].n
  })));
  const groups = { mech: [], ac: [], op: [], cir: [] };
  map.forEach(x => groups[x.group].push(x));
  ok('1.1 目录里 125 个已做实验，分到四套课件：力学 74 / 声学 10 / 光学 13 / 电路 28',
    map.length === 125 && groups.mech.length === 74 && groups.ac.length === 10
    && groups.op.length === 13 && groups.cir.length === 28,
    JSON.stringify(Object.keys(groups).map(k => k + ':' + groups[k].length)));

  const probe = async (url, key) => {
    await p.goto(url); await p.waitForTimeout(170);
    return p.evaluate(() => {
      const on = document.querySelector('.exp-tab.on');
      const targets = [...document.querySelectorAll('[data-toc-target="1"]')];
      const q = document.querySelector('.quest[data-toc-target="1"]');
      return {
        views: [...document.querySelectorAll('.view.on')].map(x => x.id),
        back: !!document.querySelector('.toc-back-bar'),
        tabKey: on ? on.getAttribute('data-exp') || '' : '',
        targetKeys: targets.map(t => t.getAttribute('data-exp') || t.id || ''),
        questId: q ? q.id : '',
        loadBtn: !!document.querySelector('#q-q7 [data-load]'),
        guessBox: !!document.querySelector('#q-q7 .guess-box'),
        tbKey: (document.querySelector('[data-tb94-exp].on') || {}).dataset?.tb94Exp || '',
        tbCards: document.querySelectorAll('[data-tb94-exp]').length,
        preset: state.activePreset || '',
        quest: state.activeQuest || ''
      };
    });
  };
  const deepUrl = x => fileUrl(x.f) + '?exp=' + encodeURIComponent(x.deep);
  /* 第一百三十六节：电路 c1–c10 跟其它课件一样直接落实验台页并载入本课起始电路；
   * 十二个课本实验键仍落在课本实验页。比较符不放宽：三条路都要求
   * 「那一课被选中 + 回目录横条在」，电路另验起始预设已载入。 */
  /* 第一百二十五节等价迁移：课本实验页的键从课件那份 EXPS94 配置读，
   * 不再在判据里另抄一份名单。第一百二十五节新增的四条电学演示同样落这一页。 */
  await p.goto(fileUrl('串并联电路-实验台.html')); await p.waitForTimeout(180);
  const TB94_KEYS = await p.evaluate(() => Object.keys(window.__TB94__.exps()));
  const good = (r, x) => TB94_KEYS.includes(x.deep)
    ? r.views.includes('view-textbook') && r.back && r.tbKey === x.deep && r.tbCards === 1
    : x.group === 'cir'
      ? r.views.includes('view-lab') && r.back && r.questId === 'q-q' + x.deep.slice(1)
        && r.preset && r.quest === 'q' + x.deep.slice(1)
      : r.views.includes('view-lab') && r.back && r.tabKey === x.deep && r.targetKeys.includes(x.deep);
  const bad = [];
  for (const x of map) {
    const r = await probe(deepUrl(x), x.deep);
    if (!good(r, x)) bad.push(x.deep + '(' + x.f + ') ' + JSON.stringify(r));
  }
  ok('1.2 125 个已做实验逐条打开 ?exp=：课件都选中那一课、落在实验台页／对应关卡、都有回目录横条',
    bad.length === 0, bad.join(' | '));
  for (const [g, label] of [['mech', '力学 74'], ['ac', '声学 10'], ['op', '光学 13'], ['cir', '电路 28']]) {
    const sub = [];
    for (const x of groups[g]) {
      const r = await probe(deepUrl(x), x.deep);
      if (!good(r, x)) sub.push(x.deep);
    }
    ok('1.2-' + g + ' ' + label + ' 条单独复验全通过', sub.length === 0, sub.join(','));
  }

  /* ---------- 二、反例：不能因为接了目录就把原来的打开方式改坏 ---------- */
  const base = {};
  for (const f of ['力学实验台.html', '声学实验台.html', '光学实验台.html', '串并联电路-实验台.html']) {
    base[f] = await probe(fileUrl(f), '');
  }
  ok('2.1 四套课件不带参数时：默认页签与改动前一致、没有回目录横条、没有深链高亮',
    base['力学实验台.html'].views.includes('view-lab') && base['力学实验台.html'].tabKey === 'gravity'
    && base['声学实验台.html'].views.includes('view-build') && base['声学实验台.html'].tabKey === 'build'
    && base['光学实验台.html'].views.includes('view-lab') && base['光学实验台.html'].tabKey === 'reflect'
    && base['串并联电路-实验台.html'].views.includes('view-lab')
    && Object.values(base).every(r => !r.back && r.targetKeys.length === 0),
    JSON.stringify(base));

  const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const q = await c.newPage();
  q.on('pageerror', e => errs.push('real:pageerror:' + e.message));
  await q.goto(fileUrl('力学实验台.html') + '?exp=balance2'); await q.waitForTimeout(240);
  const realDeep = await q.evaluate(() => ({
    views: [...document.querySelectorAll('.view.on')].map(x => x.id),
    home: document.body.classList.contains('home-mode'),
    tabKey: (document.querySelector('.exp-tab.on') || {}).getAttribute('data-exp') || '',
    back: !!document.querySelector('.toc-back-bar')
  }));
  await q.goto(fileUrl('力学实验台.html')); await q.waitForTimeout(240);
  const realBase = await q.evaluate(() => ({
    views: [...document.querySelectorAll('.view.on')].map(x => x.id),
    home: document.body.classList.contains('home-mode')
  }));
  ok('2.2 真人路径：带参数跳过选课首页直接进那一课，不带参数仍是原来的选课首页',
    realDeep.views.includes('view-lab') && !realDeep.home && realDeep.tabKey === 'balance2' && realDeep.back
    && realBase.views.includes('view-home') && realBase.home,
    JSON.stringify({ realDeep, realBase }));
  await q.goto(fileUrl('力学实验台.html') + '?exp=no_such_experiment'); await q.waitForTimeout(220);
  const realBogus = await q.evaluate(() => ({
    views: [...document.querySelectorAll('.view.on')].map(x => x.id),
    home: document.body.classList.contains('home-mode'),
    back: !!document.querySelector('.toc-back-bar')
  }));
  await c.close();

  const bogus = await probe(fileUrl('力学实验台.html') + '?exp=no_such_experiment', 'no_such_experiment');
  ok('2.3 无效参数完全回退默认：不显示回目录横条、不高亮，真人仍看到原来的选课首页',
    !bogus.back && bogus.targetKeys.length === 0
    && realBogus.views.includes('view-home') && realBogus.home && !realBogus.back,
    JSON.stringify({ bogus, realBogus }));
  const outside = await probe(fileUrl('力学-浮力.html') + '?exp=lever', 'lever');
  const inside = await probe(fileUrl('力学-浮力.html') + '?exp=buoyancy', 'buoyancy');
  ok('2.4 按课时发的主题单文件只认本主题实验：lever 不认、buoyancy 认',
    !outside.back && outside.targetKeys.length === 0 && inside.back
    && inside.tabKey === 'buoyancy', JSON.stringify({ outside, inside }));
  const c7 = await probe(fileUrl('串并联电路-实验台.html') + '?exp=c7', 'c7');
  const sticky = await p.evaluate(() => {
    const b = document.querySelector('.toc-back-bar');
    if (!b) return null;
    const r = b.getBoundingClientRect(), top = b.closest('.top');
    const tabs = [...(top ? top.querySelectorAll('.tab') : [])].map(t => t.getBoundingClientRect());
    return {
      top: Math.round(r.top), vh: window.innerHeight, inTop: !!top,
      overlap: tabs.some(t => !(r.bottom <= t.top + 1 || t.bottom <= r.top + 1)
        && !(r.right <= t.left + 1 || t.right <= r.left + 1))
    };
  });
  ok('2.5 电路第 7 关进实验台后闯关卡与猜题仍在（不再是进实验的前置闸门）；回目录横条吸顶不压页签',
    c7.questId === 'q-q7' && c7.loadBtn && c7.guessBox
    && sticky && sticky.inTop && sticky.top >= -2 && sticky.top < sticky.vh && !sticky.overlap,
    JSON.stringify({ c7, sticky }));

  /* 🔴 等价迁移（第六十二节）：ken哥 拍板「只显示当前的实验，其它实验在对应入口
   * 进入的时候再显示」，所以本页不再有「手动切到别的实验」这颗按钮。
   * 旧断言验的是「换课后网址跟着换、刷新仍停在新的一课」，语义保留，
   * 只是换课动作改成从目录的对应入口重新带 ?exp= 打开（原型点卡正是这么做的）。 */
  const syncCases = [
    ['力学实验台.html', 'speed', 'lever'],
    ['声学实验台.html', 'medium', 'pitch'],
    ['光学实验台.html', 'reflect', 'lens']
  ];
  const syncBad = [];
  for (const [f, from, to] of syncCases) {
    await p.goto(fileUrl(f) + '?exp=' + from); await p.waitForTimeout(190);
    const fromState = await p.evaluate(() => ({
      u: location.search,
      keys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp'))
    }));
    /* 目录里点另一课＝重新带 ?exp= 打开，不是本页偷偷换课 */
    await p.goto(fileUrl(f) + '?exp=' + to); await p.waitForTimeout(190);
    const u1 = await p.evaluate(() => location.search);
    await p.reload(); await p.waitForTimeout(220);
    const after = await p.evaluate(() => {
      const on = document.querySelector('.exp-tab.on');
      return {
        u: location.search,
        key: on ? on.getAttribute('data-exp') : '',
        keys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp'))
      };
    });
    if (fromState.keys.length !== 1 || fromState.keys[0] !== from
      || !u1.includes('exp=' + to) || !after.u.includes('exp=' + to)
      || after.key !== to || after.keys.length !== 1 || after.keys[0] !== to) {
      syncBad.push(f + ' ' + from + '→' + to + ' ' + JSON.stringify({ fromState, u1, after }));
    }
  }
  ok('2.6 只显示当前一课：换课从目录对应入口重新打开，网址与刷新仍停在新的一课（旧「本页手动切实验」已作废）',
    syncBad.length === 0, syncBad.join(' | '));
  await p.goto(fileUrl('力学实验台.html')); await p.waitForTimeout(190);
  await p.evaluate(() => document.querySelector('#expTabs [data-exp="lever"]').click());
  await p.waitForTimeout(120);
  const plainUrl = await p.evaluate(() => location.search);
  ok('2.7 普通打开课件（不带 ?exp=）时切实验不写网址，行为与改动前一致',
    plainUrl === '', plainUrl);

  /* 三份旧独立课件已单文件化：四套正式交付一律零外链，运行时脚本同位置内联。
   * 判据验「零外链 + 必需的内联块都在 + 深链代码确实内联在 HTML 本体」。 */
  const fs = require('fs');
  const expected = { '力学实验台.html': 0, '声学实验台.html': 0, '光学实验台.html': 0, '串并联电路-实验台.html': 0 };
  const NEED_INLINE = { '声学实验台.html': ['acoustics-engine.js', 'inquiry-core.js'],
    '光学实验台.html': ['inquiry-core.js', 'optics-engine.js', 'optics-elements.js'],
    '串并联电路-实验台.html': ['inquiry-core.js'] };
  const externals = Object.keys(expected).map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, n: (s.match(/<script src=/g) || []).length, inline: /function tocDeepExp/.test(s),
      blocks: (NEED_INLINE[f] || []).every(j => s.includes('<script data-inline="' + j + '">')) };
  });
  ok('2.8 四套正式交付一律零外链、运行时脚本同位内联，且四套深链代码都内联在 HTML 本体',
    externals.every(x => x.n === expected[x.f] && x.inline && x.blocks), JSON.stringify(externals));
  ok('2.9 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));

  /* ---------- 三、正式化：常驻回目录链接（13 份交付文件） ---------- */
  const DELIVER = [
    ['力学实验台.html', 'speed'], ['声学实验台.html', 'medium'],
    ['光学实验台.html', 'lens'], ['串并联电路-实验台.html', 'c7'],
    ['力学-力与测量.html', 'gravity'], ['力学-运动与力.html', 'balance2'],
    ['力学-压强.html', 'liquidPressure'], ['力学-浮力.html', 'buoyancy'],
    ['力学-简单机械.html', 'lever'], ['物理-物态变化.html', 'melting'],
    ['物理-热机.html', 'steamPlug'],
    ['物理-电与磁.html', 'fieldDirection'],
    ['物理-电磁波与通信.html', 'emWaveGeneration']
  ];
  const linkProbe = async (f, key) => {
    await p.goto(fileUrl(f) + (key ? '?exp=' + key : '')); await p.waitForTimeout(160);
    return p.evaluate(() => {
      const a = document.querySelector('#tocHomeLink');
      const r = a && a.getBoundingClientRect();
      const top = a && a.closest('.top');
      const tabs = [...(top ? top.querySelectorAll('.tab') : [])].map(t => t.getBoundingClientRect());
      return {
        n: document.querySelectorAll('#tocHomeLink').length,
        bars: document.querySelectorAll('.toc-back-bar').length,
        text: a ? a.textContent.trim() : '', href: a ? a.getAttribute('href') : '',
        target: a ? a.target : '', inTop: !!(a && top), inBar: !!(a && a.closest('.toc-back-bar')),
        visible: !!(r && r.width > 20 && r.height > 10 && r.top >= -2 && r.top < innerHeight),
        overlap: r ? tabs.some(t => !(r.bottom <= t.top + 1 || t.bottom <= r.top + 1)
          && !(r.right <= t.left + 1 || t.right <= r.left + 1)) : true,
        sw: document.documentElement.scrollWidth, iw: innerWidth
      };
    });
  };
  const plainBad = [], deepBad = [];
  for (const [f, key] of DELIVER) {
    const a = await linkProbe(f, '');
    const b = await linkProbe(f, key);
    const plainOK = a.n === 1 && a.bars === 0 && a.inTop && !a.inBar && a.visible && !a.overlap
      && a.text === '← 初中物理实验室' && a.target === '_self'
      && a.href === '初中物理实验室.html' && a.sw <= a.iw + 1;
    /* 等价迁移：回目录修复前用 _parent／_top，预览面板的 sandbox 会以
     * 「不允许导航祖先」拦掉，ken哥 截图反馈「点了没反应」。现在改成课件
     * 给外层目录页发消息收全屏；第七十节起 iframe 内连 900ms 兜底真换文件也撤掉，
     * 链接只作 href 备用，真点击由 _test_physics_sound_two.cjs 6.2–6.4
     * 与 _test_physics_no_url_writes.cjs 4.1–4.3 在真实 sandbox 里验。 */
    const deepOK = b.n === 1 && b.bars === 1 && b.inTop && b.inBar && b.visible && !b.overlap
      && b.text === '← 回初中物理实验室' && b.target === '_self'
      && b.href.includes('#toc=1&exp=' + key) && b.sw <= b.iw + 1;
    if (!plainOK) plainBad.push(f + ' ' + JSON.stringify(a));
    if (!deepOK) deepBad.push(f + ' ' + JSON.stringify(b));
  }
  ok('3.1 四套正式课件 + 9 份主题单文件（共 13 份）不带参数时都常驻且只有一颗「← 初中物理实验室」，在吸顶栏内可见、不压页签、不带 #exp=',
    plainBad.length === 0, plainBad.join(' | '));
  ok('3.2 这 13 份带 ?exp= 时仍只有一颗链接，移进「当前这一课…」横条并带 #toc=1&exp=键（点它回目录，不再被全屏拽回实验），不新建第二颗、不压页签',
    deepBad.length === 0, deepBad.join(' | '));
  const bogusLink = await linkProbe('力学实验台.html', 'no_such_experiment');
  ok('3.3 无效参数不假装定位：常驻链接仍指向目录首页、不带 #exp=，也没有临时横条',
    bogusLink.n === 1 && bogusLink.bars === 0 && !bogusLink.inBar
    && bogusLink.href === '初中物理实验室.html', JSON.stringify(bogusLink));
  const narrowBad = [];
  for (const [f] of DELIVER.slice(0, 4)) {
    const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    m.on('pageerror', e => errs.push('narrow3:pageerror:' + e.message));
    await m.goto(fileUrl(f)); await m.waitForTimeout(180);
    const r = await m.evaluate(() => {
      const a = document.querySelector('#tocHomeLink').getBoundingClientRect();
      const top = document.querySelector('#tocHomeLink').closest('.top');
      const tabs = [...top.querySelectorAll('.tab')].map(t => t.getBoundingClientRect());
      return {
        w: Math.round(a.width), h: Math.round(a.height), y: Math.round(a.y),
        overlap: tabs.some(t => !(a.bottom <= t.top + 1 || t.bottom <= a.top + 1)
          && !(a.right <= t.left + 1 || t.right <= a.left + 1)),
        sw: document.documentElement.scrollWidth, iw: innerWidth, topH: Math.round(top.getBoundingClientRect().height)
      };
    });
    if (!(r.w > 20 && r.h > 10 && r.y >= -2 && r.y < 844 && !r.overlap && r.sw <= r.iw + 1)) {
      narrowBad.push(f + ' ' + JSON.stringify(r));
    }
    await m.close();
  }
  ok('3.4 390px 窄屏四套正式课件的常驻链接仍可见、不压页签、不横向溢出',
    narrowBad.length === 0, narrowBad.join(' | '));
  const staticBad = DELIVER.map(([f]) => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return {
      f, n: (s.match(/<script src=/g) || []).length,
      home: /id="tocHomeLink"/.test(s), css: /\.toc-home-link\{/.test(s),
      reuse: /let a=document\.querySelector\('#tocHomeLink'\)/.test(s)
    };
  }).filter(x => !x.home || !x.css || !x.reuse || x.n !== (expected[x.f] !== undefined ? expected[x.f] : 0));
  ok('3.5 13 份交付 HTML 静态回读：常驻链接／样式／复用同一颗的代码都在，外链数量与当前口径一致',
    staticBad.length === 0, JSON.stringify(staticBad));
  ok('3.6 加测后仍全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));

  /* ---------- 四、单课模式：目录点哪一课就只显示哪一课（第六十二节） ---------- */
  const lessonState = async (f, key) => {
    await p.goto(fileUrl(f) + (key ? '?exp=' + key : '')); await p.waitForTimeout(190);
    return p.evaluate(() => ({
      expKeys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp')),
      topicBtns: document.querySelectorAll('#expTabs [data-topic]').length,
      quests: document.querySelectorAll('.quest').length,
      docCards: document.querySelectorAll('#docHost .card').length,
      examples: document.querySelectorAll('#buildExamples [data-preset], #buildExamples [data-sample]').length,
      palette: document.querySelectorAll('#buildPalette .pcell').length,
      hint: (document.querySelector('.single-lesson-hint') || {}).textContent || '',
      note: (document.querySelector('#buildExamples .single-note') || {}).textContent || '',
      questHead: (document.querySelector('#view-quest h2, #view-quest h3') || {}).textContent || '',
      learnText: (document.querySelector('#view-learn') || {}).innerText || '',
      target: (document.querySelector('.quest[data-toc-target="1"]') || {}).id || ''
    }));
  };
  const mL = await lessonState('力学实验台.html', 'speed');
  ok('4.1 力学单课：74 个实验按钮收成 1 个、13 个主题按钮全撤；闯关／讲解／示例／元件库一起收拢',
    mL.expKeys.length === 1 && mL.expKeys[0] === 'speed' && mL.topicBtns === 0
    && mL.quests === 1 && mL.docCards === 1 && mL.examples === 0
    && mL.palette > 0 && mL.palette < 39 && mL.hint.includes('初中物理实验室')
    && mL.note.includes('初中物理实验室'), JSON.stringify(mL));
  const aL = await lessonState('声学实验台.html', 'pitch');
  ok('4.2 声学单课：8 个页签收成 1 个、7 关收成 1 关、4 套示例只留这一课的 1 套',
    aL.expKeys.length === 1 && aL.expKeys[0] === 'pitch' && aL.quests === 1
    && aL.examples === 1 && aL.hint.includes('初中物理实验室'), JSON.stringify(aL));
  const oL = await lessonState('光学实验台.html', 'lens');
  ok('4.3 光学单课：13 个实验收成 1 个，33 关只留凸透镜自己的 3 关，闯关与讲解页标题都不再列整章实验',
    oL.expKeys.length === 1 && oL.expKeys[0] === 'lens' && oL.quests === 3
    && oL.hint.includes('初中物理实验室') && !oL.questHead.includes('九个任务')
    && oL.questHead.includes('当前这一课')
    && oL.learnText.includes('当前这一课：凸透镜成像')
    && !oL.learnText.includes('三条必做实验') && !oL.learnText.includes('三个观察实验'),
    JSON.stringify(oL));
  const cL = await lessonState('串并联电路-实验台.html', 'c7');
  ok('4.4 电路单课：10 关只留第 7 关，高亮与猜题仍在，标题不再写「十个任务」',
    cL.quests === 1 && cL.target === 'q-q7'
    && !cL.questHead.includes('十个任务') && cL.questHead.includes('当前这一关'), JSON.stringify(cL));
  const plain = {};
  for (const [f, k] of [['力学实验台.html', 'm'], ['声学实验台.html', 'a'],
    ['光学实验台.html', 'o'], ['串并联电路-实验台.html', 'c']]) plain[k] = await lessonState(f, '');
  ok('4.5 反例：不带 ?exp= 直接双击课件，完整实验台一字不少（74／10／13 个实验、光学 35 关、电路 10 关）',
    plain.m.expKeys.length === 74 && plain.m.topicBtns === 13 && plain.m.quests === 74
    && plain.a.expKeys.length === 11 && plain.a.quests === 10
    && plain.o.expKeys.length === 13 && plain.o.quests === 35
    && plain.c.quests === 10
    && Object.values(plain).every(x => x.hint === ''), JSON.stringify(plain));
  const c3 = await lessonState('串并联电路-实验台.html', 'c3');
  ok('4.6 从目录对应入口进另一课：电路 c3 只显示第 3 关，不是还停在 c7',
    c3.quests === 1 && c3.target === 'q-q3', JSON.stringify(c3));
  const staticOne = ['力学实验台.html', '声学实验台.html', '光学实验台.html', '串并联电路-实验台.html',
    '力学-力与测量.html', '力学-运动与力.html', '力学-压强.html', '力学-浮力.html',
    '力学-简单机械.html', '物理-物态变化.html', '物理-热机.html', '物理-电与磁.html', '物理-电磁波与通信.html'].map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, one: /SINGLE_LESSON|single-lesson-bar|QUESTS\.splice\(0,QUESTS\.length,q\)/.test(s) };
  }).filter(x => !x.one);
  ok('4.7 13 份交付 HTML 静态回读：单课配置都内联在本体，没有外链新增',
    staticOne.length === 0, JSON.stringify(staticOne));
  ok('4.8 单课模式全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));

  console.log('\n== 课本目录深链专项：' + pass + ' PASS / ' + fail + ' FAIL ==');
  console.log('逐条打开网址次数 ≥', map.length * 2, '页面错误', errs.length);
  await browser.close();
  if (fail) process.exit(1);
})();
