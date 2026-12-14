/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零八节截图证据：先猜 → 自动连播四段 → 播完能记 → 再播／回看。
 * 统一拍首屏视口（第一百零六节放大复核修正），每次截图前回到页顶。 */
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
  const shot=async name=>{const fp=path.join(dir,'e108-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(80);
    await p.screenshot({path:fp});shots.push(fp)};
  await p.goto(topic+'?exp=emWaveTxRx');await p.waitForTimeout(600);
  await shot('00-before-guess');
  /* 只点先猜选项，之后一次播放按钮都不点 */
  await p.evaluate(()=>{const x=document.querySelector('input[type=radio][name^="g-"]');if(x)x.click()});
  await p.waitForTimeout(500);await shot('01-guessed-auto');
  await p.waitForTimeout(2000);await shot('02-auto-tx');
  await p.waitForTimeout(1800);await shot('03-auto-rx');
  await p.waitForTimeout(1800);await shot('04-auto-out');
  await p.waitForTimeout(2200);await shot('05-chain-settled');
  await p.click('#labRec');await p.waitForTimeout(280);await shot('06-record-ok');
  await p.click('#i107PlayBtn');await p.waitForTimeout(700);await shot('07-replay');
  await p.selectOption('#controls select[data-key="step"]','rx');await p.waitForTimeout(300);
  await shot('08-back-to-rx');
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(440);await shot('09-other-lesson');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=emWaveTxRx');await m.waitForTimeout(500);
  const fp=path.join(dir,'e108-10-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();
})();
