/* ⑨ 如何让通电线圈连续转动下去：参考《通电线圈在磁场中的扭动实验》的同源表现重画
 * （第一百二十二节）。〔教材规范性·人教版 2024 九全 20.4 想想做做，强〕教材装置是
 *   粗漆包线矩形线圈＋两个硬金属丝支架＋硬纸板＋强磁铁＋电池，换向器由两个铜半环与
 *   电刷组成「使电源和线圈组成闭合电路」；本画法把电池、可点开关、导线、电刷、铜半环
 *   连成完整回路放在实验区域里，不在下方控件区另设开关下拉。
 * 〔外部作品源码·中〕三画板、3D 斜投影 N/S 磁极箱、透视铜线圈与绕线纹、沿四边电流箭头、
 *   两支安培力、力矩弯箭头、顶视小窗、可拖手柄；与本课几何全部由 F.em122 的同一份帧给。
 * 〔教材配套教学设计·人教版 20.1，中偏强〕磁感线仍画虚线、每条一个方向箭头、明写
 *   「磁感线（虚线，假想）」；五条线沿用 em116FieldLinePoints 与 data-em111-* 锚点，
 *   第一百一十一节三场景与「画面标注」四档行为零退化。
 * 〔本项目实测·第一百二十二节追问，最强〕ken哥 指出「01 通电导线受力」「02 通电线圈扭转」
 *   这两个场景没优化：改前实测 0 个立体磁极箱／0 个三画板／0 个可点开关／0 个完整回路，
 *   只有旧深灰蹄形框和 1/2 个箭头。现在三个场景一律走 em122StageParts+em122TopParts+
 *   em122NoteParts，只是教材装置按场景分发（① 导轨＋导线 ab；②③ 透视铜线圈；
 *   ③ 才有两个铜半环换向器），公共开关、电池、支架、拖手柄与状态卡三场景共用一份画法。 */
function em122Box3D(v,P,label,col){
  if(!v||v.length<9)return '';
  return `<g data-em122-pole-box="1" data-em122-pole="${label}">`
    +em116Poly([v[0],v[1],v[5],v[4]],col.side,col.line,1)
    +em116Poly([v[3],v[2],v[6],v[7]],col.top,col.line,1)
    +em116Poly([v[4],v[5],v[6],v[7]],col.front,col.line,1.4)
    +em97T(v[8].x,v[8].y-34,label,20,'#fffefa','middle','800')+`</g>`;
}
/* 供电回路：外圈绕开磁极箱与线圈，开关与电池都在这一圈里；通断只改铜色/灰色，不伪造电流值。 */
function em122CircuitParts(O,lb){
  const P=O.palette,Q=O.layout,C=O.comm,closed=O.closed,
    col=closed?P.wire:P.wireOff,sw=Q.sw,bat=Q.bat;
  let s=`<g data-em122-circuit="1" data-em122-circuit-closed="${closed?1:0}">`;
  (O.circuit||[]).forEach(seg=>{
    s+=`<polyline points="${seg.map(p=>em97P(p.x)+','+em97P(p.y)).join(' ')}"`
      +` fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round"/>`;
  });
  /* 电池：两竖线长短不等，是教材「两支架分别与电池两极相连」的电源示意。 */
  s+=`<line x1="${bat.x-bat.short}" y1="${bat.y-11}" x2="${bat.x-bat.short}" y2="${bat.y+11}"`
    +` stroke="${P.ink}" stroke-width="2.4"/>`
    +`<line x1="${bat.x+bat.long}" y1="${bat.y-19}" x2="${bat.x+bat.long}" y2="${bat.y+19}"`
    +` stroke="${P.ink}" stroke-width="4.2"/>`;
  if(lb)s+=em97T(bat.x+34,bat.y-24,'电池',10,P.muted,'','600');
  /* 公共开关元件：框内文字与闸刀两态由 em97SwitchParts 一份画法给，点击由独立交互块接管。 */
  s+=em97SwitchParts(sw.x,sw.y,sw.w,sw.h,closed,lb?'电路开关':'');
  /* ③ 教材「换向器：两个铜半环＋电刷」，可点切换接入/不接入；
   * ①② 两个场景是教材 20.4 的演示装置，只有两个硬金属丝支架/接线柱，不冒出换向器。 */
  const hub=Q.hub,half=O.mode==='commutator'||O.mode==='scrape',
    isMotor=(O.scene||'motor')==='motor';
  if(isMotor){
    s+=`<g data-em97-commutator="1" data-em97-half="${half?1:0}"`
      +` data-em122-comm-hit="1" data-em122-comm="${O.mode}" style="cursor:pointer">`;
    /* 透明命中底：两个半圆与电刷之间有空隙，铺满整块元件才好直接点。 */
    s+=`<rect x="${hub.x-hub.r-10}" y="${hub.y-hub.r-6}"`
      +` width="${2*hub.r+20}" height="${2*hub.r+20}" fill="transparent" data-em122-comm-pad="1"/>`;
    if(half){
      /* 教材：两个铜半环中间断开、彼此绝缘——留 3px 纸白缝，别画成一个整圆。 */
      s+=`<path d="M ${hub.x-hub.r} ${hub.y-1.5} A ${hub.r} ${hub.r} 0 0 1 ${hub.x+hub.r} ${hub.y-1.5} Z"`
        +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="1.2"/>`
        +`<path d="M ${hub.x-hub.r} ${hub.y+1.5} A ${hub.r} ${hub.r} 0 0 0 ${hub.x+hub.r} ${hub.y+1.5} Z"`
        +` fill="${P.copper}" stroke="${P.copperDark}" stroke-width="1.2"/>`;
    }else{
      s+=`<circle cx="${hub.x}" cy="${hub.y}" r="${hub.r}" fill="none"`
        +` stroke="${P.copper}" stroke-width="5"/>`;
    }
    s+=`<rect x="${Q.brushA.x-6}" y="${hub.y-4}" width="12" height="9" rx="2" fill="#475569"/>`
      +`<rect x="${Q.brushB.x-6}" y="${hub.y-4}" width="12" height="9" rx="2" fill="#475569"/>`;
    s+=`</g>`;
    if(lb)s+=em97T(96,hub.y+hub.r+18,
      half?'换向器（两个铜半环）':'两个滑环（没有换向器）',9.5,P.muted,'','600');
  }else{
    s+=`<g data-em122-supports="1">`;
    [Q.brushA.x,Q.brushB.x].forEach(x=>{
      s+=`<rect x="${x-7}" y="${hub.y-16}" width="14" height="30" rx="2"`
        +` fill="${P.axle}" stroke="${P.ink}" stroke-width="1.2"/>`
        +`<circle cx="${x}" cy="${hub.y-16}" r="4" fill="${P.gold}" stroke="${P.copperDark}"/>`;
    });
    s+=`</g>`;
    /* 放大复核：标签原先居中在 hub.x=247，正好被 x=230/264 两根电刷竖线穿过；
     * 挪到左下空白（96..200），三场景都不与回路导线抢字。 */
    if(lb)s+=em97T(96,hub.y+hub.r+18,'两个硬金属丝支架',9.5,P.muted,'','600');
  }
  /* 闭合时沿回路给四个铜色方向箭头（课堂示意，不是电流数值）。 */
  if(closed)(O.arrows||[]).forEach(a=>s+=em116Arrow(a.x1,a.y1,a.x2,a.y2,P.copperDark,2.2,7));
  return s+`</g>`;
}
/* ① 右上小窗：俯视两根导轨与导线 ab 的受力方向（教材 20.4 演示）。 */
function em122TopWire(O,lb){
  const P=O.palette,T=O.geom.top,d=O.spin>0?1:-1;
  let s=`<g data-em122-top="1" data-em122-top-scene="wire">`;
  s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
  s+=em97T(T.cx,132,'② 俯视 · 看受力方向',10.5,P.ink,'middle','700');
  [T.cy-26,T.cy+26].forEach(y=>s+=`<line x1="${T.cx-52}" y1="${y}" x2="${T.cx+52}" y2="${y}"`
    +` stroke="${P.axle}" stroke-width="4" stroke-linecap="round"/>`);
  s+=`<circle cx="${T.cx}" cy="${T.cy}" r="8" fill="${P.copper}" stroke="${P.copperDark}"/>`;
  if(O.closed)s+=em116Arrow(T.cx-8*d,T.cy-44,T.cx+34*d,T.cy-44,P.red,2.8,8);
  s+=em97T(T.cx,236,O.closed?'受力 F '+(d>0?'向右':'向左')+'（示意）':'电路断开 · 无受力',
    9.5,O.closed?P.teal:P.red,'middle','700');
  return s+`</g>`;
}
/* ② 右上小窗：顶视两力不共线形成力偶，与 116 节同一份顶视几何。 */
function em122TopCoil(O,lb){
  const P=O.palette,T=O.geom.top,K=O.top||{};
  let s=`<g data-em122-top="1" data-em122-top-scene="coil">`;
  s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
  s+=em97T(T.cx,132,'② 顶视 · 两力不共线',10.5,P.ink,'middle','700');
  s+=em97T(T.cx-46,148,'× 流入',9,P.muted,'middle')
    +em97T(T.cx+46,148,'· 流出',9,P.muted,'middle');
  if(K.left&&K.right){
    s+=`<line x1="${em97P(K.left.x)}" y1="${em97P(K.left.y)}"`
      +` x2="${em97P(K.right.x)}" y2="${em97P(K.right.y)}"`
      +` stroke="${P.copper}" stroke-width="4" stroke-linecap="round"/>`
      +`<circle cx="${em97P(K.left.x)}" cy="${em97P(K.left.y)}" r="4" fill="${P.copperDark}"/>`
      +`<circle cx="${em97P(K.right.x)}" cy="${em97P(K.right.y)}" r="4" fill="${P.copperDark}"/>`;
    if(O.closed){
      s+=em116Arrow(K.left.x,K.left.y-14,K.left.x,K.left.y-34,P.force,2.6,7)
        +em116Arrow(K.right.x,K.right.y+14,K.right.x,K.right.y+34,P.force,2.6,7);
    }
  }
  s+=em97T(T.cx,236,O.closed?'两力不共线 → 形成力偶':'电路断开 · 无受力',
    9.5,O.closed?P.teal:P.red,'middle','700');
  return s+`</g>`;
}
/* ③ 右上小窗：两个铜半环与电刷的俯视示意，只表达「刚过平衡位置改电流方向」。 */
function em122TopParts(O,lb){
  const sc=O.scene||'motor';
  if(sc==='wire')return em122TopWire(O,lb);
  if(sc==='coil')return em122TopCoil(O,lb);
  const P=O.palette,T=O.geom.top,C=O.comm;
  let s=`<g data-em122-top="1" data-em122-top-scene="motor"`
    +` data-em122-flip="${C.flip}" data-em122-flow="${C.flow}">`;
  s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
  s+=em97T(T.cx,132,'② 换向器 · 半周改电流',10.5,P.ink,'middle','700');
  /* 两半环：上/下各一块铜色半圆，中间留 3px 绝缘缝（教材「两半环中间断开，彼此绝缘」）；
   * 随半周换接只改箭头方向，不给角度伺服与数值。 */
  s+=`<path d="M ${C.cx-C.r} ${C.cy-1.5} A ${C.r} ${C.r} 0 0 1 ${C.cx+C.r} ${C.cy-1.5} Z"`
    +` fill="${P.copperSoft}" stroke="${P.copperDark}" stroke-width="1.4"/>`;
  s+=`<path d="M ${C.cx-C.r} ${C.cy+1.5} A ${C.r} ${C.r} 0 0 0 ${C.cx+C.r} ${C.cy+1.5} Z"`
    +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="1.4"/>`;
  s+=`<rect x="${C.brushA.x}" y="${C.brushA.y}" width="${C.brushA.w}" height="${C.brushA.h}"`
    +` rx="2" fill="#475569"/>`
    +`<rect x="${C.brushB.x}" y="${C.brushB.y}" width="${C.brushB.w}" height="${C.brushB.h}"`
    +` rx="2" fill="#475569"/>`;
  if(C.flow){
    const d=C.flow>0?1:-1;
    s+=em116Arrow(C.cx-20*d,C.cy-40,C.cx+20*d,C.cy-40,
      O.closed?P.teal:P.muted,2.6,8);
  }
  s+=em97T(T.cx,236,O.closed
    ?(C.flow>0?'电流 a→b→c→d（示意）':C.flow<0?'电流 d→c→b→a（示意）':'刚过平衡位置 · 换向中')
    :'电路断开 · 无电流',9.5,O.closed?P.teal:P.red,'middle','700');
  return s+`</g>`;
}
/* 右下「此刻状态」卡：与观察卡、状态栏、读数同源，不给高中定量读数。 */
function em122NoteParts(O){
  const P=O.palette,N=O.geom.note,ob=O.observation;
  const sc=O.scene||'motor';
  let s=`<g data-em122-note="1" data-em122-note-scene="${sc}"`
    +` data-em122-state="${O.closed?'on':'off'}">`;
  s+=em116Rect(N.x,N.y,N.w,N.h,12,P.surface,P.line,1.4);
  s+=em97T(N.x+10,N.y+22,'③ 此刻状态',11,P.ink,'','700');
  s+=em97T(N.x+10,N.y+40,ob.title,10.5,O.closed?P.teal:P.red,'','700');
  (ob.lines||[]).slice(0,5).forEach((t,i)=>{
    s+=em97T(N.x+10,N.y+62+i*24,String(t).slice(0,22),9.3,P.muted);
  });
  s+=em97T(N.x+10,N.y+N.h-12,
    sc==='wire'?'拖画面可移动 ab（也可按 ← →）':'拖画面可转线圈（也可按 ← →）',9,P.teal,'','600');
  return s+`</g>`;
}
/* 主画板：与第一百一十六节同源的 3D 斜投影装置 + 本课教材的换向器与完整供电回路。 */
/* ① 两根金属导轨＋可动导线 ab（教材 20.4 演示 图 20.4-1）。
 * 受力 F 沿用 em97Arrow 且画在 y=290，第一百一十一节的相压判据不看画法只看这一条线；
 * 拖手柄时 ab 沿导轨左右示意移动，不改教材自变量，也不新增控件。 */
function em122WireBody(O,P,K,cur,fs,lb,shown){
  /* 导轨与 ab 的坐标只从 F.em122.wire 读，和 ②③ 的线圈几何同源（同一份帧）。 */
  const W=O.wire||O.geom.wire,ab=em97P(W.abX),
    x1=W.x1,x2=W.x2,yT=W.yTop,yB=W.yBottom;
  let s=`<g data-em122-wire="1" data-em122-ab-x="${ab}">`;
  [yT,yB].forEach(y=>{
    s+=`<line x1="${x1}" y1="${y-4}" x2="${x2}" y2="${y-4}" stroke="#cbd5e1"`
      +` stroke-width="8" stroke-linecap="round"/>`
      +`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#64748b"`
      +` stroke-width="5" stroke-linecap="round"/>`;
  });
  /* 放大复核：标签原在 yT-16，导线 a 的字母随手动观察角移到左侧时会与它相压；
   * 抬到 yT-30 的空白，任何角度都不撞。 */
  if(lb)s+=em97T(x1,yT-30,'两根金属导轨',9.5,P.muted);
  s+=`<g data-em97-ab="1"><line x1="${ab}" y1="${yT}" x2="${ab}" y2="${yB}"`
    +` stroke="${P.copper}" stroke-width="8" stroke-linecap="round"/>`
    +em97T(ab-14,yT-8,'a',11,P.copperDark,'middle','700')
    +em97T(ab-14,yB+22,'b',11,P.copperDark,'middle','700')+`</g>`;
  if(cur&&shown)s+=`<g data-em122-current="1">`
    +em116Arrow(ab,yT+42,ab,yT+72,P.copperDark,2.6,7)+`</g>`;
  if(fs&&shown)s+=em97Arrow(ab,290,ab+(O.spin>0?86:-86),290,'#dc2626','受力 F');
  return s+`</g>`;
}
/* ②③ 透视铜色线圈：四角 A/B/C/D、前后深浅、绕线纹、沿四边电流箭头、两支 F；
 * ② 多一条平衡位置虚线且没有力矩弯箭头（教材图 20.4-5「转到平衡位置就不转了」）。 */
function em122CoilBody(O,P,K,cur,fs,lb,shown){
  const sc=O.scene||'motor';
  let s=`<g data-em97-coil="1" data-em122-coil="1" data-em122-deg="${em97P(O.deg)}">`;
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
  if(cur&&shown&&O.flowSign){
    s+=`<g data-em122-current="1" data-em122-flow="${O.flowSign}">`;
    edges.forEach(e=>{
      const mx=(e[0].x+e[1].x)/2,my=(e[0].y+e[1].y)/2,
        dx=(e[1].x-e[0].x)*O.flowSign,dy=(e[1].y-e[0].y)*O.flowSign,
        len=Math.hypot(dx,dy)||1,L=Math.min(22,len*0.3),ux=dx/len,uy=dy/len;
      if(len>18)s+=em116Arrow(mx-ux*L/2,my-uy*L/2,mx+ux*L/2,my+uy*L/2,P.copperDark,2.8,7);
    });
    s+=`</g>`;
  }
  s+=`</g>`;
  if(sc==='coil'){
    s+=`<line x1="${em97P(K.axleTop.x)}" y1="${em97P(K.axleTop.y-14)}"`
      +` x2="${em97P(K.axleBottom.x)}" y2="${em97P(K.axleBottom.y+14)}"`
      +` stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="5 4"`
      +` data-em111-balance-line="1"/>`;
    if(lb)s+=em97T(K.axleTop.x+22,K.axleBottom.y+34,'平衡位置',9.5,P.muted,'middle');
  }
  if(fs&&shown){
    const sgn=O.spin>0?1:-1;
    s+=`<g data-em122-force="1">`;
    s+=em116Arrow(K.leftMid.x-12,K.leftMid.y-16,K.leftMid.x-12,K.leftMid.y+22*sgn,P.force,3,9);
    s+=em116Arrow(K.rightMid.x+12,K.rightMid.y+16,K.rightMid.x+12,K.rightMid.y-22*sgn,P.force,3,9);
    s+=em116Rect(K.leftMid.x+12,K.leftMid.y+22,16,15,3,'#fffefa','',0)
      +em97T(K.leftMid.x+20,K.leftMid.y+34,'F',10.5,P.forceInk,'middle','700');
    s+=em116Rect(K.rightMid.x-28,K.rightMid.y-40,16,15,3,'#fffefa','',0)
      +em97T(K.rightMid.x-20,K.rightMid.y-28,'F',10.5,P.forceInk,'middle','700');
    if(sc==='motor'){
      s+=`<path d="M ${em97P(K.turnAt.x-24)} ${em97P(K.turnAt.y)}`
        +` A 24 16 0 0 ${O.spin>0?1:0} ${em97P(K.turnAt.x+24)} ${em97P(K.turnAt.y)}"`
        +` fill="none" stroke="${P.turn}" stroke-width="2.4" data-em122-turn="1"/>`;
    }
    s+=`</g>`;
  }
  return s;
}
function em122StageParts(O){
  const P=O.palette,S=O.geom.stage,K=O.coil,
    fd=O.fieldShown,fs=O.forceShown,cur=O.currentShown,lb=O.labelsShown,
    shown=O.closed,sc=O.scene||'motor',dir=O.field==='Sup'?'S2N':'N2S';
  let s=`<g data-em122-stage="1" data-em122-deg="${em97P(O.deg)}"`
    +` data-em122-stage-scene="${sc}">`;
  s+=em116Rect(S.x,S.y,S.w,S.h,12,P.surface,P.line,1.4);
  s+=em97T(S.cx,104,sc==='wire'?'① 立体装置 · 两根导轨、导线 ab 与供电回路'
    :sc==='coil'?'① 立体装置 · 通电线圈与供电回路'
    :'① 立体装置 · 线圈、换向器与供电回路',12.5,P.ink,'middle','800');
  /* 5 条水平磁感线：虚线＋每条一箭头，跟着「画面标注」档位收起；
   * 审核修正：磁极上下调换（field=Sup）时箭头与标注一起反向，三场景都按同一份 O.field。 */
  const d=dir==='S2N'?'S2N':'N2S',tip=dir==='S2N'?-1:1;
  s+=`<g data-em111-field="1" data-em111-pole="${O.field==='Sup'?'Sup':'Nup'}"`
    +` data-em111-lines-n="5" data-em122-field="1" data-em122-field-dir="${d}"`
    +` data-em122-field-tip="${tip}">`;
  if(fd)(O.fieldLines||[]).forEach(L=>{
    s+=`<line x1="${em97P(L.a.x)}" y1="${em97P(L.a.y)}" x2="${em97P(L.b.x)}" y2="${em97P(L.b.y)}"`
      +` stroke="${P.field}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.68"`
      +` data-em111-field-line="1" data-em111-dir="${d}"/>`;
    s+=`<polygon points="${em97P(L.m.x-6*tip)},${em97P(L.m.y-5)} ${em97P(L.m.x+6*tip)},${em97P(L.m.y)}`
      +` ${em97P(L.m.x-6*tip)},${em97P(L.m.y+5)}" fill="${P.field}" opacity="0.85"/>`;
  });
  s+=`</g>`;
  /* 放大复核：field=Sup 时虚线箭头与标注会反向，立体磁极箱的 N/S 字母与配色也必须一起换，
   * 否则画面左边写着 N、标注却写 S → N，学生看到的是自相矛盾的磁场。 */
  const nCol={front:P.nFront,side:P.nSide,top:P.nTop,line:P.nLine},
    sCol={front:P.sFront,side:P.sSide,top:P.sTop,line:P.sLine};
  s+=em122Box3D((O.poleBoxes||{}).N||[],P,dir==='S2N'?'S':'N',dir==='S2N'?sCol:nCol);
  s+=em122Box3D((O.poleBoxes||{}).S||[],P,dir==='S2N'?'N':'S',dir==='S2N'?nCol:sCol);
  /* 第一百二十二节追问补做：① 导轨＋导线 ab，②③ 透视铜线圈，都从同一份 F.em122 读几何；
   * 三场景的 3D 磁极箱、5 条虚线、完整供电回路、公共开关、可拖手柄完全同源。 */
  if(sc==='wire'){
    s+=em122WireBody(O,P,K,cur,fs,lb,shown);
  }else{
    /* 固定转轴与支点（虚线），与 116 节同一份几何。 */
    s+=`<g data-em122-axle="1"><line x1="${em97P(K.axleTop.x)}" y1="${em97P(K.axleTop.y)}"`
      +` x2="${em97P(K.axleBottom.x)}" y2="${em97P(K.axleBottom.y)}"`
      +` stroke="${P.axle}" stroke-width="1.6" stroke-dasharray="6 6"/>`;
    (K.supports||[]).forEach(q=>{
      s+=`<circle cx="${em97P(q.x)}" cy="${em97P(q.y)}" r="4.5" fill="${P.axle}"/>`;
    });
    s+=`</g>`;
    s+=em122CoilBody(O,P,K,cur,fs,lb,shown);
  }
  s+=em122CircuitParts(O,lb);
  /* 可拖手柄与 116 节同位置同交互：抓住它或用 ← → 手动看不同角度。 */
  s+=`<circle data-em122-hit="1" cx="${em97P(K.turnAt.x)}" cy="${em97P(K.turnAt.y)}" r="15"`
    +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="2" style="cursor:grab"/>`;
  /* 讲人话：不写容易读反的「S → N」，直接写磁极怎么摆、磁场朝哪边，和箱体字母与箭头一一对应。 */
  if(fd)s+=em97T(S.cx,452,'磁感线（虚线，假想）：'
    +(dir==='S2N'?'左 S 右 N，磁场向左':'左 N 右 S，磁场向右'),10,P.field,'middle','600');
  return s+`</g>`;
}
function em97MotorContinuousRigPaint(c,view){
  const F=em97Frame('motorContinuous',c,view),R=F.rig,A=F.em111||{},O=F.em122||{};
  const sc=A.scene||'motor',fd=A.fieldShown!==false,fs=A.forceShown!==false,lb=A.labelsShown!==false;
  const closed=R.closed!==false;
  return em97Shell('motorContinuous',F,f=>{
    let s=`<g data-em97-scene="motorContinuous" data-em97-mode="${R.mode}"`
      +` data-em97-continuous="${R.continuous?1:0}" data-em97-coil-angle="${em97P(F.coilAngle)}"`
      +` data-em109-field="${R.field}" data-em111-scene="${sc}" data-em111-marks="${A.marks||'all'}"`
      +` data-em111-field-shown="${fd?1:0}" data-em122-rig="1"`
      +` data-em122-closed="${closed?1:0}" data-em122-flow="${O.flowSign||0}">`;
    if(sc==='wire'){
      /* 第一百二十二节追问补做：① 也换成与参考作品同源的三画板立体表现，
       * 教材装置仍是「两根金属导轨＋可动导线 ab」，开关与供电回路都在画面里可直接点。 */
      s+=`<g data-em111-motor-scene="wire">`;
      s+=em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O);
      if(lb)s+=em97T(24,474,
        '01 通电导线受力：点画面「电路开关」通断电，拖手柄让导线 ab 沿导轨移动（教材 20.4 演示）',
        10.5,O.palette.teal,'','600');
      s+=`</g>`;
    }else if(sc==='coil'){
      s+=`<g data-em111-motor-scene="coil">`;
      s+=em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O);
      if(lb)s+=em97T(24,474,
        '02 通电线圈扭转：点画面「电路开关」通断电，拖手柄看线圈转到平衡位置（教材图 20.4-5）',
        10.5,O.palette.teal,'','600');
      s+=`</g>`;
    }else{
      s+=`<g data-em111-motor-scene="motor">`;
      /* 第一百二十二节：与《通电线圈在磁场中扭转实验》同源的三画板立体表现，
       * 并把教材「电源和线圈组成闭合电路」的电池／开关／电刷／铜半环整圈画进实验区域。 */
      s+=em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O);
      s+=em97T(24,474,`点画面里的「电路开关」通断电；点铜半环换接「换向器／两个滑环」；拖手柄转线圈`,
        10.5,O.palette.teal,'','600');
      s+=`</g>`;
    }
    return s+`</g>`;
  },'观察与记录',(sc==='wire'
    ?['场景：01 通电导线受力','电流：'+(R.current==='a'?'a 向':'b 向'),
      '磁感线：'+(R.field==='Nup'?'N 极在上':'S 极在上'),'受力方向：'+(R.spin>0?'向右':'向左'),
      '规律：只改一个就反向','磁感线（虚线，假想）']
    :sc==='coil'
      ?['场景：02 通电线圈扭转','电流：'+(R.current==='a'?'a 向':'b 向'),
        '两边受力：大小相等、方向相反','平衡位置：线圈平面与磁感线垂直',
        '磁极：'+(R.field==='Nup'?'N 上':'S 上'),
        '能持续转吗：不能','磁感线（虚线，假想）']
      :['方案：'+({scrape:'只刮半周漆皮',commutator:'换向器',slips:'两个滑环',balance:'平衡位置'})[R.mode],
        '电路：'+(closed?'闭合':'断开（线圈中无电流）'),
        '能不能连续转：'+(R.continuous?'能':'不能'),
        '转向：'+(R.continuous?(R.spin>0?'顺时针':'逆时针'):'—'),
        '电流：'+(R.current==='a'?'a 向':'b 向'),'磁极：'+(R.field==='Nup'?'N 上':'S 上'),
        '换向器：刚过平衡位置改电流方向']),'a');
}
