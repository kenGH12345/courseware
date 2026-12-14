/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const M=require('../mechanics-engine.js');const lab=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
/* 每课把教材步骤与每个控件的关键取值都走一遍，放大复核文字越框、卡片溢字、两两相压 */
const combos={
  emWaveGeneration:[{step:'tune'},{step:'once',contact:'tap'},{step:'steady',contact:'hold'},
    {step:'rub',contact:'rub'},{step:'judge',contact:'rub'}],
  emWaveVacuum:[{step:'air',place:'glass',call:'on'},{step:'pump',place:'bag',call:'on'},
    {step:'vacuum',place:'vacuum',call:'on'},{step:'judge',place:'metal',call:'off'},
    {step:'air',place:'box',call:'on'}],
  emWaveTxRx:[{step:'mic',band:'low',tune:'match'},{step:'tx',band:'high',tune:'mismatch'},
    {step:'rx',band:'mid',tune:'match',wave:'modulated'},{step:'out',band:'high',tune:'match',wave:'modulated'},
    {step:'judge',band:'low',tune:'match'}],
  waterLightGuide:[{step:'prepare',water:'off',laser:'off'},{step:'aim',water:'on',laser:'off'},
    {step:'flow',water:'on',laser:'on'},{step:'fiber',water:'on',laser:'on'},
    {step:'judge',water:'off',laser:'on'}]
};
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
  let bad=0,groups=0;
  for(const k of M.I100_KINDS)for(const c of combos[k]){
    groups++;
    await p.goto(lab+'?exp='+k);await p.waitForTimeout(180);
    for(const [key,val] of Object.entries(c)){
      const loc=p.locator('#controls select[data-key="'+key+'"]');
      if(await loc.count())await loc.selectOption(String(val));
    }
    await p.waitForTimeout(70);
    const r=await p.evaluate(()=>{
      const board=document.querySelector('#board'),outer=board.getBoundingClientRect();
      const cards=[...board.querySelectorAll('[data-e85-card]')];
      const ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
      const spill=[];
      cards.forEach(q=>{const c=q.getBoundingClientRect();ts.forEach(t=>{
        if(t.r.width&&t.r.left>c.left+2&&t.r.right<c.right+2&&t.r.top>=c.top+25&&t.r.top<=c.bottom+2
          &&t.r.bottom>c.bottom-1)spill.push(t.s);});});
      const ov=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const x=ts[i].r,y=ts[j].r;
        const w=Math.min(x.right,y.right)-Math.max(x.left,y.left);
        const h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
        if(w>3&&h>4&&(w*h)/Math.min(x.width*x.height,y.width*y.height)>0.18)ov.push(ts[i].s+' / '+ts[j].s);
      }
      return {out:ts.filter(t=>t.r.left<outer.left-1||t.r.right>outer.right+1
        ||t.r.top<outer.top-1||t.r.bottom>outer.bottom+1).map(t=>t.s),
        undef:ts.filter(t=>/undefined|NaN/.test(t.s)).map(t=>t.s),spill,ov};
    });
    const flag=[r.out.length,r.undef.length,r.spill.length,r.ov.length].some(Boolean);
    if(flag){bad++;console.log('BAD',k,JSON.stringify(c),JSON.stringify(r))}
  }
  console.log('OVERLAP DIAG DONE groups='+groups+' bad='+bad);await b.close();
})();
