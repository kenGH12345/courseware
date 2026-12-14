/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「优化1-5项」正式截图：清答案存量 / 报告证据组 / 三份单文件化课件首屏 /
 * 十课专属记录尺的第②步提示与真人路径。只点真实控件，不注入 records。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
const DIR=path.join(HERE,'shots');if(!fs.existsSync(DIR))fs.mkdirSync(DIR);
const shots=[],errs=[];
const md5=p=>crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');
async function shot(pg,name,fullPage=false){
  await pg.evaluate(()=>window.scrollTo(0,0));await pg.waitForTimeout(80);
  const fp=path.join(DIR,'o135-'+name+'.png');
  await pg.screenshot({path:fp,fullPage});shots.push(fp);
}
/* 报告在右栏下方，整页截图会被长画布挤到看不清；单独截报告区并滚动到它。 */
async function shotEl(pg,sel,name){
  const el=pg.locator(sel);await el.scrollIntoViewIfNeeded();await pg.waitForTimeout(100);
  const fp=path.join(DIR,'o135-'+name+'.png');
  await el.screenshot({path:fp});shots.push(fp);
}
(async()=>{
  const b=await chromium.launch();
  const d=await b.newPage({viewport:{width:1440,height:950}});
  d.on('pageerror',e=>errs.push('desktop: '+e.message));
  /* 1. 三套课件清答案存量：结果行 / 图表标题 / 首屏状态 */
  await d.goto(file('声学实验台.html')+'?exp=pitch');await d.waitForTimeout(200);
  await d.click('#stepTab2');await d.waitForTimeout(100);
  for(const v of [12,20]){
    await d.locator('#cL').evaluate((n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))},v);
    await d.waitForTimeout(100);await d.click('#stepTab2');await d.waitForTimeout(100);
    await d.click('#labRec');await d.waitForTimeout(130);
  }
  await shot(d,'acoustics-pitch-result');
  await d.goto(file('光学实验台.html')+'?exp=reflect');await d.waitForTimeout(200);
  await shot(d,'optics-reflect-chart-title');
  await d.goto(file('串并联电路-实验台.html')+'?exp=c7');await d.waitForTimeout(200);
  const q=d.locator('#q-q7');
  if(!await q.isVisible()){await d.evaluate(()=>switchView('quest'));await d.waitForTimeout(80)}
  await q.locator('.guess-opt').first().click();await q.locator('[data-load]').click();await d.waitForTimeout(160);
  await shot(d,'circuit-c7-answer-free');
  /* 2. 报告里的证据组清单（第 532 项） */
  await d.goto(file('光学实验台.html')+'?exp=reflect');await d.waitForTimeout(200);
  const card=d.locator('#q-q2');
  if(!await card.isVisible()){await d.evaluate(()=>switchView('quest'));await d.waitForTimeout(80)}
  await card.locator('.guess-opt').first().click();await card.locator('[data-load]').click();await d.waitForTimeout(160);
  for(const v of [20,40]){
    await d.locator('#pRange').evaluate((n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))},v);
    await d.waitForTimeout(90);await d.click('#stepTab2');await d.waitForTimeout(100);
    await d.click('#recBtn');await d.waitForTimeout(120);
  }
  await d.click('#stepTab3');await d.waitForTimeout(100);
  await d.locator('#stepConclusion').fill('入射角 20 度时反射角约 20 度，40 度时约 40 度，两组都记下来了。');
  await d.waitForTimeout(100);await d.click('#reportBtn');await d.waitForTimeout(150);
  await shotEl(d,'#reportHost','optics-report-evidence-groups');
  /* 3. 三份单文件化课件首屏（内联后能直接打开） */
  for(const [f,tag] of [['声学实验台.html','acoustics'],['光学实验台.html','optics'],['串并联电路-实验台.html','circuit']]){
    await d.goto(file(f));await d.waitForTimeout(220);await shot(d,'single-'+tag);
  }
  /* 4. 十课专属尺：第②步提示与真人路径前后 */
  await d.goto(file('力学实验台.html')+'?exp=gravity');await d.waitForTimeout(220);
  await d.evaluate(()=>switchView('lab'));await d.waitForTimeout(100);
  await d.click('#stepTab2');await d.waitForTimeout(100);await shot(d,'gravity-step2-hint');
  await d.click('#labRec');await d.waitForTimeout(120);await d.click('#labRec');await d.waitForTimeout(120);
  await shot(d,'gravity-same-condition-not-ready');
  await d.locator('#controls input[data-key="mass"]').evaluate(n=>{n.value='0.4';n.dispatchEvent(new Event('input',{bubbles:true}))});
  await d.waitForTimeout(120);await d.click('#labRec');await d.waitForTimeout(140);
  await shot(d,'gravity-changed-condition-ready');
  await d.goto(file('力学实验台.html')+'?exp=energySkate');await d.waitForTimeout(220);
  await d.evaluate(()=>switchView('lab'));await d.waitForTimeout(100);
  await d.click('#stepTab2');await d.waitForTimeout(100);await shot(d,'energySkate-step2-hint');
  /* 5. 390×844、2 倍像素完整长页：三份单文件化课件与重力第②步 */
  const m=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
  const mp=await m.newPage();mp.on('pageerror',e=>errs.push('mobile: '+e.message));
  for(const [f,tag] of [['声学实验台.html','acoustics'],['光学实验台.html','optics'],['串并联电路-实验台.html','circuit']]){
    await mp.goto(file(f));await mp.waitForTimeout(220);await shot(mp,'narrow-'+tag,true);
  }
  await mp.goto(file('力学实验台.html')+'?exp=gravity');await mp.waitForTimeout(220);
  await mp.evaluate(()=>switchView('lab'));await mp.waitForTimeout(100);
  await mp.click('#stepTab2');await mp.waitForTimeout(100);await shot(mp,'narrow-gravity-step2',true);
  const uniq=new Set(shots.map(md5));
  console.log('优化1-5项正式截图：'+shots.length+' 张 / '+uniq.size+' 张唯一 / 页面错误 '+errs.length);
  if(errs.length)console.log(errs.join(' | '));
  await b.close();
  if(uniq.size!==shots.length||errs.length)process.exitCode=1;
})();
