/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十节改后逐格实证：表现层锚点、真人控件、快捷对照、记录、深链、反例、0 相压 0 页面错误。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const open=async u=>{await p.goto(u);await p.waitForTimeout(600)};
const snap=()=>p.evaluate(()=>{
  const B=document.querySelector('#board'),q=s=>document.querySelector(s),
    A=window.__EM120__?window.__EM120__.frame():null;
  const ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
  return {exp:state.exp,p:{...state.p},api:A?{closed:A.closed,dir:A.dir,
    showLines:A.showLines,showFilings:A.showFilings,probeKey:A.probeKey,
    probeAngle:A.probe?A.probe.angle:null,poleR:A.poleR,poleL:A.poleL,
    compare:A.compare?{valid:A.compare.valid,kind:A.compare.kind,text:A.compare.text}:null,
    pinsA:A.pinsA,pinsB:A.pinsB}:null,
    parts:{filings:B.querySelectorAll('[data-em120-filing]').length,
      dashed:B.querySelectorAll('[data-em111-field-line]').length,
      needles:B.querySelectorAll('[data-em118-needle]').length,
      probe:!!q('[data-em109-hit]'),readout:q('[data-em120-readout]')?.getAttribute('data-em120-probe-n'),
      units:[...B.querySelectorAll('[data-em120-unit]')].map(n=>({k:n.getAttribute('data-em120-unit'),
        pins:+n.getAttribute('data-em120-unit-pins'),core:n.getAttribute('data-em120-unit-core'),
        turns:n.querySelectorAll('[data-em120-turn]').length})),
      bars:[...B.querySelectorAll('[data-em120-bars]')].map(n=>+n.getAttribute('data-em120-bars-n')),
      pinsUp:B.querySelectorAll('[data-em120-pin="1"]').length,
      compare:q('[data-em120-compare]')?.getAttribute('data-em120-compare-kind'),
      compareValid:q('[data-em120-compare]')?.getAttribute('data-em120-compare-valid'),
      glass:!!q('[data-em120-glass] text'),order:!!q('[data-em120-order]'),
      deck:!!q('#em120Deck'),banner:q('#em120Banner')?.textContent,
      rows:q('#em120Body')?q('#em120Body').querySelectorAll('tr[data-em120-row]').length:0},
    hit:hit.length};});
const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};
const act=async(a,v)=>{
  const sel=('[data-em120-action="'+a+'"]'+(v?'[data-em120-value="'+v+'"]':''));
  await p.click(sel);await p.waitForTimeout(230)};
const out={};
/* ---- 实验一 ---- */
await open(f('物理-电与磁.html')+'?exp=solenoidDistribution');out.fieldDefault=await snap();
await act('lines');out.fieldLinesOn=await snap();
await act('filings');out.fieldFilingsOff=await snap();
await act('lines');await act('filings');
for(const k of ['left','above','inside']){await act('probe',k);
  out['fieldProbe'+k[0].toUpperCase()+k.slice(1)]=await snap()}
await pick('current','cw');out.fieldReversed=await snap();
await pick('winding','b');out.fieldRewind=await snap();
await pick('power','off');out.fieldPowerOff=await snap();
await open(f('物理-电与磁.html')+'?exp=solenoidDistribution&showLines=on&showFilings=off&probeKey=above&power=off');
out.fieldDeeplink=await snap();
/* ---- 实验二 ---- */
await open(f('物理-电与磁.html')+'?exp=electromagnet');out.strengthDefault=await snap();
for(const k of ['current','turns','core']){await act('preset',k);out['strengthPreset'+k[0].toUpperCase()+k.slice(1)]=await snap()}
await act('preset','same');await act('record');out.strengthRecord=await snap();
await act('clear');out.strengthClear=await snap();
/* 同时改多项：先只改电流再改匝数，应给 multi 警告 */
await act('preset','current');await pick('turns','many');out.strengthMulti=await snap();
await act('power');out.strengthPowerOff=await snap();
await open(f('物理-电与磁.html')+'?exp=electromagnet&power=off&current=large&turns=many&core=wood');
out.strengthDeeplink=await snap();
/* ---- 反例课 ---- */
await open(f('物理-电与磁.html')+'?exp=solenoidField');out.counter=await snap();
const summary=Object.fromEntries(Object.entries(out).map(([k,x])=>[k,{
  exp:x.exp,api:x.api,parts:x.parts,hit:x.hit}]));
console.log(JSON.stringify(summary,null,1));console.log('errs',JSON.stringify(errs));
await b.close()})();
