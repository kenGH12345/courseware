/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十五节改前清点：20.4《通电线圈在磁场中扭转》对照用户给的「通电线圈在磁场中的扭动实验」。 */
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
    controls:[...document.querySelectorAll('#controls select')].map(s=>({k:s.dataset.key,v:s.value})),
    body:(board.innerHTML||'').slice(0,0),
    anchors:{coil:!!board.querySelector('[data-em97-coil]'),force:+board.querySelector('[data-em109-force]')?.getAttribute('data-em109-force'),
      fieldLines:board.querySelectorAll('[data-em111-field-line]').length,
      fieldArrows:board.querySelectorAll('[data-em111-field] polygon').length,
      magnet:!!board.querySelector('[data-em97-horseshoe]'),
      topView:!!board.querySelector('[data-em115-top]'),twist3d:!!board.querySelector('[data-em115-coil]'),
      current:!!board.querySelector('[data-em115-current]'),turn:!!board.querySelector('[data-em115-turn]')},
    texts:[...board.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(Boolean).slice(0,40),
    status:q('#status')?.textContent?.slice(0,160)||'',
    card:q('[data-e85-card]')?.textContent?.replace(/\s+/g,' ').slice(0,170)||''};});
const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
await open(f('物理-电与磁.html')+'?exp=coilTwist');console.log('=== 进课 ===');console.log(JSON.stringify(await snap(),null,1));
for(const s of ['b','c']){
  await p.selectOption('#controls select[data-key="start"]',s);await p.waitForTimeout(220);
  console.log('\n=== 位置 '+s+' ===');console.log(JSON.stringify(await snap(),null,1));}
console.log('\n=== 点开始实验逐帧 ===');await p.click('#motionBtn');
for(const t of [400,900,1600]){await p.waitForTimeout(t===400?400:t===900?500:700);
  console.log(' t='+t,JSON.stringify(await p.evaluate(()=>({angle:document.querySelector('[data-em97-coil-angle]')?.getAttribute('data-em97-coil-angle'),
    force:document.querySelector('[data-em109-force]')?.getAttribute('data-em109-force')}))));}
console.log('\n页面错误',errs.length,errs.slice(0,3));
await b.close();})();
