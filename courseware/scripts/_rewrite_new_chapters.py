# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""_test_physics_new_chapters.cjs 第二章：旧 9.4 四装置断言 → 单杯开孔断言。跑完即删。"""
import io

PATH = '_test_physics_new_chapters.cjs'
with io.open(PATH, 'r', encoding='utf-8') as f:
    src = f.read()

# 1) 文件头注释与答案词
src = src.replace(
"""/* 「流体压强与流速 / 物态变化」专项（人教版八下 9.4、八上第三章）
 *
 * 三格验证：① 旧题＝20 个力学实验、惯性快抽、默认实验台页、六份旧单文件都不退化；""",
"""/* 「流体压强与流速（单杯开孔，八下 9.2）/ 物态变化（八上第三章）」专项
 *
 * 本轮把用户点名的《流体压强与流速的关系》整页换成教材 9.2 演示实验 1：
 * 一只杯子、侧壁下方一个孔、孔高不变、只调液面高度。旧四装置规则留在内核
 * 供教师版复用，不进学生界面。第二章据此重写，三～五章热学不动。
 *
 * 三格验证：① 旧题＝24 个实验、惯性快抽、默认实验台页、六份旧单文件都不退化；""", 1)
src = src.replace(
"""const ANSWERS = ['流速越大压强越小', '流速大的地方压强较小', '熔化时温度不变',
  '沸腾时温度不变', '温度越高蒸发越快', '晶体有固定熔点', '气压越小沸点越低'];""",
"""const ANSWERS = ['流速越大压强越小', '流速大的地方压强较小', '液面越高落得越远',
  '越高越远', '孔处压强大，水喷得远', '熔化时温度不变',
  '沸腾时温度不变', '温度越高蒸发越快', '晶体有固定熔点', '气压越小沸点越低'];""", 1)

# 2) 1.1 静态检查数组
src = src.replace(
"""      all: ['FLOW_RULE', 'THERMAL_RULE', 'flowRig', 'thermalRig', 'fluidFlow',
        'melting', 'boiling', 'evaporation', 'autoThermalSample'].every(k => s.includes(k)) };""",
"""      all: ['JET_RULE', 'JET_VIEW', 'jetFrame', 'jetConclusionReady', 'THERMAL_RULE',
        'flowRig', 'thermalRig', 'fluidFlow', 'cupCount', '拔塞放水',
        'melting', 'boiling', 'evaporation', 'autoThermalSample'].every(k => s.includes(k))
        && !s.includes("registerElement('jetRig'") && !s.includes('jetFlow:{') };""", 1)

# 3) rig() 的 flow 字段 → jet
S = src.index("const rig = p => p.evaluate(() => {")
E = src.index("    th: t ? {", S)
NEW_RIG_HEAD = r'''const rig = p => p.evaluate(() => {
  const q = s => document.querySelector(s);
  const j = q('#board [data-jet-rig]'), cup = q('#board [data-jet-cup]'), t = q('#board [data-thermal-rig]');
  const num = (el, a) => el ? Number(el.getAttribute(a)) : null;
  return {
    jet: j ? {
      cups: j.getAttribute('data-jet-cups'), done: j.getAttribute('data-jet-done'),
      holeH: num(j, 'data-jet-hole-h'), u: num(j, 'data-jet-u'),
      H: num(cup, 'data-jet-level-h'), h: num(cup, 'data-jet-h'),
      R: num(cup, 'data-jet-r'), s: num(cup, 'data-jet-s'), drop: num(cup, 'data-jet-drop'),
      waterH: num(q('#board [data-jet-water]'), 'data-jet-water-h'),
      plugs: document.querySelectorAll('#board [data-jet-plug]').length,
      rulers: document.querySelectorAll('#board [data-jet-ruler]').length,
      streams: document.querySelectorAll('#board [data-jet-stream]').length,
      fronts: document.querySelectorAll('#board [data-jet-front]').length,
      lands: document.querySelectorAll('#board [data-jet-land]').length,
      cardDone: num(q('#board [data-jet-card-done]'), 'data-jet-card-done'),
      cardText: (q('#board [data-jet-card-done]') ? q('#board [data-jet-card-done]').textContent : '').trim(),
      oldFlow: document.querySelectorAll('#board [data-flow-rig]').length
        + document.querySelectorAll('#board [data-flow-paper]').length,
      ctrlInputs: document.querySelectorAll('#controls input').length,
      ctrlSelects: document.querySelectorAll('#controls select').length,
      controls: (q('#controls') ? q('#controls').textContent : '').trim(),
      nan: (q('#board') ? q('#board').innerHTML : '').match(/NaN|undefined/g) || [],
      text: j.textContent
    } : null,
'''
src = src[:S] + NEW_RIG_HEAD + src[E:]

# 4) 第二章整段替换
S2 = src.index("  /* ---------- 二、流体压强与流速 ---------- */")
E2 = src.index("  /* ---------- 三、熔化：逐帧、平台、自动描点 ---------- */", S2)
CH2 = r'''  /* ---------- 二、流体压强与流速 → 单杯侧壁开孔 ---------- */
  const { p: f, c: fc } = await open(b, FILES[0]);
  await switchExp(f, 'fluidFlow');
  const setH = v => f.evaluate(v => {
    const n = document.querySelector('#controls input[data-key="H"]');
    if (!n) return false;
    n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true }));
    n.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, v);
  const runWater = async () => {
    await f.evaluate(() => document.querySelector('#motionBtn').click());
    await f.waitForTimeout(350);
    const mid = await rig(f);
    await f.waitForTimeout(1700);
    return { mid, end: await rig(f) };
  };
  const idle = await rig(f);
  ok('2.1 这一页只有一只杯子、一个孔、一个塞子、一把尺，孔离桌面 6 cm',
    idle.jet && idle.jet.cups === '1' && idle.jet.plugs === 1
    && idle.jet.rulers === 1 && idle.jet.holeH === 0.06,
    JSON.stringify(idle.jet && { cups: idle.jet.cups, plugs: idle.jet.plugs, holeH: idle.jet.holeH }));
  ok('2.2 控件只剩「液面高度 H」，旧四装置的装置／流体／速度下拉全撤',
    idle.jet.ctrlInputs === 1 && idle.jet.ctrlSelects === 0
    && idle.jet.controls.includes('液面高度 H')
    && !/吹气|流体|教材装置/.test(idle.jet.controls), idle.jet.controls);
  ok('2.3 首屏没放水：0 股水流 / 0 个落点，读数卡写「放水后量」',
    idle.jet.streams === 0 && idle.jet.fronts === 0 && idle.jet.lands === 0
    && idle.jet.cardDone === 0 && idle.jet.cardText.includes('放水后量'),
    idle.jet.cardText.slice(0, 160));
  ok('2.4 状态栏写明属 9.2、孔高不变，旧四装置 DOM 一件不留',
    idle.status.includes('人教版八下 9.2') && idle.status.includes('一只杯子')
    && idle.jet.oldFlow === 0, idle.status.slice(0, 160));
  const badFlow = await answerScan(f);
  ok('2.5 控件／状态栏／读数／画面／记录表都不印结论', badFlow.length === 0, badFlow.join('|'));
  ok('2.6 记录表换成单杯 6 列、图表横轴 h 纵轴 R、猜想题换成单杯问题',
    await f.evaluate(() => EXP_KINDS.fluidFlow.cols.length === 6
      && EXP_KINDS.fluidFlow.cols[0].t === '液面H/cm'
      && chartFor('fluidFlow').x === 'h' && chartFor('fluidFlow').y === 'R'
      && GUESSES.g21.q.includes('一只杯子') && !GUESSES.g25),
    await f.evaluate(() => JSON.stringify({ cols: EXP_KINDS.fluidFlow.cols.map(x => x.t), chart: chartFor('fluidFlow') })));
  const { mid, end } = await runWater();
  ok('2.7 点「拔塞放水」塞子真的拔掉、水流从孔口逐帧推进',
    mid.jet.plugs === 0 && mid.jet.streams === 1 && mid.jet.fronts === 1
    && mid.jet.s > 0 && mid.jet.drop > 0 && mid.jet.u > 0
    && mid.jet.nan.length === 0,
    JSON.stringify({ u: mid.jet.u, s: mid.jet.s, drop: mid.jet.drop }));
  ok('2.8 跑完水落在桌面，落点与内核同一个 R，读数卡这时才写落点',
    end.jet.done === '1' && end.jet.lands === 1 && end.jet.cardDone === 1
    && Math.abs(end.jet.R - E.jetParams({}).cups[0].R) < 1e-4
    && /23 cm/.test(end.jet.cardText), JSON.stringify({ R: end.jet.R, card: end.jet.cardText.slice(0, 120) }));
  const changed = await setH(0.38);
  await f.waitForTimeout(240);
  const after = await rig(f);
  ok('2.9 改液面高度＝换一组实验：水面变高、塞子塞回、落点收起、孔高不变',
    changed && after.jet.H === 0.38 && after.jet.waterH > idle.jet.waterH
    && after.jet.plugs === 1 && after.jet.lands === 0 && after.jet.cardDone === 0
    && after.jet.holeH === 0.06,
    JSON.stringify({ H: after.jet.H, waterH: after.jet.waterH, plugs: after.jet.plugs }));
  ok('2.10 换高度后落点按内核变远（不是画死的固定点）',
    after.jet.R > idle.jet.R
    && Math.abs(after.jet.R - E.jetParams({ H: 0.38 }).cups[0].R) < 1e-4,
    JSON.stringify([idle.jet.R, after.jet.R]));
  ok('2.11 结论闸门认交付页 fluidFlow：3 组不同水深／落点＋自己写的解释',
    await f.evaluate(() => {
      const r = [{ kind: 'fluidFlow', h: .12, R: .17 }, { kind: 'fluidFlow', h: .22, R: .23 },
        { kind: 'fluidFlow', h: .32, R: .28 }];
      return !E.jetConclusionReady(r.slice(0, 2), '水深和落点都变了').dataReady
        && E.jetConclusionReady(r, '只改液面高度，水深和落点都变了').ready
        && !E.jetConclusionReady(r, '不知道').ready;
    }));

'''
src = src[:S2] + CH2 + src[E2:]

with io.open(PATH, 'w', encoding='utf-8') as f:
    f.write(src)
print('new chapters rewritten; jet refs:', src.count('.jet.'))
