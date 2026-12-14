/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');const path=require('path');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'串并联电路-实验台.html')).href;
const CE=require('../circuit-engine.js');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const steps=Object.keys(CE.F95_STEPS.resistanceFactors);
  const samples=Object.keys(CE.F96_SAMPLES);
  for(const st of steps)for(const sm of samples){
    await p.goto(file+'?exp=resistanceFactors');await p.waitForTimeout(120);
    await p.click('[data-tb94-step="'+st+'"]');await p.waitForTimeout(70);
    await p.selectOption('#tbControls [data-tb94-ctl="sample"]',sm);await p.waitForTimeout(90);
    const r=await p.evaluate(()=>{
      const board=document.querySelector('#tbBoard'),outer=board.getBoundingClientRect();
      const cards=[...board.querySelectorAll('[data-e94-card]')];
      const ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
      const spill=[];
      cards.forEach(c=>{const q=c.getBoundingClientRect();ts.forEach(t=>{
        if(t.r.width&&t.r.left>q.left+2&&t.r.right<q.right+2&&t.r.top>=q.top+25&&t.r.top<=q.bottom+2
          &&t.r.bottom>q.bottom-1)spill.push(t.s);});});
      const ov=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const x=ts[i].r,y=ts[j].r;
        const w=Math.min(x.right,y.right)-Math.max(x.left,y.left);
        const h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
        if(w>3&&h>4&&(w*h)/Math.min(x.width*x.height,y.width*y.height)>0.18)ov.push(ts[i].s.slice(0,26)+' / '+ts[j].s.slice(0,26));
      }
      return {out:ts.filter(t=>t.r.left<outer.left-1||t.r.right>outer.right+1||t.r.top<outer.top-1||t.r.bottom>outer.bottom+1).map(t=>t.s),
        undef:ts.filter(t=>/undefined|NaN/.test(t.s)).map(t=>t.s),
        status:document.querySelector('#tbStatus').textContent,spill,ov};
    });
    if(r.out.length||r.undef.length||r.spill.length||r.ov.length||/undefined|NaN/.test(r.status))
      console.log(st,sm,JSON.stringify(r).slice(0,400));
  }
  await b.close();
  console.log('OVERLAP DIAG DONE');
})();
