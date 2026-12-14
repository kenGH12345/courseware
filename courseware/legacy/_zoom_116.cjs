/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十六节 2 倍按元素包围盒局部放大复核：3D 线圈／顶视小窗＋状态卡／拖动手柄。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  await p.goto(f('物理-电与磁.html')+'?exp=coilTwist&angle=45');await p.waitForTimeout(620);
  const shot=async(name,box,pad)=>p.screenshot({path:path.join(dir,name),
    clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
      width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}});
  const coil=await p.locator('[data-em116-stage]').boundingBox();
  const top=await p.locator('[data-em116-top]').boundingBox();
  const note=await p.locator('[data-em116-note]').boundingBox();
  console.log('stage',JSON.stringify(coil),'top',JSON.stringify(top),'note',JSON.stringify(note));
  await shot('e116-zoom-coil.png',coil,[24,60,24,40]);
  await shot('e116-zoom-top-note.png',{x:top.x,y:top.y,width:top.width,height:note.y+note.height-top.y},[20,50,20,20]);
  console.log('zoom 116 ok');await b.close();})();
