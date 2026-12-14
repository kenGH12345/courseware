/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 《探究固体熔化时温度的变化规律》对标落地专项
 *
 * 教材：人教版 2024 八上 3.2 实验原文「在两个分别盛有海波和石蜡的试管中各插入
 * 一支温度计，再将试管放在盛水的烧杯中」；玻璃泡完全浸在颗粒中、不碰管底壁，
 * 烧杯水位高于颗粒表面，陶土网托杯、酒精灯外焰自下而上加热。
 * 对标 seesciencelab.com/melting：借装置视角（器材层级、标注线、微观放大圈）与
 * 双样品对照；不照搬深色主题、5 种物质档、熔点虚线与 AB–FG 分段答案。
 * 三格：① 旧题＝沸腾／蒸发页零退化、内核 301 PASS；② 新题＝教材器材齐、几何
 * 合规、两支试管同帧、点试管换读数；③ 反例＝答案不印、撤灯无假火、0 页面错误。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const El = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 320)); }
};
const errs = [];
const open = async (b, file, exp) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file) + (exp ? '?exp=' + exp : ''));
  await p.waitForTimeout(420);
  return { p, c };
};
const DELIVERED = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
  '力学-压强.html', '力学-浮力.html', '力学-简单机械.html',
  '物理-物态变化.html', '物理-内能.html',
  '物理-长度与时间.html', '物理-质量与密度.html', '物理-热机.html', '物理-电与磁.html', '物理-电磁波与通信.html'];
const ANSWERS = ['晶体有固定的熔点', '非晶体没有固定的熔点', '海波是晶体',
  '石蜡是非晶体', '熔点是48', '固液共存态', '温度保持不变'];
const answerScan = p => p.evaluate(a => {
  const zones = ['#controls', '#status', '#readout', '#board', '#dataPanel', '#inquirySide']
    .map(s => { const el = document.querySelector(s); return el ? el.textContent : ''; }).join(' ');
  return a.filter(w => zones.includes(w));
}, ANSWERS);
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = state.exp;
  labMotion.running = false; labMotion.u = u; labMotion.done = false;
  paintStep(); panelsStep();
}, u);
const rig = p => p.evaluate(() => {
  const q = s => document.querySelector(s), N = (e, a) => Number(e?.getAttribute(a));
  const tubes = [...document.querySelectorAll('#board [data-melt-tube]')].map(t => ({
    key: t.getAttribute('data-melt-tube'), sel: t.getAttribute('data-melt-selected'),
    bottom: N(t, 'data-melt-tube-bottom'), left: N(t, 'data-melt-tube-left'),
    right: N(t, 'data-melt-tube-right'), grainTop: N(t, 'data-melt-grain-top'),
    T: N(t.querySelector('[data-melt-t]'), 'data-melt-temp'),
    frac: N(t.querySelector('[data-melt-liquid]'), 'data-melt-frac'),
    bulb: N(t.querySelector('[data-melt-bulb]'), 'data-melt-bulb-y'),
    bulbX: Number(t.querySelector('[data-melt-bulb]')?.getAttribute('cx')),
    grains: t.querySelectorAll('[data-melt-grain]').length,
    column: N(t.querySelector('[data-thermal-column]'), 'data-thermal-column-h')
  }));
  return {
    kind: q('[data-thermal-rig]')?.getAttribute('data-thermal-kind'),
    t: q('[data-thermal-rig]')?.getAttribute('data-thermal-t'),
    T: q('[data-thermal-rig]')?.getAttribute('data-thermal-temp'),
    stand: !!q('[data-melt-stand]'), gauze: !!q('[data-melt-gauze]'),
    clamps: document.querySelectorAll('#board [data-melt-clamp]').length,
    waterTop: N(q('[data-melt-water]'), 'data-melt-water-top'),
    bath: !!q('[data-thermal-bath]'), tubes,
    thermometers: document.querySelectorAll('#board [data-thermal-thermometer]').length,
    flame: !!q('[data-thermal-flame]'), lampOff: !!q('[data-thermal-lamp-off]'),
    micro: document.querySelectorAll('#board [data-melt-micro]').length,
    particles: document.querySelectorAll('#board [data-thermal-particle]').length,
    free: document.querySelectorAll('#board [data-thermal-particle-free="1"]').length,
    curve: !!q('[data-thermal-curve]'), bathCurve: !!q('[data-thermal-bath-curve]'),
    labels: [...document.querySelectorAll('#board text')].map(t => t.textContent)
      .filter(t => ['铁架台', '陶土网', '水', '试管', '温度计', '酒精灯'].includes(t)),
    column: N(q('[data-thermal-column]'), 'data-thermal-column-h')
  };
});

(async () => {
  const b = await chromium.launch();
  const { p } = await open(b, '物理-物态变化.html', 'melting');
  let r = await rig(p);

  /* ---------- 1. 教材装置层级与器材标注 ---------- */
  ok('1.1 教材点名的器材真在画面里：铁架台／陶土网／水浴烧杯／两只铁夹／两支试管／火焰',
    r.stand && r.gauze && r.bath && r.clamps === 2 && r.tubes.length === 2 && r.flame,
    JSON.stringify(r).slice(0, 260));
  ok('1.2 六个器材标注线文字齐，不写结论',
    new Set(r.labels).size === 6 && r.labels.length >= 6, JSON.stringify(r.labels));
  ok('1.3 两支试管各插一支温度计，玻璃泡都在颗粒里（y 介于颗粒顶与管底之间）',
    r.tubes.length === 2 && r.tubes.every(t =>
      t.bulb > t.grainTop && t.bulb < t.bottom - 12
      && Math.abs(t.bulbX - (t.left + t.right) / 2) < 1
      && t.bulbX - t.left >= 12 && t.right - t.bulbX >= 12),
    JSON.stringify(r.tubes));
  ok('1.4 烧杯水位高于试管内颗粒表面（教材硬要求）',
    Number.isFinite(r.waterTop) && r.tubes.every(t => r.waterTop < t.grainTop),
    JSON.stringify([r.waterTop, r.tubes.map(t => t.grainTop)]));
  ok('1.5 每支试管都画了碎颗粒与按这一帧 frac 长上来的液体',
    r.tubes.every(t => t.grains === 10 && Number.isFinite(t.frac) && t.frac >= 0 && t.frac <= 1));
  ok('1.6 只给「当前读的那一支」挂旧读数锚点，液柱高度仍与内核 T 同源',
    r.thermometers === 1 && Math.abs(r.column - Number(r.T) / 130 * 120) < 0.1,
    JSON.stringify([r.thermometers, r.column, r.T]));

  /* ---------- 2. 两支试管同一份内核帧，不是装饰动画 ---------- */
  const F1 = E.thermalFrame('melting', { material: 'haibo' }, 0, 12);
  const F2 = E.thermalFrame('melting', { material: 'paraffin' }, 0, 12);
  ok('2.1 两支试管顶部读数分别等于内核对海波／石蜡算出的这一帧温度',
    Math.abs(r.tubes.find(t => t.key === 'haibo').T - F1.T) < 0.01
    && Math.abs(r.tubes.find(t => t.key === 'paraffin').T - F2.T) < 0.01,
    JSON.stringify([r.tubes.map(t => t.T), F1.T, F2.T]));
  await jump(p, 6); await p.waitForTimeout(120);
  const r6 = await rig(p);
  const G1 = E.thermalFrame('melting', { material: 'haibo' }, 6, 12);
  const G2 = E.thermalFrame('melting', { material: 'paraffin' }, 6, 12);
  ok('2.2 拨到第 6 min 两支读数仍各自等于内核帧，晶体平台与软化段不同步',
    Math.abs(r6.tubes.find(t => t.key === 'haibo').T - G1.T) < 0.01
    && Math.abs(r6.tubes.find(t => t.key === 'paraffin').T - G2.T) < 0.01
    && G1.T !== G2.T, JSON.stringify([r6.tubes.map(t => t.T), G1.T, G2.T]));
  ok('2.3 曲线／水浴虚线／24 颗微观粒子都还在，且按这一帧 frac 放出一部分',
    r6.curve && r6.bathCurve && r6.particles === 24
    && r6.free > 0 && r6.free < 24, JSON.stringify([r6.curve, r6.bathCurve, r6.particles, r6.free]));
  ok('2.4 两个微观放大圈都在，没在读的那支不是空圈',
    r6.micro === 2 && (await p.evaluate(() =>
      [...document.querySelectorAll('#board [data-melt-micro]')].every(c => {
        const b = c.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        return [...document.querySelectorAll('#board circle')].some(d =>
          Math.hypot(Number(d.getAttribute('cx')) - cx, Number(d.getAttribute('cy')) - cy) < b.width / 2 - 4);
      }))));

  /* ---------- 3. 点试管换读哪一支（只改 state.p.material） ---------- */
  const label = await p.$eval('#controls select[data-key="material"]', n => n.closest('label')?.textContent || n.parentElement.textContent);
  ok('3.1 控件文案改口「读哪一支试管」，两支都要测',
    label.includes('读哪一支试管') && label.includes('两支都要测'), label);
  await p.locator('[data-melt-tube="paraffin"]').dispatchEvent('pointerdown');
  await p.waitForTimeout(220);
  const after = await p.evaluate(() => ({
    mat: state.p.material, ctrl: document.querySelector('#controls select[data-key="material"]')?.value,
    sel: document.querySelector('[data-melt-selected="1"]')?.getAttribute('data-melt-tube'),
    u: labMotion.u, T: document.querySelector('[data-thermal-rig]')?.getAttribute('data-thermal-temp'),
    col: Number(document.querySelector('[data-thermal-column]')?.getAttribute('data-thermal-column-h'))
  }));
  ok('3.2 点石蜡试管后控件、选中态、读数一起换，时间归零＝换一组重做',
    after.mat === 'paraffin' && after.ctrl === 'paraffin' && after.sel === 'paraffin'
    && after.u === 0 && Math.abs(after.col - Number(after.T) / 130 * 120) < 0.1,
    JSON.stringify(after));
  const selUI = await p.evaluate(() => ({
    glass: [...document.querySelectorAll('#board [data-melt-tube-glass]')]
      .map(g => ({ k: g.getAttribute('data-melt-tube-glass'), stroke: g.getAttribute('stroke'), w: g.getAttribute('stroke-width') })),
    label: [...document.querySelectorAll('#board text')].map(t => t.textContent).filter(t => t.includes('读这支'))
  }));
  ok('3.2b 切到哪一支在画面上看得出来：蓝粗描边＋名称写「读这支」',
    selUI.glass.length === 2 && selUI.glass.find(g => g.k === 'paraffin').stroke === '#0284c7'
    && Number(selUI.glass.find(g => g.k === 'paraffin').w) > Number(selUI.glass.find(g => g.k === 'haibo').w)
    && selUI.glass.find(g => g.k === 'haibo').stroke === '#94a3b8'
    && selUI.label.length === 1 && selUI.label[0].includes('石蜡'), JSON.stringify(selUI));
  ok('3.3 读数区／画面／记录表仍同源（换一支不另起物理状态）',
    (await answerScan(p)).length === 0 && (await rig(p)).curve);

  /* ---------- 4. 撤灯与反例 ---------- */
  await p.selectOption('#controls select[data-key="lampCut"]', 'half');
  await jump(p, 11); await p.waitForTimeout(140);
  const cut = await rig(p);
  ok('4.1 撤灯后不画「看起来还在烧」的假火焰，状态与微观粒子由同一帧给',
    !cut.flame && cut.lampOff && cut.particles === 24);
  ok('4.2 首屏六处不印教材结论（先猜后揭没被装置改造破掉）',
    (await answerScan(p)).length === 0, (await answerScan(p)).join(','));

  /* ---------- 5. 沸腾／蒸发页零退化，13 份交付，0 错误 ---------- */
  const { p: bp } = await open(b, '力学实验台.html', 'boiling');
  const boil = await rig(bp);
  ok('5.1 沸腾页仍是原来的单试管装置，没被熔化页重画串场',
    boil.kind === 'boiling' && boil.tubes.length === 0 && boil.flame
    && boil.thermometers === 1 && boil.curve, JSON.stringify(boil).slice(0, 200));
  const { p: ep } = await open(b, '物理-物态变化.html', 'evaporation');
  const evap = await rig(ep);
  ok('5.2 蒸发页三块玻璃片不受影响',
    evap.kind === 'evaporation' && evap.tubes.length === 0 && !evap.curve,
    JSON.stringify(evap).slice(0, 200));
  const built = DELIVERED.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, tube: s.includes('data-melt-tube'), ext: (s.match(/<script[^>]+src=/g) || []).length };
  });
  ok('5.3 13 份交付页都带新装置且零外链',
    built.every(x => x.tube && x.ext === 0), JSON.stringify(built.filter(x => !(x.tube && x.ext === 0))));
  ok('5.4 全程 0 个页面错误', errs.length === 0, errs.join(' | ').slice(0, 300));

  await b.close();
  console.log('\n合计 ' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
