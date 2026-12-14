/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=pathToFileURL(path.join(process.cwd(),'串并联电路-实验台.html')).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1050}});
for(const k of ['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI']){
 await p.goto(f+'?exp='+k);await p.waitForTimeout(350);
 const r=await p.evaluate(()=>{
  const ns=[...document.querySelectorAll('#tbBoard text')];
  const boxes=ns.map(n=>{let b;try{b=n.getBBox()}catch(e){return null}
    return {t:(n.textContent||'').replace(/\s+/g,' ').slice(0,34),x:b.x,y:b.y,w:b.width,h:b.height}}).filter(Boolean);
  const ov=[];
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
    const a=boxes[i],c=boxes[j];
    const w=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),
          h=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
    if(w>3&&h>3)ov.push({a:a.t,b:c.t,w:+w.toFixed(1),h:+h.toFixed(1),area:+(w*h).toFixed(0)});
  }
  return {texts:boxes.length,ov:ov.sort((x,y)=>y.area-x.area).slice(0,12),
    foot:boxes.filter(x=>x.y>470).map(x=>[x.t,+x.y.toFixed(0),+x.x.toFixed(0)])};
 });
 console.log('==',k,'文本',r.texts,'相压',r.ov.length);
 r.ov.forEach(o=>console.log('  ',JSON.stringify(o)));
 console.log('  y>470:',JSON.stringify(r.foot));
}await b.close()})();
