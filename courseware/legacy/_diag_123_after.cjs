/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十三节改后逐格：按钮归位、做中学挂载、step 下拉统一消失、画面内步骤条真能点。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{
  const b=await chromium.launch();
  const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const snap=()=>p.evaluate(()=>{
    const $=s=>document.querySelector(s),r=n=>{const b=n.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y)]};
    const B=$('#board');
    return {reset:!!$('#btnReset'),resetHead:!!$('#btnReset')?.closest('.panel-head'),resetPos:$('#btnReset')?r($('#btnReset')):null,
      panelPos:$('#view-lab .panel.col')?r($('#view-lab .panel.col')):null,
      rec:($('#labRec')?.closest('[data-step-action]')||{}).dataset?.stepAction||'',
      report:($('#labReport')?.closest('[data-step-action]')||{}).dataset?.stepAction||'',
      recText:$('#labRec')?.textContent.trim(),reportText:$('#labReport')?.textContent.trim(),
      toBuild:!!$('#labToBuild'),park:!!$('#inquiryActionPark'),
      stepSel:!!$('#controls select[data-key="step"]'),
      ctlKeys:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key).join(','),
      barSteps:B?B.querySelectorAll('[data-e85-step][data-e85-step-on]').length:0,
      barOn:B?.querySelector('[data-e85-step][data-e85-step-on="1"]')?.getAttribute('data-e85-step')||'',
      p:typeof state!=='undefined'?{...state.p}:null,
      status:($('#status')?.textContent||'').replace(/\s+/g,' ').slice(0,110),
      side:($('#inquirySide')?.textContent||'').replace(/\s+/g,' ').slice(0,140)};});
  for(const e of ['gravity','handGenerator','motorContinuous','emWaveGeneration','rulerMeasure']){
    await p.goto(f('力学实验台-分层源码.html')+'?exp='+e);await p.waitForTimeout(420);
    const x=await snap();console.log(e,JSON.stringify({resetHead:x.resetHead,resetPos:x.resetPos,panelPos:x.panelPos,
      rec:x.rec,report:x.report,toBuild:x.toBuild,stepSel:x.stepSel,barSteps:x.barSteps,barOn:x.barOn,
      step:x.p.step,ctlKeys:x.ctlKeys,status:x.status}));
    if(x.barSteps){
      const before=x.barOn;
      const nodes=await p.locator('#board [data-e85-step][data-e85-step-on]').all();
      for(const n of nodes){const k=await n.getAttribute('data-e85-step');if(k!==before){await n.dispatchEvent('pointerdown');break}}
      await p.waitForTimeout(260);const y=await snap();
      console.log('  CLICK',before,'->',y.barOn,'state.p.step=',y.p.step,'status=',y.status.slice(0,60));
    }
  }
  /* 记录与报告按钮真的能用 */
  await p.goto(f('力学实验台-分层源码.html')+'?exp=gravity');await p.waitForTimeout(400);
  /* 三步栏是 tab 收拢式：切到 ② 才看得见「记录这组读数」，切到 ③ 才看得见「生成实验报告」。 */
  await p.click('#stepTab2');await p.waitForTimeout(200);
  console.log('TAB2 visible',await p.locator('#labRec').isVisible());
  await p.click('#labRec');await p.waitForTimeout(240);
  console.log('REC',await p.evaluate(()=>({records:state.records.length,panel:(document.querySelector('#dataPanel')?.textContent||'').replace(/\s+/g,' ').slice(0,90)})));
  await p.click('#stepTab3');await p.waitForTimeout(200);
  console.log('TAB3 visible',await p.locator('#labReport').isVisible());
  await p.click('#labReport');await p.waitForTimeout(240);
  console.log('REPORT',await p.evaluate(()=>({report:!!document.querySelector('#reportHost')?.textContent?.trim(),
    text:(document.querySelector('#reportHost')?.textContent||'').replace(/\s+/g,' ').slice(0,90)})));
  await p.click('#btnReset');await p.waitForTimeout(240);
  console.log('RESET',await p.evaluate(()=>({records:state.records.length,step:state.p.step,
    rec:document.getElementById('labRec')?.closest('[data-step-action]')?.dataset.stepAction||''})));
  console.log('errs',errs);await b.close()})();
