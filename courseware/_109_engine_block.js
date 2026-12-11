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
  linkKeys:['step','probe','x','y','pole','show','flip','scene','device','geomag','showField','marks','current','distance','needleSide','power','direction','marks','angle','start','currentLevel','turns','core','probeKey'],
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
    layers:Object.freeze([20,40,60,80]),
    circuit:Object.freeze({left:182,right:462,topY:374,bottomY:452,
      resistorX:172,switchX:462,batteryX:322,resistorY:413}),
    card:Object.freeze({x:636,y:392,w:290,h:86}),
    end:Object.freeze({cx:556,cy:158,r:30}),
    probe:Object.freeze({x:-1.6,y:-1.5})
  }),
  ranges:Object.freeze({
    currentLevel:Object.freeze({min:0.5,max:1.5,step:0.1,def:1}),
    turns:Object.freeze({min:6,max:18,step:1,def:8})
  }),
  marks:Object.freeze(['all','field','current','none']),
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
/* 4 层上下对称闭合磁感线：每层上下各一条两段二次贝塞尔，端点都在两端极面上，
 * 与参考页 drawFieldLines 同形态；箭头方向按教材「外部 N→S、内部 S→N」。 */
function em118FieldLines(dir,level,show){
  const O=EM118_SOLENOID,G=O.layout,lines=[];
  if(!show)return lines;
  const alpha=emf(emcl(0.38+level*0.16,0.38,0.72),2);
  O.layout.layers.forEach((sp,i)=>{
    const top=G.cy-G.R-sp,bottom=G.cy+G.R+sp,
      iw=emf(1.5+level*0.5,1);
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
  const field=em118FieldLines(dir,level,showField&&closed),
    inner={x1:emf(O.layout.cx-dir*30,1),x2:emf(O.layout.cx+dir*30,1),y:O.layout.cy,
      show:showField&&closed};
  const chain=[closed,closed,closed&&level>0,closed];
  F.em118={
    closed:closed,dir:dir,power:q.power,current:q.current,currentLevel:level,currentTag:tag,
    turns:turns,core:core,marks:marks,showField:showField,
    poleR:dir>0?'N':'S',poleL:dir>0?'S':'N',
    geomag:q.geomag,step:q.step,show:q.show,probeKey:q.probeKey||'custom',
    field:field,inner:inner,coil:em118Coil(turns,dir,core),
    needles:em118Needles(q,dir,closed),circuit:em118Circuit(q,dir,closed),
    endView:em118EndView(q,dir,closed),
    rule:O.rule,chain:chain,chainOn:chain.filter(Boolean).length,
    observation:em118Observation(q,dir,closed,core,tag),
    title:!closed?'断电，没有螺线管磁场':`通电，右端为 ${dir>0?'N':'S'} 极`,
    layout:O.layout,palette:O.palette,ranges:O.ranges
  };
}
