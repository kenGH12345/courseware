/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 对标落地 P1/P2/P3 专项：熔化／沸腾内核升级 + 画布可点可拖可回看
 *
 * P1 焓状态量／撤灯／水温独立积分／汽化减水／连续气压／撤火降温；
 * P2 曲线点选回看（只改时间、只读同一帧）；P3 拖温度计／拖火焰／倍速空格键。
 * 三格验证：① 旧题＝一直加热时旧解析分段读数一字不变；② 新题＝撤灯能做出
 * 「到了熔点但不再吸热，熔化就停甚至凝固」、液面随水量降、交互真的改状态；
 * ③ 反例＝液面不回升、答案不印、写结论时空格不抢、0 页面错误。
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const E = require('../mechanics-engine.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 320)); }
};
const errs = [];
const open = async (b, exp) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(exp + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(exp + ':console:' + m.text()); });
  await p.goto(url('力学实验台.html') + '?exp=' + exp);
  await p.waitForTimeout(400);
  await p.evaluate(k => { const n = document.querySelector(`[data-exp="${k}"]`); if (n) n.click(); }, exp);
  await p.waitForTimeout(160);
  return { p, c };
};
const setSel = (p, key, val) => p.evaluate(([key, val]) => {
  const n = document.querySelector(`#controls select[data-key="${key}"]`);
  n.value = val; n.dispatchEvent(new Event('change', { bubbles: true }));
}, [key, val]);
const frame = (p) => p.evaluate(() => {
  const r = document.querySelector('#board [data-thermal-rig]');
  return r ? {
    t: Number(r.getAttribute('data-thermal-t')), T: Number(r.getAttribute('data-thermal-temp')),
    state: r.getAttribute('data-thermal-state'),
    plateau: r.getAttribute('data-thermal-plateau'), boiling: r.getAttribute('data-thermal-boiling'),
    lamp: r.getAttribute('data-thermal-lamp-on'), lampCut: r.getAttribute('data-thermal-lamp-cut'),
    bath: Number(r.getAttribute('data-thermal-bath')), remain: Number(r.getAttribute('data-thermal-remaining')),
    q: Number(r.getAttribute('data-thermal-q')), tb: Number(r.getAttribute('data-thermal-tb')),
    flame: !!document.querySelector('[data-thermal-flame]'),
    lampOff: !!document.querySelector('[data-thermal-lamp-off]'),
    waterH: Number(document.querySelector('[data-thermal-water]')?.getAttribute('data-thermal-water-h')),
    bubbles: [...document.querySelectorAll('#board [data-thermal-bubble]')]
      .map(x => Number(x.getAttribute('data-thermal-bubble-r'))),
    picks: document.querySelectorAll('[data-thermal-curve-pick]').length,
    particles: document.querySelectorAll('[data-thermal-particle]').length,
    freeParticles: [...document.querySelectorAll('[data-thermal-particle-free="1"]')].length,
    bathCurve: !!document.querySelector('[data-thermal-bath-curve]'),
    u: labMotion.u, running: labMotion.running, speed: labMotion.speed
  } : null;
});
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = state.exp;
  labMotion.running = false; labMotion.u = u; labMotion.done = false;
  paintStep(); panelsStep();
}, u);
const ANSWERS = ['熔化时温度不变', '沸腾时温度不变', '气压越小沸点越低',
  '温度越高蒸发越快', '到了熔点不再吸热熔化就停', '气压越低沸点越低'];
const answerScan = p => p.evaluate(a => {
  const zones = ['#controls', '#status', '#readout', '#board', '#dataPanel', '#inquirySide']
    .map(s => { const el = document.querySelector(s); return el ? el.textContent : ''; }).join(' ');
  return a.filter(w => zones.includes(w));
}, ANSWERS);
const f = (k, p, t) => E.thermalFrame(k, p, t, E.THERMAL_VIEW.duration);

(async () => {
  const b = await chromium.launch();
  /* ---------- 一、旧题：一直加热时解析分段读数一字不变 ---------- */
  const m6 = f('melting', { material: 'haibo' }, 6), m12 = f('melting', { material: 'haibo' }, 12);
  const w6 = f('melting', { material: 'paraffin' }, 6);
  ok('1.1 海波 0→30 ℃、6 min 48 ℃平台、12 min 继续升；石蜡无平台',
    f('melting', {}, 0).T === 30 && m6.T === 48 && m6.plateau && m6.state === '固液共存'
    && m12.T > 48 && m12.state === '液态' && !w6.plateau);
  ok('1.2 三档气压沸点 90/100/120 与气泡方向不变',
    f('boiling', { pressure: 'low' }, 12).T === 90
    && f('boiling', {}, 12).T === 100
    && f('boiling', { pressure: 'high' }, 12).T === 120
    && !f('boiling', {}, 0).bubbleGrow && f('boiling', {}, 12).bubbleGrow);
  ok('1.3 蒸发三因素与曲线 25 点都不变',
    f('evaporation', { area: 2 }, 12).remaining < f('evaporation', { area: 1 }, 12).remaining
    && m12.curve.length === 25 && m12.bathCurve.length === 25);
  ok('1.4 撤灯开关关闭时 Q 仍是 P·t·60，水温曲线只是新增的量',
    Math.abs(m12.Q - 12 * 12 * 60) < 0.01 && m12.lampOn === true
    && Number.isFinite(m12.bath) && m12.bath < 100);

  /* ---------- 二、P1 熔化：焓回落、撤灯、水温参与物理 ---------- */
  const meltNone = f('melting', { lampCut: 'none' }, 12), cut6 = f('melting', { lampCut: 'half' }, 6),
    cut12 = f('melting', { lampCut: 'half' }, 12);
  ok('2.1 撤灯后焓回落，已熔化比例倒回去（重新凝固），不再吸热熔化就停',
    cut12.Q < cut6.Q && cut12.frac < cut6.frac && cut12.refreezing === true
    && cut12.meltStopped === true && cut12.state === '重新凝固中'
    && cut12.T === 48, JSON.stringify([cut6.frac, cut12.frac, cut12.state]));
  ok('2.2 水浴温度降到熔点以下，且真的改变散热速率',
    cut12.bathBelow === true && cut12.bath < cut6.bath
    && E.thermalHeat(E.thermalParams('melting', { lampCut: 'half' }), 12)
      < E.thermalHeat(E.thermalParams('melting', { lampCut: 'half' }), 6));
  ok('2.3 一直加热那组不受撤灯影响', meltNone.frac === 1 && meltNone.state === '液态'
    && !meltNone.refreezing);

  /* ---------- 三、P1 沸腾：汽化减水、连续气压、撤火降温 ---------- */
  const b9 = f('boiling', { lampCut: 'late' }, 9), b12 = f('boiling', { lampCut: 'late' }, 12);
  ok('3.1 到沸点后多出来的热真的让水变少，撤火后液面不回升',
    f('boiling', {}, 12).remaining < 0.2 && b12.remaining === b9.remaining
    && b12.remaining > 0);
  ok('3.2 撤火后净热转负、沸腾停下、温度下降、气泡方向反过来',
    b12.Q < b9.Q && !b12.boiling && b12.T < b9.T
    && b12.bubble === '上升时变小' && b12.state === '撤火后 · 水温下降',
    JSON.stringify([b9.T, b12.T, b12.Q]));
  ok('3.3 连续气压用 Antoine 关联式，只在 60–101.3 kPa 作教学比较',
    Math.abs(E.boilingPointKPa(101.3) - 100) < 0.1
    && E.boilingPointKPa(80) > E.boilingPointKPa(60)
    && E.boilingPointKPa(30) === E.boilingPointKPa(60)
    && Math.abs(f('boiling', { pressure: 'continuous', pressureKPa: 80 }, 12).T
      - E.boilingPointKPa(80)) < 0.01);
  ok('3.4 连续气压档里不同 kPa 算不同组，结论闸门能开',
    E.thermalConclusionReady('boiling', [
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 80, t: 0, T: 90 },
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 80, t: 2, T: 92 },
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 80, t: 4, T: 93 },
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 80, t: 6, T: 93 },
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 60, t: 0, T: 90 },
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 60, t: 2, T: 86 },
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 60, t: 4, T: 86 },
      { kind: 'boiling', pressure: 'continuous', pressureKPa: 60, t: 6, T: 86 }
    ], '沸腾时温度不再上升，换气压后沸点也跟着变了').ready);

  /* ---------- 四、宿主：控件、状态栏、读数、画面同源 ---------- */
  const { p: mp, c: mc } = await open(b, 'melting');
  const ctl = await mp.evaluate(() => ({
    keys: [...document.querySelectorAll('#controls select,#controls input')].map(x => x.dataset.key),
    status: document.querySelector('#status')?.textContent || '',
    readout: document.querySelector('#readout')?.textContent || ''
  }));
  ok('4.1 熔化页有撤灯控件，状态栏讲这一组的撤灯时刻，读数区给水浴温度',
    ctl.keys.includes('lampCut') && ctl.status.includes('一直加热')
    && ctl.readout.includes('水浴温度'), JSON.stringify(ctl).slice(0, 260));
  await setSel(mp, 'lampCut', 'half');
  await jump(mp, 12);
  const mUI = await frame(mp);
  ok('4.2 选「熔化到一半撤灯」后画面灯真的灭了、状态写重新凝固、微观粒子只放了一部分',
    mUI.lamp === '0' && mUI.lampCut === 'half' && mUI.flame === false && mUI.lampOff
    && mUI.state === '重新凝固中' && mUI.particles === 24
    && mUI.freeParticles > 0 && mUI.freeParticles < 24 && mUI.bathCurve,
    JSON.stringify(mUI).slice(0, 300));
  ok('4.3 熔化页不印结论', (await answerScan(mp)).length === 0);
  await mc.close();

  const { p: bp, c: bc } = await open(b, 'boiling');
  const bUI0 = await frame(bp);
  ok('4.4 沸腾页首屏水满、灯亮、曲线 25 个命中点，读数区给剩余水量',
    bUI0.waterH === 84 && bUI0.lamp === '1' && bUI0.picks === 25
    && (await bp.evaluate(() => document.querySelector('#readout')?.textContent || '')).includes('剩余水量'));
  await setSel(bp, 'pressure', 'continuous');
  const shown = await bp.evaluate(() => ({
    keys: [...document.querySelectorAll('#controls select,#controls input')].map(x => x.dataset.key),
    status: document.querySelector('#status')?.textContent || ''
  }));
  ok('4.5 选连续气压才出现 kPa 滑杆，状态栏标明拓展·理想化',
    shown.keys.includes('pressureKPa') && shown.status.includes('拓展·理想化'));
  await bp.evaluate(() => {
    const n = document.querySelector('#controls input[data-key="pressureKPa"]');
    n.value = '80'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await jump(bp, 12);
  ok('4.6 拖 kPa 后这一帧沸点真跟着变，且不等于标准大气压的 100 ℃',
    Math.abs((await frame(bp)).tb - E.boilingPointKPa(80)) < 0.01
    && Math.abs((await frame(bp)).T - E.boilingPointKPa(80)) < 0.01);
  await setSel(bp, 'pressure', 'normal');
  ok('4.7 切回三档后 kPa 滑杆收起（showIf 由配置声明）',
    !(await bp.evaluate(() => [...document.querySelectorAll('#controls input')]
      .map(x => x.dataset.key).includes('pressureKPa'))));
  await setSel(bp, 'lampCut', 'late');
  await jump(bp, 9); const w9 = await frame(bp);
  await jump(bp, 12); const w12 = await frame(bp);
  ok('4.8 画面液面随水量降、撤火后停住不回升，气泡方向反过来',
    w9.waterH < 84 && w12.waterH === w9.waterH
    && w9.bubbles[0] < w9.bubbles[2] && w12.bubbles[0] > w12.bubbles[2]
    && w12.lamp === '0' && w12.T < w9.T,
    JSON.stringify([w9.waterH, w12.waterH, w9.bubbles, w12.bubbles]));
  ok('4.9 沸腾页不印结论', (await answerScan(bp)).length === 0);

  /* ---------- 五、P2/P3 交互层 ---------- */
  await setSel(bp, 'lampCut', 'none'); await setSel(bp, 'pressure', 'normal');
  await bp.$eval('[data-thermal-curve-pick="3"]', n => n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await bp.waitForTimeout(120);
  const pick = await frame(bp);
  ok('5.1 点曲线上第 3 分钟就停回那一刻，仍读同一帧、不另起状态',
    pick.u === 3 && pick.t === 3 && !pick.running
    && pick.T === E.thermalFrame('boiling', {}, 3, 12).T,
    JSON.stringify(pick).slice(0, 220));
  const flame = await bp.$('[data-thermal-flame]');
  const fb = await flame.boundingBox();
  await bp.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2);
  await bp.mouse.down();
  await bp.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2 - 80, { steps: 5 });
  await bp.mouse.up(); await bp.waitForTimeout(140);
  const afterFlame = await bp.evaluate(() => ({
    power: state.p.power, slider: Number(document.querySelector('#controls input[data-key="power"]').value),
    u: labMotion.u, label: document.querySelector('#v-power')?.textContent
  }));
  ok('5.2 上下拖火焰真的改加热功率，滑杆与读数同源，改条件后计时归零',
    afterFlame.power > 40 && afterFlame.slider === afterFlame.power
    && Number(afterFlame.label) === afterFlame.power && afterFlame.u === 0,
    JSON.stringify(afterFlame));
  await bp.evaluate(() => document.querySelector('[data-motion-speed="10"]').click());
  await bp.keyboard.press('Space'); await bp.waitForTimeout(160);
  const fast = await frame(bp);
  await bp.keyboard.press('Space'); await bp.waitForTimeout(80);
  const paused = await frame(bp);
  /* 修判据竞态：按空格前的那一帧可能还在推进，拿「播放中读数 vs 暂停后读数」
   * 比会随机器负载抖动。改为暂停后隔 120ms 再取一次，直接验「不再推进」，
   * 比较符不放宽，仍要求 10× 档在 0.16 s 内推进远超 1×。 */
  await bp.waitForTimeout(120);
  const paused2 = await frame(bp);
  ok('5.3 空格键播放／暂停，10× 档在 0.16 s 里推进远超 1× 的时间量，暂停后不再推进',
    fast.running === true && fast.speed === 10 && fast.u > 0.8
    && paused.running === false && paused2.running === false
    && Math.abs(paused2.u - paused.u) < 0.1,
    JSON.stringify([fast.u, paused.u, paused2.u]));
  const spaceInText = await bp.evaluate(() => {
    const t = document.querySelector('#stepConclusion') || document.querySelector('textarea');
    if (!t) return 'no-textarea';
    t.focus(); const before = labMotion.running;
    t.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true }));
    return labMotion.running === before ? 'safe' : 'stolen';
  });
  ok('5.4 写结论框里按空格不被播放快捷键抢走', spaceInText === 'safe' || spaceInText === 'no-textarea');
  /* 记录表曲线点选回看：只改时间，仍读同一帧 */
  await bp.evaluate(() => {
    state.records = [
      { kind: 'boiling', pressure: 'normal', t: 2, T: 96, bubble: '', state: '', power: 40, lampCut: 'none', remain: 0.2 },
      { kind: 'boiling', pressure: 'normal', t: 9, T: 100, bubble: '', state: '', power: 40, lampCut: 'none', remain: 0.194 }
    ];
    InquiryCore.renderDataPanel();
  });
  await bp.click('#curveSvg .curve-pt[data-curve-i="0"]');
  await bp.waitForTimeout(120);
  ok('5.5 记录表图上点第 1 条记录也回看那一时刻，仍读同一帧',
    Math.abs((await frame(bp)).u - 2) < 0.001 && (await frame(bp)).t === 2
    && !(await frame(bp)).running);
  ok('5.6 hoverTime 只挂在横轴是时间的三课，其它课件不受影响', (() => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, '力学实验台-分层源码.html'), 'utf8');
    return (s.match(/hoverTime:true/g) || []).length === 3
      && s.includes("melting:{x:'t'") && s.includes("boiling:{x:'t'");
  })());
  await bc.close();

  /* ---------- 六、反例 ---------- */
  ok('6.1 撤灯后不画「看起来还在烧」的假火焰', !mUI.flame && mUI.lampOff);
  ok('6.2 全程 0 个页面错误', errs.length === 0, errs.slice(0, 4).join('|'));
  await b.close();
  console.log('\n合计 ' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
