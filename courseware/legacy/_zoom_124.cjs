/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十四节 2 倍放大复核：顶部那排页签确实没了、品牌与「回课本目录」不挤、
 * 面板头重置与做中学 ②③ 步卡没被牵连、手机端顶部无溢出、程序化换页后页面仍在。 */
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
  const el=async(name,s,pad)=>shot('e124-zoom-'+name+'.png',await box(s),pad||[12,12,12,12]);
  const open=async u=>{await p.goto(u);await p.waitForTimeout(680)};
  await open(f('物理-电与磁.html')+'?exp=solenoidField');
  await el('top-bar','.top',[16,10,16,26]);
  await el('panel-head','.panel-head',[20,14,20,26]);
  await el('board','#board',[10,10,10,10]);
  await p.click('#stepTab2');await p.waitForTimeout(220);
  await el('step2-card','[data-step-action="2"]',[26,20,26,26]);
  await p.evaluate(()=>switchView('build'));await p.waitForTimeout(280);
  await el('build-top','.top',[16,10,16,26]);
  await el('build-palette','#buildPalette',[16,16,16,16]);
  await p.evaluate(()=>switchView('lab'));await p.waitForTimeout(240);
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);
  await el('back-lab-switch-off','#board',[10,10,10,10]);
  await open(f('声学实验台.html'));await el('acoustics-top','.top',[16,10,16,26]);
  await open(f('光学实验台.html'));await el('optics-top','header',[16,10,16,26]);
  await open(f('串并联电路-实验台.html'));await el('circuit-top','header',[16,10,16,26]);
  await open(f('力学实验台.html'));await el('home-top','.top',[16,10,16,26]);
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(f('物理-电与磁.html')+'?exp=solenoidField');await m.waitForTimeout(620);
  const mb=await m.locator('.top').boundingBox();
  await m.screenshot({path:path.join(dir,'e124-zoom-mobile-top.png'),
    clip:{x:0,y:0,width:Math.min(390,mb.x+mb.width+12),height:mb.y+mb.height+30}});
  await b.close();console.log('e124-zoom 12 张 2 倍放大完成');
})();
