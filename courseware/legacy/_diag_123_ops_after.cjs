/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 123 改后逐格：控件区撤了哪些键、画面里开关能不能点、点完状态/画面/状态栏同源、步骤联动回来没有。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const EXPS=['inductionCondition','handGenerator','oersted','solenoidField','solenoidDistribution',
  'electromagnet','wireForce','coilTwist','motorContinuous','emWaveGeneration'];
(async()=>{
  const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const snap=()=>p.evaluate(()=>({
    keys:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key).join(','),
    hits:document.querySelectorAll('#board [data-em97-switch-hit]').length,
    swOn:document.querySelector('#board [data-em109-switch-on]')?.getAttribute('data-em109-switch-on')||'',
    sw123:document.querySelectorAll('#board [data-em123-switch]').length,
    swText:(document.querySelector('#board [data-em97-switch-hit]')?.textContent||'').replace(/\s+/g,' ').trim(),
    closed:document.querySelector('#board [data-em118-circuit-closed],[data-em120-closed],[data-em115-closed],[data-em114-rig]')?.getAttributeNames().filter(a=>a.includes('closed')).map(a=>a+'='+document.querySelector('#board ['+a+']').getAttribute(a)).join(',')||'',
    st:(typeof __I123OPS__!=='undefined')?__I123OPS__.state():null,
    status:(document.querySelector('#status')?.textContent||'').replace(/\s+/g,' ').slice(0,90),
    p:(typeof state!=='undefined')?{...state.p}:null}));
  for(const e of EXPS){
    await p.goto(f('力学实验台-分层源码.html')+'?exp='+e);await p.waitForTimeout(320);
    const a=await snap();
    let click='-';
    if(a.hits){await p.evaluate(()=>{const n=document.querySelector('#board [data-em97-switch-hit]');
      n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,clientX:0,clientY:0}));});
      await p.waitForTimeout(280);const z=await snap();
      click=(a.st&&z.st?`${a.st.value}→${z.st.value}`:'?')+' | 状态栏 '+(a.status!==z.status?'变了':'没变');
    }
    console.log(e,'| 控件',a.keys,'| 开关命中',a.hits,'| 123锚',a.sw123,'| 文字',a.swText,'| 点',click);
  }
  /* 步骤联动三格 */
  for(const [e,k,key] of [['emWaveGeneration','rub','contact'],['emWaveVacuum','vacuum','call'],['handGenerator','meter','load']]){
    await p.goto(f('力学实验台-分层源码.html')+'?exp='+e);await p.waitForTimeout(300);
    const x=await snap();
    await p.evaluate(k=>{const n=[...document.querySelectorAll('#board [data-e85-step][data-e85-step-on]')].find(x=>x.getAttribute('data-e85-step')===k);if(n)n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},k);
    await p.waitForTimeout(260);const y=await snap();
    console.log('STEP',e,k,'step',x.p.step,'→',y.p.step,key,x.p[key],'→',y.p[key]);
  }
  console.log('errs',errs);await b.close()})();
