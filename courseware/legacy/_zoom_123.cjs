/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十三节 2 倍放大复核：面板头重置按钮、做中学 ②③ 步卡里的真按钮、
 * 控件区（已无 step 下拉）、画面内教材步骤条与三类画面开关（drawn／slot／公共元件）。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  const top=async()=>{await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(70)};
  /* 控件区在首屏下方（y≈1170），裁框超出视口会报 Clipped area is empty：
   * 这一格先滚到元素再按当前视口坐标取框，其余格仍回到页顶取框。 */
  const shot=async(name,box,pad,keep)=>{if(!keep)await top();return p.screenshot({path:path.join(dir,name),
    clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
      width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}})};
  const box=async(s,keep)=>{if(!keep)await top();return await p.locator(s).boundingBox()};
  const el=async(name,s,pad,scroll)=>{
    if(scroll){await p.locator(s).first().scrollIntoViewIfNeeded();await p.waitForTimeout(90)}
    return shot('e123-zoom-'+name+'.png',await box(s,!!scroll),pad||[12,12,12,12],!!scroll)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(680)};
  const E=f('物理-电与磁.html'),W=f('物理-电磁波与通信.html');

  await open(E+'?exp=solenoidField');
  await el('panel-head','.panel-head',[20,14,20,26]);
  await el('controls','#controls',[20,14,20,26],true);
  await el('board-switch','[data-em97-switch-hit]',[70,26,150,64]);
  await el('board','#board',[10,10,10,10]);
  await el('step-strip','[data-e85-step][data-e85-step-on="1"]',[90,26,90,60]);
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(260);
  await el('switch-off','[data-em97-switch-hit]',[70,26,150,64]);
  await p.click('#stepTab2');await p.waitForTimeout(220);
  await el('step2-card','[data-step-action="2"]',[26,20,26,26]);
  await el('step2-button','#labRec',[16,12,16,12]);
  await p.click('#stepTab3');await p.waitForTimeout(220);
  await el('step3-card','[data-step-action="3"]',[26,20,26,26]);
  await el('step3-button','#labReport',[16,12,16,12]);
  await open(E+'?exp=coilTwist');await el('slot-switch','[data-em97-switch-hit]',[70,26,150,64]);
  await open(E+'?exp=motorContinuous');await el('common-switch','[data-em97-switch-hit]',[70,26,150,64]);
  await open(W+'?exp=emWaveGeneration');
  await el('wave-controls','#controls',[20,14,20,26],true);
  await el('wave-five-steps','[data-e85-step][data-e85-step-on="1"]',[160,26,160,70]);
  await b.close();console.log('e123-zoom 14 张 2 倍放大完成');
})();
