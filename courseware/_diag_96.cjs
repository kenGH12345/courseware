const {chromium}=require('playwright');
const {pathToFileURL}=require('url');const path=require('path');
const file=pathToFileURL(path.join(__dirname,'串并联电路-实验台.html')).href;
const toc=pathToFileURL(path.join(__dirname,'初中物理实验室.html')).href;
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  let errs=0;p.on('pageerror',e=>{errs++;console.log('PE',e.message)});
  p.on('console',m=>{if(m.type()==='error'){errs++;console.log('CE',m.text().slice(0,120))}});
  for(const k of ['resistanceFactors','c9','compareBulb']){
    await p.goto(file+'?exp='+k);await p.waitForTimeout(300);
    const r=await p.evaluate(()=>({
      view:(document.querySelector('.view.on')||{}).id,
      expTabs:document.querySelectorAll('[data-tb94-exp]').length,
      steps:[...document.querySelectorAll('#inquirySteps [data-step-tab]')].map(x=>x.textContent.trim()),
      guess:(document.querySelector('.step-guess')||{}).textContent?.slice(0,70),
      tbBoard:!!document.querySelector('#tbBoard'),
      tbChain:!!document.querySelector('#tbChainBtn'),
      tbSteps:document.querySelectorAll('[data-tb94-step]').length,
      ctls:[...document.querySelectorAll('[data-tb94-ctl]')].map(x=>x.dataset.tb94Ctl),
      status:document.querySelector('#tbStatus')?.textContent.slice(0,100),
      readout:document.querySelector('#tbReadout')?.textContent.slice(0,100),
      sample:document.querySelector('[data-e96-sample]')?.getAttribute('data-e96-sample-key'),
      deepbar:document.querySelector('.topbar')?.textContent?.slice(0,60)
    }));
    console.log(k,JSON.stringify(r));
  }
  // 新实验真人操作
  await p.goto(file+'?exp=resistanceFactors');await p.waitForTimeout(300);
  await p.selectOption('#tbControls [data-tb94-ctl="sample"]','D');await p.waitForTimeout(180);
  console.log('换D',JSON.stringify(await p.evaluate(()=>({
    step:document.querySelector('#tbSteps .on')?.textContent,
    sample:document.querySelector('[data-e96-sample]')?.getAttribute('data-e96-sample-key'),
    r:document.querySelector('[data-e96-sample]')?.getAttribute('data-e96-sample-r'),
    status:document.querySelector('#tbStatus')?.textContent.slice(0,100),
    readout:document.querySelector('#tbReadout')?.textContent.slice(0,120)}))));
  await p.click('#tbRecBtnTextbook');await p.waitForTimeout(160);
  console.log('记录',JSON.stringify(await p.evaluate(()=>({
    cols:document.querySelectorAll('#dataPanelTextbook th').length,
    rows:document.querySelectorAll('#dataPanelTextbook tbody tr').length,
    wide:!!document.querySelector('[data-rec-cols="4"]')}))));
  await p.click('#tbChainBtn');await p.waitForTimeout(2100);
  console.log('连播中',JSON.stringify(await p.evaluate(()=>({
    chain:document.querySelector('[data-tb94-chain]')?.textContent,
    step:document.querySelector('#tbSteps .on')?.textContent,
    sample:document.querySelector('[data-e96-sample]')?.getAttribute('data-e96-sample-key'),
    btn:document.querySelector('#tbChainBtn')?.textContent}))));
  await p.click('#tbChainBtn');await p.waitForTimeout(150);
  console.log('停止',JSON.stringify(await p.evaluate(()=>({chain:window.__TB94__.chain}))));
  // 目录点 16.3 节
  await p.goto(toc);await p.waitForTimeout(300);
  await p.click('#bookTabs [data-b="9"]');await p.waitForTimeout(150);
  await p.click('[data-chapter="第十六章"]');await p.waitForTimeout(200);
  await p.click('[data-sec-open*="16.3"]');await p.waitForTimeout(600);
  console.log('点16.3节',JSON.stringify(await p.evaluate(()=>({
    title:(document.querySelector('#detail .ttl')||{}).textContent,
    iframe:(document.querySelector('#expFrame')||{}).src?.split('?exp=')[1],
    full:document.body.className,
    switch:[...document.querySelectorAll('[data-exp-switch]')].map(x=>x.dataset.expSwitch)}))));
  console.log('ERRORS',errs);
  await b.close();
})();
