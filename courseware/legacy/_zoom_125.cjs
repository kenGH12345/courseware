/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十五节 2 倍放大复核：四课教材装置、状态徽标／实时读数／对照柱／式子、
 * 画面内可点实物、工具条、做中学 ②③ 步卡、目录第十八章四张卡、手机端无溢出。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
const CIR=f('串并联电路-实验台.html');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let n=0;
  const shot=async(name,box,pad)=>{
    await p.screenshot({path:path.join(dir,'e125-zoom-'+name+'.png'),
      clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
        width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}});n++};
  const el=async(name,s,pad,scroll)=>{
    const L=p.locator(s).first();
    if(scroll){await L.scrollIntoViewIfNeeded();await p.waitForTimeout(90)}
    const box=await L.boundingBox();if(!box)throw new Error('找不到 '+s);
    await shot(name,box,pad||[12,12,12,12])};
  const open=async k=>{await p.goto(CIR+'?exp='+k);await p.waitForTimeout(560)};

  await open('meterDiscCompare');
  await el('meter-board','#tbBoard',[10,10,10,10]);
  await el('meter-live','[data-e94-card="e125-live"]',[16,16,16,16],true);
  await el('meter-compare','[data-e94-card="e125-compare"]',[16,16,16,16],true);
  await el('meter-motion','#tbMotion',[18,14,18,22],true);
  await el('meter-equation','[data-e125-equation]',[24,18,24,18],true);
  await p.click('#i125Auto');await p.waitForTimeout(7400);
  await p.evaluate(()=>window.scrollTo(0,0));
  await el('meter-two-bars','[data-e94-card="e125-compare"]',[16,16,16,16],true);
  await p.click('#stepTab2');await p.waitForTimeout(200);
  await el('meter-step2','#inquirySteps',[26,20,26,26],true);

  await open('bulbVoltageBrightness');
  await el('bulb-board','#tbBoard',[10,10,10,10]);
  await el('bulb-equation','[data-e125-equation]',[24,18,24,18],true);
  for(const U of [24,36,40]){await p.click('#tbBoard [data-e125-hit="volt:'+U+'"]');
    await p.click('#tbRecBtnTextbook');await p.waitForTimeout(90)}
  await p.evaluate(()=>window.scrollTo(0,0));
  await el('bulb-three-bars','[data-e94-card="e125-compare"]',[16,16,16,16],true);

  await open('jouleHeatR');
  await el('heatR-board','#tbBoard',[10,10,10,10]);
  await el('heatR-utubes','[data-e125-utube]',[16,16,16,16],true);
  await el('heatR-chambers','[data-e125-chamber]',[16,16,16,16],true);
  await open('jouleHeatI');
  await el('heatI-board','#tbBoard',[10,10,10,10]);
  await el('heatI-shunt','[data-e125-shunt]',[22,18,22,18],true);
  await p.click('#stepTab3');await p.waitForTimeout(200);
  await el('heatI-step3','#inquirySteps',[26,20,26,26],true);

  await p.goto(f('初中物理实验室.html'));await p.waitForTimeout(420);
  await p.evaluate(()=>{book='9';expandBook(book);renderStats();renderToc();
    syncToggle();selectChapter('第十八章')});await p.waitForTimeout(240);
  await el('toc-ch18','#sections',[16,16,16,16],true);

  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(CIR+'?exp=jouleHeatI');await m.waitForTimeout(620);
  await m.screenshot({path:path.join(dir,'e125-zoom-mobile-board.png'),
    clip:{x:0,y:0,width:390,height:760}});n++;
  await b.close();console.log('e125-zoom',n,'张 2 倍放大完成');
})();
