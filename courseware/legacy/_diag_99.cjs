/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
const M=require('../mechanics-engine.js');global.window=global;global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const RIG={weighBuoyancy:'b99WeighRig',buoyancyFactors:'b99FactorsRig',archimedes:'b99ArchimedesRig'};
console.log('B99_KINDS',M.B99_KINDS.length,'rigs',M.B99_KINDS.filter(k=>EL.TYPES[RIG[k]]).length,
  'types',Object.keys(EL.TYPES).length);
for(const k of M.B99_KINDS){
  try{
    const F=M.b99Frame(k,{},null),B=M.b99Frame(k,{},M.b99MotionDuration(k)),E=M.b99Solve(k,{}),R=E.values;
    const G=EL.paint({type:RIG[k],p:{}},{frame:F}),H=EL.paint({type:RIG[k],p:{}},{frame:B});
    console.log(k,'record',Object.keys(R).length,'paint',G.length,'same',G===H,
      'canRun',F.rig.canRun,'status',String(F.statusText).length,'readout',JSON.stringify(F.readout));
    if(/undefined|NaN/.test(G))console.log('  !! BAD PAINT',G.match(/undefined|NaN/g).join(','));
  }catch(e){console.log('  !! ERR',k,e.message)}
}
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
  let errs=0;p.on('pageerror',e=>{errs++;console.log('PAGEERR',e.message.slice(0,400))});
  p.on('console',m=>{if(m.type()==='error'){errs++;console.log('CONSOLE',m.text().slice(0,400))}});
  const urls=[f('力学-浮力.html'),f('力学实验台.html'),
    f('力学实验台.html')+'?exp=weighBuoyancy',f('力学实验台.html')+'?exp=archimedes',
    f('力学-浮力.html')+'?exp=buoyancyFactors',f('初中物理实验室.html')];
  for(const u of urls){
    await p.goto(u);await p.waitForTimeout(650);
    const r=await p.evaluate(()=>({
      tabs:document.querySelectorAll('.exp-tab').length,
      board:document.querySelector('#board')?document.querySelector('#board').innerHTML.length:0,
      rig:document.querySelector('#board [data-b99-rig]')?document.querySelector('#board [data-b99-rig]').dataset.b99Kind:'none',
      ctl:document.querySelectorAll('#controls [data-key]').length,
      ro:document.querySelectorAll('#readout .ro').length,
      motion:document.querySelector('#motionBtn')?(document.querySelector('#motionBtn').style.display==='none'?'hidden':document.querySelector('#motionBtn').textContent):'none',
      status:(document.querySelector('#status')||{}).textContent||'',
      badge:(document.querySelector('#entryBadge')||{}).textContent||'',
      stats:((document.querySelector('.stats')||{}).textContent||'').replace(/\s+/g,' ').slice(0,120),
      home:!!document.querySelector('.home-on')||!!document.querySelector('#home')
    }));
    console.log('URL',u.split('/').pop().slice(0,72),JSON.stringify(r).slice(0,760));
  }
  console.log('pageErrs',errs);await b.close();
})();
