/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第九十一节专项：6.3《测量液体和固体的密度》量固体的密度
 * 起因：ken哥 说「量固体的密度过程很奇怪 用正方形的固体 方便体积测量更好吧」。
 * 实测第八十五节产物：小石块是 <circle r=20>，静止四步 m/V1/V2/calc 的石块
 * bbox 恒 [245,300,40,40]、液面恒 [763,364,80,56]，画面几乎一字不变；
 * 动效里圆石块从烧杯横飞到量筒、液面同步上升，看起来很奇怪。
 * 教材依据：人教版 2024 八上 6.3 图 6.3-3 是「形状不规则、不吸水的小石块」，
 * 器材含细线，体积只能用排水法 V=V2−V1；正方体 V=a³ 是规则固体的拓展口径。
 * 所以：画成规整方形块便于看清浸没，补四步器材状态、细线、V1/V2 液面，
 * a=∛V 只作课堂示意对照，不参与 ρ=m/V，不冒充教材实测数据。
 */
const {chromium}=require('playwright');
const I123=require('./_test_i123_bridge.cjs');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const E=require('../mechanics-engine.js');
const HERE=__PROJECT_DIR__;
const file=pathToFileURL(path.join(HERE,'力学实验台.html')).href;
const single=pathToFileURL(path.join(HERE,'物理-质量与密度.html')).href;
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const host=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,500):''))}};
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(320)};
const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(180);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(180)};
const grab=p=>p.evaluate(()=>{
  const q=s=>document.querySelector(s);
  const bb=n=>{if(!n)return null;const r=n.getBBox();return [+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};
  const at=(n,a)=>n?n.getAttribute(a):null;
  const root=q('#board [data-e85-density]');
  return {
    root:bb(root),sample:at(root,'data-e85-sample'),step:at(root,'data-e85-step'),
    stoneU:at(root,'data-e85-stone-u'),levelAt:at(root,'data-e85-level-at'),
    cubeSide:at(root,'data-e85-cube-side'),motion:at(root,'data-e85-motion'),
    fill:at(root,'data-e85-fill'),
    stone:bb(q('#board [data-e85-stone]')),stoneTag:q('#board [data-e85-stone]')?.tagName||null,
    stoneRect:bb(q('#board [data-e85-stone] rect')),
    stoneX:+at(q('#board [data-e85-stone]'),'data-e85-stone-x')||null,
    stoneY:+at(q('#board [data-e85-stone]'),'data-e85-stone-y')||null,
    immersed:at(q('#board [data-e85-stone]'),'data-e85-immersed'),
    thread:bb(q('#board [data-e85-thread]')),threadU:at(q('#board [data-e85-thread]'),'data-e85-thread-u'),
    v1Mark:bb(q('#board [data-e85-v1-mark]')),v1:at(q('#board [data-e85-v1-mark]'),'data-e85-v1'),
    level:bb(q('#board [data-e85-level]')),cylinder:bb(q('#board [data-e85-cylinder]')),
    cubeCard:bb(q('#board [data-e85-cube-card]')),cubeHi:at(q('#board [data-e85-cube-card]'),'data-e85-cube-hi'),
    cubeText:q('#board [data-e85-cube-card]')?.textContent||'',
    cubeStroke:at(q('#board [data-e85-cube-card] rect'),'stroke-width'),
    pan:bb(q('#board [data-e85-stone-pan]')),panPath:bb(q('#board [data-e85-stone-pan] path')),
    waterY:q('#board [data-e85-beaker-water]')?+q('#board [data-e85-beaker-water]').getAttribute('y'):null,
    beakerText:q('#board [data-e85-density]')?.textContent||'',
    label:q('#board [data-e85-rig-label]')?.textContent||'',
    steps:[...document.querySelectorAll('#board [data-e85-step]')].map(n=>n.getAttribute('data-e85-step')+':'+n.getAttribute('data-e85-step-on')),
    hint:q('#motionHint')?.textContent||'',
    status:q('#status')?.textContent||'',readout:q('#readout')?.textContent||'',
    btn:q('#motionBtn')?.textContent||'',
    cardTone:q('#board [data-e85-card] rect')?.getAttribute('stroke')||'',
    html:q('#board')?.innerHTML||'',
    texts:[...document.querySelectorAll('#board svg text')].map(n=>({t:n.textContent,b:bb(n)}))
  };
});
const rigNum=F=>[F.stoneU,F.levelAt,F.showV1Mark,F.showCube,F.thread,F.cubeSide,F.cubeV].join('|');
(async()=>{
  /* ---------- 一、教材依据与 MVC 分层 ---------- */
  const tb=E.F85_TEXTBOOK.density||'';
  ok('1.1 教材依据仍是人教版 2024 八上 6.3，且明确排水法／不规则小石块',
    /6\.3/.test(tb)&&/排水|浸没|V2|小石块/.test(tb),tb.slice(0,120));
  ok('1.2 内核 solidSteps 四步齐全，每步都有 stoneU／levelAt／from／label',
    ['m','V1','V2','calc'].every(k=>{
      const s=E.DENSITY_MEASURE_VIEW.solidSteps[k];
      return s&&typeof s.stoneU==='number'&&s.levelAt!==undefined&&s.from&&s.label;
    }));
  ok('1.3 等效边长只写在规则帧，不进 solve／ρ 的算式',
    eng.includes('const cubeSide=brine?null:f85(Math.cbrt(Math.max(0.1,Vv)),2)')
    &&eng.includes('rho=f85(m/Math.max(1,Vv),3)')
    &&!/rho=f85\([^)]*cubeSide/.test(eng));
  ok('1.4 元件层不再把小石块画成圆形，改成方形块组',
    !el.includes('<circle data-e85-stone')&&/data-e85-stone="1"[^]*?<rect/.test(el)
    &&el.includes('data-e85-stone-u'));
  ok('1.5 元件层不再用旧的「从烧杯横飞到量筒」插值 MO.stoneY',
    !/MO\.stoneY/.test(el.slice(el.indexOf('function densityRigPaint'),el.indexOf("registerElement('densityRig'"))));
  ok('1.6 画法只读 rig 的 stoneU／levelAt，四步状态由内核一份帧给',
    /const R=\(MO&&MO\.rig\)\|\|F\.rig\|\|null/.test(el)
    &&/const lvNow=brine\?\(MO\?MO\.fill\*100:\(F\.V\|\|50\)\):\(R\?R\.levelAt:\(F\.V\|\|50\)\)/.test(el));
  ok('1.7 等效边长卡写明「边长只作对照，不参与 ρ=m/V」「教材仍用排水法」',
    el.includes('教材仍用排水法 V=V2−V1，边长只作对照，不参与 ρ=m/V'));
  ok('1.8 宿主运动条提示按当前教材步骤给，宿主不写死四步文案',
    host.includes("p.sample==='stone'\n        ?E.DENSITY_MEASURE_VIEW.solidSteps[E.densityMeasureParams(p).step].label")
    &&host.includes('看盐水倒进量筒液面上升'));
  ok('1.9 四份交付重打包内联了新画法与四步规则帧，零外链',
    ['力学实验台.html','物理-质量与密度.html','力学-力与测量.html'].every(f=>{
      const s=fs.readFileSync(path.join(HERE,f),'utf8');
      return s.includes('data-e85-cube-card')&&s.includes('solidSteps')
        &&s.includes('data-e85-thread')&&!/<script[^>]+src=/.test(s);
    }));

  /* ---------- 二、内核四步规则帧与过程帧 ---------- */
  const SS=['m','V1','V2','calc'];
  const FS=SS.map(s=>E.densityMeasureFrame({sample:'stone',step:s}));
  ok('2.1 四步 stoneU 依次 0／1／2／2：天平上 → 量筒外 → 细线浸没 → 保持浸没',
    FS.map(F=>F.rig.stoneU).join(',')==='0,1,2,2',FS.map(F=>F.rig.stoneU).join(','));
  ok('2.2 四步液面依次 0／V1(40)／V2(60)／60 mL，不再四步同一条液面',
    FS.map(F=>F.rig.levelAt).join(',')==='0,40,60,60',FS.map(F=>F.rig.levelAt).join(','));
  ok('2.3 细线与 V1 标记只在浸没／算 ρ 两步出现，称质量与读 V1 时没有',
    FS.map(F=>[F.rig.thread,F.rig.showV1Mark].join('/')).join(',')==='false/false,false/false,true/true,true/true');
  ok('2.4 等效边长卡只在④算 ρ 高亮，且四步 label 各不相同',
    FS.map(F=>F.rig.showCube?1:0).join(',')==='0,0,0,1'
    &&new Set(FS.map(F=>F.rig.label)).size===4);
  ok('2.5 a=∛V≈2.71 cm、a³≈V，但 ρ 仍是 m/(V2−V1)=2.7，边长不参与密度',
    Math.abs(FS[0].rig.cubeSide-2.71)<0.02&&Math.abs(FS[0].rig.cubeV-20)<0.2
    &&FS.every(F=>F.rho===2.7)&&FS[0].statusText.includes('V2−V1=60−40=20'));
  const MO=SS.map(s=>E.f85motionFrame('densityMeasure',{sample:'stone',step:s},E.f85motionDuration('densityMeasure',{})));
  ok('2.6 四步过程帧跑到终态与静止帧 rig 关键字段逐字相同（动画不另造一套画面）',
    SS.every((s,i)=>rigNum(MO[i].motion.rig)===rigNum(FS[i].rig)));
  const mid=E.f85motionFrame('densityMeasure',{sample:'stone',step:'V2'},1.5).motion;
  ok('2.7 ③细线浸没的中间帧：石块在 1→2 之间下降、液面在 40→60 之间升、细线全程在',
    mid.rig.stoneU>1&&mid.rig.stoneU<2&&mid.rig.levelAt>40&&mid.rig.levelAt<60
    &&mid.rig.thread===true&&mid.rig.showV1Mark===true&&mid.fill>0.4&&mid.fill<0.6,
    JSON.stringify(mid.rig));
  const midM=E.f85motionFrame('densityMeasure',{sample:'stone',step:'m'},1.5).motion;
  ok('2.8 ①称质量的中间帧：石块从量筒外移向天平、液面为 0、没有细线',
    midM.rig.stoneU>0&&midM.rig.stoneU<1&&midM.rig.levelAt===0&&midM.rig.thread===false&&midM.fill===0);
  const midV1=E.f85motionFrame('densityMeasure',{sample:'stone',step:'V1'},1.5).motion;
  ok('2.9 ②读 V1 的中间帧：石块在量筒外不动，只有液面从 0 升到 40',
    midV1.rig.stoneU===1&&midV1.rig.levelAt>0&&midV1.rig.levelAt<40
    &&midV1.rig.thread===false&&midV1.rig.showV1Mark===false);
  const B=E.f85motionFrame('densityMeasure',{},1.2).motion;
  ok('2.10 盐水老动效零退化：仍给 fill／stoneY，不挂固体 rig',
    B.fill>0&&B.fill<0.5&&B.stoneY>0&&B.stoneY<1&&!B.rig);
  ok('2.11 俯视只改 V2 读数与 ρ，不改四步器材状态（器材状态与误差项解耦）',
    E.densityMeasureFrame({sample:'stone',step:'V2',eye:'above'}).rig.stoneU===2
    &&E.densityMeasureFrame({sample:'stone',step:'V2',eye:'above'}).rig.levelAt===62
    &&E.densityMeasureFrame({sample:'stone',step:'V2',eye:'above'}).rho!==2.7);

  /* ---------- 三、浏览器：四步画面、真人真点、动效 ---------- */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
  await go(p,'density');
  const brine=await grab(p);
  ok('3.1 默认盐水页没有方形石块、细线、V1 标记和边长卡（不串台）',
    brine.sample==='brine'&&!brine.stone&&!brine.thread&&!brine.v1Mark&&!brine.cubeCard
    &&brine.level[2]===80&&brine.level[3]===140,JSON.stringify({sample:brine.sample,level:brine.level}));
  await sel(p,'sample','stone');
  const shots={};
  for(const s of SS){await sel(p,'step',s);shots[s]=await grab(p)}
  ok('3.2 切到小石块后四步步骤条与步骤提示同源，且提示文字各不相同',
    SS.every(s=>shots[s].label.includes(['①','②','③','④'][SS.indexOf(s)]))
    &&new Set(SS.map(s=>shots[s].label)).size===4
    &&SS.every(s=>shots[s].steps.filter(x=>x.endsWith(':1')).length===1));
  ok('3.3 石块真画成方形：正面是等边 rect，且带 3D 顶／侧面',
    SS.every(s=>shots[s].stoneTag==='g'&&shots[s].stoneRect&&shots[s].stoneRect[2]===32&&shots[s].stoneRect[3]===32)
    &&SS.every(s=>shots[s].stone[2]===40&&shots[s].stone[3]===40),JSON.stringify(shots.m.stone));
  ok('3.4 四步石块位置真的不同：天平上 → 量筒外 → 量筒内（原来恒 [245,300,40,40]）',
    shots.m.stone[0]===544&&shots.V1.stone[0]===684&&shots.V2.stone[0]===787
    &&shots.V2.stone[0]===shots.calc.stone[0]
    &&SS.every(s=>shots[s].stoneU===String(FS[SS.indexOf(s)].rig.stoneU)),
    SS.map(s=>s+':'+shots[s].stone.join(',')).join(' / '));
  ok('3.5 四步液面真的不同：0／V1(112px)／V2(168px)／V2，且挂在量筒内',
    shots.m.level[3]===0&&shots.V1.level[3]===112&&shots.V2.level[3]===168
    &&shots.calc.level[3]===168
    &&SS.every(s=>shots[s].levelAt===String(FS[SS.indexOf(s)].rig.levelAt)),
    SS.map(s=>s+':'+shots[s].level.join(',')).join(' / '));
  ok('3.6 ③／④ 石块完全浸没：细线在、浸没标记为 1、石块整体在量筒内且顶低于液面',
    ['V2','calc'].every(s=>{
      const g=shots[s],cy=g.cylinder,lv=g.level;
      return g.thread&&g.immersed==='1'&&g.stone[0]>=cy[0]&&g.stone[0]+g.stone[2]<=cy[0]+cy[2]
        &&g.stone[1]>lv[1]&&g.stone[1]+g.stone[3]<=cy[1]+cy[3];
    }),JSON.stringify({V2:shots.V2.stone,calc:shots.calc.stone,level:shots.V2.level}));
  ok('3.7 ①／② 不该有细线、V1 虚线和浸没标记',
    ['m','V1'].every(s=>!shots[s].thread&&!shots[s].v1Mark&&shots[s].immersed==='0'));
  const v1y=await p.evaluate(()=>{
    const n=document.querySelector('#board [data-e85-v1-line]');
    return n?+n.getAttribute('y1'):null;
  });
  ok('3.8 V1 起始液面线只在③／④出现，标 40 mL 且画在 40 mL 刻度高度、不进量筒',
    !shots.m.v1Mark&&!shots.V1.v1Mark&&shots.V2.v1Mark&&shots.calc.v1Mark
    &&shots.V2.v1==='40'&&Math.abs(v1y-308)<2&&shots.V2.v1Mark[0]+shots.V2.v1Mark[2]<=763,
    JSON.stringify({v1y,mark:shots.V2.v1Mark}));
  ok('3.9 等效边长卡四步都在，只在④高亮，a=2.71 cm 且写明边长不参与 ρ',
    SS.every(s=>shots[s].cubeCard&&shots[s].cubeSide==='2.71'
      &&shots[s].cubeText.includes('不参与 ρ=m/V')&&shots[s].cubeText.includes('排水法'))
    &&shots.m.cubeHi==='0'&&shots.calc.cubeHi==='1'
    &&shots.calc.cubeText.includes('2.71'));
  ok('3.9b 等效边长数值只在④算 ρ 写出来，前三步不提前给；④高亮真的改了边框',
    !shots.m.cubeText.includes('2.71')&&!shots.V1.cubeText.includes('2.71')
    &&!shots.V2.cubeText.includes('2.71')&&shots.calc.cubeText.includes('2.71')
    &&shots.m.cubeText.includes('测出 V 后再对照')
    &&shots.m.cubeStroke==='1.4'&&shots.calc.cubeStroke==='2.4');
  ok('3.9c ①称质量有天平托盘且方形石块坐在盘上，其余三步没有托盘',
    shots.m.pan&&!shots.V1.pan&&!shots.V2.pan&&!shots.calc.pan
    &&Math.abs(shots.m.stone[1]+shots.m.stone[3]-176)<1
    &&shots.m.panPath&&shots.m.panPath[1]===176&&shots.m.panPath[1]+shots.m.panPath[3]<=200,
    JSON.stringify({pan:shots.m.pan,panPath:shots.m.panPath,stone:shots.m.stone}));
  ok('3.9d 烧杯标注按四步换，①写「还没倒进量筒」，不再一步到底同一句',
    shots.m.beakerText.includes('水（还没倒进量筒）')&&!shots.m.beakerText.includes('正在往量筒里倒水')
    &&shots.V1.beakerText.includes('正在往量筒里倒水')&&!shots.V1.beakerText.includes('还没倒进量筒')
    &&shots.V2.beakerText.includes('水已倒入量筒')&&!shots.V2.beakerText.includes('正在往量筒里倒水'));
  ok('3.9e 烧杯水位随倒水量下降，量筒液面同时升：不是一直画成满杯',
    shots.m.waterY===240&&shots.V1.waterY===266&&shots.V2.waterY===290
    &&shots.m.level[3]<shots.V1.level[3]&&shots.V1.level[3]<shots.V2.level[3],
    SS.map(s=>s+':'+shots[s].waterY+'/'+shots[s].level[3]).join(' '));
  ok('3.10 运动条提示按当前教材步骤给，盐水仍是「液面上升」那条',
    SS.every(s=>shots[s].hint===FS[SS.indexOf(s)].rig.label)
    &&brine.hint.includes('液面上升'),SS.map(s=>s+':'+shots[s].hint.slice(0,12)).join(' / '));
  ok('3.11 四步课本读数一致且不被画法带跑，读数区不冒 cubeSide 等内部参数',
    SS.every(s=>shots[s].readout===shots.m.readout)
    &&/54/.test(shots.m.readout)&&/20/.test(shots.m.readout)&&/2\.7/.test(shots.m.readout)
    &&SS.every(s=>!/cubeSide|stoneU|levelAt/.test(shots[s].readout))
    &&shots.V2.status.includes('V2−V1=60−40=20 cm³'));

  /* 画面里的步骤条要真人真点，且和控件、状态栏、读数区同源 */
  await sel(p,'step','m');
  await p.click('#board [data-e85-step="V2"]');
  await p.waitForTimeout(220);
  const clicked=await grab(p);
  ok('3.12 真人点画面「③ 浸没读 V2」步骤条：控件、石块、细线、液面、提示一起换过去',
    clicked.step==='V2'&&clicked.steps.some(x=>x==='V2:1')&&clicked.stone[0]===787
    &&!!clicked.thread&&clicked.level[3]===168&&clicked.hint===FS[2].rig.label,
    JSON.stringify({step:clicked.step,stone:clicked.stone,level:clicked.level}));

  /* ③的动效：石块沿细线下降 + 液面上升，不再从烧杯横飞 */
  await p.click('#motionBtn');
  await p.waitForTimeout(620);const m1=await grab(p);
  await p.waitForTimeout(700);const m2=await grab(p);
  ok('3.13 点「开始实验」后石块沿细线从量筒外降到量筒内、液面同时升，两个时刻连续变化',
    +m1.motion>0&&+m2.motion>+m1.motion
    &&m1.stone[0]>684&&m1.stone[0]<787&&m2.stone[0]>m1.stone[0]
    &&m2.level[3]>m1.level[3]&&m1.thread&&m2.thread
    &&+m2.fill>+m1.fill,
    JSON.stringify({s1:m1.stone,s2:m2.stone,l1:m1.level,l2:m2.level,f1:m1.fill,f2:m2.fill}));
  ok('3.14 动效期间课本读数、状态栏原样，视线与量筒读数仍是终态 V2',
    m1.readout===clicked.readout&&m1.status===clicked.status
    &&m2.readout===clicked.readout&&m2.status===clicked.status);
  await p.waitForTimeout(2200);const done=await grab(p);
  ok('3.15 动效跑完与静止帧同一套器材状态（石块／液面／细线／V1 标记逐字相同）',
    done.stone.join(',')===clicked.stone.join(',')&&done.level.join(',')===clicked.level.join(',')
    &&!!done.thread&&!!done.v1Mark&&done.btn.includes('再做一次'));

  /* 反例与零退化 */
  await go(p,'density');await sel(p,'sample','stone');await sel(p,'step','V1');
  await p.click('#motionBtn');await p.waitForTimeout(650);const v1m=await grab(p);
  ok('3.16 ②读 V1 的动效只让液面升，石块留在量筒外且没有细线',
    v1m.stone[0]===684&&!v1m.thread&&v1m.level[3]>0&&v1m.level[3]<112);
  await go(p,'density');await p.click('#motionBtn');await p.waitForTimeout(650);
  const bm=await grab(p);
  ok('3.17 盐水动效零退化：液面照旧上升，画面不冒方形石块／细线／边长卡',
    bm.sample==='brine'&&!bm.stone&&!bm.thread&&!bm.cubeCard
    &&bm.level[3]>0&&bm.level[3]<140&&+bm.fill>0);
  await go(p,'density');await sel(p,'sample','stone');await sel(p,'step','V2');
  await sel(p,'eye','above');
  const bad=await grab(p);
  ok('3.18 俯视反例：读数与现象卡变红，但四步器材状态（方形石块、细线、浸没）不变',
    bad.cardTone==='#fdba74'&&bad.stone[0]===787&&!!bad.thread&&bad.immersed==='1'
    &&bad.status.includes('俯视'));
  await sel(p,'eye','level');await sel(p,'sample','brine');
  const back=await grab(p);
  ok('3.19 换回盐水后石块／V1 标记／边长卡／细线全部消失，不串台',
    back.sample==='brine'&&!back.stone&&!back.v1Mark&&!back.cubeCard&&!back.thread);

  /* 放大复核：文字与器材不越 960×600，且互不压 */
  const over=shots.V2.texts.filter(x=>x.b&&(x.b[0]<0||x.b[1]<0||x.b[0]+x.b[2]>960||x.b[1]+x.b[3]>600));
  const card=shots.calc.cubeCard,st=shots.m.stone,lb=shots.V2.v1Mark;
  ok('3.20 放大复核：所有文字都在 960×600 画布内',
    over.length===0,over.map(x=>x.t+':'+x.b).join(' / ').slice(0,300));
  const hit=(a,c)=>a&&c&&a[0]<c[0]+c[2]&&c[0]<a[0]+a[2]&&a[1]<c[1]+c[3]&&c[1]<a[1]+a[3];
  ok('3.21 放大复核：边长卡不压烧杯／现象卡／状态栏，天平上的石块不压读数牌与步骤条',
    card[0]===24&&card[1]===400&&card[1]+card[3]<496
    &&!hit(card,[160,180,210,200])&&!hit(card,[440,330,236,124])
    &&st[1]>96&&st[1]+st[3]<200
    &&!hit(lb,shots.V2.stone)&&!hit(card,lb),
    JSON.stringify({card,st,lb,stoneV2:shots.V2.stone}));

  /* 主题单文件、手机端、做中学闭环 */
  await p.goto(single+'?exp=density');await p.waitForTimeout(340);
  await sel(p,'sample','stone');await sel(p,'step','V2');
  const sg=await grab(p);
  ok('3.22 主题单文件「物理-质量与密度.html」密度页四步同源：方形石块、细线、边长卡都在',
    sg.step==='V2'&&sg.stoneTag==='g'&&sg.stone[0]===787&&!!sg.thread&&!!sg.cubeCard);
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);
  const mob=await p.evaluate(()=>({w:document.documentElement.scrollWidth,
    board:!!document.querySelector('#board [data-e85-density]'),
    ctl:!!document.querySelector('#controls [data-key]'),
    btn:!!document.querySelector('#motionBtn')}));
  ok('3.23 390px 手机端：无横向溢出、装置／控件／运动按钮都在',
    mob.w<=390&&mob.board&&mob.ctl&&mob.btn,JSON.stringify(mob));
  await p.setViewportSize({width:1440,height:1000});
  await go(p,'density');
  const core=await p.evaluate(()=>({
    guess:!!document.querySelector('#inquirySteps .step-guess input'),
    record:!!document.querySelector('#recordBtn')||/记录/.test(document.querySelector('#inquirySteps').textContent),
    conclusion:!!document.querySelector('#conclusionInput')||/结论/.test(document.querySelector('#inquirySteps').textContent)}));
  ok('3.24 做中学闭环没被改坏：先猜、记录、写结论三格都在',
    core.guess&&core.record&&core.conclusion,JSON.stringify(core));
  ok('3.25 全程 0 页面错误 / 0 控制台错误',errs.length===0,errs.join(' | ').slice(0,300));
  await b.close();
  console.log('\n结果：'+(fail===0?'ALL PASS  ':'FAILED  ')+pass+' PASS / '+fail+' FAIL');
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
