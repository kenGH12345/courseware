/* ==========================================================================
 * 第一百二十八节 · 17.1 两条电学探究与 19.1 保险丝作用（V 层）
 * 只画不算：电表、滑片、熔丝、灯泡、通断状态全部读同一份 F/F.rig。
 * 开关、电阻卡、故障负载和保险丝直接点；滑片直接拖，不生成重复下拉框。
 * 〔用户提供的外部作品源码·中〕借实物电阻、弧形电表、直接操作与电流方向反馈；
 * 不照搬深色单文件、双套控制 UI、自动换电阻断电或一键替学生写结论。
 * ========================================================================== */
function e128Style(){
  return `<style>
    .e128-current-flow{stroke-dasharray:2 13;animation:e128dash .85s linear infinite}
    @keyframes e128dash{to{stroke-dashoffset:-15}}
    [data-e128-hit],[data-e125-hit]{cursor:pointer}
    [data-e128-hit="slide"]{cursor:ew-resize}
    [data-e128-hit] text,[data-e125-hit] text{pointer-events:none}
  </style><defs>
    <linearGradient id="e128MeterFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e8eef5"/></linearGradient>
    <linearGradient id="e128ResistorBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e8c8"/><stop offset=".48" stop-color="#d7b67d"/><stop offset="1" stop-color="#a77b45"/></linearGradient>
  </defs>`;
}
function e128Head(kind,F,title,sub){
  /* 教材步骤已经由宿主统一放在实验面板左上角；画布不画第二张空步骤卡。 */
  return e128Style()+e125Head(kind,F,title,sub);
}
function e128Flow(pts,on,attr,current){
  if(!on)return '';
  const I=Math.max(0,Number(current)||0),dur=Math.max(.35,1.25/(.3+I*3));
  const a=pts[0],b=pts[1],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,
    deg=Math.atan2(dy,dx)*180/Math.PI,x=a.x+dx*.55,y=a.y+dy*.55;
  return `<g data-e128-flow="${attr||'main'}" data-e128-flow-current="${f(I,3)}" pointer-events="none">`
    +`<polyline points="${pts.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="#f59e0b"`
    +` stroke-width="4" stroke-linecap="round" class="e128-current-flow" style="animation-duration:${f(dur,2)}s"/>`
    +`<path data-e128-flow-arrow="1" d="M-7 -5 L7 0 L-7 5 Z" fill="#d97706" transform="translate(${f(x)} ${f(y)}) rotate(${f(deg,1)})"/></g>`;
}
/* 电表读数只读 F；指针归一化仅用于把读数映射到表盘，不参与电路计算。 */
function e128Meter(cx,cy,type,value,max,unit){
  const v=Number(value)||0,ratio=clamp(v/max,0,1),a=(-55+110*ratio)*Math.PI/180;
  const x2=cx+25*Math.sin(a),y2=cy+12-25*Math.cos(a);
  let ticks='';
  for(let i=0;i<=6;i++){
    const t=(-55+i*110/6)*Math.PI/180,x1=cx+29*Math.sin(t),y1=cy+12-29*Math.cos(t),
      x2t=cx+34*Math.sin(t),y2t=cy+12-34*Math.cos(t);
    ticks+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2t)}" y2="${f(y2t)}" stroke="#61708f" stroke-width="${i%3===0?1.8:1.1}"/>`;
  }
  return `<g data-e128-meter="${type}" data-e128-value="${f(v,3)}">`
    +`<rect x="${cx-43}" y="${cy-43}" width="86" height="91" rx="12" fill="url(#e128MeterFace)" stroke="#334155" stroke-width="2"/>`
    +`<path d="M${cx-34} ${cy+12} A34 34 0 0 1 ${cx+34} ${cy+12}" fill="none" stroke="#94a3b8" stroke-width="1.5"/>`
    +ticks+`<line data-e128-needle="${type}" x1="${cx}" y1="${cy+12}" x2="${f(x2)}" y2="${f(y2)}" stroke="#dc2626" stroke-width="2.4"/>`
    +`<circle cx="${cx}" cy="${cy+12}" r="4" fill="#17233d"/>`
    +txt(cx,cy-20,type,14,'middle',INK,'700')
    +txt(cx-29,cy+22,'0',8,'middle',MUTED)+txt(cx+29,cy+22,String(max),8,'middle',MUTED)
    +`<rect x="${cx-35}" y="${cy+27}" width="70" height="16" rx="3" fill="#fff" stroke="#cbd5e1"/>`
    +txt(cx,cy+38,f(v,3)+' '+unit,10,'middle',PRI,'700')+'</g>';
}
function e128Resistor(cx,cy,R,clickable){
  const bands={
    5:['#159447','#20262a','#20262a','#d6b34c'],
    10:['#875136','#20262a','#20262a','#d6b34c'],
    15:['#875136','#159447','#20262a','#d6b34c'],
    20:['#d8564c','#20262a','#20262a','#d6b34c']
  }[R]||['#875136','#20262a','#20262a','#d6b34c'];
  const body=`<g data-e128-resistor="${R}">`
    +`<line x1="${cx-55}" y1="${cy}" x2="${cx-35}" y2="${cy}" stroke="${INK}" stroke-width="2.6"/>`
    +`<line x1="${cx+35}" y1="${cy}" x2="${cx+55}" y2="${cy}" stroke="${INK}" stroke-width="2.6"/>`
    +`<rect x="${cx-35}" y="${cy-13}" width="70" height="26" rx="10" fill="url(#e128ResistorBody)" stroke="#7c4a21" stroke-width="1.8"/>`
    +bands.map((c,i)=>`<rect data-e128-band="${i}" x="${cx-23+i*13}" y="${cy-12}" width="6" height="24" rx="1" fill="${c}"/>`).join('')
    +`<path d="M${cx-27} ${cy-8} H${cx+27}" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`
    +txt(cx,cy+34,'定值电阻 '+R+' Ω'+(clickable?' · 点它依次换接':''),10.5,'middle',clickable?PRI:MUTED,clickable?'700':'500')+'</g>';
  return clickable?e125Hit('cycleR',cx-62,cy-42,124,88,body):body;
}
function e128Rheostat(slide){
  const x=480+120*slide;
  return `<g data-e128-hit="slide" data-e128-slide="${f(slide,3)}" style="cursor:ew-resize">`
    +`<rect data-e128-hit-pad="1" x="458" y="344" width="164" height="91" rx="10" fill="transparent"/>`
    +`<rect x="472" y="375" width="136" height="28" rx="9" fill="#e7dcc8" stroke="#6b5b45" stroke-width="1.8"/>`
    +Array.from({length:12},(_,i)=>`<path d="M${478+i*10} 379 q5 8 10 0" fill="none" stroke="#8a5a2b" stroke-width="1.6"/>`).join('')
    +`<line x1="480" y1="365" x2="600" y2="365" stroke="#64748b" stroke-width="3"/>`
    +`<rect data-e128-slide-track="1" x="480" y="350" width="120" height="30" fill="transparent"/>`
    +`<path d="M${f(x)} 365 V382" stroke="#334155" stroke-width="3"/>`
    +`<rect data-e128-slide-knob="1" x="${f(x-9)}" y="354" width="18" height="18" rx="4" fill="#2563eb" stroke="#1e40af" stroke-width="1.5"/>`
    +`<circle cx="${f(x)}" cy="363" r="3" fill="#dbeafe" pointer-events="none"/>`
    +txt(540,349,'滑动变阻器 · 拖滑片',11,'middle',MUTED,'700')
    +txt(540,424,'接入电阻 '+f(slide*20,1)+' Ω（最大 20 Ω）',10.5,'middle',MUTED)+'</g>';
}
function e128TaskCard(F){
  const resistance=F.kind==='currentResistance';
  return card(24,80,250,150,resistance?'先断电，再换电阻':'本课任务',resistance?[
    '初次闭合前滑片在最大阻值','换后闭合，重新拖滑片','每次都调回 3.00 V','至少记 3 种不同电阻'
  ]:[
    '定值电阻 R = 10 Ω 不变','只拖滑片改变电压 U','至少记 3 组不同电压','重复电压会提醒换一组'
  ],{tag:'e128-task',size:11,lh:21});
}
function e128ControlCard(F){
  if(F.kind==='currentVoltage')return card(24,250,250,190,'滑动变阻器在这里的作用',[
    '改变定值电阻两端电压','不是更换定值电阻','每稳定一次，读 U、I 再记录','图只画你亲手记下的点'
  ],{tag:'e128-control',size:11,lh:22});
  let s=card(24,250,250,220,'器材架 · 点电阻卡换接',[],{tag:'e128-control'});
  E.F128_RESISTORS.forEach((R,i)=>{
    const y=292+i*48,on=F.R===R;
    s+=e125Hit('R:'+R,38,y-22,222,42,
      `<rect x="40" y="${y-19}" width="208" height="36" rx="7" fill="${on?'#e5f0ff':'#f4f6fa'}"`
      +` stroke="${on?PRI:'#c9d4e6'}" stroke-width="${on?2.2:1.2}"/>`
      +txt(144,y+5,R+' Ω'+(on?' · 当前接入':' · 点这里换接'),11,'middle',on?PRI:MUTED,'700'));
  });
  return s;
}
function e128RightNote(F){
  return card(700,285,236,160,F.kind==='currentResistance'?'对照条件':'电路连接与图线',
    F.kind==='currentResistance'?['电流表串联在主回路','电压表并在定值电阻两端','不同电压的记录会拦住','图只画有效记录的点']
      :['电流表串联在主回路','电压表并在定值电阻两端','橙色电流只是方向示意','关系图只取已记录数据'],
    {tag:'e128-circuit-note',size:11,lh:22});
}
function e128ExploreRig(F,kind){
  const R=F.rig,on=R.closed,resistance=kind==='currentResistance';
  let s=e128Head(kind,F,'17.1 实验 · '+(resistance?'探究电流与电阻的关系':'探究电流与电压的关系'),
    resistance?'断电换电阻；每次都重新调滑片，使电压回到同一控制值':'同一定值电阻，移动滑片改变它两端的电压，记录多组 U、I')
    +e125Badge((on?'开关闭合':'开关断开')+' · 滑片接入 '+R.Rvar.toFixed(1)+' Ω'
      +(resistance?' · 控制电压 '+F.targetU.toFixed(2)+' V':' · R = 10 Ω 不变'),on)
    +e125Read(['定值电阻 R：'+F.R+' Ω','滑动变阻器：'+R.Rvar.toFixed(1)+' Ω',
      '电压表 U：'+F.U.toFixed(3)+' V','电流表 I：'+F.I.toFixed(3)+' A',
      resistance?'控制电压：'+F.targetU.toFixed(2)+' V':'本组条件：R 不变',
      resistance?'调回控制值：'+(F.atTarget?'已到':'还没到')+'；操作：'+(F.tuned?'已拖滑片':'未调'):'闭合前检查：'+(F.safe?'已完成':'未完成')],
      '本次读数（课堂示意）')
    +e128TaskCard(F)+e128ControlCard(F)+e128RightNote(F);
  /* 伏安法主回路：电源—开关—滑阻—电流表—定值电阻；电压表并在定值电阻两端。 */
  s+=wire([{x:320,y:240},{x:650,y:240},{x:650,y:400},{x:320,y:400},{x:320,y:240}],INK,2.6);
  s+=e128Flow([{x:320,y:240},{x:650,y:240},{x:650,y:400},{x:320,y:400},{x:320,y:240}],on,'explore',F.I);
  s+=batteryV(320,320,'6 V 学生电源（示意）');
  s+=e128Resistor(455,240,F.R,resistance);
  s+=e128Meter(600,240,'A',F.I,.6,'A');
  s+=wire([{x:435,y:185},{x:420,y:240}],MUTED,1.5)+wire([{x:475,y:185},{x:490,y:240}],MUTED,1.5);
  s+=e128Meter(455,160,'V',F.U,6,'V');
  s+=e128Rheostat(F.slide)+e125Switch(380,400,on,'switch');
  s+=txt(500,447,'点开关通断电 · 直接拖滑片'+(resistance?' · 断电后点实物电阻或左侧电阻卡':''),10.5,'middle',MUTED);
  return s+e125Tail(F,'',resistance
    ?'操作要点：换电阻后不能只读数就记；必须重新拖滑片，把电压调回本课控制值。'
    :'操作要点：先在最大阻值处闭合开关；之后每拖到一个新位置，看清 U、I 再记一组。');
}
function currentVoltageRigPaint(F){return e128ExploreRig(F,'currentVoltage')}
function currentResistanceRigPaint(F){return e128ExploreRig(F,'currentResistance')}

function e128FuseDevice(F){
  const R=F.rig,heat=R.heat||0,blown=R.blown;
  return e125Hit('fuse',385,190,140,84,
    `<rect x="391" y="198" width="128" height="64" rx="10" fill="${blown?'#fff1f2':'#fff'}"`
    +` stroke="${blown?'#dc2626':'#94a3b8'}" stroke-width="1.6"/>`
    +`<rect x="398" y="216" width="114" height="28" rx="14" fill="rgba(219,238,255,.45)" stroke="#668aa8" stroke-width="2"/>`
    +`<rect x="390" y="213" width="15" height="34" rx="3" fill="#aab4c3" stroke="#556274"/>`
    +`<rect x="505" y="213" width="15" height="34" rx="3" fill="#aab4c3" stroke="#556274"/>`
    +(blown
      ?`<path data-e128-fuse-gap="1" d="M405 230 H442 M468 230 H505" stroke="#6b7280" stroke-width="3"/>`
        +`<path d="M448 220 l14 20 M462 220 l-14 20" stroke="#dc2626" stroke-width="3"/>`
      :`<path data-e128-fuse-wire="1" d="M405 230 H505" stroke="${heat>0?'#dc5b32':'#4b5563'}" stroke-width="${f(2+heat*3,1)}"/>`
        +(heat>0?`<circle data-e128-fuse-glow="1" cx="455" cy="230" r="${f(10+heat*20,1)}" fill="rgba(239,88,45,${f(heat*.28,2)})"/>`:''))
    +txt(455,190,'铅锑合金保险丝（串联）',11,'middle',INK,'700')
    +txt(455,258,blown?'已熔断 · 点这里更换':'点它更换（须先断电并排故）',10,'middle',blown?'#dc2626':MUTED,'700'));
}
function e128LoadCards(F){
  let s=card(24,250,250,194,'点负载卡改变电路',[],{tag:'e128-load-control'});
  [['normal','正常负载 24 Ω','只接正常用电器'],['overload','并入 6 Ω 负载','制造过流故障']].forEach((v,i)=>{
    const y=302+i*65,on=F.load===v[0];
    s+=e125Hit('load:'+v[0],38,y-27,222,58,
      `<rect x="40" y="${y-23}" width="208" height="50" rx="8" fill="${on?'#e5f0ff':'#f4f6fa'}"`
      +` stroke="${on?PRI:'#c9d4e6'}" stroke-width="${on?2.2:1.2}"/>`
      +txt(144,y-2,v[1],11.5,'middle',on?PRI:MUTED,'700')
      +txt(144,y+16,v[2],10,'middle',MUTED));
  });
  return s;
}
function e128LampV(x,y,on){
  return `<g data-e128-lamp-v="1" data-e128-lit="${on?1:0}">`
    +`<line x1="${x}" y1="${y-42}" x2="${x}" y2="${y-21}" stroke="${INK}" stroke-width="2.6"/>`
    +`<line x1="${x}" y1="${y+21}" x2="${x}" y2="${y+42}" stroke="${INK}" stroke-width="2.6"/>`
    +(on?`<circle cx="${x}" cy="${y}" r="29" fill="rgba(255,214,80,.16)"/>`:'')
    +`<circle cx="${x}" cy="${y}" r="21" fill="${on?'#fff1a8':'#f2f5fa'}" stroke="${INK}" stroke-width="2"/>`
    +`<path d="M${x-12} ${y-12} L${x+12} ${y+12} M${x+12} ${y-12} L${x-12} ${y+12}" stroke="${on?'#d97706':'#9aa7bf'}" stroke-width="2.3"/>`
    +txt(x,y+36,'24 Ω 正常负载',10,'middle',MUTED)+'</g>';
}
function fuseActionRigPaint(F){
  const R=F.rig,on=R.closed,lit=on&&!R.blown;
  let s=e128Head('fuseAction',F,'19.1 安全用电 · 观察保险丝的作用',
    '12 V 低压安全演示：正常供电 → 过流发热 → 熔断断路 → 断电排故并更换')
    +e125Badge(R.blown?'保险丝已熔断 · 电路已切断':on?(R.over?'过流发热中 · 看熔丝':'正常供电中'):'开关断开',on&&!R.over)
    +e125Read(['低压电源：12 V（安全模型）','负载等效电阻：'+F.loadR.toFixed(1)+' Ω',
      '电路电流 I：'+F.I.toFixed(3)+' A','用电器电压：'+F.U.toFixed(1)+' V',
      '保险丝：'+(R.blown?'已熔断':'未熔断'),'发热过程：'+Math.round((R.heat||0)*100)+'%（课堂示意）',
      '用电器：'+(lit?'工作':'停止工作')],'本次现象（课堂示意）')
    +card(24,80,250,150,'必须亲手观察的两组',[
      '① 正常负载下闭合开关','记下电流与用电器状态','② 并入故障负载看熔丝','真熔断后再记第二组'
    ],{tag:'e128-task',size:11,lh:21})
    +e128LoadCards(F)
    +card(700,285,236,160,'熔断后的操作顺序',[
      '先点开关断电','再点正常负载卡撤故障','最后点保险丝更换','故障没排除不能恢复供电'
    ],{tag:'e128-circuit-note',size:11,lh:22});
  /* 保险丝与电流表串联在干路；正常负载和故障负载接在同一对节点之间。 */
  s+=wire([{x:320,y:230},{x:650,y:230},{x:650,y:330}],INK,2.6)
    +wire([{x:650,y:330},{x:650,y:400},{x:320,y:400},{x:320,y:230}],INK,2.6);
  s+=e128Flow([{x:320,y:230},{x:650,y:230},{x:650,y:400},{x:320,y:400},{x:320,y:230}],on,'fuse-main',F.I);
  s+=batteryV(320,320,'12 V 低压电源');
  s+=e128FuseDevice(F)+e128Meter(580,230,'A',F.I,2.5,'A');
  s+=e128LampV(650,280,lit);
  const extra=F.load==='overload';
  s+=wire([{x:650,y:230},{x:520,y:230},{x:520,y:330},{x:650,y:330}],extra?INK:'#cbd5e1',2.2);
  s+=lampH(585,330,lit&&extra,'故障并入 6 Ω',lit&&extra?1:0);
  if(!extra)s+=`<path d="M535 330 h22" stroke="#dc2626" stroke-width="3"/><path d="M545 320 l14 20 M559 330 l-14 20" stroke="#dc2626" stroke-width="2"/>`;
  s+=e125Switch(380,400,!!F.on,'switch');
  if(on&&extra)s+=e128Flow([{x:650,y:230},{x:520,y:230},{x:520,y:330},{x:650,y:330}],true,'fuse-extra',F.I);
  s+=txt(500,447,R.blown?'先点开关断电 → 点“正常负载”撤故障 → 点保险丝更换':'点开关通电 · 点左侧负载卡制造或排除故障',10.5,'middle',R.blown?'#dc2626':MUTED,'700');
  return s+e125Tail(F,'', '安全边界：这里只用 12 V 低压模型。熔断后不能一键恢复；必须先断电、撤掉故障负载，再更换保险丝。市电不可自行拆接。');
}

/* ===================== 一行注册：两条探究 + 保险丝 ===================== */
const E128_RIGS=Object.freeze({
  currentVoltage:{name:'探究电流与电压的关系（17.1）',
    gear:['学生电源','定值电阻','滑动变阻器','电压表','电流表','开关','导线'],paint:currentVoltageRigPaint},
  currentResistance:{name:'探究电流与电阻的关系（17.1）',
    gear:['学生电源','5／10／15／20 Ω 定值电阻','滑动变阻器','电压表','电流表','开关','导线'],paint:currentResistanceRigPaint},
  fuseAction:{name:'观察保险丝的作用（19.1 安全用电）',
    gear:['12 V 低压电源','铅锑合金保险丝','24 Ω 正常负载','6 Ω 故障负载','开关','导线'],paint:fuseActionRigPaint}
});
const E128_API=Object.freeze({E128_RIGS,currentVoltageRigPaint,currentResistanceRigPaint,
  fuseActionRigPaint,e128Meter,e128Resistor,e128Rheostat,e128FuseDevice});
