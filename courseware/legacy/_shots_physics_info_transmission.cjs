/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第一百节截图证据：九全第二十一章 4 课（教材装置／动起来／做中学／章节直接进）
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const topic=pathToFileURL(path.join(__PROJECT_DIR__,'物理-电磁波与通信.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'e100-'+name+'.png');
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

  // 21.1 时断时续的电流能够产生电磁波：三次观察、波纹动画、记录、做中学
  await go(p,'emWaveGeneration');
  await shot(p,'01-gen-tune','#board');
  await sel(p,'step','once');await shot(p,'02-gen-tap','#board');
  await sel(p,'step','steady');await sel(p,'contact','hold');await shot(p,'03-gen-steady','#board');
  await sel(p,'step','rub');await sel(p,'contact','rub');await shot(p,'04-gen-rub','#board');
  await p.click('#motionBtn');await p.waitForTimeout(700);await shot(p,'05-gen-motion-mid','#board');
  await p.waitForTimeout(2900);await shot(p,'06-gen-motion-end',null);
  await p.click('#labRec');await p.waitForTimeout(180);await shot(p,'07-gen-record','#dataPanel');
  await shot(p,'08-gen-inquiry','#inquirySteps');

  // 21.1 电磁波可以在真空中传播吗：抽气前／抽气中／抽空后／金属网罩
  await go(p,'emWaveVacuum');
  await sel(p,'call','on');await shot(p,'09-vac-glass-air','#board');
  await sel(p,'step','pump');await sel(p,'place','vacuum');await shot(p,'10-vac-pump','#board');
  await sel(p,'step','vacuum');await shot(p,'11-vac-vacuum','#board');
  await p.click('#motionBtn');await p.waitForTimeout(900);await shot(p,'12-vac-motion','#board');
  await p.waitForTimeout(3100);await p.click('#labRec');await p.waitForTimeout(180);
  await shot(p,'13-vac-record','#dataPanel');
  await sel(p,'place','metal');await shot(p,'14-vac-metal','#board');

  // 21.2 电磁波的发射与接收：换频率档、调谐对照、链路四步
  await go(p,'emWaveTxRx');await shot(p,'15-tx-microphone','#board');
  await sel(p,'step','tx');await sel(p,'band','high');await shot(p,'16-tx-antenna','#board');
  await sel(p,'step','rx');await sel(p,'tune','mismatch');await shot(p,'17-tx-mismatch','#board');
  await sel(p,'tune','match');await sel(p,'step','out');await shot(p,'18-tx-out','#board');
  await sel(p,'wave','modulated');await shot(p,'18b-tx-modulated','#board');
  await p.click('#motionBtn');await p.waitForTimeout(900);await shot(p,'19-tx-motion','#board');
  await p.waitForTimeout(2900);await p.click('#labRec');await p.waitForTimeout(180);
  await shot(p,'20-tx-record','#dataPanel');

  // 21.3 演示 水流导光：关水对照、放水导光、光纤对照、光点动画
  await go(p,'waterLightGuide');await shot(p,'21-light-prepare','#board');
  await sel(p,'step','aim');await sel(p,'water','on');await shot(p,'22-light-no-laser','#board');
  await sel(p,'step','flow');await sel(p,'laser','on');await shot(p,'23-light-flow','#board');
  await p.click('#motionBtn');await p.waitForTimeout(1100);await shot(p,'24-light-motion','#board');
  await p.waitForTimeout(3100);await p.click('#labRec');await p.waitForTimeout(180);
  await shot(p,'25-light-record','#dataPanel');
  // 重进这一课把滚动位置归零，免得刚点过「记录这组读数」后 sticky 横条盖住装置截图
  await go(p,'waterLightGuide');await sel(p,'water','on');await sel(p,'laser','on');
  await sel(p,'step','fiber');await shot(p,'26-light-fiber','#board');

  // 目录：第二十一章、点 21.1 节直接进实验、主题单文件全页、手机端
  await p.goto(toc);await p.waitForTimeout(300);
  await p.click('#bookTabs button[data-b="9"]');await p.waitForTimeout(170);
  await p.click('[data-chapter="第二十一章"]');await p.waitForTimeout(200);
  await shot(p,'27-toc-ch21','#stage');
  await p.click('[data-sec-open="9|第二十一章|21.1"] .sec-head');await p.waitForTimeout(650);
  await shot(p,'28-toc-sec-direct-exp',null);
  await go(p,'emWaveTxRx');await shot(p,'29-topic-full-page',null);
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(280);
  await shot(p,'30-mobile',null);

  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  if(uniq!==list.length)console.log('重复',list.filter((x,i)=>list.findIndex(y=>y.md5===x.md5)!==i).map(x=>x.name));
  await b.close();
})();
