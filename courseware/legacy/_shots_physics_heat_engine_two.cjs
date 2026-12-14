/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第九十三节截图证据：14.2 加热橡胶塞封口的试管 / 汽油机和柴油机模型
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const SHOTS=path.join(__PROJECT_DIR__,'shots');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
const single=pathToFileURL(path.join(__PROJECT_DIR__,'物理-热机.html')).href;
const toc=pathToFileURL(path.join(__PROJECT_DIR__,'初中物理实验室.html')).href;
const list=[];let pageErrs=0;
async function shot(p,name,sel){
  const f=path.join(SHOTS,'h93-'+name+'.png');
  if(sel)await (typeof sel==='string'?p.locator(sel):sel).screenshot({path:f});
  else await p.screenshot({path:f,fullPage:false});
  list.push({name,md5:crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')});
}
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(350)};
const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(190)};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});

  await go(p,'steamPlug');
  await shot(p,'01-steam-setup','#board');
  await sel(p,'step','heat');
  await shot(p,'02-steam-heat','#board');
  await sel(p,'step','pop');
  await shot(p,'03-steam-pop','#board');
  await sel(p,'step','energy');
  await shot(p,'04-steam-chain','#board');
  await go(p,'steamPlug');await sel(p,'step','heat');await sel(p,'heat','high');
  await shot(p,'05-steam-high-heat','#board');
  await sel(p,'step','pop');
  await p.click('#motionBtn');await p.waitForTimeout(1500);
  await shot(p,'06-steam-motion','#board');
  await go(p,'steamPlug');await sel(p,'step','pop');await sel(p,'water','much');
  await shot(p,'07-steam-much-water','#board');
  await go(p,'steamPlug');await sel(p,'step','energy');
  await shot(p,'08-steam-inquiry','#inquirySteps');

  await go(p,'heatEngine');
  await shot(p,'09-engine-intake','#board');
  await sel(p,'step','compression');
  await shot(p,'10-engine-compression','#board');
  await sel(p,'step','power');
  await shot(p,'11-engine-power-spark','#board');
  await sel(p,'model','diesel');
  await shot(p,'12-engine-diesel-power','#board');
  await sel(p,'step','exhaust');await sel(p,'rpm','2400');
  await shot(p,'13-engine-exhaust-2400','#board');
  await go(p,'heatEngine');await sel(p,'step','compression');
  await p.click('#motionBtn');await p.waitForTimeout(900);
  await shot(p,'14-engine-motion','#board');
  await go(p,'heatEngine');await sel(p,'model','diesel');await sel(p,'step','power');
  await shot(p,'15-engine-inquiry','#inquirySteps');
  await p.goto(single+'?exp=heatEngine');await p.waitForTimeout(350);
  await p.selectOption('#controls select[data-key="step"]','power');
  await p.click('#motionBtn');await p.waitForTimeout(700);
  await shot(p,'16-single-heatengine',null);
  await p.goto(toc);await p.waitForTimeout(250);
  await p.click('#bookTabs [data-b="9"]');await p.waitForTimeout(180);
  await p.click('[data-chapter="第十四章"]');await p.waitForTimeout(220);
  await shot(p,'17-toc-ch14','#stage');
  await p.goto(toc+'#exp=steamPlug');await p.waitForTimeout(450);
  await shot(p,'18-toc-deep-steam',null);

  const uniq=new Set(list.map(x=>x.md5)).size;
  console.log('截图 '+list.length+' 张 / md5 唯一 '+uniq+' / 页面错误 '+pageErrs);
  if(uniq!==list.length)console.log('重复',list.filter((x,i)=>list.findIndex(y=>y.md5===x.md5)!==i).map(x=>x.name));
  await b.close();
})();
