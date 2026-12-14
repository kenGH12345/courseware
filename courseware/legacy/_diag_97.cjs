/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
const M=require('../mechanics-engine.js');global.window=global;global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
console.log('EM_KINDS',M.EM_KINDS.length,'rigs',M.EM_KINDS.filter(k=>EL.TYPES[({fieldDirection:'emFieldDirectionRig',poleInteraction:'emPoleInteractionRig',oersted:'emOerstedRig',solenoidField:'emSolenoidFieldRig',solenoidDistribution:'emSolenoidDistributionRig',electromagnet:'emElectromagnetRig',wireForce:'emWireForceRig',coilTwist:'emCoilTwistRig',motorContinuous:'emMotorContinuousRig',inductionCondition:'emInductionRig',handGenerator:'emHandGeneratorRig'})[k]]).length);
for(const k of M.EM_KINDS){
  try{const F=M.emFrame(k,{},null),E=M.emSolve(k,{}),R=E.values,G=EL.paint({type:'x',p:{}},{frame:F});
    console.log(k,'frame',typeof F.rig,'record',Object.keys(R).length,'paint',G.length,'canRun',F.rig.canRun,'status',String(F.statusText).length);
    if(/undefined|NaN/.test(G))console.log('  !! BAD PAINT',G.match(/undefined|NaN/g).join(','));
  }catch(e){console.log('  !! ERR',k,e.message)}
}
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
  let errs=0;p.on('pageerror',e=>{errs++;console.log('PAGEERR',e.message.slice(0,300))});
  p.on('console',m=>{if(m.type()==='error'){errs++;console.log('CONSOLE',m.text().slice(0,300))}});
  for(const u of [f('物理-电与磁.html'),f('力学实验台.html')+'?exp=fieldDirection',f('初中物理实验室.html')]){
    await p.goto(u);await p.waitForTimeout(700);
    const r=await p.evaluate(()=>({title:document.title,
      tabs:document.querySelectorAll('.exp-tab').length,
      board:document.querySelector('#board')?document.querySelector('#board').innerHTML.length:0,
      rig:document.querySelector('#board [data-em97-rig]')?document.querySelector('#board [data-em97-rig]').dataset.em97Kind:'none',
      ctl:document.querySelectorAll('#controls [data-key]').length,
      ro:document.querySelectorAll('#readout .ro').length,
      motion:document.querySelector('#motionBtn')?document.querySelector('#motionBtn').textContent:'none',
      status:(document.querySelector('#status')||{}).textContent||'',
      badge:(document.querySelector('#entryBadge')||{}).textContent||'',
      stats:(document.querySelector('.stats')||{}).textContent||''}));
    console.log('URL',u.split('/').pop().slice(0,60),JSON.stringify(r).slice(0,700));
  }
  console.log('pageErrs',errs);await b.close();
})();
