/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十一节：SVG 文字盒子相压扫描（放大复核的自动化等价物）。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const URL_=f('物理-电与磁.html');
const SCAN=()=>{
  const b=document.querySelector('#board');if(!b)return [];
  const ts=[...b.querySelectorAll('text')].map(t=>{
    const r=t.getBBox();return {s:(t.textContent||'').trim(),x:r.x,y:r.y,w:r.width,h:r.height,
      cx:r.x+r.width/2,cy:r.y+r.height/2,fs:parseFloat(t.getAttribute('font-size')||'12')};
  }).filter(t=>t.s&&t.w>0&&t.h>0);
  const hits=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i],c=ts[j];
    const ox=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x);
    const oy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
    if(ox>1&&oy>1){
      const area=ox*oy,smaller=Math.min(a.w*a.h,c.w*c.h);
      if(area/smaller>0.10)hits.push({a:a.s,b:c.s,ox:+ox.toFixed(1),oy:+oy.toFixed(1),
        ratio:+(area/smaller).toFixed(2),ax:+a.x.toFixed(0),ay:+a.y.toFixed(0),cx:+c.x.toFixed(0),cy:+c.y.toFixed(0)});
    }
  }
  return hits;
};
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
const open=async u=>{await p.goto(u);await p.waitForTimeout(480)};
const cases=[
  ['fieldDirection',''],['fieldDirection','scene=horseshoe'],['fieldDirection','scene=earth'],
  ['oersted',''],['oersted','device=solenoid'],['solenoidField',''],
  ['wireForce',''],['wireForce','field=Sup'],['coilTwist',''],['handGenerator',''],
  ['motorContinuous',''],['motorContinuous','scene=wire'],['motorContinuous','scene=coil'],
  ['motorContinuous','scene=wire&marks=field'],['motorContinuous','scene=wire&marks=force'],
  ['motorContinuous','scene=wire&marks=none'],
  ['inductionCondition',''],['inductionCondition','scene=magnet'],
  ['inductionCondition','marks=field'],['inductionCondition','marks=force'],
  ['electromagnet','']
];
let all=0;
for(const [k,extra] of cases){
  await open(URL_+'?exp='+k+(extra?'&'+extra:''));
  const hits=await p.evaluate(SCAN);all+=hits.length;
  console.log((k+' '+extra).padEnd(46),hits.length?('相压 '+hits.length):'干净');
  for(const h of hits)console.log('   ',JSON.stringify(h));
}
console.log('=== 合计相压点 '+all+' ，页面错误 '+errs.length+' ===');
if(errs.length)console.log(errs.slice(0,5).join('\n'));
await b.close();})();
