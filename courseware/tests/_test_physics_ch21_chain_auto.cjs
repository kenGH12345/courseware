/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百零八节专项（ken哥 指着 21.2 四段步骤条问「这几个阶段连起来播不是更好吗 为什么好拆开呢」）：
 * 改前实证（_diag_108_play.cjs）：连播按钮在 y=389 的运动条，步骤条在 SVG y=66（屏幕 ≈535），
 * 两者隔 146px；进课 phase=1 静止、要额外点一次「▶ 连播发射到接收」；
 * 连播中与播完 leverRecordGate() 都拦（播完 labMotion.done 没置位），实测点「记这一组」记录行仍是 0。
 * 判据覆盖：先猜 → 自动连播四段 → 播完停静止帧 → 能记这一组 → 可再播／回看／换课停机，
 * 课本读数与状态栏零退化、公共调度零侵入、13 份同源、0 页面错误。
 * 依据：〔教材规范性·人教版 2024 九全 21.2，强〕发射与接收是一条链；
 * 〔教材配套教学设计·中〕POE「先预测，再看结果」；〔本项目工程判断·弱〕每段 1.8 秒为课堂示意。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电磁波与通信.html');
const src=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const hostBlk=fs.readFileSync(path.join(HERE,'_100_host_block.js'),'utf8');
const blk=fs.readFileSync(path.join(HERE,'_107_chain_block.js'),'utf8');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const K='emWaveTxRx';
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};

(async()=>{
  /* ---- 1. 生成侧：只改连播块，公共调度／内核／元件一行不动 ---- */
  ok('1.1 「先猜 → 自动连播」写在独立块，先猜题 id 由宿主 GUESS_OF_EXP 声明，不硬编码 g61',
    /const guessId=\(\)=>\(typeof GUESS_OF_EXP!=='undefined'&&GUESS_OF_EXP\[K\]\)/.test(blk)
    &&/const guessed=\(\)=>/.test(blk)&&/if\(!play&&guessed\(\)&&!played\)start\(\);/.test(blk)
    &&/GUESS_OF_EXP,Object\.fromEntries\(I100_KEYS/.test(hostBlk)
    &&!/'g61'|"g61"/.test(blk));
  ok('1.2 猜完即播走冒泡阶段（捕获阶段读不到 InquiryCore 写的 state.guesses），并有 320ms 兜底',
    /document\.addEventListener\('change',e=>\{\s*if\(!active\(\)\|\|play\|\|!guessed\(\)\)return;/.test(blk)
    &&/InquiryCore 的[\s\S]{0,60}document change 监听先注册/.test(blk)
    &&/setInterval\(\(\)=>\{[\s\S]{0,400}sync\(\);\s*\},320\)/.test(blk));
  ok('1.3 自动起播不看 motionCfg()：①话筒调制是静态段 cfg 为 null，不能把整条链挡在起跑线',
    /不能用 motionCfg\(\) 当条件/.test(blk)
    &&!/\!played&&typeof motionCfg==='function'&&motionCfg\(\)/.test(blk)
    &&M.i100Frame(K,{step:'mic'},null).rig.canRun===false);
  ok('1.4 记录闸门修复：先 recalc() 回静止帧，再把 done 置 true（顺序反了会被 recalc 重置）',
    (()=>{const a=blk.indexOf('if(typeof recalc===\'function\')recalc();');
      return a>0&&blk.indexOf('labMotion.running=false;labMotion.done=true')>a
        &&/必须放在 recalc\(\) 之后/.test(blk);})()
    &&/leverRecordGate\(\) 的/.test(blk));
  ok('1.5 独立块仍不改 labTick／paintStep／InquiryCore／内核物理；21.2 未进自动播／一直播白名单',
    !/function labTick|function paintStep|InquiryCore\.init\(/.test(blk)
    &&/data-i107-play/.test(src)&&/__I107_PLAY__/.test(src)
    &&src.indexOf('第一百零七节：21.2 发射到接收四段连播')>src.indexOf('InquiryCore.init({')
    &&/const I100_AUTO=\{emWaveGeneration:\(\)=>true\}/.test(hostBlk)
    &&/emWaveTxRx:\(\)=>false/.test(hostBlk));
  ok('1.6 13 份交付同源重打包，分层源码仍 LF',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=fs.readFileSync(path.join(HERE,n),'utf8');
      return s.includes('data-i107-auto')&&s.includes('先在右栏「① 先猜」选一个想法')
        &&s.includes('labMotion.running=false;labMotion.done=true');}));

  /* ---- 2. 浏览器：真人只猜一次，四段自己连起来播 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),g=q('#board [data-i100-rig]'),c=q('#board [data-i107-chain]');
    return {step:g?.dataset.i100Step,phase:g?.dataset.i100Phase,chain:c?.dataset.i107Chain,
      progress:q('#board [data-i107-link]')?.dataset.i107Progress,
      waveFront:q('#board [data-i107-wave-front]')?.dataset.i107WaveFront,
      play:(q('#i107PlayBtn')||{}).textContent,
      note:(q('#i107PlayNote')||{}).textContent,
      disp:q('#i107PlayBtn')?getComputedStyle(q('#i107PlayBtn')).display:'none',
      guessed:window.__I107_PLAY__?.guessed(),played:window.__I107_PLAY__?.played(),
      running:labMotion.running,done:labMotion.done,
      gate:(typeof leverRecordGate==='function')?leverRecordGate():null,
      rows:document.querySelectorAll('#dataPanel tr').length,
      status:(q('#status')||{}).textContent||'',
      readout:(q('#readout')||{}).textContent||''};});
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(600);
  const first=await probe();
  ok('2.1 没先猜时不抢播：静止帧、提示「先在右栏①先猜选一个想法」，按钮仍在',
    first.phase==='1'&&!first.running&&!first.guessed&&!first.played
    &&/先猜/.test(first.note)&&first.disp!=='none'&&/连播发射到接收/.test(first.play),
    JSON.stringify({phase:first.phase,note:first.note}));
  /* 只点先猜 radio，之后一次播放按钮都不点 */
  await p.evaluate(()=>{const x=document.querySelector('input[type=radio][name^="g-"]');if(x)x.click()});
  const frames=[];
  for(let i=0;i<14;i++){await p.waitForTimeout(600);frames.push(await probe())}
  const seq=frames.map(x=>x.step).filter((v,i,a)=>v!==a[i-1]);
  ok('2.2 「连起来播不是更好吗」：猜完不再点任何播放按钮，四段自己按 ①→②→③→④ 连播',
    frames[0].guessed&&JSON.stringify(seq)===JSON.stringify(['mic','tx','rx','out'])
    &&frames.some(x=>x.step==='tx'&&Number(x.phase)>0&&Number(x.phase)<1)
    &&frames.some(x=>x.step==='rx'&&Number(x.chain)===3)
    &&frames.some(x=>x.step==='out'&&Number(x.phase)>0&&Number(x.phase)<1),
    JSON.stringify(seq));
  ok('2.3 连播是同一条链在推进，不是四张幻灯片：进度、波前、按钮提示逐段同步',
    frames.some(x=>x.step==='tx'&&Number(x.waveFront)>240)
    &&frames.some(x=>Number(x.progress)>=1)
    &&frames.filter(x=>/连播第 \d \/ 4 段/.test(x.note)).length>=4
    &&frames.every(x=>x.status.slice(0,2)!=='① 先猜'));
  const last=frames[frames.length-1];
  ok('2.4 播完停在 ④ 的静止帧，链路走到末端，按钮变「↻ 再连播一遍」',
    last.step==='out'&&last.phase==='1'&&last.progress==='1'
    &&last.play==='↻ 再连播一遍'&&!last.running&&/可以记这一组/.test(last.note),
    JSON.stringify({step:last.step,phase:last.phase,progress:last.progress,play:last.play}));
  ok('2.5 修掉「播完也记不了」：done 置位、记录闸门放行、点记这一组记录行真的增加',
    last.done===true&&last.gate.ok===true
    &&(await (async()=>{await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(260);return (await probe()).rows})())>last.rows);
  ok('2.6 课本状态栏与读数不被连播帧带偏（沿用「动画只给画法」硬规矩）',
    (()=>{const during=frames.filter(x=>x.step==='tx'&&Number(x.phase)<1);
      return during.length>=2&&new Set(during.map(x=>x.status)).size===1;})()
    &&new Set(frames.map(x=>x.readout)).size===1);
  /* 再播一遍 */
  await p.click('#i107PlayBtn');await p.waitForTimeout(500);
  const replay=await probe();
  ok('2.7 「↻ 再连播一遍」能重头播，不要求重新先猜',
    /停止连播/.test(replay.play)&&replay.step==='mic'&&replay.guessed);
  /* 中途用下拉框回看某一段 = 主动退出连播 */
  await I123(p,'step','rx');await p.waitForTimeout(420);
  const back=await probe();
  ok('2.8 四段仍可单独回看：下拉框选③会停播、停在③静止帧，按钮回到「↻ 再连播一遍」',
    back.step==='rx'&&back.phase==='1'&&back.chain==='3'
    &&!back.running&&back.play==='↻ 再连播一遍');
  /* 换课不串 */
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(520);
  const other=await probe();
  ok('2.9 换到别的课立刻停机、连播按钮收起（反例：定时器跨课乱跑）',
    other.disp==='none'&&other.chain===undefined&&!other.running);
  await p.goto(f('力学实验台.html')+'?exp='+K);await p.waitForTimeout(520);
  ok('2.10 总复习版深链同源：同样先猜后自动连播，0 页面错误',
    (await probe()).disp!=='none'&&pageErrs.length===0,JSON.stringify(pageErrs.slice(0,4)));

  console.log('=== 第一百零八节：'+pass+' PASS / '+fail+' FAIL ===');
  await br.close();
  process.exit(fail?1:0);
})();
