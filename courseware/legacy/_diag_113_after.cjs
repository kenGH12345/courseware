/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十三节改后逐格实证：手摇发电机可拖摇柄、曲线、因果链、定格、四控件、教材步骤联动。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const snap=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),board=q('#board');
  const texts=[...board.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(Boolean);
  const g=k=>board.querySelector('[data-em113-'+k+']');
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls select')].map(s=>({k:s.dataset.key,v:s.value})),
    coil:+q('[data-em97-coil-angle]')?.getAttribute('data-em97-coil-angle'),
    crank:+q('[data-em113-crank]')?.getAttribute('data-em113-crank'),
    dir:+q('[data-em113-dir]')?.getAttribute('data-em113-dir'),
    closed:+q('[data-em113-closed]')?.getAttribute('data-em113-closed'),
    chainOn:+g('chain')?.getAttribute('data-em113-chain-on'),
    traceN:+g('trace')?.getAttribute('data-em113-trace-n'),
    traceLine:!!q('[data-em113-trace-line]'),
    handle:(()=>{const c=q('[data-em113-handle]');return c?[+c.getAttribute('cx'),+c.getAttribute('cy')]:null})(),
    fieldLines:board.querySelectorAll('[data-em111-field-line]').length,
    fieldLabels:texts.filter(t=>t.includes('磁感线（虚线，假想）')),
    arrows:board.querySelectorAll('[data-em97-arrow]').length,
    lamp:!!board.querySelector('[data-em97-lamp]'),meter:!!board.querySelector('[data-em97-meter]'),
    leds:!!board.querySelector('[data-em97-leds]'),
    read:q('#em113Read')?.textContent?.trim()||'',box:q('#em113Box')?.style.display,
    hint:q('#motionHint')?.textContent?.trim()||'',
    status:q('#status')?.textContent?.slice(0,200)||'',
    readout:q('#dataPanel')?.textContent?.replace(/\s+/g,' ').match(/此刻电流[^0-9\-]*(-?[\d.]+)/)?.[1]||'',
    e113:window.__EM113__?window.__EM113__.state():null,
    offset:JSON.stringify(state.labOffset&&state.labOffset[state.exp]||null)}});
const open=async u=>{await p.goto(u);await p.waitForTimeout(540)};
const at=(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
  q.x=x;q.y=y;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},[x,y]);
const drag=async(pts)=>{const a=await at(pts[0][0],pts[0][1]);await p.mouse.move(a.x,a.y);await p.mouse.down();
  for(let i=1;i<pts.length;i++){const c=await at(pts[i][0],pts[i][1]);await p.mouse.move(c.x,c.y,{steps:6})}
  await p.mouse.up();await p.waitForTimeout(150)};
const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};
const show=(t,x)=>console.log('\n=== '+t+' ===\n'+JSON.stringify(x,null,1));

await open(f('物理-电与磁.html')+'?exp=handGenerator');show('进课（静止）',await snap());
console.log('\n=== 真人拖摇柄：从右侧把橙柄顺时针拖一圈 ===');
await drag([[352,428],[312,388],[272,428],[312,468],[352,428]]);show('拖完',await snap());
console.log('\n=== 定格：电流为 0 ===');await p.click('#em113FreezeZero');await p.waitForTimeout(160);show('zero',await snap());
console.log('\n=== 定格：电流最大 ===');await p.click('#em113FreezeMax');await p.waitForTimeout(160);show('max',await snap());
console.log('\n=== 清空曲线 ===');await p.click('#em113Clear');await p.waitForTimeout(160);show('clear',await snap());
console.log('\n=== 断开开关 ===');await pick('closed','open');show('open',await snap());
console.log('\n=== 对调磁极 ===');await pick('pole','Sup');show('pole=Sup',await snap());
console.log('\n=== 反向摇动 ===');await pick('direction','ccw');show('ccw',await snap());
console.log('\n=== 教材步骤 ② 换灵敏电流计 ===');await pick('step','meter');show('step=meter',await snap());
console.log('\n=== 教材步骤 ③ 两个反向二极管 ===');await pick('step','leds');show('step=leds',await snap());
console.log('\n=== 自动播放采样 ===');await p.click('#motionBtn');await p.waitForTimeout(1500);show('playing',await snap());
console.log('\n=== 反例：换到 20.1 研究磁场的方向 ===');await open(f('物理-电与磁.html')+'?exp=fieldDirection');show('other',await snap());
console.log('\n页面错误',errs.length,errs.slice(0,4));
await b.close();})();
