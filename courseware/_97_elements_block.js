/* ---- 第九十七节续接：九全第二十章 11 套教材装置画法 ----
 * 画法只读内核 emFrame() 给出的同一份帧，不另算物理、不读全局 state。
 * 每套装置都带 data-em97-* 判据锚点；教材装置按课本器材画，不拿自创示意图顶替。 */
function em97Frame(kind,c,view){
  return (view&&view.frame)||M.emFrame(kind,(c&&c.p)||{},null);
}
function em97Steps(kind){return (M.emSteps&&M.emSteps(kind))||(M.EM_STEPS[kind]||[])}
function em97T(x,y,s,size,col,anchor,weight){return e85t(x,y,s,size,col,anchor,weight)}
function em97P(n){return e85p(n)}
function em97BarMagnet(x,y,w,h,flip,label){
  /* 与内核 emDipoleAngle 同源：默认等效 N 极在 +x（画面右）、S 极在 -x（画面左）。
     对调磁极只互换两端，绝不另给一套方向，否则磁针指向与磁体标注反着来。 */
  const nL=flip?'N':'S',nR=flip?'S':'N';
  const cL=nL==='N'?'#ef4444':'#3b82f6',bL=nL==='N'?'#991b1b':'#1e3a8a';
  const cR=nR==='N'?'#ef4444':'#3b82f6',bR=nR==='N'?'#991b1b':'#1e3a8a';
  return `<g data-em97-magnet="1" data-em97-flip="${flip?1:0}">`
    +`<rect x="${x-w/2}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="${cL}" stroke="${bL}" stroke-width="1.4"/>`
    +`<rect x="${x}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="${cR}" stroke="${bR}" stroke-width="1.4"/>`
    +`<text x="${x-w/4}" y="${y+7}" font-size="17" fill="#ffffff" text-anchor="middle" font-weight="700">${nL}</text>`
    +`<text x="${x+w/4}" y="${y+7}" font-size="17" fill="#ffffff" text-anchor="middle" font-weight="700">${nR}</text>`
    +(label?em97T(x,y+h/2+20,label,10.5,'#64748b','middle'):'')+`</g>`;
}
function em97Needle(x,y,angle,r,showPole){
  const rad=(angle||0)*Math.PI/180;
  const nx=x+r*Math.cos(rad),ny=y-r*Math.sin(rad),sx=x-r*Math.cos(rad),sy=y+r*Math.sin(rad);
  return `<g data-em97-needle="1" data-em97-needle-angle="${em97P(angle||0)}">`
    +`<circle cx="${x}" cy="${y}" r="4" fill="#334155"/>`
    +`<line x1="${sx}" y1="${sy}" x2="${nx}" y2="${ny}" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>`
    +`<line x1="${sx}" y1="${sy}" x2="${x}" y2="${y}" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round"/>`
    +(showPole?em97T(nx+11*Math.cos(rad),ny-11*Math.sin(rad),'N',10,'#b91c1c','middle','700'):'')
    +`</g>`;
}
/* 磁感线：假想曲线，只画方向箭头，不画成物质在流动，也不作场强定量标尺。 */
function em97FieldLines(x,y,w,h,flip){
  const dir=flip?-1:1;let s=`<g data-em97-field-lines="1" data-em97-flip="${flip?1:0}"`
    +` data-em111-field="1" data-em111-lines-n="5">`;
  for(let i=-2;i<=2;i++){
    const off=i*26,endX=x-w/2*dir,startX=x+w/2*dir;
    s+=`<path d="M ${startX} ${y+off*0.35} Q ${x} ${y+off*1.6+ (i%2?18:-18)} ${endX} ${y+off*0.35}"`
      +` fill="none" stroke="#0e7490" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.8"`
      +` data-em111-field-line="1"/>`;
    s+=`<polygon points="${x-9*dir},${y+off*1.2} ${x+9*dir},${y+off*1.2-5} ${x+9*dir},${y+off*1.2+5}" fill="#0e7490" opacity="0.85"/>`;
  }
  return s+`</g>`;
}
function em97Filings(x0,y0,cols,rows,dx,dy,u,angleOf){
  let s=`<g data-em97-filings="1" data-em97-filings-u="${em97P(u==null?1:u)}">`;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=x0+i*dx,y=y0+j*dy,a=angleOf(i,j)*(u==null?1:u)+(1-(u==null?1:u))*((i*7+j*13)%90-45);
    const rad=a*Math.PI/180,L=11;
    s+=`<line x1="${em97P(x-L*Math.cos(rad))}" y1="${em97P(y+L*Math.sin(rad))}"`
      +` x2="${em97P(x+L*Math.cos(rad))}" y2="${em97P(y-L*Math.sin(rad))}"`
      +` stroke="#64748b" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`;
  }
  return s+`</g>`;
}
function em97NeedleArray(x0,y0,cols,rows,dx,dy,angle,showPole){
  let s=`<g data-em97-needle-array="1">`;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)s+=em97Needle(x0+i*dx,y0+j*dy,angle,9,showPole!==false);
  return s+`</g>`;
}
function em97Solenoid(x,y,w,h,turns,current,label){
  const n=Math.min(16,Math.max(4,turns||8));
  let s=`<g data-em97-solenoid="1" data-em97-turns="${n}" data-em97-current="${current}">`;
  s+=`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="8" fill="#f8fafc" stroke="#94a3b8"/>`;
  for(let i=0;i<n;i++){
    const cx=x-w/2+(i+0.5)*w/n;
    s+=`<ellipse cx="${cx}" cy="${y}" rx="${em97P(w/n*0.42)}" ry="${h/2-6}" fill="none" stroke="#b45309" stroke-width="2.4"/>`;
    s+=`<text x="${cx}" y="${y-h/2-5}" font-size="9" fill="#b45309" text-anchor="middle">${current==='ccw'?'⊙':'⊗'}</text>`;
  }
  if(label)s+=em97T(x,y+h/2+19,label,10.5,'#64748b','middle');
  return s+`</g>`;
}
/* 第一百一十一节：磁感线统一用虚线，且每条线上画一个方向箭头。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕「磁感线是假想的，实际并不存在，
 *  磁感线用虚线画」「磁感线都是从磁体的北极出来，回到南极，每一条磁感线上画一箭头表示方向」。
 * 〔厂商作品源码·seesciencelab.com，中〕参考站反而用实线带箭头，这里按教材配套规矩与 ken哥 要求统一虚线。
 * 五条虚线画在 U 形两臂之间的背景层，真实器材（导线/线圈/换向器）仍画在它上面。 */
function em97GapFieldLines(x,y,h,poleUp){
  const down=poleUp==='Nup',c='#0e7490';
  let s=`<g data-em111-field="1" data-em111-pole="${poleUp}" data-em111-lines-n="5">`;
  for(let i=-2;i<=2;i++){
    const lx=x+i*38,y1=y-h/2+16,y2=y+h/2-16,my=y+(down?18:-18);
    s+=`<line x1="${em97P(lx)}" y1="${em97P(y1)}" x2="${em97P(lx)}" y2="${em97P(y2)}"`
      +` stroke="${c}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.62"`;
    s+=` data-em111-field-line="1" data-em111-dir="${down?'N2S':'S2N'}"/>`;
    /* 箭头只表示方向，不表示磁场在流动，也不作场强定量标尺。 */
    s+=`<polygon points="${em97P(lx-5)},${em97P(my+(down?-5:5))} ${em97P(lx+5)},${em97P(my+(down?-5:5))} `
      +`${em97P(lx)},${em97P(my+(down?6:-6))}" fill="${c}" opacity="0.8"/>`;
  }
  return s+`</g>`;
}
/* labelY 可让某一课把标注挪到磁体上方空白处，避免挤在粗描边与底部说明之间。 */
function em97Horseshoe(x,y,poleUp,gap,showLabel,labelY){
  const up=poleUp==='Nup'?['N','#ef4444','#991b1b']:['S','#3b82f6','#1e3a8a'];
  const dn=poleUp==='Nup'?['S','#3b82f6','#1e3a8a']:['N','#ef4444','#991b1b'];
  const h=gap||150;
  let s=`<g data-em97-horseshoe="1" data-em97-pole="${poleUp}">`;
  s+=`<path d="M ${x-110} ${y-h/2-34} L ${x+110} ${y-h/2-34} L ${x+110} ${y+h/2+34} L ${x-110} ${y+h/2+34} Z"`
    +` fill="none" stroke="#475569" stroke-width="26" stroke-linejoin="round"/>`;
  s+=`<rect x="${x-84}" y="${y-h/2-30}" width="76" height="24" rx="3" fill="${up[1]}" stroke="${up[2]}"/>`
    +`<text x="${x-46}" y="${y-h/2-12}" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">${up[0]}</text>`;
  s+=`<rect x="${x+8}" y="${y+h/2+6}" width="76" height="24" rx="3" fill="${dn[1]}" stroke="${dn[2]}"/>`
    +`<text x="${x+46}" y="${y+h/2+24}" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">${dn[0]}</text>`;
  /* 第一百一十一节：凡画磁场处都要标出来；方向跟着磁极控件变，不再永远写 N → S。
   * 「画面标注」选「都不标」时，这行字与虚线一起收起（参考站 labels 显示复选）。 */
  if(showLabel!==false)
    s+=em97T(x,labelY||y+h/2+58,`磁感线（虚线，假想）：${poleUp==='Nup'?'竖直方向 N → S':'竖直方向 S → N'}`,
      10,'#64748b','middle');
  return s+`</g>`;
}
function em97Meter(x,y,angle,label){
  let s=`<g data-em97-meter="1" data-em97-meter-angle="${em97P(angle||0)}">`;
  s+=`<rect x="${x-62}" y="${y-58}" width="124" height="82" rx="8" fill="#f8fafc" stroke="#475569" stroke-width="1.6"/>`;
  s+=`<path d="M ${x-46} ${y+8} A 46 46 0 0 1 ${x+46} ${y+8}" fill="none" stroke="#cbd5e1" stroke-width="2"/>`;
  s+=em97T(x,y-6,'0',10,'#64748b','middle')+em97T(x-48,y+4,'−',11,'#64748b','middle')+em97T(x+48,y+4,'+',11,'#64748b','middle');
  const rad=(90-(angle||0))*Math.PI/180;
  s+=`<line x1="${x}" y1="${y+8}" x2="${em97P(x+42*Math.cos(rad))}" y2="${em97P(y+8-42*Math.sin(rad))}"`
    +` stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>`;
  s+=`<circle cx="${x}" cy="${y+8}" r="4" fill="#334155"/>`;
  if(label)s+=em97T(x,y+42,label,10.5,'#334155','middle','600');
  return s+`</g>`;
}
/* ---- 第一百二十二节：开关公共元件（抽到元件层公共区，两课共用一份画法）----
 * ken哥「不是本身就有开关公共元件吗」：第一百二十一节与第一百零九节的 data-em109-switch
 * 是同一套开关画法各自内联了一遍，本课把它收成一行可复用的公共元件。
 * 画面锚点 data-em109-switch / data-em109-switch-on 一字不变；新增 data-em97-switch-hit
 * 只是给捕获阶段的点击接管用，不改变任何一课的物理与判据语义。 */
function em97SwitchParts(x,y,w,h,on,label){
  const W=w||56,H=h||26,pad=label?32:12;
  return `<g data-em109-switch="1" data-em109-switch-on="${on?1:0}"`
    +` data-em97-switch-hit="1" style="cursor:pointer">`
    /* 透明命中底：闸刀线与标签之间原本是空隙，正好被回路导线穿过，
     * 真人点开关中心会点到导线而不是开关；铺满整个元件包围盒后才「直接操作开关」。 */
    +`<rect x="${em97P(x)}" y="${em97P(y-pad)}" width="${em97P(W)}" height="${em97P(H+pad)}"`
    +` fill="transparent" data-em97-switch-pad="1"/>`
    +`<rect x="${em97P(x)}" y="${em97P(y)}" width="${em97P(W)}" height="${em97P(H)}" rx="4"`
    +` fill="${on?'#dcfce7':'#e2e8f0'}" stroke="#475569"/>`
    +em97T(x+W/2,y+18,on?'闭合':'断开',11,'#334155','middle','700')
    +`<line x1="${em97P(x+14)}" y1="${em97P(y-10)}"`
    +` x2="${em97P(on?x+42:x+34)}" y2="${em97P(on?y-10:y-22)}"`
    +` stroke="#475569" stroke-width="2.4"/>`
    /* 放大复核：标签正好被回路竖线穿过，垫一小块纸白底再写字，不改开关与回路位置。 */
    +(label?`<rect x="${em97P(x+W/2-24)}" y="${em97P(y-42)}" width="48" height="14" rx="3"`
      +` fill="#fffefa" opacity="0.94"/>`
      +em97T(x+W/2,y-32,label,9.5,'#64748b','middle'):'')+`</g>`;
}
function em97Battery(x,y,on,reverse){
  let s=`<g data-em97-battery="1" data-em97-on="${on?1:0}" data-em97-reverse="${reverse?1:0}">`;
  s+=`<rect x="${x-32}" y="${y-12}" width="64" height="26" rx="4" fill="${on?'#fde68a':'#e2e8f0'}" stroke="#475569"/>`;
  s+=em97T(x,y+6,on?(reverse?'−  +':'+  −'):'电源',11,'#334155','middle','700');
  s+=`<rect x="${x-14}" y="${y-34}" width="28" height="14" rx="3" fill="${on?'#34d399':'#cbd5e1'}" stroke="#334155"/>`;
  s+=em97T(x,y-24,on?'闭合':'断开',9,'#334155','middle');
  return s+`</g>`;
}
function em97Lamp(x,y,ratio){
  const on=ratio>0.08,r=18;
  return `<g data-em97-lamp="1" data-em97-lamp-ratio="${em97P(ratio||0)}">`
    +(on?`<circle cx="${x}" cy="${y}" r="${r+14}" fill="#fde68a" opacity="${em97P(0.25+0.6*(ratio||0))}"/>`:'')
    +`<circle cx="${x}" cy="${y}" r="${r}" fill="${on?'#fde68a':'#f8fafc'}" stroke="#475569" stroke-width="1.6"/>`
    +`<path d="M ${x-8} ${y+8} L ${x+8} ${y-8} M ${x-8} ${y-8} L ${x+8} ${y+8}" stroke="#b45309" stroke-width="2"/>`
    +em97T(x,y+38,'小灯泡',10,'#64748b','middle')+`</g>`;
}
function em97Arrow(x1,y1,x2,y2,col,label){
  const a=Math.atan2(y2-y1,x2-x1),L=9;
  return `<g data-em97-arrow="1"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`
    +` stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`
    +`<polygon points="${x2},${y2} ${x2-L*Math.cos(a-0.5)},${y2-L*Math.sin(a-0.5)}`
    +` ${x2-L*Math.cos(a+0.5)},${y2-L*Math.sin(a+0.5)}" fill="${col}"/>`
    +(label?em97T((x1+x2)/2,(y1+y2)/2-9,label,10.5,col,'middle','600'):'')+`</g>`;
}
/* 通用壳：标题、教材步骤条、装置、右侧观察卡、状态行、示意量免责，十一课共用一份版式。 */
function em97Shell(kind,F,body,cardTitle,cardLines,stepKey){
  const R=F.rig,V=F.geom,steps=em97Steps(kind);
  const cur=stepKey||R.step||'';
  let s=`<g data-em97-rig="1" data-em97-kind="${kind}" data-em97-step="${cur}"`
    +` data-em97-phase="${F.phase}" data-em97-can-run="${R.canRun?1:0}">`;
  s+=em97T(24,32,`人教版 2024 九全 第二十章 · ${({fieldDirection:'20.1 想想做做',poleInteraction:'20.1 磁现象',
    oersted:'20.2 演示',solenoidField:'20.2 分组实验',solenoidDistribution:'20.2 实验',
    electromagnet:'20.3 电磁铁',wireForce:'20.4 演示 图 20.4-1',coilTwist:'20.4 演示 图 20.4-2/20.4-5',
    motorContinuous:'20.4 想想做做/换向器',inductionCondition:'20.6 实验',handGenerator:'20.6 发电机'})[kind]}`,16,'#1e293b','','700');
  s+=em97T(24,54,'按教材步骤一步一步做：先猜 → 记这一组 → 自己写结论；装置按课本器材画',11,'#64748b');
  if(steps.length)s+=e85steps(steps.slice(0,5),cur,66);
  s+=body(F);
  /* 第一百二十三节：本课教材装置的通断若还没画出开关，通用壳在右侧观察卡下方空白
   * 补一个公共开关元件（与 122 节完全同一份 em97SwitchParts 画法与命中锚点）；
   * 由 EM123_OPS 配置表按课声明，壳里不写实验名，也不新增物理参数。 */
  const O123=(M&&M.EM123_OPS)||null;
  if(O123&&O123.ops[kind]&&O123.ops[kind].via==='slot'){
    const sl=O123.slot;
    s+=em97SwitchParts(sl.x,sl.y,sl.w,sl.h,
      M.em123Closed?M.em123Closed(kind,F.params):false,O123.ops[kind].label);
  }
  s+=e85card(V.panelX,V.panelY,V.panelW,Math.min(330,64+(cardLines||[]).length*18),
    cardTitle||'这一组要看什么',(cardLines||[]).map(x=>String(x).slice(0,28)),'blue');
  s+=e85status(F)+e85notice(M.EM_DEMO);
  return s+'</g>';
}
/* ① 研究磁场的方向：条形磁体 + 磁感线／铁屑／小磁针阵列 + 可拖动探测点的小磁针 */
/* 第一百零九节：参考站 field.js 的中点法追踪结果由内核帧给，元件层只把示意坐标换成像素，
 * 不自算场方向。铁屑／小磁针阵列也读同一份 F.em109.grid，两种显示只差有没有 N/S 标记。 */
function em97TracedLines(lines,cx,cy,scale){
  let s=`<g data-em109-lines="1" data-em109-lines-n="${lines.length}" data-em111-field="1"`
    +` data-em111-lines-n="${lines.length}">`;
  lines.forEach(pts=>{if(pts.length<2)return;
    /* 第一百一十一节：教材配套规矩「磁感线用虚线画、每条线画一箭头表示方向」。 */
    s+=`<path d="M${pts.map(p=>em97P(cx+p[0]*scale)+' '+em97P(cy-p[1]*scale)).join(' L')}"`
      +` fill="none" stroke="#0e7490" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.75"`
      +` data-em111-field-line="1"/>`;
    const mid=pts[Math.floor(pts.length/2)]||pts[0],nxt=pts[Math.floor(pts.length/2)+1]||pts[pts.length-1];
    if(mid&&nxt){
      const a=Math.atan2(-(nxt[1]-mid[1]),nxt[0]-mid[0]),mx=cx+mid[0]*scale,my=cy-mid[1]*scale;
      s+=`<polygon points="${em97P(mx+7*Math.cos(a))},${em97P(my+7*Math.sin(a))} `
        +`${em97P(mx-4*Math.cos(a)-4*Math.sin(a))},${em97P(my-4*Math.sin(a)+4*Math.cos(a))} `
        +`${em97P(mx-4*Math.cos(a)+4*Math.sin(a))},${em97P(my-4*Math.sin(a)-4*Math.cos(a))}"`
        +` fill="#0e7490" opacity="0.8"/>`;
    }
  });
  return s+`</g>`;
}
function em97GridDisplay(grid,show){
  let s=`<g data-em109-grid="1" data-em109-grid-n="${grid.length}" data-em109-grid-show="${show}">`;
  grid.forEach(g=>{
    /* 内核给的是数学角（y 向上），画布 y 向下，故取负；短线按固定长度画，不表示场强。 */
    const a=-g.a*Math.PI/180,L=show==='needles'?9:11;
    s+=`<line x1="${em97P(g.x-L*Math.cos(a))}" y1="${em97P(g.y+L*Math.sin(a))}"`
      +` x2="${em97P(g.x+L*Math.cos(a))}" y2="${em97P(g.y-L*Math.sin(a))}"`
      +` stroke="${show==='needles'?'#b91c1c':'#64748b'}" stroke-width="${show==='needles'?2:1.6}"/>`;
    if(show==='needles')s+=`<circle cx="${em97P(g.x+L*Math.cos(a))}" cy="${em97P(g.y-L*Math.sin(a))}" r="2.6" fill="#ef4444"/>`;
  });
  return s+`</g>`;
}
/* ---- 第一百一十节：参考站 magnetic-field 的蹄形磁铁／地磁场两个场景的实物形象 ----
 * 〔厂商作品页面·中〕蹄形间隙「从上臂 N 极到下臂 S 极」、地磁场画子午剖面；
 * 〔本项目工程判断·弱〕轮廓与半径是课堂示意量，地球内虚线只提示磁通闭合方向，
 * 不画成「地球里藏着一根永磁体」，也不给 μT 数值。 */
function em97HorseshoeScene(cx,cy,s,flip){
  const x0=em97P(cx-1.5*s),x1=em97P(cx-0.4*s),x2=em97P(cx+0.55*s);
  const ya=em97P(cy-0.95*s),yb=em97P(cy-0.55*s),yc=em97P(cy+0.55*s),yd=em97P(cy+0.95*s);
  const cN=flip?'#3b82f6':'#ef4444',cS=flip?'#ef4444':'#3b82f6';
  let g=`<g data-em110-scene="horseshoe" data-em110-flip="${flip?1:0}">`;
  g+=`<path d="M${x2} ${ya} L${x0} ${ya} L${x0} ${yd} L${x2} ${yd}" fill="none"`
    +` stroke="#64748b" stroke-width="26" stroke-linejoin="round" stroke-linecap="butt"/>`;
  g+=`<rect x="${em97P(cx+0.15*s)}" y="${em97P(cy-0.95*s-14)}" width="30" height="28" rx="3" fill="${cN}"/>`;
  g+=`<rect x="${em97P(cx+0.15*s)}" y="${em97P(cy+0.95*s-14)}" width="30" height="28" rx="3" fill="${cS}"/>`;
  g+=em97T(cx+0.32*s,cy-0.95*s+7,flip?'S':'N',12,'#fff','middle','700');
  g+=em97T(cx+0.32*s,cy+0.95*s+7,flip?'N':'S',12,'#fff','middle','700');
  /* 第一百一十一节：这条青蓝线表示间隙磁场方向，按教材规矩改虚线＋箭头，
   * 不能和受力 F／电流 I 那些实线箭头混成一类。 */
  const fx=cx+0.55*s,fy1=cy-0.42*s,fy2=cy+0.42*s;
  g+=`<line x1="${em97P(fx)}" y1="${em97P(fy1)}" x2="${em97P(fx)}" y2="${em97P(fy2)}"`
    +` stroke="#0891b2" stroke-width="2.6" stroke-dasharray="6 4" data-em111-field-line="1"/>`
    +`<polygon points="${em97P(fx)},${em97P(fy2)} ${em97P(fx-6)},${em97P(fy2-9)} `
    +`${em97P(fx+6)},${em97P(fy2-9)}" fill="#0891b2"/>`;
  /* 放大复核修正：这行字原在 cy+1.15*s，正好压在 U 形下臂的粗描边上，挪到实体下方空白。 */
  g+=em97T(cx,cy+1.45*s,'蹄形磁体：磁感线（虚线，假想）从上臂 N → 下臂 S',10.5,'#475569','middle');
  return g+`</g>`;
}
function em97EarthScene(cx,cy,s){
  const r=em97P(1.02*s);
  let g=`<g data-em110-scene="earth">`;
  g+=`<circle cx="${em97P(cx)}" cy="${em97P(cy)}" r="${r}" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>`;
  g+=`<line x1="${em97P(cx)}" y1="${em97P(cy-1.35*s)}" x2="${em97P(cx)}" y2="${em97P(cy+1.35*s)}"`
    +` stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  g+=`<path d="M${em97P(cx-0.55*s)} ${em97P(cy)} Q${em97P(cx)} ${em97P(cy-0.7*s)} ${em97P(cx+0.55*s)} ${em97P(cy)}"`
    +` fill="none" stroke="#60a5fa" stroke-width="1.6" stroke-dasharray="4 4"/>`;
  g+=em97T(cx,cy-1.42*s,'地理北极',10.5,'#1e3a8b','middle','700');
  g+=em97T(cx,cy+1.48*s,'地理南极',10.5,'#1e3a8b','middle','700');
  g+=em97T(cx,cy+1.78*s,'地磁场子午剖面（定性拓展，不是教材演示实验）',10,'#64748b','middle');
  return g+`</g>`;
}
/* 参考站 oersted-solenoid 的「直接拖动磁针」「叠加地磁」「显示装置磁感线」共用零件。 */
function em97ProbeParts(px,py,angle,label,anchor){
  let g=`<g data-em110-probe="1">`;
  g+=`<circle cx="${px}" cy="${py}" r="22" fill="none" stroke="#f59e0b" stroke-width="2.4"`
    +` data-em109-handle="1" style="cursor:grab"/>`;
  g+=`<circle cx="${px}" cy="${py}" r="22" fill="transparent" data-em109-hit="1"/>`;
  if(angle!==null&&angle!==undefined)g+=em97Needle(px,py,angle,17,true);
  else g+=em97T(px,py+4,'没有确定方向',9,'#b91c1c','middle');
  g+=em97T(px+30,py-26,label,10,'#92400e','','600');
  if(anchor)g+=anchor;
  return g+`</g>`;
}
function em97DeviceFieldParts(F,cx,cy,s){
  const A=F.em109||{},d=(A.deviceLines||[])[0];
  let g=`<g data-em110-device="1" data-em110-geomag="${A.geomag||'off'}"`
    +` data-em110-show-field="${A.showField||'off'}" data-em111-field="1">`;
  if(A.showField==='on'&&d){
    const x=cx+d.x*s,y=cy-d.y*s,a=-d.a*Math.PI/180,L=52;
    /* 放大复核修正：这里原来还写一行「装置磁场方向（青蓝，示意）」，
     * 与探针标签、装置标题挤在同一条线上；箭头本身已是青蓝虚线，观察卡里另有说明。 */
    g+=`<line x1="${em97P(x-L*Math.cos(a))}" y1="${em97P(y+L*Math.sin(a))}"`
      +` x2="${em97P(x+L*Math.cos(a))}" y2="${em97P(y-L*Math.sin(a))}"`
      +` stroke="#0891b2" stroke-width="2.6" stroke-dasharray="6 4"`
      +` data-em110-field-line="1" data-em111-field-line="1"/>`;
  }
  /* 放大复核修正：箭头原在 (140,420)，标签正好压在电源「闭合／断开」上，挪到右下空白。
   * 第一百一十一节：地磁也是磁场，同样改成虚线＋箭头并保留「地磁（示意，指北）」标注。 */
  if(A.geomag==='on')g+=`<line x1="590" y1="430" x2="590" y2="392"`
    +` stroke="#16a34a" stroke-width="2.6" stroke-dasharray="6 4" data-em111-field-line="1"/>`
    +`<polygon points="590,392 585,401 595,401" fill="#16a34a"/>`
    +em97T(590,384,'地磁（示意，指北）',9.5,'#16a34a','middle');
  return g+`</g>`;
}
function em97FieldDirectionRigPaint(c,view){
  const F=em97Frame('fieldDirection',c,view),R=F.rig,V=F.geom,A=F.em109||{lines:[],grid:[],probe:null};
  const px=em97P(V.magnetX+R.x*72),py=em97P(V.magnetY-R.y*72);
  return em97Shell('fieldDirection',F,f=>{
    let s=`<g data-em97-scene="fieldDirection" data-em110-scene="${R.scene||'bar'}"`
      +` data-em109-probe-x="${em97P(R.x)}"`
      +` data-em109-probe-y="${em97P(R.y)}" data-em109-show="${R.show}">`;
    if(R.show==='field')s+=em97TracedLines(A.lines,V.magnetX,V.magnetY,72);
    if(R.show==='filings'||R.show==='needles')s+=em97GridDisplay(A.grid,R.show);
    /* 第一百零九节放大复核：12 条追踪磁感线会经过磁体下沿，原来那行
     * 「条形磁体（可『对调磁极』）」灰字正好被线压住看不清；这一信息在
     * 步骤条「③ 对调磁极再探」和磁极下拉框里都有，不再叠一层字。 */
    /* 第一百一十节：三场景换实物形象，磁感线／格点／探针方向仍全读同一份 F.em109。 */
    if(R.scene==='horseshoe')s+=em97HorseshoeScene(V.magnetX,V.magnetY,72,R.flipped);
    else if(R.scene==='earth')s+=em97EarthScene(V.magnetX,V.magnetY,72);
    else s+=em97BarMagnet(V.magnetX,V.magnetY,V.barW,V.barH,R.flipped,'');
    /* 金色探针 44px 命中范围（参考 main.js 的可拖命中区），磁体内不可探测。 */
    s+=`<circle cx="${px}" cy="${py}" r="22" fill="none" stroke="#f59e0b" stroke-width="2.4" data-em97-probe="${R.probe}"`
      +` data-em109-handle="1" style="cursor:grab"/>`;
    s+=`<circle cx="${px}" cy="${py}" r="22" fill="transparent" data-em109-hit="1"/>`;
    /* 第一百一十二节放大复核：拖到画面下方说明文字一带时，针尖 N 字会压住
     * 「蹄形磁体：磁感线…」「地磁场子午剖面…」；这时候把针尖字母收起。
     * 角度与坐标并没有丢：观察卡「N 极指向」与工具条都读同一份内核帧。 */
    s+=em97Needle(px,py,F.needleAngle,17,R.y>-1.0);
    /* 第一百一十二节：磁针能真人拖到任意点后，别再只写「A 点」；坐标与角度统一由
     * 观察卡「当前 (x, y) · 快捷 A」「N 极指向」与工具条给（同一份 R.x/R.y），
     * 针旁不再挂跟着拖的文字标签——144 组位置扫描里长/短标签都会压到静态说明。 */
    /* 第一百一十一节：三种场景都把「这是磁感线、用虚线画、是假想的」标在画面上。 */
    const note={bar:'磁感线（虚线，假想）：箭头只表示方向，不是磁场在流动',
      horseshoe:'磁感线（虚线，假想）：间隙里从上臂 N 极指向下臂 S 极，不沿 U 形实体轮廓走',
      earth:'磁感线（虚线，假想）：地磁场是定性拓展场景，赤道附近 N 端向上'}[R.scene||'bar'];
    s+=em97T(24,458,R.show==='filings'?'铁屑只显形状、没有 N/S 标记，单凭铁屑定不了方向':note,11,'#0e749e');
    return s+`</g>`;
  },'观察与记录',['当前 ('+Number(R.x).toFixed(2)+', '+Number(R.y).toFixed(2)+') · 快捷 '+R.probe,
    'N 极指向：'+F.needleAngle+'°（示意）',
    '场景：'+({bar:'条形磁体',horseshoe:'蹄形磁体',earth:'地磁场（拓展）'})[R.scene||'bar'],
    '显示：'+({field:'磁感线',filings:'铁屑朝向',needles:'小磁针阵列'})[R.show],
    '磁极：'+(R.flipped?'已对调':'原来'),'每点都可对调磁极再记一组']);
}
/* ② 磁极间相互作用：两块条形磁体，悬挂那块随排斥/吸引偏转 */
function em97PoleInteractionRigPaint(c,view){
  const F=em97Frame('poleInteraction',c,view),R=F.rig,V=F.geom;
  const gap=R.gap==='near'?34:92,cx=V.magnetX+130+gap;
  return em97Shell('poleInteraction',F,f=>{
    let s=`<g data-em97-scene="poleInteraction" data-em97-pair="${R.pair}" data-em97-action="${R.action}">`;
    s+=`<line x1="${cx}" y1="150" x2="${cx}" y2="${V.magnetY-40}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>`;
    s+=em97T(cx-6,146,'悬线',9.5,'#94a3b8','end');
    s+=`<g transform="rotate(${em97P(F.swing)} ${cx} ${V.magnetY})">`
      +em97BarMagnet(cx,V.magnetY,150,44,R.pair[1]==='S','')+`</g>`;
    s+=em97T(cx,380,`悬挂磁体：${R.pair[1]} 极朝向来的一块`,10.5,'#64748b','middle');
    s+=em97BarMagnet(V.magnetX-40,V.magnetY,150,44,R.pair[0]==='S',`手持磁体：${R.pair[0]} 极靠近`);
    s+=em97Arrow(V.magnetX+40,V.magnetY-62,V.magnetX+40+(R.same?-1:1)*58,V.magnetY-62,
      R.same?'#dc2626':'#059669',R.action);
    s+=em97T(24,458,`靠近的两端：${R.pair}　现象：${R.action}　示意偏角：${F.swing}°`,11.5,'#334155');
    return s+`</g>`;
  },'观察与记录',['靠近的两端：'+R.pair,'现象：'+R.action,'距离：'+(R.gap==='near'?'较近':'较远'),
    '示意偏角：'+F.swing+'°','同名／异名各记一组']);
}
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
/* ⑤ 探究通电螺线管外部的磁场分布（第一百二十节整段重画）
 * 参考作品《探究通电螺线管磁场与电磁铁磁性强弱.html》实验一：
 *   有机玻璃板＋铁屑短线阵列、3~4 层上下对称闭合青绿虚线磁感线、N 匝立体铜色椭圆、
 *   完整供电回路（保护电阻／开关／低压直流电源＋－）、四个教材代表位置小磁针＋金色可拖探针。
 * 复用第一百一十八节已被放大复核过的 em118*Parts 与内核纯函数，元件层只读 F.em120，不另算物理。
 * 教材顺序〔配套教学设计，中偏强〕：先看铁屑显形状、放小磁针看方向，再打开磁感线核对；
 *   故默认「铁屑显示、磁感线不显示」，画面明写磁感线是假想的虚线，不是实验里长出来的。 */
function em120FilingsParts(O){
  let s=`<g data-em120-filings="1" data-em120-filings-n="${O.filings.length}"`
    +` data-em120-filings-closed="${O.closed?1:0}">`;
  O.filings.forEach(f=>{
    const rad=f.a*Math.PI/180,dx=Math.cos(rad)*f.len/2,dy=-Math.sin(rad)*f.len/2;
    s+=`<line x1="${em97P(f.x-dx)}" y1="${em97P(f.y+dy)}" x2="${em97P(f.x+dx)}" y2="${em97P(f.y-dy)}"`
      +` stroke="${O.closed?'#6a817d':'#aab4af'}" stroke-width="${O.closed?1.35:1}"`
      +` stroke-linecap="round" data-em120-filing="1" data-em120-filing-a="${em97P(f.a)}"/>`;
  });
  return s+`</g>`;
}
function em120GlassParts(O,showMark){
  const P=O.palette;
  let s=`<g data-em120-glass="1"><rect x="112" y="112" width="420" height="256" rx="10"`
    +` fill="#fbfcf9" stroke="${P.line}" stroke-width="1.4" stroke-dasharray="7 5"/>`;
  /* 放大复核：这行原长 30 字且压在铁屑网格里，短线会从字中间穿过；
   * 收短后垫一块纸白小底，与第一百一十八节磁针标签同款处理。 */
  if(showMark){
    s+=`<rect x="118" y="118" width="230" height="17" rx="4" fill="${P.surface}" fill-opacity="0.92"/>`;
    s+=em118T(122,130,'有机玻璃板 · 均匀撒铁屑，通电后轻敲',10,P.muted,'','600');
  }
  return s+`</g>`;
}
function em120ReadoutParts(O,showMark){
  const P=O.palette,A=O.probe;
  let s=`<g data-em120-readout="1" data-em120-pole-r="${O.poleR}" data-em120-pole-l="${O.poleL}"`
    +` data-em120-probe-n="${A.angle===null?'无确定方向':A.angle+'°'}">`;
  /* 放大复核：x=436,y=398 会压回路的「开关闭合」，改到右侧观察卡下方空白（与 118 定则卡同位）。 */
  s+=em118Box(636,438,290,40,5,P.surface,P.line,1);
  if(showMark){
    s+=em118T(646,456,'右端 '+(O.closed?O.poleR+' 极':'无极性')+'　左端 '+(O.closed?O.poleL+' 极':'无极性'),9,P.ink,'','700');
    s+=em118T(646,472,'探针 N 极：'+(A.angle===null?'无确定方向':A.angle+'°（示意）'),9,'#92400e','','600');
  }
  return s+`</g>`;
}
function em120OrderParts(O,showMark){
  if(!showMark)return '';
  const P=O.palette;
  /* 放大复核：x=24,y=398 会压回路的「保护电阻」，改到右侧观察卡下方空白。 */
  let s=`<g data-em120-order="1">`+em118Box(636,392,290,40,5,P.surface,P.line,1);
  s+=em118T(646,410,'教材顺序：先铁屑显形状 → 放小磁针看方向',9,P.teal,'','700');
  s+=em118T(646,426,'再打开磁感线核对（虚线、假想，不是实验长出来的）',9,P.muted,'','600');
  return s+`</g>`;
}
function em97SolenoidDistributionRigPaint(c,view){
  const F=em97Frame('solenoidDistribution',c,view),R=F.rig,V=F.geom,
    O=F.em120||{},P=O.palette||EM118_SOLENOID.palette,G=O.layout||EM118_SOLENOID.layout,
    A=F.em109||{probe:null},Pr=A.probe||{x:0,y:0,angle:null};
  const marks='all',showCurrent=true,showMark=true,
    showFieldArrow=O.showLines!==false,showField=O.showLines!==false;
  return em97Shell('solenoidDistribution',F,f=>{
    let s=`<g data-em97-scene="solenoidDistribution" data-em97-step="${R.step}"`
      +` data-em97-pole-r="${R.poleR}" data-em97-winding="${R.winding}"`
      +` data-em120-closed="${O.closed?1:0}" data-em120-show-lines="${O.showLines?1:0}"`
      +` data-em120-show-filings="${O.showFilings?1:0}" data-em120-dir="${O.dir}"`
      +` data-em120-probe-key="${O.probeKey||'right'}"`
      +` data-em110-device="solenoidDistribution" data-em110-probe-x="${em97P(Pr.x)}"`
      +` data-em110-probe-y="${em97P(Pr.y)}">`;
    /* 玻璃板与铁屑在最下层：教材第一步就是「均匀撒铁屑、通电后轻敲」。 */
    s+=em120GlassParts(O,showMark);
    s+=em120FilingsParts(O);
    /* 本课磁感线只是「画出来核对方向」，不表达强弱；118 课那句「越密＝越强」不能串过来。 */
    s+=em118FieldParts(O,showFieldArrow,showField,'磁感线（虚线，假想）· 外部 N→S');
    s+=em118CircuitParts(O,showCurrent,showMark);
    s+=em118CoilParts(O,showCurrent,showMark,O.closed);
    s+=em118NeedleParts(O,showMark);
    /* 109/110/111/112 节公共锚点：装置场青蓝虚线、金色可拖磁针（本课接 F.em120.probe）。 */
    s+=em97DeviceFieldParts(F,G.cx,G.cy,G.scale);
    const PROBE=O.probe||null,
      px=em97P(PROBE?PROBE.pix.x:V.magnetX+Pr.x*72),
      py=em97P(PROBE?PROBE.pix.y:V.magnetY-Pr.y*72),
      pa=PROBE?PROBE.angle:Pr.angle;
    s+=em120OrderParts(O,showMark);
    s+=em120ReadoutParts(O,showMark);
    s+=em97ProbeParts(px,py,pa,'');
    return s+`</g>`;
  },'观察与记录',['步骤：'+({filings:'撒铁屑通电轻敲',needles:'放小磁针看 N 极',
    reverse:'改变电流方向',rewind:'改变绕线方向'})[R.step],
    '铁屑排列：与条形磁体相似','右端极性：'+(O.closed?R.poleR:'断电不标'),
    '绕线方向：'+R.winding,'小磁针 N 极：'+(O.probe?O.probe.angle+'°（示意）':'无确定方向'),
    '铁屑能定方向吗：不能','磁感线：虚线，假想',
    '磁感线显示：'+(O.showLines?'已打开':'未打开')]);
}
/* ⑥ 探究电磁铁磁性强弱与什么因素有关（第一百二十节整段重画）
 * 参考作品《探究通电螺线管磁场与电磁铁磁性强弱.html》实验二：
 *   A／B 两台并排电磁铁（竖立铁芯＋横向椭圆绕线）、各一盒 18 枚回形针、
 *   通电后回形针被吸到铁芯下端、相对强弱示意条、中间对照分隔线、
 *   「只改一项」控制变量判定与多组对照记录（记录与按钮在宿主控件区，右栏不注入）。
 * 教材边界〔人教版 2024 九全 20.3／配套课件，强〕：转换法（吸起大头针／曲别针多少）、
 *   控制变量法（每次只改一个条件）；A 固定为教材基准组，B 是当前组，并排只是对照示意，
 *   不是教材原装置照片（教材匝数对照是把不同匝数电磁铁串联保证电流相等）。
 * 一枚回形针／一根椭圆绕线／一根铁芯都只读 F.em120，元件层不算物理。 */
function em120Clip(x,y,ang,on){
  return `<g transform="translate(${em97P(x)} ${em97P(y)}) rotate(${em97P(ang)}) scale(0.9)"`
    +` data-em120-pin="${on?1:0}"><path d="M -3 -7 L -3 5 Q -3 9 0 9 Q 4 9 4 5 L 4 -5`
    +` Q 4 -9 1 -9 Q -1 -9 -1 -5 L -1 4" fill="none"`
    +` stroke="${on?'#5d7480':'#687c83'}" stroke-width="1.7" stroke-linecap="round"/></g>`;
}
function em120UnitParts(O,side,U,lift){
  const P=O.palette,L=O.layout,cx=side==='a'?L.a:L.b,
    core=U.core,col=core==='wood'?P.wood:core==='copper'?P.copperBar:P.iron,
    line=core==='wood'?P.woodLine:core==='copper'?P.copperBarLine:P.ironLine,
    n=U.turns==='many'?16:8,closed=O.closed;
  let s=`<g data-em120-unit="${side}" data-em120-unit-current="${U.current}"`
    +` data-em120-unit-turns="${U.turns}" data-em120-unit-core="${U.core}"`
    +` data-em120-unit-pins="${U.pins}">`;
  /* 放大复核：原来 126/146 与顶部标题挤在一行，下移并让条件贴着铁芯上沿。 */
  s+=em118T(cx,136,side.toUpperCase()+' · 吸起 '+U.pins+' 枚（示意）',12,P.ink,'middle','700');
  s+=em118T(cx,152,U.tag,9.5,P.muted,'middle','600');
  /* 竖立铁芯（教材：木棒／铜棒／铁棒插入塑料管），外绕 N 匝铜线。 */
  s+=`<rect x="${cx-L.coreW/2}" y="${L.coreTop}" width="${L.coreW}"`
    +` height="${L.coreBottom-L.coreTop}" rx="6" fill="${col}" stroke="${line}" stroke-width="1.3"`;
  s+=` data-em120-core="${core}"/>`;
  for(let i=0;i<n;i++){
    const y=L.coreTop+22+i*((L.coreBottom-L.coreTop-44)/(n-1));
    s+=`<ellipse cx="${cx}" cy="${em97P(y)}" rx="${L.coilRx}" ry="${L.coilRy}" fill="none"`
      +` stroke="${closed?P.copper:'#9ca9a4'}" stroke-width="2.2" data-em120-turn="1"/>`;
  }
  /* 一盒回形针：通电后前 U.pins 枚从托盘移到铁芯下端（lift 用 F.phase 与吸起动画同源）。 */
  const M=(O.ranges&&O.ranges.maxPins)||18;
  for(let i=0;i<M;i++){
    const bx=cx+(i%9-4)*13,by=L.trayY+Math.floor(i/9)*12,
      ax=cx+(i%6-2.5)*10,ay=L.coreBottom+14+Math.floor(i/6)*16,
      on=i<U.pins;
    s+=em120Clip(bx+(ax-bx)*(on?lift:0),by+(ay-by)*(on?lift:0),
      (i%3-1)*9+(closed?0:12),on);
  }
  s+=`<rect x="${cx-72}" y="${L.trayY+18}" width="144" height="7" rx="3.5" fill="#e6e9e5"/>`;
  /* 放大复核：原来 y=444 与 y=440 的相对强弱示意条重叠，收短上移到 435。 */
  s+=em118T(cx,L.trayY+31,'回形针（教材：大头针／曲别针）',9,P.muted,'middle','600');
  /* 相对强弱只给三格示意，不给数值、不给 B/μT/相对强度读数。 */
  const bars=U.pins===0?0:U.pins<7?1:U.pins<13?2:3;
  s+=`<g data-em120-bars="${side}" data-em120-bars-n="${bars}">`;
  s+=`<rect x="${cx-L.barW/2}" y="${L.barY}" width="${L.barW}" height="8" rx="4" fill="#e5e8e4"/>`;
  for(let i=0;i<3;i++)s+=`<rect x="${cx-L.barW/2+i*46}" y="${L.barY}" width="42" height="8"`
    +` rx="4" fill="${i<bars?(bars===3?P.red:P.teal):'#e5e8e4'}" data-em120-bar="${i<bars?1:0}"/>`;
  s+=`</g>`;
  return s+`</g>`;
}
function em120CompareParts(O){
  const P=O.palette,C=O.compare,valid=C.valid,ok=C.kind!=='multi';
  let s=`<g data-em120-compare="1" data-em120-compare-valid="${valid?1:0}"`
    +` data-em120-compare-kind="${C.kind}" data-em120-compare-diffs="${C.diffs.join('、')}">`;
  s+=em118Box(24,456,596,26,5,ok?P.mint:'#fae6e1',ok?P.teal:P.red,1.4);
  s+=em118T(34,474,(ok?'控制变量法 · ':'不能下结论 · ')+C.text,9.5,
    ok?'#205e59':'#8d4b43','','700');
  return s+`</g>`;
}
function em97ElectromagnetRigPaint(c,view){
  const F=em97Frame('electromagnet',c,view),R=F.rig,V=F.geom,
    O=F.em120||{},P=O.palette||EM118_SOLENOID.palette;
  const lift=em97P(F.phase===undefined?1:F.phase);
  return em97Shell('electromagnet',F,f=>{
    let s=`<g data-em97-scene="electromagnet" data-em97-core="${R.core}" data-em97-pins="${F.pins}"`
      +` data-em120-closed="${O.closed?1:0}" data-em120-compare-kind="${O.compare?O.compare.kind:'same'}"`
      +` data-em120-pins-a="${O.pinsA||0}" data-em120-pins-b="${O.pinsB||0}">`;
    s+=em118T(322,112,'同一盒回形针 · 同时通电 · 直接比数量（A 是教材基准组，B 是当前组）',
      11,P.ink,'middle','700');
    /* 中间虚线把两组条件分开，呼应参考页的 A／B 对照布局。 */
    s+=`<line x1="322" y1="120" x2="322" y2="452" stroke="${P.line}" stroke-width="1"`
      +` stroke-dasharray="4 6" data-em120-divider="1"/>`;
    s+=em120UnitParts(O,'a',O.a||{current:'small',turns:'few',core:'iron',pins:0,tag:''},lift);
    s+=em120UnitParts(O,'b',O.b||{current:'small',turns:'few',core:'iron',pins:0,tag:''},lift);
    if(O.compare)s+=em120CompareParts(O);
    return s+`</g>`;
  },'观察与记录',['只改了：'+({base:'基准组',current:'电流',turns:'匝数',core:'插入的棒'})[F.params.step],
    'A（基准）：'+(O.a?O.a.tag:''),'B（当前）：'+(O.b?O.b.tag:''),
    'A 吸起：'+(O.pinsA||0)+' 枚（示意）','B 吸起：'+(O.pinsB||0)+' 枚（示意）',
    /* 观察卡给学生看，不写内核自带的 same/current 这类代号，翻成教材说法。 */
    '对照判定：'+(O.compare?(O.compare.kind==='multi'?'同时改了多项，不能下结论':
      O.compare.kind==='same'?'条件相同，可作对照起点':'只改'+O.compare.diffs[0]):'—'),
    '方法：转换法＋控制变量法','每次只改一个条件']);
}
/* ⑦ 通电导线在磁场中受力：蹄形磁体、导轨、导线 ab 沿导轨移动 */
function em97WireForceRigPaint(c,view){
  const F=em97Frame('wireForce',c,view),R=F.rig,V=F.geom;
  return em97Shell('wireForce',F,f=>{
    let s=`<g data-em97-scene="wireForce" data-em97-move="${R.move}" data-em97-dir="${R.dir}">`;
    s+=em97GapFieldLines(350,290,130,R.field);
    s+=em97Horseshoe(350,290,R.field,130);
    s+=`<line x1="230" y1="230" x2="520" y2="230" stroke="#64748b" stroke-width="5"/>`;
    s+=`<line x1="230" y1="350" x2="520" y2="350" stroke="#64748b" stroke-width="5"/>`;
    /* 第一百二十二节追问连带修正：linkKeys 补 field 后 `?exp=wireForce&field=Sup` 真还原，
     * 导线 ab 向左移时 'a' 字母会与这条标签相压；抬到 196 的空白，两个磁极态都不撞。 */
    s+=em97T(228,196,'两根金属导轨',9.5,'#64748b');
    const x=350+F.abX;
    s+=`<g data-em97-ab="1" data-em97-ab-x="${em97P(F.abX)}"><line x1="${em97P(x)}" y1="230" x2="${em97P(x)}" y2="350"`
      +` stroke="#b45309" stroke-width="8" stroke-linecap="round"/>`
      +em97T(x-14,224,'a',11,'#92400e','middle','700')+em97T(x-14,368,'b',11,'#92400e','middle','700')+`</g>`;
    /* 第一百一十一节审核修正：受力箭头画在导轨之间、导线 ab 的高度，别和蹄形下方的磁感线标注挤成一行。 */
    if(R.dir)s+=em97Arrow(350,290,350+F.abX,290,'#dc2626','受力 F');
    s+=em97Battery(150,412,R.power==='on',R.current==='b');
    s+=em97T(24,458,`电流${R.current==='a'?'a→b':'b→a'}、磁感线${R.field==='Nup'?'N 极在上':'S 极在上'}：导线 ab ${R.move}`,
      11.5,'#0e749e');
    return s+`</g>`;
  },'观察与记录',['电流方向：'+(R.current==='a'?'a→b':'b→a'),
    '磁感线方向：'+(R.field==='Nup'?'N 极在上':'S 极在上'),
    '导线运动：'+R.move,'电源：'+(R.power==='on'?'接通':'断开'),
    '示意受力：'+R.force,'只对调一个再看一次']);
}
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
/* ⑪ 研究手摇发电机：按用户给的作品把「表现」搬过来（第一百一十四节）。
 * 〔外部作品源码·用户提供的《手摇切割磁感应线发电实验.html》，中〕labGeometry()／coilPoints()／
 *   drawMagnet()／drawCoil()／drawShaftAndCrank()：淡粉 N 与淡蓝 S 两块磁极板、五条由左向右的
 *   水平磁场线、随转角透视变化的铜色立体线圈、A/B 两条亮铜有效边、转轴与集流环、虚线摇柄轨迹、
 *   橙色「摇」柄，以及纸白底＋墨绿字＋青绿方向的配色层级。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想的、用虚线画、每条画一箭头表示方向；
 *   参考作品用实线带箭头，这里按教材配套规矩与 ken哥 要求统一虚线，并明写「磁感线（虚线，假想）」。
 * 〔拓展，不要求初中掌握〕参考页的「B：由左向右」「中性面」「磁通量」「i = 0」「有效边速度 ⊥ B」
 *   一律不搬；方向改写成「由左向右（示意）」，电流换向仍只用教材定性说法。
 * 〔本项目工程判断·弱〕像素按本课件 930×560 画布重排，几何由 EM113_RIG 配置表给、
 *   A/B 四点由内核 em113CoilPoints() 算，画法只读 F.em113，不另算物理。 */
function em97HandGeneratorRigPaint(c,view){
  const F=em97Frame('handGenerator',c,view),R=F.rig,A=F.em113||{};
  const G=M.EM113_CRANK||{},Q=A.rig||M.EM113_RIG||{},P=Q.palette;
  const C=A.coil||M.em113CoilPoints(F.coilAngle,Q);
  const ang=F.coilAngle*Math.PI/180;
  const hx=em97P(G.cx+G.r*Math.cos(ang)),hy=em97P(G.cy-G.r*Math.sin(ang));
  const swapped=A.pole==='Sup',left=swapped?'S':'N',right=swapped?'N':'S';
  const lFill=swapped?P.sFill:P.nFill,rFill=swapped?P.nFill:P.sFill;
  const lInk=swapped?P.blue:P.red,rInk=swapped?P.red:P.blue;
  return em97Shell('handGenerator',F,f=>{
    let s=`<g data-em97-scene="handGenerator" data-em97-load="${R.load}" data-em97-speed="${R.speed}"`
      +` data-em97-coil-angle="${em97P(F.coilAngle)}" data-em113-crank="${em97P(A.crank||0)}"`
      +` data-em113-closed="${A.closed===false?0:1}" data-em113-dir="${A.dir||0}"`
      +` data-em114-rig="1" data-em114-pole="${A.pole||'Nup'}">`;
    /* 纸白实验台：装置区与右栏的观察卡／曲线／因果链分开，不再是一堆灰字压在深灰磁体上。 */
    s+=`<rect x="20" y="96" width="606" height="390" rx="12" fill="${P.paper}" stroke="#e6e9df" data-em114-paper="1"/>`;
    s+=em97T(Q.cx,116,'线圈在磁场中转动',15,P.ink,'middle','700');
    s+=em97T(Q.cx,136,`磁感线（虚线，假想）：${swapped?'由右向左':'由左向右'}`,11,P.muted,'middle');
    /* 两块磁极板：淡粉 N／淡蓝 S，大号磁极字＋「磁极」小字，对调磁极时颜色与字一起换。 */
    const pole=(r,label,ink,fill)=>`<g data-em114-pole-plate="${label}">`
      +`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="9" fill="${fill}" stroke="${ink}" stroke-width="1.5"/>`
      +em97T(r.x+r.w/2,r.y+r.h/2-4,label,30,ink,'middle','800')
      +em97T(r.x+r.w/2,r.y+r.h/2+30,'磁极',11,P.muted,'middle')+`</g>`;
    s+=pole(Q.magnets.left,left,lInk,lFill)+pole(Q.magnets.right,right,rInk,rFill);
    /* 五条水平磁感线：教材配套规矩用虚线，每条一个方向箭头；方向随磁极对调翻转。 */
    s+=`<g data-em111-field="1" data-em111-pole="${A.pole||'Nup'}" data-em114-field="1">`;
    for(let k=-2;k<=2;k++){
      const y=Q.cy+k*Q.field.gap,x1=Q.field.x1,x2=Q.field.x2;
      s+=`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${P.field}" stroke-width="1.6"`
        +` stroke-dasharray="6 4" data-em111-field-line="1" data-em111-dir="${swapped?'S2N':'N2S'}"/>`;
      const ax=swapped?x1+10:x2-10,d=swapped?-1:1;
      s+=`<polygon points="${ax},${y-5} ${ax},${y+5} ${ax+8*d},${y}" fill="${P.field}" opacity="0.9"/>`;
    }
    s+=`</g>`;
    /* 立体铜色线圈：四个角全由内核同一帧的转角算好，粗铜描边＋A/B 两条亮铜有效边。 */
    const a=C.A,b=C.B;
    s+=`<g data-em114-coil="1" data-em114-coil-angle="${em97P(F.coilAngle)}">`
      +`<path d="M${a.x} ${a.top} L${b.x} ${b.top} L${b.x} ${b.bottom} L${a.x} ${a.bottom} Z"`
      +` fill="none" stroke="${P.copper}" stroke-width="6" stroke-linejoin="round"/>`
      +`<path d="M${a.x} ${a.top} L${a.x} ${a.bottom} M${b.x} ${b.top} L${b.x} ${b.bottom}"`
      +` fill="none" stroke="${P.copperLight}" stroke-width="3" data-em114-sides="1"/>`+`</g>`;
    s+=em97T(a.x+(a.x>Q.cx?12:-12),a.top-12,'A',12,P.ink,'middle','800');
    s+=em97T(b.x+(b.x>Q.cx?12:-12),b.bottom+14,'B',12,P.ink,'middle','800');
    /* 〔教材配套教学设计·中偏强〕两条有效边切割方向不同，电流方向每半圈反一次；只标方向不给数值。 */
    if(A.dir){
      const col=A.dir>0?P.red:P.blue;
      s+=em97Arrow(a.x,a.y+(A.dir>0?30:-30),a.x,a.y+(A.dir>0?-30:30),col)
        +em97Arrow(b.x,b.y+(A.dir>0?-30:30),b.x,b.y+(A.dir>0?30:-30),col);
    }
    /* 审核修正：线圈转到最大展开时 B 标注会落到 x≈224，标签左移别和它挤在一行。 */
    s+=em97T(150,352,'线圈有效边 A / B',11,P.muted,'middle','600');
    /* 转轴与集流环：教材装置的「转子经电刷接负载」这一层不能省。 */
    s+=`<g data-em113-shaft="1"><line x1="${Q.cx}" y1="${Q.shaft.top}" x2="${Q.cx}" y2="${Q.shaft.bottom}"`
      +` stroke="${P.shaft}" stroke-width="5"/></g>`;
    s+=`<g data-em113-rings="1">`
      +Q.ringY.map(y=>`<ellipse cx="${Q.cx}" cy="${y}" rx="15" ry="5" fill="none" stroke="#a66f42" stroke-width="4"/>`).join('')
      +`</g>`;
    s+=em97T(Q.cx+22,Q.ringY[0]+4,'转轴与集流环',11,P.muted);
    /* 导线、开关与三种负载：都画在磁极板下方的空白里，不再挤在磁体右臂上。 */
    s+=`<path d="M${Q.cx} ${Q.ringY[1]} H${Q.sw} V410 H508" fill="none" stroke="#94a3b8" stroke-width="2" data-em114-wire="1"/>`;
    const sw=A.closed!==false;
    /* 第一百二十三节：教材装置的开关闭环就在画面里，用公共开关元件命中锚点包一层，
     * 点它直接改 state.p.closed，由 _123_ops_block.js 统一接管；不新增器材、不改画法。 */
    s+=`<g data-em97-switch-hit="1" data-em123-switch="1" style="cursor:pointer">`
      +`<rect x="${Q.sw-14}" y="380" width="74" height="64"`
      +` fill="transparent" data-em97-switch-pad="1"/>`
      +`<line x1="${Q.sw}" y1="400" x2="${Q.sw}" y2="${sw?400:390}" stroke="${sw?P.teal:P.red}" stroke-width="3"/>`
      +em97T(Q.sw,432,sw?'开关闭合':'开关断开',10,sw?P.teal:P.red,'middle','600')
      +`</g>`;
    if(R.load==='lamp')s+=em97Lamp(Q.load.x,Q.load.y,sw?F.lampRatio:0);
    if(R.load==='meter')s+=em97Meter(Q.load.x,Q.load.y,sw?F.current*22:0,'灵敏电流计');
    if(R.load==='leds'){
      s+=`<g data-em97-leds="1">`
        +`<circle cx="510" cy="395" r="13" fill="${sw&&F.current>0.05?'#f87171':'#f8fafc'}" stroke="#991b1b" stroke-width="2"/>`
        +`<circle cx="570" cy="395" r="13" fill="${sw&&F.current<-0.05?'#34d399':'#f8fafc'}" stroke="#065f46" stroke-width="2"/>`
        +em97T(540,435,'两个反向并联的二极管',10,P.muted,'middle')+`</g>`;
    }
    /* 摇柄：虚线轨迹圆、中心轴、可拖橙色「摇」柄；相位与线圈转角同源。 */
    s+=`<g data-em113-crank-group="1" data-em113-crank-angle="${em97P(A.crank||0)}">`
      +`<circle cx="${G.cx}" cy="${G.cy}" r="${G.r}" fill="none" stroke="${P.track}" stroke-width="1.6" stroke-dasharray="5 6"/>`
      +`<line x1="${G.cx}" y1="${G.cy}" x2="${hx}" y2="${hy}" stroke="#516b65" stroke-width="7" stroke-linecap="round"/>`
      +`<circle cx="${G.cx}" cy="${G.cy}" r="10" fill="#37564f"/>`
      +`<circle cx="${hx}" cy="${hy}" r="15" fill="${P.peach}" stroke="#9a633e" stroke-width="2" data-em113-handle="1"/>`
      +em97T(hx,hy+4,'摇',12,'#6d4228','middle','800')
      +`<circle cx="${hx}" cy="${hy}" r="${G.hitR}" fill="transparent" data-em113-hit="1" style="cursor:grab"/></g>`;
    s+=em97T(G.cx,482,'抓住橙色摇柄转一转（也可按 ← →）',11,P.teal,'middle','700');
    /* 〔外部作品源码·中〕电流随时间曲线：只画正负方向，不给 A／s／刻度数值。 */
    const T=G.trace,zero=Number(A.traceZero||380),tx=Number(A.traceX||660),tw=Number(A.traceW||246);
    s+=`<g data-em113-trace="1" data-em113-trace-n="${A.traceN||0}">`
      +`<rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="8" fill="${P.paper}" stroke="#cbd5e1"/>`
      +em97T(T.x+12,T.y+20,'电流方向随时间变化（示意，不是实测数据）',10,P.ink,'','700')
      +`<line x1="${tx}" y1="${zero}" x2="${tx+tw}" y2="${zero}" stroke="#94a3b8" stroke-width="1.2"/>`
      +em97T(T.x+6,T.y+50,'正',9,P.red)+em97T(T.x+6,T.y+96,'反',9,P.blue)
      +(A.tracePoints?`<polyline points="${A.tracePoints}" fill="none" stroke="${P.teal}" stroke-width="2" data-em113-trace-line="1"/>`:'')
      +`</g>`;
    /* 五段因果链：手摇输入机械能 → 切割 → 产生感应电流 → 灯泡发光/指针摆动。 */
    const ch=A.chain||{},on=G.chain.map((_,i)=>[ch.motion,ch.cut,ch.emf,ch.current,ch.output][i]);
    s+=`<g data-em113-chain="1" data-em113-chain-on="${on.filter(Boolean).length}">`;
    G.chain.forEach((t,i)=>{
      const x=648+i*56;
      s+=`<rect x="${x}" y="442" width="52" height="22" rx="5" fill="${on[i]?'#cfe7da':'#f1f5f9'}" stroke="${on[i]?P.teal:'#cbd5e1'}"/>`
        +em97T(x+26,457,t,9,on[i]?'#16584f':'#94a3b8','middle','600');});
    s+=`</g>`;
    return s+`</g>`;
  },'观察与记录',['转速：'+(R.speed==='fast'?'快':'慢'),'负载：'+R.loadName,
    '现象：'+(R.load==='lamp'?'小灯泡发光':R.load==='meter'?'指针左右摆动':'两个二极管交替发光'),
    '此刻电流（示意）：'+F.current,'能量：机械能 → 电能','每种负载都记一组']);
}
/* 十一行一行注册：新增装置只补一行，画法与命中区一起登记。 */
registerElement('emFieldDirectionRig',{name:'条形磁体与小磁针（研究磁场的方向）',solveKind:'fieldDirection',
  desc:M.EM_TEXTBOOK.fieldDirection.slice(0,64),icon:'<rect x="-30" y="-9" width="60" height="18" fill="#ef4444"/><rect x="0" y="-9" width="30" height="18" fill="#3b82f6"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97FieldDirectionRigPaint});
registerElement('emPoleInteractionRig',{name:'两块条形磁体（磁极间相互作用）',solveKind:'poleInteraction',
  desc:M.EM_TEXTBOOK.poleInteraction.slice(0,64),icon:'<rect x="-30" y="-9" width="28" height="18" fill="#ef4444"/><rect x="2" y="-9" width="28" height="18" fill="#3b82f6"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97PoleInteractionRigPaint});
registerElement('emOerstedRig',{name:'奥斯特实验装置（直导线／小磁针／电源）',solveKind:'oersted',
  desc:M.EM_TEXTBOOK.oersted.slice(0,64),icon:'<line x1="-30" y1="-12" x2="30" y2="-12" stroke="#b45309" stroke-width="4"/><line x1="-14" y1="10" x2="14" y2="10" stroke="#dc2626" stroke-width="4"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97OerstedRigPaint});
registerElement('emSolenoidFieldRig',{name:'通电螺线管与小磁针',solveKind:'solenoidField',
  desc:M.EM_TEXTBOOK.solenoidField.slice(0,64),icon:'<ellipse cx="-14" cy="0" rx="7" ry="18" fill="none" stroke="#b45309" stroke-width="3"/><ellipse cx="0" cy="0" rx="7" ry="18" fill="none" stroke="#b45309" stroke-width="3"/><ellipse cx="14" cy="0" rx="7" ry="18" fill="none" stroke="#b45309" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97SolenoidFieldRigPaint});
registerElement('emSolenoidDistributionRig',{name:'玻璃板铁屑与螺线管（探究外部磁场分布）',solveKind:'solenoidDistribution',
  desc:M.EM_TEXTBOOK.solenoidDistribution.slice(0,64),icon:'<rect x="-30" y="-20" width="60" height="40" fill="none" stroke="#94a3b8" stroke-dasharray="4 3"/><line x1="-20" y1="0" x2="20" y2="0" stroke="#64748b" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97SolenoidDistributionRigPaint});
registerElement('emElectromagnetRig',{name:'电磁铁与铁钉（转换法、控制变量法）',solveKind:'electromagnet',
  desc:M.EM_TEXTBOOK.electromagnet.slice(0,64),icon:'<rect x="-26" y="-12" width="52" height="24" fill="none" stroke="#b45309" stroke-width="3"/><rect x="-8" y="-8" width="16" height="16" fill="#94a3b8"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97ElectromagnetRigPaint});
registerElement('emWireForceRig',{name:'蹄形磁体、导轨与导线 ab',solveKind:'wireForce',
  desc:M.EM_TEXTBOOK.wireForce.slice(0,64),icon:'<path d="M-26 -18 H26 M-26 18 H26" stroke="#475569" stroke-width="4"/><line x1="0" y1="-18" x2="0" y2="18" stroke="#b45309" stroke-width="4"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97WireForceRigPaint});
registerElement('emCoilTwistRig',{name:'磁场中的通电线框（图 20.4-2／20.4-5）',solveKind:'coilTwist',
  desc:M.EM_TEXTBOOK.coilTwist.slice(0,64),icon:'<rect x="-20" y="-22" width="40" height="44" fill="none" stroke="#b45309" stroke-width="4"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97CoilTwistRigPaint});
registerElement('emMotorContinuousRig',{name:'小小电动机与换向器（图 20.4-3／20.4-6）',solveKind:'motorContinuous',
  desc:M.EM_TEXTBOOK.motorContinuous.slice(0,64),icon:'<rect x="-20" y="-22" width="40" height="40" fill="none" stroke="#b45309" stroke-width="4"/><circle cx="0" cy="26" r="7" fill="#f59e0b"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97MotorContinuousRigPaint});
registerElement('emInductionRig',{name:'蹄形磁体、导体 AB 与灵敏电流计',solveKind:'inductionCondition',
  desc:M.EM_TEXTBOOK.inductionCondition.slice(0,64),icon:'<path d="M-24 -16 H24 M-24 16 H24" stroke="#475569" stroke-width="4"/><rect x="-14" y="22" width="28" height="18" fill="none" stroke="#475569"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97InductionRigPaint});
registerElement('emHandGeneratorRig',{name:'手摇发电机模型（磁体／线圈／铜环／电刷）',solveKind:'handGenerator',
  desc:M.EM_TEXTBOOK.handGenerator.slice(0,64),icon:'<rect x="-20" y="-20" width="40" height="40" fill="none" stroke="#b45309" stroke-width="4"/><circle cx="26" cy="0" r="8" fill="#cbd5e1" stroke="#334155"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97HandGeneratorRigPaint});
