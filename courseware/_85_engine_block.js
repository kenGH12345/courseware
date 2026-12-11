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
  const curve=f85curve(w=>w,0,V.capacity);
  return Object.assign({},q,{trueM,measured,diff,balanced,canRead,overRange,badOp,errorKind,
    recordOk:!badOp&&balanced&&canRead,
    cupM,cupWaterM,liquidMass,capacity:V.capacity,division:V.division,riderMax:V.riderMax,
    geom:Object.assign({},V.geom,{object:q.object,step:q.step,weights:q.weights,rider:q.rider,
      diff,balanced,error:q.error}),
    curve,statusText,rule:F85_RULE.balance,textbook:F85_TEXTBOOK.balance,demo:V.demo});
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
  geom:{cupX:180,cupY:180,cupW:220,cupH:210,balanceX:520,balanceY:300,
    cylinderX:760,cylinderY:120,cylinderH:300,eyeX:930,eyeY:260},
  demo:F85_DEMO
});
function densityMeasureParams(p){
  p=p||{};const V=DENSITY_MEASURE_VIEW;
  const sample=V.samples[p.sample]?p.sample:'brine';
  const step=V.steps[sample][p.step]?p.step:'m1';
  const eye=V.eyes[p.eye]?p.eye:'level';
  const order=V.orders[p.order]?p.order:'correct';
  return {kind:'densityMeasure',sample,sampleName:V.samples[sample].name,
    step,stepName:V.steps[sample][step],eye,eyeName:V.eyes[eye].name,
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
  const curve=f85curve(vv=>base*vv,0,100);
  return Object.assign(Object.assign({},q),parts,{base,bias,bad,errorKind,
    recordOk:!bad,range:V.range,division:V.division,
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
