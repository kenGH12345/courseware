/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto(pathToFileURL(path.join(process.cwd(),'串并联电路-实验台.html')).href);await p.waitForTimeout(250);
console.log(await p.evaluate(()=>({exps:Object.keys(window.__TB94__.exps()),n:Object.keys(window.__TB94__.exps()).length,
 cards:document.querySelectorAll('[data-tb94-exp]').length,
 rigs:Object.keys(window.CircuitElements.E125_RIGS||{}),
 frames:window.CircuitEngine.F125_KEYS})));await b.close()})();
