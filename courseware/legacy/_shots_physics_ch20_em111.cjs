/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十一节截图证据：磁感线虚线＋标注、电动机三场景、电磁感应两场景、画面标注四档。 */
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
  const shot=async name=>{const fp=path.join(dir,'e111-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(540)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};

  await open(topic+'?exp=fieldDirection');await shot('00-bar-dashed');
  await pick('scene','horseshoe');await shot('01-horseshoe-dashed');
  await pick('scene','earth');await shot('02-earth-dashed');
  await open(topic+'?exp=oersted');await shot('03-oersted-device-field');
  await open(topic+'?exp=solenoidField');await shot('04-solenoid-field-dashed');
  await open(topic+'?exp=wireForce');await shot('05-wire-force-dashed');
  await pick('field','Sup');await shot('06-wire-force-flipped');
  await open(topic+'?exp=coilTwist');await shot('07-coil-twist-dashed');
  await open(topic+'?exp=handGenerator');await shot('08-hand-generator-dashed');
  await open(topic+'?exp=motorContinuous');await shot('09-motor-default');
  for(const s of ['wire','coil']){await pick('scene',s);await shot('10-motor-'+s);}
  await pick('scene','motor');
  for(const m of ['field','force','none']){await pick('marks',m);await shot('11-marks-'+m);}
  await pick('marks','all');
  await p.click('#em109Rec');await p.waitForTimeout(140);await shot('12-motor-record');
  await p.click('#em109NotesBtn');await p.waitForTimeout(140);await shot('13-notes');
  await open(topic+'?exp=inductionCondition');await shot('14-induction-cut');
  await pick('scene','magnet');await shot('15-induction-magnet');
  await pick('marks','field');await shot('16-induction-marks-field');
  await open(topic+'?exp=motorContinuous&scene=wire&marks=none');await shot('17-deep-link-restore');
  await open(topic+'?exp=electromagnet');await shot('18-other-lesson');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=inductionCondition&scene=magnet');await m.waitForTimeout(560);
  const fp=path.join(dir,'e111-19-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();})();
