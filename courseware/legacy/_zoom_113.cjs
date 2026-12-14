/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十三节 2 倍局部放大复核：磁感线标注、皮带/电刷标签、摇柄与曲线文字有没有压到实物。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();
await p.goto(f('物理-电与磁.html')+'?exp=handGenerator');await p.waitForTimeout(600);
await p.click('#em113FreezeMax');await p.waitForTimeout(220);
await p.screenshot({path:path.join(dir,'e113-zoom-rig.png'),clip:{x:20,y:420,width:760,height:330}});
await p.screenshot({path:path.join(dir,'e113-zoom-bottom.png'),clip:{x:20,y:610,width:760,height:230}});
await p.screenshot({path:path.join(dir,'e113-zoom-curve.png'),clip:{x:510,y:540,width:480,height:330}});
console.log('zoom 113 ok');await b.close();})();
