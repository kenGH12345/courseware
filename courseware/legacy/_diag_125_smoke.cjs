/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),HERE=process.cwd();
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const KEYS=['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI'];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const k of KEYS){
  await p.goto(f('串并联电路-实验台.html')+'?exp='+k);await p.waitForTimeout(350);
  const x=await p.evaluate(()=>({exp:window.__TB94__.exp,active:window.__TB94__.active,
    view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(','),
    rig:document.querySelector('#tbBoard [data-e125-rig]')?.getAttribute('data-e125-rig'),
    board:(document.querySelector('#tbBoard')?.innerHTML||'').length,
    badge:document.querySelector('[data-e125-badge]')?.textContent,
    ctls:document.querySelectorAll('#tbControls [data-tb94-ctl]').length,
    steps:document.querySelectorAll('#tbSteps [data-tb94-step]').length,
    hits:[...document.querySelectorAll('[data-e125-hit]')].map(n=>n.dataset.e125Hit),
    motion:document.querySelector('#tbMotion')?.textContent.replace(/\s+/g,' ').trim(),
    status:document.querySelector('#tbStatus')?.textContent.slice(0,90),
    ro:document.querySelector('#tbReadout')?.textContent.replace(/\s+/g,' ').slice(0,120),
    tb:document.querySelector('#tbTextbook')?.textContent.slice(0,50),
    rule:document.querySelector('#tbRule')?.textContent.slice(0,60),
    guess:document.querySelector('#inquirySteps')?.textContent.slice(0,60)}));
  console.log('\n==',k,'==');console.log(JSON.stringify(x,null,1));
}
console.log('\nERRORS',errs.length,errs.slice(0,6));
await b.close();})();
