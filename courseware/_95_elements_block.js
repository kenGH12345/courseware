/* ==========================================================================
 * 第九十五节 · 第十六章六条课本演示的器材化画法（V 层）
 * 只画不算：装置状态全部来自内核帧 F.rig；连播时 rig 换成过程帧的 rig，
 * 画法本身不知道「现在是第几阶段」，也不另算一套物理。
 * ========================================================================== */
function e95Head(kind,F,title,sub){
  return `<g data-e95-rig="${kind}" data-e95-step="${esc(F.step)}">`
    +`<rect x="0" y="0" width="960" height="600" fill="#fff"/>`
    +txt(24,34,title,18,'start',INK,'700')
    +txt(24,56,sub,12,'start',MUTED);
}
function e95Tail(F,lines,equation,note){
  let s=statusLines(String(F.statusText||'').replace('（示意量）',''),400,430,50,11);
  s+=card(700,410,236,175,'记录表这一行（示意量）',lines,{tag:'state',size:11,lh:15});
  if(equation)s+=`<text data-e95-equation="1" x="400" y="486" font-size="16" font-weight="700" text-anchor="middle" fill="${PRI}">${esc(equation)}</text>`;
  s+=txt(24,508,note,10,'start',MUTED);
  s+=footer(E.F95_DEMO);
  return s+'</g>';
}
function e95Steps(lines){return card(24,80,250,150,'教材实验步骤',lines,{tag:'tb'})}
function e95Flow(pts,R,attr){
  return flowDots(pts,Number(R.flowU)||0,R.flowMode||'current',16,attr||'e95-flow-dot');
}
/* 一节／两节干电池：每节都是长线（正）＋短线（负），节数由内核帧给。 */
function cellsV(x,y,n,label){
  const N=clamp(Math.round(Number(n)||1),1,3),top=y-26*N;
  let s=`<g data-e95-cells="${N}">`;
  s+=`<line x1="${x}" y1="${top-16}" x2="${x}" y2="${top}" stroke="${INK}" stroke-width="2.6"/>`;
  for(let i=0;i<N;i++){
    const yy=top+i*52;
    s+=`<line data-e95-cell="1" x1="${x-16}" y1="${yy}" x2="${x+16}" y2="${yy}" stroke="${INK}" stroke-width="4"/>`;
    s+=`<line x1="${x-9}" y1="${yy+18}" x2="${x+9}" y2="${yy+18}" stroke="${INK}" stroke-width="4"/>`;
    if(i<N-1)s+=`<line x1="${x}" y1="${yy+18}" x2="${x}" y2="${yy+52}" stroke="${INK}" stroke-width="2.6"/>`;
  }
  s+=`<line x1="${x}" y1="${top+(N-1)*52+18}" x2="${x}" y2="${top+N*52+16}" stroke="${INK}" stroke-width="2.6"/>`;
  s+=txt(x+34,top+4,'+',13,'middle',RED,'700')+txt(x+34,top+N*52+22,'−',13,'middle',INK);
  s+=txt(x,y+26*N+34,label||(N+' 节干电池 '+(N*1.5).toFixed(1)+' V'),11,'middle',MUTED);
  return s+'</g>';
}
/* 电压表：表盘 + 指针，0~4.5 V 映射到 ±60°（示意），不改课本读数。 */
function voltmeterH(x,y,U,label){
  const ang=clamp(Number(U||0)/4.5,-1,1)*60;
  return `<g data-e95-voltmeter="1" data-e95-volt-reading="${f(U,3)}">
    <circle cx="${x}" cy="${y}" r="23" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
    <path d="M${x-15} ${y+8} A19 19 0 0 1 ${x+15} ${y+8}" fill="none" stroke="${MUTED}" stroke-width="1.2"/>
    <line data-e95-volt-needle="1" x1="${x}" y1="${y+8}" x2="${x}" y2="${y-14}"
      stroke="${PRI}" stroke-width="2" transform="rotate(${f(ang,1)} ${x} ${y+8})"/>
    ${txt(x,y+5,'V',13,'middle',INK,'700')}
    ${txt(x,y-32,label||'电压表',11,'middle',MUTED)}</g>`;
}
/* 长短粗细相同的两种金属丝：只换颜色与标注，长度与粗细保持一致（控制变量）。 */
function wireSampleH(x,y,kind){
  const copper=kind==='copper';
  return `<g data-e95-wire-sample="1" data-e95-wire-kind="${copper?'铜丝':'镍铬合金丝'}">
    <line x1="${x-52}" y1="${y}" x2="${x+52}" y2="${y}" stroke="${copper?'#b45309':'#64748b'}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="${x-52}" cy="${y}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="${x+52}" cy="${y}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
    ${txt(x-52,y-16,'A',11,'middle',MUTED)}${txt(x+52,y-16,'B',11,'middle',MUTED)}
    ${txt(x,y+30,cupperName(kind)+'（长短、粗细相同）',11,'middle',MUTED)}</g>`;
}
function cupperName(kind){return kind==='copper'?'铜丝':'镍铬合金丝'}
/* 滑动变阻器：瓷筒＋电阻丝＋四个接线柱＋随 slide 移动的滑片 P。 */
function rheostatH(x,y,slide,tagMode){
  const w=220,h=44,left=x-w/2,right=x+w/2;
  const px=left+clamp(Number(slide),0,1)*w;
  return `<g data-e95-rheostat="1" data-e95-slide="${f(slide,3)}">
    <rect x="${left}" y="${y-14}" width="${w}" height="${h-16}" rx="6" fill="#e2e8f0" stroke="${INK}" stroke-width="1.8"/>
    ${Array.from({length:22},(_,i)=>`<line x1="${f(left+7+i*(w-14)/21)}" y1="${y-11}" x2="${f(left+7+i*(w-14)/21)}" y2="${y+13}" stroke="#94a3b8" stroke-width="1.3"/>`).join('')}
    <line x1="${left}" y1="${y-34}" x2="${right}" y2="${y-34}" stroke="${INK}" stroke-width="2.6"/>
    <line data-e95-slider="1" x1="${f(px)}" y1="${y-34}" x2="${f(px)}" y2="${y-8}" stroke="${PRI}" stroke-width="4"/>
    <rect x="${f(px-9)}" y="${y-40}" width="18" height="10" rx="3" fill="${PRI}"/>
    ${[['A',left,y+30],['B',right,y+30],['C',left,y-46],['D',right,y-46]].map(a=>
      `<circle cx="${f(a[1])}" cy="${f(a[2])}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`
      +txt(a[1],a[2]+(a[2]<y?0:16),a[0],11,'middle',MUTED)).join('')}
    ${txt(px,y-62,'P',12,'middle',PRI,'700')}
    ${txt(x,y+64,'滑动变阻器（一上一下接入，滑片 P 可移动）',11,'middle',MUTED)}</g>`;
}
/* 自动铅笔芯：左端夹子固定，右端夹子随 clip 沿笔芯移动。 */
function pencilH(x,y,clip){
  const w=230,left=x-w/2,right=x+w/2,cx=left+clamp(Number(clip),0,1)*w;
  return `<g data-e95-pencil="1" data-e95-clip="${f(clip,3)}">
    <rect x="${left}" y="${y-6}" width="${w}" height="12" rx="6" fill="#334155" stroke="${INK}" stroke-width="1.4"/>
    <rect data-e95-pencil-active="1" x="${left}" y="${y-6}" width="${f(cx-left)}" height="12" rx="6" fill="${AMBER}" opacity=".75"/>
    <rect x="${left-6}" y="${y-18}" width="9" height="36" rx="3" fill="#94a3b8" stroke="${INK}" stroke-width="1.4"/>
    <rect data-e95-clip-move="1" x="${f(cx-4)}" y="${y-18}" width="9" height="36" rx="3" fill="${PRI}" stroke="${INK}" stroke-width="1.4"/>
    ${txt(left,y+34,'固定夹',11,'middle',MUTED)}${txt(cx,y-26,'移动夹',11,'middle',PRI)}
    ${txt(x,y+52,'自动铅笔芯：接入越短，电阻越小',11,'middle',MUTED)}</g>`;
}
function resistorBoxH(x,y){
  return `<g data-e95-resistor="1">
    <rect x="${x-30}" y="${y-13}" width="60" height="26" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>
    ${txt(x,y+5,'R',13,'middle',INK,'700')}${txt(x,y+34,'定值电阻 10 Ω',11,'middle',MUTED)}</g>`;
}
const fmt95=v=>(Number(v)||0).toFixed(2);

/* ===================== 1. 接一节电池和两节电池，小灯泡亮度一样吗 ===================== */
function batteryCompareRigPaint(F){
  const R=F.rig||{},L=340,T=740,TY=190,BY=410,cx=540;
  let s=e95Head('batteryCompare',F,'16.1 想想做做 · 接一节电池和两节电池，小灯泡亮度一样吗',
    '第一次用一节干电池，第二次用两节干电池串联；观察同一只小灯泡的亮度');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=cellsV(L,300,R.cells,(R.cells+' 节干电池 '+(R.cells*1.5).toFixed(1)+' V'));
  s+=lampH(cx,TY,true,'小灯泡',R.ratio);
  s+=switchH(cx,BY,true,{above:true});
  if(R.volt){
    s+=`<polyline points="${L-96},${TY} ${L-96},${300} ${L-40},${300}" fill="none" stroke="${PRI}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    s+=`<polyline points="${L-96},${BY} ${L-96},${300}" fill="none" stroke="${PRI}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    s+=voltmeterH(L-96,300,R.voltU,'电压表（并联在电源两端）');
  }
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 断开开关，接一节干电池；','② 改接两节串联干电池；',
    '③ 电压表并联测电源两端电压；','④ 记录两组现象，自己写结论。']);
  s+=card(24,250,250,132,'电压与亮度（示意量）',[
    '电源 '+(R.cells*1.5).toFixed(1)+' V（'+R.cells+' 节）',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W',
    '亮度按实际功率比例示意'],{tag:'tb2',size:11,lh:16});
  return s+e95Tail(F,[
    '电池：'+R.cells+' 节（'+(R.cells*1.5).toFixed(1)+' V）',
    'I = '+fmt95(R.I)+' A','P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio),
    R.volt?'电压表 U = '+(R.cells*1.5).toFixed(1)+' V':'电压表：还没有接'],
    '一节 1.5 V 暗　→　两节 3 V 亮',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 亮度按 P=I²R 比例示意 · 理想电表与灯丝电阻不变');
}

/* ===================== 2/3. 串、并联电路中电压的规律 ===================== */
function voltageRigPaint(F,kind){
  const R=F.rig||{},V=kind==='parallelVoltage'?E.PARALLEL_VIEW:E.CURRENT_VIEW,G=V.geom;
  const series=kind==='seriesVoltage';
  const pt=R.point||'u1';
  let s=e95Head(kind,F,
    series?'16.2 实验 · 探究串联电路用电器两端电压与电源电压的关系'
      :'16.2 实验 · 探究并联电路各支路电压与电源电压的关系',
    '电压表分别并联在 L1 两端、L2 两端、电源两端；换不同规格灯泡与电源，多次测量');
  let flow=[],b1,b2,vx,vy,branch2=null;
  if(series){
    flow=[{x:G.leftX,y:G.botY},{x:G.leftX,y:G.topY},{x:G.rightX,y:G.topY},
      {x:G.rightX,y:G.botY},{x:G.leftX,y:G.botY}];
    s+=wire(flow,INK,2.6);
    s+=batteryV(G.batX,G.batY,'电池 '+R.E+' V');
    b1={x:G.l1X,y:G.topY};b2={x:G.l2X,y:G.topY};
    s+=lampH(b1.x,b1.y,true,'L1 '+(R.spec==='different'?'2.5 V':'2.5 V'),1);
    s+=lampH(b2.x,b2.y,true,'L2 '+(R.spec==='different'?'3.8 V':'2.5 V'),
      R.spec==='different'?0.657:1);
    const pos={u1:{x:G.l1X,y:G.topY-62},u2:{x:G.l2X,y:G.topY-62},u:{x:290,y:300}}[pt];
    vx=pos.x;vy=pos.y;
  }else{
    const g=G;
    flow=[{x:g.batX,y:g.topY},{x:g.splitX,y:g.topY},{x:g.splitX,y:g.l1Y},
      {x:g.joinX,y:g.l1Y},{x:g.joinX,y:g.midY},{x:g.joinX,y:g.botY},
      {x:g.batX,y:g.botY},{x:g.batX,y:g.topY}];
    branch2=[{x:g.splitX,y:g.topY},{x:g.splitX,y:g.l2Y},{x:g.joinX,y:g.l2Y},{x:g.joinX,y:g.midY}];
    s+=wire(flow,INK,2.6);s+=wire(branch2,INK,2.6);
    s+=batteryV(g.batX,g.batY,'电池 '+R.E+' V');
    s+=lampH(g.l1X,g.l1Y,true,'L1 '+(R.spec==='different'?'2.5 V':'2.5 V'),1);
    s+=lampH(g.l2X,g.l2Y,true,'L2 '+(R.spec==='different'?'3.8 V':'2.5 V'),1);
    const pos={u1:{x:400,y:292},u2:{x:560,y:308},u:{x:250,y:330}}[pt];
    vx=pos.x;vy=pos.y;
    s+=txt(g.splitX-16,g.topY-16,'分流点',11,'end',MUTED);
    s+=txt(g.joinX+16,g.midY+6,'汇合点',11,'start',MUTED);
  }
  /* 电压表并联在被测那一段：两根虚线表笔从端点引到表，不与导线共线。 */
  const lead=pt==='u'?(series?[{x:G.batX,y:G.batY-30}]:[{x:G.batX,y:G.batY-30}])
    :(series?[{x:pt==='u1'?G.l1X:G.l2X,y:G.topY}]
      :[{x:pt==='u1'?G.l1X:G.l2X,y:pt==='u1'?G.l1Y:G.l2Y}]);
  const a=lead[0];
  s+=`<line data-e95-volt-lead="1" x1="${f(a.x-30)}" y1="${f(a.y)}" x2="${f(vx-23)}" y2="${f(vy+8)}" stroke="${PRI}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  s+=`<line data-e95-volt-lead="1" x1="${f(a.x+30)}" y1="${f(a.y)}" x2="${f(vx+23)}" y2="${f(vy+8)}" stroke="${PRI}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  s+=voltmeterH(vx,vy,R.voltU,'电压表 @ '+E.F95_VPOINTS[kind][pt]);
  s+=`<text data-e95-point="1" x="${f(vx)}" y="${f(vy+34)}" font-size="11" text-anchor="middle" fill="${MUTED}">${esc(E.F95_VPOINTS[kind][pt])}</text>`;
  s+=e95Flow(flow,R);
  if(branch2)s+=flowDots(branch2,Number(R.flowU)||0,R.flowMode||'current',7,'e95-branch-dot');
  s+=e95Steps(['① 设计电路，开关断开连接；','② 电压表并联测 L1 两端；',
    '③ 并联测 L2 两端；','④ 并联测电源两端；','⑤ 换规格／换电源再测；','⑥ 记录数据，自己写结论。']);
  return s+e95Tail(F,[
    '电源 '+R.E+' V · 规格'+(R.spec==='different'?'不同':'相同'),
    'U1 = '+fmt95(R.U1)+' V','U2 = '+fmt95(R.U2)+' V','U = '+fmt95(R.U)+' V',
    '测点 '+E.F95_VPOINTS[kind][pt]+' → '+fmt95(R.UAt)+' V',
    series?'U1 + U2 = '+fmt95(R.sumU1U2)+' V':'U1 = U2 = U'],
    R.equation,
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · '+E.F95_VOLTMETER_NOTE);
}

/* ===================== 4. 比较小灯泡的亮度（16.3 图 16.3-1） ===================== */
function compareBulbRigPaint(F){
  const R=F.rig||{},L=320,T=800,TY=190,BY=410;
  let s=e95Head('compareBulb',F,'16.3 演示 · 比较小灯泡的亮度（图 16.3-1）',
    '把长短、粗细相同的铜丝和镍铬合金丝分别接入 A、B 之间，闭合开关看灯与电流表');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,300,'两节干电池 3 V');
  s+=lampH(480,TY,R.closed,'小灯泡',R.ratio);
  s+=wireSampleH(660,TY,R.wire);
  s+=ammeterH(T,300,R.I,'电流表');
  s+=switchH(560,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 断开开关，A、B 间接铜丝；','② 闭合开关看灯与电流表；',
    '③ 换成长短粗细相同的镍铬合金丝；','④ 两次现象对照；','⑤ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'两次对照（示意量）',[
    '铜丝：阻碍小、电流大、灯亮',
    '镍铬合金丝：阻碍大、电流小、灯暗',
    '用灯的亮度／电流判断电阻＝转换法',
    '电阻是导体本身的性质'],{tag:'tb2'});
  return s+e95Tail(F,[
    '接入：'+R.wireName,
    '该段电阻 R = '+fmt95(R.Rwire)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio)],
    '同样电压下：铜丝亮　/　镍铬合金丝暗',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 亮度按 P=I²R 比例示意 · 电阻与电表按理想模型');
}

/* ===================== 5. 练习使用滑动变阻器 ===================== */
function useRheostatRigPaint(F){
  const R=F.rig||{},L=300,T=850,TY=180,BY=410;
  let s=e95Head('useRheostat',F,'16.4 实验 · 练习使用滑动变阻器',
    '观察结构 → 串联接入 → 移滑片改变灯的亮度 → 用滑片控制定值电阻两端电压');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,295,'两节干电池 3 V');
  if(R.mode==='resistor')s+=resistorBoxH(470,TY);
  else s+=lampH(470,TY,R.closed,'小灯泡',R.ratio);
  s+=rheostatH(650,TY,R.slide);
  s+=ammeterH(T,295,R.I,'电流表');
  s+=switchH(580,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 观察结构：A、B 接电阻丝，C、D 接金属杆；',
    '② 一上一下串联接入，闭合前滑片放阻值最大处；',
    '③ 移滑片，看电流表示数／灯的亮度；',
    '④ 控制定值电阻两端电压；','⑤ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'这一帧（示意量）',[
    '滑片 R′ = '+fmt95(R.Rvar)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    R.mode==='resistor'?'定值电阻电压 U = '+fmt95(R.Ures)+' V':'灯泡功率 P = '+fmt95(R.P)+' W',
    E.F95_RHEO.name],{tag:'tb2'});
  return s+e95Tail(F,[
    '接入电阻 R′ = '+fmt95(R.Rvar)+' Ω',
    '滑片位置 = '+fmt95(R.slide),
    '电流 I = '+fmt95(R.I)+' A',
    R.mode==='resistor'?'定值电阻 U = '+fmt95(R.Ures)+' V':'灯泡 P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio)],
    '滑片使接入电阻变小 → 电流变大 → 灯变亮',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 一上一下接入，接通前滑片放在阻值最大处');
}

/* ===================== 6. 用铅笔芯控制小灯泡的亮度 ===================== */
function pencilDimmerRigPaint(F){
  const R=F.rig||{},L=300,T=850,TY=180,BY=410;
  let s=e95Head('pencilDimmer',F,'16.4 想想做做 · 用铅笔芯控制小灯泡的亮度（图 16.4-1）',
    '一端夹子固定，移动另一端夹子；接入的铅笔芯越短，电阻越小，小灯泡越亮');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,295,'两节干电池 3 V');
  s+=lampH(440,TY,R.closed,'小灯泡',R.ratio);
  s+=pencilH(660,TY,R.clip);
  s+=ammeterH(T,295,R.I,'电流表');
  s+=switchH(580,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 一端夹子固定，另一端放远端；',
    '② 移动夹子，观察亮度的连续变化；','③ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'这一帧（示意量）',[
    '接入长度比例 = '+fmt95(R.clip),
    '笔芯电阻 R = '+fmt95(R.Rpen)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W'],{tag:'tb2'});
  return s+e95Tail(F,[
    '夹子位置 = '+fmt95(R.clip),
    '接入电阻 R = '+fmt95(R.Rpen)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio)],
    '接入笔芯越短 → 电阻越小 → 灯越亮（连续变化）',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 笔芯阻值与亮度按理想模型示意');
}

/* ---- 第九十六节续接：16.3 四段合金丝与教材装置 ---- */
/* 当前接入的那一根合金丝：长度、粗细、颜色由内核帧给的规格决定，画法不自己判材料。 */
function sampleWireH(x,y,w,R){
  const copper=w.mat==='锰铜';
  const half=20+18*w.L,thick=3+3*w.S;
  return `<g data-e96-sample="1" data-e96-sample-key="${esc(w.key)}" data-e96-sample-r="${f(w.R,3)}" data-e96-sample-l="${w.L}" data-e96-sample-s="${w.S}">
    <line x1="${f(x-40)}" y1="${y}" x2="${f(x-half)}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${f(x+half)}" y1="${y}" x2="${f(x+40)}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line data-e96-alloy="1" x1="${f(x-half)}" y1="${y}" x2="${f(x+half)}" y2="${y}"
      stroke="${copper?'#b45309':'#64748b'}" stroke-width="${thick}" stroke-linecap="round"/>
    ${txt(x,y+30,w.name+'（'+w.spec+'）',11,'middle',MUTED)}
    ${txt(x,y-18,'A、B 间接入的合金丝',10,'middle',MUTED)}</g>`;
}
function resistanceFactorsRigPaint(F){
  const R=F.rig||{},L=320,T=800,TY=190,BY=410;
  const W=E.F96_SAMPLES[R.sample]||E.F96_SAMPLES.B;
  let s=e95Head('resistanceFactors',F,'16.3 实验 · 探究影响导体电阻大小的因素',
    '用同一个电源、只换一段合金丝；看电流表示数与小灯泡亮度，间接比较电阻大小（转换法＋控制变量法）');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,300,'两节干电池 3 V');
  s+=lampH(470,TY,R.closed,'小灯泡',R.ratio);
  s+=sampleWireH(660,TY,W,R);
  s+=ammeterH(T,300,R.I,'电流表');
  s+=switchH(580,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 断开开关，按电路图接好器材；','② 长度、横截面积相同，只换材料；',
    '③ 材料、横截面积相同，只换长度；','④ 材料、长度相同，只换横截面积；','⑤ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'四段合金丝（示意量）',[
    'A 锰铜：L=1，S=1','B 镍铬：L=1，S=1',
    'C 镍铬：L=1，S=2','D 镍铬：L=2，S=1'],{tag:'tb2',size:11,lh:16});
  const g=E.F96_GROUPS;
  s+=card(300,80,330,95,'控制变量：三组对照',[
    '① 材料：A 与 B（L、S 相同）',
    '② 长度：B 与 D（材料、S 相同）',
    '③ 横截面积：B 与 C（材料、L 相同）'],{tag:'groups',size:11,lh:15});
  return s+e95Tail(F,[
    '接入：'+W.name+'（'+W.mat+'）',
    '长度 L = '+W.L+' · 横截面积 S = '+W.S,
    '该段电阻 R = '+fmt95(R.R)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡亮度比例 = '+fmt95(R.ratio)],
    '只换一个条件　·　看电流表示数怎么变',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 只换一个条件、其余不变；四段丝阻值是示意量，教材只给定性结论');
}

/* ===================== 一行注册：六课 + 第九十六节一课 ===================== */
const E95_RIGS=Object.freeze({
  batteryCompare:{name:'接一节电池和两节电池，小灯泡亮度一样吗（16.1 图 16.1-2）',
    gear:['两节干电池','小灯泡','开关','导线','电压表'],paint:batteryCompareRigPaint},
  seriesVoltage:{name:'探究串联电路用电器两端电压与电源电压的关系（16.2）',
    gear:['规格不同的小灯泡','电压表','电源','开关','导线'],paint:F=>voltageRigPaint(F,'seriesVoltage')},
  parallelVoltage:{name:'探究并联电路各支路电压与电源电压的关系（16.2）',
    gear:['规格不同的小灯泡','电压表','电源','开关','导线'],paint:F=>voltageRigPaint(F,'parallelVoltage')},
  compareBulb:{name:'比较小灯泡的亮度（16.3 图 16.3-1）',
    gear:['长短粗细相同的铜丝','镍铬合金丝','小灯泡','电流表','电源','开关'],paint:compareBulbRigPaint},
  useRheostat:{name:'练习使用滑动变阻器（16.4）',
    gear:['滑动变阻器 20 Ω 1 A','小灯泡','定值电阻','电流表','电源','开关'],paint:useRheostatRigPaint},
  pencilDimmer:{name:'用铅笔芯控制小灯泡的亮度（16.4 图 16.4-1）',
    gear:['自动铅笔芯','两个夹子','小灯泡','电流表','电源','开关'],paint:pencilDimmerRigPaint},
  resistanceFactors:{name:'探究影响导体电阻大小的因素（16.3）',
    gear:['规格不同的镍铬合金丝与锰铜合金丝','电流表','小灯泡','电源','开关','导线'],
    paint:resistanceFactorsRigPaint}
});
const E95_API={E95_RIGS,
  batteryCompareRigPaint,seriesVoltageRigPaint:F=>voltageRigPaint(F,'seriesVoltage'),
  parallelVoltageRigPaint:F=>voltageRigPaint(F,'parallelVoltage'),
  compareBulbRigPaint,useRheostatRigPaint,pencilDimmerRigPaint,resistanceFactorsRigPaint,sampleWireH,
  cellsV,voltmeterH,wireSampleH,rheostatH,pencilH,resistorBoxH};
