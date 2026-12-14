/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 125课公共交互与做中学审查（只读产物，不改实验代码）。
 * 从目录E表逐课进入；电路旧关先真人选猜想再载入。
 * 检查三步、猜想、记录/报告按钮、重复条件是否完成第②步、报告和重置。
 */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const {pathToFileURL}=require('url');
const ROOT=__PROJECT_DIR__,OUT=path.join(ROOT,'_audit_lbd125_results.json');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 await page.goto(pathToFileURL(path.join(ROOT,'初中物理实验室.html')).href);await page.waitForTimeout(180);
 const map=await page.evaluate(()=>Object.keys(E).map(k=>({k,n:E[k].n,group:E[k].f,file:FILES[E[k].f].f,deep:E[k].d||E[k].k})));
 const rows=[];
 for(let i=0;i<map.length;i++){
  const x=map[i],row={...x,route:'',errors:[]};
  try{
   await page.goto(pathToFileURL(path.join(ROOT,x.file)).href+'?exp='+encodeURIComponent(x.deep),{waitUntil:'load'});await page.waitForTimeout(90);
   row.route=await page.evaluate(()=>(document.querySelector('.view.on')||{}).id||'');
   if(x.group==='cir'&&row.route==='view-quest'){
    const q=page.locator('.quest[data-toc-target="1"]'),qid=await q.getAttribute('id');
    await q.locator('input[type="radio"]').first().click();await page.locator('#'+qid+' [data-load]').click();await page.waitForTimeout(70);
    row.loadedFromQuest=true;
   }
   const snap=async()=>page.evaluate(()=>{
    const vis=e=>{if(!e)return false;const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0};
    const txt=sel=>{const e=document.querySelector(sel);return e?e.textContent.replace(/\s+/g,' ').trim():''};
    const host=document.querySelector('#inquirySteps');
    const recs=(typeof state!=='undefined'&&state.records)||[];
    const key=(window.__TB94__&&window.__TB94__.active)?window.__TB94__.exp:(typeof state!=='undefined'?state.exp:'');
    const exp=typeof EXPS!=='undefined'?EXPS[key]:null,kind=typeof EXP_KINDS!=='undefined'?EXP_KINDS[key]:null;
    let motionHint='';try{if(exp&&exp.motion&&typeof exp.motion.hint==='function')motionHint=exp.motion.hint(state.p||{})||''}catch(e){}
    const resets=[...document.querySelectorAll('button')].filter(b=>vis(b)&&b.textContent.includes('重置实验')).map(b=>({id:b.id,panel:!!b.closest('.panel-head'),text:b.textContent.trim()}));
    const buttons=sel=>[...document.querySelectorAll(sel)].map(b=>({id:b.id,text:b.textContent.replace(/\s+/g,' ').trim(),visible:vis(b),display:getComputedStyle(b).display}));
    return {
     view:(document.querySelector('.view.on')||{}).id||'',key,steps:!!host,stepsVisible:vis(host),tabs:host?host.querySelectorAll('[role="tab"]').length:0,
     activeStep:host?host.getAttribute('data-active-step'):'',guessCount:host?host.querySelectorAll('[data-step="1"] input[type="radio"]').length:0,
     guessName:(host&&host.querySelector('[data-step="1"] input'))?host.querySelector('[data-step="1"] input').name:'',
     guessText:txt('#inquirySteps [data-step="1"]'),step2Text:txt('#inquirySteps [data-step="2"]'),step3Text:txt('#inquirySteps [data-step="3"]'),
     recButtons:buttons('[data-step-action="2"] button'),reportButtons:buttons('[data-step-action="3"] button'),
     conclusion:!!document.querySelector('#stepConclusion'),dataVisible:vis(document.querySelector('#dataPanel')),records:recs.length,
     flags:window.InquiryCore?InquiryCore.stepDoneFlags():null,resets,topTabs:[...document.querySelectorAll('.top .tab')].filter(vis).length,
     status:txt('#status'),expTip:exp&&(exp.tip||'')||'',expTitle:exp&&(exp.title||'')||'',motionHint,
     kindChart:kind?kind.chart===undefined?'unset':String(kind.chart):'missing',kindExists:!!kind,
     summary:(()=>{try{const e=document.querySelector('#dataPanel .kv b');return e?e.textContent:''}catch(e){return ''}})(),
     chartText:(()=>{const e=document.querySelector('#curveSvg');return e&&e.parentElement?e.parentElement.textContent.replace(/\s+/g,' ').trim():''})(),
     conclusionState:(typeof state!=='undefined'&&state.conclusion)||''
    };
   });
   Object.assign(row,await snap());
   if(row.steps&&row.guessCount&&!(row.flags&&row.flags[1])){
    await page.locator('#inquirySteps [data-step-tab="1"]').click();
    await page.locator('#inquirySteps [data-step="1"] input[type="radio"]').first().click();await page.waitForTimeout(35);
   }
   const rec=page.locator('[data-step-action="2"] button').filter({hasNotText:/清空/}).first();
   row.recordActionExists=await rec.count()>0;row.recordActionVisible=false;
   if(row.recordActionExists&&row.stepsVisible){await page.locator('#inquirySteps [data-step-tab="2"]').click();row.recordActionVisible=await rec.isVisible()}
   if(row.recordActionVisible){
    const before=await page.evaluate(()=>state.records.length);await rec.click();await page.waitForTimeout(35);
    const after1=await page.evaluate(()=>({n:state.records.length,last:state.records[state.records.length-1]||null,flags:InquiryCore.stepDoneFlags(),toast:(document.querySelector('#toast')||{}).textContent||''}));
    row.initialRecord={accepted:after1.n>before,n:after1.n,kind:after1.last&&after1.last.kind,keys:after1.last?Object.keys(after1.last):[],flags:after1.flags,toast:after1.toast};
    if(after1.n>before){
     await rec.click();await page.waitForTimeout(35);
     row.afterDuplicate=await page.evaluate(()=>({n:state.records.length,flags:InquiryCore.stepDoneFlags(),summary:(()=>{const e=document.querySelector('#dataPanel .kv b');return e?e.textContent:''})(),chart:(()=>{const e=document.querySelector('#curveSvg');return e&&e.parentElement?e.parentElement.textContent.replace(/\s+/g,' ').trim():''})()}));
    }
   }
   if(row.stepsVisible&&await page.locator('#inquirySteps [data-step-tab="3"]').count()){
    await page.locator('#inquirySteps [data-step-tab="3"]').click();
    if(await page.locator('#stepConclusion').count())await page.locator('#stepConclusion').fill('审查临时结论');
   }
   const report=page.locator('[data-step-action="3"] button').filter({hasText:/报告/}).first();
   row.reportActionExists=await report.count()>0;row.reportActionVisible=row.reportActionExists?await report.isVisible():false;
   if(row.reportActionVisible){await report.click();await page.waitForTimeout(25);row.report=await page.evaluate(()=>({text:(document.querySelector('#reportText')||{}).value||'',placeholder:(document.querySelector('#conclusionText')||{}).placeholder||'',conclusionVisible:!!document.querySelector('#conclusionText')}))}
   const reset=page.locator('button').filter({hasText:/重置实验/}).filter({hasNotText:/清空/}).first();
   if(await reset.count()&&await reset.isVisible()){
    await reset.click();await page.waitForTimeout(30);
    row.afterReset=await page.evaluate(()=>({records:state.records.length,conclusion:state.conclusion||'',key:(window.__TB94__&&window.__TB94__.active)?window.__TB94__.exp:state.exp,flags:InquiryCore.stepDoneFlags()}));
   }
  }catch(e){row.errors.push(String(e.stack||e).slice(0,1200))}
  rows.push(row);
  if((i+1)%10===0||i===map.length-1)console.log('AUDITED',i+1,'/',map.length);
 }
 const result={generated:new Date().toISOString(),total:map.length,rows,pageErrors};fs.writeFileSync(OUT,JSON.stringify(result,null,2));
 const count=(name,fn)=>{const a=rows.filter(fn);console.log(name,a.length,a.map(r=>r.k).join(','))};
 count('NO_STEPS',r=>!r.steps||r.tabs!==3);count('NO_VISIBLE_STEPS',r=>!r.stepsVisible);count('NO_GUESS',r=>!r.guessCount);count('NO_RECORD_BUTTON',r=>!r.recordActionVisible);count('NO_REPORT_BUTTON',r=>!r.reportActionVisible);count('NO_CONCLUSION',r=>!r.conclusion);count('DUPLICATE_PAIR_DONE',r=>r.afterDuplicate&&r.afterDuplicate.n>=2&&r.afterDuplicate.flags&&r.afterDuplicate.flags[2]);count('ERRORS',r=>r.errors.length);count('RESET_BAD',r=>r.afterReset&&(r.afterReset.records!==0||r.afterReset.conclusion!==''||r.afterReset.key!==r.key));console.log('PAGE_ERRORS',pageErrors.length);console.log('JSON',OUT);
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
