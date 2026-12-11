const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__dirname,p)).href;
const lab=f('力学实验台.html');
const state=()=>({rows:document.querySelectorAll('#dataPanel tr').length,
  txt:(document.querySelector('#dataPanel').textContent||'').replace(/\s+/g,' ').slice(0,220),
  toast:(document.querySelector('#toast')||document.querySelector('#status')||{}).textContent||'',
  step:[...document.querySelectorAll('#inquirySteps [data-step]')].map(x=>x.dataset.step+':'+(x.className||'')).join('|'),
  motion:document.querySelector('#motionBtn')?(document.querySelector('#motionBtn').style.display==='none'?'hidden':document.querySelector('#motionBtn').textContent):'none'});
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let errs=0;
  p.on('pageerror',e=>{errs++;console.log('PAGEERR',e.message.slice(0,300))});
  await p.goto(lab+'?exp=weighBuoyancy');await p.waitForTimeout(350);
  console.log('init',JSON.stringify(await p.evaluate(state)));
  await p.click('#labRec');await p.waitForTimeout(160);
  console.log('air record',JSON.stringify(await p.evaluate(state)));
  await p.selectOption('#controls select[data-key="step"]','sub');await p.waitForTimeout(160);
  console.log('sub before motion',JSON.stringify(await p.evaluate(state)));
  await p.click('#labRec');await p.waitForTimeout(160);
  console.log('sub record blocked',JSON.stringify(await p.evaluate(state)));
  await p.click('#motionBtn');await p.waitForTimeout(600);
  console.log('mid',JSON.stringify(await p.evaluate(()=>document.querySelector('#board [data-b99-rig]').dataset.b99Dip)));
  await p.waitForTimeout(3000);
  console.log('end',JSON.stringify(await p.evaluate(()=>document.querySelector('#board [data-b99-rig]').dataset.b99Dip)));
  await p.click('#labRec');await p.waitForTimeout(180);
  console.log('sub record',JSON.stringify(await p.evaluate(state)));
  // 目录真点 10.1 节
  await p.goto(f('初中物理实验室.html'));await p.waitForTimeout(350);
  console.log('toc sections',await p.evaluate(()=>[...document.querySelectorAll('[data-sec]')].slice(0,3).map(x=>x.textContent.slice(0,30))));
  const c=await p.evaluate(()=>{const a=[...document.querySelectorAll('[data-sec]')].find(x=>/10\.1/.test(x.textContent));return a?{html:a.outerHTML.slice(0,220)}:null});
  console.log('sec 10.1',JSON.stringify(c));
  console.log('pageErrs',errs);await b.close();
})();
