/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零三节：连播五步实证摸底 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
const probe=()=>{
  const g=document.querySelector('#board [data-i100-rig]');
  const s1=document.querySelector('#controls select[data-key="step"]');
  const s2=document.querySelector('#controls select[data-key="contact"]');
  return {step:g&&g.dataset.i100Step,sel:s1&&s1.value,contact:s2&&s2.value,
    phase:g&&g.dataset.i100Phase,front:g&&g.dataset.i100Front,
    pulse:document.querySelector('#board [data-i103-pulse]')?.getAttribute('data-i103-pulse'),
    clack:document.querySelector('#board [data-i103-clack]')?.getAttribute('data-i103-clack'),
    waves:document.querySelectorAll('#board [data-i100-waves] path').length,
    status:(document.querySelector('#status')||{}).textContent?.slice(0,44)||'',
    note:(document.querySelector('#i103PlayNote')||{}).textContent||'',
    btn:(document.querySelector('#i103PlayBtn')||{}).textContent||'',
    motion:document.querySelector('#motionBtn')?.style.display==='none'?'hidden':document.querySelector('#motionBtn')?.textContent};
};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await p.waitForTimeout(450);
console.log('init',JSON.stringify(await p.evaluate(probe)));
await p.click('#i103PlayBtn');
for(let i=0;i<7;i++){await p.waitForTimeout(900);console.log('t='+((i+1)*0.9).toFixed(1),JSON.stringify(await p.evaluate(probe)))}
console.log('errs',e);await b.close()})();
