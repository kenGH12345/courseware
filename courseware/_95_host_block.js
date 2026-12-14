/* =========================================================================
 * 第九十五节 · 第十六章六条课本演示（只补配置表，不改通用调度）
 * 连播阶段表、物理规则帧、器材画法分别在 CE.F95_CHAIN / CE.F95_FRAMES / CV.E95_RIGS。
 * ========================================================================= */
const TB95_CELLS=[{v:'1',t:'一节干电池 1.5 V'},{v:'2',t:'两节干电池串联 3 V'}];
const TB95_SPEC=[{v:'same',t:'L1、L2 规格相同（2.5 V + 2.5 V）'},
  {v:'different',t:'L1、L2 规格不同（2.5 V + 3.8 V）'}];
const TB95_VPOINT={seriesVoltage:[{v:'u1',t:'L1 两端（AB）'},{v:'u2',t:'L2 两端（BC）'},{v:'u',t:'电源两端（AC）'}],
  parallelVoltage:[{v:'u1',t:'L1 支路两端'},{v:'u2',t:'L2 支路两端'},{v:'u',t:'电源两端'}]};
const TB95_E=[{v:'1.5',t:'一节干电池 1.5 V'},{v:'3',t:'两节干电池 3 V'},{v:'4.5',t:'三节干电池 4.5 V'}];
const TB95_WIRE=[{v:'copper',t:'长短粗细相同的铜丝'},{v:'nickel',t:'长短粗细相同的镍铬合金丝'}];
const TB95_MODE=[{v:'lamp',t:'串联小灯泡（看亮度）'},{v:'resistor',t:'串联定值电阻（看电压）'}];
const TB95_RANGE={type:'range',min:'0',max:'1',step:'0.05'};
const TB95_CTLS={
  batteryCompare:[{key:'cells',label:'电池节数',options:TB95_CELLS,
    stepTo:p=>String(p.cells)==='2'?'two':'one'},
    {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}],
  seriesVoltage:[{key:'spec',label:'小灯泡规格',options:TB95_SPEC,stepTo:'change'},
    {key:'point',label:'电压表并在哪一段',options:TB95_VPOINT.seriesVoltage,
      stepTo:p=>({u1:'u1',u2:'u2',u:'u'}[p.point]||'u1')},
    {key:'E',label:'电源电压',options:TB95_E,stepTo:'change'},
    {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}],
  parallelVoltage:[{key:'spec',label:'小灯泡规格',options:TB95_SPEC,stepTo:'change'},
    {key:'point',label:'电压表并在哪一段',options:TB95_VPOINT.parallelVoltage,
      stepTo:p=>({u1:'u1',u2:'u2',u:'u'}[p.point]||'u1')},
    {key:'E',label:'电源电压',options:TB95_E,stepTo:'change'},
    {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}],
  compareBulb:[{key:'wire',label:'A、B 间接入哪根金属丝',options:TB95_WIRE,
    stepTo:p=>p.wire==='copper'?'copper':'nickel'},
    {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}],
  useRheostat:[Object.assign({key:'slide',label:'滑片位置（接入电阻比例）',stepTo:'dim'},TB95_RANGE),
    {key:'mode',label:'串联的用电器',options:TB95_MODE,stepTo:p=>p.mode==='resistor'?'control':'dim'},
    {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}],
  pencilDimmer:[Object.assign({key:'clip',label:'移动夹位置（接入笔芯长度比例）',stepTo:'move'},TB95_RANGE),
    {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}]
};
/* flowMode 选项表在第九十四节是对象，这里转成控件表要的 {v,t} 形状。 */
Object.keys(TB95_CTLS).forEach(k=>TB95_CTLS[k].forEach(ct=>{
  if(ct.key==='flowMode')ct.options=CE.F94_FLOW_MODES
    ?Object.keys(CE.F94_FLOW_MODES).map(v=>({v,t:CE.F94_FLOW_MODES[v]})):ct.options;
}));
const tb95opt=(key,v)=>{
  const t={cells:TB95_CELLS,spec:TB95_SPEC,E:TB95_E,wire:TB95_WIRE,mode:TB95_MODE}[key]||[];
  const x=t.find(o=>String(o.v)===String(v));return x?x.t:String(v);
};
const fmt95h=v=>(Number(v)||0).toFixed(2);
const dash95=v=>(v===undefined||v===null||v==='')?'—':String(v);

const EXPS95={
  batteryCompare:{
    name:'接一节电池和两节电池，小灯泡亮度一样吗',chapter:'16.1 电压',
    gear:['两节干电池','小灯泡','开关','导线','电压表'],guess:'g95a',
    defaults:{cells:'1',step:'one',flowMode:'current'},
    controls:TB95_CTLS.batteryCompare,steps:()=>CE.F95_STEPS.batteryCompare,chart:null,
    cols:[{t:'电池节数',v:r=>dash95(r.cells)},{t:'电源电压/V',v:r=>dash95(r.U)},
      {t:'电流/A',v:r=>r.I==null?'—':fmt95h(r.I)},{t:'灯泡亮度',v:r=>dash95(r.bright)}],
    sample:(F,n)=>({kind:'batteryCompare',n,cells:tb95opt('cells',F.cells),
      U:(F.cells*1.5).toFixed(1),I:F.I,bright:F.rig.ratio>0.6?'较亮':'较暗',
      cellsKey:String(F.cells)}),
    readout:F=>[{k:'电池节数',v:F.cells+' 节'},{k:'电源电压 / V',v:(F.cells*1.5).toFixed(1)},
      {k:'电流 / A',v:fmt95h(F.I)},{k:'灯泡功率 / W',v:fmt95h(F.rig.P)}],
    canRecord:F=>({ok:F.step!=='judge',msg:'先做①／②两次接电池看灯泡亮度，再记这一组。'}),
    stepRecordReady:CE.batteryCompareConclusionReady,
    motion:{idleHint:()=>'这一步是让学生自己写结论；想看灯泡由暗变亮，点「连播全部阶段」或回到①／②。',
      hint:()=>'小橙点沿导线流动，灯泡按实际功率由暗变亮；一节与两节两组读数都留在记录表里。'},
    prompt:()=>'一节和两节电池时灯泡亮度一样吗？电源电压、电流、灯泡功率各怎么变？由此说明电压起了什么作用？'
  },
  seriesVoltage:{
    name:'探究串联电路用电器两端电压与电源电压的关系',chapter:'16.2 串、并联电路中电压的规律',
    gear:['规格不同的小灯泡','电压表','电源','开关','导线'],guess:'g95b',
    defaults:{spec:'same',point:'u1',E:'3',step:'design',flowMode:'current'},
    controls:TB95_CTLS.seriesVoltage,steps:()=>CE.F95_STEPS.seriesVoltage,chart:null,
    cols:[{t:'灯泡规格',v:r=>dash95(r.spec)},{t:'电源电压/V',v:r=>dash95(r.E)},
      {t:'测量位置',v:r=>dash95(r.point)},{t:'U1/V',v:r=>r.U1==null?'—':fmt95h(r.U1)},
      {t:'U2/V',v:r=>r.U2==null?'—':fmt95h(r.U2)},{t:'U/V',v:r=>r.U==null?'—':fmt95h(r.U)}],
    sample:(F,n)=>({kind:'seriesVoltage',n,spec:tb95opt('spec',F.spec),E:tb95opt('E',F.E),
      point:CE.F95_VPOINTS.seriesVoltage[F.point],Uat:F.UAt,
      U1:F.point==='u1'?F.U1:null,U2:F.point==='u2'?F.U2:null,U:F.point==='u'?F.U:null,
      specKey:F.spec,pointKey:F.point,EKey:String(F.E)}),
    readout:F=>[{k:'U1 / V',v:fmt95h(F.U1)},{k:'U2 / V',v:fmt95h(F.U2)},
      {k:'U / V',v:fmt95h(F.U)},{k:'当前 '+CE.F95_VPOINTS.seriesVoltage[F.point],v:fmt95h(F.UAt)}],
    canRecord:F=>({ok:!F.rig.design&&!F.rig.judge,
      msg:'先做②／③／④把电压表分别并在 L1、L2、电源两端，再逐段记。'}),
    stepRecordReady:CE.seriesVoltageConclusionReady,
    motion:{idleHint:()=>'这一步是设计电路或写结论，电压表还没并在被测段上；点「连播全部阶段」看它逐段移动。',
      hint:()=>'电压表按教材分别并在 L1、L2、电源两端；换不同规格灯泡再做几次，结论才有普遍性。'},
    prompt:()=>'U1、U2 与 U 各是多少？规格不同的灯泡分得的电压相等吗？U1+U2 与 U 比一比，说明串联电路的电压规律。'
  },
  parallelVoltage:{
    name:'探究并联电路各支路电压与电源电压的关系',chapter:'16.2 串、并联电路中电压的规律',
    gear:['规格不同的小灯泡','电压表','电源','开关','导线'],guess:'g95c',
    defaults:{spec:'same',point:'u1',E:'3',step:'design',flowMode:'current'},
    controls:TB95_CTLS.parallelVoltage,steps:()=>CE.F95_STEPS.parallelVoltage,chart:null,
    cols:[{t:'灯泡规格',v:r=>dash95(r.spec)},{t:'电源电压/V',v:r=>dash95(r.E)},
      {t:'测量位置',v:r=>dash95(r.point)},{t:'U1/V',v:r=>r.U1==null?'—':fmt95h(r.U1)},
      {t:'U2/V',v:r=>r.U2==null?'—':fmt95h(r.U2)},{t:'U/V',v:r=>r.U==null?'—':fmt95h(r.U)}],
    sample:(F,n)=>({kind:'parallelVoltage',n,spec:tb95opt('spec',F.spec),E:tb95opt('E',F.E),
      point:CE.F95_VPOINTS.parallelVoltage[F.point],Uat:F.UAt,
      U1:F.point==='u1'?F.U1:null,U2:F.point==='u2'?F.U2:null,U:F.point==='u'?F.U:null,
      specKey:F.spec,pointKey:F.point,EKey:String(F.E)}),
    readout:F=>[{k:'U1 / V',v:fmt95h(F.U1)},{k:'U2 / V',v:fmt95h(F.U2)},
      {k:'U / V',v:fmt95h(F.U)},{k:'当前 '+CE.F95_VPOINTS.parallelVoltage[F.point],v:fmt95h(F.UAt)}],
    canRecord:F=>({ok:!F.rig.design&&!F.rig.judge,
      msg:'先做②／③／④把电压表分别并在两条支路与电源两端，再逐段记。'}),
    stepRecordReady:CE.parallelVoltageConclusionReady,
    motion:{idleHint:()=>'这一步是设计电路或写结论，电压表还没并在被测段上；点「连播全部阶段」看它逐段移动。',
      hint:()=>'两支路电压都等于电源两端电压；换规格、换电源电压多做几次，这一关系仍成立。'},
    prompt:()=>'两条支路两端 U1、U2 与电源两端 U 各是多少？换规格、换电源后还相等吗？说明并联电路的电压规律。'
  },
  compareBulb:{
    name:'比较小灯泡的亮度',chapter:'16.3 电阻',
    gear:['长短粗细相同的铜丝','镍铬合金丝','小灯泡','电流表','电源','开关'],guess:'g95d',
    defaults:{wire:'copper',step:'copper',flowMode:'current'},
    controls:TB95_CTLS.compareBulb,steps:()=>CE.F95_STEPS.compareBulb,chart:null,
    cols:[{t:'接入导体',v:r=>dash95(r.wire)},{t:'该段电阻/Ω',v:r=>r.R==null?'—':fmt95h(r.R)},
      {t:'电流/A',v:r=>r.I==null?'—':fmt95h(r.I)},{t:'小灯泡',v:r=>dash95(r.bright)}],
    sample:(F,n)=>({kind:'compareBulb',n,wire:tb95opt('wire',F.wire),R:F.Rwire,
      I:F.I,bright:F.rig.ratio>0.6?'较亮':'较暗',wireKey:F.wire}),
    readout:F=>[{k:'接入导体',v:F.wireName},{k:'该段电阻 / Ω',v:fmt95h(F.Rwire)},
      {k:'电流 / A',v:fmt95h(F.I)},{k:'灯泡功率 / W',v:fmt95h(F.rig.P)}],
    canRecord:F=>({ok:F.rig.closed&&F.step!=='judge',
      msg:'先闭合开关看铜丝／镍铬合金丝两组现象，再记这一组。'}),
    stepRecordReady:CE.compareBulbConclusionReady,
    motion:{idleHint:p=>p.step==='judge'?'这一步是让学生自己写结论；想看小点流动回②／③。'
      :'开关还没闭合，回路里没有电流；换到②／③或点「连播全部阶段」。',
      hint:()=>'电源电压不变，只换 A、B 间的导体；电流表示数与灯泡亮度一起变（转换法）。'},
    prompt:()=>'接铜丝和接镍铬合金丝时，电流表示数与灯泡亮度各怎样？为什么长短粗细相同还会有这种差别？用哪个物理量表示它？'
  },
  useRheostat:{
    name:'练习使用滑动变阻器',chapter:'16.4 变阻器',
    gear:['滑动变阻器 20 Ω 1 A','小灯泡','定值电阻','电流表','电源','开关'],guess:'g95e',
    defaults:{slide:1,mode:'lamp',step:'dim',flowMode:'current'},
    controls:TB95_CTLS.useRheostat,steps:()=>CE.F95_STEPS.useRheostat,chart:null,
    cols:[{t:'接入电阻/Ω',v:r=>r.R==null?'—':fmt95h(r.R)},{t:'电流/A',v:r=>r.I==null?'—':fmt95h(r.I)},
      {t:'用电器',v:r=>dash95(r.mode)},{t:'灯的亮度／定值电阻电压',v:r=>dash95(r.effect)}],
    sample:(F,n)=>({kind:'useRheostat',n,R:F.Rvar,I:F.I,mode:tb95opt('mode',F.mode),
      effect:F.mode==='resistor'?fmt95h(F.Ures)+' V':(F.rig.ratio>0.6?'较亮':'较暗'),
      slide:Number(F.rig.slide),modeKey:F.mode}),
    readout:F=>[{k:'接入电阻 / Ω',v:fmt95h(F.Rvar)},{k:'电流 / A',v:fmt95h(F.I)},
      {k:'滑片位置',v:fmt95h(F.rig.slide)},
      F.mode==='resistor'?{k:'定值电阻电压 / V',v:fmt95h(F.Ures)}:{k:'灯泡功率 / W',v:fmt95h(F.rig.P)}],
    canRecord:F=>({ok:F.step==='dim'||F.step==='control',
      msg:'先做③移动滑片看电流表示数／灯的亮度，再做④控制定值电阻两端电压。'}),
    stepRecordReady:CE.useRheostatConclusionReady,
    motion:{idleHint:()=>'观察结构与连线这两步滑片不动；点「连播全部阶段」会按教材顺序把滑片从阻值最大处慢慢移过来。',
      hint:()=>'滑片改变接入电阻丝长度：接入电阻变小，电流变大、灯变亮、串联用电器两端电压变大。'},
    prompt:()=>'滑片向哪边移灯会由暗变亮？接通电路前滑片为什么放在阻值最大处？第④步怎样控制定值电阻两端电压？'
  },
  pencilDimmer:{
    name:'用铅笔芯控制小灯泡的亮度',chapter:'16.4 变阻器',
    gear:['自动铅笔芯','两个夹子','小灯泡','电流表','电源','开关'],guess:'g95f',
    defaults:{clip:1,step:'move',flowMode:'current'},
    controls:TB95_CTLS.pencilDimmer,steps:()=>CE.F95_STEPS.pencilDimmer,chart:null,
    cols:[{t:'接入长度比例',v:r=>r.clip==null?'—':fmt95h(r.clip)},
      {t:'笔芯电阻/Ω',v:r=>r.R==null?'—':fmt95h(r.R)},
      {t:'电流/A',v:r=>r.I==null?'—':fmt95h(r.I)},{t:'灯泡亮度',v:r=>dash95(r.bright)}],
    sample:(F,n)=>({kind:'pencilDimmer',n,clip:Number(F.rig.clip),R:F.Rpen,I:F.I,
      bright:F.rig.ratio>0.6?'较亮':'较暗'}),
    readout:F=>[{k:'接入长度比例',v:fmt95h(F.rig.clip)},{k:'笔芯电阻 / Ω',v:fmt95h(F.Rpen)},
      {k:'电流 / A',v:fmt95h(F.I)},{k:'灯泡功率 / W',v:fmt95h(F.rig.P)}],
    canRecord:F=>({ok:F.step==='move',
      msg:'先做②移动夹子，观察亮度连续变化再记这一组。'}),
    stepRecordReady:CE.pencilDimmerConclusionReady,
    motion:{idleHint:()=>'这一步是固定夹子或自己写结论；点「连播全部阶段」看夹子沿铅笔芯滑动、灯连续变亮。',
      hint:()=>'接入的铅笔芯越短，电阻越小，电流越大，灯越亮；亮度随夹子连续变化。'},
    prompt:()=>'夹子向哪边移动灯变亮？接入铅笔芯的长度、电阻、电流、亮度怎样一起变？由此怎么解释滑动变阻器的原理？'
  }
};
/* ---- 第九十六节续接：16.3 探究影响导体电阻大小的因素 ---- */
/* 四段合金丝只靠一份控件表接进通用 renderControls，调度代码一行不改。 */
const TB96_SAMPLE=Object.keys(CE.F96_SAMPLES).map(k=>({v:k,t:CE.F96_SAMPLES[k].name+'（'+CE.F96_SAMPLES[k].spec+'）'}));
TB95_CTLS.resistanceFactors=[
  {key:'sample',label:'A、B 间接入哪段合金丝',options:TB96_SAMPLE,
    stepTo:p=>({A:'material',B:'material',D:'length',C:'area'}[p.sample]||'material')},
  {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}
];
EXPS95.resistanceFactors={
  name:'探究影响导体电阻大小的因素',chapter:'16.3 电阻',
  gear:['规格不同的镍铬合金丝与锰铜合金丝','电流表','小灯泡','电源','开关','导线'],guess:'g95g',
  defaults:{sample:'B',step:'material',flowMode:'current'},
  controls:TB95_CTLS.resistanceFactors,steps:()=>CE.F95_STEPS.resistanceFactors,chart:null,
  cols:[{t:'导线（材料）',v:r=>dash95(r.wire)},{t:'长度',v:r=>dash95(r.L)},
    {t:'横截面积',v:r=>dash95(r.S)},{t:'电流/A',v:r=>r.I==null?'—':fmt95h(r.I)}],
  sample:(F,n)=>({kind:'resistanceFactors',n,wire:F.rig.name,L:F.rig.L,S:F.rig.S,
    I:F.I,sample:F.rig.sample}),
  readout:F=>[{k:'接入导线',v:F.rig.name},{k:'材料 · 长度 · 横截面积',v:F.rig.spec},
    {k:'该段电阻 / Ω',v:fmt95h(F.rig.R)},{k:'电流 / A',v:fmt95h(F.I)},
    {k:'灯泡功率 / W',v:fmt95h(F.P)}],
  canRecord:F=>({ok:F.step==='material'||F.step==='length'||F.step==='area',
    msg:'先做②③④三组对照，每次只看电流表示数与灯的亮度，再记这一组。'}),
  stepRecordReady:CE.resistanceFactorsConclusionReady,
  motion:{idleHint:()=>'观察器材和写结论这两步画面不动；点「连播全部阶段」会按教材顺序把 A、B、D、C 依次接入、看电流怎么变。',
    hint:()=>'只换一个条件，其余条件不变；记下电流表示数，把三组放在一起比较（转换法＋控制变量法）。'},
  prompt:()=>'A 与 B、B 与 D、B 与 C 各自只换了什么条件？电流表示数怎样变？把三组数据放在一起，自己写出材料、长度、横截面积对电阻的影响。'
};
Object.assign(EXPS94,EXPS95);

Object.assign(GUESSES,{
  g95a:{q:'同一只小灯泡，从一节干电池改接两节串联干电池，会怎样？',options:['变亮','变暗','亮度不变'],answer:0},
  g95b:{q:'串联电路里电源两端电压 U 与两灯两端 U1、U2，你猜是什么关系？',options:['U = U1 + U2','U = U1 = U2','U 最小'],answer:0},
  g95c:{q:'并联电路里两条支路两端 U1、U2 与电源两端 U，你猜是什么关系？',options:['U = U1 = U2','U = U1 + U2','U1 最大'],answer:0},
  g95d:{q:'长短粗细相同的铜丝换成镍铬合金丝，小灯泡会怎样？',options:['变暗','变亮','不变'],answer:0},
  g95e:{q:'闭合开关前，滑动变阻器的滑片应该放在哪儿？',options:['阻值最大处','阻值最小处','任意位置'],answer:0},
  g95f:{q:'把铅笔芯上的移动夹往固定夹靠近，小灯泡会怎样？',options:['连续变亮','连续变暗','不变'],answer:0},
  g95g:{q:'其它条件不变，把镍铬合金丝换成更长的，电流表示数会怎样？',options:['变小','变大','不变'],answer:0}
});
Object.keys(EXPS95).forEach(k=>{
  TB94_KINDS[k]={name:EXPS95[k].name,cols:EXPS95[k].cols,wide:true,
    summary:()=>'',chart:EXPS95[k].chart===null?false:undefined};
});
Object.assign(KINDS_WITH_SUMMARY,TB94_KINDS);
