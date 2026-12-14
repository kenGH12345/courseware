/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 常驻截图：元件物理特性补完后的「改参数前后」对照，2 倍清晰度便于核字。 */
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
const dragIn=async(p,t)=>{
  await p.evaluate(()=>document.querySelector('#buildClear').click());
  const cell=p.locator('#buildPalette .pcell[data-type="'+t+'"]');
  await cell.scrollIntoViewIfNeeded();
  const box=await cell.boundingBox(),board=await p.locator('#buildBoard').boundingBox();
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await p.mouse.down();
  await p.mouse.move(board.x+board.width/2,board.y+board.height/2,{steps:4});
  await p.mouse.up();await p.waitForTimeout(80);
};
/* 只拍器材本身那一小块，刻度线密度才看得清；同时拍一张带读数区的整页。 */
const closeup=async(p,t,name,pad=70)=>{
  const box=await p.locator('#buildBoard .comp[data-type="'+t+'"]').boundingBox();
  await p.screenshot({path:shots(name),clip:{x:Math.max(0,box.x-pad),y:Math.max(0,box.y-pad),
    width:box.width+pad*2,height:box.height+pad*2}});
};
const full=async(p,name)=>p.screenshot({path:shots(name)});
const newPage=async(b,file,preset)=>{
  const p=await b.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:2});
  await p.goto(url(file));
  await p.click('.tab[data-view="build"]');await p.waitForTimeout(180);
  if(preset){await p.click('#buildExamples [data-preset="'+preset+'"]');await p.waitForTimeout(220)}
  return p;
};

(async()=>{
  const b=await chromium.launch();

  /* 元件库限高滚动：最后两件（刻度尺/停表）滚一下就够得着 */
  {
    const p=await newPage(b,'力学实验台.html');
    const cell=p.locator('#buildPalette .pcell[data-type="stopwatch"]');
    await cell.scrollIntoViewIfNeeded();await p.waitForTimeout(120);
    await full(p,'props-palette-scrolled.png');
    await p.close();
  }
  /* 弹簧测力计：0.2 N → 0.5 N，表盘 25 格 → 10 格 */
  {
    const p=await newPage(b,'力学-力与测量.html','gravity');
    await pick(p,'springScale');
    await closeup(p,'springScale','props-scale-div020.png',80);
    await full(p,'props-scale-div020-full.png');
    await setProp(p,'division',0.5);await p.waitForTimeout(160);
    await closeup(p,'springScale','props-scale-div050.png',80);
    await full(p,'props-scale-div050-full.png');
    await p.close();
  }
  /* 刻度尺：0.01 m → 0.005 m，小格变密、估读多一位 */
  {
    const p=await newPage(b,'力学-运动与力.html');
    await dragIn(p,'ruler');
    await closeup(p,'ruler','props-ruler-div0010.png',55);
    await setProp(p,'division',0.005);await p.waitForTimeout(160);
    await closeup(p,'ruler','props-ruler-div0005.png',55);
    await full(p,'props-ruler-div0005-full.png');
    await p.close();
  }
  /* 小车：0.5 kg → 2 kg，车身 m 与读数区 a=f/m 一起变 */
  {
    const p=await newPage(b,'力学-运动与力.html','incline');
    await pick(p,'cart');
    await full(p,'props-cart-m05.png');
    await setProp(p,'mass',2);await p.waitForTimeout(160);
    await full(p,'props-cart-m2.png');
    await p.close();
  }
  /* 停表：小分针盘 + 0.1 s 分度值 */
  {
    const p=await newPage(b,'力学-运动与力.html');
    await dragIn(p,'stopwatch');
    await closeup(p,'stopwatch','props-stopwatch.png',55);
    await p.close();
  }
  /* 反例：烧杯总深度改了 Δh 不变，读数区把原因写出来 */
  {
    const p=await newPage(b,'力学-压强.html','liquidPressure');
    await full(p,'props-beaker-depth-before.png');
    await pick(p,'beaker');await setProp(p,'depth',0.45);await p.waitForTimeout(160);
    await full(p,'props-beaker-depth-after.png');
    await p.close();
  }
  await b.close();
  console.log('已生成 shots/props-*.png');
})();
