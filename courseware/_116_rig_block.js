/* ⑧ 通电线圈在磁场中扭转：按用户提供的《通电线圈在磁场中的扭动实验.html》把表现搬过来
 * （第一百一十六节）。〔外部作品源码·中〕`drawStage()` 的 3D 斜投影立体 N/S 磁极箱、
 *   透视铜色线圈与绕线纹、固定转轴与支点、沿四边电流箭头、两条黄色安培力箭头、力矩弯箭头，
 *   `drawTopView()` 的顶视受力小窗，以及纸白底／深蓝墨字／青绿磁场／铜色导线的配色层级。
 * 〔教材规范性·人教版 2024 九全 20.4 图 20.4-2/20.4-5，强〕甲乙丙三个起始位置、平衡位置、
 *   靠惯性越过平衡位置后受力阻碍继续转、能转过一个角度但不能持续转动，一句不丢。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线仍画虚线、每条一个方向箭头，
 *   明写「磁感线（虚线，假想）」，不照搬参考页的实线磁场。
 * 〔拓展，不要求初中掌握〕参考页 N·m／rad·s⁻¹／A／T 读数与力矩公式不进画面，只作定性状态卡。
 * 〔本项目工程判断·弱〕全部几何由 F.em116 的同一份帧给，元件层只读不算。
 * 旧判据锚点（data-em97-scene/coil/coil-angle/start、data-em109-force 与两个 F 文字、
 * 5 条 data-em111-field-line 虚线与方向箭头）全部保留。 */
function em116Arrow(x1,y1,x2,y2,col,w,head){
  const a=Math.atan2(y2-y1,x2-x1),h=head||7;
  return `<g data-em116-arrow="1"><line x1="${em97P(x1)}" y1="${em97P(y1)}" x2="${em97P(x2)}" y2="${em97P(y2)}"`
    +` stroke="${col}" stroke-width="${w||2}" stroke-linecap="round"/>`
    +`<polygon points="${em97P(x2)},${em97P(y2)} `
    +`${em97P(x2-h*Math.cos(a-Math.PI/6))},${em97P(y2-h*Math.sin(a-Math.PI/6))} `
    +`${em97P(x2-h*Math.cos(a+Math.PI/6))},${em97P(y2-h*Math.sin(a+Math.PI/6))}" fill="${col}"/></g>`;
}
function em116Rect(x,y,w,h,r,fill,stroke,lw){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"`
    +(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em116Poly(pts,fill,stroke,lw){
  return `<polygon points="${pts.map(p=>em97P(p.x)+','+em97P(p.y)).join(' ')}" fill="${fill}"`
    +(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em116Box3D(v,P,label,col){
  if(!v||v.length<9)return '';
  return `<g data-em116-pole-box="1" data-em116-pole="${label}">`
    +em116Poly([v[0],v[1],v[5],v[4]],col.side,col.line,1)
    +em116Poly([v[3],v[2],v[6],v[7]],col.top,col.line,1)
    +em116Poly([v[4],v[5],v[6],v[7]],col.front,col.line,1.4)
    /* 审核修正：N/S 大字放磁极箱上部，别和线圈左竖边标签、受力 F 标签挤在箱体中层；
     * 播放相位 0°→90° 时线圈会扫过箱体中部（第一百一十六节专项 3.8 实证）。 */
    +em97T(v[8].x,v[8].y-36,label,22,'#fffefa','middle','800')+`</g>`;
}
function em97CoilTwistRigPaint(c,view){
  const F=em97Frame('coilTwist',c,view),R=F.rig,V=F.geom,O=F.em116||{};
  const G=O.geom||{stage:{x:24,y:112,w:446,h:344,cx:247,cy:282},
    top:{x:480,y:112,w:140,h:140,cx:550,cy:182,R:34},note:{x:480,y:262,w:140,h:194}};
  const P=O.palette||{},S=G.stage,T=G.top,N=G.note;
  const K=O.coil||{A:{x:180,y:210},B:{x:314,y:210},C:{x:314,y:354},D:{x:180,y:354},
    rightMid:{x:314,y:282},leftMid:{x:180,y:282},edgeDepth:[0,0,0,0],
    axleTop:{x:247,y:174},axleBottom:{x:247,y:390},turnAt:{x:247,y:159},supports:[]};
  const fs=Number(O.forceSide||0),shown=!!O.fieldShown,force=!!O.forceShown,
    current=!!O.currentShown,labels=!!O.labelsShown,on=O.power!=='off';
  const obs=O.observation||{title:'',lines:[]};
  const lines=O.fieldLines||[];
  return em97Shell('coilTwist',F,f=>{
    let s=`<g data-em97-scene="coilTwist" data-em97-coil-angle="${em97P(F.coilAngle)}" data-em97-start="${R.start}"`
      +` data-em116-scene="1" data-em116-marks="${O.marks||'all'}" data-em116-deg="${em97P(O.deg||0)}"`
      +` data-em116-field-shown="${shown?1:0}" data-em116-force-shown="${force?1:0}"`
      +` data-em116-current-shown="${current?1:0}">`;
    /* 三块纸白画板：左 3D 主视图、右上顶视小窗、右下「此刻状态」卡。 */
    s+=`<g data-em116-stage="1">`+em116Rect(S.x,S.y,S.w,S.h,12,P.surface,P.line,1.4)+`</g>`;
    s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
    s+=em116Rect(N.x,N.y,N.w,N.h,12,P.surface,P.line,1.4);
    s+=em97T(S.cx,104,'① 立体视图 · 线圈在磁场中转动',13,P.ink,'middle','800');
    s+=em97T(T.cx,104,'② 顶视 · 看两力是否共线',11,P.ink,'middle','800');
    /* 5 条水平磁感线：虚线＋每条一个方向箭头，跟着「画面标注」档位收起。 */
    s+=`<g data-em111-field="1" data-em111-pole="Nup" data-em111-lines-n="5" data-em116-field="1">`;
    if(shown)lines.forEach(L=>{
      s+=`<line x1="${em97P(L.a.x)}" y1="${em97P(L.a.y)}" x2="${em97P(L.b.x)}" y2="${em97P(L.b.y)}"`
        +` stroke="${P.field}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.68"`
        +` data-em111-field-line="1" data-em111-dir="N2S"/>`;
      s+=`<polygon points="${em97P(L.m.x-6)},${em97P(L.m.y-5)} ${em97P(L.m.x+6)},${em97P(L.m.y)}`
        +` ${em97P(L.m.x-6)},${em97P(L.m.y+5)}" fill="${P.field}" opacity="0.85"/>`;
    });
    s+=`</g>`;
    /* 参考页两个立体磁极箱：N 在左、S 在右，正对面写大字 N/S。 */
    s+=em116Box3D((O.poleBoxes||{}).N||[],P,'N',
      {front:P.nFront,side:P.nSide,top:P.nTop,line:P.nLine});
    s+=em116Box3D((O.poleBoxes||{}).S||[],P,'S',
      {front:P.sFront,side:P.sSide,top:P.sTop,line:P.sLine});
    /* 固定转轴（虚线）与两个支点。 */
    s+=`<g data-em116-axle="1"><line x1="${em97P(K.axleTop.x)}" y1="${em97P(K.axleTop.y)}"`
      +` x2="${em97P(K.axleBottom.x)}" y2="${em97P(K.axleBottom.y)}"`
      +` stroke="${P.axle}" stroke-width="1.6" stroke-dasharray="6 6"/>`;
    (K.supports||[]).forEach(q=>{
      s+=`<circle cx="${em97P(q.x)}" cy="${em97P(q.y)}" r="5" fill="${P.axle}"/>`;
    });
    s+=`</g>`;
    if(labels)s+=em97T(K.axleTop.x-14,K.axleTop.y-14,'固定转轴',10,P.muted,'end');
    /* 透视铜色线圈：四角 A/B/C/D 与前后深浅、绕线纹，全部读内核同一份帧。 */
    s+=`<g data-em97-coil="1" data-em116-coil="1" data-em116-deg="${em97P(O.deg||0)}">`;
    s+=em116Poly([K.A,K.B,K.C,K.D],'rgba(246,169,74,.075)','rgba(246,169,74,.32)',1);
    const edges=[[K.A,K.B],[K.B,K.C],[K.C,K.D],[K.D,K.A]];
    edges.forEach((e,i)=>{
      const d=Number((K.edgeDepth||[])[i]||0);
      s+=`<line x1="${em97P(e[0].x)}" y1="${em97P(e[0].y)}" x2="${em97P(e[1].x)}" y2="${em97P(e[1].y)}"`
        +` stroke="${d<-0.15?P.copperDark:P.copper}" stroke-width="${d<-0.15?3:4.5}" stroke-linecap="round"/>`;
    });
    for(let k=-2;k<=2;k++){
      const off=k*3;
      s+=`<line x1="${em97P(K.A.x)}" y1="${em97P(K.A.y+off)}" x2="${em97P(K.B.x)}" y2="${em97P(K.B.y+off)}"`
        +` stroke="rgba(255,197,113,.5)" stroke-width="0.8"/>`;
    }
    /* 沿四边的电流方向箭头（参考页 segmentArrow），通电时才有；本课教材没有换向器。 */
    if(current&&on){
      s+=`<g data-em116-current="1" data-em116-flow="${O.flowSign||0}">`;
      edges.forEach(e=>{
        const mx=(e[0].x+e[1].x)/2,my=(e[0].y+e[1].y)/2,
          dx=(e[1].x-e[0].x)*(O.flowSign||1),dy=(e[1].y-e[0].y)*(O.flowSign||1),
          len=Math.hypot(dx,dy)||1,L=Math.min(24,len*0.3),ux=dx/len,uy=dy/len;
        /* 2 倍放大复核：参考页深色底用的亮黄白箭头，在本项目纸白底上几乎看不见；
         * 改深铜色并加粗，仍是「电流沿线圈四边」这一层表现，不改电流方向语义。 */
        if(len>18)s+=em116Arrow(mx-ux*L/2,my-uy*L/2,mx+ux*L/2,my+uy*L/2,P.copperDark,2.8,8);
      });
      s+=`</g>`;
    }
    s+=`</g>`;
    if(labels){
      /* 审核修正：全相位扫描（0°→180° 每 10°）发现 120°/130° 时这两个标签会压到 F 标签；
       * 下移 20px 仍跟着两条竖边走，不碰画板底部磁场标注与拖动手柄。 */
      /* 2 倍放大复核：标签原先朝线圈外侧写，左竖边会压到红色 N 磁极箱；
       * 改成朝线圈内侧写，不脱离所指的那条竖边，也不盖实物。 */
      /* 2 倍放大复核：斜投影下左右竖边中点高度不同，标签会正好落在某条青色虚线上；
       * 给标签垫一小块纸白底，任何角度都不被虚线穿过，也不改装置与物理表现。 */
      s+=em116Rect(K.rightMid.x-56,K.rightMid.y+52,48,15,3,P.surface);
      s+=em116Rect(K.leftMid.x+8,K.leftMid.y+52,48,15,3,P.surface);
      s+=em97T(K.rightMid.x-10,K.rightMid.y+62,'右竖边',10,P.copperDark,'end');
      s+=em97T(K.leftMid.x+10,K.leftMid.y+62,'左竖边',10,P.copperDark,'start');
    }
    /* 第一百零九节判据锚点：甲乙丙 1/0/-1，两个 F 文字只在受力时画。 */
    s+=`<g data-em109-force="${fs}">`;
    if(force&&fs){
      [[K.rightMid,fs],[K.leftMid,-fs]].forEach(([m,sgn],i)=>{
        const vx=0.43*sgn*58,vy=0.25*sgn*58,tip={x:m.x+vx,y:m.y+vy};
        s+=em116Arrow(m.x,m.y,tip.x,tip.y,P.force,3.2,11);
        /* 审核修正：丙位置两个箭头尖端在透视投影下靠得很近，两个 F 会相压 8.8×7.1px；
         * 上/下错开并沿 x 多让一点，箭头方向仍由 fs 决定。 */
        s+=em97T(tip.x-sgn*14,tip.y+(i===0?-15:19),'F',15,P.forceInk,'middle','800');
      });
    }
    s+=`</g>`;
    /* 力矩弯箭头：只画转向示意，不写 τ，也不给任何定量数值。 */
    if(force&&fs){
      const t=K.turnAt,rx=44,ry=15,ccw=fs>0;
      s+=`<g data-em116-turn="1" data-em116-turn-dir="${fs}">`
        +`<path d="M${em97P(t.x+rx*Math.cos(0.15*Math.PI))} ${em97P(t.y+ry*Math.sin(0.15*Math.PI))}`
        +` A${rx} ${ry} 0 1 ${ccw?0:1}`
        +` ${em97P(t.x+rx*Math.cos(1.6*Math.PI))} ${em97P(t.y+ry*Math.sin(1.6*Math.PI))}"`
        +` fill="none" stroke="${P.turn}" stroke-width="2.4"/></g>`;
      if(labels)s+=em97T(t.x,t.y-24,'转动方向（示意）',10,P.turn,'middle','700');
    }
    /* 拖动手柄：抓它或拖主画板空白处都能改「手动观察角」。 */
    s+=`<g data-em116-hit="1" style="cursor:grab">`
      +`<circle cx="${em97P(S.x+S.w-30)}" cy="${em97P(S.y+S.h-30)}" r="14"`
      +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="2"/>`
      +em97T(S.x+S.w-30,S.y+S.h-26,'↔',15,P.ink,'middle','800')+`</g>`;
    if(labels)s+=em97T(S.cx,S.y+S.h-14,'磁感线（虚线，假想）：由 N 指向 S',10,P.field,'middle','600');
    /* ② 顶视小窗：俯视线圈是一条铜色线段，两端 × 流入／· 流出；两力不共线即形成力偶。 */
    s+=`<g data-em116-top="1" data-em116-top-deg="${em97P(O.deg||0)}">`;
    const TP=O.top||{right:{x:584,y:182},left:{x:516,y:182},center:{x:550,y:182},R:34};
    if(shown)for(let k=-1;k<=1;k++){
      const yy=T.cy+k*24;
      s+=`<line x1="${T.cx-T.R*1.4}" y1="${yy}" x2="${T.cx+T.R*1.4}" y2="${yy}"`
        +` stroke="${P.field}" stroke-width="1" stroke-dasharray="5 4" opacity="0.5"/>`;
    }
    s+=`<line x1="${em97P(TP.left.x)}" y1="${em97P(TP.left.y)}" x2="${em97P(TP.right.x)}" y2="${em97P(TP.right.y)}"`
      +` stroke="${P.copper}" stroke-width="5" stroke-linecap="round"/>`;
    s+=`<circle cx="${em97P(TP.center.x)}" cy="${em97P(TP.center.y)}" r="4" fill="${P.navy}"/>`;
    if(current&&on)[[TP.right,'×'],[TP.left,'·']].forEach(([q,mark])=>{
      s+=`<circle cx="${em97P(q.x)}" cy="${em97P(q.y)}" r="8" fill="${P.ink}" stroke="#f7fbfc" stroke-width="1.4"/>`
        +em97T(q.x,q.y+4,mark,13,'#fffefa','middle','800');
    });
    if(force&&fs)[[TP.right,fs],[TP.left,-fs]].forEach(([q,sgn])=>{
      s+=em116Arrow(q.x,q.y,q.x,q.y+sgn*22,P.force,2.4,7);
    });
    s+=em97T(T.cx,T.y+20,'× 流入 · 流出',9.5,P.muted,'middle','600');
    /* 审核修正：说明按「这一组的教材现象」给，不拿静止帧恒为 90° 的 deg 反推，
     * 否则甲/丙画着两条受力箭头却写「两力共线 → 不扭转」。 */
    s+=em97T(T.cx,T.y+T.h-12,!on?'断电：没有力的作用'
      :fs?(R.start==='b'?'两力共线 → 不扭转':'两力不共线 → 形成力偶')
      :'两力共线 → 不扭转',9.5,P.teal,'middle','700');
    s+=`</g>`;
    /* ③ 「此刻状态」卡：参考页 drawStageBadge 的定性版，不给任何高中定量读数。 */
    s+=`<g data-em116-note="1" data-em116-state="${obs.title}">`;
    s+=em97T(N.x+12,N.y+24,obs.title,12,P.ink,'','800');
    (obs.lines||[]).forEach((ln,i)=>s+=em97T(N.x+12,N.y+48+i*18,ln,10,P.muted));
    s+=`<line x1="${N.x+12}" y1="${N.y+120}" x2="${N.x+N.w-12}" y2="${N.y+120}" stroke="${P.line}"/>`;
    s+=em97T(N.x+12,N.y+140,'拖 ← → 或拖画面',9.5,P.copperDark);
    s+=em97T(N.x+12,N.y+158,'手动看不同角度',9.5,P.copperDark);
    s+=em97T(N.x+12,N.y+180,'甲乙丙各记一组',9.5,P.teal,'','700');
    s+=`</g>`;
    s+=em97T(24,474,`图 20.4-5 ${({a:'甲',b:'乙',c:'丙'})[R.start]}：${R.turn}；平衡位置＝线圈平面与磁感线垂直`,
      11,'#0e749e');
    return s+`</g>`;
  },'观察与记录',['起始位置：'+({a:'图甲',b:'图乙',c:'图丙'})[R.start],
    '现象：'+R.turn,'此刻转角：'+F.coilAngle+'°（示意）','最后：平衡位置附近',
    '能持续转吗：不能','甲乙丙各记一组',
    '画面标注：'+({all:'全部',field:'只看磁感线',force:'只看受力',none:'都不标'})[O.marks||'all'],
    '此刻：'+(obs.title||'')],'a');
}
