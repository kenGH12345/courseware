/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
p.on('pageerror',e=>console.log('PAGEERROR',e.stack));
for(const k of ['jouleHeatI','meterDiscCompare']){
 console.log('---',k);
 await p.goto(pathToFileURL(path.join(process.cwd(),'串并联电路-实验台.html')).href+'?exp='+k);
 await p.waitForTimeout(500);
 console.log(await p.evaluate(()=>({view:[...document.querySelectorAll('.view.on')].map(v=>v.id),
  deep:window.__TB94__.deep,active:window.__TB94__.active,exp:window.__TB94__.exp,
  TOC_DEEP:typeof TOC_DEEP!=='undefined'?TOC_DEEP:'n/a'})));
}
await b.close();})();
