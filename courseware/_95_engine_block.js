/* ==========================================================================
 * 第九十五节 · 九全第十六章《电压 电阻》六条课本演示
 * --------------------------------------------------------------------------
 * 教材依据：〔教材规范性·人教版 2024 九全 16.1 图 16.1-2／16.2 两个实验／
 * 16.3 图 16.3-1 演示／16.4 想想做做图 16.4-1 与「实验 练习使用滑动变阻器」，
 * 电子课本原文、教材配套课件／教案／学案多来源一致，强〕
 * 参考对标：〔厂商作品页面·seesciencelab.com/series-parallel-circuit、
 * /ohms-law、/electric-power，经验总结，中〕只借三只电压表／换规格多次测量／
 * 电压表并联与试触／滑片连续调节与「一上一下」接法／理想电表与灯丝电阻不变
 * 的免责写法；不照搬自由搭建工具、电路故障判断页、I-U 图像实验室与题库。
 * 〔本项目工程判断·弱〕电池内阻、灯丝电阻、铜丝／镍铬合金丝／铅笔芯／变阻器
 * 的阻值、电表指针角、小点密度、动画时长均为课堂示意量，不是教材给的实测数据。
 * 第九十六节续接 16.3「探究影响导体电阻大小的因素」：〔教材规范性·人教版 2024 九全
 * 16.3 教材配套课件／教案／教学设计多来源一致，强〕四段合金丝按控制变量分三组对照，
 * 用电流表示数（或小灯泡亮度）间接判断电阻大小属转换法，教材只给定性结论、不给公式；
 * 〔本项目工程判断·弱〕四段丝的电阻由 R∝L/S 的示意模型算，不是教材给的实测数据。
 * ========================================================================== */
const F95_TEXTBOOK=Object.freeze({
  batteryCompare:'16.1《电压》图 16.1-2 想想做做：两节干电池、一个小灯泡、一个开关和导线，'
    +'第一次用一节干电池做电源，第二次用两节干电池做电源，观察小灯泡的亮度；'
    +'一节电池时灯较暗、两节串联时灯较亮。电源给用电器两端提供电压，电压使自由电荷定向移动形成电流；'
    +'电压表要并联在被测电路两端，「+」接线柱靠近电源正极，被测电压不能超过量程。',
  seriesVoltage:'16.2《串、并联电路中电压的规律》实验「探究串联电路用电器两端电压与电源电压的关系」：'
    +'把电压表分别并联在 L1 两端（AB）、L2 两端（BC）、电源两端（AC），测出 U1、U2、U 并记入表格；'
    +'换上规格不同的小灯泡，再次测量；分析数据得串联电路中电源两端电压等于各用电器两端电压之和。',
  parallelVoltage:'16.2《串、并联电路中电压的规律》实验「探究并联电路各支路电压与电源电压的关系」：'
    +'把电压表分别并联在 L1 两端、L2 两端、电源两端，测出 U1、U2、U 并记入表格；'
    +'换用不同规格的小灯泡、改变电源电压，多做几次；得并联电路中各支路用电器两端电压与电源两端电压相等。',
  compareBulb:'16.3《电阻》演示「比较小灯泡的亮度」（图 16.3-1）：把长短、粗细相同的铜丝和'
    +'镍铬合金（或锰铜）丝分别接入电路，闭合开关，观察电路中小灯泡的亮度；'
    +'电路中可再串联一只电流表。接铜丝时电流较大、灯较亮，接镍铬合金丝时电流较小、灯较暗；'
    +'导体在导电的同时对电流有阻碍作用，不同导体阻碍作用不同，用电阻表示这种性质。',
  useRheostat:'16.4《变阻器》实验「练习使用滑动变阻器」：① 观察结构（A、B 接电阻丝两端，'
    +'C、D 接金属杆，P 是滑片；与滑片接触处绝缘层被刮去）；② 与用电器串联，按图 16.4-3 连接，'
    +'闭合开关观察电路是否接通；③ 移动滑片，观察电流表示数或小灯泡亮度变化，想一想要使灯由暗变亮'
    +'滑片向哪边移、接通前滑片放在什么位置；④ 用滑动变阻器控制定值电阻两端的电压。'
    +'使用前应把电阻调到最大，通过调节其电阻来改变电路中的电流。',
  pencilDimmer:'16.4《变阻器》想想做做「用铅笔芯控制小灯泡的亮度」（图 16.4-1）：'
    +'选取一根自动铅笔芯照图连接电路，使铅笔芯一端的夹子固定，移动另一端的夹子，观察小灯泡的亮度；'
    +'随着夹子移动，亮度连续变化，接入电路中的铅笔芯越短，电阻越小，小灯泡越亮。'
    +'通过改变接入电路中导体的长度可以改变电阻大小，从而改变电路中的电流；能改变接入电阻大小的元件叫变阻器。',
  resistanceFactors:'16.3《电阻》探究「影响导体电阻大小的因素」：器材有电源、开关、电流表、'
    +'小灯泡、导线和规格不同的镍铬合金丝与锰铜合金丝；用同一个电源保持导体两端电压不变，'
    +'通过观察电流表的示数（转换法）间接比较电阻大小，再用控制变量法逐组研究：① 控制长度和'
    +'横截面积相同、只换材料；② 控制材料和横截面积相同、只换长度；③ 控制材料和长度相同、'
    +'只换横截面积。把每次接入的导线、长度、横截面积与电流记入表格，由数据自己分析论证。'
});
const F95_RULE=Object.freeze({
  batteryCompare:'电压是使自由电荷定向移动形成电流的原因，电源给用电器两端提供电压；'
    +'串联电池组两端电压等于各节电池电压之和。同一灯泡两端电压越高，通过的电流越大、实际功率越大、灯越亮。'
    +'电压单位伏特（V）；电压表并联在被测电路两端。',
  seriesVoltage:'串联电路中电源两端电压等于各用电器两端电压之和：U = U1 + U2。'
    +'规格不同时两灯分得的电压不相等，但相加仍等于 U；换用不同规格灯泡多次测量是为了避免偶然性、使结论具有普遍性。'
    +'电压表要与被测电路并联，电流从「+」接线柱流入，不知道大小时先用大量程试触。',
  parallelVoltage:'并联电路中各支路用电器两端电压与电源两端电压相等：U = U1 = U2。'
    +'换不同规格灯泡、改变电源电压再做几次，这一关系仍成立；电压表要与被测电路并联，并用试触法选量程。',
  compareBulb:'导体在导电的同时对电流有阻碍作用，不同导体的阻碍作用不同，用电阻 R 表示，单位欧姆（Ω）。'
    +'长短粗细相同时，铜丝的阻碍小、电流大、灯较亮，镍铬合金丝的阻碍大、电流小、灯较暗；'
    +'用灯的亮度或电流大小来判断电阻大小是转换法。电阻是导体本身的性质，与外加电压、电流无关。',
  useRheostat:'滑动变阻器靠改变接入电路中电阻丝的长度来改变电阻，要「一上一下」接入并与用电器串联；'
    +'闭合开关前应把滑片放在阻值最大处以保护电路。滑片使接入电阻变小时电流变大、灯变亮、'
    +'与它串联的用电器两端电压变大；铭牌上的最大电阻与允许通过的最大电流不能超限。',
  pencilDimmer:'接入电路中的铅笔芯越短，电阻越小，电流越大，小灯泡越亮；亮度随夹子移动连续变化。'
    +'改变接入导体的长度就能改变电阻，进而改变电流，这正是滑动变阻器的原理。',
  resistanceFactors:'电阻是导体本身的一种性质，与材料、长度、横截面积有关：材料和横截面积相同时，'
    +'导体越长电阻越大；材料和长度相同时，横截面积越大电阻越小；长度和横截面积相同时，'
    +'材料不同电阻不同。用电流表示数或小灯泡亮度间接比较电阻是转换法，逐组研究用控制变量法；'
    +'用同一个电源是为了保持导体两端电压不变。教材只给定性结论，不给电阻定律公式与实测数据。'
});
const F95_VOLTMETER_NOTE='电压表与被测电路并联，电流从「+」接线柱流入，不知道大小时先用大量程试触；连接电路时开关应断开。';
const F95_DEMO='课堂示意（尺寸、电表指针角度、灯丝电阻不变与理想电表均为模型假设；'
  +'铜丝／镍铬合金丝／铅笔芯／变阻器阻值是示意量，不是教材给的实测数据；'
  +'实际灯丝电阻随温度升高而变大，真实测量数据会略有不同）';

/* -------------------- 一、统一电路模型：同一份串联公式给六课用 -------------------- */
const F95_BATTERY=Object.freeze({cellE:1.5,Rs:F94_BATTERY.Rs});
const F95_LAMP=Object.freeze({R:bulbRes('2.5'),name:'2.5 V 小灯泡'});
const F95_WIRE=Object.freeze({
  copper:{name:'铜丝',res:0.5},nickel:{name:'镍铬合金丝',res:10}
});
const F95_RHEO=Object.freeze({maxR:20,maxI:1,name:'20 Ω 1 A 滑动变阻器'});
const F95_PENCIL=Object.freeze({maxR:12,name:'自动铅笔芯'});
/* ---- 第九十六节续接：16.3 探究影响导体电阻大小的因素 ---- */
/* 四段合金丝：A 锰铜、B/C/D 镍铬；L、S 是相对倍数，R 由 R=ρ·L/S 的示意模型算。
 * A↔B 只换材料，B↔D 只换长度，B↔C 只换横截面积，正好对上教材三组控制变量。 */
const F96_RESIST_NOTE='电源、开关、电流表、小灯泡与待测合金丝串联；连接电路时开关应断开，'
  +'每次只换一段合金丝、其余条件保持不变，用同一个电源保持导体两端电压不变。';
const F96_SAMPLES=Object.freeze({
  A:{name:'A 锰铜',mat:'锰铜',L:1,S:1,rho:0.44},
  B:{name:'B 镍铬',mat:'镍铬合金',L:1,S:1,rho:4.4},
  C:{name:'C 镍铬',mat:'镍铬合金',L:1,S:2,rho:4.4},
  D:{name:'D 镍铬',mat:'镍铬合金',L:2,S:1,rho:4.4}
});
Object.keys(F96_SAMPLES).forEach(k=>{const w=F96_SAMPLES[k];w.key=k;w.R=f(w.rho*w.L/w.S,3);
  w.spec=w.mat+'，L='+w.L+'，S='+w.S;});
const F96_GROUPS=Object.freeze({
  material:{name:'① 材料',pair:['A','B'],what:'长度、横截面积相同，只换材料'},
  length:{name:'② 长度',pair:['B','D'],what:'材料、横截面积相同，只换长度'},
  area:{name:'③ 横截面积',pair:['B','C'],what:'材料、长度相同，只换横截面积'}
});
function f96SampleR(key){return (F96_SAMPLES[key]||F96_SAMPLES.B).R}
function f96Chain(sample){
  return f95SeriesChain(F94_BATTERY.E,[
    {key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R},
    {key:'wire',name:F96_SAMPLES[sample].name,R:f96SampleR(sample)}]);
}
/* 亮度比例用「接 A 时灯的功率」当参照，四段丝共用一把尺，画法只读比例。 */
const F96_PMAX=f96Chain('A').parts[0].P;
const F95_CHAIN_STEP=1.8;   /* 每个教材阶段的连播时长（秒），静态阶段与可动阶段同长 */
const F95_MOTION_DURATION=Object.freeze({
  batteryCompare:2.6,seriesVoltage:2.6,parallelVoltage:2.6,
  compareBulb:2.8,useRheostat:3.0,pencilDimmer:3.0,resistanceFactors:2.8
});
/* 串链一份公式：E → I → 各段电压 Uj=I·Rj 与各段功率 Pj=I²·Rj；亮度只从 P 推。 */
function f95SeriesChain(E,parts){
  const Rs=F95_BATTERY.Rs,total=Rs+parts.reduce((s,x)=>s+num(x.R,0),0);
  const I=E/total,U=f(E-I*Rs,3);
  return {E:f(E,3),I:f(I,3),U,total:f(total,3),
    parts:parts.map(x=>({key:x.key,name:x.name,R:f(x.R,3),U:f(I*x.R,3),P:f(I*I*x.R,3)}))};
}
/* 电压规律沿用第九十四节同一份理想电路模型，只是电源电压可调（16.2 要求换电源再做）。 */
function f95VoltageCircuit(kind,specKey,E){
  const spec=F94_SPECS[specKey]||F94_SPECS.same;
  const R1=bulbRes(spec.bulbs[0]),R2=bulbRes(spec.bulbs[1]);
  const e=num(E,F94_BATTERY.E),Rs=F94_BATTERY.Rs;
  if(kind==='parallelVoltage'){
    const Rp=R1*R2/(R1+R2),I=e/(Rs+Rp),U=e-I*Rs;
    return {kind,spec:specKey,E:f(e,3),R1,R2,I:f(I,3),U1:f(U,3),U2:f(U,3),U:f(U,3),
      UAt:f(U,3),equation:'U = U1 = U2',sumU1U2:f(U1(I,R1)+U2(I,R2),3)};
  }
  const I=e/(Rs+R1+R2),U=e-I*Rs;
  return {kind,spec:specKey,E:f(e,3),R1,R2,I:f(I,3),
    U1:f(I*R1,3),U2:f(I*R2,3),U:f(U,3),UAt:f(U,3),
    equation:'U = U1 + U2',sumU1U2:f(U1(I,R1)+U2(I,R2),3)};
}
function f95LampRatio(P,Pmax){return f(num(P,0)/(num(Pmax,0)||1),3)}

/* -------------------- 二、六课的教材阶段表（连播就按它一阶段接一阶段走） -------------------- */
const F95_STEPS=Object.freeze({
  batteryCompare:{one:'① 接一节干电池',two:'② 接两节干电池',measure:'③ 电压表测电源两端',judge:'④ 自己写结论'},
  seriesVoltage:{design:'① 设计电路（开关断开）',u1:'② 测 L1 两端 U1',u2:'③ 测 L2 两端 U2',
    u:'④ 测电源两端 U',change:'⑤ 换不同规格灯泡再测',judge:'⑥ 自己写结论'},
  parallelVoltage:{design:'① 设计电路（开关断开）',u1:'② 测 L1 支路 U1',u2:'③ 测 L2 支路 U2',
    u:'④ 测电源两端 U',change:'⑤ 换规格／换电源再测',judge:'⑥ 自己写结论'},
  compareBulb:{connect:'① 断开开关接铜丝',copper:'② 闭合看灯与电流表',
    nickel:'③ 换成镍铬合金丝',compare:'④ 两次对比',judge:'⑤ 自己写结论'},
  useRheostat:{observe:'① 观察结构',connect:'② 串联接入（阻值最大）',
    dim:'③ 移滑片由暗变亮',control:'④ 控制定值电阻电压',judge:'⑤ 自己写结论'},
  pencilDimmer:{fix:'① 固定一端夹子',move:'② 移动另一端夹子',
    judge:'③ 自己写结论'},
  resistanceFactors:{design:'① 设计电路、看清四段合金丝',material:'② 只换材料（A 与 B）',
    length:'③ 只换长度（B 与 D）',area:'④ 只换横截面积（B 与 C）',
    judge:'⑤ 记录数据，自己写结论'}
});
/* 每阶段的默认参数：连播按这一串顺序推进，控件／步骤条／状态栏／读数跟着同一份帧走。 */
const F95_CHAIN=Object.freeze({
  batteryCompare:[
    {step:'one',p:{cells:1}},{step:'two',p:{cells:2}},
    {step:'measure',p:{cells:2}},{step:'judge',p:{cells:2}}],
  seriesVoltage:[
    {step:'design',p:{spec:'same',point:'u1',E:'3'}},{step:'u1',p:{spec:'same',point:'u1',E:'3'}},
    {step:'u2',p:{spec:'same',point:'u2',E:'3'}},{step:'u',p:{spec:'same',point:'u',E:'3'}},
    {step:'change',p:{spec:'different',point:'u1',E:'3'}},{step:'judge',p:{spec:'different',point:'u',E:'3'}}],
  parallelVoltage:[
    {step:'design',p:{spec:'same',point:'u1',E:'3'}},{step:'u1',p:{spec:'same',point:'u1',E:'3'}},
    {step:'u2',p:{spec:'same',point:'u2',E:'3'}},{step:'u',p:{spec:'same',point:'u',E:'3'}},
    {step:'change',p:{spec:'different',point:'u1',E:'1.5'}},{step:'judge',p:{spec:'different',point:'u',E:'4.5'}}],
  compareBulb:[
    {step:'connect',p:{wire:'copper'}},{step:'copper',p:{wire:'copper'}},
    {step:'nickel',p:{wire:'nickel'}},{step:'compare',p:{wire:'nickel'}},
    {step:'judge',p:{wire:'nickel'}}],
  useRheostat:[
    {step:'observe',p:{slide:'1',mode:'lamp'}},{step:'connect',p:{slide:'1',mode:'lamp'}},
    {step:'dim',p:{slide:'0.1',mode:'lamp'}},{step:'control',p:{slide:'0.45',mode:'resistor'}},
    {step:'judge',p:{slide:'0.45',mode:'resistor'}}],
  pencilDimmer:[
    {step:'fix',p:{clip:'1'}},{step:'move',p:{clip:'0.15'}},{step:'judge',p:{clip:'0.15'}}],
  resistanceFactors:[
    {step:'design',p:{sample:'A'}},{step:'material',p:{sample:'B'}},
    {step:'length',p:{sample:'D'}},{step:'area',p:{sample:'C'}},
    {step:'judge',p:{sample:'C'}}]
});
function f95ChainOf(kind){return F95_CHAIN[kind]||[]}
function f95ChainDuration(kind){return f95ChainOf(kind).length*F95_CHAIN_STEP}
function f95ChainAt(kind,u){
  const arr=f95ChainOf(kind),dur=f95ChainDuration(kind);
  const uu=clamp(num(u,0),0,dur);
  const idx=Math.min(arr.length-1,Math.floor(uu/F95_CHAIN_STEP));
  const local=f((uu-idx*F95_CHAIN_STEP)/F95_CHAIN_STEP,3);
  return {u:uu,duration:dur,index:idx,count:arr.length,phase:local,
    stepKey:arr[idx].step,params:arr[idx].p,done:uu>=dur};
}
const F95_VPOINTS=Object.freeze({
  seriesVoltage:{u1:'L1 两端（AB）',u2:'L2 两端（BC）',u:'电源两端（AC）'},
  parallelVoltage:{u1:'L1 支路两端',u2:'L2 支路两端',u:'电源两端'}
});
const F95_ES=Object.freeze({'1.5':'一节干电池 1.5 V','3':'两节干电池 3 V','4.5':'三节干电池 4.5 V'});

/* -------------------- 三、六套规则帧（一帧一份，静止帧不带 motion） -------------------- */
function f95Common(kind,q,extra){
  return {kind,...q,...extra,ruleText:F95_RULE[kind],textbook:F95_TEXTBOOK[kind],demo:F95_DEMO,
    stepName:F95_STEPS[kind][q.step],motion:null};
}
function batteryCompareParams(p){
  p=p||{};const step=pick(F95_STEPS.batteryCompare,p.step,'one');
  return {step,cells:pick({1:1,2:2},p.cells,1),flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
function batteryCompareFrame(p){
  const q=batteryCompareParams(p),E=q.cells*F95_BATTERY.cellE;
  const c=f95SeriesChain(E,[{key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R}]);
  const lamp=c.parts[0],Pmax=f95SeriesChain(2*F95_BATTERY.cellE,[{key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R}]).parts[0].P;
  const volt=q.step==='measure'||q.step==='judge';
  const rig={cells:q.cells,E:c.E,I:c.I,U:c.U,P:lamp.P,ratio:f95LampRatio(lamp.P,Pmax),
    volt,voltU:volt?f(E/4.5,3):0,flowU:0,flowMode:q.flowMode,
    canRun:q.step!=='judge',from:{flowU:0,ratio:0,voltU:0}};
  const status=q.step==='one'?'① 接一节干电池（1.5 V）：灯较暗，I='+c.I.toFixed(2)+' A，灯泡功率 '+lamp.P.toFixed(2)+' W（示意量）。'
    :q.step==='two'?'② 改接两节串联干电池（3 V）：灯变亮，I='+c.I.toFixed(2)+' A，灯泡功率 '+lamp.P.toFixed(2)+' W（示意量）。'
    :q.step==='measure'?'③ 电压表并联在电源两端：U='+E.toFixed(1)+' V，等于两节电池电压之和（示意量）。'
    :'④ 先看记录表里一节／两节两组数据，再自己写结论；这里不印答案。';
  return f95Common('batteryCompare',q,{...q,E,circuit:c,lampP:lamp.P,U:E,I:c.I,
    cells:q.cells,statusText:status,rig});
}
function voltageParams(p,kind){
  p=p||{};const step=pick(F95_STEPS[kind],p.step,'design');
  return {kind,step,spec:pick(F94_SPECS,p.spec,'same'),point:pick(F95_VPOINTS[kind],p.point,'u1'),
    E:pick(F95_ES,p.E,'3'),flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
function voltageFrame(p,kind){
  const q=voltageParams(p,kind),design=q.step==='design',judge=q.step==='judge';
  const c=f95VoltageCircuit(kind,q.spec,Number(q.E));
  const UAt=q.point==='u1'?c.U1:(q.point==='u2'?c.U2:c.U);
  const rig={spec:q.spec,E:Number(q.E),point:q.point,flowMode:q.flowMode,
    U1:c.U1,U2:c.U2,U:c.U,UAt,sumU1U2:c.sumU1U2,equation:c.equation,
    design,judge,flowU:0,voltU:0,canRun:!design&&!judge,
    from:{flowU:0,voltU:0}};
  const pos=F95_VPOINTS[kind][q.point];
  const status=design?'① 设计电路：'+F95_VOLTMETER_NOTE
    :judge?'⑥ 先看记录表里的多组数据，再自己写结论；别只测一次、也别只用相同规格的灯泡。'
      :'电压表并联在'+pos+'：U'+({u1:'1',u2:'2',u:''}[q.point])+' = '+UAt.toFixed(2)+' V；'
        +'电源 '+q.E+' V，规格'+(q.spec==='different'?'不同':'相同')+'。'+c.equation+'（示意量）';
  return f95Common(kind,q,{...q,circuit:c,UAt,U1:c.U1,U2:c.U2,U:c.U,sumU1U2:c.sumU1U2,
    equation:c.equation,statusText:status,rig});
}
function seriesVoltageFrame(p){return voltageFrame(p,'seriesVoltage')}
function parallelVoltageFrame(p){return voltageFrame(p,'parallelVoltage')}
function compareBulbParams(p){
  p=p||{};const step=pick(F95_STEPS.compareBulb,p.step,'copper');
  return {step,wire:pick(F95_WIRE,p.wire,'copper'),flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
function compareBulbFrame(p){
  const q=compareBulbParams(p),w=F95_WIRE[q.wire],E=F94_BATTERY.E;
  const c=f95SeriesChain(E,[{key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R},
    {key:'wire',name:w.name,R:w.res}]);
  const lamp=c.parts[0],wire=c.parts[1];
  const hot=f95SeriesChain(E,[{key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R},
    {key:'wire',name:F95_WIRE.copper.name,R:F95_WIRE.copper.res}]).parts[0].P;
  const closed=q.step!=='connect';
  const rig={wire:q.wire,wireName:w.name,Rwire:w.res,closed,I:closed?c.I:0,
    P:closed?lamp.P:0,ratio:closed?f95LampRatio(lamp.P,hot):0,
    Uwire:closed?wire.U:0,flowU:0,flowMode:q.flowMode,
    canRun:closed&&q.step!=='judge',from:{flowU:0,ratio:0,I:0}};
  const status=q.step==='connect'?'① 开关断开，把长短、粗细相同的铜丝接入 A、B 之间；连接电路时开关必须断开。'
    :q.step==='copper'?'② 闭合开关接铜丝：电流表 '+c.I.toFixed(2)+' A，灯较亮；铜丝对电流的阻碍小（示意量）。'
    :q.step==='nickel'?'③ 换成镍铬合金丝：电流表 '+c.I.toFixed(2)+' A，灯较暗；阻碍大（示意量）。'
    :q.step==='compare'?'④ 两次对比：电源电压不变，只换了接入的导体，灯的亮度与电流表示数都变了（转换法）。'
    :'⑤ 先看记录表里铜丝／镍铬合金丝两组数据，再自己写结论；这里不印答案。';
  return f95Common('compareBulb',q,{...q,circuit:c,I:closed?c.I:0,P:closed?lamp.P:0,
    Rwire:w.res,wireName:w.name,statusText:status,rig});
}
function useRheostatParams(p){
  p=p||{};const step=pick(F95_STEPS.useRheostat,p.step,'dim');
  return {step,slide:clamp(num(p.slide,1),0,1),mode:pick({lamp:'小灯泡',resistor:'定值电阻'},p.mode,'lamp'),
    flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
function useRheostatFrame(p){
  const q=useRheostatParams(p),Rvar=f(q.slide*F95_RHEO.maxR,3),E=F94_BATTERY.E;
  const second=q.mode==='resistor'?{key:'res',name:'定值电阻 10 Ω',R:10}:{key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R};
  const c=f95SeriesChain(E,[second,{key:'rheo',name:F95_RHEO.name,R:Rvar}]);
  const load=c.parts[0],hot=f95SeriesChain(E,[second,{key:'rheo',name:F95_RHEO.name,R:0}]).parts[0].P;
  const closed=q.step!=='observe'&&q.step!=='connect';
  const rig={slide:q.slide,mode:q.mode,Rvar,I:closed?c.I:0,
    P:closed?load.P:0,ratio:closed?f95LampRatio(load.P,hot):0,
    Ures:q.mode==='resistor'&&closed?load.U:0,Uload:closed?load.U:0,
    closed,flowU:0,flowMode:q.flowMode,canRun:q.step==='dim'||q.step==='control',
    from:{slide:1,Rvar:F95_RHEO.maxR,flowU:0,ratio:0}};
  const status=q.step==='observe'?'① 观察结构：A、B 接电阻丝两端，C、D 接金属杆，P 是滑片；与滑片接触处绝缘层被刮去。'
    :q.step==='connect'?'② 与用电器串联、按「一上一下」接线；闭合开关前滑片放在阻值最大处（'+F95_RHEO.maxR+' Ω）保护电路。'
    :q.step==='dim'?'③ 滑片使接入电阻 '+Rvar.toFixed(1)+' Ω，电流 '+c.I.toFixed(2)+' A，'
      +(q.mode==='lamp'?'灯较'+(q.slide<0.5?'亮':'暗'):'定值电阻两端电压 '+load.U.toFixed(2)+' V')+'（示意量）。'
    :q.step==='control'?'④ 调节滑片控制定值电阻两端电压：'+load.U.toFixed(2)+' V，接入电阻 '+Rvar.toFixed(1)+' Ω（示意量）。'
    :'⑤ 先看记录表里的几组滑片位置与读数，再自己写结论；这里不印答案。';
  return f95Common('useRheostat',q,{...q,circuit:c,Rvar,I:closed?c.I:0,
    Ures:q.mode==='resistor'&&closed?load.U:0,statusText:status,rig});
}
function pencilDimmerParams(p){
  p=p||{};const step=pick(F95_STEPS.pencilDimmer,p.step,'move');
  return {step,clip:clamp(num(p.clip,1),0,1),flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
function pencilDimmerFrame(p){
  const q=pencilDimmerParams(p),Rpen=f(q.clip*F95_PENCIL.maxR,3),E=F94_BATTERY.E;
  const c=f95SeriesChain(E,[{key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R},
    {key:'pencil',name:F95_PENCIL.name,R:Rpen}]);
  const lamp=c.parts[0],hot=f95SeriesChain(E,[{key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R},
    {key:'pencil',name:F95_PENCIL.name,R:0}]).parts[0].P;
  const closed=q.step!=='fix';
  const rig={clip:q.clip,Rpen,I:closed?c.I:0,P:closed?lamp.P:0,
    ratio:closed?f95LampRatio(lamp.P,hot):0,closed,flowU:0,flowMode:q.flowMode,
    canRun:q.step==='move',from:{clip:1,Rpen:F95_PENCIL.maxR,flowU:0,ratio:0}};
  const status=q.step==='fix'?'① 一端夹子固定，另一端夹子先放在铅笔芯远端；接通前接入的笔芯最长、电阻最大。'
    :q.step==='move'?'② 移动夹子：接入笔芯越短，电阻 '+Rpen.toFixed(1)+' Ω 越小，电流 '+c.I.toFixed(2)+' A，灯越亮（示意量）。'
    :'③ 先看记录表里几组夹子位置与亮度，再自己写结论；这里不印答案。';
  return f95Common('pencilDimmer',q,{...q,circuit:c,Rpen,I:closed?c.I:0,
    statusText:status,rig});
}
function resistanceFactorsParams(p){
  p=p||{};const step=pick(F95_STEPS.resistanceFactors,p.step,'material');
  return {step,sample:pick(F96_SAMPLES,p.sample,'B'),flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
function resistanceFactorsFrame(p){
  const q=resistanceFactorsParams(p),w=F96_SAMPLES[q.sample];
  const design=q.step==='design',judge=q.step==='judge';
  const c=f96Chain(q.sample),lamp=c.parts[0],wire=c.parts[1];
  const ratio=f95LampRatio(lamp.P,F96_PMAX);
  const rig={sample:q.sample,name:w.name,mat:w.mat,L:w.L,S:w.S,spec:w.spec,
    R:f(w.R,3),I:c.I,P:lamp.P,Uwire:wire.U,ratio,closed:!design,
    design,judge,flowU:0,canRun:!design&&!judge,from:{flowU:0}};
  const grp={material:'材料',length:'长度',area:'横截面积'}[q.step];
  const status=design?'① 设计电路：'+F96_RESIST_NOTE
    :judge?'⑤ 先看记录表里几组导线、长度、横截面积与电流，再自己写结论；这轮不印答案。'
      :'接入 '+w.name+'（'+w.spec+'）：电流 '+c.I.toFixed(2)+' A，电阻 '+w.R.toFixed(2)+' Ω；'
        +(grp?'这一组只换'+grp+'，其余条件不变；':'')+'看电流表示数与灯的亮度（示意量）。';
  return f95Common('resistanceFactors',q,{...q,chain:c,Uwire:wire.U,R:w.R,I:c.I,P:lamp.P,
    statusText:status,ratio,rig});
}
const F95_FRAMES=Object.freeze({batteryCompare:batteryCompareFrame,
  seriesVoltage:seriesVoltageFrame,parallelVoltage:parallelVoltageFrame,
  compareBulb:compareBulbFrame,useRheostat:useRheostatFrame,
  pencilDimmer:pencilDimmerFrame,
  resistanceFactors:resistanceFactorsFrame});
const F95_KEYS=Object.freeze(Object.keys(F95_FRAMES));

/* -------------------- 四、六道结论闸门（做中学「算做完了」的尺） -------------------- */
function f95ConclusionReady(kind,rec,check){
  const rs=Array.isArray(rec)?rec:[];
  return rs.length>=2&&check(rs);
}
function batteryCompareConclusionReady(rec){
  return f95ConclusionReady('batteryCompare',rec,rs=>new Set(rs.map(r=>r.cells)).size>=2);
}
function seriesVoltageConclusionReady(rec){
  return f95ConclusionReady('seriesVoltage',rec,rs=>new Set(rs.map(r=>r.point)).size>=3
    &&new Set(rs.map(r=>r.spec)).size>=2);
}
function parallelVoltageConclusionReady(rec){
  return f95ConclusionReady('parallelVoltage',rec,rs=>new Set(rs.map(r=>r.point)).size>=3
    &&new Set(rs.map(r=>r.E)).size>=2);
}
function compareBulbConclusionReady(rec){
  return f95ConclusionReady('compareBulb',rec,rs=>new Set(rs.map(r=>r.wire)).size>=2);
}
function useRheostatConclusionReady(rec){
  return f95ConclusionReady('useRheostat',rec,rs=>new Set(rs.map(r=>r.slide)).size>=2
    &&rs.some(r=>r.mode==='resistor'||r.modeKey==='resistor'));
}
function pencilDimmerConclusionReady(rec){
  return f95ConclusionReady('pencilDimmer',rec,rs=>new Set(rs.map(r=>r.clip)).size>=2);
}
/* 三组控制变量各要有一组对照：B 是三组共用的基准，另需 A、C、D 里的至少两种。 */
function resistanceFactorsConclusionReady(rec){
  return f95ConclusionReady('resistanceFactors',rec,rs=>{
    const ks=new Set(rs.map(r=>r.sample||r.wire));
    return ks.size>=3&&ks.has('B')&&(ks.has('A')+ks.has('C')+ks.has('D'))>=2;
  });
}

/* -------------------- 五、过程帧：六课各自的动态量与「阶段连播」 -------------------- */
/* 每个动态量都从 from（这一步的起点）插值到静态帧 rig 的终值；
 * ph>=1 时 live=0，动态相位收回静止帧，画面与静止帧逐字同态。 */
const F95_MOTION=Object.freeze({
  batteryCompare:(rig,F,ph,live)=>{
    rig.flowU=rig.canRun?live:0;rig.ratio=f(num(rig.ratio,0)*ph,3);
    rig.voltU=f(num(rig.voltU,0)*ph,3);
  },
  seriesVoltage:(rig,F,ph,live)=>{rig.flowU=rig.canRun?live:0;rig.voltU=f(num(rig.UAt,0)*ph/4.5,3)},
  parallelVoltage:(rig,F,ph,live)=>{rig.flowU=rig.canRun?live:0;rig.voltU=f(num(rig.UAt,0)*ph/4.5,3)},
  compareBulb:(rig,F,ph,live)=>{
    rig.flowU=rig.canRun?live:0;rig.ratio=f(num(rig.ratio,0)*ph,3);
    rig.I=f(num(rig.I,0)*ph,3);
  },
  useRheostat:(rig,F,ph,live)=>{
    rig.flowU=rig.canRun?live:0;
    rig.slide=f(num(F.slide,1)+(num(rig.slide,0)-num(F.slide,1))*ph,3);
    rig.Rvar=f(rig.slide*F95_RHEO.maxR,3);
  },
  pencilDimmer:(rig,F,ph,live)=>{
    rig.flowU=rig.canRun?live:0;
    rig.clip=f(num(F.clip,1)+(num(rig.clip,0)-num(F.clip,1))*ph,3);
    rig.Rpen=f(rig.clip*F95_PENCIL.maxR,3);
  },
  resistanceFactors:(rig,F,ph,live)=>{
    rig.flowU=rig.canRun?live:0;
    rig.I=f(num(rig.I,0)*ph,3);rig.ratio=f(num(rig.ratio,0)*ph,3);
  }
});
Object.assign(FRAMES,F95_FRAMES);
function f95motionFrame(kind,p,u){return f94motionFrame(kind,p,u)}
/* 阶段连播：u 落在第几个教材阶段就播第几段动画，阶段之间参数、控件、
 * 步骤条、状态栏与读数一起换；跑完与最后一阶段的静止帧同态。 */
function f95chainFrame(kind,p,u){
  const A=f95ChainAt(kind,u);
  const q=Object.assign({},p,A.params,{step:A.stepKey});
  const D=f94motionFrame(kind,q,A.phase*f94motionDuration(kind));
  const C={u:A.u,duration:A.duration,index:A.index,count:A.count,phase:A.phase,
    stepKey:A.stepKey,params:A.params,done:A.done};
  return Object.assign({},D,{chain:C,rig:D.rig});
}
function f95ChainParams(kind,u){
  const A=f95ChainAt(kind,u);
  return Object.assign({step:A.stepKey},A.params);
}
/* 手动点步骤条时，参数与这一阶段的配置同源（例如「测 L2 两端」自动把电压表并到 L2）。 */
function f95StepParams(kind,step){
  const a=f95ChainOf(kind);
  const x=a.find(y=>y.step===step);
  return x?Object.assign({step:x.step},x.p):{};
}

const F95_API={F95_TEXTBOOK,F95_RULE,F95_DEMO,F95_VOLTMETER_NOTE,F95_BATTERY,F95_LAMP,
  F95_WIRE,F95_RHEO,F95_PENCIL,F95_STEPS,F95_CHAIN,F95_CHAIN_STEP,F95_MOTION_DURATION,
  F95_MOTION,F95_VPOINTS,F95_ES,F95_FRAMES,F95_KEYS,
  f95SeriesChain,f95VoltageCircuit,f95LampRatio,f95ChainOf,f95ChainDuration,f95ChainAt,
  f95ChainParams,f95StepParams,f95motionFrame,f95chainFrame,
  batteryCompareParams,batteryCompareFrame,batteryCompareConclusionReady,
  voltageParams,voltageFrame,seriesVoltageFrame,parallelVoltageFrame,
  seriesVoltageConclusionReady,parallelVoltageConclusionReady,
  compareBulbParams,compareBulbFrame,compareBulbConclusionReady,
  useRheostatParams,useRheostatFrame,useRheostatConclusionReady,
  pencilDimmerParams,pencilDimmerFrame,pencilDimmerConclusionReady,
  F96_RESIST_NOTE,F96_SAMPLES,F96_GROUPS,f96SampleR,f96Chain,
  resistanceFactorsParams,resistanceFactorsFrame,resistanceFactorsConclusionReady};
