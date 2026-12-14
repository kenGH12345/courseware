/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 常驻截图：关联链修复后的「改参数前后」画面对比
 * 用户四条反馈：密度/深度不影响U形管、砝码不影响压强、木块放水里没反应、
 * 小桌画成凳子。这些图必须能一眼看出「改了参数，画面跟着变」。
 */
const {chromium}=require('playwright');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
const shots=f=>path.join(__PROJECT_DIR__,'shots',f);
const setRange=(p,k,v)=>p.evaluate(([k,v])=>{
  const i=document.querySelector('#controls input[data-key="'+k+'"]');
  i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
},[k,v]);
const pick=(p,t)=>p.evaluate(t=>{
  const g=document.querySelector('#buildBoard .comp[data-type="'+t+'"]');
  if(!g)return 'NO_COMP';
  g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:500,clientY:400}));
  window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:500,clientY:400}));
  return 'OK';
},t);
const setProp=(p,k,v)=>p.evaluate(([k,v])=>{
  const el=document.querySelector('#buildInspector [data-pk="'+k+'"]');
  if(!el)return 'NO_INPUT';
  el.value=String(v);
  el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
  return 'OK';
},[k,v]);
const open=async(b,file,view,exp,preset)=>{
  const p=await b.newPage({viewport:{width:1280,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file));
  await p.click('.tab[data-view="'+view+'"]');await p.waitForTimeout(160);
  if(exp){await p.click('#expTabs [data-exp="'+exp+'"]');await p.waitForTimeout(180)}
  if(preset){await p.click('#buildExamples [data-preset="'+preset+'"]');await p.waitForTimeout(200)}
  return {p,errs};
};

(async()=>{
  const b=await chromium.launch();const errs=[];

  /* 9.1 三幅对比 + 改砝码前后 */
  {
    const {p}=await open(b,'力学-压强.html','lab','pressure');
    await p.screenshot({path:shots('links-pressure-block.png')});
    await setRange(p,'weight',8);await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-pressure-heavy.png')});
    await p.close();
  }

  /* 9.2 两种密度方向相反 */
  {
    const {p}=await open(b,'力学-压强.html','lab','liquidPressure');
    await p.screenshot({path:shots('links-liquid-default.png')});
    await setRange(p,'rho',1600);await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-liquid-denser.png')});
    await setRange(p,'rho',1000);await setRange(p,'tubeRho',1600);await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-liquid-heavy-tube.png')});
    await p.close();
  }

  /* 自由搭建：改烧杯密度，U形管跟着变 */
  {
    const {p}=await open(b,'力学-压强.html','build',null,'liquidPressure');
    await pick(p,'beaker');await setProp(p,'rho',1600);await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-build-liquid.png')});
    await p.close();
  }

  /* 自由搭建：砝码加重、物块改平放 */
  {
    const {p}=await open(b,'力学-压强.html','build',null,'pressure');
    await p.screenshot({path:shots('links-build-pressure.png')});
    await pick(p,'weightBlock');await setProp(p,'newton',8);await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-build-pressure-heavy.png')});
    await pick(p,'pressureTable');await setProp(p,'placement','flat');await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-build-pressure-flat.png')});
    await p.close();
  }

  /* 自由搭建：浮沉三态力箭头 + 量筒也是容器 */
  {
    const {p}=await open(b,'力学-浮力.html','build',null,'buoyancy');
    await p.screenshot({path:shots('links-build-buoyancy.png')});
    await pick(p,'block');await setProp(p,'mass',1.6);await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-build-buoyancy-sink.png')});
    await p.evaluate(()=>{
      window.__buildPresets.__cyl=[
        {type:'cylinder',x:430,y:320,volume:0.003,rho:1000},
        {type:'block',x:430,y:340,mass:0.8,volume:0.001}];
      loadBuildSample('__cyl');
    });
    await p.waitForTimeout(220);
    await p.screenshot({path:shots('links-build-cylinder.png')});
    await p.close();
  }

  console.log('关联链截图完成，脚本错误：'+(errs.length?errs.join(';'):'无'));
  await b.close();
})();
