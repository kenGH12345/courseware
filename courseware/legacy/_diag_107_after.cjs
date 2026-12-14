/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零七节改后摸底：量四段链路是否推进、实物是否出现、动画是否真动、连播是否按序。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));const p=await ctx.newPage();
let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>{
  const g=document.querySelector('#board [data-i100-rig]');const q=s=>document.querySelector(s);
  const link=q('#board [data-i107-link]'),wf=q('#board [data-i107-wave-front]'),
    box=q('#board [data-i107-part="tx-box"]'),spk=q('#board [data-i107-part="speaker"]');
  return {step:g?.dataset.i100Step,phase:g?.dataset.i100Phase,front:g?.dataset.i100Front,
    chain:g?.dataset.i107Chain,flow:g?.dataset.i107Flow,real:g?.dataset.i107Real,
    progress:link?.dataset.i107Progress,waveFront:wf?.dataset.i107WaveFront,
    knob:box?.dataset.i107Knob,speaker:spk?.dataset.i107Speaker,vib:spk?.dataset.i107Vib,
    parts:[...document.querySelectorAll('#board [data-i107-part]')].map(x=>x.dataset.i107Part),
    dots:document.querySelectorAll('#board [data-i107-link] circle').length,
    lit:[...document.querySelectorAll('#board [data-i107-lit="1"]')].length,
    paths:document.querySelectorAll('#board path').length,rects:document.querySelectorAll('#board rect').length,
    circles:document.querySelectorAll('#board circle').length,
    status:(q('#status')||{}).textContent?.slice(0,60)||'',
    playBtn:(q('#i107PlayBtn')||{}).textContent,note:(q('#i107PlayNote')||{}).textContent,
    motionBtn:q('#motionBtn')?.style.display==='none'?'hidden':q('#motionBtn')?.textContent};});
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveTxRx');await p.waitForTimeout(430);
console.log('=== 五步静态（不点开始） ===');
for(const s of ['mic','tx','rx','out','judge']){
  await p.selectOption('#controls select[data-key="step"]',s);await p.waitForTimeout(220);
  console.log(s,JSON.stringify(await probe()))}
console.log('=== ② 天线发射 点开始逐帧 ===');
await p.selectOption('#controls select[data-key="step"]','tx');await p.waitForTimeout(200);
await p.click('#motionBtn');
for(let i=0;i<6;i++){await p.waitForTimeout(500);
  const x=await probe();console.log('frame'+i,JSON.stringify({phase:x.phase,chain:x.chain,flow:x.flow,progress:x.progress,waveFront:x.waveFront,knob:x.knob,dots:x.dots,lit:x.lit,status:x.status}))}
console.log('=== ④ 解调出声 点开始逐帧 ===');
await p.selectOption('#controls select[data-key="step"]','out');await p.waitForTimeout(200);
await p.click('#motionBtn');
for(let i=0;i<5;i++){await p.waitForTimeout(500);
  const x=await probe();console.log('frame'+i,JSON.stringify({phase:x.phase,progress:x.progress,speaker:x.speaker,vib:x.vib,front:x.front}))}
console.log('=== 连播 ===');
await p.click('#i107PlayBtn');
for(let i=0;i<9;i++){await p.waitForTimeout(600);
  const x=await probe();console.log('play'+i,JSON.stringify({step:x.step,chain:x.chain,phase:x.phase,progress:x.progress,btn:x.playBtn,note:x.note}))}
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
