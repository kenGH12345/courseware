/* ---- 第一百一十六节：通电线圈在磁场中扭转，参考《通电线圈在磁场中的扭动实验.html》----
 * 〔外部作品源码·用户提供的《通电线圈在磁场中的扭动实验.html》，中〕`drawStage()` 的
 *   3D 斜投影 `P(x,y,z)=(cx+scale*(x+.43z), cy-scale*(y-.25z))`、立体 N/S 磁极箱、
 *   匀强磁场线、随角度变的透视铜色线圈四角 A/B/C/D 与绕线纹、固定转轴与支点、
 *   沿四边的电流方向箭头、两条黄色安培力箭头、力矩弯箭头；`drawTopView()` 的顶视图小窗
 *   （俯视线圈、× 流入／· 流出、两力不共线形成力偶）；`stage.pointermove` 拖动画面改角度。
 * 〔教材规范性·人教版 2024 九全 20.4 演示 图 20.4-2/20.4-5，强〕甲乙丙三个起始位置、
 *   平衡位置、靠惯性越过平衡位置后受力阻碍继续转、线框能转过一个角度但不能持续转动，
 *   一句不丢；教材结论、记录表与结论闸门一个字不改。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想的、用虚线画、每条画一方向箭头；
 *   参考页 15 条实线磁场线这里仍按教材规矩与本项目第一百一十一节统一画 5 条虚线并明写标注。
 * 〔拓展，不要求初中掌握〕参考页 `J/DAMPING/TURNS/LENGTH/AREA`、`force=NBI L`、
 *   `torque=k cos φ`、`α=τ/J−DAMPINGω/J`、N·m/rad·s⁻¹/A/T 数值读数与「中性面」一律不搬，
 *   本项目改作甲乙丙定性观察档，不进教材结论、学生记录表与结论闸门。
 * 〔本项目工程判断·弱〕像素按本课件 930×560 SVG 且右栏已有观察卡重排，
 *   几何由 EM116_TWIST 给、四角由 em116CoilPoints() 算好，元件层只读不算。 */
const EM116_TWIST=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',field:'#0e7490',
    nFront:'#c97a80',nSide:'#8d4b55',nTop:'#e8b0b2',nLine:'#a75f68',
    sFront:'#5f8fc4',sSide:'#31567e',sTop:'#a6c6e5',sLine:'#4e84b4',
    copper:'#f6a94a',copperDark:'#a87437',copperSoft:'#fff0b8',coilFill:'#f6a94a',
    force:'#fbbf24',forceInk:'#b7791f',turn:'#16a34a',axle:'#b8c8d5',gold:'#e8bd55'}),
  /* 左主画板（3D 斜投影）、右上顶视小窗、右下「此刻状态」卡，右侧 x≥636 仍是通用观察卡。 */
  stage:Object.freeze({x:24,y:112,w:446,h:344,cx:247,cy:282,scale:62,axleY:1.75,turnY:1.98}),
  /* 审核修正：R=42 时顶视两端的 ×／· 符号会压到小窗顶部图例与底部说明，收到 34。 */
  top:Object.freeze({x:480,y:112,w:140,h:140,cx:550,cy:182,R:34}),
  note:Object.freeze({x:480,y:262,w:140,h:194}),
  coil:Object.freeze({a:1.35,b:1.25}),
  marks:Object.freeze(['all','field','force','none']),
  angleMin:0,angleMax:180,
  /* 参考页的 display 复选（forces/field/current）改作与第一百一十一节同款的四档「画面标注」。 */
  markText:Object.freeze({all:'全部（磁感线／受力／电流／部件名称）',field:'只看磁感线（虚线）',
    force:'只看受力与电流流向',none:'都不标，只留装置'})
});
function em116Project(x,y,z,g){
  return {x:emf(g.cx+g.scale*(x+0.43*z),1),y:emf(g.cy-g.scale*(y-0.25*z),1)};
}
/* 透视铜色线圈：与参考页 `A=P(-a·c,b,-a·s)` 等同，只把 scale/cx/cy 换成本课件画板。
 * deg=0 对应图 20.4-5 甲（线圈平面与磁感线平行），deg=90 对应乙（平衡位置）。 */
function em116CoilPoints(deg,g,c){
  const t=(Number(deg)||0)*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t),a=c.a,b=c.b;
  const P=(x,y,z)=>em116Project(x,y,z,g);
  const A=P(-a*cs,b,-a*sn),B=P(a*cs,b,a*sn),C=P(a*cs,-b,a*sn),D=P(-a*cs,-b,-a*sn);
  const mid=(p,q)=>({x:emf((p.x+q.x)/2,1),y:emf((p.y+q.y)/2,1)});
  return Object.freeze({
    A:A,B:B,C:C,D:D,cos:emf(cs,3),sin:emf(sn,3),
    rightMid:mid(B,C),leftMid:mid(D,A),
    /* 参考页按 sin(angle) 给右/左竖边的前后深浅，让铜色线圈读出立体感。 */
    edgeDepth:[0,sn,-0,0-sn],
    axleTop:P(0,g.axleY,0),axleBottom:P(0,-g.axleY,0),
    turnAt:P(0,g.turnY,0),
    supports:[P(0,1.56,0),P(0,-1.56,0)]
  });
}
/* 立体磁极箱：参考页 `box()` 的 8 个顶点与 3 个可见面，顶点全在内核算好。 */
function em116BoxPoints(x,y,z,dx,dy,dz,g){
  const P=(a,b,d)=>em116Project(a,b,d,g);
  return Object.freeze([
    P(x-dx/2,y-dy/2,z-dz/2),P(x+dx/2,y-dy/2,z-dz/2),
    P(x+dx/2,y+dy/2,z-dz/2),P(x-dx/2,y+dy/2,z-dz/2),
    P(x-dx/2,y-dy/2,z+dz/2),P(x+dx/2,y-dy/2,z+dz/2),
    P(x+dx/2,y+dy/2,z+dz/2),P(x-dx/2,y+dy/2,z+dz/2),
    P(x,y,z+dz/2+0.01)
  ]);
}
/* 5 条水平磁感线（教材规矩：虚线＋每条一个方向箭头），端点同样由内核给。 */
function em116FieldLinePoints(g){
  return Object.freeze([-1.15,-0.58,0,0.58,1.15].map(y=>{
    const a=em116Project(-2.18,y,0,g),b=em116Project(2.18,y,0,g);
    return Object.freeze({a:a,b:b,m:{x:emf((a.x+b.x)/2,1),y:emf((a.y+b.y)/2,1)}});
  }));
}
/* 顶视图：从上往下看线圈只是一条线段，两端是 × 流入／· 流出；两力不共线即形成力偶。 */
function em116TopPoints(deg,t){
  const a=(Number(deg)||0)*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),R=t.R;
  return Object.freeze({
    right:{x:emf(t.cx+cs*R,1),y:emf(t.cy+sn*R,1)},
    left:{x:emf(t.cx-cs*R,1),y:emf(t.cy-sn*R,1)},
    center:{x:t.cx,y:t.cy},cos:emf(cs,3),sin:emf(sn,3),R:R
  });
}
/* 参考页 `drawStageBadge()` 的「此刻状态」改作定性中文，不出现 N·m／rad·s⁻¹／A／T 数值。
 * 审核修正（第一百一十六节逐格诊断）：静止帧的 deg 恒为 90°（三位置都收敛到平衡位置），
 * 若按 deg 反推甲乙丙，进课甲会写「乙：平衡位置」却画着甲的两条受力箭头，画面与教材
 * 结论打架。状态卡因此按 R.start 给「这一组的教材现象」，deg 只作为「此刻角」反馈拖动。 */
function em116Observation(q,R,deg){
  const now='此刻 '+deg+'°（示意）';
  if(R.power==='off')return Object.freeze({title:'断电：线圈不受力',
    lines:['电路断开，两条竖边','都没有力的作用',now]});
  if(R.start==='b')return Object.freeze({title:'乙：平衡位置',
    lines:['两条竖边仍受力','但两力共线，不扭转',now]});
  if(R.start==='a')return Object.freeze({title:'甲：顺时针扭动',
    lines:['两条竖边电流相反','受力也相反，形成力偶',now]});
  return Object.freeze({title:'丙：越过平衡位置',
    lines:['靠惯性冲过乙位置','所受力阻碍它继续转',now]});
}
function em116Augment(kind,q,R,F){
  if(kind!=='coilTwist')return;
  const G=EM116_TWIST,marks=G.marks.indexOf(q.marks)>=0?q.marks:'all';
  /* 真人拖铜色线圈时 q.angle 是「手动观察角」；覆盖后 F.coilAngle 仍是画面／读数／状态栏
   * 唯一一份真相。旧判据不带 angle（净化为 null）时逐帧播放结果逐字不变。 */
  if(q.angle!==undefined&&q.angle!==null&&q.angle!=='')
    F.coilAngle=emf(emcl(Number(q.angle)||0,G.angleMin,G.angleMax),2);
  const deg=emf(F.coilAngle,2),forceSide=(F.em109||{}).forceSide||0;
  F.em116=Object.freeze({
    deg:deg,start:R.start,power:R.power,marks:marks,forceSide:forceSide,
    fieldShown:marks==='all'||marks==='field',
    forceShown:marks==='all'||marks==='force',
    currentShown:marks==='all'||marks==='force',
    labelsShown:marks==='all',
    coil:em116CoilPoints(deg,G.stage,G.coil),
    top:em116TopPoints(deg,G.top),
    poleBoxes:Object.freeze({N:em116BoxPoints(-2.72,0,0,0.88,3.35,1.9,G.stage),
      S:em116BoxPoints(2.72,0,0,0.88,3.35,1.9,G.stage)}),
    fieldLines:em116FieldLinePoints(G.stage),
    observation:em116Observation(q,R,deg),
    geom:G,palette:G.palette,
    /* 参考页的 flowSign 由电流方向决定；本课教材没有换向器，通电时四边电流方向固定。 */
    flowSign:R.power==='on'?1:0,
    nearBalance:Math.abs(Math.cos(deg*Math.PI/180))<0.035
  });
}
