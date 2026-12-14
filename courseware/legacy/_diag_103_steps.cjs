/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零三节追问「这些步骤都没动画 演示看不懂 是不是」实证摸底：
 * 逐格量 emWaveGeneration 的五步教材步骤条、三档接触方式与「开始实验」逐帧过程，
 * 看导线摩擦、电路通断、火花、声响弧线、波纹到底哪些跟着动、哪些是死图。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
const lab=f('物理-电磁波与通信.html');
const probe=()=>{
  const g=document.querySelector('#board [data-i100-rig]');
  const inner=document.querySelector('#board [data-i100-contact]');
  const spark=document.querySelector('#board [data-i100-spark]');
  const bell=document.querySelector('#board [data-i100-bell]');
  const waves=[...document.querySelectorAll('#board [data-i100-waves] path')].map(x=>{
    const d=x.getAttribute('d')||'';return (d.match(/A([\d.]+)/)||[])[1]||'';
  });
  const wire=[...document.querySelectorAll('#board path')].map(x=>x.getAttribute('d')||'')
    .filter(d=>/^M232 248 L/.test(d));
  return {
    phase:g&&g.dataset.i100Phase, front:g&&g.dataset.i100Front, wave:g&&g.dataset.i100Wave,
    canRun:g&&g.dataset.i100CanRun, step:g&&g.dataset.i100Step,
    contact:inner&&inner.dataset.i100Contact, changing:inner&&inner.dataset.i100Changing,
    sound:inner&&inner.dataset.i100Sound,
    spark:!!spark, sparkR:spark?(spark.querySelector('circle')?.getAttribute('r')||''):'',
    gap:wire[0]||'', bellN:bell?+bell.getAttribute('data-i100-bell-n'):-1,
    waves, card:(document.querySelector('#board [data-i100-rig]')||{}).textContent?.replace(/\s+/g,' ').slice(-230)||'',
    status:(document.querySelector('#status')||{}).textContent||'',
    motionBtn:document.querySelector('#motionBtn')?(document.querySelector('#motionBtn').style.display==='none'?'hidden':document.querySelector('#motionBtn').textContent):'none',
    chainBtns:[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(t=>/连播|播放全部|下一阶段/.test(t))
  };
};
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(lab+'?exp=emWaveGeneration');await p.waitForTimeout(400);
  const set=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(180)};
  console.log('init',JSON.stringify(await p.evaluate(probe)));
  console.log('--- 五步教材步骤条（contact 保持默认 tap） ---');
  for(const s of ['tune','once','steady','rub','judge']){
    await set('step',s);console.log('step='+s,JSON.stringify(await p.evaluate(probe)));
  }
  console.log('--- 三档接触（step=rub） ---');
  await set('step','rub');
  for(const c of ['tap','hold','rub']){await set('contact',c);console.log('contact='+c,JSON.stringify(await p.evaluate(probe)))}
  console.log('--- 点开始实验逐帧（rub/rub，3.2s） ---');
  await p.click('#motionBtn');
  for(const t of [0,350,350,350,350,350,350,350,350,350,400]){
    if(t)await p.waitForTimeout(t);
    const r=await p.evaluate(probe);
    console.log('frame',JSON.stringify({phase:r.phase,front:r.front,wave:r.wave,spark:r.spark,sparkR:r.sparkR,gap:r.gap,bellN:r.bellN,waves:r.waves,status:r.status.slice(0,60),btn:r.motionBtn}));
  }
  console.log('chainBtns',JSON.stringify((await p.evaluate(probe)).chainBtns));
  console.log('pageErrs',errs.length,errs.slice(0,3));
  await b.close();
})();
