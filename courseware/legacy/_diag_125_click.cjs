/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const TOC=pathToFileURL(path.join(process.cwd(),'初中物理实验室.html')).href;
for(const k of ['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI']){
 await p.goto(TOC);await p.waitForTimeout(220);
 await p.evaluate(k=>showExp(k,'第十八章','18.4　焦耳定律'),k);
 await p.waitForTimeout(400);
 console.log(k,await p.evaluate(()=>({src:document.querySelector('#expFrame')?.getAttribute('src'),
  full:document.body.className,ttl:document.querySelector('#detail .ttl')?.textContent.slice(0,40)})));
}
console.log('ERRORS',errs.length,errs.slice(0,3));await b.close();})();
