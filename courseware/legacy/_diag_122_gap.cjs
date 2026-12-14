/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十二节改前实证：当前输出／期望输出／差距。
 * ken哥 原话「参考《通电线圈在磁场中扭转实验》 优化《如何让通电线圈连续转动下去实验》
 * 包括表现交互 然后开关电路这些不要放下面 就放实验区域 如果有开关直接操作开关
 * 不是本身就有开关公共元件吗」。本脚本只看事实，不下结论。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async u=>{await p.goto(u);await p.waitForTimeout(700)};
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),B=q('#board'),
    ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
  const box=n=>{if(!n)return null;const r=n.getBBox();return [+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls [data-key]')].map(n=>({
      key:n.dataset.key,tag:n.tagName,label:(n.closest('label')?.textContent||'').trim().slice(0,26),
      opts:n.tagName==='SELECT'?[...n.options].map(o=>o.value):null,value:n.value})),
    parts:{scene:[...B.querySelectorAll('[data-em97-scene]')].map(n=>n.getAttribute('data-em97-scene')),
      motorScene:B.querySelector('[data-em111-motor-scene]')?.getAttribute('data-em111-motor-scene'),
      fieldLines:B.querySelectorAll('[data-em111-field-line]').length,
      dashed:B.querySelectorAll('[stroke-dasharray="6 4"]').length,
      coil:!!q('[data-em97-coil]'),commutator:!!q('[data-em97-commutator]'),
      battery:!!q('[data-em97-battery]'),batteryBox:box(q('[data-em97-battery]')),
      sw:!!q('[data-em109-switch]'),swBox:box(q('[data-em109-switch]')),
      horseshoe:!!q('[data-em97-horseshoe]'),
      poleBoxes:B.querySelectorAll('[data-em116-pole-box]').length,
      topView:!!q('[data-em116-top]'),coil116:!!q('[data-em116-coil]'),
      dragHit:!!q('[data-em116-hit],[data-em113-hit],[data-em121-hit]'),
      arrows:B.querySelectorAll('[data-em97-arrow],[data-em116-arrow]').length,
      boardTexts:ts.length,hit:hit.length,hitList:hit.slice(0,6),
      boardBox:(()=>{const r=B.querySelector('svg')?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height]:null})()},
    /* 控件区在页面里的纵向位置 vs 画面区域，用来确认「放下面」指什么 */
    rects:{controls:q('#controls')?.getBoundingClientRect().toJSON(),
      board:q('#board')?.getBoundingClientRect().toJSON(),
      motionBar:q('#motionBar')?.getBoundingClientRect().toJSON()},
    api:{em109:!!window.__EM109__,em116:!!window.__EM116__,em121:!!window.__EM121__},
    side:(q('#inquirySide')?.textContent||'').replace(/\s+/g,' ').slice(0,120)};});
const out={};
for(const e of ['motorContinuous','coilTwist']){
  await open(f('物理-电与磁.html')+'?exp='+e);out[e]=await snap();
  await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e122-before-'+e+'.png')});}
/* 参考作品本地渲染，只看它的画面与开关位置 */
await open(pathToFileURL('C:/Users/kenzheng/Downloads/通电线圈在磁场中的扭动实验.html').href);
const ref=await p.evaluate(()=>({
  canvases:[...document.querySelectorAll('canvas')].map(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}),
  power:(document.querySelector('#powerToggle')?.textContent||'').trim(),
  powerRect:document.querySelector('#powerToggle')?.getBoundingClientRect().toJSON(),
  comm:(document.querySelector('#commToggle')?.textContent||'').trim(),
  commRect:document.querySelector('#commToggle')?.getBoundingClientRect().toJSON(),
  labels:[...document.querySelectorAll('.power-label,.toggle-line>span')].map(n=>n.textContent.trim()).slice(0,12)}));
await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e122-before-reference.png')});
/* 本课开关能不能直接点：点画面里电池/开关区域，看状态变不变 */
await open(f('物理-电与磁.html')+'?exp=motorContinuous');
const before=await p.evaluate(()=>({...state.p}));
const el=await p.$('[data-em97-battery]');
let clickResult=null;
if(el){const bx=await el.boundingBox();await p.mouse.click(bx.x+bx.width/2,bx.y+bx.height/2);await p.waitForTimeout(240);
  clickResult={box:bx,after:await p.evaluate(()=>({...state.p})),
    status:(await p.evaluate(()=>document.querySelector('#status')?.textContent||'')).slice(0,120)};}
console.log(JSON.stringify({current:out,reference:ref,batteryClick:before,afterClick:clickResult,errs},null,1));
await b.close()})();
