/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
const snap=()=>p.evaluate(()=>{const B=document.querySelector('#board'),g=s=>B.querySelector(s);
 const attrs=['data-em109-switch-on','data-em123-switch','data-em118-circuit-closed','data-em120-closed','data-em115-closed','data-em114-rig','data-em97-power','data-em97-scene','data-em118-closed','data-em122-circuit-closed'];
 return {p:{...state.p},attrs:attrs.map(a=>{const n=B.querySelector('['+a+']');return n?a+'='+n.getAttribute(a):''}).filter(Boolean),
  swText:(g('[data-em97-switch-hit]')?.textContent||'').replace(/\s+/g,' ').trim(),
  arrows:B.querySelectorAll('[data-em118-arrow],[data-em115-current-dot],[data-em118-strength-bar]').length,
  status:(document.querySelector('#status')?.textContent||'').replace(/\s+/g,' ').slice(0,120)};});
for(const e of ['oersted','solenoidField','solenoidDistribution','electromagnet','wireForce','coilTwist','handGenerator','inductionCondition']){
 await p.goto(f('力学实验台-分层源码.html')+'?exp='+e);await p.waitForTimeout(300);const a=await snap();
 await p.evaluate(()=>document.querySelector('#board [data-em97-switch-hit]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})));
 await p.waitForTimeout(300);const c=await snap();
 console.log('==',e);console.log('  before',JSON.stringify(a));console.log('  after ',JSON.stringify(c));
}
await b.close()})();
