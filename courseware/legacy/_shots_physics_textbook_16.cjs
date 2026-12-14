/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 19条中的前16条统一视觉验收：噪声 + 第127节15课。
 * 桌面、390px窄屏、设备像素比2均通过真实点击产生画面；不用CSS放大冒充高清。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const HERE=__PROJECT_DIR__,OUT=path.join(HERE,'shots');
const url=(file,k)=>pathToFileURL(path.join(HERE,file)).href+'?exp='+k;
const CASES=[
 {k:'plasticBagWater',async act(p,h){await h.hit('melt');await h.done()}},
 {k:'sideHoleJets',async act(p,h){await h.raw('flow');await p.waitForTimeout(500)}},
 {k:'magdeburg',async act(p,h){for(let i=0;i<9;i++){await h.hit('pump');await h.done()}await h.drag('pull',6,0);await h.hit('vent');await h.done();await h.drag('pull',12,0)}},
 {k:'suctionCup',async act(p,h){await h.hit('weight');await h.hit('pierce');await h.done()}},
 {k:'testTubeRise',async act(p,h){await h.drag('depth',0,9);await h.hit('invert');await h.done();await h.hit('release');await h.done()}},
 {k:'bottleCollapse',async act(p,h){await h.hit('hotCup');await h.done();await h.hit('pour');await h.done();await h.hit('cap');await h.done();await h.hit('cool');await h.done()}},
 {k:'paperBlow',async act(p,h){await h.hit('blow');await h.done()}},
 {k:'funnelPingpong',async act(p,h){await h.hit('blow');await h.hit('blow');await h.hit('hand');await h.done()}},
 {k:'wingLift',async act(p,h){await h.hit('wind');await h.done();await h.drag('angle',0,-24);await h.done()}},
 {k:'boatsSpray',async act(p,h){await h.drag('boatA',-46,0);await h.hit('spray');await h.done()}},
 {k:'inkDiffusion',async act(p,h){await h.hit('diffuse');await h.done()}},
 {k:'leadBond',async act(p,h){await h.hit('scrape');await h.hit('press');await h.hit('load');await h.done()}},
 {k:'compressionIgnition',async act(p,h){await h.hit('compress');await h.done()}},
 {k:'airExpansionWork',async act(p,h){await h.hit('pump');await h.done();await h.hit('pump');await h.done();await h.hit('release');await h.done()}},
 {k:'sensorSpecificHeat',file:'物理-内能.html',async act(p,h){await h.hit('record');await h.raw('heat');await p.waitForTimeout(6500)}}
];
let errors=0,mobileBad=[],overlaps=[];const made=[];
async function helpers(p){
 const raw=async id=>{const pad=p.locator('#board [data-f127-hit="'+id+'"] > rect').first();
  if(await pad.count())await pad.click(id==='pull'?{position:{x:35,y:35}}:undefined);
  else await p.locator('#board [data-f127-hit="'+id+'"]').first().click();await p.waitForTimeout(40)};
 return {raw,hit:async id=>{await raw(id);const speed=p.locator('#motionSpeed [data-motion-speed="30"]');
  if(await speed.isVisible().catch(()=>false))await speed.click()},
  done:async()=>{await p.waitForFunction(()=>labMotion.done,undefined,{timeout:7000})},
  step:async s=>{await p.locator('#board [data-e85-step="'+s+'"]').click();await p.waitForTimeout(50)},
  drag:async(id,dx,dy)=>{
   const target=p.locator('#board [data-f127-drag="'+id+'"]').first(),box=await target.boundingBox(),board=await p.locator('#board').boundingBox();
   if(!box||!board)throw new Error('拖拽目标不可见：'+id);
   await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
   await p.mouse.move(box.x+box.width/2+dx*board.width/960,box.y+box.height/2+dy*board.height/600,{steps:12});
   await p.mouse.up();await p.waitForTimeout(80);
  }};
}
async function run127(p,C){await p.goto(url(C.file||'力学实验台.html',C.k));await p.waitForTimeout(180);await C.act(p,await helpers(p));await p.waitForTimeout(60);
 if(await p.locator('#toast.on').count()){await p.waitForFunction(()=>!document.querySelector('#toast')?.classList.contains('on'),undefined,{timeout:3000});await p.waitForTimeout(300)}}
async function runNoise(p,source){await p.goto(url('声学实验台.html','noiseWave'));await p.waitForTimeout(250);
 await p.locator('#board [data-noise-hit="'+source+'"] [data-noise-hit-pad]').click();await p.waitForTimeout(120)}
async function shot(p,name,selector){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(40);const file=name+'.png';
 if(selector)await p.locator(selector).screenshot({path:path.join(OUT,file)});else await p.screenshot({path:path.join(OUT,file),fullPage:true});made.push(file)}
async function scan(p,name){const bad=await p.evaluate(()=>{
 const a=[...document.querySelectorAll('#board text')].map(n=>{let b;try{b=n.getBBox()}catch(e){return null}
  return {t:(n.textContent||'').trim(),x:b.x,y:b.y,w:b.width,h:b.height}}).filter(x=>x&&x.t),out=[];
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const x=a[i],y=a[j],w=Math.min(x.x+x.w,y.x+y.w)-Math.max(x.x,y.x),h=Math.min(x.y+x.h,y.y+y.h)-Math.max(x.y,y.y);
  if(w>2&&h>2)out.push(x.t+' × '+y.t+' ('+w.toFixed(1)+'×'+h.toFixed(1)+')')}return out});
 if(bad.length)overlaps.push(name+': '+bad.join(' | '))}
async function mobileCheck(p,name){const m=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
 board:document.querySelector('#board')?.getBoundingClientRect().width||0,exp:typeof state==='undefined'?'':state.exp}));
 if(m.overflow>1||m.board<=0)mobileBad.push(name+': '+JSON.stringify(m))}
(async()=>{
 const b=await chromium.launch();
 const desktop=await b.newPage({viewport:{width:1440,height:1050}});desktop.on('pageerror',()=>errors++);desktop.on('console',m=>{if(m.type()==='error')errors++});
 await runNoise(desktop,'fork');await shot(desktop,'e124-noise-01-fork');await scan(desktop,'noise fork');
 await runNoise(desktop,'scrape');await shot(desktop,'e124-noise-02-scrape');await scan(desktop,'noise scrape');
 for(let i=0;i<CASES.length;i++){const C=CASES[i];await run127(desktop,C);const name='e127-'+String(i+1).padStart(2,'0')+'-'+C.k;await shot(desktop,name);await scan(desktop,C.k);console.log('DESKTOP',C.k)}
 const mobile=await b.newPage({viewport:{width:390,height:844}});mobile.on('pageerror',()=>errors++);mobile.on('console',m=>{if(m.type()==='error')errors++});
 await runNoise(mobile,'scrape');await shot(mobile,'e124-noise-mobile');await mobileCheck(mobile,'noiseWave');
 for(const C of CASES){await run127(mobile,C);await shot(mobile,'e127-mobile-'+C.k);await mobileCheck(mobile,C.k);console.log('MOBILE',C.k)}
 const zoom=await b.newPage({viewport:{width:1440,height:1050},deviceScaleFactor:2});zoom.on('pageerror',()=>errors++);zoom.on('console',m=>{if(m.type()==='error')errors++});
 await runNoise(zoom,'scrape');await shot(zoom,'e124-noise-zoom','#board');
 for(const C of CASES){await run127(zoom,C);await shot(zoom,'e127-zoom-'+C.k,'#board');console.log('ZOOM',C.k)}
 const hashes=new Map(),dups=[];for(const n of made){const h=crypto.createHash('md5').update(fs.readFileSync(path.join(OUT,n))).digest('hex');
  if(hashes.has(h))dups.push(hashes.get(h)+' = '+n);else hashes.set(h,n)}
 console.log('SHOTS',made.length,'UNIQUE',hashes.size,'DUPLICATES',JSON.stringify(dups));
 console.log('OVERLAPS',overlaps.length);overlaps.forEach(x=>console.log('OVERLAP',x));
 console.log('MOBILE_BAD',mobileBad.length);mobileBad.forEach(x=>console.log('MOBILE',x));
 console.log('PAGE_ERRORS',errors);await b.close();
 process.exitCode=(errors||dups.length||overlaps.length||mobileBad.length||made.length!==49)?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
