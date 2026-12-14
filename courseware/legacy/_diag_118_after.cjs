/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十八节改后逐格实证：表现层落地、0 页面错误、0 文字相压、小磁针标签白底、控件与帧同源。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(f('物理-电与磁.html')+'?exp=solenoidField');await p.waitForTimeout(700);
const d=await p.evaluate(()=>{
  const q=s=>document.querySelector(s),R=e=>{if(!e)return null;const r=e.getBoundingClientRect();
    return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
  const board=q('#board'),ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),
    hit=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
  const scene=q('[data-em97-scene="solenoidField"]');
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls .field')].map(x=>{const e=x.querySelector('select,input');
      return {label:x.querySelector('label')?.textContent.trim(),tag:e?.tagName,key:e?.dataset.key,
        value:e?.value,min:e?.min,max:e?.max,step:e?.step,
        opts:e?.tagName==='SELECT'?[...e.options].map(o=>o.value):null}}),
    scene:{r:R(scene),closed:scene?.getAttribute('data-em118-closed'),
      dir:scene?.getAttribute('data-em118-dir'),marks:scene?.getAttribute('data-em118-marks'),
      chain:scene?.getAttribute('data-em118-chain'),
      poleR:scene?.getAttribute('data-em97-pole-r'),poleL:scene?.getAttribute('data-em97-pole-l')},
    parts:{solenoid:!!q('[data-em97-solenoid]'),turns:q('[data-em118-coil]')?.getAttribute('data-em118-turns'),
      core:q('[data-em118-coil]')?.getAttribute('data-em118-core'),
      coilEllipses:board.querySelectorAll('[data-em118-coil] ellipse').length,
      fieldLines:board.querySelectorAll('[data-em111-field-line]').length,
      em118Lines:board.querySelectorAll('[data-em118-field-line]').length,
      inner:!!q('[data-em118-inner]'),dashed:board.querySelectorAll('[data-em118-field-line][stroke-dasharray="6 4"]').length,
      circuit:!!q('[data-em118-circuit]'),circuitClosed:q('[data-em118-circuit]')?.getAttribute('data-em118-circuit-closed'),
      needles:board.querySelectorAll('[data-em118-needle]').length,
      needleLabels:[...board.querySelectorAll('[data-em118-needle]')].map(n=>({
        key:n.getAttribute('data-em118-needle'),angle:+n.getAttribute('data-em118-needle-angle'),
        note:n.getAttribute('data-em118-needle-note'),pad:!!n.querySelector('rect'),
        text:(n.textContent||'').replace(/\s+/g,' ')})),
      probe:!!q('[data-em109-hit]'),end:!!q('[data-em118-end]'),
      endPole:q('[data-em118-end]')?.getAttribute('data-em118-end-pole'),
      rule:!!q('[data-em118-rule]'),ruleText:q('[data-em118-rule]')?.textContent.replace(/\s+/g,' '),
      card:R(q('#board [data-e85-card]')),cardText:q('#board [data-e85-card]')?.textContent.replace(/\s+/g,' ').slice(0,400),
      ruleCard:R(q('[data-em118-rule]')),status:R(q('#board [data-e85-status]'))},
    side:{r:R(q('#inquirySide')),title:q('#inquirySide h3')?.textContent.trim(),
      children:[...q('#inquirySide').children].map(x=>x.id||x.tagName)},
    api:window.__EM118__?window.__EM118__.frame():null,
    status:q('#status')?.textContent.slice(0,240),hit,texts:ts.map(x=>x.s)};});
console.log(JSON.stringify(d,null,1));console.log('errs',JSON.stringify(errs));
await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e118-preview-default.png')});
await b.close()})();
