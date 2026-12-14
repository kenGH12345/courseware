/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十九节截图证据：八下第十章 3 课（教材装置／动起来／做中学／章节直接进）
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const topic=pathToFileURL(path.join(__PROJECT_DIR__,'力学-浮力.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'e99-'+name+'.png');
  if(sel)await (typeof sel==='string'?p.locator(sel):sel).screenshot({path:f});
  else await p.screenshot({path:f,fullPage:false});
  list.push({name,md5:crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')});
}
const go=async(p,k)=>{await p.goto(topic+'?exp='+k);await p.waitForTimeout(330)};
const sel=async(p,k,v)=>{const l=p.locator('#controls select[data-key="'+k+'"]');
  if(await l.count())await l.selectOption(String(v));await p.waitForTimeout(170)};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});

  // 10.1 称重法测浮力：甲乙丙三步、动画、记录、做中学
  await go(p,'weighBuoyancy');
  await shot(p,'01-weigh-air','#board');
  await sel(p,'step','sub');await shot(p,'02-weigh-sub','#board');
  await sel(p,'step','deep');await sel(p,'liquid','salt');await shot(p,'03-weigh-deep-salt','#board');
  await sel(p,'step','sub');await sel(p,'liquid','water');
  await p.click('#motionBtn');await p.waitForTimeout(700);await shot(p,'04-weigh-motion-mid','#board');
  await p.waitForTimeout(2900);await shot(p,'05-weigh-motion-end',null);
  await p.click('#labRec');await p.waitForTimeout(180);await shot(p,'06-weigh-record','#dataPanel');
  await shot(p,'07-weigh-inquiry','#inquirySteps');

  // 10.1 探究浮力大小跟哪些因素有关：只改浸入体积／液体／材料
  await go(p,'buoyancyFactors');await shot(p,'08-factors-small','#board');
  await sel(p,'vPart','half');await sel(p,'liquid','salt');await shot(p,'09-factors-half-salt','#board');
  await sel(p,'vPart','full');await sel(p,'obj','cu');await shot(p,'10-factors-full-cu','#board');
  await p.click('#motionBtn');await p.waitForTimeout(900);await shot(p,'11-factors-motion','#board');
  await p.waitForTimeout(2800);await p.click('#labRec');await p.waitForTimeout(180);
  await shot(p,'12-factors-record','#dataPanel');

  // 10.2 阿基米德原理：甲乙丙丁四步、没装满误差组、教材表格
  await go(p,'archimedes');await shot(p,'13-arch-bucket','#board');
  await sel(p,'step','collect');await shot(p,'14-arch-collect','#board');
  await sel(p,'step','weigh');await shot(p,'15-arch-weigh','#board');
  await sel(p,'fill','low');await shot(p,'16-arch-low','#board');
  await sel(p,'fill','full');await p.click('#motionBtn');await p.waitForTimeout(1000);
  await shot(p,'17-arch-overflow','#board');
  await p.waitForTimeout(3300);await p.click('#labRec');await p.waitForTimeout(180);
  await shot(p,'18-arch-record','#dataPanel');

  // 目录：第十章、点 10.1 节直接进实验、主题单文件全页、手机端
  await p.goto(toc);await p.waitForTimeout(300);
  await p.click('#bookTabs button[data-b="8b"]');await p.waitForTimeout(170);
  await p.click('[data-chapter="第十章"]');await p.waitForTimeout(200);
  await shot(p,'19-toc-ch10','#stage');
  await p.click('[data-sec-open="8b|第十章|10.1"] .sec-head');await p.waitForTimeout(650);
  await shot(p,'20-toc-sec-direct-exp',null);
  await go(p,'archimedes');await shot(p,'21-topic-full-page',null);
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(280);
  await shot(p,'22-mobile',null);

  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  if(uniq!==list.length)console.log('重复',list.filter((x,i)=>list.findIndex(y=>y.md5===x.md5)!==i).map(x=>x.name));
  await b.close();
})();
