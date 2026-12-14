/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 电路求解单元测试：提取课件中的纯逻辑代码，用已知答案的电路验证
const fs = require('fs');
const html = fs.readFileSync('串并联电路-实验台.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const pure = script.split('/* ===================== 绘图 ===================== */')[0];
const { TYPES, state, solve } = new Function(pure + '\nreturn {TYPES,state,solve};')();

let seq = 0;
function comp(type, props = {}) {
  return { id: 'c' + (++seq), type, x: 0, y: 0, props: { ...TYPES[type].def, ...props } };
}
function wire(a, pa, b, pb) {
  state.wires.push({ id: 'w' + (++seq), from: { cid: a.id, pi: pa }, to: { cid: b.id, pi: pb } });
}
function setup(comps, wires) { state.comps = comps; state.wires = []; wires.forEach(w => wire(...w)); }
// 课件按「电源内阻 0.1Ω + 导线 0.01Ω」建模，读数与理想值相差约 2%~4%，用于定性观察规律
const near = (a, b, tol = 0.05) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
let pass = 0, fail = 0;
function check(name, actual, expect, tol) {
  const ok = near(actual, expect, tol);
  console.log((ok ? 'PASS ' : 'FAIL ') + name + '  got=' + actual.toFixed(4) + ' expect=' + expect);
  ok ? pass++ : fail++;
}

// 1. 单电源单电阻 3V / 6Ω -> 0.5A
{
  const b = comp('battery', { voltage: 3 }), r = comp('resistor', { res: 6 });
  setup([b, r], [[b, 0, r, 0], [r, 1, b, 1]]);
  const s = solve(state);
  check('单电阻总电流', s.sourceI, 0.5);
  check('电阻两端电压', Math.abs(s.volt(s.nodeOf[r.id + ':0'], s.nodeOf[r.id + ':1'])), 3);
}
// 2. 串联 3V / 6Ω+6Ω -> 0.25A，电流处处相等
{
  const b = comp('battery', { voltage: 3 }), r1 = comp('resistor', { res: 6 }), r2 = comp('resistor', { res: 6 });
  setup([b, r1, r2], [[b, 0, r1, 0], [r1, 1, r2, 0], [r2, 1, b, 1]]);
  const s = solve(state);
  check('串联总电流', s.sourceI, 0.25);
  check('串联 R1 电流', Math.abs(s.currents[r1.id]), 0.25);
  check('串联 R2 电流', Math.abs(s.currents[r2.id]), 0.25);
  check('串联分压 U1', Math.abs(s.volt(s.nodeOf[r1.id + ':0'], s.nodeOf[r1.id + ':1'])), 1.5);
}
// 3. 并联 3V / 6Ω//6Ω -> 总 1A，支路各 0.5A
{
  const b = comp('battery', { voltage: 3 }), r1 = comp('resistor', { res: 6 }), r2 = comp('resistor', { res: 6 });
  setup([b, r1, r2], [[b, 0, r1, 0], [b, 0, r2, 0], [r1, 1, b, 1], [r2, 1, b, 1]]);
  const s = solve(state);
  check('并联总电流', s.sourceI, 1);
  check('并联支路1', Math.abs(s.currents[r1.id]), 0.5);
  check('并联支路2', Math.abs(s.currents[r2.id]), 0.5);
  check('并联支路电压', Math.abs(s.volt(s.nodeOf[r1.id + ':0'], s.nodeOf[r1.id + ':1'])), 3);
}
// 4. 开关断开 -> 0A；闭合 -> 恢复
{
  const b = comp('battery', { voltage: 3 }), sw = comp('switch', { closed: false }), r = comp('resistor', { res: 6 });
  setup([b, sw, r], [[b, 0, sw, 0], [sw, 1, r, 0], [r, 1, b, 1]]);
  check('开关断开电流', solve(state).sourceI, 0, 1e-6);
  sw.props.closed = true;
  check('开关闭合电流', solve(state).sourceI, 0.5);
}
// 5. 短路：导线直接连通电池两端 -> 电流极大
{
  const b = comp('battery', { voltage: 3 }), r = comp('resistor', { res: 6 });
  setup([b, r], [[b, 0, r, 0], [r, 1, b, 1], [b, 0, b, 1]]);
  const s = solve(state);
  console.log('短路电流=' + s.sourceI.toFixed(2) + 'A, 等效电阻=' + (3 / s.sourceI).toFixed(4) + 'Ω');
  check('短路等效电阻<1.2Ω', 3 / s.sourceI < 1.2 ? 1 : 0, 1, 0);
  // 短路时端电压跌落：负载两端应低于 0.5V（灯泡此时功率不足额定的 3%，页面显示不亮）
  const uLoad = Math.abs(s.volt(s.nodeOf[r.id + ':0'], s.nodeOf[r.id + ':1']));
  check('短路时负载端电压跌落', uLoad < 0.5 ? 1 : 0, 1, 0);
}
// 6. 电流表串在干路 + 并联两支路 -> 读数=总电流
{
  const b = comp('battery', { voltage: 3 }), am = comp('ammeter'), l1 = comp('lamp'), l2 = comp('lamp');
  setup([b, am, l1, l2], [[b, 0, am, 0], [am, 1, l1, 0], [am, 1, l2, 0], [l1, 1, b, 1], [l2, 1, b, 1]]);
  const s = solve(state);
  check('电流表读数=总电流', Math.abs(s.currents[am.id]), s.sourceI);
  check('两灯电流之和=干路', Math.abs(s.currents[l1.id]) + Math.abs(s.currents[l2.id]), s.sourceI);
}
// 7. 电压表并联在灯泡两端 -> 读数=电源电压
{
  const b = comp('battery', { voltage: 3 }), l = comp('lamp'), vm = comp('voltmeter');
  setup([b, l, vm], [[b, 0, l, 0], [l, 1, b, 1], [vm, 0, l, 0], [vm, 1, l, 1]]);
  const s = solve(state);
  check('电压表读数', Math.abs(s.volt(s.nodeOf[vm.id + ':0'], s.nodeOf[vm.id + ':1'])), 3);
  check('电压表几乎不通电', Math.abs(s.currents[vm.id]) < 1e-4 ? 1 : 0, 1, 0);
}
// 8. 断开法判定：串联移除一个另一个灭；并联移除一个另一个仍亮
{
  const b = comp('battery', { voltage: 3 }), l1 = comp('lamp'), l2 = comp('lamp');
  setup([b, l1, l2], [[b, 0, l1, 0], [l1, 1, l2, 0], [l2, 1, b, 1]]);
  let s = solve(state);
  check('串联初始两灯都亮', Math.abs(s.currents[l1.id]) > 0.01 && Math.abs(s.currents[l2.id]) > 0.01 ? 1 : 0, 1, 0);
  s = solve(state,{ [l1.id]: { open: true } });
  check('串联断开L1后L2灭', Math.abs(s.currents[l2.id]) < 0.01 ? 1 : 0, 1, 0);

  setup([b, l1, l2], [[b, 0, l1, 0], [b, 0, l2, 0], [l1, 1, b, 1], [l2, 1, b, 1]]);
  s = solve(state,{ [l1.id]: { open: true } });
  check('并联断开L1后L2仍亮', Math.abs(s.currents[l2.id]) > 0.01 ? 1 : 0, 1, 0);
}
// 9. 导线端点松脱到空处 -> 不导电
{
  const b = comp('battery', { voltage: 3 }), r = comp('resistor', { res: 6 });
  state.comps = [b, r];
  state.wires = [
    { from: { cid: b.id, pi: 0 }, to: { cid: r.id, pi: 0 } },
    { from: { cid: r.id, pi: 1 }, to: { x: 500, y: 400 } }   // 一端拖到空处
  ];
  const s = solve(state);
  check('端点悬空时电流为零', s.sourceI, 0, 1e-6);
  // 把它吸回电池负极 -> 恢复导电
  state.wires[1].to = { cid: b.id, pi: 1 };
  check('吸附回接线柱后恢复导电', solve(state).sourceI, 0.49, 0.05);
}
// 10. 滑动变阻器四接线柱：A+C 一上一下，滑片左移电阻变小
{
  const b = comp('battery', { voltage: 3 }), rh = comp('rheostat', { maxR: 20, pos: 0.5 });
  setup([b, rh], [[b, 0, rh, 2], [rh, 0, b, 1]]); // 电池+ -> C(上)，A(下) -> 电池-
  rh.props.pos = 0.2; const i1 = solve(state).sourceI;
  rh.props.pos = 0.8; const i2 = solve(state).sourceI;
  check('A+C 左移电阻变小电流变大', i1 / i2, 4, 0.06);
  check('A+C 接入阻值约等于最大阻值×滑片位置', 3 / i1 - 0.11, 4, 0.08);
}
// 11. B+C 一上一下：方向相反
{
  const b = comp('battery', { voltage: 3 }), rh = comp('rheostat', { maxR: 20, pos: 0.5 });
  setup([b, rh], [[b, 0, rh, 1], [rh, 2, b, 1]]); // B(下) + C(上)
  rh.props.pos = 0.2; const i1 = solve(state).sourceI;
  rh.props.pos = 0.8; const i2 = solve(state).sourceI;
  check('B+C 左移电阻变大电流变小', i1 / i2, 0.25, 0.06);
}
// 12. A+B 两下、C+D 两上：都不可调
{
  const b = comp('battery', { voltage: 3 }), rh = comp('rheostat', { maxR: 20, pos: 0.5 });
  setup([b, rh], [[b, 0, rh, 0], [rh, 1, b, 1]]); // A+B 整根电阻丝
  rh.props.pos = 0.2; const i1 = solve(state).sourceI;
  rh.props.pos = 0.8; const i2 = solve(state).sourceI;
  check('A+B 两下是定值电阻', i1, i2, 0.001);
  check('A+B 阻值约等于最大阻值', 3 / i1 - 0.11, 20, 0.08);
  setup([b, rh], [[b, 0, rh, 2], [rh, 3, b, 1]]); // C+D 金属杆
  rh.props.pos = 0.2; const i3 = solve(state).sourceI;
  rh.props.pos = 0.8; const i4 = solve(state).sourceI;
  check('C+D 两上近似导线不受滑片影响', i3, i4, 0.001);
  check('C+D 电流很大近似短路', i3 > 10 ? 1 : 0, 1, 0);
}
console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
