/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 对照四个参考站实验：我们课件对应课现在到底有什么控件、画面与交互。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();
for(const k of ['fieldDirection','oersted','solenoidField','solenoidDistribution','wireForce','coilTwist','motorContinuous','inductionCondition','handGenerator']){
  await p.goto(f('物理-电与磁.html')+'?exp='+k);await p.waitForTimeout(380);
  const x=await p.evaluate(()=>({
    controls:[...document.querySelectorAll('#controls select')].map(s=>({
      key:s.dataset.key,label:s.closest('label')?.textContent?.trim().slice(0,26)||'',
      opts:[...s.options].map(o=>o.textContent.trim()).join('/')})),
    scene:document.querySelector('#board [data-em97-scene]')?.getAttribute('data-em97-scene')||'',
    drag:!!document.querySelector('[data-em109-hit]'),
    tool:document.querySelector('#em109PlayBox')?.style.display,
    checks:[...document.querySelectorAll('input[type=checkbox]')].length,
    extraBtns:[...document.querySelectorAll('#motionBar button')].map(x=>x.textContent.trim()).slice(0,8),
    svgTexts:(document.querySelector('#board')?.textContent||'').replace(/\s+/g,' ').slice(0,150)
  }));
  console.log('===',k,'===');
  console.log(' 控件',JSON.stringify(x.controls));
  console.log(' 画面',JSON.stringify({scene:x.scene,drag:x.drag,tool:x.tool,checks:x.checks,btns:x.extraBtns,text:x.svgTexts}));
}
await b.close();})();
