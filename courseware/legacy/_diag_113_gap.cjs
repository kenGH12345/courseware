/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十三节改前清点：20.6《研究手摇发电机》对照用户给的「手摇切割磁感应线发电实验」。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),board=q('#board');
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls select')].map(s=>({k:s.dataset.key,v:s.value,
      opts:[...s.options].map(o=>o.value)})),
    motionBtn:q('#motionBtn')?.textContent?.trim()||'',motionHint:q('#motionHint')?.textContent?.trim()||'',
    boardTexts:[...board.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(Boolean).slice(0,40),
    anchors:{crank:!!board.querySelector('[data-em113-crank],[data-em113-hit]'),
      trace:!!board.querySelector('[data-em113-trace]'),chain:!!board.querySelector('[data-em113-chain]'),
      field:!!board.querySelector('[data-em111-field-line]'),
      coil:!!board.querySelector('[data-em97-coil]'),lamp:!!board.querySelector('[data-em97-lamp]'),
      meter:!!board.querySelector('[data-em97-meter]'),leds:!!board.querySelector('[data-em97-leds]')},
    readout:q('#dataPanel')?.textContent?.replace(/\s+/g,' ').slice(0,160)||'',
    status:q('#status')?.textContent?.slice(0,220)||'',
    card:q('[data-e85-card]')?.textContent?.replace(/\s+/g,' ').slice(0,220)||'',
    guess:q('#dataPanel')?.textContent?.includes('先猜')||false,
    records:document.querySelectorAll('#dataPanel tr').length};});
await p.goto(f('物理-电与磁.html')+'?exp=handGenerator');await p.waitForTimeout(560);
console.log('=== 进课 ===');console.log(JSON.stringify(await snap(),null,1));
console.log('\n=== 换负载到电流计 ===');
await p.selectOption('#controls select[data-key="load"]','meter');await p.waitForTimeout(200);
console.log(JSON.stringify(await snap(),null,1));
console.log('\n=== 换转速到快 ===');
await p.selectOption('#controls select[data-key="speed"]','fast');await p.waitForTimeout(200);
console.log(JSON.stringify(await snap(),null,1));
console.log('\n=== 点开始实验后逐帧 ===');
await p.click('#motionBtn');
for(const t of [300,700,1200,2600]){await p.waitForTimeout(t===300?300:t-[300,700,1200][ [300,700,1200,2600].indexOf(t)-1 ]||0);
  const x=await p.evaluate(()=>({angle:document.querySelector('[data-em97-coil-angle]')?.getAttribute('data-em97-coil-angle'),
    cur:document.querySelector('#dataPanel')?.textContent?.match(/此刻电流[^0-9\-]*(-?[\d.]+)/)?.[1]||'',
    motion:document.querySelector('#motionBtn')?.textContent?.trim()}));
  console.log(' t='+t,JSON.stringify(x));}
console.log('\n页面错误',errs.length,errs.slice(0,3));
await b.close();})();
