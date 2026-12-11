const fs = require('fs');
const h = fs.readFileSync('串并联电路-实验台.html', 'utf8');
const s = h.match(/<script>([\s\S]*?)<\/script>/)[1];
let pure = s.split('/* ===================== 绘图 ===================== */')[0];
pure = pure.replace('const x=new Float64Array(N);', "console.log('MATRIX N='+N+' n='+n+' ground='+ground, Array.from(A).map(r=>Array.from(r).map(v=>+v.toFixed(4))));\n  const x=new Float64Array(N);");
pure = pure.replace('return {V,currents', "console.log('X=',Array.from(x),'C=',currents,'V=',V);\n  return {V,currents");
const { TYPES, state, solve } = new Function(pure + '\nreturn {TYPES,state,solve};')();
const b = { id: 'b', type: 'battery', props: { voltage: 3 } };
const r = { id: 'r', type: 'resistor', props: { res: 6 } };
state.comps = [b, r];
state.wires = [
  { from: { cid: 'b', pi: 0 }, to: { cid: 'r', pi: 0 } },
  { from: { cid: 'r', pi: 1 }, to: { cid: 'b', pi: 1 } }
];
console.log('RESULT', solve().sourceI);
