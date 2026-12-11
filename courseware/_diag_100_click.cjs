const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__dirname,p)).href;const lab=f('力学实验台.html');
const state=()=>({rows:document.querySelectorAll('#dataPanel tr').length,
  txt:(document.querySelector('#dataPanel').textContent||'').replace(/\s+/g,' ').slice(0,320),
  toast:(document.querySelector('#toast')||document.querySelector('#status')||{}).textContent||'',
  motion:document.querySelector('#motionBtn')?(document.querySelector('#motionBtn').style.display==='none'?'hidden':document.querySelector('#motionBtn').textContent):'none'});
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let errs=0;
  p.on('pageerror',e=>{errs++;console.log('PAGEERR',e.message.slice(0,300))});
  await p.goto(lab+'?exp=emWaveGeneration');await p.waitForTimeout(350);
  console.log('init',JSON.stringify(await p.evaluate(state)));
  await p.click('#labRec');await p.waitForTimeout(160);
  console.log('tune record',JSON.stringify(await p.evaluate(state)));
  await p.selectOption('#controls select[data-key="step"]','rub');
  await p.selectOption('#controls select[data-key="contact"]','rub');await p.waitForTimeout(160);
  console.log('rub before motion',JSON.stringify(await p.evaluate(state)));
  await p.click('#labRec');await p.waitForTimeout(160);
  console.log('rub record blocked',JSON.stringify(await p.evaluate(state)));
  await p.click('#motionBtn');await p.waitForTimeout(600);
  console.log('mid',JSON.stringify(await p.evaluate(()=>({front:document.querySelector('#board [data-i100-rig]').dataset.i100Front,
    spark:!!document.querySelector('#board [data-i100-spark]')}))));
  await p.waitForTimeout(3000);
  console.log('end',JSON.stringify(await p.evaluate(()=>({front:document.querySelector('#board [data-i100-rig]').dataset.i100Front}))));
  await p.click('#labRec');await p.waitForTimeout(180);
  console.log('rub record',JSON.stringify(await p.evaluate(state)));
  // 目录真点第二十一章节
  await p.goto(f('初中物理实验室.html'));await p.waitForTimeout(350);
  const sec=await p.evaluate(()=>{const a=[...document.querySelectorAll('[data-sec-open]')].find(x=>/第十章|第二十一章/.test(x.getAttribute('data-sec-open')));return a?a.getAttribute('data-sec-open'):null});
  console.log('toc sec sample',sec);
  const c=await p.evaluate(()=>{const a=[...document.querySelectorAll('.sec-head')].find(x=>/21\.1/.test(x.textContent));return a?{html:a.outerHTML.slice(0,220)}:null});
  console.log('sec 21.1',JSON.stringify(c));
  console.log('pageErrs',errs);await b.close();
})();
