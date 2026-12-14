/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 浮沉动画截图：改前静止 → 改参数后真的动 → 漂浮/沉底/悬浮三态 */
const {chromium}=require('playwright');
const path=require('path');
const fs=require('fs');
const dir=path.join(__PROJECT_DIR__,'shots');
if(!fs.existsSync(dir))fs.mkdirSync(dir);
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
const shot=async(p,name,sel)=>{
  const el=await p.$(sel);
  await (el||p).screenshot({path:path.join(dir,name)});
  console.log('已生成 shots/'+name);
};
const pick=(p,t)=>p.evaluate(t=>{
  const g=document.querySelector('#buildBoard .comp[data-type="'+t+'"]');if(!g)return;
  g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:500,clientY:400}));
  window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:500,clientY:400}));
},t);
const setProp=(p,k,v)=>p.evaluate(([k,v])=>{
  const el=document.querySelector('#buildInspector [data-pk="'+k+'"]');if(!el)return;
  el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));
},[k,v]);
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1050},deviceScaleFactor:1});
  await p.goto(url('力学-浮力.html'));
  await p.click('.tab[data-view="build"]');await p.waitForTimeout(160);
  await p.click('#buildExamples [data-preset="buoyancy"]');await p.waitForTimeout(120);
  await shot(p,'float-build-start.png','#view-build .panel:nth-child(2)');
  await p.waitForTimeout(2400);
  await shot(p,'float-build-floating.png','#view-build .panel:nth-child(2)');
  await pick(p,'block');await setProp(p,'mass',1.95);await p.waitForTimeout(450);
  await shot(p,'float-build-sinking.png','#view-build .panel:nth-child(2)');
  await p.waitForTimeout(900);
  await shot(p,'float-build-bottom.png','#view-build .panel:nth-child(2)');
  await setProp(p,'mass',0.5);await p.waitForTimeout(1400);
  await shot(p,'float-build-rising.png','#view-build .panel:nth-child(2)');
  await setProp(p,'mass',1.0);await p.waitForTimeout(1000);
  await shot(p,'float-build-suspended.png','#view-build .panel:nth-child(2)');
  await p.click('.tab[data-view="lab"]');await p.waitForTimeout(200);
  await shot(p,'float-lab-rule.png','#view-lab .panel:first-child');
  await p.click('#motionBtn');await p.waitForTimeout(1200);
  await shot(p,'float-lab-motion.png','#view-lab .panel:first-child');
  await b.close();
})();
