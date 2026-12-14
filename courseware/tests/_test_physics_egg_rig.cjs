/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「弹纸片：纸片应盖在杯口上面承着鸡蛋」专项。
 *
 * ken哥发截图问：「纸片不应该是在杯口上面承着鸡蛋吗」——旧版把硬纸片画在桌面、
 * 杯子悬空 12px、鸡蛋飘在杯口上方 24px，三件器材根本没接上；纸片右移时还穿过
 * 杯子，箭头文字压在鸡蛋上。教材装置（人教版八下 8.1 惯性演示／科普中国、央视少儿）：
 * 玻璃杯装半杯水坐在桌面上 → 硬纸片盖在杯口且略大于杯口 → 鸡蛋静止放在纸片上 →
 * 水平快速弹走纸片 → 鸡蛋因惯性留在原处、失去支撑后竖直落进杯里的水中。
 *
 * 三格验证：① 旧题不退化（抽桌布 78、主探究、四个演示按钮、六文件零外链）；
 *          ② 新题（纸片盖杯口、鸡蛋被承托、杯子坐桌面、半杯水、竖直落进杯里）；
 *          ③ 反例（鸡蛋不跟纸片飞走、纸片不穿杯、文字不压器材、卡片不裁字、
 *             车/桌布两条帧不被串场）。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 800)); }
};
const near = (a, b, eps = 3) => Math.abs(Number(a) - Number(b)) <= eps;
const E = require('../mechanics-engine.js');
const G = E.inertiaEggGeometry(330, 330);
const K = E.INERTIA_DEMOS.egg;

ok('1.1 内核几何：杯底坐桌面、纸片盖杯口且比杯口宽、鸡蛋底贴纸片上表面',
  near(G.bottomY, 330) && near(G.paperTopY + K.paperH, G.mouthY)
  && G.paperW > G.cupW && near(G.eggRestY + G.eggRy, G.paperTopY)
  && G.eggEndY + G.eggRy < G.bottomY, JSON.stringify(G));
ok('1.2 场景说明按教材把装置写全，不再只说「鸡蛋静止在纸片上」',
  E.inertiaDemoInfo('egg').origin.includes('杯口')
  && E.inertiaDemoInfo('egg').origin.includes('半杯水')
  && E.inertiaDemoInfo('egg').carrier === '硬纸片',
  JSON.stringify(E.inertiaDemoInfo('egg')));
const T = E.inertiaDemoDuration('egg');
ok('1.3 纸片是「弹」走不是慢滑：pullT 内到位，鸡蛋 ½gt² 自由下落（提速后 0.048 s）',
  E.inertiaEggFrame({}, 0, T).carrier === 0
  && E.inertiaEggFrame({}, G.flickT, T).carrier === 150
  && E.inertiaEggFrame({}, G.releaseT, T).fall === 0
  && E.inertiaEggFrame({}, G.releaseT + 0.005, T).fall > 0
  && E.inertiaEggFrame({}, 0.1, T).fall > 0
  && E.inertiaEggFrame({}, 0.1, T).fall < 1
  && E.inertiaEggFrame({}, T, T).fall === 1,
  JSON.stringify([0, G.flickT, 0.1, T].map(u => [u, E.inertiaEggFrame({}, u, T).fall])));

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console::' + m.text()); });
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(350);
  await I124(p,'lab');
  await p.click('[data-exp="inertia"]'); await p.waitForTimeout(150);

  const jump = u => p.evaluate(u => {
    if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
    labMotion.handle = null; labMotion.exp = 'inertia';
    /* 快抽演示窗口比车—物块两体短，done 必须按当前场景取，不能写死 1.4。 */
    const T = E.inertiaDemoDuration(state.p.scene);
    labMotion.running = u < T;
    labMotion.u = u; labMotion.done = u >= T;
    paintStep(); updateMotionBar(); panelsStep();
  }, u);
  const snap = () => p.evaluate(() => {
    const q = s => document.querySelector('#board ' + s);
    const R = s => { const e = q(s); if (!e) return null; const r = e.getBoundingClientRect();
      return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height,
        cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2 }; };
    const hit = (a, c) => !!(a && c && a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t);
    const d = q('[data-inertia-demo-rig]'), card = R('[data-inertia-card]');
    const paper = R('[data-inertia-demo-paper]'), cup = R('[data-inertia-demo-cup]');
    const egg = R('[data-inertia-demo-kept]'), water = R('[data-inertia-demo-water]');
    const table = R('rect[fill="#d6b37a"]'), lab = R('[data-inertia-arrow-label]');
    const cardTexts = [...document.querySelectorAll('#board [data-inertia-card] ~ text')];
    return {
      scene: d?.getAttribute('data-inertia-demo-scene'),
      fall: +(d?.getAttribute('data-inertia-fall') || 0),
      rel: +(d?.getAttribute('data-inertia-rel') || 0),
      carrierName: d?.getAttribute('data-inertia-carrier-name'),
      eggCx: +(q('[data-inertia-demo-kept]')?.getAttribute('cx') || 0),
      eggCy: +(q('[data-inertia-demo-kept]')?.getAttribute('cy') || 0),
      paper, cup, egg, water, table, card, lab,
      /* SVG 描边会把 bbox 各撑开约 0.8px，正好接触的两件器材会出现 1–2px 假相交。
       * 只有垂直方向真的插进去 >4px 才算「穿过杯子」。 */
      paperTouchesEgg: hit(paper, egg),
      paperHitsCup: !!(paper && cup && paper.l < cup.r && paper.r > cup.l
        && Math.min(paper.b, cup.b) - Math.max(paper.t, cup.t) > 4),
      labHitsEgg: hit(lab, egg), labHitsPaper: hit(lab, paper), labHitsCup: hit(lab, cup),
      cardOverflow: cardTexts.some(t => { const r = t.getBoundingClientRect();
        return r.right > card.r - 3 || r.left < card.l - 1 || r.bottom > card.b - 2; }),
      note: (document.querySelector('#inertiaDemoNote')?.textContent || '').trim(),
      hint: (document.querySelector('#motionHint')?.textContent || '').trim(),
      btns: document.querySelectorAll('#inertiaDemoBtns [data-inertia-demo]').length
    };
  });

  await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(120);
  await jump(0); const s0 = await snap();
  ok('2.1 🔴 初始帧：硬纸片盖在杯口上方，左右都比杯口宽',
    s0.paper && s0.cup && near(s0.paper.b, s0.cup.t, 3)
    && s0.paper.l < s0.cup.l - 5 && s0.paper.r > s0.cup.r + 5
    && s0.paper.b < s0.table.t - 10,
    JSON.stringify({ paper: s0.paper, cup: s0.cup, table: s0.table }));
  ok('2.2 🔴 初始帧：鸡蛋底正好贴在纸片上表面（被纸片承着，不是悬空）',
    near(s0.egg.b, s0.paper.t, 3) && s0.egg.cx > s0.cup.l && s0.egg.cx < s0.cup.r
    && s0.egg.cy < s0.paper.t,
    JSON.stringify({ eggBottom: s0.egg.b, paperTop: s0.paper.t, eggCx: s0.egg.cx }));
  ok('2.3 杯子坐在桌面上、杯里有半杯水',
    near(s0.cup.b, s0.table.t, 3) && !!s0.water
    && s0.water.t > s0.cup.t + 5 && near(s0.water.b, s0.cup.b, 3),
    JSON.stringify({ cupBottom: s0.cup.b, tableTop: s0.table.t, waterTop: s0.water?.t }));
  ok('2.4 场景名与先猜提示都按教材写「杯口盖纸片、鸡蛋放在纸片上」',
    s0.carrierName === '硬纸片' && s0.note.includes('杯口') && s0.note.includes('纸片')
    && s0.note.includes('先猜') && s0.btns === 4,
    JSON.stringify({ carrier: s0.carrierName, note: s0.note.slice(0, 100), btns: s0.btns }));

  const frames = [];
  /* 快抽提速 2.5 倍后，取样时刻按同一倍率收拢；第一帧要早于 releaseT，
   * 第二帧要晚于 releaseT，才能验「一失去支撑运动条就改口」。 */
  for (const u of [0.012, 0.048, 0.08, 0.14, 0.2, 0.28, T]) { await jump(u); frames.push([u, await snap()]); }
  ok('2.5 🔴 鸡蛋只竖直下落：x 几乎不变（<6px），y 单调增大，最后停在杯内',
    frames.every(([, s], i) => i === 0 || s.eggCy >= frames[i - 1][1].eggCy - 0.01)
    && Math.abs(frames[frames.length - 1][1].eggCx - s0.eggCx) < 6
    && frames[frames.length - 1][1].egg.b <= frames[frames.length - 1][1].cup.b + 3
    && frames[frames.length - 1][1].egg.t >= frames[frames.length - 1][1].cup.t - 3
    && frames[frames.length - 1][1].fall === 1,
    JSON.stringify(frames.map(([u, s]) => [u, s.eggCx, s.eggCy, s.fall])));
  ok('2.5b 🔴 纸片刚滑出鸡蛋脚下，运动条就改说「失去支撑」，不等纸片全飞走',
    frames[0][1].hint.includes('纸片被水平弹走')
    && frames[1][1].hint.includes('失去支撑')
    && frames[1][1].eggCy > s0.eggCy,
    JSON.stringify(frames.slice(0, 3).map(([u, s]) => [u, s.hint.slice(0, 60), s.eggCy])));
  ok('2.6 🔴 纸片被弹到杯子右侧，全程不再穿过杯子；鸡蛋不跟纸片飞走',
    frames.filter(([u]) => u >= 0.2).every(([, s]) => s.paper.l > s.cup.r + 5)
    && frames.every(([, s]) => !s.paperHitsCup)
    && frames.every(([, s]) => Math.abs(s.eggCx - s0.eggCx) < 6),
    JSON.stringify(frames.map(([u, s]) => [u, Math.round(s.paper.l), Math.round(s.cup.r), s.paperHitsCup])));
  ok('2.7 🔴 箭头标签不压鸡蛋／纸片／杯子；卡片文字一行都不裁',
    frames.every(([, s]) => !s.labHitsEgg && !s.labHitsPaper && !s.labHitsCup && !s.cardOverflow)
    && !s0.cardOverflow,
    JSON.stringify(frames.filter(([, s]) => s.labHitsEgg || s.labHitsPaper || s.labHitsCup || s.cardOverflow)
      .map(([u, s]) => [u, s.labHitsEgg, s.labHitsPaper, s.cardOverflow])));
  ok('2.8 运动条讲「纸片被弹走／鸡蛋落进杯里」，不是旧模型的「只动了 Y」',
    frames.some(([, s]) => s.hint.includes('鸡蛋') || s.hint.includes('纸片'))
    && frames[frames.length - 1][1].hint.includes('与质量无关'),
    JSON.stringify(frames.map(([u, s]) => [u, s.hint.slice(0, 70)])));

  /* 反例：抽桌布与两体车不串场；主探究不串出装置 */
  await p.click('[data-inertia-demo="cloth"]'); await p.waitForTimeout(1500);
  const cloth = await snap();
  ok('2.9 反例：抽桌布仍是自己的杯子与桌布，不串出纸片／水／半杯水装置',
    !qHas(cloth, 'paper') && !qHas(cloth, 'water')
    && cloth.rel > 0 && cloth.scene === 'cloth',
    JSON.stringify({ scene: cloth.scene, rel: cloth.rel, paper: cloth.paper, water: cloth.water }));
  await p.click('[data-inertia-demo="start"]'); await p.waitForTimeout(1600);
  const car = await snap();
  ok('2.10 反例：突然启动仍是车—物块两体，不串出杯口纸片',
    !qHas(car, 'paper') && !qHas(car, 'water') && car.rel < 0,
    JSON.stringify({ scene: car.scene, rel: car.rel, paper: car.paper }));
  await p.click('#inertiaDemoBack'); await p.waitForTimeout(200);
  const back = await snap();
  ok('2.11 反例：回主探究后演示装置全消失，四个演示按钮不串场',
    back.scene === undefined && !qHas(back, 'cup') && !qHas(back, 'paper'),
    JSON.stringify({ scene: back.scene, cup: back.cup }));

  /* 交付物与窄视口 */
  const FILES = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const built = FILES.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, ext: (s.match(/<script src=/g) || []).length,
      geo: s.includes('inertiaEggGeometry') && s.includes('inertiaEggFrame'),
      water: s.includes('data-inertia-demo-water') && s.includes('data-inertia-demo-paper'),
      timing: s.includes('INERTIA_QUICK') && s.includes('inertiaDemoDuration') };
  });
  ok('2.12 七个交付文件零外链，且都内联同一份装置几何、半杯水画法与快抽时间配置',
    built.every(x => x.ext === 0 && x.geo && x.water && x.timing), JSON.stringify(built));
  await p.setViewportSize({ width: 1280, height: 1000 });
  await p.click('[data-inertia-demo="egg"]'); await p.waitForTimeout(120);
  await jump(0);
  const narrow = await snap();
  const boardRight = await p.evaluate(() => document.querySelector('#board').getBoundingClientRect().right);
  ok('2.13 1280 窄屏：卡片与纸片／杯子都不越出画板，卡片文字不裁',
    narrow.card.r <= boardRight + 1 && narrow.paper.r <= boardRight + 1
    && !narrow.cardOverflow && near(narrow.egg.b, narrow.paper.t, 3),
    JSON.stringify({ cardRight: narrow.card.r, boardRight, overflow: narrow.cardOverflow }));
  ok('2.14 浏览器全程 0 个页面错误', errs.length === 0, errs.slice(0, 4).join(' | '));

  await b.close();
  console.log(`\n合计 ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
function qHas(s, k) { return !!(s && s[k]); }
