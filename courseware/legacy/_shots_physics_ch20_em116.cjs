/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十六节截图证据：3D 磁极箱／透视铜线圈／顶视小窗／拖角度／四档标注／甲乙丙各状态。 */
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
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message())});
  const shot=async name=>{const fp=path.join(dir,'e116-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};

  await open(topic+'?exp=coilTwist');await shot('01-3d-default-a');
  await open(topic+'?exp=coilTwist&angle=0');await shot('02-angle-0-coil-flat');
  await open(topic+'?exp=coilTwist&angle=45');await shot('03-angle-45-perspective');
  /* 手动角 90° 与教材静止帧同形，配「只看受力与电流」档才是独立的一张证据。 */
  await open(topic+'?exp=coilTwist&angle=90&marks=force');await shot('04-angle-90-force');
  await open(topic+'?exp=coilTwist&angle=135');await shot('05-angle-135-over');
  await open(topic+'?exp=coilTwist');await pick('start','b');await shot('06-position-b');
  await pick('start','c');await shot('07-position-c');
  await pick('power','off');await shot('08-power-off');
  await pick('power','on');await pick('start','a');
  for(const m of ['field','force','none','all']){await pick('marks',m);await shot('09-marks-'+m)}
  /* 真人拖橙色把手与回位按钮 */
  const h=await p.locator('[data-em116-hit]').boundingBox();
  await p.mouse.move(h.x+h.width/2,h.y+h.height/2);await p.mouse.down();
  await p.mouse.move(h.x+h.width/2+110,h.y+h.height/2);await p.waitForTimeout(220);
  await shot('10-drag-125');await p.mouse.up();
  await p.click('#em116Back');await p.waitForTimeout(240);await shot('11-back-to-textbook');
  /* 播放中的连续帧 */
  await p.click('#motionBtn');await p.waitForTimeout(420);await shot('12-playing');
  await p.waitForTimeout(900);await shot('13-playing-later');
  /* 深链与反例课 */
  await open(topic+'?exp=coilTwist&start=c&marks=field&angle=45');await shot('14-deeplink');
  await open(topic+'?exp=wireForce');await shot('15-other-lesson');
  /* 2 倍局部放大：3D 主画板与顶视/状态卡 */
  const z=await ctx.newPage();await z.setViewportSize({width:1440,height:1050});
  await z.goto(topic+'?exp=coilTwist&angle=45');await z.waitForTimeout(620);
  await z.screenshot({path:path.join(dir,'e116-zoom-16-stage.png'),clip:{x:20,y:280,width:490,height:400}});
  shots.push(path.join(dir,'e116-zoom-16-stage.png'));
  await z.screenshot({path:path.join(dir,'e116-zoom-17-top-note.png'),clip:{x:470,y:280,width:180,height:380}});
  shots.push(path.join(dir,'e116-zoom-17-top-note.png'));
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  await b.close();})();
