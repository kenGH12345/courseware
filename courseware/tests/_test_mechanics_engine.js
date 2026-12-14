/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 力学物理引擎单测：纯函数，不依赖浏览器
const E=require('../mechanics-engine.js');
const El=require('../mechanics-elements.js');
let pass=0,fail=0;
function ok(name,cond,extra=''){
  if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+extra:''))}
}
const near=(a,b,tol=1e-6)=>Math.abs(a-b)<=tol;

// ---- 基础公式 ----
ok('重力 G=mg（0.2kg → 2N）',near(E.gravity(0.2),2));
ok('重力可改 g',near(E.gravity(2,9.8),19.6));
ok('密度 ρ=m/V（0.2kg/0.0001m³ → 2000）',near(E.density(0.2,0.0001),2000));
ok('密度零体积返回 0，不除零',E.density(1,0)===0);
ok('固体压强 p=F/S（4N/0.02m² → 200Pa）',near(E.pressure(4,0.02),200));
ok('液体压强 p=ρgh（水 0.2m → 2000Pa）',near(E.liquidPressure(1000,0.2),2000));
ok('浮力 F=ρgV（水 0.001m³ → 10N）',near(E.buoyancy(1000,0.001),10));
ok('摩擦因数按材质：毛巾比木板大',E.frictionCoefficient('towel')>E.frictionCoefficient('wood'));
ok('滑动摩擦 f=μN（木板 μ=.3、N=5 → 1.5N）',near(E.friction(0.3,5),1.5));
ok('摩擦与速度无关',E.frictionFactors(0.3,5,1,0.1).f===E.frictionFactors(0.3,5,9,0.4).f);
ok('摩擦与接触面积无关',E.frictionFactors(0.3,5,1,0.1).independentOf.includes('area'));
ok('浮沉判定：浮力大 → 上浮',E.floatState(12,10)==='上浮');
ok('浮沉判定：相等 → 悬浮',E.floatState(10,10)==='悬浮');
ok('浮沉判定：浮力小 → 下沉',E.floatState(8,10)==='下沉');
ok('杠杆力矩 F·l',near(E.leverTorque(2,0.4),0.8));
ok('杠杆平衡 2×0.4 = 4×0.2',E.leverBalance(0.8,0.8));
ok('杠杆不平衡判出',!E.leverBalance(0.8,0.6));
// 倾斜角跟着力矩差走，不再一律 ±6°
ok('力矩相等时杠杆水平',E.leverTilt(0.8,0.8)===0);
ok('左边力矩大 → 左端下沉（负角）',E.leverTilt(1.6,0.8)<0);
ok('右边力矩大 → 右端下沉（正角）',E.leverTilt(0.8,1.6)>0);
ok('力矩差越大倾角越大（7° → 9.33°）',
  Math.abs(E.leverTilt(2.4,0.8))>Math.abs(E.leverTilt(1.6,0.8)));
ok('只差 0.04 N·m 时只歪不到 1°',Math.abs(E.leverTilt(0.8,0.84))<1);
ok('倾角封顶 14°，不会把杆画竖',Math.abs(E.leverTilt(100,0))<=14);
ok('leverTilt 是纯函数',E.leverTilt(1.6,0.8)===E.leverTilt(1.6,0.8));
ok('滑轮组 F=(G+G动)/n（10+1 两股 → 5.5N）',near(E.pulleyForce(10,2,1),5.5));
ok('滑轮组 n 至少 1',near(E.pulleyForce(10,0,0),10));
ok('机械效率 η=G/(nF)',near(E.pulleyEfficiency(10,5.5,2),10/(5.5*2),1e-4));
ok('速度 v=s/t',near(E.speed(120,20),6));
ok('速度零时间返回 0',E.speed(10,0)===0);
ok('加速度 a=F/m',near(E.acceleration(10,2),5));
ok('动能 ½mv²（2kg,3m/s → 9J）',near(E.kineticEnergy(2,3),9));
ok('重力势能 mgh（2kg,3m → 60J）',near(E.potentialEnergy(2,3),60));
ok('功 W=Fs',near(E.work(5,4),20));
ok('功率 P=W/t',near(E.power(20,4),5));
ok('弹簧 F=kx（20N/m × 0.1m → 2N）',near(E.springForce(20,0.1),2));

// ---- 二力平衡四条件 ----
const base={body:'A',value:5,direction:0,line:10};
ok('二力平衡四条件全满足',E.twoForceBalance(base,{body:'A',value:5,direction:180,line:10}).balanced);
ok('不同体 → 不平衡',!E.twoForceBalance(base,{body:'B',value:5,direction:180,line:10}).balanced);
ok('大小不等 → 不平衡',!E.twoForceBalance(base,{body:'A',value:4,direction:180,line:10}).balanced);
ok('方向不反 → 不平衡',!E.twoForceBalance(base,{body:'A',value:5,direction:90,line:10}).balanced);
ok('不在同一直线 → 不平衡',!E.twoForceBalance(base,{body:'A',value:5,direction:180,line:20}).balanced);
ok('列出缺失条件',E.twoForceBalance(base,{body:'B',value:4,direction:90,line:20}).missing.length===4);

// ---- 统一求解入口 ----
ok('solve 重力返回数值',near(E.solve('gravity',{mass:0.2}).values.G,2));
ok('solve 摩擦给出无关因素',E.solve('friction',{mass:0.5,surface:'wood'}).values.independentOf.includes('speed'));
ok('solve 摩擦认 surface 参数（元件与实验台同名）',E.solve('friction',{mass:0.5,surface:'towel'}).values.mu>E.solve('friction',{mass:0.5,surface:'wood'}).values.mu);
ok('solve 液体压强认 depth 参数（元件与实验台同名）',near(E.solve('liquidPressure',{rho:1000,depth:0.2}).values.p,2000));
ok('solve 弹簧认 extension 而非画布 x',near(E.solve('spring',{k:20,extension:0.1,x:430}).values.F,2));
ok('solve 测力计读数场景不被坐标 x 污染',E.solve('reading',{reading:2,range:5,x:430}).text.includes('2 N')&&!E.solve('reading',{reading:2,range:5,x:430}).text.includes('430'));
ok('solve 刻度尺读量程',E.solve('length',{length:1,division:0.01}).text.includes('1 m'));
ok('solve 停表读时间',E.solve('time',{time:8}).text.includes('8 s'));
ok('solve 杠杆算出所需阻力',near(E.solve('lever',{F1:2,l1:0.4,F2:4,l2:0.2}).values.F2Needed,4));
ok('solve 浮力给浮沉结论',E.solve('buoyancy',{rho:1000,V:0.001,mass:0.8}).verdict.includes('上浮'));
ok('solve 二力平衡给判定文本',E.solve('balance2',{a:base,b:{body:'A',value:5,direction:180,line:10}}).ok);
ok('solve 未知类型不崩',E.solve('nope',{}).text.includes('未知'));

// ---- 元件注册表 ----
const ids=Object.keys(El.TYPES);
ok('元件数量 ≥12',ids.length>=12,'实际 '+ids.length);
ok('每个元件都有名称/默认参数/画法/图标',ids.every(k=>{
  const t=El.TYPES[k];return t.name&&t.def&&typeof t.paint==='function'&&t.icon;
}));
ok('钩码默认质量 0.2kg',near(El.defaultsOf('weight').mass,0.2));
ok('弹簧测力计默认量程 5N',near(El.defaultsOf('springScale').range,5));
ok('每个元件 paint 返回 SVG 且不含 undefined',ids.every(k=>{
  const c=Object.assign({id:'t',type:k,x:400,y:300},El.defaultsOf(k));
  const s=El.paint(c,{});
  return typeof s==='string'&&s.length>40&&!s.includes('undefined')&&!s.includes('NaN');
}));
ok('每个元件画法互不相同（不是都落到默认木块）',(()=>{
  const svgs=ids.map(k=>El.paint(Object.assign({id:'t',type:k,x:400,y:300},El.defaultsOf(k)),{}));
  return new Set(svgs).size===ids.length;
})());
ok('弹簧测力计指针位置随读数变化',(()=>{
  const c=Object.assign({id:'t',type:'springScale',x:400,y:300},El.defaultsOf('springScale'));
  return El.paint(Object.assign({},c,{reading:1}),{})!==El.paint(Object.assign({},c,{reading:4}),{});
})());
ok('木块画法不读全局选中态：view 变化不影响',(()=>{
  const c=Object.assign({id:'t',type:'block',x:400,y:300},El.defaultsOf('block'));
  return El.paint(c,{sel:'x'})===El.paint(c,{sel:'y'});
})());
ok('弹簧测力计有提环和底部弯钩',(()=>{
  const s=El.paint({id:'s',type:'springScale',x:430,y:210,range:5,division:0.2,reading:2},{});
  // top=135，提环 cy=top-10=125；底边=285，竖钩到 311 再弯到 416,314
  return /<circle cx="430" cy="125"/.test(s) && /<path d="M430 311/.test(s);
})());
ok('钩码有可挂圆环',(()=>{
  const s=El.paint({id:'w',type:'weight',x:420,y:337,mass:0.2},{});
  return /<circle cx="420" cy="316/.test(s);
})());
ok('钩尖落在钩码圆环内（不是悬空）',(()=>{
  const tip=E.hookTipOf({x:430,y:210});
  const ring=E.ringOf({x:420,y:337,mass:0.2});
  return Math.hypot(tip.x-ring.x,tip.y-ring.y)<6;
})());
ok('挂接判定：钩码靠近钩尖时挂上',(()=>{
  const comps=[{id:'s',type:'springScale',x:430,y:210,range:5},
    {id:'w',type:'weight',x:420,y:337,mass:0.2}];
  const a=E.attachments(comps);
  return a.s.weights.length===1&&near(a.s.force,2);
})());
ok('挂接判定：改钩码质量示数跟着变',(()=>{
  const near_=(m)=>E.attachments([{id:'s',type:'springScale',x:430,y:210},
    {id:'w',type:'weight',x:420,y:337,mass:m}]).s.force;
  return near_(0.2)===2&&near_(0.5)===5;
})());
ok('挂接判定：拖走钩码就断开',(()=>{
  const a=E.attachments([{id:'s',type:'springScale',x:430,y:210},
    {id:'w',type:'weight',x:700,y:500,mass:0.2}]);
  return a.s.weights.length===0&&a.s.force===0;
})());
ok('挂接示数交给 reading 场景',near(E.solve('reading',{range:5,attached:5}).values.reading,5));

// ---- 斜面动力学 ----
const SLP={x:480,y:300,surface:'wood',angle:20},CRT={x:430,y:285,mass:0.5};
ok('识别小车压在斜木板上',!!E.inclineOf(CRT,SLP));
ok('小车离木板很远不算在板上',E.inclineOf({x:100,y:100,mass:0.5},SLP)===null);
const sf=E.inclineForces(CRT,SLP);
ok('斜面重力分量 mg·sinθ',near(sf.gAlong,5*Math.sin(20*Math.PI/180),0.001));
ok('法向力 mg·cosθ',near(sf.normal,5*Math.cos(20*Math.PI/180),0.001));
ok('摩擦力 μ·mg·cosθ',near(sf.friction,0.3*5*Math.cos(20*Math.PI/180),0.001));
ok('木板20°会下滑',sf.slides&&sf.acceleration>0);
ok('毛巾20°摩擦太大不下滑',E.inclineForces(CRT,{...SLP,surface:'towel'}).slides===false);
ok('冰面20°加速度更大',E.inclineForces(CRT,{...SLP,surface:'ice'}).acceleration>sf.acceleration);
ok('倾角越大加速度越大',E.inclineForces(CRT,{...SLP,angle:30}).acceleration>sf.acceleration);
ok('水平板不下滑',E.inclineForces(CRT,{...SLP,angle:0}).slides===false);
const st1=E.stepIncline(sf,0,0,0.1);
ok('积分一步速度 v=at',near(st1.v,sf.acceleration*0.1,0.001));
ok('积分一步位移 s=½at²',near(st1.s,0.5*sf.acceleration*0.01,0.001));
ok('连走两步速度继续增加',E.stepIncline(sf,st1.s,st1.v,0.1).v>st1.v);
ok('静止时不产生位移',E.stepIncline(E.inclineForces(CRT,{...SLP,angle:0}),0,0,0.1).s===0);
ok('沿板位移换算画布坐标',(()=>{
  const p=E.inclinePosition(SLP,10);
  return near(p.x,480+10*Math.cos(20*Math.PI/180),0.01)&&near(p.y,300+10*Math.sin(20*Math.PI/180),0.01);
})());

// ---- 元件间关联：assemble ----
ok('nearOf 统一邻近判定',E.nearOf({x:100,y:100},{x:150,y:120},70,70)&&!E.nearOf({x:100,y:100},{x:300,y:100},70,70));
ok('天平+量筒合成密度',(()=>{
  const a=E.assemble([{id:'ba',type:'balance',x:300,y:300,mass:0.2},{id:'cy',type:'cylinder',x:640,y:300,volume:0.0001}]);
  return near(a.density.rho,2000);
})());
ok('天平+量筒：改质量密度变',(()=>{
  const mk=m=>E.assemble([{id:'ba',type:'balance',x:300,y:300,mass:m},{id:'cy',type:'cylinder',x:640,y:300,volume:0.0001}]).density.rho;
  return mk(0.2)===2000&&mk(0.4)===4000;
})());
ok('木块压木板取板面材质',(()=>{
  const a=E.assemble([{id:'b',type:'block',x:430,y:330,mass:0.5},{id:'bd',type:'board',x:480,y:350,surface:'towel'}]);
  return a.surfaces.b.surface==='towel';
})());
ok('木块远离木板就不关联',(()=>{
  const a=E.assemble([{id:'b',type:'block',x:100,y:100,mass:0.5},{id:'bd',type:'board',x:480,y:350,surface:'towel'}]);
  return !a.surfaces.b;
})());
ok('物块浸烧杯算浮力与浮沉',(()=>{
  // 体积必须显式给：以前内核用「质量÷1000」折算 V排，m 一变 V排 也跟着变，
  // F浮 和 G 永远相等、永远「悬浮」，上浮/下沉根本做不出来。这条旧断言
  // 把错误建模当成了正确行为，本轮改成显式体积并补上下面的解耦断言。
  const a=E.assemble([{id:'be',type:'beaker',x:430,y:320,rho:1000},
    {id:'ob',type:'block',x:430,y:340,mass:0.2,volume:0.0002}]);
  return a.immersion.ob.Fb===2&&a.immersion.ob.G===2&&a.immersion.ob.state==='悬浮';
})());
ok('体积与质量解耦：只改质量就能从上浮变悬浮变下沉',(()=>{
  const mk=m=>E.assemble([{id:'be',type:'beaker',x:430,y:320,rho:1000},
    {id:'ob',type:'block',x:430,y:340,mass:m,volume:0.001}]).immersion.ob;
  return mk(0.8).state==='上浮'&&mk(1.0).state==='悬浮'&&mk(1.6).state==='下沉';
})());
ok('量筒也是容器：木块浸在量筒水里同样算浮力',(()=>{
  const a=E.assemble([{id:'cy',type:'cylinder',x:430,y:320,volume:0.003,rho:1000},
    {id:'ob',type:'block',x:430,y:340,mass:0.8,volume:0.001}]);
  return !!a.immersion.ob&&a.immersion.ob.containerType==='cylinder'&&a.immersion.ob.Fb===10;
})());
ok('U形管两种密度方向相反：ρ液↑ Δh↑，ρ管↑ Δh↓',(()=>{
  const mk=(rho,tube)=>E.assemble([{id:'be',type:'beaker',x:350,y:320,rho},
    {id:'mn',type:'manometer',x:690,y:300,depth:0.2,tubeRho:tube,probeX:350}]).manometers.mn;
  const base=mk(1000,1000);
  return mk(1600,1000).delta>base.delta&&mk(1000,1600).delta<base.delta&&base.p===2000;
})());
/* 压强场景统一按内核几何落座：物块底面贴海绵顶面(360)，砝码底面贴物块顶面。
 * 以前测试自己写了一套坐标（物块陷进海绵 31px、砝码悬空 20px），
 * 换成真的接口贴合判定后那套摆位本就不该算「压着」。 */
const pressScene=(n,pl='up',area=0.02,weightY)=>{
  const g=E.pressureGeom({x:480,y:0,placement:pl,area});
  const cy=360-g.h/2;
  return [{id:'sp',type:'sponge',x:480,y:380},
    {id:'pt',type:'pressureTable',x:480,y:cy,area,selfWeight:2,placement:pl},
    {id:'wb',type:'weightBlock',x:480,y:weightY==null?cy-g.h/2-10:weightY,newton:n}];
};
ok('砝码＋物块 → 总压力 → p → 海绵凹陷：改砝码整条链一起变',(()=>{
  const a=E.assemble(pressScene(2)).sponges.sp,b=E.assemble(pressScene(8)).sponges.sp;
  return a&&b&&a.F===4&&a.p===200&&b.F===10&&b.p===500&&b.dent>a.dent;
})());
ok('摆放方式真的进公式：竖放 S、平放 4S',(()=>{
  const up=E.assemble(pressScene(2,'up')).sponges.sp;
  const side=E.assemble(pressScene(2,'side')).sponges.sp;
  const flat=E.assemble(pressScene(2,'flat')).sponges.sp;
  return up&&side&&flat&&up.S===0.02&&side.S===0.04&&flat.S===0.08&&flat.p<up.p;
})());
ok('砝码悬在物块上方就不叠加重（原来按「上方 90px 内」凑）',(()=>{
  const high=E.assemble(pressScene(8,'up',0.02,240)).sponges.sp;
  return high&&high.F===2&&high.looseN===8&&high.looseWeights.length===1;
})());
ok('接触面积变大 → 物块底边与海绵凹口一起变宽（画法与判定同一份几何）',(()=>{
  const s=E.pressureGeom({x:480,y:322,placement:'up',area:0.02});
  const l=E.pressureGeom({x:480,y:322,placement:'up',area:0.08});
  const sp=E.assemble(pressScene(2,'up',0.08)).sponges.sp;
  return l.w>s.w&&sp.contactW>l.w&&sp.blockW===l.w;
})());
ok('凹陷限幅 14px：压力再大物块也压不穿 40px 厚的海绵',(()=>{
  const a=E.assemble(pressScene(2)).sponges.sp,b=E.assemble(pressScene(20)).sponges.sp;
  return b.dent<=E.PRESSURE_GEOM.maxDent&&b.sink<=E.PRESSURE_GEOM.maxDent
    &&(360+b.sink)<=(360+E.PRESSURE_GEOM.spongeH)&&b.dent>a.dent;
})());
ok('盐水密度浮力更大',(()=>{
  const mk=rho=>E.assemble([{id:'be',type:'beaker',x:430,y:320,rho},{id:'ob',type:'block',x:430,y:340,mass:0.2}]).immersion.ob.Fb;
  return mk(1000)<mk(1500);
})());
ok('钩码牵引小车给拉力',(()=>{
  const a=E.assemble([{id:'ct',type:'cart',x:480,y:360,mass:0.5},{id:'w',type:'weight',x:680,y:360,mass:0.5}]);
  return near(a.pull.ct.force,5);
})());
ok('测力计匀速拉木块：示数=摩擦力',(()=>{
  const a=E.assemble([{id:'ss',type:'springScale',x:680,y:290},{id:'bd',type:'board',x:480,y:380,surface:'wood'},
    {id:'bk',type:'block',x:430,y:330,mass:0.5}]);
  return a.pull.ss&&a.pull.ss.block==='bk'&&near(a.pull.ss.force,1.5);
})());
ok('测力计拉木块：板面换毛巾摩擦力变',(()=>{
  const mk=s=>E.assemble([{id:'ss',type:'springScale',x:680,y:290},{id:'bd',type:'board',x:480,y:380,surface:s},
    {id:'bk',type:'block',x:430,y:330,mass:0.5}]).pull.ss.force;
  return mk('wood')===1.5&&mk('towel')===3;
})());
ok('弹簧挂钩码算伸长 x=F/k',(()=>{
  const a=E.assemble([{id:'sp',type:'spring',x:480,y:250,k:20},{id:'w',type:'weight',x:480,y:360,mass:0.2}]);
  return near(a.springs.sp.extension,0.1)&&near(a.springs.sp.force,2);
})());
ok('钩码压小桌给压力',(()=>{
  const a=E.assemble([{id:'pt',type:'pressureTable',x:480,y:320,area:0.02},{id:'w',type:'weight',x:480,y:270,mass:0.2}]);
  return near(a.pressures.pt.force,2);
})());
ok('钩码吊滑轮给物重',(()=>{
  const a=E.assemble([{id:'pu',type:'pulley',x:480,y:220,n:2},{id:'w',type:'weight',x:480,y:320,mass:0.5}]);
  return near(a.pulleys.pu.load,5);
})());
ok('solveInputFor 把关联值喂给元件（天平）',(()=>{
  const a=E.assemble([{id:'ba',type:'balance',x:300,y:300,mass:0.2},{id:'cy',type:'cylinder',x:640,y:300,volume:0.0001}]);
  const input=Object.assign({},a.density?{mass:0.2}:{},{volume:a.density.volume});
  return near(E.solve('density',input).values.rho,2000);
})());
ok('新增元件一行注册生效',(()=>{
  El.registerElement('testBlock',{name:'测试块',def:{v:1},paint(c){return '<rect x="'+c.x+'"/>'},icon:'<rect/>'});
  const c={id:'t',type:'testBlock',x:10,y:20,v:1};
  return El.TYPES.testBlock.name==='测试块'&&El.paint(c).includes('x="10"');
})());

// ---- 命中区跟画法一起登记：细长元件不许盖住放在它上面的器材 ----
ok('木板命中区只贴板面（高≤40、宽≥180）',(()=>{
  const h=El.hitOf({type:'board',x:480,y:380});
  return h.h<=40&&h.w>=180&&h.y>=370;
})(),JSON.stringify(El.hitOf({type:'board',x:480,y:380})));
ok('木板命中区不盖住放在板上的木块中心',(()=>{
  const h=El.hitOf({type:'board',x:480,y:380});
  return (380-24)<h.y;   // 落稳时木块中心比板面高 24px
})());
ok('刻度尺命中区也是细长条',(()=>{
  const h=El.hitOf({type:'ruler',x:300,y:200});
  return h.h<=50&&h.w>=200;
})());
ok('木块命中区底边不越过板面',(()=>{
  const h=El.hitOf({type:'block',x:430,y:356});
  return h.y+h.h<=380+2&&h.x===394&&h.w===72;
})(),JSON.stringify(El.hitOf({type:'block',x:430,y:356})));
ok('板面上的点不落在木块命中区内',(()=>{
  const h=El.hitOf({type:'block',x:430,y:356}),px=480,py=396;
  return !(px>=h.x&&px<=h.x+h.w&&py>=h.y&&py<=h.y+h.h);
})());
ok('测量器材仍用默认大命中区（不回归）',(()=>{
  const h=El.hitOf({type:'stopwatch',x:100,y:100});
  return h.w===El.DEFAULT_HIT.w&&h.h===El.DEFAULT_HIT.h;
})());
ok('hitOf 是纯函数，不改入参',(()=>{
  const c={type:'board',x:480,y:380},before=JSON.stringify(c);
  El.hitOf(c);return JSON.stringify(c)===before;
})());

// ---- 斜面视觉：躺在斜板上的器材必须跟着板转 ----
ok('木块画法支持斜面角度',(()=>{
  const s=El.paint({type:'block',x:100,y:100,mass:0.5},{angle:20});
  return s.includes('rotate(20')&&s.includes('0.5kg');
})());
ok('钩码画法支持斜面角度',(()=>{
  const s=El.paint({type:'weight',x:100,y:100,mass:0.2},{angle:20});
  return s.includes('rotate(20')&&s.includes('0.2kg');
})());
ok('水平摆放时不多套一层 rotate',(()=>{
  return !El.paint({type:'block',x:100,y:100,mass:0.5},{}).includes('rotate(');
})());

// ---- 斜面落座：旋转后底边真的贴板面，不是水平悬着留条缝 ----
ok('斜板落座：木块底边正好落在板面上',(()=>{
  const board={x:480,y:380,angle:8},body={type:'block',x:410,y:330};
  const p=E.slopeSeat(body,board),rad=8*Math.PI/180;
  const bx=p.x-24*Math.sin(rad),by=p.y+24*Math.cos(rad);   // 旋转后底边中点
  const boardY=380+(bx-480)*Math.tan(rad);
  return near(by,boardY,0.05)&&p.x>400&&p.x<420;
})(),JSON.stringify(E.slopeSeat({type:'block',x:410,y:330},{x:480,y:380,angle:8})));
ok('水平板落座：中心在板面上方半个器材高',(()=>{
  const p=E.slopeSeat({type:'block',x:410,y:330},{x:480,y:380,angle:0});
  return near(p.x,410)&&near(p.y,356);
})());
ok('落座不把器材拽到木板中心',(()=>{
  const p=E.slopeSeat({type:'block',x:410,y:330},{x:480,y:380,angle:8});
  return Math.abs(p.x-480)>40;
})());
ok('slopeSeat 是纯函数，不改入参',(()=>{
  const c={type:'block',x:410,y:330},b={x:480,y:380,angle:8};
  const before=JSON.stringify([c,b]);E.slopeSeat(c,b);
  return JSON.stringify([c,b])===before;
})());

// ---- 统一连接层：接口在哪、连线画到哪、拖完扣到哪 ----
// 这一层回答的是「两个器材真的挂住没有」，跟 hooks（读数用谁的量）不是一回事。
const SS={id:'ss',type:'springScale',x:430,y:210,mass:0.2};
const WT={id:'w1',type:'weight',x:420,y:337,mass:0.2};
const scene=()=>[Object.assign({},SS),Object.assign({},WT)];
ok('挂接：钩尖落在圆环附近判定为一条连接',(()=>{
  const L=E.linksOf(scene());
  return L.length===1&&L[0].kind==='hook'&&L[0].parent==='ss'&&L[0].child==='w1';
})(),JSON.stringify(E.linksOf(scene()).map(L=>L.kind)));
ok('挂接：连线端点就是内核算出的钩尖和圆环',(()=>{
  const [s,w]=scene(),L=E.linksOf([s,w])[0],tip=E.hookTipOf(s),ring=E.ringOf(w);
  return !!L&&near(L.points[0].x,tip.x)&&near(L.points[0].y,tip.y)
    &&near(L.points[1].x,ring.x)&&near(L.points[1].y,ring.y);
})());
ok('挂接：把钩码拖远就断开',(()=>{
  const [s,w]=scene();w.x=620;
  return E.linksOf([s,w]).length===0;
})());
ok('挂接落点：钩码摆过去后圆环正好落在钩尖上',(()=>{
  const [s,w]=scene(),seat=E.hookSeatOf(s,w);
  w.x=seat.x;w.y=seat.y;
  const tip=E.hookTipOf(s),ring=E.ringOf(w);
  return Math.hypot(ring.x-tip.x,ring.y-tip.y)<0.01&&E.linksOf([s,w]).length===1;
})());
ok('挂接落点是纯函数，不改入参',(()=>{
  const [s,w]=scene(),before=JSON.stringify([s,w]);
  E.hookSeatOf(s,w);
  return JSON.stringify([s,w])===before;
})());
ok('吸附：接口差 30px（超出挂接判定）时能扣住',(()=>{
  const [s,w]=scene(),seat=E.hookSeatOf(s,w);
  w.x=seat.x+30;w.y=seat.y;                 // 此时 linksOf 判不出连接
  const hit=E.snapLinkOf([s,w],w);
  return E.linksOf([s,w]).length===0&&!!hit&&hit.kind==='hook'&&near(hit.seat.x,seat.x);
})());
ok('吸附：拖到 100px 外保持断开，学生拆得开',(()=>{
  const [s,w]=scene(),seat=E.hookSeatOf(s,w);
  w.x=seat.x+100;w.y=seat.y;
  return E.snapLinkOf([s,w],w)===null;
})());
ok('吸附：只管刚拖过的那一对，不吸别处器材',(()=>{
  const [s,w]=scene(),seat=E.hookSeatOf(s,w);
  w.x=seat.x+30;w.y=seat.y;
  const other={id:'w2',type:'weight',x:800,y:500,mass:0.2};
  return E.snapLinkOf([s,w,other],other)===null;
})());
ok('滑轮端口：轴在轮下方，固定端/自由端在上方',(()=>{
  const p={id:'pu',type:'pulley',x:480,y:220,n:2},P=E.pulleyPortsOf(p);
  return near(P.axle.x,480)&&near(P.axle.y,220+E.PULLEY_R)
    &&near(P.grooveL.x,480-E.PULLEY_R)&&near(P.grooveR.x,480+E.PULLEY_R)
    &&P.anchor.y<220&&P.free.y<220&&P.free.x>P.axle.x;
})());
ok('滑轮：绳子连到钩码圆环，段数跟着元件参数走',(()=>{
  const p={id:'pu',type:'pulley',x:480,y:220,n:3};
  const w={id:'w1',type:'weight',x:480,y:360,mass:1};
  const L=E.linksOf([p,w])[0],ring=E.ringOf(w);
  return !!L&&L.kind==='pulley'&&L.n===3&&near(L.points[1].x,ring.x)&&near(L.points[1].y,ring.y);
})());
ok('滑轮：钩码拖远后绳子连接断开',(()=>{
  const p={id:'pu',type:'pulley',x:480,y:220,n:2};
  const w={id:'w1',type:'weight',x:800,y:360,mass:1};
  return E.linksOf([p,w]).length===0;
})());
ok('滑轮落点：钩码吊在轮轴正下方',(()=>{
  const p={id:'pu',type:'pulley',x:480,y:220},w={id:'w1',type:'weight',x:480,y:360,mass:1};
  const seat=E.pulleySeatOf(p,w),ring=E.ringOf(Object.assign({},w,{x:seat.x,y:seat.y}));
  return near(seat.x,480)&&ring.y>E.pulleyPortsOf(p).axle.y;
})());
ok('linkSeatOf 只认测力计/滑轮配钩码',(()=>{
  const [s,w]=scene();
  return !!E.linkSeatOf(s,w)&&!!E.linkSeatOf({type:'pulley',x:480,y:220},w)
    &&E.linkSeatOf(s,{type:'block',x:1,y:1})===null;
})());
ok('assemble 汇总里带上连接层',(()=>{
  const A=E.assemble(scene());
  return A.links.length===1&&A.links[0].kind==='hook';
})());
ok('linksOf / snapLinkOf 是纯函数，不改入参',(()=>{
  const cs=scene(),before=JSON.stringify(cs);
  E.linksOf(cs);E.snapLinkOf(cs,cs[1]);
  return JSON.stringify(cs)===before;
})());

// ---- 滑轮装置：教材三种装置 + 奇动偶定绕线 + s=nh ----
const rigComps=(over={})=>Object.assign([
  {id:'st',type:'stand',x:360,y:90},
  {id:'fp',type:'fixedPulley',x:514,y:160},
  {id:'mp',type:'movingPulley',x:470,y:360,n:2,movingWeight:1},
  {id:'w1',type:'weight',x:470,y:452,mass:1,h:0.1}
],over);
ok('滑轮组：识别为 group、2 段绳、F=(G+G动)/2',(()=>{
  const R=E.pulleyRigOf(rigComps());
  return R&&R.mode==='group'&&R.n===2&&near(R.F,5.5)&&near(R.G,10);
})());
ok('滑轮组：s=nh、η=G/(nF)',(()=>{
  const R=E.pulleyRigOf(rigComps());
  return R&&near(R.s,0.2)&&near(R.h,0.1)&&near(R.eta,10/(2*5.5),1e-3);
})());
ok('偶定：n=2 固定端在横梁上，自由端向下',(()=>{
  const R=E.pulleyRigOf(rigComps());
  return R&&near(R.anchor.x,448)&&near(R.anchor.y,90)&&R.pull==='down';
})());
ok('绳子绕过两个轮子（两段 Q 弧），绳段不打斜',(()=>{
  const R=E.pulleyRigOf(rigComps());
  const qs=R.path.filter(p=>p.op==='Q').length;
  let straight=true;
  // 比较每段 L 与「上一条指令的终点」：Q 的终点就是它自己的 (x,y)，
  // 只看 L 之间的差会把绕过轮子的那一段误判成斜线。
  for(let i=1;i<R.path.length;i++){
    const a=R.path[i-1],b=R.path[i];
    if(b.op==='L'&&Math.abs(b.x-a.x)>0.01&&Math.abs(b.y-a.y)>0.01)straight=false;
  }
  return qs===2&&straight&&R.pathD.includes('Q');
})());
ok('绳子端点精确落在接口，不悬空',(()=>{
  const R=E.pulleyRigOf(rigComps()),last=R.path[R.path.length-1];
  return near(last.x,R.free.x)&&near(last.y,R.free.y)&&near(R.hangTo.x,470);
})());
ok('奇动：n=3 固定端移到动滑轮框，自由端向上',(()=>{
  const cs=rigComps();cs[2].n=3;
  const R=E.pulleyRigOf(cs);
  return R&&R.n===3&&near(R.anchor.x,492)&&R.anchor.y>300&&R.pull==='up'&&near(R.F,(10+1)/3,1e-3);
})());
ok('奇动：固定端先用横线连到动滑轮框，不飘在空中',(()=>{
  const cs=rigComps();cs[2].n=3;
  const R=E.pulleyRigOf(cs);
  return R.path[0].x===R.anchor.x&&R.path[0].y===R.anchor.y&&R.path[1].y===R.anchor.y;
})());
ok('n=3 时 s=3h 且拉力变小',(()=>{
  const cs=rigComps();cs[2].n=3;
  const R=E.pulleyRigOf(cs);
  return near(R.s,0.3)&&R.F<5.5;
})());
ok('定滑轮：F=G、s=h、只有 1 段绳',(()=>{
  const R=E.pulleyRigOf(rigComps().filter(c=>c.type!=='movingPulley'));
  return R&&R.mode==='fixed'&&R.n===1&&near(R.F,10)&&near(R.s,0.1);
})());
ok('动滑轮：F=(G+G动)/2、s=2h、自由端向上',(()=>{
  const R=E.pulleyRigOf(rigComps().filter(c=>c.type!=='fixedPulley'));
  return R&&R.mode==='moving'&&R.n===2&&near(R.F,5.5)&&near(R.s,0.2)&&R.pull==='up';
})());
ok('动滑轮重影响拉力，物重影响拉力',(()=>{
  const a=E.pulleyRigOf(rigComps());
  const cs=rigComps();cs[2].movingWeight=3;
  const b=E.pulleyRigOf(cs);
  const cs2=rigComps();cs2[3].mass=2;
  const c=E.pulleyRigOf(cs2);
  return b.F>a.F&&c.F>a.F;
})());
ok('装置 members 含全部器材，供拖动整架跟动',(()=>{
  const cs=rigComps();cs.push({id:'sc',type:'springScale',x:536,y:353});
  const R=E.pulleyRigOf(cs);
  return R&&R.members.length===5&&R.members.indexOf('sc')>=0;
})());
ok('缺铁架台/缺钩码/缺滑轮都不生成装置（不画假绳）',(()=>{
  const noStand=rigComps().filter(c=>c.type!=='stand');
  const noWeight=rigComps().filter(c=>c.type!=='weight');
  const onlyPulleys=rigComps().filter(c=>c.type==='fixedPulley'||c.type==='movingPulley');
  return E.pulleyRigOf(noStand)===null&&E.pulleyRigOf(noWeight)===null&&E.pulleyRigOf(onlyPulleys)===null;
})());
ok('linksOf 输出成套装置连接，旧单滑轮连接不冲突',(()=>{
  const cs=rigComps();cs.push({id:'sc',type:'springScale',x:536,y:353});
  const rig=E.linksOf(cs).filter(L=>L.kind==='pulleyRig');
  const old=E.linksOf([{id:'pu',type:'pulley',x:480,y:220,n:2},{id:'w',type:'weight',x:480,y:320,mass:0.5}]);
  return rig.length===1&&rig[0].members.length===5&&old.length===1&&old[0].kind==='pulley';
})());
ok('pulleyRigOf 是纯函数，不改入参',(()=>{
  const cs=rigComps(),before=JSON.stringify(cs);
  E.pulleyRigOf(cs);E.linksOf(cs);
  return JSON.stringify(cs)===before;
})());

// ---- 滑轮装置几何合法性：拖歪 / 多摆一件就不画假绳 ----
const fullRig=()=>[
  {id:'st',type:'stand',x:360,y:90},
  {id:'fp',type:'fixedPulley',x:514,y:160},
  {id:'mp',type:'movingPulley',x:470,y:360,n:2,movingWeight:1},
  {id:'w1',type:'weight',x:470,y:452,mass:1,h:0.1},
  {id:'sc',type:'springScale',x:536,y:353}];
const shove=(cs,id,x,y)=>cs.map(c=>c.id===id?Object.assign({},c,{x:x,y:y}):c);
ok('标准摆位校验通过，连接层照样出真绳',(()=>{
  const cs=fullRig(),r=E.pulleyRigOf(cs);
  return r.ok&&r.issues.length===0&&E.linksOf(cs).some(L=>L.kind==='pulleyRig');
})());
ok('整套平移后仍合法：判定只看器材之间的相对摆位',(()=>{
  const cs=fullRig().map(c=>Object.assign({},c,{x:c.x+60,y:c.y-40}));
  return E.pulleyRigOf(cs).ok;
})());
ok('动滑轮拖歪 → wheel 问题，连接层不出绳只出问题清单',(()=>{
  const cs=shove(fullRig(),'mp',610,190),r=E.pulleyRigOf(cs);
  return !r.ok&&r.issues.some(i=>i.code==='wheel')
    &&!E.linksOf(cs).some(L=>L.kind==='pulleyRig')
    &&E.linksOf(cs).some(L=>L.kind==='pulleyRigIssue');
})());
ok('钩码拖离轮轴 → weight 问题，且给出该挪到的坐标',(()=>{
  const cs=shove(fullRig(),'w1',420,430),r=E.pulleyRigOf(cs);
  const it=r.issues.find(i=>i.code==='weight');
  return !r.ok&&it&&it.fix&&it.fix.x===E.RIG_LAYOUT.weightGroup.x;
})());
ok('多摆一个定滑轮 → 不再判为「多余件删掉」，而是提示要成对补动滑轮',(()=>{
  const cs=fullRig().concat([{id:'fp2',type:'fixedPulley',x:600,y:150}]);
  const r=E.pulleyRigOf(cs),it=r.issues.find(i=>i.code==='count');
  return !r.ok&&!!it&&it.text.includes('一个动滑轮配一个定滑轮')
    &&!r.issues.some(i=>i.code.indexOf('dup-')===0);
})());
ok('补成 2 对滑轮后 n 从 2 变 4，拉力跟着变小，绳路多绕一对',(()=>{
  const cs=fullRig().concat([
    {id:'fp2',type:'fixedPulley',x:E.RIG_LAYOUT.fixedPulley.x+E.RIG_DX,y:E.RIG_LAYOUT.fixedPulley.y},
    {id:'mp2',type:'movingPulley',x:E.RIG_LAYOUT.movingPulley.x+E.RIG_DX,y:E.RIG_LAYOUT.movingPulley.y,n:2,movingWeight:1}]);
  cs.find(c=>c.id==='w1').x=E.RIG_LAYOUT.movingPulley.x+E.RIG_DX/2;
  cs.find(c=>c.id==='sc').x=536+E.RIG_DX;
  const r=E.pulleyRigOf(cs);
  return r.ok&&r.n===4&&r.F<(E.pulleyRigOf(fullRig())||{}).F&&r.pathD.includes('Q558 404 580 360');
})());
ok('混入单件示意滑轮 → 也判为多余，不叠第二套绳',(()=>{
  const cs=fullRig().concat([{id:'pu',type:'pulley',x:634,y:192,n:2}]);
  return !E.pulleyRigOf(cs).ok
    &&E.pulleyRigOf(cs).issues.some(i=>i.code==='old-pulley');
})());
ok('测力计没接自由端 → scale 问题',(()=>{
  return E.pulleyRigOf(shove(fullRig(),'sc',470,400)).issues.some(i=>i.code==='scale');
})());
ok('横梁掉到滑轮下面 → beam 问题',(()=>{
  return E.pulleyRigOf(shove(fullRig(),'st',360,330)).issues.some(i=>i.code==='beam');
})());
ok('pulleyRigIssues 是只读入口，不改入参',(()=>{
  const cs=fullRig(),before=JSON.stringify(cs);
  E.pulleyRigIssues(cs);E.linksOf(cs);
  return JSON.stringify(cs)===before;
})());
ok('缺件时仍返回 null，不会误报「没摆正」',(()=>{
  const cs=fullRig().filter(c=>c.id!=='w1');
  return E.pulleyRigOf(cs)===null&&E.pulleyRigIssues(cs).length===0;
})());

// ---- 浮沉：方向只有一句、运动参数只有一份 ----
// 用户曾写「浮力小于重力往上浮」，跟教材相反；方向写进内核，宿主不许另写一句。
ok('10.3 教材方向：F浮>G 上浮、F浮<G 下沉、F浮=G 悬浮',
  E.FLOAT_RULE.includes('F浮>G 上浮')&&E.FLOAT_RULE.includes('F浮<G 下沉')
  &&E.FLOAT_RULE.includes('F浮=G 悬浮')&&!E.FLOAT_RULE.includes('F浮<G 上浮'));
ok('floatConfig 把容器密度和物块体积/质量合成一份运动配置',(()=>{
  const c=E.floatConfig({rho:1600,surfaceY:292,bottomY:370},
    {volume:0.0005,mass:1.2});
  return c.rho===1600&&c.V===0.0005&&near(c.m,1.2)
    &&c.surfaceY===292&&c.bottomY===370&&c.halfH===24&&c.pxPerM===60&&c.drag===2.4;
})());
ok('floatConfig 的缺省液面/杯底来自 FLOAT_VIEW，实验台页和自由搭建页不再各抄一份',
  (()=>{const c=E.floatConfig({rho:1000},{volume:0.001,mass:0.8});
    return c.surfaceY===E.FLOAT_VIEW.surfaceY&&c.bottomY===E.FLOAT_VIEW.bottomY
      &&c.drag===E.FLOAT_VIEW.drag})());
ok('浮沉逐帧方向：F浮<G 时 y 变大（下沉），F浮>G 时 y 变小（上浮）',(()=>{
  const down=E.floatStep({y:330,v:0},E.floatConfig({rho:1000},{volume:0.001,mass:1.95}),0.2);
  const up=E.floatStep({y:330,v:0},E.floatConfig({rho:1000},{volume:0.001,mass:0.5}),0.2);
  return down.y>330&&up.y<330&&down.phase==='下沉'&&up.phase==='上浮';
})(),JSON.stringify({
  down:E.floatStep({y:330,v:0},E.floatConfig({rho:1000},{volume:0.001,mass:1.95}),0.2),
  up:E.floatStep({y:330,v:0},E.floatConfig({rho:1000},{volume:0.001,mass:0.5}),0.2)}));
ok('浮沉逐帧反例：F浮=G 时停在原深度',(()=>{
  const s=E.floatStep({y:330,v:0},E.floatConfig({rho:1000},{volume:0.001,mass:1.0}),0.2);
  return near(s.y,330,0.01)&&s.phase==='悬浮';
})());
ok('浮沉逐帧：露出液面后 V排 变小，F浮 跟着减小（不是永远 10N）',(()=>{
  let st={y:330,v:0};const cfg=E.floatConfig({rho:1000},{volume:0.001,mass:0.8});
  for(let i=0;i<60;i++)st=E.floatStep(st,cfg,1/60);
  return st.immersion<1&&st.Fb<10&&st.Fb>0;
})());
ok('floatConfig 是纯函数，不改入参',(()=>{
  const bk={rho:1000},obj={volume:0.001,mass:0.8},before=JSON.stringify([bk,obj]);
  E.floatConfig(bk,obj);
  return JSON.stringify([bk,obj])===before;
})());

// ---- 轻物体上浮不许冲出液面：用户截图 0.05kg / ρ=1100 飞到水面上方 ----
ok('10.3 漂浮平衡位置由 F浮=G 解析给出：0.05kg/0.001m³ 放进 ρ=1100 只浸入 4.5%',(()=>{
  const e=E.floatEquilibrium(E.floatConfig({rho:1100},{volume:0.001,mass:0.05}));
  return e.floats&&near(e.eqImm,0.04545,0.001)&&near(e.eqY,270.18,0.2)&&near(e.ceiling,268,0.01);
})(),JSON.stringify(E.floatEquilibrium(E.floatConfig({rho:1100},{volume:0.001,mass:0.05}))));
ok('10.3 重物体没有漂浮平衡点（eqImm=1，不会钳住上浮）',
  !E.floatEquilibrium(E.floatConfig({rho:1000},{volume:0.001,mass:1.95})).floats);
ok('10.3 极轻木块全程底边不低于液面，不再飞出水面弹跳',(()=>{
  const cfg=E.floatConfig({rho:1100},{volume:0.001,mass:0.05});
  let st={y:330,v:0},minBottom=1e9;
  for(let i=0;i<420;i++){st=E.floatStep(st,cfg,1/60);minBottom=Math.min(minBottom,st.y+cfg.halfH)}
  return minBottom>=cfg.surfaceY-0.01&&st.phase==='漂浮'&&near(st.Fb,st.G,0.05)&&st.immersion<0.1;
})(),(()=>{const cfg=E.floatConfig({rho:1100},{volume:0.001,mass:0.05});
  let st={y:330,v:0},lo=1e9,hi=-1e9;
  for(let i=0;i<420;i++){st=E.floatStep(st,cfg,1/60);lo=Math.min(lo,st.y+cfg.halfH);hi=Math.max(hi,st.y+cfg.halfH)}
  return JSON.stringify({lo,hi,phase:st.phase,Fb:st.Fb,G:st.G,imm:st.immersion})})());
ok('10.3 五档质量落点单调：越轻浸入越少，够重就沉底',(()=>{
  const land=m=>{const cfg=E.floatConfig({rho:1000},{volume:0.001,mass:m});
    let st={y:330,v:0};for(let i=0;i<420;i++)st=E.floatStep(st,cfg,1/60);return st};
  const a=[0.05,0.5,0.8,1.0,1.95].map(land);
  return a[0].y<a[1].y&&a[1].y<a[2].y&&a[2].y<a[3].y&&a[3].y<a[4].y
    &&a.slice(0,3).every(s=>s.phase==='漂浮')&&a[3].phase==='悬浮'&&a[4].phase==='沉底'
    &&a.slice(0,3).every(s=>near(s.Fb,s.G,0.05));
})(),JSON.stringify([0.05,0.5,0.8,1.0,1.95].map(m=>{
  const cfg=E.floatConfig({rho:1000},{volume:0.001,mass:m});let st={y:330,v:0};
  for(let i=0;i<420;i++)st=E.floatStep(st,cfg,1/60);return {m,y:st.y,phase:st.phase}})));
ok('10.3 漂浮时木块中心高出容器中心 50px 仍判「浸在液体里」（不再丢关联）',(()=>{
  const beaker={id:'bk',type:'beaker',x:430,y:320,rho:1100,depth:0.2};
  const block={id:'ob',type:'block',x:430,y:270,mass:0.05,volume:0.001};
  const A=E.assemble([beaker,block]);
  return E.inLiquid(block,{x:430,surfaceY:292,bottomY:370})
    &&!!A.immersion.ob&&A.immersion.ob.state==='上浮';
})());
ok('10.3 反例：木块摆到容器旁边不算浸在液体里',(()=>{
  const A=E.assemble([{id:'bk',type:'beaker',x:430,y:320,rho:1000},
    {id:'ob',type:'block',x:700,y:320,mass:0.8,volume:0.001}]);
  return !A.immersion.ob;
})());
ok('10.3 速度上限：极端参数下一帧不许跨过整杯',(()=>{
  const cfg=E.floatConfig({rho:2000},{volume:0.002,mass:0.05});
  const st=E.floatStep({y:330,v:0},cfg,0.05);
  return Math.abs(st.v)<=240&&st.y+cfg.halfH>=cfg.surfaceY-0.01;
})());
ok('floatEquilibrium 是纯函数，不改入参',(()=>{
  const c=E.floatConfig({rho:1100},{volume:0.001,mass:0.05}),b=JSON.stringify(c);
  E.floatEquilibrium(c);return JSON.stringify(c)===b;
})());
// 静态重画也要按物块当前位置算浸入比例，否则停下后点一下器材就画回「整块泡在水里」。
ok('immersedFraction：全浸没 1、贴水面 0、底面刚触水面约 0',(()=>{
  const c=E.floatConfig({rho:1100},{volume:0.001,mass:0.05});
  return E.immersedFraction(330,c)===1
    &&E.immersedFraction(268,c)===0
    &&near(E.immersedFraction(270.18,c),0.0454,0.002);
})(),(()=>{const c=E.floatConfig({rho:1100},{volume:0.001,mass:0.05});
  return JSON.stringify([330,268,270.18].map(y=>E.immersedFraction(y,c)))})());
ok('immersedFraction 单调且有上下限，是纯函数',(()=>{
  const c=E.floatConfig({rho:1100},{volume:0.001,mass:0.05}),b=JSON.stringify(c);
  const q=[250,270,292,310,330,360].map(y=>E.immersedFraction(y,c));
  return q[0]===0&&q[5]===1&&q.every((v,i)=>i===0||v>=q[i-1])&&JSON.stringify(c)===b;
})());
ok('floatStep 与 immersedFraction 对同一位置给出同一个浸入比例',(()=>{
  const c=E.floatConfig({rho:1000},{volume:0.001,mass:0.8});
  const st=E.floatStep({y:310,v:0},c,1/60);
  return near(E.immersedFraction(st.y,c),st.immersion,0.0001);
})());

/* ---- 元件的物理特性：分度值、质量、停表分针都要真的进求解结果 ---- */
ok('测力计分度值进表盘格数：5N/0.2N=25 格，5N/0.5N=10 格',(()=>{
  const a=E.solve('reading',{reading:2,range:5,division:0.2}).values;
  const b=E.solve('reading',{reading:2,range:5,division:0.5}).values;
  return a.ticks===25&&b.ticks===10&&near(a.perTick,0.2)&&near(b.perTick,0.5);
})());
ok('测力计格数限幅后仍如实给每小格牛顿数，不拿标称分度值冒充',(()=>{
  const v=E.solve('reading',{reading:2,range:10,division:0.1}).values;
  return v.ticks===60&&near(v.perTick,10/60,0.0001)&&v.division===0.1;
})());
ok('刻度尺分度值进小格数与估读位数：0.01m→10 格/0.346m，0.005m→20 格/0.3460m',(()=>{
  const a=E.solve('length',{length:1,division:0.01}).values;
  const b=E.solve('length',{length:1,division:0.005}).values;
  return a.realMinor===10&&a.minor===10&&a.estimate==='0.346'
    &&b.realMinor===20&&b.minor===12&&b.estimate==='0.3460';
})());
ok('刻度尺估读示例不超出短尺量程（0.1m 尺不许读 0.346m）',(()=>{
  const v=E.solve('length',{length:0.1,division:0.01}).values;
  return Number(v.estimate)<=0.1&&Number(v.estimate)>0;
})());
ok('停表按机械停表读：60s→1 分 0 秒，分度值 0.1s',(()=>{
  const v=E.solve('time',{time:60}).values;
  return v.minute===1&&v.second===0&&v.division===0.1;
})());
ok('小车质量进 a=f/m：质量越大减速度越小、同样初速滑得越远',(()=>{
  const a=E.solve('inertia',{resistance:0.2,mass:0.5}).values;
  const b=E.solve('inertia',{resistance:0.2,mass:2}).values;
  return near(a.a,0.4)&&near(b.a,0.1)&&b.distance>a.distance&&b.mass===2;
})());
ok('小车阻力为 0 时不给有限滑行距离，仍是匀速直线运动',(()=>{
  const v=E.solve('inertia',{resistance:0,mass:2}).values;
  return v.distance===null&&v.a===0;
})());

/* ---- 滑轮组绳长守恒：内核纯函数不进浏览器也要能验 ---- */
const pulleyRigForTest=(pairs,n0)=>{
  const L=E.RIG_LAYOUT,D=E.RIG_DX;
  const arr=[{id:'st',type:'stand',x:L.stand.x,y:L.stand.y}];
  for(let i=0;i<pairs;i++){
    arr.push({id:'fp'+i,type:'fixedPulley',x:L.fixedPulley.x+i*D,y:L.fixedPulley.y});
    arr.push({id:'mp'+i,type:'movingPulley',x:L.movingPulley.x+i*D,
      y:L.movingPulley.y,n:i===0?n0:2,movingWeight:1});
  }
  arr.push({id:'w1',type:'weight',x:L.movingPulley.x+(pairs-1)*D/2,
    y:L.weightGroup.y,mass:1,h:0.1});
  const r0=E.pulleyRigOf(arr),o=E.RIG_SCALE_OFFSET[r0.pull];
  arr.push({id:'sc',type:'springScale',x:r0.free.x+o.dx,y:r0.free.y+o.dy});
  return E.pulleyRigOf(arr);
};
ok('滑轮运动：所有段数共用同一段提升行程，n=7 也不把 h 缩掉',(()=>{
  return E.pulleyMaxLift(2,'down')===E.PULLEY_VIEW.maxLiftPx
    &&E.pulleyMaxLift(7,'up')===E.PULLEY_VIEW.maxLiftPx;
})());
ok('滑轮运动：逐帧匀速推进，1 秒走 4.25px，到顶标 done',(()=>{
  const T=E.PULLEY_VIEW.duration,cap=E.PULLEY_VIEW.maxLiftPx;
  const a=E.pulleyStep({lift:0},{duration:T,n:2,pull:'down'},1);
  const b=E.pulleyStep({lift:cap},{duration:T,n:2,pull:'down'},1);
  return near(a.lift,cap/T,0.001)&&a.phase==='rising'
    &&near(b.lift,cap,0.001)&&b.phase==='done';
})());
ok('滑轮运动：绳路按 Q 弧采样，两个轮子各有一个材料坐标标记',(()=>{
  const rig=pulleyRigForTest(1,2),p=E.ropeProfile(rig.path);
  return p.marks.length===2&&p.pts.length>rig.path.length&&p.length>0;
})());
ok('滑轮运动：升高 10px 时 s=n·h、自由端走 n 倍、总绳长不变',(()=>{
  const rig=pulleyRigForTest(1,2),f=E.pulleyRigFrame(rig,10);
  return rig.ok&&near(f.s,f.n*f.h,0.0001)
    &&near(Math.abs(f.free.y-rig.free.y),f.n*10,0.01)
    &&near(f.ropeLen,f.ropeLen0,0.01);
})());
ok('滑轮运动：五步公式同源（W有=Gh、W总=Fs、η=G/(nF)）',(()=>{
  const rig=pulleyRigForTest(1,2),f=E.pulleyRigFrame(rig,10);
  return near(f.Wuseful,rig.G*f.h,0.0001)&&near(f.Wtotal,rig.F*f.s,0.0001)
    &&near(f.eta,E.pulleyEfficiency(rig.G,rig.F,f.n),0.0001);
})());
ok('滑轮运动：轮转角与绳纹位移都从固定端往后递增',(()=>{
  const f=E.pulleyRigFrame(pulleyRigForTest(1,2),10);
  return f.rotations.length===2&&Math.abs(f.rotations[1])>Math.abs(f.rotations[0])
    &&f.materialShifts[1]>f.materialShifts[0];
})());
ok('滑轮运动：六档 n=2..7 都满足绳长守恒，不是只给 1 对写死',(()=>{
  const rows=[];
  for(let pairs=1;pairs<=3;pairs++)for(const n0 of [2,3]){
    const rig=pulleyRigForTest(pairs,n0),f=E.pulleyRigFrame(rig,8);
    rows.push(rig.ok&&near(f.ropeLen,f.ropeLen0,0.01)&&near(f.s,f.n*f.h,0.0001));
  }
  return rows.length===6&&rows.every(Boolean);
})());
ok('滑轮运动：静止帧不做功、轮不转，不能一打开就冒出 fake 动画',(()=>{
  const f=E.pulleyRigFrame(pulleyRigForTest(2,2),0);
  return f.h===0&&f.s===0&&f.Wuseful===0&&f.Wtotal===0
    &&f.rotations.every(v=>v===0)&&f.materialShifts.every(v=>v===0);
})());
ok('滑轮运动：效率口径如实写明 F 未计摩擦，不冒充实测拉力',(()=>{
  const t=E.pulleyRigFrame(pulleyRigForTest(1,2),5).etaText;
  return t.includes('教材实验口径')&&t.includes('未计摩擦')
    &&!t.includes('用测出来的 F 算');
})());
ok('滑轮运动：加减滑轮从当前高度接着走，只有重做才回起点',(()=>{
  return E.PULLEY_CONTINUE.includes('加减滑轮')&&E.PULLEY_CONTINUE.includes('当下高度')
    &&E.PULLEY_CONTINUE.includes('再做一次');
})());

// ---- 人教版八下 11.3 动能实验：拓展估算与教材定性结论分两层 ----
ok('动能：默认 m=100g h=15cm f=0.6N → s=24.5cm（拓展估算）',(()=>{
  const P=E.kineticParams({mass:100,height:15,friction:0.6});
  return near(P.v,1.715,0.002)&&near(P.Ek,0.147,0.002)&&near(P.sCm,24.5,0.001);
})());
ok('动能：只改质量不改高度，到达水平面速度不变（控制变量）',(()=>{
  return near(E.kineticParams({mass:100,height:15}).v,
    E.kineticParams({mass:200,height:15}).v,1e-9);
})());
ok('动能：木块减速度用木块质量，不用钢球质量',(()=>{
  const P=E.kineticParams({mass:100,height:15,friction:0.6});
  return near(P.aBlock,P.f/P.mb,1e-9)&&P.aBlock<P.f/P.m;
})());
ok('动能：超 100cm 轨道限幅并报 overrun，不许拿量不到的 s 当数据',(()=>{
  const P=E.kineticParams({mass:200,height:30,friction:0.3});
  return P.overrun&&P.sRawCm>100&&near(P.sCm,100,1e-9);
})());
ok('动能：三档参数末帧 s 与读数区逐位相同（减速段用 s 归一化）',(()=>{
  const T=E.KINETIC_VIEW.duration;
  return [{mass:100,height:15,friction:0.6},{mass:100,height:25,friction:0.6},
    {mass:200,height:30,friction:0.3}].every(p=>{
    const F=E.kineticFrame(p,T,T);
    return F.phase==='done'&&F.sNowCm===E.kineticParams(p).sCm;
  });
})());
ok('动能：撞后钢球停在碰撞点，不粘着木块一起滑',(()=>{
  const T=E.KINETIC_VIEW.duration,p={mass:100,height:15,friction:0.6};
  const a=E.kineticFrame(p,T*0.62,T),b=E.kineticFrame(p,T*0.85,T);
  return near(a.ballX,b.ballX,1e-9)&&b.blockX>a.blockX;
})());
ok('动能：对照结论只认同阻力的两组，阻力不同／滑出轨道都排除',(()=>{
  const rows=[{kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0},
    {kind:'kinetic',m:100,h:25,f:0.6,s:40.8,over:0},
    {kind:'kinetic',m:200,h:15,f:0.6,s:49,over:0}];
  const good=E.kineticContrast(rows),badF=E.kineticContrast(rows.concat(
    [{kind:'kinetic',m:100,h:15,f:0.9,s:16.3,over:0}])),
    badOver=E.kineticContrast(rows.concat(
    [{kind:'kinetic',m:200,h:30,f:0.3,s:100,over:1}]));
  return good.ready&&!good.blocked&&badF.blocked&&badF.speed===good.speed
    &&badOver.blocked&&badOver.rows===3;
})());
ok('动能：solve 公式标「拓展·理想化」，且 verdict 不再替学生写结论',(()=>{
  const r=E.solve('kinetic',{mass:100,height:15});
  return r.text.includes('〔拓展·理想化〕')&&!r.verdict.includes('动能越大')
    &&r.verdict.includes('自己写结论')
    &&E.KINETIC_RULE.includes('不能用手推')&&E.KINETIC_RULE.includes('绝对光滑');
})());
ok('动能：对照文案只摆数据，不写「速度/质量大的动能大」',(()=>{
  const rows=[{kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0},
    {kind:'kinetic',m:100,h:25,f:0.6,s:40.8,over:0},
    {kind:'kinetic',m:200,h:15,f:0.6,s:49,over:0}];
  const c=E.kineticContrast(rows);
  return c.ready&&c.speed.includes('15→25')&&c.mass.includes('100→200')
    &&!/动能大|动能越大/.test(c.speed+c.mass);
})());
ok('动能：实时曲线只取已走过的时间，且速度和画面同源',(()=>{
  const p={mass:100,height:15,friction:0.6},T=E.KINETIC_VIEW.duration;
  const a=E.kineticSpeedCurve(p,0,T,48),b=E.kineticSpeedCurve(p,T/2,T,48),c=E.kineticSpeedCurve(p,T,T,48);
  const mid=E.kineticFrame(p,T/2,T),end=E.kineticFrame(p,T,T);
  return a.length===49&&b.length===49&&c.length===49
    &&a.every(q=>q.u===0&&q.v===0)
    &&b.every((q,i)=>i===0||q.u>=b[i-1].u)&&b[48].u===T/2
    &&c[48].u===T&&c[48].v===end.ballV
    &&Math.abs(b[48].v-mid.ballV)<1e-9;
})());
ok('动能：闯关要两组对照齐 + 结论同时说速度与质量和 s',(()=>{
  const rows=[{kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0},
    {kind:'kinetic',m:100,h:25,f:0.6,s:40.8,over:0},
    {kind:'kinetic',m:200,h:15,f:0.6,s:49,over:0}];
  const good='同一钢球放得越高，木块被推距离越远；同样高度换更重的钢球，木块被推距离也更远。';
  const one='同一钢球放得越高，木块被推距离越远。';
  const empty='';
  return E.kineticConclusionReady(rows,good).ok
    &&!E.kineticConclusionReady(rows,empty).ok
    &&!E.kineticConclusionReady(rows,one).ok
    &&!E.kineticConclusionReady(rows.slice(0,2),good).ok
    &&E.kineticConclusionReady(rows,good).hasEvidence;
})());
ok('动能：滑出轨道给教材改进办法并写明课件轨道固定 100cm',(()=>{
  const v=E.solve('kinetic',{mass:200,height:30,friction:0.3}).verdict;
  return v.includes('换更长的木板')&&v.includes('轨道固定 100 cm');
})());
ok('动能：assemble 里斜槽＋钢球＋木块三件齐了才报转换法关联',(()=>{
  const full=E.assemble([
    {id:'kt',type:'kineticTrack',x:332,y:420,friction:0.6},
    {id:'sb',type:'steelBall',x:196,y:334,mass:100,height:15},
    {id:'bk',type:'block',x:418,y:420,mass:0.5}
  ]);
  const partial=E.assemble([
    {id:'kt',type:'kineticTrack',x:332,y:420,friction:0.6},
    {id:'sb',type:'steelBall',x:196,y:334,mass:100,height:15}
  ]);
  return full.kinetics.length===1&&near(full.kinetics[0].s,24.5,0.001)
    &&partial.kinetics.length===0;
})());

// ---- 自动记录「合适的实验数据」：只判数据能不能进表，不写结论 ----
ok('自动记录：空表 + 跑完且量得到 s → 可记',(()=>{
  const c=E.kineticTrialCheck({kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0},[]);
  return c.ok&&c.code==='ok'&&c.reason==='';
})());
ok('自动记录：滑出轨道 → 不记，理由是量不到 s',(()=>{
  const c=E.kineticTrialCheck({kind:'kinetic',m:200,h:30,f:0.3,s:100,over:1},[]);
  return !c.ok&&c.code==='overrun'&&c.reason.includes('量不到 s');
})());
ok('自动记录：同一 m/h/f 重复跑 → 判重复，不叠加',(()=>{
  const rows=[{kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0}];
  const c=E.kineticTrialCheck({kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0},rows);
  return !c.ok&&c.code==='duplicate'&&c.reason.includes('改一个量');
})());
ok('自动记录：阻力跟表里的组不同 → 控制变量不成立，不进表',(()=>{
  const rows=[{kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0}];
  const c=E.kineticTrialCheck({kind:'kinetic',m:100,h:25,f:0.9,s:27.2,over:0},rows);
  return !c.ok&&c.code==='friction'&&c.reason.includes('控制变量');
})());
ok('自动记录：同阻力、改高度或改质量都算新的一组',(()=>{
  const rows=[{kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0}];
  return E.kineticTrialCheck({kind:'kinetic',m:100,h:25,f:0.6,s:40.8,over:0},rows).ok
    &&E.kineticTrialCheck({kind:'kinetic',m:200,h:15,f:0.6,s:49,over:0},rows).ok;
})());
ok('自动记录：表里混着别的实验的记录，不误判成阻力不同',(()=>{
  const rows=[{kind:'gravity',m:0.2,G:2},{kind:'kinetic',m:100,h:15,f:0.6,s:24.5,over:0}];
  return E.kineticTrialCheck({kind:'kinetic',m:100,h:25,f:0.6,s:40.8,over:0},rows).ok;
})());
ok('自动记录：不是动能实验的采样 / 空采样都不记',(()=>{
  return E.kineticTrialCheck({kind:'gravity',m:0.2,G:2},[]).code==='other'
    &&E.kineticTrialCheck(null,[]).code==='other';
})());
ok('自动记录：规则常量写明「只搬数据、不写结论、不合格不悄悄丢」',(()=>{
  const r=E.KINETIC_RECORD_RULE;
  return typeof r==='string'&&r.includes('跑完')&&r.includes('控制变量')
    &&r.includes('不能悄悄丢')&&r.includes('结论仍由学生自己写');
})());

/* ---- 11.4 机械能：两个公开作品的技术对标（内核层） ---- */
ok('机械能规则：守恒条件、摩擦转内能、拓展标注三件事都写全',
  ['只有动能和势能相互转化','转化为内能','拓展·理想化'].every(k=>E.ENERGY_RULE.includes(k)));
ok('三条参数化轨道 + 势能零点随形状走',
  Object.keys(E.SKATE_TRACKS).length===3&&E.skateTrackH('bowl',0.5)===0
  &&E.skateTrackH('bowl',0)>E.skateTrackH('bowl',0.25));
ok('滑板 μ=0：逐帧总能量守恒（Ek+Ep+Q 同源）',(()=>{
  const T=E.SKATE_VIEW.duration;
  return [0,1,2,4,6,8].every(u=>{
    const f=E.skateFrame({preset:'bowl',mass:60,mu:0},u,T);
    return Math.abs(f.Ek+f.Ep+f.Q-f.Etotal)<0.002&&f.Q===0;
  });
})());
ok('滑板 μ>0：热量单调涨、机械能单调降、最后停下',(()=>{
  const f=[0,1,2,4,8].map(u=>E.skateFrame({preset:'bowl',mass:60,mu:0.06},u,8));
  return f.every((x,i)=>i===0||x.Q>=f[i-1].Q)&&f.every((x,i)=>i===0||x.E<=f[i-1].E)
    &&f[4].stopped===true;
})());
ok('滑板控制变量：只改质量，同一位置速度不变而能量按质量放大',
  Math.abs(E.skateFrame({preset:'bowl',mass:90,mu:0},2,8).v
    -E.skateFrame({preset:'bowl',mass:60,mu:0},2,8).v)<0.02
  &&E.skateFrame({preset:'bowl',mass:90,mu:0},2,8).E0
    >E.skateFrame({preset:'bowl',mass:60,mu:0},2,8).E0*1.4);
ok('弹簧解析解：x₀=mg/k、Δx 由 mgh+mgΔx=½kΔx² 给出、四位置顺序对',(()=>{
  const K=E.springKeyPoints({k:200,m:1,height:25});
  return Math.abs(K.xEq-0.05)<1e-6&&Math.abs(K.xMax-0.2158)<0.001
    &&K.releaseY>K.contactY&&K.contactY>K.eqY&&K.eqY>K.lowestY;
})());
ok('弹簧三段能量守恒：½mv²+mg(y+Δx)+½kx²=mg(h+Δx)',
  [0,0.15,0.225,0.357,0.5,1.0,2.0].every(u=>{
    const f=E.springFrame({k:200,m:1,height:25},u,3.2);
    return Math.abs(f.E-f.ETotal)<0.01;
  }));
ok('弹簧解析周期：同相位三帧位置一致，不再弹回一次就冻住',(()=>{
  const p={k:200,m:1,height:25},P=E.springPeriod(p);
  const f=[0,1,2].map(n=>E.springFrame(p,0.2+n*P,3.2));
  return P>0.5&&f.every(x=>Math.abs(x.y-f[0].y)<0.003)&&Math.abs(f[0].v)>0.5;
})());
ok('弹簧压到底：明确标无效，但按理想弹性挡板弹回、不把动画判成收工',(()=>{
  const bad={k:80,m:1.5,height:34},K=E.springKeyPoints(bad);
  const F=E.springFrame(bad,1.0,3.2);
  let st=E.springInit(bad),hits=0,maxErr=0;
  for(let i=0;i<1800;i++){
    st=E.springStep(bad,st,1/600);
    if(st.atLimit)hits++;
    const f=E.springFrameFromState(bad,st);
    maxErr=Math.max(maxErr,Math.abs(f.E-f.ETotal));
  }
  return K.bottomed===true&&F.bottomed===true&&hits>=2&&maxErr<0.01
    &&E.solve('springDrop',bad).verdict.includes('无效')
    &&E.SPRING_LIMIT_RULE.includes('理想弹性挡板');
})());
ok('弹簧质量参数名统一：mass 与 m 都进物理，改质量不是死滑杆',
  E.springKeyPoints({k:200,mass:1.5,height:25}).xEq
    >E.springKeyPoints({k:200,mass:0.5,height:25}).xEq
  &&Math.abs(E.springFrame({k:200,mass:1.5,height:25},0,3.2).m-1.5)<1e-6);
ok('两个实验的 solve 都不代学生写结论',(()=>{
  const a=E.solve('energySkate',{preset:'bowl',mass:60,mu:0.02});
  const b=E.solve('springDrop',{k:200,m:1,height:25});
  return a.verdict.includes('不代你写答案')&&b.verdict.includes('不代你写答案')
    &&!/质量越大、速度越大/.test(a.text+b.text);
})());
/* ---- 9.2 液体压强：两种密度、气密性、分步代入（内核级，不依赖浏览器） ---- */
ok('ρ液↑ → p↑，ρ管↑ → Δh↓：两个密度方向相反',(()=>{
  const a=E.liquidPressureSteps(1000,0.2,1000),b=E.liquidPressureSteps(1200,0.2,1000),
    c=E.liquidPressureSteps(1000,0.2,1600);
  return b.p>a.p&&b.dh>a.dh&&c.p===a.p&&c.dh<a.dh;
})());
ok('深度从自由液面竖直向下量，容器总深度不进 p',(()=>{
  const s=E.solve('liquidPressure',{rho:1000,depth:0.2,tubeRho:1000,seal:'good'});
  return s.values.p===2000&&!/容器总深度|杯中液体总深度/.test(s.text);
})());
ok('漏气只把液面差缩到 1/4，不偷偷改压强',(()=>{
  const p=E.liquidPressure(1000,0.2);
  return E.manometerDeltaWithSeal(p,1000,'leak')*4===E.manometerDeltaWithSeal(p,1000,'good')
    &&E.liquidPressureSteps(1000,0.2,1000).p===p;
})());
ok('分步代入卡与读数区同一个 p / Δh，U 管不是连通器',(()=>{
  const S=E.liquidPressureSteps(1000,0.2,1000),v=E.solve('liquidPressure',
    {rho:1000,depth:0.2,tubeRho:1000,seal:'good'}).values;
  return S.p===v.p&&S.dhCm===v.dhCm&&/不是连通器/.test(E.LIQUID_RULE);
})());
ok('探头四方向齐全；橡皮膜凹陷随 p 单调且封顶 6px',(()=>{
  const dirs=['down','up','left','right'].map(E.probeDir);
  return dirs.every(d=>typeof d.name==='string'&&Math.abs(d.dx)+Math.abs(d.dy)===1)
    &&E.probeBulge(2000)<E.probeBulge(6000)&&E.probeBulge(1e9)===6;
})());

/* ---- 9.3 托里拆利：柱长 L=h/cosθ，教材 g=9.8 单独声明 ---- */
ok('本实验 g=9.8 与全局 10 分开，760 mm 汞柱约 1.013×10⁵ Pa',
  E.ATMOS_G===9.8&&E.G===10&&E.ATMOS.hHg===0.760
  &&Math.abs(E.torricelliFrame({fluid:'mercury',tilt:0}).pMeasured-101300)<50);
ok('倾斜 0/20/40°：柱长变长，竖直高度差与实测大气压三次都不变',(()=>{
  const f=[0,20,40].map(t=>E.torricelliFrame({fluid:'mercury',tilt:t}));
  return f[0].colLen<f[1].colLen&&f[1].colLen<f[2].colLen
    &&f.every(x=>x.h===f[0].h&&x.pMeasured===f[0].pMeasured&&x.valid);
})());
ok('临界倾角由 h/tubeLen 反解，不是写死的角度',(()=>{
  const F=E.torricelliFrame({fluid:'mercury',tilt:0});
  return Math.abs(F.tiltMax-Math.acos(F.hIdeal/F.tubeLen)*180/Math.PI)<0.06;
})());
ok('〔拓展〕60° 超过临界角：液柱充满整管、无真空、明确判测量无效',(()=>{
  const F=E.torricelliFrame({fluid:'mercury',tilt:E.ATMOS.tiltSliderMax});
  return F.tilt>F.tiltMax&&F.full===true&&F.valid===false&&/无效/.test(F.verdict);
})());
ok('换水要 10.336 m 水柱／12 m 管；混入空气偏小；凿孔变连通器',(()=>{
  const w=E.torricelliFrame({fluid:'water',tilt:0}),
    air=E.torricelliFrame({fluid:'mercury',tilt:0,air:'on'}),
    hole=E.torricelliFrame({fluid:'mercury',tilt:0,hole:'on'});
  return Math.abs(w.neededH-10.336)<0.002&&w.tubeLen===12
    &&air.pMeasured<E.ATMOS.p0&&/偏小/.test(air.verdict)
    &&hole.h===0&&hole.pMeasured===0&&/连通器/.test(hole.verdict);
})());

/* ---- 9.2 连通器 / 〔拓展〕虹吸 / 9.3 覆杯：水量守恒驱动 ---- */
ok('逐帧 120 步两杯水量守恒，液面差单调变小',(()=>{
  let st=E.waterInit({scene:'linked'}),prev=Math.abs(E.waterLevels(st).diff);
  for(let i=0;i<120;i++){
    st=E.waterStep(st,{scene:'linked'},1/60);
    const d=Math.abs(E.waterLevels(st).diff);
    if(d>prev+0.01)return false;
    prev=d;
  }
  return Math.abs(st.volL+st.volR-0.88)<1e-3;
})());
ok('液面相平就停；右高左低水倒流；管口露出水面断流',(()=>{
  let st=E.waterInit({scene:'linked'});
  for(let i=0;i<900;i++)st=E.waterStep(st,{scene:'linked'},1/60);
  const still=st.dir==='still'||st.balanced===true;
  const back=E.waterStep({volL:0.16,volR:0.72,lift:0},{scene:'linked'},1/60);
  const br=E.waterStep({volL:0.05,volR:0.16,lift:0},{scene:'siphon'},1/60);
  return still&&back.dir==='R2L'&&br.dir==='stop'&&br.broken===true;
})());
ok('覆杯：净向上压强托住纸片，拿走纸片就不再托住',(()=>{
  const H=E.paperHold({paper:{vol:0.98,paperOn:true,phase:'held'}});
  return H.net>0&&H.pDown<H.pUp&&H.held===true
    &&E.paperHold({paper:{vol:0.98,paperOn:false,phase:'held'}}).held===false;
})());
ok('一件器材三场景共用一份教材规则，不写三套物理',(()=>{
  const R=E.WATER_RULE;
  return /连通器/.test(R)&&/覆杯/.test(R)&&/拓展/.test(R)&&/水量|液面高度差|守恒/.test(R);
})());
ok('状态栏按场景只讲当前一场：覆杯页不印虹吸三条件',(()=>{
  const paper=E.waterRuleFor('paper'),linked=E.waterRuleFor('linked'),siphon=E.waterRuleFor('siphon');
  return /覆杯/.test(paper)&&!/虹吸三条件/.test(paper)
    &&/连通器/.test(linked)&&!/覆杯/.test(linked)
    &&/拓展/.test(siphon)&&/虹吸/.test(siphon);
})());
ok('覆杯页 solve 给的是三个压强，不残留两杯液面差／水量',(()=>{
  const V=E.solve('waterTricks',{scene:'paper'}).values;
  return V.pDown>0&&V.pUp>V.pDown&&V.net===V.pUp-V.pDown
    &&V.diff===undefined&&V.volL===undefined&&V.scene==='paper';
})());
ok('三个新实验的 solve 都不替学生写结论',(()=>{
  const arr=[E.solve('liquidPressure',{rho:1000,depth:0.2,tubeRho:1000}),
    E.solve('atmosPressure',{fluid:'mercury',tilt:0}),
    E.solve('waterTricks',{scene:'linked',lift:0})];
  return arr.every(s=>!/结论是|我发现了|由此得出规律/.test(s.text+s.verdict));
})());

ok('元件表登记五件新器材，两件的量程读内核常量',(()=>{
  const T=El.TYPES;
  // 本文件前面为测「新增元件配置化」自己注册过一个 testBlock，别把它算进交付器材。
  return !!T.skateTrack&&!!T.skater&&!!T.springRig
    &&!!T.torricelliRig&&!!T.waterRig
    &&T.skateTrack.props.mu.max===E.SKATE_VIEW.muMax
    &&T.skater.props.mass.max===E.SKATE_VIEW.massMax
    &&T.torricelliRig.props.tilt.max===E.ATMOS.tiltSliderMax
    &&T.torricelliRig.props.tilt.step===E.ATMOS.tiltStep
    &&T.waterRig.props.lift.min===E.WATER_VIEW.liftMin
    &&T.waterRig.props.lift.max===E.WATER_VIEW.liftMax
    &&T.waterRig.props.volL.max===E.WATER_VIEW.volMax
    // 一器材三场景：用不上的属性不摆出来当死参数（覆杯页没有两杯）。
    &&T.waterRig.props.lift.showIf({scene:'paper'})===false
    &&T.waterRig.props.paperOn.showIf({scene:'paper'})===true
    &&T.waterRig.props.paperOn.showIf({scene:'linked'})===false
    /* 用户把《流体压强与流速的关系》整页换成单杯开孔：四装置画法与
     * 重复的三杯器材一起撤掉，元件表回到 33 种，flowRig 改挂单杯规则；
     * 第七十四节又一行注册 phaseRig（三条教材想想做做共用），到 34 种；
     * 第七十五节按九全 13.1 再一行注册 heatRig / motionBox，到 36 种；
     * 第七十八节按教材图 3.4-1 一行注册 sublimationRig，现为 46 种。 */
     &&Object.keys(T).filter(k=>!k.startsWith('test')).length===69
    &&!!T.flowRig&&T.flowRig.solveKind==='fluidFlow'
    &&Object.keys(T.flowRig.props).length===2&&!T.jetRig;
})());

/* ---- 人教版八下 12.4 测量斜面的机械效率（MVC 新实验） ---- */
ok('斜面效率：同一块 0.50 m 木板只换木垫，h=s·sinθ，G 不进 η',(()=>{
  const a=E.inclineEffParams({grade:'gentle',surface:'wood',G:2});
  const b=E.inclineEffParams({grade:'steep',surface:'wood',G:5});
  return near(a.h,0.5*Math.sin(15*Math.PI/180),0.001)
    &&near(b.h,0.5*Math.sin(35*Math.PI/180),0.001)
    &&near(E.inclineEffParams({grade:'gentle',surface:'wood',G:2}).eta,
      E.inclineEffParams({grade:'gentle',surface:'wood',G:5}).eta,1e-6);
})());
ok('斜面效率：F=G·sinθ+f，W额=f·s=W总−W有',(()=>{
  const q=E.inclineEffParams({grade:'medium',surface:'cotton',G:3});
  return near(q.F,3*Math.sin(q.angle*Math.PI/180)+q.f,0.001)
    &&near(q.We,q.f*q.s,0.001)&&near(q.Wh+q.We,q.Wt,0.001);
})());
ok('斜面效率：教材方向（越陡效率越高但越费力；越粗糙效率越低）',(()=>{
  const w=[15,25,35].map(a=>E.inclineEffParams({angle:a,surface:'wood',G:2}));
  const s=['wood','cotton','towel'].map(x=>E.inclineEffParams({angle:25,surface:x,G:2}));
  return w[0].eta<w[1].eta&&w[1].eta<w[2].eta&&w[0].F<w[1].F
    &&s[0].eta>s[1].eta&&s[1].eta>s[2].eta;
})());
ok('斜面效率：画面几何与物理同源，上端坐标由 s 和 θ 算',(()=>{
  const g=E.inclineEffGeometry({grade:'medium',surface:'wood',G:2,x:110,y:450});
  return near(g.px,E.INCLINE_VIEW.pxPerM*0.5,0.001)
    &&near(g.topY,450-g.px*Math.sin(25*Math.PI/180),0.02)
    &&E.inclineEffGeometry({grade:'gentle',x:200,y:400}).footX===200;
})());
ok('斜面效率：匀速拉动逐帧推进，sNow/hNow 与 frac 同步',(()=>{
  const p={grade:'medium',surface:'wood',G:2,pull:'uniform'};
  const a=E.inclineEffFrame(p,0,3),b=E.inclineEffFrame(p,1.5,3),c=E.inclineEffFrame(p,3,3);
  return a.frac===0&&near(b.frac,0.5)&&c.frac===1
    &&near(b.sNow,0.25)&&near(b.hNow,b.h/2,0.001)
    &&b.reading===b.F&&c.phase.includes('顶端');
})());
ok('斜面效率：忽快忽慢只晃示数、不改物理 F，也不许记录',(()=>{
  const p={grade:'medium',surface:'wood',G:2,pull:'jerky'};
  const a=E.inclineEffFrame(p,1.5,3),b=E.inclineEffFrame({...p,pull:'uniform'},1.5,3);
  return a.stable===false&&a.F===b.F&&a.reading!==a.F
    &&E.inclineEffFrame(p,9,3).frac===1;
})());
ok('斜面效率：solve 只给教材四量与算出的量，结论不代写',(()=>{
  const r=E.solve('inclineEff',{grade:'medium',surface:'wood',G:2,pull:'uniform'});
  return ['G','h','F','s','Wh','Wt','We','eta'].every(k=>typeof r.values[k]==='number')
    &&r.ok===true&&!/越高|越大/.test(r.verdict)
    &&E.solve('inclineEff',{grade:'medium',pull:'jerky'}).ok===false;
})());
ok('斜面效率：结论判定要两组控制变量对照、学生自己写',(()=>{
  const rows=[{kind:'inclineEff',angle:15,surface:'wood'},
    {kind:'inclineEff',angle:35,surface:'wood'},
    {kind:'inclineEff',angle:35,surface:'towel'}];
  return !E.inclineEffConclusionReady(rows,'').ok
    &&!E.inclineEffConclusionReady(rows,'效率变高了').ok
    &&E.inclineEffConclusionReady(rows,'倾角越大效率越高，接触面越粗糙效率越低，总功里额外功变多').ok;
})());
ok('斜面效率：元件一次登记 5 个可配置特性，画法读同一份内核',(()=>{
  const T=El.TYPES.inclineRig;
  const s=El.paint({id:'ir',type:'inclineRig',x:110,y:450,grade:'medium',surface:'wood',G:2,pull:'uniform'},
    {frac:0.4,reading:1.389,stable:true});
  const q=E.inclineEffParams({grade:'medium',surface:'wood',G:2});
  return !!T&&T.solveKind==='inclineEff'
    &&['grade','surface','G','pull','run'].every(k=>!!T.props[k])
    &&s.includes('η = '+q.eta+'%')&&s.includes('data-incline-card')
    &&s.includes('data-incline-progress="1" data-s-now="0.2"');
})());
ok('斜面效率：教材规则写清匀速与 Gh/(Fs)，但没印现成结论',
  E.INCLINE_RULE.includes('匀速')&&E.INCLINE_RULE.includes('Gh/(Fs)')
  &&!/越高|越大/.test(E.INCLINE_RULE));

/* ---- 弹纸片装置：几何同源 + 快速抽离 + 自由下落 ---- */
ok('弹纸片：教材装置几何一份，杯底坐桌面、纸片盖杯口且比杯口宽',(()=>{
  const G=E.inertiaEggGeometry(330,330),K=E.INERTIA_DEMOS.egg;
  return near(G.bottomY,330)&&near(G.mouthY,330-K.cupH)
    &&near(G.paperTopY,G.mouthY-K.paperH)
    &&G.paperW>G.cupW&&near(G.paperX,330-(K.paperW-K.cupW)/2)
    &&near(G.eggX,330+K.cupW/2);
})(),JSON.stringify(E.inertiaEggGeometry(330,330)));
ok('弹纸片：鸡蛋底正好贴在纸片上表面，不是悬在半空',(()=>{
  const G=E.inertiaEggGeometry(330,330);
  return near(G.eggRestY+G.eggRy,G.paperTopY);
})(),JSON.stringify(E.inertiaEggGeometry(330,330)));
ok('弹纸片：落点停在杯底附近，不穿杯底',(()=>{
  const G=E.inertiaEggGeometry(330,330);
  return G.eggEndY+G.eggRy<G.bottomY&&G.eggEndY>G.mouthY&&G.dropPx>0;
})(),JSON.stringify(E.inertiaEggGeometry(330,330)));
ok('弹纸片：纸片在 flickT 内被弹走，不再慢慢滑 1.4 s',(()=>{
  const f1=E.inertiaDemoFrame({scene:'egg'},0.12,1.4);
  const f2=E.inertiaDemoFrame({scene:'egg'},1.4,1.4);
  return f1.carrier>=149.9&&near(f2.carrier,150)&&f1.carrier===f2.carrier;
})(),JSON.stringify([E.inertiaDemoFrame({scene:'egg'},0.12,1.4).carrier,
  E.inertiaDemoFrame({scene:'egg'},1.4,1.4).carrier]));
ok('弹纸片：鸡蛋 x 几乎不动、y 按 ½gt² 下落，不是写死关键帧',(()=>{
  /* 快抽提速 2.5 倍后，取样时刻也按同一倍率收拢：0.35→0.1、0.7→0.3。 */
  const T=E.inertiaDemoDuration('egg');
  const a=E.inertiaDemoFrame({scene:'egg'},0,T);
  const b=E.inertiaDemoFrame({scene:'egg'},0.1,T);
  const c=E.inertiaDemoFrame({scene:'egg'},0.3,T);
  const d=E.inertiaDemoFrame({scene:'egg'},T,T);
  const G=E.inertiaEggGeometry();
  return a.fall===0&&b.fall>0&&b.fall<1&&c.fall===1&&d.fall===1
    &&b.carried<4&&d.carried<4
    &&near(0.5*G.gPx*Math.pow(0.1-G.releaseT,2)/G.dropPx,b.fall,0.002);
})(),JSON.stringify([0,0.1,0.3,E.inertiaDemoDuration('egg')]
  .map(u=>E.inertiaDemoFrame({scene:'egg'},u,E.inertiaDemoDuration('egg')).fall)));
ok('弹纸片：纸片一离开鸡蛋脚下就开始落，中间帧不许「没了托还悬着」',(()=>{
  const G=E.inertiaEggGeometry();
  const before=E.inertiaDemoFrame({scene:'egg'},G.releaseT-0.001,1.4);
  const at=E.inertiaDemoFrame({scene:'egg'},G.releaseT,1.4);
  const after=E.inertiaDemoFrame({scene:'egg'},G.releaseT+0.01,1.4);
  return G.releaseT>0&&G.releaseT<G.flickT&&before.fall===0&&at.fall===0&&after.fall>0;
})(),JSON.stringify(E.inertiaEggGeometry().releaseT));
ok('弹纸片：场景说明按教材写「杯口盖纸片、鸡蛋放在纸片上」',
  E.inertiaDemoInfo('egg').origin.includes('杯口')&&E.inertiaDemoInfo('egg').origin.includes('纸片')
  &&E.inertiaDemoInfo('egg').tip.includes('竖直落进杯里')
  &&E.inertiaDemoInfo('egg').predict.includes('还是竖直落进杯里'),
  JSON.stringify(E.inertiaDemoInfo('egg')));
ok('弹纸片：相对位移仍是纸片飞走减鸡蛋微动，与质量无关',(()=>{
  const a=E.inertiaDemoFrame({scene:'egg',mass:0.5},1.4,1.4);
  const b=E.inertiaDemoFrame({scene:'egg',mass:5},1.4,1.4);
  return a.rel===b.rel&&a.carrier===b.carrier&&b.forceToChange>a.forceToChange;
})());
ok('弹纸片：画法读同一份几何，鸡蛋在纸片上、杯里半杯水、纸片不画在桌面',(()=>{
  const v={carrier:0,carried:0,rel:0,fall:0,keep:'x',forceToChange:1.47,a:2.94};
  const s=El.paint({id:'ir',type:'inertiaRig',x:130,y:330,surface:'wood',mass:0.5,
    mode:'demo',scene:'egg',run:0},v);
  const G=E.inertiaEggGeometry(330,330);
  return s.includes('data-inertia-demo-paper="1"')&&s.includes('data-inertia-demo-water="1"')
    &&s.includes('data-inertia-demo-cup="1"')
    &&s.includes(`y="${G.paperTopY}"`)&&s.includes(`cy="${G.eggRestY.toFixed(2)}"`)
    &&!s.includes(`y="${330-18}" width="110"`);
})());
ok('弹纸片：抽桌布与车的两体模型没被串场',(()=>{
  /* 桌布现在 0.048 s 抽到位，取样改到一半 0.024 s 才看得到「抽出中」。 */
  const c=E.inertiaDemoFrame({scene:'cloth'},0.024,1.4);
  const v=E.inertiaDemoFrame({scene:'start'},0.4,1.4);
  return c.vehicle===false&&c.fall===0&&c.carrier<150
    &&v.vehicle===true&&v.rel<0&&v.carV>v.blockV;
})());
/* ---- 快抽提速：ken哥「抽台布跟弹纸片的速度要加快到现在的两倍至少」 ---- */
const Q=E.INERTIA_QUICK,GB=E.INERTIA_QUICK_BASE,GE=E.inertiaEggGeometry();
ok('提速 1：倍率至少 2 倍，窗口／抽出用时／慢放系数都由这一份倍率派生',
  Q.speed>=2&&near(Q.duration,GB.duration/Q.speed,1e-6)
  &&near(Q.pullT,GB.pullT/Q.speed,1e-6)
  &&near(Q.contact,GB.pullT/Q.speed,1e-6)
  &&near(Q.slowFactor,GB.slowFactor*Q.speed*Q.speed,1e-6)
  &&Q.flickPx===GB.flickPx,JSON.stringify(Q));
ok('提速 2：演示窗口按场景分，两个快抽用短窗口、车—物块两体仍是 1.4 s',
  E.inertiaDemoDuration('cloth')===Q.duration
  &&E.inertiaDemoDuration('egg')===Q.duration
  &&E.inertiaDemoDuration('start')===E.INERTIA_DEMOS.duration
  &&E.inertiaDemoDuration('stop')===E.INERTIA_DEMOS.duration
  &&near(E.INERTIA_DEMOS.duration/Q.duration,Q.speed,1e-6));
ok('提速 3：抽桌布不再「按整段进度慢滑」，pullT 内抽到位且前半程只走一半',(()=>{
  const T=E.inertiaDemoDuration('cloth');
  const half=E.inertiaDemoFrame({scene:'cloth'},Q.pullT/2,T);
  const done=E.inertiaDemoFrame({scene:'cloth'},Q.pullT,T);
  const end=E.inertiaDemoFrame({scene:'cloth'},T,T);
  return near(half.carrier,Q.flickPx/2,0.01)
    &&near(done.carrier,Q.flickPx,0.01)&&near(end.carrier,Q.flickPx,0.01);
})(),JSON.stringify([Q.pullT/2,Q.pullT,E.inertiaDemoDuration('cloth')]
  .map(u=>E.inertiaDemoFrame({scene:'cloth'},u,E.inertiaDemoDuration('cloth')).carrier)));
ok('提速 4：抽出速度至少是旧纸片的两倍（旧 1250 px/s → 3125 px/s）',
  Q.flickPx/Q.pullT>=2*GB.flickPx/GB.pullT,
  JSON.stringify({now:Q.flickPx/Q.pullT,old:GB.flickPx/GB.pullT}));
ok('提速 5：鸡蛋落完时刻按 ½gt² 收到旧版的 1/speed，不是靠改终点写死',(()=>{
  const gOld=E.GRAVITY_VIEW.places.earth.g*E.INERTIA_VIEW.pxPerM*GB.slowFactor;
  const A=GE.releaseT*GE.flickPx/GE.flickT;   // 纸片左缘到鸡蛋右缘的几何距离
  const rOld=A*GB.pullT/GB.flickPx;           // 旧 releaseT
  const tOld=rOld+Math.sqrt(2*GE.dropPx/gOld);
  const tNew=GE.releaseT+Math.sqrt(2*GE.dropPx/GE.gPx);
  return near(tOld/tNew,Q.speed,0.02)&&tNew<tOld/2;
})(),JSON.stringify({releaseT:GE.releaseT,gPx:GE.gPx,
  tNew:GE.releaseT+Math.sqrt(2*GE.dropPx/GE.gPx)}));
ok('提速 6：接触时间缩短，被带走的距离按 t² 一起变小（冲量定性一致）',(()=>{
  const T=E.inertiaDemoDuration('cloth');
  const f=E.inertiaDemoFrame({scene:'cloth'},T,T);
  const old=Math.min(Q.flickPx,0.5*f.aBlock*GB.pullT*GB.pullT);
  return f.carried<old/2&&near(f.carried,0.5*f.aBlock*Q.contact*Q.contact,0.02);
})(),JSON.stringify({oldCarried:0.5*441*GB.pullT*GB.pullT,
  now:E.inertiaDemoFrame({scene:'cloth'},0.56,0.56).carried}));
ok('提速 7：两个快抽帧都带同源的 pullT/speed，宿主与判据不用另写一份',
  ['cloth','egg'].every(sc=>{
    const f=E.inertiaDemoFrame({scene:sc},0.02,E.inertiaDemoDuration(sc));
    return near(f.pullT,Q.pullT,1e-6)&&f.speed===Q.speed;
  }));
ok('提速 8：车—物块两体逐帧数值一点没变（本轮没要求加速）',(()=>{
  const f=E.inertiaDemoFrame({scene:'start'},0.6,E.inertiaDemoDuration('start'));
  const g=E.inertiaDemoFrame({scene:'stop'},0.5,E.inertiaDemoDuration('stop'));
  return near(f.rel,-47.31,0.01)&&f.carV===240&&f.blockV===240
    &&g.rel>0&&g.carV<g.blockV;
})(),JSON.stringify({start:E.inertiaDemoFrame({scene:'start'},0.6,1.4).rel,
  stop:E.inertiaDemoFrame({scene:'stop'},0.5,1.4).rel}));
ok('提速 9：撤掉旧 cloth 的 fall 假进度曲线，杯子留在桌面不下落',
  ['cloth'].every(sc=>[0,0.02,0.048,0.3,0.56].every(u=>
    E.inertiaDemoFrame({scene:sc},u,E.inertiaDemoDuration(sc)).fall===0)));

/* ============ 八下 9.4 流体压强与流速 / 八上第三章 物态变化 ============ */
ok('新章 1：不吹气时压强差和器材位移都是 0，不放假动画',(()=>{
  const f=E.flowParams({scene:'papers',fluid:'air',v:0});
  return f.dp===0&&f.F===0&&f.deflect===0&&f.v===0;
})(),JSON.stringify(E.flowParams({scene:'papers',v:0})));
ok('新章 2：动压按 ½ρv²，速度翻倍压强差变 4 倍（不是线性）',(()=>{
  const a=E.flowParams({scene:'papers',v:2}),b=E.flowParams({scene:'papers',v:4});
  return near(a.dp,2.58,0.01)&&near(b.dp,10.32,0.01)&&near(b.dp/a.dp,4,0.001)
    &&b.deflect>a.deflect;
})(),JSON.stringify([E.flowParams({v:2}).dp,E.flowParams({v:4}).dp]));
ok('新章 3：换水只改密度，同一速度下压强差按 ρ 比放大，几何不动',(()=>{
  const a=E.flowParams({scene:'papers',fluid:'air',v:4}),
    w=E.flowParams({scene:'papers',fluid:'water',v:4});
  return w.rho===1000&&a.rho===1.29&&near(w.dp/a.dp,1000/1.29,0.01)
    &&w.scene==='papers';
})(),JSON.stringify([E.flowParams({fluid:'air',v:4}).dp,E.flowParams({fluid:'water',v:4}).dp]));
ok('新章 4：漏斗球／机翼的「托住、抬起」由净压力与重力比较给出',(()=>{
  const f0=E.flowParams({scene:'funnel',v:0}),f1=E.flowParams({scene:'funnel',v:20});
  const w0=E.flowParams({scene:'wing',v:0}),w1=E.flowParams({scene:'wing',v:20});
  return !f0.held&&f1.held&&!w0.liftOff&&w1.liftOff&&w1.topV>w1.lowV&&w1.F>w1.mg;
})(),JSON.stringify([E.flowParams({scene:'funnel',v:20}).held,E.flowParams({scene:'wing',v:20}).liftOff]));
ok('新章 5：流体结论闸门要 3 个速度 + 2 种流体，且结论自己写',(()=>{
  const rows=[{kind:'fluidFlow',v:2,fluid:'air'},{kind:'fluidFlow',v:4,fluid:'air'},
    {kind:'fluidFlow',v:6,fluid:'air'},{kind:'fluidFlow',v:6,fluid:'water'}];
  return !E.flowConclusionReady(rows.slice(0,2),'流速大压强小').dataReady
    &&E.flowConclusionReady(rows,'自己写：流速越大的地方压强越小').ready
    &&!E.flowConclusionReady(rows,'不知道').ready;
})());
ok('新章 6：海波按 Q=P·t 升温 → 48 ℃ 平台 → 继续升温，石蜡没有平台',(()=>{
  const H=E.thermalFrame('melting',{material:'haibo'},6,12),
    H0=E.thermalFrame('melting',{material:'haibo'},0,12),
    H12=E.thermalFrame('melting',{material:'haibo'},12,12),
    W=E.thermalFrame('melting',{material:'paraffin'},6,12);
  return H0.T===30&&H0.state==='固态'&&H.T===48&&H.plateau&&H.state==='固液共存'
    &&H12.T>H.T&&H12.state==='液态'&&!W.plateau&&W.T>H0.T;
})(),JSON.stringify([E.thermalFrame('melting',{material:'haibo'},6,12).T,
  E.thermalFrame('melting',{material:'paraffin'},6,12).T]));
ok('新章 7：温度—时间曲线由同一份积分给出，海波有水平段、石蜡一条都没有',(()=>{
  const H=E.thermalFrame('melting',{material:'haibo'},12,12),
    W=E.thermalFrame('melting',{material:'paraffin'},12,12);
  const hp=H.curve.filter(q=>q.plateau).length,wp=W.curve.filter(q=>q.plateau).length;
  return H.curve.length===25&&W.curve.length===25&&hp>0&&wp===0
    &&H.curve.every((q,i)=>i===0||q.T>=H.curve[i-1].T-0.01);
})());
ok('新章 8：气压减小沸点降低，沸腾前后气泡方向由是否达到沸点决定',(()=>{
  const lo=E.thermalFrame('boiling',{pressure:'low'},12,12),
    no=E.thermalFrame('boiling',{pressure:'normal'},12,12),
    hi=E.thermalFrame('boiling',{pressure:'high'},12,12),
    b0=E.thermalFrame('boiling',{pressure:'normal'},0,12),
    b12=E.thermalFrame('boiling',{pressure:'normal'},12,12);
  return lo.T===90&&no.T===100&&hi.T===120
    &&!b0.boiling&&!b0.bubbleGrow&&b12.boiling&&b12.bubbleGrow;
})(),JSON.stringify([E.thermalFrame('boiling',{pressure:'low'},12,12).T,
  E.thermalFrame('boiling',{pressure:'high'},12,12).T]));
ok('新章 9：蒸发三个因素都真的进数，且汽化吸热让液温下降',(()=>{
  const B=E.thermalFrame('evaporation',{temp:25,area:1,wind:0},12,12),
    A=E.thermalFrame('evaporation',{temp:25,area:2,wind:0},12,12),
    W=E.thermalFrame('evaporation',{temp:25,area:1,wind:2},12,12),
    T=E.thermalFrame('evaporation',{temp:45,area:1,wind:0},12,12);
  return A.remaining<B.remaining&&W.remaining<B.remaining&&T.remaining<B.remaining
    &&B.T<B.temp&&B.frac>0;
})(),JSON.stringify([E.thermalFrame('evaporation',{area:1},12,12).remaining,
  E.thermalFrame('evaporation',{area:2},12,12).remaining]));
ok('新章 10：三个热学结论闸门都要求对照数据齐 + 结论自己写',(()=>{
  const m=[{kind:'melting',material:'haibo',t:0,T:30},{kind:'melting',material:'haibo',t:2,T:42},
    {kind:'melting',material:'haibo',t:4,T:48},{kind:'melting',material:'haibo',t:6,T:48},
    {kind:'melting',material:'paraffin',t:0,T:30},{kind:'melting',material:'paraffin',t:2,T:42},
    {kind:'melting',material:'paraffin',t:4,T:47},{kind:'melting',material:'paraffin',t:6,T:49}];
  const b=[{kind:'boiling',pressure:'normal',t:0,T:90},{kind:'boiling',pressure:'normal',t:2,T:96},
    {kind:'boiling',pressure:'normal',t:4,T:100},{kind:'boiling',pressure:'normal',t:6,T:100},
    {kind:'boiling',pressure:'low',t:0,T:90},{kind:'boiling',pressure:'low',t:2,T:95},
    {kind:'boiling',pressure:'low',t:4,T:90},{kind:'boiling',pressure:'low',t:6,T:90}];
  const e=[{kind:'evaporation',temp:25,area:1,wind:0,t:2},
    {kind:'evaporation',temp:45,area:1,wind:0,t:2},
    {kind:'evaporation',temp:25,area:2,wind:0,t:2},
    {kind:'evaporation',temp:25,area:1,wind:2,t:2}];
  return !E.thermalConclusionReady('melting',m.slice(0,4),'温度不变').dataReady
    &&E.thermalConclusionReady('melting',m,'海波熔化时温度停在一点，石蜡一直在升').ready
    &&E.thermalConclusionReady('boiling',b,'沸腾时温度不变，气压低沸点也低').ready
    &&E.thermalConclusionReady('evaporation',e,'蒸发快慢跟温度、表面积、风都有关系').ready
    &&!E.thermalConclusionReady('evaporation',e,'不知道').ready;
})());
ok('新章 11：四个新章的 solve() 都给读数，但 text 不印规律答案',(()=>{
  const cases=[['fluidFlow',{scene:'papers',v:8},'流速越大压强越小'],
    ['melting',{material:'haibo'},'熔化时温度不变'],
    ['boiling',{pressure:'normal'},'沸腾时温度不变'],
    ['evaporation',{temp:25},'温度越高蒸发越快']];
  return cases.every(([k,p,ans])=>{
    const s=E.solve(k,p);
    return s&&s.ok&&s.values&&!s.text.includes(ans)&&!s.verdict.includes(ans);
  });
})());
ok('新章 12：THERMAL_RULE / FLOW_RULE 只讲操作与理想化标注，不给结论',(()=>{
  const all=E.FLOW_RULE+E.THERMAL_RULE;
  return !all.includes('流速越大')&&!all.includes('温度保持不变')
    &&all.includes('不是实测')&&all.includes('人教版');
})());
/* 查教材后回补：人教版八上第三章「每隔 1 min 读一次温度」是规范性要求，
 * 规则文字、内核常量、宿主采样必须同源；顺带把「教材 40 ℃ 起计 / 本课件 30 ℃ 起」
 * 如实写进规则文字，不许规则说一套、产物做一套。 */
ok('新章 13：采样间隔是教材的 1 min，且规则文字与起始温度差异如实标注',(()=>{
  return E.THERMAL_VIEW.sampleStep===1
    &&E.THERMAL_RULE.includes('每隔 1 min')
    &&E.THERMAL_RULE.includes('教材从 40 ℃')
    &&E.THERMAL_RULE.includes('海波示意从 30 ℃ 起')
    &&E.THERMAL_VIEW.meltT0===30
    &&E.THERMAL_VIEW.duration===12;
})(),JSON.stringify({step:E.THERMAL_VIEW.sampleStep,T0:E.THERMAL_VIEW.meltT0}));

/* 人教版八下 9.2 单杯侧壁开孔：交付页只用 1 杯、只调液面高度。
 * 内核把杯数做成配置：默认 1，传 cups:3 可回到三杯教师版，公式只有一份。
 * 初中只要求定性看「水深 → 喷得远」；v=√(2gh) 与抛体射程是高中拓展，
 * 用来把画面落点算准，规则文字必须标〔拓展·理想化〕，不冒充实测。 */
const THREE = { cups: 3 };
ok('单杯 1：默认就是一只杯子，孔离桌面 6 cm 且始终不变（控制变量）',(()=>{
  const q=E.jetParams({}),V=E.JET_VIEW;
  return q.cupCount===1&&q.cups.length===1
    &&near(q.level,V.level,1e-9)&&near(q.fallT,Math.sqrt(2*V.holeH/V.g),1e-5)
    &&near(q.cups[0].H-q.cups[0].h,V.holeH,1e-6);
})(),JSON.stringify({n:E.jetParams({}).cupCount,level:E.JET_VIEW.level}));
ok('单杯 2：p=ρgh、v=√(2gh)、R=v·t 都从同一份孔上方水深算出',(()=>{
  const q=E.jetParams({}),V=E.JET_VIEW;
  return q.cups.every(c=>near(c.press,q.rho*V.g*c.h,1)
    &&near(c.v,Math.sqrt(2*V.g*c.h),1e-4)&&near(c.R,c.v*q.fallT,1e-4));
})(),JSON.stringify(E.jetParams({}).cups));
ok('单杯 3：只改液面高度，落点跟着变；孔高不改、落地时间不改',(()=>{
  const a=E.jetParams({H:0.18}),b=E.jetParams({H:0.28}),c=E.jetParams({H:0.38});
  return a.cups[0].R<b.cups[0].R&&b.cups[0].R<c.cups[0].R
    &&a.fallT===b.fallT&&b.fallT===c.fallT
    &&a.holeH===b.holeH&&b.holeH===c.holeH
    &&E.JET_VIEW.hMin>E.JET_VIEW.holeH;
})(),[0.18,0.28,0.38].map(H=>E.jetParams({H}).cups[0].R).join(','));
ok('单杯 4：逐帧起点在孔口，终帧 s=R、下落＝孔高，落点正好贴桌面',(()=>{
  const V=E.JET_VIEW,q=E.jetParams({});
  const f0=E.jetFrame({},0),f1=E.jetFrame({},V.duration);
  return f0.jets[0].s===0&&f0.jets[0].drop===0&&f1.done
    &&near(f1.jets[0].s,q.cups[0].R,1e-4)
    &&near(f1.jets[0].drop,V.holeH,1e-4)&&f1.jets[0].landed;
})(),JSON.stringify(E.jetFrame({},E.JET_VIEW.duration).jets));
ok('单杯 5：solve(fluidFlow) 走单杯、条件量齐，且不印落点与规律答案',(()=>{
  const s=E.solve('fluidFlow',{H:0.32});
  const ans=['越高越远','越大越远','落点 2','落点 3','成正比','流速越大压强越小'];
  return s.ok&&s.values.cups.length===1&&s.values.cupCount===1
    &&near(s.values.level,0.32,1e-9)
    &&ans.every(w=>!s.text.includes(w)&&!s.verdict.includes(w))
    &&s.verdict.includes('自己写');
})(),E.solve('fluidFlow',{H:0.32}).text.slice(0,180));
ok('单杯 6：结论闸门认交付页的 fluidFlow 键，3 组不同高度／落点＋自己写的解释',(()=>{
  const r=[{kind:'fluidFlow',h:.12,R:.17},{kind:'fluidFlow',h:.22,R:.23},
    {kind:'fluidFlow',h:.32,R:.28}];
  return !!E.jetConclusionReady(r,'改液面高度后水深变了，落点也跟着变').ready
    &&!E.jetConclusionReady(r,'').ready
    &&!E.jetConclusionReady(r.slice(0,2),'水深和落点都变了').ready
    &&!E.jetConclusionReady([r[0],r[0],r[1]],'水深和落点都变了').dataReady;
})());
ok('单杯 7：JET_RULE 写清一只杯子／孔高不变／9.2 章节归属，不给规律答案',(()=>{
  const t=E.JET_RULE;
  return t.includes('人教版八下 9.2')&&t.includes('一只装水的杯子')
    &&t.includes('控制变量')&&t.includes('〔拓展·理想化〕')
    &&!t.includes('越高越远')&&!t.includes('流速越大压强越小')
    &&!t.includes('水喷得远');
})(),E.JET_RULE.slice(-120));
ok('单杯 8：射程与液体密度无关，单杯页不该有「换液体」控件',(()=>{
  const V=E.JET_VIEW,q=E.jetParams({H:0.38});
  return near(q.cups[0].v,Math.sqrt(2*V.g*q.cups[0].h),1e-4)
    &&q.rho===1000&&q.fluidName==='水'
    &&!('fluid' in V)&&!('rho' in V);
})());
/* 三杯教师版：同一个 JET 规则，只是 p.cups=3。交付界面不引用这个键，
 * 保留在内核供教师版／拓展主题复用，公式不另写一套。 */
ok('教师版 1：三杯同高孔，落地时间只由孔高决定',(()=>{
  const q=E.jetParams(Object.assign({},THREE,{h1:0.18,h2:0.28,h3:0.38})),V=E.JET_VIEW;
  return near(q.fallT,Math.sqrt(2*V.holeH/V.g),1e-5)
    &&q.cups.length===3&&q.cups.every(c=>near(c.H-c.h,V.holeH,1e-6));
})());
ok('教师版 2：液面越高落点越远；只改第 3 杯不影响另两杯',(()=>{
  const V=E.JET_VIEW,a=E.jetParams(THREE),
    lo=E.jetParams(Object.assign({},THREE,{h3:0.20})),
    hi=E.jetParams(Object.assign({},THREE,{h3:0.40}));
  return a.cups[0].R<a.cups[1].R&&a.cups[1].R<a.cups[2].R
    &&lo.cups[2].R<a.cups[2].R&&hi.cups[2].R>a.cups[2].R
    &&lo.cups[0].R===a.cups[0].R&&hi.cups[1].R===a.cups[1].R
    &&V.hMin>V.holeH;
})());
ok('教师版 3：逐帧终帧三股水都落在桌面',(()=>{
  const V=E.JET_VIEW,q=E.jetParams(THREE);
  const f0=E.jetFrame(THREE,0),f1=E.jetFrame(THREE,V.duration);
  return f0.jets.every(j=>j.s===0&&j.drop===0)&&f1.done
    &&f1.jets.every((j,i)=>near(j.s,q.cups[i].R,1e-4)
      &&near(j.drop,V.holeH,1e-4)&&j.landed);
})());
ok('教师版 4：solve(jetFlow) 不把三杯落点印成答案',(()=>{
  const s=E.solve('jetFlow',{h1:0.18,h2:0.28,h3:0.38,focus:3});
  return s.ok&&!!s.values.cups&&s.values.cups.length===3
    &&!s.text.includes('落点分别在')&&!/越高越远|大于/.test(s.text)
    &&s.verdict.includes('自己写');
})());
ok('教师版 5：FLOW_* 伯努利规则仍保留在内核，但交付页 solve(fluidFlow) 不再走它',(()=>{
  const a=E.flowParams({scene:'papers',v:4}),b=E.solve('fluidFlow',{H:0.28});
  return !!a.dp&&!('dp' in b.values)&&!('sceneName' in b.values)
    &&b.values.cupCount===1;
})(),JSON.stringify(Object.keys(E.solve('fluidFlow',{}).values).slice(0,12)));

/* 大气压优化审核修正：8 次实际为 20.6 kPa，不能提前宣称到 18 kPa。 */
ok('大气压优化 1：马德堡抽气上限、下限与衰减系数只有一份内核配置',
  E.F127_PUMP_MAX===9&&E.F127_PUMP_MIN===18&&E.F127_PUMP_RATIO===0.82);
ok('大气压优化 2：第 8 次为 20.6 kPa，第 9 次才到 18 kPa，超限输入也钳到第 9 次',(()=>{
  const at=n=>E.f127Frame('magdeburg',{step:'vacuum',pumpStrokes:n},null).rig.pInside;
  return at(0)===101&&at(8)===20.6&&at(9)===18&&at(99)===18
    &&E.f127Params('magdeburg',{pumpStrokes:99}).pumpStrokes===9;
})(),[8,9,99].map(n=>E.f127Frame('magdeburg',{step:'vacuum',pumpStrokes:n},null).rig.pInside).join(','));
ok('大气压优化 3：连续抽气内压逐次下降，下限只在最后一次截断',(()=>{
  const a=Array.from({length:10},(_,n)=>E.f127Frame('magdeburg',{step:'vacuum',pumpStrokes:n},null).rig.pInside);
  return a.slice(1).every((v,i)=>v<a[i])&&a[8]===20.6&&a[9]===18;
})());
ok('大气压优化 4：第 9 次抽气动画从 20.6 到 18，跑满与静止帧一致',(()=>{
  const p={step:'vacuum',pumpStrokes:9},T=E.f127Duration('magdeburg',p),
    a=E.f127Frame('magdeburg',p,0).rig.pInside,b=E.f127Frame('magdeburg',p,T).rig.pInside,
    s=E.f127Frame('magdeburg',p,null).rig.pInside;
  return a===20.6&&b===18&&s===18;
})());
ok('大气压优化 5：管身升降两端都保持管口浸没，竖直高度差不随拖动改变',(()=>{
  const base=E.torricelliFrame({fluid:'mercury',tilt:0,lift:0,air:'off',hole:'off'}),
    up=E.torricelliFrame({fluid:'mercury',tilt:0,lift:999,air:'off',hole:'off'}),
    down=E.torricelliFrame({fluid:'mercury',tilt:0,lift:-999,air:'off',hole:'off'});
  return up.lift===E.ATMOS.liftMax&&up.mouthDepth===E.ATMOS.mouthMin
    &&down.lift===E.ATMOS.liftMin&&down.mouthDepth===E.ATMOS.mouthMax
    &&up.h===base.h&&down.h===base.h;
})());
ok('大气压优化 6：进气到 101 kPa 后状态写完成，不再停留正在进气',(()=>{
  const hemi=E.f127Frame('magdeburg',{step:'vent',pumpStrokes:9,valve:'on',ventFrom:18},null),
    cup=E.f127Frame('suctionCup',{step:'pierced',mass:200},null);
  return hemi.statusText.includes('进气完成')&&!hemi.statusText.includes('正在进气')
    &&cup.statusText.includes('进气完成')&&cup.statusText.includes('已脱落')&&!cup.statusText.includes('进气中');
})());

/* 五项热学优化：先记真实过程，再让教材装置、动画与记录读同一帧。 */
ok('热学优化 1：传感器实验必须先计算机记录，再开同一红外加热器',(()=>{
  const no=E.f127Frame('sensorSpecificHeat',{step:'heat',recording:false},null),
    yes=E.f127Frame('sensorSpecificHeat',{step:'heat',recording:true},null),
    steps=E.F127_STEPS.sensorSpecificHeat.map(x=>x[0]);
  return !no.rig.canRun&&no.time===0&&yes.rig.canRun&&yes.time===60
    &&steps.join(',')==='prepare,record,heat,judge'
    &&E.F127_TEXTBOOK.sensorSpecificHeat.includes('两支试管')
    &&E.F127_TEXTBOOK.sensorSpecificHeat.includes('同一红外加热器');
})());
ok('热学优化 2：传感器 60 s 共 61 点，记录表不再伪称两个 20 W 加热器',(()=>{
  const F=E.f127Frame('sensorSpecificHeat',{step:'heat',recording:true},null),r=E.f127Record('sensorSpecificHeat',F);
  return F.history.length===61&&F.waterT===25.71&&F.oilT===32
    &&r['装置']==='双试管＋同一红外加热器'&&r['计算机记录']==='已开始'
    &&!('加热功率 / W' in r)&&E.F127_SENSOR_MODEL.effectivePower===20;
})(),JSON.stringify(E.f127Frame('sensorSpecificHeat',{step:'heat',recording:true},null).history.slice(-1)));
ok('热学优化 3：墨水先同步滴落再扩散，终态热水半径更大且与静止帧相同',(()=>{
  const p={step:'diffuse'},T=E.f127Duration('inkDiffusion',p),a=E.f127Frame('inkDiffusion',p,0),
    d=E.f127Frame('inkDiffusion',p,T*0.09),m=E.f127Frame('inkDiffusion',p,T*0.55),
    z=E.f127Frame('inkDiffusion',p,T),s=E.f127Frame('inkDiffusion',p,null);
  return a.anim.drop===0&&a.time===0&&d.anim.drop===0.5&&d.time===0
    &&m.time>0&&m.hotRadius>m.coldRadius&&z.hotRadius===s.hotRadius&&z.coldRadius===s.coldRadius;
})());
ok('热学优化 4：铅块未处理组下铅块与钩码一起脱开，处理组保持结合',(()=>{
  const p={step:'load',prepared:false},T=E.f127Duration('leadBond',p),
    a=E.f127Frame('leadBond',p,0),z=E.f127Frame('leadBond',p,T),s=E.f127Frame('leadBond',p,null),
    held=E.f127Frame('leadBond',{step:'load',prepared:true},null);
  return a.anim.drop===0&&z.anim.drop===1&&s.anim.drop===1&&z.rig.dropped
    &&held.rig.held&&held.anim.drop===0&&E.f127Frame('leadBond',{step:'scrape'},null).rig.contactGap===18;
})());
ok('热学优化 5：快压比慢压短，活塞先加速、再有瞬时火光、最后留下燃后状态',(()=>{
  const p={step:'compress',pace:'fast'},T=E.f127Duration('compressionIgnition',p),
    a=E.f127Frame('compressionIgnition',p,0),m=E.f127Frame('compressionIgnition',p,T*0.65),
    z=E.f127Frame('compressionIgnition',p,T),s=E.f127Frame('compressionIgnition',p,null);
  return T<E.f127Duration('compressionIgnition',{step:'compress',pace:'slow'})
    &&a.anim.press===0&&a.rig.currentRatio===1&&m.anim.flash>0&&m.rig.ignited
    &&z.anim.flash===0&&z.rig.burned&&z.rig.currentRatio===10
    &&z.rig.temperature===s.rig.temperature&&z.anim.press===s.anim.press;
})());
ok('热学优化 6：慢压全程不点火，末温与静止帧一致',(()=>{
  const p={step:'compress',pace:'slow'},T=E.f127Duration('compressionIgnition',p),
    z=E.f127Frame('compressionIgnition',p,T),s=E.f127Frame('compressionIgnition',p,null);
  return !z.rig.ignited&&!z.rig.burned&&z.anim.flash===0&&z.rig.temperature===24
    &&z.rig.temperature===s.rig.temperature;
})());
ok('热学优化 7：每次打气都有 0→20 kPa 过程，跑满才到本次目标值',(()=>{
  const p={step:'pump',gauge:20},T=E.f127Duration('airExpansionWork',p),
    a=E.f127Frame('airExpansionWork',p,0),m=E.f127Frame('airExpansionWork',p,T/2),
    z=E.f127Frame('airExpansionWork',p,T),s=E.f127Frame('airExpansionWork',p,null);
  return a.rig.gauge===0&&m.rig.gauge===10&&z.rig.gauge===20&&s.rig.gauge===20
    &&a.anim.pump===0&&z.anim.pump===1;
})());
ok('热学优化 8：瓶塞斜向上飞出后才有白雾，跑满与静止帧一致',(()=>{
  const p={step:'release',gauge:40},T=E.f127Duration('airExpansionWork',p),
    a=E.f127Frame('airExpansionWork',p,0),m=E.f127Frame('airExpansionWork',p,T*0.3),
    z=E.f127Frame('airExpansionWork',p,T),s=E.f127Frame('airExpansionWork',p,null);
  return a.anim.plugX===0&&a.anim.fog===0&&m.anim.plugX>0&&m.anim.plugY<0&&m.anim.fog===0
    &&z.anim.plugX===150&&z.anim.plugY===60&&z.anim.fog===1&&z.rig.temperature===12
    &&z.rig.temperature===s.rig.temperature&&z.anim.plugY===s.anim.plugY;
})());

/* 四项流体优化：停吹恢复、手与气流分开、迎角真对照、两船全过程。 */
ok('流体优化 1：两纸靠拢与停吹恢复是两段反向过程，初始静止不能冒充停吹组',(()=>{
  const T=E.f127Duration('paperBlow',{}),on={step:'blow',on:true},off={step:'still',restore:true},
    a=E.f127Frame('paperBlow',on,0),b=E.f127Frame('paperBlow',on,T),
    c=E.f127Frame('paperBlow',off,0),d=E.f127Frame('paperBlow',off,T),
    initial=E.f127Record('paperBlow',E.f127Frame('paperBlow',{step:'still'},null)),
    blown=E.f127Record('paperBlow',b),restored=E.f127Record('paperBlow',d);
  return a.anim.action===0&&b.anim.action===1&&b.readout['两纸间距 / mm']===18
    &&c.anim.action===1&&d.anim.action===0&&d.readout['两纸间距 / mm']===86
    &&!E.f127ConclusionReady('paperBlow',[initial,blown])
    &&E.f127ConclusionReady('paperBlow',[blown,restored]);
})());
ok('流体优化 2：手托与气流托住分开，无风和弱风松手都下落，强风才由气流支撑',(()=>{
  const at=(flow,hand)=>E.f127Frame('funnelPingpong',{step:'blow',flow,hand},null).rig,
    hand=at('strong',true),off=at('off',false),weak=at('weak',false),strong=at('strong',false),M=E.F127_FLOW_MODEL;
  return hand.supported&&hand.airSupported&&!hand.canRun
    &&off.speed===0&&!off.supported&&!off.airSupported
    &&weak.speed===M.funnelWeak&&weak.speed<M.funnelSupport&&!weak.supported
    &&strong.speed===M.funnelStrong&&strong.airSupported&&strong.supported
    &&off.height===-70&&weak.height===-70&&strong.height===0;
})());
ok('流体优化 3：漏斗结论必须有松手后的无风、弱风、强风三组',(()=>{
  const row=flow=>E.f127Record('funnelPingpong',E.f127Frame('funnelPingpong',{step:'blow',flow,hand:false},null)),
    off=row('off'),weak=row('weak'),strong=row('strong');
  return !E.f127ConclusionReady('funnelPingpong',[off,strong])
    &&E.f127ConclusionReady('funnelPingpong',[off,weak,strong]);
})());
ok('流体优化 4：风机关闭时流线、压强差与升力归零，迎角改变后读数同源变化',(()=>{
  const off=E.f127Frame('wingLift',{step:'still',on:false,angle:8},null),
    lo=E.f127Frame('wingLift',{step:'wind',on:true,angle:4},null),
    hi=E.f127Frame('wingLift',{step:'wind',on:true,angle:10},null);
  return off.rig.speed===0&&off.rig.dp===0&&off.rig.lift===0&&off.anim.stream===0
    &&hi.rig.upper>lo.rig.upper&&hi.rig.dp>lo.rig.dp&&hi.rig.lift>lo.rig.lift
    &&hi.readout['升力 / N']===hi.rig.lift&&hi.anim.stream===1;
})());
ok('流体优化 5：机翼必须真的拖出两个有风迎角，单一迎角不能完成结论',(()=>{
  const row=(on,angle)=>E.f127Record('wingLift',E.f127Frame('wingLift',{step:on?'wind':'still',on,angle},null)),
    off=row(false,8),a=row(true,4),b=row(true,10);
  return !E.f127ConclusionReady('wingLift',[off,a])&&E.f127ConclusionReady('wingLift',[off,a,b]);
})());
ok('流体优化 6：默认两船按加速靠近→停喷减速→相碰推进，碰后间距不穿模、速度归零',(()=>{
  const M=E.F127_FLOW_MODEL,a=E.f127BoatState(260,0.9),pre=E.f127BoatState(260,M.boatSprayTime),
    b=E.f127BoatState(260,M.boatSprayTime+0.1),z=E.f127BoatState(260,E.F127_DURATION.boatsSpray);
  return a.stage==='加速靠近'&&a.speed>0&&b.stage==='减速靠近'&&b.speed<pre.speed
    &&z.collided&&z.accelerated&&z.decelerated&&z.gap===M.boatMinGap&&z.clearGap===0&&z.speed===0;
})(),JSON.stringify(E.f127BoatState(260,5)));
ok('流体优化 7：过近组停喷前相碰会明确缺少减速证据，不能冒充完整过程',(()=>{
  const z=E.f127BoatState(140,5),F=E.f127Frame('boatsSpray',{step:'spray',gap:140},null),
    r=E.f127Record('boatsSpray',F),still=E.f127Record('boatsSpray',E.f127Frame('boatsSpray',{step:'still',gap:140},null));
  return z.collided&&!z.decelerated&&!r.decelerated&&!E.f127ConclusionReady('boatsSpray',[still,r])
    &&F.statusText.includes('调大初始间距');
})());
ok('流体优化 8：不同初始中心距均保持非负净间距，完整默认组满足结论闸门',(()=>{
  const rows=[140,180,220,260,320,360].map(g=>E.f127BoatState(g,5)),
    still=E.f127Record('boatsSpray',E.f127Frame('boatsSpray',{step:'still',gap:260},null)),
    done=E.f127Record('boatsSpray',E.f127Frame('boatsSpray',{step:'spray',gap:260},null));
  return rows.every(r=>r.gap>=E.F127_FLOW_MODEL.boatMinGap&&r.clearGap>=0)
    &&E.f127ConclusionReady('boatsSpray',[still,done]);
})());

console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
process.exit(fail?1:0);
