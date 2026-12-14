/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十一节改前实证：
 * ① 电动机/电磁感应对应课现在有什么控件、场景、标注、拖拽、记录；
 * ② 全 11 课画面里表示磁场的线到底是实线还是虚线、有没有文字标注。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
const KEYS=['fieldDirection','oersted','solenoidField','solenoidDistribution','electromagnet',
  'wireForce','coilTwist','motorContinuous','inductionCondition','handGenerator','poleInteraction'];
for(const k of KEYS){
  await p.goto(f('物理-电与磁.html')+'?exp='+k);await p.waitForTimeout(400);
  const x=await p.evaluate(()=>{
    const board=document.querySelector('#board');
    const lines=[...board.querySelectorAll('path,line')].map(e=>({
      tag:e.tagName,dash:e.getAttribute('stroke-dasharray')||'',
      stroke:e.getAttribute('stroke')||'',w:e.getAttribute('stroke-width')||'',
      arrow:!!e.getAttribute('marker-end')||/arrow/i.test(e.getAttribute('class')||''),
      d:(e.getAttribute('d')||'').slice(0,42),
      x1:e.getAttribute('x1'),y1:e.getAttribute('y1'),x2:e.getAttribute('x2'),y2:e.getAttribute('y2')}));
    const texts=[...board.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(Boolean);
    return {
      controls:[...document.querySelectorAll('#controls select')].map(s=>({
        key:s.dataset.key,opts:[...s.options].map(o=>o.textContent.trim()).join('/')})),
      scene:document.querySelector('#board [data-em97-scene]')?.getAttribute('data-em97-scene')||'',
      drag:!!document.querySelector('[data-em109-hit]'),
      tool:document.querySelector('#em109PlayBox')?.style.display,
      dashLines:lines.filter(l=>l.dash).length,solidLines:lines.filter(l=>!l.dash).length,
      cyanDash:lines.filter(l=>l.dash&&/#0e7490|#0891b2|#60a5fa|#75bdd1|#2dd4bf/.test(l.stroke)).length,
      cyanSolid:lines.filter(l=>!l.dash&&/#0e7490|#0891b2|#60a5fa|#75bdd1|#2dd4bf/.test(l.stroke)).length,
      labels:texts.filter(t=>/磁感线|磁场|磁场方向|磁极|N → S|N极|S极/.test(t)),
      allTexts:texts.length};});
  console.log('===',k,'===');
  console.log(' 控件',JSON.stringify(x.controls));
  console.log(' 画面',JSON.stringify({scene:x.scene,drag:x.drag,tool:x.tool,
    dash:x.dashLines,solid:x.solidLines,cyanDash:x.cyanDash,cyanSolid:x.cyanSolid,
    labels:x.labels,texts:x.allTexts}));
}
console.log('页面错误',errs.length,errs.slice(0,3));
await b.close();})();
