/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=pathToFileURL(path.join(process.cwd(),'串并联电路-实验台.html')).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1050}});
for(const k of ['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI']){
 await p.goto(f+'?exp='+k);await p.waitForTimeout(320);
 const x=await p.evaluate(()=>({badge:document.querySelector('[data-e125-badge]')?.textContent,
  status:document.querySelector('#tbStatus')?.textContent,ro:document.querySelector('#tbReadout')?.textContent,
  motion:document.querySelector('#tbMotion')?.textContent,steps:[...document.querySelectorAll('#tbSteps [data-tb94-step]')].map(n=>n.textContent.trim()),
  guess:document.querySelector('#inquirySteps .step-guess')?.textContent?.slice(0,160),
  demo:document.querySelector('[data-e94-demo]')?.textContent?.slice(0,220),
  board:document.querySelector('#tbBoard')?.textContent?.replace(/\s+/g,' ').slice(0,600)}));
 console.log('==',k,JSON.stringify(x,null,1));
}await b.close()})();
