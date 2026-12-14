/* =========================================================
 * MechanicsEngine — 初中力学物理规则（纯函数，不碰 DOM）
 * ---------------------------------------------------------
 * 所有力学实验页、自由搭建页都从这里取规则：公式只写一份，
 * 判定只写一份。输入普通对象，输出普通对象，不读任何全局变量。
 * 数值取 g=10 N/kg，符合初中教材约定；质量统一用 kg、长度 m、体积 m³。
 * ========================================================= */
(function(global){
'use strict';

const G=10;                       // N/kg
const EPS=1e-6;
const num=(v,d)=>Number.isFinite(Number(v))?Number(v):(d===undefined?0:d);
const round=(v,n=3)=>Number(num(v).toFixed(n));

/* ---------- 器材接口几何：画法和挂接判定共用同一套坐标 ----------
 * 弹簧测力计外壳 h=150，底钩尖在 (x-14, y+h/2+29)。
 * 钩码尺寸随质量变，挂环圆心在 (x, y-h/2-8)。
 * 这两处若各写一份，改画法就会和判定对不上，所以收在引擎里。
 */
const SCALE_BODY_H=150;
const HOOK_TIP_DX=-14, HOOK_TIP_DY=29;
const RING_OFFSET_Y=-8, RING_R=6;
const HOOK_SNAP=14;               // 钩尖与挂环圆心距离小于此值算挂上
function scaleBodyHeight(){return SCALE_BODY_H}
function hookTipOf(c){
  return {x:num(c.x)+HOOK_TIP_DX, y:num(c.y)+SCALE_BODY_H/2+HOOK_TIP_DY};
}
/* 横放测力计（人教版八下 8.3 要沿水平方向拉）：整件绕 (x,y) 顺时针转 90° 后，
 * 竖放钩尖 (x-14, y+h/2+29) 会落到 (x-(h/2+29), y-14)；
 * 画法再把整件下移 14 px，钩尖就正好落在 (x-(h/2+29), y)。
 * 绳子端点、钩尖标记、判据都读这一份，别在画法和宿主里各算一套。 */
const HORIZ_HOOK_SHIFT=-HOOK_TIP_DX;
function horizontalHookTipOf(c){
  return {x:num(c.x)-(SCALE_BODY_H/2+HOOK_TIP_DY), y:num(c.y)};
}
function weightSize(m){
  const wdt=Math.max(22,Math.min(40,26+num(m,0.2)*12));
  return {w:wdt,h:wdt*0.9};
}
function ringOf(c){
  const sz=weightSize(c.mass);
  return {x:num(c.x), y:num(c.y)-sz.h/2+RING_OFFSET_Y};
}
// 找出每个测力计挂了哪些钩码、总重力多少。纯函数，不改入参。
function attachments(comps){
  const list=Array.isArray(comps)?comps:[];
  const scales=list.filter(c=>c&&c.type==='springScale');
  const weights=list.filter(c=>c&&c.type==='weight');
  const out={};
  for(const s of scales){
    const tip=hookTipOf(s),hung=[];
    for(const w of weights){
      const ring=ringOf(w);
      if(Math.hypot(ring.x-tip.x,ring.y-tip.y)<=HOOK_SNAP)hung.push(w);
    }
    out[s.id]={weights:hung.map(w=>w.id),force:round(hung.reduce((a,w)=>a+gravity(w.mass),0),4)};
  }
  return out;
}

/* ---------- 斜面动力学：小车在斜木板上会不会滑、滑多快 ----------
 * 沿斜面重力 G∥=mg·sinθ，法向力 N=mg·cosθ，滑动摩擦 f=μN。
 * 合力 F=G∥-f；F>0 才下滑，a=F/m=g(sinθ-μcosθ)。
 * 纯函数：只吃输入、返还结果，不碰时间、不碰 DOM。时间推进由宿主调用 stepIncline。
 */
const INCLINE_SNAP_X=90, INCLINE_SNAP_Y=70;   // 小车中心离木板中心多远算"在板上"
function inclineOf(cart,board){
  if(!cart||!board)return null;
  const dx=Math.abs(num(cart.x)-num(board.x)),dy=Math.abs(num(cart.y)-num(board.y));
  if(dx>INCLINE_SNAP_X||dy>INCLINE_SNAP_Y)return null;
  return {angle:num(board.angle),surface:board.surface||'wood'};
}
function inclineForces(cart,board){
  const info=inclineOf(cart,board);
  if(!info)return null;
  const m=num(cart.mass,0.5),theta=info.angle*Math.PI/180;
  const mg=gravity(m);
  const gAlong=round(mg*Math.sin(theta),4);     // 沿斜面向下的重力分量
  const normal=round(mg*Math.cos(theta),4);     // 垂直斜面的支持力
  const mu=frictionCoefficient(info.surface);
  const fric=round(mu*normal,4);                // 滑动摩擦（近似取最大静摩擦同值）
  const net=round(gAlong-fric,4);               // 沿斜面合力
  const slides=net>0;
  const a=slides?round(net/m,4):0;              // 加速度
  return {angle:info.angle,surface:info.surface,m,mu,
    G:mg,gAlong,normal,friction:fric,net,slides,acceleration:a};
}
// 积分一步：返回小车沿斜面的新位移 s 和速度 v。s0/v0 是初始位移和速度，dt 秒。
function stepIncline(forces,s0,v0,dt){
  const f=forces||{},a=num(f.acceleration),t=Math.max(0,num(dt,0.016));
  const v=num(v0)+a*t;
  const s=num(s0)+num(v0)*t+0.5*a*t*t;
  return {s:round(s,4),v:round(v,4)};
}
// 把沿斜面位移换算成画布上的 x/y（木板方向：angle 度，向右下为正）
function inclinePosition(board,sAlong){
  const rad=num(board&&board.angle,0)*Math.PI/180;
  return {x:round(num(board&&board.x)+sAlong*Math.cos(rad),2),
    y:round(num(board&&board.y)+sAlong*Math.sin(rad),2)};
}
/* 斜板上的器材该坐在哪：保持它沿板的位置，把法向距离调到自身半高，
 * 让旋转后的底边正好落在板面上。画法、判定、动画都读这一份几何，别各算一遍。
 * 纯函数：只吃元件和木板，不改入参。 */
function slopeSeat(body,board){
  if(!body||!board)return {x:num(body&&body.x),y:num(body&&body.y)};
  const rad=num(board.angle,0)*Math.PI/180;
  const sz=body.type==='cart'?{h:20}:body.type==='block'?{h:48}:{h:36};
  const half=sz.h/2;
  const vx=num(body.x)-num(board.x),vy=num(body.y)-num(board.y);
  const s=vx*Math.cos(rad)+vy*Math.sin(rad);      // 沿板方向的位置，保持学生摆的地方
  return {x:round(num(board.x)+s*Math.cos(rad)+half*Math.sin(rad),2),
          y:round(num(board.y)+s*Math.sin(rad)-half*Math.cos(rad),2)};
}

/* ---------- 元件间关联：统一的邻近判定 + 一次性汇总 ----------
 * 现实里器材要配套才work：天平和量筒合起来测密度、木块压在板上才知道粗糙度、
 * 物块浸进液体才有浮力。这些关系都在这里判定，宿主只读结果，不各写一套。
 */
const SNAP={near:70,onBoard:90,immersed:60,hook:14};

/* ---------- 压强长方块：画法、接触判定、海绵凹口共用的同一份几何 ----------
 * 以前「接触面积 S」只进 p=F/S 公式，画面里长方体永远是 44px 宽，学生调滑杆
 * 只看得到数字变、看不到东西变大。现在 S 按 sqrt 映射到示意底边宽度，
 * 摆放方式再给 S/2S/4S 的方向变化；海绵凹口宽度也从这份几何算。
 * 凹陷最多 14px：海绵厚 40px，压到底还留 26px，物块不会穿出海绵。
 */
const PRESSURE_GEOM=Object.freeze({
  baseArea:0.02,maxDent:14,spongeH:40,snap:8,
  w:Object.freeze({up:44,side:64,flat:100}),
  h:Object.freeze({up:76,side:52,flat:34})
});
function pressureGeom(c){
  const o=c||{},shape=o.shape||'block',x=num(o.x),y=num(o.y);
  if(shape==='table')return {w:90,h:26,top:y-13,bottom:y+13,left:x-45,right:x+45,
    shape:'table',placement:o.placement||'up',scale:1};
  const pl=o.placement||'up';
  const baseW=PRESSURE_GEOM.w[pl]||PRESSURE_GEOM.w.up;
  const h=PRESSURE_GEOM.h[pl]||PRESSURE_GEOM.h.up;
  const scale=Math.sqrt(Math.max(0.005,num(o.area,0.02))/PRESSURE_GEOM.baseArea);
  const w=Math.round(Math.max(24,Math.min(150,baseW*scale)));
  return {w,h,top:y-h/2,bottom:y+h/2,left:x-w/2,right:x+w/2,
    shape:'block',placement:pl,scale:round(scale,3)};
}
/* 三件器材真的贴在一起才算数：物块底面贴海绵顶面、砝码底面贴物块顶面。
 * 这是「接口贴合」判定，不是刚体碰撞求解——课本读数要可控，不引入重力回写。 */
function pressureContact(obj,sp,w){
  const g=pressureGeom(obj),spongeTop=num(sp&&sp.y)-PRESSURE_GEOM.spongeH/2;
  const seated=g.bottom>=spongeTop-4&&g.bottom-spongeTop<=PRESSURE_GEOM.maxDent+4
    &&Math.abs(num(obj.x)-num(sp&&sp.x))<=95;
  const weightBottom=num(w&&w.y)+10;
  const onTop=Math.abs(weightBottom-g.top)<=PRESSURE_GEOM.snap
    &&Math.abs(num(w&&w.x)-num(obj.x))<=g.w/2+20;
  return {seated,onTop,g,spongeTop,weightBottom};
}
function nearOf(a,b,dx,dy){
  if(!a||!b)return false;
  const X=dx==null?SNAP.near:dx, Y=dy==null?X:dy;
  return Math.abs(num(a.x)-num(b.x))<=X&&Math.abs(num(a.y)-num(b.y))<=Y;
}
// 物块体积是它自己的几何属性。以前写成「质量 ÷ 水密度」的近似，
// 结果学生把质量从 0.8 kg 调到 1.6 kg 时 V排 也跟着翻倍，F浮 和 G 永远相等、
// 永远显示「悬浮」——上浮/下沉根本做不出来，还被误读成「木块放水里没反应」。
// 现在体积独立可调，质量只改重力，三种浮沉状态才真的能出现。
function volumeOf(c){
  if(c&&c.volume!=null)return num(c.volume);
  return 0.001;   // 默认 1 L（1000 cm³），可在属性面板里改
}
/* ---------- 元件连接：真的「挂住 / 连上」，不只是靠近就算数 ----------
 * 关联（assemble 里的 hooks/pulleys）回答「读数该用谁的物理量」；
 * 连接（links）回答「两个器材的接口在哪、连线怎么走、拖谁会带着谁」。
 * 纯函数：只吃 comps，返回端口坐标和连线路径，不改入参、不碰 DOM。
 */
const PULLEY_R=22, PULLEY_LINK_SNAP=120;
function pulleyPortsOf(c){
  const x=num(c.x),y=num(c.y),r=PULLEY_R;
  return {
    anchor:{x:x-r-16,y:y-66},        // 上方横梁：绳子固定端
    grooveL:{x:x-r,y:y},             // 轮左切点
    grooveR:{x:x+r,y:y},             // 轮右切点
    axle:{x:x,y:y+r},                // 轴下挂点
    free:{x:x+r+16,y:y-66},          // 自由端（向上拉）
    r:r
  };
}
function linksOf(comps,opts){
  const list=Array.isArray(comps)?comps:[],out=[];
  const weights=list.filter(c=>c&&c.type==='weight');
  // ① 测力计底钩尖端 ↔ 钩码顶部圆环：距离够近就是「挂住了」
  list.filter(c=>c&&c.type==='springScale').forEach(s=>{
    const tip=hookTipOf(s);
    weights.forEach(w=>{
      const ring=ringOf(w);
      if(Math.hypot(ring.x-tip.x,ring.y-tip.y)<=HOOK_SNAP){
        out.push({kind:'hook',from:s.id,to:w.id,parent:s.id,child:w.id,
          hook:tip,ring:ring,points:[tip,ring],label:'钩尖挂住钩码圆环'});
      }
    });
  });
  // ② 滑轮：绳子固定端 → 绕过轮 → 自由端；钩码吊在轮轴上
  list.filter(c=>c&&c.type==='pulley').forEach(p=>{
    const ports=pulleyPortsOf(p),n=Math.max(1,Math.round(num(p.n,2)));
    const w=weights.find(x=>{
      const ring=ringOf(x);
      return Math.hypot(ring.x-ports.axle.x,ring.y-ports.axle.y)<=PULLEY_LINK_SNAP;
    });
    if(!w)return;
    out.push({kind:'pulley',from:p.id,to:w.id,parent:p.id,child:w.id,
      n:n,ports:ports,ring:ringOf(w),points:[ports.axle,ringOf(w)],
      label:`绳子绕过滑轮（${n} 段承重），钩码吊在轮轴上`});
  });
  // ③ 成套滑轮装置：铁架台 + 定/动滑轮 + 钩码 + 测力计。
  // 绳子按教材绕线画，拖动时整套装置一起走（members 交给宿主的拖动联动）。
  const rig=pulleyRigOf(list,opts);
  const lift=Math.max(0,num(opts&&opts.lift,0));
  if(rig&&rig.ok){
    out.push({kind:'pulleyRig',from:rig.standId,to:rig.weightId,
      parent:rig.standId,child:rig.weightId,members:rig.members,
      rig:rig,n:rig.n,lift:lift,points:[rig.anchor||rig.path[0],rig.free],label:rig.rule});
  }else if(rig){
    // 器材被拖歪、定动滑轮没成对：宁可不画绳，也不能画一堆斜线还写着「已绕好」。
    // 多摆滑轮本身不是错误（2 定 2 动本来就是 4/5 段绳），界面会引导成对补齐。
    out.push({kind:'pulleyRigIssue',from:rig.standId,to:rig.weightId,
      issues:rig.issues,rig:rig,points:[],label:'器材没摆正，暂不绕绳'});
  }
  return out;
}

/* ---------- 连接的「落点」：挂住时子器材该待在哪 ----------
 * 判定用 linksOf()，对齐用这里的 seat —— 两件事都在内核里算，
 * 宿主不许自己再写一份坐标公式，否则改画法就会和判定对不上。
 * LINK_SNAP：松手时接口还在这个范围内就自动扣住；拖得更远＝拆开。
 * 36px 是照着「看得见差一点、又不会拆不开」定的：比钩码半宽大一点，
 * 比整套器材的间距小很多，不会把远处不相干的钩码吸过来。
 */
const LINK_SNAP=36;
function hookSeatOf(s,w){
  const tip=hookTipOf(s),sz=weightSize(w&&w.mass);
  // ringOf(w) = (w.x, w.y - sz.h/2 + RING_OFFSET_Y)，令它恰好等于钩尖
  return {x:round(tip.x,2),y:round(tip.y+sz.h/2-RING_OFFSET_Y,2)};
}
function pulleySeatOf(p,w){
  const ports=pulleyPortsOf(p),sz=weightSize(w&&w.mass);
  // 钩码吊在轮轴正下方 56px：绳子看得见，又不至于贴到轮子上
  const ringY=ports.axle.y+56;
  return {x:round(ports.axle.x,2),y:round(ringY+sz.h/2-RING_OFFSET_Y,2)};
}
function linkSeatOf(parent,child){
  if(!parent||!child||child.type!=='weight')return null;
  if(parent.type==='springScale')return hookSeatOf(parent,child);
  if(parent.type==='pulley')return pulleySeatOf(parent,child);
  return null;
}
// 给「拖完松手」用：找出接口已经靠得够近、但还没扣上的一对。
// 返回 {parent,child,seat}，宿主只需把 child 摆到 seat；找不到返回 null。
function snapLinkOf(comps,dragged){
  const list=Array.isArray(comps)?comps:[];
  // 只有「钩尖—圆环」是需要精确扣住的硬接口（14px 判定太窄，学生很难对准）。
  // 滑轮的绳子本来就画到钩码圆环、判定也宽，不需要再吸附一次，
  // 否则松手时钩码会凭空跳几十像素。
  const scales=list.filter(c=>c&&c.type==='springScale');
  const children=list.filter(c=>c&&c.type==='weight');
  let best=null;
  for(const s of scales){
    const tip=hookTipOf(s);
    for(const w of children){
      if(dragged&&s!==dragged&&w!==dragged)continue;   // 只管刚拖过的那一对，别把别处器材吸过来
      const ring=ringOf(w),d=Math.hypot(ring.x-tip.x,ring.y-tip.y);
      if(d>LINK_SNAP)continue;
      if(!best||d<best.d)best={parent:s,child:w,kind:'hook',d:d,seat:linkSeatOf(s,w)};
    }
  }
  return best;
}

/* ---------- 滑轮装置：三种真实装置，绳子按「奇动偶定」绕 ----------
 * 教材口径（人教版八下 12.4 及配套实验）：
 *   定滑轮固定在上、只改方向不省力（F=G，s=h）；
 *   动滑轮随钩码升降、两段绳承重（F=(G+G动)/2，s=2h）；
 *   滑轮组两者组合，n 是「与动滑轮相连的绳段数」，s=n·h，F=(G+G动)/n。
 * 偶数段固定端系在定滑轮侧（横梁），奇数段系在动滑轮框 —— 奇动偶定。
 * 这里只输出几何指令（M/L/Q）与物理量，不碰 DOM；绘图由宿主连接层负责。
 * 注意 n 不是「元件上写死几段红绳」，而是这套绕线方式与动滑轮相连了几段。
 */
/* ---------- 一套教材装置的「摆正」几何：只在这里写一份 ----------
 * 动滑轮右切点 m.x+r 要正好等于定滑轮左切点 f.x-r（两轮心横差 2r=44），
 * 两个轮子之间那段绳才竖直；钩码要挂在动滑轮轴正下方，吊线才不斜。
 * 以前宿主的引导清单、三个预设、实验台摆位各写一份坐标，判定却一份都没有，
 * 学生把动滑轮拖歪后照样按标准公式画绳，于是红绳斜穿两轮、界面还写「已绕好」。
 * 现在判定、提示、一键摆正全用这一份几何。
 */
const RIG_R=22;
/* 一对滑轮的横向间距：动滑轮 i 的右切点要接定滑轮 i 的左切点，
 * 定滑轮 i 的右切点又要接动滑轮 i+1 的左切点，两次横移各 2r，
 * 所以相邻动滑轮心距 4r=88px。1 对 → n=2/3，2 对 → n=4/5（教材 12.2）。 */
const RIG_DX=4*RIG_R;
const RIG_LAYOUT=Object.freeze({
  stand:{x:360,y:90}, fixedPulley:{x:514,y:160}, movingPulley:{x:470,y:360},
  weightGroup:{x:470,y:452}, weightMoving:{x:470,y:452}, weightFixed:{x:492,y:355}
});
function rigLayoutFor(count,M,mode,pull,free,r){
  // 一套装置该摆在哪，只在这里算一份：预设、引导、一键摆正、几何校验共用。
  const out=[{type:'stand',x:RIG_LAYOUT.stand.x,y:RIG_LAYOUT.stand.y}];
  for(let i=0;i<count;i++){
    if(mode!=='moving')out.push({type:'fixedPulley',x:RIG_LAYOUT.fixedPulley.x+i*RIG_DX,y:RIG_LAYOUT.fixedPulley.y});
    if(mode!=='fixed')out.push({type:'movingPulley',x:RIG_LAYOUT.movingPulley.x+i*RIG_DX,y:RIG_LAYOUT.movingPulley.y});
  }
  const cx=RIG_LAYOUT.movingPulley.x+(M-1)*RIG_DX/2;
  out.push({type:'weight',x:mode==='fixed'?RIG_LAYOUT.weightFixed.x:cx,
    y:mode==='fixed'?RIG_LAYOUT.weightFixed.y:RIG_LAYOUT.weightGroup.y});
  if(free){
    const o=RIG_SCALE_OFFSET[pull]||RIG_SCALE_OFFSET.down;
    out.push({type:'springScale',x:round(free.x+o.dx,2),y:round(free.y+o.dy,2)});
  }
  return out;
}
function pulleyCountN(M,odd){
  // 教材：一个动滑轮配两段绳，固定端系在动滑轮框上再多一段（奇动偶定）。
  // 两个动滑轮 → n=4 或 n=5，不是「元件上写死几根红线」。
  return Math.max(1,2*Math.max(1,Math.round(num(M,1)))+(odd?1:0));
}
// 测力计表身相对绳自由端的偏移：向下拉时提环挂在绳端，向上拉时底钩勾住绳端。
const RIG_SCALE_OFFSET=Object.freeze({down:{dx:0,dy:85},up:{dx:14,dy:-104}});
// 允许手拖时有一点误差；整架拖动是同一份位移，相对量分毫不差。
const RIG_TOL=Object.freeze({x:10,y:24,beamGap:30,pulleyGap:120,weightGap:40});
function rigIssues(ctx){
  const {list,mode,f,m,w,stand,scale,free,pull,r,fixeds,movings,M,n}=ctx;
  const issues=[];
  if(list.some(c=>c&&c.type==='pulley'))
    issues.push({code:'old-pulley',text:'画布里还有「滑轮（单件示意）」，它会另外画一套绳，和教材装置叠在一起',
      drop:list.filter(c=>c&&c.type==='pulley').map(c=>c.id)});
  // ① 横梁要架在滑轮上方，绳子的固定端才有地方系
  const topY=f?f.y:(m?m.y:0);
  if(topY-num(stand.y)<RIG_TOL.beamGap)
    issues.push({code:'beam',text:'铁架台横梁没架在滑轮上方，绳子的固定端没地方系',
      fix:{id:stand.id,x:RIG_LAYOUT.stand.x,y:RIG_LAYOUT.stand.y}});
  // ② 多摆滑轮不再是错误：教材的 2 定 2 动本来就有 4 个轮子，n 跟着变 4/5。
  //    但定、动要成对，且每一对都要按「右切点接左切点」摆正，绳段才竖直。
  if(mode==='group'&&fixeds.length!==movings.length)
    issues.push({code:'count',text:`现在有 ${fixeds.length} 个定滑轮、${movings.length} 个动滑轮；教材里一个动滑轮配一个定滑轮，点「加一组滑轮」补成一对，承重绳段数才会增加`,
      fix:null});
  if(mode==='fixed'&&fixeds.length>1)
    issues.push({code:'dir-only',text:'多出来的定滑轮只能改变用力方向，不会增加承重绳段数；想更省力要点「加一组滑轮」加动滑轮',fix:null});
  if(mode==='moving'&&movings.length>1)
    issues.push({code:'count',text:'动滑轮要配定滑轮才能一圈圈绕过去，点「加一组滑轮」补上定滑轮',fix:null});
  // ③ 每一对轮子的相对位置：定上动下、横差 2r；相邻动滑轮心距 4r
  let wheelBad=null;
  const count=mode==='group'?Math.min(fixeds.length,movings.length):0;
  for(let i=0;i<count;i++){
    const fp=fixeds[i],mp=movings[i];
    const okX=Math.abs((fp.x-mp.x)-2*r)<=RIG_TOL.x;
    const okY=mp.y-fp.y>=RIG_TOL.pulleyGap;
    const okGap=i===0||Math.abs((mp.x-movings[i-1].x)-RIG_DX)<=RIG_TOL.x;
    const okRow=Math.abs(fp.y-f.y)<=RIG_TOL.y&&Math.abs(mp.y-m.y)<=RIG_TOL.y;
    if(!(okX&&okY&&okGap&&okRow)){wheelBad=mp;break}
  }
  if(mode==='group'&&!wheelBad&&Math.abs((f.x-m.x)-2*r)>RIG_TOL.x)wheelBad=m;
  if(wheelBad)
    issues.push({code:'wheel',text:'定滑轮和动滑轮没摆正，两轮之间的红绳会斜着穿过去。点「把位置摆正」按教材图整架重排',
      fix:{id:wheelBad.id,x:RIG_LAYOUT.movingPulley.x,y:RIG_LAYOUT.movingPulley.y}});
  // ④ 钩码挂在动滑轮组的正下方（定滑轮实验则挂在绳的一端），吊线才不斜
  const cx=m.x+(M-1)*RIG_DX/2;
  const wx=mode==='fixed'?f.x-r:cx;
  const baseY=mode==='fixed'?f.y:m.y;
  const wTarget=mode==='fixed'?RIG_LAYOUT.weightFixed
    :{x:cx,y:RIG_LAYOUT.weightGroup.y};
  if(Math.abs(num(w.x)-wx)>RIG_TOL.x||num(w.y)-baseY<RIG_TOL.weightGap)
    issues.push({code:'weight',
      text:'钩码没挂在'+(mode==='fixed'?'绳端的正下方':'动滑轮组轴心的正下方')+'，吊线会斜着拉',
      fix:{id:w.id,x:wTarget.x,y:wTarget.y}});
  // ⑤ 测力计要接在绳自由端，不然读数和这套绕线对不上
  if(scale&&free){
    const o=RIG_SCALE_OFFSET[pull]||RIG_SCALE_OFFSET.down;
    if(Math.abs(num(scale.x)-(free.x+o.dx))>RIG_TOL.x||Math.abs(num(scale.y)-(free.y+o.dy))>RIG_TOL.y)
      issues.push({code:'scale',text:'弹簧测力计没接在绳子的自由端，读数对不上这套绕线',
        fix:{id:scale.id,x:round(free.x+o.dx,2),y:round(free.y+o.dy,2)}});
  }
  return issues;
}
function pulleyRigOf(comps,opts){
  const list=Array.isArray(comps)?comps:[];
  const stand=list.find(c=>c&&c.type==='stand');
  // 学生多摆、暂时没接进绳路的滑轮仍留在画布上（不擅自删他的器材），
  // 但只让参与绕线的轮子决定 mode / n / 绳路。删掉一个滑轮后定动暂时不等，
  // 宿主会把多出来的那件标成 rigIdle，这里就不会再判「没成对」而把绳子收起来。
  const active=c=>c&&!c.rigIdle;
  const fixeds=list.filter(c=>active(c)&&c.type==='fixedPulley').slice().sort((a,b)=>num(a.x)-num(b.x));
  const movings=list.filter(c=>active(c)&&c.type==='movingPulley').slice().sort((a,b)=>num(a.x)-num(b.x));
  const idleCount=list.filter(c=>c&&c.rigIdle&&(c.type==='fixedPulley'||c.type==='movingPulley')).length;
  const weight=list.find(c=>c&&c.type==='weight');
  const scale=list.find(c=>c&&c.type==='springScale');
  if(!stand||!weight||(!fixeds.length&&!movings.length))return null;
  const mode=fixeds.length&&movings.length?'group':fixeds.length?'fixed':'moving';
  const r=RIG_R;
  const f=fixeds.length?{x:num(fixeds[0].x),y:num(fixeds[0].y)}:null;
  const m=movings.length?{x:num(movings[0].x),y:num(movings[0].y)}:{x:0,y:0};
  // 定、动滑轮可以成对增加：1 对 → n=2/3，2 对 → n=4/5（教材 12.2）。
  // 绕法由「固定端系在横梁还是动滑轮框」决定（奇动偶定），不是把数字写死在元件上。
  // 学生刚从元件库拖进来一个滑轮、还没配成对时，定动数量会暂时不等。
  // 下面的绳路与自由端都按「成对」算，取较小值才不会读到不存在的轮子；
  // rigIssues 里有 count 一条会把这套装置判为没摆正，连接层就不画绳。
  const M=mode==='group'?Math.min(movings.length,fixeds.length):mode==='moving'?1:0;
  const first=movings[0]||{};
  const odd=mode==='group'&&(first.start!=null?String(first.start)==='odd'
    :Math.round(num(first.n,2))%2===1);
  const n=mode==='fixed'?1:mode==='moving'?2:pulleyCountN(M,odd);
  const G=gravity(weight.mass);
  const Gd=mode==='fixed'?0:movings.reduce((s,c)=>s+num(c.movingWeight,1),0);
  const F=mode==='fixed'?round(G,4):pulleyForce(G,n,Gd);
  const h=num(weight.h,0.1),s=round(n*h,4),eta=pulleyEfficiency(G,F,n);
  const beamY=num(stand.y),ring=ringOf(weight);
  const Mv=(x,y)=>({op:'M',x:round(x,2),y:round(y,2)});
  const L=(x,y)=>({op:'L',x:round(x,2),y:round(y,2)});
  const Q=(cx,cy,x,y)=>({op:'Q',cx:round(cx,2),cy:round(cy,2),x:round(x,2),y:round(y,2)});
  let path=[],anchor=null,free=null,pull='down',hangFrom=null,rule='';
  if(mode==='group'&&!odd){
    // 偶定：固定端在横梁 → 下绕动滑轮 i → 上绕定滑轮 i → 继续下一对 → 自由端向下
    anchor={x:round(m.x-r,2),y:round(beamY,2)};
    path=[Mv(m.x-r,beamY),L(m.x-r,m.y)];
    for(let i=0;i<M;i++){
      const mxi=num(movings[i].x),fxi=num(fixeds[i].x);
      path.push(Q(mxi,m.y+2*r,mxi+r,m.y),L(fxi-r,f.y),Q(fxi,f.y-2*r,fxi+r,f.y));
      if(i<M-1)path.push(L(num(movings[i+1].x)-r,m.y));
    }
    free={x:round(num(fixeds[M-1].x)+r,2),y:round(f.y+108,2)};
    path.push(L(free.x,free.y));pull='down';
    hangFrom={x:round(m.x+(M-1)*RIG_DX/2,2),y:round(m.y+r+(M>1?41:0),2)};
    rule=`n=${n} 偶数段：${M} 个动滑轮，固定端系在横梁（定滑轮侧），逐对绕过去，自由端向下拉；F=(G+G动)/${n}，s=${n}h`;
  }else if(mode==='group'){
    // 奇动：固定端系在动滑轮框 → 上绕定滑轮 → 下绕动滑轮，从最外一对往里绕 → 自由端向上
    const lastM=num(movings[M-1].x);
    anchor={x:round(lastM+r,2),y:round(m.y-r-16,2)};
    path=[Mv(anchor.x,anchor.y),L(num(fixeds[M-1].x)+r,anchor.y)];
    for(let i=M-1;i>=0;i--){
      const fxi=num(fixeds[i].x),mxi=num(movings[i].x);
      // 上一轮末尾已经把绳子引到本轮定滑轮的右切点，别再画一个零长度的点
      if(i===M-1)path.push(L(fxi+r,f.y));
      path.push(Q(fxi,f.y-2*r,fxi-r,f.y),
        L(mxi+r,m.y),Q(mxi,m.y+2*r,mxi-r,m.y));
      if(i>0)path.push(L(num(fixeds[i-1].x)+r,f.y));
    }
    free={x:round(m.x-r,2),y:round(m.y-60,2)};
    path.push(L(free.x,free.y));pull='up';
    hangFrom={x:round(m.x+(M-1)*RIG_DX/2,2),y:round(m.y+r+(M>1?41:0),2)};
    rule=`n=${n} 奇数段：${M} 个动滑轮，固定端系在动滑轮框（奇动），逐对绕过去，自由端向上拉；F=(G+G动)/${n}，s=${n}h`;
  }else if(mode==='moving'){
    const mLx=m.x-r,mRx=m.x+r;
    anchor={x:mLx,y:beamY};
    path=[Mv(mLx,beamY),L(mLx,m.y),Q(m.x,m.y+2*r,mRx,m.y),L(mRx,m.y-60)];
    free={x:mRx,y:m.y-60};pull='up';hangFrom={x:m.x,y:m.y+r};
    rule='动滑轮：两段绳吊着动滑轮和钩码，绳一端固定在横梁，自由端向上拉';
  }else{
    const fLx=f.x-r,fRx=f.x+r;
    path=[Mv(fLx,f.y+140),L(fLx,f.y),Q(f.x,f.y-2*r,fRx,f.y),L(fRx,f.y+108)];
    free={x:fRx,y:f.y+108};pull='down';hangFrom={x:fLx,y:f.y+140};
    rule='定滑轮：不省力，只改变力的方向（F=G，s=h）';
  }
  // 动画帧：物体升高 lift 像素时，n 段承重绳各缩短 lift，绳自由端相应走 n·lift。
  // 只改自由端与绳路末段；绕动滑轮的弧 Q 由调用方给的器材坐标自然跟着升，
  // 所以整条绳始终是一条连续路径，不是几根短线各配一个动画。
  const lift=Math.max(0,num(opts&&opts.lift,0));
  if(lift>0){
    // 「向上拉」的装置里自由端挂在动滑轮上方，动滑轮自己上移会带着它走一段；
    // 先把这一段补回去，再按绳长守恒让自由端相对静止时走 n·lift。
    const base=pull==='up'?free.y+lift:free.y;
    free={x:free.x,y:round(base+(pull==='down'?1:-1)*n*lift,2)};
    path[path.length-1]=L(free.x,free.y);
  }
  const pathD=path.map(p=>p.op==='Q'?`Q${p.cx} ${p.cy} ${p.x} ${p.y}`:`${p.op}${p.x} ${p.y}`).join(' ');
  // 摆位合法性也是物理规则的一部分，跟着几何一起算，界面不再自己判「已绕好」。
  // 器材没摆正时 ok=false，连接层就不画那堆斜绳。
  const issues=rigIssues({list,mode,f,m,w:weight,stand,scale,free,pull,r,fixeds,movings,M,n});
  const layout=rigLayoutFor(M>0?Math.max(fixeds.length,movings.length):1,M,mode,pull,free,r);
  return {
    mode,n,standId:stand.id,fixedId:fixeds[0]&&fixeds[0].id,movingId:movings[0]&&movings[0].id,
    weightId:weight.id,scaleId:scale&&scale.id,
    fixedCount:fixeds.length,movingCount:movings.length,pairs:Math.max(fixeds.length,movings.length),idleCount,
    odd:odd,start:odd?'odd':'even',
    fixedXs:fixeds.map(c=>num(c.x)),movingXs:movings.map(c=>num(c.x)),
    fixedY:f?f.y:null,movingY:movings.length?m.y:null,radius:r,
    blockCx:round(m.x+(M-1)*RIG_DX/2,2),
    members:[stand].concat(fixeds,movings,[weight,scale]).filter(Boolean).map(c=>c.id),
    anchor,path,pathD,free,pull,hangFrom,hangTo:ring,rule,
    G:round(G,4),Gd:round(Gd,4),F,h,s,eta,
    ok:issues.length===0,issues,layout:RIG_LAYOUT,positions:layout
  };
}
// 给测试与界面一个只读入口：只问「这套装置哪里没摆正」。
function pulleyRigIssues(comps){
  const rig=pulleyRigOf(comps);
  return rig?rig.issues.slice():[];
}

/* ===================== 滑轮组：按绳长守恒逐帧运动 =====================
 * 参考公开课件《探究滑轮组的特点》的一条连续绳：物体上升 dy，n 段承重绳
 * 各缩短 dy，绳自由端就走 n·dy；每个轮子的转角＝「从绳子固定端量到这个轮
 * 的累计绳长变化」÷轮半径，绳上花纹的相位＝这一段绳在材料坐标里走过的距离。
 * 不给每段绳单独配动画速度，快慢不同是绳长守恒自己算出来的。
 * 纯函数：只吃 rig / liftPx / dt，不读 DOM、不读全局。
 */
const PULLEY_VIEW=Object.freeze({
  pxPerM:300,       // 60px = 0.2m 示意比例（浮力页是 60px=1m，两把尺不混用）
  maxLiftPx:17,     // 所有段数统一升 17px ≈ 5.7cm：n=7 时绳端走 119px 仍在画布内
  maxFreeDown:132,  // 自由端安全网：向下拉最多 132px
  maxFreeUp:120,    // 自由端安全网：向上拉最多 120px，测力计表身不会顶出画布
  duration:4,       // 匀速提升 4 秒
  arcSamples:8      // Q 弧采样点数
});
const PULLEY_CONTINUE='加减滑轮或改绕法时，钩码停在当下高度，绳子按新段数接着走；点「再做一次」才从头提升。';
/* 教材的重点是「同一个 h，段数越多绳端走得越远（s=nh）」。所以所有 n 共用
 * 同一段提升行程，不按 n 反比缩短——否则加减滑轮会把当前高度钳下去，学生刚
 * 调完就看到物体瞬移。上下两个自由端上限只作安全网，正常段数下都够用。 */
function pulleyMaxLift(n,pull){
  const cap=pull==='up'?PULLEY_VIEW.maxFreeUp:PULLEY_VIEW.maxFreeDown;
  return Math.min(PULLEY_VIEW.maxLiftPx,cap/Math.max(1,num(n,1)));
}
function pulleyStep(st,cfg,dt){
  const T=Math.max(0.2,num(cfg&&cfg.duration,PULLEY_VIEW.duration));
  const cap=pulleyMaxLift(cfg&&cfg.n,cfg&&cfg.pull),v=cap/T;
  const lift=Math.min(cap,Math.max(0,num(st&&st.lift,0))+v*Math.max(0,num(dt,0)));
  return {lift:round(lift,3),phase:lift>=cap-0.01?'done':'rising'};
}
/* 把一条含 Q 弧的绳路采样成折线，并记录每个轮子入口处的累计弧长。
 * 轮子入口＝Q 指令的起点；弧长按二次贝塞尔采样，不把曲线当成直线算。 */
function ropeProfile(path){
  const pts=[],marks=[];let prev=null,acc=0;
  const add=(x,y)=>{
    if(prev)acc+=Math.hypot(x-prev.x,y-prev.y);
    const q={x:round(x,3),y:round(y,3),c:round(acc,3)};pts.push(q);prev=q;
  };
  (path||[]).forEach((p,i)=>{
    if(p.op==='Q'){
      marks.push({index:i,cin:round(acc,3),x:prev?prev.x:0,y:prev?prev.y:0});
      const p0=prev||{x:num(p.cx),y:num(p.cy)};
      for(let k=1;k<=PULLEY_VIEW.arcSamples;k++){
        const t=k/PULLEY_VIEW.arcSamples,u=1-t;
        add(u*u*p0.x+2*u*t*num(p.cx)+t*t*num(p.x),
            u*u*p0.y+2*u*t*num(p.cy)+t*t*num(p.y));
      }
    }else add(num(p.x),num(p.y));
  });
  return {pts,marks,length:round(acc,3)};
}
const framePathD=path=>(path||[]).map(p=>p.op==='Q'
  ?`Q${p.cx} ${p.cy} ${p.x} ${p.y}`:`${p.op}${p.x} ${p.y}`).join(' ');

/* 给定静态装置 rig 与当前升高 liftPx，算出这一帧的绳路、自由端、轮转角、
 * 各段绳花纹位移，以及教材五步读数。画法、读数、测试都读这一份。 */
function pulleyRigFrame(rig,liftPx){
  if(!rig)return null;
  const L=Math.max(0,num(liftPx,0)),n=Math.max(1,num(rig.n,1)),r=num(rig.radius,RIG_R)||RIG_R;
  const dir=rig.pull==='down'?1:-1,my=num(rig.movingY,0);
  const G=num(rig.G),F=num(rig.F);
  const h=round(L/PULLEY_VIEW.pxPerM,4),s=round(n*h,4);
  const free={x:num(rig.free.x),y:round(num(rig.free.y)+dir*n*L,2)};
  // 动滑轮附近的绳路点跟物体一起升；定滑轮与横梁不动；末端换成新自由端
  const nearM=y=>Math.abs(y-my)<=3*r+24;
  const rise=y=>nearM(y)?round(y-L,2):round(y,2);
  const path=(rig.path||[]).map((p,i)=>{
    if(i===(rig.path||[]).length-1&&p.op==='L')return {op:'L',x:free.x,y:free.y};
    const q={op:p.op,x:round(num(p.x),2),y:rise(num(p.y))};
    // Q 是二次贝塞尔：控制点横纵坐标都要抄全，漏掉 cx 会把弧长算到画布外
    if(p.op==='Q'){q.cx=round(num(p.cx),2);q.cy=rise(num(p.cy));}
    return q;
  });
  const base=ropeProfile(rig.path||[]),now=ropeProfile(path);
  const rotations=base.marks.map((m,k)=>
    round(((now.marks[k]?now.marks[k].cin:m.cin)-m.cin)/r*dir,3));
  // 每段绳的花纹相位＝固定端到该轮的累计绳长变化；越靠自由端走得越多
  const materialShifts=base.marks.map((m,k)=>
    round(Math.abs((now.marks[k]?now.marks[k].cin:m.cin)-m.cin),2));
  // 每个 Q 对应一个轮子：控制点横坐标就是轮心 x，控制点纵坐标在动滑轮附近
  // 说明这是动轮，否则是定轮。画法按这份清单给轮子画旋转辐条，不自己猜顺序。
  const wheels=base.marks.map((m,k)=>{
    const q=(rig.path||[])[m.index]||{},isM=nearM(num(q.cy));
    return {x:round(num(q.cx),2),y:isM?round(my-L,2):round(num(rig.fixedY,0),2),
      type:isM?'moving':'fixed',rot:rotations[k],shift:materialShifts[k]};
  });
  return {
    liftPx:L,n,dir,radius:r,free,path,pathD:framePathD(path),wheels,
    h,hCm:round(h*100,2),s,sCm:round(s*100,2),
    Wuseful:round(G*h,4),Wtotal:round(F*s,4),
    eta:round(pulleyEfficiency(G,F,n),4),
    // 口径要说实话：本课件 F 是 F=(G+G动)/n 的理想值，不是拉动时读到的数。
    // 教材实验要代入匀速拉动测出的 F；没有摩擦模型时 η 恰好等于 G/(G+G动)，别冒充实测效率。
    etaText:'η = G/(nF)（教材实验口径；本课件 F 未计摩擦，真实实验应代入匀速拉动时测得的 F）',
    rotations,materialShifts,patternOffset:0,
    ropeLen0:base.length,ropeLen:now.length
  };
}

/* 判定「物体还在这个容器的液体里」。
 * 以前只看中心距离 ≤60：轻木块浮到水面时中心会比烧杯中心高出约 50px，
 * 再高一点就被判成「不在水里」，浮力关联行、运动条、动画一起消失，
 * 木块就僵在水面上方。改成按容器几何判：水平在容器范围内，竖直在
 * 「液面上方一个物高」到「杯底下方半个物高」之间都算还泡在水里。
 */
function inLiquid(obj,bk){
  if(!obj||!bk)return false;
  const half=FLOAT_VIEW.halfH;
  return Math.abs(num(obj.x)-bk.x)<=SNAP.immersed
    &&num(obj.y)>=bk.surfaceY-2*half-10
    &&num(obj.y)<=bk.bottomY+half;
}

// 一次性算出所有元件间的关联，返回 {...}，不改入参
function assemble(comps,real){
  const list=Array.isArray(comps)?comps:[];
  const of=t=>list.filter(c=>c&&c.type===t);
  const out={hooks:attachments(list),surfaces:{},density:null,immersion:{},pull:{},springs:{},pressures:{},levers:{},pulleys:{},links:linksOf(list),
    containers:[],manometers:{},sponges:{},kinetics:[]};
  // real 是宿主可选传入的「真实接触映射」：{surfaces:{元件id:木板id}}。
  // 有它就用刚体碰撞结果判定，不再用坐标距离猜；不传时行为与原来完全一致。
  // 这一层只认普通对象，不认识物理引擎，保持公式层的独立性。
  const realSurfaces=(real&&real.surfaces)||null;
  out.contact=!!realSurfaces;

  // 装液体的容器统一登记：烧杯和量筒都算。以前只认烧杯，学生把木块放进
  // 量筒水里就「一点反应都没有」（不是浮力没算，是压根没判定浸没）。
  // surfaceY 是液面（画布 y 向下为正），bottomY 是容器内底。
  const containers=[
    ...of('beaker').map(c=>({id:c.id,type:'beaker',x:num(c.x),y:num(c.y),
      rho:num(c.rho,1000),surfaceY:num(c.y)-28,bottomY:num(c.y)+50,halfW:55})),
    ...of('cylinder').map(c=>{
      const V=num(c.volume,0.002),lv=110*0.75*Math.min(1,V/0.005);
      return {id:c.id,type:'cylinder',x:num(c.x),y:num(c.y),
        rho:num(c.rho,1000),surfaceY:num(c.y)+55-lv,bottomY:num(c.y)+55,halfW:22};
    })
  ];
  out.containers=containers;

  /* 人教版八下 11.3：钢球 + 斜槽轨道 + 被撞木块，三件齐了才算一次动能实验。
   * 质量与释放高度从钢球读、摩擦阻力从轨道读，全部走同一份内核参数；
   * 自由搭建页改任意一件，读数区里的 s 就跟着变，不做「拖进来没反应」的死元件。 */
  const kTracks=of('kineticTrack'),kBalls=of('steelBall'),kBlocks=of('block');
  kBalls.forEach(b=>{
    const tr=kTracks.find(t=>nearOf(b,t,340,180))||kTracks[0]||null;
    const bk=kBlocks.find(w=>nearOf(w,tr||b,460,120))||kBlocks[0]||null;
    if(!tr||!bk)return;
    const P=kineticParams({mass:b.mass,height:b.height,friction:tr.friction});
    out.kinetics.push({ballId:b.id,trackId:tr.id,blockId:bk.id,
      m:P.mg,h:P.hcm,f:P.f,s:P.sCm,v:P.v,Ek:P.Ek,overrun:P.overrun});
  });

  // 木块/小车压在哪块木板上 → 用那块板的材质
  const boards=of('board');
  ['block','cart'].forEach(t=>of(t).forEach(c=>{
    let b=null;
    if(realSurfaces){
      const bid=realSurfaces[c.id];
      if(bid)b=boards.find(x=>x.id===bid)||null;
    }else{
      b=boards.find(x=>nearOf(c,x,SNAP.onBoard,SNAP.onBoard));
    }
    if(b)out.surfaces[c.id]={board:b.id,surface:b.surface||'wood',angle:num(b.angle)};
  }));
  // 测力计匀速拉木块：示数 = 木块所受滑动摩擦力。
  // 前提是真有一块木板托着木块（物体都没接触，何来摩擦力）；浸在烧杯里的
  // 物块只受浮力和重力，不能顺手报一个「滑动摩擦力」出来。
  of('springScale').forEach(ss=>of('block').forEach(bk=>{
    const surf=out.surfaces[bk.id];
    if(!surf||containers.some(b=>inLiquid(bk,b)))return;
    if(Math.abs(num(ss.x)-num(bk.x))<=300&&Math.abs(num(ss.y)-num(bk.y))<=120){
      const mu=frictionCoefficient(surf.surface||'wood');
      out.pull[ss.id]={block:bk.id,force:friction(mu,gravity(num(bk.mass)))};
    }
  }));

  // 天平 + 量筒 → 密度（天平给质量，量筒给体积）
  const bal=of('balance')[0],cyl=of('cylinder')[0];
  if(bal&&cyl)out.density={balance:bal.id,cylinder:cyl.id,
    mass:num(bal.mass),volume:num(cyl.volume),rho:density(num(bal.mass),num(cyl.volume))};

  // 物块浸在液体里 → 浮力 + 浮沉（烧杯、量筒都算容器）
  containers.forEach(bk=>of('block').concat(of('weight')).forEach(obj=>{
    if(!inLiquid(obj,bk))return;
    const V=volumeOf(obj),Fb=buoyancy(bk.rho,V),Gw=gravity(num(obj.mass));
    out.immersion[obj.id]={container:bk.id,containerType:bk.type,beaker:bk.id,
      rho:bk.rho,V,Fb,G:Gw,state:floatState(Fb,Gw)};
  }));

  // U形管压强计 ← 容器：p 用「烧杯里液体的密度」，Δh 用「管内染色水的密度」。
  // 以前两件器材各读各的属性，改烧杯密度 U形管纹丝不动；改U形管自己那份密度，
  // 画面就会出现「ρ=600」配「p=5200Pa」这种自相矛盾的读数。
  of('manometer').forEach(m=>{
    const bk=containers.find(b=>Math.abs(num(m.probeX,b.x))<=160)
      ||containers.find(b=>Math.abs(num(m.x)-b.x)<=460)||containers[0];
    if(!bk)return;
    const rho=bk.rho,h=Math.max(0,num(m.depth,0.2));
    const tubeRho=Math.max(1,num(m.tubeRho,MANO_TUBE_RHO));
    const p=liquidPressure(rho,h);
    // 气密性是教材要求先做的一步：漏气时液面差缩小，画面与读数都跟着变。
    const seal=m.seal||'good';
    const dh=manometerDeltaWithSeal(p,tubeRho,seal);
    const dir=probeDir(m.direction||'down');
    out.manometers[m.id]={container:bk.id,containerType:bk.type,rho,tubeRho,h,p,
      delta:dh,seal,direction:m.direction||'down',dir,
      bulge:probeBulge(p),
      steps:liquidPressureSteps(rho,h,tubeRho),
      surfaceY:bk.surfaceY,
      probeX:num(m.probeX,bk.x),
      // 探头位置按深度走：0~0.5m 映射到液面下 18~68px，正好落在杯内。
      // 画布是示意，比例只让学生「看见探头真的往下移」，不冒充真实比例尺。
      probeY:round(bk.surfaceY+18+h*100,2),
      pxPerM:PX_PER_M};
  });

  // 压强：砝码压在物块上 → 总压力 F=物块自重+砝码重，S 由摆放方式定，
  // p=F/S → 海绵凹陷（转换法）。所有量都从器材读，预设不许再写死数字。
  of('sponge').forEach(sp=>{
    const spongeTop=num(sp.y)-PRESSURE_GEOM.spongeH/2;
    // 物块底面要真的落在海绵顶面上（允许按下沉量陷进去一点），
    // 不能再用「海绵在物块下方 90px 内」这种近邻范围凑。
    const obj=of('pressureTable').find(t=>{
      const g=pressureGeom(t);
      return Math.abs(num(t.x)-num(sp.x))<=95
        &&g.bottom>=spongeTop-4&&g.bottom-spongeTop<=PRESSURE_GEOM.maxDent+4;
    });
    if(!obj)return;
    const g=pressureGeom(obj);
    const own=Math.max(0,num(obj.selfWeight,2));
    // 砝码底面必须贴住物块顶面，横向还要压在物块范围内；悬在上面或拖到旁边都不叠加重。
    const near=of('weightBlock').filter(w=>Math.abs(num(w.x)-num(obj.x))<=g.w/2+20);
    const ws=[],loose=[];
    near.forEach(w=>{
      const onTop=Math.abs(num(w.y)+10-g.top)<=PRESSURE_GEOM.snap;
      (onTop?ws:loose).push(w);
    });
    const extra=ws.reduce((s,w)=>s+Math.max(0,num(w.newton,2)),0);
    const looseN=loose.reduce((s,w)=>s+Math.max(0,num(w.newton,2)),0);
    const F=round(own+extra,4);
    // 同一块长方体 0.2×0.1×0.05 m：竖放、侧放、平放的接触面积是 S / 2S / 4S。
    // 摆放方式真的进公式，不再由画法随手乘一个 8。
    const factors={up:1,side:2,flat:4},fac=factors[obj.placement]||1;
    const S=round(Math.max(0.001,num(obj.area,0.02))*fac,6);
    const pv=pressure(F,S),dent=spongeDent(pv,180,PRESSURE_GEOM.maxDent);
    // 下沉量 = 凹陷格数（1 格 = 1px 示意），上限 14px，海绵厚 40px，压不穿。
    // 海绵凹口宽度跟着物块底边走，调 S 时两件器材一起变宽变窄。
    out.sponges[sp.id]={block:obj.id,F,S,p:pv,dent,sink:dent,
      placement:obj.placement||'up',selfWeight:own,weightsN:extra,
      weights:ws.map(w=>w.id),looseWeights:loose.map(w=>w.id),looseN,
      contactW:Math.round(Math.max(20,Math.min(160,g.w+8))),blockW:g.w,
      seated:true,spongeTop};
  });

  // 钩码 → 给谁提供力：小车牵引 / 弹簧拉伸 / 小桌加压 / 滑轮物重
  const weights=of('weight');
  // 牵引：钩码在小车同一水平带（y 接近）且在其右侧，距离可远（绳子长）
  of('cart').forEach(c=>{
    const w=weights.find(x=>Math.abs(num(x.y)-num(c.y))<=SNAP.near&&x.x>c.x&&x.x-c.x<400);
    if(w)out.pull[c.id]={weight:w.id,force:gravity(w.mass)};
  });
  of('spring').forEach(c=>{
    const w=weights.find(x=>Math.abs(num(x.x)-num(c.x))<=SNAP.near&&x.y>c.y&&x.y-c.y<160);
    if(w){const F=gravity(w.mass),k=num(c.k,20);out.springs[c.id]={weight:w.id,force:F,extension:round(F/k,4)}}
  });
  // 小桌：钩码放在桌面上（在桌子上方附近）
  of('pressureTable').forEach(c=>{
    const w=weights.find(x=>Math.abs(num(x.x)-num(c.x))<=SNAP.near&&x.y<c.y&&c.y-x.y<120);
    if(w)out.pressures[c.id]={weight:w.id,force:gravity(w.mass)};
  });
  // 滑轮：钩码吊在轮下方
  of('pulley').forEach(c=>{
    const w=weights.find(x=>Math.abs(num(x.x)-num(c.x))<=SNAP.near&&x.y>c.y&&x.y-c.y<220);
    if(w)out.pulleys[c.id]={weight:w.id,load:gravity(w.mass)};
  });
  return out;
}

/* ---------- 基础公式：每个都是纯函数，可单独测 ---------- */
function gravity(m,g){return round(num(m)*num(g,G),4)}          // G = m·g
function density(m,V){const v=num(V);return v>0?round(num(m)/v,4):0}   // ρ = m/V
function pressure(F,S){const s=num(S);return s>0?round(num(F)/s,4):0}   // p = F/S
function liquidPressure(rho,h,g){return round(num(rho)*num(g,G)*num(h),4)} // p = ρgh
function buoyancy(rho,V,g){return round(num(rho)*num(g,G)*num(V),4)}      // F浮 = ρ液 g V排

const SURFACES={ice:0.02,wood:0.30,cotton:0.45,towel:0.60};  // 接触面 → 动摩擦因数（定性）
function frictionCoefficient(material){return SURFACES[material]!=null?SURFACES[material]:SURFACES.wood}
function friction(mu,N){return round(num(mu)*Math.max(0,num(N)),4)}   // f = μN
// 初中结论：滑动摩擦只与压力和粗糙程度有关，与速度、接触面积无关
function frictionFactors(mu,N,speed,area){
  return {f:friction(mu,N),dependsOn:['pressure','roughness'],
    independentOf:['speed','area'],
    sameAs:friction(mu,N,num(speed)*2,num(area)*0.5)};
}
function floatState(Fb,Gw){
  if(Fb>Gw+EPS)return '上浮';
  if(Fb<Gw-EPS)return '下沉';
  return '悬浮';
}
/* ---------- 教材「转换法」：把看不见的压强变成看得见的形变 ----------
 * 9.1 压强：海绵凹陷深浅显示压力作用效果；9.2 液体压强：U 形管两侧液面
 * 高度差显示探头橡皮膜受到的压强。这里只给一个随 p 单调、封顶的示意刻度，
 * 保证「压强大 → 凹陷深 / 高度差大」，不冒充海绵或液体的材料力学解。
 */
function spongeDent(p,refP,cap){
  const v=Math.max(0,num(p)),ref=Math.max(1,num(refP,200)),top=Math.max(1,num(cap,26));
  return round(top*v/(v+ref),2);
}
function manometerDelta(p,refP,cap){
  const v=Math.max(0,num(p)),ref=Math.max(1,num(refP,2000)),top=Math.max(1,num(cap,64));
  return round(top*v/(v+ref),2);
}
/* ---------- U形管压强计：两个密度方向相反，别混成一个变量 ----------
 * 教材 9.2 / 连通器原理：p = ρ液 g h（ρ液＝烧杯里被测液体，h＝探头到液面），
 * Δh = p / (ρ管 g)（ρ管＝U形管内染色水，通常固定为水）。
 * 于是 ρ液 ↑ → Δh ↑，但 ρ管 ↑ → Δh ↓。以前把两者当同一个「液体密度」，
 * 又用饱和映射代替真实公式，学生会看到「ρ=600 却 p=5200Pa」的矛盾读数，
 * 也看不出「换更重的管内液体，高度差反而变小」。
 */
const MANO_TUBE_RHO=1000;     // 管内染色水（默认水，kg/m³）
const PX_PER_M=60;            // 画布 60px = 1m，与宿主的位移换算一致
function manometerHeight(p,tubeRho,g){
  const rho=Math.max(1,num(tubeRho,MANO_TUBE_RHO)),gg=num(g,G);
  return round(Math.max(0,num(p))/(rho*gg),4);        // Δh，单位 m
}
function manometerGrids(p,tubeRho,g){
  // 1 格 = 1 cm：把米换成可直接画在管上的示意刻度，标注「示意」不冒充真实液柱
  return round(manometerHeight(p,tubeRho,g)*100,2);
}

/* ================= 第九章压强扩展：教材规则 + 三个实验的物理内核 =================
 * 对标三份公开作品后按人教版八下 9.2 / 9.3 回补。这里只放「公式与判定」，
 * 器材怎么画在 mechanics-elements.js，实验怎么用这些量在分层源码的 EXPS 里。
 * 证据强度：教材/教案＝规范性文件；对方作品的数值与动画＝经验实现（不照抄）。
 */
/* 9.2 易错点：U 形管压强计一端封闭，不是连通器；只能比较压强大小，不能精确测 Pa。
 * 实验前必须检查气密性（两侧液面相平，否则拆下橡皮管重装），这是教材明确写的
 * 一个动作，之前课件只有一句「同一深度各方向相等」，学生没有能做的检查。 */
const LIQUID_RULE='人教版八下 9.2：U形管压强计用的是转换法，橡皮膜受压后两侧液面出现高度差；实验前先检查气密性（两侧液面要相平，否则拆下橡皮管重装）。控制变量法做三组对照：同深度换方向、换深度、换密度。深度从自由液面竖直向下量。U形管一端封闭，不是连通器，只能比较压强大小，不能精确测出多少 Pa。';
const PROBE_DIRS=Object.freeze({
  down:{dx:0,dy:1,name:'朝下'},up:{dx:0,dy:-1,name:'朝上'},
  left:{dx:-1,dy:0,name:'朝左'},right:{dx:1,dy:0,name:'朝右'}
});
function probeDir(k){return PROBE_DIRS[k]||PROBE_DIRS.down}
/* 橡皮膜被压得凹进去多少：p 越大越明显，封顶 6px。这是「转换法可见」的示意，
 * 不是橡胶材料的力学解，画面会写明。 */
function probeBulge(p,cap){const v=Math.max(0,num(p));return round(Math.min(num(cap,6),1+v/900),2)}
/* 气密性不好时，两侧液面差会明显缩小且不稳定；教材要求先拆管重装，
 * 不让学生在漏气状态下记录数据（记录闸门在宿主页）。 */
function manometerDeltaWithSeal(p,tubeRho,seal){
  const dh=manometerGrids(p,tubeRho);
  return seal==='leak'?round(dh*0.25,2):dh;
}
/* 分步代入：p=ρ液gh → Δh=p/(ρ管g)。读数区、画面、公式卡读的是同一个对象，
 * 不许各写一份数字（零伪造视觉）。 */
function liquidPressureSteps(rho,h,tubeRho,g){
  const gg=num(g,G),p=liquidPressure(rho,h,gg),dh=manometerHeight(p,tubeRho,gg);
  return {rho:num(rho),h:num(h),g:gg,p,tubeRho:num(tubeRho),
    dh,dhCm:round(dh*100,2)};
}

/* ---------- 9.3 托里拆利：为什么这里用 9.8 而不是全局的 10 ----------
 * 教材给的标准大气压 1.013×10⁵ Pa 是按 9.8 N/kg 算出来的
 * （13600×9.8×0.76=101292.8 Pa）。本课件其余力学实验按 10 N/kg 近似，
 * 若沿用 10 会得到 1.0336×10⁵ Pa，与课本数字对不上。故本实验单独声明
 * ATMOS_G=9.8，并在界面上写清原因，不算「两个 g 打架」。 */
const ATMOS_G=9.8;
const ATMOS=Object.freeze({p0:101300,rhoHg:13600,rhoWater:1000,g:ATMOS_G,
  hHg:0.760,hWater:10.336,tubeHg:1.0,tubeWater:12.0,
  // 管顶拖拽仍读同一角度量程；管身升降只改变器材位置与管口浸没深度，不改 h。
  tiltSliderMax:60,tiltStep:5,
  // 水银槽高 52 px：管口初始浸没 30 px，升降后仍保留 12–48 px 浸没深度。
  mouthImmersion:30,mouthMin:12,mouthMax:48,liftMin:-18,liftMax:18,liftStep:1});
const ATMOS_RULE='人教版八下 9.3：长约 1 m、一端封闭的玻璃管灌满水银后倒插水银槽，管内水银面上方是真空，管内外水银面的竖直高度差约 760 mm，p₀=ρ汞gh≈1.013×10⁵ Pa。玻璃管倾斜、变粗变细、稍提起或压下（管口不离开液面），竖直高度差都不变；管内混入空气测值偏小；管顶凿孔后与水银槽构成连通器，液面降到相平。易错：「水银柱高度」是管内外液面的竖直高度差，不是柱长。';
function torricelliFrame(p){
  const water=p.fluid==='water';
  const rho=water?ATMOS.rhoWater:ATMOS.rhoHg;
  const tubeLen=water?ATMOS.tubeWater:ATMOS.tubeHg;
  const th=Math.max(0,Math.min(ATMOS.tiltSliderMax,num(p.tilt)))*Math.PI/180;
  const air=p.air==='on',hole=p.hole==='on';
  const lift=Math.max(ATMOS.liftMin,Math.min(ATMOS.liftMax,num(p.lift))),
    mouthDepth=ATMOS.mouthImmersion-lift;
  const hIdeal=round(ATMOS.p0/(rho*ATMOS.g),4);   // 汞 0.760 m / 水 10.336 m
  // 混入空气：管顶不再是真空，液柱被压下去一些（教材只要求定性「测值偏小」）。
  let h=round(hIdeal*(air?0.82:1),4);
  if(hole)h=0;                                   // 顶端凿孔 → 连通器，管内外液面相平
  const colLen=h>0?round(h/Math.cos(th),4):0;     // 柱长 L = h/cosθ
  // 〔拓展·理想化〕管长不够时液柱顶到管顶，上方无真空，实验失效。
  // 教材说「倾斜后竖直高度不变」的前提是管足够长，这里把这个前提显式画出来。
  const full=colLen>tubeLen-0.004;
  // 临界倾角：cosθ = h/tubeLen。教材说「倾斜后竖直高度不变」只在 θ 小于它时成立，
  // 超过后 1 m 管装不下变长的液柱，这个前提被打破，界面要把角度写出来。
  const tiltMax=round(Math.acos(Math.min(1,hIdeal/tubeLen))*180/Math.PI,1);
  const colNow=full?round(tubeLen-0.004,4):colLen;
  const hNow=full?round(colNow*Math.cos(th),4):h;
  const pMeasured=hole?0:round(rho*ATMOS.g*hNow,0);
  const valid=!hole&&!air&&!full;
  const verdict=hole?'管顶凿了孔：玻璃管与水银槽成了连通器，管内外液面相平，测不出大气压'
    :air?'管内混入空气：管顶不再是真空，液柱变矮，测出的大气压偏小'
    :full?'〔拓展〕管长不够：倾斜后柱长超过管长，液体充满整根管，上方没有真空，这组测量无效'
    :'管上方是真空，竖直高度差由大气压决定，与倾斜、粗细、上下移动无关';
  return {fluid:water?'water':'mercury',rho,tubeLen,tilt:num(p.tilt),lift,mouthDepth,
    tiltMax,air,hole,hIdeal,h:hNow,colLen:colNow,full,pMeasured,valid,verdict,
    p0:ATMOS.p0,g:ATMOS.g,
    // 换水：同一大气压能托起的水柱，教材要求答「约 10.3 m」
    neededH:round(ATMOS.p0/(rho*ATMOS.g),4)};
}

/* ---------- 9.2 连通器 / 9.3 覆杯 /〔拓展〕虹吸：水量守恒驱动 ----------
 * 教材只要求定性：同种液体静止时连通器各液面相平；覆杯实验证明大气压存在。
 * 虹吸不是人教版正文实验，标〔拓展〕，但「液面高度差决定流向」「管口露出水面
 * 就断流」「水量守恒」这三条是真的物理，不是随便写的动画。 */
/* 一器材三场景，但状态栏只讲当前这一场：把虹吸三条件印在覆杯页上，
 * 学生会以为纸片不掉跟管子最高点有关。WATER_RULE 保留整段供元件说明与判据用，
 * 界面读 waterRuleFor(scene)。 */
const WATER_SCENE_RULE=Object.freeze({
  linked:'人教版八下 9.2 连通器：上端开口、下端连通，装同种液体且静止时各容器液面总相平（茶壶、锅炉水位计、船闸）。教材点名「保持一个管筒不动，使另一个升高或下降」，两容器底部要用管子连接紧密、不能漏水；升降任一容器时接口必须一直跟着杯底走。〔工程约定〕两杯水量逐帧守恒（左杯加右杯的水量加起来不变），流速取 √|液面高度差| 的示意形状，不是真实流量。',
  siphon:'〔拓展·非教材必做〕虹吸三条件：管内先装满液体、最高点不高于大气压能支持的水柱、出水口低于上游液面；两边液面齐平或管口露出水面就停。〔工程约定〕两杯水量逐帧守恒，流速取 √|液面高度差| 的示意形状，不是真实流量。',
  paper:'人教版八下 9.3 覆杯实验：杯内装满水排出空气，硬纸片盖在「杯口」，倒置后杯口朝下、纸片在下方托住水；杯内水对纸片向下的压强小于外界大气对纸片向上的压强，纸片不掉，证明大气压存在。拿走纸片或漏气后空气进杯，水在重力作用下从杯口流出。〔工程约定〕净向上压强按「外界大气压 − 杯内水柱压强」算，杯高按 10 cm 示意，不是真实杯具规格。'
});
function waterRuleFor(scene){return WATER_SCENE_RULE[scene]||WATER_RULE}
const WATER_RULE='人教版八下 9.2 连通器：上端开口、下端连通，装同种液体且静止时各容器液面总相平（茶壶、锅炉水位计、船闸）。9.3 覆杯实验：杯子装满水排出空气，杯内水对纸片向下的压强小于外界大气对纸片向上的压强，纸片不掉，证明大气压存在。〔拓展〕虹吸三条件：管内先装满液体、最高点不高于大气压能支持的水柱、出水口低于上游液面；两边液面齐平或管口露出水面就停。〔工程约定·非教材结论〕两杯水量逐帧守恒（左杯加右杯的水量加起来不变），流速只取 √|液面高度差| 的示意形状让「差越大流越快」看得见，不是真实流量 m³/s，初中也不要求定量。';
const WATER_VIEW=Object.freeze({cupW:120,cupH:190,baseY:430,innerH:172,
  liftMin:-40,liftMax:70,liftStep:5,volMin:0.05,volMax:0.95,volStep:0.05,
  diffEps:1.5,flowK:0.008,maxRate:0.45,p0:101300,rho:1000,g:9.8});
/* 覆杯器材几何（元件局部坐标，单位 px）：杯口在 top、封闭杯底在 bottom。
 * 教材 9.3 要求「装满水排出空气、纸片盖在杯口、倒置后杯口朝下纸片在下托住水」，
 * 所以纸片只能贴在 top，不能贴在 bottom（旧画法贴在杯底，翻转后跑到水的上方）。
 * 杯内水、纸片、下落水柱的起点、桌面水洼、专项判据全读这一份，不许各写一套坐标。 */
const PAPER_VIEW=Object.freeze({top:-100,bottom:92,waterH:192,waterW:124,
  mouthW:140,cupCenterY:20,tableTopOffset:154,streamW:26,puddleRy:6});
function waterLevels(st){
  const V=WATER_VIEW,lb=V.baseY-num(st.lift,0);
  const surfL=round(lb-9-num(st.volL,0.72)*V.innerH,2);
  const surfR=round(V.baseY-9-num(st.volR,0.16)*V.innerH,2);
  const diff=round(surfR-surfL,2);   // 正＝右液面更低 → 水从左流向右
  /* 管口是硬管插在杯里的固定位置，不随液面升降；液面低于管口就露出、虹吸断流。
   * 以前画法把管口写成「液面+14」，看着像管子浮在水面上，还和这里的断流判据
   * 不是同一个数。现在 endL/endR 由内核返回，画法与断流判定只读这一份。 */
  const mouthInset=Math.min(V.innerH*0.12,24);
  const endL=round(lb-9-mouthInset,2),endR=round(V.baseY-9-mouthInset,2);
  const broken=!(surfL<endL-2&&surfR<endR-2);  // 管口露出液面 → 虹吸断流
  /* 9.2 连通器：教材要求两容器底部「连接紧密，不能漏水」，并点名把其中一个
   * 升高或下降。以前 U 管只有左端起点跟着 lb，横管钉死在 baseY+30，
   * 左杯放到 -30 px 时管口就在杯底折回来、看着像脱开。现在两个接口各贴各的
   * 杯底，横管取「更低的那个杯底再往下 30」，任何档位两端都不会倒着走或脱开。 */
  const portL=round(lb-6,2),portR=round(V.baseY-6,2);
  const humpY=round(Math.max(lb,V.baseY)+30,2);
  return {leftBottom:lb,surfL,surfR,diff,broken,endL,endR,
    portL,portR,humpY,humpBottom:round(humpY+22,2)};
}
/* 速率用 √|Δh| 的示意关系（托里拆利 v∝√h 的形状），只让「差越大流越快」
 * 看得见，明确标注不是真实流量 m³/s；初中不要求定量。 */
function waterStep(st,p,dt){
  const s=Object.assign({},st),V=WATER_VIEW;
  if(p.scene==='paper')return paperStep(s,p,dt);
  const L=waterLevels(s);
  if(p.scene==='siphon'&&L.broken)
    return Object.assign(s,L,{dir:'stop',rate:0,phase:'管口露出水面，虹吸断流'});
  const d=L.diff;
  if(Math.abs(d)<V.diffEps)
    return Object.assign(s,L,{dir:'still',rate:0,phase:'两边液面相平，水不流动'});
  const rate=Math.min(V.maxRate,V.flowK*Math.sqrt(Math.abs(d)));
  let dv=rate*dt;
  if(d>0){dv=Math.min(dv,s.volL,1-s.volR);s.volL=round(s.volL-dv,5);s.volR=round(s.volR+dv,5)}
  else{dv=Math.min(dv,s.volR,1-s.volL);s.volR=round(s.volR-dv,5);s.volL=round(s.volL+dv,5)}
  const N=waterLevels(s);
  return Object.assign(s,N,{dir:d>0?'L2R':'R2L',rate:round(rate,4),
    phase:d>0?'水从左杯流向右杯':'水从右杯流回左杯',
    balanced:Math.abs(N.diff)<V.diffEps});
}
/* 覆杯实验状态机：盖上纸片 → 慢慢翻转 → 大气压托住 → 拿走纸片 → 水倾泻。
 * 只有 paperOn=true 且已翻转完成才「托住」，拿走纸片后杯内进空气，水落下。 */
function paperStep(st,p,dt){
  const P=Object.assign({angle:0,targetAngle:0,vol:0.98,paperOn:true,
    phase:'ready',puddle:0},st.paper||{});
  // 翻转约 0.7 s 完成：课堂上按一下就得看到「纸片托住了」，
  // 太慢会被当成按钮没反应；角度推进仍由 dt 驱动，不写死帧数。
  P.angle+=(P.targetAngle-P.angle)*Math.min(1,num(dt)*6.5);
  if(Math.abs(P.targetAngle-P.angle)<0.004)P.angle=P.targetAngle;
  if(P.phase==='flipping'&&Math.abs(P.angle-Math.PI)<0.08)P.phase='held';
  if(P.phase==='pouring'){
    P.vol=Math.max(0,P.vol-num(dt)*0.75);
    P.puddle=Math.min(1,P.puddle+num(dt)*0.85);
    if(P.vol<=0.002)P.phase='empty';
  }
  if(P.phase==='empty'&&P.puddle<1)P.puddle=Math.min(1,P.puddle+num(dt)*0.6);
  return Object.assign({},st,{paper:P});
}
function paperHold(st){
  const V=WATER_VIEW,P=st.paper||{vol:0.98,paperOn:true,phase:'held'};
  const hCup=round(num(P.vol,0.98)*0.10,4);      // 杯内水柱高（示意，杯高 10 cm）
  const pDown=round(V.rho*V.g*hCup,0);
  const net=round(V.p0-pDown,0);
  return {hCup,pDown,pUp:V.p0,net,
    held:!!P.paperOn&&(P.phase==='held'||P.phase==='flipping')};
}
function waterInit(p){
  return {volL:0.72,volR:0.16,lift:0,
    paper:{angle:0,targetAngle:0,vol:0.98,paperOn:true,phase:'ready',puddle:0}};
}

/* ---------- 浮沉：合力决定运动，V排 随露出液面的体积变 ----------
 * 教材 10.3：F浮>G 上浮（最终漂浮）、F浮<G 下沉（最终沉底）、F浮=G 悬浮。
 * 完全浸没时 V排=V；露出液面后 V排 变小，浮力跟着减小，直到 F浮=G 漂浮。
 * 画布 y 向下为正，所以 a_y=(G−F浮)/m·pxPerM。阻尼只用来让课堂能看清
 * 运动过程（真实水阻力更复杂），界面会写明这是示意，不进课本读数。
 */
// 教材方向只有一套，实验台页和自由搭建页不许各写一句相反的话。
// 用户曾写成「浮力小于重力往上浮」，那是反的：F浮>G 才上浮，F浮<G 下沉。
const FLOAT_RULE='人教版八下 10.3：F浮>G 上浮、F浮<G 下沉、F浮=G 悬浮；上浮露出液面后 V排 变小，最终漂浮。';
// 「改实验条件」和「重新做一次实验」是两件事，两页共用这一句，别各写一套。
// 往水里加盐、往木块上加砝码，物体都是从当下那一处继续浮沉，不会瞬移回起点。
const FLOAT_CONTINUE='改实验条件只换受力，物体从当前位置继续浮沉，不回到起点；换示例或点「再看一次」才从头重放。';
// 液面 / 杯底 / 半高 / 像素比例 / 阻尼只有这一份：以前实验台页把这些数
// 直接写在 motion.step 里，自由搭建页要用就得再抄一遍，迟早两边不一样。
const FLOAT_VIEW=Object.freeze({surfaceY:292,bottomY:370,halfH:24,pxPerM:PX_PER_M,drag:2.4});
function floatConfig(container,obj){
  const c=Object.assign({},FLOAT_VIEW,container||{});
  return {rho:num(c.rho,1000),V:volumeOf(obj),m:Math.max(0.001,num(obj&&obj.mass,0.8)),
    surfaceY:num(c.surfaceY,FLOAT_VIEW.surfaceY),bottomY:num(c.bottomY,FLOAT_VIEW.bottomY),
    halfH:num(c.halfH,FLOAT_VIEW.halfH),pxPerM:num(c.pxPerM,FLOAT_VIEW.pxPerM),
    drag:num(c.drag,FLOAT_VIEW.drag)};
}
function floatForces(rho,V,m,immersion,g){
  const gg=num(g,G),im=Math.max(0,Math.min(1,num(immersion,1)));
  const Fb=round(num(rho)*gg*num(V)*im,4),Gw=round(num(m)*gg,4);
  return {Fb,G:Gw,net:round(Fb-Gw,4),immersion:round(im,4)};
}
/* 数值上的两条硬约束，都是「显式积分别把物理画错」，不是改公式：
 * ① 物体密度小于液体时，上浮只能停在 F浮=G 的漂浮位置，不许冲过液面弹到空中。
 *    实测 0.05kg / 0.001m³ 放进 ρ=1100 的水里，a=(11−0.5)/0.05×60=12600 px/s²，
 *    几帧就把木块甩出液面 200px，随后 F浮=0 只剩重力，木块在空中上下弹跳，
 *    学生看到的是「浮力 0N、合力向下，木块却浮在水面上」。
 *    真实水阻会让物体渐近停在平衡点，这里用解析平衡点钳位 + 速度归零收敛。
 * ② 木块底边不许高过液面（ceiling），也不能一帧跨过整杯（速度上限）。
 *    被拖到水面以上的物体仍按重力落回水里，不是硬钉在空中。
 */
function floatEquilibrium(cfg){
  const c=cfg||{},half=Math.max(1,num(c.halfH,24)),surf=num(c.surfaceY,0);
  const FbFull=num(c.rho)*num(c.g,G)*num(c.V),Gw=Math.max(0.001,num(c.m,0.8))*num(c.g,G);
  const eqImm=Math.max(0,Math.min(1,Gw/(FbFull||1)));
  return {floats:FbFull>Gw,eqImm:round(eqImm,4),
    eqY:round(surf-half+eqImm*2*half,2),ceiling:round(surf-half,2)};
}
/* 物块浸在液体里的体积比例 V排/V物（0=全露出，1=全浸没）。
 * 逐帧运动和静态重画都读这一份：以前停下后点一下器材，画面会把已经浮到
 * 液面的木块又画成「整块泡在水里」，就是因为静态视图没有这个比例。
 * 线性几何示意，不是真实排水体积。 */
function immersedFraction(y,cfg){
  const c=cfg||{},half=Math.max(1,num(c.halfH,24)),surf=num(c.surfaceY,0);
  return Math.max(0,Math.min(1,round((num(y)+half-surf)/(2*half),4)));
}
function floatStep(st,cfg,dt){
  const s=Object.assign({y:0,v:0},st||{}),c=cfg||{};
  const half=Math.max(1,num(c.halfH,24)),surf=num(c.surfaceY,0),bottom=num(c.bottomY,600);
  const mass=Math.max(0.001,num(c.m,0.8)),drag=Math.max(0,num(c.drag,2.4));
  const ppm=Math.max(1,num(c.pxPerM,60)),gg=num(c.g,G);
  const h=Math.min(Math.max(0.001,num(dt,1/60)),0.05);
  const vMax=Math.max(60,num(c.vMax,240));
  const eq=floatEquilibrium(c);
  const immersed=y=>immersedFraction(y,c);
  let y=num(s.y),v=num(s.v),support=0,phase='';
  let f=floatForces(c.rho,c.V,mass,immersed(y),gg);
  v=(v+(f.G-f.Fb)/mass*ppm*h)/(1+drag*h);   // 半隐式积分：先算合力，再推进位置
  v=Math.max(-vMax,Math.min(vMax,v));        // 极端参数下一帧不许跨过整杯
  let yNext=y+v*h;
  if(eq.floats&&v<0&&yNext<=eq.eqY){yNext=eq.eqY;v=0}   // 收敛到漂浮平衡位置
  if(yNext<eq.ceiling){yNext=eq.ceiling;v=Math.max(0,v)} // 底边不许飞到液面之上
  if(yNext>bottom-half){yNext=bottom-half;v=0}           // 撞到杯底：沉底
  y=yNext;
  f=floatForces(c.rho,c.V,mass,immersed(y),gg);
  if(y>=bottom-half-0.01&&f.G>f.Fb){support=round(f.G-f.Fb,4);phase='沉底'}
  else if(Math.abs(f.net)<=Math.max(0.15,0.02*Math.abs(f.G))&&f.immersion<0.999)phase='漂浮';
  else if(f.net>0.15)phase='上浮';
  else if(f.net< -0.15)phase='下沉';
  else phase='悬浮';
  return {y:round(y,2),v:round(v,2),Fb:f.Fb,G:f.G,net:f.net,
    a:round((f.G-f.Fb)/mass,4),immersion:f.immersion,support,phase,
    eqY:eq.eqY,floats:eq.floats};
}
function leverTorque(F,l){return round(num(F)*num(l),4)}             // 力矩 = F·l
function leverBalance(t1,t2){return Math.abs(num(t1)-num(t2))<EPS}   // F1l1 = F2l2
/* 杠杆示意倾角：两边力矩差越大，杆画得越斜；平衡就水平。
 * 这是「一眼看出哪边赢」的课堂示意，不是真实杠杆的角加速度 ——
 * 真杠杆会一直转到被挡住为止，课件不模拟转动过程，只把力矩差画成角度。
 * 分母取两边较大的力矩，差值比落在 [-1,1]，再乘最大倾角（默认 14°）。
 * 动力在左端、阻力在右端：左边力矩大 → 左端下沉 → SVG 顺时针为正，故取负号。
 */
const LEVER_MAX_TILT=14;
function leverTilt(t1,t2,maxDeg){
  const a=num(t1),b=num(t2),cap=Math.abs(num(maxDeg,LEVER_MAX_TILT));
  if(leverBalance(a,b))return 0;
  const denom=Math.max(Math.abs(a),Math.abs(b),EPS);
  const rel=Math.max(-1,Math.min(1,(a-b)/denom));
  return round(-rel*cap,2);
}
/* ---------- 杠杆实验台：教材装置刻度与「拖钩码改力臂」 ----------
 * 人教版八下 12.1：带刻度的均匀杠杆，支点在中点，每格 5 cm；学生靠
 * 「移动钩码位置」改变力臂，杠杆水平平衡后才能记录这一组数据。
 * 外部对标作品把质量、g、每格厘米数揉成一个魔数 mass*cell/20，换参数
 * 就得改公式；这里只把「刻度 / 格吸附 / 逆旋转」提成纯函数，力矩与平衡
 * 判定仍走 solve('lever') 和 leverBalance()，单位一律 N、m、N·m。
 */
const LEVER_SCALE=Object.freeze({cellM:0.05,maxCell:8,pxPerM:400,maxArmM:0.4,maxTiltDeg:14});
const LEVER_RULE='人教版八下 12.1：先调两端平衡螺母使杠杆水平平衡（便于直接在杆上读出力臂、消除杆自重影响）；只有水平平衡时才记录数据；改变力和力臂重复 3 次，避免偶然性。';
/** 把杆上的像素距离吸附成 0.05 m 的整数格，最少 1 格、最多 8 格。 */
function leverSnapArm(distPx,pxPerM){
  const ppm=Math.max(1,num(pxPerM,LEVER_SCALE.pxPerM));
  const cells=Math.round(Math.max(0,num(distPx,0))/ppm/LEVER_SCALE.cellM);
  const c=Math.max(1,Math.min(LEVER_SCALE.maxCell,cells));
  return round(c*LEVER_SCALE.cellM,2);
}
/** 杆歪着时鼠标并不在杆上：把屏幕位移逆旋转回杆的局部坐标再吸附。
 *  这是外部作品 moveDrag() 里唯一值得搬的数学，公式本身不搬。 */
function leverLocalArm(dx,dy,tiltDeg,side,pxPerM){
  const t=num(tiltDeg,0)*Math.PI/180;
  const lx=num(dx,0)*Math.cos(t)+num(dy,0)*Math.sin(t);
  const dir=side==='left'?-1:1;
  return leverSnapArm(dir*lx,pxPerM);
}
function pulleyForce(Gw,n,Gmoving){return round((num(Gw)+num(Gmoving))/(Math.max(1,num(n,1))),4)}
function pulleyEfficiency(Gw,F,n){
  const f=num(F),nn=Math.max(1,num(n,1));
  return f>0?round(num(Gw)/(f*nn),4):0;                              // η = G/(nF)
}
function speed(s,t){const tt=num(t);return tt>0?round(num(s)/tt,4):0} // v = s/t
function acceleration(F,m){const mm=num(m);return mm>0?round(num(F)/mm,4):0} // a = F/m
/* ---------- 运动：从静止开始的匀加速，位移真的随时间变 ----------
 * 教材「测量平均速度」：小车从斜面顶端由静止释放，越滑越快，t 秒走完 s 米。
 * 匀加速且初速为 0 ⇒ a=2s/t²，s(u)=s·(u/t)²，v(u)=a·u，平均速度仍是 s/t。
 * 牛顿第二定律实验则用 a=F/m 的恒定加速度，位移同样是 ½a·u²。
 * 这两条都只输出运动学量，换算成画布像素由界面负责，内核不碰坐标。
 */
function uniformFromRest(s,t,u){
  const S=num(s),T=Math.max(1e-6,num(t)),U=Math.max(0,num(u));
  const a=round(2*S/(T*T),4);
  return {a,s:round(0.5*a*Math.min(U,T)*Math.min(U,T),4),
    v:round(a*Math.min(U,T),4),u:round(U,4),done:U>=T};
}
function accelFromForce(F,m,u){
  const a=acceleration(F,m),U=Math.max(0,num(u));
  return {a,s:round(0.5*a*U*U,4),v:round(a*U,4),u:round(U,4)};
}
function kineticEnergy(m,v){return round(0.5*num(m)*Math.pow(num(v),2),4)}
function potentialEnergy(m,h,g){return round(num(m)*num(g,G)*num(h),4)}

/* ============================================================
 * 人教版八下 11.3《动能和势能》—— 探究影响动能大小的因素
 * ------------------------------------------------------------
 * 教材层（规范性依据，主结论）：控制变量 + 转换法 + 定性结论。
 *   探究速度：同一钢球（m 不变）从斜槽不同高度由静止滚下；
 *   探究质量：不同质量钢球从同一高度滚下（到达水平面速度相同）；
 *   动能大小用「木块被推动的距离 s」显示（转换法）；
 *   结论：质量相同时速度越大动能越大；速度相同时质量越大动能越大。
 * 拓展层（理想化，画面与读数都标「拓展」，初中不作定量要求）：
 *   把钢球当质点、忽略滚动与斜面摩擦 → v=√(2gh)、Ek=½mv²=mgh；
 *   假设钢球动能全部用于木块克服摩擦做功 → s=Ek/f。
 *   真实钢球是滚动（含转动动能）、碰撞有能量损失，这两条只用于演示趋势。
 * 与对标公开作品不同的两处修正（不改就是错的）：
 *   ① 木块滑行减速度用「木块质量」a=f/m木块，不是钢球质量；
 *   ② 钢球撞完停在碰撞点，不粘着木块一起滑。
 * 转换法成立的前提也写进参数：每次木块受到的摩擦阻力 f 必须相同。
 * ============================================================ */
const KINETIC_RULE='人教版八下 11.3：动能大小用木块被推动的距离 s 显示（转换法）；探究速度要同一钢球从不同高度由静止滚下，探究质量要不同钢球从同一高度由静止滚下（控制变量）。钢球必须放手让它自己滚，不能用手推。改变高度是为了改变到达水平面的速度，不是「高度影响动能」；每次木块受到的摩擦阻力要相同，两组才能比较；水平面若绝对光滑（阻力为 0），木块不会停下来，转换法就失效了。';
const KINETIC_VIEW=Object.freeze({
  g:9.8,thetaDeg:30,fN:0.6,blockMass:0.5,gapM:0.10,
  pxPerM:500,groundY:420,slopeFootX:332,trackHiM:0.32,
  massMinG:50,massMaxG:200,hMinCm:5,hMaxCm:30,fMinN:0.3,fMaxN:1.2,
  sMaxCm:100,duration:3.6
});
function kineticParams(p){
  const V=KINETIC_VIEW;
  const mg=Math.max(V.massMinG,Math.min(V.massMaxG,num(p&&p.mass,100)));
  const hcm=Math.max(V.hMinCm,Math.min(V.hMaxCm,num(p&&p.height,15)));
  const f=Math.max(V.fMinN,Math.min(V.fMaxN,num(p&&p.friction,V.fN)));
  const m=mg/1000,h=hcm/100,mb=V.blockMass;
  const th=V.thetaDeg*Math.PI/180;
  const v=Math.sqrt(2*V.g*h);                  // 拓展：质点滑下
  const Ek=kineticEnergy(m,v);
  const sRaw=Ek/f;                            // 拓展：动能全部用于克服摩擦做功
  // 水平轨道只有 100 cm：真滑出去就量不到 s 了。限幅并如实报「超出量程」，
  // 不许让木块飞出画布，也不许把量不到的一个数写进记录表当实验数据。
  const s=Math.min(sRaw,V.sMaxCm/100),overrun=sRaw>V.sMaxCm/100+1e-9;
  const aSlope=V.g*Math.sin(th),sl=h/Math.sin(th);
  const tSlope=Math.sqrt(2*sl/aSlope),tGap=V.gapM/v;
  const vBlock=Math.sqrt(2*f*s/mb);           // 由 s 反推撞后木块初速，保证位移与读数同源
  const aBlock=f/mb;                          // 修正①：减速的是木块，用木块质量
  const tBlock=vBlock/aBlock,total=tSlope+tGap+tBlock;
  const r=7+Math.cbrt(3*mg/(4*Math.PI*7.8))*4;   // 钢球半径随质量变（钢 7.8 g/cm³）
  return {mg,hcm,f,m,h,mb,v:round(v,3),Ek,s:round(s,4),sCm:round(s*100,1),
    sRawCm:round(sRaw*100,1),overrun,
    aSlope:round(aSlope,3),sl,tSlope:round(tSlope,4),tGap:round(tGap,4),
    vBlock:round(vBlock,3),aBlock:round(aBlock,3),tBlock:round(tBlock,4),
    total:round(total,4),r:round(r,2),theta:th};
}
/* 一帧只算一份：画面上的球、木块、速度箭头、尺寸线、阶段文字全读它。
 * u 是课堂显示时间（0…duration），按物理总时长归一化后映射到三段运动。 */
function kineticFrame(p,u,duration){
  const P=kineticParams(p),V=KINETIC_VIEW;
  const T=Math.max(0.2,num(duration,V.duration));
  const tau=Math.min(P.total,Math.max(0,num(u,0))/T*P.total);
  const k=V.pxPerM,xb=V.slopeFootX,by=V.groundY,x0=xb+V.gapM*k;
  let phase,ballX,ballY,ballV,blk,roll;
  if(tau<P.tSlope){
    phase='slope';
    const d=0.5*P.aSlope*tau*tau,left=P.sl-d;
    // 球心要沿斜面法向外移一个半径，否则半个球陷进斜槽里（零伪造视觉）。
    ballX=xb-left*Math.cos(P.theta)*k-P.r*Math.sin(P.theta);
    ballY=by-left*Math.sin(P.theta)*k-P.r*Math.cos(P.theta);
    ballV=round(P.aSlope*tau,3);
    blk=0;roll=d*k;
  }else if(tau<P.tSlope+P.tGap){
    phase='gap';
    const tt=tau-P.tSlope;
    ballX=xb+P.v*tt*k;ballY=by-P.r;ballV=P.v;
    blk=0;roll=(P.sl+P.v*tt)*k;
  }else{
    phase='block';
    const tt=Math.min(tau-P.tSlope-P.tGap,P.tBlock);
    // 用 s 把减速段归一化：blk = s·(2r-r²)，r=tt/tBlock。
    // 直接拿四舍五入过的 vBlock/tBlock 反算，末帧会差 0.1 cm（超量程时
    // 显示「s=99.9 cm」、读数区却写 100 cm），转换法读数不能自相矛盾。
    const rr=P.tBlock>0?Math.min(1,tt/P.tBlock):1;
    blk=P.s*(2*rr-rr*rr);
    // 修正②：钢球撞完留在碰撞点，不跟着木块走
    ballX=x0-P.r;ballY=by-P.r;
    ballV=round(Math.max(0,P.vBlock-P.aBlock*tt),3);
    roll=(P.sl+V.gapM)*k;
    if(tau>=P.total-1e-6)phase='done';
  }
  return {phase,u:round(num(u,0),3),tau:round(tau,4),
    ballX:round(ballX,2),ballY:round(ballY,2),ballR:P.r,ballV,
    blockX:round(x0+blk*k,2),blockY:by,
    sNow:round(blk,4),sNowCm:round(blk*100,1),
    s:P.s,sCm:P.sCm,sRawCm:P.sRawCm,overrun:P.overrun,roll:round(roll,2),
    v:P.v,Ek:P.Ek,mg:P.mg,hcm:P.hcm,f:P.f,mb:P.mb,
    slopeFootX:xb,trackStartX:x0,groundY:by,pxPerM:k,
    duration:T,total:P.total};
}
/* 自动对照结论：只把「阻力相同」的两组拿来比，且分别找 m 相同 h 不同、
 * h 相同 m 不同。教材要求控制变量，阻力不同的两组不能比较。 */
/* 自动记录「合适的实验数据」：只把数据搬进表，不替学生写结论。
 * 课标 2022 学业要求里有「有判断实验数据是否合理、有效的意识」，所以不合格的那组
 * 不能悄悄丢掉，要把原因和这次跑出来的数一起摆给学生看（宿主写在右侧第 ② 步）。
 * 自动记录是脚手架，不是替学生做「正确读取和记录实验数据」这项练习：可关、会渐隐。 */
const KINETIC_RECORD_RULE='跑完且量得到 s 才记进表；同一条件重复跑、或阻力跟表里已有的组不同（控制变量不成立）都不算新数据，但要写明原因，不能悄悄丢。自动记录只搬数据，结论仍由学生自己写。';
function kineticTrialCheck(sample,records){
  const s=sample||{},rows=(records||[]).filter(r=>r&&r.kind==='kinetic');
  if(s.kind!=='kinetic')return {ok:false,code:'other',reason:'这组不是动能实验的数据'};
  if(s.over||s.overrun)return {ok:false,code:'overrun',reason:'木块滑出 100 cm 轨道，量不到 s'};
  if(rows.some(r=>Number(r.m)===Number(s.m)&&Number(r.h)===Number(s.h)&&Number(r.f)===Number(s.f)))
    return {ok:false,code:'duplicate',reason:'同一条件（质量、高度、阻力都一样）已经记过了，改一个量再跑'};
  if(rows.some(r=>Number(r.f)!==Number(s.f)))
    return {ok:false,code:'friction',reason:'这组的阻力跟表里已有的组不一样，控制变量不成立，不能拿来比'};
  return {ok:true,code:'ok',reason:''};
}
function kineticContrast(records){
  // 滑出轨道的那组量不到 s，不能当实验数据；阻力不同的两组也不许比。
  const rows=(records||[]).filter(r=>r&&r.kind==='kinetic'&&!r.over);
  let speed='',mass='',blocked=(records||[]).some(r=>r&&r.kind==='kinetic'&&r.over);
  for(let i=0;i<rows.length;i++)for(let j=0;j<rows.length;j++){
    const A=rows[i],B=rows[j];
    if(A.f!==B.f){if(A.m===B.m||A.h===B.h)blocked=true;continue}
    // 只把「哪两组可以比、数各是多少」摆出来，不替学生写结论。
    // speed/mass 仍然只作程序判定用（ready＝两条对照都齐），文案里不许出现
    // 「速度大的动能大」这类定性结论：课标要求结论由学生基于证据自己得出。
    if(A.m===B.m&&A.h>B.h&&Number(A.s)>Number(B.s))
      speed=`m 相同 ${B.m} g：h ${B.h}→${A.h} cm，s ${B.s}→${A.s} cm`;
    if(A.h===B.h&&A.m>B.m&&Number(A.s)>Number(B.s))
      mass=`h 相同 ${B.h} cm：m ${B.m}→${A.m} g，s ${B.s}→${A.s} cm`;
  }
  return {speed,mass,blocked,ready:!!(speed&&mass),rows:rows.length};
}
/* 实时 v—t 曲线取样：只取「已经走到」的时间，不预先把整条线画出来当答案。
 * 每个点都由 kineticFrame 算，和画面上的速度箭头、读数区是同一份物理。
 * u=0 时只有起点一个点；跑得越久线越长，停稳后才是完整的一条线。 */
function kineticSpeedCurve(p,u,duration,steps){
  const T=Math.max(0.2,num(duration,KINETIC_VIEW.duration));
  const N=Math.max(2,Math.floor(num(steps,48)));
  const end=Math.min(T,Math.max(0,num(u,0)));
  const out=[];
  for(let i=0;i<=N;i++){
    const t=end*i/N,f=kineticFrame(p,t,T);
    out.push({u:round(t,3),v:f.ballV,phase:f.phase});
  }
  return out;
}
/* 闯关判定：结论必须是学生自己写的，而且要能同时解释两组。
 * 只查「两组可比数据齐没齐 + 写没写 + 有没有同时说到速度/质量这两条和 s 这个证据」，
 * 不判措辞对错、不替他写。提示语里已经把要覆盖的内容讲清楚了。 */
function kineticConclusionReady(records,conclusion){
  const c=kineticContrast(records),t=String(conclusion||'').trim();
  const hasSpeed=/速度|高度|越高|越快|更快/.test(t);
  const hasMass=/质量|越重|更重|钢球质量/.test(t);
  const hasEvidence=/距离|越远|更远|被推|木块|\bs\b/i.test(t);
  return {ready:c.ready,rows:c.rows,written:t.length>=10,
    hasSpeed,hasMass,hasEvidence,
    ok:!!(c.ready&&t.length>=10&&hasSpeed&&hasMass&&hasEvidence)};
}
function work(F,s){return round(num(F)*num(s),4)}                    // W = F·s
function power(W,t){const tt=num(t);return tt>0?round(num(W)/tt,4):0} // P = W/t
function springForce(k,x){return round(num(k)*num(x),4)}             // F = kx
// 二力平衡四条件：同体、等大、反向、共线（prev 仅用于展示，不参与计算）
function twoForceBalance(a,b){
  a=a||{};b=b||{};
  const sameBody=!!a.body&&a.body===b.body;
  const equal=Math.abs(num(a.value)-num(b.value))<EPS;
  const opposite=Math.abs(num(a.direction)-num(b.direction))===180;
  const collinear=Math.abs(num(a.line)-num(b.line))<EPS;
  return {sameBody,equal,opposite,collinear,
    balanced:sameBody&&equal&&opposite&&collinear,
    missing:['sameBody','equal','opposite','collinear'].filter(k=>!({sameBody,equal,opposite,collinear})[k])};
}

/* ---------- 统一求解入口：实验页与自由搭建共用 ----------
 * solve(kind, params) → {kind, values, text, verdict, ok}
 * params 来自元件物理特性或实验台控件；不碰 DOM、不读全局。
 */
/* ============================================================
 * 人教版八下 11.4《机械能及其转化》—— 两个公开仿真作品的技术对标
 *  作品 A「能量滑板」：轨道参数化 y(x)、由机械能反解速度、摩擦生热 dQ=μmgcosθ·ds；
 *  作品 B「弹簧模型」：分段运动（自由下落／压缩／反弹）、解析关键位置、三段能量分配。
 * 只借技术实现，教材层仍按课标 3.2.1 作定性认识；½mv²、mgh、½kx² 一律标〔拓展·理想化〕。
 * 两个 frame 都是纯函数：从 u=0 重算到 u，不存全局状态，实验台页与自由搭建页读同一份。
 * 动能／势能／弹力复用本文件已有的 kineticEnergy / potentialEnergy / springForce。
 * ============================================================ */
const ENERGY_RULE='人教版八下 11.4／课标 3.2.1：动能、重力势能、弹性势能统称机械能；只有动能和势能相互转化时，机械能总量不变（理想化模型）；有摩擦时机械能减少，转化为内能。初中只作定性认识，下面的公式与读数一律〔拓展·理想化〕，不作定量要求。';
/* μ 上限取 0.12：真实 12 m 轨道上 μ>0.15 时静摩擦几乎立刻把滑板锁住，
 * 滑杆后半段全是「一按就停」，学生看不出渐变。量程只在这里写一份。 */
/* duration 是「演示窗口 / 回绕上限」，不是物理运动的终点。
 * 旧版把它当帧时间上限，8 秒一到人就冻在半坡上（此时 v 还有 -0.4 m/s）。
 * μ=0.02 自然停在 14.2 s、μ=0.01 在 35.4 s，所以窗口给到 60 s 才够。 */
const SKATE_VIEW=Object.freeze({g:G,trackWM:12,duration:60,dt:1/120,v0:0.4,
  massMin:30,massMax:120,muMin:0,muMax:0.12,muStep:0.01});
const SKATE_TRACKS=Object.freeze({
  bowl:{name:'碗形谷',start:0.06,y:x=>0.02+0.32*Math.pow(2*x-1,2)},
  long:{name:'长滑道',start:0.06,y:x=>0.34*(1-x)+0.02},
  twin:{name:'双峰滑道',start:0.06,y:x=>0.04+0.24*Math.pow(Math.sin(2*Math.PI*x),2)+0.06*(1-x)}
});
function skateTrackY(preset,x){
  const t=SKATE_TRACKS[preset]||SKATE_TRACKS.bowl;
  return t.y(Math.max(0,Math.min(1,num(x))));
}
// 势能零点跟着轨道形状走：换轨道不用改常数，采样求最低点即可。
function skateTrackBounds(preset){
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<=200;i++){const y=skateTrackY(preset,i/200);if(y<lo)lo=y;if(y>hi)hi=y}
  return {min:lo,max:Math.max(hi,lo+0.1)};
}
function skateTrackH(preset,x){return skateTrackY(preset,x)-skateTrackBounds(preset).min}
function skateTrackSlope(preset,x){
  const e=1e-3,W=SKATE_VIEW.trackWM;
  return (skateTrackY(preset,x+e)-skateTrackY(preset,x-e))/(2*e*W);
}
function skateParams(p){
  p=p||{};const V=SKATE_VIEW;
  return {preset:SKATE_TRACKS[p.preset]?p.preset:'bowl',
    m:Math.max(V.massMin,Math.min(V.massMax,num(p.mass,60))),
    mu:Math.max(V.muMin,Math.min(V.muMax,num(p.mu,0.02))),
    g:num(p.g,V.g)};
}
/* 一帧滑板：从释放点按固定小步长重算到 u。
 * 速度由机械能反解 ½mv²=E机械−mgh（不是给每段配匀速动画），
 * 摩擦按 μmgcosθ·ds 从机械能里扣成热量，静摩擦够大就锁在坡上。 */
function skateFrame(p,u,T){
  /* T 只是演示窗口，不再钳帧时间：计时器到点不许把还在滑的人冻在半坡。
   * 什么时候停由 stopped 决定（静摩擦真的锁住），由宿主调度层读它。
   * 给 300 s 绝对上限只防 u 无限增长导致重算步数爆炸；留 T 参数是兼容旧调用。 */
  const V=SKATE_VIEW,S=skateParams(p),t=Math.max(0,Math.min(300,num(u,0)));
  let x=SKATE_TRACKS[S.preset].start,dir=1,v=V.v0,Q=0,stopped=false;
  let Emech=potentialEnergy(S.m,skateTrackH(S.preset,x),S.g)+kineticEnergy(S.m,v);
  const E0=Emech,steps=Math.max(0,Math.floor(t/V.dt+1e-9));
  for(let i=0;i<steps;i++){
    const tanT=skateTrackSlope(S.preset,x),cosT=1/Math.sqrt(1+tanT*tanT),sinT=tanT*cosT;
    const keAvail=Emech-S.m*S.g*skateTrackH(S.preset,x);
    let speed=keAvail>1e-6?Math.sqrt(2*keAvail/S.m):0;
    if(speed<0.02){
      if(Math.abs(S.g*sinT)<=S.mu*S.g*cosT+1e-9){v=0;stopped=true;break}
      dir=sinT>0?-1:1;speed=0;
    }
    const ds=dir*Math.max(speed,0.05)*V.dt;
    const dQ=S.mu*S.m*S.g*cosT*Math.abs(ds);
    Q+=dQ;Emech=Math.max(0,Emech-dQ);
    let nx=x+ds*cosT/V.trackWM;
    if(nx<0.006){nx=0.006;dir=1}
    if(nx>0.994){nx=0.994;dir=-1}
    if(Emech-S.m*S.g*skateTrackH(S.preset,nx)<0){dir=-dir;v=0;continue}
    x=nx;v=dir*speed;
  }
  /* 高度、势能、总能量必须用同一个未取整的 h 算。
   * 早期版本 Ep 用 h=0.248 的取整值、Emech 用 0.2478 的原值，
   * 同一屏会出现「E=153.485」和「Ek+Ep=153.6」两个对不上的数。 */
  const hRaw=skateTrackH(S.preset,x),h=round(hRaw,3);
  const Ek=kineticEnergy(S.m,v),Ep=potentialEnergy(S.m,hRaw,S.g),Qr=round(Q,3);
  return {preset:S.preset,x:round(x,4),h,v:round(v,3),Ek,Ep,Q:Qr,
    E:round(Ek+Ep,3),E0:round(E0,3),Etotal:round(Ek+Ep+Qr,3),
    mu:S.mu,m:S.m,phase:stopped?'摩擦让它停下':dir>0?'向右滑':'向左滑',stopped};
}

const SPRING_VIEW=Object.freeze({g:G,duration:3.2,dt:1/600,L0:0.30,minLen:0.07,
  kMin:80,kMax:320,mMin:0.5,mMax:1.5,hMinCm:6,hMaxCm:34});
/* 弹簧压到装置最短长度以后怎么办，只写这一处，状态栏／画布红字／运动条都读它。
 * 旧版把「撞限位」当成动画终点，学生一调软弹簧就停住；真实器材是圈与圈相碰，
 * 会弹回来（并有能量损失）。这里按理想弹性挡板原速弹回，是标了〔拓展·理想化〕的
 * 模型，不是真实器材；理论压缩超过量程那组数据仍按课标「评估」要求判为不能比较。 */
const SPRING_LIMIT_RULE='弹簧有最短长度：球压到限位时按理想弹性挡板原速弹回'
  +'〔拓展·理想化〕，真实器材会损失能量；理论压缩超过装置量程的那组数据不能拿来守恒比较。';
function springParams(p){
  p=p||{};const V=SPRING_VIEW;
  return {k:Math.max(V.kMin,Math.min(V.kMax,num(p.k,200))),
    // 实验配置的控件键是 mass，自由搭建元件属性也叫 mass；早期只认 p.m，
    // 结果「小球质量」滑杆是死参数：标签写 1.5 kg、物理仍按 1 kg 算。
    m:Math.max(V.mMin,Math.min(V.mMax,num(p.mass!==undefined?p.mass:p.m,1))),
    h:Math.max(V.hMinCm,Math.min(V.hMaxCm,num(p.height,25)))/100,
    g:num(p.g,V.g)};
}
/* 理想无阻尼时小球会反复下落—压缩—弹回。解析周期：
 * 下落 t₁=√(2h/g)，接触弹簧是绕平衡位置的简谐运动，
 * 回到原长端的相位 θ=2(π−arctan(v/(ωx₀)))，接触时长 θ/ω，
 * 上升 t₁=v/g。不写周期就会在第一次回到释放点后冻住，
 * 运动条却还写「正在运动」，那是假动画。 */
function springPeriod(p){
  const S=springParams(p),mg=S.m*S.g,xEq=mg/S.k,w=Math.sqrt(S.k/S.m);
  const vc=Math.sqrt(2*S.g*S.h);
  const theta=2*(Math.PI-Math.atan(vc/(w*xEq)));
  return round(2*vc/S.g+theta/w,4);
}
/* 解析解给四个关键位置：平衡位置 mg=kx₀、最大压缩由 mgh+mgΔx=½kΔx² 解得、总能量 mg(h+Δx)。
 * 三个时刻用同一份积分找出来，按钮跳转直接设 u，不另写一套运动学。 */
function springKeyPoints(p){
  const S=springParams(p),mg=S.m*S.g;
  const xEq=round(mg/S.k,4);
  const xMax=round((mg+Math.sqrt(mg*mg+2*S.k*S.m*S.g*S.h))/S.k,4);
  const maxComp=SPRING_VIEW.L0-SPRING_VIEW.minLen;
  /* 弹簧有最短长度：k 太小／m 太大／h 太高时理论压缩量会超过装置量程。
   * 不能悄悄截断当作算对了，得明确标「压到底」，这组数据不能拿来守恒比较。 */
  const bottomed=xMax>maxComp;
  const vContact=round(Math.sqrt(2*S.g*S.h),3);
  const ETotal=round(S.m*S.g*(S.h+xMax),3);
  /* 找关键时刻也用同一个 springStep，不另写一套运动学。
   * 这里只给「时刻」，跳点按钮用 springStateAt(p,t) 取那一刻的状态——
   * 取「第一次越过阈值的那一帧」会有过冲，球会偏离平衡位置线几 px，
   * 贴球标签的避让就会被触发、离球变远（实测 eq 跳点 28.8px > 26px 判据）。 */
  const dt=SPRING_VIEW.dt;
  let st=springInit(p),tContact=null,tEq=null,tLowest=null;
  for(let i=0;i<Math.floor(SPRING_VIEW.duration/dt);i++){
    st=springStep(p,st,dt);
    if(tContact===null&&st.y<=0)tContact=st.t;
    if(tEq===null&&st.y<=-xEq)tEq=st.t;
    if(tLowest===null&&st.v>=0&&st.y<0)tLowest=st.t;
    if(st.atLimit){tLowest=st.t;break}
    if(st.atRelease)break;
  }
  return {xEq,xMax,vContact,ETotal,bottomed,maxComp:round(maxComp,4),period:springPeriod(p),
    tContact:round(tContact===null?Math.sqrt(2*S.h/S.g):tContact,3),
    tEq:round(tEq===null?0:tEq,3),
    tLowest:round(tLowest===null?SPRING_VIEW.duration:tLowest,3),
    releaseY:round(S.h,4),contactY:0,eqY:round(-xEq,4),
    lowestY:round(-Math.min(xMax,maxComp),4)};
}
/* ── 弹簧只保留一套运动学：springStep 是唯一的积分入口 ──────────────────
 * 以前 springFrame(p,u,T) 每帧都从释放点重算到 u，改 k/m 后同一个 u 会落到
 * 新参数下的另一条路径，球当场挪几十 px；专项只好把判据放宽成「位移<40px」。
 * 现在把「这一帧的 y/v」记成状态：正常跑、改参数续动、四个跳点、静态参考解
 * 全部调用同一个 springStep，不再有第二套公式。
 * 坐标：y 向上为正，弹簧原长端 y=0，压缩 y<0；dt 会按内核步长 1/600 拆子步，
 * 浏览器一帧 16 ms 不会被当成一大步积分。 */
function springInit(p){
  return {y:springParams(p).h,v:0,t:0,atRelease:false,atLimit:false,bumped:false};
}
function springStep(p,st,dt){
  const V=SPRING_VIEW,S=springParams(p),maxComp=V.L0-V.minLen;
  const mg=S.m*S.g,xMax=(mg+Math.sqrt(mg*mg+2*S.k*S.m*S.g*S.h))/S.k;
  const ETotal=mg*(S.h+xMax);
  let y=num(st&&st.y,S.h),v=num(st&&st.v,0),t=num(st&&st.t,0);
  let atRelease=false,atLimit=false,bumped=false;
  let left=Math.max(0,Math.min(num(dt,V.dt),0.05));
  while(left>1e-9){
    const h=Math.min(V.dt,left);left-=h;
    const a1=y<0?-S.g-(S.k/S.m)*y:-S.g;
    v+=a1*h*0.5;y+=v*h;
    const a2=y<0?-S.g-(S.k/S.m)*y:-S.g;
    v+=a2*h*0.5;t+=h;
    if(y>S.h){y=S.h;v=0;atRelease=true}
    /* 撞到装置最短长度：按理想弹性挡板把球弹回。速度大小由能量守恒在限位处反解，
     * 不用「把上一步的 v 直接取反」—— 那一步已经越过限位，v 对应更深的位置，
     * 每撞一次能量就多出一点，几轮后能量条会凭空冒出灰色的「损失」段。
     * 不许把 v 清零并 break：那会让球粘在底部、动画被调度层判成「收工」。
     * atLimit 只标这一帧；下一帧弹簧力向上，球自然被推回，不会连续撞。 */
    if(y<-maxComp){
      y=-maxComp;
      const EkNeed=ETotal-(mg*(y+xMax)+0.5*S.k*maxComp*maxComp);
      v=Math.sqrt(Math.max(0,2*EkNeed/S.m));
      atLimit=true;bumped=true;
    }
  }
  return {y,v,t,atRelease,atLimit,bumped};
}
/* 从释放点积分到第 u 秒：给静态页、自由搭建、内核单测当参考解。
 * t%period 仍只用来保证步数有界（理想无阻尼不会自己停）。 */
function springStateAt(p,u,T){
  const V=SPRING_VIEW,S=springParams(p),t=Math.max(0,num(u,0));
  const mg=S.m*S.g;
  const xMax=(mg+Math.sqrt(mg*mg+2*S.k*S.m*S.g*S.h))/S.k;
  const canLoop=xMax<=(V.L0-V.minLen)+1e-6;
  const period=canLoop?springPeriod(p):0;
  /* 超量程时解析周期不成立，只能从释放点逐帧积分；给一个上界免得 u 无限增长时
   * 每帧重算几十万步。撞到限位不再 break：限位按弹性挡板处理，参考解也要继续走。 */
  const tt=period>0&&t>0?t%period:Math.min(t,Math.max(num(T,V.duration),V.duration));
  // 1e-9 抵消 t%period 浮点误差：0.19999999999999996 会被 floor 成 119 步。
  const steps=Math.max(0,Math.floor(tt/V.dt+1e-9));
  let st=springInit(p);
  for(let i=0;i<steps;i++){
    st=springStep(p,st,V.dt);
    if(st.atRelease)break;
  }
  return st;
}
/* 一帧读数：位置/速度来自状态，能量与相位只由状态算一次。
 * phase 用「真的撞到限位」，不能用 xMax>maxComp 的参数级预警，
 * 否则球还在空中就被写成「弹簧已压到底」，与运动条自相矛盾。 */
function springFrameFromState(p,st){
  const V=SPRING_VIEW,S=springParams(p),mg=S.m*S.g;
  const xMax=(mg+Math.sqrt(mg*mg+2*S.k*S.m*S.g*S.h))/S.k;
  const maxComp=V.L0-V.minLen;
  const y=num(st&&st.y,S.h),v=num(st&&st.v,0),t=num(st&&st.t,0);
  /* hitLimit 只表示「这一帧球正好在限位上」；bottomed 是参数级预警（理论压缩超量程）。
   * 两者都不能当动画终点：撞限位后球按理想弹性挡板弹回，继续往下走。 */
  const hitLimit=!!(st&&st.atLimit)||y<=-maxComp+1e-6;
  const outOfRange=xMax>maxComp;
  const x=Math.max(0,-y),Ek=kineticEnergy(S.m,v);
  const EpG=round(Math.max(0,potentialEnergy(S.m,y+xMax,S.g)),3);
  const EpE=round(0.5*S.k*x*x,3);
  return {y:round(y,4),v:round(v,3),x:round(x,4),xCm:round(x*100,1),
    Ek,EpG,EpE,E:round(Ek+EpG+EpE,3),ETotal:round(mg*(S.h+xMax),3),
    xMax:round(xMax,4),k:S.k,m:S.m,hCm:round(S.h*100,1),
    bottomed:outOfRange,outOfRange,hitLimit,maxComp:round(maxComp,4),t:round(t,4),
    phase:hitLimit?'压到底：撞到装置最短长度 · 按理想弹性挡板弹回':y>0?'自由下落 / 反弹离开':v<0?'压缩弹簧':'弹簧把球推回'};
}
function springFrame(p,u,T){return springFrameFromState(p,springStateAt(p,u,T))}

/* ============================================================
 * 人教版八下 12.4《测量斜面的机械效率》
 * ------------------------------------------------------------
 * 对标懂了鸭《测斜面的机械效率》：只借「装置沿斜面匀速拉动 + 读数链 +
 * η 随倾角变化的图」这三件事；不把 μ 当输入滑杆，不把 F=G(sinθ+μcosθ)
 * 说成实验测出来的拉力，也不把现成结论印在画面上。
 * 教材要求：先测 G；沿斜面匀速拉动（拉力与斜面平行、示数稳定）；量 s、h；
 * 由 η=W有/W总=Gh/(Fs) 自己算。真实实验 F 要从弹簧测力计读，这里 F 是按
 * f=μN 理想模型给出的表盘读数，标〔拓展·理想化〕。
 * ============================================================ */
const INCLINE_RULE='人教版八下 12.4：先用测力计测出木块重力 G，沿斜面匀速拉动（拉力与斜面平行、示数稳定），量出斜面长 s 和升高 h，再算 η=W有/W总=Gh/(Fs)。';
const INCLINE_VIEW={
  sM:0.5,                          // 同一块 0.50 m 长木板，只换木垫改倾角
  angles:{gentle:15,medium:25,steep:35},
  duration:3,                      // 一次匀速拉动 3 s
  /* 0.50 m 画成 440 px：再长一点，较缓档拉到顶端时木块和测力计会钻进
   * 右上读数卡底下被白卡盖掉（放大「已拉到顶端」帧实测）。 */
  footX:110,footY:450,pxPerM:880,
  boardH:14,blockW:44,blockH:26,
  scaleW:96,scaleH:26,stringLen:22
};
function inclineEffAngle(p){
  const g=p&&p.grade;
  return INCLINE_VIEW.angles[g]!=null?INCLINE_VIEW.angles[g]:Math.max(1,Math.min(60,num(p&&p.angle,25)));
}
/* 一份参数同时供 solve、画法、自由搭建读数区使用，三处不各写一套公式。 */
function inclineEffParams(p){
  p=p||{};
  const s=num(p.s,INCLINE_VIEW.sM),angle=inclineEffAngle(p),G=num(p.G,2);
  const surface=p.surface||'wood',mu=frictionCoefficient(surface);
  const uniform=p.pull!=='jerky';
  const th=angle*Math.PI/180;
  const h=round(s*Math.sin(th),4);
  const f=friction(mu,round(G*Math.cos(th),4));
  /* 理想匀速：沿斜面合力为零 → F=G·sinθ+f。真实器材 F 由测力计读出。 */
  const F=round(G*Math.sin(th)+f,4);
  const Wh=round(G*h,4),Wt=round(F*s,4),We=round(Wt-Wh,4);
  const eta=Wt>0?round(Wh/Wt*100,1):0;
  return {grade:p.grade||'medium',angle,surface,mu,uniform,
    s,h,G,f,F,Wh,Wt,We,eta,
    range:Math.max(5,Math.ceil(F/5)*5)};
}
/* 画面几何：斜面下端 (footX,footY) 是旋转中心，上端坐标由 s 和 θ 算。
 * 画法、高度虚线、木垫、尺子、木块位置全用这一份，不许再抄一次三角函数。 */
function inclineEffGeometry(p){
  const V=INCLINE_VIEW,q=inclineEffParams(p),th=q.angle*Math.PI/180;
  const footX=num(p&&p.x,V.footX),footY=num(p&&p.y,V.footY);
  const px=V.pxPerM*q.s;
  const topX=round(footX+px*Math.cos(th),2),topY=round(footY-px*Math.sin(th),2);
  return {footX,footY,topX,topY,px,angle:q.angle,th,groundY:footY+V.boardH};
}
function inclineEffPoint(p,frac){
  const g=inclineEffGeometry(p),q=inclineEffParams(p);
  const f=Math.max(0,Math.min(1,num(frac)));
  return {frac:f,x:round(g.footX+(g.topX-g.footX)*f,2),
    y:round(g.footY+(g.topY-g.footY)*f,2),
    sNow:round(q.s*f,4),hNow:round(q.h*f,4),eta:q.eta};
}
/* 一帧：匀速拉动按 s=v·t 推进；忽快忽慢只让表盘读数晃，不改物理 F，
 * 由 canRecord 闸门拦下这组，不让学生把晃动的示数记进表里。 */
function inclineEffFrame(p,u,T){
  const q=inclineEffParams(p),dur=Math.max(0.01,num(T,INCLINE_VIEW.duration));
  const frac=Math.max(0,Math.min(1,num(u)/dur));
  const pt=inclineEffPoint(p,frac);
  const jitter=q.uniform?0:round(0.18*q.F*Math.sin(num(u)*9),4);
  return Object.assign({},q,pt,{
    duration:dur,u:round(num(u),3),
    reading:round(q.F+jitter,4),stable:q.uniform,
    phase:frac>=1?'已拉到顶端':q.uniform?'沿斜面匀速拉动中':'忽快忽慢：示数在晃，不能记录'
  });
}
/* 教材两组对照：改倾角（粗糙程度、G 不变）与改接触面（倾角、G 不变）。
 * 结论要自己写；判据只查「两组对照都做了没有、结论有没有说到这两个量」，
 * 不替学生写答案。 */
function inclineEffConclusionReady(records,conclusion){
  const rows=(records||[]).filter(r=>r&&r.kind==='inclineEff');
  const angles=new Set(rows.map(r=>r.angle)),surfaces=new Set(rows.map(r=>r.surface));
  const t=String(conclusion||'').trim();
  const ready=rows.length>=3&&angles.size>=2&&surfaces.size>=2;
  const hasGrade=/倾斜|倾角|越陡|越缓|斜面|垫高|陡/.test(t);
  const hasSurface=/粗糙|光滑|毛巾|棉布|接触面|木板/.test(t);
  const hasEvidence=/效率|有用功|总功|拉力|示数|η|%|W/.test(t);
  return {ready,rows:rows.length,angles:angles.size,surfaces:surfaces.size,
    written:t.length>=10,hasGrade,hasSurface,hasEvidence,
    ok:!!(ready&&t.length>=10&&hasGrade&&hasSurface&&hasEvidence)};
}

/* ============================================================
 * 人教版八下 7.3《重力》—— 探究重力与质量的关系（升级）
 * ------------------------------------------------------------
 * 对标《探究重力与质量的关系》只借三件事：逐次加挂已知质量钩码的
 * 器材形态、m / G / G÷m 读数链、地球／月球换环境（质量不变、重力变）。
 * 不借：把 g 做成学生可连续拖的滑杆（教材上同一地点 g 是定值，不是自变量）、
 * 直接由滑杆算出 G 冒充「测力计读出来的示数」、画 G=mg 理论直线冒充学生描的点、
 * 把「成正比」「G/m=9.8」当现成答案印在画面上。
 * ============================================================ */
const GRAVITY_RULE='人教版八下 7.3：先看弹簧测力计的量程与分度值、检查零点，逐次加挂已知质量的钩码，待钩码静止后读示数；记下 m 与 G，自己算 G/m，再以 m 为横轴、G 为纵轴描点画图。同一地点 g 是定值；换到月球，质量不变而重力变小。';
const GRAVITY_VIEW={
  hookKg:0.05,hooks:6,            // 每个钩码 50 g，最多 6 个（教材常用 50 g 一只）
  places:{earth:{name:'地球',g:9.8},moon:{name:'月球',g:1.6}},
  range:5,division:0.2,           // 0–5 N 弹簧测力计，分度值 0.2 N
  springK:40,                     // 示意劲度 N/m：伸长 = F/k，只用来画弹簧
  x:200,y:130,standH:300,hookGap:28
};
function gravityLabParams(p){
  p=p||{};
  const n=Math.max(0,Math.min(GRAVITY_VIEW.hooks,Math.round(num(p.count,1))));
  const place=p.place==='moon'?'moon':'earth';
  const g=GRAVITY_VIEW.places[place].g;
  const m=round(n*GRAVITY_VIEW.hookKg,4);
  const G=round(m*g,4);
  const ratio=n>0?round(G/m,4):null;      // 0 个钩码：0/0 不能算
  const over=G>GRAVITY_VIEW.range;
  /* 属性控件的 <option value="false"> 交回来的是字符串 'false'，不是布尔 false。
   * 不在这里归一化的话，「没调零」「还在晃」两个控件点了完全没反应，
   * 是典型的「参数注册了却不生效」。内核吃下两种写法。 */
  const boolOpt=(v,d)=>v===undefined||v===null?d:(v===true||v==='true'||v===1||v==='1');
  const zeroed=boolOpt(p.zeroed,true);    // 默认已调零；学生可故意关掉看系统偏差
  const settled=boolOpt(p.settled,true);  // 默认静止；晃着时读数不作数
  const zeroOffset=zeroed?0:0.4;          // 未调零的零点偏差（示意，教材只要求「先调零」）
  const reading=round(G+zeroOffset,4);
  let reason='';
  if(n===0)reason='还没挂钩码，G/m 是 0/0，这一组不能记';
  else if(over)reason='超过 0–5 N 量程，这一组不能记';
  else if(!zeroed)reason='指针没调零，先调零再读数';
  else if(!settled)reason='钩码还在晃，等静止再读数';
  return {count:n,place,placeName:GRAVITY_VIEW.places[place].name,g,m,G,ratio,
    over,zeroed,settled,reading,zeroOffset,reason,
    extension:round(Math.min(G,GRAVITY_VIEW.range)/GRAVITY_VIEW.springK,4),
    needleFrac:round(Math.min(1,reading/GRAVITY_VIEW.range),4),
    valid:!over&&zeroed&&settled&&n>0,
    range:GRAVITY_VIEW.range,division:GRAVITY_VIEW.division};
}
/* 教材三组以上不同质量、结论由学生自己写；判据只查「有没有做够对照、
 * 有没有拿数据说话」，不替学生写「成正比」。 */
function gravityLabConclusionReady(records,conclusion){
  const rows=(records||[]).filter(r=>r&&r.kind==='gravityLab');
  const ms=new Set(rows.map(r=>r.m));
  const t=String(conclusion||'').trim();
  return {ready:rows.length>=3&&ms.size>=3&&t.length>=6,
    rows:rows.length,masses:ms.size,
    hasRatio:/正比|G\/m|比值|定[值比]|9\.8|10\s*N\/kg/.test(t),
    hasEvidence:/数据|表|图|描点|组|倍|算/.test(t)};
}

/* ============================================================
 * 人教版八下 8.1《牛顿第一定律》—— 阻力对物体运动的影响 + 惯性
 * ------------------------------------------------------------
 * 对标《惯性实验：物体的懒性》只借「三个经典演示场景」的装置形态
 * （启动／急停、抽桌布、弹纸片）与「先说原来状态、再看谁保持」的解释框架。
 * 不借：ease() 几何缓动冒充运动、mf() 用质量缩放前冲位移、把
 * 「惯性大小 较大／较小」和结论直接印在读数区。
 * 🔴 物理纠正：同一接触面下减速度 a=μg 与质量无关，所以质量大的物体
 * 不是「前冲得更远」，而是「要让它改变运动状态需要更大的力 F=ma」。
 * 惯性是物体的性质，只由质量决定；滑行距离由阻力与初速度决定。
 * ============================================================ */
const INERTIA_RULE='人教版八下 8.1：让同一小车从同一斜面的同一高度由静止滑下（保证到达水平面时速度相同），只改变水平面的粗糙程度，记下滑行距离；阻力越小滑得越远、速度减小越慢。由此推理：若阻力为零，物体将以恒定速度一直运动下去——牛顿第一定律。惯性是物体本身的性质，只与质量有关，与受力情况和运动状态无关。';
const INERTIA_VIEW={
  v0:2,duration:3,
  surfaces:{towel:'毛巾',cotton:'棉布',wood:'木板'},
  x0:130,groundY:330,pxPerM:150,
  cartW:54,cartH:26,blockW:26,blockH:20,
  rampX:70,rampY:250,rampW:90,rampH:80
};
function inertiaParams(p){
  p=p||{};
  const surface=INERTIA_VIEW.surfaces[p.surface]?p.surface:'wood';
  const mu=frictionCoefficient(surface);
  const v0=num(p.v0,INERTIA_VIEW.v0);
  /* 同一套课件的 g 只有一个来源：人教版八下 7.3 的地球 g=9.8 N/kg。
   * 文件顶部的 G=10 是旧实验的历史近似值，新实验不再各用一套。 */
  const a=round(mu*GRAVITY_VIEW.places.earth.g,4);  // a=μg：与质量无关，这是本实验的关键
  const mass=round(num(p.mass,0.5),4);
  const tStop=round(v0/a,4);
  const sMax=round(v0*v0/(2*a),4);
  /* 惯性大小的正确可测量表达：想让这个物体跟着一起改变状态，需要 F=ma。
   * 质量越大，这个力越大；但滑行距离 tStop/sMax 不随质量变。 */
  const forceToChange=round(mass*a,4);
  return {surface,surfaceName:INERTIA_VIEW.surfaces[surface],mu,v0,a,mass,
    tStop,sMax,forceToChange,
    range:Math.max(1,Math.ceil(sMax))};
}
function inertiaFrame(p,u,T){
  const q=inertiaParams(p),U=Math.max(0,num(u));
  const t=Math.min(U,q.tStop);
  const v=round(Math.max(0,q.v0-q.a*t),4);
  const s=round(q.v0*t-0.5*q.a*t*t,4);
  return Object.assign({},q,{
    u:round(U,3),v,s,done:U>=q.tStop,
    phase:U>=q.tStop?'小车已停下，记下滑行距离':`滑行中 · 速度 ${v} m/s`,
    reading:round(100*s,2)               // 刻度尺读数 cm，由状态积分算出
  });
}
/* 🔴 抽桌布／弹纸片共用一份「快抽」时间配置。ken哥反馈「速度要加快到现在的两倍至少」：
 * 实测旧版点一次要等 1.4 s，桌布整 1.4 s 慢慢滑走 150 px（107 px/s），
 * 纸片虽 0.12 s 弹走，鸡蛋却用 0.225 慢放要 0.55 s 才落完，后面还空等 0.7 s。
 * 现在统一按 speed 倍率派生，且只派生时间、不改任何空间几何：
 *   演示窗口 duration /speed、抽出用时 pullT /speed、接触时间 contact /speed；
 *   落体是 ½gt²，时间缩短 speed 倍要保持同样落程，画面加速度就要 ×speed²
 *   （slowFactor 是课堂慢放系数，不是真实重力，所以能这样缩放）。
 * 这样整段演示「形状不变、只是快 speed 倍」，speed=2.5 ≥ 要求的两倍，留了余量。
 * 车—物块两体演示与主探究都不读这份配置，行为完全不变。 */
const INERTIA_QUICK_SPEED=2.5;
const INERTIA_QUICK_BASE=Object.freeze({
  duration:1.4,       // 旧演示窗口（s）
  pullT:0.12,         // 旧纸片／桌布抽离用时（s）
  slowFactor:0.225,   // 旧落体慢放系数
  flickPx:150         // 抽出总位移（px），不随速度变
});
const INERTIA_QUICK=Object.freeze({
  speed:INERTIA_QUICK_SPEED,base:INERTIA_QUICK_BASE,
  duration:round(INERTIA_QUICK_BASE.duration/INERTIA_QUICK_SPEED,4),
  pullT:round(INERTIA_QUICK_BASE.pullT/INERTIA_QUICK_SPEED,4),
  contact:round(INERTIA_QUICK_BASE.pullT/INERTIA_QUICK_SPEED,4),
  slowFactor:round(INERTIA_QUICK_BASE.slowFactor*
    INERTIA_QUICK_SPEED*INERTIA_QUICK_SPEED,6),
  flickPx:INERTIA_QUICK_BASE.flickPx
});
/* 四个经典惯性演示只留一份配置：宿主按它生成按钮、画法按它取器材名词，
 * 内核只给一帧状态，页面里不再另抄一份场景清单。 */
const INERTIA_DEMOS={
  duration:1.4,       // 车—物块两体演示窗口，本轮不加速
  quick:INERTIA_QUICK,
  /* 车 + 车上物块的画面参数（示意，不是实测）：
   * v1 是演示的共同速度，pxPerM 把 m/s² 的 μg 换算成画面里的 px/s²。
   * 启动的车「突然」加速：tLaunch 很短，aCar=v1/tLaunch 远大于 μg，
   * 物块跟不上才会在车上向后滑；刹车的 aBrake 大于 μg，车才先停、
   * 物块后停，方向反过来。carW/blockX0 保证物块全程还在车面上。 */
  vehicle:{v1:240,tLaunch:0.15,aBrake:700,carW:170,blockX0:70,
    pxPerM:INERTIA_VIEW.pxPerM},
  /* 🔴 弹纸片装置按教材实物摆（人教版八下 8.1 惯性演示／科普中国、央视少儿同款）：
   * 玻璃杯装半杯水坐在桌面上，硬纸片盖在杯口且比杯口宽，鸡蛋静止放在纸片上；
   * 水平快速弹走纸片，鸡蛋因惯性留在原处、失去支撑后竖直落进杯里的水中。
   * 旧版把纸片画在桌面、杯子悬空、鸡蛋飘在半空，三件器材根本没接上。
   * 这些几何量只在这里写一份，画法／判据／截图都读 inertiaEggGeometry()。 */
  egg:{cupW:46,cupBottomW:34,cupH:46,paperW:110,paperH:6,
    eggRx:10,eggRy:13,waterFromMouth:16,
    /* 时间量一律只读 INERTIA_QUICK，蛋的装置几何不另写一套速度。 */
    flickT:INERTIA_QUICK.pullT,       // 0.048 s 内被弹走（旧 0.12 s 的 2.5 倍速）
    flickPx:INERTIA_QUICK.flickPx,    // 水平飞出的总位移，不随速度变
    slowFactor:INERTIA_QUICK.slowFactor, // 落体仍按 ½gt²，只是慢放系数按 speed² 放大
    landGap:2},           // 蛋底离杯底留 2px，不穿底
  list:[
    {key:'start',name:'突然启动',carrier:'小车',kept:'车上的物块',origin:'车和物块都静止',
      tip:'车突然向前，物块相对小车向后滑；摩擦渐渐带动物块，最后和车一起向前',
      predict:'车突然向前开，车上的物块先向哪边滑？最后会不会和车一起往前走？'},
    {key:'stop',name:'急刹车',carrier:'小车',kept:'车上的物块',origin:'车和物块一起向前运动',
      tip:'车逐渐减速停下，物块还向前滑一小段，最后和车一起停住',
      predict:'车逐渐停下时，车上的物块先向哪边滑？最后会不会一起停住？'},
    {key:'cloth',name:'抽桌布',carrier:'桌布',kept:'杯子',origin:'桌布和杯子都静止',
      tip:'桌布被快速抽走，杯子几乎留在原处',
      predict:'快速抽走桌布，杯子会跟着桌布一起走，还是几乎留在原处？'},
    {key:'egg',name:'弹纸片',carrier:'硬纸片',kept:'鸡蛋',
      origin:'杯里装半杯水，杯口盖着硬纸片，鸡蛋静止放在纸片上',
      /* 卡片只有 248px 宽，这一句同时进卡片／运动条／状态栏，必须短到不裁字；
       * 装置的完整描述放在 origin，推理放在 phase，不在这里重复。 */
      tip:'纸片被水平弹走，鸡蛋竖直落进杯里',
      predict:'弹走纸片，鸡蛋会跟着纸片飞出去，还是竖直落进杯里？'}
  ]
};
function inertiaDemoInfo(key){
  return INERTIA_DEMOS.list.find(d=>d.key===key)||INERTIA_DEMOS.list[0];
}
/* 🔴 演示窗口按场景分：抽桌布／弹纸片读快抽配置，车—物块两体保持原来的 1.4 s。
 * 宿主 motion.duration／frameOf／演示说明与判据都读这一份，不许各写死一个 1.4。 */
function inertiaDemoDuration(scene){
  const key=String(scene||'');
  return (key==='cloth'||key==='egg')?INERTIA_DEMOS.quick.duration:INERTIA_DEMOS.duration;
}
/* 🔴 弹纸片装置的几何只在这里算一份：杯底坐桌面、杯口在 cupH 之上、
 * 硬纸片盖住杯口且两边各多出一截、鸡蛋底正好贴在纸片上表面、落点停在杯底附近。
 * 画法、状态栏与判据都读这几个坐标，不许画面另写一套 y。 */
function inertiaEggGeometry(groundY,cupX){
  const G=INERTIA_DEMOS.egg;
  const gy=num(groundY,INERTIA_VIEW.groundY),cx=num(cupX,INERTIA_VIEW.x0+200);
  const mouthY=round(gy-G.cupH,2),bottomY=round(gy,2);
  const paperX=round(cx-(G.paperW-G.cupW)/2,2);
  const paperTopY=round(mouthY-G.paperH,2);
  const eggX=round(cx+G.cupW/2,2);
  const eggRestY=round(paperTopY-G.eggRy,2);
  const eggEndY=round(bottomY-G.eggRy-G.landGap,2);
  const waterY=round(mouthY+G.waterFromMouth,2);
  const inset=round((G.cupW-G.cupBottomW)/2,2);
  return {groundY:gy,cupX:cx,mouthY,bottomY,paperX,paperTopY,
    cupW:G.cupW,cupH:G.cupH,paperW:G.paperW,paperH:G.paperH,inset,
    eggX,eggRestY,eggEndY,eggRx:G.eggRx,eggRy:G.eggRy,waterY,
    waterInset:round(inset*(waterY-mouthY)/G.cupH,2),
    dropPx:round(eggEndY-eggRestY,2),
    gPx:round(GRAVITY_VIEW.places.earth.g*INERTIA_VIEW.pxPerM*G.slowFactor,4),
    flickT:G.flickT,flickPx:G.flickPx,
    /* 纸片左边缘越过鸡蛋右边缘的那一刻，鸡蛋就失去支撑开始下落；
     * 不能等 0.12 s 纸片完全飞走才放开，否则中间帧会出现「没了托还悬着」。 */
    releaseT:round((eggX+G.eggRx-paperX)*G.flickT/G.flickPx,4)};
}
/* 纸片被「弹」走而不是慢慢滑走：0.12 s 内飞出；鸡蛋只在这极短接触里被摩擦
 * 带走几像素，之后失去支撑，按 ½gt² 自由下落（为课堂看得清做了慢放，
 * 仍由物理量驱动，不是 CSS 缓动或写死的关键帧）。 */
function inertiaEggFrame(p,U,dur){
  const d=inertiaDemoInfo('egg'),G=inertiaEggGeometry();
  const mass=round(num(p&&p.mass,0.5),4);
  const a=round(frictionCoefficient('wood')*GRAVITY_VIEW.places.earth.g,4);
  const aPx=round(a*INERTIA_VIEW.pxPerM,4);
  const f=Math.max(0,Math.min(1,U/dur));
  const carrier=round(Math.min(G.flickPx,G.flickPx*U/G.flickT),2);
  const tc=Math.min(U,G.releaseT);   // 只有还托着鸡蛋的那一段才有摩擦
  const carried=round(Math.min(carrier,0.5*aPx*tc*tc),2);
  const rel=round(carrier-carried,2);
  const dt=Math.max(0,U-G.releaseT); // 失去支撑后才开始自由下落
  const fall=round(Math.min(1,0.5*G.gPx*dt*dt/G.dropPx),4);
  return {scene:'egg',name:d.name,carrierName:d.carrier,keptName:d.kept,origin:d.origin,
    mass,a,aBlock:aPx,done:U>=dur,carrier,carried,rel,fall,
    pullT:G.flickT,speed:INERTIA_QUICK.speed,
    carV:0,blockV:0,
    stage:fall>=1?'鸡蛋已竖直落进杯里，纸片飞到一边':'纸片被水平弹走，鸡蛋几乎留在原处',
    together:false,relDir:rel>0.01?'front':'same',
    forceToChange:round(mass*a,4),keep:d.tip,
    phase:f>=1?'演示结束：先说原来的状态，再说谁被改变、谁保持'
      :fall>0?'鸡蛋失去支撑，正在竖直落进杯里':'纸片被水平弹走，鸡蛋还留在原处'};
}
/* 🔴 车 + 车上物块的两体相对运动（人教版八下 8.1 惯性演示）。
 * 车受外力；物块水平方向只受车面的滑动摩擦，加速度 a=μg，与质量无关。
 * 画面用 px：m/s² 必须乘 pxPerM 换算，不能把 2.94 m/s² 当成 2.94 px/s²
 * （旧版这么写，物块 1.4 s 只挪 2.88 px，永远追不上车）。
 * 启动：车短时间内加速到 v1 后匀速，aCar>μg ⇒ 物块相对车「向后」滑；
 *       摩擦继续带动物块，速度追上 v1 后转为静摩擦，两者一起匀速。
 * 刹车：车以 aBrake>μg 逐渐减速到 0，物块减得慢 ⇒ 相对车「向前」滑；
 *       车停后物块还滑一小段才停，最后一起停住。
 * 这是理想化示意：忽略静／动摩擦阈值、物块倾倒、空气阻力，
 * 所有 px 与速度都不是精确实测值，读数卡会写明「示意」。 */
function inertiaVehicleFrame(scene,U){
  const V=INERTIA_DEMOS.vehicle;
  const aB=round(frictionCoefficient('wood')*GRAVITY_VIEW.places.earth.g*V.pxPerM,4);
  const t=Math.max(0,num(U));
  let carS=0,carV=0,blockS=0,blockV=0,stage='',together=false;
  if(scene==='start'){
    const tL=V.tLaunch,aCar=V.v1/tL;
    if(t<=tL){
      carS=0.5*aCar*t*t;carV=aCar*t;
      blockS=0.5*aB*t*t;blockV=aB*t;
      stage='车突然向前，物块相对小车向后滑';
    }else{
      const carS0=0.5*aCar*tL*tL,blockS0=0.5*aB*tL*tL,blockV0=aB*tL;
      const dtCatch=(V.v1-blockV0)/aB,dt=t-tL;
      carS=carS0+V.v1*dt;carV=V.v1;
      if(dt<=dtCatch){
        blockS=blockS0+blockV0*dt+0.5*aB*dt*dt;
        blockV=blockV0+aB*dt;
        stage='摩擦渐渐带动物块，快要追上小车';
      }else{
        const atCatch=blockS0+blockV0*dtCatch+0.5*aB*dtCatch*dtCatch;
        blockS=atCatch+V.v1*(dt-dtCatch);blockV=V.v1;together=true;
        stage='物块与小车同速，一起向前';
      }
    }
  }else{
    const tB=V.v1/V.aBrake,tS=V.v1/aB;
    carS=t<tB?V.v1*t-0.5*V.aBrake*t*t:V.v1*tB-0.5*V.aBrake*tB*tB;
    carV=t<tB?V.v1-V.aBrake*t:0;
    blockS=t<tS?V.v1*t-0.5*aB*t*t:V.v1*tS-0.5*aB*tS*tS;
    blockV=t<tS?V.v1-aB*t:0;
    if(t<tB)stage='车正在逐渐减速，物块还在向前';
    else if(t<tS)stage='车已停，物块还向前滑一小段';
    else{stage='物块也停下，和小车一起停住';together=true}
  }
  const rel=round(blockS-carS,2);
  return {carS:round(carS,2),carV:round(carV,2),
    blockS:round(blockS,2),blockV:round(blockV,2),rel,aBlock:aB,stage,together,
    relDir:rel<-0.01?'back':rel>0.01?'front':'same'};
}
/* 🔴 有符号相对位移只在这里翻译成人话：箭头、读数卡、运动条三处都读同一份，
 * 不许各写一遍「向后／向前」，也不许把负的 rel 当成 0 长度箭头。
 * dir=back 表示物块落到车上偏后的位置（突然启动），front 表示偏前（急刹车）。
 * 同速／同停以后相对位置不再变，这一句也由内核给，页面不自己编。 */
function inertiaRelWords(scene,f){
  const rel=round(num(f&&f.rel,0),2);
  const dir=rel<-0.01?'back':rel>0.01?'front':'same';
  const word=dir==='back'?'向后':dir==='front'?'向前':'没有';
  const vehicle=scene==='start'||scene==='stop';
  const togetherNote=!vehicle?'':(f&&f.together
    ?(scene==='stop'?'车与物块都停住，相对位置不再变':'两者已同速，一起向前；物块停在车上偏后的位置，不再继续往后滑')
    :'两者速度还不同，相对位置仍在变');
  return {dir,word,vehicle,
    relText:dir==='same'?'没有相对滑动':`${word} ${Math.abs(rel).toFixed(2)} px`,
    togetherNote};
}
/* 被外力带走的是「车 / 桌布 / 纸片」，物块／杯子／鸡蛋因为惯性尽量保持
 * 原来的状态。相对位移不按质量缩放（纠正对标作品「质量越大前冲越远」的
 * 假物理）；质量只进入「要改变它需要多大力」这个读数。
 * start/stop 走上面的两体模型，cloth/egg 保持原来的快速抽离演示。 */
function inertiaDemoFrame(p,u,T){
  const d=inertiaDemoInfo(p&&p.scene),scene=d.key;
  /* 一帧里方向词、收敛提示只算一次，画面与运动条都读这几个字段。 */
  const withRel=o=>Object.assign(o,inertiaRelWords(scene,o));
  const mass=round(num(p&&p.mass,0.5),4);
  const a=round(frictionCoefficient('wood')*GRAVITY_VIEW.places.earth.g,4);
  const U=Math.max(0,num(u)),dur=Math.max(0.01,num(T,INERTIA_DEMOS.duration));
  const f=Math.max(0,Math.min(1,U/dur));
  /* 弹纸片走单独一条帧：快速抽离 + 失去支撑后自由下落，不和抽桌布共用慢滑曲线 */
  if(scene==='egg')return withRel(inertiaEggFrame(p,U,dur));
  if(scene==='start'||scene==='stop'){
    const V=inertiaVehicleFrame(scene,U);
    return withRel({scene,name:d.name,carrierName:d.carrier,keptName:d.kept,origin:d.origin,
      mass,a,aBlock:V.aBlock,done:U>=dur,
      carrier:V.carS,carried:V.blockS,rel:V.rel,fall:0,
      carV:V.carV,blockV:V.blockV,stage:V.stage,together:V.together,relDir:V.relDir,
      forceToChange:round(mass*a,4),keep:d.tip,phase:V.stage});
  }
  /* 🔴 抽桌布以前是「按整段演示进度慢慢滑 1.4 s」，与画面上「桌布被快速抽走」
   * 自相矛盾，也不符合教材要求的「迅速抽走」。现在与弹纸片共用同一份快抽时间：
   * pullT 内抽离到位，接触段只有 contact 秒，杯子／鸡蛋几乎留在原处。
   * 旧版那个 (U−0.18)/0.55 的 fall 进度曲线是遗留的假动画，杯子并不下落，已撤掉。
   * 同样要先把 m/s² 换算成 px/s²，否则「被摩擦带走多少」算不出来。 */
  const Q=INERTIA_DEMOS.quick;
  const aPx=round(a*INERTIA_VIEW.pxPerM,4);
  const carrier=round(Math.min(Q.flickPx,Q.flickPx*U/Q.pullT),2);
  const tc=Math.min(U,Q.contact);
  const carried=round(Math.min(carrier,0.5*aPx*tc*tc),2);
  const rel=round(carrier-carried,2);
  return withRel({scene,name:d.name,carrierName:d.carrier,keptName:d.kept,origin:d.origin,
    mass,a,aBlock:aPx,done:U>=dur,carrier,carried,rel,fall:0,
    pullT:Q.pullT,contact:Q.contact,speed:Q.speed,
    carV:0,blockV:0,stage:'',together:false,relDir:rel>0.01?'front':'same',
    forceToChange:round(mass*a,4),keep:d.tip,
    phase:f>=1?'演示结束：先说原来的状态，再说谁被改变、谁保持':
      '快速抽离中 · 注意看被外力带走的是哪一件'});
}
/* 教材要求三种表面都做、同一高度（初速）不变、结论由学生写并说出推理。 */
function inertiaConclusionReady(records,conclusion){
  const rows=(records||[]).filter(r=>r&&r.kind==='inertia');
  const surfs=new Set(rows.map(r=>r.surface));
  const t=String(conclusion||'').trim();
  return {ready:rows.length>=3&&surfs.size>=3&&t.length>=8,
    rows:rows.length,surfaces:surfs.size,
    hasReasoning:/阻力|摩擦|越远|越慢|推理|如果|为零|匀速|一直|不停/.test(t),
    hasEvidence:/毛巾|棉布|木板|距离|数据|表|组/.test(t)};
}

/* ============================================================
 * 人教版八下 8.2《二力平衡的条件》/ 8.3《摩擦力》
 * 这两课共用一条物理链：物体受两个力而保持静止或匀速直线运动时，
 * 两力彼此平衡；8.3 正是靠它把「测力计读数」换算成「滑动摩擦力」。
 * 8.2 的四条件判定直接复用本文件已有的 twoForceBalance()，
 * 不再另写一套「相等／反向」判断；8.3 的 f=μN 也复用已有的
 * frictionCoefficient()／friction()，μ 只由接触面查表，不给学生当滑杆。
 * ============================================================ */
/* 🔴 规则文字只写「做哪四个动作、看什么现象」，括号里标出对应的条件名
 * 等于把教材要学生自己归纳的答案印在状态栏里，闯关判「结论有没有这些词」
 * 也就形同虚设。四条件只留在内部判定与结论判据里，学生可见面一个不印。 */
const BALANCE2_RULE='人教版八下 8.2：把小卡片两端用细线绕过定滑轮、挂上钩码，桌面要水平；用控制变量法分别改变两边钩码数、把两托盘放到同侧、把卡片扭转一个角度、把卡片从中间剪开，每次只改一个量，放手后看卡片能不能保持静止。用轻卡片而不用木块，是为了减小摩擦对实验的影响；两边钩码数不等而卡片仍静止，往往是桌面摩擦在作怪。';
const BALANCE2_VIEW={
  hookKg:0.05,maxHooks:5,duration:1.6,
  cardW:132,cardH:52,cardX:420,cardY:290,
  pulleyR:18,pulleyLX:170,pulleyRX:670,pulleyY:290,
  pxPerN:34
};
const BALANCE2_NAMES={sameBody:'同一物体',equal:'大小相等',opposite:'方向相反',collinear:'作用在同一直线'};
function balance2Params(p){
  p=p||{};
  const boolOpt=(v,d)=>v===undefined||v===null?d:(v===true||v==='true'||v===1||v==='1');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,Math.round(num(v,a))));
  const n1=clamp(p.left!==undefined?p.left:p.n1,0,BALANCE2_VIEW.maxHooks);
  const n2=clamp(p.right!==undefined?p.right:p.n2,0,BALANCE2_VIEW.maxHooks);
  const sameSide=boolOpt(p.sameSide,false);
  const cut=boolOpt(p.cut,false);
  const twist=Math.max(0,Math.min(30,num(p.twist,0)));
  const F1=round(n1*gravity(BALANCE2_VIEW.hookKg),4);
  const F2=round(n2*gravity(BALANCE2_VIEW.hookKg),4);
  const lineGap=round(twist/10,4);
  /* 卡片没剪开时两力都作用在 A 上；剪开后各作用在一半上。
   * 两托盘同侧时两力方向相同，不再「反向」；扭转时两条作用线错开。 */
  const a={body:cut?'A1':'A',value:F1,direction:180,line:lineGap};
  const b={body:cut?'A2':'A',value:F2,direction:sameSide?180:0,line:0};
  const r=twoForceBalance(a,b);
  const net=r.equal?(r.opposite?0:F1+F2):Math.abs(F1-F2);
  let motion='两力平衡：卡片保持静止';
  if(!r.sameBody)motion='剪开后两半卡片各受一个力，分别向两边移动，都不再静止';
  else if(!r.opposite)motion='两个托盘放在同侧，两力方向相同，卡片向一侧加速移动';
  else if(!r.collinear)motion='扭转后两边的拉力错开，卡片会转动，直到两条细线重新对齐';
  else if(!r.equal)motion=`F1=${F1} N 与 F2=${F2} N 不相等，卡片向钩码多的一边移动`;
  const reason=n1+n2===0?'两边都没挂钩码，卡片不受拉力，这一组不算数':'';
  return Object.assign({},r,{n1,n2,F1,F2,sameSide,cut,twist,lineGap,net,
    missingNames:r.missing.map(k=>BALANCE2_NAMES[k]),motion,
    valid:!reason,reason,duration:BALANCE2_VIEW.duration,
    broken:r.missing[0]||'none'});
}
/* 一帧只算一份：位移／转角／剪开后的分离都由这一帧的条件算出，
 * 画面、读数卡、运动条、判据都读它，不各自另写一套动画。 */
function balance2Frame(p,u,T){
  const q=balance2Params(p),U=Math.max(0,num(u)),dur=Math.max(0.01,num(T,BALANCE2_VIEW.duration));
  const f=Math.max(0,Math.min(1,U/dur));
  let dx=0,rot=0,sep=0;
  if(!q.balanced){
    if(!q.sameBody)sep=round(Math.min(70,46*f),2);
    else if(!q.collinear)rot=round(q.twist*(1-f),2);
    else dx=round(Math.min(96,BALANCE2_VIEW.pxPerN*q.net*f*f),2);
  }
  return Object.assign({},q,{u:round(U,3),frac:f,dx,rot,sep,done:U>=dur,
    phase:q.balanced?'放手后卡片保持静止':`放手后 ${q.motion}`});
}
/* 教材四个控制变量各做一次、再加一组平衡，结论由学生自己写。
 * 判据只查「有没有做够对照、有没有拿条件说话」，不替学生写四条件。 */
function balance2ConclusionReady(records,conclusion){
  const rows=(records||[]).filter(r=>r&&r.kind==='balance2');
  const covered=new Set(rows.map(r=>r.broken).filter(k=>k&&k!=='none'));
  const hasBalance=rows.some(r=>r.balanced===true||r.broken==='none');
  const t=String(conclusion||'').trim();
  const conds=['同一物体','大小相等','方向相反','同一直线','共线','同体','等大','反向'];
  const hits=conds.filter(k=>t.includes(k)).length;
  /* dataReady 只看「做够对照没有」，stepRecordReady 用它判第 ② 步做完；
   * ready 再加上「结论自己写且说到条件」，questPassed 用它判闯关。 */
  const dataReady=rows.length>=5&&covered.size>=4&&hasBalance;
  return {dataReady,ready:dataReady&&t.length>=8&&hits>=3,
    rows:rows.length,covered:covered.size,hasBalance,
    hasConds:t.length>=8&&hits>=3};
}
const FRICTION_LAB_RULE='人教版八下 8.3：先在水平方向给弹簧测力计调零，再沿水平方向拉着木块在长木板上做匀速直线运动；木块受到的拉力与滑动摩擦力是一对平衡力，由二力平衡可知 f=F拉。用控制变量法：保持接触面不变、在木块上加砝码改压力；保持压力不变、换木板／棉布／毛巾改粗糙程度。每次只改一个量，记下示数；拉力不水平、没匀速或没调零，示数都不能当摩擦力。匀速拉木板、让测力计相对桌面静止，读数更稳。';
const FRICTION_LAB_VIEW={
  blockMass:0.5,hookKg:0.05,maxWeights:3,duration:3,sMax:0.40,
  surfaces:{wood:'木板',cotton:'棉布',towel:'毛巾',ice:'冰面'},
  placements:{flat:'平放',side:'侧放'},speeds:{slow:'较慢',fast:'较快'},
  methods:{pullBlock:'拉木块',pullBoard:'拉木板（读数更稳）'}
};
function frictionLabParams(p){
  p=p||{};
  const boolOpt=(v,d)=>v===undefined||v===null?d:(v===true||v==='true'||v===1||v==='1');
  const surface=FRICTION_LAB_VIEW.surfaces[p.surface]?p.surface:'wood';
  const weights=Math.max(0,Math.min(FRICTION_LAB_VIEW.maxWeights,Math.round(num(p.weights,0))));
  const mass=Math.max(0.05,num(p.mass,FRICTION_LAB_VIEW.blockMass));
  const placement=FRICTION_LAB_VIEW.placements[p.placement]?p.placement:'flat';
  const speed=FRICTION_LAB_VIEW.speeds[p.speed]?p.speed:'slow';
  const pull=p.pull==='jerky'?'jerky':'uniform';
  const method=p.method==='pullBoard'?'pullBoard':'pullBlock';
  const zeroed=boolOpt(p.zeroed,true);
  const totalMass=round(mass+weights*FRICTION_LAB_VIEW.hookKg,4);
  const N=round(gravity(totalMass),4);
  const mu=frictionCoefficient(surface);
  const f=friction(mu,N);                    // 与速度、接触面积无关：内核本就不读这两个量
  const zeroOffset=zeroed?0:0.3;
  const reading=round(f+zeroOffset,4);
  let reason='';
  if(!zeroed)reason='测力计没在水平方向调零，示数带零点偏差';
  else if(pull==='jerky')reason='没有沿水平方向匀速拉动，测力计示数在晃，不能当摩擦力';
  return {surface,surfaceName:FRICTION_LAB_VIEW.surfaces[surface],
    weights,weightG:round(gravity(FRICTION_LAB_VIEW.hookKg),4),mass,totalMass,
    N,mu,f,reading,zeroOffset,zeroed,placement,placementName:FRICTION_LAB_VIEW.placements[placement],
    speed,speedName:FRICTION_LAB_VIEW.speeds[speed],pull,method,
    valid:!reason,reason,sMax:FRICTION_LAB_VIEW.sMax,duration:FRICTION_LAB_VIEW.duration,
    independent:['speed','area']};
}
function frictionLabFrame(p,u,T){
  const q=frictionLabParams(p),U=Math.max(0,num(u)),dur=Math.max(0.01,num(T,FRICTION_LAB_VIEW.duration));
  const f=Math.max(0,Math.min(1,U/dur));
  const s=round(q.sMax*f,4);
  /* 忽快忽慢时指针真的晃；改用「拉木板」后手不跟着走，晃动幅度减半
   * （教材点名的改进方案）。读数仍来自同一份 q.reading，不另写一套。 */
  const shake=q.pull==='jerky'?round((q.method==='pullBoard'?0.10:0.25)*Math.sin(U*9),3):0;
  const reading=round(q.reading+shake,3);
  return Object.assign({},q,{u:round(U,3),frac:f,s,reading,done:U>=dur,
    stable:q.zeroed&&q.pull==='uniform',
    phase:U>=dur?'本组拉完，读稳示数再记':`匀速拉动中 · 已走 ${round(s*100,1)} cm`});
}
function frictionLabConclusionReady(records,conclusion){
  /* 记录行的 kind 是实验键 'friction'（骨架与闯关都按它查），
   * 内核规则名叫 frictionLab 只是为了避免和旧 solve('friction') 撞名。 */
  const rows=(records||[]).filter(r=>r&&r.kind==='friction');
  /* 压力对照：同一接触面下至少两个不同砝码数；粗糙对照：同一砝码数下至少两个不同接触面。 */
  const bySurface={},byWeights={};
  rows.forEach(r=>{
    (bySurface[r.surface]=bySurface[r.surface]||new Set()).add(r.weights);
    (byWeights[r.weights]=byWeights[r.weights]||new Set()).add(r.surface);
  });
  const pressureContrast=Object.keys(bySurface).some(k=>bySurface[k].size>=2);
  const roughContrast=Object.keys(byWeights).some(k=>byWeights[k].size>=2);
  const hasControl=rows.some(r=>r.speed==='fast'||r.placement==='side');
  const t=String(conclusion||'').trim();
  const dataReady=pressureContrast&&roughContrast;
  const hasReasoning=t.length>=8&&/压力|粗糙|接触面/.test(t);
  return {dataReady,ready:dataReady&&hasReasoning,
    rows:rows.length,pressureContrast,roughContrast,hasControl,hasReasoning};
}

/* =========================================================================
 * 人教版八下 9.4「流体压强与流速的关系」／八上第三章「物态变化」
 * -------------------------------------------------------------------------
 * 两条新章都接在同一份纯函数内核上，不另起一套热学公式，也不在页面里
 * 另写动画：课件读到的压强差、温度、状态、曲线全是这里算出来的。
 *
 * 〔证据分级〕教材只要求定性结论；下面用 p+½ρv²=常量、Q=P·t、Q=mL
 * 给「能算、能画、能比」的理想化数值，属于〔拓展·工程取值〕，不是实测，
 * 也不是初中课标要求的公式。学生可见面只给测量量，不印规律答案。
 * 〔本轮接线说明〕9.4 伯努利四装置的规则仍收在下面 FLOW_* 里，供教师版／
 * 后续拓展主题复用；但学生点击的《流体压强与流速的关系》那一页已经按产品
 * 指定换成「一只杯子、侧壁下方一个孔、只调液面高度」的 9.2 装置，走 JET_*
 * 单杯规则。两套规则是不同装置，不是同一个实验写两遍公式；交付界面只接
 * JET_*，FLOW_* 不进任何 EXPS、不出现在学生可见面。
 * ========================================================================= */
const FLOW_RULE='人教版八下 9.4：先拿两张自由下垂的纸往中间吹气、把漏斗口朝下吹乒乓球、在两根筷子上的两个乒乓球中间吹气；再换成水、在两只小船中间喷水，把气体里看到的现象拿到液体里复核；最后看机翼上下表面。每次只改吹的速度，记下这一组看清的现象。〔拓展·理想化〕压强差按同高度、不可压、无粘的 p+½ρv²=常量估算，只作定性核对，不是实测值，也不进初中课标。';
const FLOW_VIEW={
  vMin:0,vMax:20,vStep:1,
  fluids:{air:{name:'空气',rho:1.29},water:{name:'水',rho:1000}},
  /* A/S 是等效受压面积（m²）、mass 是被推动物体的等效质量（kg）、
   * k 是把「净压力」换成画面位移的等效劲度（N/px）——都是工程取值。 */
  scenes:{
    papers:{name:'两张纸中间吹气',A:0.02,mass:0.005,k:0.065,dMax:34},
    funnel:{name:'漏斗朝下吹乒乓球',A:0.0013,mass:0.0027,k:0,dMax:0},
    wing:{name:'机翼模型',S:0.06,mass:0.12,cTop:1.30,cBottom:1.00},
    boats:{name:'两只小船中间喷水',A:0.02,mass:0.05,k:0.12,dMax:30}
  }
};
const tc=(v,a,b)=>Math.max(a,Math.min(b,Number(v)));
/* 一张表把四种教材装置统一成「动压 → 压强差 → 净压力 → 器材怎么动」。
 * v=0 时 Δp=0、器材一律回原位；换水只改 ρ，几何一个不动。 */
function flowParams(p){
  p=p||{};
  const V=FLOW_VIEW;
  const scene=V.scenes[p.scene]?p.scene:'papers';
  const fluid=V.fluids[p.fluid]?p.fluid:'air';
  const S=V.scenes[scene],rho=V.fluids[fluid].rho;
  const v=round(tc(num(p.v,8),V.vMin,V.vMax),2);
  const q=round(0.5*rho*v*v,2);            // 动压 ½ρv²（Pa）
  const g=9.8;
  let dp=q,F,mg,topV=v,lowV=v;
  if(scene==='wing'){
    topV=round(v*S.cTop,2);lowV=round(v*S.cBottom,2);
    dp=round(0.5*rho*(topV*topV-lowV*lowV),2);
  }
  F=round(dp*(scene==='wing'?S.S:S.A),4);
  mg=round(S.mass*g,4);
  const ratio=mg>0?round(F/mg,3):0;
  const deflect=(scene==='papers'||scene==='boats')?round(Math.min(S.dMax,F/S.k),2):0;
  const held=scene==='funnel'&&F>=mg;
  const liftOff=scene==='wing'&&F>=mg;
  let phase='没吹气：器材保持原来的样子';
  if(v>0){
    if(scene==='funnel')phase=held?'球被托住，没有掉下来':'球掉了下来';
    else if(scene==='wing')phase=liftOff?'机翼抬起来了':'机翼还没抬起来';
    else phase=deflect>0?'器材向中间靠拢':'器材还没明显动';
  }
  return {scene,sceneName:S.name,fluid,fluidName:V.fluids[fluid].name,rho,
    v,q,dp,F,mg,ratio,deflect,held,liftOff,topV,lowV,phase,
    /* 只给观察任务，不给「流速大压强小」这句结论 */
    observe:v<=0?'把吹气速度从 0 慢慢调大，看两张纸／球／机翼什么时候开始动。'
      :'记下这一组的速度和器材动了多少；再换一种流体做同样的几组。'};
}
/* 教材要求「由气体推广到液体」：两组流体、三个以上不同速度都做过，
 * 才允许写结论；结论必须是学生自己写的、且同时提到流速与压强。 */
function flowConclusionReady(rows,conclusion){
  const r=(rows||[]).filter(x=>x&&x.kind==='fluidFlow');
  const vs=new Set(r.map(x=>x.v)),fs=new Set(r.map(x=>x.fluid));
  const dataReady=r.length>=3&&vs.size>=3&&fs.size>=2;
  const t=String(conclusion||'').trim();
  const ready=dataReady&&t.length>=8&&/流速/.test(t)&&/压强/.test(t);
  return {dataReady,ready,rows:r.length,speeds:vs.size,fluids:fs.size};
}

/* ---------------- 八下 9.2：一只杯子、一个孔、只调液面高度 ----------------
 * 教材依据：人教版八下 9.2 教案「演示实验 1」就是在装水的塑料瓶侧壁开
 * 一个小孔，随着水流出、液面逐渐下降，观察喷出的水射得远近怎么变；学生
 * 由此猜想「液体压强跟深度有关」，再用 U 形管压强计按控制变量法验证。
 * 课件把「等液面自然下降」换成「手动调液面高度、每次重新塞塞子放水」，
 * 是同一套装置的课堂可控版：孔离桌面高度 x 固定 ⇒ 落地时间 t=√(2x/g)
 * 固定，只改孔上方水深 h=H−x。教案与射程探究题都强调小孔到地面高度必须
 * 不变，否则射程同时受 x 和 h 影响，结论不成立。
 * 〔章节归属必须讲清〕本装置属 9.2 液体压强，教材 9.4 是另一条探究路径，
 * 因果方向不同；页名沿用用户指定的《流体压强与流速
 * 的关系》，但规则文字、状态栏、讲稿都写明它属 9.2 液体压强，不让学生写混。
 * 〔拓展·理想化〕v=√(2gh)（托里拆利）与抛体射程都是高中内容，这里只用来
 * 把画面上的落点算准，不进初中课标、不印成结论；初中只要求定性看现象。
 * 注意 v 与液体密度无关，所以本实验不设「换液体」控件 —— 换了射程不变，
 * 会被误当成参数失效；9.2 的密度对照由 U 形管压强计实验承担。
 * 〔配置化〕杯数由 p.cups 决定，默认 1（交付界面）；传 3 可回到上一轮
 * 三杯教师版，共用同一份孔口流速／射程公式，不另写一套。
 * 「同瓶不同高度孔」是另一回事：R=2√(x(H−x))，最高与最低孔可能射得
 * 几乎一样远，「压强越大喷得越远」其实是迷思（Planinšič 等，2011）。
 */
const JET_RULE='人教版八下 9.2：一只装水的杯子侧壁下方开一个小孔，孔离桌面的高度始终不变（控制变量），每次只改杯里的液面高度；拔掉塞子放水，用桌面刻度尺量水落在哪里。教材原型是塑料瓶侧壁开孔、液面逐渐下降时看水射得远近怎么变。〔拓展·理想化〕孔口流速与落地射程按不可压、无粘的理想流体估算，只用来让画面落点算得准，不是初中课标要求，也不是实测值。注意本装置属 9.2 液体压强，教材 9.4 的探究路径与它不同，别把两节写混。';
const JET_VIEW={
  g:9.8,
  holeH:0.06,                  // 孔离桌面 6 cm，始终不变（控制变量）
  cupW:0.16,cupTop:0.44,      // 杯宽／杯高（m），画法比例用
  hMin:0.10,hMax:0.40,hStep:0.02,
  level:0.28,                 // 单杯默认液面高度（从桌面算，m）
  levels:[0.18,0.28,0.38],    // 三杯教师版默认液面高度
  cupCount:1,                 // 交付界面只用一只杯子
  duration:1.6,               // 课堂演示窗口（s），真实飞行时间被慢放
  pxPerM:420                 // 画面 1 m 对应 px
};
const JET_FLUID={name:'水',rho:1000};
function jetParams(p){
  p=p||{};
  const V=JET_VIEW,g=V.g,x=V.holeH,rho=JET_FLUID.rho;
  /* 杯数配置化：1 杯读 p.H，3 杯读 p.h1/h2/h3；同一套公式，不复制一遍。 */
  const n=Math.round(tc(num(p.cups,V.cupCount),1,3));
  const levels=[];
  for(let i=0;i<n;i++){
    const key=n===1?'H':'h'+(i+1);
    const fallback=n===1?V.level:V.levels[i];
    levels.push(round(tc(num(p[key],fallback),V.hMin,V.hMax),2));
  }
  /* 几只杯子的孔都一样高 ⇒ 落地时间相同，只有出口速度随孔上方水深变。 */
  const fallT=round(Math.sqrt(2*x/g),5);
  const cups=levels.map((H,i)=>{
    const h=round(Math.max(0,H-x),3);              // 孔上方水深
    const press=round(rho*g*h,1);                   // 孔处表压 ρgh
    const v=round(Math.sqrt(2*g*h),4);              // 托里拆利 √(2gh)
    const R=round(v*fallT,4);                       // 水平射程
    return {i:i+1,H,h,press,v,R};
  });
  return {levels,cupCount:n,level:levels[0],fallT,cups,holeH:x,
    duration:V.duration,pxPerM:V.pxPerM,
    cupW:V.cupW,cupTop:V.cupTop,fluidName:JET_FLUID.name,rho,
    observe:n===1
      ?'孔的高度一直不变，只有杯里的液面高度在变；点「拔塞放水」，用桌面刻度尺量这一股水落在哪里。'
      :'几只杯子的孔一样高，只有液面高度不同；点「开始放水」，看几股水分别落在刻度尺的哪里。'};
}
/* 逐帧：把真实飞行时间 fallT 慢放到 duration 秒，前端按真实抛物线走，
 * 到 U=1 时恰好 s=R、下落＝孔高，落点就是算出来的射程，不是贴图动画。 */
function jetFrame(p,u){
  const q=jetParams(p),T=num(q.duration,JET_VIEW.duration);
  const U=round(tc(num(u,0)/T,0,1),4);
  const tau=round(U*q.fallT,6);
  const jets=q.cups.map(c=>{
    const s=round(c.v*tau,5),drop=round(0.5*JET_VIEW.g*tau*tau,5);
    return Object.assign({},c,{s,drop,landed:U>=1});
  });
  return Object.assign({},q,{u:round(tc(num(u,0),0,T),3),U,tau,jets,
    done:U>=1,observe:q.observe});
}
/* 结论闸门：至少记够 3 组不同液面高度、射程也真的不同，再自己写结论；
 * 结论要同时提到「液面／水深」和「射程／落点」，但不许出现规律答案。
 * fluidFlow 是交付页键（单杯），jetFlow 是上一轮三杯教师版的历史键；
 * 两者共用同一份 JET 规则与同一张记录表结构，判据也只写一份。 */
function jetConclusionReady(rows,conclusion){
  const r=(rows||[]).filter(x=>x&&(x.kind==='fluidFlow'||x.kind==='jetFlow'));
  const hs=new Set(r.map(x=>x.h)),Rs=new Set(r.map(x=>x.R));
  const dataReady=r.length>=3&&hs.size>=3&&Rs.size>=3;
  const t=String(conclusion||'').trim();
  const hasReasoning=/液面|水深|高度|深度/.test(t)&&/射程|落点|水流|喷|远近|远/.test(t);
  return {dataReady,ready:dataReady&&t.length>=8&&hasReasoning,
    hasReasoning,rows:r.length,levels:hs.size,ranges:Rs.size};
}

/* ---------------- 八上第三章：熔化 / 沸腾 / 蒸发 ---------------- */
const THERMAL_KINDS=['melting','boiling','evaporation'];
const THERMAL_RULE='人教版八上第三章：用酒精灯外焰、垫石棉网、水浴加热，温度计的玻璃泡要埋进样品／水里且不碰容器底和壁；教材从 40 ℃（水从 90 ℃）开始计时，每隔 1 min 读一次温度并同时记下看到的状态，全部熔化／沸腾后再记几次，最后自己描点画温度—时间图。〔工程约定〕本课件把 t=0 定在加热起点，海波示意从 30 ℃ 起、水从 90 ℃ 起，与教材的 40 ℃ 起计不属同一起点；课堂 1 秒代表教材 1 分钟；加热功率、比热、潜热、等效受压面积都是课堂可视化取值，不是实测数据。';
const THERMAL_VIEW={
  duration:12,          // 课堂 12 秒 ＝ 教材 12 分钟
  minuteScale:60,       // 1 min = 60 s，把 W 换成 J
  sampleStep:1,         // 教材「每隔 1 min 读一次温度」：自动描点也必须 1 min 一个，不许写死 2
  meltT0:30,
  materials:{
    haibo:{name:'海波（晶体）',crystal:true,Tm:48,c:1500,cLiquid:2400,L:30000},
    paraffin:{name:'石蜡（非晶体）',crystal:false,soft0:40,soft1:62,
      c:1500,cSoft:4500,cLiquid:1500,L:0}
  },
  water:{T0:90,c:4200,Lv:2260000,
    /* 教材只要求「气压减小沸点降低」；三个档位是课堂示意，不是精密相图。 */
    pressure:{low:{name:'低气压（山上）',Tb:90},normal:{name:'标准大气压',Tb:100},
      high:{name:'高气压（压力锅）',Tb:120},
      continuous:{name:'连续气压（拓展·理想化）',Tb:100}}},
  evap:{c:4200,L:90000,k:0.00022,m0:0.02},
  /* 对标 melt.js／boil.js 的「焓—传热」状态量：水浴有自己的热容与散热，
   * 撤灯后净热转负，焓回落 ⇒ 熔化停止甚至凝固、沸腾停下、水温下降。
   * 〔课堂示意〕热容／热导／散热系数都是可视化取值，不是实测；一直加热时
   * 散热不计入，保证与旧解析分段的读数完全一致，撤灯只加新行为不改旧行为。 */
  bath:{cw:630,lamp:100,kAir:1.2,kTube:1.0,boil:100,ROOM:20},
  lampCuts:{none:{name:'一直加热',at:null},half:{name:'熔化到一半撤灯',at:6},
    late:{name:'第 9 min 撤灯',at:9}},
  coolLoss:0.18
};
/* 连续气压→沸点：对标 boil.js 引用的 NIST Antoine 关联式（344–373 K 段）。
 * 〔拓展·理想化〕只对 60–101.3 kPa 作教学比较，页面三档仍是教材给的示意档，
 * 不把精密相图说成初中课标要求。 */
function boilingPointKPa(kPa){
  const P=tc(num(kPa,101.3),60,101.3);
  return round(1663.125/(5.08354-Math.log10(P/100))+45.622-273.15,2);
}
function thermalParams(kind,p){
  p=p||{};
  const V=THERMAL_VIEW,q={kind,duration:V.duration};
  q.lampCut=V.lampCuts[p.lampCut]?p.lampCut:'none';
  q.cutAt=V.lampCuts[q.lampCut].at;
  q.lampCutName=V.lampCuts[q.lampCut].name;
  q.pressureKPa=round(tc(num(p.pressureKPa,101.3),60,101.3),1);
  if(kind==='melting'){
    const mat=V.materials[p.material]?p.material:'haibo',M=V.materials[mat];
    Object.assign(q,{material:mat,materialName:M.name,crystal:!!M.crystal,
      mass:tc(num(p.mass,0.08),0.03,0.2),T0:V.meltT0,
      Tm:M.Tm||0,L:M.L,c:M.c,cLiquid:M.cLiquid,
      soft0:M.soft0||0,soft1:M.soft1||0,cSoft:M.cSoft||M.c,
      power:tc(num(p.power,12),6,40)});
  }else if(kind==='boiling'){
    const pr=V.water.pressure[p.pressure]?p.pressure:'normal';
    /* 三档仍是教材要求的定性对照；continuous 是对标作品里的连续气压滑杆，
     * 只在学生主动选这一档时启用 Antoine 关联式，标〔拓展·理想化〕。 */
    const cont=pr==='continuous';
    Object.assign(q,{pressure:pr,
      pressureName:cont?`连续气压 ${q.pressureKPa} kPa（拓展·理想化）`:V.water.pressure[pr].name,
      pressureMode:cont?'continuous':'step',
      Tb:cont?boilingPointKPa(q.pressureKPa):V.water.pressure[pr].Tb,
      mass:tc(num(p.mass,0.2),0.1,0.5),
      T0:V.water.T0,c:V.water.c,Lv:V.water.Lv,
      power:tc(num(p.power,40),10,80)});
  }else{
    const E=V.evap;
    Object.assign(q,{temp:tc(num(p.temp,25),10,70),
      area:tc(num(p.area,1),0.5,3),wind:tc(num(p.wind,0),0,3),
      m0:E.m0,c:E.c,L:E.L,k:E.k,power:0,T0:0});
  }
  return q;
}
/* 单一积分入口：Q=P·(t×60)，先升温、再按潜热停在平台、平台结束继续升温。
 * 非晶体没有平台，只在软化区把等效比热放大，温度一直上升。
 * 蒸发按速率累计质量，再用汽化吸热把液温拉低——三个因素都真的进数。 */
/* 焓 H 就是累计净吸热：一直加热时与旧解析式 Q=P·t·60 完全一致；
 * 撤灯后净热转负，焓回落 ⇒ 熔化停止甚至凝固、沸腾停下（教材的两个条件）。 */
function thermalHeat(q,t){
  const Q0=q.power*t*THERMAL_VIEW.minuteScale;
  if(q.cutAt===null||t<=q.cutAt)return Q0;
  const Qcut=q.power*q.cutAt*THERMAL_VIEW.minuteScale;
  /* 撤灯后水浴自己会凉；水温一旦低于熔点，试管里的样品开始向外放热，
   * 焓回落得更快 ⇒ 熔化停下、甚至往回凝固。这一步让「水浴温度」真的
   * 参与物理，而不只是一条画着好看的虚线。〔课堂示意系数，不是实测〕
   * 沸腾撤火走另一条：杯里 100 ℃ 的水按 kAir·(Tb−室温) 向空气散热，
   * 净热转负，焓掉回显热段 ⇒ 沸腾停下、温度下降、气泡方向反过来。 */
  if(q.kind==='boiling'){
    const B=THERMAL_VIEW.bath;
    const loss=B.kAir*(q.Tb-B.ROOM)*(t-q.cutAt)*THERMAL_VIEW.minuteScale;
    return Math.max(0,Qcut-loss);
  }
  const bath=q.kind==='melting'?thermalBath(q,t):null;
  const k=(bath!==null&&q.crystal&&bath<q.Tm)?2.4:1;
  const cool=THERMAL_VIEW.coolLoss*q.power*k*(t-q.cutAt)*THERMAL_VIEW.minuteScale;
  return Math.max(0,Qcut-cool);
}
/* 水浴温度独立积分，只驱动画面水温曲线与微观粒子振幅；
 * 不拿来改样品温度，也不把这条示意曲线说成实测。 */
function thermalBath(q,t){
  const B=THERMAL_VIEW.bath,dt=0.05;
  let bath=Math.max(34,q.T0+8);
  const n=Math.max(1,Math.ceil(t/dt)),h=t/n;
  for(let i=0;i<n;i++){
    const lamp=(q.cutAt===null||i*h<q.cutAt)?B.lamp:0;
    const qTube=B.kTube*(bath-q.T0);
    bath+=(lamp-B.kAir*(bath-B.ROOM)-qTube)/B.cw*h;
    if(bath>B.boil)bath=B.boil;
  }
  return round(bath,2);
}
function thermalPoint(kind,q,t){
  const Q=thermalHeat(q,t);
  const lampOn=q.cutAt===null||t<=q.cutAt;
  /* 撤灯那一刻焓最高；之后 Q 往下走，用 Q 与 Qpeak 的差判「停了／倒回去」。 */
  const Qpeak=thermalHeat(q,Math.min(t,q.cutAt===null?t:q.cutAt));
  let T=q.T0,state='',frac=0,plateau=false,boiling=false,bubbleGrow=false,remaining=null;
  let meltStopped=false,refreezing=false;
  if(kind==='melting'){
    if(q.crystal){
      const Q1=q.mass*q.c*(q.Tm-q.T0),Qlat=q.mass*q.L,Q2=Q1+Qlat;
      if(Q<Q1){T=q.T0+Q/(q.mass*q.c);state='固态'}
      else if(Q<Q2){T=q.Tm;frac=(Q-Q1)/Qlat;plateau=true;
        meltStopped=!lampOn;refreezing=Q<Qpeak-1e-9;
        state=refreezing?(frac>0?'重新凝固中':'凝回固态'):'固液共存'}
      else{T=q.Tm+(Q-Q2)/(q.mass*q.cLiquid);state='液态';frac=1;
        refreezing=!lampOn&&Q<Qpeak-1e-9}
    }else{
      const Q1=q.mass*q.c*(q.soft0-q.T0),
        Q2=Q1+q.mass*q.cSoft*(q.soft1-q.soft0);
      if(Q<Q1){T=q.T0+Q/(q.mass*q.c);state='固态'}
      else if(Q<Q2){T=q.soft0+(Q-Q1)/(q.mass*q.cSoft);
        frac=(Q-Q1)/(Q2-Q1);state='变软、变稀'}
      else{T=q.soft1+(Q-Q2)/(q.mass*q.c);state='液态';frac=1}
    }
  }else if(kind==='boiling'){
    const Q1=q.mass*q.c*(q.Tb-q.T0);
    if(Q<Q1){T=q.T0+Q/(q.mass*q.c);
      state=lampOn?'沸腾前 · 水温上升':'撤火后 · 水温下降';bubbleGrow=false}
    else{T=q.Tb;state='沸腾中 · 还在吸热';plateau=true;boiling=true;bubbleGrow=true}
    /* 到沸点后多出来的热变成水蒸气跑掉：杯里的水真的变少，液面就跟着降。
     * 汽化掉的水不会自己回来，所以按「到这一刻为止焓到过的最高点」算累计
     * 汽化量，撤火后焓回落时液面只停住、不回升。 */
    frac=round(tc((Qpeak-Q1)/(q.mass*q.Lv),0,1),4);
    remaining=round(q.mass*(1-frac),6);
  }else{
    const rate=q.k*(1+0.02*(q.temp-20))*q.area*(1+0.35*q.wind);
    const ev=Math.min(q.m0,rate*t);
    frac=ev/q.m0;
    remaining=round(q.m0-ev,6);
    T=q.temp-q.L*ev/(q.m0*q.c);
    state=frac>=1?'已蒸发完':'蒸发中';
  }
  return {t:round(t,3),T:round(T,2),state,frac:round(frac,4),
    plateau,boiling,bubbleGrow,remaining,
    Q:round(Q,1),lampOn,meltStopped,refreezing,
    /* 只给一个观察词，不把「到水面破裂／沸腾时温度不变」这类结论印进读数表。
     * 气泡到底怎么变，由画面里物理驱动的气泡大小让学生自己看。 */
    bubble:kind==='boiling'?(bubbleGrow?'上升时变大':'上升时变小'):''};
}
function thermalFrame(kind,p,u,T){
  const q=thermalParams(kind,p);
  const dur=num(T,THERMAL_VIEW.duration);
  const t=round(tc(num(u,0),0,dur),3);
  const now=thermalPoint(kind,q,t);
  /* 画面里的温度—时间曲线也由同一份积分算出，不用 CSS 假动画、不画理论直线。 */
  const curve=[],bathCurve=[];
  for(let i=0;i<=24;i++){
    const tt=dur*i/24,f=thermalPoint(kind,q,tt);
    curve.push({t:round(tt,2),T:f.T,plateau:f.plateau});
    bathCurve.push({t:round(tt,2),bath:kind==='evaporation'?null:thermalBath(q,tt)});
  }
  const bath=kind==='evaporation'?null:thermalBath(q,t);
  return Object.assign({},q,{u:t,duration:dur,Q:round(thermalHeat(q,t),1),
    curve,bathCurve,bath,
    bathBelow:kind==='melting'&&!now.lampOn&&bath<q.Tm,
    lampCutName:q.lampCutName,cutAt:q.cutAt},
    now);
}

/* ---------------- 九全第十三章 13.1：比热容对比 / 分子热运动与扩散 ----------------
 * 教材依据：人教版 2024 九全 13.1「热量 比热容」（目录 gap 里点名「比较不同物质
 * 吸热的情况」「气体扩散实验」「墨水在不同温度的两杯水中的扩散速度」）。
 * 对标 seesciencelab.com 的 specific-heat／thermal-motion 两份作品，只借「一份纯函数
 * 算出两杯／两组同一帧」的机制，不照搬 Canvas 单文件、不写网址分享、不印结论。
 * 〔课堂示意〕所有质量、功率、粒子数与速率都是教学示意量，不是实测数据。 */
const INNER_ENERGY_KINDS=['specificHeat','thermalMotion'];
const INNER_ENERGY_RULE='人教版 2024 九全 13.1：比较不同物质吸热的情况要用相同质量、'
  +'相同初温、相同吸收功率（控制变量），按 Q=cmΔT 比较温升；分子一直在做无规则运动，'
  +'温度越高运动越剧烈，扩散是粒子无规则运动的结果，均匀后运动也不停止。'
  +'〔工程约定〕课堂 1 秒代表实验 10 秒；干沙比热容 840 J/(kg·℃) 是教学选值，'
  +'粒子数、随机飞行速率与代表速率比 √T 属课堂示意／高中拓展，不当实测值，不编教材没给的阈值。';
const INNER_VIEW={
  heat:{duration:12,secondScale:10,T0:20,c:[4200,840],cName:['水','干沙'],
    power:50,powerMin:20,powerMax:80,massMin:0.1,massMax:0.6,
    rise:10,Tmax:80,hardStop:24,
    scenes:{heat:'相同热量',rise:'相同温升',mass:'改变质量'},
    note:'功率指物质实际吸收功率，不是火焰总功率；不计容器吸热与散热，无物态变化'},
  motion:{duration:12,boxW:300,boxH:180,N:80,dt:0.1,turnEvery:0.35,
    seed:20261208,baseSpeed:18,tempMin:0,tempMax:100,tempStep:10,
    scenes:{partition:'隔板内运动',diffusion:'移除隔板',mixed:'均匀后呢'},
    note:'二维随机飞行示意；固定种子保证 A/B 同初态可比；√T 代表速率比属拓展·理想化'}
};
function specificHeatParams(p){
  p=p||{};const V=INNER_VIEW.heat;
  const scene=V.scenes[p.scene]?p.scene:'heat';
  const power=tc(num(p.power,V.power),V.powerMin,V.powerMax);
  const waterMass=tc(num(p.waterMass,scene==='mass'?0.4:0.2),V.massMin,V.massMax);
  const sandMass=tc(num(p.sandMass,0.2),V.massMin,V.massMax);
  return {scene,sceneName:V.scenes[scene],power,waterMass,sandMass,
    masses:[waterMass,sandMass],c:V.c.slice(),T0:V.T0,duration:V.duration,
    secondScale:V.secondScale,rise:V.rise,note:V.note};
}
function specificHeatStopTimes(q){
  const rise=q.scene==='rise'?q.rise:INNER_VIEW.heat.Tmax-q.T0;
  /* stopTimes／duration 一律用课堂秒，只有 Q 才乘 secondScale 换成实验焦耳。 */
  return q.masses.map((m,i)=>m*q.c[i]*rise/(q.power*q.secondScale));
}
function specificHeatDuration(q){
  const st=specificHeatStopTimes(q);
  return q.scene==='rise'?Math.max(st[0],st[1]):Math.min(INNER_VIEW.heat.hardStop,st[0],st[1]);
}
/* 同一时刻给两杯各一份读数：只按 Q=P·t、ΔT=Q/(mc) 算，不写结论。 */
function specificHeatPoint(q,t){
  const stops=specificHeatStopTimes(q),dur=specificHeatDuration(q);
  const time=tc(num(t,0),0,dur);
  return q.masses.map((m,i)=>{
    const on=time<stops[i]-1e-7&&time<dur-1e-7;
    const seconds=Math.min(time,stops[i])*q.secondScale,Q=q.power*seconds,rise=Q/(m*q.c[i]);
    return {m,c:q.c[i],name:INNER_VIEW.heat.cName[i],Q:round(Q,1),
      rise:round(rise,2),T:round(q.T0+rise,2),seconds:round(seconds,2),
      on,thermalCapacity:round(m*q.c[i],1)};
  });
}
function specificHeatFrame(p,u,T){
  const q=specificHeatParams(p),dur=num(T,q.duration);
  const t=round(tc(num(u,0),0,dur),3);
  const cups=specificHeatPoint(q,t);
  const curve=[];
  for(let i=0;i<=24;i++){
    const tt=dur*i/24,c=specificHeatPoint(q,tt);
    curve.push({t:round(tt,2),waterT:c[0].T,sandT:c[1].T,Q:c[0].Q});
  }
  return Object.assign({},q,{u:t,duration:dur,curve,cups,
    Q:round(cups[0].Q,1),time:round(t,3),
    waterT:cups[0].T,sandT:cups[1].T,
    waterRise:cups[0].rise,sandRise:cups[1].rise});
}
function specificHeatConclusionReady(rows,conclusion){
  const r=(rows||[]).filter(x=>x&&x.kind==='specificHeat');
  const scenes=new Set(r.map(x=>x.scene)),powers=new Set(r.map(x=>x.power));
  const dataReady=r.length>=3&&scenes.size>=2;
  const t=String(conclusion||'').trim();
  const hasReasoning=/质量|功率|热量|温升|比热容/.test(t)&&/水|沙|升|热|快|慢|多|少/.test(t);
  return {dataReady,ready:dataReady&&t.length>=8&&hasReasoning,
    hasReasoning,rows:r.length,scenes:scenes.size,powers:powers.size};
}
/* 二维随机飞行：固定种子从 0 重放到 u，保证「跳点／回看／自由搭建／判据」同一帧一份。 */
function motionRng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function motionSpeed(T){return Math.sqrt((num(T,0)+273.15)/273.15)}
function motionReflect(x,lo,hi){while(x<lo||x>hi){if(x<lo)x=2*lo-x;if(x>hi)x=2*hi-x}return x}
function thermalMotionParams(p){
  p=p||{};const V=INNER_VIEW.motion;
  const scene=V.scenes[p.scene]?p.scene:'diffusion';
  const boolOpt=(v,d)=>v===undefined||v===null?d:(v===true||v==='true'||v===1||v==='1');
  const temps=[tc(num(p.tempA,0),V.tempMin,V.tempMax),tc(num(p.tempB,100),V.tempMin,V.tempMax)];
  return {scene,sceneName:V.scenes[scene],temps,
    open:scene!=='partition',mixed:scene==='mixed',
    trace:boolOpt(p.trace,true),
    /* 白圈追哪一颗由「点选了哪一颗」决定，参数钳到粒子数内，不越界不吐 NaN。 */
    traceIdx:Math.round(tc(num(p.traceIdx,0),0,V.N-1)),duration:V.duration,
    speedRatio:round(motionSpeed(temps[1])/motionSpeed(temps[0]||0),3),note:V.note};
}
function thermalMotionFrame(p,u,T){
  const q=thermalMotionParams(p),V=INNER_VIEW.motion;
  const dur=num(T,V.duration),t=round(tc(num(u,0),0,dur),3);
  const boxes=[0,1].map(g=>{
    const rnd=motionRng(V.seed+g*977),ps=[];
    for(let i=0;i<V.N;i++){
      const kind=i<V.N/2?0:1,left=4+rnd()*(V.boxW/2-8);
      const x=q.mixed?4+rnd()*(V.boxW-8):left+kind*V.boxW/2;
      ps.push({x,y:4+rnd()*(V.boxH-8),kind,angle:rnd()*Math.PI*2,
        age:rnd()*V.turnEvery,factor:0.5+rnd()});
    }
    return {ps,rnd,speed:motionSpeed(q.temps[g]),right:0,cross:0};
  });
  const fraction=b=>b.ps.filter(p=>p.kind===0&&p.x>=V.boxW/2).length/(V.N/2);
  const count=b=>Math.round(fraction(b)*V.N/2);
  const curve=[],steps=Math.round(dur/V.dt),every=Math.max(1,Math.round(steps/24));
  const uStep=Math.round(t/V.dt);let snapshot=null;
  for(let k=0;k<=steps;k++){
    if(k%every===0)curve.push({t:round(k*V.dt,2),
      fracA:round(fraction(boxes[0]),3),fracB:round(fraction(boxes[1]),3)});
    if(k===uStep)snapshot=boxes.map(b=>b.ps.map(z=>({x:round(z.x,1),y:round(z.y,1),kind:z.kind})));
    if(k===steps)break;
    boxes.forEach(b=>{
      b.ps.forEach(z=>{
        z.age+=V.dt;
        if(z.age>=V.turnEvery){z.age-=V.turnEvery;z.angle=b.rnd()*Math.PI*2}
        const v=V.baseSpeed*b.speed*z.factor,ox=z.x;
        let x=z.x+Math.cos(z.angle)*v*V.dt,y=z.y+Math.sin(z.angle)*v*V.dt;
        const lo=q.open||z.kind===0?3:V.boxW/2+3,hi=q.open||z.kind===1?V.boxW-3:V.boxW/2-3;
        if(x<lo||x>hi)z.angle=Math.PI-z.angle;
        if(y<3||y>V.boxH-3)z.angle=-z.angle;
        z.x=motionReflect(x,lo,hi);z.y=motionReflect(y,3,V.boxH-3);
        if(q.open&&ox<V.boxW/2&&z.x>=V.boxW/2)b.cross++;
        if(q.open&&ox>=V.boxW/2&&z.x<V.boxW/2)b.cross++;
      });
    });
  }
  return Object.assign({},q,{u:t,duration:dur,curve,particles:snapshot||[],
    fracA:round(fraction(boxes[0]),3),fracB:round(fraction(boxes[1]),3),
    countA:count(boxes[0]),countB:count(boxes[1]),
    crossA:boxes[0].cross,crossB:boxes[1].cross,
    goldTotal:V.N/2,boxW:V.boxW,boxH:V.boxH,N:V.N});
}
function thermalMotionConclusionReady(rows,conclusion){
  const r=(rows||[]).filter(x=>x&&x.kind==='thermalMotion');
  const temps=new Set(r.map(x=>x.tempB)),scenes=new Set(r.map(x=>x.scene));
  const dataReady=r.length>=3&&temps.size>=2;
  const t=String(conclusion||'').trim();
  const hasReasoning=/温度|热|运动|扩散|均匀/.test(t)&&/越|更|快|慢|不停|还在|无规则/.test(t);
  return {dataReady,ready:dataReady&&t.length>=8&&hasReasoning,
    hasReasoning,rows:r.length,temps:temps.size,scenes:scenes.size};
}

/* ---------------- 八上 3.3 教材「想想做做」三演示 ----------------
 * 教材原文（人教版 2024 八上 3.3 想想做做／配套课件，多来源一致）：
 * ① 纸锅烧水：「取一张光滑的厚纸，做成小纸锅，纸锅里装些水，放在火上加热。
 *    注意不要让火苗烧到水面以上的纸，注意观察纸锅是否燃烧」；
 * ② 蒸发吸热：「把酒精擦在手背上…把酒精反复涂在温度计的玻璃泡上，用扇子扇，
 *    温度计读数有什么变化？如果温度计上不涂酒精，用扇子扇，读数会变化吗？」；
 * ③ 液化：教案演示「在两个同样的玻璃杯内，倒入同样多的温度相同的水，
 *    在两个杯口分别盖上冷玻璃片和热玻璃片，观察有什么现象产生」，
 *    并要求看清小水珠出现在玻璃片下表面、「白气」不是水蒸气。
 * 〔教案／学案·中〕纸的着火点约 183 ℃、水沸腾约 100 ℃；液化放热。
 * 〔工程约定〕下面的档位、系数、水珠颗数、纸温曲线都是课堂示意量，
 * 不是实测值；教材没给的阈值一律不编成测量值。 */
const PHASE_DEMO_KINDS=['cupDrops','paperPot','alcoholCool'];
const PHASE_DEMO_RULE='人教版八上 3.3：三条都是教材点名的「想想做做／演示」，装置、器材、现象各自不同；'
  +'玻璃片下表面的小水珠才是水蒸气遇冷液化成的，「白气」不是水蒸气（水蒸气看不见）；'
  +'纸锅实验教材明确要求「不要让火苗烧到水面以上的纸」；酒精实验要留一组「不涂酒精也扇」的对照。'
  +'〔工程约定〕冷热档位、蒸发与传热系数、水珠颗数、纸温曲线都是课堂示意量，不是实测数据；'
  +'教材／教案给的数（100 ℃ 沸点、183 ℃ 着火点）只作对照条件，不冒充本课件测量值。';
const PHASE_VIEW={
  duration:12,              // 课堂 12 秒代表一次演示观察窗，不冒充教材计时
  cup:{water:{cold:{name:'冷水',T:20},warm:{name:'温水',T:60},hot:{name:'热水',T:90}},
    plate:{cold:{name:'冷玻璃片（放冰块）',T:5},normal:{name:'常温玻璃片',T:25},
      hot:{name:'加热过的玻璃片',T:70}},
    /* 液化示意：只有水温高于片温才在片下结水珠，颗数随温差增长并封顶；
     * 系数按「冷／常温／加热过」三档能明显区分来取，不是实测颗数。 */
    dropsPerK:0.14,dropsMax:12,vaporNote:'看不见的水蒸气'},
  paper:{ignite:183,boil:100,T0:20,c:4200,Lv:2260000,
    /* 纸温示意：贴着水的纸由水带走热；水面以上那圈只有被火苗烧到才升到着火点。 */
    dryRise:26,wetRise:0.6,emptyRise:34},
  alcohol:{ambient:25,m0:0.02,L:90000,c:4200,k:0.0022,
    /* 涂法（滴上／擦开）＝表面积，扇／不扇＝表面空气流速，复用 THERMAL_VIEW.evap 的定性关系。 */
    spread:{drop:{name:'滴在玻璃泡上',area:0.7},wipe:{name:'擦开在玻璃泡上',area:1.6}},
    fan:{off:{name:'不扇',wind:0},on:{name:'用扇子扇',wind:2}},
    /* 玻璃泡等效热容与最大降温是课堂示意量：让「先下降后上升」在观察窗里看得见，
     * 不冒充温度计实测值；不涂酒精时读数恒定。 */
    dipMax:6.5,recover:0.55}
};
function phaseDemoParams(kind,p){
  /* 布尔选项在 <select> 里回传字符串，归一化只在内核这一处做。 */
  const boolOpt=(v,d)=>v===undefined||v===null?d:(v===true||v==='true'||v===1||v==='1');
  p=p||{};const V=PHASE_VIEW,q={kind,duration:V.duration};
  if(kind==='cupDrops'){
    const w=V.cup.water[p.water]?p.water:'hot',pt=V.cup.plate[p.plate]?p.plate:'cold';
    Object.assign(q,{water:w,waterName:V.cup.water[w].name,waterT:V.cup.water[w].T,
      plate:pt,plateName:V.cup.plate[pt].name,plateT:V.cup.plate[pt].T,
      dT:Math.max(0,V.cup.water[w].T-V.cup.plate[pt].T)});
  }else if(kind==='paperPot'){
    Object.assign(q,{water:boolOpt(p.water,true),
      power:tc(num(p.power,60),10,80),mass:tc(num(p.mass,0.1),0.1,0.5),
      flameHigh:boolOpt(p.flameHigh,false),boil:V.paper.boil,ignite:V.paper.ignite});
  }else{
    const sp=V.alcohol.spread[p.spread]?p.spread:'wipe',fn=V.alcohol.fan[p.fan]?p.fan:'on';
    Object.assign(q,{alcohol:boolOpt(p.alcohol,true),spread:sp,
      spreadName:V.alcohol.spread[sp].name,area:V.alcohol.spread[sp].area,
      fan:fn,fanName:V.alcohol.fan[fn].name,wind:V.alcohol.fan[fn].wind,
      ambient:V.alcohol.ambient});
  }
  return q;
}
/* 三条各一份逐帧解；同一帧给画面、读数卡、记录表、元件画法与判据读。
 * 只算「这一刻」，不把教材结论写进任何返回值。 */
function phaseDemoPoint(kind,q,t){
  const V=PHASE_VIEW;let out={t:round(t,3)};
  if(kind==='cupDrops'){
    const drive=q.dT*(1-Math.exp(-t/3));
    const drops=Math.min(V.cup.dropsMax,Math.round(V.cup.dropsPerK*drive));
    Object.assign(out,{waterT:q.waterT,plateT:q.plateT,dT:round(q.dT,1),
      drops,dropR:round(2+Math.min(6,drive/12),2),vapor:q.waterT>40?1:0,
      side:'下表面',state:drops>0?'玻璃片下表面出现小水珠':'玻璃片下表面没有明显变化'});
  }else if(kind==='paperPot'){
    const Q=q.power*t*THERMAL_VIEW.minuteScale;
    const Q1=q.mass*V.paper.c*(V.paper.boil-V.paper.T0);
    const Tw=q.water?Math.min(V.paper.boil,V.paper.T0+Q/(q.mass*V.paper.c)):V.paper.T0;
    const boiling=q.water&&Q>=Q1;
    /* 贴着水的那圈纸温跟水走；水面以上那圈只有在「火苗烧到」时才快速升温。 */
    const Ttop=q.flameHigh?V.paper.T0+V.paper.dryRise*t
      :(q.water?V.paper.T0+V.paper.wetRise*t:V.paper.T0+V.paper.emptyRise*t);
    const paperT=Math.max(q.water?Tw:V.paper.T0+V.paper.emptyRise*t,Ttop);
    Object.assign(out,{Tw:round(Tw,1),paperT:round(Math.min(240,paperT),1),
      boiling,flameHigh:q.flameHigh,water:q.water,
      burning:paperT>=V.paper.ignite,
      state:paperT>=V.paper.ignite?'纸锅着火':(boiling?'水沸腾，纸锅没着火':'加热中，纸锅没着火')});
  }else{
    const A=V.alcohol,k=A.k*(1+0.35*q.wind)*q.area;
    const ev=q.alcohol?Math.min(A.m0,k*t):0;
    const remain=round(A.m0-ev,6);
    /* 玻璃泡温度：蒸发期被汽化吸热压低，酒精干了以后按 recover 回到室温，
     * 于是读数「先下降后上升」；蒸发越快（面积／风速）干得越早、回升越早。 */
    const dryT=k>0?A.m0/k:0;
    const dip=q.alcohol?A.dipMax*(1-Math.exp(-t/(0.25*(dryT||1)))):0;
    const T=t<=dryT||!q.alcohol
      ?A.ambient-dip
      :A.ambient-dip*Math.exp(-(t-dryT)*A.recover);
    Object.assign(out,{T:round(T,2),remain,alcohol:q.alcohol,
      area:q.area,wind:q.wind,minT:round(A.ambient-A.dipMax,2),
      state:!q.alcohol?'温度计读数没变':(ev<A.m0?'酒精还在蒸发，读数下降':'酒精干了，读数回升')});
  }
  return out;
}
function phaseDemoFrame(kind,p,u,T){
  const q=phaseDemoParams(kind,p);
  const dur=num(T,PHASE_VIEW.duration);
  const t=round(tc(num(u,0),0,dur),3);
  const now=phaseDemoPoint(kind,q,t);
  const curve=[];
  for(let i=0;i<=24;i++){
    const f=phaseDemoPoint(kind,q,dur*i/24);
    curve.push({t:round(dur*i/24,2),
      y:kind==='cupDrops'?f.drops:kind==='paperPot'?f.paperT:f.T});
  }
  /* 酒精页要记「这一档温度计降到的最低读数」：从同一条曲线取，宿主不另算。 */
  const lowT=kind==='alcoholCool'?round(Math.min.apply(null,curve.map(x=>x.y)),2):null;
  return Object.assign({},q,{u:t,duration:dur,curve,lowT},now);
}
/* 三课的「数据齐了」闸门按教材对照条件分别定：不许只记一组就写结论。 */
function phaseDemoConclusionReady(kind,rows,conclusion){
  const r=(rows||[]).filter(x=>x&&x.kind===kind);
  const t=String(conclusion||'').trim();
  let dataReady=false,hasReasoning=false;
  if(kind==='cupDrops'){
    const plates=new Set(r.map(x=>x.plate));
    dataReady=plates.size>=2&&r.length>=2;
    hasReasoning=/水蒸气|水珠|液化|白气/.test(t)&&/冷|温度|遇冷|玻璃片/.test(t);
  }else if(kind==='paperPot'){
    const hi=new Set(r.map(x=>x.flameHigh?1:0)),wa=new Set(r.map(x=>x.water?1:0));
    dataReady=(hi.size>=2||wa.size>=2)&&r.length>=2;
    hasReasoning=/纸|水|沸腾|着火点|温度/.test(t)&&/火苗|水面|吸热|温度|燃烧/.test(t);
  }else{
    const al=new Set(r.map(x=>x.alcohol?1:0)),fn=new Set(r.map(x=>x.wind));
    dataReady=(al.size>=2||fn.size>=2)&&r.length>=2;
    hasReasoning=/酒精|蒸发|吸热/.test(t)&&/温度|读数|下降|回升|凉/.test(t);
  }
  return {dataReady,ready:dataReady&&t.length>=8&&hasReasoning,
    hasReasoning,rows:r.length};
}

/* 三个实验的结论判定分开写，但都遵循「先有对照数据，再由学生自己写规律」。
 * 数据够了不代表过关：ready 还要结论覆盖本实验的关键量。 */
function thermalConclusionReady(kind,rows,conclusion){
  const r=(rows||[]).filter(x=>x&&x.kind===kind);
  const t=String(conclusion||'').trim();
  let dataReady=false,hasReasoning=false;
  if(kind==='melting'){
    const mats=new Set(r.map(x=>x.material)),times=new Set(r.map(x=>x.t));
    dataReady=mats.size>=2&&times.size>=4&&r.length>=6;
    hasReasoning=/熔化|温度/.test(t)&&/海波|石蜡|晶体|非晶体/.test(t);
  }else if(kind==='boiling'){
    /* 连续气压档里 pressure 都是 'continuous'，得按 kPa 区分不同组，
     * 否则换了气压的记录表会被当成同一组，结论闸门永远开不了。 */
    const prs=new Set(r.map(x=>x.pressure==='continuous'
      ?'continuous:'+x.pressureKPa:x.pressure)),times=new Set(r.map(x=>x.t));
    dataReady=prs.size>=2&&times.size>=4&&r.length>=6;
    hasReasoning=/沸腾|沸点/.test(t)&&/温度|气压/.test(t);
  }else{
    const ts=new Set(r.map(x=>x.temp)),as=new Set(r.map(x=>x.area)),ws=new Set(r.map(x=>x.wind));
    dataReady=ts.size>=2&&as.size>=2&&ws.size>=2&&r.length>=4;
    hasReasoning=/蒸发/.test(t)&&/温度|表面积|风/.test(t);
  }
  return {dataReady,ready:dataReady&&t.length>=8&&hasReasoning,hasReasoning,
    rows:r.length};
}

/* ==================================================================
 * 人教版八上 3.4《升华和凝华》：碘锤（教材图 3.4-1）
 * ------------------------------------------------------------------
 * 〔教材·强〕「想想做做」原文：在试管中放少量碘，塞紧盖子后放入热水中。
 *   当固态的碘变为紫色的碘蒸气并充满试管后，将试管从热水中拿出，
 *   再放入凉水中，碘蒸气又会变为固态的碘。
 * 〔教材·强〕图 3.4-1 碘锤＝装有少量固态碘颗粒的密封玻璃容器；
 *   教材练习与应用第 1 题点名要问「为什么用浇热水／浸在热水中的方式
 *   而不用酒精灯直接加热装有碘颗粒的玻璃容器」。
 * 〔教材练习参考答案／精读教材·中〕常压下碘熔点 113.7 ℃、
 *   酒精灯火焰约 500 ℃、标准大气压水沸点 100 ℃：热水低于熔点，
 *   碘不会先熔化，看到紫色蒸气才能说明「固态直接变气态」。
 * 〔教材·强〕升华吸热、凝华放热；中间不经过液态。
 * 〔工程约定〕12 s 观察窗、蒸气与晶体的相对量、快慢系数都是课堂示意量，
 *   不是实测值；三个由教材／练习给出的温度只作对照条件，不冒充本课测量值。
 * 不写「碘锤是碘升华管变体」这类教案变体：装置、顺序、器材都以教材为准。
 * ================================================================== */
const SUBLIMATION_KINDS=['sublimation'];
const SUBLIMATION_RULE='人教版八上 3.4 想想做做／图 3.4-1：密封碘锤里先放少量紫黑色固态碘颗粒，'
  +'塞紧盖子后放进热水，看紫色碘蒸气充满玻璃容器、容器底部有没有液态碘；'
  +'再从热水中拿出放进凉水，看紫色蒸气消失、内壁上出现固态碘。'
  +'教材练习与应用第 1 题要求用碘熔点（113.7 ℃）、酒精灯火焰（约 500 ℃）、水沸点（100 ℃）'
  +'说明为什么不用酒精灯直接加热。升华吸热、凝华放热，中间不经过液态。'
  +'〔工程约定〕蒸气／晶体相对量与观察窗时长是课堂示意量，不是实测数据。';
const SUBLIMATION_VIEW={
  duration:12,              // 课堂 12 秒代表一次演示观察窗，不冒充教材计时
  meltPoint:113.7,          //〔教材练习参考答案·中〕
  lampT:500,                //〔教材练习参考答案·中〕约 500 ℃
  waterBoil:100,            //〔教材·强〕标准大气压水沸点
  hotT:[60,80,98],          // 三档都低于 100 ℃，更低于碘熔点（课堂示意选值）
  coolT:[5,20],
  bath:{
    hot:{name:'热水（教材第一步）',heat:'吸热'},
    cool:{name:'凉水（教材第二步）',heat:'放热'},
    lamp:{name:'酒精灯直接加热（教材练习 1 要排除的做法）',heat:'吸热'}
  },
  /* 只在热水里长蒸气、只在凉水里长晶体；快慢系数取到 12 s 窗口里看得见变化，
   * 不是碘的真实升华／凝华速率。 */
  vaporTau:3.0,crystalTau:3.4,grainFloor:0.18,
  carry:1                   // 教材顺序：先在热水里充满紫色蒸气，再拿出放进凉水
};
function sublimationParams(p){
  p=p||{};const V=SUBLIMATION_VIEW;
  const stage=V.bath[p.stage]?p.stage:'hot';
  const hotT=V.hotT.indexOf(num(p.hotT,90))>=0?num(p.hotT,90):90;
  const coolT=V.coolT.indexOf(num(p.coolT,20))>=0?num(p.coolT,20):20;
  const bathT=stage==='hot'?hotT:stage==='cool'?coolT:V.lampT;
  const belowMelt=bathT<V.meltPoint;
  return Object.assign({kind:'sublimation',stage,stageName:V.bath[stage].name,
    hotT,coolT,bathT,belowMelt,heat:V.bath[stage].heat,
    meltPoint:V.meltPoint,lampT:V.lampT,waterBoil:V.waterBoil,
    carry:V.carry,duration:V.duration},
    {hotBelowBoil:hotT<V.waterBoil});
}
/* 一份逐帧解：画面、读数区、记录表、装置画法、专项判据都读它。
 * 只算「这一刻」的现象量，不把教材结论写进任何返回值。 */
function sublimationPoint(q,t){
  const V=SUBLIMATION_VIEW;let out={t:round(t,3)};
  if(q.stage==='cool'){
    /* 教材第二步：把充满紫色蒸气的碘锤从热水拿出，放进凉水。
     * 蒸气消退、内壁长晶体，两件事由同一个数反过来算，不会互相矛盾。 */
    const vapor=round(q.carry*Math.exp(-t/V.crystalTau),4);
    const crystal=round(1-vapor,4);
    Object.assign(out,{vapor,crystal,grain:V.grainFloor,liquid:0,noLiquid:true,
      heat:'放热',evidence:true,heatWord:'碘蒸气直接变成固态碘，凝华放热',
      state:'从热水拿出放进凉水：紫色碘蒸气渐渐消失，内壁上出现固态的碘，中间没有出现液态碘'});
  }else{
    /* 教材第一步／练习 1 的错误对照：只有温度低于碘熔点才允许升华。
     * 酒精灯那档超过熔点，碘先熔化成液态再汽化，不能拿来证明「直接」。 */
    const tau=V.vaporTau*(q.stage==='hot'?90/q.bathT:0.45);
    const vapor=round(1-Math.exp(-t/tau),4);
    const liquid=q.belowMelt?0:(t>=0.6?1:0);
    const noLiquid=liquid===0;
    Object.assign(out,{vapor,crystal:0,grain:round(Math.max(V.grainFloor,1-vapor),4),
      liquid,noLiquid,heat:'吸热',evidence:q.belowMelt&&noLiquid,
      heatWord:q.belowMelt?'固态碘直接变成紫色碘蒸气，升华吸热'
        :'温度超过碘熔点，碘先熔化再汽化',
      state:q.belowMelt
        ?'密封碘锤浸在热水里：紫色碘蒸气逐渐充满玻璃容器，容器底部没有出现液态碘'
        :'酒精灯直接加热：火焰温度超过碘熔点，碘先熔化成液态再汽化，不能证明升华'});
  }
  return out;
}
function sublimationFrame(p,u,T){
  const q=sublimationParams(p);
  const dur=num(T,SUBLIMATION_VIEW.duration);
  const t=round(tc(num(u,0),0,dur),3);
  const now=sublimationPoint(q,t);
  const curve=[];
  for(let i=0;i<=24;i++){
    const f=sublimationPoint(q,dur*i/24);
    curve.push({t:round(dur*i/24,2),y:f.vapor});
  }
  return Object.assign({},q,{u:t,duration:dur,curve},now);
}
/* 数据闸门按教材的验收实验定：热水、凉水、酒精灯错误对照三组都要看过，
 * 结论还要说清「不经过液态／熔点／热水与酒精灯的差别」，不许只抄一组现象。 */
function sublimationConclusionReady(rows,conclusion){
  const r=(rows||[]).filter(x=>x&&x.kind==='sublimation');
  const t=String(conclusion||'').trim();
  const stages=new Set(r.map(x=>x.stage)),hots=new Set(r.map(x=>x.hotT));
  const dataReady=stages.size>=3&&r.length>=3&&stages.has('hot')&&stages.has('cool');
  const hasReasoning=/升华|凝华|直接/.test(t)
    &&/液态|熔点|酒精灯|113|热水/.test(t)
    &&/吸热|放热|凉水|温度/.test(t);
  return {dataReady,ready:dataReady&&t.length>=8&&hasReasoning,
    hasReasoning,rows:r.length,stages:stages.size,hotLevels:hots.size};
}

/* ==================== 人教版 2024 八上 1.1《长度和时间的测量》 ====================
 * 教材依据：本节两个「实验」栏目——「用刻度尺测量长度」「用秒表测量时间」；
 * 配套〔人教社《探究实践 报告册》活动 1·中〕给「测量正常行走时迈 20 步所用的时间，
 * 然后除以 20 就是每迈一步所用的时间」（累积法）。
 * 规则在内核算一帧，画面、读数区、记录表、图表、判据全读它，宿主不另写公式。
 */
const MEASURE_TEXTBOOK=[
  '人教版 2024 八上 1.1《长度和时间的测量》实验 用刻度尺测量长度',
  '正确使用刻度尺：零刻度线对准被测物体的一端，有刻度线的一边要紧靠被测物体且与被测边保持平行，不能歪斜',
  '读数时，视线要正对刻度线',
  '记录时，不但要记录数值，还必须注明测量单位，没有单位的记录是没有意义的',
  '测量作业本和课本的长度、宽度及厚度，将测量结果填入下表',
  '仔细观察你的刻度尺：零刻度线在哪里、它能测量的范围是多少、分度值是多少',
  '人教版 2024 八上 1.1《长度和时间的测量》实验 用秒表测量时间',
  '练习使用秒表。按动秒表上的按钮，观察指针（或数字）的变化，了解秒表的使用方法',
  '使用秒表测量：你脉搏跳动10次所用的时间是多少；正常行走时，你每迈一步所用的时间是多少',
  '停表（机械秒表）的使用：先读小表盘(min)，再读大表盘(s)；分针没超过半分钟，秒针读 0～30 s，超过了半分钟，秒针读 30～60 s，不需要估读',
  '大圈1整圈是30s，1大格是1s，每一小格是0.1s；小圈1整圈是15min，每一小格是0.5min',
  '一按、二停、三读、四归零',
  '误差不是错误。误差不能消除，但应尽量减小；多次测量求平均值、选用精密的测量工具、改进测量方法都可以减小误差'
].join('；');
const MEASURE_RULE='人教版 2024 八上 1.1：刻度尺「选、放、看、读、记」五步，'
  +'读数要估读到分度值的下一位，结果由准确值、估读值和单位组成；'
  +'零刻度线磨损时从某一整刻度线量起，用末端读数减去起始端读数；'
  +'尺歪斜、没紧贴、视线没正对、漏写单位都属于「错误」，错误可以避免；'
  +'误差是测量值与真实值之间的差别，只能减小不能消除，多次测量求平均值是减小误差的办法之一。'
  +'机械停表先读小表盘分钟、再读大表盘秒数；分针过了半分钟，秒针要读 30～60 s；'
  +'停表分度值 0.1 s，不需要估读。〔教案／导学案·中〕一按、二停、三读、四归零；'
  +'〔人教社《探究实践 报告册》活动 1·中〕测正常行走 20 步的时间再除以 20。';
/* 画面像素、示意真值、视差与读数抖动都是本项目工程判断〔弱〕，只为把教材定性结论画出来，
 * 不是教材数据、不是实测；教材只给分度值、读数规则与测量对象，不给这些数。 */
const RULER_VIEW=Object.freeze({
  objects:{
    pencil:{name:'铅笔（教材：测量铅笔或其他物体的长度）',L:8.80},
    bookL:{name:'课本长度',L:25.94}, bookW:{name:'课本宽度',L:18.40},
    bookT:{name:'课本厚度',L:0.82},
    notebookL:{name:'作业本长度',L:21.30}, notebookW:{name:'作业本宽度',L:15.20}
  },
  divisions:{mm:{name:'1 mm（0.1 cm）',cm:0.1,dec:1},cm:{name:'1 cm（较粗）',cm:1,dec:0}},
  maxCm:30, pxPerCm:22, wornStart:2.0, parallaxCm:0.12, tiltBiasCm:0.15, gapBiasCm:0.09,
  trialJitter:[0,0.02,-0.02,0.03,-0.01],
  steps:{choose:'选：看清零刻度线、量程、分度值',place:'放：零刻线对准一端，有刻度的一边紧靠并平行，不能歪斜',
    look:'看：读数时视线正对刻度线',read:'读：准确值 + 估读到分度值下一位',
    record:'记：数值和单位都要写，没单位的记录没有意义'},
  /* 五步步骤条的短标签：完整文案在 steps／stepName（状态栏、记录表、判据读它），
   * 这里只给画法层一行能放下的提示，不许用 slice() 把句子截断。 */
  stepsBrief:{choose:'看清零刻线、量程、分度值',place:'零刻线对准一端、紧贴不歪',
    look:'视线正对刻度线',read:'准确值＋估读到下一位',record:'数值和单位都要写'},
  demo:'课堂示意：被测物的长度、视差、倾斜偏差与重复测量抖动都是画面示意量，'
    +'不是教材数据、不是实测；读数位数与差值法按教材分度值规则算。'
});
const STOPWATCH_VIEW=Object.freeze({
  bigCircle:30, bigDivision:0.1, smallCircle:15, smallDivision:0.5,
  tasks:{pulse10:{name:'脉搏跳动 10 次',divisor:10,perName:'每跳动一次 / s'},
    walk20:{name:'正常行走 20 步（报告册活动 1）',divisor:20,perName:'每迈一步 / s'},
    free:{name:'练习按按钮，自由计时',divisor:0,perName:''}},
  actions:{start:'一按：启动',stop:'二停：按停',read:'三读：先小盘后大盘',reset:'四归零'},
  demo:'课堂示意：按停时刻由滑条给，用来练教材的小盘／大盘读数与半分钟判断；'
    +'不是真实计时、不是实测；停表分度值 0.1 s、不需要估读是教材给的。'
});
function rulerMeasureParams(p){
  p=p||{};const V=RULER_VIEW;
  const object=V.objects[p.object]?p.object:'pencil';
  const division=V.divisions[p.division]?p.division:'mm';
  const zero=p.zero==='worn'?'worn':'good';
  const place=['ok','tilt','gap'].indexOf(p.place)>=0?p.place:'ok';
  const view=p.view==='slant'?'slant':'straight';
  const unit=p.unit==='without'?'without':'with';
  const step=V.steps[p.step]?p.step:'choose';
  const repeat=Math.max(1,Math.min(5,Math.round(num(p.repeat,1))));
  return {kind:'rulerMeasure',object,objectName:V.objects[object].name,
    objectShort:V.objects[object].name.replace(/（[^）]*）/g,''),L:V.objects[object].L,
    division,divisionName:V.divisions[division].name,divCm:V.divisions[division].cm,
    dec:V.divisions[division].dec,zero,place,view,unit,step,stepName:V.steps[step],
    repeat,duration:0};
}
/* 一份读数帧：估读位数、差值法、错误与误差分开、重复测量平均值都在这里算。 */
function rulerMeasureFrame(p){
  const q=rulerMeasureParams(p),V=RULER_VIEW;
  const start=q.zero==='worn'?V.wornStart:0,endTrue=start+q.L;
  const unitCm=q.divCm/10,estDec=q.dec+1;
  /* 教材：估读到分度值的下一位。末端正好对齐整刻度时估读值为 0，末尾的 0 不能省。 */
  const endMark=round(Math.round(endTrue/unitCm)*unitCm,4);
  const base=round(endMark-start,4);
  const accurate=round(Math.floor((base+1e-9)/q.divCm)*q.divCm,4);
  const estimate=round(base-accurate,4);
  /* 错误（可避免）与误差（只能减小）分开：歪斜／没紧贴／斜视／漏单位都是错误，
   * 读数偏差写成课堂示意量，不冒充视差公式或实测。 */
  let bias=0,errorKind='没有错误：按教材五步做的这一组';
  if(q.place==='tilt'){bias=round(V.tiltBiasCm,4);errorKind='错误：刻度尺歪斜，没有与被测边保持平行';}
  else if(q.place==='gap'){bias=round(V.gapBiasCm,4);errorKind='错误：有刻度线的一边没有紧靠被测物体';}
  else if(q.view==='slant'){bias=round(V.parallaxCm,4);errorKind='错误：视线没有正对刻度线';}
  else if(q.unit==='without'){errorKind='错误：记录没有注明测量单位';}
  const observed=round(base+bias,4);
  const readingText=observed.toFixed(estDec)+(q.unit==='with'?' cm':'');
  const recordOk=errorKind.indexOf('没有错误')===0;
  /* 多次测量求平均值只能减小误差：抖动是固定示意序列，不随机、可回归。 */
  const trials=[];
  for(let i=0;i<q.repeat;i++)trials.push(round(observed+V.trialJitter[i%V.trialJitter.length],4));
  const mean=round(trials.reduce((a,b)=>a+b,0)/trials.length,4);
  const spread=round(Math.max.apply(null,trials)-Math.min.apply(null,trials),4);
  const absErr=round(Math.abs(mean-q.L),4);
  const curve=[];
  for(let i=0;i<=24;i++){
    const n=1+i*4/24;const idx=Math.min(4,Math.floor(n));
    const acc=V.trialJitter.slice(0,Math.max(1,idx)).reduce((a,b)=>a+b,0)/Math.max(1,idx);
    curve.push({x:round(n,3),y:round(Math.abs(acc),4)});
  }
  return Object.assign({},q,{
    start,endMark:round(endMark,4),base,accurate,estimate,observed,readingText,
    bias,errorKind,recordOk,trials,mean,spread,absErr,curve,
    reduceError:q.repeat>1,reduceNote:'多次测量求平均值可以减小误差，但不能消除误差；误差不是错误',
    diffMethod:q.zero==='worn',diffText:q.zero==='worn'
      ?`零刻度线磨损：从 ${start.toFixed(2)} cm 整刻线量起，末端 ${endMark.toFixed(2)} cm 减去起始端，长度 ${base.toFixed(estDec)} cm`
      :'零刻度线对准被测物体的一端',
    geom:{x0:150,y0:270,pxPerCm:V.pxPerCm,maxCm:V.maxCm,divCm:q.divCm,
      start,L:q.L,place:q.place,view:q.view,step:q.step,dec:q.dec,estDec},
    rule:MEASURE_RULE,demo:V.demo
  });
}
function stopwatchMeasureParams(p){
  p=p||{};const V=STOPWATCH_VIEW;
  const action=V.actions[p.action]?p.action:'start';
  const task=V.tasks[p.task]?p.task:'pulse10';
  const t=round(Math.max(0,Math.min(90,num(p.t,18.8))),1);
  const halfTrap=p.halfTrap==='ignore'?'ignore':'ok';
  return {kind:'stopwatchMeasure',action,actionName:V.actions[action],
    task,taskName:V.tasks[task].name,divisor:V.tasks[task].divisor,perName:V.tasks[task].perName,
    t,halfTrap,duration:0};
}
/* 一份停表帧：大圈 30 s 一圈、小圈 15 min 一圈；分针过半分钟秒针读 30～60 s。 */
function stopwatchMeasureFrame(p){
  const q=stopwatchMeasureParams(p),V=STOPWATCH_VIEW;
  const tShown=q.action==='reset'?0:q.t;
  const minute=Math.floor(tShown/60);
  const inMin=round(tShown-minute*60,4);
  const half=inMin>=30;                       // 分针过了半分钟
  const needleSec=round(inMin%30,4);         // 大圈指针位置（30 s 一圈）
  const secRead=half?round(30+needleSec,4):needleSec;
  const secWrong=needleSec;                  // 常见错误：忽略半分钟判断
  const secShown=q.halfTrap==='ignore'?secWrong:secRead;
  const errorKind=q.halfTrap==='ignore'&&half
    ?'错误：分针已超过半分钟，秒针应读 30～60 s'
    :'没有错误：先小盘后大盘，按半分钟判断读数';
  const display=(minute?minute+' min ':'')+secShown.toFixed(1)+' s';
  const smallHand=round(tShown/60,4);        // 小盘分针（min）
  const per=q.divisor?round(tShown/q.divisor,3):null;
  const pulseRate=q.task==='pulse10'&&per?round(60/per,1):null;
  const canRead=q.action==='stop'||q.action==='read';
  const showReading=q.action==='read';
  const curve=[];
  for(let i=0;i<=24;i++){
    const tt=round(i*90/24,3),mm=Math.floor(tt/60),im=tt-mm*60;
    curve.push({x:tt,y:round(im>=30?30+im%30:im,3)});
  }
  return Object.assign({},q,{
    tShown,minute,inMin,half,needleSec,secRead,secShown,display,smallHand,
    errorKind,recordOk:errorKind.indexOf('没有错误')===0,canRead,showReading,
    bigCircle:V.bigCircle,bigDivision:V.bigDivision,smallCircle:V.smallCircle,
    smallDivision:V.smallDivision,noEstimate:true,per,pulseRate,curve,
    halfText:half?'分针超过半分钟，秒针读 30～60 s':'分针没超过半分钟，秒针读 0～30 s',
    geom:{cx:480,cy:250,r:150,smallR:48,smallY:150,needleSec,smallHand,
      action:q.action,showReading},
    rule:MEASURE_RULE,demo:V.demo
  });
}
/* 结论闸门：教材要求的对照组齐了才放行，仍不替学生写结论。 */
function measureConclusionReady(kind,rec){
  const a=rec||[];
  if(kind==='rulerMeasure'){
    return a.some(r=>r.recordOk)&&a.some(r=>!r.recordOk)
      &&a.some(r=>r.repeat>1)&&a.some(r=>r.division==='cm');
  }
  if(kind==='stopwatchMeasure'){
    return a.some(r=>r.action==='read'&&r.recordOk)
      &&new Set(a.map(r=>r.action)).size>=3
      &&a.some(r=>r.task==='walk20');
  }
  return false;
}
/* ============ 第八十五节：人教版 2024 八上五套教材测量实验（纯函数规则层） ============
 * 1.4 实验 测量物体运动的速度 / 3.1 实验 用温度计测量水的温度 /
 * 6.1 用天平测量固体和液体的质量 / 6.2 探究同种物质的质量与体积的关系 /
 * 6.3 测量液体和固体的密度
 * 一帧只算一份：画面、读数区、记录表、图表、结论闸门、专项判据全读同一帧。
 * 教材只给栏目、器材、步骤与读数规则，不给这些温度／质量／时间数值；
 * 所有数值、像素、偏差量一律标「课堂示意，不是教材给的实测数据」。 */
const F85_DEMO='课堂示意，不是教材给的实测数据';
function f85(n,d){const k=Math.pow(10,d==null?3:d);return Math.round(Number(n)*k)/k}
function f85clamp(n,a,b){return Math.max(a,Math.min(b,Number(n)))}
function f85curve(fn,from,to){
  const out=[];for(let k=0;k<25;k++){const x=from+(to-from)*k/24;out.push({x:f85(x,3),y:f85(fn(x),3)})}return out;
}
const F85_TEXTBOOK={
  speed:'实验 测量物体运动的速度（人教版 2024 八上 1.4）：把小木块垫在长木板下面形成坡度较小的斜面，'
    +'把金属片放在斜面的不同位置挡住下滑的小车，用刻度尺和停表测量小车运动到中间位置和斜面底端的路程和时间。'
    +'先测全程 s1、t1，再把金属片移到斜面中部测 s2、t2，下半段 s3=s1−s2、t3=t1−t2，分别用 v=s/t 算平均速度。',
  temperature:'实验 用温度计测量水的温度（人教版 2024 八上 3.1）：分别向烧杯中倒入冷水、温水和热水，'
    +'用温度计测量它们的温度，记录测量结果（表格两行：估测温度／测量温度）。测量前先判断图中做法与读数方法哪些正确。'
    +'要点：玻璃泡全部浸入被测液体、不要碰到容器底或壁；浸入后稍等一会儿、示数稳定后再读数；'
    +'读数时玻璃泡要继续留在液体中，视线要与温度计中液柱的液面相平；记录数值时不用估读，但不要漏写或错写单位。',
  balance:'用天平测量固体和液体的质量（人教版 2024 八上 6.1）：把天平放在水平台面上，游码移到标尺左端零刻度线，'
    +'调节平衡螺母使横梁水平平衡；左物右码，增减砝码并移动游码直到横梁恢复水平平衡，'
    +'物体质量 = 砝码总质量 + 游码左端所对应的质量。测液体：先称容器质量 m1，再称容器和液体总质量 m2，'
    +'液体质量 m=m2−m1；砝码与游码都要用镊子，称量过程中不能调平衡螺母，被测质量不能超过称量。',
  massVolume:'探究同种物质的质量与体积的关系（人教版 2024 八上 6.2）：取大小不同、外形规则的若干铝块，'
    +'用天平测质量 m、用刻度尺量长宽高算体积 V，算出每一行的 m/V；以体积 V 为横坐标、质量 m 为纵坐标描点连线。'
    +'结论：同种物质的质量与体积的比值是一定的，物质不同，其比值一般也不同。',
  density:'测量液体和固体的密度（人教版 2024 八上 6.3）：量筒要看清单位标度、量程、分度值，读数时视线与凹液面最低处相平。'
    +'测盐水：先称烧杯和盐水总质量 m1，把一部分盐水倒入量筒读出体积 V，再称烧杯和剩余盐水质量 m2，'
    +'量筒中盐水质量 m=m1−m2，ρ=m/V；测不吸水的小石块：天平先测质量 m，量筒装适量水读 V1，'
    +'石块完全浸没后读 V2，V=V2−V1，ρ=m/V。'
};
const F85_RULE={
  speed:'每一段的平均速度都由该段自己的路程与自己的时间算出：v1=s1/t1、v2=s2/t2、'
    +'v3=(s1−s2)/(t1−t2)；不能用全程速度代替下半段速度。斜面坡度要小，是为了让小车慢一点、便于计时。'
    +'计时晚了（小车过了中点才按停）使 t2 偏大、v2 偏小；先释放小车再按表使时间偏小、速度偏大。',
  temperature:'温度计按液体热胀冷缩工作。玻璃泡碰容器底／壁测到的是容器温度，未全部浸入或没等示数稳定读数偏低；'
    +'俯视、仰视会让视线落点偏离液柱液面，读数分别偏大、偏小；取出液体再读数示数会回落。'
    +'估测值与测量值之差不是「错误」，是用来练「会估」的；漏写单位才是记录错误。',
  balance:'横梁水平平衡时左盘物体质量等于右盘砝码总质量加游码左端对应质量（等臂杠杆）。'
    +'游码归零调平衡螺母是称量前的一次调平；称量中只能加减砝码、移动游码。'
    +'液体不能直接放托盘，用差值法 m=m2−m1；若先测总质量再倒空称杯，杯壁残留使液体质量偏大。',
  massVolume:'同种物质 m/V 一定 ⇒ m 与 V 成正比，m-V 图像是一条过原点的直线，斜率就是密度；'
    +'换一种物质直线斜率不同。密度由物质本身决定，不能说「密度与质量成正比、与体积成反比」。',
  density:'ρ=m/V 是比值定义。盐水用「杯+盐水 m1 → 倒出 V → 杯+剩余 m2」的差值法，'
    +'杯壁上残留的盐水被 m1−m2 一起减掉；若先测空杯再全倒入量筒，残留使 V 偏小、ρ 偏大。'
    +'小石块用排水法 V=V2−V1，且必须先测质量再测体积，否则石块沾水使 m 偏大。'
    +'量筒俯视读数偏大、仰视偏小（读数偏差为课堂示意量）。'
};

/* ---------- 1.4 测量物体运动的速度 ---------- */
const SPEED_MEASURE_VIEW=Object.freeze({
  s1:120,t1:5,s2:60,t2:3,                 // 配套教案／学案常用的那组数〔中〕，不是教材给的实测
  segments:{full:{name:'全程 s1、t1',short:'全程'},upper:{name:'上半段 s2、t2',short:'上半段'},
    lower:{name:'下半段 s3、t3',short:'下半段'}},
  metal:{bottom:{name:'金属片放斜面底端'},middle:{name:'金属片移到斜面中部'}},
  errors:{none:{name:'按教材步骤，正常计时',dt:0,text:'没有计时错误'},
    lateStop:{name:'✗ 小车过了中点才按停',dt:0.6,text:'计时偏晚：t 偏大，算出的速度偏小'},
    lateStart:{name:'✗ 先放小车后按表',dt:-0.4,text:'计时偏晚开始：t 偏小，算出的速度偏大'},
    earlyStart:{name:'✗ 还没放小车就按表',dt:0.4,text:'计时偏早开始：t 偏大，算出的速度偏小'}},
  geom:{x0:150,y0:400,length:560,angle:8,carR:16,midX:430,midY:361},
  demo:F85_DEMO
});
function speedMeasureParams(p){
  p=p||{};const V=SPEED_MEASURE_VIEW;
  const seg=V.segments[p.segment]?p.segment:'full';
  const metal=V.metal[p.metal]?p.metal:'bottom';
  const err=V.errors[p.error]?p.error:'none';
  const s1=f85clamp(f85(num(p.s1,V.s1),1),40,200);
  const t1=f85clamp(f85(num(p.t1,V.t1),1),1,12);
  const s2=f85clamp(f85(num(p.s2,V.s2),1),10,s1-10);
  const t2=f85clamp(f85(num(p.t2,V.t2),1),0.4,t1-0.2);
  return {kind:'speedMeasure',segment:seg,segmentName:V.segments[seg].name,segmentShort:V.segments[seg].short,
    metal,metalName:V.metal[metal].name,error:err,errorName:V.errors[err].name,
    s1,t1,s2,t2,duration:t1};
}
function speedMeasureFrame(p){
  const q=speedMeasureParams(p),V=SPEED_MEASURE_VIEW;
  const dt=(q.segment==='upper'||q.segment==='lower')?V.errors[q.error].dt:0;
  const t2m=f85(t2raw(q.t2,dt),2);
  const s3=f85(q.s1-q.s2,1),t3=f85(q.t1-t2m,2);
  const v1=f85(q.s1/100/q.t1,3),v2=f85(q.s2/100/t2m,3),v3=f85(s3/100/Math.max(0.01,t3),3);
  const trueV2=f85(q.s2/100/q.t2,3);
  const current={full:{s:q.s1,t:q.t1,v:v1,sv:q.s1,tv:q.t1},
    upper:{s:q.s2,t:t2m,v:v2,sv:q.s2,tv:t2m},
    lower:{s:s3,t:t3,v:v3,sv:s3,tv:t3}}[q.segment];
  const biasText=q.error==='none'?'没有计时错误，按教材步骤做这一组':V.errors[q.error].text;
  const faster=v3>v2,accelerating=faster;
  /* 从静止匀加速：s(u)=s1·(u/t1)²，与工程里原有的 uniformFromRest 同一条式子 */
  const curve=f85curve(u=>q.s1/100*Math.pow(Math.min(1,u/q.t1),2),0,q.t1);
  const statusText=(q.metal==='middle'?q.metalName+'：':'金属片放斜面底端：')
    +q.segmentName+' → s='+f85(current.s,1)+' cm，t='+f85(current.t,2)+' s，v='+f85(current.v,3)+' m/s。'
    +(q.segment==='lower'?'下半段路程与时间都由全程减上半段得到，不能拿全程速度顶替。':'')
    +biasText+'。全程 v1='+v1+'、上半段 v2='+v2+'、下半段 v3='+v3+'（m/s）。';
  return Object.assign({},q,{s3,t3,v1,v2,v3,trueV2,t2m,dt,
    s:f85(current.s,1),t:f85(current.t,2),v:f85(current.v,3),
    faster,accelerating,biasText,recordOk:q.error==='none',
    geom:Object.assign({},V.geom,{segment:q.segment,metal:q.metal,s1:q.s1,s2:q.s2,t:current.t,error:q.error}),
    curve,statusText,rule:F85_RULE.speed,textbook:F85_TEXTBOOK.speed,demo:V.demo});
}
function t2raw(t,dt){return Math.max(0.2,t+dt)}
function speedMeasureConclusionReady(rec){
  const a=rec||[],good=a.filter(r=>r&&r.kind==='speedMeasure'&&r.recordOk);
  return new Set(good.map(r=>r.segment)).size>=3
    &&a.some(r=>r&&r.kind==='speedMeasure'&&!r.recordOk)
    &&good.length>=3;
}

/* ---------- 3.1 用温度计测量水的温度 ---------- */
const TEMPERATURE_VIEW=Object.freeze({
  waters:{cold:{name:'冷水',T:12,estimate:10,color:'#7dd3fc'},
    warm:{name:'温水',T:38,estimate:35,color:'#fcd34d'},
    hot:{name:'热水',T:72,estimate:70,color:'#fca5a5'}},
  place:{ok:{name:'玻璃泡全部浸入、不碰底不碰壁',bias:0},
    bottom:{name:'✗ 玻璃泡碰到容器底部',bias:3.2},
    side:{name:'✗ 玻璃泡碰到容器侧壁',bias:2.1},
    partial:{name:'✗ 玻璃泡未全部浸入液体',bias:-4.4}},
  view:{level:{name:'视线与液柱液面相平',bias:0},
    above:{name:'✗ 俯视读数',bias:1.6},
    below:{name:'✗ 仰视读数',bias:-1.6}},
  wait:{stable:{name:'等示数稳定再读',bias:0},rush:{name:'✗ 刚放进就读数',bias:-5.2}},
  leave:{in:{name:'玻璃泡留在液体中读数',bias:0},out:{name:'✗ 取出液体再读数',bias:-2.6}},
  unit:{with:{name:'数值＋单位 ℃'},without:{name:'✗ 漏写单位'}},
  range:[-10,110],division:1,
  geom:{cupX:330,cupY:150,cupW:260,cupH:260,stemX:460,stemTop:60,stemBottom:330,
    eyeX:690,eyeY:250,scaleTop:90,scaleBottom:330},
  demo:F85_DEMO
});
function temperatureMeasureParams(p){
  p=p||{};const V=TEMPERATURE_VIEW;
  return {kind:'temperatureMeasure',
    water:V.waters[p.water]?p.water:'cold',waterName:V.waters[V.waters[p.water]?p.water:'cold'].name,
    estimate:f85clamp(f85(num(p.estimate,V.waters[V.waters[p.water]?p.water:'cold'].estimate),1),-10,110),
    place:V.place[p.place]?p.place:'ok',view:V.view[p.view]?p.view:'level',
    wait:V.wait[p.wait]?p.wait:'stable',leave:V.leave[p.leave]?p.leave:'in',
    unit:V.unit[p.unit]?p.unit:'with',duration:0};
}
function temperatureMeasureFrame(p){
  const q=temperatureMeasureParams(p),V=TEMPERATURE_VIEW;
  const T=V.waters[q.water].T,color=V.waters[q.water].color;
  let bias=0,errs=[];
  [['place',V.place],['view',V.view],['wait',V.wait],['leave',V.leave]].forEach(([k,M])=>{
    const o=M[q[k]];bias+=o.bias;if(o.bias)errs.push(o.name);
  });
  if(q.unit==='without')errs.push(V.unit.without.name);
  const readout=f85(T+bias,1);
  const estimateGap=f85(q.estimate-T,1);
  const errorKind=errs.length?'错误对照：'+errs.join('；'):'没有错误：玻璃泡全部浸入、等示数稳定、留在液中平视、写了单位';
  /* 等示数稳定：示数趋近真值，固定示意曲线，不随机、可回归 */
  const curve=f85curve(tt=>T-(T-V.waters[q.water].estimate)*Math.exp(-tt/2.2),0,10);
  const statusText=q.waterName+'：估测 '+f85(q.estimate,1)+' ℃，测量 '+readout.toFixed(0)+' ℃'
    +(q.unit==='with'?'':'（记录漏写单位）')+'；估测与示意真值差 '+estimateGap+' ℃。'+errorKind
    +'。温度计分度值 '+V.division+' ℃，不用估读，但数值和单位都要写。';
  return Object.assign({},q,{T,color,bias:f85(bias,1),readout,estimateGap,errorKind,
    recordOk:errs.length===0,division:V.division,range:V.range,
    geom:Object.assign({},V.geom,{water:q.water,readout,place:q.place,view:q.view,
      wait:q.wait,leave:q.leave,T,color}),
    curve,statusText,rule:F85_RULE.temperature,textbook:F85_TEXTBOOK.temperature,demo:V.demo});
}
function temperatureConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='temperatureMeasure');
  return new Set(a.filter(r=>r.recordOk).map(r=>r.water)).size>=3
    &&a.filter(r=>!r.recordOk).length>=2&&a.some(r=>r.unit==='with');
}

/* ---------- 6.1 用天平测量固体和液体的质量 ---------- */
const BALANCE_MEASURE_VIEW=Object.freeze({
  objects:{eraser:{name:'橡皮（固体）',m:12.4,kind:'solid'},
    pencil:{name:'铅笔（固体）',m:6.8,kind:'solid'},
    beaker:{name:'空烧杯（称容器 m1）',m:75.2,kind:'cup'},
    beakerWater:{name:'烧杯和水（称总质量 m2）',m:179.2,kind:'cupWater'}},
  steps:{place:'一放：天平放在水平台面上',zero:'二拨：游码归零',adjust:'三调：调平衡螺母使横梁水平平衡',
    weigh:'四称：左物右码，加减砝码并移动游码',read:'五读：砝码总质量＋游码左端对应质量',
    tidy:'六整：砝码归盒、游码归零'},
  errors:{none:{name:'按教材规范操作',bias:0},
    hand:{name:'✗ 用手拿砝码／游码（不合规）',bias:0},
    nutAfter:{name:'✗ 称量过程中调平衡螺母（读数不可信）',bias:3.6},
    wet:{name:'✗ 潮湿物体直接放托盘（不合规）',bias:0},
    overRange:{name:'✗ 超过天平称量 100 g',bias:0},
    rightObject:{name:'✗ 右物左码（m=砝码−游码）',bias:0}},
  capacity:100,division:0.1,riderMax:5,
  geom:{cx:480,baseY:400,panY:300,panDx:190,panW:150,beamW:420,scaleY:430},
  demo:F85_DEMO
});
function balanceMeasureParams(p){
  p=p||{};const V=BALANCE_MEASURE_VIEW;
  const object=V.objects[p.object]?p.object:'eraser';
  const step=V.steps[p.step]?p.step:'place';
  const err=V.errors[p.error]?p.error:'none';
  const weights=f85clamp(f85(num(p.weights,10),1),0,100);
  const rider=f85clamp(f85(num(p.rider,2.4),1),0,V.riderMax);
  return {kind:'balanceMeasure',object,objectName:V.objects[object].name,objectKind:V.objects[object].kind,
    step,stepName:V.steps[step],error:err,errorName:V.errors[err].name,weights,rider};
}
function balanceMeasureFrame(p){
  const q=balanceMeasureParams(p),V=BALANCE_MEASURE_VIEW;
  const trueM=V.objects[q.object].m;
  const reversed=q.error==='rightObject';
  const measured=f85(q.weights+(reversed?-q.rider:q.rider)+V.errors[q.error].bias,1);
  const diff=f85(measured-trueM,1),balanced=Math.abs(diff)<0.15;
  const canRead=q.step==='read'||q.step==='weigh';
  const overRange=trueM>V.capacity||q.error==='overRange';
  const badOp=['hand','nutAfter','wet','overRange','rightObject'].indexOf(q.error)>=0;
  const errorKind=badOp?q.errorName:'没有错误：按一放、二拨、三调、四称、五读、六整做';
  /* 液体差值法：总质量 m2 − 空杯 m1，两个读数都从同一份表来 */
  const cupM=V.objects.beaker.m,cupWaterM=V.objects.beakerWater.m,liquidMass=f85(cupWaterM-cupM,1);
  const statusText=q.objectName+'：'+q.stepName+'；砝码 '+f85(q.weights,1)+' g ＋ 游码 '
    +(reversed?'−':'+')+f85(q.rider,1)+' g = '+measured.toFixed(1)+' g'
    +(balanced?'，横梁已水平平衡':'，横梁未平衡（指针偏向轻的一侧）')+'。'
    +'液体用差值法：杯和水 '+cupWaterM.toFixed(1)+' g − 空杯 '+cupM.toFixed(1)+' g = 水 '+liquidMass.toFixed(1)+' g。'
    +errorKind+'。天平称量 '+V.capacity+' g、感量 '+V.division+' g，砝码与游码用镊子，称量中不能调平衡螺母。';
  /* 🔴 第八十八节：教材「一放、二拨、三调、四称、五读、六整」是六套器材状态，
   * 不是六个高亮标签。这一帧该把物体、砝码、游码、平衡螺母、横梁摆成什么样，
   * 全部由 step 与同一份 diff / weights / rider 推出，画法只读不算。
   * 横梁倾角、螺母行程、动作起点都是课堂示意量，沿用 F85_DEMO 标注。 */
  const seq=['place','zero','adjust','weigh','read','tidy'],si=seq.indexOf(q.step);
  const hasObject=si===3||si===4;                 // 四称、五读 才把物体放上左盘
  const hasWeights=hasObject;                     // 左物右码：砝码同时上右盘
  /* 空盘就是 0 个砝码，别给一个「隐形的 1 个」——过程帧跑完要与静止帧严格同数。 */
  const weightCount=hasWeights?f85clamp(Math.round(q.weights/20),1,4):0;
  const tilt=f85(f85clamp(-diff*1.6,-12,12),2);
  const pa=diff/Math.max(1,trueM)*0.5*40;
  const pointer=f85(f85clamp(pa,-40,40),2);
  /* 🔴 第九十节：教材 6.1「四称：左物右码，加减砝码并移动游码」这一步本来就
   * 同时含砝码和游码。砝码与游码在同一帧里共同给 measured / diff / tilt，
   * 画面也必须同时显示，不能让四称的游码停在零位而状态栏写「游码 +2.4 g」。 */
  const riderAt=hasObject?q.rider:0;             // 四称、五读 都在读数刻度；其余归零
  const nut=si===2?0.6:0;                        // 三调：平衡螺母旋进量（示意）
  const boxOpen=si===5;                           // 六整：砝码归盒
  /* 六步各显示这一步用的器材／做的动作：终态相同的步骤靠它区分，
   * 二拨与一放、四称与五读都是终态相同但教材动作不同的两组。 */
  const tool=['','镊子拨游码回零','','镊子加减砝码','砝码＋游码读数',''][si];
  const toolNote=['','用镊子，不用手','','由大到小加减砝码，再移游码',
    '读游码左端对应质量',''][si];
  /* 一放那一下是「把天平放到台面上放稳」，给一个落稳摆动的起点（课堂示意）。 */
  const from={tilt:si===0?3:0,pointer:0,riderAt:0,weightCount:0,
    hasObject:false,hasWeights:false,nut:0,boxOpen:false};
  if(si===1)from.riderAt=q.rider;                // 二拨：游码从读数位置拨回零
  if(si===2){from.tilt=6;from.pointer=6/14*6;}   // 三调：空盘原本偏斜，调螺母回到水平
  if(si===3){from.tilt=0;}                       // 四称：空盘水平，砝码上盘后再把游码从 0 拨到读数位
  if(si===4){from.tilt=tilt;from.pointer=pointer;from.weightCount=weightCount;
    from.hasObject=true;from.hasWeights=true;}    // 五读：砝码已在盘上，只拨游码
  if(si===5){from.tilt=tilt;from.pointer=pointer;from.riderAt=q.rider;
    from.weightCount=weightCount;from.hasObject=true;from.hasWeights=true;}
  const label={place:'一放：把天平放上水平台面，两个托盘空着',
    zero:'二拨：用镊子把游码拨回标尺零刻线',
    adjust:'三调：调两端平衡螺母，让空盘横梁水平、指针居中',
    weigh:'四称：左物右码，加减砝码并移动游码，凑到横梁平衡',
    read:'五读：砝码总质量＋游码左端对应质量',
    tidy:'六整：砝码归盒、游码归零，横梁回到水平'}[q.step];
  const rig=Object.freeze({step:q.step,si,tilt:hasObject?tilt:0,pointer:hasObject?pointer:0,
    riderAt,hasObject,hasWeights,weightCount,nut,boxOpen,tool,toolNote,
    from:Object.freeze(from),label});
  const curve=f85curve(w=>w,0,V.capacity);
  return Object.assign({},q,{trueM,measured,diff,balanced,canRead,overRange,badOp,errorKind,
    recordOk:!badOp&&balanced&&canRead,
    cupM,cupWaterM,liquidMass,capacity:V.capacity,division:V.division,riderMax:V.riderMax,
    geom:Object.assign({},V.geom,{object:q.object,step:q.step,weights:q.weights,rider:q.rider,
      diff,balanced,error:q.error,tilt:rig.tilt,riderAt:rig.riderAt}),
    rig,curve,statusText,rule:F85_RULE.balance,textbook:F85_TEXTBOOK.balance,demo:V.demo});
}
function balanceMeasureConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='balanceMeasure'&&r.recordOk);
  return new Set(a.filter(r=>r.objectKind==='solid').map(r=>r.object)).size>=2
    &&a.some(r=>r.object==='beaker')&&a.some(r=>r.object==='beakerWater')
    &&(rec||[]).some(r=>r&&r.kind==='balanceMeasure'&&r.badOp);
}

/* ---------- 6.2 探究同种物质的质量与体积的关系 ---------- */
const MASS_VOLUME_VIEW=Object.freeze({
  /* 教材 6.2 原文给的那张表〔教材规范性·强〕：以 V 为横坐标、m 为纵坐标描点连线。
   * 其余物质用教材密度表的 ρ〔教材规范性·强〕算，标为课堂示意点，不冒充实测。 */
  materials:{aluminum:{name:'铝块',rho:2.7,color:'#93c5fd',
      raw:[[0,0],[10,27],[20,54],[30,81],[40,108],[50,136]]},
    iron:{name:'铁块',rho:7.9,color:'#fca5a5',raw:null},
    wood:{name:'干松木块',rho:0.5,color:'#fcd34d',raw:null}},
  volumes:[0,10,20,30,40,50],
  geom:{x0:120,y0:420,w:560,h:300,blockX:760,blockY:240},
  demo:F85_DEMO
});
function massVolumeParams(p){
  p=p||{};const V=MASS_VOLUME_VIEW;
  const material=V.materials[p.material]?p.material:'aluminum';
  const piece=f85clamp(Math.round(num(p.piece,3)),0,V.volumes.length-1);
  return {kind:'massVolume',material,materialName:V.materials[material].name,
    piece,pieceName:'第 '+piece+' 块',V:V.volumes[piece],duration:0};
}
function massVolumeFrame(p){
  const q=massVolumeParams(p),V=MASS_VOLUME_VIEW;
  const M=V.materials[q.material],rho=M.rho;
  /* 教材给的铝块实测点原样保留；其他物质按教材密度表算示意点。 */
  const raw=(M.raw||V.volumes.map(v=>[v,f85(rho*v,1)]));
  const pt=raw[q.piece]||[q.V,f85(rho*q.V,1)];
  const m=pt[1],v=pt[0],ratio=v?f85(m/v,2):null;
  const line=V.volumes.map(vv=>({V:vv,m:f85(rho*vv,1)}));
  const curve=f85curve(vv=>rho*vv,0,50);
  const statusText=q.materialName+q.pieceName+'：体积 '+v+' cm³，天平测得质量 '+f85(m,1)+' g，'
    +'m/V = '+(ratio==null?'（体积为零不取比值）':ratio+' g/cm³')+'。'
    +'教材要求逐块算 m/V、再以 V 为横轴 m 为纵轴描点连线；体积为零时质量也是零，可补 (0,0) 这个点。';
  return Object.assign({},q,{rho,v,m,ratio,raw,line,
    geom:Object.assign({},V.geom,{material:q.material,piece:q.piece,v,m,rho}),
    curve,statusText,rule:F85_RULE.massVolume,textbook:F85_TEXTBOOK.massVolume,demo:V.demo});
}
function massVolumeConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='massVolume'&&r.v>0);
  const by={};a.forEach(r=>{(by[r.material]=by[r.material]||new Set()).add(r.v)});
  const mats=Object.keys(by);
  return mats.length>=2&&mats.every(k=>by[k].size>=3);
}

/* ---------- 6.3 测量液体和固体的密度 ---------- */
const DENSITY_MEASURE_VIEW=Object.freeze({
  samples:{brine:{name:'盐水（液体）',color:'#fde68a',m1:162.4,m2:108.4,V:50,rhoTrue:1.08},
    stone:{name:'不吸水的小石块（固体）',color:'#cbd5e1',m:54.0,V1:40,V2:60,rhoTrue:2.7}},
  steps:{brine:{m1:'① 称烧杯和盐水总质量 m1',pour:'② 倒一部分到量筒读数 V',
      m2:'③ 称烧杯和剩余盐水 m2',calc:'④ 用 m=m1−m2、ρ=m/V 算'},
    stone:{m:'① 天平先测石块质量 m',V1:'② 量筒装适量水读 V1',
      V2:'③ 石块完全浸没读 V2',calc:'④ 用 V=V2−V1、ρ=m/V 算'}},
  eyes:{level:{name:'视线与凹液面最低处相平',bias:0},
    above:{name:'✗ 俯视量筒（读数偏大）',bias:2},
    below:{name:'✗ 仰视量筒（读数偏小）',bias:-2}},
  orders:{correct:{name:'按教材顺序',volBias:0,massBias:0},
    emptyCupFirst:{name:'✗ 先测空杯再全倒入量筒（杯壁残留）',volBias:-6,massBias:0},
    wetStoneFirst:{name:'✗ 先测体积再测质量（石块沾水）',volBias:0,massBias:3.2}},
  range:100,division:1,
  /* 🔴 第九十一节：教材 6.3 图 6.3-3 的四步各有各的器材状态，不是四个高亮标签。
   * 石块画成规整方形便于看清浸没与排水量（课堂示意）；教材这块是「不吸水、
   * 形状不规则的小石块」，体积只能用排水法，刻度尺量边长只作对照口径。
   * stoneU：0=天平上称质量，1=量筒外待放入，2=细线拴住浸没水中；
   * from 是这一步动画的起点，终态就是本步的 stoneU/levelAt，跑完与静态帧同态。 */
  solidSteps:{
    m:{stoneU:0,levelAt:0,v1Mark:false,cube:false,thread:false,from:{stoneU:1,levelAt:0},
      label:'① 天平先测质量 m：方形石块放在天平上，量筒还没装水'},
    V1:{stoneU:1,levelAt:'V1',v1Mark:false,cube:false,thread:false,from:{stoneU:1,levelAt:0},
      label:'② 量筒装适量水，视线与凹液面最低处相平读 V1'},
    V2:{stoneU:2,levelAt:'V2',v1Mark:true,cube:false,thread:true,from:{stoneU:1,levelAt:'V1'},
      label:'③ 细线拴住石块完全浸没，读 V2；V=V2−V1'},
    calc:{stoneU:2,levelAt:'V2',v1Mark:true,cube:true,thread:true,from:{stoneU:2,levelAt:'V2'},
      label:'④ 先测质量再测体积，V=V2−V1，ρ=m/V'}},
  geom:{cupX:180,cupY:180,cupW:220,cupH:210,balanceX:520,balanceY:300,
    cylinderX:760,cylinderY:120,cylinderH:300,eyeX:930,eyeY:260},
  demo:F85_DEMO
});
function densityMeasureParams(p){
  p=p||{};const V=DENSITY_MEASURE_VIEW;
  const sample=V.samples[p.sample]?p.sample:'brine';
  /* 切到小石块时步骤键属于另一套栏目，不能沿用盐水的 m1（会得到 undefined 步骤名）*/
  const steps=V.steps[sample];
  const step=steps[p.step]?p.step:Object.keys(steps)[0];
  const eye=V.eyes[p.eye]?p.eye:'level';
  const order=V.orders[p.order]?p.order:'correct';
  return {kind:'densityMeasure',sample,sampleName:V.samples[sample].name,
    step,stepName:steps[step],eye,eyeName:V.eyes[eye].name,
    order,orderName:V.orders[order].name,duration:0};
}
function densityMeasureFrame(p){
  const q=densityMeasureParams(p),V=DENSITY_MEASURE_VIEW;
  const S=V.samples[q.sample],O=V.orders[q.order],eyeBias=V.eyes[q.eye].bias;
  let m,Vv,rho,base,parts;
  if(q.sample==='brine'){
    const m1=S.m1,m2=S.m2;
    const vTrue=S.V,vRead=f85(vTrue+O.volBias+eyeBias,1);
    base=f85((m1-m2)/vTrue,3);
    m=f85(m1-m2,1);Vv=vRead;rho=f85(m/Math.max(1,Vv),3);
    parts={m1,m2,V:Vv,m,rho};
  }else{
    const mass=S.m+O.massBias,v1=S.V1,v2=f85(S.V2+eyeBias,1);
    base=f85(S.m/(S.V2-S.V1),3);
    m=f85(mass,1);Vv=f85(v2-v1+O.volBias,1);rho=f85(m/Math.max(1,Vv),3);
    parts={m,V1:v1,V2:v2,V:Vv,rho};
  }
  const bias=f85(rho-base,3);
  const bad=q.eye!=='level'||q.order!=='correct';
  const errorKind=bad?q.eyeName+'；'+q.orderName:'没有错误：按教材顺序、平视凹液面最低处';
  const statusText=q.sampleName+'：'+q.stepName+'。'
    +(q.sample==='brine'
      ?'量筒中盐水质量 m=m1−m2='+parts.m1.toFixed(1)+'−'+parts.m2.toFixed(1)+'='+m.toFixed(1)+' g，体积 V='+Vv+' cm³'
      :'石块质量 m='+m.toFixed(1)+' g，排水法 V=V2−V1='+parts.V2.toFixed(0)+'−'+parts.V1.toFixed(0)+'='+Vv+' cm³')
    +'，ρ=m/V='+rho+' g/cm³。'+errorKind+'。与按教材顺序、平视时的值相比偏 '+bias+' g/cm³。'
    +'量筒量程 '+V.range+' mL、分度值 '+V.division+' mL，1 mL=1 cm³。';
  /* 四步器材状态全由同一份帧给，画法只读不算。等效边长由排水体积反推，
   * 只用来对照「规则块也可用刻度尺量边长」，不是教材给的实测数据，也不参与 ρ。 */
  const brine=q.sample==='brine';
  const st=brine?null:V.solidSteps[q.step];
  const lv=x=>x==='V1'?parts.V1:x==='V2'?parts.V2:num(x,0);
  const levelAt=brine?Vv:lv(st.levelAt);
  const cubeSide=brine?null:f85(Math.cbrt(Math.max(0.1,Vv)),2);
  const cubeV=brine?null:f85(Math.pow(cubeSide,3),1);
  const from=brine?{stoneU:-1,levelAt:0}
    :{stoneU:st.from.stoneU,levelAt:lv(st.from.levelAt)};
  const rig=Object.freeze({step:q.step,sample:q.sample,brine,
    stoneU:brine?-1:st.stoneU,levelAt,showV1Mark:brine?false:st.v1Mark,
    showCube:brine?false:st.cube,thread:brine?false:st.thread,
    V1:brine?null:parts.V1,V2:brine?null:parts.V2,
    cubeSide,cubeV,label:brine?'':st.label,from:Object.freeze(from)});
  const curve=f85curve(vv=>base*vv,0,100);
  return Object.assign(Object.assign({},q),parts,{base,bias,bad,errorKind,
    rig,recordOk:!bad,range:V.range,division:V.division,
    geom:Object.assign({},V.geom,{sample:q.sample,step:q.step,eye:q.eye,order:q.order,
      rho,base,m,V:Vv,color:S.color}),
    curve,statusText,rule:F85_RULE.density,textbook:F85_TEXTBOOK.density,demo:V.demo});
}
function densityMeasureConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='densityMeasure');
  const good=a.filter(r=>r.recordOk);
  return new Set(good.map(r=>r.sample)).size>=2
    &&a.some(r=>r.eye!=='level')&&a.some(r=>r.order!=='correct');
}

/* ---------- 第九十二节：人教版 2024 八下 12.3／12.4 两条课本演示 ----------
 * 〔教材配套课件／教案／同步练习·中，多来源一致〕两条教材栏目的装置、器材、
 * 步骤、记录表列与结论见 F92_TEXTBOOK；〔本项目工程判断·弱〕摩擦、动滑轮自重、
 * 画面像素与轮转角都是课堂示意量，不是教材给的实测数据。
 * 规矩同前：规则帧给「这一步器材摆在哪」，过程帧按 from→rig 插值并严格收敛，
 * 画法只读不算；盐水／滑轮组旧页一行不改。 */
const F92_TEXTBOOK=Object.freeze({
  feature:'12.3《滑轮》探究定滑轮和动滑轮的特点：用弹簧测力计测出钩码所受重力 G；'
    +'分别通过定滑轮、动滑轮竖直匀速拉动钩码，记下拉力 F 的大小和方向、'
    +'测力计移动距离 s 与钩码上升高度 h；换钩码个数重复实验，把数据记进表里自己归纳。'
    +'结论：定滑轮不省力（F=G）、能改变力的方向、s=h；动滑轮省力（F≈G/2）、'
    +'不改变力的方向、费距离（s=2h）。匀速拉动示数才稳定；F 略大于 G 是绳与轮的摩擦，'
    +'F 略大于 G/2 还有动滑轮自重。',
  work:'12.4《机械效率》使用动滑轮是否省功：① 用弹簧测力计将钩码缓慢提升一定高度，'
    +'拉力做功 W1=Gh；② 用弹簧测力计和动滑轮把同样的钩码缓慢提升相同的高度，'
    +'拉力做功 W2=Fs（s=2h，可不必用刻度尺量）；③ 计算并比较两次拉力所做的功。'
    +'结论：使用动滑轮不但不省功，反而要多做功，因为要克服动滑轮自重和绳与滑轮间的摩擦；'
    +'使用任何机械都不省功。'
});
const F92_RULE=Object.freeze({
  feature:'绳长守恒：n 段承重绳时 s=n·h；忽略绳重与摩擦时 F=(G+G动)/n。'
    +'定滑轮 n=1、拉力方向向下，动滑轮 n=2、拉力方向向上，直接提升 n=1。'
    +'摩擦与动滑轮重按课堂示意给一点，让 F 略大于理想值，与教材「为什么略大」对得上。',
  work:'直接提升 W1=Gh 是有用功；用动滑轮 W2=Fs 是总功；W额=W2−W1，η=W1/W2<1。'
    +'教材给的是 G=2 N、h=0.1 m、s=0.2 m 一组样例，本页允许改钩码重与动滑轮重做多组，'
    +'但每次只改一个量；不把示意数据说成实测。'
});
const F92_DEMO='课堂示意，不是教材给的实测数据';
const F92_MOTION_DURATION=Object.freeze({pulleyFeature:3.6,workPulley:4.0});
function f92motionDuration(kind){return F92_MOTION_DURATION[kind]||3.6}

/* 12.3 探究定滑轮和动滑轮的特点：三组装置 × 三种钩码重 × 四步教材动作 */
const PULLEY_FEATURE_VIEW=Object.freeze({
  rigs:{direct:{name:'不使用滑轮（直接提升）',n:1,sMul:1,dir:'向上',ideal:'F=G'},
    fixed:{name:'使用定滑轮',n:1,sMul:1,dir:'向下',ideal:'F=G'},
    moving:{name:'使用动滑轮',n:2,sMul:2,dir:'向上',ideal:'F≈G/2'}},
  loads:[{n:'2 个钩码',G:2},{n:'4 个钩码',G:4},{n:'6 个钩码',G:6}],
  h:10,friction:0.1,movingWeight:0.2,
  steps:{weigh:'① 弹簧测力计测钩码重力 G',
    lift:'② 竖直匀速拉动，读拉力 F 和方向',
    distance:'③ 刻度尺量钩码上升 h 与绳端移动 s',
    compare:'④ 换钩码个数，三组对照自己写结论'},
  tools:{weigh:'弹簧测力计测重力',lift:'竖直匀速拉动测力计',
    distance:'刻度尺量 h 与 s',compare:'换钩码个数做三组对照'},
  geom:{standX:158,standY:130,standH:330,beamY:150,wheelR:22,
    hookX:300,scaleX:620,baseY:430,liftPx:60},
  demo:F92_DEMO
});
function pulleyFeatureParams(p){
  p=p||{};const V=PULLEY_FEATURE_VIEW;
  const rig=V.rigs[p.rig]?p.rig:'direct';
  const load=V.loads.some(x=>x.G===num(p.load,0))?num(p.load,2):2;
  const step=V.steps[p.step]?p.step:'weigh';
  return {kind:'pulleyFeature',rig,rigName:V.rigs[rig].name,load,step,
    stepName:V.steps[step],duration:0};
}
function pulleyFeatureFrame(p){
  const q=pulleyFeatureParams(p),V=PULLEY_FEATURE_VIEW,R=V.rigs[q.rig];
  const G=q.load,n=R.n,h=V.h,s=f85(R.sMul*h,1);
  /* 只有动滑轮要把自己的重量一起提起来；摩擦让示数略大于理想值 */
  const F=q.rig==='direct'?G:q.rig==='fixed'?f85(G+V.friction,2)
    :f85((G+V.movingWeight)/2+V.friction,2);
  const fLess=q.rig==='moving',sMore=q.rig==='moving',dirChange=q.rig==='fixed';
  const label=q.rig==='direct'?'不使用滑轮：F=G，拉力向上，s=h（对照组）'
    :q.rig==='fixed'?'使用定滑轮：不省力，但拉力改向下，s=h'
    :'使用动滑轮：省一半力，拉力仍向上，但 s=2h 费距离';
  /* 状态栏按这一步该观察什么给，不提前把三条特点印成答案（先猜—记—自己写结论）。 */
  const note=['先测钩码重力 G，把装置与读数记进表。',
    '竖直匀速拉动，示数稳定才读 F 和拉力方向。',
    '用刻度尺量 h 与 s，再用承重绳段数核对一遍。',
    '换钩码个数重复实验，三组对照自己归纳；这里不印答案。'][['weigh','lift','distance','compare'].indexOf(q.step)]||'';
  const why=q.rig==='direct'?'直接提升没有滑轮，F 就等于 G。'
    :q.rig==='fixed'?'F 略大于 G 是绳与定滑轮间的摩擦。'
    :'F 略大于 G/2：绳轮摩擦和轮重。';
  const statusText=`${q.rigName}｜${q.stepName}。钩码重 G=${G} N，`
    +`测力计示数 F=${F} N，拉力方向${R.dir}，钩码上升 h=${h} cm，`
    +`测力计移动 s=${s} cm（数出 ${R.n} 段承重绳）。${note}${why}`
    +`要竖直匀速拉动，示数才稳定。${V.demo}`;
  /* 这一步器材摆在哪：weigh 只挂测力计，lift 钩码升到 h，distance 加刻度尺，
   * compare 加三组对照表。liftU 同时驱动钩码、绳端、测力计和轮转角，不各画一套。 */
  const si=['weigh','lift','distance','compare'].indexOf(q.step);
  const liftU=si>=1?1:0;
  /* 🔴 动画起点不许等于终点：① 只静止测重力，②③④ 都要竖直匀速拉动
     （③量 h/s、④换钩码做对照都要看着拉动过程），所以从「未提升」播到这一帧终态。
     canRun 由宿主 motion.enabled 读，静态步骤把运动按钮收起，不做假按钮。 */
  const canRun=si>=1;
  const from={liftU:0,showScale:false,showTable:false};
  const rig=Object.freeze({step:q.step,si,pulleyMode:q.rig,n,liftU,canRun,
    showScale:si>=2,showTable:si>=3,tool:V.tools[q.step],label,
    G,F,h,s,dir:R.dir,sMul:R.sMul,hookDir:R.dir,
    from:Object.freeze(from)});
  const curve=f85curve(vv=>vv,0,6);
  return Object.assign(Object.assign({},q),{G,F,h,s,n,dir:R.dir,sMul:R.sMul,
    fLess,sMore,dirChange,label,rig,recordOk:true,
    range:'',division:'',curve,
    geom:Object.assign({},V.geom,{rig:q.rig,step:q.step,load:G,F,h,s}),
    statusText,rule:F92_RULE.feature,textbook:F92_TEXTBOOK.feature,demo:V.demo});
}
function pulleyFeatureConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='pulleyFeature');
  return new Set(a.map(r=>r.rig)).size>=3&&new Set(a.map(r=>r.G)).size>=2;
}

/* 12.4 使用动滑轮是否省功：甲直接提升 W1=Gh，乙用动滑轮 W2=Fs */
const WORK_PULLEY_VIEW=Object.freeze({
  Gs:[2,4,6],h:0.1,friction:0.1,movingWeight:0.2,
  steps:{direct:'① 甲：测力计直接把钩码缓慢提升 h，W1=Gh',
    moving:'② 乙：加动滑轮把同样钩码提升相同 h，W2=Fs',
    calc:'③ 分别算两次拉力做的功',
    compare:'④ 比较 W2 与 W1，自己写是否省功'},
  tools:{direct:'弹簧测力计直接提升',moving:'动滑轮＋测力计竖直匀速提升',
    calc:'算 W1=Gh、W2=Fs',compare:'比较两次做功，找多做的原因'},
  geom:{ax:250,bx:680,beamY:150,wheelR:22,baseY:430,liftPx:60},
  demo:F92_DEMO
});
function workPulleyParams(p){
  p=p||{};const V=WORK_PULLEY_VIEW;
  const G=V.Gs.indexOf(num(p.G,0))>=0?num(p.G,2):2;
  const step=V.steps[p.step]?p.step:'direct';
  const movingWeight=f85clamp(num(p.movingWeight,V.movingWeight),0,2);
  return {kind:'workPulley',G,step,stepName:V.steps[step],movingWeight,duration:0};
}
function workPulleyFrame(p){
  const q=workPulleyParams(p),V=WORK_PULLEY_VIEW;
  const G=q.G,h=V.h,s=f85(2*h,2),F1=G,F2=f85((G+q.movingWeight)/2+V.friction,2);
  const W1=f85(F1*h,2),W2=f85(F2*s,2),extra=f85(W2-W1,2);
  const eta=f85(W1/Math.max(0.0001,W2),3);
  const label=`两次钩码都升高 ${h} m；W1=${W1} J，W2=${W2} J，`
    +`使用动滑轮多做 ${extra} J，η=W1/W2=${Math.round(eta*100)}%`;
  const si=['direct','moving','calc','compare'].indexOf(q.step);
  /* 状态栏按教材四步给：① 只报甲、② 再报乙、③ 算两次功、④ 才比较与找原因，
   * 不把「不省功」这个结论提前印出来。 */
  const note=[
    `甲直接提升 F1=${F1} N、s1=${h} m，W1=Gh=${W1} J（先记这一组）。`,
    `甲 W1=${W1} J；乙用动滑轮 F2=${F2} N、s2=2h=${s} m，W2=Fs=${W2} J。`,
    `W1=Gh=${W1} J（有用功），W2=Fs=${W2} J（总功）；W额=W2−W1=${extra} J，η=W1/W2=${Math.round(eta*100)}%。`,
    `${label}。多做的功用于克服动滑轮自重 ${q.movingWeight} N 与绳轮摩擦（示意）；使用任何机械都不省功。`
  ][si]||'';
  const statusText=`${q.stepName}。钩码重 G=${G} N、两次都上升 h=${h} m。${note}${V.demo}`;
  /* 教材「把同样的钩码缓慢提升相同的高度」：甲乙两幅终态钩码都在高处，
     不能让甲停在低位、乙在高位。①②各播一次提升过程；③④只算与比较，不动器材。 */
  const liftU=1,canRun=si<=1,mode=si===0?'direct':si===1?'moving':'both';
  const from={liftU:0,mode:si===1?'direct':mode,showW1:false,showW2:false,showCalc:false};
  const rig=Object.freeze({step:q.step,si,mode,liftU,canRun,
    showW1:si>=1,showW2:si>=2,showCalc:si>=2,
    tool:V.tools[q.step],label,G,F1,F2,h,s,W1,W2,extra,eta,
    from:Object.freeze(from)});
  const curve=f85curve(vv=>vv*h,0,6);
  return Object.assign(Object.assign({},q),{F1,F2,h,s,W1,W2,extra,eta,
    noSave:W2>W1,mode,rig,label,recordOk:true,
    geom:Object.assign({},V.geom,{step:q.step,G,W1,W2}),
    curve,statusText,rule:F92_RULE.work,textbook:F92_TEXTBOOK.work,demo:V.demo});
}
function workPulleyConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='workPulley');
  return a.some(r=>r.step==='direct')&&a.some(r=>r.step==='moving')
    &&new Set(a.map(r=>r.G)).size>=2;
}

/* 过程帧：只按当前这一步的 from→rig 插值，跑完与静态帧同态。
 * 钩码升 h、绳端走 s=n·h、轮转角按绳端累计弧长，都是同一份 liftU 推出，
 * 动画可以改画面坐标，不能改课本读数与状态栏。 */
function f92motionFrame(kind,p,u){
  const dur=f92motionDuration(kind);
  const uu=f85clamp(f85(num(u,0),3),0,dur),ph=f85(uu/dur,3);
  const frames={pulleyFeature:pulleyFeatureFrame,workPulley:workPulleyFrame};
  const base=(frames[kind]||pulleyFeatureFrame)(p);
  const R=base.rig,F=R.from,lerp=(a,b)=>f85(a+(b-a)*ph,3);
  const M={u:f85(uu,3),phase:ph,done:ph>=1,duration:dur,
    liftU:lerp(F.liftU,R.liftU)};
  if(kind==='pulleyFeature'){
    M.rig=Object.assign({},R,{liftU:M.liftU,
      showScale:!!(R.showScale&&ph>=0.7),showTable:!!R.showTable});
    M.ropeAng=f85(M.liftU*R.sMul*90,2);
  }else{
    M.rig=Object.assign({},R,{liftU:M.liftU,
      mode:ph>=0.5?R.mode:F.mode,
      showW1:!!(R.showW1&&ph>=0.55),showW2:!!(R.showW2&&ph>=0.7),
      showCalc:!!(R.showCalc&&ph>=0.7)});
    M.ropeAng=f85(M.liftU*180,2);
  }
  return Object.assign({},base,{motion:M});
}

/* ---------- 第九十三节：人教版 2024 九全 14.2《热机》两条课本演示 ----------
 * 〔教材规范性·人教版 2024 九全 14.2 图 14.2-2 与配套课件／教案／学案，多来源一致，强〕
 *   演示原文「在试管内装些水，用橡胶塞塞住管口，将水加热一段时间，观察现象」；
 *   现象「塞子冲出」「管口附近出现白雾／白气」；讨论「这个过程中不同形式能量之间转化的情况」。
 *   能量链：燃料的化学能 → 水和水蒸气的内能 → 塞子的机械能；结论「利用内能可以做功」，
 *   各种利用内能做功的机械叫热机，含蒸汽机、内燃机、汽轮机、喷气发动机。
 *   四冲程汽油机模型：汽缸、活塞、连杆、曲轴／飞轮、进气门、排气门、火花塞；
 *   吸气／压缩／做功／排气四冲程，压缩冲程机械能→内能，做功冲程内能→机械能且唯一对外做功，
 *   其余三冲程靠飞轮惯性；教材任务按「气阀开闭—活塞方向—能量变化」记录并比较汽油机／柴油机。
 * 〔厂商作品源码／经验总结·seesciencelab.com/heat-engine，中〕只借「机型切换」「暂停／下一冲程」
 *   「曲轴转角／飞轮转速」「四冲程表／机型对比表」「转速换算」「剖面与能量比例为示意说明」这些动作，
 *   不照搬 Canvas 单文件、判断冲程小测、热机效率实验室、改进措施勾选与网址分享。
 * 〔本项目工程判断·弱〕加热档、水量档、气泡／白雾粒子数、塞子飞行距离、气门升程、
 *   活塞与曲轴像素、缸内温度／压强条、能量流向比例都是课堂示意量，不是教材给的实测数据。
 * 规矩同前：规则帧给「这一帧器材摆在哪」，过程帧按 from→rig 插值并严格收敛，
 *   动画起点不许等于终点，画法只读不算。 */
const F93_TEXTBOOK=Object.freeze({
  steamPlug:'14.2《热机》图 14.2-2 演示：在试管内装些水，用橡胶塞塞住管口，'
    +'将水加热一段时间，观察现象，并讨论这个过程中不同形式能量之间转化的情况。'
    +'现象：水沸腾后塞子被冲出、管口附近出现「白气」；分析：燃料燃烧时放出的热量传给水和水蒸气，'
    +'塞子受到水蒸气的压力冲出去，水蒸气的内能转化为塞子的机械能。'
    +'结论「利用内能可以做功」；各种利用内能做功的机械叫热机，'
    +'蒸汽机、内燃机、汽轮机、喷气发动机都是热机。',
  heatEngine:'14.2《热机》四冲程汽油机与柴油机模型：汽油机主要结构是汽缸、活塞、连杆、'
    +'曲轴、进气门、排气门和火花塞；活塞从汽缸一端运动到另一端叫一个冲程。'
    +'一个工作循环有吸气、压缩、做功、排气四个冲程，活塞往复 2 次，曲轴（飞轮）转 2 圈，'
    +'对外做功 1 次；压缩冲程机械能转化为内能，做功冲程内能转化为机械能且是唯一对外做功的冲程，'
    +'其余三个冲程靠飞轮的惯性完成。教材要求按「气阀开闭—活塞方向—能量变化」记录，'
    +'并比较汽油机（火花塞、点燃式、吸入汽油和空气的混合物）与柴油机（喷油嘴、压燃式、只吸入空气）。'
});
const F93_RULE=Object.freeze({
  steamPlug:'加热使水的内能增加、温度升高并产生大量水蒸气，管内气压增大，'
    +'水蒸气膨胀对塞子做功把它推出管口；水蒸气对外做功后内能减小、温度降低，'
    +'遇冷液化成小水滴，所以管口的「白气」是小水滴、不是水蒸气（水蒸气无色透明看不见）。'
    +'能量链：燃料的化学能 → 水和水蒸气的内能 → 塞子的机械能。'
    +'〔教案·中〕试管口不能对着人，橡胶塞不要塞得太紧，避免气压过大使试管破裂。',
  heatEngine:'四冲程循环：气门开闭与活塞方向逐冲程配对；一个工作循环飞轮转 2 圈、'
    +'完成 4 个冲程、对外做功 1 次，所以每秒冲程数 = 飞轮每秒转数 × 2、'
    +'每秒做功次数 = 飞轮每秒转数 ÷ 2（先把 r/min 换成 r/s）。'
    +'〔厂商作品·中〕剖面尺寸、气门升程不按比例，按教材理想情况画；缸内温度／压强条只示意变化趋势。'
});
const F93_DEMO='课堂示意（剖面与尺寸不按比例、按教材理想情况画），不是教材给的实测数据';
const F93_MOTION_DURATION=Object.freeze({steamPlug:4.4,heatEngine:3.2});
function f93motionDuration(kind){return F93_MOTION_DURATION[kind]||3.2}

/* 14.2 图 14.2-2 加热橡胶塞封口的试管：水量 × 加热档 × 四步教材动作 */
const STEAM_PLUG_VIEW=Object.freeze({
  waters:{little:{name:'装少量水',mL:10,heatNeed:0.7},
    some:{name:'装些水（教材）',mL:20,heatNeed:1},
    much:{name:'装较多水',mL:30,heatNeed:1.3}},
  heats:{low:{name:'酒精灯小火',P:1},mid:{name:'酒精灯中火',P:2},high:{name:'酒精灯大火',P:3}},
  steps:{setup:'① 试管装些水，橡胶塞塞住管口，固定在铁架台上',
    heat:'② 用酒精灯加热一段时间，观察水沸腾',
    pop:'③ 塞子被冲出，管口出现「白气」',
    energy:'④ 讨论不同形式能量之间怎样转化'},
  tools:{setup:'试管、水、橡胶塞、铁架台',heat:'酒精灯加热',
    pop:'观察塞子冲出与管口白气',energy:'画能量链、自己写结论'},
  chain:['燃料的化学能','水和水蒸气的内能','塞子的机械能'],
  geom:{standX:150,standY:120,standH:330,tubeX:330,tubeY:250,tubeW:74,tubeL:220,
    lampX:330,lampY:448,plugFly:150},
  demo:F93_DEMO
});
const F93_STEP_ORDER=Object.freeze({setup:0,heat:1,pop:2,energy:3});
function steamPlugParams(p){
  p=p||{};const V=STEAM_PLUG_VIEW;
  const water=V.waters[p.water]?p.water:'some';
  const heat=V.heats[p.heat]?p.heat:'mid';
  const step=V.steps[p.step]?p.step:'setup';
  return {kind:'steamPlug',water,waterName:V.waters[water].name,
    heat,heatName:V.heats[heat].name,step,stepName:V.steps[step],duration:0};
}
function steamPlugFrame(p){
  const q=steamPlugParams(p),V=STEAM_PLUG_VIEW;
  const W=V.waters[q.water],H=V.heats[q.heat],si=F93_STEP_ORDER[q.step];
  /* 示意量：水量越多、火越小，加热到沸腾越慢；只用来给「相对快慢」，
     不冒充教材给的秒数或实测温度。 */
  const tPop=f85(4*W.heatNeed/H.P,2);
  const heatU=si>=1?1:0,popU=si>=2?1:0;
  const tempC=Math.round(20+80*heatU),pRel=heatU?f85(0.36+0.5*heatU,2):0;
  const bubbles=Math.round(2+10*heatU),mist=si>=2?9:0;
  /* 状态栏按这一步该观察什么给，不提前把「利用内能可以做功」印成答案。 */
  const note=[
    '先装水、塞住管口并固定好试管；试管口不能对着人，塞子不要塞得太紧。',
    `用${H.name}加热一段时间：水的内能增加、温度升高，沸腾后产生大量水蒸气，管内气压增大。`,
    '塞子「砰」的一声被冲出，管口附近出现「白气」；注意看清白气出现在管口外，不是水蒸气本身。',
    '沿「燃料的化学能 → 水和水蒸气的内能 → 塞子的机械能」讨论能量怎样转化，结论自己写。'
  ][si]||'';
  const statusText=`${q.stepName}。${q.waterName}、${q.heatName}；`
    +`加热到塞子冲出的相对快慢 ${tPop}（课堂示意，不是秒表实测）。${note}${V.demo}`;
  /* 这一帧器材摆在哪：加热步气泡逐帧增多，冲出步塞子沿管口方向飞出并出现白雾，
   * ④ 才把三段能量链摆出来让学生讨论。canRun 声明教材这一步真有动作。 */
  const canRun=si===1||si===2;
  const from=si===2
    ? Object.freeze({heatU:1,popU:0,bubbles:12,mist:0,plugU:0,tempC:100,pRel:0.86,chainOn:0,flameH:16})
    : Object.freeze({heatU:0,popU:0,bubbles:2,mist:0,plugU:0,tempC:20,pRel:0,chainOn:0,flameH:16});
  const rig=Object.freeze({step:q.step,si,water:q.water,heat:q.heat,
    waterName:q.waterName,heatName:q.heatName,tool:V.tools[q.step],
    heatU,popU,bubbles,mist,plugU:popU,tempC,pRel,
    flameH:si>=1?10+8*H.P:0,chainOn:si>=3?3:si>=2?2:0,
    canRun,tPop,chain:V.chain,from});
  const label=si>=3?'能量链三段都摆出来了，自己写「这个实验说明什么」'
    :si>=2?'塞子冲出，管口出现「白气」':si>=1?'加热中：水沸腾、气泡增多':'装好水、塞住管口';
  const curve=f85curve(vv=>vv,0,6);
  return Object.assign(Object.assign({},q),{bubbles,mist,tempC,pRel,tPop,heatU,popU,
    chain:V.chain,chainOn:rig.chainOn,label,rig,recordOk:true,curve,
    geom:Object.assign({},V.geom,{step:q.step,water:W.mL,heat:H.P}),
    statusText,rule:F93_RULE.steamPlug,textbook:F93_TEXTBOOK.steamPlug,demo:V.demo});
}
function steamPlugConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='steamPlug');
  return new Set(a.map(r=>r.step)).size>=3&&a.some(r=>r.step==='pop')
    &&(new Set(a.map(r=>r.water)).size>=2||new Set(a.map(r=>r.heat)).size>=2);
}

/* 14.2 汽油机和柴油机模型：机型 × 四冲程 × 飞轮转速 */
const HEAT_ENGINE_VIEW=Object.freeze({
  models:{petrol:{name:'汽油机（火花塞）',top:'火花塞',intake:'汽油和空气的混合物',
      fire:'点燃式：压缩冲程末火花塞产生电火花',compress:'压缩程度较小',eta:'约 20%～30%'},
    diesel:{name:'柴油机（喷油嘴）',top:'喷油嘴',intake:'空气',
      fire:'压燃式：喷油嘴喷出雾状柴油遇高温空气自燃',compress:'压缩程度较大',eta:'约 30%～45%'}},
  strokes:{intake:{name:'吸气冲程',in:'打开',out:'关闭',piston:'向下',energy:'—',work:false,
      note:'进气门打开、排气门关闭，活塞向下运动，吸入工作物质。'},
    compression:{name:'压缩冲程',in:'关闭',out:'关闭',piston:'向上',energy:'机械能 → 内能',work:false,
      note:'两个气门都关闭，活塞向上压缩气体，压强增大、温度升高；靠飞轮惯性完成。'},
    power:{name:'做功冲程',in:'关闭',out:'关闭',piston:'向下',energy:'内能 → 机械能',work:true,
      note:'燃料燃烧产生高温高压燃气，推动活塞向下对外做功；四个冲程里只有它对外做功。'},
    exhaust:{name:'排气冲程',in:'关闭',out:'打开',piston:'向上',energy:'—',work:false,
      note:'排气门打开、进气门关闭，活塞向上把废气排出汽缸；靠飞轮惯性完成。'}},
  order:['intake','compression','power','exhaust'],
  rpms:[600,1200,1800,2400],
  geom:{cx:330,cy:250,cylW:150,cylTop:150,cylBottom:360,pistonH:26,
    crankY:430,crankR:34,flyX:330,flyY:430,flyR:40},
  demo:F93_DEMO
});
function heatEngineParams(p){
  p=p||{};const V=HEAT_ENGINE_VIEW;
  const model=V.models[p.model]?p.model:'petrol';
  /* 控件键是 step（画面步骤条也点它），stroke 只是同一帧里的别名；
     先认 step 才不会让旧 stroke 盖住刚换的那一冲程。 */
  const stroke=V.strokes[p.step]?p.step:V.strokes[p.stroke]?p.stroke:'intake';
  const rpm=V.rpms.indexOf(num(p.rpm,0))>=0?num(p.rpm,1800):1800;
  return {kind:'heatEngine',model,modelName:V.models[model].name,
    stroke,step:stroke,strokeName:V.strokes[stroke].name,
    stepName:V.strokes[stroke].name,rpm,duration:0};
}
function heatEngineFrame(p){
  const q=heatEngineParams(p),V=HEAT_ENGINE_VIEW,S=V.strokes[q.stroke],MO=V.models[q.model];
  const si=V.order.indexOf(q.stroke);
  const rps=f85(q.rpm/60,2),strokesPerSec=f85(rps*2,2),workPerSec=f85(rps/2,2);
  /* 一个冲程曲轴转半圈：静止帧落在该冲程末（(i+1)·180°），过程帧从 i·180° 播到它。 */
  const crankAngle=(si+1)*180,flyAngle=crankAngle;
  const pistonU=S.piston==='向下'?1:0;
  const valveIn=S.in==='打开',valveOut=S.out==='打开';
  const spark=q.model==='petrol'&&q.stroke==='power';
  const spray=q.model==='diesel'&&q.stroke==='power';
  /* 温度／压强条只示意变化趋势：压缩末升高、做功初最高，数值不冒充实测。 */
  const gasT=q.stroke==='compression'?0.75:q.stroke==='power'?1:q.stroke==='exhaust'?0.45:0.25;
  const gasP=q.stroke==='compression'?0.7:q.stroke==='power'?1:q.stroke==='exhaust'?0.3:0.2;
  const note=`${S.note}${q.stroke==='intake'?'这一机型吸入的是'+MO.intake+'。':''}`
    +`${q.stroke==='power'?'点火方式：'+MO.fire+'。':''}`;
  const statusText=`${q.modelName}｜${q.stepName}。进气门${S.in}、排气门${S.out}，`
    +`活塞${S.piston}运动，能量转化 ${S.energy}${S.work?'（唯一对外做功的冲程）':'（靠飞轮惯性完成）'}。`
    +`曲轴转角 ${crankAngle}°；飞轮 ${q.rpm} r/min = ${rps} r/s，每秒 ${strokesPerSec} 个冲程、`
    +`对外做功 ${workPerSec} 次。${note}${V.demo}`;
  const canRun=true;
  const from=Object.freeze({pistonU:1-pistonU,crankAngle:si*180,flyAngle:si*180,
    valveLift:1,showFire:false,gasT:q.stroke==='power'?0.75:0.25,
    gasP:q.stroke==='power'?0.7:0.2,showTable:false});
  const rig=Object.freeze({step:q.stroke,si,model:q.model,modelName:q.modelName,
    top:MO.top,intakeName:MO.intake,fireName:MO.fire,compressName:MO.compress,etaName:MO.eta,
    strokeName:S.name,inValve:S.in,outValve:S.out,pistonDir:S.piston,energyText:S.energy,
    work:S.work,pistonU,valveIn,valveOut,valveLift:1,spark,spray,crankAngle,flyAngle,
    gasT,gasP,rpm:q.rpm,rps,strokesPerSec,workPerSec,
    tool:S.name+'：看气门、活塞方向、能量转化',canRun,showTable:true,
    label:`${q.modelName} · ${S.name}`,from});
  const curve=f85curve(vv=>vv,0,6);
  return Object.assign(Object.assign({},q),{strokeName:S.name,inValve:S.in,outValve:S.out,
    pistonDir:S.piston,energyText:S.energy,work:S.work,rps,strokesPerSec,workPerSec,
    crankAngle,flyAngle,spark,spray,gasT,gasP,label:rig.label,rig,recordOk:true,curve,
    geom:Object.assign({},V.geom,{stroke:q.stroke,model:q.model,rpm:q.rpm}),
    statusText,rule:F93_RULE.heatEngine,textbook:F93_TEXTBOOK.heatEngine,demo:V.demo});
}
function heatEngineConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='heatEngine');
  return new Set(a.map(r=>r.stroke)).size>=4&&new Set(a.map(r=>r.model)).size>=2;
}

/* 过程帧：只按当前这一步的 from→rig 插值，跑完与静态帧同态。
 * 试管页的加热、塞子冲出与内燃机页四个冲程都由同一份 rig 驱动画面坐标，
 * 课本读数、状态栏与记录表一律不改。 */
function f93motionFrame(kind,p,u){
  const dur=f93motionDuration(kind);
  const uu=f85clamp(f85(num(u,0),3),0,dur),ph=f85(uu/dur,3);
  const frames={steamPlug:steamPlugFrame,heatEngine:heatEngineFrame};
  const base=(frames[kind]||heatEngineFrame)(p);
  const R=base.rig,F=R.from,lerp=(a,b)=>f85(a+(b-a)*ph,3);
  const M={u:f85(uu,3),phase:ph,done:ph>=1,duration:dur};
  if(kind==='steamPlug'){
    M.rig=Object.assign({},R,{heatU:lerp(F.heatU,R.heatU),popU:lerp(F.popU,R.popU),
      plugU:lerp(F.plugU,R.plugU),bubbles:Math.round(lerp(F.bubbles,R.bubbles)),
      mist:Math.round(lerp(F.mist,R.mist)),tempC:Math.round(lerp(F.tempC,R.tempC)),
      pRel:lerp(F.pRel,R.pRel),flameH:lerp(F.flameH,R.flameH),
      chainOn:ph>=0.85?R.chainOn:Math.min(R.chainOn,Math.floor(ph*3))});
    M.heatU=M.rig.heatU;M.popU=M.rig.popU;
  }else{
    M.rig=Object.assign({},R,{pistonU:lerp(F.pistonU,R.pistonU),
      crankAngle:lerp(F.crankAngle,R.crankAngle),flyAngle:lerp(F.flyAngle,R.flyAngle),
      valveLift:lerp(F.valveLift,R.valveLift),gasT:lerp(F.gasT,R.gasT),gasP:lerp(F.gasP,R.gasP),
      showFire:!!((R.spark||R.spray)&&ph>=0.05),showTable:true});
    M.pistonU=M.rig.pistonU;M.crankAngle=M.rig.crankAngle;
  }
  return Object.assign({},base,{motion:M});
}

/* ---------- 第八十六节：五套教材测量实验的「过程帧」 ----------
 * 静止时宿主不调这里，画法读原来的静态帧（40 张截图与既有判据一字不变）；
 * 点「开始实验」后由逐帧运动层按 u 调它，动态量全部由同一份物理规则推出，
 * 画法只读不算。所有过程档位都是课堂示意，沿用 F85_DEMO 标注。 */
const F85_MOTION_DURATION=Object.freeze({
  speedMeasure:5,temperatureMeasure:3.2,balanceMeasure:2.6,massVolume:3.6,densityMeasure:3.0
});
function f85motionDuration(kind,p){
  /* 1.4 的演示时长就是全程时间 t1：小车滑完、停表走到 t1 才停，秒针与时间同源 */
  if(kind==='speedMeasure')return Math.max(1,f85(num(p&&p.t1,5),1));
  return F85_MOTION_DURATION[kind]||3;
}
function f85motionFrame(kind,p,u){
  const dur=f85motionDuration(kind,p);
  const uu=f85clamp(f85(num(u,0),3),0,dur),ph=f85(uu/dur,3);
  const frames={speedMeasure:speedMeasureFrame,temperatureMeasure:temperatureMeasureFrame,
    balanceMeasure:balanceMeasureFrame,massVolume:massVolumeFrame,densityMeasure:densityMeasureFrame};
  const base=(frames[kind]||speedMeasureFrame)(p);
  const M={u:f85(uu,3),phase:ph,done:ph>=1,duration:dur};
  if(kind==='speedMeasure'){
    /* 与静态帧同一条从静止匀加速式子 s(u)=s1·(u/t1)²，不另画一条假曲线。
       教材分三次测：全程与上半段从顶端放车，下半段让小车从中点开始。 */
    const end=Math.max(0.2,base.t),tNow=f85(end*ph,2);
    const sNow=f85(base.s1/100*Math.pow(tNow/Math.max(0.01,base.t1),2),3);
    const k=f85(base.s2/Math.max(1,base.s1),3);
    M.carFrom=base.segment==='lower'?k:0;
    M.carTo=base.segment==='upper'?k:1;
    const span=Math.max(0.01,M.carTo-M.carFrom);
    M.carU=f85clamp(f85((sNow-M.carFrom*base.s1/100)/(span*base.s1/100),3),0,1);
    M.liveT=tNow;M.clock=tNow;M.sNow=f85(sNow*100,1);
  }else if(kind==='temperatureMeasure'){
    /* 液柱从估测值趋近测量读数：与静态帧的「等示数稳定」曲线同一条指数式 */
    const est=base.estimate,final=base.readout;
    M.liveReadout=ph>=1?final:f85(final-(final-est)*Math.exp(-uu/0.9),1);
    M.stable=ph>=0.75;
  }else if(kind==='balanceMeasure'){
    /* 🔴 第八十八节：这一步放的是哪一步的教材动作，就播哪一步的器材过程。
     * 一放看落稳、二拨看游码回零、三调看螺母调平、四称看上物上码横梁偏、
     * 五读看游码滑到读数刻度、六整看砝码归盒；横梁倾角收敛到静态帧 rig.tilt，
     * 跑完那一帧与静止态完全同一套器材状态。示意量沿用 F85_DEMO。 */
    const R=base.rig,F=R.from,si=R.si;
    const lerp=(a,b)=>f85(a+(b-a)*ph,2);
    /* 倾角从这一步的起点收敛到终态：空盘时不能凭空先斜一大截，
     * 四称要等物体和砝码上盘后横梁才按质量差逐渐偏过去。 */
    const conv=1-Math.exp(-uu*1.6)*(1-ph);
    const baseT=F.tilt+(R.tilt-F.tilt)*conv;
    const osc=(F.tilt-R.tilt)*0.35*Math.exp(-uu*1.4)*Math.cos(uu*7.5)*(1-ph);
    const shake=2.2*Math.sin(uu*8)*Math.exp(-uu*1.6)*(1-ph)*(si>=3?1:0.4);
    M.tilt=f85clamp(f85(baseT+osc+shake,2),-14,14);
    M.pointer=f85(lerp(F.pointer,R.pointer)+(M.tilt-baseT)/14*6,2);
    M.rider=lerp(F.riderAt,R.riderAt);
    /* 四称是「放上物体和砝码」，0.12 相位内上盘；六整是取下，稍后再收。 */
    const sw=R.hasObject&&!F.hasObject?0.12:(si===5?0.4:0.55);
    const load=R.hasObject===F.hasObject?R.hasObject:(ph>=sw?R.hasObject:F.hasObject);
    M.rig={step:R.step,si,tilt:M.tilt,pointer:M.pointer,riderAt:M.rider,
      hasObject:load,hasWeights:load,
      weightCount:load?f85clamp(Math.round(lerp(F.weightCount,R.weightCount)),1,4):0,
      nut:lerp(F.nut,R.nut),boxOpen:!!(R.boxOpen&&ph>=0.6),
      tool:R.tool,toolNote:R.toolNote,label:R.label};
  }else if(kind==='massVolume'){
    /* 教材「逐块算 m/V 再描点连线」：点按块数出现，连线按同一相位生长 */
    M.shown=Math.min(base.raw.length,Math.floor(ph*base.raw.length+1e-6)+1);
    M.lineU=ph;
  }else if(kind==='densityMeasure'){
    /* 🔴 第九十一节：盐水仍是「倒进量筒液面上升」；小石块按当前教材那一步
     * 播它自己的器材动作（称质量／装水读 V1／细线浸没读 V2／算 ρ），
     * 不再让圆形石块从烧杯横飞到量筒。四步终态与静态 rig 完全同态。 */
    if(base.sample==='brine'){
      M.fill=f85(base.V/100*ph,3);
      M.stoneY=f85(ph,3);
    }else{
      const R=base.rig,F=R.from;
      const lerp=(a,b)=>f85(a+(b-a)*ph,3);
      M.rig={step:R.step,sample:R.sample,brine:false,from:R.from,
        stoneU:lerp(F.stoneU,R.stoneU),levelAt:lerp(F.levelAt,R.levelAt),
        /* V1 起始液面线在石块开始浸没时就要看得见，才能对照液面从 V1 升到 V2 */
        showV1Mark:!!R.showV1Mark,showCube:!!(R.showCube&&ph>=0.55),
        thread:!!R.thread,V1:R.V1,V2:R.V2,
        cubeSide:R.cubeSide,cubeV:R.cubeV,label:R.label};
      M.fill=f85(M.rig.levelAt/100,3);
      M.stoneU=M.rig.stoneU;
      M.stoneY=f85clamp(M.stoneU-1,0,1);
    }
  }
  return Object.assign({},base,{motion:M});
}

/* ---------- 第八十七节：人教版 2024 八下 7.1《力》两条教材演示 ---------- */
const F87_TEXTBOOK=Object.freeze({
  magnet:'图 7.1-4 小铁球受到磁体的作用：① 小铁球静止在水平桌面上，磁体靠近时由静止开始运动；'
    +'② 让小铁球从斜面上滚下，沿着它的运动方向放一个磁体，速度变大；'
    +'③ 在它运动路径的侧旁放一个磁体，运动方向发生改变。物体运动快慢或方向改变，都是运动状态发生了变化。',
  bottle:'用厚玻璃瓶、带有细玻璃管的橡胶塞和水证明玻璃瓶可发生微小形变：瓶内盛满水、瓶口塞严；'
    +'用手挤压瓶壁，观察细玻璃管中水柱的变化；玻璃管内升起水柱。'
    +'瓶子的微小形变肉眼看不清，靠细管液柱把它放大显示（转换法）。'
});
const F87_RULE=Object.freeze({
  magnet:'磁体对铁球的吸引力随距离增大而减小〔本项目工程判断·示意〕，由 F∝1/r² 逐帧积分得到速度与方向；'
    +'无磁体那一组作对照，画面只给现象不印结论。',
  bottle:'挤压使瓶内容积产生微小变化 ΔV〔示意〕，细管液柱 h=ΔV/S；管越细 S 越小、h 越大，'
    +'这就是把看不见的微小形变放大成看得见的液柱（转换法）；没塞严时液柱不升。'
});
const F87_DEMO=F85_DEMO;

/* 7.1 图 7.1-4：三种教材场景 + 一组无磁体对照；用像素坐标做课堂示意逐帧积分。 */
const MAGNET_BALL_VIEW=Object.freeze({
  scenes:{rest:{name:'① 静止小铁球＋磁体靠近'},front:{name:'② 磁体放在运动方向（正前方）'},
    side:{name:'③ 磁体放在路径侧旁'}},
  magnets:{none:{name:'✗ 不放磁体（对照）',k:0},weak:{name:'磁体弱（示意）',k:0.65},
    strong:{name:'磁体强（示意）',k:1.3}},
  geom:{x0:170,y0:400,slopeX:60,slopeY:500,deskX:140,deskW:700,
    magnetFront:[720,400],magnetSide:[520,250],magnetHalfW:28,ballR:14,
    v0:118,K:1.5e7,mass:1,dt:0.02},
  duration:3.6,demo:F87_DEMO
});
function magnetBallParams(p){
  p=p||{};const V=MAGNET_BALL_VIEW;
  const scene=V.scenes[p.scene]?p.scene:'front';
  const magnet=V.magnets[p.magnet]?p.magnet:'strong';
  return {kind:'magnetBall',scene,sceneName:V.scenes[scene].name,
    magnet,magnetName:V.magnets[magnet].name,k:V.magnets[magnet].k,duration:V.duration};
}
function magnetBallFrame(p,u){
  const q=magnetBallParams(p),V=MAGNET_BALL_VIEW,G=V.geom;
  const T=V.duration,uu=u==null?T:f85clamp(f85(num(u,0),3),0,T);
  const mag=q.magnet==='none'?null:(q.scene==='side'?G.magnetSide:G.magnetFront);
  const dt=G.dt;
  /* 同一份积分算到任意时刻：静止帧算到 T，过程帧算到 u；
   * 对照组的差别只来自「有没有磁体」这一个量，不另写一套运动。 */
  function integrate(until){
    let x=G.x0,y=G.y0,vx=q.scene==='rest'?0:G.v0,vy=0,fx=0,fy=0;
    const steps=Math.round(until/dt),trail=[[f85(x,1),f85(y,1)]];
    for(let i=0;i<steps;i++){
      if(mag){
        const dx=mag[0]-x,dy=mag[1]-y,r=Math.sqrt(dx*dx+dy*dy)||1;
        const r2=Math.max(900,r*r),F=G.K*q.k/r2,a=F/G.mass;
        fx=f85(a*dx/r,3);fy=f85(a*dy/r,3);
        vx+=fx*dt;vy+=fy*dt;
      }
      x+=vx*dt;y+=vy*dt;
      /* 球被吸到磁体前就停在这一帧：正前方／静止球按 x 停、侧旁按到磁体的距离停。
       * 教材要的是「由静止开始运动」「速度变大」「方向改变」，不是穿过磁体再倒着跑或绕到磁体背后。 */
      if(mag&&q.scene!=='side'&&x>=mag[0]-G.magnetHalfW-G.ballR){
        x=mag[0]-G.magnetHalfW-G.ballR;trail.push([f85(x,1),f85(y,1)]);break}
      if(mag&&q.scene==='side'
        &&Math.hypot(mag[0]-x,mag[1]-y)<G.magnetHalfW+G.ballR){
        trail.push([f85(x,1),f85(y,1)]);break}
      if(x>G.deskX+G.deskW||x<G.deskX-30||y<160||y>470)break;
      if(i%4===0)trail.push([f85(x,1),f85(y,1)]);
    }
    let rx=G.x0,rvx=q.scene==='rest'?0:G.v0;
    for(let i=0;i<steps;i++){rx+=rvx*dt}
    const sp=f85(Math.sqrt(vx*vx+vy*vy),1),an=f85(Math.atan2(vy,vx)*180/Math.PI,1);
    const rs=f85(Math.abs(rvx),1);
    return {x:f85(x,1),y:f85(y,1),vx:f85(vx,1),vy:f85(vy,1),fx,fy,
      speed:sp,angle:an,trail,refX:f85(rx,1),refSpeed:rs,
      speedUp:f85(sp-rs,1),turn:f85(Math.abs(an),1)};
  }
  const fin=integrate(T),cur=uu>=T?fin:integrate(uu);
  const {speed,angle,refSpeed,speedUp,turn}=fin;
  const M={u:f85(uu,3),phase:f85(uu/T,3),done:uu>=T,duration:T,
    x:cur.x,y:cur.y,vx:cur.vx,vy:cur.vy,fx:cur.fx,fy:cur.fy,
    speed:cur.speed,angle:cur.angle,trail:cur.trail,refX:cur.refX,
    refSpeed:cur.refSpeed,speedUp:cur.speedUp,turn:cur.turn,
    /* 终态量只给读数卡：动画期间课本读数与状态栏不变（第八十六节规矩）。 */
    finalSpeed:speed,finalAngle:angle,finalSpeedUp:speedUp,finalTurn:turn};
  const statusText=q.sceneName+'；'+q.magnetName+'。'
    +(q.magnet==='none'?'没有磁体时小球保持原来的运动情况（对照组）。'
      :q.scene==='side'?'磁体在路径侧旁，小铁球边前进边向磁体一侧偏转。'
      :q.scene==='front'?'磁体在运动方向上，小铁球越靠近磁体速度越大。'
      :'磁体靠近静止的小铁球，小铁球由静止开始运动。')
    +'画面按 F∝1/r² 逐帧积分给出速度与方向，只给现象；'
    +'运动状态为什么算改变、说明力起了什么作用，请在第 ③ 步自己写。';
  return Object.assign({},q,fin,{recordOk:q.magnet!=='none',
    geom:Object.assign({},G,{scene:q.scene,magnet:q.magnet,mag,ballR:G.ballR}),
    statusText,rule:F87_RULE.magnet,textbook:F87_TEXTBOOK.magnet,
    /* u==null 是静止态：一帧只算一份，且静止态不带过程量（第八十六节零退化规矩）。 */
    demo:V.demo,motion:u==null?null:M});
}
function magnetBallConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='magnetBall');
  return new Set(a.filter(r=>r.recordOk).map(r=>r.scene)).size>=3
    &&a.some(r=>r.magnet==='none');
}

/* 7.1 挤压玻璃瓶看细管液柱（转换法）：h=ΔV/S，管越细升得越高；没塞严不升。 */
const BOTTLE_DEFORM_VIEW=Object.freeze({
  presses:{none:{name:'不挤压（对照）',p:0},light:{name:'轻压瓶壁',p:1},hard:{name:'用力挤压瓶壁',p:2}},
  tubes:{thin:{name:'细玻璃管（教材装置）',S:0.34},thinner:{name:'更细的玻璃管（对照）',S:0.20}},
  seals:{tight:{name:'橡胶塞塞严',ok:1},loose:{name:'✗ 没塞严（对照）',ok:0}},
  /* 整套装置收在步骤条(68–96)与状态栏(496+)之间：细管顶 110、瓶底 450，
   * 液柱刻度与「液柱/示意格」标注都不压步骤条，瓶底文字也不压状态栏。 */
  geom:{bx:300,by:230,bw:220,bh:220,tubeX:404,tubeTop:110,tubeBottom:230,
    tubeW:14,hMax:118,waterTop:258},
  /* cv 取 10：让四组教材对照的液柱都落在细玻璃管 120 格画面内，
   * 不被 hMax 截断，h=ΔV/S 才与画面、读数卡三处同源。 */
  cv:10,duration:3.2,demo:F87_DEMO
});
function bottleDeformParams(p){
  p=p||{};const V=BOTTLE_DEFORM_VIEW;
  const press=V.presses[p.press]?p.press:'hard';
  const tube=V.tubes[p.tube]?p.tube:'thin';
  const seal=V.seals[p.seal]?p.seal:'tight';
  return {kind:'bottleDeform',press,pressName:V.presses[press].name,pv:V.presses[press].p,
    tube,tubeName:V.tubes[tube].name,S:V.tubes[tube].S,
    seal,sealName:V.seals[seal].name,sealed:!!V.seals[seal].ok,duration:V.duration};
}
function bottleDeformFrame(p,u){
  const q=bottleDeformParams(p),V=BOTTLE_DEFORM_VIEW;
  const T=V.duration,uu=u==null?T:f85clamp(f85(num(u,0),3),0,T);
  const dV=f85(V.cv*q.pv,2),S=q.S;
  const h=q.sealed?f85clamp(f85(dV/S,1),0,V.geom.hMax):0;
  /* 教材动作是「用手挤压瓶壁 → 细管里水柱升起」：0→0.8T 挤压渐强、液柱升到 h，
   * 之后保持住，跑完那一帧与静止态同一根液柱，读数卡和画面不打架。 */
  const pressEnd=T*0.8;
  const full=1-Math.exp(-pressEnd/0.55);
  const hLive=uu<pressEnd?f85(h*(1-Math.exp(-uu/0.55))/full,1):h;
  const squeeze=uu<pressEnd?f85clamp((1-Math.exp(-uu/0.55))/full,0,1):1;
  const M={u:f85(uu,3),phase:f85(uu/T,3),done:uu>=T,duration:T,
    hLive,squeeze,pressing:uu<pressEnd};
  const statusText=q.pressName+'；'+q.tubeName+'；'+q.sealName+'。'
    +(q.sealed?(q.pv?'瓶壁受挤压，瓶内容积变小，细管中液柱升起 '+h+'（示意格）；'
        +'同样挤压下管越细，液柱越高 —— 看不见的微小形变被放大成看得见的液柱。'
        :'没有挤压，细管液柱不升（对照组）。')
      :'橡胶塞没塞严，挤压时细管液柱不升，这一组不能用来说明形变。')
    +'瓶子形变与液柱格数都是课堂示意量；力能让物体发生形变这个结论请在第 ③ 步自己写。';
  return Object.assign({},q,{dV,h,recordOk:q.sealed&&q.pv>0,
    geom:Object.assign({},V.geom,{press:q.press,tube:q.tube,seal:q.seal,h,hMax:V.geom.hMax}),
    statusText,rule:F87_RULE.bottle,textbook:F87_TEXTBOOK.bottle,
    demo:V.demo,motion:u==null?null:M});
}
function bottleDeformConclusionReady(rec){
  const a=(rec||[]).filter(r=>r&&r.kind==='bottleDeform');
  const good=a.filter(r=>r.recordOk);
  return new Set(good.map(r=>r.press)).size>=2&&new Set(good.map(r=>r.tube)).size>=2
    &&a.some(r=>r.seal==='loose');
}
function f87motionDuration(kind){
  return kind==='magnetBall'?MAGNET_BALL_VIEW.duration:BOTTLE_DEFORM_VIEW.duration;
}

function solve(kind,p){
  p=p||{};
  /* 第九十七节：第二十章 11 课走同一份 emFrame，不在这个大 switch 里再堆 11 个 case。 */
  if(EM_KINDS.includes(kind))return emSolve(kind,p);
  /* 第九十九节：第十章三课走同一份 b99Frame，不在大 switch 里再堆 3 个 case。 */
  if(B99_KINDS.includes(kind))return b99Solve(kind,p);
  /* 第一百节：第二十一章四课走同一份 i100Frame，不在大 switch 里再堆 4 个 case。 */
  if(I100_KINDS.includes(kind))return i100Solve(kind,p);
  /* 第一百二十七节：15 课统一读 f127Frame，不在 switch 另算。 */
  if(F127_KINDS.includes(kind))return f127Solve(kind,p);
  const V={};
  let text='',verdict='',ok=false;
  switch(kind){
    /* 九全 14.2 两条课本演示：solve 只把同一帧搬进读数区，不另算一套。 */
    case 'steamPlug':{
      const q=steamPlugFrame(p);Object.assign(V,q);
      text=`${q.stepName}。${q.waterName}、${q.heatName}；加热相对快慢 ${q.tPop}（示意）。${q.demo}`;
      verdict='把装水、加热、塞子冲出、讨论能量转化四步各记一组，再改水量或火焰档做几组，'
        +'自己写「这个实验说明什么、白气是什么」；这里不代你写答案。';
      ok=true;break;
    }
    case 'heatEngine':{
      const q=heatEngineFrame(p);Object.assign(V,q);
      text=`${q.modelName}｜${q.strokeName}。进气门${q.inValve}、排气门${q.outValve}，`
        +`活塞${q.pistonDir}，${q.energyText}；飞轮 ${q.rpm} r/min，`
        +`每秒 ${q.strokesPerSec} 个冲程、做功 ${q.workPerSec} 次。${q.demo}`;
      verdict='把汽油机与柴油机各自四个冲程按「气阀开闭—活塞方向—能量变化」各记一组，'
        +'自己写「哪个冲程对外做功、其余靠什么完成、两种机型哪里不同」；这里不代你写答案。';
      ok=true;break;
    }
    /* 八下 12.3／12.4 两条课本演示：solve 只把同一帧搬进读数区，不另算一套。 */
    case 'pulleyFeature':{
      const q=pulleyFeatureFrame(p);Object.assign(V,q);
      text=`${q.rigName}；${q.stepName}。G=${q.G} N，F=${q.F} N，拉力${q.dir}，`
        +`h=${q.h} cm，s=${q.s} cm（${q.n} 段承重绳）。${q.demo}`;
      verdict='把不使用滑轮、定滑轮、动滑轮三组各记一组，换钩码个数再做几组，'
        +'自己写「省不省力、改不改方向、费不费距离」；这里不代你写答案。';
      ok=true;break;
    }
    case 'workPulley':{
      const q=workPulleyFrame(p);Object.assign(V,q);
      text=`${q.stepName}。甲 W1=Gh=${q.W1} J，乙 W2=Fs=${q.W2} J，`
        +`多做 ${q.extra} J，η=${Math.round(q.eta*100)}%。${q.demo}`;
      verdict='甲乙两次都各记一组，再改钩码重或动滑轮重做几组，'
        +'自己写「使用动滑轮省不省功、为什么」；这里不代你写答案。';
      ok=true;break;
    }
    /* 八下 7.1 两条教材演示：solve 只把同一帧搬进读数区，不另算一套。 */
    case 'magnetBall':{
      const q=magnetBallFrame(p);Object.assign(V,q);
      text=`${q.sceneName}；${q.magnetName}。当前速度 ${q.speed}（示意单位）、与无磁体对照差 ${q.speedUp}，方向偏 ${q.turn}°。${q.demo}`;
      verdict='把静止球、正前方磁体、侧旁磁体三种情景各做一组，再加一组不放磁体的对照，自己写「什么叫运动状态改变、力起了什么作用」；这里不代你写答案。';
      ok=true;break;
    }
    case 'bottleDeform':{
      const q=bottleDeformFrame(p);Object.assign(V,q);
      text=`${q.pressName}；${q.tubeName}；${q.sealName}。细管液柱 ${q.h}（示意格），瓶内容积变化 ${q.dV}（示意）。${q.demo}`;
      verdict='把不同挤压程度、不同粗细的细管各做一组，再加一组没塞严的对照，自己写「为什么细管液柱能说明瓶子发生了形变」；这里不代你写答案。';
      ok=true;break;
    }
    /* 八上 1.1 两个教材实验：solve 只把内核那一帧搬进读数区，不另算一套。 */
    case 'rulerMeasure':{
      const q=rulerMeasureFrame(p);
      Object.assign(V,q);
      text=`${q.objectName}；${q.divisionName}；${q.stepName}。`
        +`${q.diffText}；这一组记录「${q.readingText}」。${q.errorKind}。`
        +`${q.reduceNote}。${q.demo}`;
      verdict='把不同分度值、放法、视线与重复次数的记录凑齐，自己写「刻度尺要怎么用、读数要读到哪一位、误差和错误有什么不同」；这里不代你写答案。';
      ok=q.recordOk;break;
    }
    case 'stopwatchMeasure':{
      const q=stopwatchMeasureFrame(p);
      Object.assign(V,q);
      text=`${q.actionName}；${q.taskName}；按停时刻 ${q.t.toFixed(1)} s（课堂示意）。`
        +`小盘 ${q.minute} min，${q.halfText}，大表盘 ${q.secShown.toFixed(1)} s，`
        +`读数 ${q.display}${q.showReading?'':'（这一按还没到第三步，先按教材顺序做）'}。`
        +`${q.errorKind}。停表分度值 ${q.bigDivision} s，不需要估读。${q.demo}`;
      verdict='把一按、二停、三读、四归零都做过，再测脉搏 10 次与正常行走 20 步，自己写「停表怎么读、半分钟怎么判断、为什么测多步再除」；这里不代你写答案。';
      ok=q.canRead;break;
    }
    /* 第八十五节五套教材测量实验：solve 只把内核那一帧搬进读数区，不另算一套。 */
    case 'speedMeasure':{
      const q=speedMeasureFrame(p);Object.assign(V,q);
      text=`${q.metalName}；${q.segmentName}：s=${q.s} cm，t=${q.t} s，v=${q.v} m/s。`
        +`全程 v1=${q.v1}、上半段 v2=${q.v2}、下半段 v3=${q.v3}（m/s）。${q.biasText}。${q.demo}`;
      verdict='把全程、上半段、下半段各记一组，再做一组计时错误对照，自己比一比各段速度、说清计时偏差怎样影响结果；这里不代你写答案。';
      ok=q.recordOk;break;
    }
    case 'temperatureMeasure':{
      const q=temperatureMeasureFrame(p);Object.assign(V,q);
      text=`${q.waterName}：估测 ${q.estimate} ℃，测量 ${q.readout} ℃`
        +`${q.unit==='with'?' ℃':''}；估测与示意真值差 ${q.estimateGap} ℃。${q.errorKind}。`
        +`分度值 ${q.division} ℃，不用估读，数值和单位都要写。${q.demo}`;
      verdict='冷水、温水、热水各测一组并先估后测，再故意碰底／斜视／漏单位做几组错误对照，自己写温度计的使用要点；这里不代你写答案。';
      ok=q.recordOk;break;
    }
    case 'balanceMeasure':{
      const q=balanceMeasureFrame(p);Object.assign(V,q);
      text=`${q.objectName}；${q.stepName}。砝码 ${q.weights} g、游码 ${q.rider} g，`
        +`读得 ${q.measured} g${q.balanced?'，横梁已水平平衡':'，横梁未平衡'}。`
        +`液体差值法：${q.cupWaterM} − ${q.cupM} = ${q.liquidMass} g。${q.errorKind}。${q.demo}`;
      verdict='测两种固体、再用空杯与杯加水各记一组做差值法，还要故意做一次不规范操作作对照，自己写天平的用法；这里不代你写答案。';
      ok=q.recordOk;break;
    }
    case 'massVolume':{
      const q=massVolumeFrame(p);Object.assign(V,q);
      text=`${q.materialName}${q.pieceName}：V=${q.v} cm³，m=${q.m} g，`
        +`m/V=${q.ratio==null?'（体积为零不取比值）':q.ratio+' g/cm³'}。`
        +`教材要求逐块算比值、再以 V 为横轴 m 为纵轴描点连线。${q.demo}`;
      verdict='铝块与其它物质各测至少三块、逐块算 m/V，再看两条描点连线的斜率，自己写同种物质和不同物质的差别；这里不代你写答案。';
      ok=q.v>0;break;
    }
    case 'densityMeasure':{
      const q=densityMeasureFrame(p);Object.assign(V,q);
      text=`${q.sampleName}；${q.stepName}。`
        +(q.sample==='brine'
          ?`m=m1−m2=${q.m} g，V=${q.V} cm³`
          :`m=${q.m} g，V=V2−V1=${q.V} cm³`)
        +`，ρ=${q.rho} g/cm³。${q.errorKind}。${q.demo}`;
      verdict='盐水用差值法、小石块用排水法各记一组，再做量筒俯视／仰视和顺序错误的对照，自己写为什么教材要这样排顺序；这里不代你写答案。';
      ok=q.recordOk;break;
    }
    /* 四个新章实验：读数区／画面／记录表都读同一份内核结果，
     * text 只讲这一组测到了什么，不把规律写成现成答案。 */
    /* 用户指定的《流体压强与流速的关系》这一页：一只杯子、孔高固定、
     * 只调液面高度。读数区／画面／记录表都读同一份 jetFrame() 结果；
     * text 只写这一组的条件与要做什么，绝不把落点 R 或规律先印出来。 */
    case 'fluidFlow':{
      const q=jetFrame(Object.assign({},p,{cups:1}),JET_VIEW.duration);
      const c=q.cups[0];
      Object.assign(V,q,{level:c.H,cupCount:1});
      text=`一只杯子，孔离桌面 ${Math.round(q.holeH*100)} cm 且始终不变（控制变量）；`
        +`这一组液面高度 ${Math.round(c.H*100)} cm、孔上方水深 ${Math.round(c.h*100)} cm、`
        +`孔处液体压强 ${c.press} Pa。孔现在塞着塞子，点「拔塞放水」再拿桌面刻度尺量水落在哪里。`
        +`${q.observe}〔拓展·理想化〕孔口流速与射程不是初中课标要求，也不是实测值。`
        +`注意这一页属 9.2 液体压强，教材 9.4 是另一条探究路径，别把两节写混。`;
      verdict='把每一组的液面高度和量到的落点记下来，改高度再做几组，自己写一条能解释这些落点的规律；这里不代你写答案。';
      ok=true;break;
    }
    /* 三杯教师版：同一个 JET 规则，只是 p.cups=3。交付界面不再引用这个
     * 键，保留在内核供教师版／拓展主题复用，公式不另写一套。 */
    case 'jetFlow':{
      const q=jetFrame(Object.assign({},p,{cups:3}),JET_VIEW.duration);
      Object.assign(V,q,{focus:tc(num(p.focus,3),1,3),cupCount:3});
      /* text 里只写「这一组的条件 + 要做什么」，不把三杯落点先列出来：
       * 落点是学生放完水自己拿刻度尺量的量，提前印出来＝替他填好记录表。 */
      text=`三杯的孔离桌面都是 ${Math.round(q.holeH*100)} cm（控制变量），液面高度 `
        +`${q.levels.map(x=>Math.round(x*100)).join(' / ')} cm；`
        +`三只孔都塞着塞子，点「开始放水」同时拔掉，再用刻度尺量三股水落在哪里。`
        +`${q.observe}〔拓展·理想化〕孔口流速与射程不是初中课标要求，也不是实测值。`;
      verdict='把每只杯子的液面高度和落点记下来，改高度再做几组，自己写一条能解释这些落点的规律；这里不代你写答案。';
      ok=true;break;
    }
    case 'melting':{
      const q=thermalFrame('melting',p,THERMAL_VIEW.duration,THERMAL_VIEW.duration);
      Object.assign(V,q);
      text=`${q.materialName}，水浴加热功率 ${q.power} W、样品 ${q.mass} kg；`
        +`第 ${q.t} min 温度 ${q.T} ℃、状态「${q.state}」。`
        +`〔工程约定〕课堂 1 秒代表教材 1 分钟，功率／比热／潜热是示意取值。`;
      verdict='把两种样品按分钟记下的温度描成曲线，自己写一条能解释两条曲线差别的规律；这里不代你写答案。';
      ok=true;break;
    }
    case 'boiling':{
      const q=thermalFrame('boiling',p,THERMAL_VIEW.duration,THERMAL_VIEW.duration);
      Object.assign(V,q);
      text=`${q.pressureName}，水量 ${q.mass} kg、加热功率 ${q.power} W；`
        +`第 ${q.t} min 温度 ${q.T} ℃、${q.state}，${q.bubble}。`
        +`〔工程约定〕沸点档位是课堂示意，不是精密相图。`;
      verdict='把不同气压下按分钟记下的温度描成曲线，自己写沸腾前后温度怎样变、沸点跟什么有关；这里不代你写答案。';
      ok=true;break;
    }
    case 'evaporation':{
      const q=thermalFrame('evaporation',p,THERMAL_VIEW.duration,THERMAL_VIEW.duration);
      Object.assign(V,q);
      text=`液温 ${q.temp} ℃、表面积 ${q.area}（相对）、表面空气流速 ${q.wind}（相对）；`
        +`第 ${q.t} min 剩余液体 ${q.remaining} kg、液温 ${q.T} ℃。`
        +`〔工程约定〕蒸发速率与汽化吸热系数为课堂示意取值。`;
      verdict='每次只改一个量，把几组对照记齐，自己写一条能解释蒸发快慢和液温变化的规律；这里不代你写答案。';
      ok=true;break;
    }

    case 'specificHeat':{
      const q=specificHeatFrame(p,INNER_VIEW.heat.duration,INNER_VIEW.heat.duration);
      Object.assign(V,q);
      text=`${q.sceneName}：水 ${q.waterMass} kg、干沙 ${q.sandMass} kg，初温都是 ${q.T0} ℃，`
        +`两杯吸收功率都是 ${q.power} W；第 ${q.time} 课堂秒水 ${q.waterT} ℃、干沙 ${q.sandT} ℃。`
        +`〔课堂示意〕${q.note}；干沙 840 J/(kg·℃) 是教学选值，不是实测。`;
      verdict='把三种对照各记几组，自己写一条能解释两杯温升差别的规律；这里不代你写答案。';
      ok=true;break;
    }
    case 'thermalMotion':{
      const q=thermalMotionFrame(p,INNER_VIEW.motion.duration,INNER_VIEW.motion.duration);
      Object.assign(V,q);
      text=`${q.sceneName}：A 组 ${q.temps[0]} ℃、B 组 ${q.temps[1]} ℃，两组同体积同粒子数、`
        +`相同随机初态；此刻右半区金色粒子 A ${q.countA}/${q.goldTotal}、B ${q.countB}/${q.goldTotal}。`
        +`〔课堂示意〕${q.note}；代表速率比 ${q.speedRatio} 属拓展·理想化。`;
      verdict='把不同温度、隔板在不在的几组记齐，自己写粒子的运动和扩散跟什么有关；这里不代你写答案。';
      ok=true;break;
    }

    case 'cupDrops':{
      const q=phaseDemoFrame('cupDrops',p,PHASE_VIEW.duration,PHASE_VIEW.duration);
      Object.assign(V,q);
      text=`同样多的一杯${q.waterName}（${q.waterT} ℃），杯口盖${q.plateName}（${q.plateT} ℃）；`
        +`看玻璃片下表面出现多少小水珠。水蒸气是看不见的，看得见的是小水珠。`
        +`〔课堂示意〕水珠颗数不是实测值。${PHASE_DEMO_RULE}`;
      verdict='把不同玻璃片下的水珠记成几组对照，自己写水蒸气在什么条件下变成小水珠；这里不代你写答案。';
      ok=true;break;
    }
    case 'paperPot':{
      const q=phaseDemoFrame('paperPot',p,PHASE_VIEW.duration,PHASE_VIEW.duration);
      Object.assign(V,q);
      text=`纸锅里${q.water?'装了 '+q.mass+' kg 水':'没装水'}，火力 ${q.power} W，`
        +`火苗${q.flameHigh?'烧到水面以上的纸':'只烧到水面以下贴着水的纸'}；`
        +`这一刻水温 ${q.Tw} ℃、纸锅最高温 ${q.paperT} ℃、${q.state}。`
        +`〔教案·中〕纸的着火点约 183 ℃、水沸点约 100 ℃；纸温曲线是课堂示意。`;
      verdict='把不同摆法各记一组，自己写纸锅为什么有的会烧、有的不会；这里不代你写答案。';
      ok=true;break;
    }
    case 'alcoholCool':{
      const q=phaseDemoFrame('alcoholCool',p,PHASE_VIEW.duration,PHASE_VIEW.duration);
      Object.assign(V,q);
      text=`${q.alcohol?q.spreadName:'玻璃泡上不涂酒精'}，${q.fanName}；`
        +`这一刻温度计 ${q.T} ℃、酒精剩余 ${q.remain} kg、${q.state}。`
        +`〔课堂示意〕蒸发速率与汽化吸热系数与《影响蒸发快慢的因素》共用同一份，不是实测值。`;
      verdict='把「涂／不涂」「扇／不扇」几组对照记齐，自己写温度计读数怎么变、为什么；这里不代你写答案。';
      ok=true;break;
    }
    case 'sublimation':{
      const q=sublimationFrame(p,SUBLIMATION_VIEW.duration,SUBLIMATION_VIEW.duration);
      Object.assign(V,q);
      text=`${q.stageName}：接触温度 ${q.bathT} ℃，碘熔点 ${q.meltPoint} ℃`
        +`（〔教材练习参考答案·中〕），${q.belowMelt?'低于':'高于'}熔点；`
        +`此刻紫色碘蒸气 ${q.vapor}、内壁固态碘 ${q.crystal}、底部液态碘 ${q.liquid}，${q.heat}。`
        +`${q.state}。〔课堂示意〕蒸气与晶体相对量不是实测值。${SUBLIMATION_RULE}`;
      verdict='把热水、凉水、酒精灯直接加热三组都记下后自己写：为什么教材用热水而不用酒精灯，'
        +'中间有没有出现液态碘，升华和凝华各是吸热还是放热；这里不代你写答案。';
      ok=true;break;
    }
    case 'gravityLab':{
      const q=gravityLabParams(p);
      Object.assign(V,q);
      /* 教材要求「自己算 G/m 再描点」：这里只给测到的 m 和 G，
       * 不把 G/m=9.8 这类答案印在读数区／画面／记录表里。 */
      text=`${q.count} 个 50 g 钩码共 ${q.m} kg，${q.placeName}上测力计静止时示数 ${q.reading} N；`
        +`G/m 请自己用记下的 m 和 G 算，再描点看图。${GRAVITY_RULE}`;
      verdict=q.valid
        ?'请用自己记下的几组 m、G 描点看图，并写一条能解释数据的规律；这里不代你写答案。'
        :q.reason;
      ok=q.valid;break;
    }
    /* 🔴 名字不能叫 'inertia'：那是文件末尾「小车 a=f/m 减速」的旧 kind，
     * 元件 cart.solveKind 和 _test_mechanics_engine.js 都在用。同名 case 会让
     * 前一个 break 掉后面的，小车的「质量真的进 a=f/m」被新实验无声劫持。 */
    case 'inertiaLab':{
      const q=inertiaParams(p);
      Object.assign(V,q);
      text=`${q.surfaceName}表面 μ=${q.mu}，小车到达水平面速度 ${q.v0} m/s（同一高度滑下）；`
        +`减速度 a=μg=${q.a} m/s²，滑行 ${q.sMax} m 后停下。${INERTIA_RULE}`;
      verdict='把三种表面的滑行距离都记下来，自己写「阻力越小越怎样」，再推理阻力为零时会如何；这里不代你写答案。';
      ok=true;break;
    }
    case 'gravity':{
      const m=num(p.mass),w=gravity(m,p.g);
      V.G=w;V.m=m;
      text=`质量 ${m} kg 的物体重力 ${w} N`;
      ok=true;break;
    }
    case 'density':{
      const m=num(p.mass),vol=num(p.volume),rho=density(m,vol);
      V.rho=rho;V.m=m;V.V=vol;
      text=`密度 ρ=m/V=${m} kg ÷ ${vol} m³ = ${rho} kg/m³`;
      ok=true;break;
    }
    case 'balance2':{
      /* 旧调用（引擎单测、自由搭建元件属性）传的是 {a,b} 两个力对象，
       * 保持原样；新实验页传的是装置参数，走同一份 twoForceBalance()。 */
      if(p.a&&p.b){
        const r=twoForceBalance(p.a,p.b);
        Object.assign(V,r);
        const names={sameBody:'同一物体',equal:'大小相等',opposite:'方向相反',collinear:'作用在同一直线'};
        text='二力平衡需同时满足：'+Object.keys(names).map(k=>names[k]).join('、');
        verdict=r.balanced?'两力平衡':'还差：'+r.missing.map(k=>names[k]).join('、');
        ok=r.balanced;break;
      }
      const q=balance2Params(p);
      Object.assign(V,q);
      /* 只给本组的力与放手后的现象，不把「同体等大反向共线」这条结论印出来。 */
      text=`左边 ${q.n1} 个、右边 ${q.n2} 个 50 g 钩码，F1=${q.F1} N、F2=${q.F2} N；`
        +`放手后：${q.motion}。${BALANCE2_RULE}`;
      verdict=q.valid
        ?'把每个动作少掉的那个条件记下来，自己归纳二力平衡要同时满足哪几条；这里不代你写答案。'
        :q.reason;
      ok=q.valid;break;
    }
    case 'frictionLab':{
      const q=frictionLabParams(p);
      Object.assign(V,q);
      text=`本组 ${q.surfaceName}、木块 ${q.mass} kg + ${q.weights} 个砝码，压力 N=${q.N} N；`
        +`水平匀速拉动时测力计示数 ${q.reading} N。${FRICTION_LAB_RULE}`;
      verdict=q.valid
        ?'两组对照各做一遍、结论自己写：分别说清改的是哪个量、示数怎么变；这里不代你写答案。'
        :q.reason;
      ok=q.valid;break;
    }
    case 'friction':{
      // 元件和实验台统一用 surface 传接触面材质（registry 的 props 也是 surface）
      const mat=p.surface!=null?p.surface:p.material;
      const mu=mat!=null?frictionCoefficient(mat):num(p.mu,0.3);
      const N=num(p.normal,gravity(num(p.mass)));
      const r=frictionFactors(mu,N,p.speed,p.area);
      Object.assign(V,r);V.mu=mu;V.N=N;V.surface=mat||'wood';
      text=`滑动摩擦力 f=μN=${mu}×${N} N = ${r.f} N；与速度、接触面积无关`;
      ok=true;break;
    }
    case 'pressure':{
      const F=num(p.force,gravity(num(p.mass))),S=num(p.area),pv=pressure(F,S);
      V.F=F;V.S=S;V.p=pv;
      text=`压强 p=F/S=${F} N ÷ ${S} m² = ${pv} Pa`;
      ok=true;break;
    }
    case 'liquidPressure':{
      // 实验台/元件统一用 depth 传深度，兼容 h
      const hh=p.depth!=null?p.depth:p.h;
      const pv=liquidPressure(num(p.rho),num(hh),p.g);
      const st=liquidPressureSteps(num(p.rho),num(hh),num(p.tubeRho,MANO_TUBE_RHO),p.g);
      // 读数区只显示前 3 个数字：按「这一组要记的量」排，别把 ρ液、h 这类
      // 控件上已经看得见的值占满位置，反而把 Δh 挤掉。
      V.p=pv;V.dhCm=st.dhCm;V.rho=num(p.rho);V.h=num(hh);V.tubeRho=st.tubeRho;
      V.g=st.g;V.seal=p.seal||'good';
      text=`液体压强 p=ρgh=${num(p.rho)}×${st.g}×${num(hh)} = ${pv} Pa；同深度各方向相等`;
      ok=true;break;
    }
    case 'atmosPressure':{
      const F=torricelliFrame(p);
      // 读数区前 3 个数字＝「测出来的 p₀ / 竖直高度差 / 柱长」，正好是记录表要记的；
      // 不能把课本常量 101300 摆在第一个，学生改倾角后读数区纹丝不动。
      V.pMeasured=F.pMeasured;V.h=F.h;V.colLen=F.colLen;V.p0=F.p0;
      V.tilt=F.tilt;V.tiltMax=F.tiltMax;V.tubeLen=F.tubeLen;
      V.lift=F.lift;V.mouthDepth=F.mouthDepth;
      V.valid=F.valid?1:0;V.full=F.full?1:0;V.air=F.air?1:0;V.hole=F.hole?1:0;
      text=`p₀=ρ${F.fluid==='water'?'水':'汞'}gh=${F.rho}×${F.g}×${F.h} = ${F.pMeasured} Pa；`
        +`柱长 L=h/cosθ=${F.colLen} m，竖直高度差 ${F.h} m`;
      verdict=F.verdict;ok=F.valid;break;
    }
    case 'waterTricks':{
      const st=waterInit(p),L=waterLevels(st);
      V.scene=p.scene||'siphon';V.broken=L.broken?1:0;
      if(p.scene==='paper'){
        // 覆杯页读数区给的是这一页真正测的三个压强，不能残留两杯的液面差／水量。
        const H=paperHold(st);
        V.pDown=H.pDown;V.pUp=H.pUp;V.net=H.net;V.hCup=H.hCup;
        text='覆杯实验：杯内水柱压强小于外界大气压，纸片被托住';
      }else{
        V.diff=L.diff;V.surfL=L.surfL;V.surfR=L.surfR;
        text=p.scene==='linked'?'连通器：同种液体静止时各容器液面相平'
          :`虹吸：两液面高度差 ${L.diff} px（示意），由高液面流向低液面`;
      }
      ok=true;break;
    }
    case 'buoyancy':{
      const Fb=buoyancy(num(p.rho),num(p.V),p.g),Gw=num(p.weight,gravity(num(p.mass)));
      const st=floatState(Fb,Gw);
      V.Fb=Fb;V.G=Gw;V.state=st;
      text=`浮力 F浮=ρ液gV排=${num(p.rho)}×10×${num(p.V)} = ${Fb} N；重力 ${Gw} N`;
      verdict=`物体${st}`;ok=st!=='下沉';break;
    }
    case 'lever':{
      const t1=leverTorque(num(p.F1),num(p.l1)),t2=leverTorque(num(p.F2),num(p.l2));
      const bal=leverBalance(t1,t2);
      V.t1=t1;V.t2=t2;V.balanced=bal;
      V.F2Needed=num(p.l2)>0?round(t1/num(p.l2),4):0;
      text=`力矩：动力 ${num(p.F1)} N × ${num(p.l1)} m = ${t1}；阻力 ${num(p.F2)} N × ${num(p.l2)} m = ${t2}`;
      verdict=bal?'杠杆平衡':'不平衡，需调力或力臂';ok=bal;break;
    }
    case 'pulley':{
      const n=Math.max(1,num(p.n,2)),Gw=num(p.load),Gd=num(p.movingWeight);
      const F=pulleyForce(Gw,n,Gd),eta=pulleyEfficiency(Gw,p.F||F,n);
      V.n=n;V.F=F;V.eta=eta;
      text=`${n} 段绳承担：拉力 F=(${Gw}+${Gd})/${n} = ${F} N；机械效率 η=${Math.round(eta*100)}%`;
      ok=true;break;
    }
    case 'speed':{
      const v=speed(num(p.distance),num(p.time));V.v=v;
      text=`平均速度 v=s/t=${num(p.distance)} m ÷ ${num(p.time)} s = ${v} m/s`;
      ok=true;break;
    }
    case 'newton2':{
      const a=acceleration(num(p.force),num(p.mass));V.a=a;
      text=`加速度 a=F/m=${num(p.force)} N ÷ ${num(p.mass)} kg = ${a} m/s²`;
      ok=true;break;
    }
    case 'spring':{
      // 伸长量用 extension，绝不能用 x —— x 是画布横坐标，撞名会把像素当米
      const ext=p.extension!=null?p.extension:p.x;
      const F=springForce(num(p.k),ext);V.F=F;V.k=num(p.k);V.extension=num(ext);
      text=`弹力 F=kx=${num(p.k)} N/m × ${num(ext)} m = ${F} N`;
      ok=true;break;
    }
    case 'reading':{
      // 有钩码挂上来时，示数由挂接决定；没挂就用元件自己的读数
      const attached=p.attached!=null?num(p.attached):null;
      const rd=attached!=null?attached:num(p.reading),lim=num(p.range,5);
      // 人教版八下 7.2：示数＝整刻度值＋小格数×分度值。分度值不能只写在属性栏，
      // 要进表盘小格数、进读数区。量程÷分度值＝小格数，太密时按画面限到 60 格，
      // 并如实给出限幅后每小格代表多少牛，不拿 0.2 N 冒充 0.125 N。
      const dv=Math.max(0.05,num(p.division,0.2));
      const ticks=Math.max(5,Math.min(60,Math.round(lim/dv)));
      const perTick=round(lim/ticks,4),grids=Math.round(Math.abs(rd)/dv);
      V.reading=rd;V.range=lim;V.over=Math.abs(rd)>lim;V.attached=attached;
      V.division=dv;V.ticks=ticks;V.perTick=perTick;V.grids=grids;
      const scale=`量程 ${lim} N ÷ 分度值 ${round(dv,4)} N = ${ticks} 小格`
        +`（画面每小格 ${perTick} N），示数约 ${grids} 小格`;
      text=V.over?`示数 ${rd} N 超过量程 ${lim} N，要换表；${scale}`
        :(attached!=null?`测力计挂着钩码，总重 ${rd} N，示数 ${rd} N；${scale}`
        :`弹簧测力计示数 ${rd} N；${scale}`);
      verdict=V.over?'超量程':'正常';ok=true;break;
    }
    case 'length':{
      V.length=num(p.length);V.division=num(p.division,0.01);
      // 人教版八上 1.1：分度值决定读数能精确到哪一位，估读到它的下一位。
      // 以前只把 division 复读一遍，尺上刻度永远 10 条线，等于假参数。
      const dv=Math.max(0.0001,V.division||0.01);
      const realMinor=Math.max(1,Math.round((V.length/10)/dv)),minor=Math.min(12,realMinor);
      const ds=String(round(dv,6)),dot=ds.indexOf('.');
      const dec=dot<0?0:ds.length-dot-1,unit=dv/10;
      // 估读示例不许超出这把尺的量程；画面画不下时明确写「应多少格、只画多少格」。
      const sample=Math.min(0.346,V.length*0.8);
      const est=(Math.round(sample/unit)*unit).toFixed(Math.min(4,dec+1));
      V.minor=minor;V.realMinor=realMinor;V.estimate=est;
      const grid=realMinor>minor
        ?`每大格应 ${realMinor} 小格（画面只画 ${minor} 格示意，别按画面数格读数）`
        :`每大格 ${minor} 小格`;
      text=`刻度尺量程 ${V.length} m，分度值 ${ds} m，${grid}，`
        +`读数要估读到分度值下一位：同一段 ${round(sample,6)} m 应记作 ${est} m`;
      ok=true;break;
    }
    case 'time':{
      V.time=num(p.time);V.division=0.1;
      // 机械停表＝小盘分针＋大盘秒针，分度值 0.1 s；以前只写「读数 8 s」，
      // 把一个双表盘量具讲成了电子秒表。
      const min=Math.floor(V.time/60),sec=round(V.time-min*60,2);
      V.minute=min;V.second=sec;
      text=`停表读数 ${V.time} s（${min} 分 ${sec} 秒）；分度值 0.1 s，机械停表＝小盘分针＋大盘秒针`;
      ok=true;break;
    }
    case 'energy':{
      const Ek=kineticEnergy(num(p.mass),num(p.speed)),Ep=potentialEnergy(num(p.mass),num(p.height),p.g);
      V.Ek=Ek;V.Ep=Ep;V.E=Ek+Ep;
      text=`动能 ${Ek} J + 重力势能 ${Ep} J = 机械能 ${V.E} J；质量越大、速度越大，动能越大`;
      ok=true;break;
    }
    case 'kinetic':{
      /* 教材主结论只作定性比较；v / Ek / s 是标了「拓展」的理想化估算。
       * 前三个数值给读数区：质量、释放高度、木块被推距离（转换法要看的量）。 */
      const P=kineticParams(p);
      V.m=P.mg;V.h=P.hcm;V.s=P.sCm;V.f=P.f;
      V.v=P.v;V.Ek=P.Ek;V.aBlock=P.aBlock;V.blockMass=P.mb;
      V.overrun=P.overrun;V.sRaw=P.sRawCm;
      text=`钢球 ${P.mg} g 从 ${P.hcm} cm 处由静止滚下。转换法：木块被推动 ${P.sCm} cm；`
        +`〔拓展·理想化〕到达水平面 v≈${P.v} m/s、Ek≈${P.Ek} J、木块阻力 f=${P.f} N。`
        +(P.overrun?` 理论应推 ${P.sRawCm} cm，已超出 100 cm 轨道，本组不能拿来比较。`:'');
      /* 这里也不留现成答案：以前正常情况写「质量相同时速度越大动能越大…」，
       * 宿主一旦把 verdict 拼进状态栏，就等于替学生做完「基于证据得出结论」。
       * 现在只给方法提示，答案一律由学生在右侧第 ③ 步自己写。 */
      verdict=P.overrun?'木块滑出 100 cm 轨道，量不到 s：调小钢球质量／释放高度，或调大阻力后重做。'
        +'真实实验还能换更长的木板或更重的木块；本课件轨道固定 100 cm，只能调前三项'
        :'请用记下的两组数据自己写结论：同一钢球改高度看速度的影响，同一高度换钢球质量看质量的影响；这里不代你写答案。';
      ok=true;break;
    }
    case 'energySkate':{
      const F=skateFrame(p,0,SKATE_VIEW.duration),S=skateParams(p);
      V.h=F.h;V.v=F.v;V.E=F.Etotal;V.Ek=F.Ek;V.Ep=F.Ep;V.Q=F.Q;
      V.m=S.m;V.mu=S.mu;V.preset=S.preset;V.track=SKATE_TRACKS[S.preset].name;
      text=`${SKATE_TRACKS[S.preset].name}：从高处放手，高度降低、速度变大（重力势能→动能）；`
        +`再上坡，速度变小、高度升高（动能→重力势能）。摩擦系数 μ=${S.mu}，`
        +`有摩擦时一部分机械能变成内能，滑板会越滑越低、最后停下。`
        +`〔拓展·理想化〕起点高度 ${F.h} m，总能量 ${F.Etotal} J`
        +`（动能 ${Number(F.Ek).toFixed(1)} J＋势能 ${Number(F.Ep).toFixed(1)} J＋热量 ${Number(F.Q).toFixed(1)} J）。`;
      verdict='请用记录的数据自己说：只有动能和势能相互转化时机械能总量怎样；摩擦变大后机械能去哪了。这里不代你写答案。';
      ok=true;break;
    }
    case 'springDrop':{
      const F=springFrame(p,0,SPRING_VIEW.duration),K=springKeyPoints(p);
      V.xCm=F.xCm;V.v=F.v;V.E=F.ETotal;V.Ek=F.Ek;V.EpG=F.EpG;V.EpE=F.EpE;
      V.k=F.k;V.m=F.m;V.hCm=F.hCm;V.xEq=K.xEq;V.xMax=K.xMax;V.bottomed=K.bottomed;
      text=`小球从离弹簧原长端 ${F.hCm} cm 处由静止下落：先自由下落，接触弹簧后弹簧被压缩、`
        +`弹力变大，到最低点速度为零、形变最大，再被弹回去（动能⇄弹性势能）。`
        +`〔拓展·理想化〕平衡位置 x₀=mg/k=${K.xEq} m，最大压缩 Δx=${K.xMax} m，`
        +`三段能量 ½mv²＋mg(y+Δx)＋½kx²＝${F.ETotal} J，初中不作定量要求。`
        +(K.bottomed?` 注意：理论需要压缩 ${K.xMax} m，但本装置最多只能压 ${K.maxComp} m，`
          +`球会压到底并撞到装置最短长度；这里按理想弹性挡板原速弹回〔拓展·理想化〕，`
          +`真实器材会损失能量。这组数据不能拿来守恒比较，请调大 k 或调小质量／释放高度。`:'');
      verdict=K.bottomed?'这组参数压到底、超出装置量程：数据无效，先调大劲度系数或减小释放高度／质量再跑。'
        :'请用记录的数据自己说：下落、压缩、反弹三段里，动能、重力势能、弹性势能分别怎么变。这里不代你写答案。';
      ok=true;break;
    }
    case 'work':{
      const Wv=work(num(p.force),num(p.distance)),P=power(Wv,num(p.time));
      V.W=Wv;V.P=P;
      text=`功 W=Fs=${num(p.force)}×${num(p.distance)} = ${Wv} J；功率 P=W/t=${P} W`;
      ok=true;break;
    }
    case 'inclineEff':{
      /* 教材四个测量量 G/h/F/s 先摆出来，W有、W总、W额、η 都由它们算。
       * 忽快忽慢时 ok=false 只是标记这一组不能记，公式本身照样给，便于讲原因。 */
      const q=inclineEffParams(p);
      Object.assign(V,q);
      text=`W有=Gh=${q.G}×${q.h}=${q.Wh} J；W总=Fs=${q.F}×${q.s}=${q.Wt} J；`
        +`W额=W总−W有=${q.We} J；η=${q.eta}%。${INCLINE_RULE}`;
      verdict=q.uniform
        ?'请用自己记下的几组数据说清倾角和接触面分别怎样影响效率；这里不代你写答案。'
        :'人教版八下 12.4：必须沿斜面匀速拉动、拉力与斜面平行，测力计示数才稳定；忽快忽慢这一组不能记录。';
      ok=q.uniform;break;
    }
    case 'inertia':{
      // 阻力越小，速度减小得越慢，运动得越远；不受力将匀速直线运动。
      // 有阻力时按牛顿第二定律 a=f/m 减速：同样阻力下质量越大惯性越大、滑得越远。
      // 以前只读 resistance，小车注册了 mass 却完全不进读数，改 0.5→2 kg 一点反应没有。
      const r=num(p.resistance),m=Math.max(0.05,num(p.mass,0.5)),v0=num(p.speed,2);
      V.resistance=r;V.mass=m;V.speed=v0;
      V.a=r>0?round(r/m,4):0;
      V.distance=r>0?round(v0*v0*m/(2*r),2):null;
      text=r<=0
        ?`阻力为 0：小车永远做匀速直线运动（牛顿第一定律）；质量 ${m} kg 只影响有阻力时减速的快慢`
        :`质量 ${m} kg、阻力 ${r} N：减速度 a=f/m=${V.a} m/s²，同样初速 ${v0} m/s 滑行 ${V.distance} m；`
          +`阻力越小或质量越大都滑得越远，比较表面粗糙程度时要保持小车质量相同（控制变量）`;
      verdict=r<=0?'理想情况：匀速直线运动':'阻力越小，运动越远';ok=true;break;
    }
    default:
      text='未知实验类型：'+kind;
  }
  return {kind:kind,values:V,text:text,verdict:verdict,ok:ok};
}

const MechanicsEngine={G,SURFACES,gravity,density,pressure,liquidPressure,buoyancy,
  FLOW_RULE,FLOW_VIEW,flowParams,flowConclusionReady,
  JET_RULE,JET_VIEW,jetParams,jetFrame,jetConclusionReady,
  THERMAL_RULE,THERMAL_VIEW,THERMAL_KINDS,thermalParams,thermalPoint,thermalFrame,
  boilingPointKPa,thermalHeat,thermalBath,
  INNER_ENERGY_KINDS,INNER_ENERGY_RULE,INNER_VIEW,
  specificHeatParams,specificHeatStopTimes,specificHeatDuration,specificHeatPoint,specificHeatFrame,specificHeatConclusionReady,
  motionRng,motionSpeed,motionReflect,thermalMotionParams,thermalMotionFrame,thermalMotionConclusionReady,
  PHASE_DEMO_KINDS,PHASE_DEMO_RULE,PHASE_VIEW,phaseDemoParams,phaseDemoPoint,phaseDemoFrame,phaseDemoConclusionReady,
  SUBLIMATION_KINDS,SUBLIMATION_RULE,SUBLIMATION_VIEW,sublimationParams,sublimationPoint,
  sublimationFrame,sublimationConclusionReady,
  thermalConclusionReady,
  frictionCoefficient,friction,frictionFactors,floatState,floatForces,floatStep,
  FLOAT_RULE,FLOAT_CONTINUE,FLOAT_VIEW,floatConfig,floatEquilibrium,inLiquid,immersedFraction,
  spongeDent,manometerDelta,manometerHeight,manometerGrids,MANO_TUBE_RHO,PX_PER_M,
  PRESSURE_GEOM,pressureGeom,pressureContact,
  LIQUID_RULE,PROBE_DIRS,probeDir,probeBulge,manometerDeltaWithSeal,liquidPressureSteps,
  ATMOS_G,ATMOS,ATMOS_RULE,torricelliFrame,
  WATER_RULE,WATER_SCENE_RULE,waterRuleFor,WATER_VIEW,PAPER_VIEW,waterLevels,waterStep,paperStep,paperHold,waterInit,
  uniformFromRest,accelFromForce,
  leverTorque,leverBalance,leverTilt,LEVER_MAX_TILT,
  LEVER_SCALE,LEVER_RULE,leverSnapArm,leverLocalArm,
  pulleyForce,pulleyEfficiency,speed,acceleration,kineticEnergy,potentialEnergy,
  KINETIC_RULE,KINETIC_VIEW,kineticParams,kineticFrame,kineticContrast,
  kineticSpeedCurve,kineticConclusionReady,KINETIC_RECORD_RULE,kineticTrialCheck,
  ENERGY_RULE,SKATE_VIEW,SKATE_TRACKS,skateTrackY,skateTrackH,skateTrackSlope,
  skateParams,skateFrame,SPRING_VIEW,SPRING_LIMIT_RULE,springParams,springPeriod,springKeyPoints,springFrame,
  springInit,springStep,springStateAt,springFrameFromState,
  work,power,springForce,twoForceBalance,solve,
  BALANCE2_RULE,BALANCE2_VIEW,BALANCE2_NAMES,balance2Params,balance2Frame,balance2ConclusionReady,
  FRICTION_LAB_RULE,FRICTION_LAB_VIEW,frictionLabParams,frictionLabFrame,frictionLabConclusionReady,
  INCLINE_RULE,INCLINE_VIEW,inclineEffAngle,inclineEffParams,inclineEffGeometry,
  inclineEffPoint,inclineEffFrame,inclineEffConclusionReady,
  GRAVITY_RULE,GRAVITY_VIEW,gravityLabParams,gravityLabConclusionReady,
  INERTIA_RULE,INERTIA_VIEW,INERTIA_DEMOS,INERTIA_QUICK,INERTIA_QUICK_BASE,
  inertiaDemoInfo,inertiaDemoDuration,inertiaVehicleFrame,
  inertiaEggGeometry,inertiaEggFrame,
  inertiaRelWords,inertiaParams,inertiaFrame,inertiaDemoFrame,inertiaConclusionReady,
  scaleBodyHeight,hookTipOf,horizontalHookTipOf,HORIZ_HOOK_SHIFT,
  weightSize,ringOf,attachments,HOOK_SNAP,
  INCLINE_SNAP_X,INCLINE_SNAP_Y,inclineOf,inclineForces,stepIncline,inclinePosition,slopeSeat,
  SNAP,nearOf,volumeOf,assemble,
  PULLEY_R,PULLEY_LINK_SNAP,pulleyPortsOf,linksOf,
  LINK_SNAP,hookSeatOf,pulleySeatOf,linkSeatOf,snapLinkOf,
  RIG_R,RIG_DX,RIG_LAYOUT,RIG_SCALE_OFFSET,RIG_TOL,
  rigLayoutFor,pulleyCountN,pulleyRigOf,pulleyRigIssues,
  PULLEY_VIEW,PULLEY_CONTINUE,pulleyStep,pulleyMaxLift,pulleyRigFrame,ropeProfile,
  MEASURE_TEXTBOOK,MEASURE_RULE,RULER_VIEW,STOPWATCH_VIEW,
  rulerMeasureParams,rulerMeasureFrame,stopwatchMeasureParams,stopwatchMeasureFrame,
  measureConclusionReady,
  F85_DEMO,F85_TEXTBOOK,F85_RULE,
  SPEED_MEASURE_VIEW,speedMeasureParams,speedMeasureFrame,speedMeasureConclusionReady,
  TEMPERATURE_VIEW,temperatureMeasureParams,temperatureMeasureFrame,temperatureConclusionReady,
  BALANCE_MEASURE_VIEW,balanceMeasureParams,balanceMeasureFrame,balanceMeasureConclusionReady,
  MASS_VOLUME_VIEW,massVolumeParams,massVolumeFrame,massVolumeConclusionReady,
  DENSITY_MEASURE_VIEW,densityMeasureParams,densityMeasureFrame,densityMeasureConclusionReady,
  F85_MOTION_DURATION,f85motionDuration,f85motionFrame,
  F87_TEXTBOOK,F87_RULE,F87_DEMO,MAGNET_BALL_VIEW,magnetBallParams,magnetBallFrame,magnetBallConclusionReady,
  BOTTLE_DEFORM_VIEW,bottleDeformParams,bottleDeformFrame,bottleDeformConclusionReady,f87motionDuration,
  F92_TEXTBOOK,F92_RULE,F92_DEMO,F92_MOTION_DURATION,f92motionDuration,f92motionFrame,
  PULLEY_FEATURE_VIEW,pulleyFeatureParams,pulleyFeatureFrame,pulleyFeatureConclusionReady,
  WORK_PULLEY_VIEW,workPulleyParams,workPulleyFrame,workPulleyConclusionReady,
  F93_TEXTBOOK,F93_RULE,F93_DEMO,F93_MOTION_DURATION,f93motionDuration,f93motionFrame,
  STEAM_PLUG_VIEW,steamPlugParams,steamPlugFrame,steamPlugConclusionReady,
  HEAT_ENGINE_VIEW,heatEngineParams,heatEngineFrame,heatEngineConclusionReady};

/* ---- 第九十七节：人教版 2024 九全第二十章《电与磁》11 条教材实验 ----
 * 依据分级：〔教材规范性·人教版 2024 九全 20.1／20.2／20.3／20.4／20.6 电子课本原文、
 *   教材配套课件教案多来源一致，强〕；〔厂商作品页面·seesciencelab.com/magnetic-field、
 *   /oersted-solenoid、/electric-motor、/electromagnetic-induction，经验总结，中〕；
 *   〔本项目工程判断·弱〕角度、偏角、匝数、吸起大头针数、电流计偏角、转速、相位、
 *   像素与时长全部是课堂示意量，不是教材给的实测数据，也不是真实测量读数。
 * 一条硬规矩：教材只给定性结论（同名相斥、切割磁感线才有电流、换向器改变电流方向…），
 * 这里绝不使用 B=μ₀I/2πr、E=BLv、Φ-t 这类高中公式冒充教材内容；
 * 偶极场只作为「两端等效磁极的外部方向近似」用于画出磁针指向，并按参考站自述
 * 标明它是数学表示、不代表存在孤立磁荷，也不给场强定量标尺。 */
const EM_TEXTBOOK=Object.freeze({
  fieldDirection:'20.1 想想做做：在条形磁体周围的不同地方，小磁针静止时指示着不同的方向。物理学中把小磁针静止时北极所指的方向规定为该点磁场的方向。教材另用小磁针在磁场中的排列情况画出带箭头的曲线（磁感线），并说明磁感线是为描述磁场而假想画出的、不是真实存在的线。',
  poleInteraction:'20.1 磁现象：磁体能够吸引铁、钴、镍等物质，吸引力最强的两个部位叫磁极；能够自由转动的磁体静止时指南的叫南极（S 极）、指北的叫北极（N 极）。教材给出磁极间相互作用的规律：同名磁极相互排斥，异名磁极相互吸引；两块条形磁体或蹄形磁体靠近时可以直接观察吸引与排斥。',
  oersted:'20.2 演示 奥斯特实验：在静止的小磁针上方放一根与小磁针平行的直导线，观察直导线通、断电时小磁针的偏转情况；再把电源的正负极位置对调，改变导线中电流的方向，再次观察小磁针的偏转情况。教材注意事项要求用「触接」的方法短时通电，以免烧坏电源。奥斯特由此在世界上第一个发现电与磁之间的联系。',
  solenoidField:'20.2 通电螺线管的磁场：把导线绕在圆筒上做成螺线管，通电后各圈导线产生的磁场叠加、磁场增强得多；教材学生分组实验「探究通电螺线管外部磁场的方向」要求把小磁针放到螺线管四周不同位置，通电后观察并记录各点小磁针 N 极的指向，再在螺线管的一端放小磁针判断 N 极和 S 极，并改变螺线管导线中电流的环绕方向再次判断。安培定则：用右手握住螺线管，四指指向螺线管中电流的方向，则拇指所指的那端就是螺线管的 N 极。',
  solenoidDistribution:'20.2 实验 探究通电螺线管外部的磁场分布：器材为螺线管、电源、开关、导线、有机玻璃板、铁屑和小磁针等。步骤在一块玻璃板上装好螺线管、板面均匀撒满铁屑，闭合开关通电后轻轻敲击玻璃板面，观察铁屑的分布情况；再仔细观察螺线管的结构，弄清导线中电流的环绕方向，在螺线管的一端放小磁针判断 N 极和 S 极；改变电流方向、改变绕线方向后重复判断。结论是通电螺线管外部的磁场和条形磁体的磁场相似，两端的极性跟螺线管中电流的方向有关。',
  electromagnet:'20.3 电磁铁：用导线在塑料管上绕成一个螺线管，接通电路，分别将木棒、铜棒和铁棒插入塑料管内，通过吸引小铁钉（或大头针）的数量判断螺线管磁性强弱的变化情况；再改变线圈匝数与线圈中电流大小比较。教材配套实验用转换法（磁性强弱无法直接观察，用吸起大头针的多少判断）与控制变量法（每次只改一个条件）。',
  wireForce:'20.4 演示 图 20.4-1 通电导线在磁场中受力：把导线 ab 放在磁场里，接通电源让电流通过导线 ab，观察它的运动；把电源的正负极对调后接入电路，使通过导线 ab 的电流方向与原来相反，观察导线 ab 的运动方向；保持导线 ab 中的电流方向不变，但把蹄形磁体上下磁极调换一下，使磁场方向与原来相反，观察导线 ab 的运动方向。教材由此给出：通电导线在磁场中要受到力的作用，力的方向跟电流的方向、磁感线的方向都有关系。',
  coilTwist:'20.4 演示 图 20.4-2 通电线圈在磁场中扭转：把线框放在磁场里，接通电源让电流通过，观察它的运动并分析线框的受力情况；可以看到通电线框在磁场中可以转过一个角度，但不能持续转动。图 20.4-5 分甲乙丙三个位置：乙是线圈平面与磁感线垂直的平衡位置，闭合开关线圈不动；甲位置线圈受力沿顺时针方向转动并由于惯性越过平衡位置，但不能继续转下去，最后返回平衡位置；丙位置线圈逆时针转动，说明越过平衡位置后所受力阻碍它继续转动。',
  motorContinuous:'20.4 想想做做 让线圈转起来：把一段粗漆包线绕成约 3 cm×2 cm 的矩形线圈，用小刀刮两端引线的漆皮，左端全部刮掉、右端只刮上半周或下半周；用硬金属丝做两个支架固定在硬纸板上并分别与电池两极相连，线圈下放一块强磁铁，给线圈通电并用手轻推一下，线圈就会不停地转下去。教材随后说明这种设计每转一周只有半周获得动力；实际的电动机用图 20.4-6 的换向器（两个彼此绝缘的铜半环 E、F 与电刷 A、B）在线圈刚转过平衡位置时自动改变电流方向，使线圈能平稳、有力地持续转动；转子是能够转动的线圈，定子是固定不动的磁体。',
  inductionCondition:'20.6 实验 探究什么情况下磁可以生电：把导线 AB 放在蹄形磁体的磁场中，用灵敏电流计、开关与导线组成闭合回路，按表格分别让导线静止、上下运动（顺着磁感线）、左右运动（切割磁感线）、斜着运动，以及保持导线不动让磁体运动，观察灵敏电流计指针是否偏转、往哪边偏转；再断开开关重复以上操作。教材结论：闭合电路的一部分导体在磁场中做切割磁感线运动时，导体中就产生电流，这种现象叫电磁感应，产生的电流叫感应电流；感应电流方向跟导体运动方向和磁场方向有关。',
  handGenerator:'20.6 发电机：把手摇发电机和小灯泡用导线连接成闭合电路，转动摇把带动线圈在磁场中转动，灯泡发光；转动速度越快灯泡越亮。取下灯泡换上灵敏电流计，慢慢摇动手柄，观察指针左右摆动；再把两个极性相反并联的发光二极管与发电机串联，转动摇把可观察到两个二极管交替发光，说明发电机发出的电流方向在不断变化。发电机由磁体、线圈、铜环和电刷组成，原理是电磁感应，工作时把机械能转化为电能。'
});
/* 观察提示：只说清「这一组盯住什么、每次只改哪一个条件」，绝不把教材结论印成答案。 */
const EM_RULE=Object.freeze({
  fieldDirection:'每次只换探测位置或对调磁极，盯住小磁针静止时 N 极指向哪里；再用磁感线／铁屑朝向／小磁针阵列三种显示方式互相核对。',
  poleInteraction:'每次只换靠近的两端或只改靠近的距离，盯住悬挂的磁体往哪边偏、偏得大不大。',
  oersted:'每次只改「通电／断电」或「电流方向」一个条件，盯住小磁针有没有偏、往哪边偏。',
  solenoidField:'每次只改电流环绕方向或只改匝数，盯住螺线管一端的小磁针 N 极指向和管内外的磁感线箭头。',
  solenoidDistribution:'按教材四步做：撒铁屑通电轻敲 → 放小磁针看 N 极 → 改变电流方向 → 改变绕线方向；留意铁屑能不能告诉你方向。',
  electromagnet:'用吸起大头针的多少来看磁性强弱（转换法），每次只改电流、匝数、插入的棒三者中的一个。',
  wireForce:'每次只改电流方向或只改磁极，盯住导线 ab 沿导轨往哪边动；两个条件同时改时再看一次。',
  coilTwist:'按图 20.4-5 的甲、乙、丙三个起始位置各做一次，盯住线圈转过多少角度、最后停在哪。',
  motorContinuous:'每种方案都看清线圈能不能连续转、转向朝哪边；把「半周停电」「换向器」「两个滑环」三种办法比一比。',
  inductionCondition:'每次只改开关、磁极或导线运动方式中的一个，盯住灵敏电流计指针偏不偏、往哪边偏。',
  handGenerator:'只改摇动快慢或只改接上的负载，盯住灯泡亮度、电流计指针和两个二极管的发光次序。'
});
const EM_DEMO='画面里的角度、偏转格数、匝数、大头针数、指针偏角、转速与相位都是课堂示意量，不是教材给的实测数据；磁感线是假想曲线，等效磁极只是算方向的数学表示、不代表存在孤立磁荷，也不作场强定量标尺。';
const EM_KINDS=Object.freeze(['fieldDirection','poleInteraction','oersted','solenoidField',
  'solenoidDistribution','electromagnet','wireForce','coilTwist','motorContinuous',
  'inductionCondition','handGenerator']);
const EM_STEPS=Object.freeze({
  fieldDirection:[{k:'place',n:'① 放好条形磁体'},{k:'probe',n:'② 逐点放小磁针'},{k:'flip',n:'③ 对调磁极再探'},{k:'compare',n:'④ 换显示方式对照'}],
  poleInteraction:[{k:'hold',n:'① 悬挂一块磁体'},{k:'near',n:'② 拿另一块靠近'},{k:'change',n:'③ 换一端再靠近'},{k:'compare',n:'④ 改距离比一比'}],
  oersted:[{k:'off',n:'① 断电看磁针'},{k:'on',n:'② 触接通电'},{k:'reverse',n:'③ 对调电源正负极'},{k:'judge',n:'④ 自己归纳'}],
  solenoidField:[{k:'wind',n:'① 绕成螺线管'},{k:'needle',n:'② 放小磁针判极性'},{k:'reverse',n:'③ 改电流环绕方向'},{k:'turns',n:'④ 改匝数看强弱'}],
  solenoidDistribution:[{k:'filings',n:'① 撒铁屑通电轻敲'},{k:'needles',n:'② 放小磁针看 N 极'},{k:'reverse',n:'③ 改变电流方向'},{k:'rewind',n:'④ 改变绕线方向'}],
  electromagnet:[{k:'base',n:'① 基准组'},{k:'current',n:'② 只改电流'},{k:'turns',n:'③ 只改匝数'},{k:'core',n:'④ 只换插入的棒'}],
  wireForce:[{k:'on',n:'① 接通看导线运动'},{k:'reverse',n:'② 只对调电源'},{k:'magnet',n:'③ 只对调磁极'},{k:'both',n:'④ 两个同时改'}],
  coilTwist:[{k:'a',n:'① 甲位置放手'},{k:'b',n:'② 乙位置放手'},{k:'c',n:'③ 丙位置放手'}],
  motorContinuous:[{k:'scrape',n:'① 只刮半周漆皮'},{k:'balance',n:'② 停在平衡位置'},{k:'slips',n:'③ 换成两个滑环'},{k:'commutator',n:'④ 装上换向器'}],
  inductionCondition:[{k:'still',n:'① 导线静止'},{k:'updown',n:'② 顺着磁感线动'},{k:'leftright',n:'③ 左右切割磁感线'},{k:'open',n:'④ 断开开关再动'}],
  handGenerator:[{k:'lamp',n:'① 接小灯泡摇'},{k:'meter',n:'② 换灵敏电流计'},{k:'leds',n:'③ 接两个反向二极管'}]
});
const EM_DURATION=Object.freeze({fieldDirection:3.0,poleInteraction:3.0,oersted:3.0,
  solenoidField:3.2,solenoidDistribution:3.6,electromagnet:3.4,wireForce:3.2,
  coilTwist:4.0,motorContinuous:4.4,inductionCondition:3.6,handGenerator:4.4});
const EM_VIEW=Object.freeze({magnetX:360,magnetY:300,barW:300,barH:56,
  coilX:360,coilY:290,coilW:300,coilH:130,panelX:636,panelY:120,panelW:290,
  guideX:360,guideY:300,cardY:110,stepsY:76});
function emf(n,d){const k=Math.pow(10,d==null?1:d);return Math.round(Number(n)*k)/k}
function emcl(n,a,b){return Math.max(a,Math.min(b,Number(n)))}
function emLerp(a,b,t){return a+(b-a)*emcl(t,0,1)}
function emHas(o,k){return Object.prototype.hasOwnProperty.call(o||{},k)}
function emSteps(kind){return EM_STEPS[kind]||[]}
function emMotionDuration(kind){return EM_DURATION[kind]||3.2}
/* 两端等效磁极的外部方向近似：只用来画小磁针 N 极该朝哪边，不给场强、不给数值标尺。 */
function emDipoleAngle(x,y,flip){
  const d=1.35,N=(flip?-1:1);
  const nx=d*N,ny=0,sx=-d*N,sy=0;
  const r1=Math.pow(Math.hypot(x-nx,y-ny),3)||1e-6,r2=Math.pow(Math.hypot(x-sx,y-sy),3)||1e-6;
  const bx=(x-nx)/r1-(x-sx)/r2,by=(y-ny)/r1-(y-sy)/r2;
  return emf(Math.atan2(by,bx)*180/Math.PI,1);
}
const EM_PROBES=Object.freeze({A:[0,1.25],B:[-2.1,0],C:[2.1,0],D:[-0.95,0.85],E:[0.95,-0.85]});
function emParams(kind,p){
  const q=Object.assign({},p||{});
  const one=(key,list,d)=>q[key]=list.includes(q[key])?q[key]:d;
  switch(kind){
    /* 第一百零九节：探测点不再只有 5 个固定点，允许 x/y 任意点（拖拽／方向键／链接参数）。
     * 净化与防插磁体由 em109Clean/em109Relocate 做，仍走同一份 emFrame。 */
    case 'fieldDirection':one('probe',Object.keys(EM_PROBES),'A');one('show',['field','filings','needles'],'field');one('pole',['normal','flipped'],'normal');one('step',['place','probe','flip','compare'],'probe');
      /* 第一百一十节：条形／蹄形／地磁场三场景，默认条形，旧行为一字不变。 */
      one('scene',EM109_EXPLORE.scenes,'bar');
      q.x=Number.isFinite(Number(q.x))?emcl(Number(q.x),EM109_EXPLORE.xMin,EM109_EXPLORE.xMax):0;
      q.y=q.y===undefined||q.y===null||q.y===''?1.25:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'poleInteraction':one('pair',['NN','SS','NS','SN'],'NN');one('gap',['far','near'],'near');one('step',['hold','near','change','compare'],'near');break;
    /* 第一百一十节：奥斯特页两装置场景、叠加地磁／显示装置磁感线复选、全画面拖磁针探测。 */
    case 'oersted':one('power',['off','on'],'on');one('direction',['north','south'],'north');one('step',['off','on','reverse','judge'],'on');
      one('device',EM109_EXPLORE.devices,'wire');one('geomag',['on','off'],'on');one('showField',['on','off'],'on');
      /* 放大复核修正：探针默认放在导线下方空白，别让青蓝装置场虚线穿过左上角的装置标题。 */
      q.x=q.x===undefined||q.x===null||q.x===''?-1.0:emcl(Number(q.x)||0,EM109_EXPLORE.xMin,EM109_EXPLORE.xMax);
      /* 第一百一十七节：三条下拉改宿主原生进度条，内核按范围净化连续量；
       * 深链若仍带旧的 small/middle/large、far/middle/near、below/above 也落回等价数值。 */
      const RG=EM115_OERSTED.ranges,LG=EM115_OERSTED.legacy,
        CUR=LG.current,DIS=LG.distance,SIDE=LG.needleSide;
      q.current=emcl(Number(CUR[q.current]!==undefined?CUR[q.current]:q.current)||RG.current.def,RG.current.min,RG.current.max);
      q.distance=emcl(Number(DIS[q.distance]!==undefined?DIS[q.distance]:q.distance)||RG.distance.def,RG.distance.min,RG.distance.max);
      q.needleSide=(Number(SIDE[q.needleSide]!==undefined?SIDE[q.needleSide]:q.needleSide)||0)>=0.5
        ?RG.needleSide.max:RG.needleSide.min;
      q.y=q.y===undefined||q.y===null||q.y===''?-0.8:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'solenoidField':one('current',['cw','ccw'],'ccw');one('show',['filings','needles'],'needles');one('step',['wind','needle','reverse','turns'],'needle');
      /* 第一百一十八节：匝数改有范围的进度条，并接通电/断、电流档、铁棒、探针预设、画面标注；
       * 旧深链 turns=8/16 与 currentLevel=small/middle/large 仍落回等价数值。 */
      const R118=EM118_SOLENOID.ranges,LG118=EM118_SOLENOID.legacy;
      q.turns=Math.round(emcl(Number(q.turns)||R118.turns.def,R118.turns.min,R118.turns.max));
      q.currentLevel=emcl(Number(LG118.currentLevel[q.currentLevel]!==undefined?LG118.currentLevel[q.currentLevel]:q.currentLevel)||R118.currentLevel.def,
        R118.currentLevel.min,R118.currentLevel.max);
      one('power',['on','off'],'on');one('core',['air','iron'],'air');
      one('marks',EM118_SOLENOID.marks,'all');
      one('probeKey',['custom','right','left','above','inside'],'custom');
      one('geomag',['on','off'],'off');one('showField',['on','off'],'on');
      /* 审核修正（第一百一十节全量回归 3.8）：这一课画着「螺线管（各匝磁场叠加）」说明文字，
       * 默认探针不能沿用奥斯特的 (-1.0,-0.8)，否则磁针的 N 字正好压在这行字上。 */
      q.x=q.x===undefined||q.x===null||q.x===''?-1.6:emcl(Number(q.x)||0,EM109_EXPLORE.xMin,EM109_EXPLORE.xMax);
      q.y=q.y===undefined||q.y===null||q.y===''?-1.5:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'solenoidDistribution':one('step',['filings','needles','reverse','rewind'],'filings');one('winding',['a','b'],'a');one('current',['cw','ccw'],'ccw');
      /* 第一百二十节：参考页的通断／磁感线／铁屑显示开关与四个探针预设；
       * 教材顺序是先看铁屑与小磁针，故磁感线默认不显示。 */
      one('power',['on','off'],'on');one('showLines',['on','off'],'off');
      one('showFilings',['on','off'],'on');
      one('probeKey',['right','left','above','inside','custom'],'right');
      q.x=q.x===undefined||q.x===null||q.x===''?1.93:emcl(Number(q.x)||0,EM109_EXPLORE.xMin,EM109_EXPLORE.xMax);
      q.y=q.y===undefined||q.y===null||q.y===''?0:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'electromagnet':one('step',['base','current','turns','core'],'base');one('current',['small','large'],'small');one('turns',['few','many'],'few');one('core',['wood','copper','iron'],'iron');
      /* 第一百二十节：A／B 同时通断电与三个快捷对照（控制变量法），旧四步一字未动。 */
      one('power',['on','off'],'on');one('preset',['same','current','turns','core'],'same');break;
    case 'wireForce':one('current',['a','b'],'a');one('field',['Nup','Sup'],'Nup');one('power',['on','off'],'on');one('level',['weak','strong'],'weak');one('step',['on','reverse','magnet','both'],'on');break;
    case 'coilTwist':one('start',['a','b','c'],'a');one('power',['on','off'],'on');
      /* 第一百一十六节：参考页「显示复选」与拖画面改角度，默认 null＝仍按教材逐帧播放，
       * 旧判据（三位置终态 90°、甲乙丙现象、读数）逐字不变。 */
      one('marks',EM116_TWIST.marks,'all');
      q.angle=q.angle===undefined||q.angle===null||q.angle===''?null
        :emcl(Number(q.angle)||0,EM116_TWIST.angleMin,EM116_TWIST.angleMax);break;
    case 'motorContinuous':one('mode',['scrape','commutator','slips','balance'],'commutator');one('current',['a','b'],'a');one('field',['Nup','Sup'],'Nup');one('level',['weak','strong'],'weak');one('nudge',['yes','no'],'yes');
      /* 第一百一十一节：参考站 electric-motor 页三场景与「显示」复选，按配置净化。 */
      one('scene',EM109_EXPLORE.scenesMotor,'motor');one('marks',EM109_EXPLORE.marks,'all');
      /* 第一百二十二节：教材「给线圈通电」「闭合开关」的通断由画面里的公共开关元件写，
       * 下方控件区不新增电源下拉；q.angle 与 116 节同款是手动观察角，不进记录表。 */
      one('power',['on','off'],'on');
      q.angle=q.angle===undefined||q.angle===null||q.angle===''||!Number.isFinite(Number(q.angle))?null
        :emcl(Number(q.angle)||0,EM122_MOTOR.angleMin,EM122_MOTOR.angleMax);break;
    /* 第一百零九节回补：教材「感应电流方向跟导体运动方向和磁场方向有关」，
     * left/right 是同一种切割方式的两个方向；旧版只有 leftright 一个，做不出「只改运动方向」。 */
    case 'inductionCondition':one('switch',['closed','open'],'closed');one('pole',['Nup','Sup'],'Nup');one('motion',['still','updown','leftright','left','right','diagonal','magnet'],'leftright');
      /* 第一百二十一节：教材记录表七组快捷对照、手动移动导线 ab 的滑杆／拖拽，
       * 以及电流方向示意曲线；三个教材自变量枚举一字不动。 */
      one('row',['','r1','r2','r3','r4','r5','r6','r7'],'');
      q.drag=emcl(Number(q.drag)||0,-1,1);break;
      /* 第一百一十一节：参考站 electromagnetic-induction 页两场景与「画面标注」复选。 */
      one('scene',EM109_EXPLORE.scenesInduct,'cut');one('marks',EM109_EXPLORE.marks,'all');break;
    case 'handGenerator':one('speed',['slow','fast'],'slow');one('load',['lamp','meter','leds'],'lamp');one('step',['lamp','meter','leds'],'lamp');
      /* 第一百一十三节：可拖摇柄的相位、示意角速度档、曲线采样，以及教材里的对照条件。 */
      one('closed',['closed','open'],'closed');one('pole',['Nup','Sup'],'Nup');
      one('direction',['cw','ccw'],'cw');one('freeze',EM113_CRANK.freeze,'none');
      q.crank=Number.isFinite(Number(q.crank))?emcl(Number(q.crank),0,360):0;
      q.omega=[0,1,2].indexOf(Number(q.omega))>=0?Number(q.omega):0;
      q.trace=em113CleanTrace(q.trace);break;
  }
  return q;
}
/* 每课一份终态 rig：所有画面、读数、状态栏、记录表都只读这一份，不各算一套。 */
function emPhysics(kind,q){
  const R={kind:kind,step:q.step||'',canRun:true,show:q.show||'',note:EM_RULE[kind]};
  switch(kind){
    case 'fieldDirection':{
      /* 第一百零九节：任意点探测由同一份场矢量给方向，5 个教材探测点仍保留为快捷入口。 */
      const xy=EM_PROBES[q.probe],p=(q.x!==undefined&&q.x!==0)||(q.y!==undefined&&q.y!==1.25)
        ?em109Relocate({x:q.x,y:q.y},q.scene):{x:xy[0],y:xy[1]};
      R.probe=q.probe;R.x=p.x;R.y=p.y;R.pole=q.pole;R.scene=q.scene;
      /* 第一百一十节：条形／蹄形／地磁场都用同一份场矢量算方向；默认条形仍等于旧 em109ProbeAngle。 */
      R.angle=emf(em109SceneAngle(q.scene,p.x,p.y,q.pole==='flipped'),1);
      R.flipped=q.pole==='flipped';R.needleAngle=R.angle;
      R.shapeSame=true;R.canShowDirection=q.show!=='filings';
      /* 磁针能拖到任意点后，状态栏也写当前坐标，别还只报快捷点 A。 */
      R.statusText=`在 ${q.probe} 点或当前 (${p.x.toFixed(2)}, ${p.y.toFixed(2)}) 放小磁针：静止时 N 极指向 ${R.angle}°（课堂示意方向）。`
        +`用「${q.show==='field'?'磁感线':q.show==='filings'?'铁屑朝向':'小磁针阵列'}」看磁场；`
        +`小磁针静止时 N 极所指的方向就是该点磁场的方向，换个位置或对调磁极再做一组。`
        +`场景：${({bar:'条形磁体',horseshoe:'蹄形磁体',earth:'地磁场（定性拓展，不是教材演示实验）'})[q.scene]}。`;
      break;}
    case 'poleInteraction':{
      const same=(q.pair==='NN'||q.pair==='SS'),near=q.gap==='near';
      R.pair=q.pair;R.gap=q.gap;R.same=same;
      R.action=same?'相互排斥':'相互吸引';
      R.force=emf((same?-1:1)*(near?1:0.45),2);
      R.swing=emf((same?-1:1)*(near?28:12),1);
      R.statusText=`把 ${q.pair[0]} 极靠近 ${q.pair[1]} 极，${near?'距离较近':'距离较远'}：`
        +`悬挂的磁体${R.action}（示意偏角 ${R.swing}°）。每次只换一端或只改距离，再看一次。`;
      break;}
    case 'oersted':{
      const on=q.power==='on';
      R.power=q.power;R.direction=q.direction;R.on=on;
      R.current=q.current;R.distance=q.distance;R.needleSide=q.needleSide;
      R.angle=em115Deflection(q);
      R.deflect=R.angle===0?'不偏转':(R.angle<0?'向西偏':'向东偏');
      R.statusText=`小磁针上方与小磁针平行的直导线${on?'触接通电':'断电'}，电流${on?q.direction==='north'?'向北':'向南':'无'}：`
        +`磁针${R.deflect}（示意偏角 ${R.angle}°）。断开、通电、对调电源各记一组，自己归纳电流方向跟磁场方向的关系。`;
      break;}
    case 'solenoidField':{
      R.turns=Number(q.turns);R.current=q.current;R.show=q.show;
      R.poleR=q.current==='ccw'?'N':'S';R.poleL=q.current==='ccw'?'S':'N';
      R.needleAngle=q.current==='ccw'?0:180;
      R.strength=emf(R.turns/8,2);
      R.statusText=`从右端看电流环绕方向为${q.current==='ccw'?'逆时针':'顺时针'}、${R.turns} 匝：`
        +`用安培定则先判断两端极性，再盯住小磁针 N 极的指向（管内 S→N、管外 N→S）。匝数只用来看强弱示意，不作定量标尺。`;
      break;}
    case 'solenoidDistribution':{
      R.winding=q.winding;R.current=q.current;
      R.poleR=((q.winding==='a')===(q.current==='ccw'))?'N':'S';
      R.poleL=R.poleR==='N'?'S':'N';
      R.needleAngle=R.poleR==='N'?0:180;
      R.filingsShape=true;R.filingsDirection=false;
      R.statusText=`教材第${({filings:'一',needles:'二',reverse:'三',rewind:'四'})[q.step]}步：`
        +`${q.step==='filings'?'均匀撒铁屑、通电后轻敲玻璃板，看铁屑排成什么形状':
           q.step==='needles'?'在螺线管一端放小磁针，看 N 极指向哪边':
           q.step==='reverse'?'只改变螺线管中电流的方向，再判断两端极性':'只改变绕线方向，再判断两端极性'}。`
        +`铁屑能显出分布形状，但没有 N/S 标记，单凭铁屑定不了方向。`;
      break;}
    case 'electromagnet':{
      const I=q.current==='large'?2:1,N=q.turns==='many'?2:1,C=q.core==='iron'?3:1;
      R.current=q.current;R.turns=q.turns;R.core=q.core;
      /* 转换法示意量：教材不给公式、不给实测数据，只让用吸起大头针多少比较强弱。 */
      R.pins=Math.round(4*I*N*C);R.magnet=emf(I*N*C,2);
      /* 第一百零九节回补：画面按 F.pins 最多画 24 枚，读数不许给到 48 造成「读数画面不同源」。 */
      R.pins=emcl(R.pins,0,24);
      R.statusText=`电流${q.current==='large'?'大':'小'}、匝数${q.turns==='many'?'多':'少'}、插入${({wood:'木棒',copper:'铜棒',iron:'铁棒'})[q.core]}：`
        +`吸起大头针 ${R.pins} 枚（课堂示意量，用来比较磁性强弱）。每次只改电流、匝数、插入的棒三者中的一个。`;
      break;}
    case 'wireForce':{
      const on=q.power==='on',pos=(q.current==='a')===(q.field==='Nup');
      R.current=q.current;R.field=q.field;R.power=q.power;R.level=q.level;
      R.dir=on?(pos?1:-1):0;R.force=emf(R.dir*(q.level==='strong'?2:1),2);
      R.move=on?(R.dir>0?'向右':'向左'):'不动';
      R.statusText=`蹄形磁体${q.field==='Nup'?'N 极在上':'S 极在上'}、电流${q.current==='a'?'由 a 到 b':'由 b 到 a'}`
        +`、${on?'接通':'断开'}电源：导线 ab ${R.move}（示意受力 ${R.force}）。`
        +`只对调电源、只对调磁极、两个同时对调各记一组，自己看力的方向跟谁有关。`;
      break;}
    case 'coilTwist':{
      R.start=q.start;R.power=q.power;
      R.startAngle=q.start==='a'?0:q.start==='b'?90:150;
      /* 乙位置也要能「跑完一组」并记下来：教材图 20.4-5 要求甲乙丙三组齐，
       * 若把乙判成不能动，学生就永远记不满结论闸门要求的三组。 */
      R.equilibrium=90;R.canRun=q.power==='on';
      R.finalAngle=90;R.turn=q.start==='a'?'顺时针转过一个角度':q.start==='b'?'不动（平衡位置）':'逆时针转回平衡位置';
      /* 第一百二十三节：画面里那只电源开关能直接点，状态栏不能还一律写「闭合开关」。 */
      R.statusText=`图 20.4-5 ${({a:'甲',b:'乙',c:'丙'})[q.start]}位置`
        +(q.power==='off'?'断开开关：线圈中没有电流，不受磁场力，不会转动。合上画面里的电源开关再做甲乙丙三组。'
          :`闭合开关：线圈${R.turn}，最后停在平衡位置附近。线框能转过一个角度，但不能持续转动；把三个位置各记一组。`);
      break;}
    case 'motorContinuous':{
      R.mode=q.mode;R.current=q.current;R.field=q.field;R.level=q.level;R.nudge=q.nudge;
      R.spin=((q.current==='a')===(q.field==='Nup'))?1:-1;
      /* 第一百零九节回补：教材「给线圈通电并用手轻推一下」——只刮半周漆皮的线圈停在
   * 绝缘半周时也不会自己起动；nudge 控件之前只对 balance 生效。 */
  const stuck=(q.mode==='balance'||q.mode==='scrape')&&q.nudge==='no';
      /* 第一百二十二节：断开电路＝线圈中没有电流、不受力，不能连续转动；
       * 画面、观察卡、状态栏、读数、记录表仍读同一份 R，不各算一套。 */
      R.closed=q.power!=='off';R.power=q.power;
      R.continuous=R.closed&&(q.mode==='commutator'||q.mode==='scrape')&&!stuck;
      R.canRun=R.closed&&(R.continuous||q.mode==='slips'||stuck);
      R.rate=R.closed?emf((q.level==='strong'?2:1)*(R.continuous?1:0.35),2):0;
      R.modeName=({scrape:'一端漆皮只刮半周（半周供电）',commutator:'换向器（两个铜半环＋电刷）',
        slips:'两个滑环（没有换向器）',balance:'停在平衡位置'})[q.mode];
      R.statusText=R.closed?(q.scene==='wire'
        ?'通电导线受力：导线 ab 中的电流方向或磁感线方向只改一个，受力方向就反过来（教材 20.4 演示）。'
        :q.scene==='coil'
          ?'通电线圈扭转：线圈两边电流方向相反、受力也相反，转到平衡位置就不转了（图 20.4-5）。'
          :`${R.modeName}${stuck?'，没有用手轻推一下':''}：线圈`
            +`${R.continuous?'能连续转动，转向'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，在平衡位置附近摆动后停下'}`
            +`（转速为示意量）。换向器在刚转过平衡位置时自动改变线圈中的电流方向，转子是线圈、定子是磁体。`)
        :'电路断开：'+(q.scene==='wire'?'导线 ab 中':'线圈中')+'没有电流，'
          +(q.scene==='motor'?'不能连续转动':'没有磁场力')+'（点画面里的电路开关合上）。';
      break;}
    case 'inductionCondition':{
      const cut=['leftright','left','right','diagonal','magnet'].includes(q.motion),closed=q.switch==='closed';
      R.switch=q.switch;R.pole=q.pole;R.motion=q.motion;R.cut=cut;R.closed=closed;
      R.hasCurrent=cut&&closed;
      /* 方向由两个自变量共同决定：只改磁极或只改运动方向都反向，两个同时改不变。
       * sense: 向左切割 = -1，向右／左右往复／斜切／磁体动 = +1。 */
      const sense=q.motion==='left'?-1:1;
      R.deflect=R.hasCurrent?(((q.pole==='Nup')===(q.motion!=='magnet'&&sense>0))?1:-1):0;
      R.sense=sense;
      R.deflectName=!R.hasCurrent?'不偏转':R.deflect>0?'向右偏':'向左偏';
      R.statusText=`${closed?'闭合':'断开'}电路、${q.pole==='Nup'?'N 极在上':'S 极在上'}、导线`
        +`${({still:'静止',updown:'顺着磁感线上下动',leftright:'左右切割磁感线',left:'向左切割磁感线',right:'向右切割磁感线',diagonal:'斜着切割磁感线',magnet:'不动、让磁体动'})[q.motion]}：`
        +`灵敏电流计指针${R.deflectName}。静止／顺着磁感线／断开开关各做一组，再换磁极或运动方向看偏转方向。`;
      break;}
    case 'handGenerator':{
      R.speed=q.speed;R.load=q.load;
      R.rotations=q.speed==='fast'?2:1;
      R.brightness=emf(q.speed==='fast'?0.9:0.45,2);
      R.loadName=({lamp:'小灯泡',meter:'灵敏电流计',leds:'两个反向并联的发光二极管'})[q.load];
      R.closed=q.closed==='closed';R.pole=q.pole;R.direction=q.direction;R.freeze=q.freeze;
      R.statusText=`摇动${q.speed==='fast'?'快':'慢'}、接${R.loadName}：`
        +`${q.load==='lamp'?'小灯泡发光，转得越快越亮':q.load==='meter'?'电流计指针左右摆动，说明电流方向在变':'两个二极管交替发光，说明电流方向不断变化'}。`
        +`线圈在磁场中转动切割磁感线产生感应电流，发电机把机械能转化为电能。转速与亮度是示意量。`;
      if(!R.closed)R.statusText+=`断开电路后线圈仍在切割，但电路里没有感应电流。`;
      if(R.pole==='Sup')R.statusText+=`对调磁极后电流方向反过来。`;
      if(R.direction==='ccw')R.statusText+=`反向摇动，换向次序也跟着反过来。`;
      break;}
  }
  R.statusText=R.statusText||'';
  return R;
}
/* 一份时间轴：静止帧 = ph 1；过程帧 u∈[0,T] 由 ph 插值，跑到 T 与静止帧画法逐字同态。 */
function emFrame(kind,p,u){
  const q=emParams(kind,p),R=emPhysics(kind,q),T=emMotionDuration(kind);
  const ph=(u==null||u<0)?1:emcl(u/T,0,1);
  const F={kind:kind,rig:R,geom:EM_VIEW,params:q,u:emf(u==null?T:u,3),phase:emf(ph,4),
    duration:T,statusText:R.statusText,motion:ph<1?{phase:emf(ph,4),rig:R}:null};
  switch(kind){
    case 'fieldDirection':F.needleAngle=emf(emLerp(R.angle-55,R.angle,ph),2);break;
    case 'poleInteraction':F.swing=emf(emLerp(0,R.swing,ph),2);break;
    case 'oersted':F.needleAngle=emf(emLerp(0,R.angle,ph),2);break;
    case 'solenoidField':F.needleAngle=emf(emLerp(180-R.needleAngle,R.needleAngle,ph),2);break;
    case 'solenoidDistribution':F.needleAngle=emf(emLerp(180-R.needleAngle,R.needleAngle,ph),2);
      F.filingsU=emf(ph,3);break;
    case 'electromagnet':F.pins=Math.round(R.pins*ph);break;
    case 'wireForce':F.abX=emf(emLerp(0,R.dir*74*(R.level==='strong'?1.5:1),ph),2);break;
    case 'coilTwist':F.coilAngle=emf(emLerp(R.startAngle,R.finalAngle,ph)
      +(R.canRun?18*Math.sin(ph*Math.PI*2)*(1-ph):0),2);break;
    case 'motorContinuous':F.coilAngle=R.continuous
      ?emf(R.spin*360*R.rate*ph,2)
      :emf(90+62*Math.cos(ph*Math.PI*2)*(1-ph),2);break;
    case 'inductionCondition':{
      const travel=ph*Math.PI*2*(q.motion==='magnet'?1:1);
      F.abX=emf((R.cut&&q.motion!=='magnet')?26*Math.sin(travel):0,2);
      F.magnetX=emf(q.motion==='magnet'?26*Math.sin(travel):0,2);
      F.meterAngle=emf(R.deflect*22*Math.sin(travel),2);break;}
    case 'handGenerator':{
      /* 第一百一十三节：真人拖摇柄写进 q.crank，与自动播放的相位合成同一份转角。
       * 旧判据（u=0.55 正、u=1.65 负、灯亮度不随相位闪）在 q.crank=0 时逐字不变。 */
      const th=360*R.rotations*ph+(q.crank||0)*(R.direction==='ccw'?-1:1);
      F.coilAngle=emf(th,2);
      F.current=emf((R.closed===false?0:1)*(R.pole==='Sup'?-1:1)*Math.sin(th*Math.PI/180)*R.brightness,3);
      /* 第一百零九节回补：交流电的瞬时值仍给电流计／二极管换向用，但灯泡亮度按热惯性后的
       * 平均效果给，不随相位剧烈闪烁；教材只说「转得越快越亮」。 */
      F.lampRatio=emf(Math.min(1,R.brightness*1.2),3);break;}
  }
  /* 第一百零九节：参考站「计算与 DOM 分离」的同一份帧，把磁感线点列／铁屑朝向／
   * 受力方向等画法数值在内核算好，元件层只读不算。 */
  if(typeof em109Augment==='function')em109Augment(kind,q,R,F);
  if(typeof em113Augment==='function')em113Augment(kind,q,R,F);
  if(typeof em115Augment==='function')em115Augment(kind,q,R,F);
  if(typeof em116Augment==='function')em116Augment(kind,q,R,F);
  if(typeof em118Augment==='function')em118Augment(kind,q,R,F);
  if(typeof em120Augment==='function')em120Augment(kind,q,R,F);
  if(typeof em121Augment==='function')em121Augment(kind,q,R,F);
  if(typeof em122Augment==='function')em122Augment(kind,q,R,F);
  F.readout=emReadout(kind,R,F);
  return F;
}
function emReadout(kind,R,F){
  switch(kind){
    case 'fieldDirection':return {'N 极指向 / °（示意）':F.needleAngle,'探测点 x':R.x,'探测点 y':R.y};
    case 'poleInteraction':return {'偏转角 / °（示意）':F.swing,'同名为 1':R.same?1:0,'靠近为 1':R.gap==='near'?1:0};
    case 'oersted':return {'磁针偏角 / °（示意）':F.needleAngle,'通电为 1':R.on?1:0,'电流向北为 1':R.direction==='north'?1:0};
    case 'solenoidField':return {'N 极指向 / °（示意）':F.needleAngle,'匝数':R.turns,'强弱 / 示意':R.strength};
    case 'solenoidDistribution':return {'N 极指向 / °（示意）':F.needleAngle,'铁屑成形为 1':1,'铁屑能定方向为 1':0};
    /* 第一百二十节放大复核：A/B 并排后每侧最多画 18 枚，旧的单组读数还写 24 枚，
     * 画面与读数不同源；改成三张卡分别读本帧的 A 枚数、B 枚数与是否插铁棒。 */
    case 'electromagnet':return {'A 吸起 / 枚（示意）':F.em120?F.em120.pinsA:0,
      'B 吸起 / 枚（示意）':F.em120?F.em120.pinsB:Math.round(emcl(F.pins||0,0,18)),
      '插铁棒为 1':R.core==='iron'?1:0};
    case 'wireForce':return {'导线位移 / 示意':F.abX,'受力 / 示意':R.force,'通电为 1':R.power==='on'?1:0};
    case 'coilTwist':return {'线圈转角 / °（示意）':F.coilAngle,'平衡位置 / °':90,'能持续转为 1':0};
    case 'motorContinuous':return {'线圈转角 / °（示意）':F.coilAngle,'能连续转为 1':R.continuous?1:0,'转向 / 示意':R.spin};
    case 'inductionCondition':return {'指针偏角 / °（示意）':F.meterAngle,'有感应电流为 1':R.hasCurrent?1:0,'切割磁感线为 1':R.cut?1:0};
    case 'handGenerator':return {'线圈转角 / °（示意）':F.coilAngle,'此刻电流 / 示意':F.current,'灯泡亮度 / 示意':F.lampRatio};
  }
  return {};
}
/* 记录行：列名就是中文键，EXP_KINDS 自动从它生成宽表；kind 由骨架过滤掉。 */
function emRecord(kind,F){
  const R=F.rig,q=F.params;
  switch(kind){
    case 'fieldDirection':return {kind,探测点:R.probe,'N 极指向':R.angle+'°（示意）',
      显示方式:({field:'磁感线',filings:'铁屑朝向',needles:'小磁针阵列'})[R.show],磁极:R.pole==='flipped'?'对调后':'原来',
      probe:R.probe,pole:R.pole,show:R.show};
    case 'poleInteraction':return {kind,靠近的两端:R.pair,现象:R.action,距离:R.gap==='near'?'较近':'较远',
      pair:R.pair,gap:R.gap};
    case 'oersted':return {kind,电路:R.on?'通电':'断电','电流方向':R.on?(R.direction==='north'?'向北':'向南'):'无',
      磁针:R.deflect,power:R.power,direction:R.direction};
    case 'solenoidField':return {kind,'环绕电流':R.current==='ccw'?'逆时针':'顺时针',右端极性:R.poleR,
      匝数:R.turns,显示方式:R.show==='needles'?'小磁针':'铁屑',current:R.current,turns:R.turns};
    case 'solenoidDistribution':return {kind,步骤:({filings:'撒铁屑轻敲',needles:'放小磁针',reverse:'改电流方向',rewind:'改绕线方向'})[q.step],
      铁屑排列:'与条形磁体相似',右端极性:R.poleR,'小磁针 N 极':R.needleAngle+'°（示意）',step:q.step};
    case 'electromagnet':return {kind,只改了:{base:'基准',current:'电流',turns:'匝数',core:'插入的棒'}[q.step],
      电流:R.current==='large'?'大':'小',匝数:R.turns==='many'?'多':'少',
      插入的棒:({wood:'木棒',copper:'铜棒',iron:'铁棒'})[R.core],
      '吸起大头针 / 示意':F.em120?F.em120.pinsB:R.pins,
      step:q.step,current:R.current,turns:R.turns,core:R.core};
    case 'wireForce':return {kind,'电流方向':R.current==='a'?'a→b':'b→a',磁感线方向:R.field==='Nup'?'N 极在上':'S 极在上',
      导线运动:R.move,current:R.current,field:R.field,power:R.power};
    case 'coilTwist':return {kind,起始位置:({a:'图甲',b:'图乙',c:'图丙'})[R.start],观察到的现象:R.turn,
      最后位置:'平衡位置附近',start:R.start};
    case 'motorContinuous':return {kind,方案:({scrape:'只刮半周漆皮',commutator:'换向器',slips:'两个滑环',balance:'平衡位置'})[R.mode],
      能不能连续转:R.continuous?'能':'不能',转向:R.continuous?(R.spin>0?'顺时针':'逆时针'):'—',
      mode:R.mode,continuous:R.continuous};
    case 'inductionCondition':return {kind,电路:R.closed?'闭合':'断开',磁场方向:R.pole==='Nup'?'N 极在上':'S 极在上',
      导体运动:({still:'静止',updown:'顺着磁感线上下',leftright:'左右切割',left:'向左切割',right:'向右切割',diagonal:'斜着切割',magnet:'不动、磁体动'})[R.motion],
      指针:R.deflectName,sw:R.switch,pole:R.pole,motion:R.motion,cut:R.cut};
    case 'handGenerator':return {kind,转速:R.speed==='fast'?'快':'慢',负载:R.loadName,
      观察到的现象:R.load==='lamp'?'小灯泡发光':R.load==='meter'?'指针左右摆动':'两个二极管交替发光',
      speed:R.speed,load:R.load};
  }
  return {kind};
}
function emSolve(kind,p){
  const F=emFrame(kind,p,null);
  return {values:emRecord(kind,F),text:F.statusText,verdict:'',ok:true,frame:F};
}
/* 结论闸门：按每课教材要求给尺，不写成「记满两组」一笔带过。 */
function emConclusionReady(kind,rows){
  const rs=(rows||[]).filter(r=>r&&r.kind===kind);
  const set=k=>new Set(rs.map(r=>r[k]));
  switch(kind){
    case 'fieldDirection':{
      const pts=set('probe'),by={};
      rs.forEach(r=>{by[r.probe]=by[r.probe]||new Set();by[r.probe].add(r.pole)});
      return pts.size>=3&&Object.values(by).some(v=>v.size>=2);}
    case 'poleInteraction':{
      const ps=set('pair');
      return [...ps].some(x=>x==='NN'||x==='SS')&&[...ps].some(x=>x==='NS'||x==='SN');}
    case 'oersted':return set('power').has('off')&&rs.some(r=>r.power==='on'&&r.direction==='north')
      &&rs.some(r=>r.power==='on'&&r.direction==='south');
    case 'solenoidField':return set('current').size>=2&&set('turns').size>=2;
    case 'solenoidDistribution':return set('step').size>=4;
    case 'electromagnet':{
      const st=set('step');
      return st.has('base')&&['current','turns','core'].filter(x=>st.has(x)).length>=2;}
    case 'wireForce':{
      const cs=new Set(rs.map(r=>r.current+'/'+r.field));
      return cs.size>=3&&rs.some(r=>r.power==='on');}
    case 'coilTwist':return set('start').size>=3;
    case 'motorContinuous':{
      const ms=set('mode');
      return ms.has('commutator')&&rs.some(r=>r.continuous)&&rs.some(r=>!r.continuous);}
    case 'inductionCondition':{
      const mot=set('motion'),po=set('pole');
      return rs.some(r=>r.cut&&r.sw==='closed')&&rs.some(r=>!r.cut&&r.sw==='closed')
        &&rs.some(r=>r.cut&&r.sw==='open')&&mot.size>=2&&po.size>=2;}
    case 'handGenerator':return set('speed').size>=2&&set('load').size>=2;
  }
  return rs.length>=2;
}
/* ---- 第一百零九节：参考站功能骨架迁移（生成侧·内核纯函数，不碰 DOM）----
 * ken哥 给四个 seesciencelab.com 页面，要求「内容 表现 功能代码都参考」重构对应实验。
 * 〔厂商作品源码·seesciencelab.com/magnetic-field/js/field.js、/oersted-solenoid/js/field.js、
 *   /electric-motor/js/motor.js、/electromagnetic-induction/js/induct.js，经验总结，中〕
 * 借的是**代码骨架与交互模式**，不是它的定量物理：
 *   field.js 的 clean/inside/relocate/field/trace/lines 纯函数分层、中点法沿场方向积分画磁感线、
 *   对称撒种双向追踪、防止探针插进磁体；main.js 的 state→solve→update 单向数据流、
 *   pointerdown/move + 方向键等效操作、显示复选、记录同一点对比、URL 链接参数、window.__model；
 *   motor.js/induct.js 的「计算与 DOM 分离」「状态params + 一份step推进」「判断练习题库与答案解释」结构。
 * 〔教材规范性·人教版 2024 九全 20.1/20.2/20.4/20.6，强〕仍是初中定性结论。
 * 〔本项目工程判断·弱〕下面的坐标、步长、种子数、弧长、网格都是课堂示意单位；
 *   两端等效磁极只作「算方向的数学表示」，不代表存在孤立磁荷，也不给场强定量标尺。
 * 🔴 明确不搬：B=μ₀I/(2πr)、E=BLv、Φ-t/楞次定律、μT/T/A 数值、3D OrbitControls、
 *   磁铁插线圈与地磁场场景、力矩积分与练习里的高中题型。参考站自己写明「偶极场公式与积分
 *   为拓展内容，不要求初中学生掌握」；这些定量内容只作为「拓展说明」出现在文字里，
 *   不进教材结论、不进学生记录表、不进结论闸门（沿用第九十七节硬规矩）。
 */
const EM109_EXPLORE=Object.freeze({
  /* 拖拽任意点探测取代原来的 5 个固定探测点；方向键步长与命中半径参考 main.js 的键盘等效操作。 */
  /* 第一百一十一节：交互骨架（工具条／记录／链接／说明）扩到第二十章 8 课；
   * probeKinds 仍只有三课能拖探针，别给导轨／线圈课凭空加一个可拖磁针。 */
  kinds:['fieldDirection','oersted','solenoidField','wireForce','coilTwist',
    'motorContinuous','inductionCondition','handGenerator'],
  probeKinds:['fieldDirection','oersted','solenoidField'],
  step:0.1,xMin:-2.8,xMax:2.8,yMin:-2.3,yMax:2.3,
  probeR:0.26,barHalfX:1.12,barHalfY:0.26,pad:0.06,
  /* 第一百一十节：参考站 magnetic-field 的三个可切换场景与 oersted-solenoid 的两个装置场景。
   * 〔厂商作品页面·中〕蹄形磁铁「间隙从上臂 N 到下臂 S」、地磁场「赤道附近 N 端向上、
   * 地理北极上方 N 端朝向地球」；〔本项目工程判断·弱〕极点和半径是课堂示意量。 */
  scenes:['bar','horseshoe','earth'],devices:['wire','solenoid'],
  /* 第一百一十一节〔厂商作品页面·electric-motor／electromagnetic-induction，中〕：
   * 电动机页三场景 wire/motor/quiz、显示复选 field/force/current/labels；
   * 电磁感应页两场景 cut/coil、画面标注复选。这里只搬场景与标注骨架，
   * 三场景对应本课已有的三条教材实验；第二场景用教材已有的「磁体运动」定性结论，
   * 不搬磁通量／楞次定律／匝数场强数值（参考站自述那是高中内容）。 */
  scenesMotor:['wire','coil','motor'],scenesInduct:['cut','magnet'],
  marks:['all','field','force','none'],
  display:['field','filings','needles'],recordsMax:6,
  linkKeys:['mode','switch','motion','row','drag','step','probe','x','y','pole','show','flip','scene','device','geomag','showField','marks','current','distance','needleSide','power','direction','marks','angle','start','currentLevel','turns','core','field','showLines','showFilings','preset','probeKey'],
  evidence:'〔厂商作品源码·中〕拖拽／方向键／显示复选／同点记录／链接参数；〔本项目工程判断·弱〕步长与命中范围'
});
/* 参数净化：参考 field.js 的 clean()，坏值一律回默认，不让 URL／拖拽把画面带出边界。 */
function em109Clean(q){
  const C=EM109_EXPLORE,num=(v,d,a,b)=>(v===null||v===''||!Number.isFinite(Number(v)))?d:emcl(Number(v),a,b);
  return {x:num(q&&q.x,0,C.xMin,C.xMax),y:num(q&&q.y,1.25,C.yMin,C.yMax),
    pole:(q&&q.pole)==='flipped'?'flipped':'normal',
    show:C.display.includes(q&&q.show)?q.show:'field',
    scene:C.scenes.includes(q&&q.scene)?q.scene:'bar',
    device:C.devices.includes(q&&q.device)?q.device:'wire',
    geomag:(q&&q.geomag)!=='off'?'on':'off',
    showField:(q&&q.showField)!=='off'?'on':'off'};
}
/* 两端等效磁极的外部方向近似：与第九十七节 emDipoleAngle 同源，这次补出矢量供追踪磁感线用。
 * 只算方向，不给场强数值，也不作场强定量标尺。 */
function em109FieldVector(x,y,flip){
  /* 与第九十七节 emDipoleAngle 逐字同源：flip 只互换等效极点位置，
   * 绝不再额外乘一次符号，否则对调磁极会多转 180°。 */
  const d=1.35,N=flip?-1:1,nx=d*N,sx=-d*N;
  const r1=Math.max(1e-6,Math.pow(Math.hypot(x-nx,y),3)),r2=Math.max(1e-6,Math.pow(Math.hypot(x-sx,y),3));
  const bx=(x-nx)/r1-(x-sx)/r2,by=y/r1-y/r2;
  return {x:emf(bx,4),y:emf(by,4),m:emf(Math.hypot(bx,by),4)};
}
/* 角度约定必须与 emDipoleAngle 一致（atan2(by,bx)、[-180,180]），旧判据与画法全按它写。 */
function em109ProbeAngle(x,y,flip){
  const v=em109FieldVector(x,y,flip);
  return emf(Math.atan2(v.y,v.x)*180/Math.PI,1);
}
/* ---- 第一百一十节：三场景场方向与轮廓（全部只算方向，不给场强数值）----
 * bar 沿用 em109FieldVector（与第九十七节 emDipoleAngle 逐字同源），旧判据零退化。
 * horseshoe：U 形开口朝右，两极面在 (0.5, ±0.72)，上 N 下 S；间隙里场竖直向下，
 *   与参考站「间隙是从上臂 N 极到下臂 S 极，不是沿 U 形实体轮廓走」一致。
 * earth：磁轴与地轴重合的理想偶极剖面，m=(0,-1)，赤道处场向上、地理北极上方场朝向地球；
 *   只作定性拓展场景，不给 μT、不作导航指南针（参考站自己写的模型边界）。
 */
function em109SceneVector(scene,x,y,flip){
  if(scene==='horseshoe'){
    const N=flip?-1:1,nx=0.5,ny=0.72*N;
    const r1=Math.max(1e-6,Math.pow(Math.hypot(x-nx,y-ny),3)),
      r2=Math.max(1e-6,Math.pow(Math.hypot(x-nx,y+ny),3));
    const bx=(x-nx)/r1-(x-nx)/r2,by=(y-ny)/r1-(y+ny)/r2;
    return {x:emf(bx,4),y:emf(by,4),m:emf(Math.hypot(bx,by),4)};
  }
  if(scene==='earth'){
    const r=Math.max(1e-6,Math.hypot(x,y)),md=-y/r;
    const bx=3*md*x/r,by=3*md*y/r+1;
    return {x:emf(bx,4),y:emf(by,4),m:emf(Math.hypot(bx,by),4)};
  }
  return em109FieldVector(x,y,flip);
}
function em109SceneAngle(scene,x,y,flip){
  const v=em109SceneVector(scene,x,y,flip);
  return emf(Math.atan2(v.y,v.x)*180/Math.PI,1);
}
function em109SceneInside(scene,x,y,pad){
  const C=EM109_EXPLORE,p=pad===undefined?C.pad:pad;
  if(scene==='horseshoe'){
    /* U 形实体：左侧竖背 + 上下两臂；磁极间的间隙可以探测。 */
    return (x>-1.5-p&&x<-0.4+p&&Math.abs(y)<0.95+p)
      ||(x>=-0.4-p&&x<0.55+p&&Math.abs(y)>0.55-p&&Math.abs(y)<0.95+p);
  }
  if(scene==='earth')return Math.hypot(x,y)<1.02+p;
  return Math.abs(x)<C.barHalfX+p&&Math.abs(y)<C.barHalfY+p;
}
/* 装置场（奥斯特／螺线管）：定性方向，不给 B=μ₀I/(2πr) 或 μT 数值。
 * 直导线南北放置，电流向北时导线下方装置场向西；反接向东（参考站规律总表）。
 * 螺线管内部沿轴、外部反向，方向由电流环绕方向决定。 */
function em109DeviceVector(device,x,y,q){
  const on=q&&q.power!=='off';
  if(!on)return {x:0,y:0,m:0};
  if(device==='solenoid'){
    const inside=Math.abs(y)<0.62&&Math.abs(x)<1.25;
    const s=(q.current==='cw'?-1:1)*(inside?1:-1);
    const w=emf(1/(1+Math.abs(y)*0.7),3)*(q.turns==='16'?1.35:1);
    return {x:emf(s*w,4),y:0,m:emf(w,4)};
  }
  const s=(q.direction==='north'?-1:1);
  const w=emf(1/(1+Math.abs(x)*0.45),3);
  return {x:emf(s*w,4),y:0,m:emf(w,4)};
}
/* 磁针按「装置场 + 可选地磁」的合场定向（参考站：叠加地磁后磁针不必与蓝色曲线完全同向）。 */
function em109NeedleAngle(device,x,y,q,geomag){
  const v=em109DeviceVector(device,x,y,q),g=geomag==='on'?0.9:0;
  if(!v.m&&!g)return null;  /* 关地磁又断电＝没有确定方向，磁针针尖隐藏，不表示磁针消失 */
  return emf(Math.atan2(v.y+g,v.x)*180/Math.PI,1);
}
/* 磁体内部不可探测：参考 field.js 的 inside/relocate，用同一份轮廓，不另算一套。 */
function em109Inside(x,y,pad){
  const C=EM109_EXPLORE,p=pad===undefined?C.pad:pad;
  return Math.abs(x)<C.barHalfX+p&&Math.abs(y)<C.barHalfY+p;
}
function em109Relocate(p,scene){
  if(!em109SceneInside(scene||'bar',p.x,p.y,0.06))return p;
  const C=EM109_EXPLORE;let best=null,d=Infinity;
  for(let x=C.xMin;x<=C.xMax;x+=0.06)for(let y=C.yMin;y<=C.yMax;y+=0.06){
    const d2=(x-p.x)**2+(y-p.y)**2;
    if(d2<d&&!em109SceneInside(scene||'bar',x,y,0.13)){best={x:emf(x,2),y:emf(y,2)};d=d2}
  }
  return best||{x:0,y:1.25};
}
/* 中点法沿场方向积分（参考 field.js 的 trace）：固定小弧长推进，不表示粒子轨迹或运动速度。 */
function em109Trace(x,y,flip,sign,scene){
  const pts=[[emf(x,2),emf(y,2)]],h=0.06*(sign||1),sc=scene||'bar';
  for(let i=0;i<420;i++){
    const b=em109SceneVector(sc,x,y,flip);if(b.m<1e-8)break;
    const mx=x+h*(b.x/b.m)/2,my=y+h*(b.y/b.m)/2,mid=em109SceneVector(sc,mx,my,flip);
    x+=h*mid.x/(mid.m||1);y+=h*mid.y/(mid.m||1);
    if(Math.abs(x)>3.1||Math.abs(y)>2.45||em109SceneInside(sc,x,y,0.005))break;
    pts.push([emf(x,2),emf(y,2)]);
  }
  return pts;
}
/* 对称撒种、双向追踪（参考 field.js 的 lines）：避免只在一端撒种造成视觉不对称。
 * scene 默认 bar，旧判据 em109FieldLines(false) 仍是 12 条，逐字零退化。 */
function em109FieldLines(flip,scene){
  const sc=scene||'bar',T=(x,y,s)=>em109Trace(x,y,flip,s,sc),out=[];
  if(sc==='horseshoe'){
    /* 从间隙与两臂外侧对称撒种，沿场方向双向追踪。 */
    for(const sy of [0.18,0.42,0.68])for(const s of [1,-1]){
      out.push(T(0.85,s*sy,-1).reverse().concat(T(0.85,s*sy,1).slice(1)));}
    for(const x of [-1.9,1.9])out.push(T(x,0.2,-1).reverse().concat(T(x,0.2,1).slice(1)));
    return out;
  }
  if(sc==='earth'){
    for(const sx of [1.25,1.6,2.0,2.45])for(const s of [1,-1]){
      out.push(T(s*sx,0,-1).reverse().concat(T(s*sx,0,1).slice(1)));}
    for(const sy of [1.25,1.8])for(const s of [1,-1])out.push(T(0,s*sy,-1).reverse().concat(T(0,s*sy,1).slice(1)));
    return out;
  }
  for(const sy of [0.42,0.78,1.22,1.75,2.3])for(const s of [1,-1]){
    const back=T(0,s*sy,-1).reverse();
    out.push(back.concat(T(0,s*sy,1).slice(1)));
  }
  for(const x of [-1.45,1.45])out.push(
    T(x,0.32,-1).reverse().concat(T(x,0.32,1).slice(1)));
  return out;
}
/* 铁屑／小磁针阵列的朝向：固定网格上取同一份场矢量的方向（元件层不自算物理）。 */
function em109Grid(flip,cols,rows,dx,dy,x0,y0,scene){
  const sc=scene||'bar',a=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=x0+i*dx,y=y0+j*dy;
    a.push({x:emf(x,1),y:emf(y,1),a:em109SceneAngle(sc,(x-360)/72,(300-y)/72,flip)});
  }
  return a;
}
/* 一份帧的过程量：全部由内核算好，元件层只读不算（第一百零一节硬规矩）。 */
function em109Augment(kind,q,R,F){
  F.em109={lines:[],grid:[],forceSide:0,probe:null,deviceLines:[],geomag:'off',showField:'off'};
  if(kind==='fieldDirection'){
    /* 第一百一十节：三场景共用一份「场矢量 → 探针角度／追踪线／格点朝向」，
     * 条形场景仍走旧的 em109FieldVector，旧判据零退化。 */
    const c=em109Clean({x:q.x,y:q.y,pole:q.pole,show:q.show,scene:q.scene});
    const p=em109Relocate({x:c.x,y:c.y},c.scene);
    F.em109.probe={x:p.x,y:p.y,scene:c.scene,
      angle:em109SceneAngle(c.scene,p.x,p.y,c.pole==='flipped'),
      flip:c.pole==='flipped',show:c.show,inside:em109SceneInside(c.scene,p.x,p.y,0.035)};
    if(c.show==='field')F.em109.lines=em109FieldLines(c.pole==='flipped',c.scene);
    if(c.show==='filings'||c.show==='needles')
      F.em109.grid=em109Grid(c.pole==='flipped',7,5,68,58,150,190,c.scene);
  }
  if(kind==='oersted'||kind==='solenoidField'){
    /* 第一百一十节：参考站「直接拖动磁针，探索不同位置的磁场」「叠加地磁」「显示装置磁感线」。
     * 装置场与地磁都只给方向，不给 B=μ₀I/(2πr)、20 μT、3 A 这类数值，也不进记录表。 */
    const c=em109Clean({x:q.x,y:q.y,device:q.device,geomag:q.geomag,showField:q.showField});
    /* solenoidField 本来就是通电螺线管那一课，装置场景由课决定，不再给它一个直导线选项。 */
    const dev=kind==='solenoidField'?'solenoid':c.device,p={x:c.x,y:c.y};
    F.em109.probe={x:p.x,y:p.y,device:dev,
      deviceAngle:(()=>{const v=em109DeviceVector(dev,p.x,p.y,q);
        return v.m?emf(Math.atan2(v.y,v.x)*180/Math.PI,1):null})(),
      angle:em109NeedleAngle(dev,p.x,p.y,q,c.geomag)};
    F.em109.geomag=c.geomag;F.em109.showField=c.showField;F.em109.device=dev;
    if(c.showField==='on'){
      /* 青蓝色装置磁感线：与探针的装置场方向同源，沿方向积分追踪，不另画一套装饰曲线。 */
      const v=em109DeviceVector(dev,p.x,p.y,q);
      if(v.m){
        const a=Math.atan2(v.y,v.x)*180/Math.PI;
        F.em109.deviceLines=[{x:p.x,y:p.y,a:emf(a,1),device:dev}];
      }
    }
  }
  if(kind==='solenoidDistribution'){
    /* 铁屑按「与条形磁体相似」的场方向排列，不再用到中心的方位角 ×0.4 那种放射状螺旋。 */
    F.em109.grid=em109Grid(R.poleR==='S',10,5,44,44,150,205);
    F.em109.lines=em109FieldLines(R.poleR==='S');
  }
  if(kind==='coilTwist'){
    /* 教材图 20.4-5：甲顺时针、乙平衡位置无力矩、丙受力阻碍继续转；断电不受力。 */
    F.em109.forceSide=R.power==='off'?0:(q.start==='a'?1:q.start==='b'?0:-1);
  }
  if(kind==='motorContinuous'){
    F.em109.kickNeeded=(q.mode==='scrape'||q.mode==='balance')&&q.nudge==='no';
    F.em109.fieldShown=q.field;
  }
  if(kind==='inductionCondition'){
    F.em109.motionSense=q.motion==='right'?1:q.motion==='left'?-1:0;
    F.em109.hasSource=false;  /* 教材回路只有灵敏电流计＋开关＋导线，没有电源。 */
  }
  if(kind==='handGenerator'){
    F.em109.steadyBrightness=R.brightness;
  }
  /* 第一百一十一节：参考站两页的「场景切换」与「画面标注」骨架，注入同一份帧。
   * 〔厂商作品页面·中〕motor 页显示复选 field/force/current/labels、induct 页画面标注复选；
   * 〔本项目工程判断·弱〕四档标注只是显隐组合，不给 I/B/v 数值，也不改教材结论。 */
  const SC=EM109_EXPLORE,mk=SC.marks.indexOf(q.marks)>=0?q.marks:'all';
  F.em111={scene:'',marks:mk,fieldShown:mk==='all'||mk==='field',
    forceShown:mk==='all'||mk==='force',currentShown:mk==='all'||mk==='force',
    labelsShown:mk==='all'};
  if(kind==='motorContinuous')F.em111.scene=SC.scenesMotor.indexOf(q.scene)>=0?q.scene:'motor';
  if(kind==='inductionCondition')F.em111.scene=SC.scenesInduct.indexOf(q.scene)>=0?q.scene:'cut';
}
/* 判断练习：借 motor.js/induct.js 的「题库＋选项＋答案＋解释＋展示态」结构，
 * 题目全部是教材定性结论，不给数值、不出高中题型，不进记录表与结论闸门。 */
const EM109_QUIZ=Object.freeze([
  {id:'field',q:'小磁针静止时，哪一端所指的方向规定为该点的磁场方向？',
   o:['N 极','S 极','整根磁针的指向'],a:0,
   e:'教材规定：小磁针静止时 N 极所指的方向就是该点磁场的方向。铁屑能显形状，但没有 N/S 标记，定不了方向。'},
  {id:'oersted',q:'奥斯特实验里，只把电源正负极对调，小磁针会怎样？',
   o:['偏转方向反过来','偏转消失','偏转方向不变'],a:0,
   e:'电流方向改变，电流周围的磁场方向也改变，所以磁针偏转方向反过来。'},
  {id:'wire1',q:'通电导线在磁场中，只对调电源正负极，导线运动方向怎样变？',
   o:['不变','反向','先停一下再同向'],a:1,
   e:'受力方向跟电流方向、磁感线方向都有关系；只改其中一个，受力方向相反。'},
  {id:'wire2',q:'同时对调电源正负极和磁极上下位置，导线运动方向怎样变？',
   o:['反向','不变','不受力'],a:1,
   e:'两个条件同时改变，受力方向不变。'},
  {id:'motor',q:'换向器的作用是什么？',
   o:['增大电流','在线圈刚转过平衡位置时改变电流方向','把磁体固定住'],a:1,
   e:'换向器让线圈刚转过平衡位置就换一次电流方向，才可能持续朝同一方向转动。'},
  {id:'balance',q:'线圈停在平衡位置时通电也不转，为什么？',
   o:['没有电流','两边受力大小相等方向相反且在同一直线上','磁体没磁性'],a:1,
   e:'平衡位置是线圈平面与磁感线垂直的位置，两边受力彼此平衡；用手拨一下离开这个位置才转得起来。'},
  {id:'induce1',q:'下列哪一组能产生感应电流？',
   o:['开关断开、导体左右切割','开关闭合、导体顺着磁感线上下动','开关闭合、导体左右切割磁感线'],a:2,
   e:'要同时满足「闭合电路」和「一部分导体做切割磁感线运动」两个条件。'},
  {id:'induce2',q:'只把磁极上下对调，感应电流方向怎样变？',
   o:['不变','反向','变成没有电流'],a:1,
   e:'感应电流方向跟导体运动方向和磁场方向有关；只改其中一个，电流方向反向。'},
  {id:'generator',q:'手摇发电机工作时的主要能量转化是？',
   o:['电能→机械能','机械能→电能','化学能→电能'],a:1,
   e:'发电机靠电磁感应，转动线圈切割磁感线产生电流，把机械能转化为电能。'},
  {id:'sceneHorse',q:'蹄形磁铁两臂间的间隙里，磁感线方向大致是？',
   o:['沿 U 形实体轮廓绕过去','从上臂 N 极指向下臂 S 极','从下臂 S 极指向上臂 N 极'],a:1,
   e:'磁体外部磁感线从 N 极出发回到 S 极；间隙里是从上臂 N 极到下臂 S 极，不是沿着 U 形实体的轮廓走。'},
  {id:'sceneEarth',q:'把地球看成理想磁偶极子时，赤道附近磁针 N 端大致指向哪里？（拓展场景）',
   o:['朝上','朝下','指向地理北极'],a:0,
   e:'在磁轴与地轴重合的理想模型里，赤道附近外部磁场方向向上，地理北极附近磁场指向地球；这只是定性拓展，不等于真实地磁场。'},
  {id:'oerstedGeomag',q:'奥斯特实验里关掉叠加的地磁、又断开开关，磁针会怎样？（示意模型）',
   o:['一定指北','没有确定方向，针尖隐藏','指向东西'],a:1,
   e:'关掉地磁又断电，水平方向没有可定向的场；示意模型把针尖隐藏表示没有确定方向，不表示磁针真的消失。'}
]);
function em109Quiz(id){return EM109_QUIZ.find(x=>x.id===id)||null}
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
/* ---- 第一百一十五节：奥斯特实验重构（参考《电与磁奥斯特实验.html》）----
 * 〔外部作品源码·用户提供的《电与磁奥斯特实验.html》，中〕`solveOersted()`／`drawField()`／
 *   `drawCompass()`／`syncPanel()`：纯函数内核 + state→solve→update 单向数据流、
 *   「① 横截面看磁场环绕 + ② 俯视看磁针偏转」两幅图、深色实时观察栏、四段因果链、
 *   右手定则 SVG、三次对照观察与判断练习、纸白底＋深蓝墨字＋青绿磁场＋铜色电流的配色层级。
 * 〔教材规范性·人教版 2024 九全 20.2，强〕演示装置是「小磁针上方与小磁针平行的直导线」，
 *   触接短时通电，断电／通电／对调电源正负极各做一组；结论只到「电流周围存在磁场，
 *   磁场方向跟电流方向有关」，右手定则只作定性判断。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想的、用虚线画、每条画一方向箭头；
 *   参考页的绿色圆环是实线/短虚线动画，这里仍按教材规矩画虚线并明写「磁感线（虚线，假想）」。
 * 〔拓展，不要求初中掌握〕参考页的 `B=μ₀I/(2πr)`、`tan α=B导线/B地`、50 μT 地磁、
 *   A/cm/μT 数值读数与偏角公式一律不搬：本课件改作「电流大小／竖直距离／磁针位置」三档
 *   定性示意，不进教材结论、学生记录表与结论闸门。
 * 〔本项目工程判断·弱〕环半径、箭长、偏角基数 38°、三档权重全是课堂示意量；
 *   像素按本课件 960×600 SVG 且右栏已有观察卡重排，由内核配置表给，元件层只读不算。 */
const EM115_OERSTED=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9',gold:'#e8bd55',green:'#16a34a'}),
  /* 两幅图共用一套版式：左横截面、右俯视，右侧 x≥636 仍是通用观察卡。 */
  layout:Object.freeze({
    left:Object.freeze({x:24,y:112,w:292,h:356,cx:170,cy:288,maxR:104,wireR:18,rings:[0.36,0.65,0.92]}),
    right:Object.freeze({x:326,y:112,w:294,h:356,cx:472,cy:258,R:88,top:136,
      battery:420,switchY:372,ret:602,resistorY:276})
  }),
  /* 第一百一十七节：三条定性下拉改「有范围的进度条」，范围与步长由这一张表给，
   * 宿主 EXPS 的 min/max/step、内核 emParams 的净化、判据的范围核对读同一份口径。 */
  ranges:Object.freeze({
    current:Object.freeze({min:0.5,max:1.5,step:0.1,def:1}),
    distance:Object.freeze({min:0.6,max:1.4,step:0.1,def:1}),
    needleSide:Object.freeze({min:0,max:1,step:1,def:0})
  }),
  /* 深链兼容：旧定性枚举仍可分享／复原，落到范围内等价数值（不进画面读数）。 */
  legacy:Object.freeze({
    current:Object.freeze({small:0.7,middle:1,large:1.3}),
    distance:Object.freeze({near:0.7,middle:1,far:1.3}),
    needleSide:Object.freeze({below:0,above:1})
  }),
  baseAngle:38,
  chain:Object.freeze(['闭合电路','导线中有电流','电流周围产生磁场','小磁针发生偏转']),
  rule:Object.freeze(['右手握住通电直导线，拇指指向电流方向。',
    '弯曲的四指所指方向，就是导线周围磁感线环绕方向。',
    '磁针 N 极沿该处磁场方向受力，因此发生偏转。']),
  tasks:Object.freeze([
    {key:'power',num:'观察 01',title:'通电，看磁针偏转',text:'导线沿南北放置，磁针在导线下方。闭合开关，看 N 极偏向哪边。',label:'闭合开关观察'},
    {key:'reverse',num:'观察 02',title:'换向，看偏转反转',text:'只调换电源正负极，比较电流箭头、磁场环绕和磁针方向。',label:'换向观察'},
    {key:'near',num:'观察 03',title:'靠近，看偏转增大',text:'保持电流不变，把磁针靠近导线，比较偏转角的变化。',label:'靠近导线观察'}
  ]),
  quiz:Object.freeze([
    {id:'q1',q:'1. 奥斯特实验直接说明什么？',o:['只有磁铁周围才有磁场','通电导线周围存在磁场','小磁针能产生持续电流'],a:'b',
     good:'正确。小磁针偏转说明通电导线周围存在磁场，这就是电流的磁效应。',
     bad:'本实验的关键不是磁针有磁性，而是通电导线也能产生磁场。闭合开关再观察。',ret:'闭合开关观察'},
    {id:'q2',q:'2. 只调换电源正负极，其他条件不变，会出现什么现象？',o:['电流方向、磁场方向和磁针偏转方向都反转','磁场方向不变，只有电流变大','磁针一定不再偏转'],a:'a',
     good:'正确。调换正负极会反转电流方向，磁场环绕方向随之反转，磁针偏转也反转。',
     bad:'调换正负极改变的是电流方向。看左侧绿色环绕箭头，再判断磁场方向。',ret:'换向观察'},
    {id:'q3',q:'3. 断开开关后，小磁针为什么会恢复南北指向？',o:['导线仍在产生同样的磁场','磁针失去了所有磁性','电流产生的磁场消失，磁针主要受地磁场作用'],a:'c',
     good:'正确。断电后电流产生的磁场消失，但地磁场仍存在，所以磁针恢复近似南北指向。',
     bad:'磁针的磁性没有消失，地磁场也没有消失。断电只是让电流产生的磁场消失。',ret:'断电观察'}
  ])
});
/* 定性偏角：电流越大、离导线越近偏转越大；磁针移到导线上方时偏转反向；断电归零。
 * 默认三档 middle/middle/below 与旧内核逐字相同（向北 −38°、向南 +38°），旧判据零退化。 */
/* 第一百一十七节：电流／距离两条滑杆是连续示意量（有范围），不再是三档枚举。
 * 距离数值越大＝离导线越远，合场越弱，所以按 1/d 进定性偏角；默认 1/1 仍是 −38°/+38°。 */
function em115Deflection(q){
  if(q.power!=='on')return 0;
  const O=EM115_OERSTED;
  const cur=emcl(Number(q.current)||O.ranges.current.def,O.ranges.current.min,O.ranges.current.max),
    /* 这里的 0.6..1.7 是 1/距离 之后的「合场权重」示意范围，不是滑杆的距离范围。 */
    dist=emcl(1/(Number(q.distance)||O.ranges.distance.def),0.6,1.7);
  const dir=q.direction==='north'?-1:1,side=Number(q.needleSide)>=0.5?-1:1;
  return emf(emcl(O.baseAngle*cur*dist,5,62)*dir*side,1);
}
function em115CurrentTag(v){const x=Number(v)||1;return x<0.85?'较小':x>1.15?'较大':'中等'}
function em115DistanceTag(v){const x=Number(v)||1;return x<0.85?'较近':x>1.15?'较远':'中等'}
function em115Observation(q,R,ew){
  if(q.power!=='on')return '电路断开：导线中没有电流，周围没有电流产生的磁场；小磁针在地磁场作用下指向南北。';
  const side=ew<0?'西':'东',place=Number(q.needleSide)>=0.5?'上方':'下方';
  return `导线${place}的磁场沿东西方向，与地磁场叠加，小磁针 N 极向${side}偏转。`
    +`改变电流方向，偏转也会反转（定性示意）。`;
}
/* 一帧一份：两幅图、深色观察栏、四段因果链、右手定则与观察任务全读 F.em115。 */
function em115Augment(kind,q,R,F){
  if(kind!=='oersted')return;
  const O=EM115_OERSTED,L=O.layout,closed=q.power==='on',inwards=q.direction==='north';
  const ew=!closed||R.angle===0?0:(R.angle<0?-1:1),sgn=inwards?1:-1;
  const hasField=closed,deflection=Math.abs(R.angle);
  const chain=[closed,closed,closed,closed&&R.angle!==0];
  /* 横截面：三圈虚线磁感线，每圈四个切向箭头；角度与箭头全部由内核算好。 */
  const rings=L.left.rings.map((k,i)=>{
    const rad=emf(L.left.maxR*k,1);
    const arrows=[0,1,2,3].map(n=>{
      const a=n*Math.PI/2+(i%2)*Math.PI/4;
      return {x:emf(L.left.cx+rad*Math.cos(a),1),y:emf(L.left.cy+rad*Math.sin(a),1),
        tx:emf(-Math.sin(a)*sgn,3),ty:emf(Math.cos(a)*sgn,3)};
    });
    return {r:rad,arrows:arrows};
  });
  /* 俯视：N 极红针尖沿合场偏转（0°＝正北），B导线 箭长随示意偏角变。 */
  const compass={angle:emf(90-F.needleAngle,1),
    fieldLen:emf(emcl(18+deflection*0.85,18,70),1),
    northX:L.right.cx,northY:emf(L.right.cy-L.right.R*0.58,1)};
  F.em115={
    power:q.power,closed:closed,direction:q.direction,current:q.current,distance:q.distance,
    /* 第一百一十七节：数值给观察卡/滑杆，定性词给中文标签，位置仍给元件层旧的 below/above。 */
    currentTag:em115CurrentTag(q.current),distanceTag:em115DistanceTag(q.distance),
    needleSideNum:Number(q.needleSide)||0,
    needleSide:Number(q.needleSide)>=0.5?'above':'below',
    geomag:q.geomag,showField:q.showField,device:q.device,
    deflection:R.angle,deflectionDeg:deflection,eastWest:ew,
    sideText:ew<0?'西':ew>0?'东':'北',hasField:hasField,inwards:inwards,
    chain:chain,chainOn:chain.filter(Boolean).length,
    observation:em115Observation(q,R,ew),
    currentLabel:!closed?'无电流':inwards?'电流向北 · 垂直纸面向内':'电流向南 · 垂直纸面向外',
    needleLabel:Number(q.needleSide)>=0.5?'磁针在导线上方':'磁针在导线下方',
    title:!closed?'断电，磁针指南北':`通电，N 极向${ew<0?'西':ew>0?'东':'北'}偏转`,
    rings:rings,compass:compass,
    ringRadius:emf(40+emcl(Number(q.distance)||1,0.6,1.4)*24,1),
    quiz:O.quiz,tasks:O.tasks,rule:O.rule,layout:L,palette:O.palette
  };
}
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
/* ---- 第一百一十八节：通电螺线管磁场表现层（参考《通电螺线管的磁场实验.html》）----
 * 〔教材规范性·人教版 2024 九全 20.2 演示／实验，强〕演示在螺线管两端各放一个小磁针、
 *   硬纸板均匀撒铁屑，通电后看小磁针指向、轻敲纸板看铁屑排列，改变电流方向再观察一次；
 *   分组实验「探究通电螺线管外部的磁场分布」要求把小磁针放到螺线管四周不同位置、
 *   在图上记录小磁针 N 极的方向（这个方向就是该点磁场方向）；教材原文明写
 *   「为使磁场加强，可以在螺线管中插入一根铁棒」，并要求「找出螺线管导线跟电源连接的位置，
 *   弄清螺线管导线中电流方向」；安培定则原文：用右手握住螺线管，让四指指向螺线管中电流
 *   的方向，则大拇指所指的那端就是螺线管的 N 极；结论只到「外部磁场与条形磁体相似、
 *   两端相当于两个磁极、极性与电流方向有关」。
 * 〔教材配套课件/教学设计·人教版 20.1/20.2，中偏强〕磁感线是假想曲线，用虚线画、
 *   每条画一方向箭头，画面明写「磁感线（虚线，假想）」；外部 N→S、内部 S→N；
 *   教学设计建议在管内、管外、两端等有代表性的位置放 4 个以上小磁针。
 * 〔外部作品源码·用户提供的《通电螺线管的磁场实验.html》，中〕`drawSolenoid()` 的
 *   N 匝椭圆（后半透明／前半实线）、每 3 匝电流箭头、空气芯/铁芯变色，
 *   `drawFieldLines()` 的 4 层上下对称闭合虚线＋方向箭头＋内部水平线，
 *   `drawCircuit()` 的完整供电回路（保护电阻／开关／直流电源／铜色电流箭头），
 *   `compassItems()`／`drawCompass()` 的 4 个固定位置小磁针＋金色可拖探针，
 *   `rule-layout` 右手螺旋定则图与 `field-table` 四处磁针 N 极方向对照。
 * 〔厂商作品页面·seesciencelab oersted-solenoid，中〕「切换旋转视角从端面看，朝观察者
 *   一侧为逆时针电流的端面是 N 极；判断时先确定观察的是哪一端」——据此补端面小窗。
 * 〔拓展，不要求初中掌握〕参考页 `solenoidField()` 的偶极场 `m(3x²/r⁵−1/r³)`、
 *   `EARTH_FIELD=.06`、`solveSolenoid()` 的 `strength=current*(turns/12)*(iron?3:1)`、
 *   A 数值读数、磁场相对强度 0.00、长螺线管近似、磁饱和与 `stepNeedle()` 指数趋近
 *   一律不搬：本项目只给「较小／中等／较大」「匝数变多／变少」定性示意，
 *   不进教材结论、学生记录表与结论闸门。
 * 〔本项目工程判断·弱〕像素版式、4 层间距、示意电流档、端面小窗半径全是课堂示意量；
 *   全部由本冻结配置表与下面纯函数算好，元件层只读 F.em118，不另算物理。 */
const EM118_SOLENOID=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9',gold:'#e8bd55',
    iron:'#aebdc3',ironLine:'#617983',air:'#f4f5ef',airLine:'#b7c1bb'}),
  /* 主画板 x=24..620、y=112..470；右侧 x=636..926 仍是通用观察卡与安培定则卡。 */
  layout:Object.freeze({
    cx:322,cy:236,L:140,R:38,scale:44,
    /* 中等档仍是改前那 4 层 [20,40,60,80]；最外层到 80 就到头，
     * 强弱只在同一片区域里改「疏密」，不把磁场的范围画大画小。 */
    layers:Object.freeze([20,40,60,80]),layerMax:80,
    circuit:Object.freeze({left:182,right:462,topY:374,bottomY:452,
      resistorX:172,switchX:462,batteryX:322,resistorY:413}),
    card:Object.freeze({x:636,y:392,w:290,h:86}),
    end:Object.freeze({cx:556,cy:158,r:30}),
    probe:Object.freeze({x:-1.6,y:-1.5}),
    /* 公共可拖磁针用 109 的 ±2.8／±2.3 世界坐标，118 画面用 44px 一档；
     * 这个比例把 109 的四个预设正好折回教材「右端外 3.5／正上方 2.05」两处。 */
    probeK:3.5/1.93
  }),
  ranges:Object.freeze({
    currentLevel:Object.freeze({min:0.5,max:1.5,step:0.1,def:1}),
    turns:Object.freeze({min:6,max:18,step:1,def:8})
  }),
  marks:Object.freeze(['all','field','current','none']),
  /* 课堂示意的「磁场强弱」分档：电流档、匝数、铁芯三项只给等级，不给 B／μT／相对强度数值。
   * 〔教材规范性·人教版 2024 九全 20.2 实验，强〕「为使磁场加强，可以在螺线管中插入一根铁棒」；
   * 〔教材规范性·人教社《5.3 磁场 磁感应强度》教学设计／人教版 20.1 配套提纲，强〕
   *   「磁感线的相对疏密程度表示磁场的强弱」「磁场强的地方曲线密集一些，较弱的地方稀疏一些」
   *   「磁感线是假想曲线，用虚线画，每条一方向箭头，任何两条不相交，一般对称地画一些」；
   * 〔本章复习提纲·中〕增强通电螺线管磁场的三种办法：插入铁芯、增加匝数、增大电流。
   * 〔科普文章·科普中国，经验总结，弱于教材〕「磁感线画几条，没有标准答案……图的条数是人定的，
   *   磁场的强弱大小跟画多画少毫无关系——数铁屑图上的线，数不出磁场强度来」。
   *   据此用同一片区域里 2/4/6 层等间距虚线表示「疏→密」，最外层恒在 80px 处，
   *   并在画面明写「条数不是实测数据」，不让学生把数线当成量场强。
   * 默认 (1,8,空气芯) 落在中等档，4 层 [20,40,60,80] 与改前完全一致，旧判据零退化。 */
  strength:Object.freeze({
    /* 权重取到「任一控件单独拉满或拉到最小都能看出一档变化」，默认档仍是中等。 */
    base:0.30,wCurrent:0.50,wTurns:0.34,wCore:0.30,low:0.25,high:0.55,
    /* layers＝上下各几层（每层上下各 1 条，故条数＝layers×2）：较弱 4 条、中等 8 条、较强 12 条。 */
    grades:Object.freeze([
      Object.freeze({tag:'较弱',layers:2,width:1.5,alpha:0.34,bars:1}),
      Object.freeze({tag:'中等',layers:4,width:2,alpha:0.54,bars:2}),
      Object.freeze({tag:'较强',layers:6,width:3.2,alpha:0.9,bars:3})
    ])
  }),
  /* 教材「四周不同位置记录 N 极方向」的四个代表点；dir 是右端为 N 极时 N 极角（0＝向右）。 */
  probes:Object.freeze([
    Object.freeze({key:'right',label:'右端外',x:3.5,y:0,dir:0,line:'磁感线从 N 极出来'}),
    Object.freeze({key:'left',label:'左端外',x:-3.5,y:0,dir:0,line:'磁感线进入 S 极'}),
    Object.freeze({key:'above',label:'正上方',x:0,y:2.05,dir:180,line:'外部由 N 极回到 S 极'}),
    Object.freeze({key:'inside',label:'内部',x:0,y:0,dir:0,line:'内部由 S 极指向 N 极'})
  ]),
  rule:Object.freeze([
    '用右手握住螺线管',
    '四指顺着各匝电流方向',
    '拇指所指那端就是 N 极'
  ]),
  chain:Object.freeze(['闭合电路','线圈中有电流','周围产生磁场','小磁针发生偏转']),
  /* 旧枚举深链兼容（117 节同款）：定性词落回范围内等价数值，不进画面读数。 */
  legacy:Object.freeze({currentLevel:Object.freeze({small:0.7,middle:1,large:1.3})})
});
function em118World(x,y,L){
  const G=L.layout;return {x:emf(G.cx+x*G.scale,1),y:emf(G.cy-y*G.scale,1)};
}
function em118CurrentTag(v){const x=Number(v)||1;return x<0.85?'较小':x>1.15?'较大':'中等'}
/* 综合强弱示意：三项归一到 0..1 再按课堂示意权重合成，只分三档不量化。
 * 〔本项目工程判断·弱〕base/权重/阈值全是示意量，不是教材给的实测数据。 */
function em118Strength(level,turns,core){
  const O=EM118_SOLENOID,S=O.strength,R=O.ranges,
    a=emcl((emcl(Number(level)||R.currentLevel.def,R.currentLevel.min,R.currentLevel.max)
      -R.currentLevel.min)/(R.currentLevel.max-R.currentLevel.min),0,1),
    t=emcl((Math.round(emcl(Number(turns)||R.turns.def,R.turns.min,R.turns.max))
      -R.turns.min)/(R.turns.max-R.turns.min),0,1),
    i=core?1:0,
    a0=(R.currentLevel.def-R.currentLevel.min)/(R.currentLevel.max-R.currentLevel.min),
    t0=(R.turns.def-R.turns.min)/(R.turns.max-R.turns.min),
    s=emf(emcl(S.base+S.wCurrent*(a-a0)+S.wTurns*(t-t0)+S.wCore*i,0,1),2),
    g=s<S.low?0:s<S.high?1:2;
  return Object.freeze({s:s,grade:g,tag:S.grades[g].tag,layers:S.grades[g].layers,
    width:S.grades[g].width,alpha:S.grades[g].alpha,bars:S.grades[g].bars});
}
/* 同一片区域里等间距排 n 层：最强只到 layerMax，档位只改疏密、不改磁场范围。
 * 中等 4 层正好回到改前 [20,40,60,80]，上下对称且任意两条不相交（教材配套规矩）。 */
function em118LayerOffsets(strength){
  const O=EM118_SOLENOID,G=O.layout,
    n=Math.round(emcl((strength&&strength.layers)||G.layers.length,1,8)),out=[];
  for(let i=1;i<=n;i++)out.push(emf(G.layerMax*i/n,1));
  return Object.freeze(out);
}
/* 随强弱示意档增减「上下对称闭合磁感线」的层数：每层上下各一条两段二次贝塞尔，
 * 端点都在两端极面上，与参考页 drawFieldLines 同形态；
 * 箭头方向按教材「外部 N→S、内部 S→N」，疏密/深浅只作定性示意。 */
function em118FieldLines(dir,level,show,strength){
  const O=EM118_SOLENOID,G=O.layout,lines=[];
  if(!show)return lines;
  const S=strength||em118Strength(level,O.ranges.turns.def,false),
    alpha=S.alpha,iw=S.width;
  em118LayerOffsets(S).forEach((sp,i)=>{
    const top=G.cy-G.R-sp,bottom=G.cy+G.R+sp;
    ['top','bottom'].forEach(side=>{
      const y=side==='top'?top:bottom;
      const d=`M ${G.circuit.right} ${G.cy} Q ${G.cx+G.L+52} ${y} ${G.cx} ${y}`
        +` Q ${G.cx-G.L-52} ${y} ${G.circuit.left} ${G.cy}`;
      /* 外部由 N（右，dir>0）回到 S（左）：箭头在顶端水平线上向左；dir<0 反向。 */
      const a=dir>0?28:-28;
      lines.push({d:d,layer:i,side:side,alpha:alpha,width:iw,
        arrow:{x1:emf(G.cx+a,1),y1:y,x2:emf(G.cx-a,1),y2:y}});
    });
  });
  return lines;
}
/* 立体螺线管：N 匝椭圆的前半实线／后半淡线、每 3 匝一个正面导线电流箭头。 */
function em118Coil(turns,dir,core){
  const O=EM118_SOLENOID,G=O.layout,
    n=Math.round(emcl(Number(turns)||O.ranges.turns.def,O.ranges.turns.min,O.ranges.turns.max)),
    left=G.cx-G.L,step=G.L*2/(n-1),rx=Math.min(11,G.L*2/n*0.38);
  const turnsArr=[];
  for(let i=0;i<n;i++){
    const x=emf(left+i*step,1),front=dir>0?13:-13;
    turnsArr.push({x:x,rx:emf(rx,1),ry:G.R,
      arrow:(i%3===1||n<=8&&i%2===0)
        ?{x:emf(x+rx,1),y1:emf(G.cy-front,1),y2:emf(G.cy+front,1)}:null});
  }
  return {n:n,left:left,right:G.cx+G.L,turns:turnsArr,core:!!core,
    fill:core?O.palette.iron:O.palette.air,stroke:core?O.palette.ironLine:O.palette.airLine,
    body:{x:emf(left-4,1),y:emf(G.cy-G.R*0.55,1),w:emf(G.L*2+8,1),h:emf(G.R*1.1,1)}};
}
/* 四处小磁针：右端为 N 极时右端外/左端外/内部都向右、正上方向左；换向全反；断电指北。 */
function em118Needles(q,dir,closed){
  const O=EM118_SOLENOID,G=O.layout;
  return O.probes.map(p=>{
    const w=em118World(p.x,p.y,O),angle=!closed?90:(dir>0?p.dir:(p.dir+180)%360);
    return {key:p.key,label:p.label,line:p.line,x:w.x,y:w.y,angle:angle,
      note:!closed?'指北（地磁）':(angle===0?'N 极向右':'N 极向左')};
  });
}
/* 完整供电回路：两端引出线、保护电阻、开关、直流电源＋－、铜色电流箭头。 */
function em118Circuit(q,dir,closed){
  const O=EM118_SOLENOID,G=O.layout,C=G.circuit;
  return {left:C.left,right:C.right,topY:C.topY,bottomY:C.bottomY,
    resistorX:C.resistorX,resistorY:C.resistorY,batteryX:C.batteryX,
    closed:closed,dir:dir,plusRight:dir>0,
    arrows:closed?[
      {x1:C.batteryX+45-dir*32,y1:C.bottomY,x2:C.batteryX+45+dir*32,y2:C.bottomY},
      {x1:C.batteryX-45-dir*32,y1:C.bottomY,x2:C.batteryX-45+dir*32,y2:C.bottomY},
      {x1:C.right,y1:C.resistorY+60+dir*16,x2:C.right,y2:C.resistorY+60-dir*16},
      {x1:C.left,y1:C.resistorY-60-dir*16,x2:C.left,y2:C.resistorY-60+dir*16}
    ]:[]};
}
/* 从右端看：逆时针电流那一端是 N 极（seesciencelab 页「旋转视角从端面看」）。 */
function em118EndView(q,dir,closed){
  const O=EM118_SOLENOID,G=O.layout.end;
  return {cx:G.cx,cy:G.cy,r:G.r,dir:dir,closed:closed,
    pole:!closed?'':(dir>0?'N 极':'S 极'),
    winding:dir>0?'逆时针':'顺时针'};
}
/* 画面里真的画出来的那些闭合磁感线（每层上下各两段二次贝塞尔）：
 * 传入当前档的 strength，用与 em118FieldLines 同一份层距，强弱一变线集就跟着变，
 * 公共可拖磁针、装置场虚线与四条规则都读它，不会再出现「画面变了、组件还按旧线」。
 * 不传时回退中等 4 层，旧深链与旧调用形态兼容。 */
function em118FieldGeometry(strength){
  const G=EM118_SOLENOID.layout,segs=[];
  em118LayerOffsets(strength).forEach(sp=>{
    ['top','bottom'].forEach(side=>{
      const y=side==='top'?G.cy-G.R-sp:G.cy+G.R+sp;
      segs.push([[G.circuit.right,G.cy],[G.cx+G.L+52,y],[G.cx,y]]);
      segs.push([[G.cx,y],[G.cx-G.L-52,y],[G.circuit.left,G.cy]]);
    });
  });
  return segs;
}
/* 按磁感线求任一点局部方向（数学角，0＝向右、90＝指北）：
 * 外部取最近贝塞尔采样点的切线，两端轴线带与管内水平带按教材给轴向方向；
 * 断电没有螺线管磁场时返回 null（叠加地磁则指北）；换向整场翻转。
 * 〔本项目工程判断·弱〕这是课堂示意的方向函数，不是 B 的数值计算。 */
function em118FieldDirection(u,v,dir,closed,geomag,strength){
  if(!closed)return geomag==='on'?90:null;
  const O=EM118_SOLENOID,G=O.layout,P=em118World(u,v,O);
  let ang;
  const onAxis=Math.abs(P.y-G.cy)<12&&Math.abs(P.x-G.cx)>G.L-10,
    inner=Math.abs(P.y-G.cy)<G.R*0.6&&Math.abs(P.x-G.cx)<G.L;
  if(onAxis||inner)ang=dir>0?0:180;   /* 两端沿轴、管内 S→N */
  else{
    let best=null,bd=Infinity;
    em118FieldGeometry(strength).forEach(seg=>{
      for(let i=0;i<=120;i++){
        const t=i/120,m=1-t,
          x=m*m*seg[0][0]+2*m*t*seg[1][0]+t*t*seg[2][0],
          y=m*m*seg[0][1]+2*m*t*seg[1][1]+t*t*seg[2][1],
          dx=2*m*(seg[1][0]-seg[0][0])+2*t*(seg[2][0]-seg[1][0]),
          dy=2*m*(seg[1][1]-seg[0][1])+2*t*(seg[2][1]-seg[1][1]),
          d=(x-P.x)**2+(y-P.y)**2;
        if(d<bd){bd=d;best={dx:dx,dy:dy}}
      }
    });
    const s=dir>0?1:-1;
    ang=best?(Math.atan2(-best.dy*s,best.dx*s)*180/Math.PI+360)%360:(dir>0?180:0);
  }
  if(geomag==='on'){
    const r=ang*Math.PI/180;
    ang=(Math.atan2(Math.sin(r)+0.9,Math.cos(r))*180/Math.PI+360)%360;
  }
  return emf(ang,1);
}
function em118Observation(q,dir,closed,core,tag){
  if(!closed)return '断电后螺线管磁场消失，小磁针主要受地磁场作用，指向南北；两端暂不标 N、S 极。';
  return `从右端看电流${dir>0?'逆时针':'顺时针'}，右端为 ${dir>0?'N':'S'} 极、左端为 ${dir>0?'S':'N'} 极；`
    +`电流${tag}${core?'，管内插有铁棒（教材：为使磁场加强）':''}。`
    +`把小磁针放到四周不同位置，记下各处 N 极方向，再看外部磁感线由 N 回到 S、内部由 S 指向 N。`;
}
/* 一帧一份：装置、场线、磁针、回路、端面、安培定则与观察卡全读 F.em118。 */
function em118Augment(kind,q,R,F){
  if(kind!=='solenoidField')return;
  const O=EM118_SOLENOID,closed=q.power!=='off',dir=q.current==='ccw'?1:-1,
    level=emcl(Number(q.currentLevel)||O.ranges.currentLevel.def,
      O.ranges.currentLevel.min,O.ranges.currentLevel.max),
    core=q.core==='iron',turns=Number(q.turns)||O.ranges.turns.def,
    showField=q.showField!=='off',marks=q.marks||'all',tag=em118CurrentTag(level);
  const strength=em118Strength(level,turns,core),
    field=em118FieldLines(dir,level,showField&&closed,strength),
    inner={x1:emf(O.layout.cx-dir*30,1),x2:emf(O.layout.cx+dir*30,1),y:O.layout.cy,
      show:showField&&closed};
  const chain=[closed,closed,closed&&level>0,closed];
  /* 公共可拖磁针（109 节 em97ProbeParts）在这一课的位置与方向：
   * 109 世界坐标按比例折回 118 画面坐标，方向按上面那份磁感线几何算，
   * 全部在这一份帧里定好，元件层与工具条只读不算。 */
  const pk=O.layout.probeK,
    pw={x:emf(emcl(Number(q.x)||0,-2.8,2.8)*pk,2),
      y:emf(emcl(Number(q.y)||0,-2.3,2.3)*pk,2)},
    ppix=em118World(pw.x,pw.y,O),
    pangle=em118FieldDirection(pw.x,pw.y,dir,closed,q.geomag,strength);
  /* 「显示装置磁感线」的青蓝虚线原本按 109 旧坐标系画，会与公共探针脱节；
   * 同帧后处理成同一点、同一方向，仍由 109 的公共画法 em97DeviceFieldParts 画。 */
  if(F.em109&&F.em109.deviceLines&&F.em109.deviceLines.length&&pangle!==null)
    F.em109.deviceLines=[{x:pw.x,y:pw.y,a:pangle,device:'solenoid'}];
  F.em118={
    closed:closed,dir:dir,power:q.power,current:q.current,currentLevel:level,currentTag:tag,
    turns:turns,core:core,marks:marks,showField:showField,strength:strength,
    layerOffsets:em118LayerOffsets(strength),
    poleR:dir>0?'N':'S',poleL:dir>0?'S':'N',
    geomag:q.geomag,step:q.step,show:q.show,probeKey:q.probeKey||'custom',
    field:field,inner:inner,coil:em118Coil(turns,dir,core),
    needles:em118Needles(q,dir,closed),circuit:em118Circuit(q,dir,closed),
    endView:em118EndView(q,dir,closed),
    rule:O.rule,chain:chain,chainOn:chain.filter(Boolean).length,
    probe:Object.freeze({x:pw.x,y:pw.y,k:pk,pix:Object.freeze(ppix),angle:pangle}),
    observation:em118Observation(q,dir,closed,core,tag),
    title:!closed?'断电，没有螺线管磁场':`通电，右端为 ${dir>0?'N':'S'} 极`,
    layout:O.layout,palette:O.palette,ranges:O.ranges
  };
}
/* ---- 第一百二十节：两个教材探究实验的参考作品「表现层＋功能」内核块 ----
 * 参考作品（用户提供的《探究通电螺线管磁场与电磁铁磁性强弱.html》，中）：
 *   实验一 drawFilings/drawFieldLines/drawCircuit1/drawSolenoid1/compassItems/drawCompass1/
 *     probeHandle 拖动与四个预设、磁感线／铁屑显示开关、右端左端极性与探针 N 极读数；
 *   实验二 strengthLayout/drawElectromagnet/drawPaperclip/compareElectromagnets/
 *     三个快捷对照、恢复相同条件、同时通断电、记录本次对照与清空记录、A/B 条件卡。
 * 【教材依据 · 四段对应】
 * ① 教材原文〔人教版 2024 九全 20.2 实验，强〕「探究通电螺线管外部的磁场分布」：
 *    在玻璃板上装好螺线管、板面均匀撒满铁屑，通电后轻敲玻璃板，观察铁屑分布；
 *    在螺线管一端放小磁针判断 N、S 极；改变电流方向、改变绕线方向后重复判断。
 *    〔人教版 2024 九全 20.3／配套课件与教学设计，强〕「探究影响电磁铁磁性强弱的因素」：
 *    实验方法为控制变量法与转换法；根据吸引大头针／曲别针／铁钉的多少判断磁性强弱；
 *    匝数一定时电流越大磁性越强，电流一定时匝数越多磁性越强；器材含学生电源、
 *    电流表、滑动变阻器、开关、导线、大头针；匝数对照时把不同匝数的电磁铁串联保证电流相等。
 *    〔教材配套教学设计·人教版 20.1，中偏强〕「双显影：小磁针定方向，铁屑定形状」，
 *    「照着铁屑排列画带箭头的假想曲线」，「磁感线是假想的、用虚线画、每条一箭头、
 *    不相交、一般对称地画一些」；〔科普/教学设计，中〕先观察铁屑与小磁针再打开磁感线，
 *    避免把画出来的线当成直接实验事实。
 * ② 装置与器材：实验一有机玻璃板＋铁屑＋螺线管＋小磁针＋保护电阻＋开关＋低压直流电源；
 *    实验二 A／B 两台并排电磁铁（竖立铁芯＋横向椭圆绕线）＋一盒回形针（教材的大头针／曲别针）
 *    ＋中间对照分隔线；A 固定为教材基准组，B 为当前组，并排只为方便比数量，
 *    画面明写「并排对照示意，不是教材原装置照片」，教材原装置是串联不同匝数的电磁铁。
 * ③ 控件与记录：实验一保留教材四步／绕线方向／电流方向，补通断、磁感线／铁屑显示、
 *    四个探针预设与拖动；记录表仍是「步骤／铁屑排列／右端极性／小磁针 N 极」四列。
 *    实验二保留基准／只改电流／只改匝数／只换棒四步，补同时通断电、快捷对照、
 *    控制变量判定（差异数 0／1／>1）与画面里的多组对照记录，不给 A／匝数／相对强度数值。
 * ④ 判据：画面锚点、内核纯函数同源、教材边界、真人控件、全范围网格、反例课、0 相压。
 * 【不搬（拓展，不要求初中掌握）】参考作品的 EARTH_FIELD=.06、偶极场 m(3x²/r⁵−1/r³)、
 *   bx/by/magnitude、1.5 A 与 0.00 相对强度读数、strength=current*(turns/10)*(iron?2.5:1)、
 *   pins=round(strength*3)、stepAngle/stepValue 指数趋近、深色右栏与判断练习、教师提示。
 *   右栏只做中学三步，非做中学表现一律进 SVG 画面；磁感线统一 6 4 虚线并标「虚线，假想」。
 * 〔本项目工程判断·弱〕像素版式、铁屑网格抖动、示意针数、相对强弱格数全是课堂示意量。 */
const EM120_EXPLORE=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9',gold:'#e8bd55',
    iron:'#aebdc3',ironLine:'#617983',air:'#f4f5ef',airLine:'#b7c1bb',
    wood:'#d9b483',woodLine:'#8a6a43',copperBar:'#c87845',copperBarLine:'#8a4f2c'}),
  /* 实验一沿用第一百一十八节那套已被放大复核过的螺线管布局，
   * 这样 em118FieldLines/Coil/Circuit/Needles/FieldDirection 与元件画法可直接复用，
   * 同一章三课（观察磁场／外部磁场分布／电磁铁）的装置表现不会各画一套。 */
  field:Object.freeze({
    showLines:Object.freeze(['on','off']),showFilings:Object.freeze(['on','off']),
    probes:Object.freeze([
      Object.freeze({key:'right',label:'右端外',x:3.5,y:0}),
      Object.freeze({key:'left',label:'左端外',x:-3.5,y:0}),
      Object.freeze({key:'above',label:'正上方',x:0,y:2.05}),
      Object.freeze({key:'inside',label:'内部对比',x:0,y:0})
    ]),
    /* 网格步长按本课 596px 画板收过（参考页 canvas 1048px 用 .55/.52，
     * 直接搬会把大半铁屑切在画板外，只剩 51 粒；这里约 140 粒）。 */
    filings:Object.freeze({ix:8,iy:6,stepX:.36,stepY:.34,lenMin:4,lenMax:9,innerX:1.75,innerY:.58}),
    k:3.5/1.93
  }),
  /* 实验二：A 固定为教材基准组（电流小／匝数少／铁棒），B 是当前组；
   * 三档只是定性示意，不给公式、不给 A 或匝数数值。 */
  strength:Object.freeze({
    base:Object.freeze({current:'small',turns:'few',core:'iron'}),
    presets:Object.freeze(['same','current','turns','core']),
    coreNames:Object.freeze({wood:'木棒',copper:'铜棒',iron:'铁棒'}),
    currentNames:Object.freeze({small:'小',large:'大'}),
    turnsNames:Object.freeze({few:'少',many:'多'}),
    maxPins:18,maxRecords:4,
    layout:Object.freeze({a:190,b:454,mid:322,coreTop:156,coreBottom:330,
      coreW:30,coilRx:44,coilRy:6,trayY:404,barY:440,barW:132})
  })
});
function em120Hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
/* 铁屑阵列：断电时无规则取向（hash 定角，同一帧稳定），通电后沿该处磁场方向排短线。
 * 角度只由第一百一十八节那份磁感线几何给，元件层不再另算物理。 */
function em120Filings(show,closed,dir,strength){
  const C=EM120_EXPLORE.field.filings,O=EM118_SOLENOID,G=O.layout,out=[];
  if(!show)return out;
  for(let ix=-C.ix;ix<=C.ix;ix++)for(let iy=-C.iy;iy<=C.iy;iy++){
    const x=ix*C.stepX+(em120Hash(ix*31+iy*17)-.5)*.16,
      y=iy*C.stepY+(em120Hash(ix*13-iy*29)-.5)*.14,seed=ix*41+iy*73;
    if(Math.abs(x)<C.innerX&&Math.abs(y)<C.innerY)continue;
    const P=em118World(x*EM120_EXPLORE.field.k,y*EM120_EXPLORE.field.k,O);
    if(P.x<30||P.x>612||P.y<118||P.y>368)continue;
    const a=closed?em118FieldDirection(x*EM120_EXPLORE.field.k,y*EM120_EXPLORE.field.k,
      dir,true,'off',strength):em120Hash(seed)*Math.PI*2;
    const len=C.lenMin+em120Hash(seed+2)*(C.lenMax-C.lenMin);
    out.push(Object.freeze({x:emf(P.x,1),y:emf(P.y,1),a:emf(a,1),len:emf(len,1),seed:seed}));
  }
  return Object.freeze(out);
}
/* 控制变量判定（参考页 compareElectromagnets 的教材化等价）：
 * 只改一项才能据此判断是哪个因素影响磁性；多项同时改要给黄色提示。 */
function em120Compare(a,b,pinsA,pinsB){
  const S=EM120_EXPLORE.strength,diffs=[];
  if(a.current!==b.current)diffs.push('电流');
  if(a.turns!==b.turns)diffs.push('匝数');
  if(a.core!==b.core)diffs.push('插入的棒');
  if(!diffs.length)return Object.freeze({valid:true,diffs:Object.freeze([]),kind:'same',
    text:'A、B 条件完全相同，吸起大头针数量相同，可作为对照起点。'});
  if(diffs.length>1)return Object.freeze({valid:false,diffs:Object.freeze(diffs),kind:'multi',
    text:`当前同时改变了${diffs.join('、')}，不能仅据此判断是哪一个因素影响磁性。`});
  const stronger=pinsA===pinsB?'相同':pinsA>pinsB?'A 更强':'B 更强';
  return Object.freeze({valid:true,diffs:Object.freeze(diffs),kind:diffs[0],
    text:`只改变了${diffs[0]}：${stronger}。比较吸起大头针的数量，判断${diffs[0]}对磁性强弱的影响。`});
}
/* 教材「转换法」示意针数：只给能比较多少的示意枚数，不给公式、不给实测值、不给相对强度。 */
function em120Pins(cur,turns,core){
  /* 与 emPhysics('electromagnet') 的 R.pins 同一份示意算法，否则 A（基准）与 B（当前）
   * 条件完全相同时会出现「9 枚 vs 12 枚」，把对照起点画坏了。 */
  const I=cur==='large'?2:1,N=turns==='many'?2:1,C=core==='iron'?3:core==='copper'?1:1,
    n=Math.round(4*I*N*C);
  return Math.round(emcl(n,0,EM120_EXPLORE.strength.maxPins));
}
function em120Unit(key,cur,turns,core,pins){
  const S=EM120_EXPLORE.strength;
  return Object.freeze({key:key,current:cur,turns:turns,core:core,pins:pins,
    label:`电流${S.currentNames[cur]}／${S.turnsNames[turns]}匝／${S.coreNames[core]}`,
    tag:`${S.currentNames[cur]}电流 · ${S.turnsNames[turns]}匝 · ${S.coreNames[core]}`});
}
function em120Observation(kind,q,R,F,O){
  if(kind==='solenoidDistribution'){
    if(!O.closed)return '断开开关后螺线管磁场消失，铁屑无规则取向；闭合开关并轻敲玻璃板再看形状。';
    return `铁屑沿磁场方向排成曲线，形状与条形磁体相似；铁屑没有 N/S 标记，`
      +`只显形状、定不了方向，要放小磁针看 N 极。右端为 ${R.poleR} 极、左端为 ${R.poleL} 极；`
      +`改变电流方向或绕线方向，两端极性会跟着变。`;
  }
  const A=O.a,B=O.b,C=O.compare;
  return `A（教材基准组）吸起 ${A.pins} 枚、B（当前组）吸起 ${B.pins} 枚（课堂示意量）。`
    +C.text+` 磁性强弱看不见，用吸起大头针的多少来比较（转换法）；每次只改一个条件（控制变量法）。`;
}
/* 一帧一份：两课各自把画面、读数、判定算好挂到 F.em120，元件层与独立块只读不算。 */
function em120Augment(kind,q,R,F){
  if(kind!=='solenoidDistribution'&&kind!=='electromagnet')return;
  const C=EM120_EXPLORE;
  if(kind==='solenoidDistribution'){
    const G=EM118_SOLENOID.layout,O=EM118_SOLENOID,
      closed=q.power!=='off',dir=R.poleR==='N'?1:-1,
      showLines=q.showLines!=='off',showFilings=q.showFilings!=='off',
      strength=em118Strength(1,8,false),
      field=em118FieldLines(dir,1,showLines&&closed,strength),
      filings=em120Filings(showFilings,closed,dir,strength),
      pk=C.field.k,
      px=emf(emcl(Number(q.x)||0,-2.8,2.8)*pk,2),
      py=emf(emcl(Number(q.y)||0,-2.3,2.3)*pk,2),
      ppix=em118World(px,py,O),
      pangle=closed?em118FieldDirection(px,py,dir,true,'off',strength):null,
      inner={x1:emf(G.cx-dir*30,1),x2:emf(G.cx+dir*30,1),y:G.cy,show:showLines&&closed};
    /* 公共可拖磁针（109 节 em97ProbeParts）与画面、工具条、装置场虚线同读这一份帧。 */
    if(F.em109&&F.em109.deviceLines&&F.em109.deviceLines.length&&pangle!==null)
      F.em109.deviceLines=[{x:px,y:py,a:pangle,device:'solenoidDistribution'}];
    F.em120=Object.freeze({
      kind:kind,closed:closed,dir:dir,step:q.step,winding:q.winding,current:q.current,
      poleR:R.poleR,poleL:R.poleL,needleAngle:R.needleAngle,
      showLines:showLines,showFilings:showFilings,probeKey:q.probeKey||'right',
      strength:strength,field:field,inner:inner,filings:filings,
      coil:em118Coil(8,dir,false),circuit:em118Circuit(q,dir,closed),
      needles:em118Needles(q,dir,closed),
      probe:Object.freeze({x:px,y:py,pix:Object.freeze(ppix),angle:pangle}),
      layout:G,palette:C.palette,ranges:C.field,
      observation:em120Observation(kind,q,R,F,{closed:closed}),
      title:closed?'通电：铁屑显出形状，小磁针显出方向':'断电，铁屑取向杂乱'
    });
    return;
  }
  const S=C.strength,closed=q.power!=='off',A=S.base,
    B={current:q.current,turns:q.turns,core:q.core},
    pinsA=closed?em120Pins(A.current,A.turns,A.core):0,
    /* B 的针数沿用 emFrame 的相位动画 F.pins（旧判据依赖 R.pins*ph），不另算一份；
     * 但画面每侧最多画 maxPins 枚，读数必须一起封顶，否则「B 24 枚、画面只亮 18 枚」。 */
    pinsB=closed?Math.round(emcl(Math.round(F.pins||0),0,S.maxPins)):0,
    a=em120Unit('a',A.current,A.turns,A.core,pinsA),
    b=em120Unit('b',B.current,B.turns,B.core,pinsB),
    cmp=em120Compare(A,B,pinsA,pinsB);
  F.em120=Object.freeze({
    kind:kind,closed:closed,step:q.step,preset:q.preset||'same',power:q.power,
    a:a,b:b,compare:cmp,pinsA:pinsA,pinsB:pinsB,
    coreNames:S.coreNames,layout:S.layout,palette:C.palette,ranges:S,
    observation:em120Observation(kind,q,R,F,{a:a,b:b,compare:cmp}),
    title:closed?`A 吸起 ${pinsA} 枚，B 吸起 ${pinsB} 枚`:'同时断电，回形针落下'
  });
  /* 第一百二十节放大复核：旧状态栏是单组 24 枚的示意量，与 A/B 并排画面最多 18 枚不同源。
   * emSolve 读 F.statusText、emRecord 与 emReadout 也读同一帧，这里只覆盖本帧文本。 */
  F.statusText=closed
    ?`A（教材基准组）吸起 ${pinsA} 枚、B（当前组）吸起 ${pinsB} 枚（课堂示意量，用来比较磁性强弱）。每次只改电流、匝数、插入的棒三者中的一个。`
    :'同时断电，A、B 的回形针都落回托盘（课堂示意量）。每次只改电流、匝数、插入的棒三者中的一个。';
}
/* ---- 第一百二十一节：探究什么情况下磁可以生电，参考《研究手摇发电机》同源表现与交互 ----
 * 〔教材规范性·人教版 2024 九全 20.6 实验，强〕导线 ab 水平置于蹄形磁体 N/S 极缝里，
 *   与灵敏电流计、开关组成闭合回路；按表格分别让导线静止、顺着磁感线上下动、左右切割、
 *   斜着动、断开开关再动，以及导线不动让磁体动，记「开关／磁场方向／运动方向／指针偏转」。
 *   结论：闭合电路的一部分导体做切割磁感线运动才产生感应电流；方向与磁场方向、切割方向有关。
 * 〔教材配套教学设计·人教版 20.6，中偏强〕「五动法」与「双反向」，并明确把手摇发电机作为
 *   「从切一下到一直切」的升维环节 —— 两课物理机制同源，但课本装置与探究目的不同。
 * 〔外部作品源码·用户提供的《手摇切割磁感应线发电实验.html》，中〕纸白实验台＋淡粉 N／淡蓝 S
 *   磁极板＋虚线磁场＋铜色导体＋可拖摇柄＋电流方向随时间曲线＋因果链；113/114 节已落地。
 * 〔本项目工程判断·弱〕本课像素、七组快捷对照、拖拽与相位合成方式都是课堂示意量。
 * 〔拓展，不要求初中掌握〕右手定则、磁通量、e=Blv、中性面、B／μT 数值一律不进画面与结论。 */
const EM121_INDUCTION=Object.freeze({
  /* 与 EM113_RIG.palette 同一份纸白／淡粉／淡蓝／墨绿／青绿配色，同章两课不各画一套。 */
  palette:Object.freeze({paper:'#fffef9',ink:'#193b38',muted:'#62736f',teal:'#27776c',
    peach:'#f2b48c',red:'#d85e55',blue:'#3979b9',field:'#75a99c',
    copper:'#9a653e',copperLight:'#efbd78',shaft:'#71837d',
    nFill:'#f9ddd4',sFill:'#dceafa',track:'#b5c2ba',line:'#e6e9df'}),
  layout:Object.freeze({
    paper:Object.freeze({x:20,y:96,w:606,h:390}),
    cx:330,cy:280,gap:130,
    /* 上下两块磁极板＝蹄形磁体的上下两臂；磁感线竖直，教材「上 N 下 S」「磁感线竖直向下」。 */
    magnets:Object.freeze({
      top:Object.freeze({x:190,y:158,w:280,h:40}),
      bottom:Object.freeze({x:190,y:362,w:280,h:40})}),
    frame:Object.freeze({x:150,y:150,w:360,h:260}),
    ab:Object.freeze({half:46,dragMax:26,hitR:30}),
    /* 电流计画在下磁极板右侧之外（板右端 470），不能让表盘压进磁体里。
     * 放大复核：原来 x=510，表盘左沿 448 会盖住下磁极板右上角。 */
    meter:Object.freeze({x:550,y:340}),
    sw:Object.freeze({x:136,y:400,w:56,h:26}),
    trace:Object.freeze({x:648,y:312,w:270,h:120}),
    chain:Object.freeze({x:648,y:442,w:52,h:22,step:56}),
    title:Object.freeze({x:330,y:116})
  }),
  chain:Object.freeze(['闭合电路','切割运动','产生电流','指针偏转']),
  /* 教材实验记录表的四列：开关／磁场方向／导体运动方向／指针偏转。
   * 七组用现有三个自变量枚举组合，不新造教材里没有的档位；指针列读同一份内核判定，
   * 不把外部题目的绝对左右（取决于电流计接线）硬抄成课件结论。 */
  rows:Object.freeze([
    Object.freeze({key:'r1',label:'断开 · 上N下S · 向右',sw:'open',pole:'Nup',motion:'right'}),
    Object.freeze({key:'r2',label:'闭合 · 上N下S · 向右',sw:'closed',pole:'Nup',motion:'right'}),
    Object.freeze({key:'r3',label:'闭合 · 上N下S · 向左',sw:'closed',pole:'Nup',motion:'left'}),
    Object.freeze({key:'r4',label:'闭合 · 上N下S · 顺着磁感线',sw:'closed',pole:'Nup',motion:'updown'}),
    Object.freeze({key:'r5',label:'闭合 · 上S下N · 向右',sw:'closed',pole:'Sup',motion:'right'}),
    Object.freeze({key:'r6',label:'闭合 · 上S下N · 向左',sw:'closed',pole:'Sup',motion:'left'}),
    Object.freeze({key:'r7',label:'闭合 · 上N下S · 静止',sw:'closed',pole:'Nup',motion:'still'})
  ]),
  traceN:48,
  evidence:'〔教材规范性·强〕〔教材配套教学设计·中偏强〕〔外部作品源码·中〕〔本项目工程判断·弱〕'
});
/* 采样只留 [-1,1] 的示意值，与 113 节摇柄曲线同一份净化规矩。 */
function em121CleanTrace(t){
  if(!Array.isArray(t))return [];
  const out=[];
  for(let i=0;i<t.length&&out.length<EM121_INDUCTION.traceN;i++){
    const v=Number(t[i]);if(!Number.isFinite(v))continue;
    out.push(emf(Math.max(-1,Math.min(1,v)),3));}
  return out;
}
/* 内核纯函数：示意采样值 → SVG 折线点串，元件层只照着画，不自己插值。 */
function em121TracePoints(vals){
  const b=EM121_INDUCTION.layout.trace,x=b.x+12,y=b.y+34,w=b.w-24,h=b.h-52,mid=y+h/2;
  if(!vals||!vals.length)return '';
  return vals.map((v,i)=>emf(x+w*(vals.length===1?1:i/(vals.length-1)),1)+' '
    +emf(mid-v*h/2,1)).join(' ');
}
function em121RowName(key){
  const r=EM121_INDUCTION.rows.find(x=>x.key===key);return r?r.label:'—';
}
function em121Observation(q,R,F,O){
  const S=EM121_INDUCTION;
  return `教材记录表：开关${R.closed?'闭合':'断开'}、磁场${q.pole==='Nup'?'上 N 下 S':'上 S 下 N'}、`
    +`导线${({still:'静止',updown:'顺着磁感线上下动',leftright:'左右切割',left:'向左切割',
        right:'向右切割',diagonal:'斜着切割',magnet:'不动、磁体动'})[q.motion]}，`
    +`灵敏电流计指针${R.deflectName}（课堂示意，接法不同左右会互换）。`
    +`当前快捷对照：${em121RowName(O.row)}。只看相对方向：改运动方向或改磁极都反向，两个同时改不变。`;
}
/* 一帧一份：拖拽／滑杆与自动播放合成同一份过程帧，旧帧在 q.drag=0 时逐字不变。 */
function em121Augment(kind,q,R,F){
  if(kind!=='inductionCondition')return;
  const S=EM121_INDUCTION,G=S.layout,
    d=emcl(Number(q.drag)||0,-1,1),manual=Math.abs(d)>0.001,
    travel=F.phase*Math.PI*2,
    /* 拖拽＝把过程帧手动拨到某一瞬间，与 113 节 q.crank 合成转角同一套做法；
     * 不改 R.hasCurrent／R.deflect（教材自变量仍由开关、磁极、运动方式三个下拉决定）。 */
    /* 静止帧给这一组的代表性偏转，画面指针／观察卡／状态栏同源；过程帧仍按相位左右摆。
     * 放大复核：原来静止帧 sin(2π)=0，指针指 0 却写「向右偏」，看着像判定没生效。 */
    wave=manual?d:(F.motion?Math.sin(travel):1),
    abX=emf((R.cut&&q.motion!=='magnet')?G.ab.dragMax*wave:0,2),
    magnetX=emf(q.motion==='magnet'?G.ab.dragMax*wave:0,2),
    meterAngle=emf(R.deflect*22*wave,2),
    A=F.em111||{},trace=em121CleanTrace(q.trace);
  F.abX=abX;F.magnetX=magnetX;F.meterAngle=meterAngle;
  F.em121=Object.freeze({
    kind:kind,drag:d,manual:manual,abX:abX,magnetX:magnetX,meterAngle:meterAngle,
    closed:R.closed,cut:R.cut,hasCurrent:R.hasCurrent,deflect:R.deflect,
    pole:R.pole,motion:q.motion,switch:q.switch,
    scene:A.scene||'cut',marks:A.marks||'all',
    fieldShown:A.fieldShown!==false,forceShown:A.forceShown!==false,labelsShown:A.labelsShown!==false,
    chain:Object.freeze({closed:R.closed,cut:R.cut,current:R.hasCurrent,deflect:!!R.deflect}),
    row:q.row||'',rowName:em121RowName(q.row),
    traceN:trace.length,tracePoints:em121TracePoints(trace),
    traceZero:emf(G.trace.y+34+(G.trace.h-52)/2,1),
    traceX:G.trace.x+12,traceW:G.trace.w-24,
    layout:G,palette:S.palette,chainNames:S.chain,rows:S.rows,
    observation:em121Observation(q,R,F,{row:q.row||''})
  });
}
/* ---- 第一百二十二节：让通电线圈连续转动下去，参考《通电线圈在磁场中的扭动实验》同源表现 ----
 * 〔教材规范性·人教版 2024 九全 20.4「想想做做」与本节正文，强〕粗漆包线绕成 3cm×2cm 矩形
 *   线圈，两端各伸出 3cm；左端漆皮全部刮掉、右端只刮上半周或下半周；硬金属丝做两个支架
 *   固定在硬纸板上，两支架分别与电池两极相连；线圈放在支架上，下面放强磁铁；
 *   「给线圈通电并用手轻推一下，线圈就会不停地转下去」。换向器由两个铜半环 E、F 跟线圈
 *   两端相连、随线圈一起转动，两半环中间断开彼此绝缘；A、B 是电刷，分别跟两个半环接触，
 *   **使电源和线圈组成闭合电路**；「换向器在刚转过平衡位置时自动改变线圈中电流方向」。
 *   ⇒ 电池、开关、导线、电刷、换向器本来就属于本课教材装置的供电回路，
 *   不是下方控件区里的额外开关；ken哥 要求「开关电路这些不要放下面 就放实验区域，
 *   如果有开关直接操作开关」正落在教材这句「闭合电路」上。
 * 〔教材配套教学设计·人教版 20.4 / 沪粤 17.2，中偏强〕「闭合开关，观察线圈能否连续转动」、
 *   刮半周漆皮控制通断、换向器工作三态（a 初始 / b 平衡位置断电靠惯性 / c 越过后电流反向），
 *   电动机模型电路含电源、开关、导线。
 * 〔外部作品源码·用户提供的《通电线圈在磁场中的扭动实验.html》，中〕3D 斜投影立体 N/S 磁极箱、
 *   透视铜色线圈与绕线纹、沿四边电流箭头、两条安培力箭头、力矩弯箭头、顶视小窗、
 *   「电路开关」powerToggle 与「换向器」commToggle 两个可直接点的开关、拖动画面改角度。
 *   ⇒ 表现层与交互层同源；但 ken哥 要求开关画进实验区域，不照搬参考页把它放左侧工具条。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想曲线，用虚线画、每条一箭头、
 *   画面明写「磁感线（虚线，假想）」；五条线沿用 116 节 em116FieldLinePoints 与 111 节 data-em111-*。
 * 〔拓展，不要求初中掌握〕参考页 J / DAMPING / TURNS / AREA、force=NBI L、torque=k cos φ、
 *   N·m / rad·s⁻¹ / A / T 数值与「中性面」一律不搬，只作定性状态卡。
 * 〔本项目工程判断·弱〕像素版式、外圈回路折线、半周电流换向示意、拖角度 0.32°/px 全是课堂
 *   示意量；全部由本冻结配置表与下面纯函数算好，元件层只读 F.em122，不另算物理。 */
const EM122_MOTOR=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',field:'#0e7490',
    nFront:'#c97a80',nSide:'#8d4b55',nTop:'#e8b0b2',nLine:'#a75f68',
    sFront:'#5f8fc4',sSide:'#31567e',sTop:'#a6c6e5',sLine:'#4e84b4',
    copper:'#f6a94a',copperDark:'#a87437',copperSoft:'#fff0b8',coilFill:'#f6a94a',
    force:'#fbbf24',forceInk:'#b7791f',turn:'#16a34a',axle:'#b8c8d5',gold:'#e8bd55',
    wire:'#82634a',wireOff:'#9ca9a4',on:'#dcfce7',off:'#f1f5f9',red:'#cf574f'}),
  /* 与 116 节同样的三画板骨架：左立体主视图、右上换向器小窗、右下此刻状态卡；
   * 右侧 x≥636 仍是通用观察卡。stage 的 scale/cx/cy 由本课配置给，em116Project 等纯函数
   * 本来就收 g 参数，所以两课共用同一套 3D 几何，不另画一套。 */
  stage:Object.freeze({x:24,y:112,w:446,h:344,cx:247,cy:268,scale:50,axleY:1.75,turnY:1.98}),
  top:Object.freeze({x:480,y:112,w:140,h:140,cx:550,cy:182,R:30}),
  note:Object.freeze({x:480,y:262,w:140,h:194}),
  coil:Object.freeze({a:1.35,b:1.25}),
  /* 第一百二十二节追问补做：①「通电导线受力」也用同一套三画板、3D 磁极箱与供电回路，
   * 只是教材装置换成两根金属导轨＋可动导线 ab；导轨与 ab 的几何照样由内核算好挂上帧，
   * 元件层只读不算物理。ab 的左右位置随手动观察角示意移动，不改教材自变量。 */
  wire:Object.freeze({x1:180,x2:316,yTop:230,yBottom:350,drag:36}),
  marks:Object.freeze(['all','field','force','none']),
  angleMin:0,angleMax:180,
  /* 供电回路整圈绕开磁极箱与线圈：左 x=52 在 N 箱左侧，右 x=452 在 S 箱右侧，
   * 上 y=160 在磁极箱顶之上，下 y=432 在换向器之下。开关、电池都在这条回路里。 */
  circuit:Object.freeze({
    left:52,right:452,top:160,bottom:432,
    sw:Object.freeze({x:24,y:286,w:56,h:26}),
    /* 放大复核：电池原先在 x=322，长竖线正好穿过「磁感线（虚线，假想）」标注的 N → S，
     * 挪到 x=400 的空白（底边仍在磁极箱下方），标注与电源互不遮挡。 */
    bat:Object.freeze({x:400,y:432,short:7,long:7}),
    brushA:Object.freeze({x:230,y:376}),brushB:Object.freeze({x:264,y:376}),
    hub:Object.freeze({x:247,y:376,r:18}),
    arrows:Object.freeze([Object.freeze({x1:120,y1:432,x2:150,y2:432}),
      Object.freeze({x1:452,y1:380,x2:452,y2:350}),
      Object.freeze({x1:370,y1:160,x2:340,y2:160}),
      Object.freeze({x1:52,y1:220,x2:52,y2:250})])
  }),
  evidence:'〔教材规范性·人教版 2024 九全 20.4 想想做做，强〕〔教材配套教学设计·中偏强〕〔外部作品源码·中〕〔本项目工程判断·弱〕'
});
/* 换向器小窗：两个铜半环随线圈转、两电刷固定；只给「刚过平衡位置改电流方向」的定性示意，
 * 不给角度伺服、力矩或电流数值。 */
function em122CommutatorPoints(deg,g){
  const rad=(Number(deg)||0)*Math.PI/180,
    flip=Math.cos(rad)>=0?1:-1,
    near=Math.abs(Math.cos(rad))<0.035;
  return Object.freeze({cx:g.cx,cy:g.cy,r:g.R,flip:flip,near:near,
    brushA:Object.freeze({x:g.cx-g.R-12,y:g.cy-5,w:10,h:10}),
    brushB:Object.freeze({x:g.cx+g.R+2,y:g.cy-5,w:10,h:10}),
    flow:flip*(near?0:1)});
}
/* 回路折线：元件层只画不算，通断由 F.em122.closed 决定铜色/灰色。 */
function em122CircuitPoints(C){
  const Q=C.circuit,L=Q.left,R=Q.right,T=Q.top,B=Q.bottom,
    a=Q.brushA,b=Q.brushB,sw=Q.sw,bat=Q.bat;
  return Object.freeze([
    /* 电刷 A → 底边 → 电池左 */
    Object.freeze([Object.freeze({x:a.x,y:a.y}),Object.freeze({x:a.x,y:B}),
      Object.freeze({x:bat.x-11,y:B})]),
    /* 电池右 → 右边 → 顶边 → 电刷 B */
    Object.freeze([Object.freeze({x:bat.x+11,y:B}),Object.freeze({x:R,y:B}),
      Object.freeze({x:R,y:T}),Object.freeze({x:b.x,y:T}),Object.freeze({x:b.x,y:b.y})]),
    /* 电刷 B 侧另一路经开关回到电刷 A 侧（教材：电源和线圈组成闭合电路） */
    Object.freeze([Object.freeze({x:L,y:T}),Object.freeze({x:L,y:sw.y+sw.h/2})]),
    Object.freeze([Object.freeze({x:L,y:sw.y+sw.h/2}),Object.freeze({x:L,y:B}),
      Object.freeze({x:a.x,y:B})])
  ]);
}
function em122Observation(q,R,closed,comm,O){
  const sc=(O&&O.scene)||'motor';
  /* 第一百二十二节追问补做：三场景都给自己的「此刻状态」卡，文字仍按各自教材演示写。 */
  if(sc==='wire')return Object.freeze({title:closed?'电路闭合':'电路断开',
    lines:Object.freeze(['场景：01 通电导线受力（20.4 演示）',
      '电路：'+(closed?'闭合（点开关可断开）':'断开（点开关可闭合）'),
      '此刻：'+(closed?'导线 ab 受磁场力'+(R.spin>0?'向右':'向左'):'没有电流、不受力'),
      '电流：'+(R.current==='a'?'a 向':'b 向')+'　磁极：'+(R.field==='Nup'?'N 上':'S 上'),
      '规律：电流或磁感线只改一个，受力反向',
      '磁感线（虚线，假想）'])});
  if(sc==='coil')return Object.freeze({title:closed?'电路闭合':'电路断开',
    lines:Object.freeze(['场景：02 通电线圈扭转（图 20.4-5）',
      '电路：'+(closed?'闭合（点开关可断开）':'断开（点开关可闭合）'),
      '此刻：'+(closed?'两边受力大小相等、方向相反':'没有电流、不受力'),
      '平衡位置：线圈平面与磁感线垂直',
      '能持续转吗：不能，停在平衡位置',
      '磁感线（虚线，假想）'])});
  const mode=({scrape:'只刮半周漆皮（半周供电）',commutator:'换向器（两个铜半环＋电刷）',
    slips:'两个滑环（没有换向器）',balance:'停在平衡位置'})[R.mode]||R.mode;
  return Object.freeze({title:closed?'电路闭合':'电路断开',
    lines:Object.freeze(['方案：'+mode,
      '电路：'+(closed?'闭合（点开关可断开）':'断开（点开关可闭合）'),
      '此刻：'+(closed?(R.continuous?'能连续转动，'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，停在平衡位置附近'):'线圈中没有电流、不受力'),
      '电流方向：'+(closed?(comm.flow>0?'a→b→c→d（示意）':comm.flow<0?'d→c→b→a（示意）':'刚过平衡位置，换向中'):'无'),
      '换向器：刚过平衡位置改电流方向',
      '磁感线（虚线，假想）'])});
}
function em122Augment(kind,q,R,F){
  if(kind!=='motorContinuous')return;
  const G=EM122_MOTOR,S=G.stage,Q=G.circuit,
    marks=G.marks.indexOf(q.marks)>=0?q.marks:'all',
    A=F.em111||{},
    /* 与 116 节同款：真人拖铜色线圈时 q.angle 是「手动观察角」，覆盖后 F.coilAngle 仍是
     * 画面／读数／状态栏唯一一份真相；不带 angle 时逐帧播放结果逐字不变。 */
    deg=emf(q.angle!==undefined&&q.angle!==null&&q.angle!==''
      ?emcl(Number(q.angle)||0,G.angleMin,G.angleMax):F.coilAngle,2),
    closed=R.closed!==false,
    comm=em122CommutatorPoints(deg,G.top);
  if(deg!==F.coilAngle)F.coilAngle=deg;
  const O=Object.freeze({
    deg:deg,marks:marks,closed:closed,power:R.power,mode:R.mode,spin:R.spin,
    field:R.field,current:R.current,
    scene:A.scene||'motor',fieldShown:A.fieldShown!==false,
    forceShown:A.forceShown!==false,labelsShown:A.labelsShown!==false,
    currentShown:A.fieldShown!==false||A.forceShown!==false,
    coil:em116CoilPoints(deg,S,G.coil),
    wire:Object.freeze({x1:G.wire.x1,x2:G.wire.x2,yTop:G.wire.yTop,yBottom:G.wire.yBottom,
      abX:emf(S.cx+G.wire.drag*Math.cos(deg*Math.PI/180),2)}),
    poleBoxes:Object.freeze({N:em116BoxPoints(-2.72,0,0,0.88,3.35,1.9,S),
      S:em116BoxPoints(2.72,0,0,0.88,3.35,1.9,S)}),
    fieldLines:em116FieldLinePoints(S),
    top:em116TopPoints(deg,G.top),
    comm:comm,
    circuit:em122CircuitPoints(G),
    arrows:Q.arrows,layout:Q,
    flowSign:closed?comm.flow:0,
    nearBalance:comm.near,
    geom:G,palette:G.palette,
    observation:em122Observation(q,R,closed,comm,{scene:A.scene||'motor'})
  });
  F.em122=O;
}
/* ---- 第一百二十三节：画面里能直接操作的实物，不再做第二套 UI（内核配置表·追加块）----
 * ken哥「能在实验中直接操作的 不要做成 ui 例如电路的开关闭环」：
 * 电路通断本来就在教材装置的供电回路上，画面里那只开关就是操作入口；下方控件区
 * 的「电路／电源／电路状态」下拉只是同一份 state.p 的第二个入口，删掉不丢教材状态。
 * 三类归位方式，一份配置表说清，不在宿主写实验名：
 *   drawn = 本课画面已画出开关符号／公共开关元件，把它变成可点命中（不新增器材）；
 *   slot  = 本课没画开关，通用壳在右下空白补一个公共开关元件（与 122 节同一份画法）；
 *   step  = 教材步骤条已经是操作入口（21.1 点②③④就是碰一下／按住／反复摩擦），
 *           只撤下拉，不再添开关，避免自创装置。
 * 〔教材规范性·人教版 2024 九全 20.2/20.3/20.4/20.6，强〕闭合开关／触接通电／
 *   同时通断电／断开开关再动都是课本演示的操作，不是新自变量。
 * 〔本项目实测·最强〕_diag_123_ops.cjs 清点 10 课控件与画面元件。 */
const EM123_OPS=Object.freeze({
  ops:Object.freeze({
    inductionCondition:Object.freeze({key:'switch',on:'closed',off:'open',via:'drawn',label:'电路开关'}),
    handGenerator:Object.freeze({key:'closed',on:'closed',off:'open',via:'drawn',label:'电路开关'}),
    oersted:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'触接开关'}),
    solenoidField:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'电路开关'}),
    solenoidDistribution:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'电路开关'}),
    electromagnet:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'同时通断'}),
    wireForce:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'电源开关'}),
    coilTwist:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'电源开关'}),
    emWaveGeneration:Object.freeze({key:'contact',via:'step',label:'导线与电池的接触'})
  }),
  /* step 统一由画面内教材步骤条承载；其余键只在本课 ops 里声明了才从控件区撤掉，
   * 例如熔化／沸腾的 power 是酒精灯加热功率（W）连续量，不能一起撤。 */
  boardKeys:Object.freeze(['step','switch','closed','power','contact']),
  slot:Object.freeze({x:700,y:380,w:76,h:30}),
  evidence:'〔教材规范性·人教版 2024 九全第二十章，强〕〔教材配套教学设计·中偏强〕〔本项目工程判断·弱〕〔本项目实测·最强〕'
});
function em123Op(kind){return EM123_OPS.ops[kind]||null}
function em123Closed(kind,q){
  const o=em123Op(kind);
  return o&&o.via!=='step'&&q?q[o.key]===o.on:null;
}
function em123HideControl(exp,c){
  if(EM123_OPS.boardKeys.indexOf(c.key)<0)return false;
  if(c.key==='step')return true;
  const o=em123Op(exp);
  return !!o&&o.key===c.key;
}
Object.assign(MechanicsEngine,{EM123_OPS,em123Op,em123Closed,em123HideControl});
Object.assign(MechanicsEngine,{EM_TEXTBOOK,EM_RULE,EM_DEMO,EM_KINDS,EM_STEPS,EM_DURATION,EM_VIEW,EM_PROBES,emf,emcl,emLerp,emHas,emSteps,emMotionDuration,emDipoleAngle,emParams,emPhysics,emFrame,emReadout,emRecord,emSolve,emConclusionReady,
EM109_EXPLORE,EM109_QUIZ,em109Clean,em109FieldVector,em109ProbeAngle,em109Inside,em109Relocate,em109Trace,em109FieldLines,em109Grid,em109Augment,em109Quiz,
em109SceneVector,em109SceneAngle,em109SceneInside,em109DeviceVector,em109NeedleAngle,
EM113_CRANK,em113CleanTrace,em113TracePoints,em113Augment,
EM113_RIG,em113CoilPoints,EM115_OERSTED,em115Deflection,em115Observation,em115Augment,
EM116_TWIST,em116Project,em116BoxPoints,em116FieldLinePoints,em116CoilPoints,em116TopPoints,em116Observation,em116Augment,
EM118_SOLENOID,em118World,em118FieldLines,em118Coil,em118Needles,em118Circuit,em118EndView,em118Observation,em118FieldGeometry,em118FieldDirection,em118Strength,em118LayerOffsets,em118Augment,
EM120_EXPLORE,em120Hash,em120Filings,em120Compare,em120Pins,em120Unit,em120Observation,em120Augment,
EM121_INDUCTION,em121CleanTrace,em121TracePoints,em121RowName,em121Observation,em121Augment,
EM122_MOTOR,em122CommutatorPoints,em122CircuitPoints,em122Observation,em122Augment});
/* ---- 第九十九节：人教版 2024 八下第十章《浮力》10.1／10.2 三条教材实验 ----
 * 依据分级：〔教材规范性·人教版 2024 八下 10.1 演示「称重法测浮力 测量浸没在水中的铝块所受的浮力」、
 *   10.1 实验「探究浮力的大小与哪些因素有关」、10.2 实验「探究浮力的大小与排开液体所受重力的关系」，
 *   电子课本原文与配套课件教案多来源一致，强〕；〔厂商作品页面·seesciencelab.com/buoyancy，
 *   经验总结，中〕；〔本项目工程判断·弱〕物块体积／密度、液体密度、空桶重、测力计量程、
 *   溢水杯尺寸、像素与逐帧时长全是课堂示意量，不是教材给的实测数据。
 * 教材给的公式只有两条：称重法 F浮 = G物 − F拉；阿基米德原理 F浮 = G排 = ρ液 g V排。
 * 这里只用这两条与三力平衡，不塞入高中内容，也不把示意读数印成教材数据。 */
const B99_TEXTBOOK=Object.freeze({
  weighBuoyancy:'10.1 演示 称重法测浮力·测量浸没在水中的铝块所受的浮力：1. 如图 10.1-3 甲，在弹簧测力计下悬挂一个铝块，铝块静止时读出测力计示数，这就是铝块所受重力的大小；2. 把铝块浸没在水中（图乙），铝块静止时看测力计示数有什么变化；想一想为什么示数会有变化，它说明了什么问题，算一算示数变化了多少；3. 改变铝块在水中浸没的深度（图丙），看示数是否有变化。教材由甲、乙得 F浮 = G − F拉，由乙、丙得浸没在水中的铝块所受浮力跟深度没有关系。教材另要求先测重力再浸水，顺序颠倒会因铝块沾水使测出的重力偏大。',
  buoyancyFactors:'10.1 实验 探究浮力的大小与哪些因素有关（控制变量法）：教材给猜想 1「浮力大小与物体浸在液体中的体积有关」（空矿泉水瓶压入水中，浸入体积越大越费力）与猜想 2「浮力大小与液体的密度有关」。实验思路：浮力大小可能与浸在液体中的体积、液体的密度等因素有关，需要逐次探究，每次只探究与其中一个量的关系，其他量保持不变。实验过程 1：逐渐增大物体浸在液体中的体积，观察记录浮力变化（图 10.1-5）；过程 2：把同一个物体浸没在不同液体中测量记录浮力；还可以用控制变量方法检验其他猜想。实验结论：与浸在液体中的体积有关、与液体密度有关；与浸没深度无关、与物体本身的密度无关。',
  archimedes:'10.2 实验 探究浮力的大小与排开液体所受重力的关系：需先测两个量——用称重法 F浮 = G物 − F拉 测浮力，用 G排 = G总 − G桶 测排开液体所受重力，并考虑怎样设计操作顺序减小误差。实验过程（图 10.2-2 甲丁）：1. 用弹簧测力计测量空桶所受的重力；2. 悬挂物体读空气中与浸在水中静止时的示数，计算浮力，同时用小桶把排开的水收集起来（教材标注「水面与溢水口相平」「物体要浸没在液体中」）；3. 测量装水小桶所受的重力，计算排开的水所受的重力；把数据记进教材表格（次数、G桶、G物、F1、G总、G排、F浮），多次测量避免偶然性。结论即阿基米德原理：浸在液体中的物体受到向上的浮力，浮力大小等于它排开的液体所受的重力，F浮 = G排 = m排 g = ρ液 V排 g；V排 是排开液体的体积，不一定等于物体体积。'
});
/* 观察提示只说「这一组盯住什么、每次只改哪一个条件」，不把结论印成答案。 */
const B99_RULE=Object.freeze({
  weighBuoyancy:'按甲、乙、丙三步做：先读空气中的重力，再看浸没后示数变小多少，最后只改浸没深度再看一次；盯住测力计示数与三力平衡。',
  buoyancyFactors:'用控制变量法：一次只改浸入体积、液体的密度、物体材料或浸没深度中的一个，盯住测力计示数与算出的浮力。',
  archimedes:'按图 10.2-2 甲→乙→丙→丁四步做，先测空桶、再测物重与浸水示数、同时用小桶接排开的水、最后称桶和水；盯住 F浮 与 G排 两列。'
});
const B99_DEMO='物块体积与密度、液体密度、空桶重、测力计示数、溢水杯尺寸、溢出水量、像素与逐帧时长都是课堂示意量，不是教材给的实测数据；教材只给称重法 F浮 = G − F拉 与阿基米德原理 F浮 = G排 = ρ液 g V排 两条公式，g 按教材取 10 N/kg。';
const B99_KINDS=Object.freeze(['weighBuoyancy','buoyancyFactors','archimedes']);
const B99_LIQ=Object.freeze({water:{name:'水',rho:1000},salt:{name:'浓盐水',rho:1200},alcohol:{name:'酒精',rho:800}});
const B99_OBJ=Object.freeze({al:{name:'铝块',rho:2700,V:1e-4},fe:{name:'铁块',rho:7900,V:1e-4},cu:{name:'铜块',rho:8900,V:1e-4}});
const B99_G=10,B99_BUCKET=0.4;
const B99_STEPS=Object.freeze({
  weighBuoyancy:[{k:'air',n:'① 悬挂铝块读重力'},{k:'sub',n:'② 浸没水中读示数'},{k:'deep',n:'③ 改浸没深度再读'},{k:'judge',n:'④ 自己写结论'}],
  buoyancyFactors:[{k:'volume',n:'① 只改浸入体积'},{k:'liquid',n:'② 只改液体密度'},{k:'object',n:'③ 只换物体材料'},{k:'depth',n:'④ 只改浸没深度'}],
  archimedes:[{k:'bucket',n:'① 测空桶重 G桶'},{k:'object',n:'② 测物重 G物'},{k:'collect',n:'③ 浸没并用小桶接水'},{k:'weigh',n:'④ 称桶和水 G总'}]
});
const B99_DURATION=Object.freeze({weighBuoyancy:3.2,buoyancyFactors:3.4,archimedes:4.0});
const B99_VIEW=Object.freeze({W:960,H:600,cupX:250,cupY:250,cupW:250,cupH:230,
  meterX:375,bucketX:560,panelX:636,panelY:120,panelW:290,stepsY:76,cardY:110});
const b99f=(x,n)=>Number(Number(x).toFixed(n===undefined?2:n));
const b99cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const b99Lerp=(a,b,t)=>a+(b-a)*t;
function b99Has(k){return B99_KINDS.indexOf(k)>=0}
function b99Steps(k){return B99_STEPS[k]||[]}
function b99MotionDuration(k){return B99_DURATION[k]||3.2}
/* 一份参数归一：控件没给的值都取教材第一步，读数与画面不许各算一套 */
function b99Params(kind,p){
  p=p||{};
  const q={kind:kind,step:p.step||b99Steps(kind)[0].k,
    liquid:B99_LIQ[p.liquid]?p.liquid:'water',obj:B99_OBJ[p.obj]?p.obj:'al',
    fill:p.fill==='low'?'low':'full',vPart:p.vPart||'full',depth:p.depth||'shallow'};
  q.liq=B99_LIQ[q.liquid];q.body=B99_OBJ[q.obj];
  q.G=b99f(q.body.rho*B99_G*q.body.V,2);
  return q;
}
/* 一份物理：三课共用 F浮 = ρ液 g V排 与三力平衡 F示 = G物 − F浮 */
function b99Physics(kind,q){
  const R={kind:kind,G:q.G,liquid:q.liq.name,obj:q.body.name,rho:q.liq.rho,
    V:q.body.V,bucket:B99_BUCKET,step:q.step,fill:q.fill,depth:q.depth,
    depthName:q.depth==='deep'?'较深':'较浅',vPart:q.vPart};
  let part=1;
  if(kind==='weighBuoyancy')part=q.step==='air'?0:1;
  if(kind==='buoyancyFactors')part=q.vPart==='small'?1/3:q.vPart==='half'?2/3:1;
  if(kind==='archimedes')part=(q.step==='collect'||q.step==='weigh')?1:0;
  R.immersed=part>0;R.submerged=part>=1;
  R.Vdisp=b99f(q.body.V*part,6);
  R.Fb=b99f(q.liq.rho*B99_G*R.Vdisp,2);
  /* 教材只说「溢水杯没装满时 G排 偏小」，不给偏多少；0.6 是示意折扣，不冒充实测 */
  R.Gdisp=b99f(R.Fb,2);
  R.GdispMeasured=q.fill==='low'?b99f(R.Fb*0.6,2):R.Gdisp;
  R.total=b99f(B99_BUCKET+R.GdispMeasured,2);
  R.Fshow=b99f(Math.max(0,q.G-R.Fb),2);
  R.Fweigh=b99f(q.G-R.Fshow,2);
  R.canRun=kind==='weighBuoyancy'?q.step!=='air'
    :kind==='buoyancyFactors'?true:q.step==='collect'||q.step==='weigh';
  R.hint=B99_RULE[kind];
  R.statusText=b99Status(kind,R,q);
  return R;
}
function b99Status(kind,R,q){
  if(kind==='weighBuoyancy')return R.step==='air'
    ?'甲 在空气中：铝块静止，测力计示数 = 重力 '+R.G+' N（课堂示意）'
    :'乙／丙 '+R.obj+'浸没在'+R.liquid+'：示数 '+R.Fshow+' N，F浮 = G − F拉 = '+R.Fweigh+' N；'
      +(R.step==='deep'?'只改了浸没深度，示数仍相同':'浸没深度还可再改一次');
  if(kind==='buoyancyFactors'){
    const v=R.vPart==='small'?'1/3':R.vPart==='half'?'2/3':'全部';
    return R.obj+'浸入'+R.liquid+'的体积 '+v+'（'+R.depthName+'）：示数 '+R.Fshow+' N，F浮 = '+R.Fweigh+' N；'
      +'每次只改一个条件，其余不变';
  }
  const s={bucket:'甲 测空桶重',object:'乙 测物重',collect:'丙 浸没并接排开的水',weigh:'丁 称桶和水'}[R.step];
  return s+'：G桶 '+R.bucket+' N · G物 '+R.G+' N · F1 '+R.Fshow+' N · G总 '+R.total+' N；'
    +'F浮 = '+R.Fweigh+' N，G排 = '+R.GdispMeasured+' N'
    +(R.fill==='low'?'（溢水杯没装满，G排 偏小）':'');
}
/* 一份时间轴：静止帧 u==null / ph=1；过程帧只插值画面动作，不改课本读数 */
function b99Frame(kind,p,u){
  const q=b99Params(kind,p),R=b99Physics(kind,q),T=b99MotionDuration(kind);
  const ph=(u==null||u<0)?1:b99cl(u/T,0,1);
  const F={kind:kind,rig:R,geom:B99_VIEW,params:q,u:b99f(u==null?T:u,3),phase:b99f(ph,4),
    duration:T,statusText:R.statusText,motion:ph<1?{phase:b99f(ph,4),rig:R}:null};
  /* 画面量：测力计挂钩下降、物块入水、溢水流入小桶、指针偏转 */
  F.anim={dip:b99f((R.canRun?1:0)*ph,4),
    overflow:b99f((kind==='archimedes'&&(q.step==='collect'||q.step==='weigh')?1:0)*ph,4),
    pointer:b99f(R.Fshow/10,4),rise:b99f(R.Vdisp*1e4/3*ph,4)};
  F.readout=b99Readout(kind,R,F);
  return F;
}
function b99Readout(kind,R){
  if(kind==='weighBuoyancy')return {'重力 G / N':R.G,'测力计示数 F拉 / N':R.Fshow,'浮力 F浮 / N':R.Fweigh};
  if(kind==='buoyancyFactors')return {'重力 G / N':R.G,'测力计示数 F / N':R.Fshow,'浮力 F浮 / N':R.Fweigh};
  return {'空桶重 G桶 / N':R.bucket,'物重 G物 / N':R.G,'浸水示数 F1 / N':R.Fshow};
}
function b99Record(kind,F){
  const R=F.rig,q=F.params;
  if(kind==='weighBuoyancy')return {kind:kind,'步骤':{air:'甲 空气中',sub:'乙 浸没',deep:'丙 更深',judge:'丁 写结论'}[q.step],
    '重力 G / N':R.G,'测力计示数 F拉 / N':R.Fshow,'浮力 F浮 / N':R.Fweigh,
    '浸没深度':q.step==='deep'?'更深':q.step==='sub'?'浸没':'空气中',step:q.step};
  if(kind==='buoyancyFactors')return {kind:kind,'液体种类':R.liquid,
    '浸入体积':R.vPart==='small'?'1/3':R.vPart==='half'?'2/3':'全部',
    '物体':R.obj,'重力 G / N':R.G,'测力计示数 F / N':R.Fshow,'浮力 F浮 / N':R.Fweigh,
    '浸没深度':R.depthName,liquid:q.liquid,vPart:q.vPart,obj:q.obj,
    /* 只给右侧关系图当横轴的相对档位（1/2/3），不进学生可见的中文宽表、不冒充体积实测值 */
    vNum:q.vPart==='small'?1:q.vPart==='half'?2:3};
  return {kind:kind,'次数':'','空桶重 G桶 / N':R.bucket,'物重 G物 / N':R.G,
    '浸水示数 F1 / N':R.Fshow,'桶和水总重 G总 / N':R.total,
    '排开水重 G排 / N':R.GdispMeasured,'浮力 F浮 / N':R.Fweigh,
    '溢水杯':q.fill==='low'?'没装满（误差组）':'水面与溢水口相平',
    step:q.step,fill:q.fill,liquid:q.liquid,obj:q.obj};
}
/* 结论闸门按每课教材要求给尺，不写成「记满两组」一笔带过 */
function b99ConclusionReady(kind,rows){
  const rs=(rows||[]).filter(r=>r&&r.kind===kind),set=k=>new Set(rs.map(r=>r[k]));
  if(kind==='weighBuoyancy'){
    const s=set('step');return s.has('air')&&s.has('sub')&&s.has('deep');
  }
  if(kind==='buoyancyFactors'){
    const water=rs.filter(r=>r.liquid==='water'),full=rs.filter(r=>r.vPart==='full');
    return new Set(water.map(r=>r.vPart)).size>=2
      && new Set(full.filter(r=>r.vPart==='full').map(r=>r.liquid)).size>=2
      && (set('obj').size>=2||set('depth').size>=2);
  }
  if(kind==='archimedes'){
    /* 教材要求多次测量避免偶然性；误差组（没装满）留痕但不算有效组 */
    return rs.filter(r=>r.fill==='full'&&r.step==='weigh').length>=2;
  }
  return rs.length>=2;
}
function b99Solve(kind,p){
  const F=b99Frame(kind,p,null);
  return {values:b99Record(kind,F),text:F.statusText,verdict:'',ok:true,frame:F};
}

Object.assign(MechanicsEngine,{B99_TEXTBOOK,B99_RULE,B99_DEMO,B99_KINDS,B99_LIQ,B99_OBJ,B99_G,B99_BUCKET,B99_STEPS,B99_DURATION,B99_VIEW,b99f,b99cl,b99Lerp,b99Has,b99Steps,b99MotionDuration,b99Params,b99Physics,b99Status,b99Frame,b99Readout,b99Record,b99ConclusionReady,b99Solve});
/* ---- 第一百节：人教版 2024 九全第二十一章《电磁波及其应用》四条教材实验 ----
 * 依据分级：〔教材规范性·人教版 2024 九全 21.1「电磁波的海洋」、21.2「广播、电视和移动通信」
 *   扩展性实验、21.3「卫星通信和光纤通信」演示，电子课本原文与配套课件/教学设计多来源一致，强〕；
 *   〔厂商作品页面·seesciencelab.com，经验总结，中〕物理 69 个模型里没有第二十一章初中对应页，
 *   只借 /mechanical-wave 的波前逐帧推进、/refraction 的光点等时间间隔前进与「全反射对应光纤」、
 *   /electromagnetic-induction 的波形屏画法；不把高中内容（v=λf、sin C=1/n、折射率）塞进初中课件；
 *   〔本项目工程判断·弱〕档位、空气量、反射次数、波纹圈数、屏上波形疏密、像素与逐帧时长
 *   全是课堂示意量，教材这四条只给定性现象、不给实测数据，也不要求计算。
 * 教材四条定性结论：迅速变化的电流在空间激起电磁波；电磁波传播不需要介质，真空中也能传播；
 * 发射器发不同频率的电磁波、改变频率时接收屏上的信号会变；光可沿弯曲水流反复反射前进，
 * 模拟激光在光纤内壁多次反射传到远方。示意档位不许印成教材数值。 */
const I100_TEXTBOOK=Object.freeze({
  emWaveGeneration:'21.1 电磁波的海洋·探究电磁波是怎样产生的：打开收音机的开关，调至没有电台的位置，将音量开大；取一节旧干电池和一根导线，拿到收音机附近。先将导线的一端与电池的负极相连，再将导线的另一端与正极相连，从收音机中能听到一次「喀喀」声后，之后就没有「喀喀」的声音了（这个实验对电池有损害，最好用旧电池来做）。将导线的一端与电池的其中一极反复摩擦，使它们时断时续地接触，能从收音机中不断听到「喀喀」声。分析：刚接通时电流从无到有，听到「喀喀」声；接通后电流稳定不再变化，没有声音；反复摩擦时电流不断变化，听到连续不断的「喀喀」声。结论：当电路中有迅速变化的电流时，其周围就会产生电磁波。',
  emWaveVacuum:'21.1 电磁波的海洋·探究电磁波的传播是否需要介质：把手机放在真空罩中，用另一部手机呼叫，观察手机能否收到信号；配套实验还给出把手机放入塑料袋密封后置于水槽、放进密闭木盒（或铁盒）、置于透明真空罩并抽空内部气体后依次拨打的对照。现象：抽气前能听到玻璃罩内手机的铃声、同时看见屏幕闪烁；随着抽气铃声越来越小，但罩内手机屏幕仍然闪烁、呼叫它的手机也仍然是联通状态。结论：电磁波的传播不需要介质，电磁波能在真空中传播；真空中电磁波的波速与光在真空中的传播速度相同，约为 3×10⁸ m/s。太空中没有空气，航天员在太空可以用电磁波来通信。〔配套习题层〕金属网罩会屏蔽电磁波。',
  emWaveTxRx:'21.2 广播、电视和移动通信·扩展性实验「电磁波的发射与接收」：电磁波发射器可以发射不同频率的电磁波，接收器接收到电磁波信号后，传感器、采集器将电磁波信号输入计算机，我们就可以在计算机屏幕上观察到电磁波信号。连接好装置，把发射器置于某一波形挡，观察电磁波的波形；转动发射器上的旋钮，改变发射器发出的电磁波的频率，观察信号的变化。本节教材还给出无线电广播信号的发射由广播电台完成（话筒把声音信号转换成电信号，调制器把音频电信号加载到高频电流上，再通过天线产生电磁波发射到空中）、接收由收音机完成（天线接收各种电磁波，调谐器选出特定频率的信号，解调滤去高频成分留下音频电信号，扬声器把音频电信号转换成声音）。',
  waterLightGuide:'21.3 卫星通信和光纤通信·演示「水流导光」：在塑料瓶的一侧开个小孔，塑料瓶内盛水，让激光从另一侧水平射向小孔。当水从小孔流出时，会看到光随着弯弯的水流照到地面，在地面产生一个光斑。为什么此时光不沿着直线传播呢？光是在水流中反复反射前进的。携带信息的激光在光导纤维中也是类似这样传播的：光从光导纤维的一端射入，在内壁上多次反射后从另一端射出，这样就把它携带的信息传到了远方。光导纤维是很细很细的玻璃丝，通常将数条光纤并成一束再敷上保护层，制成光缆，用来传递电视、电话等多种信息。'
});
/* 观察提示只说「这一组盯住什么、改了哪一个条件」，不把结论印成答案。 */
const I100_RULE=Object.freeze({
  emWaveGeneration:'按教材三次观察各记一组：只碰一次、按住不动、反复摩擦时断时续；盯住导线里的电流是不是迅速变化，以及收音机有没有「咔咔」声。',
  emWaveVacuum:'把手机放到空气、水槽里的塑料袋、木盒、抽空的真空罩、金属网罩里各呼叫一次；盯住铃声与屏幕闪烁是不是一起变，别只看一个。',
  emWaveTxRx:'发射器换低／中／高三档各发一次，接收端调到同一档与没调到各记一组，盯住计算机屏幕上的波形和扬声器；再按教材配套课件把发射器置于调制挡看调制后的波形。线路要接牢、避开明显强电磁干扰（配套材料提示）；每次只改一个条件。',
  waterLightGuide:'按开孔盛水、激光对准小孔、放水看地面光斑、对照光纤内壁多次反射四步做；关水或关激光留一组对照，盯住光走的是直线还是弯弯的水流。配套材料提醒：小孔不宜过大或过小、水要加满、激光正对小孔、在较暗环境里看，避免水流散成紊流。'
});
const I100_DEMO='这一章四条教材实验只给定性现象、不给实测数据：电流变化档位、罩内空气量、铃声强弱、发射器频率档、屏上波形疏密、内壁反射次数、波纹圈数、像素与逐帧时长全是课堂示意量；不塞 v=λf、临界角 sin C=1/n 这类高中公式，也不把示意档位印成教材数据。';
const I100_KINDS=Object.freeze(['emWaveGeneration','emWaveVacuum','emWaveTxRx','waterLightGuide']);
/* 控件选项归一：一份表管住参数合法值，画面／读数／记录表／闸门都读同一份 q。 */
const I100_OPT=Object.freeze({
  emWaveGeneration:{step:['tune','once','steady','rub','judge'],contact:['tap','hold','rub']},
  emWaveVacuum:{step:['air','pump','vacuum','judge'],place:['glass','bag','box','vacuum','metal'],call:['off','on']},
  emWaveTxRx:{step:['mic','tx','rx','out','judge'],band:['low','mid','high'],tune:['match','mismatch'],wave:['carrier','modulated']},
  waterLightGuide:{step:['prepare','aim','flow','fiber','judge'],water:['off','on'],laser:['off','on']}
});
const I100_NAME=Object.freeze({
  step:{tune:'① 调收音机到无电台',once:'② 只碰一次',steady:'③ 稳定接通',rub:'④ 反复摩擦',judge:'⑤ 自己写结论',
    air:'① 罩内还有空气',pump:'② 逐渐抽气',vacuum:'③ 抽空后再呼叫',
    mic:'① 话筒与调制',tx:'② 天线发射',rx:'③ 天线接收与调谐',out:'④ 解调到扬声器',
    prepare:'① 瓶侧开孔盛水',aim:'② 激光水平射向小孔',flow:'③ 放水看地面光斑',fiber:'④ 对照光纤内壁反射'},
  contact:{tap:'碰一下（电流从无到有）',hold:'按住不动（电流稳定）',rub:'反复摩擦（时断时续）'},
  place:{glass:'透明玻璃罩',bag:'塑料袋密封放水槽',box:'密闭木盒',vacuum:'透明真空罩（可抽气）',metal:'金属网罩（屏蔽对照）'},
  call:{off:'不呼叫',on:'用另一部手机呼叫'},
  band:{low:'低频率档',mid:'中频率档',high:'高频率档'},
  tune:{match:'调到发射器同一档',mismatch:'没调到同一档'},
  wave:{carrier:'载波挡',modulated:'调制挡'},
  water:{off:'不放水（对照）',on:'开小孔让水流出'},
  laser:{off:'关激光（对照）',on:'激光水平射向小孔'}
});
const I100_STEPS=Object.freeze({
  emWaveGeneration:[{k:'tune',n:'① 调收音机'},{k:'once',n:'② 只碰一次'},{k:'steady',n:'③ 稳定接通'},{k:'rub',n:'④ 反复摩擦'},{k:'judge',n:'⑤ 写结论'}],
  emWaveVacuum:[{k:'air',n:'① 罩内有空气'},{k:'pump',n:'② 逐渐抽气'},{k:'vacuum',n:'③ 抽空再呼叫'},{k:'judge',n:'④ 写结论'}],
  emWaveTxRx:[{k:'mic',n:'① 话筒调制'},{k:'tx',n:'② 天线发射'},{k:'rx',n:'③ 接收调谐'},{k:'out',n:'④ 解调出声'},{k:'judge',n:'⑤ 写结论'}],
  waterLightGuide:[{k:'prepare',n:'① 开孔盛水'},{k:'aim',n:'② 激光对准'},{k:'flow',n:'③ 放水看光斑'},{k:'fiber',n:'④ 对照光纤'},{k:'judge',n:'⑤ 写结论'}]
});
const I100_DURATION=Object.freeze({emWaveGeneration:3.2,emWaveVacuum:3.6,emWaveTxRx:3.4,waterLightGuide:3.8});
const I100_VIEW=Object.freeze({W:960,H:600,panelX:636,panelY:122,panelW:290,stepsY:66,
  deviceX:60,deviceY:150,deviceW:520,deviceH:340});
const i100f=(x,n)=>Number(Number(x).toFixed(n===undefined?2:n));
const i100cl=(x,a,b)=>Math.max(a,Math.min(b,x));
function i100Has(k){return I100_KINDS.indexOf(k)>=0}
function i100Steps(k){return I100_STEPS[k]||[]}
function i100MotionDuration(k){return I100_DURATION[k]||3.2}
function i100Name(key,v){return (I100_NAME[key]||{})[v]||String(v)}
function i100Params(kind,p){
  p=p||{};
  const opt=I100_OPT[kind]||{},q={kind:kind};
  Object.keys(opt).forEach(k=>{q[k]=opt[k].indexOf(p[k])>=0?p[k]:opt[k][0]});
  Object.keys(opt).forEach(k=>{q[k+'Name']=i100Name(k,q[k])});
  return q;
}
/* 一份物理：四课都是定性规则，档位只作示意，不冒充教材实测 */
function i100Physics(kind,q){
  const R={kind:kind,step:q.step,stepName:q.stepName,hint:I100_RULE[kind]};
  if(kind==='emWaveGeneration'){
    R.ready=q.step!=='tune';R.contact=q.contact;R.contactName=q.contactName;
    R.changing=!R.ready?0:q.contact==='rub'?2:q.contact==='tap'?1:0;
    R.sound=R.changing===2?'连续「咔咔」声':R.changing===1?'一次「咔」声':'没有声音';
    R.soundLevel=R.changing;R.wave=R.changing>0;
    /* 🔴 第一百零三节：教材「接通后电流稳定」这一组本来就没有过程动画，
     * 别亮着「▶ 开始实验」却只让画面空转（第一百节硬规矩）。能跑的只有
     * 电流真的在变化的两组：刚接通（tap）和反复摩擦（rub）。 */
    R.canRun=R.ready&&q.step!=='judge'&&R.changing>0;
  }else if(kind==='emWaveVacuum'){
    R.place=q.place;R.placeName=q.placeName;R.call=q.call;R.callName=q.callName;
    /* 🔴 第一百节审核修正（ken哥 截图「好像动画没关联下来」）：抽气是教材步骤条的事，
     * 不是「手机放在什么情境里」的事。原来只有 place==='vacuum' 时 step 才生效，
     * 默认 place==='glass' 下点「② 逐渐抽气」「③ 抽空后再呼叫」画面与读数一个字不动。
     * 现在 glass／vacuum 两种可抽气罩都由 step 主控空气量；bag／box／metal 是配套
     * 对照情境，不跟着抽气（它们本来也没有抽气机）。 */
    R.pumpable=(q.place==='glass'||q.place==='vacuum');
    R.air=R.pumpable?(q.step==='vacuum'?0:q.step==='pump'?0.5:1):1;
    R.sound=q.call==='on'?i100f(R.air,2):0;
    R.signal=(q.call==='on'&&q.place!=='metal')?1:0;
    R.flash=R.signal;R.connected=R.signal;
    /* 对照情境（塑料袋水槽／木盒／金属网罩）没有抽气机，抽气步骤不该亮着动画按钮
     * 却只放一圈波纹；只在「罩内还有空气」这一步给呼叫波纹的过程动画。 */
    R.canRun=q.call==='on'&&q.step!=='judge'&&(R.pumpable||q.step==='air');
  }else if(kind==='emWaveTxRx'){
    R.band=q.band;R.bandName=q.bandName;R.tune=q.tune;R.tuneName=q.tuneName;
    R.wave=q.wave;R.waveName=q.waveName;R.modulated=q.wave==='modulated';
    R.bandNum=q.band==='high'?3:q.band==='mid'?2:1;
    R.tuned=q.tune==='match';R.received=R.tuned;
    R.screen=R.tuned?R.bandNum:0;
    R.out=(q.step==='out'&&R.tuned)?1:0;
    R.canRun=(q.step==='tx'||q.step==='rx'||q.step==='out');
  }else{
    R.water=q.water;R.waterName=q.waterName;R.laser=q.laser;R.laserName=q.laserName;
    R.guide=(q.water==='on'&&q.laser==='on');
    R.reflections=R.guide?4:0;R.spot=R.guide?1:0;
    R.path=R.guide?'沿弯曲的水流反复反射前进':'沿直线射出';
    R.canRun=R.guide&&q.step!=='judge';
  }
  R.statusText=i100Status(kind,R,q);
  return R;
}
function i100Status(kind,R,q){
  if(kind==='emWaveGeneration')return q.step==='tune'
    ?'打开收音机、调到没有电台的位置并把音量开大；导线还没碰电池，先听有没有声音'
    :R.contactName+'：'+(R.wave?'电流迅速变化':'电流稳定不再变化')+'，收音机'+R.sound
      +'；这一组的变化档位 '+R.changing+' 是课堂示意，不是教材数值';
  if(kind==='emWaveVacuum')return (q.call==='off'?'还没呼叫；':'用另一部手机呼叫：')
    /* 抽气程度由步骤条主控，状态栏的罩名也跟着走，别一边写「玻璃罩」一边罩名写「已抽空」。 */
    +(R.air<1?'真空罩':R.placeName)+'，罩内空气 '+R.air+'（示意），铃声 '+R.sound+'（示意），'
    +(R.flash?'手机屏幕仍闪烁、呼叫仍联通':'没有收到呼叫信号')
    +(q.place==='metal'?'；金属网罩屏蔽是配套习题里的对照':'');
  if(kind==='emWaveTxRx')return q.stepName+'：发射器在'+R.bandName+'、'+R.waveName+'，调谐器'
    +(R.tuned?'选到了同一档，':'没选到同一档，')+'计算机屏幕上的波形档 '+R.screen
    +'，扬声器'+(R.out?'出声':'不出声')+'；档位与波形疏密是课堂示意';
  return q.stepName+'：'+(R.guide
    ?'光'+R.path+'，水流内壁反射 '+R.reflections+' 次（示意），地面出现光斑'
    :'光'+R.path+'，地面没有水流带去的光斑')
    +'；'+(R.guide?'这就是教材说的模拟激光在光纤内壁多次反射':'关水或关激光这一组留作对照');
}
/* 一份时间轴：静止帧 u==null / ph=1；过程帧只插值画面动作，不改课本现象与状态栏 */
function i100Frame(kind,p,u){
  const q=i100Params(kind,p),R=i100Physics(kind,q),T=i100MotionDuration(kind);
  const ph=(u==null||u<0)?1:i100cl(u/T,0,1);
  const F={kind:kind,rig:R,geom:I100_VIEW,params:q,u:i100f(u==null?T:u,3),phase:i100f(ph,4),
    duration:T,statusText:R.statusText,motion:ph<1?{phase:i100f(ph,4),rig:R}:null};
  F.anim={
    front:i100f((R.canRun?1:0)*ph,4),
    wave:i100f((kind==='emWaveGeneration'||kind==='emWaveVacuum'||kind==='emWaveTxRx')?ph:0,4),
    spark:i100f((kind==='emWaveGeneration'&&R.changing>0?1:0)*ph,4),
    flash:i100f((kind==='emWaveVacuum'?R.flash:0)*ph,4),
    screen:i100f((kind==='emWaveTxRx'?R.screen:0)*ph,4),
    dots:i100f((kind==='waterLightGuide'&&R.guide?1:0)*ph,4),
    spot:i100f((kind==='waterLightGuide'?R.spot:0)*ph,4),
    sound:i100f((kind==='emWaveVacuum'?R.sound:kind==='emWaveTxRx'?R.out:0)*ph,4)
  };
  /* 🔴 抽气过程量：只给画面用（空气点、铃声弧线、抽气机活塞），
   * 课本读数／状态栏／学生要记的那一组数据仍读静态 R，动画不许改它们。
   * ph=1 的静止帧下 air===R.air、bell===R.sound，跑满帧与静止帧逐字同态。 */
  if(kind==='emWaveVacuum'){
    const airFrom=R.pumpable?(q.step==='vacuum'?0.5:q.step==='pump'?1:R.air):R.air;
    const bellFrom=q.call==='on'?airFrom:0;
    F.anim.air=i100f(airFrom+(R.air-airFrom)*ph,4);
    F.anim.bell=i100f(bellFrom+(R.sound-bellFrom)*ph,4);
    F.anim.pump=(R.pumpable&&(q.step==='pump'||q.step==='vacuum'))?i100f(ph,4):0;
  }else{F.anim.air=0;F.anim.bell=0;F.anim.pump=0;}
  /* 🔴 第一百零三节（ken哥 截图「这些步骤都没动画 演示看不懂 是不是」）：
   * 教材 21.1 三次观察的关键是「时断时续」这个节奏：导线另一端在正极上一下一下地刮、
   * 电路一通一断、火花与收音机的「咔」声同拍、电磁波一圈圈发出去。
   * 原来这一课的 anim 只有单调增的 front/wave/spark，画法里波纹又把 R.changing（1/2）
   * 当成半径上限传给 i100Wave，r<6 全部跳过 ⇒ 激起电磁波的波纹一张都没画。
   * 新增四个过程量只给画法用；课本读数、状态栏、记录行仍读静态 R。
   * ph=1 静止帧：rub=0、pulse=1、clack=本档声响次数、waveCycle=1，跑满帧与静止帧同态。 */
  if(kind==='emWaveGeneration'){
    /* 🔴 第一百零四节（ken哥「只碰一次跟反复摩擦动画没区别」）：
     * 上一节给所有 changing>0 的组都套了 3 个通断周期，结果「刚接通一次「咔」」
     * 也连响 3 次、火花闪 3 回、波纹重发 3 圈，和「反复摩擦连续咔咔」一模一样。
     * 教材 21.1 原文：刚接通时电流从无到有，听到一次「喀喀」声，之后就没有了；
     * 反复摩擦时电流不断变化，才听到不断的「喀喀」声。
     * 所以只有 changing===2（反复摩擦）走时断时续节奏；changing===1（只碰一次）
     * 是「接通后电流稳定」，一次火花、一圈波纹涨满、一次声响，端点不刮。 */
    const repeat=R.changing===2;
    const cyc=repeat?3:0,t=i100cl(ph,0,1)*cyc,local=t-Math.floor(t);
    /* 线性往复（三角波）比正弦更像「来回刮」；也不用 Math.sin，避免被旧判据
     * 「内核不许塞高中公式」的静态检查误伤（第一百节 1.2）。 */
    const saw=local<0.5?(local*4-1):(3-local*4);
    F.anim.rub=repeat&&ph<1?i100f(saw,4):0;
    F.anim.pulse=repeat&&ph<1?(local<0.55?1:0):1;
    F.anim.clack=ph<1?(repeat?Math.floor(t)+1:1):(R.changing===2?3:R.changing===1?1:0);
    F.anim.waveCycle=ph<1?(repeat?i100f(local,4):i100f(ph,4)):1;
  }else{F.anim.rub=0;F.anim.pulse=1;F.anim.clack=0;F.anim.waveCycle=0;}
  /* 🔴 第一百零七节（ken哥 21.2 截图「1,2,3,4 这几个过程应该是连贯的吧 分开好奇怪 /
   * 样式要美观形象有实物 / 动画要动起来」）：
   * 改前诊断 `_diag_107_txrx.cjs`：五步的装置完全一样（矩形恒 11 个、圆恒 1 个），
   * 只有文字与波纹数变；点开始实验只有 front 单调涨，信号没有沿链路流动。
   * 教材 21.2 的发射与接收本来就是一条链：话筒→调制器→天线→空中电磁波→
   * 接收天线→调谐器→解调→扬声器，扩展实验另有传感器／采集器→计算机屏。
   * 新增四个过程量只给画法用：chain 是「这一步该亮到第几段」（静态，由步骤主控），
   * flow 是本段内信号推进，knob 是发射器／调谐器旋钮转动示意，
   * speaker 是扬声器纸盆振动，waveFront 是波纹从发射塔向接收塔推进。
   * ph=1 静止帧与跑满帧同态；课本读数、状态栏、记录行仍读静态 R。 */
  if(kind==='emWaveTxRx'){
    F.anim.chain=({mic:1,tx:2,rx:3,out:4,judge:4}[q.step]||1);
    F.anim.flow=i100f(ph,4);
    F.anim.knob=(q.step==='tx'||q.step==='rx')?i100f(ph,4):0;
    F.anim.speaker=R.out?i100f(ph,4):0;
    F.anim.waveFront=i100f(ph,4);
  }else{F.anim.chain=0;F.anim.flow=0;F.anim.knob=0;F.anim.speaker=0;F.anim.waveFront=0;}
  F.readout=i100Readout(kind,R,F);
  return F;
}
/* 读数区只吃数值／布尔：教材这四条不给数值，所以给的是标了「示意」的档位与 0/1 标记 */
function i100Readout(kind,R){
  if(kind==='emWaveGeneration')return {'电流变化 / 示意':R.changing,'收音机声响 / 示意':R.soundLevel,'激起电磁波为 1':R.wave?1:0};
  if(kind==='emWaveVacuum')return {'罩内空气 / 示意':R.air,'铃声 / 示意':R.sound,'收到信号为 1':R.signal};
  if(kind==='emWaveTxRx')return {'发射器档位 / 示意':R.bandNum,'屏上波形疏密 / 示意':R.screen,'选到该频率为 1':R.tuned?1:0};
  return {'水流弯曲导光为 1':R.guide?1:0,'内壁反射次数 / 示意':R.reflections,'地面光斑为 1':R.spot};
}
/* 记录行：中文列进学生可见的宽表；英文键只给结论闸门与关系图用，不进宽表。 */
function i100Record(kind,F){
  const R=F.rig,q=F.params;
  if(kind==='emWaveGeneration')return {kind:kind,'教材步骤':R.stepName,
    '导线与电池的接触':R.contactName,'电流是否迅速变化':R.changing===2?'迅速变化（反复）':R.changing===1?'只在接通瞬间变化':'不变',
    '收音机听到的声音':R.sound,'能否说明产生了电磁波':R.wave?'能':'不能','激起电磁波为 1':R.wave?1:0,
    step:q.step,contact:q.contact,changing:R.changing,num:R.changing};
  if(kind==='emWaveVacuum')return {kind:kind,'抽气做到哪一步':R.stepName,
    '手机放在哪里':R.placeName,'是否用另一部手机呼叫':R.callName,
    '罩内空气 / 示意':R.air,'听到的铃声 / 示意':R.sound,
    '手机屏幕是否闪烁':R.flash?'闪烁':'不闪烁','呼叫是否联通':R.connected?'联通':'不联通','收到信号为 1':R.signal,
    step:q.step,place:q.place,call:q.call,air:R.air,num:R.air};
  if(kind==='emWaveTxRx')return {kind:kind,'链路做到哪一步':R.stepName,
    '发射器频率档':R.bandName,'发射器波形挡':R.waveName,'调谐器':R.tuneName,
    '屏上波形疏密 / 示意':R.screen,'扬声器是否出声':R.out?'出声':'不出声',
    step:q.step,band:q.band,tune:q.tune,wave:q.wave,num:R.bandNum};
  return {kind:kind,'演示做到哪一步':R.stepName,'瓶内水':R.waterName,'激光笔':R.laserName,
    '光走的路径':R.path,'内壁反射次数 / 示意':R.reflections,
    '地面是否有光斑':R.spot?'有光斑':'没有光斑','地面光斑为 1':R.spot,
    step:q.step,water:q.water,laser:q.laser,guide:R.guide?1:0,num:R.reflections};
}
/* 结论闸门按每课教材要求给尺，不写成「记满两组」一笔带过 */
function i100ConclusionReady(kind,rows){
  const rs=(rows||[]).filter(r=>r&&r.kind===kind),set=k=>new Set(rs.map(r=>r[k]));
  if(kind==='emWaveGeneration'){
    /* 教材三次观察：刚接通、稳定接通、反复摩擦，缺一次就不能归纳「迅速变化的电流」。 */
    const s=set('contact');return s.has('tap')&&s.has('hold')&&s.has('rub');
  }
  if(kind==='emWaveVacuum'){
    /* 教材要「抽气前 vs 抽空后」的对照，还要呼叫真的拨出去；另需一组其它情境作旁证。 */
    const on=rs.filter(r=>r.call==='on');
    return on.some(r=>r.place==='glass')&&on.some(r=>r.place==='vacuum'&&r.air===0)
      &&set('place').size>=3;
  }
  if(kind==='emWaveTxRx'){
    /* 教材要「换发射器频率，观察信号变化」，还要「调到同一档」与「没调到」的选台对照。 */
    return rs.filter(r=>r.tune==='match').length>=2
      &&new Set(rs.filter(r=>r.tune==='match').map(r=>r.band)).size>=2
      &&rs.some(r=>r.tune==='mismatch')&&rs.some(r=>r.wave==='modulated');
  }
  /* 水流导光：教材用「为什么此时光不沿直线传播」引出对照，必须有真放水组与关掉一组的对照。 */
  return rs.some(r=>r.guide===1)&&rs.some(r=>r.guide===0)&&set('step').size>=2;
}
function i100Solve(kind,p){
  const F=i100Frame(kind,p,null);
  return {values:i100Record(kind,F),text:F.statusText,verdict:'',ok:true,frame:F};
}
Object.assign(MechanicsEngine,{I100_TEXTBOOK,I100_RULE,I100_DEMO,I100_KINDS,I100_OPT,I100_NAME,I100_STEPS,I100_DURATION,I100_VIEW,i100f,i100cl,i100Has,i100Steps,i100MotionDuration,i100Name,i100Params,i100Physics,i100Status,i100Frame,i100Readout,i100Record,i100ConclusionReady,i100Solve});
/* F127_ENGINE_BEGIN */
/* 第一百二十七节：第九章与第十三章 15 条课本演示的物理内核。
 * 教材装置与结论边界见人教版 2024 八下 9.2/9.3/9.5、九全 13.1/13.2/13.3；
 * 配套教学设计只作操作参考。像素、演示时钟、粒子数与未标教材的数据均为课堂示意。
 * 本块不碰 DOM：同一份帧同时供器材画法、读数、状态栏、记录表和结论闸门使用。 */
const F127_KINDS=Object.freeze(['plasticBagWater','sideHoleJets','magdeburg','suctionCup',
  'testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray',
  'inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat']);
const F127_PRESSURE=Object.freeze(['plasticBagWater','sideHoleJets','magdeburg','suctionCup',
  'testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray']);
const F127_THERMAL=Object.freeze(['inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat']);
/* 马德堡抽气演示只有这一份量程：9 次才由公式触及 18 kPa 下限。 */
const F127_PUMP_MAX=9,F127_PUMP_MIN=18,F127_PUMP_RATIO=0.82;
const F127_STEPS=Object.freeze({
  plasticBagWater:[['ice','① 方形冰块装袋'],['melt','② 冰熔化成水（课堂加速）'],['judge','③ 自己写结论']],
  sideHoleJets:[['sealed','① 三孔堵住、瓶里装水'],['flow','② 拔塞放水、看落点变化'],['judge','③ 自己写结论']],
  magdeburg:[['air','① 合拢并试拉'],['vacuum','② 连续点泵抽气'],['pull','③ 拖右拉环'],['vent','④ 开阀进气再拉'],['judge','⑤ 自己写结论']],
  suctionCup:[['sealed','① 压紧吸盘'],['loaded','② 挂钩码'],['pierced','③ 细针扎孔'],['judge','④ 自己写结论']],
  testTubeRise:[['ready','① 拖小试管调深度'],['inverted','② 点手柄倒置'],['release','③ 看水流与爬升'],['judge','④ 自己写结论']],
  bottleCollapse:[['empty','① 准备空瓶'],['rinse','② 热水涮瓶'],['pour','③ 倒出热水'],['cap','④ 旋紧瓶盖'],['cool','⑤ 冷却观察'],['vent','⑥ 开盖对照'],['judge','⑦ 自己写结论']],
  paperBlow:[['still','① 两张纸自然竖直下垂'],['blow','② 向两纸中间吹气'],['judge','③ 自己写结论']],
  funnelPingpong:[['still','① 漏斗倒置、松手看球'],['blow','② 从漏斗管向下吹气'],['judge','③ 自己写结论']],
  wingLift:[['still','① 无风时机翼模型静止'],['wind','② 打开风源吹向机翼'],['judge','③ 自己写结论']],
  boatsSpray:[['still','① 两船并排静在水面'],['spray','② 向两船中间喷水'],['judge','③ 自己写结论']],
  inkDiffusion:[['ready','① 等量冷热水、各滴一滴墨水'],['diffuse','② 同时静置、不搅拌'],['judge','③ 自己写结论']],
  leadBond:[['scrape','① 刮平并清洁接触面'],['press','② 压紧并稍旋转'],['load','③ 挂钩码检验'],['judge','④ 自己写结论']],
  compressionIgnition:[['ready','① 疏松干燥脱脂棉放入厚壁筒'],['compress','② 压下活塞（快／慢对照）'],['judge','③ 自己写结论']],
  airExpansionWork:[['ready','① 瓶内少量水、塞紧瓶塞'],['pump','② 向瓶内打气'],['release','③ 瓶塞跳起、看瓶口'],['judge','④ 自己写结论']],
  sensorSpecificHeat:[['prepare','① 等质量同初温、插双探头'],['record','② 计算机开始记录'],['heat','③ 开红外加热器、同步采集'],['judge','④ 自己写结论']]
});
const F127_SENSOR_MODEL=Object.freeze({mass:0.05,initial:20,cWater:4200,cOil:2000,effectivePower:20,duration:60});
/* 四项流体演示的课堂模型只此一份。漏斗 12 m/s 是本课件的演示分界，不是教材临界值；
 * 两船的加速、减速与阻力只用于表现过程，不把示意积分当成真实测量。 */
const F127_FLOW_MODEL=Object.freeze({paperSpeed:12,funnelWeak:6,funnelStrong:15,funnelSupport:12,
  wingSpeed:14,boatJetSpeed:5,boatMinGap:100,boatSprayTime:1.8,boatAccel:70,boatDrag:30});
const F127_DURATION=Object.freeze({plasticBagWater:3,sideHoleJets:5,magdeburg:3,suctionCup:3,
  testTubeRise:3,bottleCollapse:4,paperBlow:2.5,funnelPingpong:2.5,wingLift:3,boatsSpray:5,
  inkDiffusion:5,leadBond:2.5,compressionIgnition:2.5,airExpansionWork:3,sensorSpecificHeat:6});
const F127_TEXTBOOK=Object.freeze({
  plasticBagWater:'9.2 液体的压强：方形冰块在袋中时侧面不明显外鼓；冰熔化成水后，塑料袋被撑鼓，用来感受液体向侧壁也有压强。课件不把这个引入冒充液体压强公式实验。',
  sideHoleJets:'9.2 液体的压强：同一塑料瓶侧壁不同高度开小孔，孔上方水深越大，孔口水流初速越大；本装置的落水高度也已固定标出，可比较落点。放水时液面下降，同一孔的初速与射程跟着变化。换成别的装置时，落点还受孔到接水面的高度影响，不能脱离装置笼统说“越深一定射得越远”。',
  magdeburg:'9.3 大气压强：两半球合拢抽气后，外界大气压把半球紧压在一起；让空气重新进入，内外压强差消失，就容易分开。拉力与截面积是课堂示意量。',
  suctionCup:'9.3 大气压强：吸盘压住后内部压强较小，外界大气压把它压在光滑板上；扎孔进气后内外压强趋于相等，吸盘脱落。',
  testTubeRise:'9.3 大气压强配套演示：大试管装水并放入小试管，倒置后小试管向上运动。只作大气压作用的定性观察，不给小试管的运动定律定量结论。',
  bottleCollapse:'9.3 大气压强配套演示：热水使瓶内空气和水蒸气受热，倒水旋紧后冷却，瓶内压强减小，外界大气压使可形变瓶变瘪。白雾与液化不在这里混作固体压强。',
  paperBlow:'9.5 流体压强与流速的关系：向竖直下垂的两张纸中间吹气，中间空气流速大、压强小，外侧较大的压强把纸压向中间。',
  funnelPingpong:'9.5 流体压强与流速的关系：倒置漏斗里的乒乓球在从漏斗管吹气时不落下；球上方气流快、压强小，下方较大的压强把球托起。',
  wingLift:'9.5 流体压强与流速的关系：气流经过机翼模型，机翼上下表面的流速与压强不同，形成向上的升力。流线与升力数值均为示意，不引入高中环量公式。',
  boatsSpray:'9.5 流体压强与流速的关系：向两只并排小船中间喷水，中间水流速大、压强小，两船在外侧较大压强作用下靠近。',
  inkDiffusion:'13.2 分子动理论的初步知识：等量冷、热水中同时各滴一滴红墨水，不搅拌；热水中扩散更快，说明温度越高，分子无规则运动越剧烈。',
  leadBond:'13.2 分子动理论的初步知识：把两块铅的接触面刮平、清洁，压紧并稍旋转，再挂钩码，铅块可保持结合，说明分子间存在引力；未处理接触面的对照不能同样归纳。',
  compressionIgnition:'13.3 内能：厚壁玻璃筒内放疏松干燥脱脂棉，迅速压下活塞，对筒内气体做功，气体内能增大、温度升高，脱脂棉可燃烧；缓慢压缩作散热对照。',
  airExpansionWork:'13.3 内能：瓶内装少量水并打气，瓶塞跳起时气体对外做功、内能减少、温度降低，水蒸气液化成小水滴形成白雾；白雾不是水蒸气本身。',
  sensorSpecificHeat:'13.1 热量 比热容：两支试管分别盛等质量、同初温的水和食用油，用铁夹固定在铁架台上；双温度探头与液体接触良好，经数据采集器连接计算机。先开始记录，再同时打开同一红外加热器，比较两条温度—时间曲线。'
});
const F127_DEMO='模型边界：演示时钟均为课堂加速；装置尺寸、像素、粒子数、流线、未注明教材实测的压强／力／温度与射程都是示意量，仿真不替代真实实验。双试管用 30 mm 插入深度区分课堂演示的两种结果，不是教材给出的临界值。热学实验注意防烫，压缩点火与打气演示须由教师按规范操作。';
const f127f=(x,n=3)=>Number((Number(x)||0).toFixed(n));
const f127cl=(x,a,b)=>Math.max(a,Math.min(b,x));
function f127Step(k,s){const A=F127_STEPS[k]||[];return A.some(x=>x[0]===s)?s:(A[0]&&A[0][0])}
function f127Duration(k,q){
  if(k==='magdeburg')return q.step==='vacuum'?0.55:q.step==='vent'?1.2:3;
  if(k==='suctionCup')return 1.4;
  if(k==='testTubeRise')return q.step==='inverted'?1.1:3;
  if(k==='bottleCollapse')return ({rinse:0.9,pour:1,cap:0.7,cool:4,vent:1.2})[q.step]||4;
  if(k==='compressionIgnition')return q.pace==='fast'?0.8:3.2;
  if(k==='airExpansionWork'&&q.step==='pump')return 0.7;
  return F127_DURATION[k]||3;
}
function f127Params(k,p){p=p||{};const q={step:f127Step(k,p.step),pace:p.pace==='slow'?'slow':'fast',
  prepared:!!p.prepared,gauge:f127cl(Number(p.gauge)||0,0,80),on:!!p.on,restore:!!p.restore,
  pumpStrokes:Math.round(f127cl(Number(p.pumpStrokes)||0,0,F127_PUMP_MAX)),pull:f127cl(Number(p.pull)||0,0,4000),
  valve:p.valve==='on',ventFrom:f127cl(p.ventFrom==null?101:Number(p.ventFrom)||101,F127_PUMP_MIN,101),opened:!!p.opened,
  mass:f127cl(Number(p.mass)||0,0,1000),depth:f127cl(p.depth==null?45:Number(p.depth)||45,10,70),inverted:!!p.inverted,
  hot:!!p.hot,emptied:!!p.emptied,capped:!!p.capped,cooled:!!p.cooled,open:!!p.open,recording:!!p.recording,
  flow:['off','weak','strong'].includes(p.flow)?p.flow:'off',hand:p.hand==null?true:!!p.hand,
  angle:f127cl(p.angle==null?8:Number(p.angle)||0,0,12),
  gap:f127cl(p.gap==null?260:Number(p.gap)||260,140,360)};return q}
function f127Base(k,q){return {kind:k,step:q.step,stepName:(F127_STEPS[k].find(x=>x[0]===q.step)||[])[1],
  canRun:false,ruleText:F127_TEXTBOOK[k],demo:F127_DEMO,num:0,value:0}}
function f127Physics(k,q){
  const R=f127Base(k,q),action=F127_STEPS[k][1]&&F127_STEPS[k][1][0];
  R.actionStep=action;R.canRun=q.step===action;
  if(k==='plasticBagWater'){
    R.melt=q.step==='ice'?0:1;R.bulge=R.melt*38;R.num=R.melt;R.value=R.bulge;
    R.status=R.melt?'冰已熔化成水：袋子侧面向外鼓起，水对底部和侧壁都有压强。':'方形冰块在袋中：侧面没有明显被撑开，准备观察熔化后的变化。';
  }else if(k==='sideHoleJets'){
    R.canRun=q.step==='flow';R.duration=8;R.num=0;R.value=0;
    R.status=q.step==='sealed'?'上、中、下三个孔都堵住，瓶内水面相同；先比较三个孔上方的水深。':'拔塞后液面不断下降，三条水柱的初速和落点随当前水深改变；要同时看“不同孔”和“同一孔后来”。';
  }else if(k==='magdeburg'){
    R.pumpStrokes=q.pumpStrokes;R.valve=q.valve;
    R.pInside=f127f(q.valve?101:Math.max(F127_PUMP_MIN,101*Math.pow(F127_PUMP_RATIO,q.pumpStrokes)),1);
    R.dp=f127f(101-R.pInside,1);R.area=Math.PI*0.11*0.11;
    R.force=R.dp*1000*R.area;R.pull=f127f(q.pull,1);
    R.separated=!!q.opened||(R.pull>=40&&R.pull>=R.force);
    R.num=R.pInside;R.value=R.force;
    R.canRun=(q.step==='vacuum'&&!q.valve&&q.pumpStrokes>0)||(q.step==='vent'&&q.valve);
    R.status=q.valve?'进气阀已打开，内外压强趋于相等；拖右拉环做同一套装置的前后对照。'
      :R.separated?'右拉环拉力达到当前分离条件，两半球已经分开；回到第一步可重做。'
      :q.step==='air'?'两半球内有空气，压强差很小；先拖右拉环试拉，再连续点抽气泵。'
      :q.step==='vacuum'?'已抽气 '+q.pumpStrokes+' 次，内部 '+R.pInside+' kPa（示意）；继续点泵会逐次降低内压。'
      :'右拉环拉力 '+R.pull.toFixed(0)+' N，大气压力估算 '+R.force.toFixed(0)+' N（示意）；再开阀进气对照。';
  }else if(k==='suctionCup'){
    R.mass=q.mass;R.area=Math.PI*0.025*0.025;
    R.pInside=q.step==='pierced'?101:35;R.dp=f127f(101-R.pInside,1);
    R.holdForce=R.dp*1000*R.area;R.weight=(q.mass+20)/1000*9.8;
    R.detached=q.step==='pierced'&&R.holdForce<R.weight;
    R.num=R.pInside;R.value=R.detached?0:1;R.canRun=q.step==='pierced';
    R.status=R.detached?'空气沿针孔进入，压紧力已小于吸盘与钩码总重，吸盘脱落。'
      :q.step==='loaded'?'已挂 '+q.mass+' g 钩码：压紧力约 '+R.holdForce.toFixed(1)+' N，大于总重约 '+R.weight.toFixed(1)+' N（示意），仍能压附。'
      :'吸盘已压紧，先点钩码挂上负载，再用细针扎孔；不要还没挂码就看下落。';
  }else if(k==='testTubeRise'){
    R.depth=q.depth;R.deepEnough=q.depth>=30;R.inverted=q.inverted||q.step!=='ready';
    R.rise=q.step==='release'&&R.deepEnough?q.depth:0;
    R.slip=q.step==='release'&&!R.deepEnough?18:0;R.flow=q.step==='release'?1:0;
    R.outcome=q.step!=='release'?'准备':R.deepEnough?'向上爬升':'浅插对照：未爬升';
    R.num=R.depth;R.value=R.rise;R.canRun=q.step==='inverted'||q.step==='release';
    R.status=q.step==='ready'?'上下拖小试管调整插入深度；当前 '+q.depth+' mm（课堂示意），再点旋转手柄倒置。'
      :q.step==='inverted'?'装置已倒置，大试管口朝下；点小试管松手，观察水向下流时它怎样运动。'
      :R.deepEnough?'水向下流，小试管向上爬升 '+R.rise+' mm（示意）；只作大气压作用的定性观察。'
      :'浅插对照中水向下流，小试管没有向上爬升而向管口滑出；30 mm 只是本课件的演示分界。';
  }else if(k==='bottleCollapse'){
    R.hot=q.hot;R.emptied=q.emptied;R.capped=q.capped;R.cooled=q.cooled;R.open=q.open;
    R.operation=q.open?'vent':q.cooled?'cool':q.capped?'cap':q.emptied?'pour':q.hot?'rinse':'empty';
    R.temperature=q.hot?(q.cooled?25:80):25;
    R.pInside=q.open?101:(q.cooled&&q.capped?72:101);R.dent=q.cooled&&q.capped&&!q.open?42:0;
    R.num=R.temperature;R.value=R.dent;
    R.canRun=(q.step==='cool'&&q.capped&&q.cooled&&!q.open)||(q.step==='vent'&&q.open)
      ||(q.step==='rinse'&&q.hot)||(q.step==='pour'&&q.emptied)||(q.step==='cap'&&q.capped);
    R.status=q.open?'瓶盖已打开，空气进入，瓶内外压强恢复一致，瓶壁形状恢复；与旋紧冷却组对照。'
      :q.cooled?'旋紧后冷却，瓶内压强降到 '+R.pInside+' kPa（示意），外界大气压把瓶壁压瘪。'
      :q.capped?'热水已倒出并旋紧瓶盖，瓶壁尚未变瘪；点瓶身开始冷却，之后还要开盖做对照。'
      :q.emptied?'热水已经倒出，瓶盖还开着；点瓶盖旋紧，不能把未封口的瓶子直接冷却成密闭组。'
      :q.hot?'热水已涮瓶，瓶内空气和水蒸气受热；点瓶身把热水倒出。'
      :'先点热水杯把热水倒入瓶内涮瓶，再依次点瓶身倒水、点瓶盖旋紧。';
  }else if(k==='paperBlow'){
    R.on=q.step==='blow'&&q.on;R.restore=q.step==='still'&&q.restore;
    R.speed=R.on?F127_FLOW_MODEL.paperSpeed:0;R.gap=R.on?18:86;
    R.num=R.speed;R.value=R.gap;R.canRun=R.on||R.restore;
    R.status=R.on?'正在向两纸中间吹气：两纸向中间靠拢；再点吹气口停止，观察它们恢复。'
      :R.restore?'吹气口已关闭：两纸从靠拢位置恢复自然下垂。'
      :'两纸自然下垂；点吹气口开始，停吹后还要观察恢复。';
  }else if(k==='funnelPingpong'){
    const M=F127_FLOW_MODEL;R.flow=q.flow;R.hand=q.hand;
    R.speed=q.step==='still'?0:q.flow==='strong'?M.funnelStrong:q.flow==='weak'?M.funnelWeak:0;
    R.airSupported=R.speed>=M.funnelSupport;R.supported=q.hand||R.airSupported;
    R.height=R.supported?0:-70;R.num=R.speed;R.value=R.height;
    R.canRun=q.step==='blow'&&!q.hand;
    R.status=q.hand?'手正在托球；先点吹气口选气流，再点托球的手松开，比较球是否下落。'
      :R.airSupported?'手已松开，强气流把乒乓球托在漏斗口；12 m/s 只是本课件的演示分界。'
      :'手已松开，'+(R.speed?'弱气流不足以托住球，乒乓球下落。':'没有气流，乒乓球在重力作用下下落。');
  }else if(k==='wingLift'){
    const factor=q.angle/8;R.on=q.step==='wind'&&q.on;R.angle=q.angle;
    R.speed=R.on?F127_FLOW_MODEL.wingSpeed:0;R.flowFactor=f127f(factor,3);
    R.upper=R.speed*(1+0.25*factor);R.lower=R.speed*(1-0.18*factor);
    R.dp=R.speed?180*factor:0;R.lift=R.speed?2.4*factor:0;R.rise=R.lift?28*factor:0;
    R.num=R.speed;R.value=R.lift;R.canRun=R.on;
    R.status=R.on?'风机已开；拖黄色手柄改迎角，流线、上下压强差与升力同步变化（均为示意）。'
      :'风源未开，机翼模型静止；点风机送风，再拖黄色手柄改变迎角。';
  }else if(k==='boatsSpray'){
    const B=f127BoatState(q.gap,q.step==='spray'?F127_DURATION.boatsSpray:0);
    R.initialGap=q.gap;R.gap=B.gap;R.clearGap=B.clearGap;R.boatSpeed=B.speed;R.stage=B.stage;R.collided=B.collided;
    R.speed=q.step==='spray'?F127_FLOW_MODEL.boatJetSpeed:0;R.num=R.speed;R.value=R.gap;R.canRun=q.step==='spray';
    R.status=q.step==='still'?'拖动任一只船调初始间距，再点中间喷水器；观察加速、减速和是否相碰。'
      :'喷水结束后两船在阻力下减速；当前间距 '+R.gap.toFixed(1)+' mm（示意），'+(R.collided?'已经相碰。':'尚未相碰。');
  }else if(k==='inkDiffusion'){
    R.duration=30;R.coldT=10;R.hotT=60;R.num=0;R.value=0;R.canRun=q.step==='diffuse';
    R.status='两杯水等量、墨水各一滴、同时开始、全程不搅拌；比较同一时刻两杯的扩散范围。';
  }else if(k==='leadBond'){
    R.prepared=q.prepared;R.load=q.step==='load'?500:0;R.held=q.step==='load'&&q.prepared;
    R.dropped=q.step==='load'&&!q.prepared;R.contactGap=q.step==='scrape'?18:0;
    R.num=q.prepared?1:0;R.value=R.held?R.load:0;R.canRun=q.step==='load';
    R.status=q.step==='scrape'?'先把两个接触面刮平、刮亮并清洁；也可以跳过处理直接压紧，留作对照。':q.step==='press'?(q.prepared?'接触面已处理，压紧并稍旋转，让两面充分接触。':'接触面没有刮平清洁，仍压紧一次，作为对照。'):q.step==='load'?(R.held?'挂上 500 g 钩码，铅块仍保持结合。':'挂上 500 g 钩码，未处理接触面的下铅块与钩码一起脱开。'):'比较处理与未处理接触面的两组，结论只能归纳分子间存在引力。';
  }else if(k==='compressionIgnition'){
    R.pace=q.pace;R.ratio=10;R.currentRatio=q.step==='compress'?R.ratio:1;
    R.temperature=q.step==='compress'?(q.pace==='fast'?f127f(293*Math.pow(R.ratio,0.4)-273,1):24):20;
    R.ignited=q.step==='compress'&&q.pace==='fast';R.num=R.currentRatio;R.value=R.temperature;R.canRun=q.step==='compress';
    R.status=q.step==='ready'?'把一小团疏松、干燥的脱脂棉放在筒底；先选快压或慢压，再点活塞。':q.pace==='fast'?'迅速压下活塞，外界对气体做功；气体温度估算到约 '+R.temperature.toFixed(0)+' ℃（绝热示意），脱脂棉达到着火条件。':'缓慢压下时热量有时间散出，最终温度接近室温，脱脂棉不燃烧；这是散热对照。';
  }else if(k==='airExpansionWork'){
    R.gauge=q.gauge;R.released=q.step==='release';R.temperature=R.released?12:20;R.fog=R.released?1:0;
    R.num=R.gauge;R.value=R.fog;R.canRun=(q.step==='pump'&&q.gauge>0)||q.step==='release';
    R.status=q.step==='pump'?'已打入空气，瓶内气压增加 '+R.gauge+' kPa（示意）；再点瓶塞让它跳起。':R.released?'瓶塞跳起，气体对外做功，温度降到约 '+R.temperature+' ℃（示意）；瓶口白雾是水蒸气液化成的小水滴。':'瓶内只有少量水，瓶塞塞紧；点打气筒两次增加瓶内气压。';
  }else if(k==='sensorSpecificHeat'){
    const M=F127_SENSOR_MODEL;R.mass=M.mass;R.initial=M.initial;R.cWater=M.cWater;R.cOil=M.cOil;R.duration=M.duration;
    R.recording=q.recording;R.num=0;R.value=0;R.canRun=q.step==='heat'&&q.recording;
    R.status=q.step==='prepare'?'两支试管装等质量、同初温的水和食用油，探头与液体接触良好；先点计算机开始记录。'
      :q.step==='record'?'计算机已开始同步记录，两支探头都接好了；再点同一红外加热器开始加热。'
      :q.step==='heat'&&q.recording?'同一红外加热器同时加热两支试管，计算机每秒同步采集；有效吸热功率 '+M.effectivePower+' W 仅为课堂模型。'
      :'等 60 s 课堂演示结束，比较两条已经采集的温度—时间曲线，结论由自己写。';
  }
  R.statusText=R.status+' '+F127_DEMO;
  return R;
}
function f127JetState(t){
  /* Torricelli v=sqrt(2gh)，落点 x=v*sqrt(2H/g)。液面随三个孔排水下降；
   * 数值用欧拉小步积分，当前液面、孔深、流速、射程共用同一时刻。 */
  const holes=[{name:'上孔',y0:0.30,H:0.52},{name:'中孔',y0:0.20,H:0.42},{name:'下孔',y0:0.10,H:0.32}],
    surface0=0.42,A=0.012,a=0.000012,dt=Math.max(0,t)/60;let surface=surface0;
  for(let i=0;i<60;i++){
    const speeds=holes.map(h=>Math.sqrt(Math.max(0,2*10*(surface-h.y0))));
    const areaFlow=a*speeds.reduce((s,v)=>s+v,0);surface=Math.max(0.10,surface-areaFlow/A*dt);
  }
  const jets=holes.map(h=>{const depth=Math.max(0,surface-h.y0),v=Math.sqrt(2*10*depth),
    range=v*Math.sqrt(2*h.H/10);return Object.assign({},h,{depth:f127f(depth),v:f127f(v),range:f127f(range)})});
  return {t:f127f(t,2),surface:f127f(surface),jets};
}
function f127SensorHistory(t){
  const out=[],steps=Math.max(1,Math.ceil(t)),M=F127_SENSOR_MODEL;
  for(let i=0;i<=steps;i++){const sec=t*i/steps,Q=M.effectivePower*sec;
    out.push({t:f127f(sec,1),water:f127f(M.initial+Q/(M.mass*M.cWater),2),oil:f127f(M.initial+Q/(M.mass*M.cOil),2)});}
  return out;
}
function f127BoatState(initial,t){
  const M=F127_FLOW_MODEL,min=M.boatMinGap,T=Math.max(0,Number(t)||0),dt=1/120;
  let gap=f127cl(Number(initial)||260,140,360),v=0,collided=gap<=min,time=0,stage=collided?'相碰':'静止',
    accelerated=false,decelerated=false;
  const steps=Math.ceil(T/dt);
  for(let i=0;i<steps&&!collided;i++){
    const h=Math.min(dt,T-time);if(h<=0)break;
    const spraying=time<M.boatSprayTime;
    const a=(spraying?M.boatAccel:0)-(v>0?M.boatDrag:0);
    v=Math.max(0,v+a*h);
    const next=gap-2*v*h;
    if(next<=min){gap=min;v=0;collided=true;stage='相碰';break}
    gap=next;time+=h;stage=spraying?'加速靠近':v>0?'减速靠近':'停止';
    if(stage==='加速靠近')accelerated=true;
    if(stage==='减速靠近')decelerated=true;
  }
  if(T>=M.boatSprayTime&&!collided)stage=v>0?'减速靠近':'停止';
  if(collided){v=0;stage='相碰'}
  return {t:f127f(T,3),gap:f127f(gap,2),clearGap:f127f(Math.max(0,gap-min),2),speed:f127f(v,2),
    collided,stage,accelerated,decelerated,spraying:!collided&&T<M.boatSprayTime&&T>0};
}
function f127Frame(k,p,u){
  const q=f127Params(k,p),R=f127Physics(k,q),T=f127Duration(k,q),
    ph=(u==null||u<0)?1:f127cl(u/T,0,1),F={kind:k,rig:R,params:q,u:f127f(u==null?T:u),phase:f127f(ph,4),
    duration:T,statusText:R.statusText,motion:ph<1?{phase:ph,rig:R}:null,geom:{W:960,H:600,panelX:690}};
  F.anim={progress:R.canRun?ph:0};
  if(k==='plasticBagWater')F.anim.melt=R.melt*ph;
  if(k==='sideHoleJets'){
    const sec=R.canRun?ph*8:0;Object.assign(F,f127JetState(sec));F.anim.flow=ph;
    F.readout={'当前液面 / m':F.surface,'下孔流速 / (m/s)':F.jets[2].v,'下孔落点 / m':F.jets[2].range};
  }else if(k==='inkDiffusion'){
    const drop=R.canRun?f127cl(ph/0.18,0,1):0,spread=R.canRun?f127cl((ph-0.18)/0.82,0,1):0,
      sec=spread*30,kC=0.75,kH=1.65;
    F.time=f127f(sec,2);F.coldRadius=f127f(kC*Math.sqrt(sec),2);F.hotRadius=f127f(kH*Math.sqrt(sec),2);
    F.anim.drop=drop;F.anim.hot=F.hotRadius;F.anim.cold=F.coldRadius;
    F.readout={'扩散时间 / s':F.time,'冷水扩散半径 / mm':F.coldRadius,'热水扩散半径 / mm':F.hotRadius};
  }else if(k==='sensorSpecificHeat'){
    const sec=R.canRun?ph*F127_SENSOR_MODEL.duration:0;F.time=f127f(sec,2);F.history=f127SensorHistory(sec);
    const last=F.history[F.history.length-1];F.waterT=last.water;F.oilT=last.oil;
    F.anim.heater=q.step==='heat'&&q.recording?1:0;F.anim.scan=R.canRun&&ph<1?ph:0;
    F.readout={'采集时间 / s':F.time,'水温 / ℃':F.waterT,'油温 / ℃':F.oilT,'计算机记录':q.recording?'已开始':'未开始'};
  }else{
    F.anim.action=R.canRun?ph:(q.step==='judge'?1:0);
    F.readout={'自变量 / 示意':R.num,'观察量 / 示意':R.value,'过程进度 / %':f127f(F.anim.action*100,1)};
  }
  if(k==='paperBlow'){
    F.anim.action=R.on?ph:R.restore?1-ph:0;
    F.readout={'吹气口':R.on?'开启':'关闭','中间风速 / (m/s)':R.speed,'两纸间距 / mm':f127f(86+(R.gap-86)*F.anim.action,1)};
    F.statusText=(R.on?(ph<1?'气流进入两纸中间，纸的下端正向中间摆动。':'两纸已靠拢；再点吹气口停止，观察恢复。')
      :R.restore&&ph<1?'吹气口已关闭，两纸正在恢复自然下垂。'
      :R.restore?'停吹恢复过程已看完，两纸自然下垂。':'两纸自然下垂；点吹气口开始。')+' '+F127_DEMO;
  }
  if(k==='funnelPingpong'){
    F.anim.action=R.canRun?ph:(R.supported?1:0);
    F.readout={'托球的手':q.hand?'托住':'已松开','气流速度 / (m/s)':R.speed,'球的状态':R.supported?'仍在漏斗口':'下落'};
    F.statusText=(q.hand?'手托着球，先比较气流档位，再点手松开。':R.airSupported?'强气流足够时，松手后球仍被托在漏斗口。':R.speed?'弱风不足以托球，松手后球下落。':'无风且已松手，球在重力作用下下落。')+' '+F127_DEMO;
  }
  if(k==='wingLift'){
    F.anim.stream=R.on?ph:0;
    F.readout={'迎角 / °':q.angle,'来流速度 / (m/s)':R.speed,'上下压强差 / Pa':f127f(R.dp*F.anim.action,1),'升力 / N':f127f(R.lift*F.anim.action,2)};
    F.statusText=(R.on?(R.lift?'迎角 '+q.angle+'°：流线、压强差和升力同帧变化；继续拖黄色手柄做对照。':'迎角为 0°，本课堂模型的升力为 0；拖黄色手柄增大迎角。'):'风机已关闭，流线与升力都归零；黄色手柄仍可调整下一次观察的迎角。')+' '+F127_DEMO;
  }
  if(k==='boatsSpray'){
    const B=f127BoatState(q.gap,R.canRun?ph*T:0);F.boats=B;
    R.gap=B.gap;R.clearGap=B.clearGap;R.boatSpeed=B.speed;R.stage=B.stage;R.collided=B.collided;
    R.accelerated=B.accelerated;R.decelerated=B.decelerated;R.value=B.gap;
    F.anim.action=R.canRun?ph:0;
    F.readout={'初始中心距 / mm':q.gap,'当前中心距 / mm':B.gap,'船速 / (mm/s)':B.speed,'过程':B.stage};
    F.statusText=(q.step==='still'?'两船静止，中心距 '+q.gap+' mm；拖动船体调距，再点喷水器。'
      :B.stage==='加速靠近'?'正在向中间喷水：两船受指向中间的力，加速靠近。'
      :B.stage==='减速靠近'?'喷水器已停：两船因阻力减速，但仍有向前的速度。'
      :B.stage==='相碰'?(B.decelerated?'两船已经相碰，速度归零；加速、停喷减速与相碰都已呈现。':'两船在停喷前已经相碰；回第一步调大初始间距，才能观察停喷后的减速。')
      :'喷水与运动都已停止，两船尚未相碰。')+' '+F127_DEMO;
  }
  if(k==='leadBond'){
    F.anim.press=q.step==='scrape'?0:1;
    F.anim.drop=q.step==='load'&&R.dropped?ph:0;
  }
  if(k==='compressionIgnition'){
    const active=q.step==='compress',fast=q.pace==='fast',
      press=active?(fast?(ph<0.58?Math.pow(ph/0.58,2):1):ph*ph*(3-2*ph)):0,
      heat=active?(fast?f127cl((press-0.18)/0.82,0,1):press):0,
      finalT=fast?f127f(293*Math.pow(R.ratio,0.4)-273,1):24;
    R.currentRatio=f127f(1+(R.ratio-1)*press,2);R.temperature=f127f(20+(finalT-20)*heat,1);
    R.ignited=active&&fast&&ph>=0.58;R.burned=active&&fast&&ph>=0.82;
    R.num=R.currentRatio;R.value=R.temperature;
    F.anim.press=press;F.anim.gasHeat=heat;F.anim.burn=R.burned?1:0;
    F.anim.flash=active&&fast?(ph<0.48?0:ph<0.62?(ph-0.48)/0.14:ph<0.88?1-(ph-0.62)/0.26:0):0;
    F.statusText=(!active?'脱脂棉已放好，先选压缩方式，再点活塞。':fast?(R.burned?'快压结束：脱脂棉已经燃烧，活塞压到低位。':R.ignited?'筒内出现瞬时火光，脱脂棉开始燃烧。':'活塞快速下移，气体空间缩小、温度上升。'):'活塞缓慢下移，压缩的同时向外界散热。')+' '+F127_DEMO;
    F.readout={'当前体积比 V0/V':R.currentRatio,'当前估算温度 / ℃':R.temperature,'瞬时火光':F.anim.flash>0?'有':'无'};
  }
  if(k==='airExpansionWork'){
    F.anim.pump=0;F.anim.fog=0;F.anim.plugX=0;F.anim.plugY=0;F.anim.plugAngle=0;
    if(q.step==='pump'){
      R.gauge=f127f(Math.max(0,q.gauge-20)+20*ph,1);R.num=R.gauge;F.anim.pump=ph;
      F.readout={'本次打气后增加气压 / kPa':R.gauge,'瓶塞':'仍塞紧','瓶内少量水':'可见'};
    }else if(q.step==='release'){
      const fog=f127cl((ph-0.35)/0.65,0,1);F.anim.plugX=150*ph;F.anim.plugY=-120*ph+180*ph*ph;
      F.anim.plugAngle=460*ph;F.anim.fog=fog;R.temperature=f127f(20+(12-20)*fog,1);R.fog=fog>0?1:0;
      F.statusText=(ph<0.35?'瓶内气体推动瓶塞斜向上飞出，气体对外做功。':fog<1?'瓶口出现白雾，温度正在下降；白雾是液态小水滴。':'瓶塞已飞出，瓶口白雾清楚可见；温度降到约 12 ℃（示意）。')+' '+F127_DEMO;
      F.readout={'打气增加气压 / kPa':q.gauge,'气体温度 / ℃':R.temperature,'瓶口白雾':fog>0?'已出现':'尚未出现'};
    }
  }
  if(k==='magdeburg'){
    if(q.step==='vacuum'&&R.canRun){
      const from=Math.max(F127_PUMP_MIN,101*Math.pow(F127_PUMP_RATIO,Math.max(0,q.pumpStrokes-1))),
        to=Math.max(F127_PUMP_MIN,101*Math.pow(F127_PUMP_RATIO,q.pumpStrokes));
      R.pInside=f127f(from+(to-from)*ph,1);
    }else if(q.step==='vent'&&q.valve)R.pInside=f127f(q.ventFrom+(101-q.ventFrom)*ph,1);
    R.dp=f127f(101-R.pInside,1);R.force=R.dp*1000*R.area;
    R.separated=!!q.opened||(R.pull>=40&&R.pull>=R.force);R.num=R.pInside;R.value=R.force;
    F.anim.pump=q.step==='vacuum'?ph:1;F.anim.vent=q.step==='vent'?ph:0;
    F.statusText=(q.step==='vacuum'?'第 '+q.pumpStrokes+' 次抽气：内部压强 '+R.pInside.toFixed(1)+' kPa，继续点泵可再降。'
      :q.step==='vent'?(ph>=1?'进气完成：内部压强 '+R.pInside.toFixed(1)+' kPa，内外压强差已降为 0；可拖右拉环做对照。':'正在进气：内部压强 '+R.pInside.toFixed(1)+' kPa，内外压强差正在缩小。')
      :'右拉环拉力 '+R.pull.toFixed(0)+' N，大气压力估算 '+R.force.toFixed(0)+' N；'+(R.separated?'半球已分开。':'半球尚未分开。'))+' '+F127_DEMO;
    F.readout={'抽气次数 / 次':q.pumpStrokes,'内部压强 / kPa':R.pInside,'大气压力估算 / N':f127f(R.force,1),'右拉环拉力 / N':R.pull};
  }else if(k==='suctionCup'){
    if(q.step==='pierced'){
      R.pInside=f127f(35+(101-35)*ph,1);R.dp=f127f(101-R.pInside,1);
      R.holdForce=R.dp*1000*R.area;R.detached=R.holdForce<R.weight;R.num=R.pInside;R.value=R.detached?0:1;
      F.statusText=(ph>=1?'针孔进气完成：内外压强相等，'+(R.detached?'吸盘与钩码已脱落。':'吸盘仍压附。'):'针孔进气中：内部 '+R.pInside.toFixed(1)+' kPa，压紧力 '+R.holdForce.toFixed(1)+' N，总重 '+R.weight.toFixed(1)+' N（示意）。')+' '+F127_DEMO;
    }
    const dpAtDrop=R.weight/(R.area*1000),pAtDrop=101-dpAtDrop,
      dropStart=f127cl((pAtDrop-35)/66,0,1);
    F.anim.drop=R.detached?f127cl((ph-dropStart)/Math.max(.001,1-dropStart),0,1):0;
    F.readout={'内部压强 / kPa':R.pInside,'压紧力 / N':f127f(R.holdForce,1),'钩码质量 / g':q.mass,'总重 / N':f127f(R.weight,2)};
  }else if(k==='testTubeRise'){
    F.anim.invert=q.step==='inverted'?ph:(R.inverted?1:0);
    F.anim.rise=q.step==='release'?ph:0;F.anim.flow=q.step==='release'?ph:0;
    F.readout={'插入深度 / mm':q.depth,'位置变化 / mm':f127f(R.rise*F.anim.rise,1),'水向下流 / %':f127f(F.anim.flow*100,1)};
  }else if(k==='bottleCollapse'){
    if(q.step==='cool'&&q.capped&&!q.open){
      R.temperature=f127f(80+(25-80)*ph,1);R.pInside=f127f(101+(72-101)*ph,1);R.dent=f127f(42*ph,1);
    }else if(q.step==='vent'&&q.open){
      R.temperature=25;R.pInside=f127f(72+(101-72)*ph,1);R.dent=f127f(42*(1-ph),1);
    }
    R.num=R.temperature;R.value=R.dent;F.anim.dent=R.dent;
    F.readout={'瓶内温度 / ℃':R.temperature,'瓶内压强 / kPa':R.pInside,'瓶壁凹陷 / %':R.dent,'瓶盖':q.open?'已开盖通气':'旋紧或未封盖'};
  }
  return F;
}
function f127Record(k,F){
  const R=F.rig,q=F.params,base={kind:k,'教材步骤':R.stepName,step:q.step,num:R.num,value:R.value};
  if(k==='plasticBagWater')return Object.assign(base,{'袋中物质':F.anim.melt>0.5?'水':'方形冰块','侧面外鼓 / %':f127f(F.anim.melt*38,1),melt:F.anim.melt});
  if(k==='sideHoleJets'){
    const J=F.jets,o={'时间 / s':F.t,'液面 / m':F.surface};
    J.forEach(j=>{o[j.name+'水深 / m']=j.depth;o[j.name+'流速 / (m/s)']=j.v;o[j.name+'落点 / m']=j.range;o[j.name+'落水高度 / m']=j.H});
    return Object.assign(base,o,{'孔位':'上 / 中 / 下同帧比较',t:F.t,depth:J[2].depth,range:J[2].range,
      topDepth:J[0].depth,bottomDepth:J[2].depth,topV:J[0].v,bottomV:J[2].v,
      topRange:J[0].range,bottomRange:J[2].range});
  }
  if(k==='magdeburg')return Object.assign(base,{'抽气次数 / 次':q.pumpStrokes,'内部压强 / kPa':R.pInside,'压强差 / kPa':R.dp,'大气压力估算 / N':f127f(R.force,0),'右拉环拉力 / N':f127f(R.pull,0),'是否拉开':R.separated?'是':'否',pInside:R.pInside,separated:R.separated,valve:q.valve});
  if(k==='suctionCup')return Object.assign(base,{'钩码质量 / g':q.mass,'内部压强 / kPa':R.pInside,'内外压强差 / kPa':R.dp,'压紧力 / N':f127f(R.holdForce,1),'总重 / N':f127f(R.weight,2),'吸盘状态':R.detached?'脱落':'压附',detached:R.detached,holdForce:R.holdForce,weight:R.weight});
  if(k==='testTubeRise')return Object.assign(base,{'插入深度 / mm':q.depth,'小试管位置变化 / mm':f127f(F.anim.rise*R.rise,1),'管口滑出 / mm':f127f(F.anim.rise*R.slip,1),'运动方向':R.rise>0&&F.anim.rise>0?'向上':R.slip>0?'向管口滑出':'尚未放手','水下流 / %':f127f(F.anim.flow*100,1),rise:F.anim.rise*R.rise,slip:F.anim.rise*R.slip,depth:q.depth});
  if(k==='bottleCollapse')return Object.assign(base,{'瓶内温度 / ℃':R.temperature,'瓶内压强 / kPa':R.pInside,'瓶壁凹陷 / %':R.dent,'瓶盖状态':R.open?'开盖通气':R.capped?'旋紧':'未旋紧','操作阶段':R.operation,dent:R.dent,open:R.open,capped:R.capped});
  if(k==='paperBlow')return Object.assign(base,{'吹气口':R.on?'开启':'关闭','中间风速 / (m/s)':R.speed,'两纸间距 / mm':f127f(86+(R.gap-86)*F.anim.action,1),'纸的运动':R.on?'靠拢':R.restore?'停吹后恢复':'自然下垂',speed:R.speed,gap:86+(R.gap-86)*F.anim.action,on:R.on,restored:R.restore});
  if(k==='funnelPingpong')return Object.assign(base,{'托球的手':q.hand?'托住':'已松开','气流速度 / (m/s)':R.speed,'球的高度变化 / mm':f127f(F.anim.action*R.height,1),'球是否被托住':R.supported&&F.anim.action>0.8?'是':'否',speed:R.speed,supported:R.supported,hand:q.hand,airSupported:R.airSupported});
  if(k==='wingLift')return Object.assign(base,{'迎角 / °':q.angle,'来流速度 / (m/s)':R.speed,'上方流速 / (m/s)':f127f(R.upper,2),'下方流速 / (m/s)':f127f(R.lower,2),'上下压强差 / Pa':f127f(F.anim.action*R.dp,1),'升力 / N':f127f(F.anim.action*R.lift,2),'机翼升高 / mm':f127f(F.anim.action*R.rise,1),speed:R.speed,lift:F.anim.action*R.lift,angle:q.angle,dp:F.anim.action*R.dp});
  if(k==='boatsSpray')return Object.assign(base,{'中间喷水速度 / (m/s)':R.speed,'初始中心距 / mm':q.gap,'当前中心距 / mm':R.gap,'船速 / (mm/s)':R.boatSpeed,'过程':R.stage,'船的运动':R.collided?'相碰':R.stage,speed:R.speed,gap:R.gap,initialGap:q.gap,boatSpeed:R.boatSpeed,collided:R.collided,stage:R.stage,accelerated:R.accelerated,decelerated:R.decelerated});
  if(k==='inkDiffusion')return Object.assign(base,{'扩散时间 / s':F.time,'冷水温 / ℃':10,'热水温 / ℃':60,'冷水扩散半径 / mm':F.coldRadius,'热水扩散半径 / mm':F.hotRadius,'是否搅拌':'否',t:F.time,cold:F.coldRadius,hot:F.hotRadius});
  if(k==='leadBond')return Object.assign(base,{'接触面处理':q.prepared?'刮平清洁':'未处理（对照）','钩码质量 / g':R.load,'是否保持结合':R.held?'是':R.dropped?'否（钩码下落）':'尚未检验',prepared:q.prepared,held:R.held,dropped:R.dropped});
  if(k==='compressionIgnition')return Object.assign(base,{'压缩方式':q.pace==='fast'?'迅速压下':'缓慢压下','体积比 V0/V':R.ratio,'估算末温 / ℃':R.temperature,'脱脂棉':R.ignited?'燃烧':'不燃烧',pace:q.pace,ignited:R.ignited,burn:R.ignited?1:0});
  if(k==='airExpansionWork')return Object.assign(base,{'打气增加气压 / kPa':R.gauge,'瓶塞是否跳起':R.released?'是':'否','气体温度 / ℃':R.temperature,'瓶口现象':R.fog?'有白雾':'无白雾',gauge:R.gauge,released:R.released,fog:R.fog});
  if(k==='sensorSpecificHeat')return Object.assign(base,{'采集时间 / s':F.time,'装置':'双试管＋同一红外加热器','计算机记录':q.recording?'已开始':'未开始','质量 / kg':F127_SENSOR_MODEL.mass,'初温 / ℃':F127_SENSOR_MODEL.initial,'水温 / ℃':F.waterT,'油温 / ℃':F.oilT,'水升温 / ℃':f127f(F.waterT-F127_SENSOR_MODEL.initial,2),'油升温 / ℃':f127f(F.oilT-F127_SENSOR_MODEL.initial,2),'同步采样点 / 个':F.history.length,t:F.time,waterT:F.waterT,oilT:F.oilT,historyN:F.history.length});
  return base;
}
function f127ConclusionReady(k,rows){
  const rs=(rows||[]).filter(r=>r&&r.kind===k),has=f=>rs.some(f);
  if(k==='plasticBagWater')return has(r=>r.melt<0.5)&&has(r=>r.melt>=0.5);
  if(k==='sideHoleJets')return new Set(rs.map(r=>f127f(r.t,1))).size>=2
    &&has(r=>r.t>0&&r.bottomDepth>r.topDepth&&r.bottomV>r.topV)
    &&new Set(rs.map(r=>r.depth)).size>=2&&new Set(rs.map(r=>r.range)).size>=2;
  if(k==='magdeburg')return has(r=>r.pInside<30&&!r.separated)&&has(r=>r.pInside>=100&&r.separated&&r.valve);
  if(k==='suctionCup')return has(r=>!r.detached&&r['钩码质量 / g']>0&&r.holdForce>r.weight)&&has(r=>r.detached);
  if(k==='testTubeRise')return has(r=>r.rise>20&&r.depth>=30)&&has(r=>r.rise===0&&r.slip>0&&r.depth<30);
  if(k==='bottleCollapse')return has(r=>r.capped&&!r.open&&r.dent===0)&&has(r=>r.dent>20&&r['瓶内压强 / kPa']<80)
    &&has(r=>r.open&&r.dent===0&&r['瓶内压强 / kPa']>=100);
  if(k==='paperBlow')return has(r=>r.on&&r.speed>0&&r.gap<40)&&has(r=>!r.on&&r.restored&&r.speed===0&&r.gap>=80);
  if(k==='funnelPingpong')return has(r=>!r.hand&&r.speed===0&&!r.supported)
    &&has(r=>!r.hand&&r.speed>0&&!r.airSupported&&!r.supported)
    &&has(r=>!r.hand&&r.airSupported&&r.supported);
  if(k==='wingLift'){
    const windy=rs.filter(r=>r.speed>0&&r.lift>0&&r.dp>0);
    return has(r=>r.speed===0&&r.lift===0)&&new Set(windy.map(r=>r.angle)).size>=2;
  }
  if(k==='boatsSpray')return has(r=>r.speed===0&&r.gap===r.initialGap)
    &&has(r=>r.collided&&r.decelerated&&r.gap===F127_FLOW_MODEL.boatMinGap);
  if(k==='inkDiffusion')return has(r=>r.t>=30&&r.hot>r.cold);
  if(k==='leadBond')return has(r=>r.held)&&has(r=>r.dropped);
  if(k==='compressionIgnition')return has(r=>r.ignited)&&has(r=>!r.ignited&&r.pace==='slow');
  if(k==='airExpansionWork')return has(r=>!r.released&&r.gauge>0)&&has(r=>r.released&&r.fog);
  if(k==='sensorSpecificHeat')return has(r=>r.t>=60&&r.historyN>=4&&r.oilT>r.waterT);
  return rs.length>=2;
}
function f127Solve(k,p){const F=f127Frame(k,p,null);return {values:f127Record(k,F),text:F.statusText,verdict:'',ok:true,frame:F}}

Object.assign(MechanicsEngine,{F127_KINDS,F127_PRESSURE,F127_THERMAL,F127_PUMP_MAX,F127_PUMP_MIN,F127_PUMP_RATIO,F127_STEPS,F127_DURATION,F127_SENSOR_MODEL,F127_FLOW_MODEL,F127_TEXTBOOK,F127_DEMO,f127Duration,f127Params,f127Physics,f127JetState,f127SensorHistory,f127BoatState,f127Frame,f127Record,f127ConclusionReady,f127Solve});
/* F127_ENGINE_END */
global.MechanicsEngine=MechanicsEngine;
if(typeof module!=='undefined'&&module.exports)module.exports=MechanicsEngine;
})(typeof window!=='undefined'?window:globalThis);
