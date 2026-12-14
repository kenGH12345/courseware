
/* =========================================================================
 * 第九十四节 · 九全第十五章五条课本演示（配置化接线）
 * -------------------------------------------------------------------------
 * 内核 CircuitEngine 只算规则帧/过程帧，元件层 CircuitElements 只画，
 * 这里只做：EXPS 配置表 → 通用调度（控件/步骤条/运动条/读数区）→ 做中学钩子 → 深链。
 * 新增一课只需在 EXPS94 里补一行配置 + 内核一帧 + 元件一行注册，不改调度代码。
 * ========================================================================= */
const CE=window.CircuitEngine, CV=window.CircuitElements;
const TB94={
  active:false,deep:'',exp:'chargeInteraction',p:{},motion:null,chain:null,raf:0,last:0,ctlSig:'',
  g:'g94a'
};
/* 控件表：stepTo 让「改控件」自动落到教材对应那一步（第八十九／九十节的教训）。 */
const TB94_FLOW=[{v:'current',t:'沿导线流动（电流方向）'},{v:'electron',t:'自由电子（与电流方向相反）'},{v:'none',t:'不显示'}];
const TB94_SPEC=[{v:'same',t:'L1、L2 规格相同（2.5 V + 2.5 V）'},{v:'different',t:'L1、L2 规格不同（2.5 V + 3.8 V）'}];
const TB94_POINT={seriesCurrent:[{v:'A',t:'A 点（L1 前）'},{v:'B',t:'B 点（两灯之间）'},{v:'C',t:'C 点（L2 后）'}],
  parallelCurrent:[{v:'A',t:'A 点（干路）'},{v:'B',t:'B 点（L1 支路）'},{v:'C',t:'C 点（L2 支路）'}]};
const TB94_CTLS={
  chargeInteraction:[
    {key:'handRod',label:'手持哪根棒',options:[{v:'glass',t:'丝绸摩擦过的玻璃棒'},{v:'rubber',t:'毛皮摩擦过的橡胶棒'}],stepTo:'approach'},
    {key:'hungRod',label:'吊起哪根棒',options:[{v:'glass',t:'丝绸摩擦过的玻璃棒'},{v:'rubber',t:'毛皮摩擦过的橡胶棒'}],stepTo:'approach'}],
  chargeInMetal:[{key:'rod',label:'用哪根棒连接 A、B',options:[{v:'rubber',t:'带绝缘柄的橡胶棒'},{v:'metal',t:'带绝缘柄的金属棒'}],stepTo:'connect'}],
  ledDirection:[
    {key:'ledDir',label:'LED 接法',options:[{v:'forward',t:'长脚（正极）朝电源正极'},{v:'reverse',t:'长脚（正极）朝电源负极'}],stepTo:'close'},
    {key:'shunt',label:'小灯泡两端是否接导线',options:[{v:'none',t:'不接导线'},{v:'lamp',t:'导线接在小灯泡两端'}],stepTo:'shunt'},
    {key:'flowMode',label:'显示',options:TB94_FLOW}],
  seriesCurrent:[
    {key:'spec',label:'小灯泡规格',options:TB94_SPEC,stepTo:'measure'},
    {key:'point',label:'电流表接在哪一点',options:TB94_POINT.seriesCurrent,stepTo:'measure'},
    {key:'flowMode',label:'显示',options:TB94_FLOW}],
  parallelCurrent:[
    {key:'spec',label:'小灯泡规格',options:TB94_SPEC,stepTo:'measure'},
    {key:'point',label:'电流表接在哪一点',options:TB94_POINT.parallelCurrent,stepTo:'measure'},
    {key:'flowMode',label:'显示',options:TB94_FLOW}]
};
const fmt94=v=>(Number(v)||0).toFixed(2);
const dash94=v=>(v===undefined||v===null||v==='')?'—':String(v);
/* 五课配置：名称/器材/控件/记录表列/取数/记录闸门/结论闸门/动效/图表，全在这里。 */
const EXPS94={
  chargeInteraction:{
    name:'摩擦起电与电荷间相互作用',chapter:'15.1 两种电荷',
    gear:['玻璃棒两根','丝绸','毛皮','橡胶棒','细线','铁架台'],guess:'g94a',
    defaults:{handRod:'glass',hungRod:'glass',step:'rub'},
    controls:TB94_CTLS.chargeInteraction,steps:()=>CE.CHARGE_VIEW.steps,chart:null,
    cols:[
      {t:'手持棒',v:r=>dash94(r.hand)},{t:'吊起棒',v:r=>dash94(r.hung)},
      {t:'电荷组合',v:r=>dash94(r.combo)},{t:'现象',v:r=>dash94(r.effect)}],
    sample:(F,n)=>({kind:'chargeInteraction',n,hand:CE.CHARGE_VIEW.rods[F.handRod].short,
      hung:CE.CHARGE_VIEW.rods[F.hungRod].short,combo:F.same?'同种电荷':'异种电荷',
      effect:F.effect,same:F.same,handRod:F.handRod,hungRod:F.hungRod,theta:F.theta}),
    readout:F=>[{k:'手持棒',v:CE.CHARGE_VIEW.rods[F.handRod].short+'（'+F.handCharge+'）'},
      {k:'吊起棒',v:CE.CHARGE_VIEW.rods[F.hungRod].short+'（'+F.hungCharge+'）'},
      {k:'现象',v:F.step==='rub'?'还没靠近':F.effect},{k:'电荷组合',v:F.step==='rub'?'—':(F.same?'同种':'异种')}],
    canRecord:F=>({ok:F.step!=='rub',msg:'先做②「手持棒靠近悬吊棒」，看到排斥或吸引再记这一组。'}),
    stepRecordReady:CE.chargeConclusionReady,
    motion:{idleHint:p=>'这一步先把棒摩擦起电；换到②「手持棒靠近悬吊棒」就能看悬吊棒怎么偏转。',
      hint:p=>'电子转移、手持棒靠近、悬吊棒偏转都按同一份帧播放。'},
    prompt:rec=>'两组里哪组排斥、哪组吸引？手持棒和吊起棒带的电荷有什么不同？由此怎么说明自然界只有两种电荷？'
  },
  chargeInMetal:{
    name:'电荷在金属棒中的定向移动',chapter:'15.1 两种电荷',
    gear:['验电器 A、B','带绝缘柄的橡胶棒','带绝缘柄的金属棒'],guess:'g94b',
    defaults:{rod:'metal',step:'charge'},
    controls:TB94_CTLS.chargeInMetal,steps:()=>CE.METAL_VIEW.steps,chart:null,
    cols:[
      {t:'连接棒',v:r=>dash94(r.rod)},{t:'A 箔张角',v:r=>dash94(r.aA)},
      {t:'B 箔张角',v:r=>dash94(r.aB)},{t:'电荷是否定向移动',v:r=>dash94(r.moved)}],
    sample:(F,n)=>({kind:'chargeInMetal',n,rod:CE.METAL_VIEW.rods[F.rod].short,
      aA:Math.round(F.angleA)+'°（示意）',aB:Math.round(F.angleB)+'°（示意）',
      moved:F.moved?'A → B':'没有',conductor:F.conductor,rodKey:F.rod}),
    readout:F=>[{k:'连接棒',v:CE.METAL_VIEW.rods[F.rod].short},
      {k:'A 箔张角',v:Math.round(F.angleA)+'°（示意）'},{k:'B 箔张角',v:Math.round(F.angleB)+'°（示意）'},
      {k:'电流方向',v:F.currentDir}],
    canRecord:F=>({ok:F.step!=='charge',msg:'先做②「用棒连接 A、B」，看清金属箔张角变化再记这一组。'}),
    stepRecordReady:CE.metalConclusionReady,
    motion:{idleHint:p=>p.rod==='rubber'
      ? '橡胶棒是绝缘体，电荷不能定向移动：这一步本来就没有电子沿棒流动，不给假按钮；换金属棒或先做①看初始状态。'
      : '这一步只摆出「A 带电、B 不带电」的初始状态；换到②用棒连接，才有电荷沿棒移动可以看。',
      hint:p=>'自由电子沿金属棒从 A 移到 B，A 张角减小、B 由闭合变张开；电流方向与电子相反。'},
    prompt:rec=>'橡胶棒和金属棒两组里，A、B 的金属箔张角各怎么变？哪一组发生了电荷的定向移动？由此怎么区分导体和绝缘体？'
  },
  ledDirection:{
    name:'发光的小灯泡会熄灭吗（二极管判断电流方向）',chapter:'15.2 电流和电路',
    gear:['小灯泡','LED','两节干电池','开关','导线'],guess:'g94c',
    defaults:{ledDir:'forward',shunt:'none',step:'close',flowMode:'current'},
    controls:TB94_CTLS.ledDirection,steps:()=>CE.LED_VIEW.steps,chart:null,
    cols:[
      {t:'LED 接法',v:r=>dash94(r.dir)},{t:'灯泡两端导线',v:r=>dash94(r.shunt)},
      {t:'小灯泡',v:r=>dash94(r.bulb)},{t:'LED',v:r=>dash94(r.led)},
      {t:'判断的电流方向',v:r=>dash94(r.currentDir)}],
    sample:(F,n)=>({kind:'ledDirection',n,dir:CE.LED_VIEW.dirs[F.ledDir].short,
      shunt:CE.LED_VIEW.shunts[F.rig.shunt].short,bulb:F.bulbState,led:F.ledState,
      currentDir:F.currentDir,ledDir:F.ledDir,shuntKey:F.rig.shunt}),
    readout:F=>[{k:'LED 接法',v:CE.LED_VIEW.dirs[F.ledDir].short},
      {k:'小灯泡',v:F.bulbState},{k:'LED',v:F.ledState},{k:'电流方向',v:F.currentDir}],
    canRecord:F=>({ok:F.rig.closed,msg:'先做②「闭合开关看 LED」，有发光与否的现象再记这一组。'}),
    stepRecordReady:CE.ledConclusionReady,
    motion:{idleHint:p=>p.ledDir==='reverse'
      ? 'LED 反接时截止，回路里没有电流可以流；这里不给「按了却不动」的按钮，换回正接或先做①看接线。'
      : '这一步开关还没闭合，回路没有电流；换到②或③再看小点沿导线流动。',
      hint:p=>'橙色小点是规定电流方向，蓝色小点是自由电子（方向相反）；接上短接导线后小点会绕过小灯泡。'},
    prompt:rec=>'正接与反接时 LED 各是什么状态？据此怎么判断电路里有没有电流、电流往哪走？导线接在小灯泡两端后，为什么灯泡熄灭而 LED 还发光？'
  },
  seriesCurrent:{
    name:'探究串联电路中各处电流的关系',chapter:'15.5 串、并联电路中电流的规律',
    gear:['规格不同的小灯泡','电流表','电源','开关','导线'],guess:'g94d',
    defaults:{spec:'same',point:'A',step:'measure',flowMode:'current'},
    controls:TB94_CTLS.seriesCurrent,steps:()=>CE.CURRENT_VIEW.steps,
    chart:{x:'n',y:'I',xLabel:'测量次数',yLabel:'I / A',title:'每次测得的电流（横轴次数，纵轴 I/A）'},
    cols:[
      {t:'灯泡规格',v:r=>dash94(r.spec)},{t:'测点',v:r=>dash94(r.point)},
      {t:'IA/A',v:r=>r.IA==null?'—':fmt94(r.IA)},{t:'IB/A',v:r=>r.IB==null?'—':fmt94(r.IB)},
      {t:'IC/A',v:r=>r.IC==null?'—':fmt94(r.IC)}],
    sample:(F,n)=>({kind:'seriesCurrent',n,I:F.IAt,spec:TB94_SPEC.find(x=>x.v===F.spec).t,
      specKey:F.spec,point:F.point,IA:F.point==='A'?F.IA:null,
      IB:F.point==='B'?F.IB:null,IC:F.point==='C'?F.IC:null}),
    readout:F=>[{k:'IA / A',v:fmt94(F.IA)},{k:'IB / A',v:fmt94(F.IB)},
      {k:'IC / A',v:fmt94(F.IC)},{k:'当前 '+F.point+' 点',v:fmt94(F.IAt)}],
    canRecord:F=>({ok:F.step==='measure'||F.step==='change',
      msg:'先做②「A／B／C 三点测量」，按教材把电流表分别接到三个位置再逐点记。'}),
    stepRecordReady:CE.seriesConclusionReady,
    motion:{idleHint:p=>'这一步是设计电路或写结论，画面上没有电流在流；换到②／③就能看小点沿唯一的路径流动。',
      hint:p=>'电流只有一条路径：A、B、C 三处读数相同；换不同规格灯泡再做几次，结论才有普遍性。'},
    prompt:rec=>'同一轮里 A、B、C 三点的电流各是多少？换用不同规格灯泡后还相等吗？为什么教材要求换规格再做几次？'
  },
  parallelCurrent:{
    name:'探究并联电路中干路电流与各支路电流的关系',chapter:'15.5 串、并联电路中电流的规律',
    gear:['规格不同的小灯泡','电流表','电源','开关','导线'],guess:'g94e',
    defaults:{spec:'same',point:'A',step:'measure',flowMode:'current'},
    controls:TB94_CTLS.parallelCurrent,steps:()=>CE.PARALLEL_VIEW.steps,
    chart:{x:'n',y:'I',xLabel:'测量次数',yLabel:'I / A',title:'每次测得的电流（横轴次数，纵轴 I/A）'},
    cols:[
      {t:'灯泡规格',v:r=>dash94(r.spec)},{t:'测点',v:r=>dash94(r.point)},
      {t:'IA/A',v:r=>r.IA==null?'—':fmt94(r.IA)},{t:'IB/A',v:r=>r.IB==null?'—':fmt94(r.IB)},
      {t:'IC/A',v:r=>r.IC==null?'—':fmt94(r.IC)},{t:'IB+IC/A',v:r=>r.sumBC==null?'—':fmt94(r.sumBC)}],
    sample:(F,n)=>({kind:'parallelCurrent',n,I:F.IAt,spec:TB94_SPEC.find(x=>x.v===F.spec).t,
      specKey:F.spec,point:F.point,IA:F.point==='A'?F.IA:null,
      IB:F.point==='B'?F.IB:null,IC:F.point==='C'?F.IC:null,
      sumBC:F.point==='A'?F.circuit.sumBC:null}),
    readout:F=>[{k:'IA（干路）/ A',v:fmt94(F.IA)},{k:'IB（支路）/ A',v:fmt94(F.IB)},
      {k:'IC（支路）/ A',v:fmt94(F.IC)},{k:'IB + IC / A',v:fmt94(F.circuit.sumBC)}],
    canRecord:F=>({ok:F.step==='measure'||F.step==='change',
      msg:'先做②「A／B／C 三处测量」，按教材把电流表分别接到干路与两条支路再逐点记。'}),
    stepRecordReady:CE.parallelConclusionReady,
    motion:{idleHint:p=>'这一步是设计电路或写结论，画面上没有电流在流；换到②／③就能看小点在分流点分开、汇合点合拢。',
      hint:p=>'小点在分流点分成两路、在汇合点合拢；干路读数等于两支路读数之和。'},
    prompt:rec=>'干路 A 点的电流和两条支路 B、C 点各是多少？IB+IC 与 IA 比一比；为什么换不同规格灯泡后这个关系仍成立？'
  }
};
/* 猜想：先猜不判对错，做完用记录表检验；不替学生写答案。 */
Object.assign(GUESSES,{
  g94a:{q:'用丝绸摩擦过的玻璃棒靠近另一根被吊起的玻璃棒，会怎样？',options:['互相排斥','互相吸引','没有反应'],answer:0},
  g94b:{q:'用金属棒把带电的 A 与不带电的 B 连起来，B 的金属箔会怎样？',options:['由闭合变张开','仍然闭合','先张开再闭合'],answer:0},
  g94c:{q:'把导线接在小灯泡两端，小灯泡和 LED 各会怎样？',options:['小灯泡熄灭、LED 仍发光','两个都熄灭','两个都更亮'],answer:0},
  g94d:{q:'串联电路里 A、B、C 三点的电流，你猜是什么关系？',options:['三点相等','A 点最大、C 点最小','越靠近正极越大'],answer:0},
  g94e:{q:'并联电路里干路 A 点和两条支路 B、C 点的电流，你猜是什么关系？',options:['IA = IB + IC','IA = IB = IC','IA 最小'],answer:0}
});
/* 宽记录表挂进同一个 kinds 引用（骨架持有的是 KINDS_WITH_SUMMARY 这个对象）。 */
const TB94_KINDS={};
Object.keys(EXPS94).forEach(k=>{
  TB94_KINDS[k]={name:EXPS94[k].name,cols:EXPS94[k].cols,wide:true,
    summary:()=>'',chart:EXPS94[k].chart===null?false:undefined};
});
Object.assign(KINDS_WITH_SUMMARY,TB94_KINDS);

/* ---------- 通用调度：一份代码服务五课 ---------- */
TB94.expOf=()=>TB94.exp;
TB94.has=k=>Object.prototype.hasOwnProperty.call(EXPS94,k);
TB94.exps=()=>EXPS94;
TB94.cfg=()=>EXPS94[TB94.exp];
TB94.frame=function(withMotion){
  if(withMotion&&TB94.chain)return CE.f95chainFrame(TB94.exp,TB94.p,TB94.chain.u);
  return (withMotion&&TB94.motion)?CE.f94motionFrame(TB94.exp,TB94.p,TB94.motion.u):CE.solve(TB94.exp,TB94.p);
};
TB94.chartFor=k=>EXPS94[k]?EXPS94[k].chart:null;
TB94.questForKind=k=>EXPS94[k]?EXPS94[k].guess:undefined;
TB94.stepRecordReady=(k,rec)=>EXPS94[k]?EXPS94[k].stepRecordReady(rec):rec.length>=2;
TB94.canRecord=()=>TB94.active?TB94.cfg().canRecord(TB94.frame(false)):null;
TB94.gearList=()=>{
  const c=TB94.cfg(),F=TB94.frame(false);
  return c.gear.map(x=>'· '+x).concat(['当前步骤：'+F.stepName,'现象／读数：'+F.statusText]);
};
TB94.readSample=()=>{
  if(!TB94.active)return null;
  const F=TB94.frame(false),gate=TB94.cfg().canRecord(F);
  if(!gate.ok){showToast(gate.msg);return null}
  return TB94.cfg().sample(F,(state.records||[]).length+1);
};
TB94.promptFor=(k,rec)=>EXPS94[k]?EXPS94[k].prompt(rec||[]):'请根据记录的数据写下你的结论。';
TB94.motionCfg=()=>{
  const k=TB94.exp,c=EXPS94[k],F=CE.solve(k,TB94.p);
  return {duration:()=>CE.f94motionDuration(k),
    enabled:()=>!!F.rig.canRun,
    idleHint:()=>c.motion.idleHint(TB94.p),
    hint:()=>c.motion.hint(TB94.p)};
};
const TB94_CHAPTER_NAME=Object.freeze({15:'第十五章',16:'第十六章',17:'第十七章',18:'第十八章',19:'第十九章'});
TB94.renderLessonMeta=()=>{
  const c=TB94.cfg(),n=parseInt(c.chapter,10),chapter=TB94_CHAPTER_NAME[n]||('第'+n+'章');
  $('#tbChapter').textContent='课本实验 · '+chapter;
  $('#tbChapterNote').textContent=TB94.deep
    ?'本课依据人教版 2024 九全 '+c.chapter+' 的教材演示与实验；从课本目录进来只显示这一课。'
    :'完整实验台按各课对应章节的人教版 2024 九全教材演示与实验做，点卡片换课；当前课为 '+c.chapter+'。';
};
TB94.renderTabs=()=>{
  const keys=TB94.deep?[TB94.deep]:Object.keys(EXPS94);
  $('#tbTabs').innerHTML=keys.map(k=>
    `<button class="btn tb-tab${k===TB94.exp?' on':''}" data-tb94-exp="${k}" aria-pressed="${k===TB94.exp}">`
    +`<b>${EXPS94[k].chapter}</b><br>${EXPS94[k].name}</button>`).join('');
};
TB94.renderControls=()=>{
  /* 滑片类控件的值不进签名：拖到一半不能把 input 重排掉，值由 syncRanges 同步。 */
  const c=TB94.cfg(),sig=TB94.exp+'|'+c.controls.map(x=>x.key+':'+(x.type==='range'?'range':TB94.p[x.key])).join(',');
  if(TB94.ctlSig===sig)return;
  TB94.ctlSig=sig;
  $('#tbControls').innerHTML=c.controls.map(ct=>ct.type==='range'
    ? `<label class="tb-ctl"><span>${ct.label}</span><input type="range" data-tb94-ctl="${ct.key}"`
      +` min="${ct.min}" max="${ct.max}" step="${ct.step}" value="${TB94.p[ct.key]}"`
      +` aria-label="${ct.label}"><b class="tb-range-val" data-tb94-range-val="${ct.key}">${TB94.p[ct.key]}</b></label>`
    : `<label class="tb-ctl"><span>${ct.label}</span><select data-tb94-ctl="${ct.key}">`
    +ct.options.map(o=>`<option value="${o.v}"${String(TB94.p[ct.key])===String(o.v)?' selected':''}>${o.t}</option>`).join('')
    +'</select></label>').join('')
    +'<p class="tip-small">控件改动会落到教材对应那一步；画面里的步骤条也可以直接点。</p>';
  $('#tbTextbook').textContent=CE.F94_TEXTBOOK[TB94.exp];
};
TB94.syncRanges=()=>{
  TB94.cfg().controls.filter(ct=>ct.type==='range').forEach(ct=>{
    const el=$('#tbControls [data-tb94-ctl="'+ct.key+'"]');
    if(el)el.value=String(TB94.p[ct.key]);
    const b=$('#tbControls [data-tb94-range-val="'+ct.key+'"]');
    if(b)b.textContent=String(TB94.p[ct.key]);
  });
};
TB94.renderSteps=()=>{
  const c=TB94.cfg(),steps=c.steps(),cur=TB94.p.step;
  $('#tbSteps').innerHTML=Object.keys(steps).map(k=>
    `<button class="btn${k===cur?' on':''}" data-tb94-step="${k}" aria-pressed="${k===cur}">${steps[k]}</button>`).join('');
};
TB94.renderReadout=F=>{
  $('#tbReadout').innerHTML=TB94.cfg().readout(F).map(x=>
    `<div class="ro"><b>${x.k}</b><span>${x.v}</span></div>`).join('');
};
TB94.renderMotion=S=>{
  const m=TB94.motionCfg(),on=m.enabled(),host=$('#tbMotion');
  const canChain=CE.F95_KEYS&&CE.F95_KEYS.indexOf(TB94.exp)>=0;
  const chainBtn=canChain?`<button class="btn" data-tb94-motion="${TB94.chain?'stopchain':'chain'}" id="tbChainBtn">`
    +`${TB94.chain?'■ 停止连播':'▶ 连播全部阶段'}</button>`:'';
  if(TB94.chain){
    const dur=CE.f95ChainDuration(TB94.exp),p=Math.round(TB94.chain.u/dur*100);
    const A=CE.f95ChainAt(TB94.exp,TB94.chain.u);
    const label=`连播 ${p}% · 第 ${A.index+1}/${A.count} 阶段：${S.stepName}`;
    /* 连播中按钮 DOM 不能逐帧重建：真人点「停止连播」时点击不能落在被替换掉的节点上。 */
    const txtEl=host.querySelector('[data-tb94-chain]'),barEl=host.querySelector('.tb-motion-bar i');
    const btnEl=host.querySelector('#tbChainBtn');
    if(txtEl&&barEl&&btnEl&&btnEl.dataset.tb94Motion==='stopchain'){
      txtEl.textContent=label;barEl.style.width=p+'%';
    }else{
      host.innerHTML=chainBtn+`<span class="tb-motion-txt" data-tb94-chain="1">${label}</span>`
        +`<div class="tb-motion-bar"><i style="width:${p}%"></i></div>`;
    }
  }else if(TB94.motion){
    const p=Math.round(TB94.motion.u/m.duration()*100);
    host.innerHTML=chainBtn+`<button class="btn pri" data-tb94-motion="stop">■ 停止</button>`
      +`<span class="tb-motion-txt">播放中 ${p}% · ${m.hint()}</span>`
      +`<div class="tb-motion-bar"><i style="width:${p}%"></i></div>`;
  }else if(on){
    host.innerHTML=chainBtn+`<button class="btn pri" data-tb94-motion="start" id="tbMotionBtn">▶ 运行实验</button>`
      +`<span class="tb-motion-txt">${m.hint()}</span>`;
  }else{
    host.innerHTML=chainBtn+`<span class="tb-motion-txt" data-tb94-idle="1">${m.idleHint()}</span>`;
  }
};
TB94.renderFrame=()=>{
  /* 连播：参数、步骤条、控件、状态栏与读数都按「当前阶段」的静止帧走，
     画面另读这一阶段的过程帧；动画不冲掉课本读数。 */
  if(TB94.chain)Object.assign(TB94.p,CE.f95ChainParams(TB94.exp,TB94.chain.u));
  const F=TB94.frame(true),S=TB94.frame(false),c=TB94.cfg();
  $('#tbBoard').innerHTML=CV.paintRig(TB94.exp,F);
  $('#tbStatus').textContent=S.statusText;
  $('#tbRule').textContent='规律（教材）：'+S.ruleText+'　'+CE.F94_DEMO;
  $('#tbBadge').textContent=c.chapter+' · '+S.stepName;
  TB94.renderSteps();TB94.renderControls();TB94.syncRanges();
  TB94.renderReadout(S);   /* 读数区只读静止帧，动画不冲掉课本读数 */
  TB94.renderMotion(S);
};
TB94.renderAll=()=>{
  TB94.renderLessonMeta();TB94.renderTabs();TB94.renderControls();TB94.renderSteps();TB94.renderFrame();
  InquiryCore.syncSteps();
};
/* 换课：参数各自归位、动画停下；记录表跟着换实验清空（同一份表一次只做一个实验，
 * 和力学／光学课件换实验时的口径一致，不让上一课的数据串进这一课的宽表）。 */
TB94.setExp=k=>{
  if(!EXPS94[k])return;
  TB94.exp=k;TB94.p=Object.assign({},EXPS94[k].defaults);TB94.motion=null;TB94.chain=null;TB94.ctlSig='';
  if(TB94.raf){cancelAnimationFrame(TB94.raf);TB94.raf=0}
  state.records=[];state.conclusion='';
  const ch=TB94.chartFor(k);
  if(ch)InquiryCore.setChart(ch);
  InquiryCore.renderSteps();InquiryCore.renderDataPanel();
  TB94.renderAll();
};
/* 改参数保留当前动画相位（不瞬移回起点），只重算帧。 */
TB94.recalcKeepMotion=()=>{TB94.renderFrame();TB94.renderSteps();InquiryCore.syncSteps()};
TB94.tick=function(ts){
  if(!TB94.motion&&!TB94.chain)return;
  if(!TB94.last)TB94.last=ts;
  const dt=Math.min(0.08,(ts-TB94.last)/1000);TB94.last=ts;
  if(TB94.chain){
    TB94.chain.u+=dt;
    if(TB94.chain.u>=CE.f95ChainDuration(TB94.exp)){
      TB94.chain=null;TB94.last=0;TB94.raf=0;
      Object.assign(TB94.p,CE.f95ChainParams(TB94.exp,CE.f95ChainDuration(TB94.exp)));
      TB94.renderFrame();return}
  }else{
    TB94.motion.u+=dt;
    const dur=TB94.motionCfg().duration();
    if(TB94.motion.u>=dur){TB94.motion=null;TB94.last=0;TB94.raf=0;TB94.renderFrame();return}
  }
  TB94.renderFrame();
  TB94.raf=requestAnimationFrame(TB94.tick);
};
TB94.start=()=>{
  if(TB94.motion||!TB94.motionCfg().enabled())return;
  TB94.motion={u:0};TB94.last=0;
  TB94.raf=requestAnimationFrame(TB94.tick);
};
TB94.startChain=()=>{
  if(TB94.motion||TB94.chain)return;
  if(!CE.F95_KEYS||CE.F95_KEYS.indexOf(TB94.exp)<0)return;
  TB94.chain={u:0};TB94.last=0;
  Object.assign(TB94.p,CE.f95ChainParams(TB94.exp,0));
  TB94.raf=requestAnimationFrame(TB94.tick);
  TB94.renderFrame();
};
TB94.stop=()=>{
  TB94.motion=null;TB94.chain=null;TB94.last=0;
  if(TB94.raf){cancelAnimationFrame(TB94.raf);TB94.raf=0}
  TB94.renderFrame();
};
TB94.applyDeep=deep=>{
  if(!EXPS94[deep])return false;
  TB94.deep=deep;TB94.active=true;
  TB94.setExp(deep);
  switchView('textbook');
  tocBackBar(TOC_DEEP,EXPS94[deep].name+'（'+EXPS94[deep].chapter+' 课本实验）');
  return true;
};
TB94.isDeep=d=>Object.prototype.hasOwnProperty.call(EXPS94,d);
window.__TB94__=TB94;

/* 事件委托：控件、步骤条、实验卡、运动按钮都只绑一次，重绘不丢事件。 */
$('#tbControls').addEventListener('input',e=>{
  const t=e.target&&e.target.closest&&e.target.closest('input[type=range][data-tb94-ctl]');if(!t)return;
  const key=t.dataset.tb94Ctl,ct=TB94.cfg().controls.find(x=>x.key===key);
  TB94.p[key]=Number(t.value);
  const b=$('#tbControls [data-tb94-range-val="'+key+'"]');if(b)b.textContent=t.value;
  if(ct&&ct.stepTo)TB94.p.step=(typeof ct.stepTo==='function')?ct.stepTo(TB94.p):ct.stepTo;
  TB94.recalcKeepMotion();
});
$('#tbControls').addEventListener('change',e=>{
  const t=e.target&&e.target.closest&&e.target.closest('[data-tb94-ctl]');if(!t)return;
  const key=t.dataset.tb94Ctl,ct=TB94.cfg().controls.find(x=>x.key===key);
  TB94.p[key]=t.type==='range'?Number(t.value):t.value;
  if(ct&&ct.stepTo)TB94.p.step=(typeof ct.stepTo==='function')?ct.stepTo(TB94.p):ct.stepTo;
  TB94.recalcKeepMotion();
});
$('#tbSteps').addEventListener('click',e=>{
  const t=e.target&&e.target.closest&&e.target.closest('[data-tb94-step]');if(!t)return;
  TB94.p.step=t.dataset.tb94Step;
  if(CE.f95StepParams)Object.assign(TB94.p,CE.f95StepParams(TB94.exp,TB94.p.step));
  TB94.recalcKeepMotion();
});
$('#tbTabs').addEventListener('click',e=>{
  const t=e.target&&e.target.closest&&e.target.closest('[data-tb94-exp]');if(!t)return;
  TB94.setExp(t.dataset.tb94Exp);
});
$('#tbMotion').addEventListener('click',e=>{
  const t=e.target&&e.target.closest&&e.target.closest('[data-tb94-motion]');if(!t)return;
  const a=t.dataset.tb94Motion;
  if(a==='start')TB94.start();else if(a==='chain')TB94.startChain();else TB94.stop();
});
$('#tbRecBtnTextbook').onclick=()=>InquiryCore.recordReading();
$('#tbRecClearTextbook').onclick=()=>{state.records=[];state.conclusion='';InquiryCore.renderDataPanel();TB94.renderFrame()};
$('#tbReportBtnTextbook').onclick=()=>InquiryCore.openReport();
/* 重置绑定放在宿主源块里，后续内联刷新不会把它抹掉。
 * 先停自动对照，再回本课默认参数；125 节另有会话计时状态时一并归零。 */
$('#tbResetTextbook').onclick=()=>{
  if(window.__I125__&&window.__I125__.stopAuto)window.__I125__.stopAuto();
  if(window.__I128__&&window.__I128__.stopHeat)window.__I128__.stopHeat();
  TB94.setExp(TB94.exp);
  if(window.__I125__&&window.__I125__.resetSession)window.__I125__.resetSession();
};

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
/* 不带 ?exp= 直接打开课件时，课本实验页也能用；默认落第一课的静止帧。 */
TB94.setExp(TB94.exp);
/* 课本目录深链：?exp=chargeInteraction 等五个键直接落在那一课（单课模式）。 */
if(TB94.isDeep(TOC_DEEP))TB94.applyDeep(TOC_DEEP);
