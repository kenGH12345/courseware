/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零九节 2 倍局部放大复核：磁体/磁感线区与电流计/开关区。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();
await p.goto(f('物理-电与磁.html')+'?exp=fieldDirection');await p.waitForTimeout(600);
await p.screenshot({path:path.join(dir,'e109-zoom-field.png'),clip:{x:20,y:330,width:750,height:400}});
await p.goto(f('物理-电与磁.html')+'?exp=inductionCondition');await p.waitForTimeout(600);
await p.screenshot({path:path.join(dir,'e109-zoom-induction.png'),clip:{x:20,y:330,width:750,height:400}});
console.log('zoom ok');await b.close();})();
