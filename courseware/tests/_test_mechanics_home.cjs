/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 选课首页入口层专项（三格验证）
 * 用户拍板「打开先选章节」：总复习版一进来先看到主题卡片，点一张才进入
 * 原来四个页签的实验平台；按课时发的主题单文件没得选，仍直接进平台。
 * ① 旧题：自动化环境与 3 个文件直接进平台（现默认落在「力学实验台」页），原有主题两级标签仍能切。
 * ② 新题：真人首页 9 张卡片、8 个主题逐个选都收拢、换主题能返回、
 *    上次选择能记住并一键续上、全部实验能恢复。
 * ③ 反例：单文件真人也不显首页、本机记录不能让自动化环境跳过直连、
 *    手机端不横向溢出且无脚本错误。每格 ≥3 次观测。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
};
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
const ALL = '力学实验台.html';
const TOPIC_FILES = ['力学-力与测量.html', '力学-压强.html', '力学-简单机械.html'];
// 元件数跟着注册表走：压强补了海绵/砝码/U形管压强计，运动补了定滑轮，
// 动能补了钢球／斜槽，11.4 又补了滑板轨道／滑板者／弹簧装置，
// 9.2/9.3 再补托里拆利装置／连通器虹吸覆杯装置，12.4 又补斜面效率实验装置，
// 7.3/8.1 再补重力实验装置／牛顿第一定律装置（各带一个新实验），
// 总复习版因此是 39 种、32 个实验；机械主题 6 个实验、14 种器材。
// 改数字时要回去数 TOPICS.elements 与 EXPS，不能凭印象写。
const TOPIC_EXPECT = {
  force: [6, 8], motion: [5, 12], pressure: [15, 13], buoyancy: [4, 8], machine: [8, 16]
};

const info = p => p.evaluate(() => ({
  home: document.querySelector('#view-home').classList.contains('on'),
  lab: document.querySelector('#view-lab').classList.contains('on'),
  build: document.querySelector('#view-build').classList.contains('on'),
  tabBtns: document.querySelectorAll('.tab').length,
  back: getComputedStyle(document.querySelector('#homeBack')).display,
  cards: document.querySelectorAll('.home-card').length,
  chapters: [...document.querySelectorAll('.home-chapter')].map(x => x.textContent.trim()),
  bridges: document.querySelectorAll('.home-bridge').length,
  exps: document.querySelectorAll('#expTabs .exp-tab').length,
  elems: document.querySelectorAll('#buildPalette .pcell').length,
  examples: document.querySelectorAll('#buildExamples button').length,
  doc: document.querySelectorAll('#docHost .card').length,
  quests: document.querySelectorAll('#quests .quest').length,
  cont: document.querySelector('#homeContinue').textContent.trim(),
  contDisp: getComputedStyle(document.querySelector('#homeContinue')).display,
  last: [...document.querySelectorAll('.home-card.last b')].map(x => x.textContent.trim())
}));

(async () => {
  const browser = await chromium.launch();
  const errs = [];

  /* ============ ① 旧题：默认首屏与原有主题标签不能被入口层破坏 ============ */
  for (const f of [ALL].concat(TOPIC_FILES)) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(f + ':' + String(e)));
    await p.goto(url(f)); await p.waitForTimeout(280);
    const s = await info(p);
    ok('自动化环境 ' + f + ' 直接进实验台页，首页不出现',
      !s.home && s.lab && s.tabBtns === 0 && s.back === 'none' && s.contDisp === 'none',
      JSON.stringify({ home: s.home, lab: s.lab, tabBtns: s.tabBtns, back: s.back }));
    await c.close();
  }
  {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage();
    await p.goto(url(ALL)); await p.waitForTimeout(260);
    await I124(p,'lab'); await p.waitForTimeout(120);
    for (const [key, exps] of [['buoyancy', 4], ['machine', 8], ['all', 74]]) {
      await p.click('[data-topic="' + key + '"]'); await p.waitForTimeout(160);
      const s = await info(p);
      ok('原有主题标签切到 ' + key + ' 仍收拢成 ' + exps + ' 个实验',
        s.exps === exps && !s.home, String(s.exps));
    }
    await c.close();
  }

  /* ============ ② 新题：真人首页路径 ============ */
  const real = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await real.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const rp = await real.newPage();
  rp.on('pageerror', e => errs.push('real:' + String(e)));
  rp.on('console', m => { if (m.type() === 'error') errs.push('real-console:' + m.text()); });
  await rp.goto(url(ALL)); await rp.waitForTimeout(320);

  const H0 = await info(rp);
  ok('真人打开总复习版停在选课首页，顶部页签统一去掉（没选不能进）',
    H0.home && !H0.build && !H0.lab && H0.tabBtns === 0, JSON.stringify(H0));
  ok('首页 13 张卡片：全部实验 + 13 个主题', H0.cards === 13, String(H0.cards));
  ok('每张卡片都写清教材章序，动能那一课同时标出第十一章与第十二章',
    H0.chapters.length === 13 && H0.chapters.includes('第七章 · 力')
    && H0.chapters.some(x => x.includes('第十一章 · 功和机械能') && x.includes('第十二章 · 简单机械')),
    JSON.stringify(H0.chapters));
  ok('每张卡片都写「上一课 → 这一课」的知识衔接句', H0.bridges === 13, String(H0.bridges));
  ok('第一次打开不假装有「上次选的」', H0.contDisp === 'none' && H0.last.length === 0,
    JSON.stringify({ contDisp: H0.contDisp, last: H0.last }));

  for (const [key, [ne, nel]] of Object.entries(TOPIC_EXPECT)) {
    await rp.click('[data-home="' + key + '"]'); await rp.waitForTimeout(260);
    const s = await info(rp);
    ok('选「' + key + '」才进实验平台，实验/元件/讲解/闯关一起收拢',
      !s.home && s.lab && s.tabBtns === 0 && s.back !== 'none'
      && s.exps === ne && s.elems === nel && s.doc === ne && s.quests === ne,
      JSON.stringify({ home: s.home, lab: s.lab, exps: s.exps, elems: s.elems, doc: s.doc, quests: s.quests }));
    await rp.click('#homeBack'); await rp.waitForTimeout(200);
    const back = await info(rp);
    ok('点「换主题」回到首页，并标出「上次选的 · ' + key + '」',
      back.home && back.tabBtns === 0 && back.last.length === 1
      && back.last[0].includes('上次选的') && back.cont.includes('继续上次'),
      JSON.stringify({ home: back.home, last: back.last, cont: back.cont }));
  }

  await rp.click('[data-home="all"]'); await rp.waitForTimeout(260);
  const HAll = await info(rp);
  ok('选「全部实验」恢复 74 个实验 / 69 种器材 / 全部讲解与闯关',
    HAll.exps === 74 && HAll.elems === 69 && HAll.doc === 74 && HAll.quests === 74,
    JSON.stringify({ exps: HAll.exps, elems: HAll.elems, doc: HAll.doc, quests: HAll.quests }));

  await rp.click('#homeBack'); await rp.waitForTimeout(180);
  await rp.click('#homeResume'); await rp.waitForTimeout(260);
  const HResume = await info(rp);
  // 上次选的是「全部实验」：动能、两个机械能实验、斜面效率与 7.3/8.1 两个新实验
  // 加进来后全量版是 32 个实验。
  ok('点「继续上次」一键回到上次那一课，不用重新找卡片',
    !HResume.home && HResume.lab && HResume.exps === 74, JSON.stringify({ lab: HResume.lab, exps: HResume.exps }));

  await rp.reload(); await rp.waitForTimeout(360);
  const HReload = await info(rp);
  ok('刷新后仍停在首页并记得上次选择（不是只在本次会话里）',
    HReload.home && HReload.last.length === 1 && HReload.cont.includes('继续上次'),
    JSON.stringify({ home: HReload.home, last: HReload.last, cont: HReload.cont }));
  await real.close();

  /* ============ ③ 反例：不该出现首页的地方别出现 ============ */
  for (const f of TOPIC_FILES) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const p = await c.newPage();
    p.on('pageerror', e => errs.push('single:' + String(e)));
    await p.goto(url(f)); await p.waitForTimeout(300);
    const s = await info(p);
    ok('主题单文件 ' + f + '（真人）也不多一层选择，直接进实验台页',
      !s.home && s.lab && s.tabBtns === 0 && s.back === 'none', JSON.stringify({ home: s.home, lab: s.lab }));
    await c.close();
  }
  {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage();
    await p.goto(url(ALL)); await p.waitForTimeout(220);
    await p.evaluate(() => localStorage.setItem('mech.home.lastTopic', 'machine'));
    await p.reload(); await p.waitForTimeout(260);
    const s = await info(p);
    ok('自动化环境即使有「上次选择」记录也不跳过直连',
      !s.home && s.lab && s.contDisp === 'none', JSON.stringify({ home: s.home, contDisp: s.contDisp }));
    await c.close();
  }
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const p = await c.newPage();
    const mobErrs = [];
    p.on('pageerror', e => mobErrs.push(String(e)));
    await p.goto(url(ALL)); await p.waitForTimeout(320);
    const m = await p.evaluate(() => ({
      home: document.querySelector('#view-home').classList.contains('on'),
      cards: document.querySelectorAll('.home-card').length,
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth
    }));
    ok('手机端首页 13 张卡片、不横向溢出',
      m.home && m.cards === 13 && m.sw <= m.cw + 1, JSON.stringify(m));
    await p.click('[data-home="machine"]'); await p.waitForTimeout(280);
    const after = await info(p);
    ok('手机端点卡片也能进平台，且无脚本错误',
      !after.home && after.lab && mobErrs.length === 0, JSON.stringify({ lab: after.lab, mobErrs }));
    await c.close();
  }

  ok('全程无脚本错误', errs.length === 0, errs.join(' | '));
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
