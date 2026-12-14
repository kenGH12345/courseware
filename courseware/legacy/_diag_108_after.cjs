/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零八节改后实证：先猜 → 自动连播四段 → 播完停静止帧 → 能记这一组。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),g=q('#board [data-i100-rig]'),c=q('#board [data-i107-chain]');
  return {step:g?.dataset.i100Step,phase:g?.dataset.i100Phase,chain:c?.dataset.i107Chain,
    progress:q('#board [data-i107-link]')?.dataset.i107Progress,
    play:(q('#i107PlayBtn')||{}).textContent,note:(q('#i107PlayNote')||{}).textContent,
    guessed:window.__I107_PLAY__?.guessed(),played:window.__I107_PLAY__?.played(),
    running:labMotion.running,done:labMotion.done,
    gate:(typeof leverRecordGate==='function')?leverRecordGate():null,
    rows:document.querySelectorAll('#dataPanel tr').length,
    status:(q('#status')||{}).textContent?.slice(0,40)||'',
    radios:[...document.querySelectorAll('input[type=radio][name^="g-"]')].map(x=>x.name)};});
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveTxRx');await p.waitForTimeout(600);
console.log('=== 进课（还没先猜）：应静止、等先猜 ===');console.log(JSON.stringify(await probe()));
console.log('=== 选「① 先猜」第一个选项，之后不再点任何播放按钮 ===');
const r=await p.evaluate(()=>{const x=document.querySelector('input[type=radio][name^="g-"]');return x?{name:x.name,value:x.value}:null});
console.log('radio',JSON.stringify(r));
await p.evaluate(()=>{const x=document.querySelector('input[type=radio][name^="g-"]');if(x)x.click()});
for(let i=0;i<14;i++){await p.waitForTimeout(600);const x=await probe();
  console.log('t'+i,JSON.stringify({step:x.step,phase:x.phase,chain:x.chain,progress:x.progress,play:x.play,note:x.note,running:x.running,done:x.done,gate:x.gate?.ok}))}
console.log('=== 连播播完点「记这一组」 ===');
const before=await probe();await p.click('#labRec');await p.waitForTimeout(300);
const after=await probe();
console.log('before rows',before.rows,'after rows',after.rows,'gate',JSON.stringify(after.gate));
console.log('=== 再播一遍 / 中途用下拉框回看某一段 ===');
await p.click('#i107PlayBtn');await p.waitForTimeout(500);
console.log('replay',JSON.stringify(await probe()));
await p.selectOption('#controls select[data-key="step"]','rx');await p.waitForTimeout(400);
console.log('manual step',JSON.stringify(await probe()));
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
