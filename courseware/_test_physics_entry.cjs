/* 「自由搭建挪后 + 默认进实验台页」专项
 *
 * 用户原话：「力学的自由搭建感觉很难实际搭建 是不是可以考虑把自由搭建先隐藏了」，
 * 拍板选「挪后 + 默认实验台」。按外部依据（PhET《Implicit scaffolding》把
 * Track Playground 放最后一个 tab 且明确 no hard constraints），不隐藏入口，
 * 只改默认首屏与页签顺序，并顺手修「杠杆课首屏挂着滑轮组引导」的串场。
 *
 * 三格验证：① 旧题＝总复习版选课首页、主题两级标签、原有实验读数不退化；
 * ② 新题＝真人/自动化两种路径默认都落实验台页、页签顺序、两个入口都能切过去、
 *    引导按当前器材收拢、浮沉动画不空转；③ 反例＝浮力主题永不显示滑轮引导、
 *    清空画布仍留自动成套开关、六文件同源零外链、0 页面错误。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__dirname, f);
const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
  '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
const TOPIC_FILES = FILES.slice(1);
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 320)); }
};
const errs = [];
const open = async (b, file, real) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  if (real) await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  await p.goto(url(file)); await p.waitForTimeout(340);
  return { p, c };
};
const view = p => p.evaluate(() => ({
  order: [...document.querySelectorAll('.tabs .tab')].map(x => x.dataset.view),
  active: [...document.querySelectorAll('.tab')].find(x => x.classList.contains('on'))?.dataset.view,
  activeView: [...document.querySelectorAll('.view')].find(x => x.classList.contains('on'))?.id,
  home: document.querySelector('#view-home')?.classList.contains('on'),
  toBuild: !!document.querySelector('#labToBuild'),
  toBuildVisible: (() => { const b = document.querySelector('#labToBuild');
    return !!b && b.getBoundingClientRect().width > 0; })(),
  cards: document.querySelectorAll('#homeCards [data-home]').length
}));

(async () => {
  const b = await chromium.launch();

  /* ============ 1. 六文件同源 + 两种路径的默认首屏 ============ */
  {
    const rows = FILES.map(f => {
      const h = fs.readFileSync(path.join(__dirname, f), 'utf8');
      return { f, ext: (h.match(/<script src=/g) || []).length,
        labFirst: h.includes('<button class="tab on" data-view="lab">'),
        buildLast: /<button class="tab" data-view="build">自由搭建<\/button>\s*<\/div>/.test(h),
        btn: h.includes('id="labToBuild"'),
        direct: h.includes("b.classList.toggle('on',b.dataset.view==='lab')"),
        guide: h.includes('const emptyBoard=!build.comps.length') };
    });
    ok('1.1 七个交付 HTML 同一份改动：默认 lab 高亮、自由搭建最后一个、入口按钮、0 外链',
      rows.length === 7 && rows.every(r => r.ext === 0 && r.labFirst && r.buildLast
        && r.btn && r.direct && r.guide), JSON.stringify(rows));
  }
  for (const f of TOPIC_FILES) {
    const { p, c } = await open(b, f, true);
    const s = await view(p);
    ok('1.2 真人 ' + f + ' 默认落实验台页、页签顺序 lab/doc/quest/build、入口按钮可见',
      s.active === 'lab' && s.activeView === 'view-lab' && !s.home
      && s.order.join(',') === 'lab,doc,quest,build' && s.toBuildVisible,
      JSON.stringify(s));
    await c.close();
  }
  for (const f of FILES) {
    const { p, c } = await open(b, f, false);
    const s = await view(p);
    ok('1.3 自动化 ' + f + ' 也默认落实验台页（旧回归的首屏约定一起更新）',
      s.active === 'lab' && s.activeView === 'view-lab' && !s.home, JSON.stringify(s));
    await c.close();
  }
  {
    const { p, c } = await open(b, FILES[0], true);
    const s0 = await view(p);
    ok('1.4 反例：总复习版真人首屏仍是选课首页 13 张卡片，没有被默认页改动抹掉',
      s0.home === true && s0.cards === 13, JSON.stringify(s0));
    await p.click('[data-home="buoyancy"]'); await p.waitForTimeout(380);
    const s1 = await view(p);
    ok('1.5 选完「浮力」仍进实验台页（入口层与默认页一致）',
      s1.active === 'lab' && s1.activeView === 'view-lab' && !s1.home, JSON.stringify(s1));
    await c.close();
  }

  /* ============ 2. 两个入口都能切过去，切回来数据不丢 ============ */
  {
    const { p, c } = await open(b, '力学-简单机械.html', true);
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(260);
    const sB = await view(p);
    ok('2.1 最后一个页签「自由搭建」仍可点、画布与读数都还在（不隐藏不禁用）',
      sB.active === 'build' && sB.activeView === 'view-build'
      && await p.evaluate(() => (typeof build !== 'undefined' && build.comps.length > 0
        && document.querySelector('#buildReadout')?.textContent.trim().length > 0)),
      JSON.stringify(sB));
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(240);
    const sL = await view(p);
    ok('2.2 切回实验台页，实验读数与做中学三步仍在（切页不算重做实验）',
      sL.active === 'lab' && await p.evaluate(() => document.querySelectorAll('#inquirySteps [data-step]').length >= 3
        && document.querySelector('#readout')?.textContent.trim().length > 0),
      JSON.stringify(sL));
    /* 按钮几何要在 lab 页还显示时量：切到 build 页后它随父视图隐藏，
     * getBoundingClientRect() 会变成全 0，那不是折行也不是溢出。 */
    const btnGeo = await p.evaluate(() => {
      const b = document.querySelector('#labToBuild');
      const r = b.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height),
        lines: (() => { const rg = document.createRange(); rg.selectNodeContents(b);
          return rg.getClientRects().length; })() };
    });
    await p.click('#labToBuild'); await p.waitForTimeout(240);
    const s3 = await view(p);
    ok('2.3 「自己搭一套 →」按钮真的能切到自由搭建页，且按钮本身不折行/不溢出',
      s3.active === 'build' && btnGeo.h <= 40 && btnGeo.w >= 90 && btnGeo.lines === 1,
      JSON.stringify({ view: s3, geo: btnGeo }));
    await c.close();
  }

  /* ============ 3. 串场修复：引导按当前器材收拢，但入口不硬禁 ============ */
  {
    const { p, c } = await open(b, '力学-简单机械.html', true);
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(260);
    const g0 = await p.evaluate(() => ({
      display: document.querySelector('#rigGuide')?.style.display,
      preset: typeof build !== 'undefined' ? build.preset : null,
      comps: typeof build !== 'undefined' ? build.comps.map(x => x.type) : []
    }));
    ok('3.1 打开《机械能·简单机械》自由搭建页，第一套是杠杆时不再挂滑轮组引导',
      g0.display === 'none' && !/^pulley/.test(g0.preset || '')
      && !g0.comps.some(t => ['stand', 'fixedPulley', 'movingPulley', 'pulley'].includes(t)),
      JSON.stringify(g0));
    await p.click('#buildExamples [data-preset="pulley"]'); await p.waitForTimeout(260);
    ok('3.2 点「滑轮组装置」预设后引导立刻出现，先猜 3 项、自动成套开关与清单都在',
      await p.evaluate(() => document.querySelector('#rigGuide')?.style.display !== 'none'
        && document.querySelectorAll('[data-guess-slot]').length === 3
        && !!document.querySelector('#rigAutoMode')
        && document.querySelector('#rigAutoNote')?.textContent.trim().length > 0),
      '滑轮预设');
    await p.click('#buildClear'); await p.waitForTimeout(220);
    ok('3.3 反例：清空画布后引导仍在，自动成套开关点得到（不把入口硬禁掉）',
      await p.evaluate(() => document.querySelector('#rigGuide')?.style.display !== 'none')
      && await p.evaluate(() => {
        const b = document.querySelector('#rigAutoMode');
        if (!b) return false;
        const before = b.getAttribute('aria-pressed');
        b.click();
        return b.getAttribute('aria-pressed') !== before;
      }), '清空画布');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学-浮力.html', true);
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(260);
    ok('3.4 反例：浮力主题元件库没有滑轮器材，引导永远不显示',
      await p.evaluate(() => document.querySelector('#rigGuide')?.style.display === 'none'
        && ![...document.querySelectorAll('#buildPalette .pcell')].some(x => x.dataset.type === 'stand')),
      '浮力主题');
    await c.close();
  }

  /* ============ 4. 浮沉动画：首屏不空转，切过去才动 ============ */
  {
    const { p, c } = await open(b, '力学-浮力.html', true);
    const f0 = await p.evaluate(() => ({ running: buildFloat.running, done: buildFloat.done }));
    ok('4.1 默认实验台页时自由搭建页的浮沉动画不空转（buildVisible 挡住）',
      f0.running === false, JSON.stringify(f0));
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(420);
    const f1 = await p.evaluate(() => ({ running: buildFloat.running, done: buildFloat.done,
      states: Object.keys(buildFloat.states || {}).length,
      u: buildFloat.u }));
    ok('4.2 切到自由搭建页后浮沉动画从当前摆位接回（跑起来或已停稳，状态非空）',
      (f1.running === true || f1.done === true) && f1.states > 0, JSON.stringify(f1));
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(260);
    ok('4.3 切回实验台页后动画停下，不留后台逐帧循环',
      await p.evaluate(() => buildFloat.running === false), '切回');
    await c.close();
  }

  ok('5.1 全程 0 页面脚本错误', errs.length === 0, JSON.stringify(errs));
  console.log('\n==== 入口层专项：' + pass + ' PASS / ' + fail + ' FAIL ====');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
