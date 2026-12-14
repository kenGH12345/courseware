/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十二节 2 倍按元素包围盒局部放大复核：三画板立体装置、实验区域内的开关与完整回路、
 * 换向器半环与电刷、状态卡、观察卡、工具条，并与同章扭转课同取景框对照。 */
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
  const boardShot=async name=>{const bb=await box('#board');await shot(name+'.png',bb,[10,10,10,10])};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(680)};
  await open(f('物理-电与磁.html')+'?exp=motorContinuous');
  await boardShot('e122-zoom-apparatus');
  await shot('e122-zoom-stage.png',await box('[data-em122-stage]'),[16,16,16,16]);
  await shot('e122-zoom-switch.png',await box('[data-em97-switch-hit]'),[54,26,150,64]);
  await shot('e122-zoom-circuit.png',await box('[data-em122-circuit]'),[16,16,16,16]);
  await shot('e122-zoom-commutator.png',await box('[data-em122-comm-hit]'),[36,26,36,46]);
  await shot('e122-zoom-top.png',await box('[data-em122-top]'),[18,18,18,18]);
  await shot('e122-zoom-note.png',await box('[data-em122-note]'),[18,18,18,18]);
  await shot('e122-zoom-field-lines.png',await box('[data-em111-field]'),[24,24,24,24]);
  await shot('e122-zoom-coil-and-force.png',await box('[data-em122-coil]'),[56,26,56,60]);
  await shot('e122-zoom-observation-card.png',await box('[data-e85-card]'),[20,20,20,20]);
  await p.locator('#em122Box').screenshot({path:path.join(dir,'e122-zoom-toolbar.png')});
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(260);
  await boardShot('e122-zoom-switch-off');
  await p.click('[data-em97-switch-hit]');await p.click('[data-em122-comm-hit]');
  await p.waitForTimeout(260);await boardShot('e122-zoom-comm-slips');
  await p.click('[data-em122-comm-hit]');await p.waitForTimeout(200);
  const hb=await p.locator('[data-em122-hit]').boundingBox();
  await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();
  await p.mouse.move(hb.x+hb.width/2+90,hb.y+hb.height/2,{steps:10});await p.mouse.up();
  await p.waitForTimeout(240);await boardShot('e122-zoom-dragged');
  /* 追问补做：①② 两个场景的主画板、开关、小窗、状态卡都按元素包围盒 2 倍放大复核。 */
  await p.selectOption('#controls select[data-key="scene"]','wire');
  await p.waitForTimeout(220);await boardShot('e122-zoom-scene-wire');
  await shot('e122-zoom-scene-wire-stage.png',await box('[data-em122-stage]'),[16,16,16,16]);
  await shot('e122-zoom-scene-wire-switch.png',await box('[data-em97-switch-hit]'),[54,26,150,64]);
  await shot('e122-zoom-scene-wire-top.png',await box('[data-em122-top]'),[18,18,18,18]);
  await shot('e122-zoom-scene-wire-note.png',await box('[data-em122-note]'),[18,18,18,18]);
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);
  await boardShot('e122-zoom-scene-wire-off');
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(200);
  const wh=await p.locator('[data-em122-hit]').boundingBox();
  await p.mouse.move(wh.x+wh.width/2,wh.y+wh.height/2);await p.mouse.down();
  await p.mouse.move(wh.x+wh.width/2+70,wh.y+wh.height/2,{steps:8});await p.mouse.up();
  await p.waitForTimeout(240);await boardShot('e122-zoom-scene-wire-dragged');
  await p.selectOption('#controls select[data-key="scene"]','coil');
  await p.waitForTimeout(220);await boardShot('e122-zoom-scene-coil');
  await shot('e122-zoom-scene-coil-stage.png',await box('[data-em122-stage]'),[16,16,16,16]);
  await shot('e122-zoom-scene-coil-top.png',await box('[data-em122-top]'),[18,18,18,18]);
  await shot('e122-zoom-scene-coil-note.png',await box('[data-em122-note]'),[18,18,18,18]);
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);
  await boardShot('e122-zoom-scene-coil-off');
  await p.click('[data-em97-switch-hit]');await p.selectOption('#controls select[data-key="field"]','Sup');
  await p.waitForTimeout(240);await boardShot('e122-zoom-scene-coil-field-Sup');
  /* 同章同源表现对照：同一取景框看两课，装置按各自教材画。 */
  await open(f('物理-电与磁.html')+'?exp=coilTwist');
  await boardShot('e122-zoom-sibling-coilTwist');
  console.log('zoom 122 ok');await b.close()})();
