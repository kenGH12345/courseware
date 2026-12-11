const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join('C:/Users/kenzheng/WorkBuddy/2026-11-30-14-26-51/courseware',n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));const p=await ctx.newPage();
const probe=()=>p.evaluate(()=>({waves:document.querySelectorAll('#board [data-i100-waves] path').length,
 pulse:document.querySelector('#board [data-i103-pulse]')?.getAttribute('data-i103-pulse'),
 rigs:[...new Set([...document.querySelectorAll('#board [data-e85-id]')].map(x=>x.dataset.e85Id))],
 chain:!!document.querySelector('[data-i102-chain]:not([hidden])'),
 em:!!document.querySelector('#board [data-em-rig]'),
 attrs:[...new Set([...document.querySelectorAll('#board g')].flatMap(x=>[...x.attributes].map(a=>a.name)).filter(x=>x.startsWith('data-em')))].slice(0,8)}));
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await p.waitForTimeout(400);
await p.selectOption('#controls select[data-key="step"]','once');await p.waitForTimeout(160);await p.click('#motionBtn');
let a=[];for(let i=0;i<8;i++){await p.waitForTimeout(310);a.push(await probe())}await p.waitForTimeout(500);
console.log('tap waves',a.map(x=>[x.waves,x.pulse]));
await p.selectOption('#controls select[data-key="step"]','rub');await p.waitForTimeout(160);await p.click('#motionBtn');
let c=[];for(let i=0;i<8;i++){await p.waitForTimeout(310);c.push(await probe())}
console.log('rub waves',c.map(x=>[x.waves,x.pulse]));
console.log('topic single chain',(await probe()).chain);
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await p.waitForTimeout(400);
console.log('deep chain',(await probe()).chain);
await p.goto(f('力学实验台.html')+'?exp=solenoidField');await p.waitForTimeout(400);
console.log('solenoid',JSON.stringify(await probe()));
await b.close();})();
