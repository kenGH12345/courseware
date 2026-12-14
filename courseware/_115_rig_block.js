/* ③ 奥斯特实验：按用户提供的《电与磁奥斯特实验.html》把「表现」搬过来（第一百一十五节）。
 * 〔外部作品源码·中〕`drawField()` 的导线横截面＋三圈绿色磁感线＋切向箭头＋上下位置探针，
 *   `drawCompass()` 的俯视罗盘＋24 刻度＋N/S/E/W＋B地／B导线箭头＋红蓝磁针＋偏角 α＋
 *   电池／开关／保护电阻回路与电流流向箭头，以及纸白底、深蓝墨字、青绿磁场、铜色电流的配色。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线仍用虚线且每条有方向箭头，
 *   画面明写「磁感线（虚线，假想）」，不照搬参考页的实线/动画圆环。
 * 〔教材规范性·人教版 20.2，强〕直导线与小磁针平行、南北放置，教材演示装置与「触接」
 *   短时通电的注意事项一句不丢；两幅图方向始终一致（同一份 F.em115）。
 * 〔拓展，不要求初中掌握〕参考页 μT/A/cm 数值读数与公式不进画面；电流、距离改作定性档。
 * 〔本项目工程判断·弱〕像素按 960×600 SVG 重排，几何由 EM115_OERSTED.layout 给，元件层只读不算。
 * 旧判据锚点（data-em97-scene/power/direction、data-em110-*、data-em109-hit、data-em110-field-line）
 * 全数保留，拖金色磁针与两个复选仍由第一百零九／一百一十节交互块接管。 */
function em115Arrow(x1,y1,x2,y2,col,w,head){
  const a=Math.atan2(y2-y1,x2-x1),h=head||7;
  return `<g data-em115-arrow="1"><line x1="${em97P(x1)}" y1="${em97P(y1)}" x2="${em97P(x2)}" y2="${em97P(y2)}"`
    +` stroke="${col}" stroke-width="${w||2}" stroke-linecap="round"/>`
    +`<polygon points="${em97P(x2)},${em97P(y2)} `
    +`${em97P(x2-h*Math.cos(a-Math.PI/6))},${em97P(y2-h*Math.sin(a-Math.PI/6))} `
    +`${em97P(x2-h*Math.cos(a+Math.PI/6))},${em97P(y2-h*Math.sin(a+Math.PI/6))}" fill="${col}"/></g>`;
}
function em115Box(x,y,w,h,r,fill,stroke,lw){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"`
    +(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em97OerstedRigPaint(c,view){
  const F=em97Frame('oersted',c,view),R=F.rig,V=F.geom,A=F.em109||{probe:null},O=F.em115||{};
  const P=O.palette||{paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9'};
  const G=O.layout||{left:{x:24,y:112,w:292,h:356,cx:170,cy:288,wireR:18},
    right:{x:326,y:112,w:294,h:356,cx:472,cy:258,R:88,top:136,battery:410,switchY:372,ret:602,resistorY:276}};
  const L=G.left,Q=G.right,dev=A.device||'wire',Pr=A.probe||{x:-1,y:-0.8,angle:null};
  const px=em97P(V.magnetX+Pr.x*72),py=em97P(V.magnetY-Pr.y*72);
  const closed=!!O.closed,ew=Number(O.eastWest||0),deg=Number(O.deflectionDeg||0);
  const comp=O.compass||{angle:90,fieldLen:18},rings=O.rings||[],rad=Number(O.ringRadius||72);
  /* SVG 的 y 向下：磁针在导线上方＝cy−rad，在下方＝cy+rad。 */
  const side=O.needleSide==='above'?-1:1,py2=L.cy+side*rad;
  return em97Shell('oersted',F,f=>{
    let s=`<g data-em97-scene="oersted" data-em97-power="${R.power}"`
      +` data-em97-direction="${R.direction}" data-em110-device="${dev}"`;
    s+=` data-em110-geomag="${A.geomag||'off'}" data-em110-show-field="${A.showField||'off'}"`
      +` data-em110-probe-x="${em97P(Pr.x)}" data-em110-probe-y="${em97P(Pr.y)}"`
      +` data-em115-oersted="1" data-em115-closed="${closed?1:0}"`
      +` data-em115-side="${O.needleSide||'below'}" data-em115-eastwest="${ew}"`
      +` data-em115-deflection="${em97P(O.deflection||0)}" data-em115-chain="${O.chainOn||0}"`;
    /* 纸白双画板：左横截面、右俯视，中间虚线分隔，与参考页 canvas 的两幅图一一对应。 */
    s+=em115Box(L.x,L.y,L.w,L.h,12,P.surface,P.line,1.4);
    s+=em115Box(Q.x,Q.y,Q.w,Q.h,12,P.surface,P.line,1.4);
    s+=`<line x1="321" y1="122" x2="321" y2="458" stroke="${P.line}" stroke-width="1" stroke-dasharray="4 6"/>`;
    s+=em97T(L.cx,130,'① 横截面 · 沿导线向北看',13,P.ink,'middle','800');
    s+=em97T(L.cx,146,'看磁场怎样环绕导线',10,P.muted,'middle');
    s+=em97T(Q.cx,130,'② 俯视 · 导线与磁针重合',13,P.ink,'middle','800');
    s+=em97T(Q.cx,146,'看磁针 N 极偏向哪边',10,P.muted,'middle');
    s+=em97T(L.cx,174,dev==='wire'?'01 奥斯特实验':'02 通电螺线管',11,
      dev==='wire'?P.teal:P.copper,'middle','800');
    /* ① 横截面：三圈青绿虚线磁感线，每圈四个切向箭头；断电时只留导线截面。 */
    s+=`<g data-em115-field="1" data-em115-rings="${rings.length}" data-em115-inwards="${O.inwards?1:0}">`;
    if(O.showField==='on'&&closed)rings.forEach((g,i)=>{
      s+=`<circle cx="${L.cx}" cy="${L.cy}" r="${g.r}" fill="none" stroke="${P.teal}"`
        +` stroke-width="${em97P(2.4-i*0.4)}" stroke-dasharray="7 5" opacity="${em97P(0.92-i*0.18)}"`
        +` data-em115-ring="1"/>`;
      g.arrows.forEach(a=>{
        s+=em115Arrow(em97P(a.x-a.tx*8),em97P(a.y-a.ty*8),
          em97P(a.x+a.tx*8),em97P(a.y+a.ty*8),P.teal,1.7,6);
      });
    });
    s+=`</g>`;
    s+=`<g data-em115-wire="1">`
      +`<circle cx="${L.cx}" cy="${L.cy}" r="${L.wireR}" fill="${closed?P.copperSoft:'#eef0ec'}"`
      +` stroke="${closed?P.copper:'#9ba7a3'}" stroke-width="3"/>`;
    if(closed&&O.inwards){
      s+=`<line x1="${L.cx-8}" y1="${L.cy-8}" x2="${L.cx+8}" y2="${L.cy+8}" stroke="${P.copper}" stroke-width="3"/>`
        +`<line x1="${L.cx-8}" y1="${L.cy+8}" x2="${L.cx+8}" y2="${L.cy-8}" stroke="${P.copper}" stroke-width="3"/>`;
    }else if(closed)s+=`<circle cx="${L.cx}" cy="${L.cy}" r="5" fill="${P.copper}"/>`;
    else s+=em97T(L.cx,L.cy,'0',16,'#87958f','middle','700');
    s+=`</g>`;
    /* 绿色小圈＝磁针所在位置；红/蓝箭头为该处装置场方向，与右侧俯视同一份偏转符号。 */
    s+=`<g data-em115-probe="1" data-em115-probe-side="${O.needleSide||'below'}">`
      +`<circle cx="${L.cx}" cy="${em97P(py2)}" r="10" fill="${P.mint}" stroke="${P.teal}" stroke-width="2"/>`
      +em97T(L.cx,em97P(py2),'N',9,P.teal,'center','800')+`</g>`;
    if(closed&&ew){
      const len=em97P(em97Clamp(22+deg*0.6,25,68)),col=ew<0?P.blue:P.red;
      s+=em115Arrow(L.cx-ew*len/2,em97P(py2),L.cx+ew*len/2,em97P(py2),col,3,9);
    }
    s+=em97T(L.cx,404,`${O.needleLabel||'磁针在导线下方'} · 示意位置`,10.5,P.muted,'middle','600');
    s+=em97T(L.cx,428,O.currentLabel||'无电流',11.5,closed?P.copper:P.muted,'middle','700');
    s+=em97T(L.cx,450,'绿色圆环：磁感线（虚线，假想）',10,P.teal,'middle','600');
    /* ② 俯视：南北向直导线与磁针重合的闭合回路，教材器材一件不少。 */
    const col=closed?P.copper:'#9ca9a4',span=Q.battery-Q.top-80;
    s+=`<g data-em115-circuit="1" data-em115-current="${R.direction}">`
      +`<path d="M${Q.cx} ${Q.top} V${Q.switchY-18} M${Q.cx} ${Q.switchY+18} V${Q.battery-13}`
      +` M${Q.cx} ${Q.battery+13} V${Q.battery+28} H${Q.ret} V${Q.top} H${Q.cx}"`
      +` fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/>`
      +em97T(Q.x+12,Q.top+30,'南北向直导线',10,closed?P.copper:P.muted,'','700')
      /* 第一百二十三节：教材用「触接」短时通电，这只画在回路里的开关就是操作入口；
       * 公共开关元件命中锚点包一层，点击由 _123_ops_block.js 统一接管，不新增器材。 */
      +`<g data-em97-switch-hit="1" data-em123-switch="1" style="cursor:pointer">`
      +`<rect x="${Q.cx-14}" y="${Q.switchY-32}" width="132" height="50"`
      +` fill="transparent" data-em97-switch-pad="1"/>`
      +`<line x1="${Q.cx}" y1="${Q.switchY-18}" x2="${Q.cx+(closed?0:25)}"`
      +` y2="${Q.switchY+(closed?18:2)}" stroke="${closed?P.copper:P.muted}" stroke-width="3"/>`
      +em97T(Q.cx+40,Q.switchY-16,closed?'开关闭合':'开关断开',10,closed?P.teal:P.red,'','700')
      +`</g>`
      +`<line x1="${Q.cx-27}" y1="${Q.battery-8}" x2="${Q.cx+27}" y2="${Q.battery-8}" stroke="${P.ink}" stroke-width="3"/>`
      +`<line x1="${Q.cx-15}" y1="${Q.battery+8}" x2="${Q.cx+15}" y2="${Q.battery+8}" stroke="${P.ink}" stroke-width="5"/>`
      +em97T(Q.cx+40,Q.battery-28,'＋',16,P.red,'center','800')
      +em97T(Q.cx+40,Q.battery+24,'−',16,P.blue,'center','800')
      +em97T(Q.cx-40,Q.battery,'电源',10,P.muted,'end','600')
      +em115Box(Q.ret-11,Q.resistorY-26,22,52,3,P.surface,P.ink,1.5)
      +em97T(Q.ret-4,Q.resistorY-38,'保护电阻',9,P.muted,'middle','600')
      +`</g>`;
    if(closed){
      s+=`<g data-em115-flow="1" data-em115-flow-dir="${R.direction}">`;
      [0.18,0.5,0.82].forEach((k,i)=>{
        const y=em97P(O.inwards?Q.battery-40-k*span:Q.top+40+k*span);
        if(y>Q.top+20&&y<Q.battery-30)s+=`<circle cx="${Q.cx}" cy="${y}" r="3.5" fill="${P.copper}" data-em115-current-dot="1"/>`;
      });
      const up=!O.inwards;
      s+=em115Arrow(Q.cx,up?Q.top+70:Q.top+42,Q.cx,up?Q.top+42:Q.top+70,P.copper,2.5,8);
      s+=em115Arrow(Q.cx,up?Q.battery-83:Q.battery-55,Q.cx,up?Q.battery-55:Q.battery-83,P.copper,2.5,8);
      s+=em115Arrow(Q.ret,Q.resistorY+92,Q.ret,Q.resistorY+62,P.copper,2.2,7);
      s+=`</g>`;
    }
    /* 罗盘：24 刻度、N/E/W/S、B地 与 B导线 箭头、红蓝磁针与偏角 α。 */
    s+=`<g data-em115-compass="1" data-em115-compass-angle="${em97P(comp.angle)}">`
      +`<circle cx="${Q.cx}" cy="${Q.cy}" r="${Q.R}" fill="${P.surface}" fill-opacity="0.96"`
      +` stroke="${P.navy}" stroke-width="2"/>`;
    for(let k=0;k<24;k++){
      const a=k*Math.PI/12,inner=Q.R-(k%6===0?13:7);
      s+=`<line x1="${em97P(Q.cx+Math.sin(a)*inner)}" y1="${em97P(Q.cy-Math.cos(a)*inner)}"`
        +` x2="${em97P(Q.cx+Math.sin(a)*(Q.R-3))}" y2="${em97P(Q.cy-Math.cos(a)*(Q.R-3))}"`
        +` stroke="${P.muted}" stroke-width="${k%6===0?1.5:1}"/>`;
    }
    s+=`<line x1="${Q.cx}" y1="${Q.cy-Q.R}" x2="${Q.cx}" y2="${Q.cy+Q.R}"`
      +` stroke="${col}" stroke-width="2.6" opacity="${closed?0.48:0.32}"/>`;
    s+=em97T(Q.cx-18,162,'北 N',12,P.ink,'middle','800');
    s+=em97T(Q.cx+Q.R+16,Q.cy,'东 E',12,P.ink,'middle','800');
    s+=em97T(Q.cx-Q.R-28,Q.cy,'西 W',12,P.ink,'middle','800');
    s+=em97T(Q.cx-18,Q.cy+Q.R+25,'南 S',12,P.ink,'middle','800');
    s+=em115Arrow(Q.cx,Q.cy,Q.cx,comp.northY||(Q.cy-Q.R*0.58),'#8c9b98',1.6,7)
      +em97T(Q.cx+10,Q.cy-Q.R*0.72,'B地',10,'#7b8d88','','600');
    if(closed&&ew){
      const len=comp.fieldLen||18,bc=ew<0?P.blue:P.red;
      s+=em115Arrow(Q.cx,Q.cy,Q.cx+ew*len,Q.cy,bc,2.4,8)
        +em97T(Q.cx+ew*(len+6),Q.cy-24,'B导线',10,bc,ew<0?'end':'start','700');
    }
    const a=(Number(O.deflection||0))*Math.PI/180,r=Q.R*0.72;
    const nx=Q.cx+Math.sin(a)*r,ny=Q.cy-Math.cos(a)*r;
    const sx=Q.cx-Math.sin(a)*r,sy=Q.cy+Math.cos(a)*r;
    s+=`<g data-em97-needle="1" data-em97-needle-angle="${em97P(comp.angle)}" data-em115-needle="1">`
      +`<line x1="${em97P(Q.cx)}" y1="${em97P(Q.cy)}" x2="${em97P(sx)}" y2="${em97P(sy)}" stroke="${P.blue}" stroke-width="7" stroke-linecap="round"/>`
      +`<line x1="${em97P(Q.cx)}" y1="${em97P(Q.cy)}" x2="${em97P(nx)}" y2="${em97P(ny)}" stroke="${P.red}" stroke-width="7" stroke-linecap="round"/>`
      +`<circle cx="${em97P(nx)}" cy="${em97P(ny)}" r="6" fill="${P.red}"/>`
      +`<circle cx="${Q.cx}" cy="${Q.cy}" r="7" fill="${P.navy}"/></g>`;
    if(Math.abs(a)>0.015){
      const ar=Q.R*0.38,ex=Q.cx+Math.sin(a)*ar,ey=Q.cy-Math.cos(a)*ar;
      s+=`<path d="M${Q.cx} ${Q.cy-ar} A${ar} ${ar} 0 0 ${a>0?1:0} ${em97P(ex)} ${em97P(ey)}"`
        +` fill="none" stroke="${P.copper}" stroke-width="1.5" data-em115-alpha="1"/>`
        +em97T(Q.cx+Math.sin(a/2)*Q.R*0.48,Q.cy-Math.cos(a/2)*Q.R*0.48,'α',12,P.copper,'center','800');
    }
    s+=`</g>`;
    s+=em97T(Q.cx,462,`${O.needleLabel||'磁针在导线下方'} · 红色针尖为磁针 N 极`,10,P.muted,'middle','600');
    /* 第一百一十节两个复选与可拖金色磁针：锚点、命中圈、角度全部沿用同一份内核帧。 */
    s+=em97DeviceFieldParts(F,V.magnetX,V.magnetY,72);
    s+=em97ProbeParts(px,py,Pr.angle,`探测 (${em97P(Pr.x)}, ${em97P(Pr.y)})`
      +(Pr.angle===null?'':' · N 极 '+Pr.angle+'°'));
    /* 第一百一十七节：右手定则从右栏搬到「观察与记录」卡正下方那块空白。 */
    s+=em117RuleCard(P,O);
    return s+`</g>`;
  },'观察与记录',['电路：'+(R.on?'通电':'断电'),
    '装置场景：'+(dev==='wire'?'直导线（奥斯特实验）':'通电螺线管'),
    '电流方向：'+(R.on?(R.direction==='north'?'向北':'向南'):'无'),
    '磁针：'+R.deflect,'示意偏角：'+F.needleAngle+'°','断电／通电／反接各一组',
    '用「触接」短时通电，以免烧坏电源',
    '装置磁场：青蓝虚线（示意）',
    /* 第一百一十七节：三个定性档改成有范围的进度条，观察卡也显示同一份净化值。 */
    '电流大小：'+(O.currentTag||'中等')+'（'+em97P(O.current||1)+'）',
    '与导线距离：'+(O.distanceTag||'中等')+'（'+em97P(O.distance||1)+'）',
    '磁针位置：'+(O.needleSide==='above'?'导线上方':'导线下方')]);
}
function em97Clamp(v,a,b){return Math.max(a,Math.min(b,Number(v)||0))}
/* 第一百一十七节：ken哥「这放观察与记录下面」——右手定则从右栏深色观察栏搬进画面，
 * 放在 em97Shell 的「观察与记录」卡（x=636..926,y=120..382）正下方的空白
 * （y=390..556），不碰 y=496/514/532 的状态栏与 y=568/586 的示意量免责。
 * 〔外部作品源码·中〕参考页右手定则图的拇指＝电流、四指＝磁场环绕方向；
 * 〔教材规范性·人教版 2024 九全 20.2，强〕右手定则只作定性判断，不给高中定量公式。 */
function em117RuleCard(P,O){
  const T=(x,y,t,sz,col,anchor,w)=>em97T(x,y,t,sz||10,col||P.muted,anchor||'',w||'');
  let s=`<g data-em117-rule="1" data-em117-rule-dir="${O&&O.direction||'north'}">`;
  s+=em115Box(636,390,290,166,12,P.surface,P.line,1.4);
  s+=T(650,412,'右手定则：四指绕向就是磁场方向',12,P.ink,'','800');
  /* 左侧定性示意图：蓝色拇指箭头、青绿虚线环绕圈、橙色导线截面。 */
  s+=`<g data-em117-rule-figure="1">`
    +`<ellipse cx="706" cy="478" rx="48" ry="22" fill="none" stroke="${P.teal}"`
    +` stroke-width="2.4" stroke-dasharray="6 4" data-em117-rule-ring="1"/>`
    +`<circle cx="706" cy="478" r="13" fill="${P.copperSoft}" stroke="${P.copper}" stroke-width="2.6"/>`
    +em115Arrow(706,536,706,428,P.navy,3,9)
    +em115Arrow(752,464,752,492,P.teal,2,6)
    +T(650,546,'拇指：电流（蓝）',9,P.navy,'','600')
    +`</g>`;
  s+=T(782,546,'四指：磁场环绕（青绿）',9,P.teal,'','600');
  /* 右侧三条说明直接读内核 EM115_OERSTED.rule（参考页右手定则三条），只作定性判断。 */
  const RULES=(O&&O.rule)||[];
  RULES.forEach((t,i)=>{
    const j=t.indexOf('，'),a=j>0?t.slice(0,j+1):t,b=j>0?'　 '+t.slice(j+1):'';
    s+=T(772,440+i*30,a,9.5,P.ink,'','700');
    if(b)s+=T(772,455+i*30,b,9,P.muted);
  });
  return s+`</g>`;
}
