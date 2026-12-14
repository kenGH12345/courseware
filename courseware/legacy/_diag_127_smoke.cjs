/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const KEYS=['plasticBagWater','sideHoleJets','magdeburg','suctionCup','testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray','inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat'];
(async()=>{const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:1050}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));let failed=0;
function ok(cond,msg,detail){if(cond){console.log('PASS',msg)}else{failed++;console.log('FAIL',msg,detail||'')}}
for(const k of KEYS){
  await page.goto(f('力学实验台.html')+'?exp='+k);await page.waitForTimeout(180);
  const r=await page.evaluate(k=>({exp:typeof state==='undefined'?'':state.exp,
    hook:!!(window.__I127__&&window.__I127__.is127()),
    rig:document.querySelector('#board [data-f127-rig]')?.getAttribute('data-f127-rig')||'',
    hits:[...document.querySelectorAll('#board [data-f127-hit]')].map(n=>n.dataset.f127Hit),
    board:(document.querySelector('#board')?.innerHTML||'').length,
    steps:document.querySelectorAll('#board [data-e85-step][data-e85-step-on]').length,
    controls:document.querySelectorAll('#controls [data-key]').length,
    guess:document.querySelector('#inquirySteps')?.textContent.slice(0,100)||'',
    motionButton:document.querySelector('#motionBtn')?.getBoundingClientRect().width||0}),k);
  ok(r.exp===k&&r.hook&&r.rig===k&&r.board>1000&&r.hits.length>0&&r.steps>=3&&r.controls===0&&r.motionButton===0,
    'smoke '+k,JSON.stringify(r));
}
/* 三孔真人路径：先猜→点孔塞→过程中记→再跑到结束记→满足结论数据闸门。 */
await page.goto(f('力学实验台.html')+'?exp=sideHoleJets');await page.waitForTimeout(200);
await page.locator('#inquirySteps input[name="step-g-f127g02"]').first().check();
await page.locator('#board [data-f127-hit="flow"]').click();await page.waitForTimeout(450);
await page.locator('#labRec').click();
const one=await page.evaluate(()=>({n:state.records.length,row:state.records[0],u:labMotion.u,step:state.p.step}));
ok(one.n===1&&one.row&&one.row.t>0&&one.row.t<8,'sideHoleJets 过程中真实记录',JSON.stringify(one));
await page.locator('#board [data-f127-hit="flow"]').click();await page.waitForTimeout(5400);
await page.locator('#labRec').click();
const two=await page.evaluate(()=>({n:state.records.length,rows:state.records.map(r=>({t:r.t,surface:r['液面 / m'],range:r.range})),
  ready:MechanicsEngine.f127ConclusionReady('sideHoleJets',state.records),active:document.querySelector('#inquirySteps').dataset.activeStep}));
ok(two.n===2&&two.ready&&two.rows[0].t!==two.rows[1].t&&two.active==='3','sideHoleJets 两时刻记录并进入写结论',JSON.stringify(two));
await page.locator('#stepConclusion').fill('同一时刻下孔初速较大；同一孔放水后初速和落点随水深减小而变化。');
await page.locator('#stepConclusion').dispatchEvent('input');await page.locator('#labReport').click();
const report=await page.evaluate(()=>({text:document.querySelector('#reportText')?.value||'',shown:(document.querySelector('#reportHost')?.getBoundingClientRect().height||0)>0}));
ok(report.shown&&report.text.includes('同一时刻下孔初速较大')&&report.text.includes('0.374'),'sideHoleJets 报告含学生结论与真实数据',report.text.slice(0,120));
await page.locator('#btnReset').click();const reset=await page.evaluate(()=>({n:state.records.length,step:state.p.step,rig:document.querySelector('#board [data-f127-rig]')?.dataset.f127Step}));
ok(reset.n===0&&reset.step==='sealed'&&reset.rig==='sealed','sideHoleJets 重置同源',JSON.stringify(reset));
/* 传感器真人路径：完整同步采样后才记。 */
await page.goto(f('物理-内能.html')+'?exp=sensorSpecificHeat');await page.waitForTimeout(200);
await page.locator('#inquirySteps input[name="step-g-f127g15"]').first().check();
await page.locator('#board [data-f127-hit="heat"]').click();await page.waitForTimeout(6500);await page.locator('#labRec').click();
const sensor=await page.evaluate(()=>({exp:state.exp,n:state.records.length,row:state.records[0],ready:MechanicsEngine.f127ConclusionReady('sensorSpecificHeat',state.records)}));
ok(sensor.exp==='sensorSpecificHeat'&&sensor.n===1&&sensor.row.t===60&&sensor.row.historyN===61&&sensor.ready,'sensorSpecificHeat 完整采样记录',JSON.stringify(sensor));
ok(errors.length===0,'浏览器零 pageerror',errors.slice(0,8));
console.log(failed?'FAIL '+failed:'PASS ALL 127 SMOKE');await browser.close();process.exitCode=failed?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
