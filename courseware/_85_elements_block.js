/* ============ 第八十五节 V 层：五套教材测量装置，一行注册一个 ============
 * 实验台页与自由搭建元件库共用同一份 paint()/icon()，画面只读内核那一帧。 */
function e85p(n){return Math.round(Number(n)*10)/10}
function e85cl(n,a,b){return Math.max(a,Math.min(b,Number(n)))}
function e85t(x,y,s,size,col,anchor,weight){
  return `<text x="${e85p(x)}" y="${e85p(y)}" font-size="${size||12}" fill="${col||'#475569'}"`
    +(anchor?` text-anchor="${anchor}"`:'')+(weight?` font-weight="${weight}"`:'')+`>${s}</text>`;
}
function e85card(x,y,w,h,title,lines,tone){
  const col=tone==='warn'?'#fff7ed':tone==='blue'?'#eff6ff':'#f8fafc';
  const bd=tone==='warn'?'#fdba74':tone==='blue'?'#93c5fd':'#cbd5e1';
  let s=`<g data-e85-card="1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${col}" stroke="${bd}" stroke-width="1.4"/>`;
  s+=e85t(x+12,y+21,title,12,'#1e293b','','700');
  (lines||[]).forEach((ln,i)=>{s+=e85t(x+12,y+42+i*18,String(ln).slice(0,30),11,'#475569')});
  return s+'</g>';
}
function e85notice(demo){
  return `<g data-e85-notice="1">`+e85t(24,568,String(demo).slice(0,74),11,'#94a3b8')
    +e85t(24,586,String(demo).slice(74,148),11,'#94a3b8')+`</g>`;
}
function e85steps(list,cur,y){
  return list.map((it,i)=>{
    const on=it.k===cur,x=24+i*152;
    return `<g data-e85-step="${it.k}" data-e85-step-on="${on?1:0}">`
      +`<rect x="${x}" y="${y}" width="146" height="28" rx="6" fill="${on?'#fde68a':'#f1f5f9'}"`
      +` stroke="${on?'#b45309':'#cbd5e1'}" stroke-width="${on?2:1}"/>`
      +e85t(x+8,y+18,it.n,10.5,on?'#92400e':'#64748b','',on?'700':'400')+`</g>`;
  }).join('');
}
const E85_TB=M.F85_TEXTBOOK,E85_RULE=M.F85_RULE;

/* ---------- 1.4 实验 测量物体运动的速度 ---------- */
function speedRigPaint(c,view){
  const F=(view&&view.frame)||M.speedMeasureFrame({});
  const x0=140,y0=420,L=560,ang=8*Math.PI/180;
  const x1=x0+L,y1=y0-L*Math.sin(ang);
  const k=F.s2/Math.max(1,F.s1),midX=x0+k*L,midY=y0-k*L*Math.sin(ang);
  const metalX=F.metal==='middle'?midX:x1,metalY=F.metal==='middle'?midY:y1;
  const carU=e85cl(F.t/Math.max(0.01,F.t1||5),0,1);
  const carX=x0+(metalX-x0)*carU,carY=y0+(metalY-y0)*carU;
  let s=`<g data-e85-speed="1" data-e85-segment="${F.segment}" data-e85-metal="${F.metal}"`
    +` data-e85-v1="${F.v1}" data-e85-v2="${F.v2}" data-e85-v3="${F.v3}" data-e85-error="${F.error}">`;
  s+=e85t(24,32,'实验 测量物体运动的速度 · 人教版 2024 八上 1.4',16,'#1e293b','','700');
  s+=e85t(24,54,'坡度较小的斜面让小车慢一点便于计时；金属片放底端或中部，刻度尺量 s、停表量 t',11,'#64748b');
  s+=e85steps([{k:'full',n:'① 全程 s1,t1'},{k:'upper',n:'② 上半段 s2,t2'},
    {k:'lower',n:'③ 下半段 s3,t3'},{k:'error',n:'✗ 计时错误对照'}],F.error==='none'?F.segment:'error',68);
  s+=`<path d="M ${x0} ${y0} L ${x1} ${y1} L ${x1} ${y1+18} L ${x0} ${y0+18} Z"`
    +` fill="#fde68a" stroke="#b45309" stroke-width="2" data-e85-slope="1"/>`;
  s+=`<line x1="${x0}" y1="${y0+34}" x2="${x1}" y2="${y1+34}" stroke="#94a3b8" stroke-width="2" data-e85-ruler="1"/>`;
  for(let i=0;i<=10;i++){
    const tx=x0+i*L/10,ty=y0+34-i*L/10*Math.sin(ang);
    s+=`<line x1="${e85p(tx)}" y1="${e85p(ty)}" x2="${e85p(tx)}" y2="${e85p(ty-9)}" stroke="#64748b" stroke-width="1"/>`;
  }
  s+=e85t(x0+L/2,y0+62,`刻度尺：全程 s1 = ${e85p(F.s1)} cm`,11,'#475569','middle');
  s+=`<rect data-e85-metal-plate="1" x="${e85p(metalX)}" y="${e85p(metalY-30)}" width="7" height="48" rx="2" fill="#334155"/>`;
  s+=e85t(metalX+14,metalY-36,'金属片',11,'#334155');
  s+=`<line x1="${e85p(midX)}" y1="${e85p(midY-52)}" x2="${e85p(midX)}" y2="${e85p(midY+18)}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>`;
  s+=e85t(midX-12,midY-62,`中点 s2 = ${e85p(F.s2)} cm`,11,'#64748b','end');
  s+=`<g data-e85-cart="1"><rect x="${e85p(carX-20)}" y="${e85p(carY-30)}" width="40" height="20" rx="4" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.6"/>`
    +`<circle cx="${e85p(carX-11)}" cy="${e85p(carY-8)}" r="5" fill="#1e293b"/>`
    +`<circle cx="${e85p(carX+11)}" cy="${e85p(carY-8)}" r="5" fill="#1e293b"/></g>`;
  s+=`<circle data-e85-stopwatch="1" cx="810" cy="220" r="50" fill="#f8fafc" stroke="#475569" stroke-width="2"/>`;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    s+=`<line x1="${e85p(810+42*Math.sin(a))}" y1="${e85p(220-42*Math.cos(a))}"`
      +` x2="${e85p(810+48*Math.sin(a))}" y2="${e85p(220-48*Math.cos(a))}" stroke="#94a3b8" stroke-width="1"/>`;
  }
  const na=(F.t/30)*2*Math.PI-Math.PI/2;
  s+=`<line x1="810" y1="220" x2="${e85p(810+38*Math.cos(na))}" y2="${e85p(220+38*Math.sin(na))}" stroke="#dc2626" stroke-width="2.4"/>`;
  s+=e85t(810,292,`停表 t = ${e85p(F.t)} s`,12,'#334155','middle','700');
  s+=e85card(700,330,236,124,'这一段的读数',[
    `全程 v1 = ${F.v1} m/s`,`上半段 v2 = ${F.v2} m/s`,`下半段 v3 = ${F.v3} m/s`,
    F.error==='none'?'s3=s1−s2，t3=t1−t2':F.errorName],F.error==='none'?'blue':'warn');
  s+=e85t(24,508,F.statusText.slice(0,86),11,'#475569');
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('speedRig',{
  name:'测量物体运动的速度装置（斜面／金属片／刻度尺／停表）',solveKind:'speedMeasure',
  desc:E85_TB.speed.slice(0,64),
  icon:'<path d="M-52 22 L44 -18" stroke="#b45309" stroke-width="6" fill="none"/>'
    +'<rect x="-16" y="-24" width="24" height="14" rx="3" fill="#2563eb"/>'
    +'<rect x="42" y="-26" width="6" height="36" fill="#64748b"/>',
  hitFirst:true,hit:{w:930,h:560,dx:10,dy:20},paint:speedRigPaint
});

/* ---------- 3.1 实验 用温度计测量水的温度 ---------- */
function temperatureRigPaint(c,view){
  const F=(view&&view.frame)||M.temperatureMeasureFrame({}),G=F.geom||{};
  const cx=G.cupX||330,cy=G.cupY||150,cw=G.cupW||260,ch=G.cupH||260;
  const sx=G.stemX||460,top=G.scaleTop||90,bot=G.scaleBottom||330;
  /* 液柱高度按读数在量程内线性折算；读数与刻度都由同一帧给 */
  const hh=(F.readout-(-10))/(110-(-10))*(bot-top);
  const ly=bot-hh;
  const bulbY=F.place==='partial'?cy+40:F.place==='bottom'?cy+ch-18:cy+150;
  const stemX=F.place==='side'?cx+cw-18:F.place==='bottom'?cx+30:sx;
  let s=`<g data-e85-temperature="1" data-e85-water="${F.water}" data-e85-place="${F.place}"`
    +` data-e85-view="${F.view}" data-e85-readout="${F.readout}" data-e85-record-ok="${F.recordOk?1:0}">`;
  s+=e85t(24,32,'实验 用温度计测量水的温度 · 人教版 2024 八上 3.1',16,'#1e293b','','700');
  s+=e85t(24,54,'冷水／温水／热水先估测再测量；会估、会认、会放、会读、会记，读数不用估读但不能漏单位',11,'#64748b');
  s+=e85steps([{k:'cold',n:'① 冷水'},{k:'warm',n:'② 温水'},{k:'hot',n:'③ 热水'},
    {k:'bad',n:'✗ 错误做法对照'}],F.recordOk?F.water:'bad',68);
  /* 烧杯与三色水 */
  s+=`<rect data-e85-cup="1" x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="8"`
    +` fill="#ffffff" fill-opacity=".65" stroke="#64748b" stroke-width="2"/>`;
  s+=`<rect x="${cx+3}" y="${cy+60}" width="${cw-6}" height="${ch-63}" rx="4" fill="${F.color}" fill-opacity=".75"/>`;
  s+=`<line x1="${cx+3}" y1="${cy+60}" x2="${cx+cw-3}" y2="${cy+60}" stroke="#38bdf8" stroke-width="1.6"/>`;
  s+=e85t(cx+cw/2,cy+26,F.waterName+'（估测 '+e85p(F.estimate)+' ℃）',12,'#334155','middle','700');
  /* 温度计：玻璃管、刻度、液柱、玻璃泡 */
  s+=`<rect data-e85-thermometer="1" x="${stemX-9}" y="${top-30}" width="18" height="${bot-top+56}" rx="9"`
    +` fill="#ffffff" fill-opacity=".9" stroke="#475569" stroke-width="1.6"/>`;
  for(let i=0;i<=12;i++){
    const ty=top+i*(bot-top)/12;
    s+=`<line x1="${stemX+9}" y1="${e85p(ty)}" x2="${stemX+22}" y2="${e85p(ty)}" stroke="#64748b" stroke-width="1"/>`;
  }
  s+=`<rect data-e85-column="1" x="${stemX-3.5}" y="${e85p(ly)}" width="7" height="${e85p(bot-ly+26)}" rx="3" fill="#dc2626"/>`;
  s+=`<circle data-e85-bulb="1" cx="${stemX}" cy="${bulbY}" r="11" fill="#dc2626" stroke="#991b1b" stroke-width="1.4"/>`;
  s+=e85t(stemX+30,top+4,'量程 −10～110 ℃',10.5,'#64748b');
  s+=e85t(stemX+30,top+22,'分度值 1 ℃',10.5,'#64748b');
  /* 视线：平视／俯视／仰视 */
  const ey=F.view==='above'?ly-70:F.view==='below'?ly+70:ly;
  s+=`<line data-e85-sight="1" x1="${stemX+24}" y1="${e85p(ly)}" x2="690" y2="${e85p(ey)}"`
    +` stroke="${F.view==='level'?'#16a34a':'#dc2626'}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
  s+=`<g data-e85-eye="1"><ellipse cx="700" cy="${e85p(ey)}" rx="15" ry="9" fill="#fff" stroke="#475569" stroke-width="1.6"/>`
    +`<circle cx="700" cy="${e85p(ey)}" r="4.4" fill="#1e293b"/></g>`;
  s+=e85t(700,ey+26,F.view==='level'?'视线与液面相平':F.view==='above'?'俯视':'仰视',11,'#475569','middle');
  /* 现象卡 */
  s+=e85card(700,330,236,124,'这一步看到什么',[
    `估测 ${e85p(F.estimate)} ℃`,`测量 ${F.readout} ℃${F.unit==='with'?' ℃':'（漏单位）'}`,
    `估测与示意真值差 ${e85p(F.estimateGap)} ℃`,F.recordOk?'读数规则都做对了':F.errorKind.slice(0,22)],
    F.recordOk?'blue':'warn');
  s+=e85t(24,508,F.statusText.slice(0,86),11,'#475569');
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('temperatureRig',{
  name:'用温度计测量水的温度装置（烧杯／冷水温水热水／实验室温度计／视线）',solveKind:'temperatureMeasure',
  desc:E85_TB.temperature.slice(0,64),
  icon:'<rect x="-40" y="-20" width="80" height="56" rx="6" fill="#bae6fd" stroke="#64748b"/>'
    +'<rect x="-5" y="-46" width="10" height="70" rx="5" fill="#fff" stroke="#475569"/>'
    +'<rect x="-2" y="-8" width="4" height="30" fill="#dc2626"/><circle cx="0" cy="26" r="7" fill="#dc2626"/>',
  hitFirst:true,hit:{w:930,h:560,dx:10,dy:20},paint:temperatureRigPaint
});

/* ---------- 6.1 用天平测量固体和液体的质量 ---------- */
function balanceMeasureRigPaint(c,view){
  const F=(view&&view.frame)||M.balanceMeasureFrame({});
  const cx=470,by=380,py=300,dx=180;
  const tilt=e85cl(-F.diff*1.6,-12,12);
  let s=`<g data-e85-balance="1" data-e85-object="${F.object}" data-e85-step="${F.step}"`
    +` data-e85-measured="${F.measured}" data-e85-balanced="${F.balanced?1:0}" data-e85-error="${F.error}">`;
  s+=e85t(24,32,'用天平测量固体和液体的质量 · 人教版 2024 八上 6.1',16,'#1e293b','','700');
  s+=e85t(24,54,'一放、二拨、三调、四称、五读、六整；左物右码，测液体用 m=m2−m1 的差值法',11,'#64748b');
  s+=e85steps([{k:'place',n:'一放 水平'},{k:'zero',n:'二拨 归零'},{k:'adjust',n:'三调 平衡'},
    {k:'weigh',n:'四称 砝码'},{k:'read',n:'五读 加游码'},{k:'tidy',n:'六整 归盒'}],F.step,68);
  /* 天平底座、立柱、横梁（倾斜由砝码差给）、指针、分度盘、两托盘 */
  s+=`<rect data-e85-base="1" x="${cx-230}" y="${by}" width="460" height="24" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>`;
  s+=`<rect x="${cx-9}" y="${py-30}" width="18" height="${by-py+30}" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>`;
  s+=`<g data-e85-beam="1" transform="rotate(${e85p(tilt)} ${cx} ${py})">`
    +`<rect x="${cx-220}" y="${py-6}" width="440" height="12" rx="4" fill="#94a3b8" stroke="#475569" stroke-width="1.6"/>`
    +`<line x1="${cx-dx}" y1="${py}" x2="${cx-dx}" y2="${py+52}" stroke="#64748b" stroke-width="2"/>`
    +`<line x1="${cx+dx}" y1="${py}" x2="${cx+dx}" y2="${py+52}" stroke="#64748b" stroke-width="2"/>`
    +`<ellipse cx="${cx-dx}" cy="${py+52}" rx="72" ry="12" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>`
    +`<ellipse cx="${cx+dx}" cy="${py+52}" rx="72" ry="12" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/></g>`;
  s+=`<path d="M ${cx-34} ${py-70} Q ${cx} ${py-92} ${cx+34} ${py-70}" fill="none" stroke="#94a3b8" stroke-width="2"/>`;
  const pa=(F.diff/Math.max(1,F.trueM))*0.5;
  s+=`<line data-e85-pointer="1" x1="${cx}" y1="${py-8}" x2="${e85p(cx+pa*40)}" y2="${py-72}" stroke="#dc2626" stroke-width="2.4"/>`;
  /* 左盘物体（固体／空烧杯／杯和水）与右盘砝码 */
  const ox=cx-dx;
  if(F.object==='eraser'||F.object==='pencil'){
    s+=`<rect data-e85-object-shape="1" x="${ox-34}" y="${py+18}" width="68" height="26" rx="5"`
      +` fill="${F.object==='eraser'?'#fca5a5':'#fbbf24'}" stroke="#b45309" stroke-width="1.6"/>`;
  }else{
    s+=`<rect data-e85-object-shape="1" x="${ox-36}" y="${py+4}" width="72" height="42" rx="5" fill="#ffffff" fill-opacity=".8" stroke="#64748b" stroke-width="1.6"/>`;
    if(F.object==='beakerWater')
      s+=`<rect x="${ox-33}" y="${py+18}" width="66" height="25" fill="#7dd3fc" fill-opacity=".8"/>`;
  }
  s+=e85t(ox,py+82,F.objectName.slice(0,14),11,'#334155','middle','700');
  const wn=Math.max(1,Math.min(4,Math.round(F.weights/20)));
  for(let i=0;i<wn;i++)
    s+=`<rect data-e85-weight="${i}" x="${cx+dx-30+i*14}" y="${py+16-i*5}" width="12" height="${22+i*5}" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>`;
  s+=e85t(cx+dx,py+82,`砝码 ${e85p(F.weights)} g`,11,'#334155','middle');
  /* 标尺与游码 */
  s+=`<rect data-e85-scale="1" x="${cx-120}" y="${by-46}" width="240" height="14" rx="3" fill="#f8fafc" stroke="#64748b" stroke-width="1.4"/>`;
  for(let i=0;i<=10;i++)
    s+=`<line x1="${cx-120+i*24}" y1="${by-46}" x2="${cx-120+i*24}" y2="${by-38}" stroke="#94a3b8" stroke-width="1"/>`;
  s+=`<rect data-e85-rider="1" x="${e85p(cx-120+F.rider/5*240-6)}" y="${by-52}" width="12" height="26" rx="2" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>`;
  s+=e85t(cx,by-58,`游码 ${e85p(F.rider)} g（感量 0.1 g，称量 100 g）`,11,'#475569','middle');
  /* 现象卡 */
  s+=e85card(700,330,236,124,'这一步看到什么',[
    `${F.objectName.slice(0,14)}`,`砝码＋游码 = ${F.measured} g`,
    F.balanced?'横梁水平平衡':'横梁未平衡',
    F.recordOk?'液体：m2−m1 = '+F.liquidMass+' g':F.errorName.slice(0,20)],F.recordOk?'blue':'warn');
  s+=e85t(24,508,F.statusText.slice(0,86),11,'#475569');
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('balanceMeasureRig',{
  name:'用天平测量固体和液体质量装置（托盘天平／砝码／游码／烧杯）',solveKind:'balanceMeasure',
  desc:E85_TB.balance.slice(0,64),
  icon:'<rect x="-46" y="18" width="92" height="10" rx="3" fill="#94a3b8"/>'
    +'<rect x="-44" y="-4" width="88" height="7" rx="3" fill="#cbd5e1"/>'
    +'<ellipse cx="-30" cy="10" rx="14" ry="4" fill="#e2e8f0"/>'
    +'<ellipse cx="30" cy="10" rx="14" ry="4" fill="#e2e8f0"/>',
  hitFirst:true,hit:{w:930,h:560,dx:10,dy:20},paint:balanceMeasureRigPaint
});

/* ---------- 6.2 探究同种物质的质量与体积的关系 ---------- */
function massVolumeRigPaint(c,view){
  const F=(view&&view.frame)||M.massVolumeFrame({}),MAT=M.MASS_VOLUME_VIEW.materials;
  const gx=110,gy=430,gw=500,gh=300;
  const X=v=>gx+v/50*gw,Y=m=>gy-m/420*gh;
  let s=`<g data-e85-mass-volume="1" data-e85-material="${F.material}" data-e85-piece="${F.piece}"`
    +` data-e85-v="${F.v}" data-e85-m="${F.m}" data-e85-ratio="${F.ratio}">`;
  s+=e85t(24,32,'探究同种物质的质量与体积的关系 · 人教版 2024 八上 6.2',16,'#1e293b','','700');
  s+=e85t(24,54,'大小不同的规则铝块逐块测 m、用刻度尺量长宽高算 V、算 m/V，再以 V 为横轴 m 为纵轴描点',11,'#64748b');
  /* m-V 坐标系：每种物质一条描点连线，斜率＝该物质密度 */
  s+=`<rect x="${gx}" y="${gy-gh}" width="${gw}" height="${gh}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>`;
  for(let i=1;i<=5;i++){
    s+=`<line x1="${gx+i*gw/5}" y1="${gy-gh}" x2="${gx+i*gw/5}" y2="${gy}" stroke="#e2e8f0" stroke-width="1"/>`
      +`<line x1="${gx}" y1="${gy-i*gh/5}" x2="${gx+gw}" y2="${gy-i*gh/5}" stroke="#e2e8f0" stroke-width="1"/>`;
  }
  s+=`<line x1="${gx}" y1="${gy}" x2="${gx+gw}" y2="${gy}" stroke="#475569" stroke-width="2"/>`
    +`<line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy-gh}" stroke="#475569" stroke-width="2"/>`;
  s+=e85t(gx+gw/2,gy+24,'体积 V / cm³',11,'#475569','middle');
  s+=e85t(gx-14,gy-gh/2,'质量 m / g',11,'#475569','end');
  s+=e85t(gx-8,gy+16,'0',10.5,'#64748b','end');
  Object.keys(MAT).forEach(k=>{
    const o=MAT[k],raw=o.raw||M.MASS_VOLUME_VIEW.volumes.map(v=>[v,Math.round(o.rho*v*10)/10]);
    const pts=raw.map(([v,m])=>`${e85p(X(v))},${e85p(Y(m))}`).join(' ');
    s+=`<polyline data-e85-line="${k}" points="${pts}" fill="none" stroke="${o.color}" stroke-width="${k===F.material?3:1.6}"`
      +` stroke-opacity="${k===F.material?1:.65}"/>`;
    raw.forEach(([v,m],i)=>{
      s+=`<circle data-e85-point="${k}-${i}" cx="${e85p(X(v))}" cy="${e85p(Y(m))}" r="${k===F.material&&F.piece===i?6:3.4}"`
        +` fill="${o.color}" stroke="#475569" stroke-width="1"/>`;
    });
    s+=e85t(gx+gw+8,e85p(Y(o.rho*50))+4,o.name,10.5,'#475569');
  });
  /* 当前这块长方体：体积决定边长，示意不冒充真实尺寸 */
  const side=26+F.v*0.85;
  s+=`<g data-e85-block="1"><rect x="700" y="160" width="${e85p(side)}" height="${e85p(side*0.7)}" rx="4"`
    +` fill="${MAT[F.material].color}" stroke="#475569" stroke-width="1.6"/>`
    +`<line x1="700" y1="160" x2="730" y2="140" stroke="#64748b" stroke-width="1"/>`
    +`<line x1="${e85p(700+side)}" y1="160" x2="${e85p(730+side)}" y2="140" stroke="#64748b" stroke-width="1"/></g>`;
  s+=e85t(700,300,`${F.materialName}${F.pieceName}：V=${F.v} cm³`,12,'#334155','','700');
  s+=e85card(700,330,236,124,'这一步的 m 与 V',[
    `质量 m = ${F.m} g`,`体积 V = ${F.v} cm³`,
    F.ratio==null?'体积为零，不取比值':'m/V = '+F.ratio+' g/cm³',
    '逐块算比值，再描点连线'],'blue');
  s+=e85t(24,508,F.statusText.slice(0,86),11,'#475569');
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('massVolumeRig',{
  name:'探究质量与体积关系装置（规则金属块／天平／刻度尺／m-V 描点图）',solveKind:'massVolume',
  desc:E85_TB.massVolume.slice(0,64),
  icon:'<rect x="-36" y="-12" width="72" height="36" rx="3" fill="#93c5fd" stroke="#475569"/>'
    +'<line x1="-40" y1="30" x2="40" y2="30" stroke="#475569"/>'
    +'<line x1="-36" y1="30" x2="36" y2="-18" stroke="#2563eb" stroke-width="2"/>',
  hitFirst:true,hit:{w:930,h:560,dx:10,dy:20},paint:massVolumeRigPaint
});

/* ---------- 6.3 测量液体和固体的密度 ---------- */
function densityRigPaint(c,view){
  const F=(view&&view.frame)||M.densityMeasureFrame({}),G=F.geom||{};
  const brine=F.sample==='brine';
  const cx=160,cy=180,cw=210,ch=200;
  const gx=760,gy=140,gh=280;
  const level=gy+gh-(F.V||50)/100*gh;
  const eyeY=F.eye==='above'?level-56:F.eye==='below'?level+56:level;
  let s=`<g data-e85-density="1" data-e85-sample="${F.sample}" data-e85-step="${F.step}"`
    +` data-e85-eye="${F.eye}" data-e85-order="${F.order}" data-e85-rho="${F.rho}" data-e85-record-ok="${F.recordOk?1:0}">`;
  s+=e85t(24,32,'测量液体和固体的密度 · 人教版 2024 八上 6.3',16,'#1e293b','','700');
  s+=e85t(24,54,brine?'盐水：m1 → 倒出 V → m2，量筒中盐水质量 m=m1−m2，ρ=m/V'
    :'不吸水的小石块：天平先测 m，量筒排水法 V=V2−V1，ρ=m/V',11,'#64748b');
  s+=e85steps(brine
    ?[{k:'m1',n:'① 称 m1'},{k:'pour',n:'② 倒出读 V'},{k:'m2',n:'③ 称 m2'},{k:'calc',n:'④ 算 ρ'}]
    :[{k:'m',n:'① 称石块 m'},{k:'V1',n:'② 读 V1'},{k:'V2',n:'③ 浸没读 V2'},{k:'calc',n:'④ 算 ρ'}],F.step,68);
  /* 烧杯＋盐水／水 */
  s+=`<rect data-e85-beaker="1" x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="6" fill="#ffffff" fill-opacity=".7" stroke="#64748b" stroke-width="2"/>`;
  s+=`<rect x="${cx+4}" y="${cy+60}" width="${cw-8}" height="${ch-64}" rx="3"`
    +` fill="${brine?'#fde68a':'#7dd3fc'}" fill-opacity=".8"/>`;
  s+=e85t(cx+cw/2,cy+34,brine?'烧杯和盐水（m1、m2）':'量筒外的水',11,'#334155','middle','700');
  if(!brine)
    s+=`<circle data-e85-stone="1" cx="${cx+cw/2}" cy="${cy+140}" r="20" fill="#94a3b8" stroke="#475569" stroke-width="1.6"/>`;
  /* 天平示意（读数牌） */
  s+=`<rect data-e85-scale="1" x="440" y="200" width="240" height="96" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/>`;
  s+=e85t(560,230,'托盘天平读数',12,'#334155','middle','700');
  s+=e85t(560,258,brine?`m1−m2 = ${F.m} g`:`石块 m = ${F.m} g`,13,'#b45309','middle');
  s+=e85t(560,280,`ρ = m/V = ${F.rho} g/cm³`,11,'#475569','middle');
  /* 量筒＋液面＋刻度＋视线 */
  s+=`<rect data-e85-cylinder="1" x="${gx}" y="${gy}" width="86" height="${gh}" rx="4" fill="#ffffff" fill-opacity=".7" stroke="#475569" stroke-width="2"/>`;
  for(let i=0;i<=10;i++){
    const ty=gy+i*gh/10;
    s+=`<line x1="${gx+60}" y1="${e85p(ty)}" x2="${gx+84}" y2="${e85p(ty)}" stroke="#64748b" stroke-width="1"/>`;
  }
  s+=`<rect data-e85-level="1" x="${gx+3}" y="${e85p(level)}" width="80" height="${e85p(gy+gh-level)}"`
    +` fill="${brine?'#fde68a':'#7dd3fc'}" fill-opacity=".85"/>`;
  s+=`<line x1="${gx+3}" y1="${e85p(level)}" x2="${gx+83}" y2="${e85p(level)}" stroke="#0284c7" stroke-width="2"/>`;
  s+=e85t(gx+43,gy+gh+22,brine?`盐水 V = ${F.V} cm³`:`V2−V1 = ${F.V} cm³`,11,'#334155','middle');
  s+=`<line data-e85-sight="1" x1="${gx+86}" y1="${e85p(level)}" x2="920" y2="${e85p(eyeY)}"`
    +` stroke="${F.eye==='level'?'#16a34a':'#dc2626'}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
  s+=`<g data-e85-eye="1"><ellipse cx="928" cy="${e85p(eyeY)}" rx="14" ry="8" fill="#fff" stroke="#475569" stroke-width="1.6"/>`
    +`<circle cx="928" cy="${e85p(eyeY)}" r="4" fill="#1e293b"/></g>`;
  s+=e85t(928,eyeY+26,F.eye==='level'?'平视':F.eye==='above'?'俯视':'仰视',11,'#475569','middle');
  /* 现象卡 */
  s+=e85card(440,330,236,124,'这一步看到什么',[
    brine?`m = ${F.m} g，V = ${F.V} cm³`:`m = ${F.m} g，V = ${F.V} cm³`,
    `ρ = ${F.rho} g/cm³`,`按教材顺序得 ${F.base} g/cm³`,
    F.recordOk?'顺序与视线都对':F.errorKind.slice(0,20)],F.recordOk?'blue':'warn');
  s+=e85t(24,508,F.statusText.slice(0,86),11,'#475569');
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('densityRig',{
  name:'测量液体和固体密度装置（盐水差值法／小石块排水法／量筒／天平）',solveKind:'densityMeasure',
  desc:E85_TB.density.slice(0,64),
  icon:'<rect x="-30" y="-40" width="46" height="80" rx="3" fill="#fde68a" stroke="#475569"/>'
    +'<rect x="14" y="-44" width="22" height="88" rx="2" fill="#fff" stroke="#475569"/>'
    +'<rect x="16" y="0" width="18" height="42" fill="#7dd3fc"/>',
  hitFirst:true,hit:{w:930,h:560,dx:10,dy:20},paint:densityRigPaint
});
