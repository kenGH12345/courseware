/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const M=require('../mechanics-engine.js');const lab=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
const combos={
  fieldDirection:[{probe:'A',show:'field'},{probe:'C',show:'needles'},{probe:'E',show:'filings',pole:'flipped'}],
  poleInteraction:[{pair:'NN',gap:'near'},{pair:'NS',gap:'far'}],
  oersted:[{power:'off'},{power:'on',direction:'south'}],
  solenoidField:[{current:'cw',turns:'16'},{current:'ccw',show:'filings'}],
  solenoidDistribution:[{step:'filings'},{step:'needles',winding:'b'},{step:'rewind',current:'cw'}],
  electromagnet:[{step:'base'},{step:'core',core:'wood'},{step:'current',current:'large',turns:'many'}],
  wireForce:[{current:'b',field:'Sup',level:'strong'},{power:'off'}],
  coilTwist:[{start:'a'},{start:'b'},{start:'c'}],
  motorContinuous:[{mode:'commutator',level:'strong'},{mode:'balance',nudge:'no'},{mode:'slips'}],
  inductionCondition:[{motion:'updown'},{motion:'magnet',pole:'Sup'},{switch:'open'}],
  handGenerator:[{speed:'fast',load:'lamp'},{load:'meter'},{load:'leds'}]};
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
  for(const k of M.EM_KINDS)for(const c of combos[k]){
    await p.goto(lab+'?exp='+k);await p.waitForTimeout(200);
    for(const [key,val] of Object.entries(c)){
      const loc=p.locator('#controls select[data-key="'+key+'"]');
      if(await loc.count())await loc.selectOption(String(val));
    }
    await p.waitForTimeout(80);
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
    if(flag)console.log('BAD',k,JSON.stringify(c),JSON.stringify(r));
  }
  console.log('OVERLAP DIAG DONE');await b.close();
})();
