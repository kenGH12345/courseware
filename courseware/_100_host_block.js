/* ---- 第一百节：九全第二十一章四课宿主配置化接线 ----
 * 一份 i100MakeExp() 装配器 + 4 行配置表；不改 motionCfg／paintStep／labTick 调度代码。
 * 做中学闭环仍走 InquiryCore：先猜 → 跑完一组再记 → 自己写结论。 */
const I100_KEYS=E.I100_KINDS.slice();
const I100_DEF={
  emWaveGeneration:{name:'时断时续的电流能够产生电磁波',chapter:'21.1 电磁波的海洋',rig:'i100GenerationRig',guess:'g59',
    /* 第一百零三节：教材三次观察各有该看的接触方式，步骤条是主控。 */
    stepContact:{once:'tap',steady:'hold',rub:'rub'},
    gear:['收音机','旧干电池','导线'],
    defaults:{step:'tune',contact:'tap'},
    controls:[{key:'step',label:'教材做到哪一步',options:[['tune','① 调收音机到无电台'],['once','② 只碰一次'],['steady','③ 稳定接通'],['rub','④ 反复摩擦'],['judge','⑤ 自己写结论']]},
      {key:'contact',label:'导线另一端怎么接触电池',options:[['tap','碰一下（电流从无到有）'],['hold','按住不动（电流稳定）'],['rub','反复摩擦（时断时续）']]}],
    cols:['教材步骤','导线与电池的接触','电流是否迅速变化','收音机听到的声音','能否说明产生了电磁波'],
    prompt:'把只碰一次、按住不动、反复摩擦三组都记下后自己写：哪一组电流在迅速变化？收音机的「咔咔」声跟电流变化有什么关系？为什么说稳定接通的那一组是关键对照？别只抄一组现象。',
    hint:'21.1 探究电磁波的产生：按教材三次观察各记一组——刚接通、接通后电流稳定、反复摩擦时断时续；盯住电流与收音机的声音。'},
  emWaveVacuum:{name:'电磁波可以在真空中传播吗',chapter:'21.1 电磁波的海洋',rig:'i100VacuumRig',guess:'g60',
    /* 第一百零四节：步骤条写「抽空再呼叫」，就别让控件默认停在「没拨打」，
     * 否则四步都是静态死图、播放按钮也被 canRun 收起。 */
    stepCall:{air:'on',pump:'on',vacuum:'on'},
    gear:['手机两部','真空罩','抽气机','塑料袋','水槽','木盒','金属网罩'],
    defaults:{step:'air',place:'glass',call:'on'},
    controls:[{key:'step',label:'抽气做到哪一步',options:[['air','① 罩内还有空气'],['pump','② 逐渐抽气'],['vacuum','③ 抽空后再呼叫'],['judge','④ 自己写结论']]},
      {key:'place',label:'手机放在什么情境里',options:[['glass','透明玻璃罩'],['bag','塑料袋密封放水槽'],['box','密闭木盒'],['vacuum','透明真空罩（可抽气）'],['metal','金属网罩（屏蔽对照）']]},
      {key:'call',label:'是否用另一部手机呼叫',options:[['off','不呼叫'],['on','用另一部手机呼叫']]}],
    cols:['抽气做到哪一步','手机放在哪里','是否用另一部手机呼叫','罩内空气 / 示意','听到的铃声 / 示意','手机屏幕是否闪烁','呼叫是否联通'],
    prompt:'把抽气前、抽空后以及另外至少一种情境都记下后自己写：铃声与屏幕闪烁是不是一起消失的？这说明声音和电磁波对介质的要求有什么不同？金属网罩那一组又说明了什么？别只写「能传播」三个字。',
    hint:'21.1 电磁波在真空中传播：先在罩内有空气时呼叫，再抽空后呼叫，两种情境都要真的拨出去；另记水槽塑料袋、木盒或金属网罩中的一组作对照。'},
  emWaveTxRx:{name:'电磁波的发射与接收',chapter:'21.2 广播、电视和移动通信',rig:'i100TxRxRig',guess:'g61',
    gear:['电磁波发射器','接收器','传感器','采集器','计算机','扬声器','天线'],
    defaults:{step:'mic',band:'low',tune:'match',wave:'carrier'},
    controls:[{key:'step',label:'链路做到哪一步',options:[['mic','① 话筒与调制'],['tx','② 天线发射'],['rx','③ 天线接收与调谐'],['out','④ 解调到扬声器'],['judge','⑤ 自己写结论']]},
      {key:'band',label:'发射器频率档',options:[['low','低频率档'],['mid','中频率档'],['high','高频率档']]},
      {key:'wave',label:'发射器波形挡（教材配套课件给的两种挡）',options:[['carrier','载波挡'],['modulated','调制挡']]},
      {key:'tune',label:'接收端调谐器',options:[['match','调到发射器同一档'],['mismatch','没调到同一档']]}],
    cols:['链路做到哪一步','发射器频率档','发射器波形挡','调谐器','屏上波形疏密 / 示意','扬声器是否出声'],
    prompt:'把发射器换至少两档、调谐器调到与没调到、载波挡与调制挡各记一组后自己写：转动旋钮改频率时计算机屏幕上的波形怎么变？置于调制挡后波形又怎么变？调谐器选到特定频率在接收里起什么作用？说清发射端与接收端各有哪些环节，别只抄一组档位。',
    hint:'21.2 扩展性实验：先把发射器置于某一波形挡（载波挡）看屏幕波形、转动旋钮改频率看信号变化，再把发射器置于调制挡看调制后的波形；至少两档「调到同一档」加一组「没调到」的选台对照。线路要接牢、避开明显强电磁干扰（配套材料提示）。'},
  waterLightGuide:{name:'光沿水流传播',chapter:'21.3 卫星通信和光纤通信',rig:'i100WaterGuideRig',guess:'g62',
    gear:['塑料瓶','水','激光笔','光导纤维示意'],
    defaults:{step:'prepare',water:'off',laser:'off'},
    controls:[{key:'step',label:'演示做到哪一步',options:[['prepare','① 瓶侧开孔盛水'],['aim','② 激光水平射向小孔'],['flow','③ 放水看地面光斑'],['fiber','④ 对照光纤内壁反射'],['judge','⑤ 自己写结论']]},
      {key:'water',label:'瓶内水',options:[['off','不放水（对照）'],['on','开小孔让水流出']]},
      {key:'laser',label:'激光笔',options:[['off','关激光（对照）'],['on','激光水平射向小孔']]}],
    cols:['演示做到哪一步','瓶内水','激光笔','光走的路径','内壁反射次数 / 示意','地面是否有光斑'],
    prompt:'把开孔放水、激光对准小孔那组与关水或关激光的对照都记下后自己写：为什么这次光不沿直线传播？光在弯弯的水流里是怎么到地面的？流出的水柱相当于光纤通信里的什么？这和激光在光导纤维内壁多次反射有什么相同之处？别只写「光弯了」。',
    hint:'21.3 演示 水流导光：先开孔盛水、再让激光从另一侧水平射向小孔，放水看地面光斑；关水或关激光留一组对照，最后看光纤内壁多次反射的示意。配套材料提醒小孔不宜过大或过小、水要加满、激光正对小孔、在较暗环境里观察，避免水流散成紊流。'}
};
/* 🔴 第一百零六节（ken哥「状态切换完就自动一直播，不用点开始，也不用停下来，
 * 除非真的是一次的」）：按教材分档，只有「反复摩擦」是时断时续不断重复的，
 * 所以只有它一直播；刚接通、抽气、链路推进、水流导光都是做一次看完现象就停。
 * 由配置表声明，宿主不写实验名的硬编码分支。 */
const I100_LOOP={
  emWaveGeneration:p=>p.step==='rub',
  emWaveVacuum:()=>false,emWaveTxRx:()=>false,waterLightGuide:()=>false
};
/* 自动播只给 21.1 第一课的三次观察：这一课的「状态切换」就是教材三次观察本身。
 * 真空传播／发射接收／水流导光保留「先猜 → 点开始实验 → 记录」，因为教材与
 * 第一百零二节查到的配套教学设计都要求「先预测，再看结果」，一进就自动演完
 * 会把预测环节吃掉。范围由配置声明，宿主不写实验名硬编码。 */
const I100_AUTO={emWaveGeneration:()=>true};
function i100Loop(k,p){return !!(I100_LOOP[k]&&I100_LOOP[k](p||{}))}
function i100Auto(k,p){return !!(I100_AUTO[k]&&I100_AUTO[k](p||{}))}
/* 装配器只做接线：把一行配置翻译成 EXPS 条目，调度代码一行不改。 */
function i100MakeExp(k,D){
  return {name:D.name,gear:D.gear,stepContact:D.stepContact,stepCall:D.stepCall,solveKind:k,defaults:Object.assign({},D.defaults),
    controls:D.controls,solve:p=>E.i100Solve(k,p),sample:(p,r)=>r.values,
    scene:()=>[{id:'i100rig',type:D.rig,x:0,y:0}],
    viewOf:(p,sol,m,frame)=>({i100rig:{frame:frame||(sol&&sol.frame)||E.i100Frame(k,p,null)}}),
    frameOf:(p,m)=>m?E.i100Frame(k,p,m.u):null,
    liveValues:(p,sol,m,f)=>f.readout,
    readoutValues:p=>E.i100Frame(k,p||Object.assign({},D.defaults),null).readout,
    /* 第一百零六节：循环态的提示由配置给，updateMotionBar() 每帧都读它，
     * 别在独立块里定时抢写同一个元素（会被下一帧覆盖，学生看不到）。 */
    motion:{duration:()=>E.i100MotionDuration(k),
      hint:p=>i100Loop(k,p)
        ?'按教材这一步要一直时断时续：画面自己反复演示，不用点开始，也不会停；随时可以记这一组。'
        :E.I100_RULE[k],
      enabled:p=>E.i100Frame(k,p||Object.assign({},D.defaults),null).rig.canRun,
      /* 第一百零六节：只给「反复摩擦」开循环。endless 由 labTick 动态判，
       * 布尔写法会按参数变，旧机械能实验的 endless:true 原样不动。 */
      endless:p=>i100Loop(k,p),replayAt:p=>E.i100MotionDuration(k)},
    status:r=>r.text,aux:()=>''};
}
const EXPS100={};
I100_KEYS.forEach(k=>{EXPS100[k]=i100MakeExp(k,I100_DEF[k])});
Object.assign(EXPS,EXPS100);
/* 第二十一章四课新建主题单文件，目录里那句「要新建主题」到这里才真正落实。 */
TOPICS.push({key:'infoTransmission',name:'电磁波与通信',chapter:'九年级全一册 第二十一章 · 电磁波及其应用',
  bridge:'先用收音机听见电磁波，再看它能不能穿过真空，然后看懂发射与接收，最后让光沿弯弯的水流走到远方。',
  exps:I100_KEYS.slice(),elements:I100_KEYS.map(k=>I100_DEF[k].rig),contact:false,
  tip:'按人教版 2024 九全第二十一章教材顺序做：21.1 时断时续的电流产生电磁波、电磁波可以在真空中传播吗；21.2 扩展性实验电磁波的发射与接收；21.3 演示水流导光，对照激光在光纤内壁多次反射。这四条都是定性观察，课件里的档位与次数全是课堂示意量，不是教材给的实测数据。每课都先猜、记够数据、自己写结论。'});
/* 4 课各配一道「先猜」：选项里不写教材结论句，猜完不立刻判对错。 */
const I100_GUESS_TABLE={
  g59:{q:'导线一直按住电池正极不动，收音机还会一直响吗？',options:['一直响','只在刚接通时响一次','完全不响'],answer:1},
  g60:{q:'把罩内空气抽空后再拨打罩里的手机，屏幕会…',options:['不再闪烁','仍然闪烁','先闪后不闪'],answer:1},
  g61:{q:'转动发射器旋钮改了频率，接收屏上的波形会…',options:['不变','跟着变','消失'],answer:1},
  g62:{q:'水从小孔流出、激光对准小孔时，光会…',options:['沿直线飞走','沿弯水流到地面','停在瓶里'],answer:1}
};
const I100_PROMPTS={},I100_HINTS={};
I100_KEYS.forEach(k=>{I100_PROMPTS[k]=I100_DEF[k].prompt;I100_HINTS[k]=I100_DEF[k].hint});
Object.assign(GUESS_OF_EXP,Object.fromEntries(I100_KEYS.map(k=>[k,I100_DEF[k].guess])));
Object.assign(PRESET_TOPIC,Object.fromEntries(I100_KEYS.map(k=>[k,'infoTransmission'])));
