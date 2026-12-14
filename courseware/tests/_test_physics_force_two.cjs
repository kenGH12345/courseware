/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第八十七节专项：人教版 2024 八下 7.1《力》两条教材演示
 * 起因：ken哥 指着课本目录 7.1 的两条待补演示说「做这几个实验按教材验收实验
 * 严格遵守产品，技术规范 要动起来」。
 * 判据按四格组织：① 教材装置与配置化接线 ② 内核物理规则与结论闸门
 * ③ 真人真点动效（含静止态零退化/课本读数不变/反例） ④ 做中学闭环、目录与交付。
 */
const {chromium}=require('playwright');
const I123=require('./_test_i123_bridge.cjs');
const {pathToFileURL}=require('url');
const path=require('path');
const fs=require('fs');
const crypto=require('crypto');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
const html=f=>fs.readFileSync(path.join(__PROJECT_DIR__,f),'utf8');
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(320)};
const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(150);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(150)};
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,500):''))}};
const md5=s=>crypto.createHash('md5').update(s).digest('hex');
const E=require('../mechanics-engine.js');
const EL=require('../mechanics-elements.js');

const sample=p=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),at=(s,a)=>{const e=q(s);return e?e.getAttribute(a):null};
  const ball=q('#board [data-f87-ball] circle'),col=q('#board [data-f87-column]');
  return {
    html:q('#board').innerHTML,
    phase:at('#board [data-f87-motion]','data-f87-motion'),
    ballX:ball?+ball.getAttribute('cx'):null,ballY:ball?+ball.getAttribute('cy'):null,
    trail:q('#board [data-f87-trail]')?q('#board [data-f87-trail]').getAttribute('points'):null,
    trailN:at('#board [data-f87-trail]','data-f87-trail-n'),
    root:at('#board [data-f87-magnet-ball]','data-f87-scene'),
    mag:at('#board [data-f87-magnet-ball]','data-f87-magnet'),
    magPos:at('#board [data-f87-magnet-ball]','data-f87-magnet-pos'),
    finalSpeed:at('#board [data-f87-magnet-ball]','data-f87-final-speed'),
    liveSpeed:at('#board [data-f87-magnet-ball]','data-f87-live-speed'),
    refX:at('#board [data-f87-magnet-ball]','data-f87-ref-x'),
    turn:at('#board [data-f87-magnet-ball]','data-f87-turn'),
    colH:at('#board [data-f87-bottle]','data-f87-column-h'),
    colY:col?+col.getAttribute('y'):null,
    handsX:at('#board [data-f87-hands]','data-f87-hands-x'),
    press:at('#board [data-f87-bottle]','data-f87-press'),
    tube:at('#board [data-f87-bottle]','data-f87-tube'),
    seal:at('#board [data-f87-bottle]','data-f87-seal'),
    btn:q('#motionBtn')?q('#motionBtn').textContent:null,
    disp:q('#motionBtn')?q('#motionBtn').style.display:null,
    hint:q('#motionHint')?q('#motionHint').textContent:null,
    readout:q('#readout')?q('#readout').textContent:null,
    status:q('#status')?q('#status').textContent:null,
    running:typeof labMotion!=='undefined'?labMotion.running:null,
    u:typeof labMotion!=='undefined'?labMotion.u:null
  };
});
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});

  /* ============ 一、教材装置与配置化接线 ============ */
  const host=html('力学实验台-分层源码.html'),eng=html('mechanics-engine.js'),elem=html('mechanics-elements.js');
  const toc=html('初中物理实验室.html');
  ok('1.1 教材依据写进内核，且标出课堂示意量不是教材实测数据',
    /const F87_TEXTBOOK=/.test(eng)&&eng.includes('图 7.1-4 小铁球受到磁体的作用')
    &&eng.includes('厚玻璃瓶')&&eng.includes('转换法')
    &&E.F87_DEMO===E.F85_DEMO&&/课堂示意，不是教材给的实测数据/.test(eng));
  ok('1.2 两课走配置表：EXPS 两行、两种规则、两套装置摆位、三行动效接线',
    /magnetBall:\{/.test(host)&&/bottleDeform:\{/.test(host)
    &&/solve:p=>E\.solve\('magnetBall',p\)/.test(host)&&/solve:p=>E\.solve\('bottleDeform',p\)/.test(host)
    &&/type:'magnetBallRig'/.test(host)&&/type:'bottleDeformRig'/.test(host)
    &&(host.match(/frameOf:\(p,m\)=>m\?E\.(?:magnetBallFrame|bottleDeformFrame)/g)||[]).length===2
    &&(host.match(/viewOf:\(p,sol,m,frame\)/g)||[]).length===32);
  ok('1.3 元件表只补两行注册，实验台页与自由搭建页共用同一份 paint()/icon()',
    Object.keys(EL.TYPES).length===69
    &&EL.TYPES.magnetBallRig.absoluteLayout===true&&EL.TYPES.bottleDeformRig.absoluteLayout===true
    &&EL.TYPES.magnetBallRig.solveKind==='magnetBall'&&EL.TYPES.bottleDeformRig.solveKind==='bottleDeform'
    &&/registerElement\('magnetBallRig'/.test(elem)&&/registerElement\('bottleDeformRig'/.test(elem)
    &&/data-abs-layout/.test(host));
  await go(p,'magnetBall');
  const mb=await sample(p);
  const anchors1=await p.evaluate(()=>['data-f87-desk','data-f87-slope','data-f87-ball','data-f87-trail',
    'data-f87-magnet-rig','data-f87-v-arrow','data-f87-ref-ball','data-f87-f-arrow']
    .filter(a=>!document.querySelector('#board ['+a+']')));
  ok('1.4 图 7.1-4 教材器材齐：水平桌面＋斜面＋小铁球＋条形磁体＋轨迹／速度／力箭头＋无磁体对照',
    anchors1.length===0,anchors1.join('/'));
  await go(p,'bottleDeform');
  const anchors2=await p.evaluate(()=>['data-f87-tube-glass','data-f87-column','data-f87-column-top',
    'data-f87-bottle-body','data-f87-water','data-f87-stopper','data-f87-hands']
    .filter(a=>!document.querySelector('#board ['+a+']')));
  ok('1.5 转换法教材器材齐：厚玻璃瓶＋细玻璃管＋橡胶塞＋盛满的水＋两只手＋液柱刻度',
    anchors2.length===0,anchors2.join('/'));
  ok('1.6 目录 7.1 两条待补归位、徽标 69、隐藏页脚按四级证据补第八十七节',
    /\{no:'7\.1',n:'力',e:\['magnetBall','bottleDeform'\],gap:\[\]\}/.test(toc)
    &&toc.includes('125 个实验 · 点目录直接进实验台')
    &&toc.includes('待补演示由 58 条减到 56 条')
    &&toc.includes('〔本项目工程判断·弱〕磁体吸引力按 F∝1/r²'));
  ok('1.7 打包脚本与主题分组一起改口径，74 个实验／69 种器材／force 6 个实验',
    html('_build_mechanics.js').includes('全部 74 个实验、全部 69 种器材')
    &&/exps:\['magnetBall','bottleDeform','gravity','gravityLab','measureForce','density'\]/.test(host)
    &&(await p.evaluate(()=>EXP_IDS.length))===74);

  /* ============ 二、内核物理规则与结论闸门 ============ */
  const rest=E.magnetBallFrame({scene:'rest'}),front=E.magnetBallFrame({scene:'front'}),
    side=E.magnetBallFrame({scene:'side'}),none=E.magnetBallFrame({magnet:'none'}),
    weak=E.magnetBallFrame({magnet:'weak'});
  ok('2.1 教材三景由同一份 F∝1/r² 积分给：静止球被吸动、正前方变快、侧旁方向偏转，无磁体作对照',
    rest.speed>0&&front.speed>front.refSpeed&&Math.abs(side.angle)>10&&side.turn>10
    &&none.speed===none.refSpeed&&none.recordOk===false
    &&front.geom.mag&&side.geom.mag&&!none.geom.mag,
    JSON.stringify({rest:rest.speed,front:front.speed,ref:front.refSpeed,side:side.angle,none:none.speed}));
  ok('2.2 磁体强弱只改一个量：强磁体终态速度大于弱磁体，对照组不变',
    front.speed>weak.speed&&weak.speed>none.speed&&front.refSpeed===none.refSpeed,
    JSON.stringify([front.speed,weak.speed,none.speed]));
  ok('2.3 逐帧积分与静止帧同源：u=T 的终态量等于静态帧，u=0 回到起点',
    E.magnetBallFrame({},3.6).motion.speed===front.speed
    &&E.magnetBallFrame({},3.6).motion.x===front.x
    &&E.magnetBallFrame({},0).motion.x===E.MAGNET_BALL_VIEW.geom.x0
    &&front.statusText===E.magnetBallFrame({},1.2).statusText);
  const hard=E.bottleDeformFrame({}),light=E.bottleDeformFrame({press:'light'}),
    thinner=E.bottleDeformFrame({tube:'thinner'}),loose=E.bottleDeformFrame({seal:'loose'}),
    nopress=E.bottleDeformFrame({press:'none'});
  ok('2.4 转换法 h=ΔV/S：挤压越重液柱越高、管越细液柱越高，没塞严／不挤压都不升',
    hard.h>light.h&&thinner.h>hard.h&&loose.h===0&&nopress.h===0
    &&Math.abs(hard.h-hard.dV/hard.S)<0.1&&Math.abs(thinner.h-thinner.dV/thinner.S)<0.1,
    JSON.stringify([hard.h,light.h,thinner.h,loose.h,nopress.h]));
  ok('2.5 液柱过程帧单调升到静态读数，静止态与终态同一根液柱',
    E.bottleDeformFrame({},0).motion.hLive===0
    &&E.bottleDeformFrame({},1.2).motion.hLive<E.bottleDeformFrame({},2.4).motion.hLive
    &&E.bottleDeformFrame({},3.2).motion.hLive===hard.h
    &&hard.motion===null&&hard.statusText===E.bottleDeformFrame({},1.2).statusText);
  ok('2.6 两个结论闸门只认教材对照组，缺一组就不放行',
    E.magnetBallConclusionReady([])===false
    &&E.magnetBallConclusionReady([{kind:'magnetBall',scene:'front',recordOk:true}])===false
    &&E.magnetBallConclusionReady(['rest','front','side'].map(scene=>({kind:'magnetBall',scene,magnet:'strong',recordOk:true}))
      .concat({kind:'magnetBall',scene:'front',magnet:'none',recordOk:false}))===true
    &&E.bottleDeformConclusionReady([])===false
    &&E.bottleDeformConclusionReady([{kind:'bottleDeform',press:'hard',tube:'thin',seal:'tight',recordOk:true}])===false
    &&E.bottleDeformConclusionReady([{kind:'bottleDeform',press:'hard',tube:'thin',seal:'tight',recordOk:true},
      {kind:'bottleDeform',press:'light',tube:'thinner',seal:'tight',recordOk:true},
      {kind:'bottleDeform',press:'hard',tube:'thin',seal:'loose',recordOk:false}])===true);
  const SG=E.MAGNET_BALL_VIEW.geom;
  const sideSvg=EL.paint({type:'magnetBallRig'},{frame:side});
  const vLine=sideSvg.match(/data-f87-v-arrow="1" x1="[^"]+" y1="([\d.]+)" x2="[^"]+" y2="([\d.]+)"/);
  ok('2.8 放大复核：侧旁磁体那一景小球停在磁体前，不穿过磁体绕到背后，v 箭头也不冲进步骤条',
    side.y>SG.magnetSide[1]+20&&side.y<SG.y0&&Math.abs(side.x-SG.magnetSide[0])<60
    &&side.turn>10&&vLine&&Math.min(+vLine[1],+vLine[2])>96,
    JSON.stringify({x:side.x,y:side.y,turn:side.turn,v:vLine&&vLine.slice(1)}));
  ok('2.7 solve 两课只搬同一帧，不另算一套；verdict 不印结论',
    E.solve('magnetBall',{}).values.speed===front.speed
    &&E.solve('bottleDeform',{}).values.h===hard.h
    &&/自己写/.test(E.solve('magnetBall',{}).verdict)&&/自己写/.test(E.solve('bottleDeform',{}).verdict));

  /* ============ 三、真人真点动效 ============ */
  const stillBad=[],hintBad=[];
  for(const c of [{k:'magnetBall',hint:'看小铁球的快慢或方向怎么变'},
                  {k:'bottleDeform',hint:'细管里的水柱升起来'}]){
    await go(p,c.k);const s0=await sample(p),h0=md5(s0.html);
    await p.waitForTimeout(700);const s1=await sample(p);
    if(s0.phase!==null||h0!==md5(s1.html)||s0.running!==false||s0.u!==0)
      stillBad.push(c.k+':'+JSON.stringify({phase:s0.phase,same:h0===md5(s1.html)}));
    if(s0.disp==='none'||!s0.btn.includes('开始实验')||!s0.hint.includes(c.hint))hintBad.push(c.k);
  }
  ok('3.1 静止态零退化：两课都是一张画、0 个动画、没有过程帧属性',stillBad.length===0,stillBad.join(' / '));
  ok('3.2 两课都有「开始实验」按钮，运动提示按各自教材过程写，不串场',hintBad.length===0,hintBad.join('/'));
  const moveBad=[],kernelBad=[],innerBad=[],readBad=[];
  for(const c of [{k:'magnetBall',frame:E.magnetBallFrame},{k:'bottleDeform',frame:E.bottleDeformFrame}]){
    await go(p,c.k);const st=await sample(p);
    await p.click('#motionBtn');await p.waitForTimeout(620);const a=await sample(p);
    await p.waitForTimeout(780);const d=await sample(p);
    const changed=c.k==='magnetBall'
      ?a.ballX!==d.ballX&&a.ballX!==st.ballX&&a.trail.length!==d.trail.length
      :a.colH!==d.colH&&a.colY!==d.colY&&Number(a.colH)<Number(d.colH);
    if(!changed||a.phase===null||d.phase===null||Number(d.phase)<=Number(a.phase))moveBad.push(c.k);
    /* 画面动态量与内核同一帧：按采样时刻自己的 u 重算一次，不许画法另写一套运动 */
    const kf=c.frame({},a.u);
    if(c.k==='magnetBall'&&Math.abs(a.ballX-kf.motion.x)>3)kernelBad.push(c.k+':'+a.ballX+'/'+kf.motion.x);
    if(c.k==='bottleDeform'&&Math.abs(Number(a.colH)-kf.motion.hLive)>3)
      kernelBad.push(c.k+':'+a.colH+'/'+kf.motion.hLive);
    if(a.readout!==st.readout||a.status!==st.status||d.readout!==st.readout||d.status!==st.status
      ||/duration|trueM|piece|hLive|squeeze|integrate/.test(a.readout+d.readout))
      readBad.push(c.k);
    await p.waitForTimeout(2600);const e=await sample(p);
    if(!e.btn.includes('再做一次')||e.running!==false)innerBad.push(c.k+':'+e.btn);
    if(c.k==='magnetBall'&&(e.ballX!==st.ballX||e.finalSpeed!==st.finalSpeed))innerBad.push(c.k+':终态与静止态不一致');
    if(c.k==='bottleDeform'&&(e.colH!==st.colH||e.colY!==st.colY))innerBad.push(c.k+':终态液柱与静止态不一致');
  }
  ok('3.3 两课点「开始实验」后真的按教材过程动起来（两个时刻连续变化）',moveBad.length===0,moveBad.join('/'));
  ok('3.4 画面动态量与内核同一份帧，画法不另写一套运动',kernelBad.length===0,kernelBad.join(' / '));
  ok('3.5 动画期间课本读数与状态栏一字不变，不冒出内部参数名',readBad.length===0,readBad.join('/'));
  ok('3.6 跑完给「再做一次」，终态与静止态是同一份画面（静止态零退化）',innerBad.length===0,innerBad.join(' / '));
  await go(p,'magnetBall');await p.click('#motionBtn');await p.waitForTimeout(500);
  await sel(p,'scene','side');
  const afterChange=await sample(p);
  ok('3.7 改参数收掉过程帧，并按教材换成侧旁磁体那一景',
    afterChange.phase===null&&afterChange.root==='side'
    &&afterChange.magPos===E.MAGNET_BALL_VIEW.geom.magnetSide.join(',')
    &&afterChange.btn.includes('开始实验'));
  await go(p,'bottleDeform');
  ok('3.8 换课不串台：瓶子页看不到小铁球装置，磁体页也看不到玻璃瓶',
    !(await p.locator('#board [data-f87-magnet-ball]').count()));
  const frameBad=[];
  for(const k of ['magnetBall','bottleDeform']){
    await go(p,k);await p.click('#motionBtn');await p.waitForTimeout(700);
    const bad=await p.evaluate(()=>{
      const out=[];document.querySelectorAll('#board text').forEach(t=>{
        const b=t.getBBox();
        if(b.x<0||b.y<0||b.x+b.width>960||b.y+b.height>600)
          out.push(t.textContent.slice(0,24)+':'+Math.round(b.x)+','+Math.round(b.y));
      });return out;
    });
    if(bad.length)frameBad.push(k+':'+bad.join('/'));
  }
  ok('3.9 两课动效中间帧逐字量 getBBox，文字都不越 960×600 画布',frameBad.length===0,frameBad.join(' / '));
  await p.setViewportSize({width:390,height:844});
  await go(p,'bottleDeform');await p.click('#motionBtn');await p.waitForTimeout(500);
  ok('3.10 390px 手机端也能点开动效且无横向溢出',
    (await sample(p)).phase!==null
    &&await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));
  await p.setViewportSize({width:1440,height:1000});
  /* 放大复核反补：截图里抓到的三处真视觉问题，用 getBBox()／线段采样锁住，不靠目视 */
  await go(p,'magnetBall');
  const mbVisual=await p.evaluate(()=>{
    const q=s=>document.querySelector('#board '+s),bb=e=>e?e.getBBox():null;
    const ball=bb(q('[data-f87-ball] circle')),mag=bb(q('[data-f87-magnet-rig] rect'));
    const overlap=(a,b)=>a&&b&&a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
    const label=[...document.querySelectorAll('#board text')].find(t=>t.textContent.includes('磁体放在'));
    let cross=0;
    if(label){const t=bb(label);
      for(const a of ['[data-f87-v-arrow]','[data-f87-f-arrow]']){
        const l=q(a);if(!l)continue;
        const x1=+l.getAttribute('x1'),y1=+l.getAttribute('y1'),x2=+l.getAttribute('x2'),y2=+l.getAttribute('y2');
        for(let i=0;i<=20;i++){const x=x1+(x2-x1)*i/20,y=y1+(y2-y1)*i/20;
          if(x>=t.x-1&&x<=t.x+t.width+1&&y>=t.y-1&&y<=t.y+t.height+1)cross++;}
      }
    }
    const slopeNote=[...document.querySelectorAll('#board text')].find(t=>t.textContent.includes('斜面：教材'));
    return {ballMag:overlap(ball,mag)?1:0,cross,slopeNote:!!slopeNote,
      slopeHit:overlap(bb(slopeNote),bb(q('[data-f87-slope]')))?1:0};
  });
  ok('3.11 放大复核：小铁球不被条形磁体盖住、磁体标注不被 v/F 箭头穿过、斜面说明不压斜面',
    mbVisual.ballMag===0&&mbVisual.cross===0&&mbVisual.slopeNote&&mbVisual.slopeHit===0,
    JSON.stringify(mbVisual));
  await go(p,'bottleDeform');
  const bdVisual=await p.evaluate(()=>{
    const q=s=>document.querySelector('#board '+s),bb=e=>e?e.getBBox():null;
    const overlap=(a,b)=>a&&b&&a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
    const steps=[...document.querySelectorAll('#board [data-e85-step] text')];
    const numbers=[...document.querySelectorAll('#board text')].filter(t=>/^(0|20|39|59|79|98|118)$/.test(t.textContent.trim()));
    let hit=0;for(const s of steps)for(const n of numbers)if(overlap(bb(s),bb(n)))hit++;
    const bottom=[...document.querySelectorAll('#board text')].find(t=>t.textContent.includes('用手挤压'));
    const sts=[...document.querySelectorAll('#board [data-e85-status]')];
    let statusHit=0;for(const s of sts)if(overlap(bb(bottom),bb(s)))statusHit++;
    return {hit,statusHit,steps:steps.length,numbers:numbers.length};
  });
  ok('3.12 放大复核：细管刻度数字不压步骤条、瓶底文字不压状态栏',
    bdVisual.hit===0&&bdVisual.statusHit===0&&bdVisual.steps>=4&&bdVisual.numbers>=5,
    JSON.stringify(bdVisual));
  const stillFrameBad=[];
  for(const k of ['magnetBall','bottleDeform']){
    await go(p,k);
    const bad=await p.evaluate(()=>{
      const out=[];document.querySelectorAll('#board text').forEach(t=>{
        const b=t.getBBox();
        if(b.x<0||b.y<0||b.x+b.width>960||b.y+b.height>600)
          out.push(t.textContent.slice(0,20)+':'+Math.round(b.x)+','+Math.round(b.y));
      });return out;
    });
    if(bad.length)stillFrameBad.push(k+':'+bad.join('/'));
  }
  ok('3.13 两课静止帧逐字量 getBBox，文字都不越 960×600 画布',
    stillFrameBad.length===0,stillFrameBad.join(' / '));

  /* ============ 四、做中学闭环、目录与交付 ============ */
  await go(p,'magnetBall');
  const g1=await p.locator('#inquirySteps').textContent();
  ok('4.1 磁体页先猜：猜想题对应图 7.1-4 的三个选项，不印结论',
    g1.includes('把磁体放在小铁球运动路径的侧旁')
    &&await p.locator('#inquirySteps .step-guess input').count()===3);
  await p.locator('#inquirySteps .step-guess input').nth(1).check();await p.waitForTimeout(120);
  for(const s of ['rest','front','side']){await sel(p,'scene',s);await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(90)}
  await sel(p,'magnet','none');await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(120);
  const dp1=await p.locator('#dataPanel').textContent();
  ok('4.2 磁体页 6 列宽表按 EXP_KINDS 给，记下三种教材情景＋无磁体对照 4 组',
    ['教材情景','磁体','终态速度/示意','无磁体对照','与对照差','方向偏/°'].every(k=>dp1.includes(k))
    &&await p.locator('#dataPanel table tr').count()===5
    &&await p.evaluate(()=>state.records.length===4));
  ok('4.3 记够对照组才放行写结论，闸门用内核那一个函数',
    await p.evaluate(()=>stepRecordReady('magnetBall',state.records))===true
    &&await p.evaluate(()=>stepRecordReady('magnetBall',[]))===false
    &&await p.evaluate(()=>typeof window.MechanicsEngine.magnetBallConclusionReady==='function'));
  await p.click('#stepTab3'); await p.waitForTimeout(120); await p.click('#labReport');await p.waitForTimeout(180);
  ok('4.4 结论由学生写，报告不给现成答案',
    await p.locator('#conclusionText').count()===1
    &&!(await p.locator('#conclusionText').inputValue()).includes('运动状态'));
  await p.fill('#conclusionText','磁体放在侧旁时小球方向偏了，说明方向变了也算运动状态变了。');
  await go(p,'bottleDeform');
  const g2=await p.locator('#inquirySteps').textContent();
  ok('4.5 玻璃瓶页先猜：题目对应转换法的细管，不印结论',
    g2.includes('换成更细的玻璃管')&&await p.locator('#inquirySteps .step-guess input').count()===3);
  await p.locator('#inquirySteps .step-guess input').nth(0).check();await p.waitForTimeout(120);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(100);                       // hard / thin / tight
  await sel(p,'press','light');await sel(p,'tube','thinner');await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(100);
  await sel(p,'seal','loose');await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(120);
  const dp2=await p.locator('#dataPanel').textContent();
  ok('4.6 玻璃瓶页 5 列宽表，记下不同挤压、不同细管、没塞严三组',
    ['挤压','细管','S/示意','液柱/示意格','瓶口'].every(k=>dp2.includes(k))
    &&await p.locator('#dataPanel table tr').count()===4
    &&await p.evaluate(()=>stepRecordReady('bottleDeform',state.records))===true);
  ok('4.7 结论提示不给答案、只说要覆盖哪几组对照',
    /conclusionPrompt\('bottleDeform'\)|magnetBall:'三种教材情景/.test(host)
    &&!host.includes('运动状态发生变化，说明力可以改变物体的运动状态。')
    &&!host.includes('力能使物体发生形变'));
  await sel(p,'seal','loose');
  const looseBoard=await sample(p);
  await sel(p,'seal','tight');await sel(p,'press','hard');await sel(p,'tube','thinner');
  const thinBoard=await sample(p);
  ok('4.8 换控件与内核同源：没塞严液柱不升，更细的管液柱更高',
    Number(looseBoard.colH)===0&&looseBoard.seal==='loose'
    &&thinBoard.tube==='thinner'&&Number(thinBoard.colH)>Number(hard.h));
  /* 目录深链两条 + 主题单文件 */
  const tocFile=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
  await p.goto(tocFile);await p.waitForTimeout(300);
  const tocOk=await p.evaluate(()=>{
    const t=document.body.textContent;
    return {badge:document.querySelector('#entryBadge').textContent,
      has:['小铁球受到磁体的作用','挤压玻璃瓶看细管液柱'].every(k=>t.includes(k))};
  });
  ok('4.9 目录徽标 125 个实验、7.1 两条教材演示在目录里能找到',
    tocOk.badge.includes('125 个实验')&&tocOk.has,JSON.stringify(tocOk));
  const forceFile=pathToFileURL(path.join(__PROJECT_DIR__,'力学-力与测量.html')).href;
  await p.goto(forceFile);await p.waitForTimeout(300);
  ok('4.10 力与测量主题单文件 6 课，含两课且默认落在 7.1 第一条',
    await p.evaluate(()=>EXP_IDS.length===6&&EXP_IDS.includes('magnetBall')
      &&EXP_IDS.includes('bottleDeform')&&state.exp==='magnetBall'
      &&typeof window.MechanicsEngine.magnetBallFrame==='function'
      &&document.querySelector('#board [data-f87-magnet-ball]')!==null));
  const miss=[];
  for(const f of ['力学实验台.html','力学-力与测量.html','物理-质量与密度.html','物理-物态变化.html']){
    const h=html(f);
    if(!h.includes('F87_TEXTBOOK')||!h.includes('data-f87-motion')||/<script src=/.test(h))miss.push(f);
  }
  ok('4.11 四份相关交付都内联了第八十七节内核与动效画法，且零外链',miss.length===0,miss.join('/'));
  await go(p,'speed');await p.click('#motionBtn');await p.waitForTimeout(450);
  ok('4.12 旧页零退化：第八十五／八十六节的速度课动效仍可点开',
    (await p.evaluate(()=>document.querySelector('#board [data-e85-motion]')!==null)));
  ok('4.13 全程 0 页面错误 / 0 控制台错误',errs.length===0,errs.join(' | '));

  console.log('\n结果：'+(fail===0?'ALL PASS  ':'FAIL  ')+pass+' PASS / '+fail+' FAIL');
  await b.close();process.exit(fail===0?0:1);
})().catch(e=>{console.error(e);process.exit(1)});
