/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零四节截图证据：① 碰一下 / 反复摩擦两档动画真的不一样；② 真空传播一进就有动画。 */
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
  const shot=async(name,full)=>{const fp=path.join(dir,'e104-'+name+'.png');
    await p.screenshot({path:fp,fullPage:!!full});shots.push(fp)};
  /* 21.1 第一课：只碰一次 → 反复摩擦 */
  await p.goto(topic+'?exp=emWaveGeneration');await p.waitForTimeout(450);
  await p.selectOption('#controls select[data-key="step"]','once');await p.waitForTimeout(230);
  await shot('00-once-static',true);
  await p.click('#motionBtn');await p.waitForTimeout(420);await shot('01-once-mid');
  await p.waitForTimeout(2900);await shot('02-once-settled');
  await p.selectOption('#controls select[data-key="step"]','rub');await p.waitForTimeout(230);
  await shot('03-rub-static');
  await p.click('#motionBtn');await p.waitForTimeout(300);await shot('04-rub-connected');
  await p.waitForTimeout(410);await shot('05-rub-broken');
  await p.waitForTimeout(2900);await shot('06-rub-settled');
  /* 21.1 第二课：默认就有呼叫、抽空再呼叫、动画过程、不呼叫反例 */
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(450);
  await shot('07-vacuum-entry',true);
  await p.selectOption('#controls select[data-key="step"]','vacuum');await p.waitForTimeout(230);
  await shot('08-vacuum-pumped');
  await p.click('#motionBtn');await p.waitForTimeout(800);await shot('09-vacuum-pumping');
  await p.waitForTimeout(2600);
  await p.selectOption('#controls select[data-key="call"]','off');await p.waitForTimeout(230);
  await shot('10-no-call-reverse');
  /* 零退化：连播五步按钮 + 手机视口 */
  await p.goto(topic+'?exp=emWaveGeneration');await p.waitForTimeout(420);
  await p.click('#i103PlayBtn');await p.waitForTimeout(3900);await shot('11-chain-play',true);
  await p.click('#i103PlayBtn');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=emWaveVacuum');await m.waitForTimeout(450);
  const fp=path.join(dir,'e104-12-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();
})();
