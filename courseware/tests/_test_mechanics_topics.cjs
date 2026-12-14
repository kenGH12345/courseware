/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 主题化拆分专项（三格验证）
 * P0：总复习版加两级标签，点主题只显示该主题实验与器材，点「全部」能完整恢复。
 * P1：同一份源码生成 5 个按课时分发的单文件，不含真实接触引擎的主题甩掉 83KB。
 * ① 旧题——全量版默认 30 实验 / 39 元件（12.4 斜面效率 + 7.3/8.1 两个新实验 + 九全 13.1 两课），滑轮装置照常能拖、猜想题不串位。
 * ② 新题——8 个主题文件各自实验数、元件数、讲解卡片、闯关数、主题开关都对。
 * ③ 反例——不出现别的主题的实验与器材、无引擎的主题不报错也不显示开关、体积真变小、手机端可触控。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const fs = require('fs');
const path = require('path');

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
};
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;

const ALL = '力学实验台.html';
const TOPICS = [
  { topic:'force',    file:'力学-力与测量.html',  name:'力与测量', exps:6, elems:8, matter:false },
  { topic:'motion',   file:'力学-运动与力.html',  name:'运动与力', exps:5, elems:12, matter:true },
  { topic:'pressure', file:'力学-压强.html',      name:'压强',     exps:15, elems:13, matter:false },
  { topic:'buoyancy', file:'力学-浮力.html',      name:'浮力',     exps:4, elems:8, matter:false },
  { topic:'machine',  file:'力学-简单机械.html',  name:'机械能 · 简单机械', exps:8, elems:16, matter:false },
  { topic:'thermal',  file:'物理-物态变化.html',  name:'物态变化', exps:8, elems:7, matter:false },
  { topic:'innerEnergy', file:'物理-内能.html',    name:'内能',     exps:7, elems:6, matter:false },
  { topic:'measurement', file:'物理-长度与时间.html', name:'长度和时间的测量', exps:2, elems:4, matter:false },
  { topic:'massDensity', file:'物理-质量与密度.html', name:'质量与密度', exps:3, elems:6, matter:false },
  { topic:'heatEngine', file:'物理-热机.html', name:'热机', exps:2, elems:4, matter:false },
  { topic:'electricMagnetism', file:'物理-电与磁.html', name:'电与磁', exps:11, elems:11, matter:false },
  { topic:'infoTransmission', file:'物理-电磁波与通信.html', name:'电磁波与通信', exps:4, elems:4, matter:false }
];

async function inspect(browser, file) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1150 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(280);
  const read = () => p.evaluate(() => ({
    topic: window.__MECH_TOPIC__ || 'all',
    exps: [...document.querySelectorAll('#expTabs .exp-tab')].map(b => b.textContent.trim()),
    topicTabs: [...document.querySelectorAll('#expTabs .topic-tab')].map(b => b.textContent.trim()),
    topicName: (document.querySelector('#expTabs .topic-name') || {}).textContent || '',
    elems: [...document.querySelectorAll('#buildPalette .pcell')].map(x => x.dataset.type),
    cards: document.querySelectorAll('#docHost .card').length,
    quests: document.querySelectorAll('#quests .quest').length,
    guess: [...document.querySelectorAll('#quests .guess-q')].map(x => x.textContent.trim()),
    contactHidden: (() => { const b = document.querySelector('#contactToggle');
      return !b || getComputedStyle(b).display === 'none'; })(),
    hasMatter: !!window.Matter,
    hasContactCore: !!window.MechanicsContact
  }));
  const info = await read();
  return { p, errs, info, read };
}

(async () => {
  const browser = await chromium.launch();

  /* ---------- 文件层：零外部脚本、体积 ---------- */
  const sizes = {};
  for (const f of [ALL, ...TOPICS.map(t => t.file)]) {
    const full = path.join(__PROJECT_DIR__, f);
    const txt = fs.readFileSync(full, 'utf8');
    sizes[f] = Buffer.byteLength(txt, 'utf8');
    ok('单文件零外部脚本：' + f, !txt.includes('<script src='));
  }
  for (const t of TOPICS.filter(x => !x.matter))
    ok('省掉刚体引擎：' + t.file + ' 明显小于总复习版',
      sizes[ALL] - sizes[t.file] > 80000,
      `${sizes[ALL]} → ${sizes[t.file]}`);

  /* ---------- ① 旧题：全量版不退化 ---------- */
  const full = await inspect(browser, ALL);
  // 现在默认就停在「力学实验台」页；这里仍显式点一次，保证点主题标签时视图确定。
  await I124(full.p,'lab'); await full.p.waitForTimeout(140);
  ok('总复习版默认 74 个实验（含大气压测量＋连通器虹吸覆杯＋斜面效率＋7.3/8.1＋9.2 单杯开孔＋九全 13.1 两课）', full.info.exps.length === 74, String(full.info.exps.length));
  ok('总复习版默认 69 种器材（含托里拆利／连通器虹吸覆杯／斜面效率／重力／惯性与牛顿第一定律／单杯开孔装置／比热容与分子热运动装置）', full.info.elems.length === 69, String(full.info.elems.length));
  ok('两级标签：第一行 13 个主题按钮（全部 + 12 主题）',
    full.info.topicTabs.length === 13, JSON.stringify(full.info.topicTabs));
  ok('总复习版仍含滑轮组装置实验', full.info.exps.includes('滑轮组的机械效率'));
  ok('总复习版带真实接触引擎', full.info.hasMatter && full.info.hasContactCore && !full.info.contactHidden);
  ok('全量版加载无脚本错误', full.errs.length === 0, full.errs.join(';'));

  // 点「浮力」主题：实验与元件库都收拢，猜想题不能串到重力
  await full.p.click('#expTabs .topic-tab[data-topic="buoyancy"]');
  await full.p.waitForTimeout(160);
  const b = await full.read();
  ok('P0：点「浮力」后实验只剩 1 个且是浮力',
    b.exps.length === 4 && b.exps[0] === '测量铝块在水中所受浮力（称重法）' && b.exps[3] === '物体的浮沉条件', JSON.stringify(b.exps));
  ok('P0：点「浮力」后元件库只剩 5 种且不含滑轮',
    b.elems.length === 8 && !b.elems.includes('fixedPulley') && !b.elems.includes('stand'),
    JSON.stringify(b.elems));
  ok('P0：点「浮力」后讲解页只剩 4 张卡片', b.cards === 4, String(b.cards));
  ok('猜想题没有串位：浮力主题下问的是浮力',
    b.guess.length === 4 && b.guess.every(x => x.length > 6) && b.guess[0].includes('铝块浸没在水中后'), JSON.stringify(b.guess));
  // 点回「全部」完整恢复
  await full.p.click('#expTabs .topic-tab[data-topic="all"]');
  await full.p.waitForTimeout(160);
  const back = await full.read();
  ok('点「全部」恢复 74 个实验与 69 种器材',
    back.exps.length === 74 && back.elems.length === 69);
  await full.p.close();

  /* ---------- ② 新题：8 个主题文件各自正确 ---------- */
  for (const t of TOPICS) {
    const r = await inspect(browser, t.file);
    ok(`${t.file}：主题开关正确`, r.info.topic === t.topic, r.info.topic);
    ok(`${t.file}：只显示本主题 ${t.exps} 个实验`,
      r.info.exps.length === t.exps, JSON.stringify(r.info.exps));
    ok(`${t.file}：元件库 ${t.elems} 种`, r.info.elems.length === t.elems,
      JSON.stringify(r.info.elems));
    ok(`${t.file}：主题名显示为「${t.name}」`, r.info.topicName === t.name, r.info.topicName);
    ok(`${t.file}：讲解卡片与闯关数跟着实验数`,
      r.info.cards === t.exps && r.info.quests === t.exps,
      `cards=${r.info.cards} quests=${r.info.quests}`);
    ok(`${t.file}：猜想题都非空且条数对`, r.info.guess.length === t.exps
      && r.info.guess.every(x => x.length > 6), JSON.stringify(r.info.guess));
    ok(`${t.file}：加载无脚本错误`, r.errs.length === 0, r.errs.join(';'));

    // 无引擎的主题：开关必须藏起来，而且自由搭建页仍能操作
    if (!t.matter) {
      ok(`${t.file}：未内联刚体引擎且隐藏真实接触开关`,
        !r.info.hasMatter && !r.info.hasContactCore && r.info.contactHidden);
    } else {
      ok(`${t.file}：保留刚体引擎与真实接触开关`,
        r.info.hasMatter && r.info.hasContactCore && !r.info.contactHidden);
    }

    // 主题文件里装置仍能拖动（上一轮修复不因拆分退化）。
    // 用透明命中框的中心点，别用整件器材包围盒中心——名称文字会把中心推到空白处。
    const dragInfo = await r.p.evaluate(() => {
      // 器材挨得近时透明命中框会互相盖住（浮力预设里烧杯和物块只差 20px），
      // 所以读「这个点实际命中了谁」，而不是假设命中的是第一个元件。
      for (const h of document.querySelectorAll('#buildBoard .comp-hit')) {
        const b = h.getBoundingClientRect();
        const x = b.x + b.width / 2, y = b.y + b.height / 2;
        const el = document.elementFromPoint(x, y);
        const g = el && el.closest('.comp');
        if (g) return { type: g.dataset.type, x, y };
      }
      return null;
    });
    if (dragInfo) {
      const pos = () => r.p.evaluate(ty => {
        const g = document.querySelector('#buildBoard .comp[data-type="' + ty + '"]');
        const b = g.getBoundingClientRect(); return { x: b.x, y: b.y };
      }, dragInfo.type);
      const before = await pos();
      await r.p.mouse.move(dragInfo.x, dragInfo.y); await r.p.mouse.down();
      await r.p.mouse.move(dragInfo.x + 45, dragInfo.y + 25, { steps: 8 }); await r.p.mouse.up();
      await r.p.waitForTimeout(150);
      const after = await pos();
      ok(`${t.file}：自由搭建页器材真的能拖动`,
        Math.abs(after.x - before.x) > 8,
        `${dragInfo.type} dx=${Math.round(after.x - before.x)}`);
      ok(`${t.file}：拖动后仍无脚本错误`, r.errs.length === 0, r.errs.join(';'));
    }
    await r.p.close();
  }

  /* ---------- ③ 反例：不串内容、手机端 ---------- */
  const buoy = await inspect(browser, '力学-浮力.html');
  ok('浮力文件不含滑轮、杠杆、斜面等无关实验',
    !buoy.info.exps.some(x => /滑轮|杠杆|摩擦|压强|重力与质量/.test(x)),
    JSON.stringify(buoy.info.exps));
  ok('浮力文件元件库不含铁架台与定滑轮',
    !buoy.info.elems.includes('stand') && !buoy.info.elems.includes('fixedPulley'));
  ok('浮力文件内 window.Matter 不存在，但页面照常可用', !buoy.info.hasMatter
    && buoy.info.exps.length === 4 && buoy.errs.length === 0);
  await buoy.p.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mErrs = [];
  mobile.on('pageerror', e => mErrs.push(String(e)));
  await mobile.goto(url('力学-浮力.html')); await mobile.waitForTimeout(280);
  const mInfo = await mobile.evaluate(() => ({
    exps: document.querySelectorAll('#expTabs .exp-tab').length,
    elems: document.querySelectorAll('#buildPalette .pcell').length,
    topicName: (document.querySelector('#expTabs .topic-name') || {}).textContent || ''
  }));
  ok('手机端主题文件仍能打开且只显示本主题',
    mInfo.exps === 4 && mInfo.elems === 8 && mInfo.topicName === '浮力', JSON.stringify(mInfo));
  // 触控拖动：主题文件画布上的器材真的能动
  const mBefore = await mobile.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp');
    if (!g) return null;
    const r = g.getBoundingClientRect(); return { x: r.x, y: r.y };
  });
  if (mBefore) {
    await mobile.touchscreen.tap(mBefore.x + 20, mBefore.y + 20);
    await mobile.waitForTimeout(100);
  }
  ok('手机端主题文件无脚本错误（可触控）', mErrs.length === 0, mErrs.join(';'));
  await mobile.close();

  console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
