/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十节改前清点：两个实验当前输出 / 参考作品输出 / 差距。
 * 当前课件：?exp=solenoidDistribution（20.2 实验）、?exp=electromagnet（20.3 探究）。
 * 参考作品：C:/Users/kenzheng/Downloads/探究通电螺线管磁场与电磁铁磁性强弱.html */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const REF='C:/Users/kenzheng/Downloads/探究通电螺线管磁场与电磁铁磁性强弱.html';
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async u=>{await p.goto(u);await p.waitForTimeout(620)};
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),B=q('#board'),
    T=[...B.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(Boolean),
    hit=[];
  const ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s);
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls [data-key]')].map(n=>({
      key:n.dataset.key,tag:n.tagName,type:n.getAttribute('type'),
      min:n.min,max:n.max,step:n.step,value:n.value,
      opts:n.tagName==='SELECT'?[...n.options].map(o=>o.value):null})),
    parts:{scenes:[...B.querySelectorAll('[data-em97-scene]')].map(n=>n.getAttribute('data-em97-scene')),
      ellipses:B.querySelectorAll('ellipse').length,
      fieldLines:B.querySelectorAll('[data-em111-field-line]').length,
      filings:B.querySelectorAll('[data-em97-filing],[data-em109-filing]').length,
      needles:B.querySelectorAll('[data-em97-needle]').length,
      probe:!!q('[data-em109-hit]'),circuit:!!q('[data-em118-circuit],[data-em97-battery]'),
      pins:B.querySelectorAll('[data-em97-pin],[data-em120-pin]').length,
      a:!!q('[data-em120-unit="a"]'),bb:!!q('[data-em120-unit="b"]'),
      records:!!q('[data-em120-record]'),compare:!!q('[data-em120-compare]'),
      coil:!!q('[data-em118-coil]'),end:!!q('[data-em118-end]'),rule:!!q('[data-em118-rule]'),
      cols:[...document.querySelectorAll('#recordTable th,#record th')].map(n=>n.textContent.trim())},
    texts:T,hit:hit.length,
    side:(q('#inquirySide')?.textContent||'').replace(/\s+/g,' ').slice(0,170)};});
const out={};
for(const e of ['solenoidDistribution','electromagnet']){
  await open(f('物理-电与磁.html')+'?exp='+e);out[e]=await snap();
  await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e120-before-'+e+'.png')});
}
await open(pathToFileURL(REF).href);await p.waitForTimeout(700);
const ref=await p.evaluate(()=>{
  const q=s=>document.querySelector(s);
  return {canvas:[...document.querySelectorAll('canvas')].map(c=>({id:c.id,w:c.clientWidth,h:c.clientHeight})),
    state:window.__explore?{field:window.__explore.state.field,strength:window.__explore.state.strength}:null,
    tabs:[...document.querySelectorAll('.tab-btn')].map(n=>n.textContent.replace(/\s+/g,' ').trim()),
    badges:[...document.querySelectorAll('.badge')].map(n=>n.textContent),
    buttons:[...document.querySelectorAll('button')].map(n=>({id:n.id,text:n.textContent.trim().slice(0,22),
      compare:n.dataset.compare||null,probe:n.dataset.probe||null})).filter(x=>x.id||x.compare||x.probe),
    ranges:[...document.querySelectorAll('input[type=range]')].map(n=>({id:n.id,min:n.min,max:n.max,step:n.step,value:n.value})),
    selects:[...document.querySelectorAll('select')].map(n=>({id:n.id,opts:[...n.options].map(o=>o.value)})),
    live:[...document.querySelectorAll('.live-panel [id]')].map(n=>({id:n.id,text:n.textContent.trim().slice(0,70)})),
    table:[...document.querySelectorAll('table th')].map(n=>n.textContent),
    banner:q('#compareBanner')?.textContent,
    quiz:[...document.querySelectorAll('.quiz h3')].map(n=>n.textContent),
    teacher:(document.querySelector('.teacher-guide')?.textContent||'').replace(/\s+/g,' ').slice(0,400)};});
await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e120-ref-field.png')});
await p.click('#tabStrength');await p.waitForTimeout(400);
const ref2=await p.evaluate(()=>({banner:document.querySelector('#compareBanner').textContent,
  hidden:document.querySelector('#experimentField').hidden,
  pinsA:document.querySelector('#pinsA').textContent,pinsB:document.querySelector('#pinsB').textContent}));
await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e120-ref-strength.png')});
console.log(JSON.stringify({current:out,ref:ref,refStrength:ref2,errs:errs},null,1));
await b.close()})();
