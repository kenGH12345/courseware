/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百零四节专项（ken哥 两张截图「只碰一次跟反复摩擦动画没区别」「没动画」）：
 * 改前实证（_diag_104_diff.cjs）：
 *  A. tap（刚接通一次）也被套了 3 个通断周期：pulse 1/0、clack 1→3、
 *     waveCycle 三次重发，和 rub（反复摩擦）几乎一样，教材三次观察分不出档；
 *  B. emWaveVacuum 默认 call='off'，四步全 canRun=0、#motionBtn hidden、
 *     状态栏写「还没呼叫」，只有手动把 call 设成 on 才有动画。
 * 判据覆盖：changing 分档、帧同态、课本读数不被动画改、步骤条主控呼叫、
 * 真人逐帧差异、静态对照反例、13 份交付同源、0 页面错误。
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
const engBlk=fs.readFileSync(path.join(HERE,'_100_engine_block.js'),'utf8');
const hostBlk=fs.readFileSync(path.join(HERE,'_100_host_block.js'),'utf8');
const playBlk=fs.readFileSync(path.join(HERE,'_103_chain_block.js'),'utf8');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const K='emWaveGeneration',V='emWaveVacuum';
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const T=M.i100MotionDuration(K);
const F=(o,u)=>M.i100Frame(K,o||{},u);
const paint=(o,u)=>EL.paint({type:'i100GenerationRig',x:0,y:0},{frame:F(o,u)});
const grab=(s,re)=>{const m=s.match(re);return m?m[1]:''};
const TAP={step:'once',contact:'tap'},RUB={step:'rub',contact:'rub'};
const XS=[0.08,0.22,0.34,0.46,0.57,0.68,0.8,0.92];
const seq=(o)=>XS.map(x=>({x,u:T*x,fr:F(o,T*x),svg:paint(o,T*x)}));

(async()=>{
  /* ---- 1. 生成侧：教材三次观察分档、呼叫档由步骤条主控 ---- */
  const a=seq(TAP),b=seq(RUB);
  ok('1.1 内核按「电流是否迅速变化」分档：只有反复摩擦走时断时续节奏，源块与正式内核同源',
    /const repeat=R\.changing===2;/.test(eng)&&/const cyc=repeat\?3:0/.test(eng)
    &&/F\.anim\.rub=repeat&&ph<1\?/.test(eng)&&/F\.anim\.pulse=repeat&&ph<1\?/.test(eng)
    &&/第一百零四节/.test(engBlk)&&eng.slice(eng.indexOf('/* ---- 第一百节')).includes(engBlk.trim().slice(0,200))
    &&/刚接通时电流从无到有/.test(engBlk));
  ok('1.2 「只碰一次」全程一次火花、一圈波纹涨满、一声「咔」：端点不刮、通断拍不变、不写接通/断开',
    a.every(z=>z.fr.anim.pulse===1&&z.fr.anim.clack===1&&z.fr.anim.rub===0)
    &&a.every(z=>/data-i100-spark="1"/.test(z.svg)&&!/>(接通|断开)</.test(z.svg))
    &&a.every(z=>grab(z.svg,/data-i103-tip-x="([\d.]+)"/)==='246')
    &&a.map(z=>z.fr.anim.waveCycle).every((v,i,arr)=>i===0||v>arr[i-1])
    &&F(TAP,null).anim.clack===1,JSON.stringify(a.map(z=>[z.fr.anim.pulse,z.fr.anim.clack,z.fr.anim.waveCycle])).slice(0,400));
  ok('1.3 「反复摩擦」才是三拍时断时续：端点往复、火花闪灭、咔声 1→3、波纹三次重发',
    new Set(b.map(z=>grab(z.svg,/data-i103-tip-x="([\d.]+)"/))).size>=3
    &&new Set(b.map(z=>z.fr.anim.pulse)).size===2
    &&b.some(z=>/data-i100-spark="1"/.test(z.svg))&&b.some(z=>!/data-i100-spark="1"/.test(z.svg))
    &&new Set(b.map(z=>z.fr.anim.clack)).size>=2&&Math.max(...b.map(z=>z.fr.anim.clack))===3
    &&b.some((z,i)=>i>0&&z.fr.anim.waveCycle<b[i-1].fr.anim.waveCycle)
    &&b.some(z=>/>断开</.test(z.svg))&&b.some(z=>/>接通</.test(z.svg)),
    JSON.stringify(b.map(z=>[z.fr.anim.pulse,z.fr.anim.clack,z.fr.anim.waveCycle])).slice(0,400));
  ok('1.4 两档动画在中间帧真的长得不一样，静止帧也不同（一声咔 vs 连续咔咔）',
    a.some((z,i)=>z.svg!==b[i].svg)
    &&paint(TAP,null)!==paint(RUB,null)
    &&+(grab(paint(TAP,null),/data-i100-bell-n="(\d+)"/)||0)===1
    &&+(grab(paint(RUB,null),/data-i100-bell-n="(\d+)"/)||0)===3);
  ok('1.5 两档跑满帧与静止帧 SVG 逐字相同，课本读数与状态栏全程不被动画改',
    [TAP,RUB].every(o=>paint(o,T)===paint(o,null)
      &&seq(o).every(z=>z.fr.statusText===F(o,null).statusText
        &&JSON.stringify(z.fr.readout)===JSON.stringify(F(o,null).readout))));
  ok('1.6 能跑动画的分组没被改窄：刚接通与反复摩擦都亮按钮，稳定接通仍不亮',
    M.i100Physics(K,M.i100Params(K,TAP)).canRun===true
    &&M.i100Physics(K,M.i100Params(K,RUB)).canRun===true
    &&M.i100Physics(K,M.i100Params(K,{step:'steady',contact:'hold'})).canRun===false
    &&M.i100Physics(K,M.i100Params(K,{step:'judge',contact:'rub'})).canRun===false);
  ok('1.7 真空传播「抽空再呼叫」由步骤条主控：配置声明、装配器带出、宿主按配置联动不写实验名',
    /stepCall:\{air:'on',pump:'on',vacuum:'on'\}/.test(hostBlk)
    &&/stepCall:D\.stepCall/.test(hostBlk)
    &&/if\(key==='step'&&cfg\.stepCall&&cfg\.stepCall\[val\]\)/.test(src)
    &&/state\.p\.call=cfg\.stepCall\[val\]/.test(src)
    &&/if\(key==='step'&&cfg\.stepContact&&cfg\.stepContact\[val\]\)/.test(src));
  ok('1.8 一进实验台就在「用另一部手机呼叫」，不再默认停在没拨打；103 连播块零退化',
    /defaults:\{step:'air',place:'glass',call:'on'\}/.test(hostBlk)
    &&/defaults:\{step:'air',place:'glass',call:'on'\}/.test(src)
    &&/data-i103-play/.test(src)&&/const CONTACT=\{once:'tap',steady:'hold',rub:'rub'\}/.test(playBlk)
    &&src.indexOf('第一百零三节：21.1 五步连播')>src.indexOf('InquiryCore.init({'));
  ok('1.9 13 份交付同源重打包，分层源码仍 LF（不被产线写成 CRLF）',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=fs.readFileSync(path.join(HERE,n),'utf8');
      return s.includes('const repeat=R.changing===2')&&s.includes("defaults:{step:'air',place:'glass',call:'on'}")
        &&s.includes('cfg.stepCall&&cfg.stepCall[val]')&&s.includes('data-i103-play');}));

  /* ---- 2. 浏览器：真人点步骤条、逐帧动画、反例 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>{
    const g=document.querySelector('#board [data-i100-rig]');
    const inner=document.querySelector('#board [data-i103-pulse]');
    return {step:g?.dataset.i100Step,canRun:g?.dataset.i100CanRun,phase:g?.dataset.i100Phase,
      stepSel:state.p.step,
      call:document.querySelector('#controls select[data-key="call"]')?.value,
      contact:state.p.contact,
      airDots:+(document.querySelector('#board [data-i100-air-dots]')?.getAttribute('data-i100-air-dots')||-1),
      piston:document.querySelector('#board [data-i100-pump-piston]')?.getAttribute('data-i100-pump-piston')||'',
      waves:document.querySelectorAll('#board [data-i100-waves] path').length,
      pulse:inner?.getAttribute('data-i103-pulse'),clack:inner?.getAttribute('data-i103-clack'),
      tip:document.querySelector('#board [data-i103-tip-x]')?.getAttribute('data-i103-tip-x'),
      spark:!!document.querySelector('#board [data-i100-spark]'),
      bell:+(document.querySelector('#board [data-i100-bell]')?.getAttribute('data-i100-bell-n')||-1),
      status:(document.querySelector('#status')||{}).textContent||'',
      motion:document.querySelector('#motionBtn')?.style.display==='none'?'hidden':document.querySelector('#motionBtn')?.textContent};
  });
  await p.goto(topic+'?exp='+V);await p.waitForTimeout(430);
  const init=await probe();
  ok('2.1 真人深链一进第二课就有播放按钮、步骤条已在「呼叫」态，不是静态死图',
    init.call==='on'&&init.canRun==='1'&&init.motion!=='hidden'
    &&/用另一部手机呼叫/.test(init.status)&&init.waves===4,
    JSON.stringify({call:init.call,canRun:init.canRun,motion:init.motion,status:init.status.slice(0,60)}));
  const walked=[];
  for(const s of ['air','pump','vacuum','judge']){
    await I123(p,'step',s);await p.waitForTimeout(190);
    walked.push([s,await probe()]);
  }
  ok('2.2 四步都维持「用另一部手机呼叫」；前三步可播放、空气点 16→8→0、抽气机活塞出现，④ 写结论不空转',
    walked.every(([s,c])=>c.call==='on'&&c.step===s&&c.stepSel===s)
    &&walked[0][1].canRun==='1'&&walked[1][1].canRun==='1'&&walked[2][1].canRun==='1'
    &&walked[3][1].canRun==='0'&&walked[3][1].motion==='hidden'
    &&walked[0][1].airDots===16&&walked[1][1].airDots===8&&walked[2][1].airDots===0
    &&!walked[0][1].piston&&!!walked[1][1].piston,
    JSON.stringify(walked.map(([s,c])=>[s,c.call,c.canRun,c.airDots,c.piston])).slice(0,500));
  await I123(p,'step','vacuum');await p.waitForTimeout(170);
  await p.click('#motionBtn');
  const frames=[];
  for(let i=0;i<6;i++){await p.waitForTimeout(560);frames.push(await probe())}
  await p.waitForTimeout(650);
  const settled=await probe();
  ok('2.3 真空传播点「开始实验」逐帧有过程：空气点递减、抽气机活塞移动、状态栏一字不改、跑完回静止帧',
    new Set(frames.map(x=>x.airDots)).size>=3&&new Set(frames.map(x=>x.piston)).size>=3
    &&frames.some(x=>Number(x.phase)>0&&Number(x.phase)<1)
    &&new Set(frames.map(x=>x.status)).size===1&&settled.phase==='1',
    JSON.stringify(frames.map(x=>[x.phase,x.airDots,x.piston])).slice(0,600));
  await p.selectOption('#controls select[data-key="call"]','off');await p.waitForTimeout(200);
  const noCall=await probe();
  ok('2.4 反例：手动选「不呼叫」仍是静态对照，按钮收起、状态栏写还没呼叫、不假装动画',
    noCall.call==='off'&&noCall.canRun==='0'&&noCall.motion==='hidden'
    &&/还没呼叫/.test(noCall.status),JSON.stringify({call:noCall.call,canRun:noCall.canRun,status:noCall.status.slice(0,60)}));
  await I123(p,'step','pump');await p.waitForTimeout(200);
  ok('2.5 反例回补：换步骤后步骤条把呼叫档带回来，不会一直卡在「没拨打」',
    (await probe()).call==='on'&&(await probe()).canRun==='1');

  await p.goto(topic+'?exp='+K);await p.waitForTimeout(400);
  const tapFrames=[],rubFrames=[];
  for(const [step,contact,out] of [['once','tap',tapFrames],['rub','rub',rubFrames]]){
    /* 第一百零六节：第一课切状态就自动播，② 播一次、④ 一直播，都不用点开始。 */
    await I123(p,'step',step);await p.waitForTimeout(170);
    for(let i=0;i<8;i++){await p.waitForTimeout(310);out.push(await probe())}
    await p.waitForTimeout(500);
  }
  ok('2.6 真人逐帧：② 只碰一次端点不动、通断拍恒接通、咔声恒 1、波纹不闪；④ 反复摩擦四项都在变',
    /* 只碰一次的波纹是「一圈涨满」：圈数随半径从 3 涨到 4，但一帧都不许闪灭；
     * 反复摩擦才在断开拍归零。初版判据写死 every===4 是判据自身把涨满过程当失败。 */
    new Set(tapFrames.map(x=>x.tip)).size===1&&new Set(tapFrames.map(x=>x.pulse)).size===1
    &&new Set(tapFrames.map(x=>x.clack)).size===1&&tapFrames.every(x=>x.waves>=3)
    &&new Set(rubFrames.map(x=>x.tip)).size>=3&&new Set(rubFrames.map(x=>x.pulse)).size===2
    &&new Set(rubFrames.map(x=>x.clack)).size>=2&&rubFrames.some(x=>x.waves===0),
    JSON.stringify({tap:tapFrames.map(x=>[x.pulse,x.clack,x.tip]),rub:rubFrames.map(x=>[x.pulse,x.clack,x.tip])}).slice(0,700));
  ok('2.7 两档动画过程里状态栏各自不变，且两次状态栏不是同一句话',
    new Set(tapFrames.map(x=>x.status)).size===1&&new Set(rubFrames.map(x=>x.status)).size===1
    &&tapFrames[0].status!==rubFrames[0].status);

  /* ---- 3. 反例与零退化 ---- */
  const first=await probe();
  ok('3.1 第一课没有「是否呼叫」控件，也不受 stepCall 影响；连播五步按钮仍在',
    !first.call&&await p.evaluate(()=>!document.querySelector('#controls select[data-key="call"]'))
    &&await p.evaluate(()=>!!document.querySelector('#i103PlayBtn')));
  await p.goto(all+'?exp=solenoidField');await p.waitForTimeout(380);
  /* 第九十七节元件的锚点是 data-em97-rig，初版写成 data-em-rig 属判据自身笔误。 */
  ok('3.2 第二十章深链在总复习版不受 stepCall 联动影响，装置照旧',
    await p.evaluate(()=>!document.querySelector('#controls select[data-key="call"]')
      &&!!document.querySelector('#board [data-em97-rig]')));
  await p.goto(topic);await p.waitForTimeout(400);
  const intact=await p.evaluate(()=>({rig:document.querySelector('#board [data-i100-rig]')?.dataset.i100Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    steps:document.querySelectorAll('#inquirySteps [data-step]').length,
    chain:!!document.querySelector('[data-i102-chain]:not([hidden])'),
    nan:/undefined|NaN/.test(document.querySelector('#board').innerHTML)}));
  /* 第一百零二节设计：章内链只在单课深链（SINGLE_LESSON）下出现，
   * 不带 ?exp= 的主题首页不显示它，初版判据在这里写反了。 */
  ok('3.3 原装置／控件／读数／做中学三步都在、无 NaN；章内链按设计只在深链单课出现',
    intact.rig===K&&intact.ctl===0&&intact.boardSteps===5&&intact.ro===3&&intact.steps===3&&!intact.chain&&!intact.nan,
    JSON.stringify(intact));
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(380);
  ok('3.3b 深链单课里章内链仍在（第一百零二节零退化）',
    await p.evaluate(()=>!!document.querySelector('[data-i102-chain]:not([hidden])')));
  ok('3.4 0 页面错误',pageErrs.length===0,pageErrs.slice(0,4).join(' | '));
  await br.close();
  console.log(`\n=== 第一百零四节「碰一下 vs 反复摩擦」与真空呼叫动画：${pass} PASS / ${fail} FAIL ===`);
  process.exit(fail?1:0);
})();
