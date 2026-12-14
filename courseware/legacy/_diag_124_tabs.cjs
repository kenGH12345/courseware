/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十四节改前实证：ken哥 指着顶部四个页签「这几个按钮统一所有实验都不要了」。
 * 清点 13 份交付 + 分层源码 + 目录页的页签 DOM，以及判据里到底靠页签做了什么。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
console.log('== 源码里的页签 DOM ==');
for(const n of DELIVERIES.concat(['力学实验台-分层源码.html','初中物理实验室.html'])){
  const t=rd(n);
  console.log(n,'tabs=',(t.match(/<div class="tabs">/g)||[]).length,
    'tab按钮=',(t.match(/<button class="tab[ "]/g)||[]).length,
    'data-view=',(t.match(/data-view="(lab|doc|quest|build)"/g)||[]).length);
}
console.log('== 判据里点页签 / 断言页签 ==');
let clicks=0,asserts=0,files=new Set();
for(const n of fs.readdirSync(HERE).filter(x=>/^_test_.*\.(cjs|js)$/.test(x))){
  const t=rd(n);
  const c=(t.match(/\.tab\[data-view|querySelectorAll\('\.tab'\)|class=\\?"tab|data-step-tabs/g)||[]).length;
  const a=(t.match(/页签|\.tabs|tab\.on|tab 顺序|switchView/g)||[]).length;
  if(c||a){files.add(n);clicks+=c;asserts+=a}
}
console.log('涉及判据文件',files.size,'页签相关片段',clicks,'页签/切换字样',asserts);
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1050}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(f('物理-电与磁.html')+'?exp=solenoidField');await p.waitForTimeout(600);
  console.log('== 真人首屏 ==');
  console.log(await p.evaluate(()=>({
    tabs:document.querySelectorAll('.tabs').length,
    tabBtns:[...document.querySelectorAll('.tab')].map(b=>[b.dataset.view,b.textContent.trim()]),
    rects:[...document.querySelectorAll('.tab')].map(b=>{const r=b.getBoundingClientRect();return [b.textContent.trim(),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}),
    active:[...document.querySelectorAll('.view.on')].map(v=>v.id),
    homeMode:document.body.classList.contains('home-mode'),
    labVisible:!!document.querySelector('#view-lab.on'),
    board:!!document.querySelector('#board svg'),
    controls:document.querySelectorAll('#controls [data-key]').length,
    switchView:typeof switchView
  })));
  /* 59 课逐格：所有实验首屏顶部都不该再有这四颗按钮（改前应有 4 颗） */
  const exps=await p.evaluate(()=>Object.keys(EXPS));
  let withTabs=0,notLab=0,bad=[];
  for(const e of exps){
    await p.goto(f('力学实验台-分层源码.html')+'?exp='+e);await p.waitForTimeout(120);
    const x=await p.evaluate(()=>({tabs:document.querySelectorAll('.tab').length,
      view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(','),
      sw:typeof switchView}));
    if(x.tabs)withTabs++;
    if(x.view!=='view-lab'||x.sw!=='function'){notLab++;bad.push(e+':'+JSON.stringify(x))}
  }
  console.log('总复习版',exps.length,'课里顶部还有页签的课数',withTabs,
    '/ 默认不落实验台页或丢了 switchView 的课数',notLab,bad.slice(0,5),'/ 页面错误',errs.length);
  await b.close();
})();
