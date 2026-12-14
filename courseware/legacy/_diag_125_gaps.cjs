/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto(pathToFileURL(path.join(process.cwd(),'初中物理实验室.html')).href);await p.waitForTimeout(300);
const r=await p.evaluate(()=>{
  const out=[];
  for(const c of C){
    for(const s of visibleSecs(c)){
      for(const g of secGaps(s))out.push({book:c.b,ch:c.no,chName:chName(c),sec:secNo(s),secName:secName(s),gap:g});
    }
  }
  return {ver,list:out,total:out.length,stats:document.querySelector('.stats')?.textContent.replace(/\s+/g,' ').trim(),
    badge:document.querySelector('#entryBadge')?.textContent};
});
console.log('版本',r.ver,'共',r.total,'条');console.log('徽标',r.badge);console.log('统计',r.stats);
r.list.forEach((x,i)=>console.log(String(i+1).padStart(2,'0'),'|',x.book,'|',x.ch,x.chName,'|',x.sec,x.secName,'|',x.gap));
await b.close()})();
