/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百节追问「动画没关联下来」实证摸底：
 * 逐格量 emWaveVacuum 的步骤／情境／呼叫控件与「开始实验」逐帧过程，
 * 看罩内空气点、铃声弧线、屏幕闪烁、卡片读数到底哪些跟着动。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
const lab=f('物理-电磁波与通信.html');
const probe=()=>{
  const g=document.querySelector('#board [data-i100-rig]');
  const dots=document.querySelector('#board [data-i100-air-dots]');
  const card=document.querySelector('#board [data-i100-place]');
  return {
    phase:g&&g.dataset.i100Phase, front:g&&g.dataset.i100Front, wave:g&&g.dataset.i100Wave,
    step:g&&g.dataset.i100Step, canRun:g&&g.dataset.i100CanRun,
    place:card&&card.dataset.i100Place, air:card&&card.dataset.i100Air,
    signal:card&&card.dataset.i100Signal, flash:card&&card.dataset.i100Flash,
    call:card&&card.dataset.i100Call,
    airDots:dots?+dots.getAttribute('data-i100-air-dots'):-1,
    airDotsN:dots?dots.querySelectorAll('circle').length:-1,
    bell:document.querySelectorAll('#board [data-i100-bell]').length,
    bellPaths:document.querySelectorAll('#board path[stroke="#f59e0b"]').length,
    lit:!!(document.querySelector('#board text')&&[...document.querySelectorAll('#board text')].some(t=>t.textContent==='来电')),
    waveR:[...document.querySelectorAll('#board [data-i100-waves] path')].map(x=>(x.getAttribute('d')||'').slice(0,26)),
    cardText:(document.querySelector('#board text')||{}).textContent||'',
    title:[...document.querySelectorAll('#board text')].map(t=>t.textContent).find(t=>/铃声：/.test(t||''))||'',
    readout:(document.querySelector('#readout')||document.querySelector('#labReadout')||{}).textContent||'',
    svgLen:(document.querySelector('#board')||{}).innerHTML.length||0,
    motionBtn:document.querySelector('#motionBtn')?(document.querySelector('#motionBtn').style.display==='none'?'hidden':document.querySelector('#motionBtn').textContent):'none'
  };
};
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto(lab+'?exp=emWaveVacuum');await p.waitForTimeout(400);
  const set=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(180)};
  console.log('init',JSON.stringify(await p.evaluate(probe)));
  await set('call','on');
  for(const s of ['air','pump','vacuum','judge']){
    await set('step',s);
    console.log('step='+s+' (place=glass)',JSON.stringify(await p.evaluate(probe)));
  }
  console.log('--- place=vacuum 下换步骤 ---');
  await set('place','vacuum');
  for(const s of ['air','pump','vacuum']){
    await set('step',s);
    console.log('step='+s+' (place=vacuum)',JSON.stringify(await p.evaluate(probe)));
  }
  console.log('--- 点开始实验逐帧 ---');
  await set('call','on');await set('step','pump');await set('place','glass');
  await p.click('#motionBtn');
  for(const t of [0,400,400,400,400,400,400,400,400,400]){
    if(t)await p.waitForTimeout(t);
    const r=await p.evaluate(probe);
    console.log('frame',JSON.stringify({phase:r.phase,front:r.front,wave:r.wave,air:r.air,airDots:r.airDots,bell:r.bell,bellPaths:r.bellPaths,lit:r.lit,title:r.title,waveR:r.waveR[0],svgLen:r.svgLen,btn:r.motionBtn}));
  }
  console.log('pageErrs',errs.length,errs.slice(0,3));
  await b.close();
})();
