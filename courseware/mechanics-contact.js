/* =========================================================
 * MechanicsContact — 真实接触层（纯函数，不碰 DOM、不读宿主状态）
 * ---------------------------------------------------------
 * 分工（分层方案）：
 *   这一层只回答「谁真的碰上了谁、接触力多大、物体会不会动、落到哪」，
 *   由 Matter.js 的刚体碰撞算，不再用坐标距离猜。
 *   课本读数（f=μN 等于多少牛顿）仍由 mechanics-engine.js 的公式层给，
 *   两层结果在界面上并排显示，谁也不替代谁。
 *
 * 硬规矩：
 *   - 不改传入的 comps；宿主自己决定要不要把落位写回元件。
 *   - 不读 window.state / build / 选中态；只吃 create(comps) 的参数。
 *   - 时间由宿主推进，内核不设 requestAnimationFrame。
 *   - 尺寸跟 mechanics-elements.js 的画法对齐，改画法要同步改这里。
 * ========================================================= */
(function(global){
'use strict';

const M=global.Matter||(typeof require!=='undefined'?require('./_matter.min.js'):null);
if(!M)throw new Error('MechanicsContact 需要 Matter.js');

const num=(v,d)=>Number.isFinite(Number(v))?Number(v):(d||0);
const round=(v,n=3)=>Number(num(v).toFixed(n));
// 和 mechanics-engine.js 的 SURFACES 保持同一套（ice/wood/cotton/towel）
const SURFACES={ice:0.02,wood:0.30,cotton:0.45,towel:0.60};
function muOf(s){return SURFACES[s]!=null?SURFACES[s]:SURFACES.wood}

/* 元件 → 刚体的尺寸。跟画法一致：
 * board 画的是顶面过 (x,y)、厚 16 的平行四边形；
 * block 72×48 以 (x,y) 为中心；cart 60×20；weight 尺寸随质量变。 */
const BOARD={w:180,h:16};
function sizeOf(c){
  switch(c&&c.type){
    case 'board':return {w:BOARD.w,h:BOARD.h};
    case 'block':return {w:72,h:48};
    case 'cart':return {w:60,h:20};
    case 'weight':{
      const wdt=Math.max(22,Math.min(40,26+num(c.mass,0.2)*12));
      return {w:wdt,h:wdt*0.9};
    }
    default:return null;
  }
}
// 哪些元件参与刚体世界：能落、能压、能堆的；测力计/天平等是测量器材，保持静态
const DYNAMIC={block:1,cart:1,weight:1};
const SOLID={board:1,block:1,cart:1,weight:1,pressureTable:1};

/** 建一个世界。返回句柄，宿主持有；comps 只读，不修改。 */
function create(comps,opts){
  const o=opts||{},engine=M.Engine.create();
  engine.gravity.y=num(o.gravity,1);
  const bodies={},byBody={},list=Array.isArray(comps)?comps:[];
  // 斜板清单：斜板上的器材要先摆成跟板一样的角度，
  // 否则水平矩形只用一个角点顶着斜面，引擎把它卡住，倾角再大也滑不动。
  const slopes=list.filter(c=>c&&c.type==='board'&&num(c.angle)>0);
  const W=num(o.width,960),H=num(o.height,600);
  list.forEach(c=>{
    if(!c||!SOLID[c.type])return;
    const sz=sizeOf(c);if(!sz)return;
    const isBoard=c.type==='board';
    const rad=num(c.angle)*Math.PI/180;
    // 木板画法顶面过中心点，刚体中心要往下偏半个厚度（再按倾角旋转）
    const cx=num(c.x)+(isBoard?Math.sin(rad)*sz.h/2:0);
    const cy=num(c.y)+(isBoard?Math.cos(rad)*sz.h/2:0);
    const cfg={
      label:c.id,isStatic:isBoard||c.type==='pressureTable',
      friction:muOf(c.surface),frictionStatic:muOf(c.surface)*1.8,
      restitution:0,frictionAir:0.02
    };
    const b=M.Bodies.rectangle(cx,cy,sz.w,sz.h,cfg);
    if(isBoard)M.Body.setAngle(b,rad);
    if(DYNAMIC[c.type]){
      M.Body.setMass(b,Math.max(0.05,num(c.mass,0.5)));
      M.Body.setInertia(b,Infinity);   // 课本里平拉/平放不翻倒
      // 阈值跟公式层 inclineOf 的 90/70 对齐：靠近斜板就贴着板面躺好。
      const sb=slopes.find(bd=>Math.abs(num(bd.x)-num(c.x))<=90&&Math.abs(num(bd.y)-num(c.y))<=70);
      if(sb)M.Body.setAngle(b,num(sb.angle)*Math.PI/180);
    }
    bodies[c.id]=b;byBody[b.id]=c.id;
  });
  // 画布底边当地面，防止器材掉出视野
  const ground=M.Bodies.rectangle(W/2,H+20,W+400,40,{isStatic:true,label:'__ground',friction:0.6});
  M.Composite.add(engine.world,Object.values(bodies).concat([ground]));

  const world={engine,bodies,byBody,ground,W,H,tan:{},nrm:{},pairs:[]};
  M.Events.on(engine,'collisionActive',ev=>{
    for(const p of ev.pairs){
      const a=byBody[p.bodyA.id],b=byBody[p.bodyB.id];
      if(!a||!b)continue;
      const cs=p.activeContacts||p.contacts||{};
      let t=0,n=0;
      for(const c of Object.values(cs)){t+=Math.abs(c.tangentImpulse||0);n+=Math.abs(c.normalImpulse||0)}
      const key=a<b?a+'|'+b:b+'|'+a;
      world.tan[key]=round(t,4);world.nrm[key]=round(n,4);
    }
  });
  return world;
}

/** 推进一帧。dt 秒；拉力表 pulls={元件id:{x,y}}（引擎内部单位）。 */
function step(world,dt,pulls){
  if(!world)return read(world);
  world.tan={};world.nrm={};world.pairs=[];
  if(pulls){
    Object.keys(pulls).forEach(id=>{
      const b=world.bodies[id];if(!b)return;
      M.Body.applyForce(b,b.position,{x:num(pulls[id].x),y:num(pulls[id].y)});
    });
  }
  M.Engine.update(world.engine,Math.max(1,Math.min(50,num(dt,1/60)*1000)));
  const list=world.engine.pairs.list||[];
  for(const p of list){
    if(!p.isActive)continue;
    const a=world.byBody[p.bodyA.id],b=world.byBody[p.bodyB.id];
    if(!a||!b)continue;
    const key=a<b?a+'|'+b:b+'|'+a;
    world.pairs.push({a,b,tangent:num(world.tan[key]),normal:num(world.nrm[key])});
  }
  return read(world);
}

/** 只读快照：位置、接触对、是否静止。不改 world 之外的任何东西。 */
function read(world){
  if(!world)return {positions:{},pairs:[],contacts:{}};
  const positions={};
  Object.keys(world.bodies).forEach(id=>{
    const b=world.bodies[id];
    positions[id]={x:round(b.position.x,2),y:round(b.position.y,2),
      angle:round(b.angle*180/Math.PI,2),
      speed:round(Math.hypot(b.velocity.x,b.velocity.y),3)};
  });
  const pairs=world.pairs.slice();
  const contacts={};
  pairs.forEach(p=>{
    (contacts[p.a]=contacts[p.a]||[]).push({with:p.b,tangent:p.tangent,normal:p.normal});
    (contacts[p.b]=contacts[p.b]||[]).push({with:p.a,tangent:p.tangent,normal:p.normal});
  });
  return {positions,pairs,contacts};
}

/** 一次性算到静止（供判据侧和无动画场景使用）。不改 comps。 */
function settle(world,frames){
  const n=Math.max(1,num(frames,120));
  for(let i=0;i<n;i++)step(world,1/60);
  return read(world);
}

/** 把一个刚体挪到指定位置并清零速度（拖动时调用）。 */
function place(world,id,x,y){
  const b=world&&world.bodies[id];if(!b)return false;
  M.Body.setPosition(b,{x:num(x),y:num(y)});
  M.Body.setVelocity(b,{x:0,y:0});
  M.Body.setAngularVelocity(b,0);
  return true;
}

/** 真实接触判定：某元件是否压在某块板上。给 assemble() 用，替代距离阈值。 */
function onSurface(snap,compId,boardIds){
  const cs=snap&&snap.contacts[compId];
  if(!cs||!boardIds||!boardIds.length)return null;
  const hit=cs.find(c=>boardIds.indexOf(c.with)>=0);
  return hit?{board:hit.with,tangent:hit.tangent,normal:hit.normal}:null;
}

const MechanicsContact={SURFACES,muOf,sizeOf,create,step,read,settle,place,onSurface,
  BOARD,DYNAMIC,SOLID};
global.MechanicsContact=MechanicsContact;
if(typeof module!=='undefined'&&module.exports)module.exports=MechanicsContact;
})(typeof window!=='undefined'?window:globalThis);
