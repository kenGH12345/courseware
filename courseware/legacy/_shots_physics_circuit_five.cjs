/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十四节截图证据：九全第十五章五条待补课本演示
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'串并联电路-实验台.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'e94-'+name+'.png');
  if(sel)await (typeof sel==='string'?p.locator(sel):sel).screenshot({path:f});
  else await p.screenshot({path:f,fullPage:false});
  list.push({name,md5:crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')});
}
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(340)};
const sel=async(p,k,v)=>{await p.selectOption('#tbControls [data-tb94-ctl="'+k+'"]',v);await p.waitForTimeout(170)};
const step=async(p,k)=>{await p.click('[data-tb94-step="'+k+'"]');await p.waitForTimeout(160)};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});

  // 15.1 摩擦起电与电荷间相互作用
  await go(p,'chargeInteraction');
  await shot(p,'01-charge-rub','#tbBoard');
  await step(p,'approach');
  await shot(p,'02-charge-repel','#tbBoard');
  await sel(p,'handRod','rubber');
  await shot(p,'03-charge-attract','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(1100);
  await shot(p,'04-charge-motion','#tbBoard');
  await p.waitForTimeout(2400);await step(p,'judge');
  await shot(p,'05-charge-judge','#inquirySteps');

  // 15.1 电荷在金属棒中的定向移动
  await go(p,'chargeInMetal');
  await shot(p,'06-metal-charge-A','#tbBoard');
  await sel(p,'rod','rubber');
  await shot(p,'07-metal-rubber-no-flow','#tbBoard');
  await sel(p,'rod','metal');
  await shot(p,'08-metal-connect','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(1300);
  await shot(p,'09-metal-electron-flow','#tbBoard');
  await p.waitForTimeout(2600);await step(p,'judge');
  await shot(p,'10-metal-judge','#inquirySteps');

  // 15.2 LED 判断电流方向 / 发光的小灯泡会熄灭吗
  await go(p,'ledDirection');
  await shot(p,'11-led-forward','#tbBoard');
  await sel(p,'ledDir','reverse');
  await shot(p,'12-led-reverse','#tbBoard');
  await sel(p,'ledDir','forward');await sel(p,'shunt','lamp');
  await shot(p,'13-led-shunt','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(1400);
  await shot(p,'14-led-flow-shunt','#tbBoard');
  await p.waitForTimeout(2300);await sel(p,'flowMode','electron');
  await p.click('#tbMotionBtn');await p.waitForTimeout(900);
  await shot(p,'15-led-free-electron','#tbBoard');
  await p.waitForTimeout(2700);await step(p,'judge');
  await shot(p,'16-led-inquiry','#inquirySteps');

  // 15.5 串联电路中各处电流的关系
  await go(p,'seriesCurrent');
  await shot(p,'17-series-A','#tbBoard');
  await sel(p,'point','C');await sel(p,'spec','different');
  await shot(p,'18-series-C-different','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(1100);
  await shot(p,'19-series-motion','#tbBoard');
  await p.waitForTimeout(2200);
  await p.click('#tbRecBtnTextbook');await p.waitForTimeout(140);
  await shot(p,'20-series-record','#dataPanelTextbook');

  // 15.5 并联电路中干路电流与各支路电流的关系
  await go(p,'parallelCurrent');
  await shot(p,'21-parallel-same','#tbBoard');
  await sel(p,'spec','different');await sel(p,'point','B');
  await shot(p,'22-parallel-B-different','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(1000);
  await shot(p,'23-parallel-split-flow','#tbBoard');
  await p.waitForTimeout(2300);await p.click('#tbRecBtnTextbook');await p.waitForTimeout(140);
  await shot(p,'24-parallel-inquiry','#inquirySteps');

  // 目录与整页
  await p.goto(toc);await p.waitForTimeout(260);
  await p.click('#bookTabs [data-b="9"]');await p.waitForTimeout(180);
  await p.click('[data-chapter="第十五章"]');await p.waitForTimeout(220);
  await shot(p,'25-toc-ch15','#stage');
  await p.goto(file);await p.waitForTimeout(240);
  await p.click('[data-view="textbook"]');await p.waitForTimeout(200);
  await shot(p,'26-textbook-full',null);
  await p.goto(toc+'#exp=parallelCurrent');await p.waitForTimeout(460);
  await shot(p,'27-toc-deep-parallel',null);

  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  if(uniq!==list.length)console.log('重复',list.filter((x,i)=>list.findIndex(y=>y.md5===x.md5)!==i).map(x=>x.name));
  await b.close();
})();
