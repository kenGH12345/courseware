/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十节 2 倍按元素包围盒局部放大复核：铁屑阵列／立体线圈与回路／探针读数与顺序卡／
 * A、B 两台电磁铁与回形针／相对强弱条与判定卡／记录表。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  /* boundingBox 是视口相对坐标；点按钮/下拉后左栏变高会把画板挤下去，
   * 每次取框前先滚到顶，否则 clip 会落到控件区（放大复核第一版踩过这个坑）。 */
  const top=async()=>{await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(70)};
  const shot=async(name,box,pad)=>{await top();return p.screenshot({path:path.join(dir,name),
    clip:{x:Math.max(0,box.x-pad[0]),y:Math.max(0,box.y-pad[1]),
      width:box.width+pad[0]+pad[2],height:box.height+pad[1]+pad[3]}})};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(680)};
  const box=async s=>{await top();return await p.locator(s).boundingBox()};
  const boardShot=async name=>{const bb=await box('#board');await shot(name+'.png',bb,[10,10,10,10])};
  const act=async(a,v)=>{
    const sel=('[data-em120-action="'+a+'"]'+(v?'[data-em120-value="'+v+'"]':''));
    await p.click(sel);await p.waitForTimeout(240)};
  /* ---- 实验一 ---- */
  await open(f('物理-电与磁.html')+'?exp=solenoidDistribution');
  await boardShot('e120-zoom-field-apparatus');
  await shot('e120-zoom-filings.png',await box('[data-em120-glass]'),[26,26,26,26]);
  await shot('e120-zoom-coil-circuit.png',await box('[data-em118-circuit]'),[36,24,36,24]);
  await shot('e120-zoom-needles-probe.png',await box('[data-em118-needles]'),[80,60,80,60]);
  await shot('e120-zoom-order-readout.png',await box('[data-em120-order]'),[20,20,20,66]);
  const card=await box('#board [data-e85-card]');
  const order=await box('[data-em120-order]');
  await shot('e120-zoom-observation-and-order.png',
    {x:card.x,y:card.y,width:card.width,height:order.y+order.height-card.y},[20,26,20,20]);
  await act('lines');await boardShot('e120-zoom-field-lines-on');
  await act('probe','above');await boardShot('e120-zoom-probe-above');
  await act('lines');await act('probe','right');
  await p.selectOption('#controls select[data-key="current"]','cw');
  await boardShot('e120-zoom-field-reversed');
  /* ---- 实验二 ---- */
  await open(f('物理-电与磁.html')+'?exp=electromagnet');
  await boardShot('e120-zoom-strength-apparatus');
  await shot('e120-zoom-unit-a.png',await box('[data-em120-unit="a"]'),[40,40,40,40]);
  await act('preset','current');
  await shot('e120-zoom-unit-b-strong.png',await box('[data-em120-unit="b"]'),[40,40,40,40]);
  await shot('e120-zoom-bars-and-compare.png',await box('[data-em120-bars="a"]'),[30,30,340,150]);
  await boardShot('e120-zoom-strength-preset-current');
  await p.selectOption('#controls select[data-key="turns"]','many');
  await shot('e120-zoom-compare-multi.png',await box('[data-em120-compare]'),[30,30,30,30]);
  await act('preset','same');await act('record');await act('preset','core');await act('record');
  /* 记录表在左栏下方，滚到顶时取景框已在视口外；用元素截图让它自己滚进来。 */
  await p.locator('#em120Deck').screenshot({path:path.join(dir,'e120-zoom-deck-records.png')});
  await act('power');await boardShot('e120-zoom-strength-power-off');
  console.log('zoom 120 ok');await b.close();})();
