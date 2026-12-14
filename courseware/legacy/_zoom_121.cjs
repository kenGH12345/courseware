/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十一节 2 倍按元素包围盒局部放大复核：纸白台装置／磁极板与场线／可拖导线与电流计／
 * 曲线与因果链／观察卡／左栏快捷对照，并与同章手摇发电机同取景框对照。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  const top=async()=>{await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(70)};
  const shot=async(name,box,pad)=>{await top();return p.screenshot({path:path.join(dir,name),
    clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
      width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}})};
  const box=async s=>{await top();return await p.locator(s).boundingBox()};
  const boardShot=async name=>{const bb=await box('#board');await shot(name+'.png',bb,[10,10,10,10])};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(680)};
  const act=async(a,v)=>{const sel='[data-em121-'+(a==='row'?'row="'+v+'"':'clear="1"')+']';
    await p.click(sel);await p.waitForTimeout(240)};
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(240)};
  await open(f('物理-电与磁.html')+'?exp=inductionCondition');
  await boardShot('e121-zoom-apparatus');
  await shot('e121-zoom-paper-and-magnets.png',await box('[data-em121-paper]'),[16,16,16,16]);
  await shot('e121-zoom-field-lines.png',await box('[data-em111-field]'),[24,24,24,24]);
  await shot('e121-zoom-ab-and-meter.png',await box('[data-em97-ab]'),[46,46,190,60]);
  await shot('e121-zoom-trace-and-chain.png',await box('[data-em121-trace]'),[16,16,16,160]);
  await shot('e121-zoom-observation-card.png',await box('[data-e85-card]'),[20,20,20,20]);
  await p.locator('#em121Box').screenshot({path:path.join(dir,'e121-zoom-shortcut-bar.png')});
  await slide('drag',0.7);await boardShot('e121-zoom-dragged-right');
  /* 拖过之后曲线才出现采样折线：与默认首屏的空曲线同取景框对照，说明不是假的静态线。 */
  await shot('e121-zoom-trace-after-drag.png',await box('[data-em121-trace]'),[16,16,16,160]);
  await slide('drag',-0.7);await boardShot('e121-zoom-dragged-left');
  await slide('drag',0);await act('row','r1');await boardShot('e121-zoom-row-r1-open');
  await act('row','r5');await boardShot('e121-zoom-row-r5-flipped');
  await p.selectOption('#controls select[data-key="scene"]','magnet');
  await boardShot('e121-zoom-scene-magnet');
  /* 同一取景框对照同章另一课，直接看「大体一样」的是表现层、不一样的是教材装置。 */
  await open(f('物理-电与磁.html')+'?exp=handGenerator');
  await boardShot('e121-zoom-sibling-handGenerator');
  console.log('zoom 121 ok');await b.close();})();
