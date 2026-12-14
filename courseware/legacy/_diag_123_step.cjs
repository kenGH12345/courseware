/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十三节：有 step 下拉的课，画面里是否已有可点步骤条／可点开关。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{
  const b=await chromium.launch();
  const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const list=JSON.parse(require('fs').readFileSync(path.join(__PROJECT_DIR__,'scratch','diag123ui.json'),'utf8'));
  const hasStep=list.filter(x=>x.controls.some(c=>c.key==='step'));
  const out=[];
  for(const x of hasStep){
    await p.goto(f('力学实验台-分层源码.html')+'?exp='+x.exp);
    await p.waitForTimeout(200);
    const y=await p.evaluate(()=>{
      const B=document.querySelector('#board'),q=s=>B?B.querySelectorAll(s).length:0;
      return {steps:q('[data-e85-step][data-e85-step-on]'),stepAny:q('[data-e85-step]'),
        switches:q('[data-em97-switch-hit],[data-em109-switch],[data-em122-comm-hit]'),
        cursor:q('[style*="cursor:pointer"],[style*="cursor:grab"]'),
        selectStep:!!document.querySelector('#controls select[data-key="step"]'),
        ctlKeys:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key).join(','),
        status:(document.querySelector('#status')?.textContent||'').replace(/\s+/g,' ').slice(0,90)};});
    out.push({exp:x.exp,label:x.controls.find(c=>c.key==='step').label,...y});
  }
  require('fs').writeFileSync(path.join(__PROJECT_DIR__,'scratch','diag123step.json'),JSON.stringify(out,null,1));
  out.forEach(x=>console.log(x.exp,'|',x.label,'| 画面步骤条',x.steps,'| 可点开关',x.switches,'| 可点',x.cursor,'| step下拉',x.selectStep,'|',x.ctlKeys));
  console.log('TOTAL',out.length,'NO-STEPBAR',out.filter(x=>!x.steps).length,'errs',errs);
  await b.close()})();
