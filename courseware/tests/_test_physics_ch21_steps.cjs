/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百零三节专项（ken哥 截图「这些步骤都没动画 演示看不懂 是不是」）：
 * 实证：五步教材步骤条在默认接触档下火花恒 10、导线间隙恒 246、声响弧线恒 1、
 * 波纹一张都没有、状态栏一字不变；点「开始实验」只有火花单调变大；没有连播按钮。
 * 判据覆盖：内核四个过程量、帧同态、波纹 cap、步骤条主控接触档、连播五步、
 * 反例（静态步骤不亮按钮、别的课不显示连播）、13 份交付、0 页面错误。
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
const engBlk=fs.readFileSync(path.join(HERE,'_100_engine_block.js'),'utf8');
const elBlk=fs.readFileSync(path.join(HERE,'_100_elements_block.js'),'utf8');
const hostBlk=fs.readFileSync(path.join(HERE,'_100_host_block.js'),'utf8');
const playBlk=fs.readFileSync(path.join(HERE,'_103_chain_block.js'),'utf8');
const K='emWaveGeneration';
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const P=o=>M.i100Physics(K,M.i100Params(K,o||{}));
const F=(o,u)=>M.i100Frame(K,o||{},u);
const T=M.i100MotionDuration(K);
const paint=(o,u)=>EL.paint({type:'i100GenerationRig',x:0,y:0},{frame:F(o,u)});
const grab=(s,re)=>{const m=s.match(re);return m?m[1]:''};
const seq=u=>[0.08,0.22,0.34,0.46,0.57,0.68,0.8,0.9].map(x=>F({step:'rub',contact:'rub'},u===undefined?T*x:u*x));

(async()=>{
  /* ---- 1. 生成侧：过程量、帧同态、波纹 cap、步骤条主控 ---- */
  ok('1.1 帧里新增「摩擦往复／通断／咔声节拍／波纹重发」四个过程量，源块与正式内核同源',
    /* 第一百零四节把四式按 changing 分档（repeat&&ph<1），正则按语义放行，不锁死旧写法。 */
    /F\.anim\.rub=repeat&&ph<1\?i100f\(saw,4\):0/.test(eng)&&/F\.anim\.pulse=repeat&&ph<1\?/.test(eng)
    &&/F\.anim\.clack=ph<1\?/.test(eng)&&/F\.anim\.waveCycle=ph<1\?/.test(eng)
    &&/第一百零三节/.test(engBlk)&&/第一百零四节/.test(engBlk)
    &&!/Math\.sin\(/.test(eng.slice(eng.indexOf('const I100_TEXTBOOK'),eng.indexOf('function i100Solve'))));
  ok('1.2 静止帧四个量回到静态值：rub=0、pulse=1、clack=本档声响次数、waveCycle=1',
    (()=>{const a=F({step:'rub',contact:'rub'},null),b=F({step:'once',contact:'tap'},null);
      return a.anim.rub===0&&a.anim.pulse===1&&a.anim.clack===3&&a.anim.waveCycle===1
        &&b.anim.clack===1&&b.anim.rub===0&&b.anim.waveCycle===1;})());
  ok('1.3 跑满帧与静止帧 SVG 逐字相同，课本读数与状态栏全程不被动画改',
    (()=>{const o={step:'rub',contact:'rub'};
      return paint(o,T)===paint(o,null)
        &&seq().every(fr=>fr.statusText===F(o,null).statusText
          &&JSON.stringify(fr.readout)===JSON.stringify(F(o,null).readout));})());
  ok('1.4 波纹半径上限不再把 1／2 档当成像素：接通档四圈波纹最大 96，断开拍不画波纹',
    (()=>{const a=paint({step:'rub',contact:'rub'},null);
      const rs=[...a.matchAll(/A([\d.]+) [\d.]+ 0 0/g)].map(x=>+x[1]);
      return rs.length===4&&Math.max(...rs)===96
        &&/i100Wave\(248,248,waveCycle,96,'#2563eb'\)/.test(el)
        &&![0.22,0.57,0.9].some(x=>/data-i100-waves="1"/.test(paint({step:'rub',contact:'rub'},T*x)));})());
  ok('1.5 「反复摩擦」逐帧真的往复：导线端点左右动、火花按通断拍出现、声响弧线按节拍递增',
    (()=>{const fr=seq(),g=x=>paint({step:'rub',contact:'rub'},x);
      const tips=fr.map(x=>grab(g(x.u),/data-i103-tip-x="([\d.]+)"/));
      const pulses=fr.map(x=>grab(g(x.u),/data-i103-pulse="(\d)"/));
      const clacks=fr.map(x=>+grab(g(x.u),/data-i103-clack="(\d+)"/));
      const sparks=fr.map(x=>/data-i100-spark="1"/.test(g(x.u)));
      return new Set(tips).size>=3&&new Set(pulses).size===2
        &&clacks[0]!==clacks[clacks.length-1]&&sparks.some(x=>x)&&sparks.some(x=>!x)
        &&pulses.every((v,i)=>v==='1'||!sparks[i]);})());
  ok('1.5b 放大复核反补：「接通／断开」文字避让导线标签与波纹右半圆，不压字',
    /i100T\(160,286,'接通'/.test(el)&&/i100T\(160,286,'断开'/.test(el)
    &&/放大复核：原来把「接通／断开」写在 \(300,270\)/.test(elBlk)
    &&!/i100T\(300,270,'接通'/.test(el));
  ok('1.6 只有电流真的在变化的两组能跑动画；「接通后电流稳定」不亮按钮空转',
    P({step:'once',contact:'tap'}).canRun===true&&P({step:'rub',contact:'rub'}).canRun===true
    &&P({step:'steady',contact:'hold'}).canRun===false
    &&P({step:'tune',contact:'tap'}).canRun===false&&P({step:'judge',contact:'rub'}).canRun===false
    &&/R\.canRun=R\.ready&&q\.step!=='judge'&&R\.changing>0/.test(eng));
  ok('1.7 教材步骤条是主控：配置声明 ②碰一下／③按住不动／④反复摩擦，宿主按配置联动不写实验名',
    /stepContact:\{once:'tap',steady:'hold',rub:'rub'\}/.test(hostBlk)
    &&/stepContact:D\.stepContact/.test(hostBlk)
    &&/if\(key==='step'&&cfg\.stepContact&&cfg\.stepContact\[val\]\)/.test(src)
    &&/state\.p\.contact=cfg\.stepContact\[val\]/.test(src));
  ok('1.8 连播块是独立 script，不改逐帧调度／画帧／公共骨架；13 份交付同源重打包',
    src.indexOf('第一百零三节：21.1 五步连播')>src.indexOf('InquiryCore.init({')
    &&/data-i103-play/.test(src)&&/const CONTACT=\{once:'tap',steady:'hold',rub:'rub'\}/.test(playBlk)
    &&/function labTick|function paintStep/.test(src)
    &&DELIVERIES.every(n=>(fs.readFileSync(path.join(HERE,n),'utf8').match(/第一百零三节：21.1 五步连播/g)||[]).length===1)
    &&DELIVERIES.length===13);
  ok('1.9 连播每阶段 1.8 秒是课堂示意时长，教材三次观察顺序写进证据分级，不冒充教材时长',
    /const DUR=1.8/.test(playBlk)&&/每阶段 1\.8 秒为课堂示意时长，不是教材给的时长/.test(playBlk)
    &&/教材规范性·人教版 2024 九全 21\.1/.test(playBlk)
    &&/刚接通（电流从无到有）→ 接通后电流稳定 → 反复摩擦时断时续/.test(playBlk));

  /* ---- 2. 浏览器：真人点步骤条、逐帧动画、连播五步、反例 ---- */
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>{
    const g=document.querySelector('#board [data-i100-rig]');
    const inner=document.querySelector('#board [data-i103-pulse]');
    return {step:g?.dataset.i100Step,sel:state.p.step,
      contact:state.p.contact,
      phase:g?.dataset.i100Phase,front:g?.dataset.i100Front,
      pulse:inner?.getAttribute('data-i103-pulse'),clack:inner?.getAttribute('data-i103-clack'),
      tip:document.querySelector('#board [data-i103-tip-x]')?.getAttribute('data-i103-tip-x'),
      waves:document.querySelectorAll('#board [data-i100-waves] path').length,
      spark:!!document.querySelector('#board [data-i100-spark]'),
      bell:+(document.querySelector('#board [data-i100-bell]')?.getAttribute('data-i100-bell-n')||-1),
      status:(document.querySelector('#status')||{}).textContent||'',
      play:(document.querySelector('#i103PlayBtn')||{}).textContent||'',
      playVis:document.querySelector('#i103PlayBtn')?.style.display!=='none',
      note:(document.querySelector('#i103PlayNote')||{}).textContent||'',
      motion:document.querySelector('#motionBtn')?.style.display==='none'?'hidden':document.querySelector('#motionBtn')?.textContent};
  });
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(430);
  ok('2.1 连播按钮只在 21.1 第一课出现，初始文案与未播放提示都在',
    (await probe()).play==='▶ 连播五步'&&(await probe()).playVis
    &&/按教材三次观察连起来播一遍/.test((await probe()).note));
  const walked=[];
  for(const s of ['tune','once','steady','rub','judge']){
    await I123(p,'step',s);await p.waitForTimeout(180);
    walked.push([s,await probe()]);
  }
  ok('2.2 真人点五步步骤条，②③④自动带出该步该看的接触档，控件与画面步骤条同源',
    walked[1][1].contact==='tap'&&walked[2][1].contact==='hold'&&walked[3][1].contact==='rub'
    &&walked.every(([s,c])=>c.step===s&&c.sel===s),JSON.stringify(walked.map(([s,c])=>[s,c.contact])));
  /* 第一百零六节等价迁移：④ 切到就自动一直播，单帧可能落在断开拍；
   * 改为多采几帧取并集，验「闭合拍有 4 圈波纹与 3 条声响弧线、断开拍归零」。 */
  const rubWalk=[];
  /* walked 五步走完停在「⑤ 写结论」，要先切回④才采得到循环帧。 */
  await I123(p,'step','rub');await p.waitForTimeout(160);
  for(let i=0;i<8;i++){await p.waitForTimeout(320);rubWalk.push(await probe())}
  ok('2.3 五步画面各不相同：② 一次咔声带波纹／③ 按住不动没火花没波纹没声音／④ 反复摩擦闭合拍有波纹与连续咔咔',
    /* 第一百零六节：② 切到就自动播一次，采样可能落在波纹涨满的第一帧（3 圈），
     * 4 圈是这一圈涨满后的样子，两者都算「一次咔声带波纹涨满」。 */
    walked[1][1].waves>=3&&walked[1][1].waves<=4&&walked[1][1].bell===1&&walked[1][1].spark
    &&walked[2][1].waves===0&&walked[2][1].bell===-1&&!walked[2][1].spark
    &&rubWalk.some(c=>c.waves===4&&c.bell===3&&c.spark)
    &&rubWalk.some(c=>c.waves===0&&!c.spark)
    &&/按住不动/.test(walked[2][1].status)&&/反复摩擦/.test(walked[3][1].status),
    JSON.stringify({once:walked[1][1],steady:walked[2][1],rub:rubWalk.map(c=>[c.waves,c.bell,c.spark])}).slice(0,900));
  ok('2.4 ③ 稳定接通不亮「开始实验」按钮；④ 反复摩擦连开始／停止按钮都收起（不用点开始、也不用停下来）',
    walked[2][1].motion==='hidden'
    &&await p.evaluate(()=>getComputedStyle(document.querySelector('#motionBtn')).display==='none'));
  await I123(p,'step','rub');await p.waitForTimeout(160);
  const frames=[];
  for(let i=0;i<9;i++){await p.waitForTimeout(340);frames.push(await probe())}
  await p.waitForTimeout(500);
  ok('2.5 切到④不用点开始就自动逐帧：导线端点来回刮、火花按通断拍闪、波纹一圈圈重发、咔声节拍递增',
    new Set(frames.map(x=>x.tip)).size>=3&&new Set(frames.map(x=>x.pulse)).size===2
    &&frames.some(x=>x.spark)&&frames.some(x=>!x.spark)
    &&new Set(frames.map(x=>x.clack)).size>=2
    &&new Set(frames.map(x=>x.waves)).size>=2
    &&frames.some(x=>Number(x.phase)>0&&Number(x.phase)<1),
    JSON.stringify(frames.map(x=>[x.phase,x.pulse,x.tip,x.waves,x.clack])).slice(0,600));
  const settled=await probe();
  /* 第一百零六节：反复摩擦一直播，不再回到静止帧；静止帧同态改由内核帧判据 1.3 守。 */
  ok('2.6 动画全程状态栏不变、最后一帧还在跑、再多等半秒仍然在跑（一直播不停）',
    new Set(frames.map(x=>x.status)).size===1
    &&Number(frames[frames.length-1].phase)>0&&Number(frames[frames.length-1].phase)<1
    &&Number(settled.phase)>0&&Number(settled.phase)<1,
    JSON.stringify({last:frames[frames.length-1].phase,settled:settled.phase}));
  /* 连播五步：9 秒，中途取样确认按顺序推进且可停止 */
  await p.click('#i103PlayBtn');
  const chain=[];
  for(let i=0;i<6;i++){await p.waitForTimeout(1500);chain.push(await probe())}
  ok('2.7 点「连播五步」按教材顺序推进，步骤条／下拉框／状态栏／读数同源，中途显示第几步',
    chain.some(c=>c.step==='tune')&&chain.some(c=>c.step==='once'||c.step==='steady')
    &&chain.some(c=>c.step==='rub')&&chain.some(c=>c.note.includes('连播第'))
    &&chain.every(c=>c.step===c.sel)&&chain.some(c=>c.play==='■ 停止连播'),
    JSON.stringify(chain.map(c=>[c.step,c.contact,c.note])).slice(0,600));
  ok('2.8 连播里 ③ 稳定接通没有动画按钮，②／④ 有动画在跑（不空转、不越过教材顺序）',
    chain.some(c=>c.step==='steady')
    &&chain.filter(c=>c.step==='steady').every(c=>c.motion==='hidden')
    &&chain.some(c=>(c.step==='once'||c.step==='rub')&&Number(c.phase)<1),
    JSON.stringify(chain.map(c=>[c.step,c.motion,c.phase])).slice(0,500));
  /* 上面 9 秒连播已自然跑完，这里重新起一次，在播到一半时点「停止连播」。 */
  await p.click('#i103PlayBtn');await p.waitForTimeout(3200);
  const midPlay=await probe();
  await p.click('#i103PlayBtn');await p.waitForTimeout(220);
  const stopped=await probe();
  ok('2.9 中途可「停止连播」，停后按钮回到「连播五步」且不留定时器',
    midPlay.play==='■ 停止连播'&&/连播第/.test(midPlay.note)
    &&stopped.play==='▶ 连播五步'&&!/连播第/.test(stopped.note),
    JSON.stringify({mid:midPlay.play,stop:stopped.play}));

  /* ---- 3. 反例与零退化 ---- */
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(380);
  ok('3.1 第二课不显示连播按钮，也不受步骤条联动影响（反例）',
    !(await probe()).playVis);
  await p.goto(all+'?exp=solenoidField');await p.waitForTimeout(380);
  ok('3.2 第二十章深链进总复习版不显示连播按钮（反例）',!(await probe()).playVis);
  await p.goto(topic);await p.waitForTimeout(400);
  ok('3.3 不带 ?exp= 的主题单文件首课也不空转：默认①调收音机没有动画按钮',
    await p.evaluate(()=>document.querySelector('#motionBtn')?.style.display==='none'));
  const intact=await p.evaluate(()=>({rig:document.querySelector('#board [data-i100-rig]')?.dataset.i100Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    steps:document.querySelectorAll('#inquirySteps [data-step]').length,
    chain:!!document.querySelector('[data-i102-chain]:not([hidden])'),
    nan:/undefined|NaN/.test(document.querySelector('#board').innerHTML)}));
  ok('3.4 原装置／控件／读数／做中学三步／第一百零二节章内链都还在，无 NaN',
    intact.rig===K&&intact.ctl===0&&intact.boardSteps===5&&intact.ro===3&&intact.steps===3&&!intact.nan,
    JSON.stringify(intact));
  ok('3.5 13 份交付都内联新过程量与连播块，分层源码仍是 LF（不被产线写成 CRLF）',
    !src.includes('\r\n')&&DELIVERIES.every(n=>{
      const s=fs.readFileSync(path.join(HERE,n),'utf8');
      return s.includes('data-i103-pulse')&&s.includes('data-i103-play')&&s.includes('F.anim.waveCycle');
    }));
  ok('3.6 0 页面错误',pageErrs.length===0,pageErrs.slice(0,4).join(' | '));
  await b.close();
  console.log(`\n=== 第一百零三节五步动画与连播：${pass} PASS / ${fail} FAIL ===`);
  process.exit(fail?1:0);
})();
