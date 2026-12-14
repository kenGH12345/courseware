/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
p.on('pageerror',e=>console.log('PAGEERR',e.message,'\n',(e.stack||'').split('\n').slice(0,4).join('\n')));
p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
await p.goto(pathToFileURL(path.join(__PROJECT_DIR__,'物理-电磁波与通信.html')).href+'?exp=emWaveGeneration');
await p.waitForTimeout(700);
console.log(await p.evaluate(()=>({board:document.querySelector('#board')?.innerHTML.length,ctl:document.querySelectorAll('#controls select').length,status:document.querySelector('#status')?.textContent,body:document.body.className})));
await b.close()})();
