/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十四节截图证据：顶部四颗页签统一去掉后的 16 张 e124-*.png。
 * 改前对照见 shots/e123-01-default-panel-head.png（顶部还挂着四颗圆角页签）。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');if(!fs.existsSync(dir))fs.mkdirSync(dir);
const shots=[];let errs=[];
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
  const shot=async name=>{const fp=path.join(dir,'e124-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(620)};

  /* ① 力学系交付：默认首屏、换实验、各主题单文件 */
  await open(f('物理-电与磁.html')+'?exp=solenoidField');await shot('01-electric-default-no-tabs');
  await open(f('物理-电与磁.html')+'?exp=motorContinuous');await shot('02-electric-motor-no-tabs');
  await open(f('力学实验台.html')+'?exp=gravity');await shot('03-main-gravity-no-tabs');
  await open(f('力学实验台.html')+'?exp=kinetic');await shot('04-main-kinetic-no-tabs');
  await open(f('力学-压强.html')+'?exp=fluidFlow');await shot('05-topic-pressure-no-tabs');
  await open(f('物理-长度与时间.html')+'?exp=rulerMeasure');await shot('06-topic-length-no-tabs');
  await open(f('物理-电磁波与通信.html')+'?exp=emWaveGeneration');await shot('07-topic-wave-no-tabs');
  /* ② 另外三套正式实验台课件，同一类页签也统一去掉 */
  await open(f('声学实验台.html'));await shot('08-acoustics-no-tabs');
  await open(f('光学实验台.html'));await shot('09-optics-no-tabs');
  await open(f('串并联电路-实验台.html'));await shot('10-circuit-no-tabs');
  /* ③ 页面还在，只是不再有按钮：由同一个切页入口打开 */
  await open(f('物理-电与磁.html')+'?exp=solenoidField');
  await p.evaluate(()=>switchView('build'));await p.waitForTimeout(300);await shot('11-build-page-still-there');
  await p.evaluate(()=>switchView('doc'));await p.waitForTimeout(260);await shot('12-doc-page-still-there');
  await p.evaluate(()=>switchView('quest'));await p.waitForTimeout(260);await shot('13-quest-page-still-there');
  await p.evaluate(()=>switchView('lab'));await p.waitForTimeout(260);
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);await shot('14-back-to-lab-switch-off');
  /* ④ 选课首页（本来就不显示页签）与手机端 */
  await open(f('力学实验台.html'));await shot('15-home-select-topic');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(f('物理-电与磁.html')+'?exp=solenoidField');await m.waitForTimeout(620);
  const fp=path.join(dir,'e124-16-mobile-no-tabs.png');await m.screenshot({path:fp});shots.push(fp);await m.close();
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close()})();
