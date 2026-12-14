/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十四节 2 倍局部放大复核：线圈/电流箭头/磁感线/集流环/摇柄/负载有没有压字或盖图。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();
await p.goto(f('物理-电与磁.html')+'?exp=handGenerator');await p.waitForTimeout(620);
await p.click('#em113FreezeMax');await p.waitForTimeout(220);
const c=await p.locator('[data-em114-coil]').boundingBox();
const k=await p.locator('[data-em113-crank-group]').boundingBox();
const shot=async(name,b,pad)=>p.screenshot({path:path.join(dir,name),
  clip:{x:Math.max(0,b.x-pad[0]),y:Math.max(0,b.y-pad[1]),width:b.width+pad[0]+pad[2],height:b.height+pad[1]+pad[3]}});
console.log('coil box',JSON.stringify(c),'crank box',JSON.stringify(k));
await shot('e114-zoom-coil.png',c,[130,70,130,60]);
await shot('e114-zoom-crank.png',k,[180,90,340,80]);
console.log('zoom 114 ok');await b.close();})();
