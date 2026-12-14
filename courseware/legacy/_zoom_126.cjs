/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十六节 2 倍放大复核：面板头右上重置、面板左上角步骤条、
 * 做中学 ②③ 步卡里的真按钮、右栏话术、力学系不退化、手机端无溢出。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let n=0;
  const shot=async(name,box,pad)=>{
    await p.screenshot({path:path.join(dir,'e126-zoom-'+name+'.png'),
      clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
        width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}});n++};
  const el=async(name,s,pad,scroll)=>{
    const L=p.locator(s).first();
    if(scroll){await L.scrollIntoViewIfNeeded();await p.waitForTimeout(90)}
    const box=await L.boundingBox();if(!box)throw new Error('找不到 '+s);
    await shot(name,box,pad||[12,12,12,12])};
  const open=async(file,q)=>{await p.goto(f(file)+q);await p.waitForTimeout(520)};

  /* 声学：ken哥 两张截图对应的两处 + 步卡里的真按钮 */
  await open('声学实验台.html','?exp=medium');
  await el('acoustics-head','.panel-head',[16,12,16,12]);
  await el('acoustics-chain','#lessonChain',[16,12,16,16]);
  await p.click('#stepTab2');await p.waitForTimeout(160);
  await el('acoustics-step2','#inquirySteps',[22,18,22,22]);
  await el('acoustics-data','#dataPanel',[22,18,22,22]);
  await p.click('#stepTab3');await p.waitForTimeout(160);
  await el('acoustics-step3','#inquirySteps',[22,18,22,22]);

  /* 光学：改前右栏整块没有三步栏 */
  await open('光学实验台.html','?exp=reflect');
  await el('optics-head','.panel-head',[16,12,16,12]);
  await p.click('#stepTab2');await p.waitForTimeout(160);
  await el('optics-step2','#inquirySteps',[22,18,22,22]);
  await p.click('#stepTab3');await p.waitForTimeout(160);
  await el('optics-step3','#inquirySteps',[22,18,22,22]);

  /* 电路课本实验页：步骤条从画面下方移到左上角 */
  await open('串并联电路-实验台.html','?exp=meterDiscCompare');
  await el('circuit-head','.panel-head',[16,12,16,12]);
  await el('circuit-steps','#tbSteps',[16,12,16,16]);
  await p.click('#stepTab2');await p.waitForTimeout(160);
  await el('circuit-step2','#inquirySteps',[22,18,22,22]);
  await p.click('#stepTab3');await p.waitForTimeout(160);
  await el('circuit-step3','#inquirySteps',[22,18,22,22]);

  /* 力学系不退化 */
  await open('力学实验台.html','?exp=gravity');
  await p.click('#stepTab2');await p.waitForTimeout(160);
  await el('mechanics-step2','#inquirySteps',[22,18,22,22]);

  /* 手机端：面板头 + 步骤条 + 三步栏 */
  const m=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
  const q=await m.newPage();
  await q.goto(f('声学实验台.html')+'?exp=medium');await q.waitForTimeout(480);
  await q.screenshot({path:path.join(dir,'e126-zoom-narrow.png'),fullPage:false});n++;
  await b.close();
  console.log('e126-zoom '+n+' 张 2 倍放大完成');
})().catch(e=>{console.error(e);process.exit(1)});
