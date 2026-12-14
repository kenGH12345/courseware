/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十一节截图证据：6.3 量固体密度改成方形石块 + 四步器材状态 + 细线浸没
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
const single=pathToFileURL(path.join(__PROJECT_DIR__,'物理-质量与密度.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'d91-'+name+'.png');
  if(sel)await (typeof sel==='string'?p.locator(sel):sel).screenshot({path:f});
  else await p.screenshot({path:f,fullPage:false});
  list.push({name,md5:crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')});
}
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(320)};
const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(180)};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});

  /* 默认盐水与四步静止画面 */
  await go(p,'density');
  await shot(p,'01-brine-default','#board');
  await sel(p,'sample','stone');
  await shot(p,'02-stone-m-balance','#board');
  await sel(p,'step','V1');
  await shot(p,'03-stone-V1-water','#board');
  await sel(p,'step','V2');
  await shot(p,'04-stone-V2-immersed','#board');
  await sel(p,'step','calc');
  await shot(p,'05-stone-calc-cube','#board');

  /* ③细线浸没的过程帧两时刻 */
  await go(p,'density');await sel(p,'sample','stone');await sel(p,'step','V2');
  await p.click('#motionBtn');await p.waitForTimeout(620);
  await shot(p,'06-V2-motion-early','#board');
  await p.waitForTimeout(700);
  await shot(p,'07-V2-motion-late','#board');

  /* ①称质量、②读 V1 的过程帧 */
  await go(p,'density');await sel(p,'sample','stone');
  await p.click('#motionBtn');await p.waitForTimeout(700);
  await shot(p,'08-m-motion','#board');
  await go(p,'density');await sel(p,'sample','stone');await sel(p,'step','V1');
  await p.click('#motionBtn');await p.waitForTimeout(700);
  await shot(p,'09-V1-motion','#board');

  /* 画面步骤条真人真点 */
  await go(p,'density');await sel(p,'sample','stone');
  await p.click('#board [data-e85-step="V2"]');await p.waitForTimeout(220);
  await shot(p,'10-step-click-V2');

  /* 俯视与顺序错反例 */
  await sel(p,'eye','above');
  await shot(p,'11-eye-above','#board');
  await sel(p,'eye','level');await sel(p,'order','wetStoneFirst');
  await shot(p,'12-order-wrong','#board');

  /* 盐水老动效零退化 */
  await go(p,'density');await p.click('#motionBtn');await p.waitForTimeout(700);
  await shot(p,'13-brine-motion','#board');

  /* 主题单文件深链、做中学报告、目录、手机端 */
  await p.goto(single+'?exp=density');await p.waitForTimeout(340);
  await sel(p,'sample','stone');await sel(p,'step','V2');
  await p.click('#motionBtn');await p.waitForTimeout(560);
  await shot(p,'14-single-massdensity','#board');
  await go(p,'density');await sel(p,'sample','stone');await sel(p,'step','V2');
  const rec=await p.evaluate(()=>{
    const btn=[...document.querySelectorAll('#inquirySteps button')].find(b=>/记录/.test(b.textContent));
    if(btn)btn.click();return !!btn;
  });
  await p.waitForTimeout(260);
  await shot(p,'15-inquiry-record','#inquirySteps');
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);
  await shot(p,'16-mobile');
  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs+' / 记录按钮 '+rec);
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
