/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百零六节专项（ken哥「状态切换完就自动一直播，不用点开始，也不用停下来，除非真的是一次的」）：
 * 改前实证（_diag_106_auto.cjs）：切到④反复摩擦后 4.6 秒画面完全静止（phase=1），
 * 必须点「▶ 开始实验」；点了 3.2 秒跑完就停，按钮变「↻ 再做一次」。
 * 判据覆盖：自动起播、一直循环不停、按钮收起、一次性的只播一次、静态对照不播、
 * 记录闸门不被循环卡死、其它三课仍「先猜→点开始→记录」、连播零退化、13 份交付、0 页面错误。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电磁波与通信.html');
const all=f('力学实验台.html');
const src=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const hostBlk=fs.readFileSync(path.join(HERE,'_100_host_block.js'),'utf8');
const autoBlk=fs.readFileSync(path.join(HERE,'_106_auto_block.js'),'utf8');
const playBlk=fs.readFileSync(path.join(HERE,'_103_chain_block.js'),'utf8');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const K='emWaveGeneration';
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};

(async()=>{
  /* ---- 1. 生成侧：配置化分档，公共调度改动最小 ---- */
  ok('1.1 自动播／一直播都由配置表声明：只有 21.1 第一课自动播，只有「反复摩擦」一直播',
    /const I100_AUTO=\{emWaveGeneration:\(\)=>true\}/.test(hostBlk)
    &&/emWaveGeneration:p=>p\.step==='rub'/.test(hostBlk)
    &&/function i100Loop\(k,p\)/.test(hostBlk)&&/function i100Auto\(k,p\)/.test(hostBlk)
    &&/endless:p=>i100Loop\(k,p\),replayAt:p=>E\.i100MotionDuration\(k\)/.test(hostBlk)
    &&/I100_LOOP/.test(src)&&/i106Auto/.test(src));
  ok('1.2 复用已验证的 endless/replayAt：labTick 只把布尔判改成可动态判，旧机械能实验一行不退',
    /typeof cfg\.endless==='function'\?cfg\.endless\(state\.p,labMotion\):cfg\.endless/.test(src)
    &&(src.match(/endless:true/g)||[]).length>=3
    &&/第一百零六节/.test(src)&&!/function labTick/.test(autoBlk)
    &&!/paintStep\s*=/.test(autoBlk)&&!/InquiryCore\.init\(/.test(autoBlk));
  ok('1.3 循环态不会被「跑完才让记」永远卡住，一次性态仍要跑完才记',
    /if\(typeof i100Loop==='function'&&i100Loop\(state\.exp,state\.p\)\)return \{ok:true\}/.test(src)
    &&/这一组过程会自己走完，等它走完再记这一组/.test(src)
    &&/if\(motionCfg\(\)&&!labMotion\.done\)return \{ok:false/.test(src));
  ok('1.4 自动播是末尾独立 script，不改逐帧调度／画帧／做中学骨架；连播块零退化',
    src.indexOf('第一百零六节：切换即自动播')>src.indexOf('InquiryCore.init({')
    &&src.indexOf('第一百零六节：切换即自动播')>src.indexOf('第一百零三节：21.1 五步连播')
    &&/const CONTACT=\{once:'tap',steady:'hold',rub:'rub'\}/.test(playBlk)
    &&/data-i103-play/.test(src)&&/function labTick|function paintStep/.test(src)
    &&/setInterval\(sync,240\)/.test(autoBlk)&&/addEventListener\('change'/.test(autoBlk));
  ok('1.5 13 份交付同源重打包，分层源码仍 LF',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=fs.readFileSync(path.join(HERE,n),'utf8');
      return s.includes('i106Auto')&&s.includes('I100_AUTO={emWaveGeneration')
        &&s.includes('这一组过程会自己走完')&&s.includes("typeof cfg.endless==='function'");}));
  ok('1.6 内核一分档、过程量与课本读数都没被自动播改动',
    /const repeat=R\.changing===2;/.test(eng)
    &&/R\.canRun=R\.ready&&q\.step!=='judge'&&R\.changing>0/.test(eng)
    &&M.i100Frame(K,{step:'rub',contact:'rub'},null).anim.pulse===1);

  /* ---- 2. 浏览器：真人切状态、一直播、按钮、记录闸门 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>({step:document.querySelector('#board [data-i100-rig]')?.dataset.i100Step,
    phase:document.querySelector('#board [data-i100-rig]')?.dataset.i100Phase,
    pulse:document.querySelector('#board [data-i103-pulse]')?.getAttribute('data-i103-pulse'),
    sw:document.querySelector('#board [data-i105-switch]')?.getAttribute('data-i105-switch-label'),
    btnDisp:getComputedStyle(document.querySelector('#motionBtn')).display,
    btn:document.querySelector('#motionBtn')?.textContent,
    hint:(document.querySelector('#motionHint')||{}).textContent||'',
    loop:document.body.classList.contains('i106-loop'),
    running:labMotion.running,done:labMotion.done,
    rows:document.querySelectorAll('#dataPanel tr').length,
    status:(document.querySelector('#status')||{}).textContent||''}));
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(430);
  await I123(p,'step','rub');await p.waitForTimeout(200);
  const loopFrames=[];
  for(let i=0;i<12;i++){await p.waitForTimeout(420);loopFrames.push(await probe())}
  const ph=loopFrames.map(x=>Number(x.phase));
  ok('2.1 切到④不用点开始就自动播：12 次采样全程在跑、done 一直为假、相位确实归零重播过',
    loopFrames.every(x=>x.running&&!x.done&&Number(x.phase)>0&&Number(x.phase)<=1)
    /* 归零重播那一瞬可能恰好采到 phase=1.00（第一百零七节全量回归实测），
     * 仍要求 12 帧里至少 10 帧严格在 (0,1)：是采样边界，不是放宽「一直播」。 */
    &&loopFrames.filter(x=>Number(x.phase)<1).length>=10
    &&ph.some((v,i)=>i>0&&v<ph[i-1]-0.3)
    &&new Set(loopFrames.map(x=>x.pulse)).size===2
    &&new Set(loopFrames.map(x=>x.sw)).size===2,
    JSON.stringify(ph.map(x=>x.toFixed(2))));
  ok('2.2 循环态看不到「开始／停止」按钮，提示语说明不用点开始也不会停',
    loopFrames.every(x=>x.btnDisp==='none'&&x.loop)
    &&/不用点开始，也不会停/.test(loopFrames[0].hint),
    JSON.stringify({disp:loopFrames[0].btnDisp,hint:loopFrames[0].hint.slice(0,80)}));
  ok('2.3 一直播的同时状态栏一字不改（课本现象不与动画帧混写）',
    new Set(loopFrames.map(x=>x.status)).size===1);
  const before=await probe();
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(200);
  const after=await probe();
  ok('2.4 循环态随时能记这一组：记录闸门放行、记录行数增加，不用等「跑完」',
    after.rows>before.rows&&!(await p.evaluate(()=>/先点|等这一组过程/.test((document.querySelector('#toast')||{}).textContent||''))),
    JSON.stringify({before:before.rows,after:after.rows}));
  /* 一次性的：② 只碰一次自动播一次然后停 */
  await I123(p,'step','once');await p.waitForTimeout(260);
  const onceMid=await probe();
  await p.waitForTimeout(3600);
  const onceEnd=await probe();
  ok('2.5 「除非真的是一次的」：② 只碰一次切到就自动播一次，跑完停在静止帧，不反复重来',
    Number(onceMid.phase)>0&&Number(onceMid.phase)<1&&onceMid.running
    &&onceEnd.phase==='1'&&!onceEnd.running&&onceEnd.done&&!onceEnd.loop
    &&onceEnd.btnDisp!=='none',
    JSON.stringify({mid:onceMid.phase,end:onceEnd.phase,running:onceEnd.running,done:onceEnd.done}));
  await I123(p,'step','steady');await p.waitForTimeout(400);
  const steady=await probe();
  ok('2.6 ③ 稳定接通是静态对照，不自动播也不亮按钮（反例：按钮亮着空转）',
    steady.phase==='1'&&!steady.running&&steady.btnDisp==='none'&&!steady.loop);
  /* 其它三课仍保持「先猜 → 点开始实验 → 记录」 */
  const others=[];
  for(const [k,s] of [['emWaveVacuum','vacuum'],['emWaveTxRx','tx']]){
    await p.goto(topic+'?exp='+k);await p.waitForTimeout(400);
    await I123(p,'step',s);await p.waitForTimeout(400);
    others.push([k,await probe()]);
  }
  ok('2.7 其它三课仍要「先猜 → 点开始实验 → 记录」：自动播不越界、按钮还在、首屏不抢先看现象',
    others.every(([k,c])=>c.phase==='1'&&!c.running&&!c.loop&&c.btnDisp!=='none'
      &&/开始实验/.test(c.btn)),JSON.stringify(others.map(([k,c])=>[k,c.phase,c.btn])));
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(420);
  ok('2.8 连播五步按钮仍在；连播到④时循环自己接上，不用连播块再点开始',
    await p.evaluate(()=>!!document.querySelector('#i103PlayBtn'))
    &&await p.evaluate(()=>typeof startLabMotion==='function'));
  await p.click('#i103PlayBtn');
  const chain=[];
  for(let i=0;i<6;i++){await p.waitForTimeout(1500);chain.push(await probe())}
  ok('2.9 连播按顺序推进，到④仍是自动一直播、按钮收起、状态栏不变',
    chain.some(c=>c.step==='tune')&&chain.some(c=>c.step==='rub')
    &&chain.filter(c=>c.step==='rub').every(c=>c.running&&c.loop&&c.btnDisp==='none')
    &&new Set(chain.map(c=>c.status)).size<=5,
    JSON.stringify(chain.map(c=>[c.step,c.running,c.loop,c.btnDisp])).slice(0,500));

  /* ---- 3. 反例与零退化 ---- */
  await p.goto(all+'?exp=solenoidField');await p.waitForTimeout(380);
  ok('3.1 第二十章深链不受自动播影响，也不带循环标记',
    await p.evaluate(()=>!document.body.classList.contains('i106-loop')
      &&getComputedStyle(document.querySelector('#motionBtn')).display!=='none'));
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(400);
  const intact=await p.evaluate(()=>({rig:document.querySelector('#board [data-i100-rig]')?.dataset.i100Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    steps:document.querySelectorAll('#inquirySteps [data-step]').length,
    chain:!!document.querySelector('[data-i102-chain]:not([hidden])'),
    sw:!!document.querySelector('#board [data-i105-switch]'),
    nan:/undefined|NaN/.test(document.querySelector('#board').innerHTML)}));
  ok('3.2 原装置／控件／读数／做中学三步／章内链／开关示意都还在，无 NaN',
    intact.rig===K&&intact.ctl===0&&intact.boardSteps===5&&intact.ro===3&&intact.steps===3
    &&intact.chain&&intact.sw&&!intact.nan,JSON.stringify(intact));
  ok('3.3 0 页面错误',pageErrs.length===0,pageErrs.slice(0,4).join(' | '));
  await br.close();
  console.log(`\n=== 第一百零六节切换即自动播、反复摩擦一直播：${pass} PASS / ${fail} FAIL ===`);
  process.exit(fail?1:0);
})();
