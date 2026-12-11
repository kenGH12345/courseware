const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__dirname,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));const p=await ctx.newPage();
const probe=()=>p.evaluate(()=>({step:document.querySelector('#board [data-i100-rig]')?.dataset.i100Step,
 waves:document.querySelectorAll('#board [data-i100-waves] path').length,
 bell:+(document.querySelector('#board [data-i100-bell]')?.getAttribute('data-i100-bell-n')||-1),
 spark:!!document.querySelector('#board [data-i100-spark]'),
 phase:document.querySelector('#board [data-i100-rig]')?.dataset.i100Phase,
 status:(document.querySelector('#status')||{}).textContent?.slice(0,30)||''}));
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await p.waitForTimeout(430);
for(const s of ['tune','once','steady','rub','judge']){
 await p.selectOption('#controls select[data-key="step"]',s);await p.waitForTimeout(180);
 console.log('walked '+s,JSON.stringify(await probe()));}
console.log('-- rub 多帧 --');
await p.selectOption('#controls select[data-key="step"]','rub');await p.waitForTimeout(160);
for(let i=0;i<8;i++){await p.waitForTimeout(320);console.log('rub'+i,JSON.stringify(await probe()))}
await b.close();})();
