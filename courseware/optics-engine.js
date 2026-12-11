/* =========================================================
 * OpticsEngine — 二维几何光路追踪
 * ---------------------------------------------------------
 * 元件：laser(光源) / candle(蜡烛物体) / mirror(平面镜) / glass(玻璃板)
 *       lens(凸透镜) / lensConcave(凹透镜) / screen(光屏)
 * 光线与元件求交 → 按反射定律 / 薄透镜变换算新方向 → 递归传播
 * 所有角度用「度」，内部算的时候转弧度；镜面/透镜面沿 angle 方向，主轴垂直于这条线。
 * ========================================================= */
(function(global){
'use strict';

const EPS=0.5;           // 求交最小距离，避免自交
const MAX_DEPTH=12;      // 最多反射/折射次数，防死循环
const FAR=2000;          // 光线射出后画多远
const D2R=Math.PI/180;

/* ---------- 向量工具 ---------- */
function add(a,b){return{x:a.x+b.x,y:a.y+b.y}}
function sub(a,b){return{x:a.x-b.x,y:a.y-b.y}}
function mul(a,k){return{x:a.x*k,y:a.y*k}}
function dot(a,b){return a.x*b.x+a.y*b.y}
function len(a){return Math.hypot(a.x,a.y)}
function norm(a){const l=len(a)||1;return{x:a.x/l,y:a.y/l}}
function perp(a){return{x:-a.y,y:a.x}}
function fromAngle(deg){return{x:Math.cos(deg*D2R),y:Math.sin(deg*D2R)}}
function angleOf(v){return Math.atan2(v.y,v.x)/D2R}

/* ---------- 元件几何 ---------- */
// 镜/屏/透镜都是一条以 (x,y) 为中心、方向 angle、长度 len 的线段
function segmentOf(c){
  const d=fromAngle(c.angle),h=mul(d,(c.len||120)/2);
  return{a:sub({x:c.x,y:c.y},h),b:add({x:c.x,y:c.y},h),d};
}
// 光线 origin+t*dir 与线段 a-b 求交，返回 t 或 null
function raySegment(origin,dir,a,b){
  const e=sub(b,a);
  const denom=dir.x*e.y-dir.y*e.x;
  if(Math.abs(denom)<1e-9)return null;      // 平行
  const ax=a.x-origin.x,ay=a.y-origin.y;
  const t=(ax*e.y-ay*e.x)/denom;             // 沿光线的距离
  const s=(ax*dir.y-ay*dir.x)/denom;         // 沿线段的比例
  if(t<=EPS||s<0||s>1)return null;
  return t;
}

/* ---------- 单个元件的出射方向 ---------- */
// 返回 [{dir,kind}] —— 玻璃板会产生反射+透射两条
function interact(c,dir,hit){
  const seg=segmentOf(c),normal=norm(perp(seg.d));
  if(c.type==='mirror'||c.type==='glass'){
    // 反射：r = d - 2(d·n)n
    const dn=dot(dir,normal);
    const reflected=norm(sub(dir,mul(normal,2*dn)));
    if(c.type==='glass'){
      // 玻璃板：主要透射（平行板两次折射后方向不变），同时有弱反射
      return[{dir,kind:'transmit'},{dir:reflected,kind:'reflect'}];
    }
    return[{dir:reflected,kind:'reflect'}];
  }
  if(c.type==='lens'||c.type==='lensConcave'){
    // 薄透镜：元件 angle 是透镜「面」方向，主轴垂直于镜面。
    // 让主轴朝光线前进的一侧，确保出射继续向前。
    let axis=perp(seg.d);
    if(dot(axis,dir)<0)axis=mul(axis,-1);
    const pv=perp(axis);                      // 高度方向
    const rel=sub(hit,{x:c.x,y:c.y});
    const h=dot(rel,pv);                      // 光线在透镜上的高度
    const f=(c.type==='lensConcave'?-(Math.abs(c.f)||15):(Math.abs(c.f)||15));
    const dAxis=dot(dir,axis)||1e-9;
    const slopeIn=dot(dir,pv)/dAxis;
    const slopeOut=slopeIn-h/f;               // 薄透镜变换：平行光向主轴偏
    const out=norm(add(axis,mul(pv,slopeOut)));
    return[{dir:out,kind:'lens'}];
  }
  return[{dir,kind:'pass'}];                  // screen 等吸收，由调用方处理
}

/* ---------- 光线追踪 ---------- */
function traceOne(components,origin,dir,depth,collect,via){
  if(depth>MAX_DEPTH)return;
  // 找最近交点
  let bestT=Infinity,bestC=null,bestHit=null;
  for(const c of components){
    if(c.type==='laser'||c.type==='candle')continue;
    const seg=segmentOf(c);
    const t=raySegment(origin,dir,seg.a,seg.b);
    if(t!=null&&t<bestT){bestT=t;bestC=c;bestHit=add(origin,mul(dir,t))}
  }
  const end=bestC?bestHit:add(origin,mul(dir,FAR));
  collect.push({from:{...origin},to:{...end},hit:bestC?bestC.id:null,kind:depth===0?'primary':'secondary',via:via||null});
  if(!bestC||bestC.type==='screen'||bestC.type==='candle')return; // 到光屏或物体停止
  const outs=interact(bestC,norm(dir),bestHit);
  for(const o of outs){
    if(o.kind==='transmit'&&depth>0)continue;  // 透射只追一层，避免光线爆炸
    traceOne(components,add(bestHit,mul(o.dir,EPS*2)),o.dir,depth+1,collect,o.kind);
  }
}

// 主入口：返回所有光线段
function trace(components){
  const rays=[];
  for(const c of components){
    const o={x:c.x,y:c.y};
    if(c.type==='laser'){
      // 每支光源发 3 条平行光（上中下），看清会聚/发散
      const d=fromAngle(c.angle),off=perp(d);
      const spread=c.spread??14;
      const offsets=spread>0?[-1,0,1]:[0];
      for(const k of offsets){
        const start=add(o,mul(off,k*spread));
        traceOne(components,start,d,0,rays,null);
      }
    }
    else if(c.type==='candle'){
      // 蜡烛火焰是发散物体点：向透镜方向发一小束扇形光，用来看清成像
      const base=c.emit??c.angle??0;
      const fan=c.fan??6;
      for(const deg of [-fan,-fan/2,0,fan/2,fan]){
        traceOne(components,o,fromAngle(base+deg),0,rays,null);
      }
    }
  }
  return rays;
}

// 光屏上的光点（用于读数/判断成像）
function screenHits(components){
  const rays=trace(components);
  const screens=components.filter(c=>c.type==='screen');
  const hits=[];
  for(const r of rays){
    if(!r.hit)continue;
    const s=screens.find(c=>c.id===r.hit);
    if(s)hits.push({screen:s.id,point:r.to});
  }
  return hits;
}

/* ---------- 蜡烛成像 ---------- */
// 透镜主轴：和画布画法一致，取镜面线段转 90° 后朝右的一侧
function axisOf(c){
  const seg=segmentOf(c);
  let axis=perp(seg.d);
  if(axis.x< -1e-6||(Math.abs(axis.x)<=1e-6&&axis.y<0))axis=mul(axis,-1);
  return axis;
}
// 物点关于镜面线段的对称点，就是平面镜虚像位置
function mirrorImagePoint(p,c){
  const seg=segmentOf(c),n=norm(perp(seg.d));
  const d=dot(sub(p,{x:c.x,y:c.y}),n);
  return sub(p,mul(n,2*d));
}
// 返回蜡烛火焰的像：平面镜/玻璃板给正立虚像，凸透镜给倒立实像或正立虚像
function imageInfo(components){
  const candle=components.find(c=>c.type==='candle');
  if(!candle)return null;
  const obj={x:candle.x,y:candle.y};

  for(const m of components.filter(c=>c.type==='mirror'||c.type==='glass')){
    const seg=segmentOf(m),n=norm(perp(seg.d));
    const side=dot(sub(obj,{x:m.x,y:m.y}),n);
    if(Math.abs(side)>1){
      return {type:'virtual',point:mirrorImagePoint(obj,m),mirror:m.id,upright:true,m:1};
    }
  }

  for(const l of components.filter(c=>c.type==='lens')){
    const axis=axisOf(l),ay=perp(axis);
    const rel=sub({x:l.x,y:l.y},obj);
    const u=dot(rel,axis);
    if(u<=1)continue;
    const h=dot(sub(obj,{x:l.x,y:l.y}),ay);
    const f=Math.abs(l.f)||100;
    const v=1/(1/f-1/u);
    const m=-v/u;
    const point=add(add({x:l.x,y:l.y},mul(axis,v)),mul(ay,m*h));
    if(v>0){
      const screen=components.find(s=>s.type==='screen'&&Math.abs(dot(sub({x:s.x,y:s.y},{x:l.x,y:l.y}),axis)-v)<25);
      return {type:'real',point,lens:l.id,u,v,m,h,screen:screen?screen.id:null,upright:false};
    }
    return {type:'virtual',point,lens:l.id,u,v,m,h,upright:true};
  }
  return null;
}

/* =========================================================
 * 眼睛与眼镜（人教版 2024 八上 5.4《眼睛和眼镜》）
 * ---------------------------------------------------------
 * 物理规则全部在这一层算，画面、读数区、记录表、判据只读同一帧。
 * 教材给的量：晶状体和角膜的共同作用相当于凸透镜、视网膜相当于光屏，
 *   睫状体放松晶状体变薄看远／收缩变厚看近；
 *   近视眼像成在视网膜前、用凹透镜（发散）矫正；
 *   远视眼像成在视网膜后、用凸透镜（会聚）矫正；
 *   Φ=1/f（f 用 m）、度数=Φ×100、凸透镜正度数／凹透镜负度数；
 *   正常眼远点无限远、近点约 10 cm、明视距离约 25 cm。
 * 课件示意量（不是教材数据、不是实测，画面必须标注）：
 *   P_STD=60 D 正常眼放松时的等效焦度、A_YOUNG=5 D 调节力、
 *   CLEAR=0.25 D 清晰阈值、N_EYE=1.336、PUPIL_MM=4 瞳孔直径。
 * 简化眼把角膜与晶状体合成一个薄凸透镜，并忽略镜眼距离；
 * 聚散度 V=-1/u，眼镜与眼的焦度直接相加，只有 V+Pg+P0+A=R 时像落在视网膜上。
 * ========================================================= */
const EYE_RULE='人教版 2024 八上 5.4《眼睛和眼镜》：眼球好像一架照相机，晶状体和角膜的共同作用相当于凸透镜，'
  +'把来自物体的光会聚在视网膜上，形成倒立、缩小的实像；睫状体放松时晶状体比较薄，远处物体射来的光刚好会聚在视网膜上，'
  +'睫状体收缩时晶状体变厚，近处物体射来的光会聚在视网膜上。'
  +'近视眼只能看清近处、看不清远处：晶状体太厚折光能力太强，或者眼球在前后方向上太长，'
  +'来自远处某点的光会聚在视网膜前，到达视网膜时是一个模糊的光斑；用凹透镜能使光线发散来矫正。'
  +'远视眼只能看清远处、看不清近处：晶状体太薄折光能力太弱，或者眼球在前后方向上太短，'
  +'来自近处一点的光还没有会聚成一点就到达视网膜，形成模糊光斑；用凸透镜能使光会聚来矫正。';
const EYE_TEXTBOOK={
  model:'晶状体和角膜的共同作用相当于凸透镜，视网膜相当于光屏',
  image:'倒立、缩小的实像',
  accommodation:'睫状体放松→晶状体变薄→看远；睫状体收缩→晶状体变厚→看近',
  myopiaCause:'晶状体太厚、折光能力太强，或眼球在前后方向上太长',
  myopiaWhere:'像成在视网膜前，到达视网膜时是一个模糊的光斑',
  myopiaFix:'戴凹透镜，利用它使光线发散的特点',
  hyperopiaCause:'晶状体太薄、折光能力太弱，或眼球在前后方向上太短',
  hyperopiaWhere:'光还没有会聚成一点就到达视网膜，形成模糊光斑',
  hyperopiaFix:'戴凸透镜（远视眼镜／老花镜），利用它使光会聚的特点',
  diopter:'Φ = 1/f（f 用 m 作单位）；度数 = Φ × 100；凸透镜正度数、凹透镜负度数；焦距越短折光本领越大',
  points:'正常眼远点在无限远处，近点约 10 cm，明视距离约 25 cm',
  presbyopia:'人们上了年纪以后，睫状体对晶状体的调节能力减弱，近处、远处的物体都看不清楚'
};
const EYE_VIEW={
  P_STD:60, A_YOUNG:5, CLEAR:0.25, N_EYE:1.336, PUPIL_MM:4,
  nearPointCm:10, comfortCm:25,
  degMin:0, degMax:600, degStep:25,
  glass:{none:'不戴眼镜',concave:'凹透镜（近视镜）',convex:'凸透镜（远视镜／老花镜）'},
  eye:{normal:'正常眼',myopia:'近视眼',hyperopia:'远视眼'},
  cause:{axial:'眼球前后方向太长／太短',lens:'晶状体太厚／太薄'},
  demo:'课堂示意：简化眼把角膜与晶状体合成一个薄凸透镜，忽略镜眼距离；60 D、5 D、0.25 D 都是示意值，不是教材数据、不是实测'
};
function eyeRound(v,n){const k=Math.pow(10,n==null?3:n);return Math.round(v*k)/k}
function eyeParams(p){
  const q=p||{};
  const type=Object.prototype.hasOwnProperty.call(EYE_VIEW.eye,q.type)?q.type:'normal';
  const cause=q.cause==='lens'?'lens':'axial';
  const deg=Math.max(EYE_VIEW.degMin,Math.min(EYE_VIEW.degMax,Number(q.deg)||0));
  const glass=Object.prototype.hasOwnProperty.call(EYE_VIEW.glass,q.glass)?q.glass:'none';
  const gdeg=Math.max(EYE_VIEW.degMin,Math.min(EYE_VIEW.degMax,Number(q.gdeg)||0));
  const u=(q.u==='inf'||q.u===Infinity||q.u==null)?Infinity:Math.max(0.1,Math.min(10,Number(q.u)||0.1));
  const autoAcc=q.autoAcc!==false;
  const A=Math.max(0,Math.min(EYE_VIEW.A_YOUNG,Number(q.A)||0));
  return {type,cause,deg,glass,gdeg,u,autoAcc,A};
}
function eyeOf(q){
  const d=(q.type==='myopia'||q.type==='hyperopia')?q.deg/100:0;
  const s=q.type==='myopia'?1:-1;
  let R=EYE_VIEW.P_STD,P0=EYE_VIEW.P_STD;
  if(q.cause==='lens')P0+=s*d;else R-=s*d;
  return {type:q.type,cause:q.cause,deg:d*100,name:EYE_VIEW.eye[q.type],R,P0,Amax:EYE_VIEW.A_YOUNG};
}
function eyeVergence(u){return isFinite(u)?-1/u:0}
function eyeNeedA(e,u,Pg){return e.R-e.P0-Pg-eyeVergence(u)}
function eyeTargetA(e,u,Pg){return Math.max(0,Math.min(e.Amax,eyeNeedA(e,u,Pg)))}
function eyeGlassPower(q){return q.glass==='none'?0:(q.glass==='concave'?-1:1)*q.gdeg/100}
// dV>0 折光太强→像在视网膜前；dV<0 折光太弱→像在视网膜后
function eyeSolve(e,u,Pg,A){
  const V=eyeVergence(u),V2=V+Pg,Pe=e.P0+A,Vi=V2+Pe,dV=Vi-e.R;
  const clear=Math.abs(dV)<EYE_VIEW.CLEAR;
  return {V,V2,Pe,Vi,dV,clear,
    where:clear?'on':dV>0?'front':'behind',
    dmm:EYE_VIEW.N_EYE*1000*(1/Vi-1/e.R),
    blur:EYE_VIEW.PUPIL_MM*Math.abs(dV)};
}
// 戴镜后能看清的范围：教材说的「只能看清近处／只能看清远处」由这一组量给出
function eyeRange(e,Pg){
  const E0=e.P0+Pg-e.R,Et=E0+e.Amax;
  if(Et<-EYE_VIEW.CLEAR/2)return {none:true};
  return {none:false,
    far:E0>1e-6?1/E0:Infinity,
    near:Et>1e-6?1/Et:Infinity,
    farNeedsAcc:E0<-1e-6};
}
// 只作「验算」用：算出这只眼看清当前物体需要的镜片度数，不替学生下结论
function eyePrescribe(e,u){
  let p=0;
  if(e.type==='myopia'||e.type==='hyperopia')p=e.R-e.P0;
  else p=Math.max(0,eyeNeedA(e,u,0)-e.Amax);
  return Math.round(p*100/25)*25/100;
}
function eyeFrame(p){
  const q=eyeParams(p),e=eyeOf(q),Pg=eyeGlassPower(q);
  const A=q.autoAcc?eyeTargetA(e,q.u,Pg):q.A;
  const sol=eyeSolve(e,q.u,Pg,A);
  const rng=eyeRange(e,Pg);
  const curve=[];
  for(let d=-600;d<=600;d+=50){
    const pg=d/100,a=q.autoAcc?eyeTargetA(e,q.u,pg):q.A;
    curve.push({x:d,y:eyeRound(eyeSolve(e,q.u,pg,a).dV)});
  }
  return Object.assign({},q,{
    eye:e,glassPower:Pg,glassDeg:q.glass==='none'?0:(q.glass==='concave'?-1:1)*q.gdeg,
    A:eyeRound(A,2),targetA:eyeRound(eyeTargetA(e,q.u,Pg),2),
    V:eyeRound(sol.V),V2:eyeRound(sol.V2),Pe:eyeRound(sol.Pe),Vi:eyeRound(sol.Vi),
    dV:eyeRound(sol.dV),dmm:eyeRound(sol.dmm,2),blur:eyeRound(sol.blur,2),
    clear:sol.clear,where:sol.where,
    range:rng,prescribe:eyePrescribe(e,q.u),curve,
    lensThick:eyeRound(A/Math.max(1,e.Amax),3),
    rule:EYE_RULE,demo:EYE_VIEW.demo
  });
}
// 结论闸门：不戴镜的模糊组 + 戴对镜的清晰组都要自己记过，且两种眼型都做过
function eyeConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  const types=new Set(rs.map(r=>r.type));
  return types.size>=2
    && rs.some(r=>r.glass==='none'&&r.clear===false)
    && rs.some(r=>r.glass!=='none'&&r.clear===true);
}

/* =========================================================
 * 5.1《透镜》演示「两种透镜对光的作用」＋想想做做「用阳光测焦距」
 * 5.2《生活中的透镜》演示「观察投影仪」
 * ---------------------------------------------------------
 * 教材只给定性结论与操作步骤，不给具体数值；本层给的 f/u/v 是画面像素，
 * 一律标「课堂示意，不是实测、不是教材数据」。光线端点由这一层算好，
 * 画法层只负责把 rays 数组画出来，不另算第二套光路。
 * ========================================================= */
const LENS_ACTION_RULE='人教版 2024 八上 5.1《透镜》演示「两种透镜对光的作用」：'
  +'1. 让平行于透镜主光轴的几束光射向凸透镜，观察光通过透镜后的偏折方向；'
  +'2. 让平行于透镜主光轴的几束光射向凹透镜，观察光通过透镜后的偏折方向。'
  +'实验表明，凸透镜对光有会聚作用，凹透镜对光有发散作用；'
  +'因此凸透镜又叫会聚透镜，凹透镜又叫发散透镜。'
  +'凸透镜能使跟主光轴平行的光会聚在主光轴上的一点，这个点叫作焦点；'
  +'焦点到光心的距离叫作焦距；凸透镜两侧各有一个焦点，两侧的两个焦距相等；'
  +'凸透镜的焦距越小，对光的会聚作用越强。'
  +'想想做做：太阳离我们非常远，射到地面的阳光可以看做平行光；'
  +'让凸透镜正对着太阳光，把一张纸放在另一侧，调整距离，纸上出现一个很小、很亮的光斑，'
  +'用刻度尺测量纸到凸透镜的距离即为焦距。';
const LENS_ACTION_TEXTBOOK={
  demo:'演示 两种透镜对光的作用（平行主光轴的几束光，先凸透镜再凹透镜）',
  convex:'凸透镜对光有会聚作用，又叫会聚透镜',
  concave:'凹透镜对光有发散作用，又叫发散透镜',
  focus:'平行于主光轴的光会聚在主光轴上的一点叫焦点，焦点到光心的距离叫焦距',
  twoSides:'凸透镜两侧各有一个焦点，两侧的两个焦距相等',
  stronger:'凸透镜的焦距越小，对光的会聚作用越强',
  virtual:'平行于主光轴的光通过凹透镜后发散，发散光的反向延长线相交于主光轴上的虚焦点',
  rays:'三条特殊光线：平行主光轴的光（凸过焦点／凹反向延长过虚焦点）；过光心的光传播方向不变；过焦点的光折射后平行主光轴',
  caveat:'会聚不等于「一定交于一点」，指的是比原来更靠拢；发散指的是比原来更张开',
  sun:'想想做做：正对太阳光，另一侧用白纸找很小、很亮的光斑，量出纸到透镜的距离就是焦距',
  extension:'反向延长线必须画虚线'
};
/* 画面像素常量是课堂示意量，不是教材给的 cm 数值 */
const LENS_ACTION_VIEW={
  cy:270,srcX:110,lensX:430,rightX:890,leftX:70,h:62,
  thickF:150,thinF:235,concaveF:170,
  screen:{none:0,near:620,focus:0,far:820},
  demo:'课堂示意：这里的焦距、光线高度和光斑大小都是画面像素，用来把教材说的「更靠拢／更张开」画出来，不是教材数据、不是实测'
};
function lensActionParams(p){
  const q=p||{};
  return {
    lens:q.lens==='concave'?'concave':'convex',
    spec:q.spec==='thin'?'thin':'thick',
    ray:['parallel','center','focus'].indexOf(q.ray)>=0?q.ray:'parallel',
    screen:['none','near','focus','far'].indexOf(q.screen)>=0?q.screen:'none',
    sun:q.sun===true
  };
}
function lensActionFrame(p){
  const q=lensActionParams(p),V=LENS_ACTION_VIEW,cy=V.cy,lx=V.lensX,h=V.h;
  const convex=q.lens==='convex';
  const f=convex?(q.spec==='thin'?V.thinF:V.thickF):V.concaveF;
  const focusX=convex?lx+f:lx-f;
  const rays=[],hs=[-h,0,h];
  const push=(a,b,kind,flow)=>rays.push({from:[eyeRound(a[0],1),eyeRound(a[1],1)],
    to:[eyeRound(b[0],1),eyeRound(b[1],1)],kind,flow:!!flow});
  if(q.ray==='parallel'){
    hs.forEach(y=>{
      push([V.srcX,cy+y],[lx,cy+y],'primary',true);
      if(convex){
        push([lx,cy+y],[focusX,cy],'primary',true);
        // 焦点之后继续发散，提醒「会聚不等于一定交于一点」
        if(Math.abs(y)>1)push([focusX,cy],[V.rightX,cy-(y*(V.rightX-focusX)/f)],'primary',true);
      }else{
        const y2=cy+y*(1+(V.rightX-lx)/f);
        push([lx,cy+y],[V.rightX,y2],'primary',true);
        if(Math.abs(y)>1)push([lx,cy+y],[focusX,cy],'extension',false);
      }
    });
  }else if(q.ray==='center'){
    // 过光心的光传播方向不变
    const y0=cy-h;
    push([V.srcX,y0],[lx,cy],'primary',true);
    push([lx,cy],[V.rightX,cy+(cy-y0)*(V.rightX-lx)/(lx-V.srcX)],'primary',true);
    push([V.srcX,cy],[V.rightX,cy],'primary',true);
  }else{
    // 过焦点（凸）／射向虚焦点（凹）的入射光，折射后平行主光轴
    const aim=convex?lx-f:lx+f;
    hs.forEach(y=>{
      const yIn=cy+y*(lx-V.srcX)/(lx-aim);
      push([V.srcX,yIn],[lx,cy+y],'primary',true);
      /* 凸透镜：入射光真的从物侧焦点射来，这一段本就是实光线，不再叠一条虚线；
       * 凹透镜：光只是「射向」像侧虚焦点，透镜之后的那一段才是反向延长虚线。 */
      if(!convex)push([lx,cy+y],[aim,cy],'extension',false);
      push([lx,cy+y],[V.rightX,cy+y],'primary',true);
    });
  }
  // 光屏：凸透镜像侧才有「最小最亮的光斑」；凹透镜永远接不到
  const sx=q.screen==='focus'?(convex?focusX:V.rightX-70):V.screen[q.screen];
  const dist=q.screen==='none'?0:Math.abs(sx-focusX);
  const spotR=q.screen==='none'?0:Math.max(3,Math.min(46,3+dist*0.18));
  const minBright=convex&&q.screen==='focus';
  const sunF=convex?f:0;
  const curve=[];
  for(let i=0;i<=24;i++){
    const ff=110+i*7;
    curve.push({x:ff,y:eyeRound(V.h/ff,4)});
  }
  return Object.assign({},q,{
    f,focusX,otherFocusX:convex?lx-f:0,needOtherFocus:convex&&q.ray==='focus',
    screenX:sx,spotR:eyeRound(spotR,1),minBright,
    rays,curve,sunF,
    bend:convex?'向主光轴靠拢（会聚）':'远离主光轴张开（发散）',
    alias:convex?'会聚透镜':'发散透镜',
    focusKind:convex?'real':'virtual',
    focusName:convex?'焦点 F（实际光线会聚）':'虚焦点 F（反向延长线相交）',
    specName:q.spec==='thin'?'扁一些（焦距大）':'鼓一些（焦距小）',
    hasExtension:!convex,
    rule:LENS_ACTION_RULE,demo:LENS_ACTION_VIEW.demo
  });
}
function lensActionConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return rs.some(r=>r.lens==='convex')&&rs.some(r=>r.lens==='concave')
    && rs.some(r=>r.ray==='parallel')&&rs.some(r=>r.minBright===true);
}

const PROJECTOR_RULE='人教版 2024 八上 5.2《生活中的透镜》演示「观察投影仪」：'
  +'把投影仪上的平面镜（反光镜）取下，将投影片放到载物台上，调节镜头，'
  +'在天花板上就能得到投影片上图案清晰的像，观察像的大小、正倒。'
  +'投影仪的镜头相当于一个凸透镜，屏幕相当于光屏；'
  +'投影片上的图案通过凸透镜成倒立、放大的实像，再通过平面镜改变光的传播方向，'
  +'使得向上射的光能在屏幕上成像；倒立放置投影片，可以在屏幕上看到正立的像。'
  +'投影片离镜头越近，像到镜头的距离越远，屏幕上所成的像越大。';
const PROJECTOR_TEXTBOOK={
  device:'投影仪构造：凹面镜（增强照在投影片上的光）、螺纹透镜（聚光）、平面镜（改变光路）、凸透镜（成像）、屏幕（相当于光屏）',
  demo:'取下平面镜，投影片放载物台上，调节镜头，在天花板上得到清晰的像，观察大小、正倒',
  image:'投影片在屏幕上的像是倒立、放大的实像，投影片和像分别位于镜头两侧',
  distance:'投影片到镜头的距离小于屏幕到镜头的距离；物距大于一倍焦距小于二倍焦距',
  mirror:'平面镜的作用是改变光的传播方向，不是成像',
  inverted:'倒立放置投影片，可以在屏幕上看到正立的像',
  bigger:'投影片离镜头越近，像到镜头的距离越远，屏幕上所成的像越大；屏幕相应远离镜头',
  real:'实像由实际光线会聚而成，能用光屏承接',
  same:'幻灯机、电影放映机与投影仪的原理相同'
};
/* 教材剖面：投影片在下、镜头在上、光竖直向上，45° 平面镜把光折向屏幕。
 * f/u/v 是画面像素示意量，满足 f<u<2f 且 v>2f，用来把教材定性结论画出来。 */
const PROJECTOR_VIEW={
  axisX:330,filmY:430,mirrorY:150,ceilingY:88,f:60,objW:52,screenBase:200,
  u:{near:75,mid:90,far:105},
  demo:'课堂示意：物距、像距、放大倍数与屏幕位置都用画面像素按 1/f=1/u+1/v 折算，'
    +'只为把教材说的「f＜u＜2f 成倒立放大实像」「投影片越近像越大、屏幕要远离」画出来；'
    +'光路是装置剖面示意，不是精确成像作图，不是教材数据、不是实测'
};
function projectorParams(p){
  const q=p||{};
  return {
    film:q.film==='inverted'?'inverted':'upright',
    lensDist:['near','mid','far'].indexOf(q.lensDist)>=0?q.lensDist:'mid',
    mirror:q.mirror==='off'?'off':'on'
  };
}
function projectorFrame(p){
  const q=projectorParams(p),V=PROJECTOR_VIEW;
  const u=V.u[q.lensDist],f=V.f;
  const v=1/(1/f-1/u),m=v/u;
  // 教材：上下伸缩镜头改物距，所以镜头 y 随 u 真的移动
  const lensY=V.filmY-u;
  /* 45° 平面镜过 (axisX,mirrorY)、斜率 −1，即 x+y=C。
   * 关于它做镜像：(x,y)→(C−y,C−x)，竖直向上的光轴折成水平向右。
   * 「没有平面镜时」像面在镜头上方 vPixTrue 处，折过去就是右侧屏幕：
   * screenX = axisX + mirrorY − (lensY − vPixTrue)，与原来的示意折算数值相同。 */
  const C=V.axisX+V.mirrorY,aperture=30;
  const vPixTrue=v*1.6+V.screenBase;
  const screenX=eyeRound(Math.max(560,Math.min(880,C-lensY+vPixTrue)),1);
  const imageH=eyeRound(Math.min(190,V.objW*m),1);
  const k=imageH/(2*V.objW);          // 屏幕上像点半高 = k·物点偏移
  const imageY=V.mirrorY;             // 像中心与反射后的水平光轴同一高度
  const rays=[],imagePoints=[];
  const push=(a,b,stage,band)=>rays.push({from:[eyeRound(a[0],1),eyeRound(a[1],1)],
    to:[eyeRound(b[0],1),eyeRound(b[1],1)],kind:'primary',flow:true,stage,band});
  // 光源→凹面镜／螺纹透镜→投影片
  push([V.axisX,486],[V.axisX,V.filmY],'source',0);
  /* 教材「实像由实际光线会聚而成」：投影片上取三个物点，每点各走两条孔径光线，
   * 经凸透镜折射后本该会聚到像点；45° 镜只是把这段会聚光路折向屏幕（镜像法求反射点）。
   * 不再把三点压成一条重叠的水平线。 */
  [-V.objW,0,V.objW].forEach((off,bi)=>{
    const band=bi-1;                       // −1／0／1，给画法层分色
    const offEff=q.film==='inverted'?-off:off;   // 投影片倒放，像点上下互换
    const O=[V.axisX+off,V.filmY];
    const P=q.mirror==='on'
      ? [screenX,imageY+k*offEff]                // 屏幕上的像点
      : [V.axisX-k*offEff,V.ceilingY];           // 天花板上的像点
    imagePoints.push({x:eyeRound(P[0],1),y:eyeRound(P[1],1),band});
    const Q=q.mirror==='on'
      ? [C-P[1],C-P[0]]                         // 屏幕像点关于镜面反射回去的「虚目标」
      : P;
    [-aperture,aperture].forEach(ap=>{
      const L=[V.axisX+ap,lensY];
      push(O,L,'in',band);
      if(q.mirror==='on'){
        // L→Q 与镜面 x+y=C 的交点就是反射点，R→P 是反射之后的那一段
        const s1=L[0]+L[1]-C,s2=Q[0]+Q[1]-C;
        const t=eyeRound(s1/(s1-s2),4);
        const R=[L[0]+t*(Q[0]-L[0]),L[1]+t*(Q[1]-L[1])];
        push(L,R,'mirror',band);
        push(R,P,'out',band);
      }else push(L,P,'ceiling',band);
    });
  });
  const showUpright=q.film==='inverted';
  const curve=[];
  for(let i=0;i<=24;i++){
    const uu=62+i*2,vv=1/(1/f-1/uu);
    curve.push({x:uu,y:eyeRound(vv/uu,3)});
  }
  return Object.assign({},q,{
    u,v:eyeRound(v,1),m:eyeRound(m,2),lensY:eyeRound(lensY,1),screenX,imageH,imageY,
    imagePoints,reflectionC:C,aperture,
    mirrorRays:rays.filter(r=>r.stage==='out').length,
    ceilingRays:rays.filter(r=>r.stage==='ceiling').length,
    rays,curve,
    betweenFU:u>f&&u<2*f,
    imageKind:'倒立、放大的实像',
    screenMount:q.mirror==='on'?'屏幕（墙壁）':'天花板',
    mirrorRole:'改变光的传播方向',
    screenUpright:showUpright,
    filmName:showUpright?'投影片倒放':'投影片正放',
    lensName:{near:'镜头离投影片较近',mid:'镜头离投影片适中',far:'镜头离投影片较远'}[q.lensDist],
    rule:PROJECTOR_RULE,demo:PROJECTOR_VIEW.demo
  });
}
function projectorConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return new Set(rs.map(r=>r.lensDist)).size>=2
    && rs.some(r=>r.mirror==='off')&&rs.some(r=>r.mirror==='on')
    && rs.some(r=>r.film==='inverted');
}

/* =========================================================
 * 第八十三节：人教版 2024 八上 4.1 / 4.2 / 4.4 三处教材实验
 * ---------------------------------------------------------
 * 三套规则都是纯函数「一帧」：画面、读数区、记录表、图表、结论闸门、
 * 专项判据全读同一帧，宿主不另算第二套。
 * 直线传播：均匀介质按 Snell 求入射方向，再用梯度折射的射线方程
 *   dt/ds = (∇n − (t·∇n)t)/n 逐段推进；不搅匀的浓糖水 n 随深度增大，
 *   水平光束明显向下弯，搅匀后 ∇n=0 重新变直（不是画一条假曲线）。
 * 漫反射：每个微面法线逐条算 d′ = d − 2(d·n)n，每条都满足反射定律。
 * 硬币重现：n水 sin i = n空气 sin r 反解水面出射点 + 碗沿遮挡判定 +
 *   反向延长求变浅的虚像，超过临界角会全反射。
 * 像素坐标、浓度梯度、微面斜率与观察者位置是课堂示意，不是教材实测数值。
 * ========================================================= */
const STRAIGHT_TEXTBOOK={
  demo:'人教版 2024 八上 4.1《光的直线传播》想想做做「探究光的直线传播」：向盛水的玻璃水槽内滴几滴牛奶，搅拌均匀后，用激光笔将一束光射到水中，观察光在水中的传播径迹；再用激光笔将一束光射到玻璃砖中，观察光在玻璃中的传播径迹。',
  uneven:'配套演示「光在不均匀介质中的传播」：在玻璃缸中盛入清水，沿缸壁轻轻注入浓糖水，不搅拌，从侧壁水平照射激光，缸内光的路径是弯的；用玻璃棒搅拌均匀后，路径重新变直。',
  law:'光在同种均匀介质中沿直线传播。空气、水、玻璃等透明物质可以作为光传播的介质。',
  model:'物理学中常用一条带箭头的直线表示光的传播径迹和方向，这样的直线叫光线；光线是人们建立的理想模型，不是客观存在的。',
  evidence:'〔规范性·教材原文，强〕想想做做两步与「同种均匀介质」结论；〔配套教案／课件·中〕水中滴牛奶、玻璃砖磨砂面、喷雾水雾、浓糖水不搅匀；〔本项目工程判断·弱〕三束平行光、浓度梯度与像素折算均为课堂示意，不是实测。'
};
const STRAIGHT_RULE='光在同种均匀介质中沿直线传播。均匀介质里折射率不随位置变，∇n=0，射线方程 dt/ds=0 给出恒定方向；'
  +'浓糖水没搅匀时下层浓度大、折射率随深度增大，∇n≠0 使水平光束逐段向下弯，径迹不再是直线；搅匀后折射率处处相同，径迹重新变直。'
  +'在空气与介质交界处本来就会发生偏折，偏折与「介质内部是否均匀」是两件事。';
const STRAIGHT_VIEW=Object.freeze({
  W:960,H:520,surfaceY:170,bottomY:400,tankX:170,tankW:560,
  centerX:450,beamOffsets:[-90,0,90],sideY:[230,285,340],laserY:88,
  ds:6,glassBottomY:340,
  airN:1,waterN:1.33,glassN:1.50,sugarTopN:1.333,sugarBottomN:1.55,
  steps:{
    milk:{name:'① 水中滴几滴牛奶，搅匀',medium:'milkWater',short:'滴牛奶·搅匀'},
    laser:{name:'② 激光射入水中，看径迹',medium:'milkWater',short:'射入水中'},
    glass:{name:'③ 换玻璃砖，看径迹',medium:'glass',short:'射入玻璃砖'},
    sugar:{name:'④ 沿缸壁注浓糖水，不搅拌',medium:'sugarUneven',short:'浓糖水·不搅拌'},
    stir:{name:'⑤ 用玻璃棒搅匀，再看径迹',medium:'sugarStirred',short:'搅匀后再看'}
  },
  media:{
    milkWater:{name:'滴了牛奶并搅匀的水（均匀）',uniform:true,top:1.33,bottom:1.33},
    glass:{name:'玻璃砖（均匀）',uniform:true,top:1.50,bottom:1.50},
    sugarUneven:{name:'没搅匀的浓糖水（不均匀）',uniform:false,top:1.333,bottom:1.55},
    sugarStirred:{name:'搅匀后的糖水（均匀）',uniform:true,top:1.4415,bottom:1.4415}
  },
  demo:'课堂示意：三束平行光、糖水浓度梯度与像素折算不是教材给的实测数据；折射率取水 1.33、玻璃 1.50，糖水梯度为示意量；从侧壁水平照射时忽略薄玻璃壁的折射。'
});
function straightLineParams(p){
  const q=p||{},V=STRAIGHT_VIEW;
  const step=V.steps[q.step]?q.step:'milk';
  const angle=Math.max(0,Math.min(35,Number(q.angle==null?20:q.angle)));
  return {step,angle,medium:V.steps[step].medium};
}
function straightLineFrame(p){
  const q=straightLineParams(p),V=STRAIGHT_VIEW,M=V.media[q.medium];
  const i=q.angle*Math.PI/180,sinI=Math.sin(i);
  const nTop=M.top,nBottom=M.bottom;
  const refractTop=Math.asin(Math.min(1,sinI/nTop));
  const sideEntry=q.medium==='sugarUneven'||q.medium==='sugarStirred';
  const bottomY=q.medium==='glass'?V.glassBottomY:V.bottomY;
  const grad=(nBottom-nTop)/(bottomY-V.surfaceY);
  const airRays=[],mediumRays=[],exitRays=[],referenceRays=[];
  V.beamOffsets.forEach((off,band)=>{
    let x,y,tx,ty,pts;
    if(sideEntry){
      /* 教材演示：从侧壁水平照射，介质内部按梯度折射的射线方程逐段推进 */
      x=V.tankX;y=V.sideY[band];tx=1;ty=0;pts=[[x,y]];
      const steps=Math.round((V.tankW*0.5)/V.ds);
      for(let k=0;k<steps;k++){
        const n=nTop+grad*(y-V.surfaceY);
        const ax=(grad/n)*(-tx*ty),ay=(grad/n)*(tx*tx);
        tx+=V.ds*ax;ty+=V.ds*ay;
        const L=Math.hypot(tx,ty);tx/=L;ty/=L;
        x+=V.ds*tx;y+=V.ds*ty;
        pts.push([eyeRound(x,1),eyeRound(y,1)]);
      }
      referenceRays.push({from:[V.tankX,V.sideY[band]],to:[x,V.sideY[band]],band,stage:'straight-ref'});
    }else{
      const xEntry=V.centerX+off;
      const xStart=xEntry-Math.tan(i)*(V.surfaceY-V.laserY);
      airRays.push({from:[eyeRound(xStart,1),V.laserY],to:[xEntry,V.surfaceY],band,stage:'air'});
      /* 交界处按 Snell 折射；介质均匀，之后方向恒定 */
      tx=Math.sin(refractTop);ty=Math.cos(refractTop);
      x=xEntry;y=V.surfaceY;pts=[[x,y]];
      const steps=Math.round((bottomY-V.surfaceY)/V.ds);
      for(let k=0;k<steps;k++){
        x+=V.ds*tx;y+=V.ds*ty;
        pts.push([eyeRound(x,1),eyeRound(y,1)]);
      }
      if(q.medium==='glass'){
        exitRays.push({from:[x,bottomY],to:[eyeRound(x+Math.tan(i)*90,1),bottomY+90],band,stage:'exit'});
      }
    }
    const bend=sideEntry?eyeRound(y-V.sideY[band],1):0;
    mediumRays.push({points:pts,band,stage:'medium',bend,straight:M.uniform});
  });
  const bend=eyeRound(Math.max(...mediumRays.map(r=>Math.abs(r.bend))),1);
  const curve=[];
  for(let k=0;k<25;k++){
    const a=k*60/24;
    curve.push({x:a,y:eyeRound(Math.asin(Math.min(1,Math.sin(a*Math.PI/180)/nTop))*180/Math.PI,2)});
  }
  let statusText;
  if(!M.uniform){
    statusText='沿缸壁注入浓糖水没有搅拌，下层浓度大、折射率随深度增大，三束水平光的径迹逐段向下弯'
      +'（末端比直线低 '+bend+' 像素，示意）；用玻璃棒搅匀后重新变直。说明光在同种均匀介质中沿直线传播。';
  }else if(q.medium==='glass'){
    statusText='光在玻璃砖里也是直的，出射光与入射光平行；空气、水、玻璃都是能传播光的介质。'
      +'激光从空气斜射入玻璃，入射 '+q.angle+'°，折射 '+eyeRound(refractTop*180/Math.PI,1)+'°。';
  }else if(sideEntry){
    statusText='糖水搅匀后折射率处处相同，三束水平光的径迹重新变成直线，末端偏低 '+bend+' 像素（应为 0，示意）；'
      +'与第④步对照，说明「同种均匀介质」这个条件不能少。';
  }else{
    statusText='在'+M.name+'里，三束平行光的径迹都是直的；光在空气中和介质中都沿直线传播，'
      +'在交界处发生偏折（入射 '+q.angle+'°，折射 '+eyeRound(refractTop*180/Math.PI,1)+'°）。';
  }
  return {kind:'straightLine',step:q.step,stepName:V.steps[q.step].name,stepShort:V.steps[q.step].short,
    angle:q.angle,medium:q.medium,mediumName:M.name,uniform:M.uniform,
    nTop,nBottom,incidentAngle:q.angle,refractAngle:eyeRound(refractTop*180/Math.PI,2),
    airRays,mediumRays,exitRays,referenceRays,bend,curve,sideEntry,bottomY,
    straight:M.uniform,statusText,
    rule:STRAIGHT_RULE,textbook:STRAIGHT_TEXTBOOK,demo:V.demo};
}
function straightLineConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return new Set(rs.map(r=>r.medium)).size>=3
    && rs.some(r=>!r.uniform)
    && new Set(rs.map(r=>r.angle)).size>=2;
}

const DIFFUSE_TEXTBOOK={
  demo:'人教版 2024 八上 4.2《光的反射》「镜面反射和漫反射」（图 4.2-6／4.2-7）：阳光射到镜子上，迎着反射光的方向可以看到刺眼的光，而在其他方向却看不到反射的阳光；如果阳光射到白纸上，则无论在哪个方向看，都能看到纸被照亮了，但不会感到刺眼。',
  law:'镜面很平整、光滑，一束平行光照射到镜面上后会被平行地反射，这种反射叫镜面反射；看上去很平的白纸在显微镜下凹凸不平，会把一束平行光向着四面八方反射，这种反射叫漫反射。正是由于桌椅、书本等物体会对照射到其上的光产生漫反射，我们才可以从不同方向看到它们。',
  pollution:'现在城市里越来越多的高楼大厦采用玻璃幕墙、磨光的大理石作为装饰，强烈的太阳光照射到这些光滑表面时会发生镜面反射，炫目的光干扰人们的正常生活，造成「光污染」。',
  discuss:'想想议议：有时黑板反射的光会「晃」着一些同学的眼睛；请画出这种现象的光路，并提出保护眼睛的建议。',
  think:'〔配套教师用书／旧版想想做做·中〕晚上在桌上铺一张白纸，把一小块平面镜平放在纸上，让手电筒的光正对着平面镜照射，从侧面看去，白纸被照亮而平面镜比较暗。',
  evidence:'〔规范性·教材原文，强〕镜面反射／漫反射定义、微观凹凸不平、各方向看到物体、光污染、黑板反光想想议议；〔配套教案／教师用书·中〕「漫反射的每一条光线仍遵守反射定律」、白纸与小平面镜小实验；〔本项目工程判断·弱〕微面斜率、观察者位置与像素亮度为示意量。'
};
const DIFFUSE_RULE='反射定律对每一条光线都成立：d′ = d − 2(d·n)n，n 是入射点的局部法线。'
  +'镜面各点法线平行，所以平行入射光被平行反射，只在反射方向看得见刺眼的光；'
  +'白纸、毛玻璃表面微观凹凸不平，各点法线方向不同，平行光被反射向四面八方，'
  +'所以从各个方向都能看到它被照亮却不刺眼。漫反射不违反反射定律，只是法线各不相同。';
const DIFFUSE_VIEW=Object.freeze({
  W:960,H:520,surfaceY:320,left:150,right:810,startY:120,facetCount:16,
  rayLen:240,eyeR:38,hitCount:5,
  roughSlopes:[-14,9,-20,16,-8,22,-11,7,-18,13,-6,19,-15,10,-22,5],
  surfaces:{
    mirror:{name:'平整光滑的镜面（教材：镜子／玻璃幕墙）',rough:false,short:'镜面'},
    paper:{name:'白纸（显微镜下凹凸不平）',rough:true,short:'白纸'},
    glass:{name:'毛玻璃片（粗糙面）',rough:true,short:'毛玻璃'},
    blackboard:{name:'涂漆黑板（想想议议：反光晃眼）',rough:false,short:'黑板'}
  },
  views:{
    toward:{name:'迎着反射光的方向',short:'迎着反射光'},
    side:{name:'从侧面看',short:'从侧面看'},
    around:{name:'从各个方向看',short:'各方向'}
  },
  demo:'课堂示意：微面斜率、5 束平行光、观察者位置与亮暗判定都是画面示意量，不是教材给的实测数据或真实亮度值。'
});
function diffuseParams(p){
  const q=p||{},V=DIFFUSE_VIEW;
  return {surface:V.surfaces[q.surface]?q.surface:'mirror',
    view:V.views[q.view]?q.view:'toward',
    angle:Math.max(0,Math.min(40,Number(q.angle==null?30:q.angle)))};
}
function diffuseFacets(rough){
  const V=DIFFUSE_VIEW,n=V.facetCount;
  const L=V.left-40,R=V.right+40,w=(R-L)/n;
  const out=[];
  for(let k=0;k<n;k++){
    const slope=rough?V.roughSlopes[k%V.roughSlopes.length]:0;
    const a=L+k*w,b=a+w,rad=slope*Math.PI/180;
    const ay=V.surfaceY-Math.tan(rad)*w/2,by=V.surfaceY+Math.tan(rad)*w/2;
    out.push({a:[eyeRound(a,1),eyeRound(ay,1)],b:[eyeRound(b,1),eyeRound(by,1)],
      slope,n:[Math.sin(rad),-Math.cos(rad)]});
  }
  return out;
}
function diffuseHit(P,d,facets){
  let best=null;
  facets.forEach((fc,idx)=>{
    const A=fc.a,B=fc.b,e=[B[0]-A[0],B[1]-A[1]];
    const den=d[0]*e[1]-d[1]*e[0];
    if(Math.abs(den)<1e-9)return;
    const ax=A[0]-P[0],ay=A[1]-P[1];
    const t=(ax*e[1]-ay*e[0])/den,u=(ax*d[1]-ay*d[0])/den;
    if(t>0&&u>=-1e-6&&u<=1+1e-6&&(!best||t<best.t)){
      best={t,u,idx,point:[P[0]+t*d[0],P[1]+t*d[1]],facets:fc};
    }
  });
  return best;
}
function diffuseFrame(p){
  const q=diffuseParams(p),V=DIFFUSE_VIEW,S=V.surfaces[q.surface];
  const facets=diffuseFacets(S.rough);
  const i=q.angle*Math.PI/180,d=[Math.sin(i),Math.cos(i)];
  const incidentRays=[],reflectedRays=[];
  let maxLawError=0;
  for(let band=0;band<V.hitCount;band++){
    const hitX=V.left+(V.right-V.left)*(band+0.5)/V.hitCount;
    const P=[hitX-Math.tan(i)*(V.surfaceY-V.startY),V.startY];
    const hit=diffuseHit(P,d,facets);
    if(!hit)continue;
    const n=hit.facets.n,dn=d[0]*n[0]+d[1]*n[1];
    const r=[d[0]-2*dn*n[0],d[1]-2*dn*n[1]];
    const angIn=Math.acos(Math.max(-1,Math.min(1,-dn)))*180/Math.PI;
    const angOut=Math.acos(Math.max(-1,Math.min(1,r[0]*n[0]+r[1]*n[1])))*180/Math.PI;
    maxLawError=Math.max(maxLawError,Math.abs(angIn-angOut));
    const H=[eyeRound(hit.point[0],1),eyeRound(hit.point[1],1)];
    incidentRays.push({from:[eyeRound(P[0],1),eyeRound(P[1],1)],to:H,band,stage:'in',
      angleIn:eyeRound(angIn,2),facet:hit.idx,slope:hit.facets.slope});
    reflectedRays.push({from:H,to:[eyeRound(H[0]+r[0]*V.rayLen,1),eyeRound(H[1]+r[1]*V.rayLen,1)],
      band,stage:'out',angleOut:eyeRound(angOut,2),facet:hit.idx,slope:hit.facets.slope,
      dir:[eyeRound(r[0],4),eyeRound(r[1],4)]});
  }
  const spec=[Math.sin(i),-Math.cos(i)];
  const observers={
    toward:[V.left+(V.right-V.left)/2+spec[0]*V.rayLen*0.82,
      V.surfaceY+spec[1]*V.rayLen*0.82],
    side:[V.left+34,V.surfaceY-190]
  };
  const aroundPts=[];
  for(let k=0;k<5;k++){
    const a=(20+k*35)*Math.PI/180;
    aroundPts.push([V.left+(V.right-V.left)/2+Math.cos(a)*210,
      V.surfaceY-Math.sin(a)*210]);
  }
  function distToSeg(P,A,B){
    const dx=B[0]-A[0],dy=B[1]-A[1],L2=dx*dx+dy*dy;
    if(L2<1e-9)return Math.hypot(P[0]-A[0],P[1]-A[1]);
    let t=((P[0]-A[0])*dx+(P[1]-A[1])*dy)/L2;
    t=Math.max(0,Math.min(1,t));
    return Math.hypot(P[0]-(A[0]+t*dx),P[1]-(A[1]+t*dy));
  }
  const hitsEye=P=>reflectedRays.some(r=>distToSeg(P,r.from,r.to)<=V.eyeR);
  const towardSeen=hitsEye(observers.toward),sideSeen=hitsEye(observers.side);
  const seenCount=aroundPts.filter(hitsEye).length;
  /* 「各个方向都能看到」用反射方向的角分布来判，不靠 5 条离散光线碰巧穿过 5 个观察点 */
  const outAngles=reflectedRays.map(r=>Math.atan2(r.dir[0],-r.dir[1])*180/Math.PI);
  const spread=outAngles.length?eyeRound(Math.max(...outAngles)-Math.min(...outAngles),1):0;
  const seenFromAll=S.rough&&spread>=45;
  const seen=q.view==='around'?(S.rough?seenFromAll:towardSeen)
    :(q.view==='toward'?towardSeen:sideSeen);
  const glare=seen&&!S.rough&&q.view==='toward';
  const dark=!seen&&!S.rough&&q.view==='side';
  const curve=[];
  for(let k=0;k<25;k++){
    const a=k*60/24;
    curve.push({x:a,y:eyeRound(a,2)});
  }
  let statusText;
  if(!S.rough&&q.view==='toward'){
    statusText='镜面平整光滑，'+incidentRays.length+' 束平行光被平行地反射；迎着反射光的方向有很强的光进眼睛，感到刺眼，这是镜面反射。'
      +(q.surface==='blackboard'?' 黑板「反光」晃眼、粉笔字反而看不清，就是这个道理。':'');
  }else if(!S.rough&&q.view==='side'){
    statusText='镜面反射把光集中射向一个方向，从侧面几乎没有反射光进入眼睛，所以镜子／黑板这一块看起来比较暗。';
  }else if(S.rough){
    statusText=S.name+'表面微观凹凸不平，各入射点法线方向不同，'+incidentRays.length+' 束平行光被反射向四面八方；'
      +'反射方向分布在 '+spread+'° 的角度范围里（课堂示意），所以从各个方向都能看到它被照亮却不刺眼。漫反射的每一条光线仍遵守反射定律。';
  }else{
    statusText='换一个方向看：'+V.views[q.view].name+'，'+(seen?'有':'没有')+'反射光进入眼睛。';
  }
  return {kind:'diffuse',surface:q.surface,surfaceName:S.name,rough:S.rough,
    view:q.view,viewName:V.views[q.view].name,viewShort:V.views[q.view].short,
    angle:q.angle,facets,incidentRays,reflectedRays,observers,aroundPts,
    towardSeen,sideSeen,seenCount,seen,glare,dark,parallelOut:!S.rough,
    spread,seenFromAll,outAngles,
    maxLawError:eyeRound(maxLawError,4),lawOK:maxLawError<0.01,curve,
    statusText,rule:DIFFUSE_RULE,textbook:DIFFUSE_TEXTBOOK,demo:V.demo};
}
function diffuseConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return rs.some(r=>r.surface==='mirror'&&r.view==='toward')
    && rs.some(r=>r.surface==='mirror'&&r.view==='side')
    && rs.filter(r=>r.rough).length>=2
    && rs.some(r=>r.view==='around');
}

const COIN_TEXTBOOK={
  demo:'人教版 2024 八上 4.4《光的折射》节前「问题」栏目（图 4.4-1 让硬币出现）：在一个空碗中放一枚硬币，慢慢蹲下，当低至某一个观察位置时，就无法看到硬币了；但慢慢往碗中倒水，在同一个观察位置就又能看到碗中的硬币了。',
  think:'〔旧版教材想想议议·中〕起初茶碗看起来是空的，但慢慢往茶碗中倒水，就会发现碗中原来还藏着一枚硬币；尝试在家里表演这个小魔术，并向其他人解释。',
  law:'光从空气斜射入水中或玻璃中时，折射光线向法线方向偏折，折射角小于入射角；如果让光逆着折射光的方向从水射入空气中，进入空气中的折射光逆着原来入射光的方向射出，即在折射现象中光路可逆。',
  explain:'池底某点反射的光从水中斜射向空气时会发生偏折，逆着折射光看去，就会感觉这点的位置升高了，即池水看起来比实际的浅。硬币重新出现与「池水变浅」是同一个道理；看到的硬币是变浅的虚像。',
  evidence:'〔规范性·教材原文，强〕节前问题「让硬币出现」、折射规律与光路可逆、池水变浅的解释；〔旧版想想议议／教师用书·中〕茶碗藏硬币、保持眼睛与杯子位置不变、虚像变浅；〔本项目工程判断·弱〕碗形、眼位、水位与像素折算为示意量，折射率取水 1.33。'
};
const COIN_RULE='光从水斜射入空气时 n水 sin i = n空气 sin r，因 n水>n空气，r>i，折射光偏离法线、更贴近水面；'
  +'空碗时硬币被碗沿挡住，光沿直线传播到不了眼睛；倒水后，硬币的光先在水中走较陡的一段，'
  +'到水面折射成较平的一段越过碗沿进入眼睛，眼睛逆着折射光反向延长看到升高了的虚像。'
  +'当 sin i > n空气/n水 时发生全反射，光出不了水面。';
const COIN_VIEW=Object.freeze({
  W:960,H:520,left:300,right:660,rimY:255,bottomY:400,
  bottomLeft:350,bottomRight:610,
  coin:{x:430,y:392,r:15},
  eye:{x:820,standing:60,crouch:180,lower:235},
  waterTopY:270,nWater:1.33,nAir:1,
  eyes:{standing:'站着（还能看见硬币）',crouch:'慢慢蹲下，刚好看不见',lower:'再蹲低一点'},
  demo:'课堂示意：碗形、眼位、水位与像素折算不是教材给的实测尺寸；折射率取水 1.33、空气 1，按 Snell 定律反解水面出射点。'
});
function coinParams(p){
  const q=p||{},V=COIN_VIEW;
  return {water:Math.max(0,Math.min(100,Number(q.water==null?0:q.water))),
    eye:V.eyes[q.eye]?q.eye:'crouch',showVirtual:q.showVirtual!==false};
}
function coinSolve(waterY,eyeY){
  const V=COIN_VIEW,c=V.coin,e=V.eye,dy=c.y-waterY;
  if(dy<=0)return null;
  function yAtEye(xs){
    const i=Math.atan2(xs-c.x,dy),s=V.nWater*Math.sin(i)/V.nAir;
    if(s>=0.999999)return null;
    return waterY-(e.x-xs)/Math.tan(Math.asin(s));
  }
  const valid=[],hi=V.right-1;
  for(let k=0;k<240;k++){
    const xs=c.x+0.5+(hi-c.x-0.5)*k/239,v=yAtEye(xs);
    if(v!=null)valid.push([xs,v]);
  }
  if(valid.length<2)return null;
  const a=valid[0],b=valid[valid.length-1];
  if(!(a[1]<=eyeY&&eyeY<=b[1]))return null;
  let lo=a[0],hh=b[0];
  for(let k=0;k<70;k++){
    const mid=(lo+hh)/2,v=yAtEye(mid);
    if(v==null||v<eyeY)lo=mid;else hh=mid;
  }
  const xs=(lo+hh)/2,i=Math.atan2(xs-c.x,dy),s=V.nWater*Math.sin(i)/V.nAir;
  if(s>=0.999999)return null;
  const r=Math.asin(s);
  const yRim=waterY-(V.right-xs)/Math.tan(r);
  const virtualY=waterY+(xs-c.x)/Math.tan(r);
  return {xs:eyeRound(xs,1),iDeg:eyeRound(i*180/Math.PI,2),rDeg:eyeRound(r*180/Math.PI,2),
    yRim:eyeRound(yRim,1),clear:yRim<=V.rimY,
    virtualY:eyeRound(virtualY,1),rise:eyeRound(c.y-virtualY,1),
    waterY:eyeRound(waterY,1),totalReflection:false};
}
function coinFrame(p){
  const q=coinParams(p),V=COIN_VIEW,c=V.coin,e=V.eye;
  const eyeY=V.eye[q.eye];
  const waterY=V.bottomY-(q.water/100)*(V.bottomY-V.waterTopY);
  const t=(V.right-c.x)/(e.x-c.x);
  const directAtRim=c.y+(eyeY-c.y)*t;
  const directVisible=directAtRim<=V.rimY;
  const sol=q.water>0?coinSolve(waterY,eyeY):null;
  const visible=directVisible||!!(sol&&sol.clear&&sol.xs<=V.bottomRight);
  const critical=eyeRound(Math.asin(V.nAir/V.nWater)*180/Math.PI,2);
  const waterSegment=sol?{from:[c.x,c.y],to:[sol.xs,waterY],stage:'water'}:null;
  const airSegment=sol?{from:[sol.xs,waterY],to:[e.x,eyeY],stage:'air'}:null;
  const dashedBack=sol&&q.showVirtual?{from:[sol.xs,waterY],to:[c.x,sol.virtualY],stage:'virtual'}:null;
  const directLine={from:[c.x,c.y],to:[e.x,eyeY],stage:'direct'};
  const curve=[];
  for(let k=0;k<25;k++){
    const w=k*100/24,wy=V.bottomY-(w/100)*(V.bottomY-V.waterTopY);
    const s=w>0?coinSolve(wy,eyeY):null;
    const ok=s&&s.clear&&s.xs<=V.bottomRight;
    curve.push({x:eyeRound(w,1),y:ok?Math.max(0,s.rise):0});
  }
  let statusText;
  if(q.water===0){
    statusText=directVisible?'站着时，硬币反射的光沿直线越过碗沿进入眼睛，能直接看见硬币；慢慢蹲下试试。'
      :'蹲到这个位置，硬币反射的光沿直线传播被碗沿挡住（到碗沿处还差 '
        +eyeRound(directAtRim-V.rimY,1)+' 像素，示意），所以看不见硬币。保持眼睛位置不变，慢慢倒水。';
  }else if(visible&&sol){
    statusText='水位 '+q.water+'%：光在水中以入射 '+sol.iDeg+'° 射到水面，折射成 '+sol.rDeg+'°（大于入射角，偏离法线），'
      +'越过碗沿进入眼睛，硬币又出现了。逆着折射光反向延长，看到升高 '+sol.rise+' 像素的虚像（示意），这就是池水看起来变浅的同一个道理。';
  }else if(sol){
    statusText='水位 '+q.water+'%：折射光在碗沿处仍被挡住（差 '+eyeRound(sol.yRim-V.rimY,1)+' 像素，示意），硬币还没出现，继续倒水。';
  }else{
    statusText='水位 '+q.water+'%：这个位置的光还不能同时满足折射定律与进入眼睛，硬币仍看不见；临界角约 '+critical+'°，超过它会发生全反射。';
  }
  return {kind:'coinReappear',water:q.water,eye:q.eye,eyeName:V.eyes[q.eye],eyeY,
    showVirtual:q.showVirtual,waterY:eyeRound(waterY,1),
    visible,blockedByRim:!visible,directVisible,directAtRim:eyeRound(directAtRim,1),
    sol,directLine,waterSegment,airSegment,dashedBack,curve,
    virtualY:sol?sol.virtualY:null,rise:sol?sol.rise:0,
    iDeg:sol?sol.iDeg:null,rDeg:sol?sol.rDeg:null,critical,
    statusText,rule:COIN_RULE,textbook:COIN_TEXTBOOK,demo:V.demo};
}
function coinConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  const vis=rs.filter(r=>r.visible);
  return rs.some(r=>!r.visible)&&vis.length>=2&&new Set(vis.map(r=>r.water)).size>=2;
}

/* ================= 第八十四节：四套教材验收实验的规则帧 =================
 * 人教版 2024 八上 4.1 演示「光在水中的传播」（光的散射）、4.1 想想做做「小孔成像」、
 * 4.2 实验「探究光的反射定律」、4.3 实验「探究平面镜成像的特点」。
 * 每套只算一帧：画面、读数区、记录表、图表、结论闸门、专项判据都读这一份。
 * 像素、微粒数、颜色深浅、多色笔迹都是课堂示意量，不是教材给的实测数据。
 */
const F84_DEMO='课堂示意，不是教材给的实测数据';
function f84(n,d){const k=Math.pow(10,d||1);return Math.round(n*k)/k}
function f84clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function f84curve(fn,from,to){
  const out=[];for(let k=0;k<25;k++){const x=from+(to-from)*k/24;out.push({x:f84(x,2),y:f84(fn(x),2)})}return out;
}

/* ---------- 4.1 光的散射：滴牛奶让看不见的光路「显形」 ---------- */
const SCATTER_TEXTBOOK={
  demo:'演示 光在水中的传播（人教版 2024 八上 4.1）：在盛水的玻璃水槽内滴几滴牛奶，用激光笔将一束光射到水中，观察光在水中的传播径迹。',
  why:'为什么要往水里滴牛奶：清水里看不见光路；滴牛奶搅匀后成了胶体，微粒把光向四面八方散射，一部分散射光进入眼睛才看见光的通路（转换法）。',
  law:'光穿过胶体碰到其中的微粒时，会以微粒为中心向四面八方发出一些光，这就是光的散射；光的散射导致了丁达尔效应，有了它我们才看得见光在水中、在烟雾中的通路。',
  wave:'波长较短的蓝、紫光比波长较长的红光更容易被散射，所以从侧面看掺了牛奶的水偏蓝，迎着光看透过来的光偏红；晴朗的天空呈蓝色也是同一个道理。',
  model:'散射强度与波长四次方成反比只作定性示意（瑞利散射）；微粒数量、颜色与亮度是课堂示意量，不是实测，也不是教材数据。',
  note:'教材只给演示操作与现象，不给散射系数、微粒密度和颜色数值，画面底部与控件区如实标明「示意」。'
};
const SCATTER_RULE='清水里没有足够多的微粒，光沿直线穿过，侧面几乎没有光进入眼睛 ⇒ 看不见光路；'
  +'滴几滴牛奶搅匀（或制造烟雾、贴白纸衬底）后，光碰到微粒以微粒为中心向四面八方散射，'
  +'其中一部分进入眼睛 ⇒ 看见一条直的光路。散射强度对短波更强（定性 ∝ 1/λ⁴），'
  +'所以侧面看到偏蓝、透过来的光偏红；这是「转换法」，不是光自己发光。';
const SCATTER_VIEW={
  w:960,h:520,demo:F84_DEMO,
  tank:{x:190,y:160,w:540,h:260},
  laser:{x:96,y:250},beamY:250,
  steps:{
    pure:{name:'① 清水（看不见光路）',short:'清水',medium:'清水',density:0,where:'水槽'},
    milk:{name:'② 滴几滴牛奶，搅匀',short:'牛奶水',medium:'滴了牛奶并搅匀的水（胶体）',density:0.62,where:'水槽'},
    smoke:{name:'③ 换成烟雾／喷雾',short:'烟雾',medium:'有微粒的空气',density:0.5,where:'空气'},
    paper:{name:'④ 贴白纸衬底看径迹',short:'白纸衬底',medium:'白纸表面',density:0.38,where:'白纸'}
  },
  views:{side:'从侧面看光柱',through:'迎着光看透过来的光'},
  blueNm:425,redNm:650
};
function scatterParams(q){
  const q0=q||{},V=SCATTER_VIEW;
  return {step:V.steps[q0.step]?q0.step:'pure',view:V.views[q0.view]?q0.view:'side',
    milk:f84clamp(Number(q0.milk==null?3:q0.milk),0,8)};
}
function scatterFrame(q){
  const V=SCATTER_VIEW,p=scatterParams(q),s=V.steps[p.step];
  const density=f84(s.density*(p.step==='milk'?(0.35+p.milk*0.09):1),3);
  const blueRel=Math.pow(V.redNm/V.blueNm,4);      // 短波相对散射强度（瑞利定性示意）
  const blue=f84(f84clamp(density*blueRel/(1+blueRel),0,1),3);
  const red=f84(f84clamp(density/(1+blueRel),0,1),3);
  const hasParticles=density>0;
  const side=p.view==='side';
  const visible=hasParticles&&side;
  const sideColor=hasParticles?(blue>red?'偏蓝（短波散射更强）':'偏红'):'看不出光路';
  const throughColor=hasParticles?'偏红（短波先被散射掉）':'仍是白光';
  /* 固定种子微粒，不用 Math.random：同一帧永远给同一幅画面，便于判据与截图复现。 */
  const dots=[];
  const count=Math.round(density*46);
  for(let k=0;k<count;k++){
    const x=V.tank.x+22+((k*73+19)%(V.tank.w-44));
    const y=V.tank.y+18+((k*127+41)%(V.tank.h-36));
    dots.push({x:f84(x,1),y:f84(y,1),r:f84(2+(k%3)*0.7,1),band:(k%4)});
  }
  /* 每个微粒向四个方向发出短示意线，表示「以微粒为中心向四面八方散射」。 */
  const rays=[];
  for(let k=0;k<dots.length;k+=2){
    const d=dots[k],L=14+(k%3)*5;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(v=>rays.push(
      {x1:d.x,y1:d.y,x2:f84(d.x+v[0]*L,1),y2:f84(d.y+v[1]*L,1),band:d.band}));
  }
  const beam={x1:V.laser.x+26,y1:V.beamY,x2:V.tank.x+V.tank.w-14,y2:V.beamY};
  const curve=f84curve(d=>f84clamp(d*blueRel/(1+blueRel),0,1),0,1);
  const statusText=(hasParticles
    ? s.name+'：'+s.medium+'里有微粒，光碰到微粒向四面八方散射；'+(side?'从侧面有散射光进眼睛，看见一条直的光路（'+sideColor+'）。':'迎着光看，透过来的光'+throughColor+'。')
    : '① 清水：光沿直线穿过，几乎没有光从侧面进眼睛，看不见水中的光路。')
    +'（微粒数、颜色深浅为'+F84_DEMO+'）';
  return {kind:'scatter',step:p.step,stepName:s.name,stepShort:s.short,medium:s.medium,where:s.where,
    view:p.view,viewName:V.views[p.view],milk:p.milk,density,blue,red,blueRel:f84(blueRel,2),
    hasParticles,visible,side,sideColor,throughColor,dots,rays,beam,curve,
    statusText,rule:SCATTER_RULE,textbook:SCATTER_TEXTBOOK,demo:V.demo};
}
function scatterConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return rs.some(r=>!r.hasParticles)&&new Set(rs.filter(r=>r.hasParticles).map(r=>r.step)).size>=2
    &&rs.some(r=>r.side&&r.visible)&&rs.some(r=>!r.side&&r.hasParticles);
}

/* ---------- 4.2 实验 探究光的反射定律：纸板 ENF、量角器、折纸板、光路可逆 ---------- */
const REFLECTION_TEXTBOOK={
  demo:'实验 探究光的反射定律（人教版 2024 八上 4.2 图 4.2-3／4.2-4）：把一个平面镜放在水平桌面上，使一束光贴着纸板沿某一个角度射到 O 点，经平面镜反射沿另一个方向射出；再把一张纸板 ENF 竖直地立在平面镜上，纸板上的直线 ON 垂直于镜面。',
  steps:'在纸板上用笔描出入射光 EO 和反射光 OF；改变光束入射的角度，多做几次，换用不同颜色的笔记录每次光的径迹；取下纸板，用量角器测量 ON 两侧的 ∠i 和 ∠r，将数据记录在下表中；把纸板 NOF 向前折或向后折，看纸板上还能不能看到反射光。',
  law:'在反射现象中，反射光线、入射光线和法线在同一平面内；反射光线和入射光线分别位于法线两侧；反射角等于入射角。这就是光的反射定律。',
  reversible:'让光逆着反射光的方向射到镜面，它被反射后就会逆着原来入射光的方向射出，这表明在反射现象中光路可逆。',
  caution:'要说「反射角等于入射角」，不能说成「入射角等于反射角」；入射角、反射角都是光线与法线的夹角，不是与镜面的夹角。纸板的作用是显示光路和探究三线是否共面。',
  model:'多色笔迹是教材明确要求的记录方法；角度数值由滑条给出，画面角度与量角器读数同源，像素长度只是示意。'
};
const REFLECTION_RULE='反射定律对每一条光线都成立：r = i，法线 ON 过 O 且垂直于镜面；'
  +'反射光线与入射光线分居法线两侧，三者在同一平面内。把纸板 NOF 向前／向后折，'
  +'它与 EON 不在同一平面，纸板上就看不到反射光了 —— 这正好说明反射光线、入射光线和法线在同一平面内，不是反射光消失了。'
  +'让光逆着 OF 方向射到 O，反射光就沿 OE 方向射出（光路可逆）。';
const REFLECTION_VIEW={
  w:960,h:520,demo:F84_DEMO,
  O:{x:480,y:350},mirror:{x1:160,x2:800,y:350},
  normalLen:270,rayLen:250,
  boards:{flat:'纸板 ENF 铺平（同一平面）',foldFront:'把纸板 NOF 向前折',foldBack:'把纸板 NOF 向后折'},
  pens:['#dc2626','#2563eb','#16a34a','#7c3aed','#ea580c'],
  angles:[20,30,40,50,60,70]
};
function reflectionParams(q){
  const q0=q||{},V=REFLECTION_VIEW;
  return {i:f84clamp(Math.round(Number(q0.i==null?35:q0.i)),0,85),
    board:V.boards[q0.board]?q0.board:'flat',reverse:!!q0.reverse,
    history:Array.isArray(q0.history)?q0.history.slice(-5):[]};
}
function reflectionLawFrame(q){
  const V=REFLECTION_VIEW,p=reflectionParams(q),i=p.i,r=i;
  const rad=i*D2R,L=V.rayLen,O=V.O;
  const E={x:f84(O.x-Math.sin(rad)*L,1),y:f84(O.y-Math.cos(rad)*L,1)};
  const Fp={x:f84(O.x+Math.sin(rad)*L,1),y:f84(O.y-Math.cos(rad)*L,1)};
  const folded=p.board!=='flat',seeReflected=!folded;
  const normal={x1:O.x,y1:O.y-V.normalLen,x2:O.x,y2:O.y+18};
  /* 教材要求「换用不同颜色的笔记录每次光的径迹」：history 里每个角度一支颜色。 */
  const all=f84uniq(p.history.concat([i]));
  const traces=all.slice(-V.pens.length).map((ang,k)=>{
    const a=ang*D2R;
    return {i:ang,color:V.pens[k],
      e:{x:f84(O.x-Math.sin(a)*L,1),y:f84(O.y-Math.cos(a)*L,1)},
      f:{x:f84(O.x+Math.sin(a)*L,1),y:f84(O.y-Math.cos(a)*L,1)}};
  });
  const curve=f84curve(x=>x,0,85);
  const statusText=(folded
    ? p.board+'：纸板 NOF 与 EON 不在同一平面，纸板上看不到反射光了 —— 说明反射光线、入射光线和法线在同一平面内，不是反射光消失了。'
    : (p.reverse
      ? '光路可逆：让光逆着反射光 OF 的方向射到 O，反射后沿原来入射光 OE 的方向射出。'
      : '光贴着纸板沿 '+i+'° 射到 O，描下 EO 与 OF；用量角器量 ON 两侧的 ∠i='+i+'° 与 ∠r='+r+'°，反射角等于入射角，两线分居法线两侧。'))
    +(folded?'':'（多色笔迹按教材要求记录每次角度，长度为课堂示意）');
  return {kind:'reflect',i,r,angleIn:i,angleOut:r,board:p.board,boardName:V.boards[p.board],
    folded,seeReflected,coplanar:!folded,oppositeSides:true,reverse:p.reverse,
    E,F:Fp,O,normal,mirror:V.mirror,traces,history:all,curve,
    statusText,rule:REFLECTION_RULE,textbook:REFLECTION_TEXTBOOK,demo:V.demo};
}
function f84uniq(a){const o=[];a.forEach(v=>{const n=Number(v);if(isFinite(n)&&o.indexOf(n)<0)o.push(n)});return o}
function reflectionLawConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[];
  return new Set(rs.filter(r=>r.coplanar).map(r=>r.i)).size>=3
    &&rs.some(r=>r.folded&&!r.seeReflected)&&rs.some(r=>r.reverse);
}

/* ---------- 4.3 实验 探究平面镜成像的特点：薄玻璃板、双蜡烛、光屏 ---------- */
const MIRROR_TEXTBOOK={
  demo:'实验 探究平面镜成像的特点（人教版 2024 八上 4.3）：将玻璃板垂直置于桌面（或白纸对折线）上，在玻璃板的一侧立一支点燃的蜡烛，透过玻璃板观察它的像。',
  steps:'调节玻璃板后面那支外形相同、未点燃的蜡烛，直到看上去与前面蜡烛的像完全重合，这个位置就是像的位置；用笔标记像点和物点，用刻度尺分别量像点和物点到镜面的距离；移动点燃的蜡烛多做几次；换用长度不同的蜡烛多做几次；把玻璃板后面的蜡烛取走，将光屏放在同一位置，观察光屏上能不能看到蜡烛的像。',
  law:'平面镜所成像的大小与物体的大小相等；像和物体到平面镜的距离相等；像与物体的连线与镜面垂直；平面镜所成的像是虚像。',
  why:'用透明玻璃板代替平面镜，是为了既能看到点燃蜡烛的像、又能透过玻璃看到后面未点燃的蜡烛，好确定像的位置并比较像与物的大小（等效替代法）；用两支完全相同的蜡烛也是为了比较大小。实验宜在较暗处做，玻璃板要竖直、要薄。',
  caution:'玻璃板没竖直，后面的蜡烛怎么移都不能与像完全重合；玻璃板太厚，前后两个表面各自成像，会看到两个像，干扰测量。',
  model:'蜡烛高度、像高、物距像距的像素折算与两个像的间距是课堂示意量，不是教材给的实测数据。'
};
const MIRROR_RULE='平面镜成像来自光的反射：物体上一点发出的光经镜面反射后进入眼睛，'
  +'眼睛逆着反射光的反向延长线看到交点，那就是像点；反向延长线不是真实光线会聚，'
  +'所以光屏接不到像（虚像）。由反射定律与几何对称得 v = u、像与物等大、连线与镜面垂直；'
  +'玻璃板倾斜时对称位置不再落在桌面上，蜡烛 B 与像不能完全重合；'
  +'厚玻璃前后两个表面各成一个像，间距是玻璃厚度的 2 倍（示意）。';
const MIRROR_VIEW={
  w:960,h:520,demo:F84_DEMO,
  glassX:480,baseY:390,eye:{x:190,y:180},
  steps:{
    place:{name:'① 竖好薄玻璃板、点燃蜡烛 A',short:'竖玻璃板',bad:false},
    match:{name:'② 移动未点燃的蜡烛 B 与像重合',short:'B 与像重合',bad:false},
    mark:{name:'③ 标记物点像点，量距离',short:'标记量距',bad:false},
    screen:{name:'④ 取走 B，在原处放光屏',short:'放光屏',bad:false},
    candle:{name:'⑤ 换一支长短不同的蜡烛',short:'换蜡烛',bad:false},
    tilt:{name:'✗ 玻璃板没竖直（错误对照）',short:'玻璃板倾斜',bad:true},
    thick:{name:'✗ 用了厚玻璃板（错误对照）',short:'厚玻璃重影',bad:true}
  },
  candles:{short:{name:'短蜡烛',h:70},long:{name:'长蜡烛',h:100}},
  pxPerCm:5
};
function mirrorImageParams(q){
  const q0=q||{},V=MIRROR_VIEW;
  return {u:f84clamp(Math.round(Number(q0.u==null?30:q0.u)),5,50),
    step:V.steps[q0.step]?q0.step:'match',
    candle:V.candles[q0.candle]?q0.candle:'short'};
}
function mirrorImageFrame(q){
  const V=MIRROR_VIEW,p=mirrorImageParams(q),s=V.steps[p.step];
  const px=V.pxPerCm,u=p.u,v=u;
  const obj={x:V.glassX-p.u*px,y:V.baseY};
  const img={x:V.glassX+p.u*px,y:V.baseY};
  const h=V.candles[p.candle].h;
  const tilted=p.step==='tilt',thick=p.step==='thick';
  const matchOK=!tilted;
  const screenCatch=false;                  // 虚像，光屏永远接不到
  const twoImages=thick;
  const glassGap=thick?14:0;               // 前后两表面各成一个像，间距为玻璃厚度的 2 倍（示意）
  /* 镜面法：把物点 A 对称到像点 A′，眼睛（取瞳孔上下两点）与 A′ 的连线
   * 交镜面于 P，则 A→P 为入射光、P→眼睛为反射光、P→A′ 是反向延长线。
   * 两条反向延长线都交到同一个像点，虚像成因由同一份几何给出，不是画好的装饰。 */
  const tip={x:obj.x,y:V.baseY-h},virtualTip={x:img.x,y:V.baseY-h};
  const eyes=[{x:V.eye.x,y:V.eye.y-12},{x:V.eye.x,y:V.eye.y+12}];
  const rays=eyes.map(ob=>{
    const t=(V.glassX-ob.x)/(virtualTip.x-ob.x);
    const P={x:V.glassX,y:f84(ob.y+t*(virtualTip.y-ob.y),1)};
    return {in:{x1:tip.x,y1:tip.y,x2:P.x,y2:P.y},
      out:{x1:P.x,y1:P.y,x2:ob.x,y2:ob.y},
      back:{x1:P.x,y1:P.y,x2:virtualTip.x,y2:virtualTip.y},observer:ob,P};
  });
  const curve=f84curve(x=>x,5,50);
  const statusText=(tilted
    ? '✗ 玻璃板没竖直：像的位置不在桌面这一层，蜡烛 B 怎么移都不能与像完全重合，这组不能拿来量距离。'
    : thick
    ? '✗ 用了厚玻璃板：前后两个表面各自成像，画面上出现两个错开的像，测量会受干扰；应选薄玻璃板。'
    : p.step==='screen'
    ? '④ 取走 B、在原处放光屏：直接看光屏，上面没有蜡烛的像 ⇒ 平面镜成的是虚像。'
    : p.step==='candle'
    ? '⑤ 换一支'+V.candles[p.candle].name+'：像也跟着变'+V.candles[p.candle].name+'那么高，像与物始终等大。'
    : p.step==='mark'
    ? '③ 标记物点和像点：量得物到镜面 '+u+' cm、像到镜面 '+v+' cm，两者相等，连线与镜面垂直。'
    : p.step==='place'
    ? '① 把薄玻璃板竖直立在白纸对折线上，在玻璃板一侧立一支点燃的蜡烛 A，透过玻璃板看它的像。'
    : '② 移动外形相同、未点燃的蜡烛 B，直到它与 A 的像完全重合；这个位置就是像的位置（等效替代法）。')
    +'（高度与像素折算为'+F84_DEMO+'）';
  return {kind:'mirror',u,v,step:p.step,stepName:s.name,stepShort:s.short,bad:s.bad,
    candle:p.candle,candleName:V.candles[p.candle].name,h,imageH:h,
    obj,img,tip,virtualTip,observer:V.eye,rays,matchOK,screenCatch,virtual:true,twoImages,tilted,thick,glassGap,
    glassX:V.glassX,baseY:V.baseY,curve,
    statusText,rule:MIRROR_RULE,textbook:MIRROR_TEXTBOOK,demo:V.demo};
}
function mirrorImageConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[],good=rs.filter(r=>!r.bad);
  return new Set(good.map(r=>r.u)).size>=3&&rs.some(r=>r.step==='screen'&&!r.screenCatch)
    &&rs.some(r=>r.bad)&&rs.some(r=>r.step==='candle');
}

/* ---------- 4.1 想想做做 小孔成像：空罐、半透明膜、逐点光线 ---------- */
const PINHOLE_TEXTBOOK={
  demo:'想想做做 小孔成像（人教版 2024 八上 4.1 图 4.1-6）：在一个空罐的底部中央打一个小孔，再用一片半透明的塑料膜蒙在空罐的口上，并用橡皮筋固定。将小孔对着烛焰，观察烛焰在薄膜上所成的像。',
  steps:'改变烛焰到小孔的距离，观察烛焰成像的情况；描述小孔成像的特点。从烛焰的不同位置发出的光穿过小孔后是怎样传播的？试着在图上画一画，也许能帮助你解释为什么能成这样的像。（教材图 4.1-7）',
  law:'光在同种均匀介质中沿直线传播：烛焰上部发出的光穿过小孔射到薄膜下部，下部发出的光射到薄膜上部，所以成的是倒立的实像；像能呈现在薄膜（光屏）上，是实像。',
  size:'像的大小由物距与像距决定：薄膜离小孔越远、或烛焰离小孔越近，像越大；放大率 m = 像距 / 物距（示意）。像的形状只由物体决定，与小孔的形状无关（只要孔足够小）；孔太大时不再成像，只得到一个光斑。',
  history:'2000 多年前《墨经》就记录了小孔成像，墨子明确指出物体通过小孔所成的像是倒像。',
  model:'烛焰高度、孔到膜的距离与像素折算、光斑大小都是课堂示意量，不是教材给的实测数据。'
};
const PINHOLE_RULE='把烛焰看成许多发光点，每个点发出的光只有沿直线穿过小孔的一小束能到达薄膜，'
  +'物体上一点对应薄膜上一点；由相似三角形得像高 = 物高 × (孔到膜距离 / 烛焰到孔距离)，'
  +'上下对调 ⇒ 倒立实像。换三角孔、方孔只改变通光多少与清晰度，像仍是烛焰的形状；'
  +'孔大到各点光线在膜上大范围重叠时，只剩一个亮光斑，不再成像。';
const PINHOLE_VIEW={
  w:960,h:520,demo:F84_DEMO,
  hole:{x:480,y:250},objX:150,screenMin:100,screenMax:450,
  objDistMin:180,objDistMax:420,
  shapes:{round:{name:'圆孔',small:true},triangle:{name:'三角孔',small:true},
    square:{name:'方孔',small:true},big:{name:'大孔（不再成像）',small:false}}
};
function pinholeParams(q){
  const q0=q||{},V=PINHOLE_VIEW;
  return {hole:f84clamp(Math.round(Number(q0.hole==null?300:q0.hole)),V.screenMin,V.screenMax),
    objH:f84clamp(Math.round(Number(q0.objH==null?140:q0.objH)),60,180),
    objDist:f84clamp(Math.round(Number(q0.objDist==null?345:q0.objDist)),V.objDistMin,V.objDistMax),
    shape:V.shapes[q0.shape]?q0.shape:'round',showRays:q0.showRays!==false};
}
function pinholeFrame(q){
  const V=PINHOLE_VIEW,p=pinholeParams(q),s=V.shapes[p.shape];
  const u=p.objDist,v=p.hole,m=f84(v/u,3);
  const imageH=f84(Math.min(230,p.objH*m),1);
  const holeSmall=s.small,formsImage=holeSmall;
  const sx=V.hole.x+v,oy=V.hole.y;
  /* 逐点光线：烛焰上／中／下三点，各穿过小孔到薄膜上对应的倒立点。 */
  const N=3,spots=[];
  for(let k=0;k<N;k++){
    const yObj=oy-p.objH/2+k*p.objH/(N-1);
    const yImg=oy+imageH/2-k*imageH/(N-1);
    spots.push({obj:{x:V.objX,y:f84(yObj,1)},img:{x:sx,y:f84(yImg,1)},
      in:{x1:V.objX,y1:f84(yObj,1),x2:V.hole.x,y2:oy},
      out:{x1:V.hole.x,y1:oy,x2:sx,y2:f84(yImg,1)},band:k});
  }
  const curve=f84curve(x=>Math.min(230,p.objH*x/u),V.screenMin,V.screenMax);
  const statusText=(!formsImage
    ? '✗ 孔太大：各点发出的光在薄膜上大范围重叠，只剩一个亮光斑，不再成烛焰的像。'
    : s.name+'：烛焰到孔 '+u+'（示意），孔到膜 '+v+'（示意），放大率 m = '+m
      +'，像高 '+imageH.toFixed(0)+'（示意）；上部的光到膜下部、下部的光到膜上部 ⇒ 倒立实像。'
      +(p.shape==='round'?'':'像的形状仍是烛焰，与'+s.name+'的形状无关。'))
    +'（尺寸为'+F84_DEMO+'）';
  return {kind:'pinhole',hole:v,objH:p.objH,objDist:u,m,imageH,
    shape:p.shape,shapeName:s.name,holeSmall,formsImage,inverted:formsImage,real:formsImage,
    showRays:p.showRays,spots,holePt:V.hole,objX:V.objX,screenX:sx,axisY:oy,curve,
    statusText,rule:PINHOLE_RULE,textbook:PINHOLE_TEXTBOOK,demo:V.demo};
}
function pinholeConclusionReady(rec){
  const rs=Array.isArray(rec)?rec:[],good=rs.filter(r=>r.formsImage);
  return new Set(good.map(r=>r.hole)).size>=2
    &&new Set(good.map(r=>r.shape)).size>=2&&rs.some(r=>!r.formsImage);
}

global.OpticsEngine={trace,traceOne,interact,segmentOf,screenHits,imageInfo,axisOf,mirrorImagePoint,
  fromAngle,angleOf,sub,add,mul,norm,dot,
  EYE_RULE,EYE_TEXTBOOK,EYE_VIEW,eyeParams,eyeOf,eyeVergence,eyeNeedA,eyeTargetA,eyeGlassPower,
  eyeSolve,eyeRange,eyePrescribe,eyeFrame,eyeConclusionReady,
  LENS_ACTION_RULE,LENS_ACTION_TEXTBOOK,LENS_ACTION_VIEW,lensActionParams,lensActionFrame,lensActionConclusionReady,
  PROJECTOR_RULE,PROJECTOR_TEXTBOOK,PROJECTOR_VIEW,projectorParams,projectorFrame,projectorConclusionReady,
  STRAIGHT_TEXTBOOK,STRAIGHT_RULE,STRAIGHT_VIEW,straightLineParams,straightLineFrame,straightLineConclusionReady,
  DIFFUSE_TEXTBOOK,DIFFUSE_RULE,DIFFUSE_VIEW,diffuseParams,diffuseFrame,diffuseConclusionReady,
  COIN_TEXTBOOK,COIN_RULE,COIN_VIEW,coinParams,coinFrame,coinConclusionReady,
  SCATTER_TEXTBOOK,SCATTER_RULE,SCATTER_VIEW,scatterParams,scatterFrame,scatterConclusionReady,
  REFLECTION_TEXTBOOK,REFLECTION_RULE,REFLECTION_VIEW,reflectionParams,reflectionLawFrame,reflectionLawConclusionReady,
  MIRROR_TEXTBOOK,MIRROR_RULE,MIRROR_VIEW,mirrorImageParams,mirrorImageFrame,mirrorImageConclusionReady,
  PINHOLE_TEXTBOOK,PINHOLE_RULE,PINHOLE_VIEW,pinholeParams,pinholeFrame,pinholeConclusionReady};
})(window);
