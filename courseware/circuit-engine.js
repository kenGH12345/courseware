/* =========================================================
 * CircuitEngine — 九全第十五章「电流和电路」五条课本演示的物理规则（纯函数，不碰 DOM）
 * ---------------------------------------------------------
 * 与 mechanics-engine.js／optics-engine.js 同一套分层约定：
 *   规则只写在这里，画法在 circuit-elements.js，宿主只做配置、调度、UI 接线。
 *   *Params() 归一化控件 → *Frame() 出「一帧一份」的静止帧 → f94motionFrame() 出过程帧。
 *   静止帧 motion:null；过程帧从 from 插值到本帧 rig，跑完与静止帧同态。
 *
 * 教材依据：人教版 2024 九年级全一册 第十五章
 *   15.1 演示「电荷间的相互作用」（图 15.1-1）／演示「电荷在金属棒中的定向移动」
 *   15.2 想想做做「利用发光二极管判断电流的方向」／演示「发光的小灯泡会熄灭吗」
 *   15.5 实验「探究串联电路中各处电流的关系」／「探究并联电路中干路电流与各支路电流的关系」
 * 电路数值按「灯丝电阻不变 + 理想电表 + 电源内阻 0.1Ω」的课堂示意模型算，
 * 不是教材给的实测数据，也不是任何一次真实测量的读数（见 F94_DEMO）。
 * ========================================================= */
(function(global){
'use strict';

const f=(v,n)=>{const x=Number(v);return Number.isFinite(x)?Number(x.toFixed(n===undefined?3:n)):0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d)=>{const x=Number(v);return Number.isFinite(x)?x:d};
const pick=(o,k,d)=>Object.prototype.hasOwnProperty.call(o||{},k)?k:d;

/* ===================== 一、教材原文、规则、示意量免责 ===================== */
const F94_TEXTBOOK=Object.freeze({
  chargeInteraction:'15.1《两种电荷》演示「电荷间的相互作用」（图 15.1-1）：'
    +'用丝绸摩擦两根玻璃棒，手持一根玻璃棒，靠近另一根被吊起的玻璃棒，观察有什么现象发生；'
    +'手持用毛皮摩擦过的橡胶棒，靠近被吊起的用丝绸摩擦过的玻璃棒，观察有什么现象发生。'
    +'实验发现，电荷间有相互作用，相同电荷及不同电荷间相互作用不同。'
    +'人们把用丝绸摩擦过的玻璃棒带的电荷叫做正电荷，用毛皮摩擦过的橡胶棒带的电荷叫做负电荷。',
  chargeInMetal:'15.1《两种电荷》演示「电荷在金属棒中的定向移动」：'
    +'使验电器 A 带电、B 不带电，用带绝缘柄的橡胶棒连接 A、B，A、B 金属箔的张角没有变化，'
    +'A 的电荷量没有变化、B 仍不带电；换用金属棒连接，A 的金属箔张开的角度减小，'
    +'B 的金属箔由闭合变为张开，有一部分电荷通过金属棒从 A 移动到了 B，电荷发生了定向移动。'
    +'结论：电荷在金属中可以定向移动，说明金属是可以导电的；橡胶棒不容易导电。',
  ledDirection:'15.2《电流和电路》想想做做「利用发光二极管判断电流的方向」：'
    +'发光二极管简称 LED，两根引脚中较长的为正极、较短的为负极；当电流由正极经过 LED 流向负极时，'
    +'LED 发光，表明它处于导通状态；反之电流不能从负极流向正极，LED 不会发光。'
    +'所以根据其发光与否可以判断电路中是否有电流及电流的方向，LED 具有单向导电性。'
    +'同节演示：一个小灯泡、一个 LED、两节干电池、一个开关组成电路，闭合开关，小灯泡和 LED 发光；'
    +'用一根导线接在小灯泡的两端，会看到小灯泡熄灭了，而 LED 还发光，'
    +'说明电流经外加导线而绕过了小灯泡，用电器被短接。',
  seriesCurrent:'15.5《串、并联电路中电流的规律》实验「探究串联电路中各处电流的关系」：'
    +'在串联电路中，只要在 A、B、C 三点接入电流表，分别测出不同位置的电流大小，'
    +'便能得到该电路中电流的关系；把测量数据记录在表格中，并把操作中出现的问题简明扼要地写下来；'
    +'换上另外两个规格不同的小灯泡，再次测量并记录各点的电流。结论：在串联电路中，电流处处相等。',
  parallelCurrent:'15.5《串、并联电路中电流的规律》实验「探究并联电路中干路电流与各支路电流的关系」：'
    +'分别把电流表接入图中 A、B、C 三处，测出 A、B、C 三点的电流 IA、IB、IC，'
    +'把实验结果填写在实验记录表格中；更换不同规格的小灯泡，进行多次实验。'
    +'结论：并联电路中干路的电流等于各并联支路中的电流之和。'
});
const F94_AMMETER_NOTE='电流表要串联在被测处，电流从「+」接线柱流入，不知道大小时先用大量程试触。';
const F94_RULE=Object.freeze({
  chargeInteraction:'同种电荷互相排斥，异种电荷互相吸引；自然界只有两种电荷。'
    +'摩擦起电并不是创造了电荷，只是电子从一个物体转移到另一个物体，使正、负电荷分开。'
    +'用丝绸摩擦过的玻璃棒带正电（失去电子），用毛皮摩擦过的橡胶棒带负电（得到电子）。',
  chargeInMetal:'电荷的定向移动形成电流；规定正电荷定向移动的方向为电流方向，'
    +'金属中定向移动的是自由电子，其移动方向与电流方向相反。'
    +'容易导电的物体叫导体（金属中有大量自由电子），不容易导电的物体叫绝缘体（几乎没有自由电荷）。'
    +'A 带负电、B 不带电时，自由电子从 A 经金属棒移到 B，所以金属棒里的电流方向是 B→A。',
  ledDirection:'电源外部的电流方向是从电源正极经过用电器流向负极；LED 只允许电流从正极（长脚）流向负极（短脚）。'
    +'用导线把用电器两端直接连通叫该用电器被短接，电流经外加导线绕过它，它不工作；'
    +'这与「直接用导线把电源正、负极连接起来」的电源短路不是一回事，后者绝对不允许。',
  seriesCurrent:'串联电路中电流只有一条路径，电荷不会在途中消失或增多，故 IA = IB = IC。'
    +'换用不同规格的灯泡再做几次是为了避免特殊性，使结论具有普遍性；'
    +'同一次实验中两灯亮度可能不同，那是规格不同造成的，不能说明各处电流不相等。'
    +F94_AMMETER_NOTE,
  parallelCurrent:'并联电路中电流在分支点分开、在汇合点合拢，故干路电流 IA = IB + IC。'
    +'若两支路电流恰好相等，多半是选了两只规格相同的灯泡；'
    +'为使结论具有普遍性，应换用不同规格的灯泡多次测量。'+F94_AMMETER_NOTE,
});
const F94_DEMO='课堂示意（剖面、尺寸、小点密度与角度不按比例；电路数值按灯丝电阻不变、'
  +'理想电表的理想模型算，不是教材给的实测数据，也不是真实测量读数；'
  +'实际灯丝电阻随温度升高而变大，真实测量数据会略有不同）';

/* ===================== 二、统一电路模型（课堂示意，不是教材实测） ===================== */
/* 与电路课件自由搭建页同一套约定：电池内阻 0.1Ω；2.5 V 灯约 8.33Ω、3.8 V 灯约 12.67Ω。
 * 参考 seesciencelab.com/series-parallel-circuit 的「模型把灯丝电阻当作不变、电表理想」免责。 */
const F94_BULB=Object.freeze({
  '2.5':{name:'2.5 V 灯泡',res:8.33},
  '3.8':{name:'3.8 V 灯泡',res:12.67}
});
const F94_BATTERY=Object.freeze({E:3,Rs:0.1,name:'两节干电池 3 V'});
const F94_SPECS=Object.freeze({
  same:{name:'L1、L2 规格相同（2.5 V + 2.5 V）',bulbs:['2.5','2.5']},
  different:{name:'L1、L2 规格不同（2.5 V + 3.8 V）',bulbs:['2.5','3.8']}
});
function bulbRes(key){return (F94_BULB[key]||F94_BULB['2.5']).res}

/* 串/并联一份公式：U端 = E − I·Rs；串 I = E/(Rs+R1+R2)；并 I = E/(Rs+R并)。 */
function idealCircuit(kind,specKey){
  const spec=F94_SPECS[specKey]||F94_SPECS.same;
  const R1=bulbRes(spec.bulbs[0]),R2=bulbRes(spec.bulbs[1]);
  const E=F94_BATTERY.E,Rs=F94_BATTERY.Rs;
  if(kind==='seriesCurrent'){
    const I=E/(Rs+R1+R2),U=E-I*Rs;
    return {kind,spec:specKey,specName:spec.name,R1,R2,I,IA:I,IB:I,IC:I,
      U1:f(I*R1),U2:f(I*R2),U:f(U),USum:f(U1(I,R1)+U2(I,R2)),
      branch1:I,branch2:I,equation:'IA = IB = IC'};
  }
  const Rp=R1*R2/(R1+R2),I=E/(Rs+Rp),U=E-I*Rs;
  const I1=U/R1,I2=U/R2;
  return {kind,spec:specKey,specName:spec.name,R1,R2,I,IA:I,IB:I1,IC:I2,
    U1:f(U),U2:f(U),U:f(U),USum:f(U),
    branch1:I1,branch2:I2,equation:'IA = IB + IC',
    sumBC:f(I1+I2)};
}
/* 小工具另起名，避免和上面 U1/U2 字段混在一起 */
function U1(I,R){return I*R}
function U2(I,R){return I*R}
function U1f(I,R){return I*R}

/* LED 演示电路：正接导通按「恒压降 2 V + 动态电阻 2Ω」，反接近似绝缘；
 * 灯泡与小灯泡被短接同样走这一份串联公式，与自由搭建页的 LED 模型同源。 */
function ledCircuit(closed,ledDir,shunt){
  const E=F94_BATTERY.E,Rs=F94_BATTERY.Rs,vf=2,rDyn=2,Rlamp=8.33;
  if(!closed)return {I:0,Ilamp:0,Iled:0,Ishunt:0,lit:false,ledOn:false,dir:'—',reason:'开关断开，电路是断路，没有电流'};
  if(ledDir==='reverse')return {I:0,Ilamp:0,Iled:0,Ishunt:0,lit:false,ledOn:false,dir:'—',
    reason:'LED 反接：电流不能从负极流向正极，LED 截止，整个回路没有电流'};
  const Rload=shunt==='lamp'?0:Rlamp;
  const denom=Rs+rDyn+Rload;
  const I=Math.max(0,(E-vf)/denom);
  return {I:f(I,3),Ilamp:shunt==='lamp'?0:f(I,3),Iled:f(I,3),Ishunt:shunt==='lamp'?f(I,3):0,
    lit:shunt!=='lamp'&&I*I*Rlamp>0.005,ledOn:I>0.001,dir:'正极 → LED → 用电器 → 负极',
    reason:shunt==='lamp'?'小灯泡两端被导线连通：电流经外加导线绕过小灯泡，它熄灭，LED 仍发光':
      'LED 正接导通：电流由正极（长脚）经 LED 流向负极（短脚）'};
}

/* ===================== 三、共用视图与控件表 ===================== */
const F94_MOTION_DURATION=Object.freeze({
  chargeInteraction:3.2,chargeInMetal:3.6,ledDirection:3.4,seriesCurrent:3.0,parallelCurrent:3.0
});
function f94motionDuration(kind){return F94_MOTION_DURATION[kind]||F95_MOTION_DURATION[kind]||3.2}

const F94_STEPS=Object.freeze({
  chargeInteraction:{rub:'① 摩擦起电',approach:'② 手持棒靠近悬吊棒',judge:'③ 归纳两种电荷'},
  chargeInMetal:{charge:'① 使 A 带电',connect:'② 用棒连接 A、B',judge:'③ 判断导体与绝缘体'},
  ledDirection:{connect:'① 按电路接线',close:'② 闭合开关看 LED',shunt:'③ 导线接在灯泡两端',judge:'④ 判断电流方向'},
  seriesCurrent:{design:'① 设计电路',measure:'② A／B／C 三点测量',change:'③ 换不同规格灯泡',judge:'④ 自己写结论'},
  parallelCurrent:{design:'① 设计电路',measure:'② A／B／C 三处测量',change:'③ 换不同规格灯泡',judge:'④ 自己写结论'}
});
const F94_POINTS=Object.freeze({
  seriesCurrent:{A:'A 点（L1 前）',B:'B 点（两灯之间）',C:'C 点（L2 后）'},
  parallelCurrent:{A:'A 点（干路）',B:'B 点（L1 支路）',C:'C 点（L2 支路）'}
});
const F94_FLOW_MODES=Object.freeze({
  current:'沿导线流动（电流方向）',electron:'自由电子（与电流方向相反）',none:'不显示'
});

/* 每课的器材几何只在这里写一份，画法读 VIEW.geom，不许在元件层另摆一套坐标。 */
const CHARGE_VIEW=Object.freeze({
  rods:{
    glass:{name:'丝绸摩擦过的玻璃棒',short:'玻璃棒',charge:'正电荷',sign:1,cloth:'丝绸',
      electron:'电子从玻璃棒 → 丝绸',why:'玻璃棒失去电子带正电'},
    rubber:{name:'毛皮摩擦过的橡胶棒',short:'橡胶棒',charge:'负电荷',sign:-1,cloth:'毛皮',
      electron:'电子从毛皮 → 橡胶棒',why:'橡胶棒得到电子带负电'}
  },
  steps:F94_STEPS.chargeInteraction,
  /* gap = 两棒中心水平距离；排斥时悬线向右偏（SVG 里角度为负），吸引时向左偏。 */
  geom:{pivotX:600,pivotY:64,hangLen:168,rodLen:156,handY:232,
    threadTop:64,theta:20,gapNear:250,gapFar:340,
    rubX:400,rubY:360,clothY:430},
  demo:F94_DEMO
});
const METAL_VIEW=Object.freeze({
  rods:{
    rubber:{name:'带绝缘柄的橡胶棒',short:'橡胶棒',conductor:false,kindName:'绝缘体',
      note:'电荷在橡胶棒中不能定向移动'},
    metal:{name:'带绝缘柄的金属棒',short:'金属棒',conductor:true,kindName:'导体',
      note:'金属中有大量自由电子，电荷可以定向移动'}
  },
  steps:F94_STEPS.chargeInMetal,
  qA0:6,angleMax:34,leafLen:66,
  geom:{ax:270,bx:690,ballY:190,foilY:300,rodY:190,handleY:150,
    baseY:430,electronFrom:330,electronTo:630},
  demo:F94_DEMO
});
const LED_VIEW=Object.freeze({
  dirs:{forward:{name:'正极（长脚）朝电源正极',short:'正接'},reverse:{name:'正极（长脚）朝电源负极',short:'反接'}},
  shunts:{none:{name:'不接导线',short:'不短接'},lamp:{name:'导线接在小灯泡两端',short:'短接小灯泡'}},
  steps:F94_STEPS.ledDirection,
  geom:{batX:170,batY:310,swX:280,swY:430,ledX:480,ledY:190,lampX:560,lampY:430,
    shuntY:520,topY:190,botY:430,leftX:170,rightX:790},
  demo:F94_DEMO
});
const CURRENT_VIEW=Object.freeze({
  specs:F94_SPECS,points:F94_POINTS.seriesCurrent,steps:F94_STEPS.seriesCurrent,
  flowModes:F94_FLOW_MODES,
  geom:{batX:150,batY:285,topY:170,botY:400,leftX:150,rightX:800,
    l1X:390,l2X:640,amW:44,
    points:{A:{x:250,y:170},B:{x:515,y:170},C:{x:730,y:170}}},
  demo:F94_DEMO
});
const PARALLEL_VIEW=Object.freeze({
  specs:F94_SPECS,points:F94_POINTS.parallelCurrent,steps:F94_STEPS.parallelCurrent,
  flowModes:F94_FLOW_MODES,
  geom:{batX:120,batY:290,topY:150,midY:290,botY:430,
    leftX:330,rightX:660,splitX:330,joinX:660,
    l1X:490,l1Y:220,l2X:490,l2Y:360,amW:44,
    points:{A:{x:225,y:150},B:{x:400,y:220},C:{x:400,y:360}}},
  demo:F94_DEMO
});

/* ===================== 四、五套规则帧 ===================== */
function chargeParams(p){
  p=p||{};const V=CHARGE_VIEW;
  const hand=pick(V.rods,p.handRod,'glass'),hung=pick(V.rods,p.hungRod,'glass');
  const step=pick(V.steps,p.step,'rub');
  return {kind:'chargeInteraction',handRod:hand,hungRod:hung,step,stepName:V.steps[step]};
}
/* 一帧一份：器材摆在哪、电荷怎么作用，全部由这一份 rig 决定。 */
function chargeInteractionFrame(p){
  const q=chargeParams(p),V=CHARGE_VIEW,R=V.rods;
  const same=q.handRod===q.hungRod;
  const effect=same?'排斥':'吸引';
  const showApproach=q.step!=='rub';
  /* 手持棒在左侧：排斥 ⇒ 吊棒向右偏（SVG rotate 为负）；吸引 ⇒ 向左偏（为正）。 */
  const theta=showApproach?(same?-V.geom.theta:V.geom.theta):0;
  const gap=showApproach?V.geom.gapNear:V.geom.gapFar;
  const qA=R[q.hungRod].sign,qB=R[q.handRod].sign;
  const rig={
    theta,gap,showApproach,showRub:q.step==='rub',showJudge:q.step==='judge',
    handRod:q.handRod,hungRod:q.hungRod,same,effect,
    handSign:R[q.handRod].sign,hungSign:R[q.hungRod].sign,
    electronFrom:q.step==='rub'?(q.handRod==='glass'?'rod':'cloth'):'none',
    canRun:true,from:{theta:0,gap:V.geom.gapFar,electronFrom:'none'}
  };
  const rule=q.step==='rub'
    ? V.rods[q.handRod].electron+'；'+V.rods[q.handRod].why+'。摩擦起电不是创造了电荷，只是电子发生了转移。'
    : (showApproach?'同种电荷互相排斥，异种电荷互相吸引。':'自然界只有两种电荷：丝绸摩擦过的玻璃棒带正电，毛皮摩擦过的橡胶棒带负电。');
  return {kind:q.kind,...q,
    handName:R[q.handRod].name,hungName:R[q.hungRod].name,
    handCharge:R[q.handRod].charge,hungCharge:R[q.hungRod].charge,
    same,effect,theta,gap,rule,
    statusText:q.step==='rub'
      ? '① 用'+R[q.handRod].cloth+'摩擦'+R[q.handRod].short+'：'+R[q.handRod].electron+'，'+R[q.handRod].why+'。'
      : (q.step==='judge'
        ? '③ 归纳：自然界只有两种电荷；同种电荷互相排斥，异种电荷互相吸引。'
        : '② '+R[q.handRod].short+'（手持）靠近'+R[q.hungRod].short+'（吊起）：'+effect+'。'),
    textbook:F94_TEXTBOOK.chargeInteraction,ruleText:F94_RULE.chargeInteraction,demo:F94_DEMO,
    rig,motion:null};
}

function metalParams(p){
  p=p||{};const V=METAL_VIEW;
  return {kind:'chargeInMetal',rod:pick(V.rods,p.rod,'metal'),step:pick(V.steps,p.step,'charge'),
    stepName:V.steps[pick(V.steps,p.step,'charge')]};
}
function chargeInMetalFrame(p){
  const q=metalParams(p),V=METAL_VIEW,rod=V.rods[q.rod];
  const connected=q.step!=='charge';
  const conductor=rod.conductor;
  const moved=connected&&conductor;
  /* 两个相同验电器用金属棒连通后电荷均分，是「电荷从 A 移到了 B」的课堂示意；
     教材只写张角变小／由闭合变张开，不给数值，所有数值一律标示意量。 */
  const qA=moved?V.qA0/2:V.qA0,qB=moved?V.qA0/2:0;
  const angleA=f(qA/V.qA0*V.angleMax,1),angleB=f(qB/V.qA0*V.angleMax,1);
  const rig={
    rod:q.rod,conductor,connected,moved,qA,qB,angleA,angleB,
    leafA:f(V.leafLen*qA/V.qA0,1),leafB:f(V.leafLen*qB/V.qA0,1),
    electronU:0,showJudge:q.step==='judge',showConnect:connected,
    /* 只有「金属棒 + 已连接」才有电子沿棒定向移动；橡胶棒或还没连接时不能给假按钮。 */
    canRun:moved,from:{electronU:0,qA:V.qA0,qB:0,angleA:V.angleMax,angleB:0,
      leafA:V.leafLen,leafB:0,connected:false}
  };
  const rule=conductor
    ? '电荷在金属中可以定向移动：A 的金属箔张角减小，B 的金属箔由闭合变为张开；金属是导体。'
    : '电荷在橡胶棒中不能定向移动：A、B 金属箔张角没有变化，A 电荷量没变、B 仍不带电；橡胶棒是绝缘体。';
  return {kind:q.kind,...q,rodName:rod.name,conductor,moved,qA,qB,angleA,angleB,
    currentDir:moved?'B → A（与自由电子移动方向相反）':'没有电流',
    rule,statusText:!connected
      ? '① 使验电器 A 带电（带负电）、B 不带电：A 的金属箔张开，B 的金属箔闭合。'
      : (q.step==='judge'
        ? '③ 比较橡胶棒与金属棒：金属中有大量自由电子，电荷可以定向移动 ⇒ 金属能导电。'
        : '② 用'+rod.short+'连接 A、B：'+(conductor?'A 张角减小、B 由闭合变张开，电荷经金属棒从 A 移到 B。':'A、B 张角都没有变化，B 仍不带电。')),
    textbook:F94_TEXTBOOK.chargeInMetal,ruleText:F94_RULE.chargeInMetal,demo:F94_DEMO,
    rig,motion:null};
}

function ledParams(p){
  p=p||{};const V=LED_VIEW;
  return {kind:'ledDirection',ledDir:pick(V.dirs,p.ledDir,'forward'),
    shunt:pick(V.shunts,p.shunt,'none'),closed:p.closed!==false&&p.closed!=='open',
    step:pick(V.steps,p.step,'close'),stepName:V.steps[pick(V.steps,p.step,'close')],
    flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
function ledDirectionFrame(p){
  const q=ledParams(p),V=LED_VIEW;
  const sw=q.step==='connect'?false:q.closed;
  const shuntNow=q.step==='shunt'||q.step==='judge'?q.shunt:'none';
  const c=ledCircuit(sw,q.ledDir,shuntNow);
  const rig={
    ledDir:q.ledDir,shunt:shuntNow,closed:sw,lit:c.lit,ledOn:c.ledOn,
    Ishunt:c.Ishunt,Ilamp:c.Ilamp,flowU:0,flowMode:q.flowMode,
    showConnect:q.step==='connect',showJudge:q.step==='judge',
    /* 反接时 LED 截止、回路没有电流，不该给一个「按了却不动」的运行按钮。 */
    canRun:sw&&q.ledDir==='forward',
    from:{flowU:0,lit:false,ledOn:false,closed:false,shunt:'none',Ishunt:0,Ilamp:0}
  };
  const dirName=V.dirs[q.ledDir].short;
  const rule=q.ledDir==='reverse'
    ? 'LED 反接：电流不能从负极流向正极，LED 不发光，说明电路中没有电流（单向导电性）。'
    : (shuntNow==='lamp'
      ? '导线接在小灯泡两端：电流经外加导线绕过小灯泡，小灯泡熄灭、LED 仍发光 ⇒ 用电器被短接。'
      : 'LED 正接发光：电流由正极（长脚）经 LED 流向负极（短脚），电源外部电流从正极经用电器流向负极。');
  return {kind:q.kind,...q,stepName:V.steps[q.step],lit:c.lit,ledOn:c.ledOn,
    currentDir:c.dir,reason:c.reason,I:c.I,Ilamp:c.Ilamp,Ishunt:c.Ishunt,
    bulbState:c.lit?'发光':'熄灭',ledState:c.ledOn?'发光':'不发光',
    rule,    statusText:!sw?'① 按电路图接线：开关应断开；LED 两根引脚中较长的为正极、较短的为负极。'
      : (q.step==='judge'?'④ 用 LED 发光与否判断有没有电流、电流往哪走；再想清「被短接」与「电源短路」的区别。'
        : (q.step==='shunt'?'③ 用一根导线接在小灯泡两端：小灯泡'+bulbWord(c)+'、LED'+(c.ledOn?'发光':'不发光')+'。'
          : '② '+dirName+'、'+(shuntNow==='lamp'?'小灯泡两端接了导线':'不接导线')+'：小灯泡'+bulbWord(c)+'、LED'+(c.ledOn?'发光':'不发光')+'。')),
    textbook:F94_TEXTBOOK.ledDirection,ruleText:F94_RULE.ledDirection,demo:F94_DEMO,
    rig,motion:null};
}
/* 上面 statusText 不认识 c.litText，这里补一个纯函数避免宿主拼字符串 */
function bulbWord(c){return c.lit?'发光':'熄灭'}

function currentParams(p,kind){
  p=p||{};const V=kind==='parallelCurrent'?PARALLEL_VIEW:CURRENT_VIEW;
  const step=pick(V.steps,p.step,'measure');
  return {kind,step,stepName:V.steps[step],spec:pick(F94_SPECS,p.spec,'same'),
    point:pick(V.points,p.point,'A'),flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};
}
/* 灯泡实际功率：串联 I²R 与 U1²/R1 同值，并联各支路 U 相同，统一用 U²/R。
 * 亮度比属物理规则（内核算），画法只读帧里的比例，不自己另算一套。 */
function lampPowerRatio(c){
  const p1=c.U1*c.U1/c.R1,p2=c.U2*c.U2/c.R2,mx=Math.max(p1,p2)||1;
  return {p1:f(p1),p2:f(p2),r1:f(p1/mx),r2:f(p2/mx)};
}
function currentFrame(p,kind){
  const q=currentParams(p,kind),V=kind==='parallelCurrent'?PARALLEL_VIEW:CURRENT_VIEW;
  const c=idealCircuit(kind,q.spec);
  const design=q.step==='design';
  const showFlow=q.step!=='design'&&q.step!=='judge';
  const IAt=q.point==='A'?c.IA:(q.point==='B'?c.IB:c.IC);
  const L=lampPowerRatio(c);
  const rig={
    spec:q.spec,point:q.point,flowMode:q.flowMode,showFlow,showDesign:design,
    showJudge:q.step==='judge',amX:0,flowU:0,
    IA:c.IA,IB:c.IB,IC:c.IC,IAt:IAt,U1:c.U1,U2:c.U2,sumBC:c.sumBC,
    lampP1:L.p1,lampP2:L.p2,lampRatio1:L.r1,lampRatio2:L.r2,
    canRun:showFlow,from:{flowU:0,amX:0,IA:c.IA,IB:c.IB,IC:c.IC}
  };
  const eq=c.equation,ptName=V.points[q.point];
  const rule=kind==='seriesCurrent'
    ? '串联电路只有一条电流路径，电荷不会在途中消失或增多：IA = IB = IC（电流处处相等）。'
      +'换用不同规格的灯泡再做几次，结论才有普遍性。'
    : '并联电路在分支点分开、在汇合点合拢：IA = IB + IC（干路电流等于各支路电流之和）。'
      +'两支路电流恰好相等只是选了相同规格灯泡的偶然情况。';
  return {kind,...q,circuit:c,lampPowers:L,IA:c.IA,IB:c.IB,IC:c.IC,IAt,
    equation:eq,pointName:ptName,specName:c.specName,
    rule,statusText:design
      ? '① 设计电路图：电流表要串联在被测处，连接电路时开关应断开。'
      : (q.step==='judge'
        ? '④ 先看记录表里的多组数据，再自己写结论；别只做一次、也别只用相同规格的灯泡。'
        : '② 电流表接在'+ptName+'：'+IAt.toFixed(2)+' A；'+c.specName+'。'+eq+'（示意量）'),
    textbook:F94_TEXTBOOK[kind],ruleText:F94_RULE[kind],demo:F94_DEMO,
    rig,motion:null};
}
function seriesCurrentFrame(p){return currentFrame(p,'seriesCurrent')}
function parallelCurrentFrame(p){return currentFrame(p,'parallelCurrent')}

/* ===================== 五、结论闸门（做中学第 2 步「算做完了」的尺） ===================== */
function chargeConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return rs.some(r=>r.same===true)&&rs.some(r=>r.same===false)&&
    new Set(rs.map(r=>r.handRod)).size>=2;
}
function metalConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return rs.some(r=>r.conductor===true)&&rs.some(r=>r.conductor===false);
}
function ledConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return rs.some(r=>r.ledDir==='forward')&&rs.some(r=>r.ledDir==='reverse')&&
    rs.some(r=>r.shunt==='lamp');
}
function currentConclusionReady(rec,kind){
  const rs=Array.isArray(rec)?rec.filter(r=>r.kind===kind||r.exp===kind):[];
  return new Set(rs.map(r=>r.point)).size>=3&&new Set(rs.map(r=>r.spec)).size>=2;
}
function seriesConclusionReady(rec){return currentConclusionReady(rec,'seriesCurrent')}
function parallelConclusionReady(rec){return currentConclusionReady(rec,'parallelCurrent')}

/* ===================== 六、过程帧：静止帧之外另给一条「播一次」的时间轴 ===================== */
const FRAMES={chargeInteraction:chargeInteractionFrame,chargeInMetal:chargeInMetalFrame,
  ledDirection:ledDirectionFrame,seriesCurrent:seriesCurrentFrame,parallelCurrent:parallelCurrentFrame};
function f94motionFrame(kind,p,u){
  const dur=f94motionDuration(kind);
  const uu=clamp(num(u,0),0,dur),ph=f(uu/dur,3);
  const base=(FRAMES[kind]||seriesCurrentFrame)(p);
  const R=base.rig,F=R.from||{},lerp=(a,b)=>f(num(a,0)+(num(b,0)-num(a,0))*ph,3);
  const M={u:uu,phase:ph,done:ph>=1,duration:dur};
  const rig=Object.assign({},R);
  /* 跑完（ph=1）时把逐帧相位收回到静止帧的值：画面与静止帧同态，
     不留下「按钮停了但小点还挂在最后位置」的第二种状态。 */
  const live=ph>=1?0:ph;
  /* 第九十五节六课按配置表分派自己的动态量，旧五课分支一字不动。 */
  if(R.canRun&&F95_MOTION[kind]){F95_MOTION[kind](rig,F,ph,live);}
  else if(kind==='chargeInteraction'){
    rig.theta=lerp(F.theta,R.theta);rig.gap=lerp(F.gap,R.gap);
    rig.electronU=live;
  }else if(kind==='chargeInMetal'){
    rig.qA=lerp(F.qA,R.qA);rig.qB=lerp(F.qB,R.qB);
    rig.angleA=lerp(F.angleA,R.angleA);rig.angleB=lerp(F.angleB,R.angleB);
    rig.leafA=lerp(F.leafA,R.leafA);rig.leafB=lerp(F.leafB,R.leafB);
    rig.electronU=R.moved?live:0;rig.connected=R.connected&&ph>0.05;
  }else if(kind==='ledDirection'){
    rig.flowU=R.canRun?live:0;rig.closed=R.closed&&ph>0.05;rig.lit=ph>0.05&&R.lit;
    rig.ledOn=ph>0.05&&R.ledOn;rig.Ishunt=lerp(F.Ishunt,R.Ishunt);
    rig.Ilamp=lerp(F.Ilamp,R.Ilamp);
  }else{
    rig.flowU=R.canRun?live:0;
    /* 第九十五／九十六节的静态步骤不读 amX：别给静止帧凭空多出一个无用字段，
     * 否则画面同态、帧数据却不同态（第九十四节五课仍按原样插值）。 */
    if(!F95_MOTION[kind])rig.amX=lerp(F.amX,R.amX);
  }
  return Object.assign({},base,{motion:M,rig});
}

/* ===================== 七、solve：给宿主一个统一入口 ===================== */
function solve(kind,p,u){
  const k=pick(FRAMES,kind,'seriesCurrent');
  return u===undefined||u===null?FRAMES[k](p):f94motionFrame(k,p,u);
}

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

/* ==========================================================================
 * 第一百二十五节 · 九全第十八章《电功率》四条课本演示（内核层，纯函数）
 * --------------------------------------------------------------------------
 * 教材依据：〔教材规范性·人教版 2024 九全 18.1／18.2／18.4 电子课本演示原文、
 * 教材配套课件／教案／学案多来源一致，强〕
 *   18.2 演示「电功率」（图 18.2-1）：分别把一只 24 W 节能灯和一只 500 W 电吹风
 *     接在同样的电路里，比较电能表铝盘转动的快慢；转得快说明电流做功快，
 *     物理学里用电功率表示电流做功的快慢。目录灰卡把这一条挂在 18.1 节。
 *   18.2 演示「额定电压 额定功率」：取一个标有「36 V 25 W」的灯泡，接在 36 V
 *     电路中正常发光、24 V 发光较暗、40 V 发光强烈；在不同电压下同一个用电器的
 *     电功率不一样大，实际功率随它两端电压改变。灯泡亮度由实际功率决定（转换法）。
 *   18.4 演示「焦耳定律演示器」：两个透明容器内密封等量空气，各接 U 形管，
 *     液面高度差反映密闭空气温度变化（转换法）；甲图 5 Ω 与 10 Ω 串联，
 *     电流与通电时间相同，比较两侧 Δh；乙图两容器内电阻相同（5 Ω），
 *     在其中一个容器外并联一个 5 Ω 电阻分流，使 I₁=2I₂，比较两侧 Δh。
 *     控制变量法；结论：电流、时间相同时电阻越大产热越多，电阻、时间相同时
 *     电流越大产热越多。教材只给 Δh 大小关系，不给 Δh 与焦耳的换算系数。
 * 参考对标：〔用户提供的外部作品源码·《电学四项演示实验.html》，中〕
 *   只借交互、功能与课堂体验：画面内点开关断合电路、点用电器换负载、
 *   「自动对照：各通电 30 s／各加热 60 s」、演示时钟 1×/5×/10× 加速、
 *   先预测、状态徽标、实时读数、对照柱、实验记录表、到时自动记录、
 *   换组恢复相同初温、教师讲解、模型边界与免责；不照搬它的 canvas 四实验结构、
 *   四个实验页签、温度计＋单个容器的自创装置、12 W/800 W 与 2.5 V/0.30 A 数值。
 * 〔本项目工程判断·弱〕1200 r/(kW·h)、220 V、非线性 I–U 指数 0.65、
 *   等效热容 12 J/℃、Δh 换算系数 18 J/格、忽略散热、流动光点与辉光、
 *   时钟倍率与自动对照时长全是课堂示意量，画面／状态栏／读数如实标注，
 *   不是教材给的实测数据，也不进教材结论与结论闸门。
 * ========================================================================== */
const F125_TEXTBOOK=Object.freeze({
  meterDiscCompare:'18.2《电功率》演示「电功率」（图 18.2-1，目录灰卡挂在 18.1）：'
    +'分别把一只 24 W 节能灯和一只 500 W 电吹风接在同样的电路里，比较电能表铝盘转动的快慢；'
    +'铝盘转得快，说明电流做功快，转得慢说明电流做功慢。电流做功除了有多少之分，还有快慢之分，'
    +'物理学里用电功率表示电流做功的快慢，电功与时间之比叫电功率。'
    +'教材只给「比较铝盘转动快慢」的定性演示与两只用电器的额定功率，不给电能表表常数与实测转数。'
    +'真实市电实验只由教师按规范演示，学生不自行拆接 220 V 电路。',
  bulbVoltageBrightness:'18.2《电功率》演示「额定电压 额定功率」：'
    +'取一个标有「36 V 25 W」的灯泡，把它接在 36 V 的电路中正常发光；接在 24 V 的电路中发光较暗；'
    +'接在 40 V 的电路中发光强烈。实验表明，在不同电压下同一个用电器的电功率不一样大，'
    +'用电器实际的电功率随着它两端的电压而改变。用电器正常工作时的电压叫额定电压，'
    +'在额定电压下工作时的电功率叫额定电功率；灯泡亮度由实际功率决定，用亮度间接判断功率属转换法。'
    +'不同电压下的三次实际功率不能求平均值当作额定功率；高于额定电压只作短时观察。',
  jouleHeatR:'18.4《焦耳定律》演示「探究电热与电阻的关系」（焦耳定律演示器甲图）：'
    +'两个透明容器中密封着等量的空气，U 形管中液面高度的变化反映密闭空气温度的变化；'
    +'两容器中分别有 5 Ω 与 10 Ω 的电阻丝，把它们串联起来接到电源两端，通过两段电阻丝的电流相同，'
    +'通电相同时间，比较两个 U 形管中液面高度差 Δh。Δh 越大说明这一侧电阻丝产生的热量越多（转换法）；'
    +'改变滑动变阻器可换电流多做几次（控制变量法）。结论：在电流和通电时间相同的情况下，电阻越大，'
    +'这段电阻产生的热量越多。教材不给 Δh 与焦耳的换算系数。',
  jouleHeatI:'18.4《焦耳定律》演示「探究电热与电流的关系」（焦耳定律演示器乙图）：'
    +'两个透明容器中密封等量空气、各接 U 形管，两容器内的电阻丝阻值一样大（5 Ω）；'
    +'在其中一个容器的外部，将一个 5 Ω 电阻与这个容器内的电阻并联，因分流作用，'
    +'通过两容器中电阻丝的电流不同（I₁=2I₂）。在通电时间相同的情况下比较两个 U 形管液面高度差。'
    +'结论：在电阻和通电时间相同的情况下，通过一个电阻的电流越大，这个电阻产生的热量越多。'
    +'焦耳定律 Q=I²Rt 由焦耳经大量实验得出，电流变为 2 倍、其它条件不变时热量变为 4 倍，不是 2 倍。'
});
const F125_RULE=Object.freeze({
  meterDiscCompare:'电功率表示电流做功的快慢，等于电功与时间之比 P=W/t；相同时间内电能表铝盘转得越多，'
    +'说明消耗的电能越多、电流做功越快，用电器的电功率越大。比较「做功快慢」必须先规定相同时间。'
    +'电功（消耗电能多少）与电功率（消耗电能快慢）不是同一个物理量。',
  bulbVoltageBrightness:'在不同电压下同一个用电器的实际电功率不一样大，实际功率随它两端电压改变；'
    +'U实=U额时 P实=P额，正常发光；U实<U额时灯较暗；U实>U额时发光强烈且可能损坏。'
    +'灯泡亮度由实际功率决定，用亮度判断实际功率是转换法。额定功率只有一个，不能把三次实际功率求平均。',
  jouleHeatR:'电流通过导体产生的热量跟电流、电阻和通电时间都有关；在电流与通电时间相同时，'
    +'电阻越大产生的热量越多。用 U 形管液面高度差反映产热多少是转换法，只改变一个条件的是控制变量法。'
    +'焦耳定律 Q=I²Rt（电流做功全部转化为内能时 Q=W=UIt）。',
  jouleHeatI:'在电阻与通电时间相同时，通过电阻的电流越大，这个电阻产生的热量越多。'
    +'焦耳定律 Q=I²Rt：电流变为 2 倍，热量变为 4 倍；本页乙图一次通电就同时给出 I₁=2I₂ 的对照，'
    +'改变干路电流再跑一组，仍只改变电流。比较的是热量（或 Δh），不把末温度直接代入 Q=I²Rt。'
});
const F125_DEMO='模型边界：电能表表常数 1200 r/(kW·h)、220 V、灯泡非线性 I–U 示意模型、'
  +'等效热容 12 J/℃、Δh 换算 18 J/格、忽略散热、转数／功率／热量／液面格数与流动光点全是课堂示意量，'
  +'不是教材给的实测数据；演示时钟加速只缩短等待，不改变 Q=I²Rt 与 P=W/t；'
  +'亮度与辉光只是视觉映射，流动光点不是电子或空气分子的真实运动。仿真不替代真实实验与安全规范。';
const F125_STEPS=Object.freeze({
  meterDiscCompare:Object.freeze({observe:'① 观察电能表与铝盘',led:'② 只接 24 W 节能灯通电',
    dryer:'③ 换 500 W 电吹风通电',judge:'④ 相同时间比转数，自己写结论'}),
  bulbVoltageBrightness:Object.freeze({low:'① 接 24 V，看发光较暗',rated:'② 接 36 V，正常发光',
    high:'③ 接 40 V，发光强烈',judge:'④ 读三组 U、I、P，自己写结论'}),
  jouleHeatR:Object.freeze({check:'① 检查液面相平，5 Ω 与 10 Ω 串联',
    heat:'② 闭合开关，通电 60 s',compare:'③ 比较两侧 U 形管 Δh',judge:'④ 换电流再记一组，自己写结论'}),
  jouleHeatI:Object.freeze({check:'① 看清乙图：外并 5 Ω 分流，I₁=2I₂',
    heat:'② 闭合开关，通电 60 s',compare:'③ 比较两侧 U 形管 Δh',judge:'④ 换干路电流再记一组，自己写结论'})
});
const F125_KEYS=Object.freeze(['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI']);
const F125_APPLIANCE=Object.freeze({
  led:Object.freeze({key:'led',name:'24 W 节能灯',short:'节能灯',power:24}),
  dryer:Object.freeze({key:'dryer',name:'500 W 电吹风',short:'电吹风',power:500})
});
const F125_METER=Object.freeze({constant:1200,joulePerKWh:3600000,voltage:220,compareTime:30});
const F125_LAMP=Object.freeze({ratedU:36,ratedP:25,volts:Object.freeze([24,36,40]),
  word:Object.freeze({'24':'发光较暗','36':'正常发光','40':'发光强烈'})});
const F125_HEAT=Object.freeze({tEnd:60,capacity:12,initial:20,RA:5,RB:10,Rsame:5,
  dhPerJoule:1/18,currents:Object.freeze([0.3,0.6])});
const F125_SCALES=Object.freeze([1,5,10]);
const F125_DEFAULTS=Object.freeze({
  meterDiscCompare:Object.freeze({step:'observe',appliance:'led',on:false,t:0,timeScale:10,flowMode:'current',bars:{}}),
  bulbVoltageBrightness:Object.freeze({step:'low',U:24,on:true,t:0,flowMode:'current',bars:{}}),
  jouleHeatR:Object.freeze({step:'check',current:0.6,on:false,t:0,timeScale:10,flowMode:'current',bars:{}}),
  jouleHeatI:Object.freeze({step:'check',current:0.3,on:false,t:0,timeScale:10,flowMode:'current',bars:{}})
});
function f125Params(kind,p){
  p=p||{};const D=F125_DEFAULTS[kind]||{},steps=F125_STEPS[kind]||{};
  const q={step:pick(steps,p.step,Object.keys(steps)[0]),
    on:!!p.on,t:clamp(num(p.t,0),0,F125_METER.compareTime*1e6),
    timeScale:F125_SCALES.indexOf(Number(p.timeScale))>=0?Number(p.timeScale):10,
    flowMode:pick(F94_FLOW_MODES,p.flowMode,'current'),
    bars:p.bars&&typeof p.bars==='object'?p.bars:{}};
  if(kind==='meterDiscCompare')q.appliance=pick(F125_APPLIANCE,p.appliance,'led');
  if(kind==='bulbVoltageBrightness')q.U=clamp(Math.round(num(p.U,F125_LAMP.volts[0])),
    F125_LAMP.volts[0],F125_LAMP.volts[2]);
  if(kind==='jouleHeatR'||kind==='jouleHeatI')
    q.current=F125_HEAT.currents.indexOf(Number(p.current))>=0?Number(p.current)
      :(F125_DEFAULTS[kind]&&F125_DEFAULTS[kind].current)||F125_HEAT.currents[0];
  return Object.assign({},D,q);
}
function f125Common(kind,q,extra){
  return Object.assign({kind,...q,ruleText:F125_RULE[kind],textbook:F125_TEXTBOOK[kind],
    demo:F125_DEMO,stepName:F125_STEPS[kind][q.step],motion:null},extra);
}
/* 电能表：n = P·t·表常数/1 kW·h 的焦耳数；这是课堂示意模型，不是教材给的实测转数。 */
function f125MeterRevs(P,t){return P*t*F125_METER.constant/F125_METER.joulePerKWh}
function f125MeterRps(P){return P*F125_METER.constant/F125_METER.joulePerKWh}
function f125Bars(kind,q,rec){
  const out={};if(!rec||typeof rec!=='object')return out;
  Object.keys(rec).forEach(k=>{out[k]=clamp(num(rec[k],0),0,1e9)});
  return out;
}
function meterDiscFrame(p){
  const q=f125Params('meterDiscCompare',p),a=F125_APPLIANCE[q.appliance],
    tEnd=F125_METER.compareTime,t=clamp(q.t,0,tEnd),
    rps=f125MeterRps(a.power),revs=f125MeterRevs(a.power,t),energy=a.power*t,
    rpm=rps*60,discAngle=revs*2*Math.PI,
    flowU=q.on&&t>0&&t<tEnd?(t/tEnd):0,
    bars=f125Bars('meterDiscCompare',q,q.bars),
    maxBar=Math.max(bars.led||0,bars.dryer||0,1);
  const rig={appliance:q.appliance,applianceName:a.name,short:a.short,power:a.power,
    rps:f(rps,4),rpm:f(rpm,3),revs:f(revs,3),energy:f(energy,1),t:f(t,2),tEnd,
    on:q.on,discAngle:f(discAngle,3),flowU:f(flowU,3),flowMode:q.flowMode,
    bars,barMax:maxBar,barLed:f((bars.led||0)/maxBar*100,1),barDryer:f((bars.dryer||0)/maxBar*100,1),
    timeScale:q.timeScale,canRun:false,from:{}};
  const status=q.step==='observe'
    ?'① 先认同一只机械式电能表和铝盘上的红色标记，别急着通电；两只用电器分别是 24 W 节能灯与 500 W 电吹风。'
    :q.step==='judge'
      ?'④ 看记录表里两次相同时间的转数，比较两组读数，自己写结论。'
      :!q.on
        ?'开关断开，铝盘不转；点画面底部那只开关或「自动对照」开始通电计时（示意量）。'
        :'接入'+a.name+'通电 '+t.toFixed(1)+' s：铝盘转 '+revs.toFixed(2)+' r、转速 '
          +rpm.toFixed(1)+' r/min，消耗电能 '+energy.toFixed(0)+' J（示意量）；保持相同时间再换另一只。';
  return f125Common('meterDiscCompare',q,{rig,statusText:status,
    power:a.power,rps,rpm,revs,energy,t,tEnd,on:q.on});
}
/* 「36 V 25 W」灯泡：额定点 I=P/U，其余电压按近似非线性 I–U 示意模型给，亮度只从 P 推。 */
function f125LampCurrent(U){return (F125_LAMP.ratedP/F125_LAMP.ratedU)*Math.pow(U/F125_LAMP.ratedU,0.65)}
function bulbVoltageFrame(p){
  const q=f125Params('bulbVoltageBrightness',p),U=q.U,on=q.on,
    I=on?f125LampCurrent(U):0,P=U*I,
    ratio=clamp(P/F125_LAMP.ratedP,0,1.45),
    word=on?F125_LAMP.word[String(U)]:'不发光',
    bars=f125Bars('bulbVoltageBrightness',q,q.bars),
    maxBar=Math.max(bars['24']||0,bars['36']||0,bars['40']||0,1);
  const rig={U,I:f(I,3),P:f(P,3),ratedU:F125_LAMP.ratedU,ratedP:F125_LAMP.ratedP,
    ratio:f(ratio,3),word,on,flowU:on?0.55:0,flowMode:q.flowMode,
    bars,barMax:maxBar,
    bar24:f((bars['24']||0)/maxBar*100,1),bar36:f((bars['36']||0)/maxBar*100,1),
    bar40:f((bars['40']||0)/maxBar*100,1),canRun:false,from:{}};
  const status=q.step==='judge'
    ?'④ 三组 U、I、P 记全了再自己写结论：同一灯泡在不同电压下实际功率不一样大；'
      +'36 V 下的 25 W 才是额定功率，三次实际功率不能求平均。'
    :!on?'开关断开：U=I=P=0，灯不发光；点画面里的开关再读表。'
      :'接在 '+U+' V：'+word+'，电流 '+I.toFixed(3)+' A，实际功率 '+P.toFixed(2)
        +' W（P=UI，示意量）；'+(U===36?'等于额定电压，此时就是额定功率 25 W。'
          :U<36?'低于额定电压，实际功率小于额定功率。':'高于额定电压，只作短时观察，可能损坏灯泡。');
  return f125Common('bulbVoltageBrightness',q,{rig,statusText:status,U,I,P,word,on});
}
/* 甲图：5 Ω 与 10 Ω 串联，I、t 相同；Q=I²Rt，Δh 与 Q 成正比只是示意映射。 */
function f125HeatQ(I,R,t){return I*I*R*t}
function jouleHeatRFrame(p){
  const q=f125Params('jouleHeatR',p),H=F125_HEAT,t=clamp(q.t,0,H.tEnd),I=q.current,
    QA=f125HeatQ(I,H.RA,t),QB=f125HeatQ(I,H.RB,t),
    hA=QA*H.dhPerJoule,hB=QB*H.dhPerJoule,
    dTA=QA/H.capacity,dTB=QB/H.capacity,
    tempA=H.initial+dTA,tempB=H.initial+dTB,
    bars=f125Bars('jouleHeatR',q,q.bars),maxBar=Math.max(bars.a||0,bars.b||0,1);
  const rig={I,t:f(t,2),tEnd:H.tEnd,on:q.on,RA:H.RA,RB:H.RB,
    QA:f(QA,1),QB:f(QB,1),hA:f(hA,2),hB:f(hB,2),tempA:f(tempA,1),tempB:f(tempB,1),
    initial:H.initial,flowU:q.on&&t>0&&t<H.tEnd?t/H.tEnd:0,flowMode:q.flowMode,
    bars,barMax:maxBar,barA:f((bars.a||0)/maxBar*100,1),barB:f((bars.b||0)/maxBar*100,1),
    timeScale:q.timeScale,canRun:false,from:{}};
  const status=q.step==='check'
    ?'① 先检查两个 U 形管液面相平，看清 5 Ω 与 10 Ω 串联：通过两电阻丝的电流与通电时间相同（控制变量法）。'
    :q.step==='judge'
      ?'④ 比较记录表里几次 Δh，自己写结论；改变电流再跑一组，结论才更有说服力。'
      :!q.on?'开关断开，计时暂停；点两容器之间的开关或「自动对照」继续通电（示意量）。'
        :'通电 '+t.toFixed(1)+' s，I='+I.toFixed(2)+' A：5 Ω 侧 Δh='+hA.toFixed(2)
          +' 格、10 Ω 侧 Δh='+hB.toFixed(2)+' 格（示意量）；液面差大的一侧产热多。';
  return f125Common('jouleHeatR',q,{rig,statusText:status,I,t,QA,QB,hA,hB,tempA,tempB,on:q.on});
}
/* 乙图：容器内 5 Ω + 容器外并联 5 Ω 分流 ⇒ 左 I₁=I、右 I₂=I/2，一次通电即给出 4 倍对照。 */
function jouleHeatIFrame(p){
  const q=f125Params('jouleHeatI',p),H=F125_HEAT,t=clamp(q.t,0,H.tEnd),I=q.current,
    I1=I,I2=I/2,Q1=f125HeatQ(I1,H.Rsame,t),Q2=f125HeatQ(I2,H.Rsame,t),
    h1=Q1*H.dhPerJoule,h2=Q2*H.dhPerJoule,
    temp=H.initial+Q1/H.capacity,
    bars=f125Bars('jouleHeatI',q,q.bars),maxBar=Math.max(bars.low||0,bars.high||0,1);
  const rig={I,I1,I2,t:f(t,2),tEnd:H.tEnd,on:q.on,R:H.Rsame,
    Q1:f(Q1,1),Q2:f(Q2,1),h1:f(h1,2),h2:f(h2,2),temp:f(temp,1),initial:H.initial,
    flowU:q.on&&t>0&&t<H.tEnd?t/H.tEnd:0,flowMode:q.flowMode,
    bars,barMax:maxBar,barLow:f((bars.low||0)/maxBar*100,1),
    barHigh:f((bars.high||0)/maxBar*100,1),
    timeScale:q.timeScale,canRun:false,from:{}};
  const status=q.step==='check'
    ?'① 看清乙图：右容器外的 5 Ω 电阻分走一半电流，左容器 I₁=2I₂；两容器内电阻相同、通电时间相同。'
    :q.step==='judge'
      ?'④ 比较两组的 Q 与 Δh，自己写结论：电流变为 2 倍，热量变为 4 倍，不是 2 倍。'
      :!q.on?'开关断开，计时暂停；点容器左侧的开关或「自动对照：各加热 60 s」继续（示意量）。'
        :'通电 '+t.toFixed(1)+' s：左容器 '+I1.toFixed(2)+' A 产生 '+Q1.toFixed(0)
          +' J，右容器 '+I2.toFixed(2)+' A 产生 '+Q2.toFixed(0)+' J；左侧 Δh='
          +h1.toFixed(2)+' 格、右侧 '+h2.toFixed(2)+' 格（示意量）。';
  return f125Common('jouleHeatI',q,{rig,statusText:status,I,I1,I2,t,Q1,Q2,h1,h2,temp,on:q.on});
}
const F125_FRAMES=Object.freeze({meterDiscCompare:meterDiscFrame,
  bulbVoltageBrightness:bulbVoltageFrame,jouleHeatR:jouleHeatRFrame,jouleHeatI:jouleHeatIFrame});
Object.assign(FRAMES,F125_FRAMES);
/* 结论闸门：不替学生印答案，但要求真的做过对照，才让「自己写结论」过关。 */
function f125Ready(kind,rec,check){const rs=Array.isArray(rec)?rec:[];return rs.length>=2&&check(rs)}
const F125_READY=Object.freeze({
  meterDiscCompare:rec=>f125Ready('meterDiscCompare',rec,rs=>{
    const a=new Set(rs.map(r=>r.appliance));return a.has('led')&&a.has('dryer')&&a.size===2
      &&rs.some(r=>r.appliance==='led'&&r.t>0)&&rs.some(r=>r.appliance==='dryer'&&r.t>0);
  }),
  bulbVoltageBrightness:rec=>(Array.isArray(rec)?rec:[]).length>=3
    &&new Set((Array.isArray(rec)?rec:[]).map(r=>r.U)).size>=3,
  jouleHeatR:rec=>f125Ready('jouleHeatR',rec,rs=>new Set(rs.map(r=>r.I)).size>=2),
  jouleHeatI:rec=>f125Ready('jouleHeatI',rec,rs=>new Set(rs.map(r=>r.I)).size>=2)
});
const F125_API=Object.freeze({F125_TEXTBOOK,F125_RULE,F125_DEMO,F125_STEPS,F125_KEYS,
  F125_APPLIANCE,F125_METER,F125_LAMP,F125_HEAT,F125_SCALES,F125_DEFAULTS,F125_FRAMES,F125_READY,
  f125Params,f125Common,f125MeterRevs,f125MeterRps,f125LampCurrent,f125HeatQ,f125Bars,
  meterDiscFrame,bulbVoltageFrame,jouleHeatRFrame,jouleHeatIFrame});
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
const CircuitEngine={f,clamp,num,pick,...F128_API,...F125_API,...F95_API,
  F94_TEXTBOOK,F94_RULE,F94_DEMO,F94_AMMETER_NOTE,F94_BULB,F94_BATTERY,F94_SPECS,F94_STEPS,F94_POINTS,
  F94_FLOW_MODES,F94_MOTION_DURATION,f94motionDuration,
  bulbRes,idealCircuit,ledCircuit,
  CHARGE_VIEW,METAL_VIEW,LED_VIEW,CURRENT_VIEW,PARALLEL_VIEW,
  chargeParams,chargeInteractionFrame,chargeConclusionReady,
  metalParams,chargeInMetalFrame,metalConclusionReady,
  ledParams,ledDirectionFrame,ledConclusionReady,bulbWord,
  currentParams,seriesCurrentFrame,parallelCurrentFrame,seriesConclusionReady,parallelConclusionReady,
  f94motionFrame,solve};

global.CircuitEngine=CircuitEngine;
if(typeof module!=='undefined'&&module.exports)module.exports=CircuitEngine;
})(typeof window!=='undefined'?window:globalThis);
