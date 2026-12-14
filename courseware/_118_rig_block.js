/* ④ 观察通电螺线管的磁场（第一百一十八节按《通电螺线管的磁场实验.html》重画表现层）
 * 元件实现：立体铜色螺线管（前后半匝／每 3 匝电流箭头／铁芯变色）、4 层上下对称闭合
 * 青绿虚线磁感线带方向箭头、完整供电回路（电源＋－／开关／保护电阻／铜色电流箭头）、
 * 教材要求的「四周不同位置」4 个小磁针＋109 节金色可拖磁针、从右端看端面小窗、
 * 安培定则卡。全部只读 F.em118（内核一份帧），不另算物理；旧锚点与 em97Shell 观察卡保留。 */
function em118Arrow(x1,y1,x2,y2,col,w,head){
  const a=Math.atan2(y2-y1,x2-x1),h=head||7;
  return `<g data-em118-arrow="1"><line x1="${em97P(x1)}" y1="${em97P(y1)}"`
    +` x2="${em97P(x2)}" y2="${em97P(y2)}" stroke="${col}" stroke-width="${w||2}"`
    +` stroke-linecap="round"/>`
    +`<polygon points="${em97P(x2)},${em97P(y2)} `
    +`${em97P(x2-h*Math.cos(a-Math.PI/6))},${em97P(y2-h*Math.sin(a-Math.PI/6))} `
    +`${em97P(x2-h*Math.cos(a+Math.PI/6))},${em97P(y2-h*Math.sin(a+Math.PI/6))}" fill="${col}"/></g>`;
}
function em118Box(x,y,w,h,r,fill,stroke,lw){
  return `<rect x="${em97P(x)}" y="${em97P(y)}" width="${em97P(w)}" height="${em97P(h)}" rx="${r}"`
    +` fill="${fill}"`+(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em118T(x,y,t,sz,col,anchor,w){
  return em97T(x,y,t,sz||10,col||'#65737c',anchor||'',w||'');
}
/* 随强弱档增减层数的上下对称闭合磁感线：教材规矩「虚线＋每条一方向箭头」「疏密示强弱」，
 * 层距由内核 em118LayerOffsets 与场线共用一份，元件层只画不算，全部挂 111 节锚点。 */
/* 第 120 节：探究外部磁场分布那一课没有强弱控件，不能把本课的「越密＝越强」带过去，
 * 故留一个可选的标注文本参数；不传时仍是 119 节放大复核过的原句，旧课零退化。 */
function em118FieldParts(O,showMark,showField,note){
  const P=O.palette,G=O.layout;let s='';
  if(!O.field.length)return s;
  s+=`<g data-em118-field="1" data-em118-field-n="${O.field.length}" data-em111-field="1">`;
  O.field.forEach((L,i)=>{
    s+=`<path d="${L.d}" fill="none" stroke="${P.teal}" stroke-width="${L.width}"`
      +` stroke-dasharray="6 4" opacity="${L.alpha}" data-em111-field-line="1"`
      +` data-em118-field-line="${i}"/>`;
    if(showMark)s+=em118Arrow(L.arrow.x1,L.arrow.y1,L.arrow.x2,L.arrow.y2,P.teal,1.8,7);
  });
  s+=`</g>`;
  if(O.inner.show){
    s+=`<g data-em118-inner="1" data-em118-inner-dir="${O.dir}">`
      +`<line x1="${O.inner.x1}" y1="${O.inner.y}" x2="${O.inner.x2}" y2="${O.inner.y}"`
      +` stroke="${P.teal}" stroke-width="2.2" stroke-dasharray="6 4" data-em111-field-line="1"/>`
      +(showMark?em118Arrow(O.inner.x1,O.inner.y,O.inner.x2,O.inner.y,P.teal,2.2,8):'')
      +`</g>`;
  }
  /* 科普中国明确提醒「磁感线画几条没有标准答案，数线数不出磁场强度」，
   * 所以在画面里写清「越密＝越强」是疏密示意，别把条数读成实测场强。
   * 放大复核（e119-zoom-lines-*）：写到 x>315 会被回路里直流电源的两条竖线穿过，
   * 故这行只留「外部 N→S」，内部 S→N 由观察卡那行与管内虚线箭头承担。 */
  if(showField&&showMark)s+=em118T(24,466,note||'磁感线（虚线，假想）· 越密＝越强（示意）· 外部 N→S',10,P.teal,'','600');
  return s;
}
/* 立体螺线管：底色筒体（空气芯／铁棒变色）、中轴、N 匝椭圆后半淡前半实、绕线电流箭头。 */
function em118CoilParts(O,showCurrent,showMark,closed){
  const P=O.palette,C=O.coil,G=O.layout;
  const col=closed?P.copper:'#9ca9a4';
  let s=`<g data-em118-coil="1" data-em118-turns="${C.n}" data-em118-core="${O.core?'iron':'air'}"`
    +` data-em97-solenoid="1" data-em97-turns="${C.n}" data-em97-current="${O.current}">`;
  s+=em118Box(C.body.x,C.body.y,C.body.w,C.body.h,12,C.fill,C.stroke,1.5);
  s+=`<line x1="${G.cx-G.L-25}" y1="${G.cy}" x2="${G.cx+G.L+25}" y2="${G.cy}"`
    +` stroke="#aab6b2" stroke-width="1" stroke-dasharray="4 6"/>`;
  C.turns.forEach((t,i)=>{
    s+=`<ellipse cx="${t.x}" cy="${G.cy}" rx="${t.rx}" ry="${t.ry}" fill="none"`
      +` stroke="${col}" stroke-width="2" opacity="0.45"/>`;
    s+=`<path d="M ${em97P(t.x+t.rx)} ${G.cy-G.R} A ${t.rx} ${t.ry} 0 0 1 ${em97P(t.x+t.rx)} ${G.cy+G.R}"`
      +` fill="none" stroke="${col}" stroke-width="3"/>`;
    if(showCurrent&&t.arrow)
      s+=em118Arrow(t.arrow.x,t.arrow.y1,t.arrow.x,t.arrow.y2,col,2.2,6);
  });
  /* 放大复核：铁棒标注原本画在椭圆之前被绕线盖住；挪到绕线之后、避开中央「内部」磁针，
   * 垫纸白小底，让「插入铁棒」在画面里也看得见（教材：为使磁场加强可插入铁棒）。 */
  if(O.core){
    s+=`<rect x="${em97P(G.cx-104)}" y="${em97P(G.cy+4)}" width="52" height="18" rx="4"`
      +` fill="${P.surface}" fill-opacity="0.9"/>`;
    s+=em118T(G.cx-78,G.cy+G.R*0.34,'铁棒',10.5,'#405c68','middle','700');
  }
  s+=`<line x1="${C.left}" y1="${G.cy+G.R}" x2="${C.left}" y2="${G.cy+G.R+12}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${C.right}" y1="${G.cy+G.R}" x2="${C.right}" y2="${G.cy+G.R+12}"`
    +` stroke="${col}" stroke-width="2.5"/>`;
  if(showMark){
    /* 2 倍放大复核：通电时这行字被第一层下侧闭合磁感线虚线横穿；断电时原来的
     * 「未通电」提示放在上方 y=180 又压住「正上方」磁针标签。统一挪到线圈下方
     * 空白并垫纸白小底（与四个小磁针标签同款），两种状态都不压字也不压线。 */
    s+=`<rect x="${em97P(G.cx-128)}" y="${em97P(G.cy+G.R+49)}" width="256" height="20" rx="5"`
      +` fill="${P.surface}" fill-opacity="0.92"/>`;
    if(closed){
      /* 强弱拉到较强档时虚线变粗变深，两个极性大字会被擦到，垫两块纸白小底。 */
      s+=`<rect x="${em97P(C.left-32)}" y="${em97P(G.cy-G.R-34)}" width="64" height="22" rx="4"`
        +` fill="${P.surface}" fill-opacity="0.92"/>`;
      s+=em118T(C.left,G.cy-G.R-18,O.poleL+' 极',15,O.poleL==='S'?P.blue:P.red,'middle','800');
      s+=`<rect x="${em97P(C.right-32)}" y="${em97P(G.cy-G.R-34)}" width="64" height="22" rx="4"`
        +` fill="${P.surface}" fill-opacity="0.92"/>`;
      s+=em118T(C.right,G.cy-G.R-18,O.poleR+' 极',15,O.poleR==='N'?P.red:P.blue,'middle','800');
      s+=em118T(G.cx,G.cy+G.R+62,
        `正面导线电流向${O.dir>0?'下':'上'} · 右端为 ${O.poleR} 极`,11,P.copper,'middle','700');
    }else s+=em118T(G.cx,G.cy+G.R+62,'未通电：暂不标注 N、S 极',11,P.muted,'middle','650');
  }
  return s+`</g>`;
}
/* 完整供电回路：两端引出线、保护电阻、开关、直流电源＋－、铜色电流箭头。 */
function em118CircuitParts(O,showCurrent,showMark){
  const P=O.palette,Q=O.circuit,G=O.layout;
  const col=O.closed?P.copper:'#9ca9a4';
  let s=`<g data-em118-circuit="1" data-em118-circuit-closed="${O.closed?1:0}">`;
  s+=`<line x1="${Q.left}" y1="${G.cy+G.R+12}" x2="${Q.left}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.right}" y1="${G.cy+G.R+12}" x2="${Q.right}" y2="${Q.resistorY-18}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.right}" y1="${Q.resistorY+18}" x2="${Q.right}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.left}" y1="${Q.bottomY}" x2="${Q.batteryX-11}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.batteryX+11}" y1="${Q.bottomY}" x2="${Q.right}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`;
  s+=em118Box(Q.resistorX-11,Q.resistorY-26,22,52,3,P.surface,P.ink,1.5);
  if(showMark)s+=em118T(Q.resistorX-18,Q.resistorY,'保护电阻',9.5,P.muted,'end','600');
  /* 开关：闭合时斜线搭回右侧竖线，断开时翘起。
   * 第一百二十三节：ken哥「能在实验中直接操作的不要做成 ui 例如电路的开关闭环」——
   * 这只画在供电回路里的开关就是操作入口，用公共开关元件的命中锚点包一层
   * （data-em97-switch-hit / data-em97-switch-pad），点击由 _123_ops_block.js 统一接管。
   * 不新增器材、不串进电路、不改画法，只多一块透明命中底让开关好点。 */
  s+=`<g data-em97-switch-hit="1" data-em123-switch="1" style="cursor:pointer">`
    +`<rect x="${Q.right-14}" y="${Q.resistorY-28}" width="122" height="46"`
    +` fill="transparent" data-em97-switch-pad="1"/>`
    +`<line x1="${Q.right}" y1="${Q.resistorY-18}"`
    +` x2="${Q.right+(O.closed?0:23)}" y2="${Q.resistorY+(O.closed?18:-3)}"`
    +` stroke="${O.closed?P.copper:P.muted}" stroke-width="3"/>`;
  if(showMark)s+=em118T(Q.right+31,Q.resistorY,O.closed?'开关闭合':'开关断开',9.5,
    O.closed?P.teal:P.red,'','700');
  s+=`</g>`;
  s+=`<line x1="${Q.batteryX-7}" y1="${Q.bottomY-26}" x2="${Q.batteryX-7}" y2="${Q.bottomY+26}"`
    +` stroke="${P.ink}" stroke-width="3"/>`
    +`<line x1="${Q.batteryX+7}" y1="${Q.bottomY-17}" x2="${Q.batteryX+7}" y2="${Q.bottomY+17}"`
    +` stroke="${P.ink}" stroke-width="5"/>`;
  if(showMark){
    s+=em118T(Q.batteryX+24,Q.bottomY-27,Q.plusRight?'＋':'−',16,
      Q.plusRight?P.red:P.blue,'middle','800');
    s+=em118T(Q.batteryX-24,Q.bottomY-27,Q.plusRight?'−':'＋',16,
      Q.plusRight?P.blue:P.red,'middle','800');
    /* 放大复核修正：标签原本在 y=495 压状态栏，改 y=468 又压「磁感线（虚线，假想）」标注，
     * 最后放到电源右上方 y=436 的空白，三处都不压。 */
    s+=em118T(Q.batteryX+62,Q.bottomY-16,'直流电源',10,P.muted,'','600');
  }
  if(showCurrent)Q.arrows.forEach(a=>s+=em118Arrow(a.x1,a.y1,a.x2,a.y2,P.copper,2.2,7));
  return s+`</g>`;
}
/* 四处小磁针：圆片＋红蓝针＋红 N 尖＋位置标签＋教材要记的 N 极方向。 */
function em118NeedleParts(O,showMark){
  const P=O.palette;
  let s=`<g data-em118-needles="1" data-em118-needles-n="${O.needles.length}">`;
  O.needles.forEach(n=>{
    const a=n.angle*Math.PI/180,dx=Math.cos(a),dy=-Math.sin(a),len=10;
    s+=`<g data-em118-needle="${n.key}" data-em118-needle-angle="${n.angle}"`
      +` data-em118-needle-note="${n.note}">`
      +`<circle cx="${n.x}" cy="${n.y}" r="14" fill="${P.surface}" fill-opacity="0.94"`
      +` stroke="#9aacaa" stroke-width="1.4"/>`
      +`<line x1="${em97P(n.x-dx*len)}" y1="${em97P(n.y+dy*len)}" x2="${n.x}" y2="${n.y}"`
      +` stroke="${P.blue}" stroke-width="3.4" stroke-linecap="round"/>`
      +`<line x1="${n.x}" y1="${n.y}" x2="${em97P(n.x+dx*len)}" y2="${em97P(n.y-dy*len)}"`
      +` stroke="${P.red}" stroke-width="3.4" stroke-linecap="round"/>`
      +`<circle cx="${em97P(n.x+dx*len)}" cy="${em97P(n.y-dy*len)}" r="3" fill="${P.red}"/>`
      +`<circle cx="${n.x}" cy="${n.y}" r="2.6" fill="${P.navy}"/>`;
    if(showMark){
      /* 放大复核：两行标签原本被 4 层闭合磁感线虚线与回路引出线穿过，
       * 垫一块半透明纸白小底再写字（第一百一十六节竖边标签同款做法）。 */
      s+=`<rect x="${em97P(n.x-34)}" y="${em97P(n.y+16)}" width="68" height="28" rx="5"`
        +` fill="${P.surface}" fill-opacity="0.92"/>`;
      s+=em118T(n.x,n.y+27,n.label,9.5,P.muted,'middle','700');
      s+=em118T(n.x,n.y+39,n.note,8.5,P.copper,'middle','600');
    }
    s+=`</g>`;
  });
  return s+`</g>`;
}
/* 从右端看：逆时针电流那一端是 N 极（教材安培定则的立体图景）。 */
function em118EndParts(O,showMark){
  const P=O.palette,E=O.endView;
  let s=`<g data-em118-end="1" data-em118-end-dir="${E.dir}" data-em118-end-pole="${E.pole}">`
    +em118Box(E.cx-E.r-8,E.cy-E.r-8,E.r*2+16,E.r*2+28,10,P.surface,P.line,1.3)
    +`<circle cx="${E.cx}" cy="${E.cy}" r="${E.r}" fill="${P.copperSoft}"`
    +` stroke="${P.copper}" stroke-width="2.4" data-em118-end-ring="1"/>`;
  if(showMark){
    /* 端面电流环绕箭头：逆时针＝右端 N 极，顺时针＝右端 S 极。 */
    const a=E.dir>0?-1:1;
    s+=`<path d="M ${E.cx+a*E.r*0.7} ${E.cy-E.r*0.7}`
      +` A ${E.r*0.8} ${E.r*0.8} 0 1 ${a>0?0:1} ${E.cx+a*E.r*0.7} ${E.cy+E.r*0.7}"`
      +` fill="none" stroke="${P.teal}" stroke-width="2.4" data-em118-end-arc="1"/>`
      +em118Arrow(E.cx+a*E.r*0.7,E.cy+E.r*0.7,E.cx+a*E.r*0.7,E.cy+E.r*0.7-a*8,P.teal,2.2,6);
    /* 2 倍放大复核：青绿环绕电流弧线原本横穿「从右端看」四字，垫纸白小底再写。 */
    s+=`<rect x="${em97P(E.cx-32)}" y="${em97P(E.cy-10)}" width="64" height="15" rx="4"`
      +` fill="${P.surface}" fill-opacity="0.92"/>`;
    s+=em118T(E.cx,E.cy,'从右端看',9,P.muted,'middle','700');
    s+=em118T(E.cx,E.cy+E.r+15,E.closed?E.pole:'未通电',10,
      E.pole==='N 极'?P.red:P.blue,'middle','800');
  }
  return s+`</g>`;
}
/* 安培定则卡：放在通用观察卡下方空白（x=636,y=392..478），不压状态栏 y=496。 */
function em118RuleCard(O,showMark){
  const P=O.palette,C=O.layout.card;
  let s=`<g data-em118-rule="1" data-em118-rule-dir="${O.dir}">`;
  s+=em118Box(C.x,C.y,C.w,C.h,10,P.surface,P.line,1.4);
  s+=em118T(C.x+12,C.y+18,'安培定则：四指顺电流，拇指指 N 极',11.5,P.ink,'','800');
  /* 小图：3 个铜色椭圆＋青绿四指弯箭头＋红色拇指向上箭头。 */
  s+=`<g data-em118-rule-figure="1">`;
  [0,1,2].forEach(i=>{
    s+=`<ellipse cx="${C.x+24+i*18}" cy="${C.y+52}" rx="7" ry="20" fill="none"`
      +` stroke="${P.copper}" stroke-width="3"/>`;
  });
  s+=`<path d="M ${C.x+12} ${C.y+72} Q ${C.x+42} ${C.y+82} ${C.x+72} ${C.y+58}"`
    +` fill="none" stroke="${P.teal}" stroke-width="3" stroke-linecap="round"/>`
    +em118Arrow(C.x+72,C.y+58,C.x+76,C.y+52,P.teal,2.4,6)
    +em118Arrow(C.x+46,C.y+70,C.x+46,C.y+30,P.red,3,7)
    +`</g>`;
  if(showMark){
    const RULES=O.rule||[];
    RULES.forEach((t,i)=>s+=em118T(C.x+92,C.y+38+i*14,t,9,P.ink,'','600'));
    s+=em118T(C.x+92,C.y+80,`从右端看${O.endView.winding} → 这端是 ${O.endView.pole||'—'}`,
      8.5,P.muted,'','600');
  }
  return s+`</g>`;
}
/* 金色可拖探针的读数改放右下固定小条：109 节原本把「探测 (x,y)」写在探针右上，
 * 点四个教材位置后这条字会压住固定小磁针标签与电流方向说明。读数与探针仍同源，
 * 只是位置固定，符合教材「在图上记录 N 极方向」的画面记录习惯。 */
function em118ProbeNote(P,label){
  return `<g data-em118-probe-note="1" data-em118-probe-text="${label}">`
    +em118Box(436,450,182,24,5,P.surface,P.line,1)
    +em118T(612,466,label,9,'#92400e','end','600')+`</g>`;
}
/* 磁场强弱示意条：三格只表示「较弱／中等／较强」三档，不给数值，不冒充实测数据；
 * 断电离场，格子全灭。与右下探针读数条紧邻成一组读数区，全部只读 O.strength。 */
function em118StrengthBar(O,showMark){
  const P=O.palette,S=O.strength;
  let s=`<g data-em118-strength="1" data-em118-strength-grade="${S.grade}"`
    +` data-em118-strength-tag="${S.tag}" data-em118-strength-bars="${O.closed?S.bars:0}"`
    +` data-em118-strength-lines="${O.closed?S.layers*2:0}"`
    +` data-em118-strength-note="疏密示意强弱，条数不是实测数据">`;
  s+=em118Box(436,424,182,22,5,P.surface,P.line,1);
  if(showMark){
    s+=em118T(444,439,'磁场强弱：'+(O.closed?S.tag:'无磁场')+'（示意）',9,P.muted,'','700');
    for(let i=0;i<3;i++){
      const on=O.closed&&i<S.bars,
        col=on?(S.grade===2?P.red:P.teal):'#e6e9e5';
      s+=`<rect x="${560+i*18}" y="430" width="14" height="10" rx="2" fill="${col}"`
        +` data-em118-strength-cell="${on?1:0}"/>`;
    }
  }
  return s+`</g>`;
}
function em97SolenoidFieldRigPaint(c,view){
  const F=em97Frame('solenoidField',c,view),R=F.rig,V=F.geom,A=F.em109||{probe:null},O=F.em118||{};
  const P=O.palette||EM118_SOLENOID.palette,G=O.layout||EM118_SOLENOID.layout;
  const Pr=A.probe||{x:G.probe.x,y:G.probe.y,angle:null};
  /* 公共可拖磁针改用 118 那份帧给的位置与方向：位置落在本课真正画出的磁感线上，
   * 方向由该处磁感线切线算（内核 em118FieldDirection），公共组件 em97ProbeParts 不变。 */
  const PROBE=O.probe||null,
    px=em97P(PROBE?PROBE.pix.x:V.magnetX+Pr.x*72),
    py=em97P(PROBE?PROBE.pix.y:V.magnetY-Pr.y*72),
    pa=PROBE?PROBE.angle:Pr.angle;
  const marks=O.marks||'all',showField=O.showField!==false,
    showCurrent=marks==='all'||marks==='current',showMark=marks==='all',
    /* 「只看磁感线（虚线）」这一档仍要留教材规矩的方向箭头；「都不标」才把箭头全收掉。 */
    showFieldArrow=marks==='all'||marks==='field';
  return em97Shell('solenoidField',F,f=>{
    let s=`<g data-em97-scene="solenoidField" data-em97-pole-r="${R.poleR}" data-em97-pole-l="${R.poleL}"`
      +` data-em118-closed="${O.closed?1:0}" data-em118-dir="${O.dir}"`
      +` data-em118-marks="${marks}" data-em118-chain="${O.chainOn||0}"`
      +` data-em110-device="solenoid" data-em110-geomag="${A.geomag||'off'}"`
      +` data-em110-show-field="${A.showField||'off'}"`
      +` data-em110-probe-x="${em97P(Pr.x)}" data-em110-probe-y="${em97P(Pr.y)}">`;
    /* 先画磁感线（在装置下层），再画回路、线圈、磁针、端面与两张卡。 */
    s+=em118FieldParts(O,showFieldArrow,showField);
    s+=em118CircuitParts(O,showCurrent,showMark);
    s+=em118CoilParts(O,showCurrent,showMark,O.closed);
    s+=em118NeedleParts(O,showMark);
    s+=em118EndParts(O,showMark);
    s+=em118RuleCard(O,showMark);
    /* 109/110/111/112 节锚点全部保留：装置场青蓝虚线、地磁虚线、金色可拖磁针。 */
    s+=em97DeviceFieldParts(F,G.cx,G.cy,G.scale);
    s+=em118StrengthBar(O,showMark);
    s+=em118ProbeNote(P,`探测 (${em97P(Pr.x)}, ${em97P(Pr.y)})`
      +(pa===null?'':' · N 极 '+pa+'°'));
    s+=em97ProbeParts(px,py,pa,'');
    return s+`</g>`;
  },'观察与记录',['环绕电流：'+(R.current==='ccw'?'逆时针':'顺时针'),
    /* 断电态内核 em118EndView.pole 为空、画面也写「未通电：暂不标注 N、S 极」；
     * 观察卡两行极性跟着收起，不能还在给「右端极性：N」当实测结论。 */
    '右端极性：'+(O.closed?R.poleR:'断电不标'),'左端极性：'+(O.closed?R.poleL:'断电不标'),'匝数：'+R.turns,
    '管内 S→N、管外 N→S','线越密＝越强（示意，不数条数）','磁感线（虚线，假想）',
    /* 第一百一十八节：观察卡也读同一份 F.em118，不另写一套读数。 */
    '电路：'+(O.closed?'通电':'断电'),
    '电流大小：'+(O.currentTag||'中等')+'（示意）',
    '管内：'+(O.core?'插入铁棒':'空气芯'),
    '小磁针：'+((O.needles||[]).length)+' 处不同位置']);
}
