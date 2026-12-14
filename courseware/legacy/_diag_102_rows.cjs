/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await p.waitForTimeout(400);
console.log('before',await p.evaluate(()=>({tr:document.querySelectorAll('#dataPanel tr').length,tb:document.querySelectorAll('#dataPanel tbody tr').length,html:document.querySelector('#dataPanel').innerHTML.slice(0,700)})));
await p.click('#labRec');await p.waitForTimeout(250);
console.log('after1',await p.evaluate(()=>({tr:document.querySelectorAll('#dataPanel tr').length,tb:document.querySelectorAll('#dataPanel tbody tr').length,rows:[...document.querySelectorAll('#dataPanel tbody tr')].map(x=>x.textContent.replace(/\s+/g,' '))})));
await p.selectOption('#controls select[data-key="step"]','once');await p.waitForTimeout(150);
await p.click('#labRec');await p.waitForTimeout(250);
console.log('after2',await p.evaluate(()=>({tb:document.querySelectorAll('#dataPanel tbody tr').length,rows:[...document.querySelectorAll('#dataPanel tbody tr')].map(x=>x.textContent.replace(/\s+/g,' '))})));
await b.close()})();
