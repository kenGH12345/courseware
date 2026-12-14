/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零二节截图证据：改前「换一课请回初中物理实验室」的孤岛 → 改后章内学习链。 */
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
  const shot=async(name,full)=>{const fp=path.join(dir,'e102-'+name+'.png');
    await p.screenshot({path:fp,fullPage:!!full});shots.push(fp)};
  const go=async k=>{await p.goto(topic+'?exp='+k);await p.waitForTimeout(420)};
  await go('emWaveGeneration');await shot('01-chain-first');
  await p.click('#labRec');await p.waitForTimeout(220);await shot('02-chain-first-recorded');
  await p.click('[data-i102-next]');await p.waitForTimeout(560);await shot('03-chain-second',true);
  await p.click('[data-i102-toggle]');await p.waitForTimeout(180);await shot('04-chain-table',true);
  await go('emWaveTxRx');await shot('05-chain-third');
  await go('waterLightGuide');await p.click('[data-i102-open-only]');await p.waitForTimeout(180);
  await shot('06-chain-last-use',true);
  await p.goto(topic);await p.waitForTimeout(420);await shot('07-no-deeplink-reverse');
  await p.goto(f('力学-浮力.html')+'?exp=weighBuoyancy');await p.waitForTimeout(420);
  await shot('08-other-chapter-reverse');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=emWaveVacuum');await m.waitForTimeout(420);
  const fp=path.join(dir,'e102-09-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();
})();
