/* ⑩ 探究什么情况下磁可以生电：按《研究手摇发电机》同源表现层重画（第一百二十一节）。
 * 教材装置一字不换：蹄形磁体上下两臂（上 N 下 S）、导线 ab 横放在磁极缝里、灵敏电流计、
 * 开关与导线组成的闭合回路；没有电源。同源搬过来的是「纸白实验台＋淡粉/淡蓝磁极板＋
 * 铜色导体＋可拖手柄＋电流方向随时间曲线＋因果链」这一套表现与交互，不是把 rotor 换进来。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想曲线，用虚线画、每条一箭头、
 * 画面明写「磁感线（虚线，假想）」；五条竖直虚线沿用 111 节的 em97GapFieldLines 与
 * data-em111-* 锚点，旧判据与「画面标注」四档行为零退化。 */
function em121MagnetParts(O,fd,lb){
  const P=O.palette,G=O.layout,pole=O.pole,
    up=pole==='Nup'?['N',P.red,P.nFill]:['S',P.blue,P.sFill],
    dn=pole==='Nup'?['S',P.blue,P.sFill]:['N',P.red,P.nFill],
    plate=(r,t)=>`<g data-em121-pole-plate="${t[0]}">`
      +`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="8" fill="${t[2]}" stroke="${t[1]}" stroke-width="1.4"/>`
      +em97T(r.x+r.w/2,r.y+r.h/2+8,t[0],24,t[1],'middle','800')
      /* 放大复核：小字原本放在板外侧 x=488，会压到灵敏电流计标签（x=483..538）。 */
      +em97T(r.x+r.w-26,r.y+r.h/2+5,'磁极',10,P.muted,'middle')+`</g>`;
  let s=`<g data-em97-horseshoe="1" data-em97-pole="${pole}" data-em121-magnet="1">`;
  /* 蹄形磁体的 U 形铁轭只描边不填色，两块磁极板才是教材说的 N/S 极面。 */
  s+=`<path d="M ${G.frame.x} ${G.frame.y} H ${G.frame.x+G.frame.w}`
    +` V ${G.frame.y+G.frame.h} H ${G.frame.x}" fill="none" stroke="${P.shaft}"`
    +` stroke-width="16" stroke-linejoin="round" opacity="0.5"/>`;
  s+=plate(G.magnets.top,up)+plate(G.magnets.bottom,dn);
  if(lb)s+=em97T(G.cx,G.frame.y+G.frame.h+22,
    `磁感线（虚线，假想）：竖直方向 ${pole==='Nup'?'N → S':'S → N'}`,10,P.muted,'middle');
  return s+`</g>`;
}
function em121AbParts(O,x,lb){
  const P=O.palette,G=O.layout,h=G.ab.half;
  let s=`<g data-em97-ab="1" data-em97-ab-x="${em97P(O.abX)}">`;
  /* 铜色立体导体 ab：暗铜底＋亮铜高光＋两端圆帽，A/B 大字跟着导线走。 */
  s+=`<line x1="${em97P(x-h)}" y1="${G.cy}" x2="${em97P(x+h)}" y2="${G.cy}"`
    +` stroke="${P.copper}" stroke-width="9" stroke-linecap="round"/>`
    +`<line x1="${em97P(x-h+6)}" y1="${em97P(G.cy-2)}" x2="${em97P(x+h-6)}" y2="${em97P(G.cy-2)}"`
    +` stroke="${P.copperLight}" stroke-width="2.4" stroke-linecap="round" data-em121-ab-highlight="1"/>`;
  if(lb)s+=em97T(x-h-14,G.cy-9,'A',12,P.ink,'middle','800')
    +em97T(x+h+14,G.cy-9,'B',12,P.ink,'middle','800');
  /* 可拖命中圈：与 113 节摇柄同一套捕获阶段拖法，但用 121 自己的锚点，不串课。 */
  s+=`<circle cx="${em97P(x)}" cy="${G.cy}" r="${G.ab.hitR}" fill="transparent"`
    +` data-em121-hit="1" style="cursor:grab"/></g>`;
  return s;
}
function em121TraceParts(O){
  const P=O.palette,T=O.layout.trace,zero=O.traceZero,tx=O.traceX,tw=O.traceW;
  let s=`<g data-em121-trace="1" data-em121-trace-n="${O.traceN}">`
    +`<rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="8" fill="${P.paper}" stroke="#cbd5e1"/>`
    +em97T(T.x+12,T.y+20,'电流方向随时间变化（示意，不是实测数据）',10,P.ink,'','700')
    +`<line x1="${tx}" y1="${zero}" x2="${tx+tw}" y2="${zero}" stroke="#94a3b8" stroke-width="1.2"/>`
    +em97T(T.x+6,T.y+50,'正',9,P.red)+em97T(T.x+6,T.y+96,'反',9,P.blue);
  if(O.tracePoints)s+=`<polyline points="${O.tracePoints}" fill="none" stroke="${P.teal}"`
    +` stroke-width="2" data-em121-trace-line="1"/>`;
  return s+`</g>`;
}
function em121ChainParts(O){
  const P=O.palette,G=O.layout.chain,C=O.chain,on=[C.closed,C.cut,C.current,C.deflect];
  let s=`<g data-em121-chain="1" data-em121-chain-on="${on.filter(Boolean).length}">`;
  O.chainNames.forEach((t,i)=>{
    const x=G.x+i*G.step;
    s+=`<rect x="${x}" y="${G.y}" width="${G.w}" height="${G.h}" rx="5"`
      +` fill="${on[i]?'#cfe7da':'#f1f5f9'}" stroke="${on[i]?P.teal:'#cbd5e1'}"/>`
      +em97T(x+G.w/2,G.y+15,t,9,on[i]?P.ink:P.muted,'middle','700');
    if(i<on.length-1)s+=em97T(x+G.w+3,G.y+15,'→',10,P.muted,'middle');});
  return s+`</g>`;
}
function em97InductionRigPaint(c,view){
  const F=em97Frame('inductionCondition',c,view),R=F.rig,V=F.geom,O=F.em121,A=F.em111||{};
  const sc=A.scene||'cut',fd=O.fieldShown,fs=O.forceShown,lb=O.labelsShown;
  const P=O.palette,G=O.layout,x=G.cx+O.abX;
  return em97Shell('inductionCondition',F,f=>{
    let s=`<g data-em97-scene="inductionCondition" data-em97-current="${R.hasCurrent?1:0}"`
      +` data-em97-cut="${R.cut?1:0}" data-em97-deflect="${R.deflect}"`
      +` data-em111-scene="${sc}" data-em111-marks="${A.marks||'all'}"`
      +` data-em111-field-shown="${fd?1:0}" data-em121-rig="1"`
      +` data-em121-drag="${em97P(O.drag)}" data-em121-manual="${O.manual?1:0}">`;
    /* 纸白实验台：装置区与右侧观察卡／曲线／因果链分开，配色与手摇发电机同源。 */
    s+=`<rect x="${G.paper.x}" y="${G.paper.y}" width="${G.paper.w}" height="${G.paper.h}"`
      +` rx="12" fill="${P.paper}" stroke="${P.line}" data-em121-paper="1"/>`;
    s+=em97T(G.title.x,G.title.y,'导线 ab 在蹄形磁体的磁场里动一动',15,P.ink,'middle','700');
    s+=em97T(G.title.x,G.title.y+20,'教材记录表：开关 / 磁场方向 / 导体运动方向 / 指针偏转',10.5,P.muted,'middle');
    /* 磁体运动时磁极板、铁轭与磁感线一起平移（同一个 transform），不能留在原地。 */
    s+=`<g transform="translate(${em97P(O.magnetX)} 0)">`
      +em121MagnetParts(O,fd,lb)
      +(fd?em97GapFieldLines(G.cx,G.cy,G.gap,R.pole):'')+`</g>`;
    if(sc==='magnet'&&fs){
      /* 教材定性结论：导体不动、磁体运动，只要有相对运动并切割磁感线同样生电。
       * 〔厂商作品页面·中〕参考站把这一情形列为「谁运动／磁体运动」；这里不搬磁通量定量。 */
      const v=O.magnetX>=0?1:-1;
      s+=em97Arrow(150,190,150+v*96,190,'#7c3aed','磁体运动 v')
        +em97T(G.cx,436,'导体与磁体相对运动，同样切割磁感线（教材 20.6 定性结论）',10.5,'#6d28d9','middle');
    }
    s+=em121AbParts(O,x,lb);
    if(R.cut&&fs)s+=em97Arrow(x-40,330,x+40,330,'#059669','切割磁感线');
    s+=em97Meter(G.meter.x,G.meter.y,O.meterAngle,lb?'灵敏电流计':'');
    s+=`<line x1="${em97P(x+G.ab.half)}" y1="${G.cy}" x2="${G.meter.x}" y2="${G.cy}" stroke="#475569" stroke-width="2"/>`
      +`<line x1="${G.meter.x}" y1="${G.cy}" x2="${G.meter.x}" y2="${em97P(G.cy+2)}" stroke="#475569" stroke-width="2"/>`;
    /* 教材 20.6 的回路只有灵敏电流计＋开关＋导线，没有电源。 */
    s+=em97SwitchParts(G.sw.x,G.sw.y,G.sw.w,G.sw.h,R.closed,lb?'开关':'');
    if(lb)s+=em97T(24,458,`${R.closed?'闭合':'断开'}电路、${({still:'静止',updown:'上下顺着磁感线',
      leftright:'左右切割',left:'向左切割',right:'向右切割',diagonal:'斜着切割',magnet:'磁体运动'})[R.motion]}：指针${R.deflectName}`,11.5,'#0e749e');
    /* 与手摇发电机同源的两块右侧表现：电流方向随时间曲线＋四格因果链。 */
    s+=em121TraceParts(O)+em121ChainParts(O);
    s+=em97T(G.cx,482,'抓住铜色导线 ab 左右拖一拖（也可用下面的滑杆）',11,P.teal,'middle','700');
    return s+`</g>`;
  },'观察与记录',['场景：'+(sc==='magnet'?'02 导线不动、磁体运动':'01 导体切割磁感线'),
    '电路：'+(R.closed?'闭合':'断开'),
    '磁场：'+(R.pole==='Nup'?'N 极在上':'S 极在上'),
    '导体运动：'+({still:'静止',updown:'顺着磁感线',leftright:'左右切割',left:'向左切割',right:'向右切割',diagonal:'斜着切割',magnet:'磁体动'})[R.motion],
    '指针：'+R.deflectName,'有感应电流：'+(R.hasCurrent?'有':'无'),
    '教材记录表：四列一起看']);
}
