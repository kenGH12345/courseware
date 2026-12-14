/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第九十八节专项：真人从课本目录进第二十章 11 课，不许停在「今天做哪一课？」选课首页。
 * 上一轮 99 套回归全绿却漏了这一格：Playwright 默认 navigator.webdriver=true，
 * DIRECT_ENTRY 直接把首页开关关掉，真人打开（false）才暴露。
 * 本专项用 addInitScript 把 webdriver 置 false，复现真实课堂环境。 */
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs'), path = require('path');
const HERE = __PROJECT_DIR__;
const url = f => pathToFileURL(path.join(HERE, f)).href;
const read = f => fs.readFileSync(path.join(HERE, f), 'utf8');
const ALL = '力学实验台.html', TOPIC = '物理-电与磁.html', TOC = '初中物理实验室.html';
const KEYS = ['fieldDirection', 'poleInteraction', 'oersted', 'solenoidField',
  'solenoidDistribution', 'electromagnet', 'wireForce', 'coilTwist',
  'motorContinuous', 'inductionCondition', 'handGenerator'];
const DELIVER = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html', '力学-压强.html',
  '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html', '物理-内能.html',
  '物理-长度与时间.html', '物理-质量与密度.html', '物理-热机.html', '物理-电与磁.html', '物理-电磁波与通信.html'];
let pass = 0, fail = 0, errs = [];
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 400) : '')); }
};
const state = pg => pg.evaluate(() => ({
  wd: navigator.webdriver,
  home: document.body.classList.contains('home-mode'),
  view: (document.querySelector('.view.on') || {}).id || '',
  tabs: document.querySelectorAll('.exp-tab').length,
  rig: (document.querySelector('#board [data-em97-rig]') || {}).dataset?.em97Kind || '',
  ctl: document.querySelectorAll('#controls select[data-key]').length,
  ro: document.querySelectorAll('#readout .ro').length,
  steps: document.querySelectorAll('#inquirySteps [data-step]').length,
  bar: (document.querySelector('.toc-back-bar') || {}).textContent || '',
  nan: /undefined|NaN/.test((document.querySelector('#board') || {}).innerHTML || '')
}));

(async () => {
  /* ---------- 一、静态回读：入口层开关只认装配完的那一份真值 ---------- */
  const src = read('力学实验台-分层源码.html');
  ok('1.1 分层源码不再有早算的 TOC_DEEP_VALID，HOME_ENABLED 只读 SINGLE_LESSON',
    !/TOC_DEEP_VALID/.test(src)
    && /const HOME_ENABLED=\(ACTIVE_TOPIC==='all'&&!DIRECT_ENTRY&&!SINGLE_LESSON\);/.test(src));
  const at = src.indexOf('const SINGLE_LESSON=TOC_DEEP;'), ah = src.indexOf('const HOME_ENABLED=');
  ok('1.2 HOME_ENABLED 定义在 SINGLE_LESSON 之后（EXPS97 装配完），不是之前的旧前缀',
    at > 0 && ah > at);
  const badDeliver = DELIVER.filter(f => {
    const s = read(f);
    return /TOC_DEEP_VALID/.test(s)
      || !/const HOME_ENABLED=\(ACTIVE_TOPIC==='all'&&!DIRECT_ENTRY&&!SINGLE_LESSON\);/.test(s)
      || s.indexOf('const HOME_ENABLED=') < s.indexOf('const SINGLE_LESSON=');
  });
  ok('1.3 13 份交付内联同一份修正，零外链', badDeliver.length === 0, badDeliver.join(','));

  const browser = await chromium.launch();
  /* 真人环境：navigator.webdriver=false；Playwright 默认是 true，会盖住这条路径 */
  const real = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await real.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await real.newPage();
  p.on('pageerror', e => errs.push('real:pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('real:console:' + m.text()); });

  /* ---------- 二、真人环境：11 课逐条进、目录真点节 ---------- */
  const deep = [];
  for (const k of KEYS) {
    await p.goto(url(ALL) + '?exp=' + k); await p.waitForTimeout(190);
    const r = await state(p);
    if (r.wd !== false || r.home || r.view !== 'view-lab' || r.tabs !== 1 || r.rig !== k
      || r.ctl < 2 || r.ro !== 3 || r.steps < 3 || r.nan || !/当前这一课/.test(r.bar))
      deep.push(k + ':' + JSON.stringify(r));
  }
  ok('2.1 真人环境 11 条 ?exp= 深链都直接落实验台页，装置／控件／读数／做中学／当前这一课横条都在',
    deep.length === 0, deep.slice(0, 3).join(' | '));

  const secs = [['20.1', 'fieldDirection'], ['20.2', 'oersted'], ['20.3', 'electromagnet'],
    ['20.4', 'wireForce'], ['20.6', 'inductionCondition']];
  const secBad = [];
  for (const [no, key] of secs) {
    await p.goto(url(TOC)); await p.waitForTimeout(260);
    /* window.name 跨重载记住上一课，目录可能直接恢复成全屏实验；先收起再点章 */
    if (await p.evaluate(() => document.body.classList.contains('full-exp'))) {
      await p.click('#fullBack'); await p.waitForTimeout(200);
    }
    await p.click('#bookTabs button[data-b="9"]'); await p.waitForTimeout(140);
    await p.click('[data-chapter="第二十章"]'); await p.waitForTimeout(140);
    await p.click('[data-sec-open="9|第二十章|' + no + '"] .sec-head'); await p.waitForTimeout(480);
    const fr = p.frames().find(f => /\?exp=/.test(f.url()));
    if (!fr) { secBad.push(no + ':no iframe'); continue; }
    const r = await fr.evaluate(() => ({
      wd: navigator.webdriver, home: document.body.classList.contains('home-mode'),
      view: (document.querySelector('.view.on') || {}).id || '',
      rig: (document.querySelector('#board [data-em97-rig]') || {}).dataset?.em97Kind || '',
      tabs: document.querySelectorAll('.exp-tab').length
    }));
    if (r.wd !== false || r.home || r.view !== 'view-lab' || r.rig !== key || r.tabs !== 1)
      secBad.push(no + ':' + JSON.stringify(r));
  }
  ok('2.2 目录里真点 20.1／20.2／20.3／20.4／20.6 节，全屏 iframe 内也不落选课首页',
    secBad.length === 0, secBad.join(' | '));

  /* ---------- 三、反例与旧行为零退化 ---------- */
  const cases = [
    [ALL, 'gravity', false, 1], [ALL, '', true, 74], [ALL, 'no_such_experiment', true, 74],
    [TOPIC, 'solenoidField', false, 1], [TOPIC, '', false, 11]
  ];
  const caseBad = [];
  for (const [f, k, expectHome, expectTabs] of cases) {
    await p.goto(url(f) + (k ? '?exp=' + k : '')); await p.waitForTimeout(190);
    const r = await state(p);
    if (r.home !== expectHome || r.tabs !== expectTabs
      || r.view !== (expectHome ? 'view-home' : 'view-lab'))
      caseBad.push(f + (k ? '?exp=' + k : '') + ':' + JSON.stringify(r));
  }
  ok('3.1 反例：旧课 gravity 直接进实验台；不带参数与无效参数仍回选课首页；主题单文件不受影响',
    caseBad.length === 0, caseBad.join(' | '));

  /* 自动化环境里 DIRECT_ENTRY 仍直接进平台，既有 99 套回归的默认首屏不变 */
  const auto = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const a = await auto.newPage();
  await a.goto(url(ALL) + '?exp=handGenerator'); await a.waitForTimeout(190);
  const ra = await state(a);
  ok('3.2 自动化环境（webdriver=true）仍直接进平台，不改既有回归的默认首屏',
    ra.wd === true && !ra.home && ra.view === 'view-lab' && ra.rig === 'handGenerator');
  ok('3.3 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 4).join(' | '));

  await auto.close(); await real.close(); await browser.close();
  console.log('\n== 第二十章真人深链不落选课首页专项：' + pass + ' PASS / ' + fail + ' FAIL ==');
  process.exit(fail ? 1 : 0);
})();
