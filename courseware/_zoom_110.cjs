/* 第一百一十节 2 倍局部放大复核：切场景后探针标签有没有被磁感线、实物或右栏卡片压住。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const f=n=>pathToFileURL(path.join(__dirname,n)).href;
const dir=path.join(__dirname,'shots');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();
const open=async u=>{await p.goto(u);await p.waitForTimeout(600)};
await open(f('物理-电与磁.html')+'?exp=fieldDirection');
await p.selectOption('#controls select[data-key="scene"]','horseshoe');await p.waitForTimeout(260);
await p.screenshot({path:path.join(dir,'e110-zoom-horseshoe-label.png'),clip:{x:280,y:650,width:440,height:220}});
await p.selectOption('#controls select[data-key="scene"]','earth');await p.waitForTimeout(260);
await p.screenshot({path:path.join(dir,'e110-zoom-earth-label.png'),clip:{x:520,y:650,width:300,height:200}});
await open(f('物理-电与磁.html')+'?exp=oersted&device=wire');
await p.screenshot({path:path.join(dir,'e110-zoom-oersted-title.png'),clip:{x:160,y:650,width:460,height:220}});
console.log('zoom 110 ok');await b.close();})();
