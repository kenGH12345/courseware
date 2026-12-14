/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第九十二节专项：12.3 探究定滑轮和动滑轮的特点 / 12.4 使用动滑轮是否省功
 * 起因：ken哥 发两张目录「还没做」截图说「做这2个实验按教材验收实验 严格遵守产品，技术规范 要动起来」。
 * 实测摸底：目录两条是 .item.todo 静态说明卡，点开没有实验页；力学只有「滑轮组的机械效率」一课
 * 给绕线 n 与 η，没有三组装置对照，也没有甲乙两次做功比较。
 * 教材依据：〔教材配套课件／教案／同步练习·中，多来源一致〕12.3 器材铁架台／定滑轮／动滑轮／
 * 细线／钩码／刻度尺／弹簧测力计，三组装置量 G、F、方向、h、s，换钩码个数重复；
 * 12.4 甲 W1=Gh、乙 W2=Fs（s=2h），比较得「不省功」。〔本项目工程判断·弱〕摩擦、轮重、
 * 像素与轮转角是课堂示意量，不是教材实测数据。
 */
const {chromium}=require('playwright');
const I123=require('./_test_i123_bridge.cjs');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const E=require('../mechanics-engine.js');
const HERE=__PROJECT_DIR__;
const file=pathToFileURL(path.join(HERE,'力学实验台.html')).href;
const single=pathToFileURL(path.join(HERE,'力学-简单机械.html')).href;
const toc=pathToFileURL(path.join(HERE,'初中物理实验室.html')).href;
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const host=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const dir=fs.readFileSync(path.join(HERE,'初中物理实验室.html'),'utf8');
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,500):''))}};
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(340)};
const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(190);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(190)};
const grab=p=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),at=(n,a)=>n?n.getAttribute(a):null;
  const bb=n=>{if(!n)return null;const r=n.getBBox();return [+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};
  const root=q('#board [data-e92-feature]')||q('#board [data-e92-work]');
  return {kind:root?root.getAttribute('data-e92-feature')!==null?'feature':'work':null,
    rig:at(root,'data-e92-rig'),step:at(root,'data-e92-step'),mode:at(root,'data-e92-mode'),
    liftU:at(root,'data-e92-lift-u'),motion:at(root,'data-e92-motion'),
    g:at(root,'data-e92-g'),f:at(root,'data-e92-f'),h:at(root,'data-e92-h'),s:at(root,'data-e92-s'),
    n:at(root,'data-e92-n'),dir:at(root,'data-e92-dir'),
    w1:at(root,'data-e92-w1'),w2:at(root,'data-e92-w2'),extra:at(root,'data-e92-extra'),
    hook:bb(q('#board [data-e92-hook]')),scale:bb(q('#board [data-e92-scale]')),
    wheel:bb(q('#board [data-e92-wheel]')||q('#board [data-e92-b-wheel]')),
    rope:q('#board [data-e92-rope]')?.getAttribute('d')||q('#board [data-e92-b-rope]')?.getAttribute('d')||'',
    hookLine:!!q('#board [data-e92-hook-line],[data-e92-b-hook-line]'),
    rulers:document.querySelectorAll('#board [data-e92-ruler]').length,
    table:!!q('#board [data-e92-table]'),tableText:q('#board [data-e92-table]')?.textContent||'',
    readText:q('#board [data-e92-read]')?.textContent||'',
    workCard:at(q('#board [data-e92-work-card]'),'data-e92-calc-on'),
    workText:q('#board [data-e92-work-card]')?.textContent||'',
    workTexts:[...document.querySelectorAll('#board [data-e92-work-card] text')]
      .map(n=>({t:n.textContent,b:bb(n)})),
    aOn:at(q('#board [data-e92-a]'),'data-e92-on'),bOn:at(q('#board [data-e92-b]'),'data-e92-on'),
    label:q('#board [data-e92-rig-label]')?.textContent||'',
    steps:[...document.querySelectorAll('#board [data-e85-step]')].map(n=>n.getAttribute('data-e85-step')+':'+n.getAttribute('data-e85-step-on')),
    hint:q('#motionHint')?.textContent||'',status:q('#status')?.textContent||'',
    readout:q('#readout')?.textContent||'',btn:q('#motionBtn')?.textContent||'',
    ctl:[...document.querySelectorAll('#controls select,#controls input')].map(n=>n.getAttribute('data-key')),
    nan:/NaN|undefined/.test(q('#board')?.innerHTML||''),
    /* #board 本身就是 <svg>，写 '#board svg text' 会恒为空数组，
       让 3.18 的文字越界判据空跑；改尺子为 '#board text' 才是真量。 */
    texts:[...document.querySelectorAll('#board text')].map(n=>({t:n.textContent,b:bb(n)})),
    cards:[...document.querySelectorAll('#board [data-e92-work-card] rect,#board [data-e92-ask] rect')].map(n=>bb(n)),
    html:q('#board')?.innerHTML||''};
});
const rigNum=R=>[R.step,R.pulleyMode||R.mode,R.liftU,R.showScale,R.showTable,
  R.showW1,R.showW2,R.showCalc,R.tool].join('|');
(async()=>{
  /* ---------- 一、教材依据与 MVC／配置化分层 ---------- */
  ok('1.1 两条教材依据写进内核，且标出栏目、器材、记录量与结论',
    /12\.3/.test(E.F92_TEXTBOOK.feature)&&/竖直匀速/.test(E.F92_TEXTBOOK.feature)
    &&/s=2h/.test(E.F92_TEXTBOOK.feature)&&/W1=Gh/.test(E.F92_TEXTBOOK.work)
    &&/W2=Fs/.test(E.F92_TEXTBOOK.work)&&/不省功/.test(E.F92_TEXTBOOK.work));
  ok('1.2 两套教材配置都在内核：三组装置／三种钩码重／四步动作／甲乙四步',
    Object.keys(E.PULLEY_FEATURE_VIEW.rigs).length===3&&E.PULLEY_FEATURE_VIEW.loads.length===3
    &&Object.keys(E.PULLEY_FEATURE_VIEW.steps).length===4
    &&Object.keys(E.WORK_PULLEY_VIEW.steps).length===4
    &&E.PULLEY_FEATURE_VIEW.demo==='课堂示意，不是教材给的实测数据');
  ok('1.3 元件层只加两行注册，实验台页与自由搭建共用同一份画法',
    (el.match(/registerElement\('(pulleyFeatureRig|workPulleyRig)'/g)||[]).length===2
    &&el.includes('pulleyFeatureRigPaint,workPulleyRigPaint')
    &&/pulleyFeatureRig[\s\S]{0,500}absoluteLayout:true/.test(el));
  ok('1.4 宿主两条 EXPS 各用 motion／frameOf／viewOf 三行接已有逐帧层',
    (host.match(/frameOf:\(p,m\)=>m\?E\.f92motionFrame\('(pulleyFeature|workPulley)',p,m\.u\):null/g)||[]).length===2
    &&/viewOf:\(p,sol,m,frame\)=>\(\{pf:\{frame:frame\|\|sol\.values\}\}\)/.test(host)
    &&/viewOf:\(p,sol,m,frame\)=>\(\{wp:\{frame:frame\|\|sol\.values\}\}\)/.test(host)
    &&(host.match(/duration:p=>E\.f92motionDuration\('(pulleyFeature|workPulley)'\)/g)||[]).length===2);
  ok('1.5 做中学闭环配置化：两条记录表别名、两条猜想、两条结论提示、两条结论闸门',
    host.includes('EXP_KINDS.pulleyFeature=')&&host.includes('EXP_KINDS.workPulley=')
    &&host.includes("pulleyFeature:'g41',workPulley:'g42'")
    &&/g41:\{q:/.test(host)&&/g42:\{q:/.test(host)
    &&host.includes("pulleyFeature:'三组装置各记一组")&&host.includes("workPulley:'甲、乙两次都记下")
    &&host.includes("if(kind==='pulleyFeature')return E.pulleyFeatureConclusionReady(rec)")
    &&host.includes("if(kind==='workPulley')return E.workPulleyConclusionReady(rec)"));
  ok('1.6 目录归位：两条新 E 表映射、12.3／12.4 待补清空、badge 71、页脚证据分级',
    dir.includes("pulleyFeature:{n:'探究定滑轮和动滑轮的特点'")&&dir.includes("workPulley:{n:'使用动滑轮是否省功'")
    &&/12\.3',n:'滑轮'[^\n]*e:\['pulleyFeature','pulley','inclineEff'\],gap:\[\]/.test(dir)
    &&/12\.4',n:'机械效率'[^\n]*e:\['workPulley'\],gap:\[\]/.test(dir)
    &&dir.includes('125 个实验 · 点目录直接进实验台')
    &&dir.includes('待补演示由 56 条减到 54 条'));
  ok('1.7 十份交付重打包内联两套画法与两份规则帧，零外链',
    ['力学实验台.html','力学-简单机械.html','物理-质量与密度.html'].every(f=>{
      const s=fs.readFileSync(path.join(HERE,f),'utf8');
      return s.includes('data-e92-feature')&&s.includes('data-e92-work')
        &&s.includes('F92_TEXTBOOK')&&!/<script[^>]+src=/.test(s);
    }));
  ok('1.8 构建口径与主题分组同步：74 个实验／69 种器材／machine 8 个实验',
    fs.readFileSync(path.join(HERE,'_build_mechanics.js'),'utf8').includes('全部 74 个实验、全部 69 种器材')
    &&host.includes("exps:['kinetic','energySkate','springDrop','lever','pulleyFeature','workPulley','pulley','inclineEff']"));

  /* ---------- 二、内核规则帧与过程帧 ---------- */
  const RIGS=['direct','fixed','moving'];
  const FS=RIGS.map(r=>E.pulleyFeatureFrame({rig:r,step:'compare'}));
  ok('2.1 三组装置按教材给 F／s／方向／承重绳段，与绳长守恒同源',
    FS.map(F=>[F.F,F.s,F.dir,F.n].join('/')).join(' ')==='2/10/向上/1 2.1/10/向下/1 1.2/20/向上/2',
    FS.map(F=>[F.F,F.s,F.dir,F.n].join('/')).join(' '));
  ok('2.2 换钩码个数时 F 跟随、h 不变、s 仍按 n 倍，摩擦与轮重只是示意',
    [4,6].every(g=>{
      const a=E.pulleyFeatureFrame({rig:'moving',load:g}),b=E.pulleyFeatureFrame({rig:'fixed',load:g});
      return a.F===Math.round(((g+0.2)/2+0.1)*100)/100&&b.F===g+0.1&&a.h===10&&a.s===20;
    }));
  const STEPS=['weigh','lift','distance','compare'];
  const PS=STEPS.map(s=>E.pulleyFeatureFrame({rig:'moving',step:s}));
  ok('2.3 12.3 四步器材状态不同：称重力空钩码／匀速拉动升 h／加刻度尺／出对照表',
    PS.map(F=>F.rig.liftU).join(',')==='0,1,1,1'
    &&PS.map(F=>F.rig.showScale?1:0).join(',')==='0,0,1,1'
    &&PS.map(F=>F.rig.showTable?1:0).join(',')==='0,0,0,1'
    &&new Set(PS.map(F=>F.rig.tool)).size===4);
  const PM=STEPS.map(s=>E.f92motionFrame('pulleyFeature',{rig:'moving',step:s},3.6));
  ok('2.4 四步过程帧跑到终态与静止帧 rig 关键字段逐字相同',
    STEPS.every((s,i)=>rigNum(PM[i].motion.rig)===rigNum(PS[i].rig)
      &&PM[i].motion.liftU===PS[i].rig.liftU));
  /* 修「运行实验不动了」：旧 from.liftU 除②外都等于终态，动画从终点播到终点，
     按钮变「■ 停止」、进度在涨，画面却一字不动。 */
  ok('2.4b 动画起点不许等于终点：可动步骤从 liftU=0 播到终态，静态步骤 canRun=false',
    ['pulleyFeature','workPulley'].every(k=>{
      const ss=k==='pulleyFeature'?STEPS:['direct','moving','calc','compare'],
        fn=k==='pulleyFeature'?E.pulleyFeatureFrame:E.workPulleyFrame;
      return ss.every(s=>{
        const F=fn({step:s}),R=F.rig,mid=E.f92motionFrame(k,{step:s},1.2).motion;
        return R.from.liftU===0&&(R.canRun?R.liftU===1:true)
          &&(R.canRun?mid.liftU>0&&mid.liftU<1:true)
          &&mid.rig.canRun===R.canRun;
      });
    })
    &&E.pulleyFeatureFrame({step:'weigh'}).rig.canRun===false
    &&E.workPulleyFrame({step:'calc'}).rig.canRun===false
    &&E.workPulleyFrame({step:'direct'}).rig.canRun===true);
  const mid=E.f92motionFrame('pulleyFeature',{rig:'moving',step:'lift'},1.5).motion;
  ok('2.5 ②匀速拉动的中间帧：钩码升高进度在 0→1 之间、轮转角按绳端累计弧长递增',
    mid.liftU>0&&mid.liftU<1&&mid.ropeAng>0&&mid.ropeAng<180&&mid.rig.liftU===mid.liftU,
    JSON.stringify({u:mid.liftU,ang:mid.ropeAng}));
  const W=E.workPulleyFrame({step:'compare'});
  ok('2.6 12.4 两次做功贴教材样例：W1=0.2 J、W2=0.24 J、W额=0.04 J、η≈83%',
    W.W1===0.2&&W.W2===0.24&&W.extra===0.04&&Math.abs(W.eta-0.833)<0.002&&W.noSave===true);
  const W6=E.workPulleyFrame({G:6,step:'calc'}),WH=E.workPulleyFrame({movingWeight:1.5,step:'calc'});
  ok('2.7 改钩码重／动滑轮重时 W1、W2、W额 都按同一份式子变，且始终不省功',
    W6.W1===0.6&&W6.W2>0.6&&WH.W2>0.24&&WH.extra>0.04
    &&W6.W2>W6.W1&&WH.W2>WH.W1);
  const WSTEPS=['direct','moving','calc','compare'];
  const WS=WSTEPS.map(s=>E.workPulleyFrame({step:s}));
  ok('2.8 12.4 四步器材状态：甲／乙／两幅都在，功卡按①→③分步出现，不提前印结论',
    WS.map(F=>F.rig.mode).join(',')==='direct,moving,both,both'
    /* 教材「把同样的钩码缓慢提升相同的高度」：甲乙终态都在 h，旧口径 0,1,1,1
       让甲停在低位、乙在高位，与副标题自相矛盾；按新语义等价迁移，比较符仍严格。 */
    &&WS.map(F=>F.rig.liftU).join(',')==='1,1,1,1'
    &&WS.map(F=>[F.rig.showW1,F.rig.showW2,F.rig.showCalc].map(x=>x?1:0).join('')).join(',')
      ==='000,100,111,111'
    &&WS[0].statusText.includes('先记这一组')&&!WS[0].statusText.includes('不省功')
    &&WS[3].statusText.includes('使用任何机械都不省功'));
  const WM=WSTEPS.map(s=>E.f92motionFrame('workPulley',{step:s},4.0));
  ok('2.9 12.4 四步过程帧终态与静止帧同态，②中间帧绳端走 2 倍、轮转角递增',
    WSTEPS.every((s,i)=>rigNum(WM[i].motion.rig)===rigNum(WS[i].rig))
    &&WM[1].motion.liftU===1&&WM[1].motion.ropeAng===180);
  ok('2.10 两条结论闸门都要多组数据才放行，不是「记一组就过」',
    !E.pulleyFeatureConclusionReady([{kind:'pulleyFeature',rig:'direct',G:2}])
    &&E.pulleyFeatureConclusionReady([
      {kind:'pulleyFeature',rig:'direct',G:2},{kind:'pulleyFeature',rig:'fixed',G:4},
      {kind:'pulleyFeature',rig:'moving',G:2}])
    &&!E.workPulleyConclusionReady([{kind:'workPulley',step:'direct',G:2}])
    &&E.workPulleyConclusionReady([
      {kind:'workPulley',step:'direct',G:2},{kind:'workPulley',step:'moving',G:4}]));
  ok('2.11 solve 两个 case 只把同一帧搬进读数区，不另算一套',
    E.solve('pulleyFeature',{rig:'moving'}).values.F===1.2
    &&E.solve('workPulley',{}).values.W2===0.24
    &&(eng.match(/case '(pulleyFeature|workPulley)':\{/g)||[]).length===2);

  /* ---------- 三、浏览器：两课四步、真人真点、动效 ---------- */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
  await go(p,'pulleyFeature');
  const a0=await grab(p);
  ok('3.1 默认落在 12.3 ①称重力：直接提升装置、钩码挂在测力计下、无滑轮无刻度尺',
    a0.kind==='feature'&&a0.rig==='direct'&&a0.step==='weigh'&&a0.liftU==='0'
    &&!a0.wheel&&a0.rulers===0&&a0.hook&&a0.scale&&a0.rope.includes('L 300')
    &&a0.g==='2'&&a0.f==='2'&&a0.n==='1',JSON.stringify({rig:a0.rig,rope:a0.rope}));
  const rigs={};
  for(const r of RIGS){await sel(p,'rig',r);await sel(p,'step','lift');rigs[r]=await grab(p)}
  ok('3.2 三组装置真的换了器材：轮的显隐与位置、绳绕法、钩码与测力计位置、n 和 s 同源',
    !rigs.direct.wheel&&!!rigs.fixed.wheel&&!!rigs.moving.wheel
    &&rigs.fixed.wheel[0]<rigs.moving.wheel[0]+1
    &&rigs.direct.hook[0]!==rigs.moving.hook[0]
    &&rigs.fixed.hook[1]!==rigs.moving.hook[1]
    &&rigs.moving.rope.includes(' A ')&&rigs.fixed.rope.includes(' A ')
    &&rigs.moving.hookLine&&!rigs.fixed.hookLine
    &&rigs.moving.n==='2'&&rigs.moving.s==='20'&&rigs.fixed.dir==='向下',
    JSON.stringify({d:rigs.direct.hook,f:rigs.fixed.hook,m:rigs.moving.hook,
      n:rigs.moving.n,s:rigs.moving.s}));
  /* 修「定滑轮显示有问题」反补的判据：绳不许在轮心高度横穿、绕轮弧不许被轮面盖住、
     拉力方向箭头不许穿过步骤条。修前实测 fixed 绳 `M 300 290 L 300 180 L 398 180
     A 22 22 0 0 1 442 180 L 442 310`，且轮画在绳之后把橙弧整段盖掉。 */
  await sel(p,'rig','fixed');await sel(p,'step','distance');
  const fx=await grab(p);
  const wire=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),B=n=>{const r=n.getBBox();
      return [+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};
    return {order:[...q('#board').querySelectorAll('[data-e92-wheel],[data-e92-rope]')]
      .map(n=>n.getAttribute('data-e92-wheel')?'wheel':'rope').join(','),
      wheel:B(q('#board [data-e92-wheel]')),arrow:B(q('#board [data-e92-force-arrow]')),
      steps:[...document.querySelectorAll('#board [data-e85-step]')].map(B)};
  });
  ok('3.2b 定滑轮按教材绕绳：钩码／测力计各在轮左右切点，无横穿段，橙弧不被轮面盖住',
    fx.rope==='M 398 290 L 398 180 A 22 22 0 0 1 442 180 L 442 310'
    &&Math.abs(fx.hook[0]+16-398)<0.6&&Math.abs(fx.scale[0]+11-442)<1
    &&wire.order==='wheel,rope'&&Math.abs(wire.wheel[0]-398)<0.6,
    JSON.stringify({rope:fx.rope,order:wire.order,hook:fx.hook,scale:fx.scale}));
  ok('3.2c 定滑轮拉力方向箭头不压步骤条',
    wire.arrow[1]>=100&&wire.steps.every(st=>
      wire.arrow[0]+wire.arrow[2]<st[0]||wire.arrow[0]>st[0]+st[2]
      ||wire.arrow[1]+wire.arrow[3]<st[1]||wire.arrow[1]>st[1]+st[3]),
    JSON.stringify({arrow:wire.arrow,steps:wire.steps}).slice(0,400));
  await sel(p,'rig','moving');await sel(p,'step','distance');
  const mv=await p.evaluate(()=>{
    const B=n=>{const r=n.getBBox();
      return [+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};
    return {order:[...document.querySelectorAll('#board [data-e92-wheel],#board [data-e92-rope]')]
      .map(n=>n.getAttribute('data-e92-wheel')?'wheel':'rope').join(','),
      rope:document.querySelector('#board [data-e92-rope]').getAttribute('d'),
      arrow:B(document.querySelector('#board [data-e92-force-arrow]')),
      labels:[...document.querySelectorAll('#board text')]
        .filter(n=>/^拉力 |^弹簧测力计$/.test(n.textContent)).map(n=>({t:n.textContent,b:B(n)})),
      steps:[...document.querySelectorAll('#board [data-e85-step]')].map(B)};
  });
  ok('3.2d 动滑轮同样轮先绳后，下半圆橙弧可见；向上箭头不穿步骤条',
    mv.order==='wheel,rope'&&mv.rope.includes(' A 22 22 0 0 0 ')
    &&mv.arrow[1]>=100&&mv.steps.every(st=>
      mv.arrow[0]+mv.arrow[2]<st[0]||mv.arrow[0]>st[0]+st[2]
      ||mv.arrow[1]+mv.arrow[3]<st[1]||mv.arrow[1]>st[1]+st[3])
    &&mv.labels.length===2&&(()=>{const [a,b]=mv.labels.map(x=>x.b);
      return a[0]+a[2]<b[0]||b[0]+b[2]<a[0]
        ||a[1]+a[3]<=b[1]||b[1]+b[3]<=a[1]})(),
    JSON.stringify(mv).slice(0,400));
  await sel(p,'rig','moving');
  const ps={};for(const s of STEPS){await sel(p,'step',s);ps[s]=await grab(p)}
  ok('3.3 12.3 四步画面真的不同：②钩码升 h、③出两把尺、④出三组对照表',
    ps.weigh.hook[1]>ps.lift.hook[1]&&ps.lift.rulers===0&&ps.distance.rulers===2
    &&ps.compare.rulers===2&&ps.compare.table&&!ps.distance.table
    &&ps.compare.tableText.includes('2.1')&&ps.compare.tableText.includes('1.2')
    &&ps.compare.tableText.includes('这里不印答案'));
  /* 判据侧修正：默认钩码重是 2 N，表格按当前钩码个数生成，不能拿 4 N 的 4.1 当期望值。
     这里改成先量 2 N 的等值，再换到 4 N 验「表格确实跟着换钩码个数变」。 */
  await sel(p,'load','4');await sel(p,'step','compare');
  const cmp4=await grab(p);
  ok('3.3b 换钩码个数后对照表跟着变：定滑轮 F=4.1 N、动滑轮 F=2.2 N，仍按同一份规则帧',
    cmp4.g==='4'&&cmp4.tableText.includes('4.1')&&cmp4.tableText.includes('2.2')
    &&cmp4.tableText.includes('20')&&cmp4.tableText.includes('这里不印答案'),
    cmp4.tableText.slice(0,220));
  await sel(p,'load','2');
  ok('3.4 状态栏按这一步给观察提示，①②不提前印三条特点，也不冒内部参数名',
    ps.lift.status.includes('竖直匀速拉动，示数稳定才读')
    &&!ps.lift.status.includes('使用定滑轮不省力')
    &&ps.compare.status.includes('这里不印答案')
    &&!/liftU|stoneU|cubeSide|undefined|NaN/.test(ps.compare.status+ps.compare.readout));
  /* 静态步骤运动按钮收起，提示改给「这一步做什么＋想看过程回哪一步」，
     不能拿旧「四步都含 tools」当期望值；比较仍然逐字严格、四条仍互不相同。 */
  ok('3.5 运动条提示按当前教材动作给，静态步骤给「回哪一步看过程」，不串场',
    STEPS.every(s=>{
      const F=E.pulleyFeatureFrame({rig:'moving',step:s});
      return F.rig.canRun
        ?ps[s].hint.includes(E.PULLEY_FEATURE_VIEW.tools[s])&&ps[s].hint.includes(F.rigName)
        :ps[s].hint.includes(E.PULLEY_FEATURE_VIEW.steps[s])
          &&ps[s].hint.includes('要看竖直匀速拉动过程');
    })
    &&STEPS.every(s=>ps[s].label.includes(E.PULLEY_FEATURE_VIEW.steps[s]))
    &&new Set(STEPS.map(s=>ps[s].hint)).size===4);
  ok('3.6 读数牌只给测量值不给现成结论',
    ps.lift.readText.includes('自己比一比 F 与 G')&&ps.lift.readText.includes('再比 s 与 h')
    &&!ps.lift.readText.includes('s = 2h'));
  await sel(p,'step','weigh');
  await p.click('#board [data-e85-step="compare"]');await p.waitForTimeout(220);
  const clicked=await grab(p);
  ok('3.7 真人点画面「④ 三组对照」步骤条：控件、高亮、表格、刻度尺、提示一起换过去',
    clicked.step==='compare'&&clicked.steps.some(x=>x==='compare:1')&&clicked.table
    &&clicked.rulers===2&&clicked.hint.includes('换钩码个数做三组对照'));
  await sel(p,'rig','moving');await sel(p,'step','lift');
  const before=await grab(p);
  await p.click('#motionBtn');await p.waitForTimeout(650);const m1=await grab(p);
  await p.waitForTimeout(700);const m2=await grab(p);
  /* 判据侧修正：动画语义是「从拉动起点播到这一帧的终态」，不是从终态继续往上升。
     所以点开始的第一帧钩码会回到低处（y 比静止终态大），随后两个时刻连续升高并收敛回终态。 */
  ok('3.8 点「开始实验」后从拉动起点播起：钩码连续升高、测力计走 s=2h、轮与绳一起动',
    +m1.motion>0&&+m2.motion>+m1.motion
    &&m1.hook[1]>before.hook[1]&&m2.hook[1]<m1.hook[1]&&m2.hook[1]>=before.hook[1]
    &&m1.scale[1]>m2.scale[1]&&+m1.liftU>0&&+m2.liftU>+m1.liftU,
    JSON.stringify({h:[before.hook[1],m1.hook[1],m2.hook[1]],
      sc:[before.scale[1],m1.scale[1],m2.scale[1]],u:[m1.liftU,m2.liftU]}));
  ok('3.9 动效期间课本读数与状态栏原样，读数区不冒内部参数名',
    m1.readout===before.readout&&m1.status===before.status
    &&m2.readout===before.readout&&m2.status===before.status
    &&!/liftU|ropeAng|duration/.test(m2.readout));
  await p.waitForTimeout(2600);const done=await grab(p);
  ok('3.10 动效跑完与静止帧同一套器材状态（钩码／测力计／轮／绳逐字相同）',
    done.hook.join(',')===before.hook.join(',')&&done.scale.join(',')===before.scale.join(',')
    &&done.wheel.join(',')===before.wheel.join(',')&&done.rope===before.rope
    &&done.btn.includes('再做一次'));

  /* 反假按钮：把两课所有「装置×步骤」组合逐个真点，有按钮就必须真的动 */
  const combos=async(exp,list,rigOf)=>{
    await go(p,exp);const out=[];
    for(const it of list){
      if(rigOf)await sel(p,'rig',rigOf(it));
      await sel(p,'step',it.step);
      const a=await grab(p);
      const bar=await p.evaluate(()=>({vis:getComputedStyle(document.querySelector('#motionBtn')).display!=='none',
        hint:document.querySelector('#motionHint').textContent}));
      let moved=null;
      if(bar.vis){
        await p.click('#motionBtn');await p.waitForTimeout(420);const mm=await grab(p);
        moved=['hook','scale','wheel','rope'].some(k=>JSON.stringify(a[k])!==JSON.stringify(mm[k]));
        await p.click('#motionBtn').catch(()=>{});await p.waitForTimeout(60);
      }
      out.push({rig:rigOf?rigOf(it):'',step:it.step,canRun:it.canRun,
        vis:bar.vis,moved,hint:bar.hint.slice(0,80)});
    }
    return out;
  };
  const cs=await combos('pulleyFeature',RIGS.flatMap(r=>STEPS.map(s=>
    ({rig:r,step:s,canRun:E.pulleyFeatureFrame({rig:r,step:s}).rig.canRun}))),x=>x.rig);
  ok('3.10b 12.3 全 12 组合无假按钮：有按钮＝画面真动，静态步骤＝按钮收起并给教材说明',
    cs.length===12&&cs.every(c=>c.canRun===c.vis&&(c.vis?c.moved:true)
      &&(c.vis||c.hint.includes('要看竖直匀速拉动过程'))),
    JSON.stringify(cs.filter(c=>c.vis&&!c.moved||c.canRun!==c.vis).slice(0,3)));

  await go(p,'workPulley');
  const ws={};for(const s of WSTEPS){await sel(p,'step',s);ws[s]=await grab(p)}
  ok('3.11 12.4 四步画面：甲／乙显隐、乙刻度尺到②才出现、功计算卡到③才出齐',
    ws.direct.aOn==='1'&&ws.direct.bOn==='0'&&ws.moving.aOn==='0'&&ws.moving.bOn==='1'
    &&ws.calc.aOn==='1'&&ws.calc.bOn==='1'
    &&ws.direct.rulers===1&&ws.moving.rulers===3
    &&ws.calc.workCard==='1'&&ws.direct.workCard==='0'
    &&ws.calc.workText.includes('W额')&&!ws.direct.workText.includes('W额'));
  ok('3.12 甲、乙算式与教材四个量同源，W1/W2/W额 按教材步骤出现在画面与读数区',
    ['direct','moving','calc','compare'].every(s=>
      ws[s].w1==='0.2'&&ws[s].w2==='0.24'&&ws[s].extra==='0.04'
      &&ws[s].readout.includes('0.2'))
    &&!ws.direct.readout.includes('0.24')&&!ws.direct.readout.includes('0.04')
    &&ws.moving.readout.includes('0.24')&&!ws.moving.readout.includes('0.04')
    &&['calc','compare'].every(s=>ws[s].readout.includes('0.24')&&ws[s].readout.includes('0.04'))
    &&ws.compare.html.includes('W1 = Gh = 2 × 0.1 = 0.2 J')
    &&ws.compare.html.includes('W2 = Fs = 1.2 × 0.2 = 0.24 J'),
    WSTEPS.map(s=>s+':'+ws[s].readout).join(' | ').slice(0,400));
  ok('3.13 状态栏按教材四步给，①不提前印「不省功」，④才给原因',
    ws.direct.status.includes('先记这一组')&&!ws.direct.status.includes('不省功')
    &&ws.compare.status.includes('使用任何机械都不省功')
    &&ws.compare.status.includes('动滑轮自重'));
  await sel(p,'step','moving');
  const wb=await grab(p);
  await p.click('#motionBtn');await p.waitForTimeout(680);const wm=await grab(p);
  await p.waitForTimeout(700);const wm2=await grab(p);
  ok('3.14 12.4 点「开始实验」真的动起来：钩码升、绳端按 2 倍走、轮转角变化，读数不变',
    +wm.motion>0&&+wm2.motion>+wm.motion
    &&wm2.hook[1]<wm.hook[1]&&wm2.scale[1]<wm.scale[1]
    &&wm2.wheel[1]<wm.wheel[1]&&wm.readout===wb.readout&&wm.status===wb.status,
    JSON.stringify({h:[wm.hook[1],wm2.hook[1]],sc:[wm.scale[1],wm2.scale[1]],wh:[wm.wheel[1],wm2.wheel[1]]}));
  const wc=await combos('workPulley',WSTEPS.map(s=>
    ({step:s,canRun:E.workPulleyFrame({step:s}).rig.canRun})));
  ok('3.14b 12.4 四步同样无假按钮：①②两次提升真动，③④按钮收起并给教材说明',
    wc.length===4&&wc.every(c=>c.canRun===c.vis&&(c.vis?c.moved:true)
      &&(c.vis||c.hint.includes('要看提升过程'))),
    JSON.stringify(wc).slice(0,500));
  await go(p,'workPulley');await sel(p,'G','6');await sel(p,'step','calc');
  await p.locator('#controls input[data-key="movingWeight"]').evaluate(n=>{
    n.value='1.5';n.dispatchEvent(new Event('input',{bubbles:true}));
  });await p.waitForTimeout(220);
  const heavy=await grab(p);
  ok('3.15 改钩码重与动滑轮重：W1、W2、W额 与画面算式、读数区同源更新',
    heavy.w1==='0.6'&&+heavy.w2>0.6&&+heavy.extra>0
    &&heavy.html.includes('W1 = Gh = 6 × 0.1 = 0.6 J')
    &&heavy.readout.includes('0.6'));

  /* 反例、放大复核、单文件、手机端 */
  await go(p,'pulleyFeature');const other=await grab(p);
  ok('3.16 反例：换到 12.3 不出现 12.4 的甲乙双装置与功卡，换回 12.4 也不串台',
    other.kind==='feature'&&!other.workCard&&!other.html.includes('data-e92-a="1"'));
  await go(p,'pulley');
  const old=await p.evaluate(()=>({exp:document.querySelector('#expTabs')?.textContent.trim().slice(0,20),
    hasE92:!!document.querySelector('#board [data-e92-feature],#board [data-e92-work]'),
    status:document.querySelector('#status')?.textContent.slice(0,60)}));
  ok('3.17 旧「滑轮组的机械效率」页零退化，不带新装置锚点',
    !old.hasE92&&/滑轮组|承重绳/.test(old.status),JSON.stringify(old));
  const over=ps.compare.texts.concat(ws.compare.texts).filter(x=>x.b&&(
    x.b[0]<0||x.b[1]<0||x.b[0]+x.b[2]>960||x.b[1]+x.b[3]>600));
  ok('3.18 放大复核：两课所有文字都在 960×600 画布内、无 NaN／undefined',
    over.length===0&&!ps.compare.nan&&!ws.compare.nan,
    over.map(x=>x.t+':'+x.b).join(' / ').slice(0,300));
  const cards=ws.compare.cards;
  ok('3.19 放大复核：功计算卡与提问卡不压状态栏（上沿 496）',
    cards.length===2&&cards.every(c=>c[1]+c[3]<=488),JSON.stringify(cards));
  /* 放大复核反补：③／④ 功卡每行文字都要落在卡内，不许越过提问卡左沿、不许压状态栏。
     修前一行文字宽 785.8 px（卡宽 440），末尾「多做的原因：动…」被提问卡盖住。 */
  ok('3.19b 放大复核：③④ 功计算卡折行后每行都在卡内，不压提问卡与状态栏',
    ['calc','compare'].every(st=>{
      const c=ws[st].cards[0],a=ws[st].cards[1],ts=ws[st].workTexts;
      return ts.length>=1&&ts.length<=2&&ts.every(t=>t.b[0]>=c[0]&&t.b[1]>=c[1]
        &&t.b[0]+t.b[2]<=c[0]+c[2]&&t.b[1]+t.b[3]<=c[1]+c[3]
        &&t.b[0]+t.b[2]<a[0]&&t.b[1]+t.b[3]<485)
        &&!/undefined|NaN/.test(ts.map(t=>t.t).join(''));
    }),JSON.stringify({c:ws.compare.cards,t:ws.compare.workTexts}).slice(0,400));
  await p.goto(single+'?exp=pulleyFeature');await p.waitForTimeout(360);
  await sel(p,'rig','fixed');await sel(p,'step','distance');
  const sg=await grab(p);
  ok('3.20 主题单文件「力学-简单机械.html」两课同源：定滑轮装置、两把尺、读数同源',
    sg.kind==='feature'&&sg.rig==='fixed'&&sg.wheel&&sg.rulers===2&&sg.dir==='向下');
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);
  const mob=await p.evaluate(()=>({w:document.documentElement.scrollWidth,
    board:!!document.querySelector('#board [data-e92-feature]'),
    ctl:!!document.querySelector('#controls [data-key]'),
    btn:!!document.querySelector('#motionBtn')}));
  ok('3.21 390px 手机端：无横向溢出、装置／控件／运动按钮都在',
    mob.w<=390&&mob.board&&mob.ctl&&mob.btn,JSON.stringify(mob));
  await p.setViewportSize({width:1440,height:1000});
  await go(p,'pulleyFeature');
  const core=await p.evaluate(()=>({
    guess:!!document.querySelector('#inquirySteps .step-guess input'),
    record:/记录/.test(document.querySelector('#inquirySteps').textContent),
    conclusion:/结论/.test(document.querySelector('#inquirySteps').textContent),
    wide:!!document.querySelector('#reportHost table')}));
  ok('3.22 做中学闭环没被改坏：先猜、记录、写结论三格都在',
    core.guess&&core.record&&core.conclusion,JSON.stringify(core));
  await p.goto(toc);await p.waitForTimeout(300);
  const tocState=await p.evaluate(()=>({badge:document.querySelector('#entryBadge').textContent,
    stats:document.querySelector('.stats').textContent}));
  ok('3.23 目录实测：125 个已做、0 条待补，两条演示不再是「还没做」卡',
    tocState.badge.includes('125')&&/还没做 0 条/.test(tocState.stats),
    JSON.stringify(tocState));
  ok('3.24 全程 0 页面错误 / 0 控制台错误',errs.length===0,errs.join(' | ').slice(0,300));
  await b.close();
  console.log('\n结果：'+(fail===0?'ALL PASS  ':'FAILED  ')+pass+' PASS / '+fail+' FAIL');
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
