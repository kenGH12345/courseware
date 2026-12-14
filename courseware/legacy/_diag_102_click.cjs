/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零二节：下一课按钮与章内节点跳转的实证摸底 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await p.waitForTimeout(400);
console.log('before',p.url());
await p.click('#labRec');await p.waitForTimeout(200);
console.log('rows',await p.evaluate(()=>document.querySelectorAll('#dataPanel tbody tr').length));
console.log('store',await p.evaluate(()=>localStorage.getItem('i102_chain_rows_v1')));
await p.click('[data-i102-next]');await p.waitForTimeout(600);
console.log('after',p.url());
console.log('chain',await p.evaluate(()=>({host:!!document.getElementById('i102Chain'),hidden:document.getElementById('i102Chain')?.hidden,on:document.querySelector('.i102-node.on')?.textContent,body:document.body.className,done:document.querySelectorAll('.i102-node.done').length})));
await p.click('[data-i102-toggle]');await p.waitForTimeout(150);
console.log('table',await p.evaluate(()=>({hidden:document.querySelector('[data-i102-table]')?.hidden,rows:document.querySelectorAll('[data-i102-row]').length,use:document.querySelectorAll('.i102-use div').length,txt:(document.querySelector('[data-i102-table]')?.textContent||'').replace(/\s+/g,' ').slice(0,400)})));
console.log('errs',e);await b.close()})();
