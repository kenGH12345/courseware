/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 真人界面复核：把审核发现的几处「画面与读数不同源」在浏览器里量出来。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>{const q=s=>document.querySelector('#board '+s);
 return {scene:q('[data-em97-scene]')?.getAttribute('data-em97-scene'),
  pinsAttr:q('[data-em97-pins]')?.getAttribute('data-em97-pins'),
  pinsDrawn:document.querySelectorAll('#board circle[r="2.4"]').length,
  pole:q('[data-em97-pole]')?.getAttribute('data-em97-pole'),
  battery:document.querySelectorAll('#board [data-em97-battery]').length,
  plusMinus:[...document.querySelectorAll('#board text')].filter(t=>/\+\s+−|−\s+\+/.test(t.textContent)).length,
  status:(document.querySelector('#status')||{}).textContent?.slice(0,120)||'',
  readout:(document.querySelector('#readout')||{}).textContent?.slice(0,160)||''};});
const go=async(k)=>{await p.goto(f('物理-电与磁.html')+'?exp='+k);await p.waitForTimeout(420)};
await go('electromagnet');
await p.selectOption('#controls select[data-key="current"]','large');
await p.selectOption('#controls select[data-key="turns"]','many');
await p.selectOption('#controls select[data-key="core"]','iron');await p.waitForTimeout(350);
console.log('⑥ 大头针',JSON.stringify(await probe()));
await go('motorContinuous');
const a=await probe();await p.selectOption('#controls select[data-key="field"]','Sup');await p.waitForTimeout(350);
const c=await probe();
console.log('⑨ 磁极 Nup→Sup',JSON.stringify({before:a.pole,after:c.pole,statusChanged:a.status!==c.status}));
await go('inductionCondition');
console.log('⑩ 感应回路',JSON.stringify(await probe()));
await go('coilTwist');
const arrows=async()=>p.evaluate(()=>[...document.querySelectorAll('#board text')].filter(t=>t.textContent==='F').length);
const arr=[];for(const s of ['a','b','c']){await p.selectOption('#controls select[data-key="start"]',s);await p.waitForTimeout(300);arr.push(await arrows())}
console.log('⑧ 甲乙丙受力箭头数',JSON.stringify(arr));
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
