const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();
await p.goto(pathToFileURL(path.join(__dirname,'物理-电磁波与通信.html')).href+'?exp=emWaveGeneration');await p.waitForTimeout(400);
await p.selectOption('#controls select[data-key="step"]','rub');await p.waitForTimeout(160);
await p.click('#motionBtn');
const fr=[];for(let i=0;i<9;i++){await p.waitForTimeout(340);fr.push(await p.evaluate(()=>({phase:document.querySelector('#board [data-i100-rig]').dataset.i100Phase,status:document.querySelector('#status').textContent})))}
await p.waitForTimeout(500);
console.log('last',await p.evaluate(()=>({phase:document.querySelector('#board [data-i100-rig]').dataset.i100Phase,btn:document.querySelector('#motionBtn').textContent})));
console.log('status set',new Set(fr.map(x=>x.status)).size,fr.map(x=>x.status.slice(0,30)));
console.log('phases',fr.map(x=>x.phase));
console.log('--- play stop timing ---');
await p.click('#i103PlayBtn');await p.waitForTimeout(3200);
console.log('mid',await p.evaluate(()=>({btn:document.querySelector('#i103PlayBtn').textContent,note:document.querySelector('#i103PlayNote').textContent})));
await p.click('#i103PlayBtn');await p.waitForTimeout(220);
console.log('after stop',await p.evaluate(()=>({btn:document.querySelector('#i103PlayBtn').textContent,note:document.querySelector('#i103PlayNote').textContent})));
await b.close()})();
