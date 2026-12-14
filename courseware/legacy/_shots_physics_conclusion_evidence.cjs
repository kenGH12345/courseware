/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* P1 讲解页与结论证据正式截图：桌面 6 张 + 390×844、2 倍像素完整长页 2 张。
 * 只点真实控件，不注入 records；第③步截图必须先真实记下两组再看提示。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
const DIR=path.join(HERE,'shots');if(!fs.existsSync(DIR))fs.mkdirSync(DIR);
const shots=[],errs=[];
const md5=p=>crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');
async function shot(pg,name,fullPage=false){
  await pg.evaluate(()=>window.scrollTo(0,0));await pg.waitForTimeout(80);
  const fp=path.join(DIR,'p1-'+name+'.png');
  await pg.screenshot({path:fp,fullPage});shots.push(fp);
}
async function loadQuest(p,qid){
  if(!await p.locator('#q-'+qid).isVisible()){
    await p.evaluate(()=>switchView('quest'));await p.waitForTimeout(80);
  }
  await p.locator('#q-'+qid+' .guess-opt').first().click();
  await p.locator('#q-'+qid+' [data-load]').click();await p.waitForTimeout(160);
}
async function step(p,n){await p.locator('#stepTab'+n).click();await p.waitForTimeout(70)}
async function range(p,v){
  await p.locator('#pRange').evaluate((n,x)=>{
    n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}));
    n.dispatchEvent(new Event('change',{bubbles:true}));
  },v);
  await p.waitForTimeout(80);
}
async function record(p,v){await step(p,2);await range(p,v);await p.locator('#recBtn').click();await p.waitForTimeout(70)}
(async()=>{
  const b=await chromium.launch();
  const d=await b.newPage({viewport:{width:1440,height:950}});
  d.on('pageerror',e=>errs.push(e.message));
  for(const exp of ['reflect','lens','coinReappear']){
    await d.goto(file('光学实验台.html')+'?exp='+exp);await d.waitForTimeout(180);
    await d.evaluate(()=>switchView('learn'));await d.waitForTimeout(90);
    await shot(d,exp+'-learn');
  }
  await d.goto(file('光学实验台.html'));await d.waitForTimeout(200);
  await d.evaluate(()=>switchView('learn'));await d.waitForTimeout(90);
  await shot(d,'full-lab-learn');
  for(const [exp,qid,vals] of [['refract','q34',[45,60]],['disperse','q35',[50,60]],['reflect','q2',[20,40,60]]]){
    await d.goto(file('光学实验台.html')+'?exp='+exp);await d.waitForTimeout(180);
    await loadQuest(d,qid);
    for(const v of vals)await record(d,v);
    await step(d,3);
    await shot(d,exp+'-'+qid+'-step3');
  }
  const m=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
  const p=await m.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto(file('光学实验台.html')+'?exp=refract');await p.waitForTimeout(200);
  await p.evaluate(()=>switchView('learn'));await p.waitForTimeout(90);
  await shot(p,'refract-learn-narrow2x',true);
  await p.goto(file('光学实验台.html')+'?exp=refract');await p.waitForTimeout(200);
  await loadQuest(p,'q34');await record(p,45);await record(p,60);await step(p,3);
  await shot(p,'refract-step3-narrow2x',true);
  const uniq=new Set(shots.map(md5)).size;
  console.log('P1 讲解页与结论证据截图：'+shots.length+' 张 / '+uniq+' 张唯一 / 页面错误 '+errs.length);
  if(uniq!==shots.length||errs.length)process.exitCode=1;
  await b.close();
})();
