/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零五节截图证据：把「导线与正极的时断时续接触」画成开关符号，随通断拍开合。 */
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
  const shot=async(name,full)=>{const fp=path.join(dir,'e105-'+name+'.png');
    await p.screenshot({path:fp,fullPage:!!full});shots.push(fp)};
  const step=async(v,name,full)=>{await p.selectOption('#controls select[data-key="step"]',v);
    await p.waitForTimeout(220);await shot(name,full)};
  await p.goto(topic+'?exp=emWaveGeneration');await p.waitForTimeout(450);
  await shot('00-tune-switch-open',true);
  await step('once','01-once-switch-closed');
  await step('steady','02-steady-switch-closed');
  await step('rub','03-rub-static');
  await p.click('#motionBtn');await p.waitForTimeout(300);await shot('04-rub-switch-closed');
  await p.waitForTimeout(420);await shot('05-rub-switch-open');
  await p.waitForTimeout(2800);
  /* 全章对比与知识运用：外部证据回补写进第一环的「学完能用它解释」 */
  await p.click('[data-i102-toggle]');await p.waitForTimeout(260);await shot('06-chain-use',true);
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(420);
  await shot('07-other-lesson-reverse');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=emWaveGeneration');await m.waitForTimeout(450);
  const fp=path.join(dir,'e105-08-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();
})();
