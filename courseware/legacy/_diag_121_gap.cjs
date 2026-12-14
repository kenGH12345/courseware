/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十一节改前实证：两个 20.6 课当前输出／期望输出／差距。
 * 用户原话「探究什么情况下磁可以生电实验 参考 研究手摇发电机实验 进行优化 这两个大体应该是一样的」。
 * 本脚本只看事实，不下结论；教材依据另见 _doc_121.py 的证据回补。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async u=>{await p.goto(u);await p.waitForTimeout(650)};
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),B=q('#board'),
    ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls [data-key]')].map(n=>({
      key:n.dataset.key,tag:n.tagName,type:n.getAttribute('type'),
      opts:n.tagName==='SELECT'?[...n.options].map(o=>o.value):null,value:n.value})),
    parts:{scene:[...B.querySelectorAll('[data-em97-scene]')].map(n=>n.getAttribute('data-em97-scene')),
      polePlates:B.querySelectorAll('[data-em114-pole-plate]').length,
      fieldLines:B.querySelectorAll('[data-em111-field-line]').length,
      dashed:B.querySelectorAll('[stroke-dasharray="6 4"]').length,
      coil:B.querySelectorAll('[data-em114-coil]').length,
      shaft:B.querySelectorAll('[data-em113-shaft]').length,
      rings:B.querySelectorAll('[data-em113-rings]').length,
      crankHit:!!q('[data-em113-hit]'),trace:!!q('[data-em113-trace]'),
      chain:B.querySelectorAll('[data-em113-chain],[data-em114-chain]').length,
      ab:!!q('[data-em97-ab]'),horseshoe:!!q('[data-em97-horseshoe]'),
      meter:!!q('[data-em97-meter]'),lamp:!!q('[data-em97-lamp]'),
      leds:!!q('[data-em97-leds]'),switch:!!q('[data-em109-switch]'),
      paper:!!q('[data-em114-paper]'),fieldShown:B.querySelector('[data-em111-field-shown]')?.getAttribute('data-em111-field-shown'),
      sceneDeck:!!q('[data-em109-deck]'),crankDeck:!!q('[data-em113-deck]'),
      boardTexts:ts.length,ellipses:B.querySelectorAll('ellipse').length},
    api:{em109:!!window.__EM109__,em113:!!window.__EM113__,em120:!!window.__EM120__},
    deckBtns:[...document.querySelectorAll('[data-em109-action],[data-em113-action]')]
      .map(n=>n.getAttribute('data-em109-action')||n.getAttribute('data-em113-action')).slice(0,24),
    hit:hit.length,hitList:hit.slice(0,6),
    side:(q('#inquirySide')?.textContent||'').replace(/\s+/g,' ').slice(0,150)};});
const out={};
for(const e of ['inductionCondition','handGenerator']){
  await open(f('物理-电与磁.html')+'?exp='+e);out[e]=await snap();
  await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e121-before-'+e+'.png')});}
/* 只改一个自变量，看两课各自「动」的能力：电磁感应改运动方式，发电机改转速与负载 */
await open(f('物理-电与磁.html')+'?exp=inductionCondition');
const induct=[];
for(const v of ['still','updown','leftright','left','right','diagonal','magnet']){
  await p.selectOption('#controls select[data-key="motion"]',v);await p.waitForTimeout(180);
  induct.push([v,await p.evaluate(()=>{const B=document.querySelector('#board');
    return {ab:B.querySelector('[data-em97-ab]')?.getAttribute('data-em97-ab-x'),
      current:B.querySelector('[data-em97-scene]')?.getAttribute('data-em97-current'),
      cut:B.querySelector('[data-em97-scene]')?.getAttribute('data-em97-cut'),
      deflect:B.querySelector('[data-em97-scene]')?.getAttribute('data-em97-deflect'),
      magnetX:B.querySelector('[data-em113-shaft]')?1:0};})]);}
await open(f('物理-电与磁.html')+'?exp=handGenerator');
const gen=[];
for(const v of ['slow','fast']){
  await p.selectOption('#controls select[data-key="speed"]',v);await p.waitForTimeout(180);
  gen.push([v,await p.evaluate(()=>({angle:document.querySelector('[data-em97-scene]')?.getAttribute('data-em97-coil-angle'),
    crank:document.querySelector('[data-em97-scene]')?.getAttribute('data-em113-crank'),
    trace:!!document.querySelector('[data-em113-trace]')}))]);}
console.log(JSON.stringify({current:out,inductionMotionSweep:induct,generatorSpeedSweep:gen,errs},null,1));
await b.close()})();
