/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* P0 十一课正式真人路径截图：桌面 11 张 + 390×844、2 倍像素 11 张。
 * 只操作真实页面控件，不注入 records，不把内核终态冒充实测记录。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
const DIR=path.join(HERE,'shots');if(!fs.existsSync(DIR))fs.mkdirSync(DIR);
const CIRCUIT=[['c1','q1'],['c2','q2'],['c3','q3'],['c4','q4'],['c5','q5'],['c6','q6'],['c7','q7'],['c8','q8'],['c10','q10']];
const OPTICS=[['refract','q34'],['disperse','q35']];
const shots=[],errs=[];
async function loadQuest(page,qid){
  const card=page.locator('#q-'+qid);
  if(!await card.isVisible()){await page.evaluate(()=>switchView('quest'));await page.waitForTimeout(70)}
  await card.locator('.guess-opt').first().click();
  await card.locator('[data-load]').click();await page.waitForTimeout(120);
}
async function step(page,n){await page.locator('#stepTab'+n).click();await page.waitForTimeout(60)}
async function rec(page){await step(page,2);await page.locator('#recBtn').click();await page.waitForTimeout(70)}
async function range(page,selector,value){
  await page.locator(selector).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},value);
  await page.waitForTimeout(60);
}
async function rheostat(page,value){
  if(value==null)return;
  const id=await page.evaluate(()=>state.comps.find(c=>c.type==='rheostat')?.id||'');
  await page.locator('.comp[data-id="'+id+'"]').click();await page.waitForTimeout(50);
  await range(page,'#ppos',value);
}
async function deleteShortWire(page){
  const wire=page.locator('.wire-hit').last();
  const pt=await wire.evaluate(el=>{
    const pts=el.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number));
    let best=null;
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(!best||len>best.len)best={a,b,len};
    }
    const p=el.ownerSVGElement.createSVGPoint();p.x=(best.a[0]+best.b[0])/2;p.y=(best.a[1]+best.b[1])/2;
    const s=p.matrixTransform(el.getScreenCTM());return{x:s.x,y:s.y};
  });
  await page.mouse.click(pt.x,pt.y);await page.keyboard.press('Delete');await page.waitForTimeout(90);
}
async function operateCircuit(page,deep){
  if(deep==='c6')await deleteShortWire(page);
  if(deep==='c7'){
    for(const v of [50,65,80]){await rheostat(page,v);await rec(page)}
    return;
  }
  if(deep==='c8'){
    await rec(page);let lo=0,hi=100;
    for(let i=0;i<14;i++){
      const mid=Math.round((lo+hi)/2);await rheostat(page,mid);
      const u=await page.evaluate(()=>Math.abs(meterValue(state.comps.find(c=>c.type==='voltmeter'))));
      if(u>2.5)lo=mid;else hi=mid;
    }
    await rheostat(page,Math.round((lo+hi)/2));await rec(page);return;
  }
  await rec(page);await rec(page);
}
async function operateOptics(page,exp){
  await step(page,2);
  await range(page,'#pRange',exp==='refract'?45:50);await rec(page);
  await range(page,'#pRange',60);await rec(page);
  if(exp==='refract'){
    await page.locator('#mediumSel').selectOption('glass');await page.waitForTimeout(60);await rec(page);
  }
}
(async()=>{
  const browser=await chromium.launch();
  const desktop=await browser.newContext({viewport:{width:1440,height:1050}});
  await desktop.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const page=await desktop.newPage();page.on('pageerror',e=>errs.push(e.message));
  const shot=async(pg,name,fullPage=false)=>{
    await pg.evaluate(()=>window.scrollTo(0,0));await pg.waitForTimeout(90);
    const fp=path.join(DIR,'p0-'+name+'.png');
    await pg.screenshot({path:fp,fullPage});shots.push(fp);
  };
  for(const [deep,qid] of CIRCUIT){
    await page.goto(file('串并联电路-实验台.html')+'?exp='+deep);await page.waitForTimeout(120);
    await loadQuest(page,qid);await operateCircuit(page,deep);await step(page,2);
    await shot(page,deep+'-desktop');
  }
  for(const [exp,qid] of OPTICS){
    await page.goto(file('光学实验台.html')+'?exp='+exp);await page.waitForTimeout(120);
    await loadQuest(page,qid);await operateOptics(page,exp);await step(page,2);
    await shot(page,exp+'-desktop');
  }

  const mobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await mobile.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const m=await mobile.newPage();m.on('pageerror',e=>errs.push(e.message));
  for(const [deep,qid] of CIRCUIT){
    await m.goto(file('串并联电路-实验台.html')+'?exp='+deep);await m.waitForTimeout(100);
    await loadQuest(m,qid);await step(m,2);await shot(m,deep+'-mobile2x',true);
  }
  for(const [exp,qid] of OPTICS){
    await m.goto(file('光学实验台.html')+'?exp='+exp);await m.waitForTimeout(100);
    await loadQuest(m,qid);await step(m,2);await shot(m,exp+'-mobile2x',true);
  }
  await browser.close();
  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const unique=new Set(shots.map(md5)).size;
  console.log('P0 十一课正式截图：'+shots.length+' 张 / '+unique+' 张唯一 / 页面错误 '+errs.length);
  if(errs.length)console.log(errs.slice(0,8).join(' | '));
  if(shots.length!==22||unique!==shots.length||errs.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1)});
