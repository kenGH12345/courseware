/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十七节截图证据：九全第二十章 11 课（教材装置／动起来／做中学／章节直接进）
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const topic=pathToFileURL(path.join(__PROJECT_DIR__,'物理-电与磁.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'e97-'+name+'.png');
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

  // 20.1 研究磁场的方向：换探测点、换显示方式、跑动画、记录、做中学
  await go(p,'fieldDirection');
  await shot(p,'01-field-default','#board');
  await sel(p,'probe','D');await shot(p,'02-field-probe-D','#board');
  await sel(p,'show','needles');await shot(p,'03-field-needles','#board');
  await sel(p,'show','filings');await sel(p,'pole','flipped');await shot(p,'04-field-filings-flipped','#board');
  await p.click('#motionBtn');await p.waitForTimeout(700);await shot(p,'05-field-motion-mid','#board');
  await p.waitForTimeout(2600);await shot(p,'06-field-motion-end',null);
  await p.click('#labRec');await p.waitForTimeout(180);await shot(p,'07-record-wide','#dataPanel');
  await shot(p,'08-inquiry-steps','#inquirySteps');

  // 20.2 奥斯特实验、螺线管磁场与分布
  await go(p,'oersted');await shot(p,'09-oersted-off','#board');
  await sel(p,'power','on');await sel(p,'direction','south');await shot(p,'10-oersted-on-reverse','#board');
  await go(p,'solenoidField');await sel(p,'show','filings');await sel(p,'turns','16');
  await shot(p,'11-solenoid-filings','#board');
  await go(p,'solenoidDistribution');await sel(p,'step','needles');
  await shot(p,'12-solenoid-distribution','#board');

  // 20.3 电磁铁 / 20.4 电动机 / 20.6 磁生电
  await go(p,'electromagnet');await sel(p,'current','large');await sel(p,'turns','many');
  await shot(p,'13-electromagnet-pins','#board');
  await go(p,'motorContinuous');await sel(p,'level','strong');await shot(p,'14-motor-commutator','#board');
  await go(p,'inductionCondition');await sel(p,'motion','leftright');await shot(p,'15-induction-meter','#board');
  await go(p,'handGenerator');await sel(p,'load','leds');await shot(p,'16-hand-generator','#board');

  // 目录：第二十章、点节直接进实验、同节换实验
  await p.goto(toc);await p.waitForTimeout(300);
  await p.click('#bookTabs button[data-b="9"]');await p.waitForTimeout(170);
  await p.click('[data-chapter="第二十章"]');await p.waitForTimeout(200);
  await shot(p,'17-toc-ch20','#stage');
  await p.click('[data-sec-open="9|第二十章|20.1"] .sec-head');await p.waitForTimeout(650);
  await shot(p,'18-toc-sec-direct-exp',null);
  await p.click('#fullBack');await p.waitForTimeout(260);
  await p.click('[data-exp-switch="poleInteraction"]');await p.waitForTimeout(650);
  await shot(p,'19-toc-switch-sibling',null);
  await go(p,'fieldDirection');await shot(p,'20-topic-full-page',null);

  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  if(uniq!==list.length)console.log('重复',list.filter((x,i)=>list.findIndex(y=>y.md5===x.md5)!==i).map(x=>x.name));
  await b.close();
})();
