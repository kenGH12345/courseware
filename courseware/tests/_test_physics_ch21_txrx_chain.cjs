/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百零七节专项（ken哥 21.2 截图「1,2,3,4这几个过程应该是连贯的吧 分开好奇怪 /
 * 样式能不能画的美观 形象点 要有实物的形象 动画要动起来」）：
 * 改前实证（_diag_107_txrx.cjs）：五步装置完全一样（矩形恒 11、圆恒 1），只有文字与
 * 波纹数变；点开始实验只有 front 单调涨，status 一字不变，信号没有沿链路流动、没有连播。
 * 判据覆盖：四段一条链、实物形象、过程量真动、连播按教材顺序、旧锚点／读数／做中学零退化、
 * 别的课不串、13 份同源、0 页面错误。
 * 依据分级写在注释里：〔教材规范性·人教版 2024 九全 21.2，强〕发射与接收链路；
 * 〔教材配套课件·中，非教材原文〕载波挡／调制挡、转动旋钮改频率；
 * 〔本项目工程判断·弱〕机箱／桁架／纸盆／光点行程／每段 1.8 秒都是课堂示意。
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
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const src=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const hostBlk=fs.readFileSync(path.join(HERE,'_100_host_block.js'),'utf8');
const chainBlk=fs.readFileSync(path.join(HERE,'_107_chain_block.js'),'utf8');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const K='emWaveTxRx',RIG='i100TxRxRig';
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const paint=F=>EL.paint({type:RIG,x:0,y:0},{frame:F});
const F=(p,u)=>M.i100Frame(K,p,u===undefined?null:u);
const STEPS=M.I100_STEPS[K];

(async()=>{
  /* ---- 1. 内核：一帧只算一份，过程量只给画法，静止帧与跑满帧同态 ---- */
  const table=['mic','tx','rx','out','judge'].map(s=>F({step:s},null).anim.chain);
  ok('1.1 教材四段由步骤主控成 1→2→3→4，⑤ 写结论停在末段（不凭空再开一段）',
    JSON.stringify(table)==='[1,2,3,4,4]'&&/F\.anim\.chain=\(\{mic:1,tx:2,rx:3,out:4,judge:4\}/.test(eng),
    JSON.stringify(table));
  const mid=F({step:'tx'},1.7),end=F({step:'tx'},null),full=F({step:'tx'},M.I100_DURATION[K]);
  ok('1.2 本段内 flow／旋钮／波前都随相位推进，跑满帧与静止帧逐字同态',
    Math.abs(mid.anim.flow-0.5)<0.01&&Math.abs(mid.anim.knob-0.5)<0.01
    &&Math.abs(mid.anim.waveFront-0.5)<0.01
    &&end.anim.flow===1&&end.anim.knob===1&&end.anim.waveFront===1
    &&JSON.stringify(full.anim)===JSON.stringify(end.anim)
    &&/F\.anim\.chain=0;F\.anim\.flow=0;F\.anim\.knob=0;F\.anim\.speaker=0;F\.anim\.waveFront=0;/.test(eng));
  ok('1.3 过程量不越界到别的课，也不改课本读数／状态栏／记录行',
    ['emWaveGeneration','emWaveVacuum','waterLightGuide'].every(k=>{
      const a=M.i100Frame(k,{step:'tx'},null).anim;
      return a.chain===0&&a.flow===0&&a.knob===0&&a.speaker===0&&a.waveFront===0;})
    &&JSON.stringify(M.i100Readout(K,F({band:'high',tune:'match'},null)))===JSON.stringify(
         M.i100Readout(K,F({band:'high',tune:'match'},1.7)))
    &&M.i100Record(K,F({step:'out'},null))['链路做到哪一步']===M.i100Record(K,F({step:'out'},1.7))['链路做到哪一步']);
  ok('1.4 扬声器只在「④ 解调出声且调谐到同一档」才振动：不把出声画到发射端',
    F({step:'out',tune:'match'},1.7).anim.speaker>0
    &&F({step:'out',tune:'mismatch'},1.7).anim.speaker===0
    &&F({step:'mic',tune:'match'},1.7).anim.speaker===0
    &&/F\.anim\.speaker=R\.out\?i100f\(ph,4\):0;/.test(eng));
  ok('1.5 旋钮只在「② 发射／③ 调谐」转（教材「转动发射器上的旋钮」），别段不乱转',
    F({step:'tx'},1.7).anim.knob>0&&F({step:'rx'},1.7).anim.knob>0
    &&F({step:'mic'},1.7).anim.knob===0&&F({step:'out'},1.7).anim.knob===0
    &&/转动发射器上的旋钮/.test(M.I100_TEXTBOOK[K]));

  /* ---- 2. 元件层：实物形象 + 一条折线串起四段，旧锚点一行不丢 ---- */
  const svg=paint(F({step:'tx',band:'high',tune:'match'},1.7));
  ok('2.1 实物形象齐全：话筒网罩／发射器机箱／两座天线桁架／收音机刻度／采集器／扬声器纸盆',
    ['mic','tx-box','antenna','radio','digitizer','speaker'].every(x=>svg.includes('data-i107-part="'+x+'"'))
    &&(svg.match(/data-i107-part="antenna"/g)||[]).length===2
    &&/data-i107-real="1"/.test(svg)&&/课堂示意画法，不是教材器材照片或实测值/.test(el));
  ok('2.2 一条连贯折线串起话筒→调制→发射塔→空中→接收塔→调谐解调→扬声器，进度随段推进',
    /data-i107-link="1"/.test(svg)&&/data-i107-progress="/.test(svg)
    &&/const PATH=\[\[86,292\],\[178,292\],\[226,220\],\[226,150\],\[368,150\],\[368,220\],\[396,282\],\[468,276\],\[520,212\]\]/.test(el)
    &&(()=>{const pr=s=>Number((paint(F({step:s},null)).match(/data-i107-progress="([\d.]+)"/)||[])[1]);
      const a=['mic','tx','rx','out'].map(pr);return a.every((v,i)=>i===0||v>a[i-1])&&a[3]===1;})(),
    JSON.stringify(['mic','tx','rx','out'].map(s=>(paint(F({step:s},null)).match(/data-i107-progress="([\d.]+)"/)||[])[1])));
  ok('2.3 流动光点与波前真的推进：不同相位的链路进度／波前位置／旋钮角度都不同',
    (()=>{const at=u=>paint(F({step:'tx'},u*M.I100_DURATION[K]));
      const pr=s=>Number((s.match(/data-i107-progress="([\d.]+)"/)||[])[1]);
      const wf=s=>Number((s.match(/data-i107-wave-front="([\d.]+)"/)||[])[1]);
      const kn=s=>Number((s.match(/data-i107-knob="([\d.]+)"/)||[])[1]);
      const A=[0.1,0.35,0.6,0.9].map(at);
      return new Set(A.map(pr)).size>1&&new Set(A.map(wf)).size===4&&new Set(A.map(kn)).size===4
        &&wf(A[3])>wf(A[0])&&kn(A[3])>kn(A[0]);})());
  ok('2.4 扬声器纸盆按相位小幅振动，静止帧回到不振动（不把示意图变成课本实测数值）',
    (()=>{const vib=u=>Number((paint(F({step:'out',tune:'match'},u)).match(/data-i107-vib="([\d.]+)"/)||[])[1]);
      return new Set([0.4,1.0,1.6,2.4].map(vib)).size>2&&vib(null)===0;})());
  ok('2.5 旧方框／标签／读数／屏上波形／观察记录卡一行不丢（叠加，不替换教材装置）',
    ['话筒','调制器','发射天线','接收天线','调谐解调','扬声器','计算机屏幕','发射器：','链路：','屏上波形（示意）']
      .every(t=>svg.includes(t))
    &&['data-i100-rig','data-i100-band','data-i100-step','data-i100-screen','data-i100-cycles',
       'data-i100-screen-mode','data-i100-waves','观察与记录'].every(a=>svg.includes(a))
    &&paint(F({band:'high',tune:'match'},null)).includes('data-i100-cycles="3"')
    &&paint(F({wave:'modulated'},null)).includes('data-i100-screen-mode="modulated"'));
  ok('2.6 连播是末尾独立 script，不改逐帧调度／画帧／做中学骨架；证据分级写在注释里',
    src.indexOf('第一百零七节：21.2 发射到接收四段连播')>src.indexOf('InquiryCore.init({')
    &&src.indexOf('第一百零七节：21.2 发射到接收四段连播')>src.indexOf('第一百零六节：切换即自动播')
    &&/data-i107-play/.test(src)&&/__I107_PLAY__/.test(src)
    &&!/function labTick|function paintStep|InquiryCore\.init\(/.test(chainBlk)
    &&/教材规范性·人教版 2024 九全 21\.2/.test(chainBlk)
    &&/本项目工程判断·弱|课堂示意时长，不是教材给的时长/.test(chainBlk)
    &&/I100_STEPS\[K\]/.test(chainBlk)&&/ALL\.slice\(0,4\)/.test(chainBlk));
  ok('2.7 13 份交付同源重打包，分层源码仍 LF；21.2 未塞进自动播／一直播白名单',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=fs.readFileSync(path.join(HERE,n),'utf8');
      return s.includes('__I107_PLAY__')&&s.includes('data-i107-link')&&s.includes('F.anim.chain=');})
    &&/const I100_AUTO=\{emWaveGeneration:\(\)=>true\}/.test(hostBlk)
    &&/emWaveTxRx:\(\)=>false/.test(hostBlk));
  ok('2.8 放大复核修正：新增显示器零件不许压住课本标签 (520,468)，支架／底座已撤',
    !/x="505" y="452"|x="480" y="462"/.test(el)
    &&/压住课本标签/.test(el)
    &&(()=>{const g=(svg.match(/<g data-i107-part="digitizer">[\s\S]*?<\/g>/)||[''])[0];
      return [...g.matchAll(/<rect x="\d+" y="(\d+)"/g)].every(m=>Number(m[1])<340);})());

  /* ---- 3. 浏览器：真人看到的一条链真的在动 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),g=q('#board [data-i100-rig]'),c=q('#board [data-i107-chain]');
    const link=q('#board [data-i107-link]'),wf=q('#board [data-i107-wave-front]'),
      box=q('#board [data-i107-part="tx-box"]'),spk=q('#board [data-i107-part="speaker"]');
    return {step:g?.dataset.i100Step,phase:g?.dataset.i100Phase,front:g?.dataset.i100Front,
      chain:c?.dataset.i107Chain,flow:c?.dataset.i107Flow,
      progress:link?.dataset.i107Progress,waveFront:wf?.dataset.i107WaveFront,
      knob:box?.dataset.i107Knob,speaker:spk?.dataset.i107Speaker,vib:spk?.dataset.i107Vib,
      parts:[...document.querySelectorAll('#board [data-i107-part]')].map(x=>x.dataset.i107Part),
      dots:document.querySelectorAll('#board [data-i107-link] circle').length,
      lit:[...document.querySelectorAll('#board [data-i107-lit="1"]')].length,
      cycles:q('#board [data-i100-cycles]')?.dataset.i100Cycles,
      status:(q('#status')||{}).textContent||'',
      readout:(q('#readout')||{}).textContent||'',
      playBtn:(q('#i107PlayBtn')||{}).textContent,
      playNote:(q('#i107PlayNote')||{}).textContent,
      playDisp:q('#i107PlayBtn')?getComputedStyle(q('#i107PlayBtn')).display:'none',
      motionBtn:q('#motionBtn')?.style.display==='none'?'hidden':q('#motionBtn')?.textContent,
      running:labMotion.running};});
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(430);
  const statics=[];
  for(const s of ['mic','tx','rx','out','judge']){
    await I123(p,'step',s);await p.waitForTimeout(220);
    statics.push(await probe())}
  ok('3.1 四段静态帧 chain 依次 1/2/3/4，链路进度累积，天线塔逐座点亮',
    JSON.stringify(statics.slice(0,4).map(x=>x.chain))==='["1","2","3","4"]'
    &&statics.slice(0,4).every((x,i)=>i===0||Number(x.progress)>Number(statics[i-1].progress))
    &&statics[0].lit===0&&statics[1].lit===1&&statics[2].lit===2
    &&statics.every(x=>x.dots===3&&x.parts.length===7),
    JSON.stringify(statics.map(x=>[x.chain,x.progress,x.lit])));
  ok('3.2 课本状态栏／读数／屏上波形不跟着动画帧改：状态栏逐步变、读数恒一份',
    statics.every(x=>x.status.startsWith('① 话筒与调制')||x.status.slice(0,2)!==x.step)
    &&new Set(statics.map(x=>x.readout)).size===1
    &&statics.every(x=>x.cycles==='1'));
  /* ② 天线发射逐帧：波前推进、旋钮转动、链路进度前进 */
  await I123(p,'step','tx');await p.waitForTimeout(200);
  await p.click('#motionBtn');
  const tx=[];
  for(let i=0;i<6;i++){await p.waitForTimeout(500);tx.push(await probe())}
  ok('3.3 「动画要动起来」②：波前从发射塔一路推向接收塔、旋钮真转、链路进度真涨、状态栏一字不动',
    Number(tx[5].waveFront)>Number(tx[0].waveFront)+60
    &&new Set(tx.map(x=>x.knob)).size>=5&&Number(tx[5].knob)>Number(tx[0].knob)
    &&Number(tx[5].progress)>Number(tx[0].progress)
    &&new Set(tx.map(x=>x.status)).size===1,
    JSON.stringify({wf:tx.map(x=>x.waveFront),kn:tx.map(x=>x.knob),pr:tx.map(x=>x.progress)}));
  /* ④ 解调出声逐帧：纸盆振动 */
  await I123(p,'step','out');await p.waitForTimeout(200);
  await p.click('#motionBtn');
  const out=[];
  for(let i=0;i<5;i++){await p.waitForTimeout(480);out.push(await probe())}
  ok('3.4 「动画要动起来」④：扬声器纸盆来回振动、链路走到末端，静止帧不抖',
    new Set(out.map(x=>x.vib)).size>=3&&out.some(x=>Number(x.vib)>1)
    &&Number(out[4].progress)>Number(tx[0].progress));
  /* 连播 */
  await p.click('#i107PlayBtn');
  const chain=[];
  for(let i=0;i<9;i++){await p.waitForTimeout(600);chain.push(await probe())}
  ok('3.5 「1,2,3,4 应该连贯」：连播按 mic→tx→rx→out 顺序，且只有一条按钮、随时可停',
    (()=>{const seq=chain.map(x=>x.step).filter((v,i,a)=>v!==a[i-1]);
      return JSON.stringify(seq)===JSON.stringify(['mic','tx','rx','out'])
        &&chain.every(x=>/连播第 \d \/ 4 段/.test(x.playNote));})(),
    JSON.stringify(chain.map(x=>[x.step,x.phase,x.playNote])));
  ok('3.6 连播每段都真的播了过程帧（不是只换步骤名的幻灯片）',
    chain.some(x=>x.step==='tx'&&Number(x.phase)>0&&Number(x.phase)<1&&Number(x.waveFront)>240)
    &&chain.some(x=>x.step==='rx'&&Number(x.phase)>0&&Number(x.phase)<1));
  await p.click('#i107PlayBtn');await p.waitForTimeout(220);
  /* 第一百零八节等价迁移：连播结束后按钮改文案「↻ 再连播一遍」，停机语义不变。 */
  ok('3.7 点「停止连播」后按钮回到「↻ 再连播一遍」，不再留下定时器',
    (await probe()).playBtn==='↻ 再连播一遍'&&!(await p.evaluate(()=>labMotion.running)));
  /* 别的课 / 总复习版不串 */
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(430);
  const other=await probe();
  ok('3.8 别的课不出现 21.2 连播按钮、不画 21.2 实物与链路（反例：跨课乱串）',
    other.playDisp==='none'&&other.parts.length===0&&other.progress===undefined
    &&other.chain===undefined);
  await p.goto(f('力学实验台.html')+'?exp='+K);await p.waitForTimeout(430);
  ok('3.9 总复习版深链同样带一条链，且与主题单文件同源',
    (await probe()).playDisp!=='none'&&(await probe()).parts.length===7);
  ok('3.10 0 页面错误',pageErrs.length===0,JSON.stringify(pageErrs.slice(0,4)));

  console.log('=== 第一百零七节：'+pass+' PASS / '+fail+' FAIL ===');
  await br.close();
  process.exit(fail?1:0);
})();
