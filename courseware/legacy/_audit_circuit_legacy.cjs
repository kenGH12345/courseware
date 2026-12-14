/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 9个旧电路目录实验：共享三步栏、当前工作区按钮与公共报告复核。
 * 特殊操作与完整闭环由 _test_physics_inquiry_p0_11.cjs 逐课验收，本脚本只做九课同口径巡检。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const u=k=>pathToFileURL(path.join(__PROJECT_DIR__,k)).href;
  await p.goto(u('初中物理实验室.html'));
  const map=await p.evaluate(()=>Object.keys(E).filter(k=>E[k].f==='cir')
    .map(k=>({k,n:E[k].n,deep:E[k].d||E[k].k})));
  const old=map.filter(x=>/^c[1-8]$|^c10$/.test(x.k));
  const rows=[];
  for(const x of old){
    await p.goto(u('串并联电路-实验台.html')+'?exp='+x.deep);await p.waitForTimeout(100);
    const q=p.locator('.quest[data-toc-target="1"]'),qid=await q.getAttribute('id');
    await q.locator('.guess-opt').first().click();
    await p.locator('#'+qid+' [data-load]').click();await p.waitForTimeout(80);
    const vis=async s=>{const e=p.locator(s);return await e.count()?await e.isVisible():false};
    const r={...x,
      view:await p.locator('.view.on').getAttribute('id'),
      mount:await p.locator('#inquirySteps').evaluate(e=>e.parentElement.id),
      stepCount:await p.locator('#inquirySteps').count(),
      steps:await p.locator('#inquirySteps [role="tab"]').count(),
      stepsVisible:await vis('#inquirySteps')};
    await p.locator('#stepTab2').click();await p.waitForTimeout(40);
    Object.assign(r,{oldRec:await vis('#recBtn'),tbRec:await vis('#tbRecBtnTextbook')});
    await p.locator('#recBtn').click();await p.locator('#recBtn').click();
    Object.assign(r,await p.evaluate(()=>({
      records:state.records.length,flags:InquiryCore.stepDoneFlags(),kind:currentExperiment()
    })));
    await p.locator('#stepTab3').click();await p.waitForTimeout(40);
    Object.assign(r,{oldReport:await vis('#reportBtn'),tbReport:await vis('#tbReportBtnTextbook')});
    await p.locator('#reportBtn').click();await p.waitForTimeout(60);
    Object.assign(r,{
      placeholder:await p.locator('#conclusionText').getAttribute('placeholder'),
      reportLength:(await p.locator('#reportText').inputValue()).length
    });
    rows.push(r);
    if(x.k==='c7')await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','audit-c7-legacy-lbd.png'),fullPage:false});
  }
  fs.writeFileSync(path.join(__PROJECT_DIR__,'scratch','_audit_circuit_legacy_results.json'),JSON.stringify(rows,null,2));
  console.log(JSON.stringify(rows,null,2));
  await b.close();
})().catch(e=>{console.error(e);process.exitCode=1});
