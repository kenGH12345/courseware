/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十二节截图证据：12.3 探究定滑轮和动滑轮的特点 / 12.4 使用动滑轮是否省功
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
const single=pathToFileURL(path.join(__PROJECT_DIR__,'力学-简单机械.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'p92-'+name+'.png');
  if(sel)await (typeof sel==='string'?p.locator(sel):sel).screenshot({path:f});
  else await p.screenshot({path:f,fullPage:false});
  list.push({name,md5:crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')});
}
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(340)};
const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(190)};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});

  await go(p,'pulleyFeature');
  await shot(p,'01-feature-weigh','#board');
  await sel(p,'rig','fixed');await sel(p,'step','lift');
  await shot(p,'02-feature-fixed','#board');
  await sel(p,'step','distance');
  await shot(p,'02b-feature-fixed-distance','#board');
  await sel(p,'rig','moving');await sel(p,'step','lift');
  await shot(p,'03-feature-moving','#board');
  await sel(p,'step','distance');
  await shot(p,'04-feature-distance','#board');
  await sel(p,'step','compare');await sel(p,'load','4');
  await shot(p,'05-feature-table','#board');
  await go(p,'pulleyFeature');await sel(p,'rig','moving');await sel(p,'step','lift');
  await p.click('#motionBtn');await p.waitForTimeout(760);
  await shot(p,'06-feature-motion','#board');

  await go(p,'workPulley');
  await shot(p,'07-work-direct','#board');
  await sel(p,'step','moving');
  await shot(p,'08-work-moving','#board');
  await sel(p,'step','calc');
  await shot(p,'09-work-calc','#board');
  await sel(p,'step','compare');
  await shot(p,'10-work-compare','#board');
  await go(p,'workPulley');await sel(p,'step','moving');
  await p.click('#motionBtn');await p.waitForTimeout(780);
  await shot(p,'11-work-motion','#board');
  await go(p,'workPulley');await sel(p,'G','6');await sel(p,'step','compare');
  await p.locator('#controls input[data-key="movingWeight"]').evaluate(n=>{
    n.value='1.5';n.dispatchEvent(new Event('input',{bubbles:true}));
  });await p.waitForTimeout(200);
  await shot(p,'12-work-heavy','#board');

  await p.goto(single+'?exp=pulleyFeature');await p.waitForTimeout(360);
  await sel(p,'rig','fixed');await sel(p,'step','distance');
  await shot(p,'13-single-machine');
  await p.goto(toc);await p.waitForTimeout(300);
  await p.click('#bookTabs [data-b="8b"]');await p.waitForTimeout(200);
  await p.click('[data-chapter="第十二章"]');await p.waitForTimeout(300);
  await shot(p,'14-toc-12','#stage');
  await go(p,'pulleyFeature');
  await shot(p,'15-inquiry','#inquirySteps');
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);
  await shot(p,'16-mobile');
  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
