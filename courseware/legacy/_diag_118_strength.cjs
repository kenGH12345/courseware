/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「磁场的强弱看不出来」改前实证：三个强弱控件各自单独变化时，画面里到底变了什么。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),E2=(typeof E!=='undefined')?E:null,
    F=E2?E2.emFrame('solenoidField',state.p,null):null,O=F?F.em118:null;
  return {lines:document.querySelectorAll('[data-em118-field-line]').length,
    width:O?.field[0]?.width,alpha:O?.field[0]?.alpha,
    dash:q('[data-em118-field-line]')?.getAttribute('stroke-dasharray'),
    opacity:q('[data-em118-field-line]')?.getAttribute('opacity'),
    strokeWidth:q('[data-em118-field-line]')?.getAttribute('stroke-width'),
    ellipses:document.querySelectorAll('[data-em118-coil] ellipse').length,
    core:q('[data-em118-coil]')?.getAttribute('data-em118-core'),
    strengthBar:!!q('[data-em118-strength]'),
    cardStrength:(q('#board [data-e85-card]')?.textContent||'').includes('磁场强弱'),
    texts:[...document.querySelectorAll('#board text')].map(t=>t.textContent.trim()).filter(Boolean),
    hits:(()=>{const ts=[...document.querySelectorAll('#board text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),h=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
          hh=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
        if(w>1&&hh>1)h.push(ts[i].s+' × '+ts[j].s)}return h})()};});
const set=(k,v)=>p.evaluate(([k,v])=>window.__EM118__.set(k,v),[k,v]);
const out={};
await open(f('物理-电与磁.html')+'?exp=solenoidField');out.default=await snap();
for(const [k,v] of [['currentLevel',0.5],['currentLevel',1.5],['turns',6],['turns',18],['core','iron']]){
  await open(f('物理-电与磁.html')+'?exp=solenoidField');await set(k,v);await p.waitForTimeout(220);
  out[k+'='+v]=await snap();
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k,x])=>[k,{
  lines:x.lines,width:x.width,alpha:x.alpha,opacity:x.opacity,strokeWidth:x.strokeWidth,
  ellipses:x.ellipses,core:x.core,strengthBar:x.strengthBar,cardStrength:x.cardStrength,
  hits:x.hits.length}])),null,1));console.log('errs',JSON.stringify(errs));
await b.close()})();
