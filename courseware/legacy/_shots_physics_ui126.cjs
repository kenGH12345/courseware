/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十六节截图证据：14 张 e126-*.png。
 * 全部走真人路径（点步骤标签 / 点步卡里的真按钮 / 点面板头重置），不直接改状态拍照。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const dir=path.join(__PROJECT_DIR__,'shots');if(!fs.existsSync(dir))fs.mkdirSync(dir);
const shots=[];let errs=[];
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
  const shot=async name=>{const fp=path.join(dir,'e126-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async(file,q)=>{await p.goto(f(file)+q);await p.waitForTimeout(480)};
  const step=async n=>{await p.click('#stepTab'+n);await p.waitForTimeout(160)};

  /* ① 声学「声音的传播需要介质」：截图 1 就是 ken哥 指的那两处 */
  await open('声学实验台.html','?exp=medium');await shot('01-acoustics-head-and-chain');
  await step(2);await shot('02-acoustics-step2-rec-buttons');
  await step(3);await shot('03-acoustics-step3-report-button');
  const chain=await p.$('#lessonChain [data-chain]');if(chain){await chain.click();await p.waitForTimeout(160)}
  await step(2);await p.click('#labRec');await p.waitForTimeout(220);await shot('04-acoustics-recorded');
  await p.click('#btnReset');await p.waitForTimeout(220);await shot('05-acoustics-after-reset');

  /* ② 光学「探究光的反射定律」：改前右栏整块没有做中学三步栏 */
  await open('光学实验台.html','?exp=reflect');await shot('06-optics-head-and-steps');
  await step(2);await p.click('#recBtn');await p.waitForTimeout(220);await shot('07-optics-recorded');
  await step(3);await shot('08-optics-step3-report-button');

  /* ③ 电路课本实验页：改前步骤条在画面下方 y=799，改后在面板左上角 y=165 */
  await open('串并联电路-实验台.html','?exp=meterDiscCompare');await shot('09-circuit-head-and-steps');
  await step(2);await shot('10-circuit-step2-rec-buttons');
  await step(3);await shot('11-circuit-step3-report-button');
  await open('串并联电路-实验台.html','?exp=chargeInteraction');await shot('12-circuit-another-lesson');

  /* ④ 力学系不退化对照 + 手机端 */
  await open('力学实验台.html','?exp=gravity');await step(2);await shot('13-mechanics-no-regression');
  const m=await b.newContext({viewport:{width:390,height:844}});
  const q=await m.newPage();q.on('pageerror',e=>errs.push(e.message));
  await q.goto(f('声学实验台.html')+'?exp=medium');await q.waitForTimeout(420);
  await q.screenshot({path:path.join(dir,'e126-14-narrow-acoustics.png')});
  shots.push(path.join(dir,'e126-14-narrow-acoustics.png'));

  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5)).size;
  console.log('截图 '+shots.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+errs.length);
  if(errs.length)console.log(errs.slice(0,5).join(' | '));
  await b.close();
  if(uniq!==shots.length||errs.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1)});
