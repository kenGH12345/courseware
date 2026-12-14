/* =========================================================================
 * 第一百二十五节 · 第十八章四条课本演示（只补配置表，不改通用调度）
 * 参考《电学四项演示实验.html》的交互／功能／体验：画面内点开关与实物换条件、
 * 自动对照、演示时钟加速、先预测、状态徽标、实时读数、对照柱、到时自动记录、
 * 换组恢复相同初温、模型边界。装置与器材仍按教材，数值仍标课堂示意量。
 * 控件一律为空：能在画面里直接操作的，不再做第二套 UI。
 * ========================================================================= */
const TB125_CTLS=Object.freeze([]);
const EXPS125={
  meterDiscCompare:{
    name:'谁的铝盘转得快？（24 W 节能灯与 500 W 电吹风）',chapter:'18.1 电能 电功',
    gear:['机械式电能表','24 W 节能灯','500 W 电吹风','开关','导线'],guess:'g125a',
    defaults:Object.assign({},CE.F125_DEFAULTS.meterDiscCompare),
    controls:TB125_CTLS,steps:()=>CE.F125_STEPS.meterDiscCompare,chart:null,
    cols:[{t:'用电器',v:r=>r.applianceName},{t:'t / s',v:r=>r.t.toFixed(1)},
      {t:'转数 / r',v:r=>r.revs.toFixed(2)},{t:'电能 / J',v:r=>r.energy.toFixed(0)}],
    sample:(F,n)=>({kind:'meterDiscCompare',n,appliance:F.appliance,
      applianceName:F.rig.applianceName,t:F.t,revs:F.revs,energy:F.energy,power:F.power}),
    readout:F=>[{k:'当前用电器',v:F.rig.applianceName},
      {k:'本次计时 / s',v:F.t.toFixed(1)},{k:'铝盘转数 / r',v:F.revs.toFixed(2)},
      {k:'消耗电能 / J',v:F.energy.toFixed(0)},{k:'转速 / (r·min⁻¹)',v:F.on?F.rpm.toFixed(1):'0.0'}],
    canRecord:F=>({ok:F.t>0,msg:'先点画面底部的开关通电计时，再记这一组；自动对照会替你记满两组。'}),
    stepRecordReady:CE.F125_READY.meterDiscCompare,
    motion:{idleHint:()=>'点画面里的用电器和开关，或按「自动对照：各通电 30 s」完成相同时间的两组比较。',
      hint:()=>'相同时间内各记一组铝盘转数，把两组读数放在一起比较。'},
    prompt:()=>'两次都是 30 s，节能灯和电吹风各转了多少圈？哪种用电器让电流做功更快？由此说出电功率表示什么，并说明电功与电功率的区别。'
  },
  bulbVoltageBrightness:{
    name:'比较灯泡在不同电压下的发光情况',chapter:'18.2 电功率',
    gear:['标「36 V 25 W」的小灯泡','24 V／36 V／40 V 电源','电压表','电流表','开关','导线'],guess:'g125b',
    defaults:Object.assign({},CE.F125_DEFAULTS.bulbVoltageBrightness),
    controls:TB125_CTLS,steps:()=>CE.F125_STEPS.bulbVoltageBrightness,chart:null,
    cols:[{t:'电压 / V',v:r=>String(r.U)},{t:'电流 / A',v:r=>r.I.toFixed(3)},
      {t:'功率 / W',v:r=>r.P.toFixed(2)},{t:'发光情况',v:r=>r.word}],
    sample:(F,n)=>({kind:'bulbVoltageBrightness',n,U:F.U,I:F.I,P:F.P,word:F.word}),
    readout:F=>[{k:'灯泡电压 U / V',v:String(F.U)},{k:'电流 I / A',v:F.I.toFixed(3)},
      {k:'实际功率 P / W',v:F.P.toFixed(2)},{k:'额定值',v:'36 V / 25 W'},
      {k:'发光情况',v:F.word}],
    canRecord:F=>({ok:!!F.on,msg:'先点画面里的开关闭合电路，看清亮度和 U、I、P 再记这一组。'}),
    stepRecordReady:CE.F125_READY.bulbVoltageBrightness,
    motion:{idleHint:()=>'点画面上的 24 V／36 V／40 V 电源档位或开关，逐档看亮度并各记一组。',
      hint:()=>'同一灯泡的实际功率随两端电压改变；亮度由实际功率决定。'},
    prompt:()=>'三档电压下 U、I、P 各是多少？哪一档是额定功率？为什么不能把三次实际功率求平均当作额定功率？'
  },
  jouleHeatR:{
    name:'两个容器升温一样快吗？（甲图：5 Ω 与 10 Ω 串联）',chapter:'18.4 焦耳定律',
    gear:['焦耳定律演示器（两个透明容器、两根 U 形管）','5 Ω 与 10 Ω 电阻丝',
      '学生电源','滑动变阻器','电流表','开关'],guess:'g125c',
    defaults:Object.assign({},CE.F125_DEFAULTS.jouleHeatR),
    controls:TB125_CTLS,steps:()=>CE.F125_STEPS.jouleHeatR,chart:null,
    cols:[{t:'I / A',v:r=>r.I.toFixed(2)},{t:'t / s',v:r=>r.t.toFixed(0)},
      {t:'ΔhA / 格',v:r=>r.hA.toFixed(2)},{t:'ΔhB / 格',v:r=>r.hB.toFixed(2)}],
    sample:(F,n)=>({kind:'jouleHeatR',n,I:F.I,t:F.t,hA:F.hA,hB:F.hB,QA:F.QA,QB:F.QB}),
    readout:F=>[{k:'串联电流 I / A',v:F.I.toFixed(2)},{k:'通电时间 t / s',v:F.t.toFixed(1)},
      {k:'A（5 Ω）Δh / 格',v:F.hA.toFixed(2)},{k:'B（10 Ω）Δh / 格',v:F.hB.toFixed(2)},
      {k:'QA / QB（J）',v:F.QA.toFixed(0)+' / '+F.QB.toFixed(0)}],
    canRecord:F=>({ok:F.t>0,msg:'先点两容器之间的开关通电，看到 U 形管液面出现高度差再记这一组。'}),
    stepRecordReady:CE.F125_READY.jouleHeatR,
    motion:{idleHint:()=>'点画面里的开关或电流档，通电 60 s 后自动记一组；换电流再做一组。',
      hint:()=>'I、t 相同只换电阻：Δh 大的一侧产热多，用液面差比较产热是转换法。'},
    prompt:()=>'两次电流下 A（5 Ω）与 B（10 Ω）的 Δh 各是多少？哪一侧产热多？用控制变量法自己写出电阻对产热的影响。'
  },
  jouleHeatI:{
    name:'电流不同，热量相同吗？（乙图：外并 5 Ω 分流）',chapter:'18.4 焦耳定律',
    gear:['焦耳定律演示器','两个 5 Ω 电阻丝','容器外 5 Ω 分流电阻',
      '学生电源','滑动变阻器','电流表','开关'],guess:'g125d',
    defaults:Object.assign({},CE.F125_DEFAULTS.jouleHeatI),
    controls:TB125_CTLS,steps:()=>CE.F125_STEPS.jouleHeatI,chart:null,
    cols:[{t:'I / A',v:r=>r.I.toFixed(2)},{t:'t / s',v:r=>r.t.toFixed(0)},
      {t:'Q左 / J',v:r=>r.Q1.toFixed(0)},{t:'Δh左 / 格',v:r=>r.h1.toFixed(2)}],
    sample:(F,n)=>({kind:'jouleHeatI',n,I:F.I,t:F.t,Q1:F.Q1,Q2:F.Q2,h1:F.h1,h2:F.h2}),
    readout:F=>[{k:'干路电流 I / A',v:F.I.toFixed(2)},
      {k:'左 I₁ / 右 I₂（A）',v:F.I1.toFixed(2)+' / '+F.I2.toFixed(2)},
      {k:'通电时间 t / s',v:F.t.toFixed(1)},
      {k:'Q₁ / Q₂（J）',v:F.Q1.toFixed(0)+' / '+F.Q2.toFixed(0)},
      {k:'Δh₁ / Δh₂（格）',v:F.h1.toFixed(2)+' / '+F.h2.toFixed(2)}],
    canRecord:F=>({ok:F.t>0,msg:'先点容器左侧的开关通电，看到两侧 U 形管液面差再记这一组。'}),
    stepRecordReady:CE.F125_READY.jouleHeatI,
    motion:{idleHint:()=>'点开关通电 60 s，或按「自动对照：各加热 60 s」；第二次会恢复相同初温。',
      hint:()=>'乙图一次通电就有 I₁=2I₂：电流变为 2 倍，热量变为 4 倍。'},
    prompt:()=>'左、右容器的电流各是多少？Q₁ 与 Q₂、Δh₁ 与 Δh₂ 相差几倍？两组干路电流下的记录放在一起，自己写出电流对产热的影响。'
  }
};
Object.assign(EXPS94,EXPS125);
Object.assign(GUESSES,{
  g125a:{q:'同一电能表、相同时间，24 W 节能灯与 500 W 电吹风哪个让铝盘转得快？',
    options:['500 W 电吹风','24 W 节能灯','一样快'],answer:0},
  g125b:{q:'把「36 V 25 W」的灯泡从 36 V 改接 24 V，发光会怎样？',
    options:['发光较暗','正常发光','发光强烈'],answer:0},
  g125c:{q:'5 Ω 与 10 Ω 串联、电流与时间相同，哪一侧 U 形管液面高度差更大？',
    options:['10 Ω 侧（B）','5 Ω 侧（A）','两侧一样'],answer:0},
  g125d:{q:'电阻和时间不变，通过电阻的电流变为 2 倍，产生的热量变为几倍？',
    options:['4 倍','2 倍','不变'],answer:0}
});
Object.keys(EXPS125).forEach(k=>{
  TB94_KINDS[k]={name:EXPS125[k].name,cols:EXPS125[k].cols,wide:true,
    summary:()=>'',chart:EXPS125[k].chart===null?false:undefined};
});
Object.assign(KINDS_WITH_SUMMARY,TB94_KINDS);
/* 教材依据与免责说明：通用调度读的是 F94_*，四课改读同一份 F125_*，不改调度代码。 */
const TB94_RENDER_CONTROLS_BASE=TB94.renderControls;
TB94.renderControls=function(){
  TB94_RENDER_CONTROLS_BASE();
  if(CE.F125_KEYS.indexOf(TB94.exp)>=0){
    const n=document.getElementById('tbTextbook');
    if(n)n.textContent=CE.F125_TEXTBOOK[TB94.exp];
  }
};
const TB94_RENDER_FRAME_BASE=TB94.renderFrame;
TB94.renderFrame=function(){
  TB94_RENDER_FRAME_BASE();
  if(CE.F125_KEYS.indexOf(TB94.exp)>=0){
    const n=document.getElementById('tbRule');
    if(n)n.textContent='规律（教材）：'+TB94.frame(false).ruleText+'　'+CE.F125_DEMO;
  }
};
