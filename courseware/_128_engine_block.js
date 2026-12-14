/* ==========================================================================
 * 第一百二十八节 · 17.1 两条电学探究与 19.1 保险丝作用（内核层）
 * 教材边界：控制变量、闭合开关前滑片置最大阻值、换电阻后重新调滑片保持电压不变；
 * 保险丝串联在被保护电路中，电流较大时先熔断并切断电路。低压模型不仿真实接市电。
 * 6 V／12 V、电阻档位、1 A 熔断模型与升温时间均为课堂示意量，不是教材实测阈值。
 * ========================================================================== */
const F128_TEXTBOOK=Object.freeze({
  currentVoltage:'17.1 实验「探究电流与电压的关系」：使用同一定值电阻，连接电路时开关断开，闭合开关前滑片放在滑动变阻器最大阻值处；闭合后移动滑片，改变定值电阻两端电压，记录多组 U、I，再由学生归纳关系。',
  currentResistance:'17.1 实验「探究电流与电阻的关系」：断开开关更换定值电阻；每次更换后重新移动滑片，使电压表示数恢复到原来的控制电压，再记录 R、I。不同电阻的记录必须处于同一控制电压，不能直接拿换电阻后的读数作比较。',
  fuseAction:'19.1「安全用电」保险丝作用演示：保险丝串联在被保护电路中；电流较大时，铅锑合金保险丝因电阻较大、熔点较低而先熔断，自动切断电路。本页用 12 V 低压模型，排除故障并断电后才能更换保险丝，不让学生仿真实接 220 V 市电。'
});
const F128_RULE=Object.freeze({
  currentVoltage:'保持定值电阻不变，只移动滑片改变 U；多组记录与 I—U 图由学生分析，本页不代写结论。',
  currentResistance:'控制电压不变；换电阻后的「重新调滑片」是必须真实完成的操作，未调回控制电压的记录不能进入结论。',
  fuseAction:'先观察正常供电，再观察过流熔断、用电器停止与电流归零；排除故障前不能一键恢复供电。'
});
const F128_DEMO='课堂示意：电源、电阻档位、电表读数、1 A 熔断模型与升温时间不是教材给的实测数据；动画不替代真实电路实验，市电不可自行拆接。';
const F128_STEPS=Object.freeze({
  currentVoltage:Object.freeze({safe:'① 断开开关·滑片最大',measure:'② 闭合后移动滑片测多组',judge:'③ 根据记录自己写结论'}),
  currentResistance:Object.freeze({safe:'① 断开开关·滑片最大',measure:'② 调控制电压并记录',change:'③ 断电更换定值电阻',adjust:'④ 重新调回同一电压',judge:'⑤ 根据记录自己写结论'}),
  fuseAction:Object.freeze({normal:'① 正常通电观察',overload:'② 并入负载造成过流',blown:'③ 观察熔断与断路',clear:'④ 断电排故并换保险丝',judge:'⑤ 根据两组现象写结论'})
});
const F128_DEFAULTS=Object.freeze({
  currentVoltage:Object.freeze({step:'safe',on:false,safe:false,slide:1,R:10}),
  currentResistance:Object.freeze({step:'safe',on:false,safe:false,slide:1,R:5,targetU:3,tuned:false}),
  fuseAction:Object.freeze({step:'normal',on:false,load:'normal',heat:0,blown:false,observedBlown:false,replaced:false})
});
/* 〔用户提供的外部作品源码·中〕参考其 5／10／15／20 Ω 可换电阻与实时读数；
 * 不照搬它自动断开开关的代替操作，也不照搬一键印出正比／反比结论。 */
const F128_RESISTORS=Object.freeze([5,10,15,20]);
const F128_SUPPLY=Object.freeze({exploreE:6,rheostatMax:20,exploreR:10,targetU:3,fuseE:12,fuseNormalR:24,fuseExtraR:6,fuseRating:1,fuseHeatRate:0.22});
function f128Params(kind,p){
  p=p||{};const D=F128_DEFAULTS[kind]||{},steps=F128_STEPS[kind]||{};
  const q=Object.assign({},D,{step:pick(steps,p.step,D.step),on:!!p.on});
  if(kind==='currentVoltage'){q.safe=!!p.safe;q.slide=clamp(num(p.slide,1),0,1);q.R=F128_SUPPLY.exploreR}
  if(kind==='currentResistance'){q.safe=!!p.safe;q.slide=clamp(num(p.slide,1),0,1);
    q.R=F128_RESISTORS.indexOf(Number(p.R))>=0?Number(p.R):5;q.targetU=F128_SUPPLY.targetU;q.tuned=!!p.tuned}
  if(kind==='fuseAction'){q.load=pick({normal:'正常负载',overload:'过流故障'},p.load,'normal');
    q.heat=clamp(num(p.heat,0),0,1);q.blown=!!p.blown||q.heat>=1;
    q.observedBlown=!!p.observedBlown;q.replaced=!!p.replaced}
  return q;
}
function f128Base(kind,q,extra){
  const rig=Object.assign({canRun:false},extra&&extra.rig||{});
  return Object.assign({kind,...q,ruleText:F128_RULE[kind],textbook:F128_TEXTBOOK[kind],demo:F128_DEMO,
    stepName:F128_STEPS[kind][q.step],statusText:extra&&extra.status||'',motion:null},extra,{rig});
}
function f128ExploreCircuit(q){
  const Rvar=f(q.slide*F128_SUPPLY.rheostatMax,3),closed=q.on;
  const I=closed?F128_SUPPLY.exploreE/(q.R+Rvar):0,U=I*q.R;
  return {Rvar,I:f(I,3),U:f(U,3),E:F128_SUPPLY.exploreE,closed};
}
function currentVoltageFrame(p){
  const q=f128Params('currentVoltage',p),c=f128ExploreCircuit(q);
  const status=!q.safe?'先保持开关断开，确认滑片在最大阻值处，再点画面开关闭合。':!q.on?'滑片已在最大阻值处；点画面开关闭合电路。':`定值电阻保持 ${q.R} Ω 不变；拖动滑片，每换一个位置读一组 U、I。`;
  return f128Base('currentVoltage',q,{...c,status,rig:{...c,recordOk:q.on&&q.safe,recordMsg:!q.safe?'先完成闭合前的最大阻值检查。':'先点画面开关闭合电路，再记录 U、I。',flow:q.on?1:0,title:'同一定值电阻 · 只改滑片位置'}});
}
function currentResistanceFrame(p){
  const q=f128Params('currentResistance',p),c=f128ExploreCircuit(q),atTarget=q.on&&Math.abs(c.U-q.targetU)<=0.025;
  const status=!q.on?(q.step==='change'?'开关已断开：点画面上方的电阻卡更换；换完闭合开关，还不能直接记录。':'先断电，再闭合开关并拖滑片，把电压调到本课控制值。'):!q.tuned||!atTarget?`换电阻后必须重新拖滑片，使电压表示数回到 ${q.targetU.toFixed(2)} V；现在不能直接记录。`:`电压已调回 ${q.targetU.toFixed(2)} V，可记录 R=${q.R} Ω、I=${c.I.toFixed(3)} A。`;
  return f128Base('currentResistance',q,{...c,targetU:q.targetU,atTarget,status,rig:{...c,atTarget,recordOk:q.on&&q.safe&&q.tuned&&atTarget,recordMsg:!q.on?'先闭合开关并调滑片。':'换电阻后必须重新拖滑片，把电压调回 '+q.targetU.toFixed(2)+' V 再记录。',flow:q.on?1:0,title:'每次只换电阻 · 电压必须调回同一值'}});
}
function fuseActionFrame(p){
  const q=f128Params('fuseAction',p),H=F128_SUPPLY;
  const loadR=q.load==='normal'?H.fuseNormalR:f(H.fuseNormalR*H.fuseExtraR/(H.fuseNormalR+H.fuseExtraR),3);
  const closed=q.on&&!q.blown,I=closed?H.fuseE/loadR:0;
  const over=closed&&I>H.fuseRating,blown=q.blown;
  const status=blown?'保险丝已熔断：虽然电源开关仍可保持闭合，熔断处已经断路，电流为 0，用电器停止工作。':q.on?(over?'电流超过本模型的保险丝承受范围，保险丝正在发热；观察熔丝与灯泡。':'正常供电：电流通过保险丝和用电器，可记正常组。'):'点画面开关通电；过流熔断后先断电、撤掉故障负载，再点保险丝更换。';
  return f128Base('fuseAction',q,{I:f(I,3),U:closed?H.fuseE:0,loadR,closed,over,status,rig:{closed,I:f(I,3),U:closed?H.fuseE:0,loadR,over,heat:q.heat,blown,observedBlown:q.observedBlown,recordOk:(q.on&&!blown&&q.load==='normal'&&I>0)||(blown&&q.observedBlown),recordMsg:blown?'还没实际观察到熔断过程，不能把内核终态当记录。':'先在正常负载下闭合开关记一组，再做过流熔断对照。',title:'12 V 低压安全演示 · 保险丝串联在电路中'}});
}
function f128Records(rec,kind){return (rec||[]).filter(r=>r&&r.kind===kind&&r.observed)}
function currentVoltageConclusionReady(rec){const r=f128Records(rec,'currentVoltage');return r.length>=3&&new Set(r.map(x=>x.R)).size===1&&new Set(r.map(x=>Number(x.U).toFixed(2))).size>=3}
function currentResistanceConclusionReady(rec){const r=f128Records(rec,'currentResistance');return r.length>=3&&new Set(r.map(x=>x.R)).size>=3&&r.every(x=>x.tuned&&Math.abs(Number(x.U)-Number(x.targetU))<=0.025)}
function fuseActionConclusionReady(rec){const r=f128Records(rec,'fuseAction');return r.some(x=>x.phase==='normal'&&Number(x.I)>0)&&r.some(x=>x.phase==='blown'&&x.blown&&Number(x.I)===0)}
const F128_FRAMES=Object.freeze({currentVoltage:currentVoltageFrame,currentResistance:currentResistanceFrame,fuseAction:fuseActionFrame});
const F128_KEYS=Object.freeze(Object.keys(F128_FRAMES));
const F128_READY=Object.freeze({currentVoltage:currentVoltageConclusionReady,currentResistance:currentResistanceConclusionReady,fuseAction:fuseActionConclusionReady});
Object.assign(FRAMES,F128_FRAMES);
const F128_API=Object.freeze({F128_TEXTBOOK,F128_RULE,F128_DEMO,F128_STEPS,F128_DEFAULTS,F128_RESISTORS,F128_SUPPLY,F128_FRAMES,F128_KEYS,F128_READY,f128Params,f128ExploreCircuit,currentVoltageFrame,currentResistanceFrame,fuseActionFrame,currentVoltageConclusionReady,currentResistanceConclusionReady,fuseActionConclusionReady});
