/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十一节改后逐格实证：表现层锚点、真人拖拽/滑杆、七组快捷对照、
 * 曲线与因果链、深链、反例课、0 相压 0 页面错误。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const open=async u=>{await p.goto(u);await p.waitForTimeout(650)};
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),B=q('#board'),
    ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
  const A=window.__EM121__?window.__EM121__.now():null;
  return {exp:state.exp,p:{...state.p},api:A?{drag:A.em121.drag,manual:A.em121.manual,
    abX:A.em121.abX,meterAngle:A.em121.meterAngle,closed:A.em121.closed,cut:A.em121.cut,
    hasCurrent:A.em121.hasCurrent,deflect:A.em121.deflect,row:A.em121.row,
    chain:A.em121.chain,traceN:A.em121.traceN}:null,
    parts:{paper:!!q('[data-em121-paper]'),plates:B.querySelectorAll('[data-em121-pole-plate]').length,
      hit:!!q('[data-em121-hit]'),trace:!!q('[data-em121-trace]'),
      traceLine:!!q('[data-em121-trace-line]'),chain:B.querySelector('[data-em121-chain]')?.getAttribute('data-em121-chain-on'),
      ab:B.querySelector('[data-em97-ab]')?.getAttribute('data-em97-ab-x'),
      lines:B.querySelectorAll('[data-em111-field-line]').length,
      arrows:B.querySelectorAll('[data-em111-field] polygon').length,
      meter:B.querySelector('[data-em97-meter]')?.getAttribute('data-em97-meter-angle'),
      sw:B.querySelector('[data-em109-switch]')?.getAttribute('data-em109-switch-on'),
      deck:!!q('#em121Box'),box:q('#em121Box')?.style.display,
      rows:B.querySelector('[data-e85-card]')?.textContent?.replace(/\s+/g,' ').slice(0,170)},
    hit:hit.length,hitList:hit.slice(0,5)};});
const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};
const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
  (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
  await p.waitForTimeout(230)};
const rowBtn=async k=>{await p.click('[data-em121-row="'+k+'"]');await p.waitForTimeout(240)};
const out={};
await open(f('物理-电与磁.html')+'?exp=inductionCondition');out.default=await snap();
/* 真人拖铜色导线 ab：从命中圈向右拖 40px */
const bb=await p.locator('[data-em121-hit]').boundingBox();
await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);
await p.mouse.down();await p.mouse.move(bb.x+bb.width/2+32,bb.y+bb.height/2,{steps:8});
out.dragging=await snap();await p.mouse.up();await p.waitForTimeout(300);out.afterDrag=await snap();
await slide('drag',-0.6);out.slideLeft=await snap();
await slide('drag',0.7);out.slideRight=await snap();
await p.click('[data-em121-clear]');out.cleared=await snap();
const rows=[];
for(const k of ['r1','r2','r3','r4','r5','r6','r7']){
  await rowBtn(k);const x=await snap();
  rows.push([k,x.p.switch,x.p.pole,x.p.motion,x.p.row,x.api.deflect,x.api.hasCurrent,
    x.parts.chain,x.parts.sw,x.hit]);}
out.rows=rows;
await open(f('物理-电与磁.html')+'?exp=inductionCondition&row=r5');out.deeplinkRow=await snap();
await open(f('物理-电与磁.html')+'?exp=inductionCondition&drag=0.6&motion=left');out.deeplinkDrag=await snap();
await open(f('物理-电与磁.html')+'?exp=inductionCondition&row=r5&switch=open');out.deeplinkVar=await snap();
await open(f('物理-电与磁.html')+'?exp=handGenerator');out.counter=await snap();
const summary=Object.fromEntries(Object.entries(out).filter(([k,v])=>v&&v.exp)
  .map(([k,x])=>[k,{p:x.p,api:x.api,parts:x.parts,hit:x.hit,hitList:x.hitList}]));
console.log(JSON.stringify({...summary,rows,errs},null,1));
await b.close()})();
