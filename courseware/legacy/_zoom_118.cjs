/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十八节 2 倍按元素包围盒局部放大复核：装置全景／四处小磁针标签／回路／端面／安培定则卡。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  const shot=async(name,box,pad)=>p.screenshot({path:path.join(dir,name),
    clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
      width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(650)};
  await open(f('物理-电与磁.html')+'?exp=solenoidField');
  const board=await p.locator('#board').boundingBox();
  console.log('board',JSON.stringify(board));
  await shot('e118-zoom-apparatus.png',board,[10,10,10,10]);
  const coil=await p.locator('[data-em118-coil]').boundingBox();
  const circuit=await p.locator('[data-em118-circuit]').boundingBox();
  const end=await p.locator('[data-em118-end]').boundingBox();
  const rule=await p.locator('[data-em118-rule]').boundingBox();
  const card=await p.locator('#board [data-e85-card]').boundingBox();
  const needles=await p.locator('[data-em118-needles]').boundingBox();
  console.log('coil',JSON.stringify(coil),'circuit',JSON.stringify(circuit),
    'end',JSON.stringify(end),'rule',JSON.stringify(rule),'card',JSON.stringify(card),
    'needles',JSON.stringify(needles));
  await shot('e118-zoom-coil-and-needles.png',coil,[120,90,120,90]);
  await shot('e118-zoom-circuit.png',circuit,[30,20,90,20]);
  await shot('e118-zoom-end-view.png',end,[24,24,24,24]);
  await shot('e118-zoom-rule-card.png',rule,[24,24,24,24]);
  await shot('e118-zoom-observation-and-rule.png',
    {x:card.x,y:card.y,width:card.width,height:rule.y+rule.height-card.y},[20,26,20,20]);
  /* 换向 + 铁棒 + 18 匝：再放大一次，确认文字/标签不压、颜色确实变 */
  await p.selectOption('#controls select[data-key="current"]','cw');
  await p.selectOption('#controls select[data-key="core"]','iron');
  await p.$eval('#controls input[type=range][data-key="turns"]',
    n=>{n.value='18';n.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.waitForTimeout(300);
  const coil2=await p.locator('[data-em118-coil]').boundingBox();
  await shot('e118-zoom-reversed-iron-18turns.png',coil2,[120,90,120,90]);
  await shot('e118-zoom-overview-reversed.png',board,[10,10,10,10]);
  /* 强弱档放大：较强时虚线变粗变深，逐处确认不压 N/S 极字与右下等级条 */
  await open(f('物理-电与磁.html')+'?exp=solenoidField&currentLevel=1.5&turns=18&core=iron');
  const board2=await p.locator('#board').boundingBox();
  await shot('e118-zoom-strength-strong.png',board2,[10,10,10,10]);
  /* 第一百一十九节：三档用同一个取景框放大，直接看「疏 → 密」是不是真看得出来。 */
  const clip=[10,10,10,10];
  for(const [name,u] of [['weak','?exp=solenoidField&currentLevel=0.5'],
    ['mid','?exp=solenoidField'],['strong','?exp=solenoidField&currentLevel=1.5']]){
    await open(f('物理-电与磁.html')+u);
    await shot('e119-zoom-lines-'+name+'.png',board,clip);
  }
  console.log('zoom 118 ok');await b.close();})();
