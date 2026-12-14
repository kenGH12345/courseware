/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十二节追问：三场景 × 通断 × 标注档 × 办法 的文字相压定位。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{
  const b=await chromium.launch();
  const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
  for(const sc of ['wire','coil','motor'])for(const pw of ['on','off'])
    for(const md of ['commutator','slips'])for(const mk of ['all','none']){
      await p.goto(f('物理-电与磁.html')+'?exp=motorContinuous&scene='+sc+'&power='+pw
        +'&mode='+md+'&marks='+mk);
      await p.waitForTimeout(300);
      const hits=await p.evaluate(()=>{
        const ts=[...document.querySelectorAll('#board text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()}))
          .filter(x=>x.s);const out=[];
        for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
          const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
            h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
          if(w>1&&h>1)out.push({a:ts[i].s,c:ts[j].s,w:+w.toFixed(1),h:+h.toFixed(1),
            ax:+a.x.toFixed(1),ay:+a.y.toFixed(1),cx:+c.x.toFixed(1),cy:+c.y.toFixed(1)});}
        return out;});
      if(hits.length)console.log(sc,pw,md,mk,JSON.stringify(hits));
    }
  console.log('errs',errs);await b.close()})();
