/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十二节摸底：20.1 三个场景里「小磁针能不能直接拖」。真人界面逐格实测。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const URL_=f('物理-电与磁.html');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
const snap=()=>p.evaluate(()=>{
  const g=document.querySelector('[data-em97-probe]'),h=document.querySelector('[data-em109-hit]');
  const q=s=>document.querySelector(s);
  const st=window.__EM109__&&window.__EM109__.state();
  return {exp:state.exp,scene:state.p.scene,x:state.p.x,y:state.p.y,
    probeCx:g?.getAttribute('cx'),probeCy:g?.getAttribute('cy'),
    hitCx:h?.getAttribute('cx'),hitCy:h?.getAttribute('cy'),
    drag:st?.dragging,angle:window.__EM109__?.angleAt(),
    canProbe:window.__EM109__?.canProbe(),
    read:q('#em109ProbeRead')?.textContent?.trim()||'',
    box:q('#em109PlayBox')?.style.display,
    attrX:q('[data-em109-probe-x]')?.getAttribute('data-em109-probe-x'),
    attrY:q('[data-em109-probe-y]')?.getAttribute('data-em109-probe-y')};});
const open=async u=>{await p.goto(u);await p.waitForTimeout(520)};
const drag=async(from,to)=>{
  const bb=await p.evaluate(()=>{const s=document.querySelector('#board');const r=s.getBoundingClientRect();
    return {x:r.x,y:r.y,w:r.width,h:r.height};});
  // 画面坐标换算：needle 在 SVG 里的 (360+px*72, 300-py*72)，SVG 以 viewBox 缩放到 board
  const pt=await p.evaluate(([x,y])=>{
    const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
    q.x=360+x*72;q.y=300-y*72;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},from);
  const pt2=await p.evaluate(([x,y])=>{
    const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
    q.x=360+x*72;q.y=300-y*72;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},to);
  await p.mouse.move(pt.x,pt.y);await p.mouse.down();
  await p.mouse.move(pt2.x,pt2.y,{steps:8});await p.mouse.up();await p.waitForTimeout(200);
};
for(const sc of ['bar','horseshoe','earth']){
  await open(URL_+'?exp=fieldDirection&scene='+sc);
  const a=await snap();
  await drag([a.x,a.y],[1.4,-1.2]);
  const c=await snap();
  await drag([c.x,c.y],[-1.7,1.6]);
  const d=await snap();
  console.log('===',sc,'===');
  console.log(' 起',JSON.stringify(a));
  console.log(' 拖1',JSON.stringify(c));
  console.log(' 拖2',JSON.stringify(d));
  console.log(' 结论:',a.x===c.x&&a.y===c.y?'完全拖不动':'能拖');
}
console.log('页面错误',errs.length,errs.slice(0,3));
await b.close();})();
