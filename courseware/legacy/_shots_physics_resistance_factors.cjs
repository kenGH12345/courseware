/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十六节截图证据：16.3 探究影响导体电阻大小的因素（当前产品交互 + 做中学 + 章节直接进）
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'串并联电路-实验台.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'e96-'+name+'.png');
  if(sel)await (typeof sel==='string'?p.locator(sel):sel).screenshot({path:f});
  else await p.screenshot({path:f,fullPage:false});
  list.push({name,md5:crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')});
}
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(320)};
const sel=async(p,k,v)=>{await p.selectOption('#tbControls [data-tb94-ctl="'+k+'"]',v);await p.waitForTimeout(170)};
const step=async(p,k)=>{await p.click('[data-tb94-step="'+k+'"]');await p.waitForTimeout(160)};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});

  await go(p,'resistanceFactors');
  await shot(p,'01-default-B','#tbBoard');
  for(const k of ['A','C','D'])await sel(p,'sample',k),await shot(p,'0'+({A:2,C:3,D:4}[k])+'-sample-'+k,'#tbBoard');
  await step(p,'design');await shot(p,'05-step-design','#tbBoard');
  await step(p,'length');await shot(p,'06-step-length',null);
  await step(p,'area');await shot(p,'07-step-area',null);
  await p.click('#tbMotionBtn');await p.waitForTimeout(900);
  await shot(p,'08-motion-flow','#tbBoard');
  await p.waitForTimeout(2400);
  await p.click('#tbRecBtnTextbook');await p.waitForTimeout(160);
  await shot(p,'09-record-wide','#dataPanelTextbook');
  await sel(p,'sample','A');await p.click('#tbRecBtnTextbook');await p.waitForTimeout(160);
  await step(p,'judge');await shot(p,'10-judge-inquiry','#inquirySteps');
  await p.click('#tbChainBtn');await p.waitForTimeout(2100);
  await shot(p,'11-chain-stage2',null);
  await p.waitForTimeout(1900);
  await shot(p,'12-chain-stage3','#tbBoard');
  await p.click('#tbChainBtn');await p.waitForTimeout(180);
  await shot(p,'13-chain-stopped',null);
  await go(p,'resistanceFactors');await shot(p,'14-textbook-full',null);
  // 旧 ?exp=c9 仍是原来的闯关页（旧行为零退化）
  await go(p,'c9');await shot(p,'15-old-c9-quest',null);
  // 目录：第十六章节卡 → 点 16.3 节直接进新实验
  await p.goto(toc);await p.waitForTimeout(280);
  await p.click('#bookTabs [data-b="9"]');await p.waitForTimeout(170);
  await p.click('[data-chapter="第十六章"]');await p.waitForTimeout(200);
  await shot(p,'16-toc-ch16','#stage');
  await p.click('[data-sec-open*="16.3"]');await p.waitForTimeout(700);
  await shot(p,'17-toc-sec-direct-exp',null);
  await p.click('#fullBack');await p.waitForTimeout(250);
  await p.click('[data-exp-switch="compareBulb"]');await p.waitForTimeout(650);
  await shot(p,'18-toc-switch-sibling',null);

  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  if(uniq!==list.length)console.log('重复',list.filter((x,i)=>list.findIndex(y=>y.md5===x.md5)!==i).map(x=>x.name));
  await b.close();
})();
