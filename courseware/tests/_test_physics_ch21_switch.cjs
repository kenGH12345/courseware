/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百零五节专项（ken哥 截图「这样加个开关是不是更好更直观」）：
 * 改前实证（_diag_105_switch.cjs）：通断状态只有 (160,286) 一个 10px 小字，
 * 真人实测宽 24px、高 15px，在 960×600 的装置里容易漏看；没有开关可指认。
 * 判据覆盖：开关示意不新增教材器材、随通断拍开合、大字可读且不压字、
 * 五步状态与教材三次观察一致、帧同态、外部证据回补分级、13 份交付、0 页面错误。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电磁波与通信.html');
const all=f('力学实验台.html');
const src=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const elBlk=fs.readFileSync(path.join(HERE,'_100_elements_block.js'),'utf8');
const hostBlk=fs.readFileSync(path.join(HERE,'_100_host_block.js'),'utf8');
const chainBlk=fs.readFileSync(path.join(HERE,'_102_chain_block.js'),'utf8');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const K='emWaveGeneration';
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const T=M.i100MotionDuration(K);
const F=(o,u)=>M.i100Frame(K,o||{},u);
const paint=(o,u)=>EL.paint({type:'i100GenerationRig',x:0,y:0},{frame:F(o,u)});
const sw=s=>({on:(s.match(/data-i105-switch="(\d)"/)||[])[1],
  label:(s.match(/data-i105-switch-label="([^"]+)"/)||[])[1],
  blade:(s.match(/data-i105-switch-blade="1" x1="64" y1="162" x2="112" y2="([\d.]+)"/)||[])[1]});
const RUB={step:'rub',contact:'rub'};
const XS=[0.08,0.22,0.34,0.46,0.57,0.68,0.8,0.92];

(async()=>{
  /* ---- 1. 生成侧：只改画法，不动教材器材／内核／读数 ---- */
  ok('1.1 开关示意在元件源块与正式元件层同源，13 份交付都内联',
    /data-i105-switch="\$\{swOn\?1:0\}"/.test(elBlk)&&el.includes(elBlk.trim().slice(0,200))
    &&/第一百零五节/.test(elBlk)
    &&DELIVERIES.length===13&&DELIVERIES.every(n=>{
      const s=fs.readFileSync(path.join(HERE,n),'utf8');
      return s.includes('data-i105-switch')&&s.includes('打开或关闭电灯');}));
  ok('1.2 教材器材一件没加：仍只有收音机、旧干电池、导线；开关标成示意，不串进电路',
    /gear:\['收音机','旧干电池','导线'\]/.test(hostBlk)
    &&/data-i105-switch-demo="1"/.test(elBlk)&&/把接触画成开关（示意）/.test(elBlk)
    &&!/<line[^>]*i105-switch-blade[^>]*stroke="#475569"/.test(elBlk)
    &&/不串进电路、不新增器材、不改内核与课本读数/.test(elBlk));
  ok('1.3 内核过程量与结论闸门一行没动，课本读数／状态栏全程不被开关改',
    /const repeat=R\.changing===2;/.test(eng)&&/R\.canRun=R\.ready&&q\.step!=='judge'&&R\.changing>0/.test(eng)
    &&XS.every(x=>{const a=F(RUB,T*x),b=F(RUB,null);
      return a.statusText===b.statusText&&JSON.stringify(a.readout)===JSON.stringify(b.readout);}));
  ok('1.4 五步开关状态与教材三次观察一致：① 还没碰＝断开，② 刚接通／③ 稳定接通／④ 反复摩擦静止＝闭合',
    sw(paint({step:'tune',contact:'tap'},null)).on==='0'
    &&sw(paint({step:'once',contact:'tap'},null)).on==='1'
    &&sw(paint({step:'steady',contact:'hold'},null)).on==='1'
    &&sw(paint(RUB,null)).on==='1');
  ok('1.5 「反复摩擦」逐帧真的开合：开关状态、动触点角度、通断拍、导线端点四项同源',
    (()=>{const a=XS.map(x=>({...sw(paint(RUB,T*x)),u:T*x}));
      const pulse=a.map(z=>z.u&&+(paint(RUB,z.u).match(/data-i103-pulse="(\d)"/)||[])[1]);
      const tip=a.map(z=>z.u&&(paint(RUB,z.u).match(/data-i103-tip-x="([\d.]+)"/)||[])[1]);
      return new Set(a.map(z=>z.on)).size===2&&new Set(a.map(z=>z.blade)).size===2
        &&a.every(z=>z.label===(z.on==='1'?'闭合':'断开'))
        &&a.every((z,i)=>(z.on==='1')===(pulse[i]===1))
        &&new Set(tip).size>=3;})());
  ok('1.6 跑满帧与静止帧 SVG 逐字相同（开关也回静态态），现象文字仍读静态值',
    paint(RUB,T)===paint(RUB,null)
    &&paint({step:'tune',contact:'tap'},T)===paint({step:'tune',contact:'tap'},null));
  ok('1.7 「搭完再查外部证据」回补进学生可见的知识运用，且按级别标注不冒充教材原文',
    /开关电灯时旁边收音机的「喀喀」杂音/.test(chainBlk)
    &&/配套练习里的生活现象/.test(chainBlk)
    &&/教材规范性·强/.test(chainBlk)&&/配套练习·中，非教材原文/.test(chainBlk)
    &&/北师大版 15\.1 教案/.test(chainBlk)&&/非本课装置/.test(chainBlk)
    &&/打开或关闭电灯/.test(src)&&!src.includes('\r\n'));

  /* ---- 2. 浏览器：真人看开关、逐帧开合、放大复核不压字 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>{
    const board=document.querySelector('#board').getBoundingClientRect();
    const g=document.querySelector('#board [data-i105-switch]');
    const card=g?.querySelector('rect'),blade=g?.querySelector('[data-i105-switch-blade]');
    const big=g?[...g.querySelectorAll('text')].find(t=>/闭合|断开/.test(t.textContent)):null;
    const r=x=>x?{l:+(x.getBoundingClientRect().left-board.left).toFixed(1),
      t:+(x.getBoundingClientRect().top-board.top).toFixed(1),
      r:+(x.getBoundingClientRect().right-board.left).toFixed(1),
      b:+(x.getBoundingClientRect().bottom-board.top).toFixed(1),
      fs:parseFloat(getComputedStyle(x).fontSize||'0')}:null;
    return {step:document.querySelector('#board [data-i100-rig]')?.dataset.i100Step,
      on:g?.getAttribute('data-i105-switch'),label:g?.getAttribute('data-i105-switch-label'),
      bladeY:blade?.getAttribute('y2'),big:big?.textContent,bigFs:r(big)?.fs,card:r(card),
      pulse:document.querySelector('#board [data-i103-pulse]')?.getAttribute('data-i103-pulse'),
      tip:document.querySelector('#board [data-i103-tip-x]')?.getAttribute('data-i103-tip-x'),
      status:(document.querySelector('#status')||{}).textContent||'',
      use:(document.querySelector('[data-i102-use]')||{}).textContent||''};
  });
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(430);
  const init=await probe();
  ok('2.1 一进实验台就有开关示意卡，① 调收音机（导线还没碰电池）显示「断开」',
    init.on==='0'&&init.label==='断开'&&init.big==='断开'&&!!init.card,
    JSON.stringify({on:init.on,label:init.label,big:init.big}));
  ok('2.2 大字比原来 10px 小字明显可读，动触点在断开拍确实抬起',
    init.bigFs>=15&&Number(init.bladeY)<162,
    JSON.stringify({fs:init.bigFs,bladeY:init.bladeY}));
  const walked=[];
  for(const s of ['once','steady','rub','judge']){
    await I123(p,'step',s);await p.waitForTimeout(190);
    walked.push([s,await probe()]);
  }
  ok('2.3 真人点步骤条：② 刚接通／③ 稳定接通／④ 反复摩擦静止／⑤ 写结论都显示「闭合」，与配置同源',
    walked.every(([s,c])=>c.step===s&&c.on==='1'&&c.label==='闭合'&&Number(c.bladeY)===162),
    JSON.stringify(walked.map(([s,c])=>[s,c.on,c.label])));
  /* 第一百零六节：切到④自动一直播，不用点开始；按钮在循环态收起。 */
  await I123(p,'step','rub');await p.waitForTimeout(180);
  const frames=[];
  for(let i=0;i<9;i++){await p.waitForTimeout(320);frames.push(await probe())}
  await p.waitForTimeout(500);
  const settled=await probe();
  /* 第一百零六节：不再断言「跑完回到闭合静止帧」，改断言「一直播、仍在两态之间」。 */
  ok('2.4 切到④自动逐帧：开关一合一断、动触点跟着抬落、导线端点同步拉开、状态栏一字不变、一直不停',
    new Set(frames.map(x=>x.on)).size===2&&new Set(frames.map(x=>x.bladeY)).size===2
    &&new Set(frames.map(x=>x.tip)).size>=3
    &&frames.every(x=>(x.on==='1')===(x.pulse==='1'))
    &&frames.every(x=>(x.on==='0')===(Number(x.bladeY)<162))
    &&new Set(frames.map(x=>x.status)).size===1
    &&['0','1'].includes(settled.on)
    &&await p.evaluate(()=>labMotion.running&&!labMotion.done),
    JSON.stringify(frames.map(x=>[x.on,x.bladeY,x.tip]).slice(0,9)));
  const overlap=await p.evaluate(()=>{
    const board=document.querySelector('#board');
    const card=board.querySelector('[data-i105-switch] rect').getBoundingClientRect();
    const own=new Set([...board.querySelectorAll('[data-i105-switch] text')]);
    const texts=[...board.querySelectorAll('text')].filter(t=>!own.has(t))
      .map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
    const hit=texts.filter(t=>t.r.width&&t.r.left<card.right&&t.r.right>card.left
      &&t.r.top<card.bottom&&t.r.bottom>card.top).map(t=>t.s);
    const waves=[...board.querySelectorAll('[data-i100-waves] path')].map(x=>x.getBoundingClientRect());
    const waveHit=waves.some(w=>w.left<card.right&&w.right>card.left&&w.top<card.bottom&&w.bottom>card.top);
    const steps=[...board.querySelectorAll('[data-e85-step],[data-step]')].map(x=>x.getBoundingClientRect());
    const stepHit=steps.some(w=>w.left<card.right&&w.right>card.left&&w.top<card.bottom&&w.bottom>card.top);
    return {hit,waveHit,stepHit,card:{w:card.width,h:card.height}};
  });
  ok('2.5 放大复核：开关卡不压别的文字、不压波纹、不压步骤条（自动判据量不到的那格）',
    overlap.hit.length===0&&!overlap.waveHit&&!overlap.stepHit,
    JSON.stringify(overlap));
  ok('2.6 学生可见的「学完能用它解释」里真有开关电灯的生活现象，并标了配套练习层级',
    /开关电灯时旁边收音机的「喀喀」杂音/.test((await probe()).use)
    &&/配套练习里的生活现象/.test((await probe()).use));

  /* ---- 3. 反例与零退化 ---- */
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(400);
  ok('3.1 别的课不出现开关示意（反例：装置各按各的教材器材画）',
    !(await p.evaluate(()=>!!document.querySelector('#board [data-i105-switch]')))
    &&await p.evaluate(()=>!!document.querySelector('#board [data-i100-rig]')));
  await p.goto(all+'?exp=solenoidField');await p.waitForTimeout(380);
  ok('3.2 第二十章深链在总复习版也不出现开关示意',
    !(await p.evaluate(()=>!!document.querySelector('#board [data-i105-switch]'))));
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(400);
  const intact=await p.evaluate(()=>({rig:document.querySelector('#board [data-i100-rig]')?.dataset.i100Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    steps:document.querySelectorAll('#inquirySteps [data-step]').length,
    chain:!!document.querySelector('[data-i102-chain]:not([hidden])'),
    play:!!document.querySelector('#i103PlayBtn'),
    nan:/undefined|NaN/.test(document.querySelector('#board').innerHTML)}));
  ok('3.3 原装置／控件／读数／做中学三步／章内链／连播五步都还在，无 NaN',
    intact.rig===K&&intact.ctl===0&&intact.boardSteps===5&&intact.ro===3&&intact.steps===3
    &&intact.chain&&intact.play&&!intact.nan,JSON.stringify(intact));
  ok('3.4 0 页面错误',pageErrs.length===0,pageErrs.slice(0,4).join(' | '));
  await br.close();
  console.log(`\n=== 第一百零五节开关状态示意与外部证据回补：${pass} PASS / ${fail} FAIL ===`);
  process.exit(fail?1:0);
})();
