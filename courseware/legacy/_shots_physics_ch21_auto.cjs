/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零六节截图证据：切状态即自动播、④反复摩擦一直播、按钮收起、一次性的播一次就停。
 * 放大复核修正：整页截图会把固定顶栏重复拼进页面中间，统一改拍首屏视口。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const topic=f('物理-电磁波与通信.html');
const dir=path.join(__PROJECT_DIR__,'shots');if(!fs.existsSync(dir))fs.mkdirSync(dir);
const shots=[];let errs=[];
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  const shot=async name=>{const fp=path.join(dir,'e106-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(80);
    await p.screenshot({path:fp});shots.push(fp)};
  await p.goto(topic+'?exp=emWaveGeneration');await p.waitForTimeout(430);
  /* 只切步骤、一次都不点开始 */
  await p.selectOption('#controls select[data-key="step"]','rub');
  await p.waitForTimeout(320);await shot('00-rub-auto-first');
  await p.waitForTimeout(900);await shot('01-rub-auto-second');
  await p.waitForTimeout(3800);await shot('02-rub-still-looping');
  await p.click('#labRec');await p.waitForTimeout(220);await shot('03-loop-record-ok');
  await p.selectOption('#controls select[data-key="step"]','once');
  await p.waitForTimeout(420);await shot('04-once-auto-once');
  await p.waitForTimeout(3300);await shot('05-once-settled');
  await p.selectOption('#controls select[data-key="step"]','steady');await p.waitForTimeout(260);
  await shot('06-steady-static');
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(420);
  await shot('07-other-lesson-manual');
  await p.goto(topic+'?exp=emWaveGeneration');await p.waitForTimeout(420);
  await p.click('#i103PlayBtn');await p.waitForTimeout(7400);await shot('08-chain-to-rub');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=emWaveGeneration');await m.waitForTimeout(450);
  await m.selectOption('#controls select[data-key="step"]','rub');await m.waitForTimeout(350);
  const fp=path.join(dir,'e106-09-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();
})();
