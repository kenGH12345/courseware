/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零五节摸底：ken哥 截图问「这样加个开关是不是更好更直观」。
 * 量当前「接通／断开」标注的可见性，以及真人点动画时这一拍有没有可指认的状态。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));const p=await ctx.newPage();
let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>{
  const ts=[...document.querySelectorAll('#board text')].map(t=>({s:t.textContent,
    fs:getComputedStyle(t).fontSize,fill:t.getAttribute('fill'),r:t.getBoundingClientRect()}));
  const lab=ts.filter(t=>/接通|断开/.test(t.s));
  const board=document.querySelector('#board').getBoundingClientRect();
  return {labels:lab.map(t=>({s:t.s,fs:t.fs,w:+t.r.width.toFixed(1),h:+t.r.height.toFixed(1),
    x:+(t.r.left-board.left).toFixed(1),y:+(t.r.top-board.top).toFixed(1)})),
    hasSwitch:!!document.querySelector('#board [data-i105-switch]'),
    pulse:document.querySelector('#board [data-i103-pulse]')?.getAttribute('data-i103-pulse'),
    tip:document.querySelector('#board [data-i103-tip-x]')?.getAttribute('data-i103-tip-x'),
    status:(document.querySelector('#status')||{}).textContent?.slice(0,70)||''};});
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await p.waitForTimeout(430);
console.log('init',JSON.stringify(await probe()));
await p.selectOption('#controls select[data-key="step"]','rub');await p.waitForTimeout(200);
console.log('rub static',JSON.stringify(await probe()));
await p.click('#motionBtn');
for(let i=0;i<6;i++){await p.waitForTimeout(420);console.log('frame',JSON.stringify(await probe()))}
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
