/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零八节摸底：ken哥「这几个阶段连起来播不是更好吗 为什么好拆开呢」
 * 量清：连播按钮在哪、步骤条是不是四个各自独立的按钮、进课首帧是不是静止、
 * 连播和「先猜→记这一组」有没有冲突、点单个步骤会不会把连播打断。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
const probe=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),r=s=>{const e=q(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),disp:getComputedStyle(e).display,txt:(e.textContent||'').trim().slice(0,40)}};
  const g=q('#board [data-i100-rig]'),c=q('#board [data-i107-chain]'),link=q('#board [data-i107-link]');
  return {step:g?.dataset.i100Step,phase:g?.dataset.i100Phase,chain:c?.dataset.i107Chain,
    progress:link?.dataset.i107Progress,front:g?.dataset.i100Front,
    play:r('#i107PlayBtn'),note:r('#i107PlayNote'),motion:r('#motionBtn'),
    steps:[...document.querySelectorAll('#board [data-step],#board .step,#board g[data-i100-step]')].length,
    stepRects:[...document.querySelectorAll('#board rect')].filter(e=>{
      const y=+e.getAttribute('y');return y>=50&&y<=95;}).map(e=>({x:+e.getAttribute('x'),y:+e.getAttribute('y'),w:+e.getAttribute('width')})).slice(0,8),
    guess:(q('#guessPanel')||q('#inquiry')||{}).textContent?.slice(0,90)||'',
    canRecord:(typeof leverRecordGate==='function')?leverRecordGate():null,
    done:labMotion.done,running:labMotion.running,
    rows:document.querySelectorAll('#dataPanel tr').length,
    status:(q('#status')||{}).textContent?.slice(0,50)||''};});
await p.goto(f('物理-电磁波与通信.html')+'?exp=emWaveTxRx');await p.waitForTimeout(430);
console.log('=== 进课首帧 ===');console.log(JSON.stringify(await probe()));
console.log('=== 连播按钮 vs 步骤条：屏幕位置 ===');
console.log(JSON.stringify(await p.evaluate(()=>{
  const bar=document.querySelector('#motionBar');const bb=bar?bar.getBoundingClientRect():null;
  const svg=document.querySelector('#board').getBoundingClientRect();
  return {motionBar:bb?{x:bb.x,y:bb.y,w:bb.width,h:bb.height}:null,svg:{x:svg.x,y:svg.y,w:svg.width,h:svg.height},
    scrollY:window.scrollY,vh:window.innerHeight};})));
console.log('=== 点「① 话筒调制」步骤条方块（人工点击位置） ===');
await p.mouse.click(160,406);await p.waitForTimeout(300);
console.log(JSON.stringify(await probe()));
console.log('=== 点连播按钮，逐 600ms 采样 ===');
await p.click('#i107PlayBtn');
for(let i=0;i<9;i++){await p.waitForTimeout(600);const x=await probe();
  console.log('t'+i,JSON.stringify({step:x.step,phase:x.phase,chain:x.chain,progress:x.progress,play:x.play?.txt,note:x.note?.txt,done:x.done,running:x.running,canRecord:x.canRecord}))}
console.log('=== 连播中点某一段方块，看会不会断 ===');
await p.mouse.click(160,406);await p.waitForTimeout(400);
console.log(JSON.stringify(await probe()));
console.log('=== 记这一组（连播结束后） ===');
await p.waitForTimeout(4000);await p.click('#labRec');await p.waitForTimeout(250);
console.log(JSON.stringify(await probe()));
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
