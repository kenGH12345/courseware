/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十四节改后逐格实证：参考作品表现有没有真进画面、真人拖摇柄与控件是否还联动。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),board=q('#board'),g=k=>board.querySelector('[data-em113-'+k+']');
  const ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s);
  const hit=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].b,c=ts[j].b;
    const w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
      h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
    if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s+' ('+w.toFixed(1)+'×'+h.toFixed(1)+')');}
  const plates=[...board.querySelectorAll('[data-em114-pole-plate]')].map(x=>x.getAttribute('data-em114-pole-plate'));
  const coil=q('[data-em114-coil]');
  return {exp:state.exp,p:{...state.p},
    coilAngle:+q('[data-em97-coil-angle]')?.getAttribute('data-em97-coil-angle'),
    crank:+q('[data-em113-crank]')?.getAttribute('data-em113-crank'),
    dir:+q('[data-em113-dir]')?.getAttribute('data-em113-dir'),
    chainOn:+g('chain')?.getAttribute('data-em113-chain-on'),
    traceN:+g('trace')?.getAttribute('data-em113-trace-n'),
    fieldLines:board.querySelectorAll('[data-em111-field-line]').length,
    fieldArrows:board.querySelectorAll('[data-em111-field] polygon').length,
    fieldDir:[...board.querySelectorAll('[data-em111-dir]')].map(x=>x.getAttribute('data-em111-dir'))[0],
    plates,coilPath:coil?coil.querySelector('path')?.getAttribute('d'):null,
    sides:!!q('[data-em114-sides]'),paper:!!q('[data-em114-paper]'),
    hit,texts:ts.map(x=>x.s),
    handle:(()=>{const c=q('[data-em113-handle]');return c?[+c.getAttribute('cx'),+c.getAttribute('cy')]:null})(),
    lamp:!!board.querySelector('[data-em97-lamp]'),meter:!!board.querySelector('[data-em97-meter]'),
    leds:!!board.querySelector('[data-em97-leds]'),
    read:q('#em113Read')?.textContent?.trim()||'',status:q('#status')?.textContent?.slice(0,90)||''};
});
const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
const at=(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
  q.x=x;q.y=y;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},[x,y]);
const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};
const show=(t,x)=>console.log('\n=== '+t+' ===\n'+JSON.stringify(x,null,1));
await open(f('物理-电与磁.html')+'?exp=handGenerator');show('进课',await snap());
console.log('\n=== 真人拖摇柄（新位置 312,428 半径 40）===');
const a=await at(352,428);await p.mouse.move(a.x,a.y);await p.mouse.down();
for(const [x,y] of [[332,392],[312,388],[280,400]]){
  const c=await at(x,y);await p.mouse.move(c.x,c.y,{steps:6});await p.waitForTimeout(70);
  const q=await snap();console.log(' 拖中',JSON.stringify({crank:q.crank,angle:q.coilAngle,dir:q.dir,chain:q.chainOn,trace:q.traceN,handle:q.handle,coilPath:q.coilPath}));}
await p.mouse.up();await p.waitForTimeout(180);show('松手',await snap());
await p.click('#em113FreezeMax');await p.waitForTimeout(180);show('定格电流最大',await snap());
await pick('pole','Sup');show('对调磁极',await snap());
await pick('step','meter');show('步骤②',await snap());
await pick('step','leds');show('步骤③',await snap());
console.log('\n页面错误',errs.length,errs.slice(0,4));
await b.close();})();
