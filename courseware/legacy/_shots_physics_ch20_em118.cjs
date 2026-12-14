/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十八节截图证据：参考作品表现层落地后的 19 张 e118-*.png。
 * 改前对照见 _diag_118_gap.cjs 的 shots/e118-ref-overview.png 与改前诊断输出。 */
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
  const shot=async name=>{const fp=path.join(dir,'e118-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(220)};
  const clickNeedle=async k=>{
    const bb=await p.locator('[data-em118-needle="'+k+'"] circle').first().boundingBox();
    await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(220)};

  await open(topic+'?exp=solenoidField');await shot('01-default-overview');
  await slide('turns',6);await shot('02-turns-6');
  await slide('turns',18);await shot('03-turns-18');
  await slide('turns',8);await slide('currentLevel',0.5);await shot('04-current-min');
  await slide('currentLevel',1.5);await shot('05-current-max');
  await slide('currentLevel',1);await pick('power','off');await shot('06-power-off');
  await pick('power','on');await pick('current','cw');await shot('07-reversed-cw');
  await pick('core','iron');await shot('08-iron-core');
  await pick('core','air');await pick('current','ccw');
  await pick('marks','field');await shot('09-marks-field');
  await pick('marks','current');await shot('10-marks-current');
  await pick('marks','none');await shot('11-marks-none');
  await pick('marks','all');await clickNeedle('right');await shot('12-click-right');
  await clickNeedle('above');await shot('13-click-above');
  await open(topic+'?exp=solenoidField&turns=16&currentLevel=1.3&power=off&core=iron&current=cw&marks=field&probeKey=inside');
  await shot('14-deeplink-numeric');
  await open(topic+'?exp=solenoidField&turns=16&currentLevel=large');await shot('15-deeplink-legacy');
  /* 强弱三态对照：较弱（4 条虚线、1 格）／较强（12 条虚线、3 格）／断电（0 条、0 格）；
   * 第一百一十九节起，疏密由条数承担，最外圈范围三档不变，见 shots/e119-zoom-lines-*.png。 */
  await open(topic+'?exp=solenoidField&currentLevel=0.5&turns=6&core=air');await shot('17-strength-weak');
  await open(topic+'?exp=solenoidField&currentLevel=1.5&turns=18&core=iron');await shot('18-strength-strong');
  await open(topic+'?exp=solenoidField&power=off');await shot('19-strength-off');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=solenoidField');await m.waitForTimeout(560);
  await m.screenshot({path:path.join(dir,'e118-16-mobile.png')});shots.push(path.join(dir,'e118-16-mobile.png'));
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close();})();
