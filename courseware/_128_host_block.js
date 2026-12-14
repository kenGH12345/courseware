/* =========================================================================
 * 第一百二十八节 · 17.1 两条电学探究与 19.1 保险丝作用（宿主配置）
 * 只补 EXPS128／猜想／中文宽表／读数与闸门，不改通用调度。
 * 控件一律为空：开关、滑片、电阻卡、故障负载和保险丝都在画面里直接操作。
 * ========================================================================= */
const TB128_CTLS=Object.freeze([]);
function tb128VoltageGate(F){
  const g={ok:F.rig.recordOk,msg:F.rig.recordMsg};if(!g.ok)return g;
  return (state.records||[]).some(r=>r.kind==='currentVoltage'&&Math.abs(r.U-F.U)<.01)
    ?{ok:false,msg:'这组电压已经记录；请拖滑片换到不同电压，再记一组。'}:g;
}
function tb128ResistanceGate(F){
  const g={ok:F.rig.recordOk,msg:F.rig.recordMsg};if(!g.ok)return g;
  return (state.records||[]).some(r=>r.kind==='currentResistance'&&r.R===F.R)
    ?{ok:false,msg:'这个电阻已经记录；请先断电换另一种电阻，再重新调回同一电压。'}:g;
}
const TB128_CHART={
  currentVoltage:{x:'U',y:'I',xLabel:'电压 U / V',yLabel:'电流 I / A',title:'I—U 关系（只画学生记下的点）'},
  currentResistance:{x:'R',y:'I',xLabel:'电阻 R / Ω',yLabel:'电流 I / A',title:'I—R 关系（各点均为同一控制电压）'}
};
const EXPS128={
  currentVoltage:{
    name:'探究电流与电压的关系',chapter:'17.1 电流与电压、电阻的关系',
    gear:['学生电源','10 Ω 定值电阻','滑动变阻器','电压表','电流表','开关','导线'],guess:'g128a',
    defaults:Object.assign({},CE.F128_DEFAULTS.currentVoltage),
    controls:TB128_CTLS,steps:()=>CE.F128_STEPS.currentVoltage,chart:TB128_CHART.currentVoltage,
    cols:[{t:'次数',v:r=>String(r.n)},{t:'定值电阻 / Ω',v:r=>String(r.R)},
      {t:'滑片接入 / Ω',v:r=>r.Rvar.toFixed(1)},{t:'电压 U / V',v:r=>r.U.toFixed(3)},
      {t:'电流 I / A',v:r=>r.I.toFixed(3)},{t:'闭合前检查',v:r=>r.safe?'已完成':'未完成'}],
    sample:(F,n)=>({kind:'currentVoltage',n,R:F.R,Rvar:F.Rvar,U:F.U,I:F.I,slide:F.slide,safe:F.safe,observed:true}),
    readout:F=>[{k:'定值电阻 R / Ω',v:String(F.R)},{k:'滑片接入 / Ω',v:F.Rvar.toFixed(1)},
      {k:'电压 U / V',v:F.U.toFixed(3)},{k:'电流 I / A',v:F.I.toFixed(3)},
      {k:'最大阻值检查',v:F.safe?'已完成':'未完成'}],
    canRecord:tb128VoltageGate,
    stepRecordReady:CE.F128_READY.currentVoltage,
    motion:{idleHint:()=>'直接点画面开关并拖滑片；本课没有代替学生操作的自动测量按钮。',
      hint:()=>'小橙点沿导线流动，电表读数与滑片位置来自同一份电路帧。'},
    prompt:()=>'三组里定值电阻是否一直相同？U、I 分别怎样变化？把各组 U 与 I 的比值也算一算，再自己写出二者关系。'
  },
  currentResistance:{
    name:'探究电流与电阻的关系',chapter:'17.1 电流与电压、电阻的关系',
    gear:['学生电源','5／10／15／20 Ω 定值电阻','滑动变阻器','电压表','电流表','开关','导线'],guess:'g128b',
    defaults:Object.assign({},CE.F128_DEFAULTS.currentResistance),
    controls:TB128_CTLS,steps:()=>CE.F128_STEPS.currentResistance,chart:TB128_CHART.currentResistance,
    cols:[{t:'次数',v:r=>String(r.n)},{t:'电阻 R / Ω',v:r=>String(r.R)},
      {t:'控制电压 / V',v:r=>r.targetU.toFixed(2)},{t:'实际 U / V',v:r=>r.U.toFixed(3)},
      {t:'电流 I / A',v:r=>r.I.toFixed(3)},{t:'换后重调',v:r=>r.tuned?'已调滑片':'未调'}],
    sample:(F,n)=>({kind:'currentResistance',n,R:F.R,U:F.U,I:F.I,targetU:F.targetU,
      tuned:F.tuned,Rvar:F.Rvar,slide:F.slide,observed:true}),
    readout:F=>[{k:'当前电阻 R / Ω',v:String(F.R)},{k:'控制电压 / V',v:F.targetU.toFixed(2)},
      {k:'实际电压 U / V',v:F.U.toFixed(3)},{k:'电流 I / A',v:F.I.toFixed(3)},
      {k:'换后重调',v:F.tuned?'已真的拖过滑片':'尚未重新调节'}],
    canRecord:tb128ResistanceGate,
    stepRecordReady:CE.F128_READY.currentResistance,
    motion:{idleHint:()=>'先断电点电阻卡换接，再闭合并拖滑片；电压没回到控制值时不能记。',
      hint:()=>'换电阻只是改变一个条件；电压表回到控制值后，这组 R、I 才能用于比较。'},
    prompt:()=>'至少三种电阻的实际电压是否都调回同一控制值？每次换电阻后你怎样调滑片？比较各组 R、I 与 R×I，再自己写结论。'
  },
  fuseAction:{
    name:'观察保险丝的作用',chapter:'19.1 安全用电',
    gear:['12 V 低压电源','铅锑合金保险丝','24 Ω 正常负载','6 Ω 故障负载','开关','导线'],guess:'g128c',
    defaults:Object.assign({},CE.F128_DEFAULTS.fuseAction),
    controls:TB128_CTLS,steps:()=>CE.F128_STEPS.fuseAction,chart:null,
    cols:[{t:'次数',v:r=>String(r.n)},{t:'观察组',v:r=>r.phase==='blown'?'过流熔断后':'正常供电'},
      {t:'负载',v:r=>r.load==='overload'?'并入故障负载':'正常负载'},
      {t:'电流 I / A',v:r=>r.I.toFixed(3)},{t:'用电器电压 / V',v:r=>r.U.toFixed(1)},
      {t:'保险丝',v:r=>r.blown?'已熔断':'未熔断'}],
    sample:(F,n)=>({kind:'fuseAction',n,phase:F.blown?'blown':'normal',load:F.load,
      I:F.I,U:F.U,blown:F.blown,heat:F.heat,observed:true}),
    readout:F=>[{k:'负载等效电阻 / Ω',v:F.loadR.toFixed(1)},{k:'电路电流 I / A',v:F.I.toFixed(3)},
      {k:'用电器电压 / V',v:F.U.toFixed(1)},{k:'保险丝',v:F.blown?'已熔断':'未熔断'},
      {k:'实际观察熔断',v:F.observedBlown?'已看到':'未看到'}],
    canRecord:F=>({ok:F.rig.recordOk,msg:F.rig.recordMsg}),
    stepRecordReady:CE.F128_READY.fuseAction,
    motion:{idleHint:()=>'点开关和负载卡做过流观察；熔丝会逐帧发热，熔断后再断电排故、更换。',
      hint:()=>'发热进度只改变熔丝表现；熔断后电路断开、电流归零、用电器停止。'},
    prompt:()=>'正常供电与过流熔断后，电流、保险丝和用电器各是什么状态？保险丝为什么能保护电路？更换前必须先做哪两件事？'
  }
};
Object.assign(EXPS94,EXPS128);
Object.assign(GUESSES,{
  g128a:{q:'定值电阻不变，把滑片移到使电压变为原来的 2 倍，你猜电流会怎样？',
    options:['也变为原来的 2 倍','保持不变','变为原来的一半'],answer:0},
  g128b:{q:'电压保持相同，把 5 Ω 电阻换成 10 Ω，你猜电流会怎样？',
    options:['变小','变大','不变'],answer:0},
  g128c:{q:'电路中电流过大时，你猜串联的保险丝会怎样保护用电器？',
    options:['先熔断并切断电路','让用电器一直工作','自动排除故障并恢复供电'],answer:0}
});
Object.keys(EXPS128).forEach(k=>{
  TB94_KINDS[k]={name:EXPS128[k].name,cols:EXPS128[k].cols,wide:true,
    summary:()=>'',chart:EXPS128[k].chart===null?false:undefined};
});
Object.assign(KINDS_WITH_SUMMARY,TB94_KINDS);
/* 通用调度原读 F94_*；第 128 节只换教材与示意量来源，不复制调度代码。 */
const TB128_RENDER_CONTROLS_BASE=TB94.renderControls;
TB94.renderControls=function(){
  TB128_RENDER_CONTROLS_BASE();
  if(CE.F128_KEYS.indexOf(TB94.exp)>=0){
    const n=document.getElementById('tbTextbook');if(n)n.textContent=CE.F128_TEXTBOOK[TB94.exp];
  }
};
const TB128_RENDER_FRAME_BASE=TB94.renderFrame;
TB94.renderFrame=function(){
  TB128_RENDER_FRAME_BASE();
  if(CE.F128_KEYS.indexOf(TB94.exp)>=0){
    const n=document.getElementById('tbRule');
    if(n)n.textContent='规律（教材）：'+TB94.frame(false).ruleText+'　'+CE.F128_DEMO;
  }
};
