/* ---- 第一百一十三节：手摇发电机「抓住摇柄转一转」的内核纯函数 ----
 * 证据分级：
 * 〔教材规范性·人教版 2024 九全 20.6，强〕把手摇发电机和小灯泡连成闭合电路，转动摇把
 *   带动线圈在磁场中转动，灯泡发光；转得越快越亮；换灵敏电流计慢慢摇，指针左右摆动；
 *   两个极性相反并联的发光二极管交替发光，说明电流方向不断变化；机械能转化为电能。
 * 〔教材配套课件/教学设计·中偏强〕演示四问＝看构造（蹄形磁体、线圈经电刷接负载、
 *   摇把经皮带带动线圈）、看转速对亮度、看能量转化、用二极管/电流计检验电流方向变化；
 *   讲授要点＝线圈两边 ab、cd 切割方向不同，转过 180° 后方向相反，转一周电流方向变两次，
 *   即交变电流（交流，50 Hz）；转子与定子。
 * 〔外部作品源码·用户提供的《手摇切割磁感应线发电实验.html》，中〕可拖摇柄（捕获相位＋
 *   角差推进）、电流随时间曲线、五段因果链、开关／对调磁极／反向摇动／定格两个位置、
 *   三次观察任务与判断练习；本课件只搬「功能骨架 + 定性表现」，不搬它的页面排版与数值。
 * 〔拓展，不要求初中掌握〕e = NBAω sinθ、Φ = BA cosθ、i = e/R、B(T)、N(匝)、R(Ω)、
 *   mWb、r/min、中性面、磁通量变化率、转矩与能量定量一律不搬，也不进教材结论、
 *   学生记录表与结论闸门；曲线只画方向正负，不给电流单位与刻度数值。
 * 〔本项目工程判断·弱〕摇柄相位、示意角速度档、曲线采样点数与几何全是课堂示意量。
 * 内核只给一帧一份的过程量；元件层与独立交互块只读不算物理。 */
const EM113_CRANK=Object.freeze({
  cx:312,cy:428,r:40,hitR:24,
  chain:['手摇','切割','电动势','有电流','灯亮'],
  traceN:48,trace:{x:648,y:312,w:270,h:120},
  freeze:['none','zero','max'],
  evidence:'〔教材规范性·强〕〔教材配套教学设计·中偏强〕〔外部作品源码·中〕〔本项目工程判断·弱〕'
});
/* 第一百一十四节：把参考作品《手摇切割磁感应线发电实验.html》的「表现」搬成 SVG 几何。
 * 〔厂商/用户作品源码·中〕labGeometry()/coilPoints()/drawMagnet()/drawCoil() 的两块磁极板、
 * 水平磁场线、透视铜色线圈、转轴集流环、摇柄轨迹与配色；〔本项目工程判断·弱〕
 * 所有像素按本课件 930×560 画布重排、磁感线按教材配套规矩改虚线，物理仍只读 emFrame 的同一份帧。
 * 线圈 A/B 有效边的立体投影由内核算好给元件层，画法自己不算物理。 */
const EM113_RIG=Object.freeze({
  cx:312,cy:248,a:76,halfH:72,depthX:22,depthY:11,
  magnets:{left:{x:30,y:150,w:64,h:190},right:{x:530,y:150,w:64,h:190}},
  field:{x1:100,x2:524,gap:32,n:5},
  shaft:{top:328,bottom:386},ringY:[336,348],
  load:{x:540,y:415},sw:440,
  palette:Object.freeze({paper:'#fffef9',ink:'#193b38',muted:'#62736f',teal:'#27776c',
    peach:'#f2b48c',red:'#d85e55',blue:'#3979b9',field:'#75a99c',
    copper:'#9a653e',copperLight:'#efbd78',shaft:'#71837d',
    nFill:'#f9ddd4',sFill:'#dceafa',track:'#b5c2ba'})
});
function em113CoilPoints(deg,g){
  const q=g||EM113_RIG,t=Number(deg||0)*Math.PI/180,s=Math.sin(t),c=Math.cos(t),
    r=n=>Math.round(n*100)/100;
  const A={x:q.cx+q.a*s+q.depthX*c,y:q.cy-q.depthY*c},
        B={x:q.cx-q.a*s-q.depthX*c,y:q.cy+q.depthY*c};
  return {A:{x:r(A.x),y:r(A.y),top:r(A.y-q.halfH),bottom:r(A.y+q.halfH)},
          B:{x:r(B.x),y:r(B.y),top:r(B.y-q.halfH),bottom:r(B.y+q.halfH)}};
}
/* 曲线采样只留 [-1,1] 的示意值，坏值丢掉、最多 48 点，防止把链接或控件状态撑爆。 */
function em113CleanTrace(t){
  if(!Array.isArray(t))return [];
  const out=[];
  for(let i=0;i<t.length&&out.length<EM113_CRANK.traceN;i++){
    const v=Number(t[i]);if(!Number.isFinite(v))continue;
    out.push(emf(Math.max(-1,Math.min(1,v)),3));}
  return out;
}
/* 内核纯函数：把示意采样值换成 SVG 折线点串，元件层不自己插值。 */
function em113TracePoints(vals,g){
  const b=g||EM113_CRANK.trace,x=b.x+12,y=b.y+34,w=b.w-24,h=b.h-52,mid=y+h/2;
  if(!vals||!vals.length)return '';
  return vals.map((v,i)=>emf(x+w*(vals.length===1?1:i/(vals.length-1)),1)+' '
    +emf(mid-v*h/2,1)).join(' ');
}
/* 一帧一份：所有新观察量都由同一份 emFrame 注入，元件层与交互块都读 F.em113。 */
function em113Augment(kind,q,R,F){
  if(kind!=='handGenerator')return;
  const cur=F.current,cut=Math.abs(Math.sin(F.coilAngle*Math.PI/180))>0.1,
    /* 定格＝把「摇到这一瞬间」的位置停住看，不是停着还在发电；因果链按这一瞬间完整点亮。 */
    frozen=(q.freeze||'none')!=='none',
    moving=(q.omega||0)>0||!!F.motion||frozen,closed=R.closed!==false,
    dir=cur>0.02?1:cur<-0.02?-1:0;
  const g=EM113_CRANK.trace;
  F.em113={
    crank:q.crank||0,omega:q.omega||0,direction:R.direction,closed:closed,pole:R.pole,
    freeze:q.freeze||'none',current:cur,dir:dir,cut:cut,moving:moving,
    /* 定性位置标签，不用「中性面／磁通量」这些高中词。 */
    phaseTag:frozen?(q.freeze==='zero'?'定格：电流为 0、即将换向':'定格：电流接近最大')
      :!moving?'摇柄已停':!cut?'电流为 0，即将换向':Math.abs(cur)>0.35?'电流接近最大':'正在转动',
    chain:{motion:moving,cut:moving&&cut,emf:moving&&cut,current:closed&&Math.abs(cur)>0.02,
      output:closed&&Math.abs(cur)>0.02},
    traceN:(q.trace||[]).length,tracePoints:em113TracePoints(q.trace,g),
    traceZero:emf(g.y+34+(g.h-52)/2,1),traceX:g.x+12,traceW:g.w-24,
    /* 第一百一十四节：立体线圈的四个角由同一帧的线圈转角算好，元件层只照着画。 */
    coil:em113CoilPoints(F.coilAngle,EM113_RIG),rig:EM113_RIG
  };
}
