/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「轻木块不该整个飞出水面」证据截图
 * 用户截图那一屏：0.05kg / ρ液=1100，木块底边跑到液面上方、F浮=0N 却写「下沉」。
 * 这里拍改后：起步 / 途中 / 停下漂浮 / 重木块沉底 / 实验台页同样参数。
 */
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
const panel='#view-build .panel:nth-child(2)';
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1050},deviceScaleFactor:1});
  await p.goto(url('力学-浮力.html'));
  await p.click('.tab[data-view="build"]');await p.waitForTimeout(160);
  await p.click('#buildExamples [data-preset="buoyancy"]');await p.waitForTimeout(160);

  // 用户截图那一屏的参数
  await pick(p,'block');await setProp(p,'mass',0.05);
  await pick(p,'beaker');await setProp(p,'rho',1100);
  await p.waitForTimeout(120);
  await shot(p,'flyout-fixed-start.png',panel);
  await p.waitForTimeout(350);
  await shot(p,'flyout-fixed-rising.png',panel);
  await p.waitForFunction(()=>buildFloat.done&&!buildFloat.running,{timeout:9000}).catch(()=>{});
  await shot(p,'flyout-fixed-floating.png',panel);
  const end=await p.evaluate(()=>{
    const r=document.querySelector('#buildBoard .comp[data-type="block"] rect');
    return {bottom:r?Number(r.getAttribute('y'))+48:null,
      phase:r?r.getAttribute('data-float'):null,
      imm:r?r.getAttribute('data-immersion'):null,
      hint:document.querySelector('#floatHint').textContent,
      why:(document.querySelector('#buildReadout [data-link-note="floatWhy"]')||{}).textContent||''};
  });
  console.log('终态：',JSON.stringify(end));

  // 对照：重木块沉底，说明同一份内核没被「一律浮在水面」写死
  await pick(p,'block');await setProp(p,'mass',1.95);
  await p.waitForTimeout(1400);
  await shot(p,'flyout-fixed-sunk.png',panel);

  // 实验台页：同样参数也不飞出液面，状态栏写密度比与易错提醒
  await p.click('.tab[data-view="lab"]');await p.waitForTimeout(200);
  const setRange=(k,v)=>p.evaluate(([k,v])=>{
    const i=document.querySelector('#controls input[data-key="'+k+'"]');
    i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
  },[k,v]);
  await setRange('rho',1100);await setRange('V',0.001);await setRange('mass',0.05);
  await shot(p,'flyout-fixed-lab-status.png','#view-lab .panel:first-child');
  await p.click('#motionBtn');await p.waitForTimeout(1300);
  await shot(p,'flyout-fixed-lab-motion.png','#view-lab .panel:first-child');
  await b.close();
})();
