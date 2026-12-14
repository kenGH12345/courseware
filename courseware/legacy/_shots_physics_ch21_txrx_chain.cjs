/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零七节截图证据：21.2 四段一条链、实物形象、动画在动、连播推进。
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
  const shot=async name=>{const fp=path.join(dir,'e107-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(80);
    await p.screenshot({path:fp});shots.push(fp)};
  await p.goto(topic+'?exp=emWaveTxRx');await p.waitForTimeout(430);
  /* 四段静态：链路一段段点亮 */
  for(const [i,s] of ['mic','tx','rx','out'].entries()){
    await p.selectOption('#controls select[data-key="step"]',s);await p.waitForTimeout(260);
    await shot('0'+i+'-step-'+s)}
  /* ② 发射过程三帧：波前推进、旋钮转、光点走 */
  await p.selectOption('#controls select[data-key="step"]','tx');await p.waitForTimeout(180);
  await p.click('#motionBtn');
  await p.waitForTimeout(620);await shot('04-tx-flow-a');
  await p.waitForTimeout(1000);await shot('05-tx-flow-b');
  await p.waitForTimeout(1000);await shot('06-tx-flow-c');
  /* ④ 出声：扬声器纸盆在振 */
  await p.selectOption('#controls select[data-key="step"]','out');await p.waitForTimeout(180);
  await p.click('#motionBtn');await p.waitForTimeout(1000);await shot('07-out-speaker');
  /* 调制挡 + 高频档：屏上波形跟着变，实物仍在 */
  await p.selectOption('#controls select[data-key="band"]','high');
  await p.selectOption('#controls select[data-key="wave"]','modulated');await p.waitForTimeout(300);
  await shot('08-modulated-high');
  /* 连播中途与末尾 */
  await p.click('#i107PlayBtn');await p.waitForTimeout(4400);await shot('09-chain-mid');
  await p.waitForTimeout(3200);await shot('10-chain-end');
  /* 别的课不串 */
  await p.goto(topic+'?exp=emWaveVacuum');await p.waitForTimeout(420);await shot('11-other-lesson');
  /* 手机窄屏 */
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=emWaveTxRx');await m.waitForTimeout(450);
  await m.selectOption('#controls select[data-key="step"]','rx');await m.waitForTimeout(300);
  const fp=path.join(dir,'e107-12-mobile.png');await m.screenshot({path:fp,fullPage:false});shots.push(fp);
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  shots.forEach(x=>console.log(' ',path.basename(x)));
  if(errs.length)console.log(errs.slice(0,4));
  await b.close();
})();
