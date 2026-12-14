/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 常驻截图：改实验条件时木块从当前位置继续浮沉，不再瞬移回起点。 */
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
const settle=p=>p.waitForFunction(()=>buildFloat.done&&!buildFloat.running,{timeout:9000});
const rehome=async(p)=>{
  await p.click('#buildExamples [data-preset="buoyancy"]');
  await p.waitForTimeout(180);await settle(p).catch(()=>{});
};
// 画布在页面下方，1000px 视口里会被裁断：直接截整个 SVG 元素，Playwright
// 会自己滚进视口；整页图用 fullPage 才能连运动条一起拍全。
const boardShot=async(p,name)=>{
  const el=p.locator('#buildBoard');
  await el.scrollIntoViewIfNeeded();
  await el.screenshot({path:shots(name)});
};
const fullShot=(p,name)=>p.screenshot({path:shots(name),fullPage:true});

(async()=>{
  const b=await chromium.launch();
  {
    const p=await b.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:2});
    await p.goto(url('力学实验台.html'));
    await p.click('.tab[data-view="build"]');await p.waitForTimeout(160);
    await p.click('#buildExamples [data-preset="buoyancy"]');await p.waitForTimeout(200);
    await settle(p).catch(()=>{});
    await boardShot(p,'resume-01-floating.png');
    await fullShot(p,'resume-01-floating-full.png');
    // 改重：第一帧位置不动，但力箭头已经换成新的 G
    await pick(p,'block');await setProp(p,'mass',2);
    await boardShot(p,'resume-02-param-first-frame.png');
    await fullShot(p,'resume-02-param-first-frame-full.png');
    await p.waitForTimeout(260);
    await boardShot(p,'resume-03-sinking.png');
    await settle(p).catch(()=>{});
    await boardShot(p,'resume-04-sunk.png');
    // 沉底后「加盐变轻」：从杯底开始上浮，不回 330
    await pick(p,'block');await setProp(p,'mass',0.2);
    await boardShot(p,'resume-05-light-first-frame.png');
    await p.waitForTimeout(400);
    await boardShot(p,'resume-06-rising-from-bottom.png');
    await settle(p).catch(()=>{});
    await boardShot(p,'resume-07-floating-again.png');
    await fullShot(p,'resume-07-floating-again-full.png');
    await p.close();
  }
  {
    const p=await b.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:2});
    await p.goto(url('力学-浮力.html'));
    await p.click('.tab[data-view="lab"]');await p.waitForTimeout(200);
    await p.click('#motionBtn');await p.waitForTimeout(3000);
    await fullShot(p,'resume-lab-before.png');
    await p.evaluate(()=>{const i=document.querySelector('#controls input[data-key="mass"]');
      i.value='2';i.dispatchEvent(new Event('input',{bubbles:true}))});
    await p.waitForTimeout(120);
    await fullShot(p,'resume-lab-after.png');
    await p.close();
  }
  await b.close();
  console.log('已生成 shots/resume-*.png');
})();
