/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零六节摸底：ken哥「状态切换完就自动一直播，不用点开始，也不用停下来，除非真的是一次的」。
 * 量改前：真人切步骤后不点按钮，画面动不动；点了要多久停；记录闸门卡不卡。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));const p=await ctx.newPage();
let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>({step:document.querySelector('#board [data-i100-rig]')?.dataset.i100Step,
  phase:document.querySelector('#board [data-i100-rig]')?.dataset.i100Phase,
  pulse:document.querySelector('#board [data-i103-pulse]')?.getAttribute('data-i103-pulse'),
  sw:document.querySelector('#board [data-i105-switch]')?.getAttribute('data-i105-switch-label'),
  btn:document.querySelector('#motionBtn')?.style.display==='none'?'hidden':document.querySelector('#motionBtn')?.textContent,
  running:typeof labMotion!=='undefined'?labMotion.running:null,
  done:typeof labMotion!=='undefined'?labMotion.done:null,
  rec:document.querySelector('[data-inquiry-record],#recordBtn')?.textContent||''}));
const K='emWaveGeneration';
await p.goto(f('物理-电磁波与通信.html')+'?exp='+K);await p.waitForTimeout(430);
console.log('=== A. 切到「④ 反复摩擦」不点开始 ===');
await p.selectOption('#controls select[data-key="step"]','rub');
for(const ms of [200,600,1200,2200,3400,4600]){await p.waitForTimeout(ms===200?200:ms-[200,600,1200,2200,3400,4600][[200,600,1200,2200,3400,4600].indexOf(ms)-1]);
  console.log('t='+ms,JSON.stringify(await probe()))}
console.log('=== B. 循环态不看开始／停止按钮，画面一直自己播 ===');
for(let i=0;i<7;i++){await p.waitForTimeout(600);
  const v=await p.evaluate(()=>({disp:getComputedStyle(document.querySelector('#motionBtn')).display,
    hint:document.querySelector('#motionHint')?.textContent,loop:document.body.classList.contains('i106-loop')}));
  console.log('frame'+i,JSON.stringify({...(await probe()),...v}))}
console.log('=== C. 其它三课切步骤后不点开始 ===');
for(const [k,s] of [['emWaveVacuum','vacuum'],['emWaveTxRx','tx'],['waterLightGuide','flow']]){
  await p.goto(f('物理-电磁波与通信.html')+'?exp='+k);await p.waitForTimeout(380);
  await p.selectOption('#controls select[data-key="step"]',s);await p.waitForTimeout(500);
  console.log(k+'/'+s,JSON.stringify(await probe()))}
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
