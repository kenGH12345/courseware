/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* ken哥 追问「是不是加磁场线的数量代表强弱比较合适」：改前／改后逐格量
 * 三档磁感线的条数、上下最外层 y、相邻层距、对称性、公共探针方向、画面标注。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),E2=(typeof E!=='undefined')?E:null,
    F=E2?E2.emFrame('solenoidField',state.p,null):null,O=F?F.em118:null,
    L=[...document.querySelectorAll('[data-em118-field-line]')];
  const ys=L.map(n=>{
    const d=n.getAttribute('d'),m=d.match(/-?\d+(?:\.\d+)?/g).map(Number);
    return Math.round(m[3]*10)/10;});
  const uniq=[...new Set(ys)].sort((a,c)=>a-c);
  const mark=[...document.querySelectorAll('#board text')].map(t=>t.textContent.trim())
    .filter(t=>t.includes('磁感线'));
  const hits=(()=>{const ts=[...document.querySelectorAll('#board text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),h=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        hh=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&hh>1)h.push(ts[i].s+' × '+ts[j].s)}return h})();
  return {lines:L.length,ys:uniq,grade:O?.strength?.grade,tag:O?.strength?.tag,
    layers:O?.strength?.layers,width:O?.field[0]?.width,alpha:O?.field[0]?.alpha,
    dash:q('[data-em118-field-line]')?.getAttribute('stroke-dasharray'),
    probeAngle:F?.em118?.probe?.angle,probeDom:q('[data-em97-probe]')?.getAttribute('data-em97-probe-angle')
      ||q('[data-em97-probe]')?.getAttribute('transform'),
    note:q('[data-em118-probe-note]')?.getAttribute('data-em118-probe-text'),
    mark:mark,hits:hits.length,
    bar:q('[data-em118-strength]')?.getAttribute('data-em118-strength-bars')};});
const cases=[['弱（电流 0.5）','?exp=solenoidField&currentLevel=0.5'],
  ['默认中等','?exp=solenoidField'],
  ['强（电流 1.5）','?exp=solenoidField&currentLevel=1.5'],
  ['强（18 匝插铁棒）','?exp=solenoidField&currentLevel=1.5&turns=18&core=iron'],
  ['断电','?exp=solenoidField&power=off']];
const out={};
for(const [k,u] of cases){await open(f('物理-电与磁.html')+u);out[k]=await snap()}
console.log(JSON.stringify(out,null,1));console.log('errs',JSON.stringify(errs));
await b.close()})();
