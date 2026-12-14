/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第 132 节正式截图：教材原文逐字比对后的第②步提示、记录表新条件列、
 * 三格真人路径前后对照、390×844 2 倍像素完整长页。只点真实控件，不注入 records。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
const DIR=path.join(HERE,'shots');if(!fs.existsSync(DIR))fs.mkdirSync(DIR);
const shots=[],errs=[];
const md5=p=>crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');
async function shot(pg,name,fullPage=false,sel){
  if(!sel)await pg.evaluate(()=>window.scrollTo(0,0));
  await pg.waitForTimeout(80);
  const fp=path.join(DIR,'t132-'+name+'.png');
  if(sel){const el=pg.locator(sel);await el.scrollIntoViewIfNeeded();await el.screenshot({path:fp})}
  else await pg.screenshot({path:fp,fullPage});
  shots.push(fp);
}
(async()=>{
  const b=await chromium.launch();
  const d=await b.newPage({viewport:{width:1440,height:950}});
  d.on('pageerror',e=>errs.push('desktop: '+e.message));
  async function open(exp){await d.goto(file('力学实验台.html')+'?exp='+exp);await d.waitForTimeout(220);
    await d.evaluate(()=>switchView('lab'));await d.waitForTimeout(80);
    await d.click('#stepTab2');await d.waitForTimeout(100)}
  async function rec(){await d.click('#stepTab2');await d.waitForTimeout(90);
    await d.click('#labRec');await d.waitForTimeout(130)}
  /* 1. 三类提示各一张 */
  for(const [exp,tag] of [['gravity','hint-gravity'],['pulley','hint-pulley'],
    ['measureForce','hint-measureForce'],['energySkate','hint-energySkate']]){
    await open(exp);await shot(d,tag,false,'#inquirySteps');
  }
  /* 2. 记录表补上的条件列：浮力课质量、滑轮课物重与动滑轮重 */
  await open('buoyancy');await rec();await shot(d,'cols-buoyancy',false,'#dataPanel');
  await open('pulley');await rec();
  await d.locator('#controls input[data-key="load"]').evaluate(n=>{n.value='20';n.dispatchEvent(new Event('input',{bubbles:true}))});
  await d.waitForTimeout(120);await rec();await shot(d,'cols-pulley',false,'#dataPanel');
  /* 3. 真人路径前后对照：同条件两组不放行 → 换教材条件后放行 */
  await open('gravity');await rec();await rec();await shot(d,'gravity-same-condition',false,'#inquirySteps');
  await d.locator('#controls input[data-key="mass"]').evaluate(n=>{n.value='0.4';n.dispatchEvent(new Event('input',{bubbles:true}))});
  await d.waitForTimeout(120);await rec();await shot(d,'gravity-changed-condition',false,'#inquirySteps');
  /* 4. 390×844、2 倍像素完整长页 */
  const m=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
  const mp=await m.newPage();mp.on('pageerror',e=>errs.push('mobile: '+e.message));
  for(const [exp,tag] of [['gravity','narrow-gravity'],['pulley','narrow-pulley'],
    ['measureForce','narrow-measureForce']]){
    await mp.goto(file('力学实验台.html')+'?exp='+exp);await mp.waitForTimeout(220);
    await mp.evaluate(()=>switchView('lab'));await mp.waitForTimeout(80);
    await mp.click('#stepTab2');await mp.waitForTimeout(100);
    await shot(mp,tag,true);
  }
  const uniq=new Set(shots.map(md5));
  console.log('教材原文比对正式截图：'+shots.length+' 张 / '+uniq.size+' 张唯一 / 页面错误 '+errs.length);
  if(errs.length)console.log(errs.join(' | '));
  await b.close();if(uniq.size!==shots.length||errs.length)process.exitCode=1;
})();
