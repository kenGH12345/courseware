/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十五节诊断：奥斯特表现重构后画面锚点、文字相压、实时观察栏与控制台错误 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{
  const br=await chromium.launch();const p=await (await br.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
  await p.goto(f('物理-电与磁.html')+'?exp=oersted');await p.waitForTimeout(650);
  const d=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),b=q('#board');
    const ts=[...b.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s);
    const hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    const g=q('[data-em97-scene="oersted"]');
    return {exp:state.exp,p:{...state.p},
      anchors:['data-em115-field','data-em115-compass','data-em115-circuit','data-em115-needle',
        'data-em115-flow','data-em115-alpha','data-em109-hit','data-em110-field-line'].map(k=>[k,!!b.querySelector('['+k+']')]),
      rings:b.querySelectorAll('[data-em115-ring]').length,
      ringArrows:b.querySelectorAll('[data-em115-field] [data-em115-arrow]').length,
      fieldLines:b.querySelectorAll('[data-em111-field-line]').length,
      compassTicks:b.querySelectorAll('[data-em115-compass] line').length,
      sceneAttrs:g?{closed:g.getAttribute('data-em115-closed'),side:g.getAttribute('data-em115-side'),
        ew:g.getAttribute('data-em115-eastwest'),def:g.getAttribute('data-em115-deflection'),
        chain:g.getAttribute('data-em115-chain'),inwards:g.getAttribute('data-em115-inwards')}:null,
      panel:{disp:q('#em115Panel')?.style.display,title:q('#em115Title')?.textContent,
        angle:q('#em115ReadAngle')?.textContent,dir:q('#em115Direction')?.textContent,
        chain:[...document.querySelectorAll('.em115-chain li')].map(x=>x.className),
        rule:!!q('.em115-rule svg'),tasks:document.querySelectorAll('[data-em115-task]').length,
        quiz:document.querySelectorAll('[data-em115-quiz]').length},
      api:typeof window.__EM115__,frame:window.__EM115__?window.__EM115__.frame().deflection:null,
      hit,texts:ts.map(x=>x.s),status:q('#status')?.textContent?.slice(0,100)};
  });
  console.log(JSON.stringify({errs,d},null,2));await br.close();
})();
