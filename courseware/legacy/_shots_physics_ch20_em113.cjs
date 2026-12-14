/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十三节截图证据：可拖摇柄、正负曲线、五段因果链、定格、教材三负载、对照条件、手机。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const topic=f('物理-电与磁.html');
const dir=path.join(__PROJECT_DIR__,'shots');if(!fs.existsSync(dir))fs.mkdirSync(dir);
const shots=[];let errs=[];
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
  const shot=async name=>{const fp=path.join(dir,'e113-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(540)};
  const at=(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
    q.x=x;q.y=y;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},[x,y]);
  const drag=async(pts)=>{const a=await at(pts[0][0],pts[0][1]);await p.mouse.move(a.x,a.y);await p.mouse.down();
    for(let i=1;i<pts.length;i++){const c=await at(pts[i][0],pts[i][1]);await p.mouse.move(c.x,c.y,{steps:7});await p.waitForTimeout(55)}
    await p.mouse.up();await p.waitForTimeout(160)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};

  await open(topic+'?exp=handGenerator');await shot('01-idle-zero');
  /* 按住橙柄停在 90° 看「正在摇」的中间帧。 */
  const a=await at(352,428);await p.mouse.move(a.x,a.y);await p.mouse.down();
  for(const [x,y] of [[332,392],[312,388]]){const c=await at(x,y);await p.mouse.move(c.x,c.y,{steps:7});await p.waitForTimeout(70)}
  await shot('02-crank-holding');await p.mouse.up();
  await drag([[352,428],[312,388],[272,428],[312,468],[352,428]]);await shot('03-wave-after-drag');
  await p.click('#em113FreezeZero');await p.waitForTimeout(150);await shot('04-freeze-zero');
  await p.click('#em113FreezeMax');await p.waitForTimeout(150);await shot('05-freeze-max-chain');
  await p.click('#em113Clear');await p.waitForTimeout(180);await shot('06-curve-cleared');
  await pick('step','meter');await drag([[352,428],[312,388],[272,428],[312,468]]);await shot('07-step2-meter');
  await pick('step','leds');await shot('08-step3-leds');
  await pick('closed','open');await p.click('#motionBtn');await p.waitForTimeout(700);await shot('09-open-switch');
  await pick('closed','closed');await pick('pole','Sup');await shot('10-pole-flipped');
  await p.click('#motionBtn');await p.waitForTimeout(900);await shot('11-playing-wave');
  await pick('direction','ccw');await shot('12-reverse');
  await p.evaluate(()=>{const r=document.querySelector('#board').getBoundingClientRect();
    window.scrollTo(0,Math.max(0,r.top-30))});
  /* 局部放大：摇柄／曲线／因果链放在一张图里给人眼看。 */
  await p.screenshot({path:path.join(dir,'e113-zoom-13-board.png')});shots.push(path.join(dir,'e113-zoom-13-board.png'));
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=handGenerator');await m.waitForTimeout(540);
  await m.screenshot({path:path.join(dir,'e113-14-mobile.png')});shots.push(path.join(dir,'e113-14-mobile.png'));
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  await b.close();})();
