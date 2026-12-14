/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十二节改后逐格实证：表现层锚点、画面内开关可点、换向器换接、拖角度、
 * 三场景/四档标注零退化、深链、反例课、0 相压 0 页面错误。只看事实，不下结论。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async u=>{await p.goto(u);await p.waitForTimeout(620)};
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),B=q('#board'),
    ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key),
    parts:{scene:B.querySelector('[data-em97-scene]')?.getAttribute('data-em97-scene'),
      motorScene:B.querySelector('[data-em111-motor-scene]')?.getAttribute('data-em111-motor-scene'),
      rig:!!q('[data-em122-rig]'),closed:B.querySelector('[data-em122-rig]')?.getAttribute('data-em122-closed'),
      stage:!!q('[data-em122-stage]'),top:!!q('[data-em122-top]'),note:!!q('[data-em122-note]'),
      poleBoxes:B.querySelectorAll('[data-em122-pole-box]').length,
      coil:!!q('[data-em122-coil]'),current:B.querySelectorAll('[data-em122-current] [data-em116-arrow]').length,
      force:!!q('[data-em122-force]'),turn:!!q('[data-em122-turn]'),
      circuit:!!q('[data-em122-circuit]'),circuitClosed:B.querySelector('[data-em122-circuit]')?.getAttribute('data-em122-circuit-closed'),
      sw:!!q('[data-em109-switch]'),swOn:B.querySelector('[data-em109-switch]')?.getAttribute('data-em109-switch-on'),
      swHit:!!q('[data-em97-switch-hit]'),comm:!!q('[data-em97-commutator]'),
      commHit:!!q('[data-em122-comm-hit]'),dragHit:!!q('[data-em122-hit]'),
      fieldLines:B.querySelectorAll('[data-em111-field-line]').length,
      dashed:B.querySelectorAll('[stroke-dasharray="6 4"]').length,
      fieldShown:B.querySelector('[data-em111-field-shown]')?.getAttribute('data-em111-field-shown'),
      balance:!!q('[data-em111-balance-line]'),
      boardTexts:ts.length,hit:hit.length,hitList:hit.slice(0,8)},
    card:(q('[data-e85-card]')?.textContent||'').replace(/\s+/g,' ').slice(0,170),
    status:[...document.querySelectorAll('[data-e85-status]')].map(n=>n.textContent).join('').slice(0,150),
    noteState:q('[data-em122-note]')?.getAttribute('data-em122-state'),
    api:{em122:!!window.__EM122__,em116:!!window.__EM116__},
    side:(q('#inquirySide')?.textContent||'').replace(/\s+/g,' ').slice(0,100)};});
const out={};
await open(f('物理-电与磁.html')+'?exp=motorContinuous');out.default=await snap();
await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e122-after-default.png')});
/* 真人点画面里的开关 */
await p.click('[data-em97-switch-hit]');await p.waitForTimeout(260);out.switchOff=await snap();
await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e122-after-switch-off.png')});
await p.click('[data-em97-switch-hit]');await p.waitForTimeout(260);out.switchOn=await snap();
/* 真人点铜半环换接 */
await p.click('[data-em122-comm-hit]');await p.waitForTimeout(260);out.commSlips=await snap();
await p.click('[data-em122-comm-hit]');await p.waitForTimeout(260);out.commBack=await snap();
/* 真人拖手柄 */
const hb=await p.locator('[data-em122-hit]').boundingBox();
await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();
await p.mouse.move(hb.x+hb.width/2+60,hb.y+hb.height/2,{steps:8});await p.mouse.up();
await p.waitForTimeout(220);out.dragged=await snap();
/* 三场景与四档标注 */
const mark=[];
for(const m of ['all','field','force','none']){
  await p.selectOption('#controls select[data-key="marks"]',m);await p.waitForTimeout(180);
  const x=await snap();mark.push([m,x.parts.fieldLines,x.parts.fieldShown,x.parts.hit,x.parts.boardTexts]);}
out.marks=mark;
const scenes=[];
for(const s of ['wire','coil','motor']){
  await p.selectOption('#controls select[data-key="scene"]',s);await p.waitForTimeout(180);
  const x=await snap();scenes.push([s,x.parts.motorScene,x.parts.balance,x.parts.fieldLines,x.card.includes('场景：'),x.parts.hit]);}
out.scenes=scenes;
/* 深链：power / mode / angle / 旧 scene+marks */
await open(f('物理-电与磁.html')+'?exp=motorContinuous&power=off');out.deeplinkOff=await snap();
await open(f('物理-电与磁.html')+'?exp=motorContinuous&mode=slips');out.deeplinkSlips=await snap();
await open(f('物理-电与磁.html')+'?exp=motorContinuous&angle=60');out.deeplinkAngle=await snap();
await open(f('物理-电与磁.html')+'?exp=motorContinuous&scene=wire&marks=none');out.deeplinkOld=await snap();
/* 反例：参考课与 121 课不串本课装置 */
const counter={};
for(const e of ['coilTwist','inductionCondition']){
  await open(f('物理-电与磁.html')+'?exp='+e);
  counter[e]=await p.evaluate(()=>({rig:!!document.querySelector('[data-em122-rig]'),
    stage:!!document.querySelector('[data-em122-stage]'),
    box:document.querySelector('#em122Box')?.style.display,
    sw:!!document.querySelector('[data-em97-switch-hit]')}));}
out.counter=counter;
console.log(JSON.stringify({out,errs},null,1));
await b.close()})();
