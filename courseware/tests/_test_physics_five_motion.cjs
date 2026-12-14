/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第八十六节专项：五套教材验收实验的「过程动效」
 * 起因：ken哥 问「这几个实验都没动效吗」。实测第八十五节五课 motionBtn 全隐藏、
 * 0 个动画、1.2 秒后画布 HTML 一字不变，属于生成侧漏接工程里现成的逐帧运动层。
 * 判据按三格组织：① 静止态零退化 ② 五课真人真点后真动、动态量与内核同源
 * ③ 反例（课本读数不被动画带跑、不点不动、换课不串台、无脚本错误）。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path');
const fs=require('fs');
const crypto=require('crypto');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(300)};
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,400):''))}};
const md5=s=>crypto.createHash('md5').update(s).digest('hex');
const CASES=[
  {exp:'speed',kind:'speedMeasure',rig:'speed',hint:'小车从斜面顶端匀加速滑到金属片',
   anchors:['#board [data-e85-cart] rect','#board [data-e85-speed]']},
  {exp:'temperatureMeasure',kind:'temperatureMeasure',rig:'temperature',hint:'液柱慢慢升到稳定',
   anchors:['#board [data-e85-column]','#board [data-e85-temperature]']},
  /* 第八十八节等价迁移：运动条提示改成按当前教材步骤给，比较符仍是「按各自教材过程写、不串场」。 */
  {exp:'balanceMeasure',kind:'balanceMeasure',rig:'balance',hint:'一放：把天平放上水平台面，看横梁落稳。',
   anchors:['#board [data-e85-beam]','#board [data-e85-balance]']},
  {exp:'massVolume',kind:'massVolume',rig:'massVolume',hint:'描点一个个出现',
   anchors:['#board [data-e85-point]','#board [data-e85-mass-volume]']},
  {exp:'density',kind:'densityMeasure',rig:'density',hint:'液面上升',
   anchors:['#board [data-e85-level]','#board [data-e85-density]']}
];
const sample=p=>p.evaluate(()=>{
  const g=document.querySelector('#board [data-e85-motion]');
  const cart=document.querySelector('#board [data-e85-cart] rect');
  const col=document.querySelector('#board [data-e85-column]');
  const beam=document.querySelector('#board [data-e85-beam]');
  const lvl=document.querySelector('#board [data-e85-level]');
  return {phase:g?+g.getAttribute('data-e85-motion'):null,
    carU:g?g.getAttribute('data-e85-car-u'):null,liveT:g?g.getAttribute('data-e85-live-t'):null,
    liveReadout:g?g.getAttribute('data-e85-live-readout'):null,
    tilt:g?g.getAttribute('data-e85-tilt'):null,shown:g?g.getAttribute('data-e85-shown'):null,
    fill:g?g.getAttribute('data-e85-fill'):null,
    cartX:cart?+cart.getAttribute('x'):null,colY:col?+col.getAttribute('y'):null,
    beam:beam?beam.getAttribute('transform'):null,levelY:lvl?+lvl.getAttribute('y'):null,
    points:document.querySelectorAll('#board [data-e85-point]').length,
    html:document.querySelector('#board').innerHTML,
    btn:document.querySelector('#motionBtn').textContent,
    display:document.querySelector('#motionBtn').style.display,
    hint:document.querySelector('#motionHint').textContent,
    status:document.querySelector('#status').textContent,
    readout:document.querySelector('#readout').textContent,
    running:typeof labMotion!=='undefined'?labMotion.running:null,
    done:typeof labMotion!=='undefined'?labMotion.done:null,
    u:typeof labMotion!=='undefined'?labMotion.u:null};
});
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});

  /* ---------- 一、静止态零退化：40 张 f5 截图与 71 条旧判据的画法一字没变 ---------- */
  let stillBad=[],hintBad=[],noButton=[];
  for(const c of CASES){
    await go(p,c.exp);
    const s=await sample(p),h0=md5(s.html);
    await p.waitForTimeout(900);
    const s2=await sample(p);
    if(s.phase!==null||h0!==md5(s2.html)||s.running!==false||s.u!==0)
      stillBad.push(c.exp+':'+JSON.stringify({phase:s.phase,same:h0===md5(s2.html),running:s.running,u:s.u}));
    if(!s.hint.includes(c.hint))hintBad.push(c.exp+':'+s.hint.slice(0,60));
    if(s.display==='none'||!s.btn.includes('开始实验'))noButton.push(c.exp+':'+s.display+'/'+s.btn);
  }
  ok('1.1 五课静止态仍是一张画、0 个动画、没有过程帧属性（旧截图零退化）',
    stillBad.length===0,stillBad.join(' / '));
  ok('1.2 五课都有「开始实验」按钮且运动条提示按各自教材过程写，不串场',
    hintBad.length===0&&noButton.length===0,hintBad.concat(noButton).join(' / '));

  /* ---------- 二、真人真点：过程帧同源、器材真的动 ---------- */
  const moveBad=[],readBad=[],endBad=[],engineBad=[];
  for(const c of CASES){
    await go(p,c.exp);
    const a=await sample(p);
    await p.click('#motionBtn');
    await p.waitForTimeout(650);const m=await sample(p);
    await p.waitForTimeout(750);const n=await sample(p);
    const dyn=[
      ['speedMeasure',()=>m.cartX!==a.cartX&&n.cartX!==m.cartX&&+m.liveT>0&&+n.liveT>+m.liveT],
      ['temperatureMeasure',()=>m.colY!==a.colY&&m.liveReadout!==null&&+n.liveReadout>+m.liveReadout],
      ['balanceMeasure',()=>m.beam!==a.beam&&n.beam!==m.beam&&m.tilt!==null],
      ['massVolume',()=>m.points<a.points&&n.points>m.points&&+n.shown>+m.shown],
      ['densityMeasure',()=>m.levelY>a.levelY&&n.levelY<m.levelY&&+n.fill>+m.fill]
    ].find(x=>x[0]===c.kind);
    if(!(m.phase!==null&&n.phase>m.phase&&m.phase<1&&dyn&&dyn[1]()))
      moveBad.push(c.exp+':'+JSON.stringify({p0:a.phase,pm:m.phase,pn:n.phase,
        cart:[a.cartX,m.cartX,n.cartX],col:[a.colY,m.colY],beam:[a.beam,m.beam,n.beam],
        pts:[a.points,m.points,n.points],lvl:[a.levelY,m.levelY,n.levelY]}));
    /* 课本读数与状态栏不被动画带跑（含「读数区不冒内部参数名」） */
    if(m.readout!==a.readout||m.status!==a.status||/duration|trueM|piece|weights/.test(m.readout))
      readBad.push(c.exp+':'+JSON.stringify({a:a.readout,m:m.readout,statusSame:m.status===a.status}));
    /* 动态量与内核同一份帧：phase、各课过程量都由 f85motionFrame 给 */
    const chk=await p.evaluate(k=>{
      const F=MechanicsEngine.f85motionFrame(k,{},1.2);
      return {phase:F.motion.phase,kind:k,hasMotion:!!F.motion,
        demo:F.demo,rule:F.rule,textbook:F.textbook};
    },c.kind);
    if(!chk.hasMotion||!(chk.phase>0&&chk.phase<1)||!String(chk.demo).includes('课堂示意'))
      engineBad.push(c.exp+':'+JSON.stringify(chk));
    /* 等到跑完：按钮变「再做一次」，done 为真 */
    const T=await p.evaluate(k=>MechanicsEngine.f85motionDuration(k,{}),c.kind);
    await p.waitForTimeout(Math.ceil(T*1000)+450);
    const e=await sample(p);
    if(!e.done||e.running||!e.btn.includes('再做一次')||e.readout!==a.readout)
      endBad.push(c.exp+':'+JSON.stringify({done:e.done,running:e.running,btn:e.btn,phase:e.phase}));
  }
  ok('2.1 五课点「开始实验」后器材真的按教材过程动起来（两个时刻连续变化）',
    moveBad.length===0,moveBad.join(' / '));
  ok('2.2 动画期间课本读数与状态栏原样，读数区不冒 duration／trueM／piece 等内部参数',
    readBad.length===0,readBad.join(' / '));
  ok('2.3 过程量来自内核 f85motionFrame 同一份帧，且仍标「课堂示意，不是教材给的实测数据」',
    engineBad.length===0,engineBad.join(' / '));
  ok('2.4 跑完按钮变「再做一次」、done 为真、课本读数仍不变',
    endBad.length===0,endBad.join(' / '));

  /* ---------- 三、反例与接线完整性 ---------- */
  await go(p,'speed');
  await p.click('#motionBtn');await p.waitForTimeout(500);
  const running=await sample(p);
  await go(p,'temperatureMeasure');await p.waitForTimeout(400);
  const other=await sample(p);
  ok('3.1 反例：换到别的课后动画不串台，运动状态和过程帧都归零',
    running.phase!==null&&other.phase===null&&other.running===false&&other.u===0,
    JSON.stringify({a:running.phase,b:other.phase,running:other.running,u:other.u}));
  await go(p,'speed');
  await p.click('#motionBtn');await p.waitForTimeout(450);
  const beforeParam=await sample(p);
  await p.locator('#controls input[data-key="t1"]').evaluate(el=>{
    el.value='6';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await p.waitForTimeout(300);
  const afterParam=await sample(p);
  ok('3.1b 反例：动画跑到一半改参数会收掉这一帧，课本读数按新条件重算',
    beforeParam.phase!==null&&afterParam.phase===null&&afterParam.u===0
    &&afterParam.status!==beforeParam.status,
    JSON.stringify({a:beforeParam.phase,b:afterParam.phase,status:afterParam.status.slice(0,60)}));
  ok('3.2 反例：静止态等 1.2 秒画面仍一字不变（不是靠 CSS 假动画撑场）',
    await (async()=>{const x=await sample(p);await p.waitForTimeout(1200);
      const y=await sample(p);return md5(x.html)===md5(y.html)})(),'');
  const src=fs.readFileSync(path.join(__PROJECT_DIR__,'力学实验台-分层源码.html'),'utf8');
  ok('3.3 五课都由 EXPS 的 motion／frameOf／viewOf 三行配置接上，InquiryCore 与运动主循环没动',
    (src.match(/motion:\{duration:p=>E\.f85motionDuration\('/g)||[]).length===5
    &&(src.match(/frameOf:\(p,m\)=>m\?E\.f85motionFrame\('/g)||[]).length===5
    &&(src.match(/frame:frame\|\|sol\.values/g)||[]).length===11
    &&!src.includes('function InquiryCore'),'');
  const deliver=['力学实验台.html','力学-运动与力.html','物理-物态变化.html','物理-质量与密度.html'];
  let miss=[];
  deliver.forEach(f=>{const h=fs.readFileSync(path.join(__PROJECT_DIR__,f),'utf8');
    if(!h.includes('f85motionFrame')||!h.includes('data-e85-motion')||/<script src=/.test(h))miss.push(f)});
  ok('3.4 四份相关交付都内联了过程帧与动效画法，且零外链',miss.length===0,miss.join(' / '));
  await p.setViewportSize({width:390,height:844});
  await go(p,'temperatureMeasure');
  await p.click('#motionBtn');await p.waitForTimeout(600);
  ok('3.5 390px 手机端也能点开动效且无横向溢出',
    (await sample(p)).phase!==null
    &&await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'');
  await p.setViewportSize({width:1440,height:1000});
  const frameBad=[];
  for(const c of CASES){
    await go(p,c.exp);await p.click('#motionBtn');await p.waitForTimeout(800);
    const bad=await p.evaluate(()=>{
      const out=[];
      document.querySelectorAll('#board text').forEach(t=>{
        const b=t.getBBox();
        if(b.x<0||b.y<0||b.x+b.width>960||b.y+b.height>600)
          out.push(t.textContent.slice(0,24)+':'+Math.round(b.x)+','+Math.round(b.y));
      });
      return out;
    });
    if(bad.length)frameBad.push(c.exp+':'+bad.join('/'));
  }
  ok('3.7 五课动效中间帧逐字量 getBBox，文字都不越 960×600 画布',
    frameBad.length===0,frameBad.join(' / '));
  ok('3.6 全程 0 页面错误 / 0 控制台错误',errs.length===0,errs.join(' | '));
  console.log('\n结果：'+(fail===0?'ALL PASS  ':'FAIL  ')+pass+' PASS / '+fail+' FAIL');
  await b.close();process.exit(fail===0?0:1);
})().catch(e=>{console.error(e);process.exit(1)});
