/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十四节截图证据：参考作品表现（双磁极板／水平虚线／立体线圈／摇柄轨迹）落地后的各状态。 */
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
  const shot=async name=>{const fp=path.join(dir,'e114-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
  const at=(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
    q.x=x;q.y=y;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},[x,y]);
  const drag=async(pts)=>{const a=await at(pts[0][0],pts[0][1]);await p.mouse.move(a.x,a.y);await p.mouse.down();
    for(let i=1;i<pts.length;i++){const c=await at(pts[i][0],pts[i][1]);await p.mouse.move(c.x,c.y,{steps:7});await p.waitForTimeout(55)}
    await p.mouse.up();await p.waitForTimeout(160)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};

  await open(topic+'?exp=handGenerator');await shot('01-idle-new-rig');
  const a=await at(352,428);await p.mouse.move(a.x,a.y);await p.mouse.down();
  for(const [x,y] of [[332,392],[312,388]]){const c=await at(x,y);await p.mouse.move(c.x,c.y,{steps:7});await p.waitForTimeout(70)}
  await shot('02-crank-holding-coil');await p.mouse.up();
  await drag([[352,428],[312,388],[272,428],[312,468],[352,428]]);await shot('03-wave-after-drag');
  await p.click('#em113FreezeZero');await p.waitForTimeout(160);await shot('04-freeze-zero');
  await p.click('#em113FreezeMax');await p.waitForTimeout(160);await shot('05-freeze-max');
  await pick('pole','Sup');await shot('06-pole-swapped');
  await pick('pole','Nup');await pick('step','meter');await shot('07-step2-meter');
  await pick('step','leds');await shot('08-step3-leds');
  await pick('closed','open');await p.click('#motionBtn');await p.waitForTimeout(800);await shot('09-open-switch');
  await pick('closed','closed');await pick('step','lamp');await p.click('#motionBtn');await p.waitForTimeout(900);await shot('10-playing');
  /* 2 倍局部放大：装置区与右栏曲线/因果链各一张，供肉眼复核。 */
  const z=await ctx.newPage();await z.setViewportSize({width:1440,height:1050});
  // 用同一 context 的 2 倍缩放页更清晰：直接对原页做 clip（deviceScaleFactor 由新 context 控制）
  await z.goto(topic+'?exp=handGenerator');await z.waitForTimeout(600);
  await z.click('#em113FreezeMax');await z.waitForTimeout(200);
  await z.screenshot({path:path.join(dir,'e114-zoom-11-rig.png'),clip:{x:20,y:280,width:640,height:420}});
  shots.push(path.join(dir,'e114-zoom-11-rig.png'));
  await z.screenshot({path:path.join(dir,'e114-zoom-12-right.png'),clip:{x:640,y:280,width:400,height:340}});
  shots.push(path.join(dir,'e114-zoom-12-right.png'));
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=handGenerator');await m.waitForTimeout(560);
  await m.screenshot({path:path.join(dir,'e114-13-mobile.png')});shots.push(path.join(dir,'e114-13-mobile.png'));
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  await b.close();})();
