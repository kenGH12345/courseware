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
/* 4 层上下对称闭合磁感线：教材规矩「虚线＋每条一方向箭头」，全部挂 111 节锚点。 */
function em118FieldParts(O,showMark,showField){
  const P=O.palette,G=O.layout;let s='';
  if(!O.field.length)return s;
  s+=`<g data-em118-field="1" data-em118-field-n="${O.field.length}" data-em111-field="1">`;
  O.field.forEach((L,i)=>{
    s+=`<path d="${L.d}" fill="none" stroke="${P.teal}" stroke-width="${L.width}"`
      +` stroke-dasharray="7 5" opacity="${L.alpha}" data-em111-field-line="1"`
      +` data-em118-field-line="${i}"/>`;
    if(showMark)s+=em118Arrow(L.arrow.x1,L.arrow.y1,L.arrow.x2,L.arrow.y2,P.teal,1.8,7);
  });
  s+=`</g>`;
  if(O.inner.show){
    s+=`<g data-em118-inner="1" data-em118-inner-dir="${O.dir}">`
      +`<line x1="${O.inner.x1}" y1="${O.inner.y}" x2="${O.inner.x2}" y2="${O.inner.y}"`
      +` stroke="${P.teal}" stroke-width="2.2" stroke-dasharray="7 5" data-em111-field-line="1"/>`
      +(showMark?em118Arrow(O.inner.x1,O.inner.y,O.inner.x2,O.inner.y,P.teal,2.2,8):'')
      +`</g>`;
  }
  if(showField&&showMark)s+=em118T(24,466,'磁感线（虚线，假想）· 外部 N→S、内部 S→N',10,P.teal,'','600');
  return s;
}
/* 立体螺线管：底色筒体（空气芯／铁棒变色）、中轴、N 匝椭圆后半淡前半实、绕线电流箭头。 */
function em118CoilParts(O,showCurrent,showMark,closed){
  const P=O.palette,C=O.coil,G=O.layout;
  const col=closed?P.copper:'#9ca9a4';
  let s=`<g data-em118-coil="1" data-em118-turns="${C.n}" data-em118-core="${O.core?'iron':'air'}"`
    +` data-em97-solenoid="1" data-em97-turns="${C.n}" data-em97-current="${O.current}">`;
  s+=em118Box(C.body.x,C.body.y,C.body.w,C.body.h,12,C.fill,C.stroke,1.5);
  if(O.core)s+=em118T(G.cx,G.cy+G.R*0.34,'铁棒',10.5,'#405c68','middle','700');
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
  s+=`<line x1="${C.left}" y1="${G.cy+G.R}" x2="${C.left}" y2="${G.cy+G.R+12}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${C.right}" y1="${G.cy+G.R}" x2="${C.right}" y2="${G.cy+G.R+12}"`
    +` stroke="${col}" stroke-width="2.5"/>`;
  if(showMark){
    if(closed){
      s+=em118T(C.left,G.cy-G.R-18,O.poleL+' 极',15,O.poleL==='S'?P.blue:P.red,'middle','800');
      s+=em118T(C.right,G.cy-G.R-18,O.poleR+' 极',15,O.poleR==='N'?P.red:P.blue,'middle','800');
      s+=em118T(G.cx,G.cy+G.R+22,
        `正面导线电流向${O.dir>0?'下':'上'} · 右端为 ${O.poleR} 极`,11,P.copper,'middle','700');
    }else s+=em118T(G.cx,G.cy-G.R-18,'未通电：暂不标注 N、S 极',11,P.muted,'middle','650');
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
  /* 开关：闭合时斜线搭回右侧竖线，断开时翘起。 */
  s+=`<line x1="${Q.right}" y1="${Q.resistorY-18}"`
    +` x2="${Q.right+(O.closed?0:23)}" y2="${Q.resistorY+(O.closed?18:-3)}"`
    +` stroke="${O.closed?P.copper:P.muted}" stroke-width="3"/>`;
  if(showMark)s+=em118T(Q.right+31,Q.resistorY,O.closed?'开关闭合':'开关断开',9.5,
    O.closed?P.teal:P.red,'','700');
  s+=`<line x1="${Q.batteryX-7}" y1="${Q.bottomY-26}" x2="${Q.batteryX-7}" y2="${Q.bottomY+26}"`
    +` stroke="${P.ink}" stroke-width="3"/>`
    +`<line x1="${Q.batteryX+7}" y1="${Q.bottomY-17}" x2="${Q.batteryX+7}" y2="${Q.bottomY+17}"`
    +` stroke="${P.ink}" stroke-width="5"/>`;
  if(showMark){
    s+=em118T(Q.batteryX+24,Q.bottomY-27,Q.plusRight?'＋':'−',16,
      Q.plusRight?P.red:P.blue,'middle','800');
    s+=em118T(Q.batteryX-24,Q.bottomY-27,Q.plusRight?'−':'＋',16,
      Q.plusRight?P.blue:P.red,'middle','800');
    /* 放大复核修正：标签原本在 y=495，正好压到 e85status 第一行（y=496）。 */
    s+=em118T(Q.batteryX-58,Q.bottomY+16,'直流电源',10,P.muted,'end','600');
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
function em97SolenoidFieldRigPaint(c,view){
  const F=em97Frame('solenoidField',c,view),R=F.rig,V=F.geom,A=F.em109||{probe:null},O=F.em118||{};
  const P=O.palette||EM118_SOLENOID.palette,G=O.layout||EM118_SOLENOID.layout;
  const Pr=A.probe||{x:G.probe.x,y:G.probe.y,angle:null};
  const px=em97P(V.magnetX+Pr.x*72),py=em97P(V.magnetY-Pr.y*72);
  const marks=O.marks||'all',showField=O.showField!==false,
    showCurrent=marks==='all'||marks==='current',showMark=marks==='all';
  return em97Shell('solenoidField',F,f=>{
    let s=`<g data-em97-scene="solenoidField" data-em97-pole-r="${R.poleR}" data-em97-pole-l="${R.poleL}"`
      +` data-em118-closed="${O.closed?1:0}" data-em118-dir="${O.dir}"`
      +` data-em118-marks="${marks}" data-em118-chain="${O.chainOn||0}"`
      +` data-em110-device="solenoid" data-em110-geomag="${A.geomag||'off'}"`
      +` data-em110-show-field="${A.showField||'off'}"`
      +` data-em110-probe-x="${em97P(Pr.x)}" data-em110-probe-y="${em97P(Pr.y)}">`;
    /* 先画磁感线（在装置下层），再画回路、线圈、磁针、端面与两张卡。 */
    s+=em118FieldParts(O,showMark,showField);
    s+=em118CircuitParts(O,showCurrent,showMark);
    s+=em118CoilParts(O,showCurrent,showMark,O.closed);
    s+=em118NeedleParts(O,showMark);
    s+=em118EndParts(O,showMark);
    s+=em118RuleCard(O,showMark);
    /* 109/110/111/112 节锚点全部保留：装置场青蓝虚线、地磁虚线、金色可拖磁针。 */
    s+=em97DeviceFieldParts(F,V.magnetX,V.magnetY,72);
    s+=em97ProbeParts(px,py,Pr.angle,`探测 (${em97P(Pr.x)}, ${em97P(Pr.y)})`
      +(Pr.angle===null?'':' · N 极 '+Pr.angle+'°'));
    return s+`</g>`;
  },'观察与记录',['环绕电流：'+(R.current==='ccw'?'逆时针':'顺时针'),
    '右端极性：'+R.poleR,'左端极性：'+R.poleL,'匝数：'+R.turns,
    '管内 S→N、管外 N→S','强弱只作示意，不量场强','磁感线（虚线，假想）',
    /* 第一百一十八节：观察卡也读同一份 F.em118，不另写一套读数。 */
    '电路：'+(O.closed?'通电':'断电'),
    '电流大小：'+(O.currentTag||'中等')+'（示意）',
    '管内：'+(O.core?'插入铁棒':'空气芯'),
    '小磁针：'+((O.needles||[]).length)+' 处不同位置']);
}
