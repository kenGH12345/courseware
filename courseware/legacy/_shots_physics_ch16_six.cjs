/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十五节截图证据：九全第十六章六条待补课本演示 + 阶段连播
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'串并联电路-实验台.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'e95-'+name+'.png');
  if(sel)await (typeof sel==='string'?p.locator(sel):sel).screenshot({path:f});
  else await p.screenshot({path:f,fullPage:false});
  list.push({name,md5:crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')});
}
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(340)};
const sel=async(p,k,v)=>{await p.selectOption('#tbControls [data-tb94-ctl="'+k+'"]',v);await p.waitForTimeout(170)};
const step=async(p,k)=>{await p.click('[data-tb94-step="'+k+'"]');await p.waitForTimeout(160)};
const rng=async(p,k,v)=>{
  const r=p.locator('#tbControls input[type=range][data-tb94-ctl="'+k+'"]');
  await r.scrollIntoViewIfNeeded();
  await r.evaluate((x,q)=>{x.value=q;x.dispatchEvent(new Event('input',{bubbles:true}))},v);
  await p.waitForTimeout(190);
};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});

  // 16.1 接一节电池和两节电池，小灯泡亮度一样吗
  await go(p,'batteryCompare');
  await shot(p,'01-one-cell','#tbBoard');
  await sel(p,'cells','2');
  await shot(p,'02-two-cells','#tbBoard');
  await step(p,'measure');
  await shot(p,'03-voltmeter-source','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(900);
  await shot(p,'04-one-cell-motion','#tbBoard');
  await p.waitForTimeout(2500);
  await p.click('#tbRecBtnTextbook');await p.waitForTimeout(150);
  await shot(p,'05-battery-record','#dataPanelTextbook');

  // 16.2 探究串联电路用电器两端电压与电源电压的关系
  await go(p,'seriesVoltage');
  await shot(p,'06-series-design','#tbBoard');
  await step(p,'u1');
  await shot(p,'07-series-U1','#tbBoard');
  await step(p,'u2');
  await shot(p,'08-series-U2','#tbBoard');
  await step(p,'u');
  await shot(p,'09-series-U','#tbBoard');
  await sel(p,'spec','different');await sel(p,'E','4.5');
  await shot(p,'10-series-different-4v5','#tbBoard');
  await p.click('#tbRecBtnTextbook');await p.waitForTimeout(150);
  await shot(p,'11-series-record','#inquirySteps');

  // 16.2 探究并联电路各支路电压与电源电压的关系
  await go(p,'parallelVoltage');
  await shot(p,'12-parallel-U1','#tbBoard');
  await step(p,'u2');
  await shot(p,'13-parallel-U2','#tbBoard');
  await step(p,'u');await sel(p,'spec','different');await sel(p,'E','4.5');
  await shot(p,'14-parallel-U-different','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(1000);
  await shot(p,'15-parallel-flow','#tbBoard');
  await p.waitForTimeout(2600);await p.click('#tbRecBtnTextbook');await p.waitForTimeout(150);
  await shot(p,'16-parallel-record','#dataPanelTextbook');

  // 16.3 比较小灯泡的亮度（铜丝 / 镍铬合金丝）
  await go(p,'compareBulb');
  await shot(p,'17-copper-wire','#tbBoard');
  await sel(p,'wire','nickel');
  await shot(p,'18-nickel-wire','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(800);
  await shot(p,'19-nickel-flow','#tbBoard');
  await p.waitForTimeout(2600);await step(p,'compare');
  await shot(p,'20-bulb-compare','#tbBoard');

  // 16.4 练习使用滑动变阻器
  await go(p,'useRheostat');
  await step(p,'observe');
  await shot(p,'21-rheostat-structure','#tbBoard');
  await step(p,'connect');
  await shot(p,'22-rheostat-max','#tbBoard');
  await rng(p,'slide','0.1');
  await shot(p,'23-rheostat-dim','#tbBoard');
  await rng(p,'slide','0.45');await sel(p,'mode','resistor');
  await shot(p,'24-rheostat-control','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(850);
  await shot(p,'25-rheostat-flow','#tbBoard');
  await p.waitForTimeout(2700);

  // 16.4 用铅笔芯控制小灯泡的亮度
  await go(p,'pencilDimmer');
  await step(p,'fix');
  await shot(p,'26-pencil-fix','#tbBoard');
  await rng(p,'clip','0.15');
  await shot(p,'27-pencil-short-bright','#tbBoard');
  await rng(p,'clip','0.85');
  await shot(p,'28-pencil-long-dim','#tbBoard');
  await p.click('#tbMotionBtn');await p.waitForTimeout(850);
  await shot(p,'29-pencil-flow','#tbBoard');
  await p.waitForTimeout(2700);await step(p,'judge');
  await shot(p,'30-pencil-judge','#inquirySteps');

  // 阶段连播：中途横条 + 阶段推进 + 停止
  await go(p,'seriesVoltage');
  await p.click('#tbChainBtn');await p.waitForTimeout(2100);
  await shot(p,'31-chain-stage2',null);
  await p.waitForTimeout(1900);
  await shot(p,'32-chain-stage3','#tbBoard');
  await p.click('#tbChainBtn');await p.waitForTimeout(180);
  await shot(p,'33-chain-stopped','#inquirySteps');

  // 目录第十六章与整页
  await p.goto(toc);await p.waitForTimeout(260);
  await p.click('#bookTabs [data-b="9"]');await p.waitForTimeout(180);
  await p.click('[data-chapter="第十六章"]');await p.waitForTimeout(220);
  await shot(p,'34-toc-ch16','#stage');
  await p.goto(file);await p.waitForTimeout(240);
  await p.click('[data-view="textbook"]');await p.waitForTimeout(200);
  await shot(p,'35-textbook-full',null);
  await p.goto(toc+'#exp=pencilDimmer');await p.waitForTimeout(460);
  await shot(p,'36-toc-deep-pencil',null);

  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  if(uniq!==list.length)console.log('重复',list.filter((x,i)=>list.findIndex(y=>y.md5===x.md5)!==i).map(x=>x.name));
  await b.close();
})();
