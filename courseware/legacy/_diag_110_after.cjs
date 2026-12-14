/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十节改后实证：三场景 + 奥斯特四件事（拖磁针／两场景／显示复选／比较记录）。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const URL_=f('物理-电与磁.html');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const probe=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),g=q('#board [data-em97-scene]');
  return {exp:state.exp,scene:g?.getAttribute('data-em110-scene'),
    device:g?.getAttribute('data-em110-device'),geomag:g?.getAttribute('data-em110-geomag'),
    showField:g?.getAttribute('data-em110-show-field'),
    px:q('#board [data-em109-probe-x]')?.getAttribute('data-em109-probe-x'),
    py:q('#board [data-em109-probe-y]')?.getAttribute('data-em109-probe-y'),
    devPx:g?.getAttribute('data-em110-probe-x'),devPy:g?.getAttribute('data-em110-probe-y'),
    lines:q('#board [data-em109-lines]')?.getAttribute('data-em109-lines-n'),
    grid:q('#board [data-em109-grid]')?.getAttribute('data-em109-grid-n'),
    hit:!!q('#board [data-em109-hit]'),
    horseshoe:!!q('[data-em110-scene="horseshoe"]'),earth:!!q('[data-em110-scene="earth"]'),
    deviceArrow:!!q('[data-em110-device="1"]'),
    x:q('#em109X')?.textContent,y:q('#em109Y')?.textContent,a:q('#em109Angle')?.textContent,
    box:q('#em109PlayBox')?.style.display,
    rec:window.__EM109__?.state().records.slice(),
    status:q('#status')?.textContent||'',body:q('#board')?.textContent||''};});
const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};

console.log('=== A. 20.1 三场景 ===');
for(const s of ['bar','horseshoe','earth']){
  await open(URL_+'?exp=fieldDirection&scene='+s);const x=await probe();
  console.log(s,JSON.stringify({scene:x.scene,lines:x.lines,px:x.px,py:x.py,a:x.a,x:x.x,y:x.y,
    horseshoe:x.horseshoe,earth:x.earth,status:x.status.slice(-46)}));}
console.log('=== B. 蹄形/地磁场景里拖探针仍同源 ===');
await open(URL_+'?exp=fieldDirection&scene=horseshoe');
await p.evaluate(()=>window.__EM109__.setProbe(1.2,0.3));await p.waitForTimeout(200);
console.log('horseshoe drag',JSON.stringify(await probe()).slice(0,420));
console.log('=== C. 奥斯特：两装置场景 ===');
for(const d of ['wire','solenoid']){
  await open(URL_+'?exp=oersted&device='+d);const x=await probe();
  console.log(d,JSON.stringify({device:x.device,geomag:x.geomag,showField:x.showField,
    devPx:x.devPx,devPy:x.devPy,a:x.a,hit:x.hit,deviceArrow:x.deviceArrow,
    body:x.body.slice(0,120)}));}
console.log('=== D. 拖磁针 + 显示复选 ===');
await open(URL_+'?exp=oersted&device=wire');
await p.evaluate(()=>window.__EM109__.setProbe(0.6,1.2));await p.waitForTimeout(180);
console.log('drag',JSON.stringify({devPx:(await probe()).devPx,devPy:(await probe()).devPy,
  x:(await probe()).x,y:(await probe()).y,a:(await probe()).a}));
for(const g of ['off','on']){await p.selectOption('#controls select[data-key="geomag"]',g);await p.waitForTimeout(200);
  const x=await probe();console.log('geomag',g,JSON.stringify({geomag:x.geomag,a:x.a,deviceArrow:x.deviceArrow}));}
for(const s of ['off','on']){await p.selectOption('#controls select[data-key="showField"]',s);await p.waitForTimeout(200);
  const x=await probe();console.log('showField',s,JSON.stringify({showField:x.showField,body:x.body.includes('装置磁场方向')}));}
console.log('=== E. 比较记录：同一位置只改一个条件各记一次 ===');
await p.click('#em109Rec');await p.selectOption('#controls select[data-key="geomag"]','off');await p.waitForTimeout(200);
await p.click('#em109Rec');await p.waitForTimeout(120);
console.log('records',JSON.stringify((await probe()).rec));
console.log('=== F. 链接参数与还原 ===');
const link=await p.evaluate(()=>window.__EM109__.link());console.log('link',link);
await open(link);console.log('restored',JSON.stringify({exp:(await probe()).exp,device:(await probe()).device,
  geomag:(await probe()).geomag,showField:(await probe()).showField,
  x:(await probe()).x,y:(await probe()).y,a:(await probe()).a}));
console.log('=== G. 螺线管课同样可拖 ===');
await open(URL_+'?exp=solenoidField');
console.log('solenoidField',JSON.stringify({device:(await probe()).device,hit:(await probe()).hit,
  box:(await probe()).box,a:(await probe()).a}));
await p.evaluate(()=>window.__EM109__.setProbe(-0.8,-0.4));await p.waitForTimeout(180);
console.log('after drag',JSON.stringify({devPx:(await probe()).devPx,devPy:(await probe()).devPy,a:(await probe()).a}));
console.log('errs',errs.length,errs.slice(0,4));await b.close();})();
