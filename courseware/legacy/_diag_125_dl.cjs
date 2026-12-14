/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=pathToFileURL(path.join(process.cwd(),'串并联电路-实验台.html')).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
for(const k of ['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI','chargeInteraction','c8']){
 await p.goto(f+'?exp='+k);await p.waitForTimeout(200);
 const x=await p.evaluate(()=>({views:[...document.querySelectorAll('.view.on')].map(x=>x.id),
  back:!!document.querySelector('.toc-back-bar'),
  tbKey:(document.querySelector('[data-tb94-exp].on')||{}).dataset?.tb94Exp||'',
  tbCards:document.querySelectorAll('[data-tb94-exp]').length,
  tab:(document.querySelector('.exp-tab.on')||{}).getAttribute?.('data-exp')||'',
  quest:(document.querySelector('.quest[data-toc-target="1"]')||{}).id||'',
  exp:typeof TB94!=='undefined'?TB94.exp:'?'}));
 console.log(k,JSON.stringify(x));
}await b.close()})();
