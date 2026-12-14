/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 常驻截图：面积可见、砝码真接触、物块压不穿海绵的「改前/改后」对照。 */
const {chromium}=require('playwright');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
const shots=f=>path.join(__PROJECT_DIR__,'shots',f);
const pick=(p,t)=>p.evaluate(t=>{
  const g=document.querySelector('#buildBoard .comp[data-type="'+t+'"]');
  g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:500,clientY:400}));
  window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:500,clientY:400}));
},t);
const setProp=(p,k,v)=>p.evaluate(([k,v])=>{
  const el=document.querySelector('#buildInspector [data-pk="'+k+'"]');
  el.value=String(v);
  el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
},[k,v]);
const setRange=(p,k,v)=>p.evaluate(([k,v])=>{
  const i=document.querySelector('#controls input[data-key="'+k+'"]');
  i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
},[k,v]);
const setComp=(p,t,patch)=>p.evaluate(([t,patch])=>{
  const c=build.comps.find(x=>x.type===t);Object.assign(c,patch);recalcBuild();
},[t,patch]);

(async()=>{
  const b=await chromium.launch();
  {
    const p=await b.newPage({viewport:{width:1280,height:1000}});
    await p.goto(url('力学-压强.html'));
    await p.click('.tab[data-view="build"]');await p.waitForTimeout(160);
    await p.click('#buildExamples [data-preset="pressure"]');await p.waitForTimeout(200);
    await p.screenshot({path:shots('contact-area-small.png')});
    await pick(p,'pressureTable');await setProp(p,'area',0.08);await p.waitForTimeout(200);
    await p.screenshot({path:shots('contact-area-large.png')});
    await pick(p,'pressureTable');await setProp(p,'area',0.02);await p.waitForTimeout(180);
    await setComp(p,'weightBlock',{y:240});await p.waitForTimeout(200);
    await p.screenshot({path:shots('contact-weight-loose.png')});
    await setComp(p,'weightBlock',{y:274,newton:20});await p.waitForTimeout(200);
    await p.screenshot({path:shots('contact-heavy-20n.png')});
    await pick(p,'pressureTable');await setProp(p,'placement','flat');await p.waitForTimeout(200);
    await p.screenshot({path:shots('contact-flat-reseated.png')});
    await p.close();
  }
  {
    const p=await b.newPage({viewport:{width:1280,height:1000}});
    await p.goto(url('力学-压强.html'));
    await p.click('.tab[data-view="lab"]');await p.waitForTimeout(160);
    await p.click('#expTabs [data-exp="pressure"]');await p.waitForTimeout(180);
    await p.screenshot({path:shots('contact-lab-area-small.png')});
    await setRange(p,'area',0.08);await p.waitForTimeout(200);
    await p.screenshot({path:shots('contact-lab-area-large.png')});
    await setRange(p,'area',0.02);await setRange(p,'weight',8);await p.waitForTimeout(200);
    await p.screenshot({path:shots('contact-lab-heavy.png')});
    await p.close();
  }
  console.log('接触与面积截图完成');
  await b.close();
})();
