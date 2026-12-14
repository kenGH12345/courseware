/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(process.cwd(),n)).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.stack));
const snap=()=>p.evaluate(()=>({t:Number((window.__TB94__.p.t||0).toFixed(1)),on:window.__TB94__.p.on,
 step:window.__TB94__.p.step,appliance:window.__TB94__.p.appliance,current:window.__TB94__.p.current,
 rec:(state.records||[]).length,rows:(state.records||[]).map(r=>r.kind+':'+JSON.stringify(r).slice(0,90)),
 bars:[...document.querySelectorAll('[data-e125-bar]')].map(n=>n.dataset.e125Bar+'='+n.dataset.e125BarWidth),
 auto:window.__I125__.auto(),hint:document.querySelector('[data-i125-hint]')?.textContent.slice(0,60)}));
console.log('--- 手动通电计时（不用自动对照）');
await p.goto(f('串并联电路-实验台.html')+'?exp=meterDiscCompare');await p.waitForTimeout(300);
await p.click('#tbBoard [data-e125-hit="switch"]');await p.waitForTimeout(700);
console.log('0.7s',JSON.stringify(await snap()));
await p.waitForTimeout(3000);console.log('3.7s',JSON.stringify(await snap()));
console.log('--- 电能表自动对照两组跑完');
await p.goto(f('串并联电路-实验台.html')+'?exp=meterDiscCompare');await p.waitForTimeout(300);
await p.click('#i125Auto');await p.waitForTimeout(7200);console.log('7.2s',JSON.stringify(await snap()));
console.log('--- 焦耳R 自动对照两组跑完（10×，两组共 12s）');
await p.goto(f('串并联电路-实验台.html')+'?exp=jouleHeatR');await p.waitForTimeout(300);
await p.click('#i125Auto');await p.waitForTimeout(13500);console.log('13.5s',JSON.stringify(await snap()));
console.log('ERRORS',errs.length,errs.slice(0,2));await b.close();})();
