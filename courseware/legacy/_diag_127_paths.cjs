/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const url=k=>pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href+'?exp='+k;
const CASES=[
 {k:'plasticBagWater',g:'f127g01',async act(p,h){await h.rec();await h.hit('melt');await h.done();await h.rec()}},
 {k:'magdeburg',g:'f127g03',async act(p,h){await h.rec();await h.hit('pump');await h.done();await h.hit('pull');await h.done();await h.rec()}},
 {k:'suctionCup',g:'f127g04',async act(p,h){await h.rec();await h.hit('pierce');await h.done();await h.rec()}},
 {k:'testTubeRise',g:'f127g05',async act(p,h){await h.rec();await h.hit('release');await h.done();await h.rec()}},
 {k:'bottleCollapse',g:'f127g06',async act(p,h){await h.rec();await h.hit('cool');await h.done();await h.rec()}},
 {k:'paperBlow',g:'f127g07',async act(p,h){await h.rec();await h.hit('blow');await h.done();await h.rec()}},
 {k:'funnelPingpong',g:'f127g08',async act(p,h){await h.rec();await h.hit('blow');await h.done();await h.rec()}},
 {k:'wingLift',g:'f127g09',async act(p,h){await h.rec();await h.hit('wind');await h.done();await h.rec()}},
 {k:'boatsSpray',g:'f127g10',async act(p,h){await h.rec();await h.hit('spray');await h.done();await h.rec()}},
 {k:'inkDiffusion',g:'f127g11',async act(p,h){await h.hit('diffuse');await h.done();await h.rec()}},
 {k:'leadBond',g:'f127g12',async act(p,h){await h.hit('scrape');await h.hit('press');await h.hit('load');await h.done();await h.rec();await h.step('scrape');await h.hit('press');await h.hit('load');await h.done();await h.rec()}},
 {k:'compressionIgnition',g:'f127g13',async act(p,h){await h.hit('compress');await h.done();await h.rec();await h.step('ready');await h.hit('pace:slow');await h.hit('compress');await h.done();await h.rec()}},
 {k:'airExpansionWork',g:'f127g14',async act(p,h){await h.hit('pump');await h.hit('pump');await h.rec();await h.hit('release');await h.done();await h.rec()}}
];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1050}});let failed=0;const errors=[];p.on('pageerror',e=>errors.push(e.message));
for(const C of CASES){
 await p.goto(url(C.k));await p.waitForTimeout(150);
 await p.locator('#inquirySteps input[name="step-g-'+C.g+'"]').first().check();
 const h={
  hit:async id=>{const target=p.locator('#board [data-f127-hit="'+id+'"] > rect').first();
   await target.click(id==='pull'?{position:{x:35,y:35}}:undefined);await p.waitForTimeout(40);
   const speed=p.locator('#motionSpeed [data-motion-speed="30"]');if(await speed.isVisible().catch(()=>false))await speed.click()},
  done:async()=>{await p.waitForFunction(()=>labMotion.done,{timeout:5000})},
  rec:async()=>{await p.locator('#labRec').click();await p.waitForTimeout(40)},
  step:async s=>{await p.locator('#board [data-e85-step="'+s+'"]').click();await p.waitForTimeout(40)}
 };
 try{await C.act(p,h)}catch(e){failed++;console.log('FAIL',C.k,'操作中断',e.message);continue}
 const r=await p.evaluate(k=>({n:state.records.length,ready:MechanicsEngine.f127ConclusionReady(k,state.records),
  rows:state.records.map(x=>({step:x.step,num:x.num,value:x.value})),active:document.querySelector('#inquirySteps').dataset.activeStep}),C.k);
 if(r.ready&&r.active==='3')console.log('PASS',C.k,JSON.stringify(r));else{failed++;console.log('FAIL',C.k,JSON.stringify(r))}
}
if(errors.length){failed++;console.log('FAIL pageerrors',errors)}
console.log(failed?'FAIL '+failed:'PASS ALL 127 FULL PATHS');await b.close();process.exitCode=failed?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
