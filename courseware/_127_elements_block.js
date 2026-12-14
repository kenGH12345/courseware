/* 第一百二十七节：15 条课本演示的器材画法。只读 f127Frame，不在这里算物理。 */
const F127_VIEW_TEXTBOOK=(global.MechanicsEngine&&global.MechanicsEngine.F127_TEXTBOOK)||{};
const F127_VIEW_STEPS=(global.MechanicsEngine&&global.MechanicsEngine.F127_STEPS)||{};
const F127_VIEW_DEMO=(global.MechanicsEngine&&global.MechanicsEngine.F127_DEMO)||'';
const F127_VIEW_PUMP_MAX=(global.MechanicsEngine&&global.MechanicsEngine.F127_PUMP_MAX)||9;
const f127ViewFrame=(k,p,u)=>global.MechanicsEngine.f127Frame(k,p,u);
/* 元件层自己转义，不能依赖浏览器宿主恰好提供的全局 esc：纯 Node 也要能逐件画法验收。 */
const f127Esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function f127T(x,y,s,size=12,color='#475569',anchor='start',weight='400'){
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}">${f127Esc(s)}</text>`;
}
function f127Hit(id,x,y,w,h,body){return `<g data-f127-hit="${id}" style="cursor:pointer" role="button" tabindex="0"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="transparent"/>${body}</g>`}
function f127Drag(id,x,y,w,h,body,value){
  const C=id==='pull'?{label:'右拉环拉力',min:0,max:4000}:id==='depth'?{label:'小试管插入深度',min:10,max:70}
    :id==='angle'?{label:'机翼迎角',min:0,max:12}:{label:'两船初始中心距',min:140,max:360};
  return `<g data-f127-drag="${id}" data-f127-value="${Number(value)||0}" style="cursor:grab" role="slider" tabindex="0" aria-label="${C.label}" aria-valuemin="${C.min}" aria-valuemax="${C.max}" aria-valuenow="${Number(value)||0}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="transparent"/>${body}</g>`;
}
function f127Arrow(x1,y1,x2,y2,color='#2563eb',w=2.5){
  const a=Math.atan2(y2-y1,x2-x1),s=8,pts=[[x2,y2],[x2-s*Math.cos(a-.55),y2-s*Math.sin(a-.55)],[x2-s*Math.cos(a+.55),y2-s*Math.sin(a+.55)]];
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" marker-end="none"/><polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${color}"/>`;
}
function f127Shell(F,body,lines){
  const R=F.rig,k=F.kind;
  let s=`<g data-f127-rig="${k}" data-f127-step="${f127Esc(F.params.step)}"><rect width="960" height="600" fill="#fbfdff"/>`
    +f127T(24,26,F127_VIEW_TEXTBOOK[k].split('：')[0],17,'#17233d','start','700')
    +f127T(24,46,'点画面里的器材完成操作；现象、读数和记录都取自同一份状态',11,'#64748b');
  const steps=F127_VIEW_STEPS[k]||[],sw=Math.min(154,630/Math.max(1,steps.length));
  steps.forEach((sp,i)=>{const x=24+i*(sw+6),on=sp[0]===F.params.step;
    s+=`<g data-e85-step="${sp[0]}" data-e85-step-on="1" role="button" tabindex="0" style="cursor:pointer">`
      +`<rect x="${x}" y="56" width="${sw}" height="24" rx="7" fill="${on?'#dbeafe':'#fff'}" stroke="${on?'#2563eb':'#cbd5e1'}" stroke-width="${on?2:1}"/>`
      +f127T(x+sw/2,74,sp[1],10.5,on?'#1d4ed8':'#475569','middle',on?'700':'400')+'</g>'});
  s+=`<rect x="690" y="80" width="246" height="390" rx="12" fill="#fff" stroke="#dbe3f0"/>`
    +f127T(708,108,'本次观察',14,'#17233d','start','700');
  lines.slice(0,9).forEach((x,i)=>{s+=f127T(708,140+i*34,x,11.5,i===0?'#1d4ed8':'#475569','start',i===0?'700':'400')});
  s+=`<rect x="690" y="484" width="246" height="72" rx="10" fill="#fff8e8" stroke="#f3d69a"/>`
    +f127T(704,508,'模型边界',11,'#92400e','start','700')
    +f127T(704,530,'数值与动画为课堂示意',10.5,'#92400e')
    +f127T(704,549,'仿真不替代动手实验',10.5,'#92400e')
    +`<rect x="20" y="500" width="648" height="72" rx="10" fill="#eef4ff"/>`;
  const words=String(F.statusText||'').replace(F127_VIEW_DEMO,''),parts=[];let buf='';
  for(const ch of words){buf+=ch;if(buf.length>=37&&'；，。'.includes(ch)){parts.push(buf);buf=''}}
  if(buf)parts.push(buf);
  parts.slice(0,3).forEach((x,i)=>{s+=f127T(34,524+i*19,x,10.5,'#334155')});
  return s+body+'</g>';
}
function f127Table(y=452){return `<line x1="48" y1="${y}" x2="650" y2="${y}" stroke="#64748b" stroke-width="4"/><rect x="48" y="${y}" width="602" height="12" fill="#dbe3f0"/>`}
function f127Cup(x,y,w,h,water,color='#7dd3fc'){
  return `<path d="M${x} ${y} L${x+10} ${y+h} H${x+w-10} L${x+w} ${y}" fill="#fff" fill-opacity=".5" stroke="#64748b" stroke-width="2.2"/>`
    +`<path d="M${x+5} ${y+h*.34} L${x+10} ${y+h-4} H${x+w-10} L${x+w-5} ${y+h*.34} Z" fill="${color}" fill-opacity=".58"/>`
    +`<ellipse cx="${x+w/2}" cy="${y+h*.34}" rx="${(w-10)/2}" ry="5" fill="${color}" fill-opacity=".72"/>`;
}
function f127Bottle(x,y,w,h,dent=0){
  const mid=y+h*.56,d=dent*.42;
  return `<path d="M${x+w*.38} ${y} H${x+w*.62} V${y+28} Q${x+w*.72} ${y+48} ${x+w*.82} ${y+72}
    Q${x+w*.95} ${mid-30} ${x+w*.82-d} ${mid} Q${x+w*.95} ${mid+30} ${x+w*.82-d} ${y+h-20}
    Q${x+w*.78} ${y+h} ${x+w*.5} ${y+h} Q${x+w*.22} ${y+h} ${x+w*.18-d} ${y+h-20}
    Q${x+w*.05} ${mid+30} ${x+w*.18-d} ${mid} Q${x+w*.05} ${mid-30} ${x+w*.18} ${y+72}
    Q${x+w*.28} ${y+48} ${x+w*.38} ${y+28} Z" fill="#effaff" fill-opacity=".66" stroke="#53768d" stroke-width="2.4"/>`;
}
function f127InkCloud(cx,cy,r,seed,id){
  const pts=[],n=28,base=Math.max(2,r);
  for(let i=0;i<n;i++){const a=Math.PI*2*i/n,
    rr=base*(0.86+0.10*Math.sin(i*2.17+seed)+0.06*Math.cos(i*3.31+seed*0.7));
    pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.68]);}
  const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')+' Z';
  return `<path d="${d}" data-f127-ink-cloud="${id}" data-f127-ink-radius="${Math.max(0,r)}" fill="#be2450" opacity=".34"/>`
    +`<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(2,base*.46)}" ry="${Math.max(1.5,base*.25)}" fill="#9f1239" opacity=".34"/>`;
}
function f127Main(F){
  const k=F.kind,R=F.rig,q=F.params,A=F.anim||{},act=A.action||0;let s='';
  if(k==='plasticBagWater'){
    const melt=A.melt||0,b=70+melt*30;
    s+=f127T(330,104,'密封塑料袋 · 方形冰块 → 水',15,'#17233d','middle','700');
    s+=`<path d="M180 150 Q330 118 480 150 L${480+b*.25} 390 Q330 438 ${180-b*.25} 390 Z" fill="#f8fdff" fill-opacity=".72" stroke="#6b8ca5" stroke-width="3"/>`;
    if(melt<.98)s+=`<rect x="245" y="215" width="170" height="132" rx="8" fill="#dff5ff" stroke="#75a9c4" stroke-width="2" opacity="${1-melt}"/>`;
    if(melt>.02)s+=`<path d="M${205-b*.2} 300 Q330 282 ${455+b*.2} 300 L${470+b*.2} 386 Q330 420 ${190-b*.2} 386 Z" fill="#69bfe8" opacity="${.25+.5*melt}"/>`;
    s+=f127T(330,470,melt<.5?'冰：侧面接触形状基本固定':'水：向侧面挤压，袋子鼓起',14,'#0369a1','middle','700');
    s+=f127Hit('melt',220,145,220,250,f127T(330,178,melt?'课堂加速熔化中':'点塑料袋：让冰熔化',12,'#1d4ed8','middle','700'));
  }else if(k==='sideHoleJets'){
    const jets=F.jets||[],surf=F.surface||.42,waterY=410-(surf/.42)*230;
    s+=f127T(335,102,'同一塑料瓶 · 三个侧孔同时喷水',15,'#17233d','middle','700')
      +`<path d="M165 130 H400 V420 H165 Z" fill="#fff" stroke="#56778d" stroke-width="2.6"/>`
      +`<rect x="169" y="${waterY}" width="227" height="${414-waterY}" fill="#73c7ed" opacity=".55"/>`
      +`<line x1="169" y1="${waterY}" x2="396" y2="${waterY}" stroke="#0284c7" stroke-width="2"/>`
      +f127T(180,waterY-10,'液面 '+surf.toFixed(2)+' m',11,'#0369a1')+f127Table();
    const ys=[238,302,366];
    jets.forEach((j,i)=>{const y=ys[i],len=j.range*400;
      if(q.step==='sealed')s+=`<circle cx="400" cy="${y}" r="10" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>`;
      else{
        s+=`<path d="M400 ${y} Q${400+len*.52} ${y} ${400+len} 452" fill="none" stroke="#35aee4" stroke-width="${5+i}" stroke-linecap="round" opacity=".82"/>`
          +`<circle cx="${400+len}" cy="452" r="${5+i}" fill="#38bdf8" opacity=".6"/>`;
      }
      s+=f127T(416,y-12,j.name+' h='+j.depth.toFixed(2)+' m',10.5,'#475569')
        +f127T(416,y+3,'v='+j.v.toFixed(2)+' m/s · R='+j.range.toFixed(2)+' m',10,'#0369a1');
    });
    s+=f127Hit('flow',150,120,265,310,f127T(280,150,q.step==='sealed'?'点任一孔塞：三孔同时放水':'放水中 · 看同一孔也变近',12,'#1d4ed8','middle','700'));
  }else if(k==='magdeburg'){
    const shift=R.separated?66:Math.min(9,R.pull/380),airN=Math.max(0,Math.round(12*R.pInside/101));
    s+=f127T(340,102,'马德堡半球 · 抽气、拉环、进气对照',15,'#17233d','middle','700')
      +f127T(340,124,'半球与拉环是器材；拖右拉环才会施加拉力',10.5,'#64748b','middle');
    s+=`<ellipse cx="340" cy="390" rx="180" ry="16" fill="#dbe3ed" opacity=".65"/>`
      +`<g transform="translate(${-shift} 0)" data-f127-left-half><path d="M334 158 A98 98 0 0 0 334 354 L326 354 L326 158 Z" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>`
      +`<path d="M319 176 A80 80 0 0 0 319 332" fill="none" stroke="#f8fafc" stroke-width="7" opacity=".8"/>`
      +`<rect x="214" y="246" width="112" height="13" rx="6" fill="#64748b"/><circle cx="211" cy="252" r="17" fill="none" stroke="#475569" stroke-width="7"/></g>`
      +`<g transform="translate(${shift} 0)" data-f127-right-half><path d="M346 158 A98 98 0 0 1 346 354 L354 354 L354 158 Z" fill="#e2e8f0" stroke="#475569" stroke-width="3"/>`
      +`<path d="M361 176 A80 80 0 0 1 361 332" fill="none" stroke="#fff" stroke-width="7" opacity=".85"/>`
      +`<rect x="354" y="246" width="100" height="13" rx="6" fill="#64748b"/></g>`;
    for(let i=0;i<airN;i++)s+=`<circle cx="${316+(i%4)*16}" cy="${190+Math.floor(i/4)*42+(i%2)*12}" r="4" fill="#60a5fa" opacity=".85"/>`;
    if(R.dp>1){s+=f127Arrow(250,205,296,205,'#dc2626',3)+f127Arrow(430,205,384,205,'#dc2626',3)}
    s+=`<path d="M175 360 C220 360 230 330 276 330" fill="none" stroke="#53677a" stroke-width="9"/>`
      +`<rect x="65" y="330" width="115" height="76" rx="13" fill="#dbe3ed" stroke="#53677a" stroke-width="2.5"/>`
      +`<rect x="102" y="${300-18*(1-(A.pump||1))}" width="42" height="42" rx="7" fill="#94a3b8" stroke="#475569" stroke-width="2"/>`
      +f127T(123,374,'抽气机',12,'#475569','middle','700')+f127T(123,393,'已抽 '+q.pumpStrokes+' 次',11,'#1d4ed8','middle');
    s+=f127Hit('pump',55,285,135,135,f127T(123,427,q.pumpStrokes>=F127_VIEW_PUMP_MAX?'已到演示下限 18 kPa':'点泵抽一次',11.5,'#1d4ed8','middle','700'));
    s+=`<g data-f127-valve="${q.valve?'on':'off'}"><rect x="365" y="318" width="42" height="28" rx="6" fill="${q.valve?'#bbf7d0':'#fee2e2'}" stroke="#475569" stroke-width="2"/>`
      +`<circle cx="386" cy="312" r="12" fill="none" stroke="#64748b" stroke-width="4"/></g>`
      +f127Hit('vent',355,292,65,70,f127T(386,371,q.valve?'阀门已开':'点开阀进气',10.5,'#1d4ed8','middle','700'));
    s+=f127Drag('pull',432+shift,210,105,100,`<circle cx="${469+shift}" cy="252" r="18" fill="#fff7ed" stroke="#b45309" stroke-width="7"/>`
      +f127T(520,186,'拖右拉环',12,'#b45309','middle','700')+f127T(520,205,R.pull.toFixed(0)+' N',13,'#b45309','middle','700'),R.pull);
    s+=f127T(340,462,R.separated?'半球已分开':'抽气后拖右拉环；再开阀，重新拖一次',12,'#1d4ed8','middle','700');
  }else if(k==='suctionCup'){
    const drop=(A.drop||0)*64;
    s+=f127T(340,102,'吸盘挂钩 · 先挂码，再扎孔',15,'#17233d','middle','700')
      +`<rect x="438" y="122" width="42" height="326" rx="7" fill="#dbe3ed" stroke="#64748b" stroke-width="2.5"/>`
      +`<rect x="448" y="132" width="9" height="304" rx="4" fill="#fff" opacity=".7"/>`
      +f127T(505,150,'光滑竖板',12,'#475569','middle')
      +`<rect x="64" y="142" width="166" height="126" rx="11" fill="#fff" stroke="#cbd5e1"/>`
      +f127T(78,168,'同源读数（示意）',12,'#17233d','start','700')
      +f127T(78,195,'内压 '+R.pInside.toFixed(1)+' kPa',11,'#0369a1')
      +f127T(78,219,'压紧力 '+R.holdForce.toFixed(1)+' N',11,'#475569')
      +f127T(78,243,'总重 '+R.weight.toFixed(2)+' N',11,'#475569');
    s+=`<g transform="translate(0 ${drop})" data-f127-cup-drop="${drop}"><path d="M342 202 Q382 145 438 190 L438 220 Q388 202 350 232 Z" fill="#87bdd7" stroke="#38657d" stroke-width="2.6"/>`
      +`<path d="M356 199 Q388 163 425 187" fill="none" stroke="#dff6ff" stroke-width="5"/>`
      +`<rect x="365" y="219" width="18" height="54" rx="7" fill="#6a96ac"/>`
      +`<path d="M374 268 q0 38 28 23 q13 -8 4 -20" fill="none" stroke="#475569" stroke-width="5"/>`;
    if(q.mass>0)s+=`<line x1="396" y1="290" x2="396" y2="318" stroke="#475569" stroke-width="3"/><rect x="356" y="318" width="80" height="58" rx="8" fill="#4b5563"/>`
      +f127T(396,353,q.mass+' g',13,'#fff','middle','700');
    else s+=`<rect x="356" y="318" width="80" height="58" rx="8" fill="none" stroke="#94a3b8" stroke-dasharray="5 4"/>`+f127T(396,353,'钩码',12,'#64748b','middle');
    s+=`</g>`;
    if(q.step==='pierced')for(let i=0;i<3;i++)s+=f127Arrow(270,176+i*24,346,196+i*8,'#38bdf8',2.2);
    if(!R.detached)s+=f127Arrow(344,260,420,260,'#dc2626',3)+f127T(338,283,'大气压压住',10.5,'#b45309','middle');
    if(q.step!=='pierced')s+=f127Hit('weight',340,302,112,88,f127T(396,400,q.mass?'点钩码：每次加 200 g':'点这里挂钩码',11,'#1d4ed8','middle','700'));
    s+=`<path d="M250 142 L350 198" stroke="#94a3b8" stroke-width="4"/><path d="M250 142 l-24 -18" stroke="#475569" stroke-width="10"/>`
      +f127Hit('pierce',220,120,160,120,f127T(268,124,'点细针扎孔',11.5,'#1d4ed8','middle','700'));
    s+=f127T(340,466,R.detached?(A.drop>=1?'压紧力不足，吸盘与钩码已脱落':'压紧力不足，吸盘与钩码正在下落'):'先挂码并记录，再用细针扎孔',12,'#1d4ed8','middle','700');
  }else if(k==='testTubeRise'){
    const inv=A.invert||0,rise=(A.rise||0)*R.rise*2,slip=(A.rise||0)*R.slip*2,sy=142+q.depth*1.8;
    s+=f127T(340,100,'大小试管 · 调深度、倒置、松手',15,'#17233d','middle','700');
    s+=`<g transform="rotate(${180*inv} 340 280)" data-f127-inverted="${inv}"><path d="M260 130 V366 Q260 430 340 430 Q420 430 420 366 V130" fill="#fff" fill-opacity=".46" stroke="#56778d" stroke-width="3"/>`
      +`<ellipse cx="340" cy="130" rx="80" ry="9" fill="#f8fdff" stroke="#56778d" stroke-width="2"/>`
      +`<path d="M268 194 V362 Q268 420 340 420 Q412 420 412 362 V194 Z" fill="#78c9ed" opacity="${.48-.2*(A.flow||0)}"/>`
      +`<ellipse cx="340" cy="194" rx="72" ry="7" fill="#a5ddf3" opacity=".8"/>`;
    const tube=`<path d="M308 ${sy} V${sy+100} Q308 ${sy+126} 340 ${sy+126} Q372 ${sy+126} 372 ${sy+100} V${sy}" fill="#f8fdff" fill-opacity=".82" stroke="#38657d" stroke-width="2.4"/>`
      +`<ellipse cx="340" cy="${sy}" rx="32" ry="6" fill="#fff" stroke="#38657d" stroke-width="2"/>`
      +f127T(340,sy+62,'小试管',11,'#475569','middle');
    if(q.step==='ready')s+=f127Drag('depth',296,sy-12,88,150,`<g transform="translate(0 ${rise-slip})" data-f127-depth="${q.depth}">${tube}</g>`,q.depth);
    else s+=f127Hit('release',296,sy-12,88,150,`<g transform="translate(0 ${rise-slip})" data-f127-rise="${rise}">${tube}</g>`);
    if(q.step==='release')for(let i=0;i<4;i++)s+=f127Arrow(300+i*26,122,300+i*26,70-(A.flow||0)*22,'#0284c7',2.2);
    s+=`</g>`;
    s+=`<line x1="214" y1="142" x2="214" y2="${142+70*1.8}" stroke="#94a3b8"/><line x1="207" y1="${sy}" x2="224" y2="${sy}" stroke="#b45309" stroke-width="2"/>`
      +f127T(202,sy+4,q.depth+' mm',10.5,'#b45309','end');
    s+=`<circle cx="526" cy="266" r="52" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M500 252 A30 30 0 1 1 504 292" fill="none" stroke="#b45309" stroke-width="5"/>`
      +f127Arrow(504,292,493,280,'#b45309',3)+f127T(526,338,'旋转手柄',11,'#475569','middle');
    s+=f127Hit('invert',470,205,112,120,f127T(526,362,q.step==='ready'?'点手柄倒置':'已倒置',11.5,'#1d4ed8','middle','700'));
    s+=f127T(340,468,q.step==='ready'?'拖小试管调深度；深插后再做浅插对照':q.step==='inverted'?'点小试管松手，看水下流与爬升':R.outcome,12,'#1d4ed8','middle','700');
  }else if(k==='bottleCollapse'){
    const dent=R.dent||0,pour=A.action||0,cupAngle=q.step==='rinse'?-28*pour:q.step==='pour'?28*pour:0;
    s+=f127T(340,100,'热水瓶变瘪 · 完整器材操作链',15,'#17233d','middle','700');
    s+=`<g transform="rotate(${cupAngle} 135 250)" data-f127-hot-cup><path d="M75 195 H195 L184 324 H86 Z" fill="#fff" fill-opacity=".55" stroke="#56778d" stroke-width="2.5"/>`
      +`<path d="M84 232 H186 L180 316 H90 Z" fill="#fca5a5" opacity=".58"/><path d="M195 222 q54 8 30 58 q-12 20 -39 12" fill="none" stroke="#56778d" stroke-width="8"/>`
      +f127T(135,345,'热水杯',12,'#b45309','middle','700')+`</g>`;
    if((q.step==='rinse'||q.step==='pour')&&pour>0&&pour<1)s+=`<path d="M195 235 Q240 220 292 235" fill="none" stroke="#f87171" stroke-width="6" stroke-linecap="round" opacity=".75"/>`;
    s+=`<g data-f127-bottle-dent="${dent}">`+f127Bottle(255,158,170,270,dent)
      +`<rect x="312" y="142" width="56" height="24" rx="5" fill="#effaff" stroke="#53768d" stroke-width="2"/>`
      +f127T(340,447,'可形变塑料瓶',11,'#475569','middle')+`</g>`;
    const capY=q.capped?132:102;
    s+=`<g data-f127-cap="${q.open?'open':q.capped?'closed':'off'}"><rect x="308" y="${capY}" width="64" height="26" rx="6" fill="#64748b" stroke="#334155" stroke-width="2"/>`
      +`<path d="M315 ${capY+7} H365 M315 ${capY+14} H365" stroke="#cbd5e1" stroke-width="2"/></g>`
      +f127T(398,146,q.capped?'瓶盖':'点瓶盖',11,'#1d4ed8','start','700');
    if(dent>1){s+=f127Arrow(218,270,250,270,'#dc2626',4)+f127Arrow(462,270,430,270,'#dc2626',4)
      +f127T(208,250,'外界大气压',10.5,'#991b1b','middle')+f127T(472,250,'外界大气压',10.5,'#991b1b','middle')}
    if(q.open)for(let i=0;i<3;i++)s+=f127Arrow(300+i*30,96,320+i*12,132,'#38bdf8',2);
    if(q.step==='cool')for(let i=0;i<4;i++)s+=`<circle cx="${465+i*22}" cy="${320+(i%2)*22}" r="5" fill="#bae6fd" stroke="#60a5fa"/>`;
    if(!q.hot)s+=f127Hit('hotCup',60,170,170,190,f127T(135,376,'① 点热水杯涮瓶',11.5,'#1d4ed8','middle','700'));
    if(q.hot&&!q.emptied)s+=f127Hit('pour',245,145,190,300,f127T(340,474,'② 点瓶身倒出热水',11.5,'#1d4ed8','middle','700'));
    if(q.emptied&&!q.capped)s+=f127Hit('cap',292,82,96,90,f127T(340,474,'③ 点瓶盖旋紧',11.5,'#1d4ed8','middle','700'));
    if(q.capped&&!q.cooled)s+=f127Hit('cool',245,145,190,300,f127T(340,474,'④ 点瓶身冷却观察',11.5,'#1d4ed8','middle','700'));
    if(q.cooled&&!q.open)s+=f127Hit('vent',292,82,96,90,f127T(340,474,'⑤ 点瓶盖通气恢复',11.5,'#1d4ed8','middle','700'));
    if(q.open)s+=f127T(340,474,'瓶壁已恢复；把三组现象都记下来',11.5,'#1d4ed8','middle','700');
  }else if(k==='paperBlow'){
    const lb=250+64*act,rb=430-64*act;
    s+=f127T(340,100,'两张纸 · 吹气靠拢，停吹恢复',15,'#17233d','middle','700')
      +`<line x1="180" y1="145" x2="500" y2="145" stroke="#64748b" stroke-width="5"/>`
      +`<line x1="270" y1="145" x2="270" y2="165" stroke="#94a3b8" stroke-width="2"/><line x1="410" y1="145" x2="410" y2="165" stroke="#94a3b8" stroke-width="2"/>`
      +`<path data-f127-paper="left" d="M240 165 Q270 155 300 165 L${lb+18} 410 Q${lb} 425 ${lb-18} 410 Z" fill="#fffdf4" stroke="#8b93a1" stroke-width="2"/>`
      +`<path data-f127-paper="right" d="M380 165 Q410 155 440 165 L${rb+18} 410 Q${rb} 425 ${rb-18} 410 Z" fill="#fffdf4" stroke="#8b93a1" stroke-width="2"/>`
      +`<path d="M248 180 L${lb-6} 395 M432 180 L${rb+6} 395" stroke="#e7d9b8" stroke-width="1.4" fill="none"/>`;
    if(R.on){
      for(let i=0;i<5;i++)s+=f127Arrow(340,195+i*39,340,216+i*39,'#38bdf8',2.3);
      s+=f127Arrow(176,280,224,280,'#dc2626',3)+f127Arrow(504,280,456,280,'#dc2626',3)
        +f127T(164,260,'外侧空气',10.5,'#991b1b','middle')+f127T(516,260,'外侧空气',10.5,'#991b1b','middle');
    }
    s+=f127Hit('blow',310,175,60,240,f127T(340,452,R.on?'点吹气口停止：看两纸恢复':'点两纸中间的吹气口',12,'#1d4ed8','middle','700'));
  }else if(k==='funnelPingpong'){
    const by=R.supported?300:300+act*70,
      flowName=q.flow==='strong'?'强风':q.flow==='weak'?'弱风':'无风',n=q.flow==='strong'?5:q.flow==='weak'?3:0;
    s+=f127T(340,100,'倒置漏斗 · 手托、弱风、强风对照',15,'#17233d','middle','700')
      +`<path d="M250 180 H430 L370 300 H310 Z" fill="#e8eef4" stroke="#53677a" stroke-width="2.6"/>`
      +`<path d="M270 190 H410 L365 285 H315 Z" fill="#f8fafc" opacity=".55"/>`
      +`<rect x="324" y="105" width="32" height="85" rx="8" fill="#dbe5ed" stroke="#53677a" stroke-width="2.4"/>`;
    for(let i=0;i<n;i++)s+=f127Arrow(340,122+i*30,340,140+i*30,'#38bdf8',q.flow==='strong'?2.6:1.8);
    s+=`<circle data-f127-ball-y="${by}" cx="340" cy="${by}" r="30" fill="#fff7df" stroke="#b7791f" stroke-width="2.4"/>`
      +`<path d="M322 ${by-8} Q340 ${by-20} 358 ${by-8}" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`
      +f127T(340,by+5,'乒乓球',10,'#92400e','middle');
    if(q.hand)s+=`<path data-f127-hand="support" d="M280 354 Q300 330 322 334 L358 334 Q380 336 394 354 L394 378 H280 Z" fill="#f2c9a7" stroke="#a66a43" stroke-width="2"/>`
      +f127T(340,398,'托球的手',11,'#92552f','middle','700');
    s+=f127T(488,154,flowName+' · '+R.speed+' m/s',12,q.flow==='strong'?'#0369a1':'#64748b','middle','700')
      +f127T(488,176,q.hand?'手在托球':'手已松开',11,'#475569','middle');
    s+=f127Hit('blow',310,100,60,178,f127T(340,452,'点吹气口：无风 → 弱风 → 强风',12,'#1d4ed8','middle','700'));
    s+=f127Hit('hand',250,318,180,98,f127T(340,426,q.hand?'点托球的手：松开':'点手：重新托球',11.5,'#1d4ed8','middle','700'));
  }else if(k==='wingLift'){
    const rise=act*R.rise*2.2,hy=390-q.angle*12;
    s+=f127T(340,100,'机翼升力 · 风机与黄色迎角手柄',15,'#17233d','middle','700')
      +`<g data-f127-fan="${R.on?'on':'off'}"><rect x="45" y="238" width="86" height="112" rx="15" fill="#dbeafe" stroke="#45647e" stroke-width="2.5"/><circle cx="88" cy="282" r="31" fill="#f8fafc" stroke="#64748b" stroke-width="2"/><path d="M88 282 C55 260 61 245 78 258 C93 230 109 239 99 263 C130 266 128 283 103 286 C117 314 101 323 91 296 C64 310 52 295 76 284 Z" fill="#7ea7c4"/><circle cx="88" cy="282" r="6" fill="#475569"/></g>`
      +f127T(88,373,R.on?'风机已开':'点风机送风',11.5,'#1d4ed8','middle','700');
    s+=f127Hit('wind',35,215,110,175,'');
    if(R.on){
      for(let i=0;i<4;i++){
        s+=`<path data-f127-stream="upper" d="M130 ${198+i*22} Q300 ${168+i*15} 560 ${192+i*18}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="16 8" stroke-dashoffset="${-act*80}"/>`
          +f127Arrow(540,192+i*18,562,192+i*18,'#38bdf8',1.8)
          +`<path data-f127-stream="lower" d="M130 ${350+i*21} Q340 ${365+i*19} 560 ${350+i*20}" fill="none" stroke="#60a5fa" stroke-width="2" stroke-dasharray="16 8" stroke-dashoffset="${-act*80}"/>`
          +f127Arrow(540,350+i*20,562,350+i*20,'#60a5fa',1.8);
      }
      if(R.lift>0)s+=f127Arrow(520,344,520,236,'#dc2626',4)+f127T(510,226,'升力',11,'#b91c1c','end','700')
        +f127T(340,158,'上方压强较小（示意）',10.5,'#0369a1','middle')+f127T(200,432,'下方压强较大（示意）',10.5,'#b45309','middle');
    }
    s+=`<line x1="350" y1="300" x2="350" y2="442" stroke="#94a3b8" stroke-width="3" stroke-dasharray="5 4"/><rect x="290" y="442" width="120" height="10" fill="#94a3b8"/>`
      +`<g data-f127-wing-angle="${q.angle}" transform="translate(0 ${-rise}) rotate(${-q.angle} 350 290)"><path d="M190 290 Q310 202 500 272 Q370 330 190 290 Z" fill="#e8edf3" stroke="#40566d" stroke-width="2.8"/>`
      +`<path d="M202 286 Q330 242 480 270" fill="none" stroke="#fff" stroke-width="2"/>`
      +f127T(350,294,'机翼模型',12,'#475569','middle')+'</g>'
      +`<line x1="500" y1="290" x2="585" y2="${hy}" stroke="#b45309" stroke-width="2"/>`;
    s+=f127Drag('angle',550,hy-32,80,64,`<circle data-f127-angle-handle="${q.angle}" cx="590" cy="${hy}" r="17" fill="#facc15" stroke="#a16207" stroke-width="3"/><path d="M582 ${hy} H598" stroke="#a16207" stroke-width="3"/>`
      +f127T(590,hy-27,'迎角 '+q.angle+'°',11,'#92400e','middle','700'),q.angle)
      +f127T(340,468,'拖黄色手柄改迎角；点左侧风机开关',12,'#1d4ed8','middle','700');
  }else if(k==='boatsSpray'){
    const B=F.boats||{spraying:false,stage:R.stage},gapPx=R.gap*1.2,l=340-gapPx/2,r=340+gapPx/2;
    const boat=(x,id,name,color)=>f127Drag(id,x-64,260,128,120,
      `<g data-f127-boat="${name}" data-f127-boat-gap="${R.gap}"><path d="M${x-56} 292 H${x+56} L${x+40} 350 H${x-40} Z" fill="${color}" stroke="#75491f" stroke-width="2.4"/>`
      +`<path d="M${x-44} 302 H${x+44}" stroke="#f7d9aa" stroke-width="3"/><path d="M${x} 292 V246" stroke="#6b4b2a" stroke-width="3"/><path d="M${x+3} 250 L${x+38} 270 L${x+3} 278 Z" fill="${name==='A'?'#bfdbfe':'#fecaca'}" stroke="#64748b" stroke-width="1.2"/>`
      +f127T(x,278,'小船 '+name,11,'#475569','middle','700')+'</g>',q.gap);
    s+=f127T(340,100,'两只小船 · 调距、喷水、减速、相碰',15,'#17233d','middle','700')
      +`<path d="M65 330 Q340 280 615 330 L615 430 Q340 470 65 430 Z" fill="#bfe8f8" opacity=".7"/>`
      +`<path d="M75 365 Q180 350 285 365 T495 365 T605 365" fill="none" stroke="#7dd3fc" stroke-width="3" opacity=".65"/>`;
    s+=boat(l,'boatA','A','#d99b58')+boat(r,'boatB','B','#c98b4b');
    if(B.spraying){
      for(let i=0;i<5;i++)s+=f127Arrow(340,160+i*28,340,180+i*28,'#0284c7',2.5);
      if(R.gap>135)s+=f127Arrow(l+62,322,l+96,322,'#dc2626',2.8)+f127Arrow(r-62,322,r-96,322,'#dc2626',2.8);
    }else if(R.stage==='减速靠近'){
      s+=f127Arrow(l+94,372,l+62,372,'#0369a1',2.2)+f127Arrow(r-94,372,r-62,372,'#0369a1',2.2)
        +f127T(340,392,'停喷后仍靠近，但水阻力使船速减小',10.5,'#0369a1','middle','700');
    }
    if(R.collided)s+=`<path data-f127-collision="1" d="M340 246 l8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>`
      +f127T(340,235,'相碰',12,'#b45309','middle','700');
    s+=`<rect x="322" y="116" width="36" height="38" rx="7" fill="#dbeafe" stroke="#53677a" stroke-width="2"/>`
      +f127Hit('spray',306,105,68,110,f127T(394,142,'点喷水器',11.5,'#1d4ed8','start','700'))
      +f127T(340,458,'拖任一只船调初始间距 · '+R.stage+' · 船速 '+R.boatSpeed.toFixed(1)+' mm/s',11.5,'#1d4ed8','middle','700');
  }else if(k==='inkDiffusion'){
    const drop=A.drop||0,fall=185+70*drop,showDrop=q.step==='ready'||(q.step==='diffuse'&&drop<0.98);
    s+=f127T(340,100,'红墨水扩散 · 同时、等量、不搅拌',15,'#17233d','middle','700')
      +f127Cup(105,180,210,210)+f127Cup(365,180,210,210);
    if(F.time>0)s+=f127InkCloud(210,305,8+F.coldRadius*4,1.3,'cold')
      +f127InkCloud(470,305,8+F.hotRadius*4,4.7,'hot');
    const dropper=(x,id)=>{
      const body=`<g data-f127-dropper="${id}" transform="rotate(-24 ${x-48} 116)"><rect x="${x-92}" y="91" width="62" height="25" rx="12" fill="#dbeafe" stroke="#475569" stroke-width="2"/><rect x="${x-40}" y="98" width="52" height="11" rx="5" fill="#f8fafc" stroke="#64748b" stroke-width="2"/><path d="M${x+10} 103 L${x+47} 103 L${x+12} 112 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6"/><path d="M${x-82} 96 H${x-48}" stroke="#fff" stroke-width="4" opacity=".8"/></g>`
        +f127T(x-35,160,id==='cold'?'冷水滴管':'热水滴管',10.5,'#475569','middle','700');
      return f127Hit('diffuse',x-105,70,160,125,body);
    };
    s+=dropper(210,'cold')+dropper(470,'hot')
      +`<line x1="300" y1="135" x2="380" y2="135" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4 4"/>`
      +f127T(340,128,'同时各一滴',10.5,'#1d4ed8','middle','700');
    if(showDrop)s+=`<circle cx="210" cy="${fall}" r="6" fill="#9f1239" data-f127-falling-drop="cold"/><circle cx="470" cy="${fall}" r="6" fill="#9f1239" data-f127-falling-drop="hot"/>`;
    if(q.step==='diffuse'&&drop>=0.98)s+=`<ellipse cx="210" cy="252" rx="${12+drop*8}" ry="3" fill="none" stroke="#9f1239" opacity=".45"/><ellipse cx="470" cy="252" rx="${12+drop*8}" ry="3" fill="none" stroke="#9f1239" opacity=".45"/>`;
    s+=f127T(210,420,'冷水 10 ℃ · '+F.coldRadius.toFixed(1)+' mm',12,'#0369a1','middle','700')
      +f127T(470,420,'热水 60 ℃ · '+F.hotRadius.toFixed(1)+' mm',12,'#b45309','middle','700')
      +f127T(340,452,q.step==='ready'?'点任一滴管：两杯同步滴落、同步计时':'色迹轮廓由同一份扩散半径驱动；不是分子真实轨迹',11.5,'#1d4ed8','middle','700');
  }else if(k==='leadBond'){
    const drop=(A.drop||0)*55,gap=R.contactGap||0,upperY=158,lowerY=240+gap;
    const cylinder=(y,label,light)=>`<g data-f127-lead-cylinder="${label}"><rect x="260" y="${y}" width="160" height="82" fill="${light?'#aeb8c4':'#8794a3'}" stroke="#475569" stroke-width="2"/><ellipse cx="340" cy="${y}" rx="80" ry="13" fill="${light?'#d7dee6':'#aab4c0'}" stroke="#475569" stroke-width="2"/><ellipse cx="340" cy="${y+82}" rx="80" ry="13" fill="${light?'#8e9aa8':'#718090'}" stroke="#475569" stroke-width="2"/><path d="M278 ${y+12} V${y+68}" stroke="#e2e8f0" stroke-width="6" opacity=".45"/>`
      +f127T(340,y+48,label,13,light?'#f8fafc':'#f1f5f9','middle','700')+'</g>';
    s+=f127T(340,100,'两块圆柱铅 · 刮平、压紧、挂钩码',15,'#17233d','middle','700')
      +`<ellipse cx="340" cy="455" rx="210" ry="13" fill="#dbe3ed" opacity=".65"/><rect x="500" y="438" width="145" height="14" rx="5" fill="#94a3b8"/><rect x="578" y="116" width="16" height="326" rx="6" fill="#64748b"/><rect x="410" y="132" width="180" height="13" rx="6" fill="#64748b"/><path d="M410 139 H370 V158" fill="none" stroke="#475569" stroke-width="7"/><rect x="350" y="145" width="38" height="22" rx="5" fill="#94a3b8" stroke="#475569" stroke-width="2"/>`
      +f127T(584,112,'悬挂夹持',10.5,'#475569','middle');
    s+=cylinder(upperY,'上铅块 · 已夹持',true);
    s+=`<g transform="translate(0 ${drop})" data-f127-bond-drop="${drop}">`+cylinder(lowerY,'下铅块',false);
    if(gap===0)s+=`<line x1="268" y1="240" x2="412" y2="240" stroke="${q.prepared?'#f8fafc':'#92400e'}" stroke-width="${q.prepared?3:6}" ${q.prepared?'':'stroke-dasharray="5 4"'}/>`;
    else s+=f127T(340,253,'尚未压紧',10.5,'#b45309','middle','700');
    if(q.step==='load'){
      s+=`<path d="M340 ${lowerY+95} V366" stroke="#475569" stroke-width="3"/><path d="M316 390 q24 -42 48 0" fill="none" stroke="#475569" stroke-width="4"/><rect x="300" y="388" width="80" height="54" rx="8" fill="#4b5563"/>`
        +f127T(340,422,'500 g',13,'#fff','middle','700')
        +f127Hit('load',288,345,104,108,'');
    }
    s+='</g>';
    if(q.step!=='load'){
      const weight=`<rect x="510" y="360" width="72" height="50" rx="8" fill="#4b5563"/><path d="M526 360 q20 -30 40 0" fill="none" stroke="#475569" stroke-width="3"/>`+f127T(546,392,'500 g',12,'#fff','middle','700')+f127T(546,428,'点钩码挂上',10.5,'#1d4ed8','middle','700');
      s+=f127Hit('load',498,325,96,115,weight);
    }
    const scraper=`<path d="M105 192 L178 265" stroke="#b7791f" stroke-width="13" stroke-linecap="round"/><path d="M173 260 l32 32" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/><path d="M116 184 l-18 -18" stroke="#475569" stroke-width="6"/>`+f127T(145,315,'刮刀',12,'#475569','middle','700')+f127T(145,337,q.prepared?'接触面已处理':'点刮刀处理',11,'#1d4ed8','middle','700');
    s+=f127Hit('scrape',75,145,150,205,scraper)
      +f127Hit('press',245,145,200,190,f127T(340,370,q.step==='scrape'?'点铅块：压紧并稍旋转':'接触面已压紧；可点钩码检验',11,'#1d4ed8','middle','700'));
    if(q.step==='press')s+=`<path d="M270 225 A76 42 0 0 1 404 207" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 4"/>`+f127Arrow(404,207,397,196,'#2563eb',2);
    s+=f127T(340,474,R.dropped?'未处理组：下铅块和钩码一起脱开':R.held?'处理组：下铅块仍悬挂，钩码没有下落':'上铅块由夹具固定，下铅块用于挂码检验',11.5,'#1d4ed8','middle','700');
  }else if(k==='compressionIgnition'){
    const press=A.press||0,py=150+press*150,heat=A.gasHeat||0,flash=A.flash||0,burned=!!R.burned;
    s+=f127T(340,100,'压缩点火 · 快压与慢压看同一套装置',15,'#17233d','middle','700')
      +`<rect x="240" y="130" width="200" height="305" rx="18" fill="#effaff" fill-opacity=".42" stroke="#47647a" stroke-width="5"/><path d="M256 148 V410" stroke="#fff" stroke-width="7" opacity=".7"/><rect x="226" y="420" width="228" height="18" rx="7" fill="#64748b"/>`;
    const gasTop=py+27,gasH=Math.max(18,365-gasTop);
    for(let i=0;i<15;i++){const gx=268+(i*47)%145,gy=gasTop+((i*37)%100)/100*gasH;
      s+=`<circle cx="${gx}" cy="${gy}" r="${3+(i%3)}" data-f127-gas-dot="${i}" fill="${heat>.65?'#fb923c':heat>.25?'#fbbf24':'#60a5fa'}" opacity="${.45+.45*heat}"/>`;}
    s+=`<g data-f127-piston-y="${py}"><rect x="220" y="${py}" width="240" height="30" rx="8" fill="#718096" stroke="#334155" stroke-width="2"/><rect x="222" y="${py+22}" width="236" height="6" rx="3" fill="#1f2937"/><rect x="328" y="${py-88}" width="24" height="90" rx="7" fill="#94a3b8" stroke="#475569" stroke-width="2"/><rect x="292" y="${py-105}" width="96" height="22" rx="10" fill="#64748b" stroke="#334155" stroke-width="2"/><path d="M305 ${py-99} H374" stroke="#cbd5e1" stroke-width="4" opacity=".65"/></g>`;
    s+=`<g data-f127-cotton-state="${burned?'burned':R.ignited?'lit':'dry'}"><path d="M292 399 Q300 372 320 383 Q337 360 352 381 Q376 368 389 397 Q350 418 292 399 Z" fill="${burned?'#3f3a36':'#fff7ed'}" stroke="${burned?'#292524':'#b7791f'}" stroke-width="2"/>`
      +`<path d="M304 396 q18 -20 32 0 q17 -25 36 -2 M315 405 q25 -18 50 -3" fill="none" stroke="${burned?'#78716c':'#e7c99b'}" stroke-width="2"/>`
      +f127T(340,425,burned?'燃后脱脂棉':'疏松干燥脱脂棉',10.5,burned?'#57534e':'#92400e','middle')+'</g>';
    if(flash>0)s+=`<g data-f127-flash="${flash}" opacity="${flash}"><path d="M340 390 C300 354 322 337 340 303 C352 337 390 350 340 390 Z" fill="#f97316"/><path d="M340 383 C325 360 339 348 343 332 C359 356 358 370 340 383 Z" fill="#fde047"/><circle cx="340" cy="355" r="62" fill="none" stroke="#fbbf24" stroke-width="5" opacity=".35"/></g>`;
    s+=f127T(340,468,q.step==='ready'?'点活塞开始；快压看瞬时火光，慢压看散热对照':q.pace==='fast'?'快压：活塞加速下移，火光只在瞬间出现':'慢压：活塞匀速感更慢，脱脂棉保持干燥',11.5,'#1d4ed8','middle','700')
      +f127Hit('compress',210,105,260,340,'')
      +f127Hit('pace:fast',55,145,140,62,`<rect x="55" y="145" width="140" height="62" rx="9" fill="${q.pace==='fast'?'#dbeafe':'#fff'}" stroke="#2563eb" stroke-width="${q.pace==='fast'?2:1}"/>`+f127T(125,172,'迅速压下',12,'#1d4ed8','middle','700')+f127T(125,191,'近似绝热示意',10,'#64748b','middle'))
      +f127Hit('pace:slow',485,145,140,62,`<rect x="485" y="145" width="140" height="62" rx="9" fill="${q.pace==='slow'?'#fff7ed':'#fff'}" stroke="#d97706" stroke-width="${q.pace==='slow'?2:1}"/>`+f127T(555,172,'缓慢压下',12,'#b45309','middle','700')+f127T(555,191,'考虑散热对照',10,'#64748b','middle'));
  }else if(k==='airExpansionWork'){
    const pump=A.pump||0,dx=A.plugX||0,dy=A.plugY||0,angle=A.plugAngle||0,fog=A.fog||0,handleY=212+52*pump;
    s+=f127T(340,100,'瓶内气体推动瓶塞 · 打气、飞出、白雾',15,'#17233d','middle','700')
      +`<ellipse cx="350" cy="438" rx="150" ry="14" fill="#dbe3ed" opacity=".65"/>`
      +f127Bottle(270,160,150,260,0)
      +`<path d="M291 337 Q345 326 399 337 L391 397 Q345 418 299 397 Z" fill="#38bdf8" opacity=".48" data-f127-bottle-water="1"/><ellipse cx="345" cy="337" rx="53" ry="7" fill="#7dd3fc" opacity=".65"/>`
      +f127T(345,375,'少量水',12,'#0369a1','middle','700');
    s+=`<g data-f127-plug-x="${dx}" data-f127-plug-y="${dy}" transform="translate(${dx} ${dy}) rotate(${angle} 345 165)"><rect x="318" y="145" width="54" height="48" rx="7" fill="#a16207" stroke="#713f12" stroke-width="2"/><path d="M326 153 H364 M326 162 H364" stroke="#d6a45f" stroke-width="3"/></g>`;
    if(q.step!=='release')s+=f127Hit('release',300,125,90,105,f127T(345,132,q.gauge>=40?'点瓶塞释放':'先打气两次',10.5,'#1d4ed8','middle','700'));
    s+=`<g data-f127-pump-phase="${pump}"><rect x="72" y="272" width="112" height="92" rx="14" fill="#dbe3ed" stroke="#53677a" stroke-width="2.5"/><rect x="89" y="289" width="78" height="50" rx="9" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><rect x="119" y="${handleY}" width="18" height="78" rx="7" fill="#94a3b8" stroke="#475569" stroke-width="2"/><rect x="84" y="${handleY-12}" width="88" height="20" rx="9" fill="#64748b" stroke="#334155" stroke-width="2"/><path d="M184 318 H228 Q252 318 270 292" fill="none" stroke="#53677a" stroke-width="9"/><path d="M184 318 H228 Q252 318 270 292" fill="none" stroke="#cbd5e1" stroke-width="3"/></g>`
      +f127T(128,389,'打气筒',12,'#475569','middle','700')+f127T(128,408,'+'+R.gauge.toFixed(0)+' kPa（示意）',11,'#1d4ed8','middle','700');
    if(q.step==='pump'&&pump<1)for(let i=0;i<3;i++)s+=f127Arrow(190+i*23,309,205+i*23,309,'#38bdf8',2.2);
    s+=f127Hit('pump',58,185,145,200,'')
      +`<rect x="224" y="170" width="24" height="112" rx="10" fill="#fff" stroke="#94a3b8"/><rect x="229" y="${277-Math.min(100,R.gauge)}" width="14" height="${Math.min(100,R.gauge)}" rx="6" fill="#fb923c" data-f127-pressure-bar="${R.gauge}"/>`
      +f127T(236,162,'气压',10.5,'#b45309','middle','700');
    if(fog>0){s+=`<g data-f127-fog="${fog}" opacity="${fog}">`;for(let i=0;i<10;i++)s+=`<ellipse cx="${320+i*13}" cy="${152+(i%4)*15}" rx="${14+(i%3)*4}" ry="${8+(i%2)*3}" fill="#e2e8f0" opacity="${.34+.04*i}"/>`;s+='</g>'+f127T(430,225,'瓶口白雾：液态小水滴',10.5,'#64748b','middle','700');}
    s+=f127T(340,468,q.step==='ready'?'瓶内先有少量水；点打气筒，逐次看手柄与气压':q.step==='pump'?'打完两次再点瓶塞；本组可先到做中学记录':'瓶塞斜向上飞出，随后瓶口才出现白雾',11.5,'#1d4ed8','middle','700');
  }else if(k==='sensorSpecificHeat'){
    const on=!!A.heater,recording=!!q.recording,gx=440,gy=176,gw=180,gh=78;
    const tube=(cx,label,color)=>`<g data-f127-sensor-tube="${label}"><path d="M${cx-27} 160 V316 Q${cx-27} 348 ${cx} 348 Q${cx+27} 348 ${cx+27} 316 V160" fill="#fff" fill-opacity=".55" stroke="#56778d" stroke-width="2.4"/><ellipse cx="${cx}" cy="160" rx="27" ry="6" fill="#f8fdff" stroke="#56778d" stroke-width="2"/><path d="M${cx-23} 225 V315 Q${cx-23} 340 ${cx} 340 Q${cx+23} 340 ${cx+23} 315 V225 Z" fill="${color}" opacity=".55"/><ellipse cx="${cx}" cy="225" rx="23" ry="5" fill="${color}" opacity=".75"/><path d="M${cx-17} 174 V290" stroke="#fff" stroke-width="4" opacity=".65"/></g>`
      +f127T(cx,367,label,11.5,label==='水'?'#0369a1':'#b45309','middle','700');
    s+=f127T(340,96,'双试管 · 双探头 · 同一红外加热器',15,'#17233d','middle','700')
      +`<path d="M170 118 V350 M270 118 V350" stroke="#475569" stroke-width="3"/><path d="M170 112 V78 H400 V350 M270 112 V94 H414 V350" fill="none" stroke="${recording?'#2563eb':'#94a3b8'}" stroke-width="2"/><path d="M400 350 H535 V328" fill="none" stroke="#64748b" stroke-width="2.5"/>`;
    s+=`<rect x="45" y="438" width="320" height="14" rx="5" fill="#94a3b8"/><rect x="76" y="122" width="15" height="320" rx="6" fill="#64748b"/><rect x="83" y="142" width="238" height="12" rx="5" fill="#64748b"/><path d="M155 148 V164 M255 148 V164" stroke="#475569" stroke-width="7"/>`
      +tube(170,'水','#38bdf8')+tube(270,'食用油','#fbbf24');
    s+=`<g data-f127-probe="water"><rect x="165" y="112" width="10" height="143" rx="4" fill="#1d4ed8"/><circle cx="170" cy="258" r="8" fill="#1d4ed8"/></g><g data-f127-probe="oil"><rect x="265" y="112" width="10" height="143" rx="4" fill="#d97706"/><circle cx="270" cy="258" r="8" fill="#d97706"/></g>`
      +f127T(205,128,'温度探头',10,'#475569','middle');
    s+=`<g data-f127-ir="${on?'on':'off'}"><rect x="116" y="392" width="226" height="38" rx="10" fill="${on?'#fff7ed':'#f1f5f9'}" stroke="${on?'#ea580c':'#94a3b8'}" stroke-width="2"/><rect x="133" y="402" width="192" height="15" rx="7" fill="${on?'#fb923c':'#cbd5e1'}"/>${on?'<path d="M150 388 Q170 372 190 388 T230 388 T270 388 T310 388" fill="none" stroke="#f97316" stroke-width="3"/>':''}</g>`
      +f127T(229,451,'同一红外加热器',11,'#b45309','middle','700');
    s+=`<rect x="396" y="348" width="126" height="74" rx="10" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><circle cx="416" cy="369" r="5" fill="${recording?'#22c55e':'#94a3b8'}"/>`+f127T(459,374,'数据采集器',11,'#475569','middle','700')+f127T(459,397,recording?'双通道采集中':'等待计算机记录',10,'#64748b','middle');
    s+=`<g data-f127-sensor-screen="${recording?'recording':'idle'}"><rect x="390" y="116" width="280" height="214" rx="13" fill="#334155" stroke="#1e293b" stroke-width="2.5"/><rect x="404" y="132" width="252" height="154" rx="6" fill="#f8fafc"/><path d="M505 330 V342 M465 342 H545" stroke="#64748b" stroke-width="8"/>`
      +f127T(530,153,'计算机 · 温度—时间',11,'#17233d','middle','700');
    s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#fff" stroke="#cbd5e1"/><line x1="${gx}" y1="${gy+gh}" x2="${gx+gw}" y2="${gy+gh}" stroke="#64748b"/><line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy+gh}" stroke="#64748b"/>`;
    [0,30,60].forEach(t=>{const x=gx+gw*t/60;s+=`<line x1="${x}" y1="${gy+gh}" x2="${x}" y2="${gy+gh+4}" stroke="#64748b"/>`+f127T(x,gy+gh+14,String(t),8.5,'#64748b','middle')});
    [20,28,36].forEach(v=>{const y=gy+gh-(v-20)/16*gh;s+=`<line x1="${gx-4}" y1="${y}" x2="${gx}" y2="${y}" stroke="#64748b"/>`+f127T(gx-7,y+3,String(v),8.5,'#64748b','end')});
    const path=key=>F.history.map((p,i)=>{const x=gx+(p.t/60)*gw,y=gy+gh-((p[key]-20)/16)*gh;return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}).join(' ');
    s+=`<path d="${path('water')}" data-f127-sensor-curve="water" fill="none" stroke="#2563eb" stroke-width="2.2"/><path d="${path('oil')}" data-f127-sensor-curve="oil" fill="none" stroke="#d97706" stroke-width="2.2"/><circle cx="${gx+gw*F.time/60}" cy="${gy+gh-(F.waterT-20)/16*gh}" r="3.5" fill="#2563eb"/><circle cx="${gx+gw*F.time/60}" cy="${gy+gh-(F.oilT-20)/16*gh}" r="3.5" fill="#d97706"/>`
      +f127T(530,283,'t/s　蓝：水　橙：食用油',9.5,'#64748b','middle')
      +`<rect x="424" y="294" width="212" height="25" rx="7" fill="${recording?'#dcfce7':'#dbeafe'}" stroke="${recording?'#16a34a':'#2563eb'}"/>`
      +f127T(530,312,recording?'● 已开始记录':'点计算机：开始记录',11,recording?'#15803d':'#1d4ed8','middle','700')+'</g>';
    s+=f127Hit('record',385,108,290,232,'')
      +f127Hit('heat',108,365,240,92,'')
      +f127T(340,476,q.step==='prepare'?'① 先点计算机开始记录':q.step==='record'?'② 再点红外加热器，两路温度同步采集':'曲线只画已经采集的时刻，不预画终态',11.5,'#1d4ed8','middle','700');
  }
  return s;
}
function f127Lines(F){
  const R=F.rig,k=F.kind;
  if(k==='sideHoleJets')return ['t = '+F.t.toFixed(1)+' s（课堂加速）','液面 = '+F.surface.toFixed(2)+' m','上孔 R = '+F.jets[0].range.toFixed(2)+' m','中孔 R = '+F.jets[1].range.toFixed(2)+' m','下孔 R = '+F.jets[2].range.toFixed(2)+' m','v = √(2gh)','x = v·√(2H/g)'];
  if(k==='inkDiffusion')return ['t = '+F.time.toFixed(1)+' s（课堂加速）','冷水：'+F.coldRadius.toFixed(1)+' mm','热水：'+F.hotRadius.toFixed(1)+' mm','两杯等量、同滴墨水','全程不搅拌','只比较同一时刻'];
  if(k==='sensorSpecificHeat')return ['t = '+F.time.toFixed(1)+' s（课堂加速）','水 = '+F.waterT.toFixed(1)+' ℃','食用油 = '+F.oilT.toFixed(1)+' ℃','两支试管质量都是 0.05 kg','初温都是 20 ℃','同一红外加热器','计算机：'+(F.params.recording?'已开始记录':'未开始'),'采样点 '+F.history.length+' 个'];
  if(k==='magdeburg')return ['抽气 '+F.params.pumpStrokes+' 次 · 内压 '+R.pInside.toFixed(1)+' kPa','内外压强差 '+R.dp.toFixed(1)+' kPa','截面积 '+R.area.toFixed(3)+' m²（示意）','大气压力估算 '+R.force.toFixed(0)+' N','右拉环拉力 '+R.pull.toFixed(0)+' N','进气阀：'+(F.params.valve?'已打开':'关闭'),'半球：'+(R.separated?'已分开':'尚未分开')];
  if(k==='suctionCup')return ['钩码 '+F.params.mass+' g · 吸盘 20 g','内压 '+R.pInside.toFixed(1)+' kPa','内外压强差 '+R.dp.toFixed(1)+' kPa','大气压紧力 '+R.holdForce.toFixed(1)+' N','吸盘与钩码总重 '+R.weight.toFixed(2)+' N','当前：'+(R.detached?'已脱落':'仍压附'),'扎孔后逐帧比较两力'];
  if(k==='testTubeRise')return ['插入深度 '+F.params.depth+' mm（示意）','装置：'+(R.inverted?'已倒置':'尚未倒置'),'小试管：'+R.outcome,'向上爬升 '+(R.rise*F.anim.rise).toFixed(1)+' mm','向管口滑出 '+(R.slip*F.anim.rise).toFixed(1)+' mm','水向下流 '+(F.anim.flow*100).toFixed(0)+'%','30 mm 仅为本课件演示分界'];
  if(k==='bottleCollapse')return ['阶段：'+({empty:'准备空瓶',rinse:'热水涮瓶',pour:'倒出热水',cap:'旋紧瓶盖',cool:'冷却观察',vent:'开盖对照'}[R.operation]||R.operation),'瓶内温度 '+R.temperature.toFixed(1)+' ℃','瓶内压强 '+R.pInside.toFixed(1)+' kPa','瓶壁凹陷 '+R.dent.toFixed(1)+'%（示意）','瓶盖：'+(R.open?'开盖通气':R.capped?'旋紧':'未旋紧'),'旋紧、冷却、开盖三组对照'];
  if(k==='paperBlow')return ['吹气口：'+(R.on?'开启':'关闭'),'中间风速 '+R.speed.toFixed(1)+' m/s','两纸间距 '+(86+(R.gap-86)*F.anim.action).toFixed(1)+' mm','纸：'+(R.on?'正在靠拢':R.restore?'停吹后恢复':'自然下垂'),'停吹恢复要单独记录','间距与风速均为示意'];
  if(k==='funnelPingpong')return ['托球的手：'+(F.params.hand?'托住':'已松开'),'气流：'+({off:'无风',weak:'弱风',strong:'强风'}[F.params.flow]),'风速 '+R.speed.toFixed(1)+' m/s','球：'+(R.supported?'仍在漏斗口':'正在下落'),'气流托住：'+(R.airSupported?'足够':'不足'),'12 m/s 只是演示分界'];
  if(k==='wingLift')return ['迎角 '+R.angle.toFixed(0)+'°','来流 '+R.speed.toFixed(1)+' m/s','上方 '+R.upper.toFixed(1)+' m/s','下方 '+R.lower.toFixed(1)+' m/s','压强差 '+(R.dp*F.anim.action).toFixed(1)+' Pa（示意）','升力 '+(R.lift*F.anim.action).toFixed(2)+' N','机翼升高 '+(R.rise*F.anim.action).toFixed(0)+' mm','流线与数值均为示意'];
  if(k==='boatsSpray')return ['初始中心距 '+F.params.gap.toFixed(0)+' mm','当前中心距 '+R.gap.toFixed(1)+' mm','船速 '+R.boatSpeed.toFixed(1)+' mm/s','过程：'+R.stage,R.collided?'两船已相碰':'两船尚未相碰','喷水：'+(F.boats&&F.boats.spraying?'进行中':'已停止'),'积分与数值均为课堂示意'];
  if(k==='leadBond')return ['接触面：'+(R.prepared?'已刮平清洁':'未处理'),'钩码 '+R.load+' g','状态：'+(R.held?'保持结合':R.dropped?'脱开':'待检验'),'压紧并稍旋转','对照组也要做'];
  if(k==='compressionIgnition')return ['方式：'+(R.pace==='fast'?'迅速':'缓慢'),'当前 V0 / V = '+R.currentRatio.toFixed(2),'当前估算温度 '+R.temperature.toFixed(0)+' ℃','脱脂棉：'+(R.burned?'已燃烧':R.ignited?'正在燃烧':'尚未燃烧'),'快压近似绝热','慢压考虑散热'];
  if(k==='airExpansionWork')return ['增加气压 '+R.gauge.toFixed(1)+' kPa','瓶塞：'+(R.released?'跳起':'未跳起'),'气体温度 '+R.temperature.toFixed(1)+' ℃','白雾：'+(R.fog?'有':'无'),'白雾是液态小水滴','不是水蒸气本身'];
  return [R.stepName,'自变量：'+R.num,'观察量：'+R.value,'操作进度：'+Math.round((F.anim.action||0)*100)+'%','按教材步骤做对照','结论自己写'];
}
function f127RigPaint(frame){
  const F=frame||f127ViewFrame('plasticBagWater',{},null);
  return f127Shell(F,f127Main(F),f127Lines(F));
}
registerElement('f127Rig',{name:'第九、十三章课本演示装置',solveKind:'plasticBagWater',
  desc:'15 条课本演示共用调度，装置按当前帧切换',icon:'<path d="M-18 -16 H12 V18 H-18 Z" fill="#e0f2fe" stroke="#475569" stroke-width="2"/><path d="M12 0 q14 8 22 14" fill="none" stroke="#0284c7" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:(c,v)=>f127RigPaint(v&&v.frame)});
