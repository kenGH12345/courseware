/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(f('物理-电与磁.html')+'?exp=oersted');await p.waitForTimeout(600);
const dump=()=>p.evaluate(()=>({p:{...state.p},
  A:(()=>{const a=window.__EM115__.frame();return {current:a?.current,distance:a?.distance,
    currentTag:a?.currentTag,needleSide:a?.needleSide,deflection:a?.deflection}})(),
  ranges:[...document.querySelectorAll('#controls input[type=range][data-key]')].map(n=>({k:n.dataset.key,v:n.value,read:document.querySelector('#v-'+n.dataset.key)?.textContent})),
  card:document.querySelector('#board [data-e85-card]')?.textContent.replace(/\s+/g,' ').slice(-110),
  defl:document.querySelector('[data-em97-scene="oersted"]')?.getAttribute('data-em115-deflection'),
  status:document.querySelector('#status')?.textContent.slice(0,110)}));
console.log('BEFORE',JSON.stringify(await dump()));
await p.$eval('#controls input[type=range][data-key="current"]',(n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},1.3);
await p.waitForTimeout(350);console.log('AFTER current=1.3',JSON.stringify(await dump()));
await p.$eval('#controls input[type=range][data-key="needleSide"]',(n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},1);
await p.waitForTimeout(350);console.log('AFTER needleSide=1',JSON.stringify(await dump()));
console.log('errs',JSON.stringify(errs));await b.close()})();
