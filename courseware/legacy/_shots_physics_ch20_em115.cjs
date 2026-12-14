/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十五节截图证据脚本（第一百一十七节等价迁移）。
 * 改前 15 张 e115-*.png 保留作对照：右栏深色观察栏高近 2000px、右手定则在 y=948、三条下拉。
 * 改后拍 e117-*.png：右手定则白卡在「观察与记录」蓝卡正下方、右栏只做中学三步、三条进度条各档。 */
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
  const shot=async name=>{const fp=path.join(dir,'e117-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(230)};

  await open(topic+'?exp=oersted');await shot('01-observation-with-rule-card');
  await slide('current',0.5);await shot('02-current-min');
  await slide('current',1.5);await shot('03-current-max');
  await slide('current',1);await slide('distance',0.6);await shot('04-distance-near');
  await slide('distance',1.4);await shot('05-distance-far');
  await slide('distance',1);await slide('needleSide',1);await shot('06-needle-above');
  await slide('needleSide',0);await pick('power','off');await shot('07-power-off');
  await pick('power','on');await pick('direction','south');await shot('08-reversed-south');
  await pick('showField','off');await shot('09-field-hidden');
  await open(topic+'?exp=oersted&current=1.3&distance=0.7&needleSide=1&power=off&direction=south');
  await shot('10-deeplink-numeric');
  await open(topic+'?exp=oersted&current=large&distance=near&needleSide=above');
  await shot('11-deeplink-legacy');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=oersted');await m.waitForTimeout(560);
  await m.screenshot({path:path.join(dir,'e117-12-mobile.png')});shots.push(path.join(dir,'e117-12-mobile.png'));
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close();})();
