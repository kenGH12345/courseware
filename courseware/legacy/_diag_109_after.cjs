/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零九节改后实证：参考站交互骨架在真人界面真能用 + 8 处物理缺陷回补可见证据。
 * 真人环境：navigator.webdriver=false（第九十八节起所有专项统一口径）。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const URL_=f('物理-电与磁.html');
(async()=>{
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),g=q('#board [data-em97-rig]');
  return {exp:(typeof state!=='undefined')?state.exp:'',
    rig:g?.getAttribute('data-em97-rig'),
    scene:q('#board [data-em97-scene]')?.getAttribute('data-em97-scene'),
    px:q('#board [data-em109-probe-x]')?.getAttribute('data-em109-probe-x'),
    py:q('#board [data-em109-probe-y]')?.getAttribute('data-em109-probe-y'),
    show:q('#board [data-em109-show]')?.getAttribute('data-em109-show'),
    lines:q('#board [data-em109-lines]')?.getAttribute('data-em109-lines-n'),
    grid:q('#board [data-em109-grid]')?.getAttribute('data-em109-grid-n'),
    gridShow:q('#board [data-em109-grid]')?.getAttribute('data-em109-grid-show'),
    handle:!!q('#board [data-em109-handle]'),hit:!!q('#board [data-em109-hit]'),
    force:q('#board [data-em109-force]')?.getAttribute('data-em109-force'),
    field:q('#board [data-em109-field]')?.getAttribute('data-em109-field'),
    sw:q('#board [data-em109-switch]')?.getAttribute('data-em109-switch-on'),
    pins:g?.getAttribute('data-em97-pins'),
    x:q('#em109X')?.textContent,y:q('#em109Y')?.textContent,a:q('#em109Angle')?.textContent,
    box:!!q('#em109PlayBox'),recRows:q('#em109Records')?.children.length,
    em:typeof window.__EM109__!=='undefined'?window.__EM109__.state():null,
    status:q('#status')?.textContent?.slice(0,50)||''
  };});
const open=async exp=>{await p.goto(URL_+'?exp='+exp);await p.waitForTimeout(550)};

console.log('=== A. 20.1 研究磁场的方向：进课 ===');await open('fieldDirection');console.log(JSON.stringify(await probe()));
console.log('=== B. 方向键等效操作（参考站 canvas.onkeydown）===');
await p.evaluate(()=>document.getElementById('board').focus());
for(const k of ['ArrowRight','ArrowUp','ArrowLeft']){await p.keyboard.press(k);await p.waitForTimeout(160);
  const x=await probe();console.log(k,JSON.stringify({px:x.px,py:x.py,lines:x.lines,grid:x.grid,show:x.show,x:x.x,y:x.y,a:x.a,em:x.em}));}
console.log('=== C. 拖到磁体内部应被推开（参考站 relocate/inside）===');
await p.evaluate(()=>window.__EM109__.setProbe(0,0));await p.waitForTimeout(180);
console.log('into magnet',JSON.stringify(await probe()));
console.log('=== D. 显示方式复选（field / filings / needles）===');
for(const s of ['filings','needles','field']){await p.selectOption('#controls select[data-key="show"]',s);await p.waitForTimeout(220);
  const x=await probe();console.log(s,JSON.stringify({show:x.show,grid:x.grid,gridShow:x.gridShow,lines:x.lines}));}
console.log('=== E. 同一点：原来记一次 → 对调磁极再记一次 ===');
await p.evaluate(()=>window.__EM109__.setProbe(1.5,0.9));
await p.click('#em109Rec');await p.selectOption('#controls select[data-key="pole"]','flipped');await p.waitForTimeout(220);
console.log('flipped',JSON.stringify({angle:(await probe()).a,em:(await probe()).em}));
await p.click('#em109Rec');await p.waitForTimeout(120);
console.log('records',JSON.stringify(await p.evaluate(()=>window.__EM109__.state().records)));
console.log('=== F. 判断练习 + 参考站边界说明 + 链接参数 ===');
await p.click('#em109QuizBtn');await p.waitForTimeout(120);
console.log('quiz',JSON.stringify(await p.evaluate(()=>({q:document.querySelector('#em109Quiz')?.textContent.slice(0,60),
  opts:[...document.querySelectorAll('[data-em109-opt]')].map(x=>x.textContent)}))));
await p.click('[data-em109-opt="0"]');await p.waitForTimeout(120);
console.log('explain',(await p.evaluate(()=>document.querySelector('#em109Explain')?.textContent||'')).slice(0,90));
console.log('link',await p.evaluate(()=>window.__EM109__.link()));
console.log('notes',(await p.evaluate(()=>document.querySelector('#em109Notes')?.textContent||'')).slice(0,110));

console.log('=== G. 20.6 感应回路：开关示意替代电源 +−，向左/向右自变量 ===');
await open('inductionCondition');console.log('default',JSON.stringify(await probe()));
await p.selectOption('#controls select[data-key="switch"]','open');await p.waitForTimeout(180);
console.log('open',JSON.stringify(await probe()));
for(const m of ['left','right']){await p.selectOption('#controls select[data-key="switch"]','closed');
  await p.selectOption('#controls select[data-key="motion"]',m);await p.waitForTimeout(200);
  console.log(m,JSON.stringify({status:(await probe()).status,sw:(await probe()).sw}));}
console.log('=== H. 20.4 通电线圈扭转：受力箭头按条件变 ===');
for(const exp of ['coilTwist','motorContinuous','solenoidDistribution','electromagnet','handGenerator']){
  await open(exp);const x=await probe();console.log(exp,JSON.stringify({force:x.force,field:x.field,pins:x.pins,grid:x.grid,show:x.show,status:x.status}));}
console.log('=== I. 内核 8 处定性判据（node 侧用同一份 E）===');
console.log(JSON.stringify(await p.evaluate(()=>{
  const E=window.MechanicsEngine;
  const R=(k,o)=>E.emPhysics(k,E.emParams(k,o));
  return {scrapeNo:R('motorContinuous',{mode:'scrape',nudge:'no'}).continuous,
    scrapeYes:R('motorContinuous',{mode:'scrape',nudge:'yes'}).continuous,
    left:R('inductionCondition',{switch:'closed',pole:'Nup',motion:'left'}).deflect,
    right:R('inductionCondition',{switch:'closed',pole:'Nup',motion:'right'}).deflect,
    pins:R('electromagnet',{turns:99}).pins,
    lamp:R('handGenerator',{turn:'fast'}).lampRatio,
    angleNormal:E.em109ProbeAngle(1.5,0.9,false),angleFlip:E.em109ProbeAngle(1.5,0.9,true),
    quizN:E.EM109_QUIZ.length};
})));
console.log('errs',errs.length,errs.slice(0,5));await b.close();})();
