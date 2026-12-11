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
