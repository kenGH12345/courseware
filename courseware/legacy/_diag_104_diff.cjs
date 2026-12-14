/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零四节追问「只碰一次跟反复摩擦动画没区别」「没动画」实证摸底：
 * A. 内核逐帧比 tap（刚接通一次）与 rub（反复摩擦）四个过程量序列与画法差异；
 * B. 真人深链量真空传播「③ 抽空再呼叫」默认没呼叫时按钮与画面有没有过程。 */
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const T=M.i100MotionDuration('emWaveGeneration');
const snap=(o,x)=>{const F=M.i100Frame('emWaveGeneration',o,T*x);
  const s=EL.paint({type:'i100GenerationRig',x:0,y:0},{frame:F});
  return {pulse:F.anim.pulse,waveCycle:F.anim.waveCycle,clack:F.anim.clack,rub:F.anim.rub,
    spark:/data-i100-spark="1"/.test(s),waves:(s.match(/A[\d.]+ [\d.]+ 0 0/g)||[]).length,
    tip:(s.match(/data-i103-tip-x="([\d.]+)"/)||[])[1]||'',
    bell:+(s.match(/data-i100-bell-n="(\d+)"/)||[])[1]||0,
    label:(s.match(/>(接通|断开)</)||[])[1]||''};};
console.log('=== A. tap vs rub 逐帧 ===');
for(const o of [{step:'once',contact:'tap'},{step:'rub',contact:'rub'}]){
  console.log(o.contact,JSON.stringify([0.05,0.2,0.35,0.5,0.65,0.8,0.95,1].map(x=>[x,snap(o,x)])));
}
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
  const probe=()=>{
    const g=document.querySelector('#board [data-i100-rig]');
    return {step:g?.dataset.i100Step,canRun:g?.dataset.i100CanRun,phase:g?.dataset.i100Phase,
      call:document.querySelector('#controls select[data-key="call"]')?.value,
      place:document.querySelector('#board [data-i100-place]')?.dataset.i100Place,
      airDots:+(document.querySelector('#board [data-i100-air-dots]')?.getAttribute('data-i100-air-dots')||-1),
      pumpPiston:document.querySelector('#board [data-i100-pump-piston]')?.getAttribute('data-i100-pump-piston')||'',
      waves:document.querySelectorAll('#board [data-i100-waves] path').length,
      flash:document.querySelector('#board [data-i100-flash]')?.dataset.i100Flash,
      btn:document.querySelector('#motionBtn')?.style.display==='none'?'hidden':document.querySelector('#motionBtn')?.textContent,
      status:(document.querySelector('#status')||{}).textContent?.slice(0,60)||''};
  };
  await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveVacuum');await p.waitForTimeout(430);
  console.log('=== B. 真空传播逐格 ===');
  console.log('init',JSON.stringify(await p.evaluate(probe)));
  for(const s of ['air','pump','vacuum','judge']){
    await p.selectOption('#controls select[data-key="step"]',s);await p.waitForTimeout(200);
    console.log('step='+s,JSON.stringify(await p.evaluate(probe)));
  }
  await p.selectOption('#controls select[data-key="step"]','vacuum');await p.waitForTimeout(180);
  await p.selectOption('#controls select[data-key="call"]','on');await p.waitForTimeout(200);
  console.log('call=on 静止',JSON.stringify(await p.evaluate(probe)));
  await p.click('#motionBtn');
  for(let i=0;i<5;i++){await p.waitForTimeout(700);console.log('frame',JSON.stringify(await p.evaluate(probe)))}
  console.log('errs',errs.length,errs.slice(0,3));
  await b.close();
})();
