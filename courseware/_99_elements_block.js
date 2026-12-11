/* ---- 第九十九节：八下第十章三条教材实验的装置画法 ----
 * 画法只读内核 b99Frame() 给出的同一份帧，不另算物理、不读全局 state。
 * 每套装置带 data-b99-* 判据锚点；器材按课本（弹簧测力计、铝块、烧杯／溢水杯、小桶）画。 */
function b99Frame(kind,c,view){
  return (view&&view.frame)||M.b99Frame(kind,(c&&c.p)||{},null);
}
function b99T(x,y,s,size,col,anchor,weight){return e85t(x,y,s,size,col,anchor,weight)}
function b99Shell(kind,F,body,cardTitle,cardLines){
  const R=F.rig,V=F.geom,steps=M.b99Steps(kind),cur=R.step||'';
  let s=`<g data-b99-rig="1" data-b99-kind="${kind}" data-b99-step="${cur}"`
    +` data-b99-phase="${F.phase}" data-b99-can-run="${R.canRun?1:0}"`
    +` data-b99-fshow="${R.Fshow}" data-b99-fb="${R.Fb}" data-b99-dip="${F.anim.dip}">`;
  s+=b99T(24,32,'人教版 2024 八下 第十章 · '+({weighBuoyancy:'10.1 演示 称重法测浮力',
    buoyancyFactors:'10.1 实验 探究浮力大小与哪些因素有关',
    archimedes:'10.2 实验 探究浮力与排开液体重力的关系'})[kind],16,'#1e293b','','700');
  s+=b99T(24,54,'按教材步骤一步一步做：先猜 → 记这一组 → 自己写结论；装置按课本器材画',11,'#64748b');
  if(steps.length)s+=e85steps(steps.slice(0,5),cur,66);
  s+=body(F);
  s+=e85card(V.panelX,V.panelY,V.panelW,Math.min(330,64+(cardLines||[]).length*18),
    cardTitle||'这一组要看什么',(cardLines||[]).map(x=>String(x).slice(0,28)),'blue');
  s+=e85status(F)+e85notice(M.B99_DEMO);
  return s+'</g>';
}
/* 弹簧测力计：外壳、0–10 N 刻度、指针、挂钩；示数由内核 Fshow 给，画法不算物理 */
function b99Meter(x,y,show,label){
  let s=`<g data-b99-meter="1" data-b99-reading="${show}">`;
  s+=`<rect x="${x-17}" y="${y}" width="34" height="150" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="2"/>`;
  for(let i=0;i<=10;i++){const yy=y+10+i*13;
    s+=`<line x1="${x-15}" y1="${yy}" x2="${x+(i%5===0?15:7)}" y2="${yy}" stroke="#94a3b8" stroke-width="${i%5===0?1.4:0.8}"/>`;
    if(i%5===0)s+=b99T(x-22,yy+4,String(i),8,'#64748b');}
  const py=y+10+show*13;
  s+=`<line x1="${x-12}" y1="${py}" x2="${x+12}" y2="${py}" stroke="#dc2626" stroke-width="2.4"/>`;
  s+=`<circle cx="${x}" cy="${py}" r="3.4" fill="#dc2626"/>`;
  s+=`<line x1="${x}" y1="${y+150}" x2="${x}" y2="${y+164}" stroke="#475569" stroke-width="2"/>`;
  s+=`<path d="M${x-7} ${y+164} q7 12 14 0" fill="none" stroke="#475569" stroke-width="2"/>`;
  if(label)s+=b99T(x,y-8,label,10,'#475569','middle');
  return s+'</g>';
}
function b99Cup(x,y,w,h,liquid,level,fill,spoutLevel){
  let s=`<g data-b99-cup="1">`;
  s+=`<path d="M${x} ${y} V${y+h} Q${x} ${y+h+10} ${x+10} ${y+h+10} H${x+w-10}`
    +` Q${x+w} ${y+h+10} ${x+w} ${y+h} V${y}" fill="#ffffff" stroke="#475569" stroke-width="2"/>`;
  const wy=y+h-(h-8)*level;
  s+=`<rect x="${x+3}" y="${wy}" width="${w-6}" height="${y+h+4-wy}" rx="3" fill="#bfdbfe" opacity="0.75"/>`;
  s+=`<line x1="${x+3}" y1="${wy}" x2="${x+w-3}" y2="${wy}" stroke="#2563eb" stroke-width="1.6"/>`;
  /* 溢水口：教材要求水面与溢水口相平，没装满时水面明显低一截 */
  if(fill) {
    /* 溢水口是杯子固定结构，位置按「装满时的水面」给；没装满时水面低于它，
       才看得见教材说的「水面与溢水口相平」这一条要求。 */
    const sy=y+h-(h-8)*(spoutLevel===undefined?level:spoutLevel);
    s+=`<line x1="${x+w}" y1="${sy}" x2="${x+w+26}" y2="${sy}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="M${x+w+26} ${sy} l10 10" stroke="#475569" stroke-width="2"/>`;
  }
  s+=b99T(x+w/2,y+h-14,liquid,10,'#475569','middle');
  return s+'</g>';
}
function b99Bucket(x,y,w,h,fillAmt,label){
  let s=`<g data-b99-bucket="1" data-b99-bucket-fill="${fillAmt}">`;
  s+=`<path d="M${x} ${y} L${x+7} ${y+h} H${x+w-7} L${x+w} ${y}" fill="#ffffff" stroke="#475569" stroke-width="2"/>`;
  if(fillAmt>0)s+=`<path d="M${x+5} ${y+h-6-fillAmt*26} H${x+w-5} V${y+h-4} H${x+5} Z" fill="#bfdbfe" opacity="0.8"/>`;
  s+=`<path d="M${x} ${y} q${w/2} -16 ${w} 0" fill="none" stroke="#475569" stroke-width="1.6"/>`;
  if(label)s+=b99T(x+w/2,y+h+18,label,10,'#475569','middle');
  return s+'</g>';
}
function b99Block(x,y,w,h,part,label){
  let s=`<g data-b99-block="1" data-b99-part="${part}">`;
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>`;
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h*part}" fill="#93c5fd" opacity="0.7"/>`;
  s+=b99T(x+w/2,y+h/2,label,10,'#1e293b','middle');
  return s+'</g>';
}
function b99Arrow(x,y,dx,dy,label,col){
  const ex=x+dx,ey=y+dy,ang=Math.atan2(dy,dx);
  const a1=ang+2.7,a2=ang-2.7;
  return `<g data-b99-force="1"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="2.4"/>`
    +`<path d="M${ex} ${ey} L${ex+9*Math.cos(a1)} ${ey+9*Math.sin(a1)}`
    +` M${ex} ${ey} L${ex+9*Math.cos(a2)} ${ey+9*Math.sin(a2)}" stroke="${col}" stroke-width="2.4"/>`
    +b99T(ex+(dx>=0?12:-12),ey+(dy>=0?16:-8),label,10,col,dx>=0?'start':'end')+'</g>';
}
/* 三力示意：G 向下、F拉 向上、F浮 向上；箭头长度只按内核 R 的量给，画法不另算 */
function b99Forces(x,y,R){
  let s=`<g data-b99-forces="1">`;
  s+=b99Arrow(x,y,0,Math.max(14,R.G*11),'G = '+R.G+' N','#dc2626');
  s+=b99Arrow(x-14,y,-34,-Math.max(14,R.Fshow*11),'F拉','#475569');
  if(R.Fb>0)s+=b99Arrow(x+14,y,34,-Math.max(14,R.Fb*11),'F浮','#2563eb');
  return s+'</g>';
}
function b99WeighRigPaint(c,view){
  const F=b99Frame('weighBuoyancy',c,view),R=F.rig,q=F.params;
  return b99Shell('weighBuoyancy',F,f=>{
    let s='';
    const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,
      by=225+(wy-225)*dip;
    s+=b99Meter(mx,my,R.Fshow,'弹簧测力计 / N');
    /* 挂钩线要画在杯身之后，否则被杯子的白底盖掉，看不出物块挂在测力计上。 */
    s+=b99Cup(210,270,160,180,q.liq.name,0.72,false);
    s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
    s+=b99Block(bx,by,48,52,Math.max(0,Math.min(1,(by+52-wy)/52)),R.obj);
    if(R.immersed)s+=b99Forces(bx+254,by+26,R);
    return s;
  },'观察与记录',['步骤：'+({air:'甲 空气中',sub:'乙 浸没',deep:'丙 更深',judge:'丁 写结论'}[q.step]),
    '物体：'+R.obj,'液体：'+R.liquid,'重力 G：'+R.G+' N','测力计 F拉：'+R.Fshow+' N',
    'F浮 = G − F拉：'+R.Fweigh+' N','浸没后再改深度，示数变不变？',
    '甲乙丙：先读 G，再读 F拉，最后只改深度']);
}
function b99FactorsRigPaint(c,view){
  const F=b99Frame('buoyancyFactors',c,view),R=F.rig,q=F.params;
  return b99Shell('buoyancyFactors',F,f=>{
    let s='';
    const part=q.vPart==='small'?1/3:q.vPart==='half'?2/3:1;
    const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,
      by=wy-52+52*part*dip;
    s+=b99Meter(mx,my,R.Fshow,'弹簧测力计 / N');
    s+=b99Cup(210,270,160,180,q.liq.name,0.72,false);
    s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
    s+=b99Block(bx,by,48,52,part*dip,R.obj);
    s+=b99Forces(bx+254,by+26,R);
    return s;
  },'观察与记录',['液体：'+R.liquid,'物体：'+R.obj,
    '浸入体积：'+(q.vPart==='small'?'1/3':q.vPart==='half'?'2/3':'全部'),
    '浸没深度：'+R.depthName,'重力 G：'+R.G+' N','测力计 F：'+R.Fshow+' N',
    'F浮 = G − F：'+R.Fweigh+' N','这一组只改了哪一个条件？',
    '控制变量：一次只改一个条件']);
}
function b99ArchimedesRigPaint(c,view){
  const F=b99Frame('archimedes',c,view),R=F.rig,q=F.params;
  return b99Shell('archimedes',F,f=>{
    let s='';
    const weighing=q.step==='bucket'||q.step==='weigh';
    const level=q.fill==='low'?0.58:0.78,wy=262+180-172*level,spoutY=262+180-172*0.78;
    const dip=f.anim.dip,ov=f.anim.overflow,my=132,
      mx=weighing?510:290,bx=mx-24,by=240+(wy-240)*dip;
    const reading=q.step==='bucket'?R.bucket:q.step==='weigh'?R.total:R.Fshow;
    s+=b99Meter(mx,my,reading,q.step==='bucket'?'测空桶 / N':q.step==='weigh'?'称桶和水 / N':'弹簧测力计 / N');
    s+=b99Cup(210,262,160,180,q.liq.name,level,true,0.78);
    if(weighing){
      /* 教材图 10.2-2 甲／丁是「用弹簧测力计称小桶」：挂钩真的连着小桶，
         空桶与装水桶按步骤给，不再把小桶孤零零摆在杯子右边。 */
      const bkx=mx-37,bky=my+188;
      s+=`<line x1="${mx}" y1="${my+164}" x2="${mx}" y2="${bky}" stroke="#475569" stroke-width="1.8"/>`;
      s+=b99Bucket(bkx,bky,74,58,q.step==='weigh'?ov:0,'小桶');
    }else{
      s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
      s+=b99Block(bx,by,48,52,Math.max(0,Math.min(1,(by+52-wy)/52)),R.obj);
      s+=b99Bucket(400,382,74,58,q.fill==='low'?ov*0.6:ov,'小桶');
      /* 只有丙「浸没并用小桶接水」这一步才画溢出的水；丁已经改成称桶了 */
      if(ov>0){
        for(let i=0;i<4;i++)s+=`<circle cx="${372+i*5}" cy="${spoutY+10+ov*40+i*7}" r="3" fill="#3b82f6" opacity="${0.35+ov*0.5}"/>`;
      }
      if(R.immersed)s+=b99Forces(bx+254,by+26,R);
    }
    return s;
  },'观察与记录（教材表格）',['G桶：'+R.bucket+' N','G物：'+R.G+' N','浸水示数 F1：'+R.Fshow+' N',
    'G总：'+R.total+' N','G排 = G总 − G桶：'+R.GdispMeasured+' N','F浮 = G物 − F1：'+R.Fweigh+' N',
    '溢水杯：'+(q.fill==='low'?'没装满（误差组）':'水面与溢水口相平'),'比一比 F浮 与 G排',
    '甲乙丙丁：空桶→物重→接水→称桶',
    q.fill==='low'?'没装满：G排 偏小（误差对照）':'水面与溢水口相平，物体要浸没']);
}
registerElement('b99WeighRig',{name:'弹簧测力计、铝块与烧杯（图 10.1-3 甲乙丙）',solveKind:'weighBuoyancy',
  desc:M.B99_TEXTBOOK.weighBuoyancy.slice(0,64),icon:'<rect x="-12" y="-20" width="24" height="40" fill="none" stroke="#475569" stroke-width="3"/><line x1="0" y1="-20" x2="0" y2="-30" stroke="#475569" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:b99WeighRigPaint});
registerElement('b99FactorsRig',{name:'弹簧测力计、铝块铁块铜块与三种液体（图 10.1-5）',solveKind:'buoyancyFactors',
  desc:M.B99_TEXTBOOK.buoyancyFactors.slice(0,64),icon:'<rect x="-22" y="-18" width="44" height="36" fill="none" stroke="#475569" stroke-width="3"/><rect x="-8" y="-6" width="16" height="16" fill="#93c5fd"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:b99FactorsRigPaint});
registerElement('b99ArchimedesRig',{name:'溢水杯、小桶、弹簧测力计与物块（图 10.2-2 甲丁）',solveKind:'archimedes',
  desc:M.B99_TEXTBOOK.archimedes.slice(0,64),icon:'<path d="M-22 -14 V18 H22 V-14" fill="none" stroke="#475569" stroke-width="3"/><path d="M-8 22 H8 L5 34 H-5 Z" fill="none" stroke="#475569" stroke-width="2"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:b99ArchimedesRigPaint});
