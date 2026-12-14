/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十七节 2 倍按元素包围盒局部放大复核：右手定则白卡／观察卡＋下方空白整体／右栏。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  await p.goto(f('物理-电与磁.html')+'?exp=oersted');await p.waitForTimeout(620);
  const shot=async(name,box,pad)=>p.screenshot({path:path.join(dir,name),
    clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
      width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}});
  const card=await p.locator('#board [data-e85-card]').boundingBox();
  const rule=await p.locator('#board [data-em117-rule]').boundingBox();
  const side=await p.locator('#inquirySide').boundingBox();
  console.log('card',JSON.stringify(card),'rule',JSON.stringify(rule),'side',JSON.stringify(side));
  await shot('e117-zoom-rule-card.png',rule,[24,30,24,24]);
  await shot('e117-zoom-observation-and-rule.png',
    {x:card.x,y:card.y,width:card.width,height:rule.y+rule.height-card.y},[20,26,20,20]);
  await shot('e117-zoom-right-side.png',side,[16,20,16,20]);
  /* 换向与滑杆极大值下再放大一次，确认卡片文字没有互相压 */
  await p.$eval('#controls input[type=range][data-key="current"]',
    n=>{n.value='1.5';n.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.selectOption('#controls select[data-key="direction"]','south');await p.waitForTimeout(280);
  const rule2=await p.locator('#board [data-em117-rule]').boundingBox();
  await shot('e117-zoom-rule-card-reversed.png',rule2,[24,30,24,24]);
  console.log('zoom 117 ok');await b.close();})();
