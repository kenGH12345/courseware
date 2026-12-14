/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十节截图证据：三场景 + 奥斯特四件事。统一拍首屏视口，每次截图前回页顶。 */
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
  const shot=async name=>{const fp=path.join(dir,'e110-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};

  await open(topic+'?exp=fieldDirection');await shot('00-bar');
  for(const s of ['filings','needles']){
    await p.selectOption('#controls select[data-key="show"]',s);await p.waitForTimeout(220);
    await shot('01-bar-'+s);}
  await p.selectOption('#controls select[data-key="show"]','field');
  await p.selectOption('#controls select[data-key="scene"]','horseshoe');await p.waitForTimeout(260);
  await shot('02-horseshoe');
  await p.evaluate(()=>window.__EM109__.setProbe(1.2,0.3));await p.waitForTimeout(220);
  await shot('03-horseshoe-drag');
  await p.selectOption('#controls select[data-key="scene"]','earth');await p.waitForTimeout(260);
  await shot('04-earth');
  await p.selectOption('#controls select[data-key="show"]','needles');await p.waitForTimeout(220);
  await shot('05-earth-needles');
  await open(topic+'?exp=oersted&device=wire');await shot('06-oersted-wire');
  await p.selectOption('#controls select[data-key="device"]','solenoid');await p.waitForTimeout(260);
  await shot('07-oersted-solenoid');
  await p.selectOption('#controls select[data-key="device"]','wire');
  await p.selectOption('#controls select[data-key="direction"]','south');await p.waitForTimeout(220);
  await shot('08-oersted-reverse');
  await p.selectOption('#controls select[data-key="direction"]','north');
  await p.evaluate(()=>window.__EM109__.setProbe(0.6,1.2));await p.waitForTimeout(220);
  await shot('09-drag-needle');
  await p.selectOption('#controls select[data-key="geomag"]','off');await p.waitForTimeout(220);
  await shot('10-geomag-off');
  await p.selectOption('#controls select[data-key="showField"]','off');await p.waitForTimeout(220);
  await shot('11-showfield-off');
  await p.selectOption('#controls select[data-key="geomag"]','on');
  await p.selectOption('#controls select[data-key="showField"]','on');
  await p.click('#em109Rec');await p.selectOption('#controls select[data-key="geomag"]','off');
  await p.waitForTimeout(220);await p.click('#em109Rec');await p.waitForTimeout(160);
  await shot('12-compare-records');
  await p.click('#em109QuizBtn');await p.click('[data-em109-opt="0"]');await p.waitForTimeout(160);
  await shot('13-quiz');
  await p.click('#em109NotesBtn');await p.waitForTimeout(160);await shot('14-notes');
  await open(topic+'?exp=solenoidField');await shot('15-solenoid-field');
  await p.evaluate(()=>window.__EM109__.setProbe(-0.8,-0.4));await p.waitForTimeout(220);
  await shot('16-solenoid-drag');
  await open(topic+'?exp=inductionCondition');await shot('17-other-lesson');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=oersted&device=solenoid');await m.waitForTimeout(560);
  const fp=path.join(dir,'e110-18-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();})();
