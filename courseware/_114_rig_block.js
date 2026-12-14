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
