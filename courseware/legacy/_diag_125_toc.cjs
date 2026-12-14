/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(pathToFileURL(path.join(process.cwd(),'初中物理实验室.html')).href);await p.waitForTimeout(500);
console.log(await p.evaluate(()=>({badge:document.querySelector('#entryBadge')?.textContent,
 stats:document.querySelector('#stats')?.textContent.replace(/\s+/g,' ').trim(),
 exps:Object.keys(E).length,
 keys:['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI'].map(k=>k+'='+(!!E[k]&&E[k].d)),
 ch18:C.find(c=>c.no==='第十八章').s.map(s=>s.no+':'+JSON.stringify(s.e)+'/'+JSON.stringify(s.gap))})));
// 点第十八章的四张实验卡，看深链是不是直达课本实验页
for(const k of ['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI']){
 await p.goto(pathToFileURL(path.join(process.cwd(),'初中物理实验室.html')).href+'#toc=1&exp='+k);
 await p.waitForTimeout(350);
 console.log(k,'frame=',await p.evaluate(()=>document.querySelector('#expFrame')?.getAttribute('src')));
}
console.log('ERRORS',errs.length,errs.slice(0,3));await b.close();})();
