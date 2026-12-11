/* 第一百零九节 2 倍局部放大复核：磁体/磁感线区与电流计/开关区。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const f=n=>pathToFileURL(path.join(__dirname,n)).href;
const dir=path.join(__dirname,'shots');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();
await p.goto(f('物理-电与磁.html')+'?exp=fieldDirection');await p.waitForTimeout(600);
await p.screenshot({path:path.join(dir,'e109-zoom-field.png'),clip:{x:20,y:330,width:750,height:400}});
await p.goto(f('物理-电与磁.html')+'?exp=inductionCondition');await p.waitForTimeout(600);
await p.screenshot({path:path.join(dir,'e109-zoom-induction.png'),clip:{x:20,y:330,width:750,height:400}});
console.log('zoom ok');await b.close();})();
