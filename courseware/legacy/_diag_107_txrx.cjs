/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零七节摸底：ken哥「1,2,3,4 这几个过程应该是连贯的吧 分开好奇怪 / 样式要美观形象有实物 / 动画要动起来」。
 * 量改前 21.2 四步的画面差异、动画过程量与链路有没有流动感。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));const p=await ctx.newPage();
let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>{
  const g=document.querySelector('#board [data-i100-rig]');
  const board=document.querySelector('#board');
  return {step:g?.dataset.i100Step,phase:g?.dataset.i100Phase,front:g?.dataset.i100Front,
    band:g?.dataset.i100Band,tuned:g?.dataset.i100Tuned,screen:g?.dataset.i100ScreenLevel,
    waves:document.querySelectorAll('#board [data-i100-waves] path').length,
    paths:document.querySelectorAll('#board path').length,
    circles:document.querySelectorAll('#board circle').length,rects:document.querySelectorAll('#board rect').length,
    texts:[...document.querySelectorAll('#board text')].map(t=>t.textContent).filter(x=>/话筒|调制|天线|调谐|扬声器|计算机|发射器|接收|传感器/.test(x)),
    html:board.innerHTML.length,
    status:(document.querySelector('#status')||{}).textContent?.slice(0,70)||'',
    btn:document.querySelector('#motionBtn')?.style.display==='none'?'hidden':document.querySelector('#motionBtn')?.textContent};});
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveTxRx');await p.waitForTimeout(430);
console.log('=== 五步逐格（不点开始） ===');
for(const s of ['mic','tx','rx','out','judge']){
  await p.selectOption('#controls select[data-key="step"]',s);await p.waitForTimeout(220);
  console.log(s,JSON.stringify(await probe()))}
console.log('=== 点开始实验逐帧 ===');
await p.selectOption('#controls select[data-key="step"]','out');await p.waitForTimeout(200);
await p.click('#motionBtn');
for(let i=0;i<6;i++){await p.waitForTimeout(520);
  const x=await probe();console.log('frame'+i,JSON.stringify({phase:x.phase,front:x.front,waves:x.waves,paths:x.paths,html:x.html,status:x.status}))}
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
