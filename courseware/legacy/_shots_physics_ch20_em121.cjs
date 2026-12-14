/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十一节截图证据：电磁感应条件实验同源表现优化后的 18 张 e121-*.png。
 * 改前对照见 _diag_121_gap.cjs 的 shots/e121-before-*.png。 */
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
  const shot=async name=>{const fp=path.join(dir,'e121-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(600)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(220)};

  await open(topic+'?exp=inductionCondition');await shot('01-default-paper-plates-trace-chain');
  await slide('drag',0.7);await shot('02-drag-right');
  await slide('drag',-0.7);await shot('03-drag-left');
  await slide('drag',0);await p.click('[data-em121-clear]');
  for(const [k,n] of [['r1',4],['r2',5],['r3',6],['r4',7],['r5',8],['r6',9],['r7',10]]){
    await p.click('[data-em121-row="'+k+'"]');await p.waitForTimeout(230);
    await shot(String(n).padStart(2,'0')+'-row-'+k);}
  await p.click('[data-em121-row="r2"]');await pick('pole','Sup');await shot('11-pole-flipped');
  await pick('marks','field');await shot('12-marks-field');
  await pick('marks','none');await shot('13-marks-none');
  await pick('marks','all');await pick('scene','magnet');await shot('14-scene-magnet-moves');
  await open(topic+'?exp=inductionCondition&row=r5');await shot('15-deeplink-row-r5');
  await open(topic+'?exp=inductionCondition&drag=0.6&motion=left');await shot('16-deeplink-drag-left');
  /* 同章另一课并排对照：同源的纸白台／磁极板／曲线／因果链，装置按各自教材画。 */
  await open(topic+'?exp=handGenerator');await shot('17-sibling-handGenerator');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=inductionCondition');await m.waitForTimeout(600);
  const fp=path.join(dir,'e121-18-mobile.png');
  await m.screenshot({path:fp});shots.push(fp);await m.close();
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close();})();
