/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十一节改后真人逐格实证：磁场虚线＋标注、电动机三场景、电磁感应两场景、画面标注复选。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const URL_=f('物理-电与磁.html');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const open=async u=>{await p.goto(u);await p.waitForTimeout(540)};
const snap=()=>p.evaluate(()=>{
  const board=document.querySelector('#board'),q=s=>document.querySelector(s);
  const f=[...board.querySelectorAll('[data-em111-field-line]')];
  const g=board.querySelector('[data-em111-field]');
  return {exp:state.exp,scene:state.p.scene,marks:state.p.marks,motion:state.p.motion,
    lines:f.length,dashed:f.filter(e=>/6 4|5 4/.test(e.getAttribute('stroke-dasharray')||'')).length,
    arrows:[...board.querySelectorAll('[data-em111-field] polygon')].length,
    group:g?.getAttribute('data-em111-lines-n')||'',motorScene:board.querySelector('[data-em111-motor-scene]')?.getAttribute('data-em111-motor-scene')||'',
    balance:!!board.querySelector('[data-em111-balance-line]'),
    fieldShown:board.querySelector('[data-em111-field-shown]')?.getAttribute('data-em111-field-shown')||'',
    texts:[...board.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(t=>/磁感线（虚线|磁体运动 v|相对运动|平衡位置|受力 F|两根金属导轨/.test(t)),
    combo:q('#em111Combo')?.textContent||'',box:q('#em109PlayBox')?.style.display,
    card:q('[data-e85-card]')?.textContent?.replace(/\s+/g,' ').slice(0,120)||'',
    status:q('#status')?.textContent?.slice(0,100)||''};});
const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};

console.log('=== A. 磁场虚线＋标注：逐课清点 ===');
for(const k of ['fieldDirection','oersted','solenoidField','wireForce','coilTwist',
  'motorContinuous','inductionCondition','handGenerator']){
  await open(URL_+'?exp='+k);const x=await snap();
  console.log(k,JSON.stringify({lines:x.lines,dashed:x.dashed,arrows:x.arrows,group:x.group,
    fieldShown:x.fieldShown,labels:x.texts.slice(0,3),combo:x.combo.slice(0,60)}));
}
console.log('=== B. 电动机三场景 ===');
await open(URL_+'?exp=motorContinuous');
for(const s of ['wire','coil','motor']){await pick('scene',s);const x=await snap();
  console.log(s,JSON.stringify({scene:x.scene,motorScene:x.motorScene,lines:x.lines,
    balance:x.balance,labels:x.texts,card:x.card.slice(0,80)}));}
console.log('=== C. 画面标注四档 ===');
for(const m of ['all','field','force','none']){await pick('marks',m);const x=await snap();
  console.log(m,JSON.stringify({lines:x.lines,fieldShown:x.fieldShown,labels:x.texts,combo:x.combo.slice(0,80)}));}
console.log('=== D. 电磁感应两场景与自变量联动 ===');
await open(URL_+'?exp=inductionCondition');
let x=await snap();console.log('cut',JSON.stringify({scene:x.scene,motion:x.motion,lines:x.lines,labels:x.texts}));
await pick('scene','magnet');x=await snap();
console.log('magnet',JSON.stringify({scene:x.scene,motion:x.motion,lines:x.lines,labels:x.texts,status:x.status.slice(0,60)}));
await pick('scene','cut');x=await snap();console.log('back cut',JSON.stringify({scene:x.scene,motion:x.motion}));
console.log('=== E. 深链还原 ===');
await open(URL_+'?exp=inductionCondition&scene=magnet&marks=field');x=await snap();
console.log('deep',JSON.stringify({scene:x.scene,motion:x.motion,marks:x.marks,lines:x.lines,fieldShown:x.fieldShown}));
await open(URL_+'?exp=motorContinuous&scene=wire&marks=none');x=await snap();
console.log('deep motor',JSON.stringify({scene:x.scene,motorScene:x.motorScene,marks:x.marks,lines:x.lines}));
console.log('=== F. 记录与链接 ===');
await p.click('#em109Rec');const link=await p.evaluate(()=>window.__EM109__.link());
console.log('rec',JSON.stringify(await p.evaluate(()=>window.__EM109__.state().records)));
console.log('link',link.slice(-100));
console.log('errs',errs.length,errs.slice(0,3));
await b.close();})();
